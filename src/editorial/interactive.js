import { lissajousPath } from "../professional/lissajous.mjs";

const signalControls = document.querySelector("[data-signal-controls]");
if (signalControls) {
  const horizontal = signalControls.querySelector("#signal-a");
  const vertical = signalControls.querySelector("#signal-b");
  const outputs = signalControls.querySelectorAll("output");
  const curve = document.querySelector("[data-signal-curve]");
  const title = document.querySelector("#signal-plot-title");
  function updateSignal() {
    const a = horizontal.valueAsNumber;
    const b = vertical.valueAsNumber;
    curve.setAttribute("d", lissajousPath(a, b));
    title.textContent = `Lissajous curve with ${a} horizontal and ${b} vertical cycles`;
    outputs[0].value = a;
    outputs[1].value = b;
  }
  signalControls.addEventListener("input", updateSignal);
  signalControls.hidden = false;
}

const filters = document.querySelector("[data-project-filter]");
if (filters) {
  const input = filters.querySelector("input");
  const status = filters.querySelector("[role=status]");
  const projects = [...document.querySelectorAll("[data-index-project]")];
  const entries = projects.map((project) => project.textContent.toLowerCase());
  input.addEventListener("input", () => {
    const query = input.value.toLowerCase().trim();
    let count = 0;
    projects.forEach((project, index) => {
      project.hidden = !entries[index].includes(query);
      if (!project.hidden) count++;
    });
    status.textContent = count === 1 ? "1 matching project" : `${count} matching projects`;
  });
  filters.hidden = false;
}
