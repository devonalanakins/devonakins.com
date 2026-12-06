import { lissajousPath } from "../professional/lissajous.mjs";

export function signalStudy() {
  return `<section class="signal-study" id="signal-study" aria-labelledby="signal-title">
    <div class="signal-copy">
      <h2 id="signal-title">A geometry of signals</h2>
      <p>Two sine waves draw one shape. Change the horizontal and vertical frequencies to see how their ratio determines the crossings and repeats.</p>
      <fieldset data-signal-controls hidden>
        <legend>Frequency in cycles</legend>
        <div class="signal-control">
          <label for="signal-a">Horizontal</label><output for="signal-a">3</output>
          <input id="signal-a" type="range" min="1" max="6" step="1" value="3">
        </div>
        <div class="signal-control">
          <label for="signal-b">Vertical</label><output for="signal-b">4</output>
          <input id="signal-b" type="range" min="1" max="6" step="1" value="4">
        </div>
      </fieldset>
      <p><a class="text-link" href="/fieldnotes/periodic-signals/">Read the mathematics <span aria-hidden="true">→</span></a></p>
    </div>
    <figure>
      <svg viewBox="115 61 410 338" role="img" aria-labelledby="signal-plot-title">
        <title id="signal-plot-title">Lissajous curve with 3 horizontal and 4 vertical cycles</title>
        <path class="signal-grid" d="M154 61v338M237 61v338M320 61v338M403 61v338M486 61v338M115 85h410M115 157.5h410M115 230h410M115 302.5h410M115 375h410"/>
        <path class="signal-curve" data-signal-curve d="${lissajousPath()}"/>
      </svg>
      <figcaption>x = sin(at), y = sin(bt + π/2). An analytic model in independently scaled plot axes.</figcaption>
    </figure>
  </section>`;
}
