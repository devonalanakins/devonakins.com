export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
export const coarsePointer = matchMedia("(pointer: coarse)");

export function animateFeedback(element, keyframes, duration = 170) {
  if (reducedMotion.matches || !element.animate) return;
  return element.animate(keyframes, {duration, easing: "cubic-bezier(.2,.65,.3,1)"});
}
