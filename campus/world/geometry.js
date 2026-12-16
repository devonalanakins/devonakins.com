import * as T from 'three'
export const tau = 2 * Math.PI,
  gold = 0xc49c61,
  trim = 0x8094aa,
  dark = 0x132840,
  ink = 0x0b1829,
  icy = 0xb0c6d7,
  warm = 0xffcf8d,
  aqua = 0x81ddff
export const rand = (seed) => () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const forms = new Map()
const get = (name, create) => {
  if (!forms.has(name)) forms.set(name, create())
  return forms.get(name)
}
const box = new T.BoxGeometry(1, 1, 1)
const v = new T.Vector3(),
  n = new T.Vector3(),
  normal = new T.Matrix3(),
  m = new T.Matrix4(),
  quat = new T.Quaternion(),
  scale = new T.Vector3(),
  center = new T.Vector3(),
  color = new T.Color(),
  up = new T.Vector3(0, 1, 0)
function empty() {
  return { p: [], c: [], n: [], i: [] }
}
function meshOf(batch, lit) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(batch.p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(batch.n, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(batch.c, 3))
  g.setIndex(batch.i)
  const material = lit
    ? new T.MeshPhongMaterial({
        vertexColors: true,
        specular: 0x1b283a,
        shininess: 24,
      })
    : new T.MeshBasicMaterial({ vertexColors: true })
  return new T.Mesh(g, material)
}
// Static architecture is baked per precinct into two mesh draws and a soft-light pass.
export class Mason {
  constructor() {
    this.solid = empty()
    this.lit = empty()
    this.lights = []
  }
  part(g, x, y, z, w, h, d, c, rot, lit = false) {
    const b = lit ? this.lit : this.solid,
      off = b.p.length / 3
    if (rot?.isQuaternion) quat.copy(rot)
    else quat.setFromEuler(new T.Euler(...(rot || [0, 0, 0])))
    m.compose(center.set(x, y, z), quat, scale.set(w, h, d))
    normal.getNormalMatrix(m)
    color.set(c)
    const a = g.getAttribute('position'),
      ns = g.getAttribute('normal')
    for (let j = 0; j < a.count; j++) {
      v.fromBufferAttribute(a, j).applyMatrix4(m)
      n.fromBufferAttribute(ns, j).applyNormalMatrix(normal)
      b.p.push(v.x, v.y, v.z)
      b.n.push(n.x, n.y, n.z)
      const shade = lit ? 1 : 1 + 0.17 * a.getY(j)
      b.c.push(color.r * shade, color.g * shade, color.b * shade)
    }
    if (g.index) for (const i of g.index.array) b.i.push(i + off)
    else for (let j = 0; j < a.count; j++) b.i.push(j + off)
  }
  box(x, y, z, w, h, d, c, rot, lit = false) {
    this.part(box, x, y, z, w, h, d, c, rot, lit)
  }
  light(x, y, z, w, h, d, c, rot) {
    this.box(x, y, z, w, h, d, c, rot, true)
  }
  drum(x, y, z, r, h, c, top = r, count = 32, lit = false) {
    const f = top / r
    const g = get(
      'd' + f + '_' + count,
      () => new T.CylinderGeometry(f, 1, 1, count),
    )
    this.part(g, x, y, z, r, h, r, c, null, lit)
  }
  ball(x, y, z, r, c, lit = false) {
    this.part(
      get('orb', () => new T.SphereGeometry(1, 16, 10)),
      x,
      y,
      z,
      r,
      r,
      r,
      c,
      null,
      lit,
    )
  }
  hoop(x, y, z, r, t, c, rot = [Math.PI / 2, 0, 0], lit = false, arc = tau) {
    const g = get(
      'h' + t / r + '_' + arc,
      () =>
        new T.TorusGeometry(
          1,
          t / r,
          6,
          Math.max(16, Math.round(arc * 10)),
          arc,
        ),
    )
    this.part(g, x, y, z, r, r, r, c, rot, lit)
  }
  rod(a, b, r, c, lit = false) {
    const dir = new T.Vector3().subVectors(
      new T.Vector3(...b),
      new T.Vector3(...a),
    )
    const len = dir.length()
    const q = new T.Quaternion().setFromUnitVectors(up, dir.normalize())
    this.part(
      get('rod', () => new T.CylinderGeometry(1, 1, 1, 8)),
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      r,
      len,
      r,
      c,
      q,
      lit,
    )
  }
  glow(x, y, z, size, c, power = 0.5) {
    this.lights.push([x, y, z, size, new T.Color(c), power])
  }
  finish() {
    const group = new T.Group()
    if (this.solid.p.length) group.add(meshOf(this.solid, true))
    if (this.lit.p.length) group.add(meshOf(this.lit, false))
    if (this.lights.length) group.add(halos(this.lights))
    return group
  }
}
function halos(lights) {
  const pos = [],
    uv = [],
    color = [],
    attr = [],
    idx = []
  for (const [x, y, z, size, c, power] of lights) {
    let i = pos.length / 3
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      pos.push(x, y, z)
      uv.push(u, v)
      color.push(c.r, c.g, c.b)
      attr.push(size, power)
    }
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  const g = new T.BufferGeometry()
  for (const [key, array, count] of [
    ['position', pos, 3],
    ['uv', uv, 2],
    ['hue', color, 3],
    ['levels', attr, 2],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(array, count))
  g.setIndex(idx)
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute vec2 levels;attribute vec3 hue;varying vec2 q;varying vec3 rgb;varying float intensity;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xy+=uv*levels.x*.5;p.z+=.12;
      q=uv;rgb=hue;intensity=levels.y;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 q;varying vec3 rgb;varying float intensity;
    void main(){float d=length(q);
      float f=pow(max(0.,1.-d),3.)*.55+exp(-12.*d)*.85;
      gl_FragColor=vec4(rgb,f*intensity);
      #include <colorspace_fragment>
    }`,
  })
  return new T.Mesh(g, mat)
}
export function pedestal(b, x, z, y, r) {
  for (const [dy, h, ratio, c] of [
    [0.1, 0.2, 1, dark],
    [0.24, 0.08, 0.93, gold],
    [0.43, 0.32, 0.84, ink],
    [0.6, 0.05, 0.86, aqua],
    [0.69, 0.15, 0.98, trim],
    [0.78, 0.03, 0.81, gold],
  ]) {
    b.drum(x, y + dy, z, ratio * r, h, c, ratio * r, 32, c === aqua)
  }
}
export function lamp(b, x, y, z, h = 1.3, c = warm) {
  b.drum(x, y + 0.08, z, 0.29, 0.16, dark, 0.26, 8)
  b.drum(x, y + h * 0.36, z, 0.18, h * 0.6, ink, 0.13, 8)
  b.drum(x, y + h * 0.66, z, 0.24, 0.1, gold, 0.24, 8)
  b.drum(x, y + h * 0.82, z, 0.14, h * 0.3, c, 0.14, 8, true)
  b.drum(x, y + h, z, 0.23, 0.12, dark, 0.12, 8)
  b.glow(x, y + h * 0.82, z, 3.6, c, 1.05)
}
export function column(b, x, y, z, h, r) {
  b.drum(x, y + h * 0.5, z, r, h - 0.65, icy, r * 0.83, 16)
  for (const [dy, w, d, c] of [
    [0.16, 1.48, 0.32, dark],
    [0.37, 1.25, 0.13, gold],
    [0.51, 1.15, 0.16, trim],
    [h - 0.6, 1, 0.15, gold],
    [h - 0.42, 1.2, 0.2, trim],
    [h - 0.17, 1.45, 0.3, icy],
  ]) {
    b.drum(x, y + dy, z, r * w, d, c, r * w, 16)
  }
  b.light(x, y + 0.73, z + r, 0.075, 0.34, 0.045, warm)
  b.glow(x, y + 0.82, z + r + 0.12, 2.4, warm, 0.83)
}
export function fir(b, x, y, z, h, random) {
  b.drum(x, y + h * 0.36, z, 0.028 * h, h * 0.76, ink, 0.01 * h, 5)
  // Uneven whorls of bent boughs, dark under the canopy and blue at the tips.
  const out = b.lit
  for (let k = 0; k < 7; k++) {
    const rad = h * (0.18 - 0.019 * k),
      cy = y + h * (0.13 + k * 0.115)
    const tip = cy + h * (0.37 - 0.028 * k),
      phase = random() * tau
    const base = out.p.length / 3
    for (let j = 0; j < 16; j++) {
      const a = phase + (tau * j) / 16,
        r = rad * (j % 2 ? 0.48 + 0.3 * random() : 0.82 + 0.35 * random()),
        s = Math.sin(a),
        c = Math.cos(a)
      out.p.push(
        x + s * r,
        cy + (j % 2 ? 0.068 : 0.016) * h * random(),
        z + c * r,
      )
      out.n.push(s, 0.26, c)
      const a1 = 0.5 + random() * 0.5
      out.c.push(0.008 * a1, 0.032 * a1, 0.051 * a1)
      out.i.push(base + j, base + ((j + 1) % 16), base + 16)
    }
    out.p.push(x, tip, z)
    out.n.push(0, 1, 0)
    out.c.push(0.024, 0.087, 0.15)
  }
}
