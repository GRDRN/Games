// The baby Smolder-Wyrm: puts the sculpted pieces on a skeleton and acts out moods.
import * as T from '../lib/three.module.js';
import { C, L, paint, ink, unpack, part, ready } from './toon.js';
import { Fire } from './fire.js';
export const HIDES = {
  ember: { name: 'Ember red', a: '#e2483c', b: '#a3203c', belly: '#ffdcb0', horn: '#cfc6b8', wing: '#ff9d6b', ink: '#3a0f22' },
  moss: { name: 'Moss green', a: '#6fae4a', b: '#2f6b46', belly: '#fff0b8', horn: '#d9cba8', wing: '#d6e07a', ink: '#12301f' },
  tide: { name: 'Tide blue', a: '#3f9fd8', b: '#2a4fa8', belly: '#e3f6ee', horn: '#d8dbe6', wing: '#8fe0e6', ink: '#0f1f48' },
  plum: { name: 'Plum', a: '#a35bd0', b: '#5a2f9a', belly: '#ffdff0', horn: '#e3d3ea', wing: '#f3a2d6', ink: '#2a1048' },
  soot: { name: 'Soot black', a: '#565069', b: '#2b2540', belly: '#d8cfe0', horn: '#efe3cc', wing: '#e2574c', ink: '#14101f' },
  gold: { name: 'Hoard gold', a: '#f0b63a', b: '#bd6a24', belly: '#fff6d2', horn: '#fffaf0', wing: '#fff0a0', ink: '#4a230c' },
};
const lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t * t * (3 - 2 * t), bump = (t, a, b, c, d) => ease(cl((t - a) / (b - a))) * (1 - ease(cl((t - c) / (d - c))));
const SKIN = `
 float up=smoothstep(-.35,.75,n.y); c=mix(uA,uB,PAT);
 vec3 sc=vor(QP*7.5); c*=1.-.07*(1.-smoothstep(.03,.07,sc.x))*FRK; c=mix(c,uB,step(.80,sc.y)*FRK*.30);`;
