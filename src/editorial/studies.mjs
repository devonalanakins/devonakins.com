import { spatialStage } from "./spatial-markup.mjs";

export function heroLattice(gradient = "lattice-light") {
  const side = 5;
  const project = (x, y, z) => [330 + 72 * x - 64 * y, 325 + 24 * x + 29 * y - 57 * z];
  const nodes = [];
  const edges = [];
  for (let z = 0; z < side; z++) {
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        const p = project(x, y, z);
        const neighbours = [[x + 1, y, z], [x, y + 1, z], [x, y, z + 1]];
        for (const next of neighbours) {
          if (next.some(n => n >= side)) continue;
          edges.push(`M${p.join(" ")}L${project(...next).join(" ")}`);
        }
        nodes.push(`<circle cx="${p[0]}" cy="${p[1]}" r="${(1.2 + z * 0.42).toFixed(2)}"/>`);
      }
    }
  }
  return `<svg class="hero-lattice" viewBox="48 64 594 540" aria-hidden="true">
    <defs><linearGradient id="${gradient}" x1="0" x2="1" y1="1" y2="0" gradientUnits="objectBoundingBox">
      <stop stop-color="#24645e"/><stop offset=".56" stop-color="#89c9b9"/><stop offset="1" stop-color="#edb88d"/>
    </linearGradient></defs>
    <path d="${edges.join("")}" fill="none" stroke="url(#${gradient})" stroke-opacity=".62" stroke-width="1.3"/>
    <g fill="url(#${gradient})">${nodes.join("")}</g>
  </svg>`;
}

export function latticeModel(shift = 0) {
  if (!Number.isInteger(shift) || shift < 0 || shift > 3) throw new RangeError("Invalid basis choice");
  const b = 2 + shift;
  const point = (x, y) => [280 + 21 * x, 182 - 21 * y];
  const points = [];
  const coordinates = [];
  for (let j = -14; j <= 14; j++) {
    for (let i = -14; i <= 14; i++) {
      const coordinate = [4 * i + b * j, i + 3 * j];
      const [x, y] = point(...coordinate);
      if (x >= 12 && x <= 548 && y >= 12 && y <= 352) {
        points.push([x, y]);
        coordinates.push(coordinate);
      }
    }
  }
  const origin = point(0, 0);
  return {
    b, area: 12 - b, points, coordinates,
    vertices: [[0, 0], [4, 1], [4 + b, 4], [b, 3]],
    cell: [origin, point(4, 1), point(4 + b, 4), point(b, 3)].map(p => p.join(",")).join(" "),
    basis: [`M${origin.join(" ")}L${point(4, 1).join(" ")}`, `M${origin.join(" ")}L${point(b, 3).join(" ")}`],
  };
}

export function latticePoints(points) {
  return points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join("");
}

export function latticeStudy() {
  const model = latticeModel();
  const reading = state => `Basis vectors (4, 1) and (${state.b}, 3). Cell area ${state.area} square units.`;
  return `<section class="lattice-study" id="lattice" aria-labelledby="lattice-heading">
    <div class="lattice-copy"><h2 id="lattice-heading">How a basis builds a lattice</h2>
    <p>Take every integer combination of two vectors. The resulting points form a lattice. The outlined fundamental cell has these vectors for sides.</p>
    </div>
    <figure>${spatialStage("research", `<svg viewBox="0 0 560 364" role="img" aria-labelledby="lattice-plot-title">
      <title id="lattice-plot-title">Integer combinations of the two stated basis vectors</title>
      <defs><pattern id="lattice-unit-grid" x="7" y="14" width="21" height="21" patternUnits="userSpaceOnUse">
        <path d="M21 0H0V21" fill="none" stroke="#b7d6f2" stroke-opacity=".17" stroke-width=".7"/>
      </pattern></defs>
      <rect x="15" y="12" width="530" height="340" fill="url(#lattice-unit-grid)" aria-hidden="true"/>
      <path class="lattice-axes" d="M15 182H545M280 12V352"/><text x="533" y="174">x</text><text x="289" y="24">y</text>
      <text x="264" y="199">0</text>
      <polygon data-lattice-cell points="${model.cell}"/>
      <g data-lattice-points>${latticePoints(model.points)}</g>
      <path data-lattice-vector d="${model.basis[0]}"/><path data-lattice-vector d="${model.basis[1]}"/>
    </svg>`, "Spatial view shows the same two-dimensional lattice on a plane. Moving the camera preserves the basis and area.")}<figcaption>Each grid square is one unit on both axes. Each dot is one integer combination; the two vectors start at the origin (0, 0) and the fundamental cell is outlined in brass.</figcaption></figure>
    <div class="lattice-instructions">
      <div class="lattice-control" data-lattice-controls hidden>
        <label for="lattice-basis">Horizontal component of the second vector</label>
        <input id="lattice-basis" type="range" dir="ltr" min="2" max="5" step="1" value="2" aria-describedby="lattice-explanation">
        <button type="button" class="button" data-lattice-reset>Reset basis</button>
      </div>
      <p id="lattice-reading" class="lattice-reading" role="status" data-lattice-reading>${reading(model)}</p>
      <div data-lattice-outcomes hidden>${[0, 1, 2, 3].map(shift => {
        const state = latticeModel(shift);
        return `<p id="lattice-outcome-${state.b}" data-lattice-outcome="${state.b}">${reading(state)}</p>`;
      }).join("")}</div>
      <p id="lattice-explanation">Keep the first vector at (4, 1) and change the horizontal component of the second vector (b, 3) from 2 to 5.</p>
      <p>Cell area is the absolute determinant: |4 × 3 − 1 × b| = |12 − b| square units. A smaller cell means more lattice points per unit area.</p>
      <p>This is a two-dimensional geometry model, not a cryptographic security estimate or a quantum simulation.</p>
    </div>
  </section>`;
}
