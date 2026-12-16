import {icon} from './icons.mjs'
export function replay() {
  return `<section class="replay-bay">
    <div class="deck-top">
      <div><div class="ticker"><i></i> Alpine circuit</div><h1>Lap replay</h1></div>
      <div class="launch"><a href="/garage/" class="adjust">${icon('settings')} Garage</a><a class="go" href="/formula-physics/">${icon('play')} Race now</a></div>
    </div>
    <noscript>Turn on JavaScript to play the simulated lap.</noscript>
    <section class="lap-panel" aria-label="Interactive telemetry">
      <div class="lap-visual">
        <div class="legend"><span id="lap-source">Simulated pace lap</span><span id="ghost-label" hidden>Ghost</span></div>
        <div class="lap-numbers"><span id="elapsed"></span><span id="gap"></span></div>
        <svg id="lap-map" viewBox="-345 -288 680 545" role="img" aria-label="Alpine circuit with a driver marker and three equal distance sectors">
          <defs>
            <pattern id="ticks" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#8095be" stroke-opacity=".14"/></pattern>

          </defs>
          <rect x="-345" y="-288" height="545" width="680" fill="url(#ticks)"/>
          <g id="circuit-lines" fill="none" stroke-linecap="round" stroke-linejoin="round"></g>
          <circle id="rival-dot" r="10" fill="#53e1ff" stroke="#030919" stroke-width="3" visibility="hidden"/>
          <g id="driver-dot"><circle r="26" fill="#ff4b2644"/><circle r="12" stroke="white" stroke-width="4" fill="#ff4930"/></g>
        </svg>
        <div class="sector-picker" aria-label="Jump to a sector" role="group">
          ${[1,2,3].map(i=>`<button type="button"><span>Sector ${i}</span><b></b><small></small></button>`).join('')}
        </div>
      </div>
      <div class="instruments">
        <div class="instrument-title"><span>Speed</span><span id="distance"></span></div>
        <div class="dash-value"><strong id="velocity"></strong> km/h</div>
        <div class="accel" id="acceleration"></div>
        <div class="data-plot">
          <svg viewBox="0 0 600 132" preserveAspectRatio="none" id="speed-chart" role="img" aria-label="Speed by track distance. Use the slider to inspect the values.">
            <defs><linearGradient id="under" x2="0" y2="100%"><stop stop-color="#ff5c36" stop-opacity=".48"/><stop offset="1" stop-color="#ff5c36" stop-opacity=".02"/></linearGradient></defs>
            <path d="M0 32H600 M0 64H600 M0 96H600 M200 0V132 M400 0V132" stroke="#ffffff28" fill="none"/>
            <path id="fill-speed" fill="url(#under)"/><path id="race-speed" stroke="#ff644a" stroke-width="3" fill="none"/>
            <path id="pace-speed" stroke="#6fe4f6" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
            <path id="marker" stroke="white" stroke-width="2" d="M0 0V132"/>
          </svg>
          <input id="scrub" type="range" aria-label="Lap distance in meters" min="0" step="any" value="0">
        </div>
        <div class="playback"><button id="run" class="go">${icon('play')} Play lap</button>
        <button id="rate" aria-label="Playback speed 1×">1×</button><button id="peak">Peak speed</button></div>
        <div id="final-time"></div><p id="strategy" hidden></p>
      </div>
    </section>
    <section class="wing-study">
      <div><div class="ticker"><i></i> Aerodynamics</div><h2>Same speed, different wing.</h2>
      <p id="wing-explain">Pause on a bend or a straight. Change the wing setting to compare the force of the air at that exact speed.</p>
      <div class="wing-options" role="group" aria-label="Compare wing settings"><button>Low</button><button>Balanced</button><button>High</button></div></div>
      <div class="wing-results"><div><span>Drag</span><strong id="drag"></strong></div><div><span>Downforce</span><strong id="down"></strong></div>
      <p id="difference"></p><a id="try-wing" href="/garage/">Try this wing in the garage</a></div>
    </section>
    <p class="data-note" id="provenance"></p>
    <div class="foot-actions"><a href="/learn/telemetry/">Learn about acceleration</a><a href="/explore/">Down the rabbit hole</a><button id="discard" hidden>Clear my lap</button></div>
  </section>`
}
