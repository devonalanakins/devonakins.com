// Fictional planet. All internal units are km, seconds and radians.
export const MU = 100000
export const RADIUS = 4000
export const TAU = 2 * Math.PI
export const INITIAL = [8000, 110]
export const LIMITS = [[6000, 11000, 100], [100, 125, 1]]

export function validSetup(values) {
  return Array.isArray(values) && values.length === 2 &&
    LIMITS.every(([min, max, step], i) => Number.isInteger(values[i]) &&
      values[i] >= min && values[i] <= max && (values[i] - min) % step === 0)
}

export function orbit(near, percent) {
  if (!validSetup([near, percent])) throw new RangeError('Outside the orbit controls')
  const k = percent / 100
  const e = k * k - 1
  const a = near / (1 - e)
  return {
    near, percent, e, a, b: a * Math.sqrt(1 - e * e),
    far: a * (1 + e), startSpeed: k * Math.sqrt(MU / near),
    period: TAU * Math.sqrt(a ** 3 / MU),
  }
}

// Parameterize by elapsed time, not angle. The origin is the occupied focus.
export function stateAt({ e, a, b, period }, fraction) {
  const M = TAU * fraction
  let E = M
  for (let i = 0; i < 10; i++) {
    const correction = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E))
    E -= correction
    if (Math.abs(correction) < 1e-13) break
  }
  const c = Math.cos(E), s = Math.sin(E)
  const dE = TAU / (period * (1 - e * c))
  const x = a * (c - e), y = b * s
  const vx = -a * s * dE, vy = b * c * dE
  return { t: period * fraction, x, y, vx, vy, r: Math.hypot(x, y), speed: Math.hypot(vx, vy) }
}

export const utcDay = (date = new Date()) => date.toISOString().slice(0, 10)
export function validDay(day) {
  return typeof day === 'string' && /^20\d\d-\d\d-\d\d$/.test(day) &&
    Number.isFinite(Date.parse(day)) && utcDay(new Date(day)) === day
}

// Adjacent dates always differ. Pair two coprime cycles, then permute speed.
export function challenge(day) {
  if (!validDay(day)) throw new RangeError('Invalid challenge date')
  const n = Date.parse(day) / 86400000
  const near = 6200 + ((n * 17) % 47) * 100
  const percent = 104 + ((n * 9) % 20)
  return orbit(near, percent >= 110 ? percent + 1 : percent)
}

export function assessment(current, target) {
  const far = current.far / target.far - 1
  const period = current.period / target.period - 1
  return { far, period, matched: Math.max(Math.abs(far), Math.abs(period)) <= 0.01 + 1e-12 }
}

// Only publish the day and two numeric controls. No visitor identifier.
export function encodeRun(day, pair) {
  if (!validDay(day) || !validSetup(pair)) throw new RangeError('Invalid orbit')
  return '#v1/' + day + '/' + pair.join('/')
}

export function readRun(hash) {
  const m = typeof hash === 'string' && /^#v1\/(20\d\d-\d\d-\d\d)\/(\d{4,5})\/(\d{3})$/.exec(hash)
  if (!m || !validDay(m[1])) return null
  const pair = [Number(m[2]), Number(m[3])]
  return validSetup(pair) ? { day: m[1], pair } : null
}

export function samples(model) {
  const rows = ['t_s,x_km,y_km,vx_km_s,vy_km_s,r_km,speed_km_s,mu_km3_s2,near_km,circular_speed_percent']
  for (let i = 0; i <= 360; i++) {
    const {t, x, y, vx, vy, r, speed} = stateAt(model, i / 360)
    rows.push([...([t,x,y,vx,vy,r,speed].map(v => v.toFixed(9))),
      MU, model.near, model.percent].join(','))
  }
  return rows.join('\r\n') + '\r\n'
}
