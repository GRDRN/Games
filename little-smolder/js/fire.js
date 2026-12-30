// Cartoon fire: round puffs drawn as shaped flames. Level 1 is a cough of smoke, level 10 a white-blue roar.
import * as T from '../lib/three.module.js';
import { L } from './toon.js';
const N = 220, r = (a = 1) => (Math.random() - .5) * 2 * a;
export class Fire {
  constructor() {
    const g = new T.BufferGeometry(); this.P = new Float32Array(N * 3); this.D = new Float32Array(N * 4); this.v = Array.from({ length: N }, () => ({ on: 0, t: 0, len: 1, p: new T.Vector3(), v: new T.Vector3(), s: 1, k: 0, h: 0 }));
    g.setAttribute('position', new T.BufferAttribute(this.P, 3)); g.setAttribute('dat', new T.BufferAttribute(this.D, 4)); g.boundingSphere = new T.Sphere(new T.Vector3(), 99);
    this.mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 800 }, uHue: { value: 0 }, uTime: L.uTime }, vertexShader: `attribute vec4 dat;varying vec4 vD;varying float vS;uniform float uH;void main(){vD=dat;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;vS=fract(position.x*7.3+dat.y*3.1);gl_PointSize=dat.x>0.?dat.x*uH*projectionMatrix[1][1]/gl_Position.w:0.;}`,
      fragmentShader: `varying vec4 vD;varying float vS;uniform float uTime,uHue; vec3 hue(vec3 c){float a=uHue*6.2832;if(uHue<.001)return c;vec3 k=vec3(.57735);return clamp(c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a)),0.,1.);} float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 u=gl_PointCoord*2.-1.;float t=vD.y;float kind=vD.z,hot=vD.w;float w=ns(u*2.2+vec2(vS*30.,uTime*5.+vS*9.))-.5;float d=length(u*vec2(1.,.92))+w*.55;
       if(kind>1.5){float a=smoothstep(1.,.55,length(u))*(1.-t);gl_FragColor=vec4(mix(vec3(1.,.55,.15),vec3(1.,.95,.6),hot),a);if(a<.02)discard;return;}
       if(kind>.5){float a=1.-smoothstep(.66,.74,d);if(a<.02)discard;vec3 c=mix(vec3(.62,.58,.68),vec3(.40,.37,.48),smoothstep(-.2,.7,u.y+w));gl_FragColor=vec4(c,a*(1.-t)*.75);return;}
       float R=mix(.80,.34,t*t);float a=1.-smoothstep(R-.03,R+.03,d);if(a<.02)discard;float q=d/R+t*.75;
       vec3 red=mix(vec3(.93,.20,.12),vec3(.20,.32,.95),hot),org=mix(vec3(1.,.52,.10),vec3(.25,.70,1.),hot),yel=mix(vec3(1.,.86,.30),vec3(.75,.95,1.),hot),wh=vec3(1.,.99,.88);
       vec3 c=mix(wh,yel,smoothstep(.34,.40,q));c=mix(c,org,smoothstep(.66,.72,q));c=mix(c,red,smoothstep(1.02,1.08,q));gl_FragColor=vec4(hue(c),a*(1.-smoothstep(.8,1.,t)));}` });
    this.mesh = new T.Points(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.i = 0; this.acc = 0; this.glow = 0;
  }
  spawn(p, v, s, len, k, h) { const o = this.v[this.i = (this.i + 1) % N]; o.on = 1; o.t = 0; o.len = len; o.p.copy(p); o.v.copy(v); o.s = s; o.k = k; o.h = h; }
  set hue(v) { this.mat.uniforms.uHue.value = v; }
  puff(p, n = 5, up = .5) { for (let i = 0; i < n; i++) this.spawn(p, new T.Vector3(r(.25), up * (.5 + Math.random()), .25 + r(.15)), .10 + Math.random() * .10, .8 + Math.random() * .5, 1, 0); }
  sparks(p, n = 14, sp = 1.6, h = .3) { for (let i = 0; i < n; i++) this.spawn(p, new T.Vector3(r(sp), Math.random() * sp * 1.2 + .3, r(sp * .6) + .3), .035 + Math.random() * .04, .5 + Math.random() * .6, 2, h); }
  update(dt, m, d, on, lv, S) {
    const x = Math.min(1, lv / 10), hot = Math.max(0, (lv - 8) / 2);
    if (on > .02) { this.acc += dt * on * (16 + 90 * x); while (this.acc > 1) { this.acc--; const pw = .5 + 2.6 * x, v = d.clone().multiplyScalar(pw * (.75 + Math.random() * .5)); v.x += r(.10 + .26 * x); v.y += r(.08 + .18 * x) + .12; const smoke = Math.random() < (lv < 1.5 ? .72 : .10); this.spawn(m.clone().add(new T.Vector3(r(.05), r(.03), 0)), v, S * (smoke ? .13 : .11 + .24 * x * (.6 + Math.random() * .6)), smoke ? 1.1 : .28 + .42 * x + Math.random() * .12, smoke ? 1 : 0, hot); if (Math.random() < .25) this.spawn(m, v.clone().multiplyScalar(1.1).add(new T.Vector3(r(.5), r(.5) + .3, 0)), .03, .7, 2, hot); } }
    this.v.forEach((o, i) => { if (!o.on) { this.D[i * 4] = 0; return; } o.t += dt; if (o.t >= o.len) { o.on = 0; this.D[i * 4] = 0; return; } const u = o.t / o.len; o.p.addScaledVector(o.v, dt); o.v.multiplyScalar(Math.exp(-dt * (o.k == 1 ? 1.6 : 1.1))); o.v.y += dt * (o.k == 2 ? -1.6 : o.k ? .5 : 1.0); this.P.set([o.p.x, o.p.y, o.p.z], i * 3); const gr = o.k == 2 ? 1 : o.k ? .7 + u * 1.5 : .55 + u * 1.3; this.D.set([o.s * gr, u, o.k, o.h], i * 4); });
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.dat.needsUpdate = true;
    this.glow += ((on * (.25 + x * 1.1)) - this.glow) * Math.min(1, dt * 10); L.uFireGlow.value = this.glow * (.9 + Math.random() * .2); L.uFirePos.value.copy(m).addScaledVector(d, .5 + x * .5); L.uFireCol.value.set('#ff9a3a').lerp(new T.Color('#7fc0ff'), hot * .8);
  }
}
