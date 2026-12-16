import { INITIAL, orbit, challenge, assessment, utcDay, validDay, readRun, encodeRun, samples, stateAt } from './orbit-model.js'
import { flightView } from './orbit-view.js'

const $ = id => document.getElementById(id)
const text = (id, value) => { $(id).textContent = value }
const number = new Intl.NumberFormat('en-US', {maximumFractionDigits:0})
const km = x => number.format(x) + ' km'
const minutes = s => (s/60).toFixed(1) + ' min'
const speed = x => x.toFixed(3) + ' km/s'
const key = 'orbit-lab-v1'
const view = flightView($('sky'), $('flight'))
const controls = [$('near'), $('boost')]
const pair = () => controls.map(input => +input.value)
const snapshot = () => encodeRun(day, pair())
let day, own, target, matched, phase = .14, rate = 1
let playing = false, frame, last
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function updateProbe() {
  const pos = stateAt(own, phase)
  view?.move(own, phase, pos)
  text('distance', km(pos.r))
  text('speed', speed(pos.speed))
  text('elapsed', minutes(pos.t))
  $('phase').value = Math.round(phase*1000)
  $('phase').setAttribute('aria-valuetext', minutes(pos.t) + ' of ' + minutes(own.period))
}

function step(timestamp) {
  if (last != null) phase = (phase + (timestamp-last)*rate/24000) % 1
  last = timestamp
  updateProbe()
  frame = requestAnimationFrame(step)
}

function play(enabled) {
  playing = enabled
  $('play').setAttribute('aria-label', enabled ? 'Pause orbit' : 'Play orbit')
  $('play').classList.toggle('playing',enabled)
  cancelAnimationFrame(frame)
  last = null
  if (enabled && !document.hidden) frame = requestAnimationFrame(step)
}
$('play').onclick = () => play(!playing)
$('rate').onclick = () => {
  rate = rate === 4 ? .5 : rate*2
  text('rate', rate+'×')
  $('rate').setAttribute('aria-label', 'Change playback speed, now '+ rate +' times')
}
$('phase').oninput = () => { play(false); phase = +$('phase').value/1000; updateProbe() }
document.addEventListener('visibilitychange', () => play(playing))
reduced.addEventListener('change', e => { if (e.matches) play(false) })

function feedback(message = '') {
  text('feedback', message)
  $('share-url').hidden = true
}
function refresh() {
  feedback()
  own = orbit(...pair())
  const result = assessment(own,target)
  matched = result.matched
  for (const [name,value,format] of [['far',own.far,km],['period',own.period,minutes]]) {
    text('own-'+name,format(value))
    text('goal-'+name,format(target[name]))
  }
  for (const input of controls) {
    const label = input.id==='near' ? km(own.near) : own.percent+'% of circular'
    text(input.id+'-value',label)
    input.setAttribute('aria-valuetext',label)
    input.previousElementSibling.disabled = input.value===input.min
    input.nextElementSibling.disabled = input.value===input.max
  }
  const delta = d => Math.abs(d)<=.01+1e-12 ? 'in range' :
    (Math.abs(d)*100).toFixed(2)+'% '+(d<0?'low':'high')
  text('verdict',matched ? 'Orbit matched! Both measures are within 1%.' :
    'Far point '+delta(result.far)+' · Period '+delta(result.period))
  $('verdict').classList.toggle('matched',matched)
  text('hint',matched ? 'Next challenge' : 'Get a hint')
  $('clue').hidden = true
  $('flight').setAttribute('aria-label','Solid orbit from '+km(own.near)+' to '+km(own.far)+
    '. Dashed target reaches '+km(target.far)+'. Dots mark equal time intervals.')
  text('extremes','Your starting speed is '+speed(own.startSpeed)+'. At the far point it is '+speed(stateAt(own,.5).speed)+'. The marks on the solid path divide the period into twelve equal intervals.')
  text('parameters','e = '+own.e.toFixed(4)+'\na = rₚ / (1 − e) = '+km(own.a)+
    '\nrₐ = a(1 + e) = '+km(own.far)+'\nT = 2π√(a³/μ) = '+minutes(own.period))
  view?.plot(own,target)
  updateProbe()
}

