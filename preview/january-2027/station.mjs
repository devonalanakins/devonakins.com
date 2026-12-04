// A diagram of the portfolio, not a map of a physical location.
const rooms = [
  ["Observatory", "/research/grainit/", 23, 29],
  ["Neuroscience lab", "/research/psychopharmacology/", 65, 24],
  ["Garage", "/workshop/", 78, 53],
  ["Library", "/writing/", 46, 47],
  ["Studio", "/live/", 54, 70],
  ["Arcade", "/learn/", 23, 61],
  ["Garden", "/about/", 31, 84],
];
function contour(level) {
  return (
    Array.from({ length: 97 }, (_, i) => {
      const a = (2 * Math.PI * i) / 96;
      const relief = 1 + 0.1 * Math.cos(3 * a) + 0.07 * Math.sin(5 * a);
      const x = 480 + 360 * level * relief * Math.cos(a);
      const y = 218 + 167 * level * relief * Math.sin(a);
      return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }).join(" ") + "Z"
  );
}
export function station() {
  const layers = [
    "#406a68",
    "#c0b991",
    "#8f9d74",
    "#718b69",
    "#527964",
    "#3a695b",
    "#2d5a50",
  ];
  const land = layers
    .map(
      (color, i) =>
        `<path d="${contour(1.08 - i * 0.102)}" fill="${color}" stroke="#193e4190"/>`,
    )
    .join("");
  return `<section class="station"><h2>Explore the research station</h2><p>An illustrated guide to the workshop. Choose a destination to open its notebook, book or project.</p><nav class="station-map" aria-label="Research station destinations"><svg viewBox="0 0 960 460" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#50767a" stroke-width=".6"/></pattern></defs><rect width="960" height="460" fill="#204752"/><rect width="960" height="460" fill="url(#grid)"/>${land}<path d="M222 135 Q345 127 439 213 T742 242 M439 213 Q528 118 629 110 M439 213 Q408 257 223 280 M439 213 Q511 255 520 330 T298 387" fill="none" stroke="#f2d59d" stroke-dasharray="5 7" stroke-width="2"/></svg>${rooms.map(([name, url], i) => `<a class="station-stop stop-${i}" href="${url}">${name}</a>`).join("")}</nav></section>`;
}
export const stationStyle = rooms
  .map(([, , x, y], i) => `.stop-${i}{left:${x}%;top:${y}%}`)
  .join("");
