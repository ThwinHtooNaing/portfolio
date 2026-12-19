export function heroMotion() {
  const hero = document.querySelector<HTMLElement>('.hero')
  if (!hero) return
  const pauseScene = document.querySelector<HTMLInputElement>('.sceneMotion input')
  const motion = matchMedia(
    '(prefers-reduced-motion: no-preference) and (hover:hover) and (min-width:921px)',
  )
  const reset = () =>
    ['--tilt', '--dx', '--dy', '--drift'].forEach((key) => hero.style.removeProperty(key))
  hero.addEventListener('pointermove', (event) => {
    if (!motion.matches || pauseScene?.checked || hero.hasAttribute('data-paused')) return
    const rect = hero.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    hero.style.setProperty('--tilt', -y * 7 + 'deg')
    hero.style.setProperty('--drift', x * 26 + 'px')
    hero.style.setProperty('--dx', x * 42 + 'px')
    hero.style.setProperty('--dy', y * 32 + 'px')
  })
  hero.addEventListener('pointerleave', reset)
  pauseScene?.addEventListener('change', reset)
  motion.addEventListener?.('change', reset)
  if (!('IntersectionObserver' in window)) return
  let visible = true
  const pause = () => hero.toggleAttribute('data-paused', !visible || document.hidden)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    pause()
  })
  observer.observe(hero)
  document.addEventListener('visibilitychange', pause)
  window.addEventListener('pagehide', () => observer.disconnect())
  window.addEventListener('pageshow', () => observer.observe(hero))
}
