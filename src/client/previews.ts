import { all, modified, select } from './dom.ts'

export function previews() {
  for (const launch of all('.launch')) {
    const dialog = launch.nextElementSibling
    if (
      !('HTMLDialogElement' in window) ||
      !(dialog instanceof HTMLDialogElement) ||
      !dialog.showModal
    )
      continue
    const frame = dialog.querySelector('iframe')
    launch.addEventListener('click', (event) => {
      if (modified(event)) return
      event.preventDefault()
      dialog.showModal()
      if (frame?.dataset.src) frame.src = frame.dataset.src
    })
    // Stop audio and release the third-party document on close.
    dialog.addEventListener('close', () => frame?.removeAttribute('src'))
  }
  for (const gallery of all('section.gallery')) bindGallery(gallery)
}
function bindGallery(gallery: HTMLElement) {
  const shots = all('[data-shot]', gallery)
  const full = gallery.querySelector<HTMLAnchorElement>('.full')
  const image = full?.querySelector('img')
  const caption = gallery.querySelector('.galleryControls strong')
  if (!full || !image || !caption || !shots.length) return
  let current = 0
  const show = (index: number) => {
    current = (index + shots.length) % shots.length
    const button = shots[current]
    const source = button.querySelector('img')?.src
    if (!source) return
    const name = button.getAttribute('aria-label') ?? ''
    select(shots, button)
    full.href = image.src = source
    image.alt = name
    caption.textContent = current + 1 + ' / ' + shots.length + ' · ' + name
  }
  shots.forEach((button, index) => button.addEventListener('click', () => show(index)))
  for (const button of all('[data-move]', gallery))
    button.addEventListener('click', () => show(current + Number(button.dataset.move)))
  gallery.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    show(current + (event.key === 'ArrowLeft' ? -1 : 1))
    if (event.target instanceof HTMLElement && shots.includes(event.target)) shots[current].focus()
  })
  bindFullscreen(gallery, full)
}
function bindFullscreen(gallery: HTMLElement, full: HTMLAnchorElement) {
  const expanded = (on: boolean) =>
    full.setAttribute('aria-label', (on ? full.dataset.shrink : full.dataset.expand) ?? '')
  gallery.addEventListener('fullscreenchange', () =>
    expanded(document.fullscreenElement === gallery),
  )
  full.addEventListener('click', async (event) => {
    if (modified(event)) return
    event.preventDefault()
    if (document.fullscreenElement === gallery) return document.exitFullscreen()
    const active = gallery.closest<HTMLDialogElement>('.expandedGallery')
    if (active) return active.close()
    if (document.fullscreenEnabled) {
      try {
        await gallery.requestFullscreen()
        return
      } catch {
        /* Use an in-page dialog instead. */
      }
    }
    const overlay = document.createElement('dialog')
    if (!overlay.showModal) {
      location.href = full.href
      return
    }
    overlay.className = 'expandedGallery'
    overlay.setAttribute('aria-label', gallery.getAttribute('aria-label') ?? '')
    gallery.before(overlay)
    overlay.append(gallery)
    overlay.showModal()
    expanded(true)
    full.focus()
    overlay.addEventListener(
      'close',
      () => {
        overlay.replaceWith(gallery)
        expanded(false)
        full.focus()
      },
      { once: true },
    )
  })
}
