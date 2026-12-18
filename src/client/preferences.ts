import { all } from './dom.ts'
function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* Leave preferences session-only when storage is blocked. */
  }
}
function closeMenu(menu: HTMLDetailsElement, focus = false) {
  menu.open = false
  if (focus) menu.querySelector('summary')?.focus()
}
export function menus() {
  const menus = all<HTMLDetailsElement>('header details')
  for (const menu of menus) {
    menu.addEventListener('toggle', () => {
      menu.querySelector('summary')?.setAttribute('aria-expanded', String(menu.open))
      if (menu.open) for (const other of menus) if (other !== menu) closeMenu(other)
    })
    menu.addEventListener('focusout', (event) => {
      if (event.relatedTarget instanceof Node && !menu.contains(event.relatedTarget))
        closeMenu(menu)
    })
  }
  document.addEventListener('click', ({ target }) => {
    if (!(target instanceof Element)) return
    for (const menu of menus) if (!menu.contains(target) || target.closest('a')) closeMenu(menu)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') for (const menu of menus) if (menu.open) closeMenu(menu, true)
  })
}
export function preferences() {
  const root = document.documentElement
  const system = matchMedia('(prefers-color-scheme: dark)')
  const buttons = all('button[data-mode]')
  function apply() {
    const mode = root.dataset.mode || 'system'
    const dark = mode === 'dark' || (mode === 'system' && system.matches)
    root.dataset.theme = dark ? 'dark' : 'light'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#141432' : '#bfbcfc')
    for (const button of buttons)
      button.setAttribute('aria-pressed', String(mode === button.dataset.mode))
  }
  apply()
  system.addEventListener?.('change', apply)
  for (const button of buttons)
    button.addEventListener('click', () => {
      const mode = button.dataset.mode
      if (!mode) return
      root.dataset.mode = mode
      remember('portfolio-theme', mode)
      apply()
      const menu = button.closest('details')
      if (menu) closeMenu(menu, true)
    })
  const links = all('a[data-lang]')
  for (const link of links)
    link.addEventListener('click', () => remember('portfolio-language', link.lang))
  // A shared link always wins over a saved preference.
  try {
    const preferred = localStorage.getItem('portfolio-language')
    const option = links.find((link) => link.lang === preferred)
    if (option && preferred !== root.lang) option.parentElement?.prepend(option)
  } catch {
    /* Keep the configured order. */
  }
}
