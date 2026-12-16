import { icon } from './icons.mjs'
import { LIMITS, INITIAL } from '../src/orbit-model.js'

function slider(name, label, i) {
  const [min, max, step] = LIMITS[i]
  return `<div class="orb-control">
    <label for="${name}">${label} <span id="${name}-value"></span></label>
    <div class="orb-adjust">
      <button type="button" data-step="-1" aria-label="Decrease ${label.toLowerCase()}">${icon('minus')}</button>
      <input type="range" id="${name}" min="${min}" max="${max}" step="${step}" value="${INITIAL[i]}">
      <button type="button" data-step="1" aria-label="Increase ${label.toLowerCase()}">${icon('plus')}</button>
    </div></div>`
}

export function orbitLab() {
  return `<div class="orb-shell">
    <div class="orb-head"><h1>Orbit Lab</h1>
      <div class="orb-day"><label for="mission">Daily challenge</label>
        <input type="date" id="mission" min="2000-01-01" max="2099-12-31" required>
        <button type="button" id="today">Today</button>
      </div>
    </div>
    <noscript>Enable JavaScript to fly the orbit. You can still read the model below.</noscript>
    <div class="orb-lab">
      <figure class="orb-window">
        <div class="orb-legend"><span>Your orbit</span><span>Target</span></div>
        <div class="orb-stage">
          <canvas id="sky" aria-hidden="true"></canvas>
          <canvas id="flight" role="img" aria-label="The spacecraft travels around a fictional planet, with the target orbit shown as a dashed line."></canvas>
        </div>
        <figcaption>
          <div class="orb-telemetry">
            <span>Distance <b id="distance"></b></span><span>Speed <b id="speed"></b></span><span>Elapsed <b id="elapsed"></b></span>
          </div>
          <div class="orb-playback"><button id="play" type="button" aria-label="Play orbit">${icon('play')}${icon('motion')}</button>
            <input id="phase" aria-label="Elapsed fraction of one orbit" type="range" min="0" max="1000" value="140">
            <button id="rate" type="button" aria-label="Change playback speed">1×</button>
          </div>
        </figcaption>
      </figure>
      <section class="orb-controls" aria-labelledby="aim">
        <h2 id="aim">Match the gold orbit</h2>
        <p>Get the farthest distance and the time for one orbit within 1% of their targets.</p>
        <table aria-label="Orbit comparison">
          <thead><tr><th scope="col">Measure</th><th scope="col">Yours</th><th scope="col">Target</th></tr></thead>
          <tbody>
            <tr><th scope="row">Far point</th><td id="own-far"></td><td id="goal-far"></td></tr>
            <tr><th scope="row">Period</th><td id="own-period"></td><td id="goal-period"></td></tr>
          </tbody>
        </table>
        ${slider('near','Closest distance',0)}
        ${slider('boost','Speed at closest point',1)}
        <p class="orb-note">100% gives a circular orbit. A faster start stretches the far side. Distances start at the planet’s center.</p>
        <p role="status" id="verdict"></p>
        <div class="orb-actions"><button id="hint" class="primary">Get a hint</button><button id="reset-orbit">Reset</button></div>
        <p id="clue" role="status" hidden></p>
      </section>
    </div>
    <div class="orb-tools">
      <button id="save-orbit">${icon('archive')}<span id="save-orbit-state">Save on device</span></button>
      <button id="load-orbit" hidden>Load saved orbit</button>
      <button id="forget" hidden>Clear save</button>
      <button id="copy-run">${icon('copy')}Copy setup link</button>
      <button id="csv">Download CSV</button>
    </div>
    <div id="feedback" role="status"></div>
    <input id="share-url" aria-label="Select and copy setup link" readonly hidden>
    <details class="orb-notes">
      <summary>Inside the model ${icon('down')}</summary>
      <div class="orb-math">
        <div><h2>Why does the probe slow down?</h2>
        <p>Gravity pulls inward. On the way out it works against the probe’s motion. On the way back it speeds the probe up. Pause and move the time slider between the closest point and half a period to see the difference.</p>
        <p id="extremes"></p>
        <p>This is a planar two-body model with a negligible probe mass. The fictional planet has radius 4,000 km and gravitational parameter μ = 100,000 km³/s². We omit drag, other bodies and thrust after launch. The probe icon is enlarged. Playback compresses a period to 24 seconds at 1×.</p>
        </div><div><h2>Reproduce this run</h2>
        <p>Start at periapsis rₚ with tangential speed k√(μ/rₚ), where k is the speed percentage divided by 100. For k ≥ 1 in this lab, the eccentricity e = k² − 1.</p>
        <p class="orb-formulas" id="parameters"></p>
        <p>At time t, solve E − e sin E = 2πt/T for the eccentric anomaly E. The planet is at the origin. The probe starts on the positive x-axis, moving toward positive y.</p>
        <p class="orb-formulas">x = a(cos E − e)<br>y = a√(1 − e²) sin E</p>
        <p>The CSV uses 360 equal time intervals plus the closing sample. Check that the specific energy v²/2 − μ/r stays constant. The date selects the challenge in UTC.</p>
        <p>Further reading from Bryan Weber’s <cite>Orbital Mechanics &amp; Astrodynamics</cite> · <a href="https://orbital-mechanics.space/the-orbit-equation/elliptical-orbits/">Ellipse geometry</a> · <a href="https://orbital-mechanics.space/time-since-periapsis-and-keplers-equation/elliptical-orbits/">Kepler’s equation</a></p>
        </div>
      </div>
    </details>
    <nav class="orb-more" aria-label="Related topics"><a href="/explore/">From racing to orbits</a><a href="/gravity/">Gravitational waves</a><a href="/observatory/">The Observatory</a></nav>
  </div>`
}
