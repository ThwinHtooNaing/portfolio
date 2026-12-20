// Run with node scripts/favicons.mjs. Coordinates refer to the supplied 1254px avatar.
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

// This standalone generator only reads a local PNG. Keep other native loaders disabled.
sharp.block({ operation: ['VipsForeignLoad'] })
sharp.unblock({ operation: ['VipsForeignLoadPngFile'] })

const { data, info } = await sharp('public/developer-avatar.png')
  .raw()
  .toBuffer({ resolveWithObject: true })
const raw = { width: info.width, height: info.height, channels: info.channels }
const eyes = [475, 757]
const animatedSizes = [16, 32, 48]

// Sample the original eye pixels progressively closer to the lower lid.
// The surrounding skin, including the eyebrows and cheeks, stays in place.
function blink(openness) {
  const frame = Buffer.from(data)
  for (const cx of eyes)
    for (let x = cx - 43; x <= cx + 43; x++) {
      const curve = 1 - ((x - cx) / 43) ** 2
      const center = 825 + (1 - openness) * 16 * curve
      for (let y = 757; y <= 893; y++) {
        const sourceY = Math.max(757, Math.min(893, Math.round(825 + (y - center) / openness)))
        const from = (sourceY * raw.width + x) * 4
        data.copy(frame, (y * raw.width + x) * 4, from, from + 3)
      }
    }
  return frame
}

const half = blink(0.55),
  closed = blink(0.21)
const icons = { '': [], '-half': [], '-closed': [] }
for (const size of [...animatedSizes, 96, 180]) {
  // Align the eyes to the pixel grid in the smallest tab icon.
  const [left, top, width] = size === 16 ? [45, 29, 1196] : [26, 24, 1200]
  const scale = size / width
  function resize(frame) {
    const image = sharp(frame, { raw }).extract({ left, top, width, height: width }).resize(size)
    if (size === 16) image.sharpen({ sigma: 0.55, m1: 0, m2: 0.65 })
    return image.raw().toBuffer()
  }
  const open = await resize(data)
  const encode = (pixels) =>
    sharp(pixels, { raw: { width: size, height: size, channels: 4 } })
      .png({ compressionLevel: 9 })
      .toBuffer()
  const png = await encode(open)
  const path = 'public/favicon-' + size + 'x' + size
  await writeFile(path + '.png', png)
  if (!animatedSizes.includes(size)) continue
  icons[''].push(png)
  for (const [name, frame] of [
    ['half', half],
    ['closed', closed],
  ]) {
    const pixels = await resize(frame)
    // Confine resampling and sharpening differences to pixels touching the eyes.
    const result = Buffer.from(open)
    for (const cx of eyes) {
      for (let y = Math.floor((762 - top) * scale); y < (889 - top) * scale; y++) {
        for (let x = Math.floor((cx - 40 - left) * scale); x < (cx + 40 - left) * scale; x++) {
          // Ignore slivers of the eye that only graze a neighbouring pixel.
          const dx = Math.max(0, Math.abs(x + 0.5 - (cx - left) * scale) - 0.4)
          const dy = Math.max(0, Math.abs(y + 0.5 - (825 - top) * scale) - 0.4)
          if ((dx / (40 * scale)) ** 2 + (dy / (64 * scale)) ** 2 > 1) continue
          const i = (y * size + x) * 4
          pixels.copy(result, i, i, i + 3)
        }
      }
    }
    const framePng = await encode(result)
    icons['-' + name].push(framePng)
    await writeFile(path + '-' + name + '.png', framePng)
  }
}

// ICO directory followed by the same lossless PNGs used by modern browsers.
for (const [suffix, images] of Object.entries(icons)) {
  const directory = Buffer.alloc(6 + 16 * images.length)
  directory.writeUInt16LE(1, 2)
  directory.writeUInt16LE(images.length, 4)
  let offset = directory.length
  for (const [i, png] of images.entries()) {
    const entry = 6 + 16 * i
    directory[entry] = directory[entry + 1] = animatedSizes[i]
    directory.writeUInt16LE(1, entry + 4)
    directory.writeUInt16LE(32, entry + 6)
    directory.writeUInt32LE(png.length, entry + 8)
    directory.writeUInt32LE(offset, entry + 12)
    offset += png.length
  }
  await writeFile('public/favicon' + suffix + '.ico', Buffer.concat([directory, ...images]))
}
