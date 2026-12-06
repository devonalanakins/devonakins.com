import { latticeModel } from "./studies.mjs";

const controls = document.querySelector("[data-lattice-controls]");
const slider = controls.querySelector("input");
const cell = document.querySelector("[data-lattice-cell]");
const points = document.querySelector("[data-lattice-points]");
const reading = document.querySelector("[data-lattice-reading]");
const vectors = document.querySelectorAll("[data-lattice-vector]");
slider.addEventListener("input", () => {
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
  reading.textContent = `Basis vectors (4, 1) and (${model.b}, 3). Cell area ${model.area} square units.`;
});
controls.hidden = false;
