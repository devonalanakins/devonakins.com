import { latticeModel } from "./studies.mjs";
import { animateFeedback, reducedMotion } from "./motion.js";

const controls = document.querySelector("[data-lattice-controls]");
const slider = controls.querySelector("input");
const cell = document.querySelector("[data-lattice-cell]");
const points = document.querySelector("[data-lattice-points]");
const reading = document.querySelector("[data-lattice-reading]");
const vectors = document.querySelectorAll("[data-lattice-vector]");
// The four outcomes are first-party rendered text, so an approved edition
// covers every announced state as well as the initial static explanation.
const outcomes = new Map([...document.querySelectorAll("[data-lattice-outcome]")]
  .map(outcome => [Number(outcome.dataset.latticeOutcome), outcome.textContent]));
let transition;
reducedMotion.addEventListener("change", () => { if (reducedMotion.matches) transition?.cancel(); });
function updateLattice(reset = false) {
  if (!outcomes.has(slider.valueAsNumber)) return;
  const model = latticeModel(slider.valueAsNumber - 2);
  cell.setAttribute("points", model.cell);
  points.replaceChildren(...model.points.map(([x, y]) => {
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
    dot.setAttribute("r", "2.6");
    return dot;
  }));
  vectors.forEach((vector, index) => vector.setAttribute("d", model.basis[index]));
  reading.textContent = outcomes.get(model.b);
  slider.setAttribute("aria-valuetext", reading.textContent);
  transition?.cancel();
  transition = animateFeedback(points, [{opacity: .62}, {opacity: 1}]);
  controls.dispatchEvent(new CustomEvent("latticechange", {detail: {model, reset}}));
}
slider.addEventListener("input", () => updateLattice());
controls.querySelector("[data-lattice-reset]")?.addEventListener("click", () => {
  slider.value = slider.defaultValue;
  updateLattice(true);
});
if ([2, 3, 4, 5].every(value => outcomes.get(value)?.trim())) {
  slider.setAttribute("aria-valuetext", outcomes.get(2));
  controls.hidden = false;
}
