import { coarsePointer, reducedMotion } from "./motion.js";
import { latticeModel } from "./studies.mjs";

const stage = document.querySelector("[data-spatial]");
const kind = stage.dataset.spatial;
const research = kind === "research";
const toolbar = stage.querySelector("[data-spatial-toolbar]");
const viewport = stage.querySelector(".spatial-viewport");
const mount = stage.querySelector(".spatial-canvas");
const open = stage.querySelector("[data-spatial-open]");
const close = stage.querySelector("[data-spatial-close]");
const controls = stage.querySelector("[data-spatial-controls]");
const caption = stage.querySelector("[data-spatial-caption]");
const status = stage.querySelector("[data-spatial-status]");
const slider = document.querySelector("#lattice-basis");
const initial = {yaw: research ? -.44 : -.72, pitch: research ? .42 : .38, zoom: 1, plan: false};
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const view = {...initial};
let current = {...initial};
let renderer;
let state = "poster";
let activation = 0;
let frame = 0;
let animation;
let drag;
let visible = false;
let pixelRatio = density();

function density() {
  return Math.min(devicePixelRatio || 1, coarsePointer.matches ? 1.25 : 1.6);
}

function setState(next) {
  state = next;
  stage.dataset.spatialState = next;
  open.setAttribute("aria-pressed", String(next === "active" || next === "loading"));
  controls.hidden = next !== "active";
  if (!research) {
    viewport.hidden = next === "poster";
    caption.hidden = next === "poster";
  }
  status.textContent = stage.querySelector(`[data-spatial-message="${next}"]`)?.textContent || "";
}

function stop(next = "poster", restoreFocus = false) {
  activation++;
  cancelAnimationFrame(frame);
  frame = 0;
  animation = undefined;
  if (drag && mount.hasPointerCapture(drag.id)) mount.releasePointerCapture(drag.id);
  drag = undefined;
  if (renderer) {
    renderer.canvas.removeEventListener("webglcontextlost", contextLost);
    renderer.dispose();
    renderer = undefined;
  }
  Object.assign(view, initial);
  current = {...initial};
  if (restoreFocus || controls.contains(document.activeElement)) open.focus({preventScroll: true});
  setState(next);
}

function contextLost(event) {
  event.preventDefault();
  stop("fallback");
}

function model() {
  return research ? latticeModel(slider.valueAsNumber - 2) : undefined;
}

function draw() {
  renderer.draw(current, viewport.clientWidth, viewport.clientHeight, pixelRatio);
}

async function start() {
  const token = ++activation;
  pixelRatio = density();
  setState("loading");
  try {
    // Let the loading feedback paint before a cached module can begin GPU work.
    const feedbackPainted = new Promise(resolve => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
    const [{createRenderer}] = await Promise.all([import("./spatial-renderer.js"), feedbackPainted]);
    if (token !== activation) return;
    renderer = createRenderer(kind, model());
    renderer.canvas.addEventListener("webglcontextlost", contextLost);
    mount.replaceChildren(renderer.canvas);
    const paint = performance.now();
    draw();
    if (performance.now() - paint > 40) pixelRatio = Math.min(pixelRatio, 1);
    setState("active");
  } catch {
    if (token === activation) stop("fallback");
  }
}

function render(time) {
  frame = 0;
  if (!renderer || !visible || document.hidden) return;
  if (animation && !reducedMotion.matches) {
    const progress = clamp((time - animation.start) / 210, 0, 1);
    const eased = 1 - (1 - progress) ** 3;
    for (const key of ["yaw", "pitch", "zoom"]) {
      current[key] = animation.from[key] + (view[key] - animation.from[key]) * eased;
    }
    if (progress === 1) animation = undefined;
  } else {
    animation = undefined;
    current = {...view};
  }
  try {
    draw();
    if (animation) schedule();
  } catch {
    stop("fallback");
  }
}

function schedule() {
  if (renderer && visible && !document.hidden && !frame) frame = requestAnimationFrame(render);
}

function changeView(action, instant = false) {
  switch (action) {
    case "left": view.yaw -= .26; break;
    case "right": view.yaw += .26; break;
    case "up": view.pitch += .18; break;
    case "down": view.pitch -= .18; break;
    case "closer": view.zoom *= 1.15; break;
    case "farther": view.zoom /= 1.15; break;
    case "plan": Object.assign(view, {plan: true, zoom: 1}); break;
    case "reset": Object.assign(view, initial); break;
  }
  if (["left", "right", "up", "down"].includes(action)) view.plan = false;
  view.pitch = clamp(view.pitch, -1.3, 1.3);
  view.zoom = clamp(view.zoom, .7, 1.75);
  animation = instant || reducedMotion.matches || current.plan !== view.plan
    ? undefined : {from: {...current}, start: performance.now()};
  schedule();
}

open.addEventListener("click", () => {
  if (state === "active" || state === "loading") stop();
  else void start();
});
close.addEventListener("click", () => stop("poster", true));
controls.addEventListener("click", event => {
  const command = event.target.closest("[data-camera]");
  if (command) changeView(command.dataset.camera);
});
if (research) {
  slider.closest("[data-lattice-controls]").addEventListener("latticechange", event => {
    const {model, reset} = event.detail;
    renderer?.update(model);
    if (reset) changeView("reset", true);
    else schedule();
  });
}

mount.addEventListener("pointerdown", event => {
  if (state !== "active" || !event.isPrimary || event.button !== 0) return;
  drag = {id: event.pointerId, x: event.clientX, y: event.clientY};
  mount.setPointerCapture(event.pointerId);
});
mount.addEventListener("pointermove", event => {
  if (event.pointerId !== drag?.id) return;
  view.yaw -= (event.clientX - drag.x) * .009;
  view.pitch += (event.clientY - drag.y) * .009;
  view.plan = false;
  drag = {...drag, x: event.clientX, y: event.clientY};
  changeView(undefined, true);
});
for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  mount.addEventListener(type, event => { if (event.pointerId === drag?.id) drag = undefined; });
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) {
    cancelAnimationFrame(frame);
    frame = 0;
    animation = undefined;
  }
  schedule();
}).observe(viewport);
new ResizeObserver(schedule).observe(viewport);
reducedMotion.addEventListener("change", () => {
  animation = undefined;
  schedule();
});
coarsePointer.addEventListener("change", () => {
  pixelRatio = Math.min(pixelRatio, density());
  schedule();
});
document.addEventListener("visibilitychange", () => {
  animation = undefined;
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
  } else schedule();
});
addEventListener("pagehide", () => stop());
toolbar.hidden = false;
setState("poster");
