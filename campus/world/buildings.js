import * as T from 'three'
import {
  Mason,
  aqua,
  icy,
  gold,
  dark,
  trim,
  ink,
  warm,
  rand,
  tau,
  column,
  pedestal,
} from './geometry.js'
import { bridge } from './landscape.js'
import { at, doorRadius } from './layout.js'
const half = Math.PI / 2
function gable(b, w, y, h, z, fill, rim) {
  const shape = new T.Shape()
  shape.moveTo(-w, 0)
  shape.lineTo(w, 0)
  shape.lineTo(0, h)
  shape.closePath()
  const geom = new T.ExtrudeGeometry(shape, {
    depth: 0.36,
    bevelEnabled: false,
  })
  b.part(geom, 0, y, z, 1, 1, 1, fill)
  for (const s of [-1, 1]) {
    const a = Math.atan2(h, w)
    b.box(
      (s * w) / 2,
      y + h / 2,
      z + 0.22,
      Math.hypot(w, h) + 0.62,
      0.29,
      0.85,
      rim,
      [0, 0, -s * a],
    )
    b.light(
      (s * w) / 2,
      y + h / 2 - 0.21,
      z + 0.57,
      Math.hypot(w, h) - 0.1,
      0.042,
      0.08,
      warm,
      [0, 0, -s * a],
    )
  }
}
function windows(b, x, y, z, w, h, color) {
  b.box(x, y, z, w + 0.22, h + 0.2, 0.2, ink)
  b.light(x, y, z + 0.113, w, h, 0.05, color)
  for (const i of [-1, 0, 1])
    b.box(x + w * i * 0.28, y, z + 0.152, 0.052, h, 0.08, dark)
  for (const i of [-1, 1])
    b.box(x, y + i * h * 0.25, z + 0.18, w, 0.07, 0.09, dark)
  b.glow(x, y, z + 0.35, Math.min(h, 3) * 1.48, color, 0.38)
}
function academy(b) {
  for (const s of [-1, 1]) {
    b.box(s * 9, 5.05, -4, 8, 6.5, 8, 0x6f8199)
    for (let i = 0; i < 4; i++) {
      const x = s * (7.2 + i * 1.54)
      windows(b, x, 5.2, 0.14, 1.03, 3.75, i % 2 ? 0xffc580 : 0xf8deaf)
      column(b, x + s * 0.76, 1.8, 0.52, 6.36, 0.22)
    }
    for (const [y, h, w, c] of [
      [2, 0.48, 8, trim],
      [7.9, 0.18, 8.4, gold],
      [8.23, 0.49, 8.6, icy],
      [8.6, 0.27, 7.9, ink],
    ])
      b.box(s * 9, y, -4, w, h, 10, c)
    for (const x of [3, 4.85, 6.7]) column(b, s * x, 1.8, 2.58, 7.6, 0.46)
  }
  for (const [y, w, h, c] of [
    [9.5, 15.5, 0.36, trim],
    [9.78, 15.9, 0.2, gold],
    [10, 15.6, 0.35, dark],
    [10.28, 16.35, 0.22, icy],
  ]) {
    b.box(0, y, -0.25, w, h, 7.7, c)
  }
  for (let j = -17; j <= 17; j++)
    b.box(j * 0.441, 10, 3.655, 0.14, 0.21, 0.16, gold)
  gable(b, 8.38, 10.42, 2.55, 3.3, 0x243a54, icy)
  for (const r of [0.59, 0.71])
    b.hoop(0, 11.37, 3.73, r, 0.044, gold, [0, 0, 0], true)
  b.light(0, 11.37, 3.79, 0.57, 0.57, 0.07, warm, [0, 0, Math.PI / 4])
  b.glow(0, 11.37, 3.86, 3, warm, 0.8)
  // Clerestory, curved copper ribs and lantern.
  const z = -5.8
  b.drum(0, 11.1, z, 5.5, 2.6, ink)
  for (let j = 0; j < 32; j++) {
    const a = (tau * j) / 32,
      x = Math.sin(a),
      v = Math.cos(a)
    b.light(x * 5.51, 11.76, z + v * 5.51, 0.73, 1.78, 0.08, 0xffce87, [
      0,
      a,
      0,
    ])
    b.box(x * 5.61, 11.7, z + v * 5.61, 0.24, 2, 0.24, icy, [0, a, 0])
  }
  for (const [y, r, h, c] of [
    [10.63, 5.94, 0.3, trim],
    [12.76, 5.87, 0.32, icy],
    [13, 5.74, 0.18, gold],
  ])
    b.drum(0, y, z, r, h, c)
  b.part(
    new T.SphereGeometry(1, 48, 18, 0, tau, 0, half),
    0,
    13,
    z,
    5.55,
    5.05,
    5.55,
    0x245078,
  )
  for (let i = 0; i < 12; i++) {
    b.part(
      new T.TorusGeometry(5.6, 0.068, 6, 28, Math.PI),
      0,
      13,
      z,
      1,
      0.915,
      1,
      gold,
      [0, (i * Math.PI) / 12, 0],
    )
  }
  b.drum(0, 18.1, z, 1.07, 0.38, gold)
  b.drum(0, 18.69, z, 0.68, 0.89, warm, 0.68, 12, true)
  b.drum(0, 19.78, z, 0.99, 1.32, gold, 0.1, 16)
  b.rod([0, 20, z], [0, 21.75, z], 0.063, gold)
  b.ball(0, 21.7, z, 0.15, warm, true)
  b.glow(0, 21.7, z, 2.4, warm)
}
function laboratory(b) {
  for (const [i, x] of [-10, -6.7, -2.9, 0, 3.4, 7, 10].entries()) {
    const y = [11, 16, 14, 22, 18.5, 13.6, 10.3][i],
      w = i === 3 ? 3.65 : 2.8,
      z = -5 - Math.abs(x) * 0.14
    // The laboratory towers rest on the roof over the exhibit.
    const span = y + 1.8 - 9.27,
      mid = 9.27 + span / 2
    b.box(x, mid, z, w, span, 4.5, 0x123454)
    b.box(x, y + 1.89, z, w + 0.28, 0.2, 4.86, trim)
    for (const s of [-1, 1]) {
      b.box(x + s * w * 0.47, mid, z + 2.29, 0.22, span, 0.3, trim)
      b.light(x + s * w * 0.36, mid, z + 2.32, 0.085, span, 0.06, aqua)
    }
    for (let k = 9; k < y + 1.3; k += 1.07) {
      b.light(
        x,
        k,
        z + 2.284,
        w * 0.57,
        0.3,
        0.08,
        k % 2 > 1 ? 0x4eb6ec : 0x215888,
      )
      b.box(x, k - 0.34, z + 2.35, w * 0.86, 0.13, 0.47, ink)
    }
    b.drum(x, y + 2.79, z, 0.079, 1.98, trim, 0.063, 8)
    b.ball(x, y + 3.86, z, 0.105, aqua, true)
    b.glow(x, y + 3.86, z, 2.2, aqua, 0.65)
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      b.box(s * (4.2 + k * 1.7), 5.1, -1.34, 1.5, 6.6, 3.25, dark)
      windows(b, s * (4.2 + k * 1.7), 5.3, 0.37, 1.2, 4.1, 0x70c4eb)
    }
    b.box(s * 4.9, 9.28, 1.2, 3.7, 0.55, 4.2, trim, [0, 0, s * 0.37])
  }
  b.light(0, 8.24, 1.87, 9, 0.13, 0.22, aqua)
  b.box(0, 8.6, 1.4, 9, 0.35, 2.6, trim)
  for (let j = 0; j < 3; j++) {
    b.hoop(
      0,
      13,
      -0.64,
      2.35 + j * 0.24,
      0.074,
      aqua,
      [1.21, 0, 0.33 * j],
      true,
    )
  }
  b.ball(0, 13, -0.64, 1.21, 0x76eaff, true)
  b.glow(0, 13, 0.7, 12, aqua, 0.9)
}
function observatory(b) {
  const z = -5.54
  for (const [h, r, c, y] of [
    [5.8, 9.55, 0x253751, 4.65],
    [0.53, 9.65, trim, 7.5],
    [0.18, 9.66, gold, 7.93],
    [2.7, 8.95, ink, 9.31],
    [0.43, 9.5, icy, 10.65],
  ]) {
    // The rotunda starts above the shared vestibule so the doorway stays clear.
    if (y > 7) b.drum(0, y, z, r, h, c, r, 56)
  }
  for (let i = 0; i < 36; i++) {
    let a = (i * tau) / 36
    b.light(
      Math.sin(a) * 8.98,
      9.27,
      z + Math.cos(a) * 8.98,
      1.04,
      1.45,
      0.09,
      i % 4 ? warm : aqua,
      [0, a, 0],
    )
  }
  for (const s of [-1, 1]) {
    b.box(s * 7.9, 4.68, -3.6, 8.1, 5.7, 8.9, 0x566f86)
    for (const x of [5.5, 7.5, 9.5])
      windows(b, s * x, 4.83, 0.95, 1.46, 3.58, warm)
    b.box(s * 8.2, 7.52, -2, 8.3, 0.38, 7.4, trim)
  }
  // Two shutter halves surround the aperture. The optical tube has its own lens and collars.
  b.part(
    new T.SphereGeometry(1, 44, 18, 0, tau, 0, half),
    0,
    10.89,
    z,
    8.53,
    8.53,
    8.53,
    0x6b849b,
  )
  b.part(
    new T.SphereGeometry(1, 20, 14, 1.358, 0.426, 0, half),
    0,
    10.89,
    z,
    8.6,
    8.6,
    8.6,
    ink,
  )
  for (const s of [-1, 1]) {
    b.hoop(s * 1.84, 10.9, z, 8.47, 0.19, trim, [0, half, 0], false, Math.PI)
    b.hoop(s * 1.68, 10.9, z, 8.44, 0.045, aqua, [0, half, 0], true, Math.PI)
  }
  const start = new T.Vector3(0, 10.72, z),
    dir = new T.Vector3(-0.35, 0.56, 0.87).normalize()
  const pos = (r) => start.clone().addScaledVector(dir, r).toArray()
  b.rod(pos(5), pos(15), 1.08, ink)
  for (let i = 9; i <= 15; i += 2)
    b.rod(pos(i - 0.36), pos(i), 1.23, i === 15 ? gold : trim)
  b.rod(pos(15), pos(15.07), 0.89, 0x5fc2f9, true)
  b.glow(...pos(15.3), 4, aqua, 0.95)
}
function archive(b) {
  for (let i = 0; i < 3; i++) {
    const r = 12.6 - i * 1.66,
      y = 8.6 + i * 3.45,
      z = -7.4
    b.drum(0, y + 1, z, r, 2.8, 0x322f38, r, 64)
    for (let k = -15; k <= 15; k++) {
      const a = (k * tau) / 48,
        x = Math.sin(a),
        v = Math.cos(a)
      b.light(
        x * r,
        y + 0.93,
        z + v * r,
        r * 0.112,
        2.09,
        0.15,
        k % 3 ? 0xe4a766 : 0xffdd98,
        [0, a, 0],
      )
      for (const j of [-0.45, 0.39])
        b.box(
          x * (r + 0.09),
          y + 1 + j,
          z + v * (r + 0.09),
          r * 0.131,
          0.075,
          0.1,
          ink,
          [0, a, 0],
        )
      b.box(x * (r + 0.1), y + 1, z + v * (r + 0.1), 0.081, 2.45, 0.09, dark, [
        0,
        a,
        0,
      ])
    }
    b.drum(0, y - 0.26, z, r + 0.6, 0.46, trim, r + 0.6, 64)
    b.drum(0, y + 2.53, z, r + 0.56, 0.55, ink, r + 0.56, 64)
    b.hoop(0, y + 2.84, z, r + 0.42, 0.058, gold, nullRot, true)
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      b.box(s * (5 + i * 2.1), 4.91, -2.54, 2.12, 6.2, 6, dark)
      column(b, s * (5 + i * 2.1), 1.8, 1, 6.2, 0.42)
    }
}
const nullRot = [half, 0, 0]
function lodge(b) {
  b.box(0, 7.94, -4.5, 17.8, 1, 11.5, 0x603d29)
  for (const s of [-1, 1]) {
    b.box(s * 7, 4.94, -4, 6, 6.25, 10, 0x583627)
    for (let k = 0; k < 14; k++)
      b.box(s * 7, 2 + 0.415 * k, 1, 6, 0.31, 0.31, 0x734932)
    for (const x of [5.65, 8.33]) windows(b, s * x, 4.9, 1.27, 2.16, 3.6, warm)
    b.box(s * 5.38, 10.41, -4.5, 14, 0.58, 13.8, ink, [0, 0, -s * 0.65])
    b.box(s * 5.38, 10.28, 2.47, 14, 0.35, 0.36, 0x895b39, [0, 0, -s * 0.65])
    b.box(s * 5.38, 10.74, -4.5, 14, 0.11, 13.8, icy, [0, 0, -s * 0.65])
  }
  gable(b, 10.38, 6.7, 7.81, 1.18, 0x513729, 0xa17654)
  b.box(0, 7.52, 1.89, 9, 0.36, 2.6, 0x6b432b)
  for (const k of [-2, -1, 0, 1, 2]) {
    const h = 4.64 - Math.abs(k) * 1.3
    windows(b, k * 1.69, 8.1 + h * 0.5, 1.78, 1.39, h, warm)
  }
  b.box(6, 10, -6, 1.6, 7, 1.5, trim)
  b.box(6, 13.63, -6, 1.9, 0.3, 1.8, dark)
}
function workshop(b) {
  b.box(0, 8.62, -4, 22, 1.8, 11, 0x283342)
  for (const s of [-1, 1]) {
    b.box(s * 8.2, 5, -3, 7.9, 6.4, 9, dark)
    for (let k = 0; k < 5; k++) {
      const x = s * (5.1 + k * 1.46)
      b.box(x, 5.6, 1.9, 0.48, 7.5, 1.4, trim, [0, 0, -s * 0.16])
      b.light(x, 5.6, 2.6, 0.12, 7, 0.04, 0xffab56, [0, 0, -s * 0.16])
    }
    for (let k = 0; k < 3; k++) {
      const h = 12.5 - k * 1.25
      b.drum(s * (7 + k * 2), h / 2, -4, 0.84, h, trim, 0.64, 12)
      b.drum(s * (7 + k * 2), h, -4, 0.75, 0.2, warm, 0.75, 12, true)
    }
    for (const y of [9.6, 10.12])
      b.box(s * 5.94, y, -3, 11.9, 0.3, 12, 0x7e502a)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    b.box(
      2.61 * Math.sin(a),
      11 + 2.61 * Math.cos(a),
      1.25,
      0.76,
      1.18,
      0.78,
      gold,
      [0, 0, -a],
    )
  }
  b.hoop(0, 11, 1.3, 2.22, 0.49, gold, [0, 0, 0])
  b.hoop(0, 11, 1.75, 2.18, 0.072, 0xffaf63, [0, 0, 0], true)
}
const roofs = {
  academy,
  laboratory,
  observatory,
  archive,
  journal: lodge,
  workshop,
}

