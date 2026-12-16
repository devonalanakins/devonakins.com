import {icon} from './icons.mjs'
export const labs=[
 ['aerodynamics','Aerodynamics','How much drag can you afford?', 'Keep drag below 1,500 N at 180 km/h or faster.', 'In still air, drag grows with the square of speed. Double the speed at the same wing setting and the drag becomes four times as large.', 'D = ½ρ(CᴅA)v²','Speed (km/h)',80,320,10,220,'Wing setting',0,2,1,1,'waves'],
 ['braking','Braking distance','Where should you hit the brakes?', 'Stop inside 100 m from at least 180 km/h.', 'With constant deceleration, twice the entry speed needs four times the stopping distance. This estimate omits reaction time and changes in downforce.', 'd = v² / (2a)','Entry speed (km/h)',90,300,5,220,'Deceleration (m/s²)',6,22,1,10,'tangent'],
 ['cornering','Cornering','Can the tires hold the line?', 'Take a bend at 150 km/h or faster with no more than 1.5 g of lateral acceleration.', 'A larger radius reduces the sideways acceleration needed at a given speed. The game adds aerodynamic downforce to the tire load.', 'a = v² / r','Speed (km/h)',50,300,5,180,'Radius (m)',35,240,5,80,'lattice'],
 ['telemetry','Telemetry','How fast is the car accelerating?', 'Gain at least 80 km/h with an average acceleration below 9 m/s².', 'Measure the change in straight-line speed over a time interval. Shrinking the interval approaches the instantaneous slope of the speed curve.', 'ā = Δv / Δt','Speed gain (km/h)',10,150,5,100,'Elapsed time (s)',1,10,1,2,'tangent']
]
export const cards=()=>`<div class="lessons">${labs.map(([id,title],i)=>`<a href="/learn/${id}/" class="lesson" data-lab="${i}"><img src="/assets/module-${i}.webp" alt=""><span>${title}</span><i>${icon('play')}</i></a>`).join('')}</div>`
export function paddock(){
 return `<div class="feature"><div class="runway"><div class="billboard">
 <div class="ticker"><i></i> Time trial &nbsp; / &nbsp; Alpine circuit</div>
 <h1>Formula <em>Physics</em></h1>
 <p>Race the night circuit. Discover the math and physics behind every turn.</p>
 <div class="launch"><a class="go" href="/formula-physics/">${icon('play')} Race now</a><a class="adjust" href="/garage/">${icon('settings')} Car setup</a></div>
 <a class="launch-replay" href="/lap-replay/">${icon('replay')}<span id="replay-copy">Explore a simulated lap</span></a>
 </div></div>
 <section class="shelf"><div class="line"><h2>Driver academy</h2><a href="/academy/">All lessons ${icon('book')}</a></div>${cards()}</section></div>
 <section class="shelf beyond"><div class="line"><h2>Beyond the track</h2><a href="/about/">About Devon ${icon('compass')}</a></div>
 <div class="outlooks">
 <a href="/explore/" class="journey"><div class="ticker"><i></i> Interactive math</div><h3>Down the rabbit hole</h3><p>From a racing line to a moon’s orbit, a flower and a secret code.</p></a>
 <a href="/directory/" class="collection"><div class="ticker"><i></i> Library</div><h3>Explore the work</h3><p>Software, cryptography, research and writing by Devon Alan Akins.</p></a></div></section>`
}
export function course(lab,i){
 const [id,title,question,mission,explain,equation,l1,min,max,step,v,l2,lo,hi,inc,w,next]=lab
 return `<section class="pit" style="--cover:url(/assets/module-${i}.webp)"><div class="console"><a class="ticker" href="/paddock/">${icon('book')} Driver academy</a>
 <h1>${title}</h1><h2>${question}</h2><p>${mission}</p>
 <form data-experiment="${i}"><label for="first">${l1}<output></output></label><input id="first" type="range" min="${min}" max="${max}" step="${step}" value="${v}">
 <label for="second">${l2}<output></output></label><input id="second" type="range" min="${lo}" max="${hi}" step="${inc}" value="${w}">
 <svg id="curve" aria-hidden="true" viewBox="0 0 350 120"></svg><div class="result" role="status"></div></form>
 <strong class="equation">${equation}</strong><p>${explain}</p>
 <div class="launch"><a class="go" href="/formula-physics/">${icon('play')} Race now</a><a class="adjust" href="/${next}/">Related math</a></div><a class="dive" href="/explore/">Explore the math behind a turn</a></div></section>`
}
export function garage(){
 return `<section class="pit" style="--cover:url(/assets/room-2.webp)"><div class="console"><div class="ticker">${icon('settings')} Alpine circuit</div><h1>Garage</h1>
 <form id="tune"><label for="mass">Race mass <output></output></label><input type="range" min="700" max="1000" step="25" id="mass" value="800">
 <label for="wing">Wing setting <output></output></label><input type="range" min="0" max="2" step="1" id="wing" value="1">
 <label for="assist">Steering</label><select id="assist"><option value="auto">Assisted · follow the line</option><option value="manual">Manual · steer through bends</option></select>
 <div class="result" role="status"></div><p>More wing adds grip in fast corners and drag on the straights. A lighter car takes less force to accelerate.</p>
 <div class="launch"><a class="go" id="drive" href="/formula-physics/">${icon('play')} Race now</a><button type="reset" class="adjust">Reset</button></div></form>
 <details class="notes"><summary>How the car works</summary><p>The engine can supply up to 510 kW and 10,500 N of drive force. We divide power by speed to find the force at higher speeds. Slide up on Gas for up to 120 kW of extra power. The 540 kJ reserve recharges when you brake. Both power sources share tire grip.</p>
 <p>Air density is fixed at 1.225 kg/m³. For wing settings 0, 1 and 2, the drag area is 0.85 + 0.35 × setting in m². Downforce uses 0.8 + 1.2 × setting in m². Both forces grow with speed squared.</p>
 <p>Turning and braking share the same grip. The tire force limit is 1.45 × (weight + downforce). The glossy surface is a visual effect. Grip stays constant. Rolling resistance is 1.4% of weight.</p>
 <p>This fictional car uses a flat track, fixed grip, automatic recovery and optional steering assist. Heat, wear, suspension, wind and gear shifts are omitted. The ghost always runs the balanced 800 kg setup.</p></details>
 </div></section>`
}

// Racing entry points for the existing demonstrations. The authored text stays intact.
export function pitNotes(key){
 const note={
  clock:[3,'When does the radio check repeat?','The crew checks in every four laps on a twelve-lap schedule. Set the clock to 12 and the step to 4. How many calls until the pattern repeats?'],
  tangent:[3,'Read the speed trace','Suppose speed in m/s is the square of time in seconds. At 1 second the car is doing 1 m/s. Set x to 1 and shrink h to see why the acceleration approaches 2 m/s².'],
  waves:[0,'Measure chassis vibration','Two sensors track sideways and vertical motion. Set both frequencies to 1 with a 90° phase difference. Why does the trace form a circle?'],
  lattice:[2,'Lay out a starting grid','Imagine each vector marks a step between painted grid boxes. If both steps point the same way, can they still cover an area? Try (3, 1) for the second step.']
 }[key]
 if(!note)return ''
 const [i,title,body]=note
 return `<aside class="pitnote" style="--cover:url(/assets/module-${i}.webp)"><div class="ticker"><i></i> Track question</div><h2>${title}</h2><p>${body}</p><a href="/learn/${labs[i][0]}/">${labs[i][1]} challenge</a></aside>`
}