function load(dayValue, setup=INITIAL) {
  day = dayValue
  target = challenge(day)
  $('mission').value = day
  phase = .14
  controls.forEach((input,i) => { input.value = setup[i] })
  refresh()
}
function openLink() {
  const run = readRun(location.hash)
  if (run) load(run.day,run.pair)
  else load(utcDay())
}
function reviseLink() {
  // Keep bookmark URLs accurate without creating history entries on slider drags.
  try { history.replaceState(null,'',snapshot()) } catch {}
}
window.addEventListener('hashchange',openLink)
$('mission').onchange = e => {
  if (!validDay(e.target.value)) { e.target.value = day; return }
  load(e.target.value); reviseLink()
}
$('today').onclick = () => { load(utcDay()); reviseLink() }
$('reset-orbit').onclick = () => { load(day); reviseLink() }
for (const input of controls) {
  input.oninput = () => { refresh(); reviseLink() }
  for (const b of input.parentElement.querySelectorAll('button')) {
    b.onclick = () => {
      if (b.dataset.step === '1') input.stepUp()
      else input.stepDown()
      input.oninput()
      if (b.disabled) input.focus()
    }
  }
}
$('hint').onclick = () => {
  if (matched) {
    const next = utcDay(new Date(Date.parse(day)+86400000))
    load(validDay(next) ? next : utcDay())
    reviseLink()
    feedback('New challenge for '+day+' UTC.')
    return
  }
  const {near,percent} = target
  text('clue', own.near === near ?
    'Keep this distance. '+(own.percent < percent ? 'Increase' : 'Decrease')+' speed until the far points line up.' :
    (own.near < near ? 'Increase' : 'Decrease')+' the closest distance first. Line up the two right-hand markers, then adjust speed.')
  $('clue').hidden = false
}
function stored() {
  try { return readRun(localStorage.getItem(key)) } catch { return null }
}
function savedControls() {
  const run = stored()
  $('load-orbit').hidden = $('forget').hidden = !run
  text('save-orbit-state',run ? 'Replace saved orbit' : 'Save on device')
  if (run) text('load-orbit','Load '+run.day)
}
$('save-orbit').onclick = () => {
  try {
    localStorage.setItem(key,snapshot())
    savedControls()
    feedback('Saved on this browser. Saving again replaces this orbit.')
  } catch { feedback('Saving is unavailable here. Copy the setup link instead.') }
}
$('load-orbit').onclick = () => {
  const run = stored()
  if (run) { load(run.day,run.pair); reviseLink(); feedback('Saved orbit loaded.') }
  else { savedControls(); feedback('The saved orbit is unavailable.') }
}
$('forget').onclick = () => {
  try {
    localStorage.removeItem(key)
    savedControls()
    $('save-orbit').focus()
    feedback('Saved orbit cleared.')
  } catch { feedback('Storage is unavailable here.') }
}
window.addEventListener('storage',savedControls)
$('copy-run').onclick = async () => {
  const url = location.origin + location.pathname + snapshot()
  try { await navigator.clipboard.writeText(url); feedback('Setup link copied with the challenge date and both controls.') }
  catch {
    feedback('Copy the selected link.')
    const input = $('share-url')
    input.value = url; input.hidden = false; input.focus(); input.select()
  }
}
$('csv').onclick = () => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([samples(own)],{type:'text/csv;charset=utf-8'}))
  a.download = 'orbit-'+day+'-'+pair().join('-')+'.csv'
  document.body.append(a)
  a.click(); a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  feedback('CSV prepared with 361 samples from one full orbit.')
}

openLink()
savedControls()
if (view) {
  new ResizeObserver(() => { view.resize(); view.plot(own,target); updateProbe() }).observe($('sky'))
} else {
  $('sky').parentElement.hidden = true
}
play(!reduced.matches && Boolean(view))
