export function spatialStage(kind, poster, caption) {
  const research = kind === "research";
  return `<div class="spatial-stage spatial-${kind}" data-spatial="${kind}">
    <div class="spatial-toolbar" data-spatial-toolbar hidden>
      <button type="button" class="button" data-spatial-open aria-controls="spatial-${kind}-view" aria-pressed="false">${research ? "Spatial view" : "Explore the lattice in 3D"}</button>
      <p class="spatial-status" role="status" data-spatial-status></p>
      <div hidden>
        <span data-spatial-message="loading">Loading the spatial view…</span>
        <span data-spatial-message="active">Spatial view ready.</span>
        <span data-spatial-message="fallback">The spatial view is unavailable. The diagram is still available.</span>
      </div>
    </div>
    <div class="spatial-viewport" id="spatial-${kind}-view"${research ? "" : " hidden"}>
      <div class="spatial-poster">${poster}</div><div class="spatial-canvas" aria-hidden="true"></div>
    </div>
    <p class="spatial-help" data-spatial-caption${research ? "" : " hidden"}>${caption}</p>
    <div class="spatial-controls" data-spatial-controls role="group" aria-label="Spatial camera" hidden>
      <button type="button" class="button" data-camera="left" aria-label="Rotate left"><span aria-hidden="true">←</span></button>
      <button type="button" class="button" data-camera="right" aria-label="Rotate right"><span aria-hidden="true">→</span></button>
      <button type="button" class="button" data-camera="up" aria-label="Rotate up"><span aria-hidden="true">↑</span></button>
      <button type="button" class="button" data-camera="down" aria-label="Rotate down"><span aria-hidden="true">↓</span></button>
      <button type="button" class="button" data-camera="closer" aria-label="Zoom in"><span aria-hidden="true">+</span></button>
      <button type="button" class="button" data-camera="farther" aria-label="Zoom out"><span aria-hidden="true">−</span></button>
      ${research ? '<button type="button" class="button" data-camera="plan">Top view</button>' : ""}
      <button type="button" class="button" data-camera="reset">Reset view</button>
      <button type="button" class="button" data-spatial-close>${research ? "Return to 2D" : "Close 3D"}</button>
    </div>
  </div>`;
}
