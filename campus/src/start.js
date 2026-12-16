const world = document.querySelector('[data-world]'),
  map = document.querySelector('[data-flat]')
const body = document.body,
  status = document.querySelector('#map-status')
const preference = new URLSearchParams(location.search).get('view')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const explicit = preference === 'world'
world.href = '/campus/?view=world'
map.href = '/campus/?view=map'
world.hidden = false
function fallback() {
  body.classList.remove('walking', 'flying', 'inside', 'roaming')
  document.querySelector('#world').hidden = true
  document.querySelector('.map-window').hidden = false
  document.querySelector('.world-tools').hidden = true
  document.querySelector('.zoom').hidden = false
  map.setAttribute('aria-current', 'page')
  world.removeAttribute('aria-current')
  world.hidden = true
  status.textContent =
    '3D is unavailable on this device. The illustrated map is ready.'
  status.className = 'render-note'
  setTimeout(() => (status.className = 'sr'), 6200)
}
if (
  explicit ||
  (preference !== 'map' && !reduced.matches && !navigator.connection?.saveData)
) {
  body.classList.add('loading-world')
  status.textContent = 'Opening the 3D campus…'
  world.setAttribute('aria-busy', 'true')
  const view = document.querySelector('#view')
  try {
    const context = view.getContext('webgl2', {
      antialias: innerWidth >= 820,
      alpha: false,
    })
    if (!context) throw Error('WebGL 2 unavailable')
    const { visit } = await import('./world.js')
    await visit(view, context, reduced, fallback)
    status.textContent = '3D campus ready.'
    world.setAttribute('aria-current', 'page')
    map.removeAttribute('aria-current')
  } catch (error) {
    console.warn('Campus fallback', error)
    fallback()
  } finally {
    world.removeAttribute('aria-busy')
    body.classList.remove('loading-world')
  }
}
