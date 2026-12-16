import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// The circuit is level. One low-resolution mirrored camera gives the moving
// car and trackside structures a shared reflection plane. Distort in world UVs
// so the asphalt grain stays on the road as the chase camera moves.
export function surface(geometry,grain,portrait,mobile){
 const base=Reflector.ReflectorShader
 const shader={
   ...base,
   uniforms:{...base.uniforms,grit:{value:null}},
   vertexShader:'varying vec2 lane;\n'+base.vertexShader.replace('vUv =','lane = uv; vUv ='),
   fragmentShader:`
    varying vec2 lane;
    varying vec4 vUv;
    uniform sampler2D grit;
    uniform sampler2D tDiffuse;
    void main(){
      vec2 uv=vUv.xy/vUv.w;
      float r=texture2D(grit,lane*5.).r-.54;
      float n=texture2D(grit,lane*vec2(1.5,.38)).r-.54;
      vec2 blur=vec2(.0015,.009+abs(n)*.11);
      uv+=vec2(r*.027,(r+n)*.12);
      vec3 reflected=texture2D(tDiffuse,uv).rgb*.30;
      reflected+=(texture2D(tDiffuse,uv+blur).rgb+texture2D(tDiffuse,uv-blur).rgb)*.22;
      reflected+=(texture2D(tDiffuse,uv+2.25*blur).rgb+texture2D(tDiffuse,uv-2.25*blur).rgb)*.13;
      float rubber=smoothstep(.025,.092,abs(abs(lane.x-.5)-.08));
      vec3 road=vec3(.023,.026,.033)*(.8+.2*rubber+2.*r+n);
      gl_FragColor=vec4(road+min(reflected,vec3(4.))*(.26+.48*n+.35*r),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 }
 const mirror=new Reflector(geometry.clone().rotateX(Math.PI/2),{
   textureWidth:portrait?384:mobile?576:848,textureHeight:portrait?680:mobile?288:476,multisample:0,shader
 })
 mirror.rotation.x=-Math.PI/2
 mirror.material.uniforms.grit.value=grain
 mirror.material.side=T.DoubleSide
 return mirror
}
