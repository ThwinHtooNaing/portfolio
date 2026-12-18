import { all, modified } from './dom.ts'
const sectionOffset = 32
export function navigation() {
  const header = document.querySelector<HTMLElement>('.siteHeader')
  if (!header) return
  const links = all('[data-nav]', header)
  const home = header.classList.contains('overlay')
  const base = home ? 'home' : 'projects'
  const baseState =
    header.querySelector('[data-nav][aria-current]')?.getAttribute('aria-current') ?? 'page'
  const projects = document.getElementById('projects')
  const about = document.getElementById('about')
  const contact = document.getElementById('contact')
  const update = () => {
    header.classList.toggle('scrolled', scrollY > 0)
    const line = header.offsetHeight + sectionOffset
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    let active = base
    if (home && projects && projects.getBoundingClientRect().top <= line) active = 'projects'
    if (about && about.getBoundingClientRect().top <= line) active = 'about'
    if ((contact && contact.getBoundingClientRect().top <= line) || atEnd) {
      active =
        location.hash === '#about' && about && about.getBoundingClientRect().top >= 0
          ? 'about'
          : 'contact'
    }
    for (const link of links) {
      if (link.dataset.nav === active)
        link.setAttribute('aria-current', active === base ? baseState : 'location')
      else link.removeAttribute('aria-current')
    }
  }
  // A short footer may never cross the header. Also observe the page boundaries.
  let sections: IntersectionObserver | undefined
  let edges: IntersectionObserver | undefined
  function observe() {
    sections?.disconnect()
    if ('IntersectionObserver' in window) {
      const bottom = Math.max(0, innerHeight - (header?.offsetHeight ?? 0) - sectionOffset)
      sections = new IntersectionObserver(update, { rootMargin: '0px 0px -' + bottom + 'px 0px' })
      for (const section of [projects, about, contact]) if (section) sections.observe(section)
      edges ??= new IntersectionObserver(update, { threshold: [0, 1] })
      for (const edge of all('#top,.pageEnd')) edges.observe(edge)
    }
    update()
  }
  if (!('IntersectionObserver' in window))
    document.addEventListener('scroll', update, { passive: true })
  observe()
  window.addEventListener('resize', observe)
  window.addEventListener('pagehide', () => {
    sections?.disconnect()
    edges?.disconnect()
  })
  window.addEventListener('pageshow', (event) => (event.persisted ? observe() : update()))
  document.addEventListener('scrollend', update)
  window.addEventListener('hashchange', update)
  window.addEventListener('popstate', () => requestAnimationFrame(update))
  if (home)
    for (const link of all<HTMLAnchorElement>('[data-nav="home"],.brand')) {
      link.addEventListener('click', (event) => {
        if (modified(event)) return
        event.preventDefault()
        if (location.hash || scrollY > 0) history.pushState(null, '', link.href)
        window.scrollTo(0, 0)
      })
    }
}
