// Holler Radio: where every loose thing sits, what glows, how the tables and reels turn, and the Ferryman's body.
import {THREE,scene,U,EM,LOOSE,dynMat,TX,cam,b64,envU,setRoom} from './gfx.js';
import {O,OS,way,outMat,GU} from './outside.js';
import {clamp,lerp,damp,rnd,ss,PHONE} from './util.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,G=n=>LOOSE[n];export const CT=.745;
export const W={},EMI={};
const put=(o,p,r=[0,0,0],to=scene)=>{o.position.set(...p);o.rotation.set(r[0],r[1],r[2],'YXZ');to.add(o);return o;};
const clone=n=>{const g=G(n).clone();return g;};
const glow=(o,c,k=0)=>{const e={value:V(0,0,0)};o.traverse(q=>{if(q.isMesh){q.material=q.material.clone();for(const u in q.material.uniforms)q.material.uniforms[u]=envU('ctl')[u]||U[u]||q.material.uniforms[u];q.material.uniforms.emitC=e;q.material.defines.EMAP=q.userData.m==='print'?1:undefined;if(q.userData.m!=='print')delete q.material.defines.EMAP;q.material.needsUpdate=true;}});const s={o,e,c:V(...c),k,set(v){this.k=v;e.value.copy(this.c).multiplyScalar(v);}};s.set(k);return s;};
const TTX=[1.345,3.455],TTZ=.50;export const FAD=i=>i*.1125-.394;
// arm angle that puts the needle at radius r from the middle of the platter
const armA=r=>{let a=0;for(let i=0;i<200;i++){a=-i*.004;const x=.172+Math.sin(a)*.243-Math.cos(a)*.026*1,z=-.135+Math.cos(a)*.243+Math.sin(a)*.026;if(Math.hypot(x+.035,z-.01)<=r)break;}return a;};
export const ARM={rest:0,a:armA(.147),b:armA(.064)};
export function build(){
 W.tt=[0,1].map(i=>{const x=TTX[i],p=put(clone('platter'),[x-.035,CT+.0795,TTZ+.01]),arm=put(clone('arm'),[x+.172,CT+.105,TTZ-.135]);return{x,p,arm,rec:null,spin:0,w:0,t:0,on:0,k:0};});
 W.rec=[0,1,2,3,4].map(i=>{const o=G('rec'+i);o.visible=false;scene.add(o);return o;});
 W.slv=[0,1,2,3].map(i=>put(G('sleeve'+i),[x0(i),CT+.158,2.03-i*.175],[-.16,PI/2,0]));W.slv.push(put(G('sleeve4'),[2.92,.851+.162,3.82-.36-.012],[-.05,PI,0]));
 const face=new THREE.Group();put(face,[2.4,CT+.062,.47+.155],[Math.atan2(.128,.230),0,0]);W.pot={};for(const[k,i]of[['mic',0],['tt1',1],['tt2',2],['tape',5],['phone',6]]){const o=put(clone('pot'),[FAD(i),.0015,-.078],[0,2.3,0],face);W.pot[k]={o,v:0,to:0};}
 W.vu=[-1,1].map(q=>{const g=new THREE.Group();put(g,[2.4+q*.115,CT+.282,.47-.130+.0570]);const f=clone('vu');g.add(f);const n=put(clone('needle'),[0,-.0736,.0022],[0,0,.8],g);n.scale.y=1.25;return{e:glow(f,[1,.74,.36],.55),n,v:0};});
 EMI.air=glow(put(G('onair'),[4.6465,2.215,1.45],[0,-PI/2,0]),[1,.22,.10]);EMI.exit=glow(put(G('exit'),[6.225,2.27,.1395]),[.35,1,.5],1.3);EMI.pop=glow(put(G('pop'),[7.223,1.10,2.95],[0,-PI/2,0]),[1,.86,.72],1.1);setRoom(G('pop'),'lob');setRoom(G('exit'),'lob');
 // phone
 const ph=new THREE.Group();put(ph,[3.075,CT+.054,.63],[.10,-.10,0]);W.phone=ph;EMI.ln=[1,2,3,4,5,6].map(i=>glow(put(G('ln'+i),[-.022+(i-1)*.0226,.0265,.062],[0,0,0],ph),[1,.80,.45],.05));W.hand=put(G('handset'),[-.062,.036,0],[0,0,0],ph);
 // reel deck
 const rd=new THREE.Group();put(rd,[4.50-.0,CT,1.62],[0,-PI/2,0]);const ri=new THREE.Group();put(ri,[0,0,-.02],[-.10,0,0],rd);W.reel=[put(G('reelF'),[-.112,.330,.097],[PI/2,0,0],ri),put(G('reelE'),[.112,.330,.097],[PI/2,0,0],ri)];W.reel[0].visible=false;W.reelOn=0;W.deck=rd;
 W.cart=put(G('cart0'),[.30+.139-.030,CT+.119+.056-.012,1.18+.018],[0,PI/2,0]);W.cart1=put(G('cart1'),[.30+.139-.068,CT+.056-.012,1.18+.018],[0,PI/2,0]);
 W.hh=put(G('hourh'),[2.4,2.275,.0962]);W.mh=put(G('minh'),[2.4,2.275,.0985]);W.sh=put(G('sech'),[2.4,2.275,.1005]);
 W.chair=put(G('chair'),[2.4,0,1.80],[0,0,0]);
 W.dBack=put(clone('oodoor'),[-.055,0,2.545],[0,PI/2-.05,0]);W.dLob=put(G('oodoor'),[4.83,0,2.6],[0,-PI/2+1.50,0]);setRoom(W.dBack,'back');setRoom(W.dLob,'lob');
 W.front=put(G('oofront'),[5.785,0,-.07]);setRoom(W.front,'lob');W.front.add(O.doorPane);O.doorPane.position.set(.45,0,0);O.doorPane.position.y=1.04;W.bolt=put(G('bolt'),[.845,1.16,.034],[0,0,PI/2],W.front);
 // transmitter
 const tx=new THREE.Group();put(tx,[-3.16,0,1.55],[0,PI/2,0]);W.tx=tx;W.txm=[0,1,2].map(i=>{const g=new THREE.Group();put(g,[(i-1)*.36,1.685,.3555],[0,0,0],tx);const f=clone('m'+i);g.add(f);const n=put(clone('needle'),[0,-.0256,.002],[0,0,.95],g);n.scale.set(1,.80,1);return{e:glow(f,[1,.80,.48],.5),n,v:0};});
 W.tFil=put(clone('tog'),[-.43,1.285,.345],[PI/2+.5,0,0],tx);W.tPla=put(clone('tog'),[-.43,1.025,.345],[PI/2+.5,0,0],tx);W.wheel=put(G('wheel'),[.43,1.24,.345],[PI/2,0,0],tx);tx.traverse(o=>setRoom(o,'back'));
 W.brk=put(G('breaker'),[-1.55,1.640,.186]);W.box=put(G('tapebox'),[-1.38,1.389,3.595],[0,PI,0]);W.drawer=put(G('drawer'),[-2.62,.85,3.214],[0,PI,0]);W.list=put(G('list'),[-2.62,1.02,3.10],[-1.2,PI,0]);W.list.visible=false;for(const k of['brk','box','drawer','list'])setRoom(W[k],'back');
 W.crate=put(G('crate'),[6.96,1.04,1.80],[0,-PI/2,0]);W.env=G('env');W.letter=G('letter');setRoom(W.crate,'lob');
 W.note=put(G('note'),[2.688,CT+.262,.47-.0525]);W.note.scale.setScalar(.62);
 W.tag=put(G('tag'),[2.62,CT+.0025,.80]);W.tag.visible=false;
 for(const n in LOOSE)if(!LOOSE[n].parent&&/rec|sleeve/.test(n)===false)LOOSE[n].visible=false;
}
const x0=i=>.135+(3-i)*.007+.02;
export const mapAt=(px,py)=>[.0985,1.60+(.5-py/960)*.76,.72-(px/1240-.5)*.98];
export function pin(px,py){const p=mapAt(px,py),o=put(clone('pin'),p,[0,0,-PI/2]);o.scale.setScalar(1.25);return o;}
// ---------- the Ferryman
const FM=[];export const F={g:new THREE.Group(),vis:0,where:'none',yaw:0,look:0,lift:0,knock:0,write:0,t:0,flick:1};
export async function loadFerry(){const j=await(await fetch('a/ferry.json')).json(),B=b64(j.d);j.d=null;const N={};
 for(const p of j.parts){const g=new THREE.BufferGeometry(),A=(T,o,n)=>new T(B,o,n);g.setAttribute('position',new THREE.BufferAttribute(A(Int16Array,p.p,p.n*4),4));g.setAttribute('normal',new THREE.BufferAttribute(A(Int16Array,p.N,p.n*4),4,true));g.setAttribute('uv',new THREE.BufferAttribute(A(Uint16Array,p.u,p.n*2),2,true));g.setAttribute('color',new THREE.BufferAttribute(A(Uint8Array,p.c,p.n*4),4,true));g.setIndex(new THREE.BufferAttribute(A(Uint16Array,p.I,p.i),1));g.boundingSphere=new THREE.Sphere(V(0,0,0),1e9);
  const m=p.r==='flame'||p.r==='globe'?dynMat('plain','lob'):dynMat(p.m,'lob',{wear:.25});m.uniforms.uvR.value.set(...p.ul,...p.ur);m.uniforms.cm.value=p.cm*(p.m==='woven'?.62:1);if(p.r==='flame'){m.uniforms.emitC=F.fl={value:V(0,0,0)};}if(p.r==='globe'){m.uniforms.emitC=F.gl={value:V(0,0,0)};m.transparent=true;m.blending=THREE.AdditiveBlending;m.depthWrite=false;}
  const o=new THREE.Mesh(g,m);o.scale.setScalar(p.s);o.frustumCulled=false;o.userData={m:p.m,nosh:1,noenv:1};if(p.r==='globe')o.renderOrder=4;(N[p.r]??=new THREE.Group()).add(o);FM.push(o);}
 const g=F.g;g.add(N.body);F.head=N.head;N.head.position.set(0,1.88,.085);g.add(N.head);F.arm=N.armR;F.armP=N.armP;for(const a of[N.armR,N.armP]){a.position.set(-.15,1.60,.02);g.add(a);}N.armP.visible=false;F.lan=N.lant;N.lant.add(N.flame,N.globe);N.lant.position.set(.380,1.235,.515);g.add(N.lant);
 // a second dress for the same body when he stands out in the rain
 for(const o of FM)o.userData.inn=o.material;for(const o of FM){const p=o.userData;if(o.material.blending===THREE.AdditiveBlending){p.out=o.material;continue;}const m=outMat({side:THREE.DoubleSide});m.vertexShader=m.vertexShader.replace('vC=color;','vC=color;vC.rgb*='+(Math.sqrt(p.inn.uniforms.cm.value)).toFixed(4)+';');if(p.inn.uniforms.emitC===F.fl)m.uniforms.emi=F.fl;p.out=m;}
 g.visible=false;}