const EYE = `
uniform vec2 uLook; uniform vec4 uTop,uBot; uniform float uSide,uPupil,uShine;`;
const REST = { y: 0, lean: 0, twist: 0, roll: 0, squash: 0, hx: 0, hy: 0, hz: 0, jaw: 0, armLx: 0, armRx: 0, armLz: 0, armRz: 0, ear: 0, earF: 0, wing: .1, flap: 0, tail: 0, tailS: 1, top: .72, tilt: 0, bot: -1.1, arch: 0, pupil: 1, legs: 0, brow: 0, puff: 0, turn: 0 };
const MOODS = {
  ok: { top: .74, tilt: .10 }, happy: { top: 1.1, tilt: 0, bot: -.62, ear: .35, wing: .35, tailS: 1.8, jaw: .10 },
  proud: { top: .45, tilt: .22, ear: .45, wing: .75, lean: -.10, hx: -.14, tailS: 1.3, brow: 1 },
  cold: { top: .22, tilt: -.34, ear: -.85, wing: -.1, lean: .10, hx: .20, tailS: .4, pupil: 1.12 },
  sleepy: { top: -.05, tilt: -.10, ear: -.5, wing: 0, hx: .16, lean: .05, tailS: .35 },
  sleep: { top: -1.4, bot: -.42, arch: -.25, ear: -.65, wing: -.1, hx: .42, hz: .16, lean: .16, tailS: .2, y: -.02 },
};
// Each trick: length in seconds, and what it adds to the pose at time t.
const ACTS = {
  hop: [1.0, (t, p) => { const h = Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t * .5); p.y += h * .22; p.squash += (h < .2 ? -.10 : .05) * bump(t, 0, .1, .8, 1); p.flap += bump(t, 0, .1, .7, 1); p.armLz += 1.0 * bump(t, 0, .15, .7, 1); p.armRz += 1.0 * bump(t, 0, .15, .7, 1); joy(p, bump(t, 0, .1, .8, 1)); p.jaw += .35 * bump(t, 0, .1, .7, 1); }],
  pet: [1.5, (t, p) => { const k = bump(t, 0, .15, .75, 1); joy(p, k); p.hz += .20 * k * Math.sin(t * 9); p.hx += .10 * k; p.ear += .4 * k; p.tailS += 2 * k; p.squash -= .04 * k; }],
  nod: [1.1, (t, p) => { const k = bump(t, 0, .15, .8, 1); p.hx += .16 * k * Math.sin(t * 16); p.top += .2 * k; p.jaw += .1 * k; }],
  no: [1.1, (t, p) => { const k = bump(t, 0, .15, .8, 1); p.hy += .30 * k * Math.sin(t * 19); p.tilt += .3 * k; p.top -= .35 * k; p.ear -= .3 * k; }],
  wave: [1.7, (t, p) => { const k = bump(t, 0, .18, .8, 1); p.armLz += 2.15 * k + .35 * k * Math.sin(t * 26); p.armLx -= .3 * k; p.hz -= .10 * k; joy(p, k * .0); p.jaw += .32 * k; p.top += .4 * k; p.ear += .3 * k; }],
  wink: [1.3, (t, p) => { const k = bump(t, 0, .15, .75, 1); p.wink = k; p.hz += .14 * k; p.jaw += .16 * k; p.ear += .3 * k; }],
  eat: [2.2, (t, p) => { const g = bump(t, 0, .08, .16, .26), k = bump(t, .22, .3, .8, .92); p.jaw += .9 * g + .22 * k * (.5 + .5 * Math.sin(t * 52)); p.hx -= .16 * g; p.top += .4 * g; joy(p, k); p.puff += .5 * k; p.armLz += .5 * k; p.armRz += .5 * k; }],
  // wind-up, then the breath itself
  fire: [2.6, (t, p) => { const w = bump(t, 0, .22, .27, .36), b = bump(t, .28, .36, .80, .94); p.turn += -1.0 * bump(t, 0, .2, .84, 1); p.hx += -.34 * w + .02 * b; p.lean += -.14 * w + .08 * b; p.puff += 1.0 * w; p.squash += .05 * w - .03 * b; p.jaw += 1.0 * b; p.top += -.5 * w - .15 * b; p.tilt += .30 * (w + b); p.wing += .8 * b + .2 * w; p.armLz += .5 * b; p.armRz += .5 * b; p.ear += -.5 * w + .1 * b; p.hz += .02 * b * Math.sin(t * 90); }],
  yawn: [2.4, (t, p) => { const k = bump(t, 0, .3, .6, .95); p.jaw += .85 * k; p.top -= 1.6 * k; p.bot += .35 * k; p.hx -= .28 * k; p.ear -= .5 * k; p.armLz += 1.3 * k; p.armRz += 1.1 * k; p.wing += .6 * k; }],
  shiver: [1.6, (t, p) => { const k = bump(t, 0, .1, .8, 1); p.hy += .035 * k * Math.sin(t * 120); p.roll += .012 * k * Math.sin(t * 100); p.armLz -= .2 * k; p.armRz -= .2 * k; }],
};
function joy(p, k) { p.top = lerp(p.top, -1.0, k); p.bot = lerp(p.bot, -.05, k); p.arch = lerp(p.arch, .55, k); p.tilt *= 1 - k; }

