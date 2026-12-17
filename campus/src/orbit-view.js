import { RADIUS, TAU, stateAt } from './orbit-model.js'

// Static scenery is painted once per resize. Nothing in the texture affects the model.
function randomSource() {
  let s = 7819
  return () => ((s = Math.imul(1664525, s) + 1013904223 >>> 0) / 4294967296)
}

function noiseField() {
  const random = randomSource()
  const field = Float32Array.from({length: 65536}, random)
  const get = (x, y) => field[(x & 255) + ((y & 255) << 8)]
  const smooth = x => x * x * (3 - 2 * x)
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y)
    const u = smooth(x - i), v = smooth(y - j)
    return (get(i,j) * (1-u) + get(i+1,j) * u) * (1-v) +
      (get(i,j+1) * (1-u) + get(i+1,j+1) * u) * v
  }
}

function globe() {
  const globe = document.createElement('canvas')
  const size = 360
  globe.width = globe.height = size
  const ctx = globe.getContext('2d')
  const pixels = ctx.createImageData(size,size)
  const noise = noiseField()
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5) * 2 / size - 1, y = (j + 0.5) * 2 / size - 1
      if (x*x + y*y > 1) continue
      const z = Math.sqrt(1 - x*x - y*y)
      const u = Math.atan2(x,z) * 3 + 26, v = Math.asin(y) * 3 + 34 + x * 1.2
      const warp = noise(2*u, 2*v) + noise(7*u, 7*v)*0.24
      const storm = noise(u, v*6 + warp*1.9) * .57 + noise(u*5, v*17 + warp*4) * .28 +
        noise(u*20, v*55 + warp*6) * .15
      const band = Math.max(0, (storm-.36)*1.9)
      const light = Math.max(0, -.75*x - .54*y + .26*z) ** .62
      const rim = Math.exp(-6*z) * (.36 + light)
      const cloud = band ** 1.9
      const p = (i + j*size)*4, d = pixels.data
      d[p] = 4 + light*(18+175*cloud) + 94*rim
      d[p+1] = 14 + light*(72+158*band) + 190*rim
      d[p+2] = 32 + light*(110+128*band) + 245*rim
      d[p+3] = 255
    }
  }
  ctx.putImageData(pixels,0,0)
  return globe
}

function haze(c,x,y,r,color) {
  const g = c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,'transparent')
  c.fillStyle = g
  c.fillRect(x-r,y-r,2*r,2*r)
}

function disc(c,x,y,r,color) {
  c.beginPath()
  c.arc(x,y,r,0,TAU)
  c.fillStyle = color
  c.fill()
}

function stars(c,w,h) {
  const rand = randomSource()
  c.fillStyle = '#040c1a'
  c.fillRect(0,0,w,h)
  haze(c,w*.25,h*.9,w*.7,'#13507180')
  haze(c,w*.84,h*.05,w*.56,'#34327573')
  for (let i=0; i<125; i++) {
    const a=rand()
    haze(c,a*w,h*(.87-a*.8 + (rand()-.5)*.3),w*(.04+rand()*.14),'#528cb412')
  }
  for (let i=0;i<w*h/230;i++) {
    const x = rand()*w, y = rand()*h, p = rand()**7
    if (p>.94) haze(c,x,y,6,'#9accff70')
    c.globalAlpha = .2+rand()*.75
    disc(c,x,y,.25+.9*p,i%5?'#bddfff':'#ffdcaf')
  }
  c.globalAlpha = 1
}

export function flightView(sky, flight) {
  const c = sky.getContext('2d'), f = flight.getContext('2d')
  if (!c || !f) return null
  const planet = globe()
  let w, h, scale, cx, cy
  function resize() {
    w = sky.clientWidth
    h = sky.clientHeight
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    for (const layer of [sky,flight]) {
      layer.width = Math.round(w*dpr)
      layer.height = Math.round(h*dpr)
      layer.getContext('2d').setTransform(dpr,0,0,dpr,0,0)
    }
  }
  function plot(own,goal) {
    if (!w || !h) return
    stars(c,w,h)
    const left = Math.max(own.far,goal.far), right = Math.max(own.near,goal.near)
    scale = Math.min(.87*w/(left+right),.83*h/(2*Math.max(own.b,goal.b)))
    cx = (w+(left-right)*scale)/2
    cy = h/2
    const r = RADIUS * scale
    const extent = Math.ceil(Math.max(w,h)/20)*20
    c.lineWidth = 1
    c.strokeStyle = '#8daed835'
    c.beginPath()
    c.moveTo(0,cy); c.lineTo(w,cy); c.moveTo(cx,0); c.lineTo(cx,h)
    for (let dx=-extent;dx<=extent;dx+=20) {
      c.moveTo(cx+dx,cy-2); c.lineTo(cx+dx,cy+2)
    }
    c.stroke()
    for (const [m, ink, dash] of [[own,'#73e4fa',[]],[goal,'#ffcf81',[6,6]]]) {
      c.strokeStyle = ink
      c.lineWidth = 1.7
      c.setLineDash(dash)
      c.beginPath()
      c.ellipse(cx-m.a*m.e*scale,cy,m.a*scale,m.b*scale,0,0,TAU)
      c.stroke()
      c.setLineDash([])
      for (const x of [-m.far,m.near]) {
        disc(c,cx+x*scale,cy,4,ink)
        disc(c,cx+x*scale,cy,2,'#061626')
      }
    }
    // Twelve dots, sampled in time, expose Kepler's equal-area law.
    for (let i=1;i<12;i++) {
      if (i===6) continue
      const {x,y}=stateAt(own,i/12)
      disc(c,cx+x*scale,cy-y*scale,2.4,'#ccf7ff')
    }
    haze(c,cx,cy,r*1.7,'#37b6ee98')
    c.shadowColor='#44c8ff'; c.shadowBlur=10
    c.drawImage(planet,cx-r,cy-r,r*2,r*2)
    c.shadowBlur=0
  }
  function move(m,phase,pos) {
    if (!scale) return
    f.clearRect(0,0,w,h)
    const x = cx + pos.x*scale, y = cy - pos.y*scale
    for(let i=0;i<42;i++) {
      const p = stateAt(m,phase-i/1150)
      disc(f,cx+p.x*scale,cy-p.y*scale,2.8-i/18,'#c4f8ff65')
    }
    haze(f,x,y,24,'#53dfffaf')
    f.save()
    f.translate(x,y); f.rotate(Math.atan2(-pos.vy,pos.vx))
    f.fillStyle='#fcfeff'; f.strokeStyle='#082342'; f.lineWidth=1
    f.beginPath();f.moveTo(10,0);f.lineTo(-6,-5);f.lineTo(-3,0);f.lineTo(-6,5);f.closePath()
    f.fill();f.stroke()
    f.restore()
  }
  return { resize, plot, move }
}