export function dress(out){const to=out?OS:scene;if(F.g.parent!==to){to.add(F.g);for(const o of FM)o.material=out?o.userData.out:o.userData.inn;}}
const lp=V(0,0,0);
export function poseFerry(dt,t){const g=F.g;F.t+=dt;g.rotation.y=F.yaw;const b=Math.sin(F.t*1.1)*.006;g.position.y+=0;F.head.rotation.set(.10+F.nod*1||.10,F.look,Math.sin(F.t*.37)*.03);F.head.position.y=1.88+b;
 const k=F.knock,w=F.write;F.arm.visible=w<.5;F.armP.visible=w>=.5;const a=w>=.5?F.armP:F.arm;a.rotation.set(lerp(1.05,k>0||w>0?-.10-k*.22:1.05,Math.max(k>0?1:0,w)),0,lerp(-.05,0,k));if(w>0)a.rotation.z=Math.sin(F.t*2.3)*.10,a.rotation.x+=Math.sin(F.t*3.1)*.08;
 F.lan.rotation.set(Math.sin(F.t*.9)*.05,0,Math.sin(F.t*1.3)*.06);F.flick=.86+.10*Math.sin(F.t*9.1)*Math.sin(F.t*3.7)+.06*Math.sin(F.t*23.);}
export const lanternAt=o=>{o.set(0,-.19,0).applyEuler(F.lan.rotation).add(F.lan.position).applyAxisAngle(V(0,1,0),F.yaw).add(F.g.position);return o;};
// ---------- every frame
export function moveThings(dt,t,S){
 for(const T of W.tt){T.w=damp(T.w,T.on?3.49:0,T.on?5:2.2,dt);T.spin-=T.w*dt;T.p.rotation.y=T.spin;if(T.rec!=null){const r=W.rec[T.rec];r.visible=true;r.position.set(T.x-.035,CT+.1021,TTZ+.01);r.rotation.y=T.spin+T.x;}T.k=damp(T.k,T.on?1:0,3.4,dt);const a=lerp(0,lerp(ARM.a,ARM.b,clamp(T.t)),ss(.2,.9,T.k));T.arm.rotation.y=a;T.arm.rotation.x=-.10*(1-ss(.75,1,T.k))*(T.k>.02?1:.0)-.012;}
 for(const k in W.pot){const p=W.pot[k];p.v=damp(p.v,p.to,7,dt);p.o.rotation.y=2.3-p.v*3.3;}
 for(const[i,v]of W.vu.entries()){const q=clamp(S.vu[i]);v.v=damp(v.v,q,q>v.v?16:6,dt);v.n.rotation.z=.80-v.v*1.45;}
 if(W.reelOn)for(const r of W.reel)r.rotation.y+=dt*2.2*W.reelOn;
 for(const m of W.txm){const w=m.v+(m.v>.02?Math.sin(t*7+m.v*9)*.006:0);m.n.rotation.z=damp(m.n.rotation.z,.95-1.9*clamp(w),5,dt);}
}
