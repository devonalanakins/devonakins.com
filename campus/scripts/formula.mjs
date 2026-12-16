import {icon} from './icons.mjs'
import {referenceLap} from '../games/telemetry.js'

export function formula(){
 const splits=referenceLap().samples.map(p=>[+p.distance.toFixed(3),+p.time.toFixed(4)])
 return `<section class="track" aria-label="Alpine circuit">
<canvas id="race-view" aria-label="3D racing view" hidden></canvas>
<div id="flat" hidden><canvas id="radar" aria-label="Circuit and driver positions"></canvas></div>
<div class="hud">
 <div class="race-top"><div class="position"><b id="place">2 / 2</b><small id="split">Pace ghost</small></div>
 <div class="lap"><small id="sector">Sector 1 / 3</small><b id="time">00:00.00</b></div>
 <output id="delta" aria-live="off" aria-label="Corrected gap to ghost in seconds" data-pace='${JSON.stringify(splits)}'>0.00 s</output>
 <div class="race-tools"><button id="switch-view" aria-label="Switch to onboard camera" title="Switch camera (C)">${icon('camera')}</button><button id="audio" aria-label="Engine sound" aria-pressed="false">${icon('wave')}</button><button id="pause" aria-label="Pause race">${icon('motion')}</button></div></div>
 <canvas id="route" width="420" height="280" aria-label="Track map"></canvas>
 <div id="line-guide" hidden><b id="line-mark">▲</b></div>
 <div id="lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
 <div class="call" role="status" id="call"></div>
 <div class="meters"><div class="rev"><i id="rev"></i></div><div class="speedo"><b id="gear" aria-label="Gear">1</b><strong id="speed">0</strong><span>km/h</span></div>
 <small id="tip">Ready</small><small id="progress"></small></div>
 <div class="drive">
 <div id="steering"><button id="left" aria-label="Steer left">‹</button><button id="right" aria-label="Steer right">›</button><i id="stick"></i></div>
 <button id="brake">Brake</button>
 <div class="power"><div class="battery"><span id="energy">Boost 100%</span><i id="store"></i></div>
 <button id="gas" aria-label="Gas" aria-description="Hold to drive. Slide up while holding for boost."><svg aria-hidden="true" viewBox="0 0 48 24"><path d="M5 20L24 11L43 20 M5 11L24 2L43 11"/></svg>Gas</button></div>
 </div>
</div>
<div id="overlay"><div id="brief">
 <div class="details">
 <button id="install-release" data-release="RACE_RELEASE_ID" hidden>New version available · Reload</button>
 <span class="ticker"><i></i> Time trial &nbsp; / &nbsp; 1 lap</span><h1 id="title">Alpine circuit</h1>
 <p id="mission">Beat the cyan ghost. Each trip off the track costs two seconds.</p>
 <div id="summary"></div><p id="keys"></p><p id="pad">Controller · A to start, triggers to drive, RB for boost.</p>
 </div>
 <div id="analysis" hidden><label for="sample">Speed by distance<br><output id="reading"></output></label>
 <canvas id="trace" width="800" height="120" aria-label="Lap speed from start to finish"></canvas>
 <input type="range" id="sample" min="0" value="0"><a id="review-lap" href="/lap-replay/">${icon('replay')} Replay my lap</a><span id="save-warning"></span></div>
 <div class="launch"><button class="go" id="start">${icon('play')} Start race</button><button class="adjust" id="restart" hidden>Restart</button><a class="adjust" href="/garage/">${icon('settings')} Garage</a></div>
 <div class="options"><button id="camera-mode">Camera · Chase</button><button id="quality">Graphics · Auto</button><button id="guide" aria-pressed="true">Line · On</button><button id="visual">Track map mode</button></div>
 <div class="exits"><a href="/paddock/">${icon('back')} Paddock</a><a href="/lap-replay/" id="preview-lap">Lap replay</a><a href="/academy/">Academy</a><a href="/open-door/">Open Door</a></div>
</div></div>
<noscript>Enable JavaScript to drive. <a href="/academy/">Open the Academy</a></noscript>
</section>`
}
