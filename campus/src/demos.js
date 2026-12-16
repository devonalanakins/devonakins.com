import { models } from './models.js'
for (const panel of document.querySelectorAll('[data-model]')) {
  const model = models[panel.dataset.model],
    sliders = [...panel.querySelectorAll('input')]
  const chart = panel.querySelector('svg'),
    play = panel.querySelector('[data-trace]')
  const caption = panel.querySelector('figcaption'),
    result = caption.querySelector('strong'),
    detail = caption.querySelector('span')
  function render() {
    const values = sliders.map((s) => s.valueAsNumber)
    const data = model.plot(values)
    sliders.forEach((input, i) => {
      input.nextElementSibling.textContent = values[i]
    })
    chart.innerHTML = data.svg
    result.textContent = data.result
    detail.textContent = data.detail
  }
  let timer
  function stop() {
    clearInterval(timer)
    timer = undefined
    if (play) play.textContent = 'Trace'
    caption.setAttribute('aria-live', 'polite')
  }
  panel.addEventListener('input', () => {
    stop()
    render()
  })
  panel.querySelector('[data-reset]').onclick = () => {
    stop()
    sliders.forEach((s) => (s.value = s.defaultValue))
    render()
  }
  if (play)
    play.onclick = () => {
      if (timer) {
        stop()
        return
      }
      const time = sliders.at(-1)
      if (time.valueAsNumber === 100) time.value = 0
      caption.setAttribute('aria-live', 'off')
      play.textContent = 'Pause'
      timer = setInterval(() => {
        time.stepUp()
        render()
        if (time.valueAsNumber >= 100) stop()
      }, 60)
    }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  panel.querySelector('.controls').hidden = false
}
