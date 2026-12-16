const $ = (s) => document.querySelector(s)
const scene = $('.scene'),
  frame = $('.map-window'),
  status = $('#map-status')
const controls = document.querySelectorAll('[data-zoom]')
let level = 0,
  x = 0,
  y = 0,
  drag
const scale = () => 1 + level * 0.25
const clamp = (n, b) => Math.max(-b, Math.min(b, n))
function update() {
  x = clamp(x, (frame.clientWidth * (scale() - 1)) / 2)
  y = clamp(y, (frame.clientHeight * (scale() - 1)) / 2)
  scene.style.transform =
    'translate(' + x + 'px,' + y + 'px) scale(' + scale() + ')'
  scene.style.setProperty('--inverse', 1 / scale())
  frame.classList.toggle('magnified', !!level)
  controls[0].disabled = level === 0
  controls[1].disabled = level === 4
}
controls.forEach(
  (btn) =>
    (btn.onclick = () => {
      const n = Number(btn.dataset.zoom)
      if (n === 0) scene.style.transition = 'none'
      else scene.style.removeProperty('transition')
      level = n ? Math.max(0, Math.min(4, level + n)) : 0
      update()
      status.textContent =
        'Zoom ' +
        scale() * 100 +
        '%.' +
        (level ? ' Drag the map or use the arrow keys to pan.' : '')
    }),
)
frame.onpointerdown = (e) => {
  if (!level || e.button !== 0 || e.target.closest('a')) return
  frame.setPointerCapture(e.pointerId)
  drag = [e.clientX - x, e.clientY - y]
  scene.classList.add('dragging')
}
frame.onpointermove = (e) => {
  if (!drag) return
  x = e.clientX - drag[0]
  y = e.clientY - drag[1]
  update()
}
frame.onlostpointercapture = () => {
  drag = null
  scene.classList.remove('dragging')
}
window.addEventListener('resize', update)
document.addEventListener('keydown', (e) => {
  if (frame.hidden || !level || document.querySelector('dialog[open],details[open]')) return
  const delta = {
    ArrowLeft: [60, 0],
    ArrowRight: [-60, 0],
    ArrowUp: [0, 60],
    ArrowDown: [0, -60],
  }[e.key]
  if (delta) {
    e.preventDefault()
    x += delta[0]
    y += delta[1]
    update()
  }
})
frame.onfocusin = (e) => {
  const pin = e.target.closest('.pin')
  if (level && pin && pin.matches(':focus-visible')) {
    x = (frame.clientWidth / 2 - pin.offsetLeft) * scale()
    y = (frame.clientHeight / 2 - pin.offsetTop) * scale()
    update()
  }
}
// Short, slow glints. No background animation on mobile or with reduced motion.
if (
  matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 900px)')
    .matches
) {
  for (let i = 0; i < 40; i++) {
    const star = document.createElement('i')
    star.style.left = ((i * 71 + 12) % 101) + '%'
    star.style.top = ((i * 37 + 1) % 94) + '%'
    star.style.animationDelay = (i % 16) / 5 + 's'
    $('.stars').append(star)
  }
}
// Generate a quiet, slowly changing chord locally, only after explicit activation.
const sound = $('#sound')
let context
function mute() {
  context?.close().catch(() => {})
  context = undefined
  sound.setAttribute('aria-pressed', 'false')
  sound.lastElementChild.textContent = 'Sound off'
}
sound.onclick = async () => {
  if (context) {
    mute()
    return
  }
  try {
    const audio = new AudioContext()
    context = audio
    await audio.resume()
    if (context !== audio) return
    for (const [i, f] of [
      110, 164.81, 220.2, 277.18, 329.63, 493.88,
    ].entries()) {
      const osc = audio.createOscillator(),
        vol = audio.createGain()
      osc.frequency.value = f
      const depth = audio.createGain(),
        pulse = audio.createOscillator()
      pulse.frequency.value = 0.032 + i * 0.013
      depth.gain.value = 0.009 / (i + 1)
      vol.gain.value = 0.013 / (i + 1)
      pulse.connect(depth).connect(vol.gain)
      osc.connect(vol).connect(audio.destination)
      osc.start()
      pulse.start()
    }
    sound.setAttribute('aria-pressed', 'true')
    sound.lastElementChild.textContent = 'Sound on'
  } catch {
    mute()
    sound.lastElementChild.textContent = 'Audio unavailable'
  }
}
window.addEventListener('pagehide', mute)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) mute()
})
