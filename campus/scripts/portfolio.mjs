import { icon } from './icons.mjs'
import { LENGTH, trackAt } from '../games/track.js'

const sessions = [
  ['orbit-lab', 'Orbit Lab', 'Daily challenge', 'planet'],
  ['lap-replay', 'Lap Replay', 'Telemetry', 'pulse'],
  ['explore', 'Visual Math', 'Interactive models', 'curve'],
  ['campus', '3D Campus', 'Virtual tour', 'box'],
]
const glyphs = {
  planet:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="12" ry="3" transform="rotate(-32 12 12)"/>',
  pulse:'<path d="M1 12h5l3-8 5 16 3-8h6"/>',
  curve:'<path d="M2 12c0-6 5-7 10 0s10 6 10 0-5-7-10 0-10 6-10 0Z"/>',
  arrow:'<path d="M6 18 18 6M6 6h12v12"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  left:'<path d="m15 5-7 7 7 7"/>',
  cube:'<path d="M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10"/>',
  flag:'<path d="M3 22 6 3c6-3 9 3 16 0l-2 12c-7 3-10-3-16 0"/><path stroke="none" fill="currentColor" d="m6 3 5-.6-.5 4-5 .6Zm4.5 3.4 5.5 1-.6 4-5.5-1ZM17 4l5-1-.6 4-5 1Zm-12 7 5-.6-.7 4L4 15Zm10.5.4 5-.6-.5 4-5 1Z"/>',
}
const symbol = id => glyphs[id] ? `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${glyphs[id]}</svg>` : icon(id)

// Sample by arc length so the map stays in sync with the drivable circuit.
function circuit() {
  const path = Array.from({length:160},(_,i)=>{
    const {x,z}=trackAt(i*LENGTH/160)
    return Math.round(x)+','+Math.round(z)
  }).join(' ')
  return `<div class="circuit">
    <a href="/paddock/" aria-label="Alpine Circuit setup and lessons">
      <svg viewBox="-310 -275 620 535" aria-hidden="true">
        <path d="M${path}Z" fill="none" stroke="currentColor" stroke-width="19" stroke-linejoin="round"/>
        <circle r="30" cx="270" cy="0" fill="#ff3926" stroke="white" stroke-width="10"/>
      </svg>
      <span>Alpine Circuit<small>${(LENGTH/1000).toFixed(2)} km</small></span>
    </a>
    <button id="motion" aria-label="Pause animation" hidden>${icon('motion')}${icon('play')}</button>
  </div>`
}
const paints = ['Vermilion','Electric blue','Jade','Pearl']
function showroom(){
  return `<dialog id="studio" aria-labelledby="model-title">
    <div class="viewer">
      <div class="studio-head"><div><small>3D studio</small><h2 id="model-title">Formula 33</h2></div>
      <button aria-label="Close studio" data-close autofocus>${icon('close')}</button></div>
      <div class="stage"><span role="status">Setting up the car…</span></div>
      <div class="model-tools" hidden>
        <div class="rotation"><button aria-label="Rotate left" data-turn="-1">${symbol('left')}</button>
          <button id="spin" aria-label="Pause rotation">${icon('motion')}${icon('play')}</button>
          <button aria-label="Rotate right" data-turn="1">${symbol('right')}</button></div>
        <div role="group" aria-label="Paint" class="paint">${paints.map((p,i)=>`<button aria-label="${p}" title="${p}" data-paint="${i}" aria-pressed="${i===0}"></button>`).join('')}</div>
        <p>Drag to rotate · Paint changes apply in the studio</p>
      </div>
    </div>
  </dialog>`
}
export function portfolio() {
  return `<h1 class="reader-only">Devon Akins</h1>
    <section class="grid-hero" aria-labelledby="race-title">
      <div class="vista"><img src="/assets/velocity.webp" width="1942" height="809" alt="" fetchpriority="high"></div>
      <div class="grid-content">
        <a class="overline" href="/paddock/">${symbol('flag')} Racing simulator</a>
        <h2 id="race-title">Formula <span>Physics</span></h2>
        <p>Drive the Alpine Circuit. Discover the physics behind every turn.</p>
        <div class="race-links">
          <a href="/formula-physics/">${icon('play')}Start racing</a>
          <a href="/garage/" id="inspect">${symbol('cube')}<span>Garage</span></a>
        </div>
      </div>
      ${circuit()}
    </section>
    <section class="lab-grid" aria-labelledby="labs-heading">
      <div class="grid-label"><h2 id="labs-heading">Interactive labs</h2><a href="/laboratory/">View all ${symbol('right')}</a></div>
      <div class="lab-tiles">${sessions.map(([key,title,desc,mark])=>`
        <a class="tile" href="/${key}/"><span class="tile-icon">${symbol(mark)}</span>
          <span class="tile-caption"><span><small>${desc}</small><strong>${title}</strong></span>${symbol('arrow')}</span></a>`).join('')}
      </div>
    </section>
    <div class="work-links">
      <section><h2>Learn at your pace</h2>
        <a href="/paddock/">${symbol('flag')} Racing lessons ${symbol('right')}</a>
        <a href="/clock/">${icon('compass')} Arithmetic on a clock ${symbol('right')}</a>
        <a href="/academy/">${icon('book')} Free courses and lessons ${symbol('right')}</a>
        <a href="/research/cryptographic-migration/">${icon('archive')} How long must a secret last? ${symbol('right')}</a>
      </section>
      <section><h2>Behind the lab</h2>
        <p>I’m Devon Akins. I build software and write about math. I made these labs so you can try an idea, change one thing and see what happens.</p>
        <div><a href="/about/">My work</a><a href="/resume/">Résumé</a><a href="/open-door/">Ask me a question</a></div>
      </section>
    </div>
    ${showroom()}`
}
