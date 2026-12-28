// The doll: one set of meshes, many dolls. A spec says how she looks and what is wrong with her.
import * as T from '../lib/three.module.js';
export const HAIR={black:[.055,.045,.05],brown:[.23,.115,.055],blonde:[.72,.50,.24],red:[.46,.16,.055]};
export const BOW={red:[.78,.66,.52],cream:[.24,.33,.52],blue:[.80,.76,.68],green:[.42,.08,.09]};
let D,X={},G={};export let MARK;
const bin=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
function geo(q){
 const n=q.n,g=new T.BufferGeometry(),p=new Uint16Array(bin(q.p)),P=new Float32Array(n*3),u=new Uint16Array(bin(q.u)),U=new Float32Array(n*2),a=new Uint8Array(bin(q.a)),C=new Uint8Array(n*3);
 for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[i*3+k]=q.lo[k]+p[i*3+k]/65535*(q.hi[k]-q.lo[k]);C[i*3+k]=a[i]}for(let k=0;k<2;k++)U[i*2+k]=q.ul[k]+u[i*2+k]/65535*(q.uh[k]-q.ul[k])}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Int16Array(bin(q.nm)),3,true));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(C,3,true));
 const ib=bin(q.i);g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(ib):new Uint16Array(ib),1));return g}
export async function loadDoll(tex){
 D=await (await fetch('a/doll.json')).json();MARK=D.mark;MARK.tag=[.052,.262,-.098,.18];for(const k in D.parts)G[k]=geo(D.parts[k]);D.parts=null;
 for(const n of['head','eye_blue','eye_brown','eye_gray','eye_green','d_red','d_cream','d_blue','d_green','lace','hair'])X[n]=await tex(n,true);
 X.lace.repeat.set(1,-1);for(const n of['crack','weave_n','hair_n'])X[n]=await tex(n,false)}
export const tx=()=>X,geos=()=>G;
// contact shading lives in the vertex colours: full on bounced light, part on direct light
const M=(o,phys)=>{const m=new (phys?T.MeshPhysicalMaterial:T.MeshStandardMaterial)({vertexColors:true,envMapIntensity:1,...o});return m};
function bisque(map,crack){
 const m=M({map,roughness:.46,clearcoat:.28,clearcoatRoughness:.32},true);if(!map)m.color.setRGB(.86,.60,.49);
 m.userData.c={value:new T.Vector3()};m.userData.wet={value:0};
 if(crack)m.onBeforeCompile=s=>{s.uniforms.uC=m.userData.c;s.uniforms.tC={value:X.crack};s.uniforms.uW=m.userData.wet;
  s.fragmentShader='uniform vec3 uC;uniform float uW;uniform sampler2D tC;float ck(vec2 u){return min(1.,dot(texture2D(tC,u).rgb,uC));}\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float cK=ck(vMapUv);float cE=ck(vMapUv+vec2(.0011,-.0011));diffuseColor.rgb*=mix(vec3(1.),vec3(.10,.065,.05),cK);diffuseColor.rgb+=max(0.,cE-cK)*.30;`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,cK);')};
 return m}