export class Dragon {
  constructor(data) {
    this.root = new T.Group(); const R = data.rig, N = new T.Vector3(...R.neck); this.t = 0; this.pose = { ...REST }; this.mood = 'ok'; this.look = new T.Vector2(); this.lookT = new T.Vector2(); this.act = null; this.blink = 2; this.fireLv = 1; this.grow = 0; this.breath = 0;
    const g = {}; for (const k of ['head', 'body', 'horn', 'spike', 'claw', 'tooth', 'spade', 'ear', 'wing', 'egg']) g[k] = unpack(data[k]); this.g = g;
    const pars = '';
    this.mats = {
      body: paint(SKIN.replace('PAT', 'smoothstep(.55,1.45,vP.y)*.0+up*smoothstep(.15,-.45,vP.z)*.75').replaceAll('QP', 'vec2(vP.x+vP.z*.6,vP.y+vP.z*.35)').replaceAll('FRK', 'smoothstep(.15,-.25,vP.z)') + `
        float bib=smoothstep(.505,.53,v1); float pl=(vP.y+vP.x*vP.x*.9)*8.2; float ln=abs(fract(pl)-.5);
        vec3 b=uBelly*mix(.90,1.03,smoothstep(.05,.42,ln)); b*=1.-.20*(1.-smoothstep(.02,.06,.5-ln));
        c=mix(c,b,bib); c=mix(c,uB,bib*(1.-smoothstep(.0,.035,v1-.515))*.55);
        c=lit(c,n,ao,gloss);
        vec3 k=vor(vP.xy*vec2(6.2,5.4)+3.); float cr=(1.-smoothstep(.012,.05+.03*uHeat,k.x)); float dome=smoothstep(.56,.95,v1);
        float pulse=.82+.18*sin(uTime*2.1+k.y*6.); float core=smoothstep(.40,.0,length((vP.xy-vec2(0.,.62))*vec2(1.25,.95)));
        c=mix(c,mix(uGlow,vec3(1.,.93,.62),core*uHeat),bib*dome*cr*clamp(uHeat*1.5,0.,1.)*pulse); c+=uGlow*bib*(core*.26+.03)*uHeat*pulse;`, { uGloss: .05 }, { pars }),
      head: paint(SKIN.replace('PAT', 'smoothstep(.50,.98,vP.y-vP.z*.35)*.85').replaceAll('QP', 'vec2(vP.x*1.1,vP.z*1.1-vP.y*.3)').replaceAll('FRK', 'smoothstep(.62,.85,vP.y)') + `
        float mz=smoothstep(.06,.0,vP.y-(.185+1.0*max(abs(vP.x)-.05,0.)*abs(vP.x)-max(.26-vP.z,0.)*1.1))*smoothstep(-.02,.22,vP.z);
        c=mix(c,uBelly,mz*step(v2,.4)); float bl=1.-smoothstep(.085,.115,length((vec2(abs(vP.x),vP.y)-vec2(.50,.26))*vec2(1.,1.3))); c=mix(c,mix(uA,vec3(1.,.42,.50),.55),bl*.62*step(.05,vP.z));
        c=mix(c,vec3(.42,.07,.14),smoothstep(.3,.7,v2)); c=mix(c,uB*.45,v3);
        c=lit(c,n,ao,gloss*(1.-v2)); c+=vec3(1.,.34,.08)*uThroat*v2*.45;`, { uGloss: .07, uThroat: 0 }, { pars: 'uniform float uThroat;' }),
      horn: paint('c=mix(uB,uA,smoothstep(-.02,.34,vP.y)); c*=1.-.14*smoothstep(.55,.9,cos(vP.y*62.)); c=lit(c,n,ao,gloss);', { uA: '#fff', uB: '#999', uGloss: .3 }),
      spike: paint('c=mix(uB,uA,smoothstep(.02,.25,vP.y)*.55);c=lit(c,n,ao,gloss);', { uGloss: .3 }),
      claw: paint('c=lit(c,n,ao,gloss);', { uA: '#fff3dc', uGloss: .4 }),
      fin: paint('float a=atan(vP.y,vP.x+.06); float rb=pow(abs(cos(a*3.2+.35)),8.); float r=length(vP.xy); c=mix(uBelly,uA,max(rb,smoothstep(.17,.03,r))); c=mix(c,uA,smoothstep(.40,.47,r)*.6); c=lit(c,n,ao,gloss)+uBelly*.06;', {}, { side: T.DoubleSide, flip: 1 }),
      wing: paint('float m=smoothstep(.022,.036,v1x(vP)); c=mix(uA,uBelly,m); c=mix(c,uA,m*.35*smoothstep(.45,.0,vP.x)); c=lit(c,n,ao,gloss)+uBelly*m*.05;', {}, { side: T.DoubleSide, flip: 1, pars: `
        float sg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,w=p-a;return length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.));}
        float v1x(vec3 p){vec2 w=vec2(.34,.42);return min(min(sg(p.xy,vec2(0.),w)-.02,sg(p.xy,w,vec2(.62,.60))),min(sg(p.xy,w,vec2(.86,.28)),sg(p.xy,w,vec2(.80,-.06))));}` }),
      tongue: paint('c=lit(c,n,1.,.3);', { uA: '#f0708a' }),
      egg: paint('vec3 k=vor(vec2(atan(vP.x,vP.z)*1.6,vP.y*3.4)*1.7); c=mix(uBelly,uA,step(.55,k.y)*smoothstep(.10,.13,k.x)); c=lit(c,n,ao,.5); float e=vor(vec2(atan(vP.x,vP.z)*2.2+4.,vP.y*4.)).x; c=mix(c,vec3(1.,.72,.30),(1.-smoothstep(.0,.035,e))*uHeat);', { uGloss: .5 }),
    };
    this.inks = []; const P = (geo, m, w = 1) => { const o = part(geo, m, w); if (w) this.inks.push(o.children[0].material); return o; };
    // skeleton
    const at = { hips: [0, .35, 0], chest: [0, .75, -.02], neck: [0, 1.0, -.02], legL: [.36, .3, .05], legR: [-.36, .3, .05], armL: [.33, .93, .08], handL: [.475, .74, .26], armR: [-.33, .93, .08], handR: [-.475, .74, .26] }; R.tail.slice(0, 5).forEach((p, i) => at['tail' + i] = p);
    const up = { chest: 'hips', neck: 'chest', legL: 'hips', legR: 'hips', armL: 'chest', handL: 'armL', armR: 'chest', handR: 'armR', tail0: 'hips', tail1: 'tail0', tail2: 'tail1', tail3: 'tail2', tail4: 'tail3' };
    const B = this.b = {}; for (const k of R.bones) { B[k] = new T.Bone(); B[k].name = k; }
    this.home = {}; for (const k of R.bones) { const p = new T.Vector3(...at[k]); if (up[k]) { p.sub(new T.Vector3(...at[up[k]])); B[up[k]].add(B[k]); } B[k].position.copy(p); this.home[k] = p.clone(); }
    const skin = (geo, mat, bones, holder) => { const s = new T.Skeleton(bones), mk = (m) => { const o = new T.SkinnedMesh(geo, m); o.frustumCulled = false; holder.add(o); o.bind(s, new T.Matrix4()); return o; }; const a = mk(mat), i = ink(); this.inks.push(i); mk(i); return a; };
    this.root.add(B.hips); this.root.updateMatrixWorld(true); this.bodyMesh = skin(g.body, this.mats.body, R.bones.map(k => B[k]), this.root);
    // head
    this.neckJ = new T.Group(); this.neckJ.position.copy(N).sub(new T.Vector3(...at.neck)); B.neck.add(this.neckJ);
    const H = this.head = new T.Group(); this.neckJ.add(H); const hb = new T.Bone(), jb = this.jaw = new T.Bone(); jb.position.set(0, .22, .02); hb.add(jb);
    const hold = new T.Group(); hold.add(hb); hold.updateMatrixWorld(true); const hs = new T.Skeleton([hb, jb]); const im = ink(); this.inks.push(im);
    for (const m of [this.mats.head, im]) { const o = new T.SkinnedMesh(g.head, m); o.frustumCulled = false; hold.add(o); o.bind(hs, new T.Matrix4()); } H.add(hold);
    const tg = P(new T.SphereGeometry(1, 20, 12), this.mats.tongue, 0); tg.scale.set(.19, .036, .25); tg.position.set(0, .068 - .22, .40 - .02); jb.add(tg);
    this.fangs = []; for (const s of [1, -1]) { const f = P(g.tooth, this.mats.claw, .7); f.position.set(s * .235, .168, .640); f.rotation.set(Math.PI + .10, s * .6, 0); H.add(f); this.fangs.push(f); }
    for (const s of [1, -1]) { const f = P(g.tooth, this.mats.claw, .6); f.scale.setScalar(.62); f.position.set(s * .13, .085 - .22, .64 - .02); f.rotation.set(-.1, 0, 0); jb.add(f); }
    this.maw = P(new T.SphereGeometry(1, 20, 12), paint('c=mix(uA,uB,smoothstep(.1,.9,vP.z));c+=uGlow*uThroat*(1.-length(vP.xy));', { uA: '#3c0818', uB: '#5e1024', uThroat: 0 }, { pars: 'uniform float uThroat;' }), 0); this.maw.position.set(0, .10, .10); H.add(this.maw);
    // eyes
    this.eyes = []; for (const s of [1, -1]) {
      const m = paint(`vec3 q=normalize(vP); vec2 e=q.xy/max(.35,.55+.45*q.z); float x=e.x*uSide; vec2 i=e-uLook; float r=length(i*vec2(1.12,1.));
        c=vec3(1.,.985,.95); float ir=1.-smoothstep(.80,.83,r); vec3 ic=mix(uB,uA,smoothstep(.45,-.6,i.y)+.12*sin(atan(i.y,i.x)*14.)*smoothstep(.3,.6,r)); ic=mix(ic,uInkC,smoothstep(.67,.75,r)); c=mix(c,ic,ir);
        c=mix(c,vec3(.10,.03,.09),1.-smoothstep(.47,.51,length(i*vec2(1.20,1.))/uPupil)); c*=mix(.66,1.,smoothstep(.95,.35,e.y));
        float g1=1.-smoothstep(.20,.23,length(i-vec2(-.24,.30))),g2=1.-smoothstep(.075,.10,length(i-vec2(.23,-.22))); c=mix(c,vec3(1.),max(g1,g2*.85)*uShine);
        float tp=uTop.x+uTop.y*x-uTop.z*x*x, bt=uBot.x+uBot.y*(1.-x*x); float mid=max(tp,bt); float lid=smoothstep(-.012,.012,e.y-mid)+smoothstep(.012,-.012,e.y-bt); lid=clamp(lid+step(tp,bt),0.,1.);
        vec3 sk=lit(uBelly,normalize(n+vec3(0.,.25,.5)),.9,0.); float line=tp>bt?min(abs(e.y-tp),abs(e.y-bt)*1.8+.03):abs(e.y-bt)*.75; float ends=smoothstep(.98,.80,abs(x));
        c=mix(c,sk,lid); c=mix(c,uInkC,(1.-smoothstep(.055,.085,line))*max(ends,step(bt,tp)));`,
        { uA: '#ffd34a', uB: '#e07a1c', uLook: new T.Vector2(), uTop: new T.Vector4(.8, 0, .12, 0), uBot: new T.Vector4(-1.1, 0, 0, 0), uSide: s, uPupil: 1, uShine: 1 }, { pars: EYE });
      const o = P(new T.SphereGeometry(1, 40, 28), m, 0); o.scale.set(R.er[0] * 1.0, R.er[1] * 1.0, R.er[2] * .98); o.position.set(s * R.eye[0], R.eye[1], R.eye[2] + .022); o.rotation.set(-.06, s * .30, 0); H.add(o); this.eyes.push(o); }
    // horns, fins, spikes, wings
    this.horns = []; for (const [x, y, z, k, a] of [[.27, .79, -.12, 1, .30], [.115, .835, -.20, .55, .1]]) for (const s of [1, -1]) { const h = P(g.horn, this.mats.horn); h.position.set(s * x, y, z); h.rotation.set(-.12, 0, -s * a); h.scale.set(s * k, k, k); h.userData.k = k; H.add(h); this.horns.push(h); }
    this.ears = []; for (const s of [1, -1]) { const e = new T.Group(), m = P(g.ear, this.mats.fin); if (s < 0) { m.scale.x = -1; } e.add(m); e.position.set(s * .50, .44, -.10); e.userData.s = s; H.add(e); this.ears.push(e); }
    this.wings = []; for (const s of [1, -1]) { const w = new T.Group(), m = P(g.wing, this.mats.wing); if (s < 0) { m.scale.x = -1; } w.add(m); w.position.set(s * .17, .20, -.27); w.userData.s = s; B.chest.add(w); this.wings.push(w); }
    this.spikes = []; const spk = (par, x, y, z, rx, k, rz = 0) => { const o = P(g.spike, this.mats.spike); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.scale.setScalar(k); o.userData.k = k; par.add(o); this.spikes.push(o); };
    spk(H, 0, .835, .06, .1, .55); spk(H, 0, .80, -.30, -.7, .8); spk(H, 0, .60, -.50, -1.3, .85); spk(B.chest, 0, .15, -.28, -1.35, .85); spk(B.chest, 0, -.13, -.38, -1.55, .95); spk(B.hips, 0, .02, -.42, -1.45, .85);
    const tl = R.tail; for (let i = 1; i < 5; i++) { spk(B['tail' + i], 0, [0, .19, .14, .10, .07][i], 0, -.2, [0, .62, .52, .42, .34][i]); }
    const sp = this.spade = P(g.spade, this.mats.spike); const td = new T.Vector3(...tl[5]).sub(new T.Vector3(...tl[4])); sp.position.copy(td).multiplyScalar(.95); sp.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), td.clone().normalize()); B.tail4.add(sp);
    for (const s of ['L', 'R']) { const q = s == 'L' ? 1 : -1; for (const [x, z] of [[.365, .665], [.475, .715], [.58, .655]]) { const c = P(g.claw, this.mats.claw, .6); c.position.set(q * x, .075, z).sub(new T.Vector3(...at['leg' + s])); c.rotation.y = q * (x - .47) * 1.6; B['leg' + s].add(c); } }
    this.mouth = new T.Object3D(); this.mouth.position.set(0, .12, .66); H.add(this.mouth);
    this.slots = { hat: new T.Group(), eyes: new T.Group(), neck: new T.Group(), back: new T.Group() }; H.add(this.slots.hat, this.slots.eyes); this.slots.neck.position.copy(N).sub(new T.Vector3(...at.neck)); B.neck.add(this.slots.neck); B.chest.add(this.slots.back);
    this.fire = new Fire(); this.hide('ember'); this.setGrow(0);
  }
  hide(id) { const h = HIDES[id] || HIDES.ember, M = this.mats; for (const k of ['body', 'head', 'spike', 'fin', 'wing', 'egg']) { M[k].uniforms.uA.value.set(h.a); M[k].uniforms.uB.value.set(h.b); M[k].uniforms.uBelly.value.set(k == 'fin' || k == 'wing' ? h.wing : h.belly); } M.spike.uniforms.uA.value.set(h.b); M.spike.uniforms.uB.value.set(h.ink).lerp(C(h.b), .45); M.horn.uniforms.uA.value.set(h.horn); M.horn.uniforms.uB.value.set(h.horn).lerp(C(h.ink), .45); for (const e of this.eyes) { e.material.uniforms.uBelly.value.set(h.a).lerp(C(h.b), .25); e.material.uniforms.uInkC.value.set(h.ink); } for (const i of this.inks) i.uniforms.uInkC.value.set(h.ink); this.hideId = id; }
  // 0 = fresh from the egg, 1 = young wyrm. Head shrinks relative to the body, everything pointed gets longer.
  setGrow(g) { this.grow = g; const B = this.b; this.size = lerp(.86, 1.12, g); this.headK = lerp(1.08, .86, g); this.head.scale.setScalar(this.headK); B.chest.scale.setScalar(lerp(.97, 1.08, g)); B.neck.position.y = this.home.neck.y + lerp(-.05, .13, g); for (const h of this.horns) { const k = h.userData.k * lerp(.42, 1.45, g); h.scale.set(Math.sign(h.scale.x) * lerp(.8, 1.1, g) * k ** .5 * h.userData.k ** .5, k, k ** .6 * h.userData.k ** .4); } for (const s of this.spikes) s.scale.setScalar(s.userData.k * lerp(.55, 1.25, g)); for (const w of this.wings) w.scale.setScalar(lerp(.55, 1.5, g)); for (const f of this.fangs) f.scale.setScalar(lerp(.75, 1.15, g)); this.fangs[1].visible = g > .12; }
  setFire(lv) { this.fireLv = lv; }
  do(name, cb) { if (!ACTS[name]) return; this.act = { name, t: 0, len: ACTS[name][0], fn: ACTS[name][1], cb, lv: this.fireLv }; }
  get busy() { return !!this.act; }
  update(dt) {
    this.t += dt; const t = this.t, m = { ...REST, ...MOODS[this.mood] }, p = this.pose, asleep = this.mood == 'sleep';
    const k = 1 - Math.exp(-dt * 7); this.base = this.base || { ...REST }; for (const q in REST) this.base[q] = lerp(this.base[q], m[q], k); Object.assign(p, this.base); p.wink = 0;
    const br = Math.sin(t * (asleep ? 1.3 : 2.0)); p.puff += (.5 + .5 * br) * (asleep ? .5 : .28); p.hx += br * .018; p.y += 0;
    if (!asleep) { p.hy += Math.sin(t * .53) * .06; p.hz += Math.sin(t * .37 + 1) * .035; }
    this.blink -= dt; let bl = 0; if (this.blink < 0) { bl = Math.sin(cl(-this.blink / .17) * Math.PI); if (this.blink < -.17) this.blink = 1.8 + Math.random() * 3.2; }
    let breathing = 0; if (this.act) { const a = this.act; a.t += dt; const u = cl(a.t / a.len); a.fn(u, p); if (a.name == 'fire') breathing = bump(u, .32, .38, .78, .84); if (a.t >= a.len) { this.act = null; a.cb && a.cb(); } }
    this.look.lerp(this.lookT, 1 - Math.exp(-dt * 6)); const lx = asleep || breathing ? 0 : this.look.x, ly = asleep || breathing ? 0 : this.look.y;
    const B = this.b, S = this.size; this.root.scale.set(S * (1 - p.squash * .6), S * (1 + p.squash), S * (1 - p.squash * .6)); this.root.position.y = p.y; this.root.rotation.z = p.roll; this.root.rotation.y = p.turn;
    B.hips.rotation.set(p.lean * .4, p.twist, 0); const pf = 1 + p.puff * .035; B.hips.scale.set(pf, 1, 1 + p.puff * .05); B.chest.rotation.set(p.lean * .6, lx * .10, 0);
    this.neckJ.rotation.set(p.hx * .35 - ly * .10, p.hy * .4 + lx * .2, p.hz * .4); this.head.rotation.set(p.hx * .65 - ly * .16, p.hy * .6 + lx * .32, p.hz * .6 - lx * .05);
    this.jaw.rotation.x = -.075 + p.jaw * .62; this.maw.scale.set(.36, .02 + p.jaw * .20, .22); this.maw.position.y = .13 - p.jaw * .13; this.maw.material.uniforms.uThroat.value = breathing * 1.2;
    for (const s of ['L', 'R']) { const q = s == 'L' ? 1 : -1, z = p['arm' + s + 'z']; B['arm' + s].rotation.set(p['arm' + s + 'x'] - z * .55, 0, q * z * .95); B['hand' + s].rotation.set(-z * .3, 0, q * z * .25); }
    this.ears.forEach(e => { const s = e.userData.s, fl = Math.max(0, Math.sin(t * .9 + s) - .96) * 6 * Math.sin(t * 34); e.rotation.set(0, s * .42, s * (.10 + p.ear * .55 + fl * .1 - p.hz * .3 * s)); });
    this.wings.forEach(w => { const s = w.userData.s, f = p.flap * Math.sin(t * 32) * .5; w.rotation.set(-.1, s * (.62 - p.wing * .42 - f * .3), s * (-.12 + p.wing * .36 + f)); });
    for (let i = 0; i < 5; i++) { const a = p.tailS, w = Math.sin(t * 1.5 * (.6 + a * .5) - i * .75); B['tail' + i].rotation.set(i > 2 ? -.06 * a * (1 + w) : 0, w * .055 * a * (i + 1) * .5, i ? 0 : 0); }
    this.eyes.forEach((e, i) => { const u = e.material.uniforms, w = i == 0 ? p.wink : 0; let top = p.top, bot = p.bot, ar = p.arch, ti = p.tilt; if (w) { top = lerp(top, -1, w); bot = lerp(bot, -.05, w); ar = lerp(ar, .5, w); } top = lerp(top, Math.min(top, bot - .1), bl); u.uTop.value.set(top, ti, .16, 0); u.uBot.value.set(bot, ar, 0, 0); u.uLook.value.set(lx * .20 - (i ? -1 : 1) * .14, ly * .14 - .02); u.uPupil.value = p.pupil; });
    const lv = this.fireLv, heat = cl(lv / 10); this.heat = lerp(this.heat ?? heat, heat, 1 - Math.exp(-dt * 2)); this.mats.body.uniforms.uHeat.value = this.heat * (1 + p.puff * .35); this.mats.head.uniforms.uThroat.value = breathing * .9 + .25 * this.heat * p.jaw;
    this.root.updateMatrixWorld(true); this.breath = breathing; const q = this.mouth.getWorldPosition(new T.Vector3()), d = new T.Vector3(0, -.10, 1).transformDirection(this.mouth.matrixWorld); this.fire.update(dt, q, d, breathing, this.act?.lv ?? lv, S);
  }
}