function gallery(b, site, rng) {
  const c = site.accent
  const wood = site.id === 'journal' || site.id === 'archive'
  const wall = wood ? 0x4c3329 : dark
  // Open chamber extends behind the doorway, with a central exhibit.
  b.box(0, 1.59, -6, 27, 0.42, 20, 0x324359)
  b.box(0, 5.47, -13, 15.5, 7.4, 0.44, wall)
  b.box(0, 9.14, -6.8, 15.5, 0.38, 13, ink)
  for (const s of [-1, 1]) {
    b.box(s * 7.45, 5.4, -6.48, 0.36, 7.2, 12.93, wall)
    b.box(s * 4.94, 5.29, -0.35, 5.26, 7, 0.7, wall)
    b.box(s * 2.4, 4.65, 0.085, 0.32, 5.84, 0.42, gold)
    b.light(s * 2.18, 4.65, 0.27, 0.086, 5.78, 0.08, c)
    b.light(s * 1.96, 1.819, -5.95, 0.045, 0.024, 14, c)
    b.box(s * 2.14, 1.818, -5.9, 0.045, 0.022, 14.2, gold)
    for (let j = 0; j < 5; j++) {
      const z = -1.3 - j * 2.69
      b.box(s * 6.99, 5.3, z, 0.44, 6.9, 0.42, trim)
      b.light(s * 6.75, 5.3, z, 0.08, 5.5, 0.06, c)
      b.light(s * 4, 8.926, z, 5.45, 0.033, 0.069, c)
    }
    for (let k = 0; k < 3; k++) {
      const x = s * (4.11 + k * 1.25)
      if (wood) {
        for (let j = 0; j < 7; j++) {
          b.box(x, 2.2 + j * 0.87, -12.44, 1.25, 0.11, 0.51, gold)
          for (let m = 0; m < 7; m++)
            b.box(
              x - 0.54 + m * 0.18,
              2.59 + j * 0.87,
              -12.4,
              0.157,
              0.41 + 0.28 * rng(),
              0.25,
              [0x902f24, 0x38627a, 0xae7433, 0x64321a][Math.floor(rng() * 4)],
            )
        }
      } else windows(b, x, 5.3, -12.66, 1, 5.2, k % 2 ? 0x284865 : 0x3f6277)
    }
  }
  b.box(0, 8.34, -0.35, 14, 1.6, 0.72, wall)
  b.box(0, 7.64, 0.08, 5.15, 0.32, 0.45, gold)
  b.light(0, 7.4, 0.28, 4.5, 0.082, 0.08, c)
  b.light(0, 1.84, 0.26, 4.5, 0.07, 0.12, c)
  for (const r of [2.86, 3.12, 3.4])
    b.hoop(
      0,
      5.3,
      -12.05,
      r,
      0.052,
      r === 3.12 ? c : gold,
      [0, 0, 0],
      r === 3.12,
    )
  for (let j = 0; j < 30; j++) {
    const a = (j * tau) / 30
    b.light(
      3.26 * Math.sin(a),
      5.3 + 3.26 * Math.cos(a),
      -11.98,
      0.041,
      0.21,
      0.05,
      c,
      [0, 0, -a],
    )
  }
  pedestal(b, 0, -9.29, 1.8, 1.78)
  b.hoop(0, 2.65, -9.29, 1.4, 0.034, c, nullRot, true)
  b.glow(0, 4.54, -9, 6, c, 0.46)
}
function artwork(site) {
  const b = new Mason(),
    c = site.accent
  switch (site.id) {
    case 'academy':
      for (let k = 0; k < 3; k++)
        b.hoop(
          0,
          0,
          0,
          1.49 + k * 0.15,
          0.045,
          k === 1 ? c : gold,
          [0.63 * k, 0.71 * k, 0.18],
          k === 1,
        )
      b.ball(0, 0, 0, 0.46, warm, true)
      b.rod([0, -1.8, 0], [0, 1.8, 0], 0.044, gold)
      for (let j = 0; j < 4; j++)
        b.ball(
          Math.sin(j * 1.6) * 1.49,
          Math.cos(j * 1.6) * 1.49,
          0,
          0.11,
          aqua,
          true,
        )
      break
    case 'laboratory':
      for (let x = -1; x <= 1; x++)
        for (let y = -1; y <= 1; y++)
          for (let z = -1; z <= 1; z++) {
            const p = [x * 0.96, y * 0.96, z * 0.96]
            b.ball(...p, 0.092, aqua, true)
            for (let k = 0; k < 3; k++)
              if (p[k] < 0.9) {
                const q = p.slice()
                q[k] += 0.96
                b.rod(p, q, 0.017, icy, true)
              }
          }
      break
    case 'archive':
      for (let j = 0; j < 6; j++) {
        b.box(
          0.26 * Math.sin(j * 2),
          -0.9 + j * 0.35,
          0,
          1.8,
          0.29,
          1.29,
          0x9e6734,
          [0, j * 0.72, 0],
        )
        b.light(
          0.26 * Math.sin(j * 2),
          -0.9 + j * 0.35,
          0,
          1.82,
          0.18,
          1.31,
          c,
          [0, j * 0.72, 0],
        )
      }
      break
    case 'observatory':
      b.ball(0, 0, 0, 1.09, 0x4283bb)
      for (let j = 0; j < 5; j++)
        b.hoop(0, 0, 0, 1.26 + j * 0.133, 0.036, c, [1.3, 0.32, 0.46], true)
      b.ball(1.38, 1.14, 0, 0.25, warm, true)
      break
    case 'workshop':
      b.part(
        new T.TorusKnotGeometry(1.05, 0.28, 120, 12, 2, 3),
        0,
        0,
        0,
        1,
        1,
        1,
        0xd59952,
      )
      b.part(
        new T.TorusKnotGeometry(1.05, 0.294, 120, 3, 2, 3),
        0,
        0,
        0,
        1,
        1,
        1,
        c,
        null,
        true,
      )
      break
    case 'journal':
      for (const s of [-1, 1]) {
        b.box(s * 0.85, -0.06, 0, 1.78, 0.16, 2.14, 0x854621, [
          0.51,
          0,
          s * 0.3,
        ])
        for (let j = 0; j < 6; j++)
          b.light(
            s * 0.83,
            0.045 + j * 0.035,
            0,
            1.65,
            0.027,
            1.96,
            j === 5 ? 0xffecbe : 0xe2b279,
            [0.51, 0, s * (0.3 + j * 0.036)],
          )
      }
  }
  const group = b.finish()
  group.position.set(0, 4.86, -9.29)
  return group
}
export function building(site) {
  const b = new Mason(),
    rng = rand(site.id.length * 1133)
  bridge(b, rng)
  b.box(0, -1.62, -5.7, 27, 6.28, 18.7, dark)
  gallery(b, site, rng)
  roofs[site.id](b)
  const group = b.finish()
  const { x, z } = at(site, doorRadius)
  group.position.set(x, 0, z)
  group.rotation.y = -site.angle
  const exhibit = artwork(site)
  exhibit.visible = false
  group.add(exhibit)
  const doors = [-1, 1].map((s) => {
    const d = new Mason()
    d.box(0, 4.6, 0.02, 2.26, 5.62, 0.12, 0x10243c)
    for (const j of [-1, 1]) {
      d.box(j * 0.92, 4.6, 0.096, 0.09, 5.45, 0.07, gold)
      d.light(j * 1.087, 4.6, 0.136, 0.042, 5.52, 0.04, site.accent)
    }
    for (let j = -2; j <= 2; j++)
      d.light(
        j * 0.31,
        4.63,
        0.096,
        0.047,
        3.12 - 0.49 * Math.abs(j),
        0.025,
        site.accent,
      )
    d.glow(-s * 0.86, 4.53, 0.39, 5.9, site.accent, 0.92)
    const door = d.finish()
    door.position.x = 1.13 * s
    group.add(door)
    return door
  })
  const hit = new T.Mesh(
    new T.BoxGeometry(23, site.height, 10),
    new T.MeshBasicMaterial(),
  )
  hit.position.set(0, site.height / 2 + 1.45, -4.65)
  hit.visible = false
  hit.userData.site = site
  group.add(hit)
  return {
    site,
    group,
    hit,
    exhibit,
    doors,
    open(f) {
      doors.forEach(
        (door, i) => (door.position.x = (i ? 1 : -1) * (1.13 + f * 2.29)),
      )
    },
  }
}
