import { all, select } from './dom.ts'
export function stories() {
  const choices = all('[data-article]')
  for (const button of choices)
    button.addEventListener('click', () => {
      select(choices, button)
      for (const story of all('[data-story]'))
        story.hidden = story.dataset.story !== button.dataset.article
      const note = document.querySelector<HTMLElement>('.notice')
      if (note) note.hidden = button.dataset.article !== 'en'
    })
  for (const flow of all('.flow')) {
    const buttons = all('[data-flow]', flow)
    const panels = all('.diagram', flow)
    buttons.forEach((button, index) =>
      button.addEventListener('click', () => {
        select(buttons, button)
        panels.forEach((panel, position) => (panel.hidden = position !== index))
      }),
    )
    panels.forEach(walkthrough)
  }
}
function walkthrough(panel: HTMLElement) {
  const steps = all('[data-step]', panel)
  const examples = all('[data-example]', panel)
  const description = panel.querySelector('p')
  if (!description || !steps.length) return
  let index = 0
  const show = (position: number) => {
    index = position
    select(steps, steps[index])
    for (const example of examples) example.hidden = Number(example.dataset.example) !== index
    description.textContent = steps[index].dataset.desc ?? ''
  }
  steps.forEach((step, position) => step.addEventListener('click', () => show(position)))
  const next = panel.querySelector('[data-next]')
  next?.addEventListener('click', () => {
    show((index + 1) % steps.length)
    // An example or a longer description can push the focused control offscreen.
    next.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  })
}
