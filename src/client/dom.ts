export function all<T extends HTMLElement = HTMLElement>(
  selector: string,
  root: ParentNode = document,
) {
  return Array.from(root.querySelectorAll<T>(selector))
}
export function select(buttons: HTMLElement[], current: HTMLElement) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === current))
}
export function modified(event: MouseEvent) {
  return event.ctrlKey || event.shiftKey || event.metaKey || event.altKey
}
