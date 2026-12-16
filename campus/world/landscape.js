import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import {
  Mason,
  aqua,
  gold,
  dark,
  trim,
  ink,
  warm,
  lamp,
  fir,
  rand,
  tau,
} from './geometry.js'
import { sites } from './layout.js'

export function firmament(map) {
  map.colorSpace = T.SRGBColorSpace
  const sky = new T.Mesh(
    new T.SphereGeometry(220, 64, 40),
    new T.ShaderMaterial({
      uniforms: { panorama: { value: map }, shift: { value: 0 } },
      depthWrite: false,
      side: T.BackSide,
      vertexShader: `varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader: `uniform sampler2D panorama;uniform float shift;varying vec3 ray;
      void main(){vec3 d=normalize(ray);float a=atan(d.x,-d.z);
        float u=.49+a*.402+shift;
        // Fold the distant western range behind the viewer.
        u=1.-abs(mod(u,2.)-1.);
        float h=asin(d.y);
        float v=.405+h*.92;
        vec3 c=texture2D(panorama,vec2(u,clamp(v,.001,.999))).rgb;
        float seam=smoothstep(2.5,3.1416,abs(a));
        c=mix(c,texture2D(panorama,vec2(.22,clamp(v,.001,.999))).rgb,seam);
        c=mix(c,vec3(.001,.003,.013),smoothstep(.91,1.07,v));
        c=mix(c,vec3(.009,.04,.096),1.-smoothstep(-.15,.12,v));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  sky.renderOrder = -20
  sky.frustumCulled = false
  return sky
}
const floorVS = `uniform mat4 textureMatrix;
  varying vec4 uvReflection;varying vec3 world;
  void main(){world=(modelMatrix*vec4(position,1.)).xyz;uvReflection=textureMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const floorFS = `
 uniform sampler2D tDiffuse;
 varying vec4 uvReflection; varying vec3 world;
 float random(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float noise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(random(i),random(i+vec2(1,0)),f.x),mix(random(i+vec2(0,1)),random(i+vec2(1,1)),f.x),f.y);}
 float stripe(float x,float w){return 1.-smoothstep(w,w+max(.005,fwidth(x)),abs(x));}
 void main(){
   vec2 p=world.xz;
   float r=length(p);
   float a=atan(p.y,p.x);
   vec2 t=p/2.05;
   float detail=noise(p*17.)*.5+noise(p*4.)*.3+noise(p*40.)*.2;
   float vein=noise(p*1.4+vec2(detail*.2));
   float tile=random(floor(t));
   vec2 seam=abs(fract(t+.0)-.5);
   float grout=smoothstep(.49-fwidth(t.x)*.36,.499,max(seam.x,seam.y));
   vec3 col=vec3(.015,.034,.065)*(.7+.22*tile+.45*vein+.34*detail);
   vec2 q=uvReflection.xy/uvReflection.w;
   q+=vec2(detail-.5,vein-.5)*vec2(.012,.04);
   #ifdef MIRROR
   vec3 shine=texture2D(tDiffuse,q).rgb*.3;
   for(int i=1;i<=3;i++){
    vec2 delta=vec2(.0016,.006)*float(i)*(1.+.7*detail);
    shine+=(texture2D(tDiffuse,q+delta).rgb+texture2D(tDiffuse,q-delta).rgb)*.116;
   }
   col+=shine*(.16+.18*tile)*(.55+detail);
   #else
    col+=vec3(.02,.035,.055)*vein;
   #endif
   col*=1.-grout*.7;
   float lines=stripe(r-4.75,.022)+stripe(r-5.,.012)+stripe(r-6.35,.02)+stripe(r-11.95,.035)+stripe(r-12.14,.012)+stripe(r-17.,.024);
   float ray=abs(sin(a*4.));
   lines+=stripe(r*(1.+3.45*ray)-4.6,.055)*step(r,4.8);
   lines+=stripe(r-1.28,.025)+stripe(r-2.3,.015);
   float marks=stripe(sin(a*60.),.095)*step(5.58,r)*step(r,6.);
   marks+=stripe(sin(a*12.),.025)*step(5.12,r)*step(r,6.2);
   col+=vec3(.43,.255,.103)*min(1.,lines+marks);
   float light=stripe(r-6.1,.018)+stripe(r-12.45,.018)+stripe(r-19.55,.055);
   float bloom=exp(-abs(r-6.1)*3.)+exp(-abs(r-12.45)*2.)+exp(-abs(r-19.55)*2.);
   col+=vec3(.12,.6,1.)*(light+.12*bloom);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`
export function courtyard(reflections) {
  const geom = new T.CircleGeometry(20, 144)
  const shader = {
    name: 'Blue stone',
    uniforms: {
      color: { value: null },
      textureMatrix: { value: new T.Matrix4() },
      tDiffuse: { value: null },
    },
    vertexShader: floorVS,
    fragmentShader: floorFS,
  }
  let floor
  if (reflections) {
    floor = new Reflector(geom, {
      textureWidth: 512,
      textureHeight: 320,
      multisample: 0,
      clipBias: 0.002,
      shader,
    })
    floor.material.defines = { MIRROR: 1 }
  } else floor = new T.Mesh(geom, new T.ShaderMaterial(shader))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.012
  return floor
}
export function plaza() {
  const b = new Mason(),
    rng = rand(322)
  b.drum(0, -2.02, 0, 18.5, 4, ink, 20, 96)
  for (const [i, site] of sites.entries()) {
    const arc = ((sites[(i + 1) % 6].angle - site.angle + tau) % tau) - 0.53
    for (let j = 0; j <= 4; j++) {
      const angle = site.angle + 0.265 + (j * arc) / 4,
        x = Math.sin(angle) * 19.56,
        z = -Math.cos(angle) * 19.56
      if (j % 2 === 0)
        lamp(b, x, 0, z, j === 2 ? 2.2 : 1.18, j === 2 ? warm : aqua)
      if (j < 4) {
        const a = angle + arc / 8
        const s = Math.sin(a),
          c = Math.cos(a)
        b.box(
          s * 19.71,
          0.16,
          -c * 19.71,
          (19.75 * arc) / 4,
          0.35,
          0.55,
          dark,
          [0, -a, 0],
        )
        b.light(
          s * 19.41,
          0.23,
          -c * 19.41,
          (19.4 * arc) / 4,
          0.045,
          0.045,
          aqua,
          [0, -a, 0],
        )
      }
    }
    const a = site.angle + 0.265 + arc * 0.5
    const x = Math.sin(a) * 28,
      z = -Math.cos(a) * 28
    b.drum(x, -6, z, 3, 11, ink, 5.8, 10)
    for (let k = 0; k < 14; k++) {
      let u = x + (rng() - 0.5) * 7,
        v = z + (rng() - 0.5) * 7
      b.part(
        new T.DodecahedronGeometry(1),
        u,
        -2,
        v,
        1.8,
        2.5 * rng() + 1,
        1.9,
        dark,
        [rng(), rng(), rng()],
      )
      fir(b, u, -0.85, v, 2 + rng() * 6, rng)
    }
  }
  return b.finish()
}
export function bridge(b, rng) {
  b.box(0, -0.57, 16, 9.8, 1.07, 20, dark)
  for (let k = 0; k < 9; k++) {
    for (let j = -2; j <= 2; j++) {
      b.box(
        j * 1.78,
        -0.085,
        10.61 + k * 1.19,
        1.766,
        0.165,
        1.171,
        k % 2 ? 0x344965 : 0x304665,
      )
    }
  }
  for (const s of [-1, 1]) {
    b.box(s * 4.58, 0.22, 15.8, 0.44, 0.46, 12, trim)
    b.light(s * 4.34, 0.24, 15.68, 0.065, 0.1, 11.8, aqua)
    b.light(s * 3.65, 0.012, 15.12, 0.052, 0.018, 10.25, aqua)
    b.box(s * 3.4, 0.012, 15.12, 0.036, 0.018, 10.25, gold)
    for (const z of [10.8, 15.3, 19.75]) {
      lamp(b, s * 4.62, 0.4, z, 1.27)
      b.glow(s * 3.69, 0.095, z, 2.5, aqua, 0.58)
    }
    for (let i = 0; i < 14; i++) {
      const x = s * (9 + rng() * 9),
        z = rng() * 13 - 7
      b.part(new T.DodecahedronGeometry(1), x, -2, z, 2, 3.3, 3, 0x203148, [
        rng(),
        rng(),
        rng(),
      ])
      if (Math.abs(x) > 12) fir(b, x, 0.1, z, 3 + 7 * rng(), rng)
    }
  }
  // A common rise and run synchronize the camera and all six staircases.
  for (let k = 0; k < 12; k++) {
    const h = 1.8 - 0.15 * k
    b.box(0, h / 2, 4.25 + 0.5 * k, 11 + 0.37 * k, h, 0.5, 0x52637a)
    b.box(0, h - 0.04, 4.51 + 0.5 * k, 11 + 0.37 * k, 0.027, 0.035, trim)
    for (const s of [-1, 1])
      b.light(
        s * (5 + 0.185 * k),
        h - 0.07,
        4.53 + 0.5 * k,
        0.75,
        0.044,
        0.035,
        warm,
      )
  }
  for (const s of [-1, 1]) {
    lamp(b, s * 5.78, 1.8, 3.2, 2.25)
    for (let i = 0; i < 4; i++) {
      const z = i * 1.48 + 5.1
      b.box(s * (6 + i * 0.56), 0.5, z, 0.78, 3 - i * 0.55, 1.55, dark)
      b.box(s * (6 + i * 0.56), 2.05 - i * 0.275, z, 0.89, 0.13, 1.55, gold)
    }
  }
}