export class Doll{
 constructor(s,shadow=true){
  this.s=s;const g=this.g=new T.Group(),b=this.body=new T.Group();g.add(b);const add=(k,m,p=b)=>{const o=new T.Mesh(G[k],m);o.castShadow=shadow;o.receiveShadow=true;o.name=k;p.add(o);this[k]=o;return o};
  const hc=HAIR[s.hair],bc=BOW[s.dress],cl=M({map:X['d_'+s.dress],normalMap:X.weave_n,normalScale:new T.Vector2(.7,.7),roughness:.92,side:T.DoubleSide});
  const plain=(r,gg,bb,o={})=>{const m=M({roughness:.9,...o});m.color.setRGB(r,gg,bb);return m};
  this.skin=bisque(X.head,true);const limb=bisque(null,false),silk=plain(...bc,{roughness:.42,side:T.DoubleSide}),lace=M({map:X.lace,alphaTest:.45,side:T.DoubleSide,roughness:.95}),cot=plain(.80,.76,.66,{normalMap:X.weave_n,side:T.DoubleSide}),lea=plain(.045,.032,.028,{roughness:.34}),sol=plain(.36,.22,.12,{roughness:.8});
  const hair=M({map:X.hair,normalMap:X.hair_n,roughness:.44,side:T.DoubleSide});hair.color.setRGB(hc[0]*2,hc[1]*2,hc[2]*2);
  // the head turns on its own, with everything it wears
  const h=this.h=new T.Group();h.position.fromArray(MARK.neck);b.add(h);const hi=new T.Group();hi.position.fromArray(MARK.neck).negate();h.add(hi);
  add('head',this.skin,hi);this.eyes=[];
  const lm=plain(.05,.03,.025,{side:T.DoubleSide});
  for(const q of[1,-1]){const e=new T.Group();e.position.set(MARK.eye[0]*q,MARK.eye[1],MARK.eye[2]);const m=M({map:X['eye_'+(q>0&&s.eye2?s.eye2:s.eyes)],roughness:.12,clearcoat:1,clearcoatRoughness:.03,vertexColors:false},true),o=new T.Mesh(G.eye,m);o.receiveShadow=true;e.add(o);e.add(new T.Mesh(G.lash,lm));hi.add(e);this.eyes.push(e)}
  const st=s.style||'A';add('hair'+st,hair,hi);if(st=='C')add('braidbow',silk,hi);else add('hairbow',silk,hi);
  for(const q of['l','r']){add('arm_'+q,limb);const f=add('finger_'+q,limb);if(q=='l'&&s.finger){f.visible=false;add('stump',limb);const k=plain(.03,.02,.018);k.vertexColors=false;k.side=T.DoubleSide;add('stumpin',k)}add('stock_'+q,cot);add('boot_'+q,s.boot&&q=='l'?plain(.34,.10,.06,{roughness:.4}):lea)}
  add('bootbtn',plain(.7,.62,.5,{roughness:.3}));add('sole',sol);add('bodice',cl);add('skirt',cl);add('sleeve',cl);add('pocket',cl);add('petti',cot);add('hemlace',lace);add('cuff',lace);add('collar',lace);add('neckband',cot);add('sash',silk);add('sashbow',silk);
  add('buttons',plain(.88,.83,.74,{roughness:.25}));add('cord',plain(.75,.62,.36,{roughness:.35,metalness:.8}));if(s.note)add('note',plain(.86,.80,.66,{side:T.DoubleSide}));
  if(s.crack)this.skin.userData.c.value.setComponent(s.crack-1,1);
  this.mark(s.no);this.e=[0,0];this.ey=[0,0];this.ve=[0,0]}
 // the swing tag on her back: a card on a thread, with her number
 mark(no){const c=document.createElement('canvas');c.width=192;c.height=288;const x=c.getContext('2d');x.fillStyle='#d8c9a4';x.beginPath();x.moveTo(44,0);x.lineTo(148,0);x.lineTo(192,44);x.lineTo(192,288);x.lineTo(0,288);x.lineTo(0,44);x.fill();for(let i=0;i<260;i++){x.fillStyle=`rgba(90,60,25,${Math.random()*.10})`;x.fillRect(Math.random()*192,Math.random()*288,1+Math.random()*5,1+Math.random()*2)}
  x.strokeStyle='rgba(120,40,25,.75)';x.lineWidth=3;x.strokeRect(14,74,164,200);x.fillStyle='#8c6a34';x.beginPath();x.arc(96,34,15,0,7);x.fill();x.fillStyle='#2a1208';x.beginPath();x.arc(96,34,8,0,7);x.fill();x.fillStyle='rgba(38,18,10,.92)';x.textAlign='center';x.font='600 30px Georgia,serif';x.fillText('T & D',96,114);x.font='700 64px Georgia,serif';x.fillText(no,96,186);x.font='600 24px Georgia,serif';x.fillText('BOOTH 9',96,246);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const g=this.tag=new T.Group(),o=new T.Mesh(new T.PlaneGeometry(.044,.066),new T.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.9,side:T.DoubleSide}));o.rotation.y=Math.PI;o.position.y=-.025;o.castShadow=true;g.add(o);
  const M=MARK.tag;g.position.set(M[0],M[1],M[2]);g.rotation.set(M[3],0,-.07);this.body.add(g);
  const a=new T.Vector3(...MARK.cord),b=new T.Vector3(M[0],M[1],M[2]-.001),m=a.clone().lerp(b,.5);m.z-=.012;const th=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),16,.0007,5),new T.MeshStandardMaterial({color:0xb8a27a,roughness:1}));this.body.add(th);this.mt=t}
 // pitch: how far she is tipped back (radians). look: null = weighted glass, else a point in head space to stare at
 eyesTo(dt,pitch,look,stuck){
  for(let i=0;i<2;i++){let p=Math.max(-.12,Math.min(1.28,(pitch-.35)*1.5)),y=0;if(stuck&&i==0)p=Math.min(p,.05);
   if(look){const q=this.eyes[i].position,dx=look.x-q.x,dy=look.y-q.y,dz=look.z-q.z;y=Math.max(-.42,Math.min(.42,Math.atan2(dx,dz)));p=Math.max(-.3,Math.min(.3,-Math.atan2(dy,Math.hypot(dx,dz))))}
   const k=look?9:70,c=look?1:9;this.ve[i]+=((p-this.e[i])*k-this.ve[i]*c)*dt;if(look){this.e[i]+=(p-this.e[i])*Math.min(1,dt*7)}else this.e[i]+=this.ve[i]*dt;this.ey[i]+=(y-this.ey[i])*Math.min(1,dt*7);this.eyes[i].rotation.set(this.e[i],this.ey[i],0,'YXZ')}}
 dispose(){this.g.traverse(o=>{if(o.material){o.material.dispose()}});this.mt.dispose()}
}
