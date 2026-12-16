export function explorer(){return `<section class="studio">
 <div class="ticker"><i></i> Down the rabbit hole</div>
 <div class="steps" aria-label="Choose an experiment" role="group">
 <button aria-pressed="true">01 &nbsp; Racing</button><button aria-pressed="false">02 &nbsp; Orbit</button><button aria-pressed="false">03 &nbsp; Patterns</button><button aria-pressed="false">04 &nbsp; Codes</button></div>
 <div class="board"><figure><svg id="sketch" viewBox="-220 -220 440 440" role="img" aria-label="A circular bend on a changeable grid"></svg><figcaption id="readout" role="status"></figcaption></figure>
 <div class="discovery"><h1 id="question">Who says the axes have to meet at 90°?</h1>
 <p id="story"></p>
 <div id="measures" role="group" aria-label="Coordinates"><button aria-pressed="true">Cartesian</button><button aria-pressed="false">Polar</button><button aria-pressed="false">My axes</button></div>
 <label for="angle"><span id="variable">Position</span><output id="value"></output></label><input type="range" id="angle" min="0" max="359" value="42">
 <div id="custom" hidden><label for="tilt">Angle between axes <output id="degrees"></output></label><input type="range" id="tilt" min="50" max="130" value="60"></div>
 <div id="math"></div>
 <div class="launch"><button class="go" id="next">Next experiment</button><a id="related" class="adjust" href="/learn/cornering/">Cornering</a></div>
 </div></div></section>`}
