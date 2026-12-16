const hero = document.querySelector('.grid-hero')
const studio = document.querySelector('#studio')
const inspect = document.querySelector('#inspect')
const motion = document.querySelector('#motion')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const track = hero.querySelector('.circuit path')
const marker = hero.querySelector('.circuit circle')
const length = track.getTotalLength()
let paused = reduced.matches, visible = true, frame = 0, last = 0, distance = 0

function animate(time) {
  if (last && time-last < 32) {
    frame = requestAnimationFrame(animate)
    return
  }
  distance = (distance + Math.min(time-last,65)*length/11500) % length
  last = time
  const {x,y}=track.getPointAtLength(distance)
  marker.setAttribute('cx', x)
  marker.setAttribute('cy', y)
  frame = requestAnimationFrame(animate)
}
function update() {
  cancelAnimationFrame(frame)
  const running = visible && !document.hidden && !paused && !studio.open
  hero.classList.toggle('moving',running)
  motion.classList.toggle('paused',paused)
  motion.setAttribute('aria-label',paused ? 'Play animation' : 'Pause animation')
  last = 0
  if (running && track.getBoundingClientRect().width) frame = requestAnimationFrame(animate)
}
motion.hidden = false
motion.onclick = () => { paused = !paused; update() }
document.addEventListener('visibilitychange',update)
window.addEventListener('resize',update)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(hero)
reduced.addEventListener('change',()=>{paused = reduced.matches; update()})
update()

// The normal garage link remains usable without JavaScript or on import failure.
inspect.querySelector('span').textContent = 'View in 3D'
inspect.setAttribute('aria-haspopup','dialog')
inspect.setAttribute('aria-controls','studio')
let viewer, loading = false
studio.addEventListener('close',()=>{viewer?.stop();update()})
inspect.addEventListener('click',async e=>{
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  studio.showModal()
  update()
  if (loading) return
  if (viewer) return viewer.start()
  loading = true
  const message = studio.querySelector('[role=status]')
  try {
    const {createStudio} = await import('./showroom.js')
    viewer = createStudio(studio, reduced)
    if (studio.open) viewer.start()
    message.hidden = true
  } catch {
    message.textContent = '3D is unavailable here. '
    const link = document.createElement('a')
    link.href = '/garage/'
    link.textContent = 'Open the garage'
    message.append(link)
  } finally { loading=false }
})

// Fine pointers can shift the lab labels above the artwork. Touch keeps the
// native horizontal swipe. No device-orientation permission or tracking.
const precise = matchMedia('(hover:hover) and (pointer:fine)')
for (const tile of document.querySelectorAll('.tile')) {
  const reset = () => {
    for (const name of ['--tilt-x','--tilt-y','--light-x','--light-y'])
      tile.style.removeProperty(name)
  }
  tile.addEventListener('pointermove',event=>{
    if (reduced.matches || !precise.matches || event.pointerType==='touch') return
    const bounds=tile.getBoundingClientRect()
    const x=(event.clientX-bounds.left)/bounds.width
    const y=(event.clientY-bounds.top)/bounds.height
    tile.style.setProperty('--tilt-x',(0.5-y)*8+'deg')
    tile.style.setProperty('--tilt-y',(x-0.5)*10+'deg')
    tile.style.setProperty('--light-x',x*100+'%')
    tile.style.setProperty('--light-y',y*100+'%')
  })
  tile.addEventListener('pointerleave',reset)
  tile.addEventListener('pointercancel',reset)
  reduced.addEventListener('change',reset)
}
