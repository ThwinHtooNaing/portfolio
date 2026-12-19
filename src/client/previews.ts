import { all, modified, select } from './dom.ts'
import { formatNumber } from '../i18n/format.ts'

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
    // When the browser forwards Escape, dismiss just the top layer.
    dialog.addEventListener('cancel', (event) => {
      const active = document.fullscreenElement
      if (active && dialog.contains(active)) {
        event.preventDefault()
        void document.exitFullscreen()
      }
    })
    dialog.addEventListener('close', () => {
      frame?.removeAttribute('src')
      launch.focus({ preventScroll: true })
    })
  }
  for (const gallery of all('section.gallery')) bindGallery(gallery)
}
function bindGallery(gallery: HTMLElement) {
  const shots = all('[data-shot]', gallery)
  const full = gallery.querySelector<HTMLAnchorElement>('.full')
  const image = full?.querySelector('img')
  const counter = gallery.querySelector('.galleryControls bdi')
  const caption = counter?.parentElement
  if (!full || !image || !counter || !caption || !shots.length) return
  const locale = document.documentElement.lang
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
    counter.textContent =
      formatNumber(locale, current + 1) + ' / ' + formatNumber(locale, shots.length)
    caption.replaceChildren(counter, ' · ' + name)
  }
  // WebKit can leave focus on the dialog after a click. Keep arrow keys in the gallery.
  const bindButton = (button: HTMLElement, index: () => number) => {
    button.addEventListener('click', () => {
      show(index())
      button.focus({ preventScroll: true })
    })
  }
  shots.forEach((button, index) => bindButton(button, () => index))
  for (const button of all('[data-move]', gallery))
    bindButton(button, () => current + Number(button.dataset.move))
  gallery.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const nextKey = getComputedStyle(gallery).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    show(current + (event.key === nextKey ? 1 : -1))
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
