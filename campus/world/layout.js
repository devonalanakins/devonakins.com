// Metres. North is -Z. Each building faces the origin with +Z pointing out of its doorway.
export const sites = [
  ['academy', 0, 0xffd597, 18],
  ['laboratory', 50, 0x69deff, 23],
  ['workshop', 114, 0xffab68, 14],
  ['archive', 180, 0xffdf98, 18],
  ['journal', 246, 0xffb77f, 13],
  ['observatory', 310, 0x98caff, 17],
].map(([id, angle, accent, height]) => ({
  id,
  angle: (angle * Math.PI) / 180,
  accent,
  height,
}))
export const doorRadius = 39,
  plazaRadius = 19.3,
  roadWidth = 4.1,
  stairs = 1.8
export const clamp = (x, l, h) => Math.min(h, Math.max(l, x))
export const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const smooth = (t) => t * t * (3 - 2 * t)
export function local(site, x, z) {
  const c = Math.cos(site.angle),
    s = Math.sin(site.angle)
  return { side: x * c + z * s, along: x * s - z * c }
}
export function at(site, along, side = 0) {
  const c = Math.cos(site.angle),
    s = Math.sin(site.angle)
  return { x: s * along + c * side, z: -c * along + s * side }
}
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function zone({ x, z }) {
  if (Math.hypot(x, z) <= plazaRadius) return 'plaza'
  return sites.find((site) => {
    const { along, side } = local(site, x, z)
    return (
      along >= plazaRadius - 1 &&
      along <= doorRadius - 0.85 &&
      Math.abs(side) <= (along > 35 ? 2.3 : roadWidth)
    )
  })
}
export function move(p, dx, dz) {
  const next = { ...p, x: p.x + dx, z: p.z + dz }
  if (zone(next)) return next
  const here = zone(p)
  if (here === 'plaza') {
    const r = Math.hypot(next.x, next.z)
    return {
      ...p,
      x: (next.x * (plazaRadius - 0.001)) / r,
      z: (next.z * (plazaRadius - 0.001)) / r,
    }
  }
  if (!here) return p
  const { along, side } = local(here, next.x, next.z)
  const width = along > 35 ? 2.29 : roadWidth - 0.01
  return {
    ...p,
    ...at(
      here,
      clamp(along, 18.9, doorRadius - 0.86),
      clamp(side, -width, width),
    ),
  }
}
export function surface(p) {
  return stairs * clamp((Math.hypot(p.x, p.z) - 29) / 6, 0, 1)
}
export const spawn = () => ({ x: 0, y: 4.85, z: 14.5, yaw: 0, pitch: 0.135 })
// Walk to the plaza first when departing another bridge. Follow the new road
// on its centreline so even a cross-campus flight enters through the opening.
export function flight(start, site, mobile = false) {
  const here = zone(start)
  const knots = [start]
  if (here !== 'plaza' && here !== site) knots.push({ ...at(here, 15), y: 4.7 })
  const from = knots.at(-1)
  const aim = local(site, from.x, from.z)
  const side = [-1, 1, 1, -1, 1, -1][sites.indexOf(site)]
  if (aim.along < 19) knots.push({ ...at(site, 18, side * 1.65), y: 4.3 })
  if (aim.along < 29) knots.push({ ...at(site, 29), y: 2.15 })
  if (aim.along < 35) knots.push({ ...at(site, 35), y: stairs + 2.15 })
  knots.push(
    { ...at(site, 39.3), y: stairs + 2.25 },
    { ...at(site, 42.2), y: stairs + 2.35 },
  )
  const lengths = knots.slice(1).map((end, i) => distance(knots[i], end))
  const total = lengths.reduce((a, b) => a + b, 0)
  const wrap = norm(site.angle - start.yaw)
  // Turn before accelerating on large changes of direction.
  const swing = Math.abs(wrap) / Math.PI
  const duration = clamp(1.65 + total * 0.039 + 0.52 * swing, 1.8, 4.95)
  return {
    duration,
    sample(t) {
      const v = smooth(clamp((t - 0.14 * swing) / (1 - 0.14 * swing), 0, 1))
      let d = total * v
      let idx = 0
      while (idx < lengths.length - 1 && d > lengths[idx]) d -= lengths[idx++]
      const u = clamp(d / Math.max(0.00001, lengths[idx]), 0, 1)
      const a = knots[idx],
        b = knots[idx + 1]
      const mix = (k) => a[k] + (b[k] - a[k]) * u
      const x = mix('x'),
        z = mix('z'),
        y = a.y + (b.y - a.y) * smooth(u)
      const axis = local(site, x, z),
        turn = smooth(clamp(t / (0.3 + 0.17 * swing), 0, 1))
      const face = Math.atan2(-axis.side, Math.max(2, doorRadius - axis.along))
      const inside = smooth(clamp((axis.along - 38) / 4.2, 0, 1))
      const pitch =
        start.pitch * (1 - turn) +
        turn *
          (0.075 +
            0.115 * Math.sin(Math.PI * v) -
            inside * (mobile ? -0.04 : 0.04))
      const yaw =
        start.yaw + wrap * turn + turn * face - inside * (mobile ? 0 : 0.29)
      const door =
        smooth(clamp((axis.along - 30) / 8, 0, 1)) *
        smooth(clamp(t / 0.26, 0, 1))
      return { x, y, z, yaw, pitch, door, inside }
    },
  }
}
