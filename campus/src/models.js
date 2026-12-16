// Pure plot models. SVG string interpolation is restricted to bounded numeric inputs.
export function gcd(a, b) {
  while (b) [a, b] = [b, a % b]
  return a
}
const round = (x) => Number(x.toFixed(3))
const line = (x1, y1, x2, y2, c = 'axis') =>
  `<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`
const dot = (x, y, r = 3, c = 'point') =>
  `<circle class="${c}" cx="${round(x)}" cy="${round(y)}" r="${r}"/>`
const label = (x, y, t) => `<text x="${x}" y="${y}">${t}</text>`
function grid(x, y, s, sy = s) {
  let lines = ''
  for (let i = x % s; i < 440; i += s) lines += line(i, 0, i, 296, 'grid')
  for (let i = y % sy; i < 296; i += sy) lines += line(0, i, 440, i, 'grid')
  return lines + line(0, y, 440, y) + line(x, 0, x, 296)
}
function path(points, c = 'curve') {
  return `<polyline class="${c}" points="${points.map((p) => p.map(round).join(',')).join(' ')}"/>`
}
function clock([n, s]) {
  const cycle = n / gcd(n, s)
  const angle = (i) => (2 * Math.PI * i) / n
  const coord = (i, r) => [
    220 + r * Math.sin(angle(i)),
    148 - r * Math.cos(angle(i)),
  ]
  const sequence = Array.from({ length: cycle + 1 }, (_, i) => (i * s) % n)
  let svg = '<circle cx="220" cy="148" r="111" class="axis" fill="none"/>'
  svg += path(sequence.map((i) => coord(i, 111)))
  for (let i = 0; i < n; i++)
    svg +=
      dot(
        ...coord(i, 111),
        i ? 4 : 7,
        i ? (sequence.includes(i) ? 'point' : 'idle') : 'gold',
      ) + label(...coord(i, 134), i)
  return {
    svg,
    cycle,
    sequence,
    result: `Return after ${cycle} step${cycle === 1 ? '' : 's'}. GCD = ${gcd(n, s)}.`,
    detail: 'Positions visited: ' + sequence.join(' · '),
  }
}
function lattice([a, b]) {
  const u = [3, 1],
    v = [a, b],
    det = 3 * b - a
  const X = (x) => 220 + x * 22,
    Y = (y) => 148 - y * 22
  let svg = grid(220, 148, 22)
  // Test membership by inverting the two-by-two basis over the visible rectangle.
  for (let x = -10; x <= 10; x++)
    for (let y = -6; y <= 6; y++) {
      if (
        det
          ? (x * b - a * y) % det === 0 && (3 * y - x) % det === 0
          : x === 3 * y
      )
        svg += dot(X(x), Y(y), 2.7)
    }
  const p = [X(u[0]), Y(u[1])],
    q = [X(v[0]), Y(v[1])]
  svg += path([[220, 148], p, [X(3 + a), Y(1 + b)], q, [220, 148]], 'cell')
  svg +=
    line(220, 148, ...p, 'curve') +
    line(220, 148, ...q, 'accent') +
    dot(...p, 5) +
    dot(...q, 4, 'gold') +
    dot(220, 148, 3, 'origin')
  return {
    svg,
    det,
    result: det
      ? `Cell area = ${Math.abs(det)} square units.`
      : 'Area = 0. The points lie on a line.',
    detail: `u = (3, 1), v = (${a}, ${b}). Signed determinant = ${det}.`,
  }
}
function tangent([x, h]) {
  const X = (t) => 188 + 52 * t,
    Y = (t) => 245 - 17 * t
  const points = Array.from({ length: 201 }, (_, i) => i / 25 - 4).map((t) => [
    X(t),
    Y(t * t),
  ])
  const slope = (m) => [-4, 5].map((t) => [X(t), Y(x * x + m * (t - x))])
  const m = round(2 * x + h)
  const svg =
    grid(188, 245, 52, 51) +
    path(points, 'base') +
    path(slope(2 * x), 'accent') +
    path(slope(m)) +
    dot(X(x), Y(x * x), 5, 'gold') +
    dot(X(x + h), Y((x + h) ** 2), 4) +
    label(175, 263, '0') +
    label(240, 263, '1') +
    label(172, 193, '3')
  return {
    svg,
    m,
    result: `Secant slope = ${m}. Tangent slope = ${2 * x}.`,
    detail: `At x = ${x}, the difference in slopes is ${h}.`,
  }
}
export function point(t, a, b, phase) {
  const x = Math.sin(a * t)
  const y = Math.sin(b * t + phase)
  return [220 + 126 * x, 148 - 126 * y]
}
function waves([a, b, deg, time]) {
  const g = gcd(a, b),
    period = (2 * Math.PI) / g
  const at = (t) => point(period * t, a, b, (deg * Math.PI) / 180)
  const [x, y] = at(time / 100)
  const svg =
    grid(220, 148, 63) +
    path(Array.from({ length: 721 }, (_, i) => at(i / 720))) +
    dot(x, y, 6, 'gold')
  const value = g === 1 ? '2π' : g === 2 ? 'π' : '2π / ' + g
  return {
    svg,
    period,
    result: `Frequency ratio ${a} ∶ ${b}. Period = ${value}.`,
    detail: `At ${time}% of a cycle, x = ${round((x - 220) / 126)}, y = ${round((148 - y) / 126)}.`,
  }
}
export const models = {
  clock: {
    plot: clock,
    controls: [
      ['Clock size', 3, 24, 1, 12],
      ['Step', 1, 24, 1, 5],
    ],
  },
  lattice: {
    plot: lattice,
    controls: [
      ['Horizontal (a)', -5, 5, 1, 1],
      ['Vertical (b)', -5, 5, 1, 3],
    ],
  },
  tangent: {
    plot: tangent,
    controls: [
      ['Position (x)', -2, 2, 0.1, 1],
      ['Interval (h)', 0.05, 1.5, 0.05, 1],
    ],
  },
  waves: {
    plot: waves,
    controls: [
      ['Horizontal frequency', 1, 8, 1, 2],
      ['Vertical frequency', 1, 8, 1, 3],
      ['Phase (degrees)', 0, 360, 5, 90],
      ['Time (%)', 0, 100, 1, 0],
    ],
  },
}
