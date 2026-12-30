// The Halcyon and what it was cut into: where the loose things sit, the doors, the lights, the water, and which of the two times it is
import {THREE,scene,cam,U,LOOSE,FX,SHADE,era,STAT} from './gfx.js';import {TR,showOut} from './alley.js';
import {SF,BY,HF,GHOST,SDOOR,SDR,SBD,PDR,PANEL,WST0,WST1,BKT,TAB,SHELF,SILL,TUB,hgt,surf,roomAt} from './place.js';import {gate,keepNav,useNav,loadNav} from '../nav.js';import {damp,lerp,clamp,rnd,PHONE} from '../util.js';
const H=Math.PI/2,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export {hgt,surf};
// lamp the ghost light; ward which time; cand how bright 1863 is; dim everything at once
export const W={ward:0,gh:0,ghV:0,cand:1,candV:1,dim:1,dimV:1,wat:1,fl:1};
export const DOOR={stage:{o:0,v:0,at:[9.27,SF,SDOOR[1]-.01],a:H,s:1.75,box:[8.9,SDOOR[0],9.6,SDOOR[1]]},side:{o:0,v:0,at:[10.30,0,SDR[1]-.01],a:H,s:1.7,box:[10.1,SDR[0],10.7,SDR[1]]},bal:{o:0,v:0,at:[8.62,BY,SBD[1]-.01],a:H,s:1.6,box:[8.4,SBD[0],8.95,SBD[1]]},pass:{o:0,v:0,at:[-9.03,SF,PDR[1]-.01],a:H,s:1.7,box:[-9.25,PDR[0],-8.75,PDR[1]]}};
export const NOTEP=[8.84,SF+1.70,4.72],PNL=[PANEL[0],BY+.10,-12.29],LUCP=[PANEL[0]+.02,BY+.33,-12.235],HEMP=[SHELF[0]-.02,HF+.80,SHELF[1]],STONE=[BKT[0],HF,BKT[1]],BASP=[WST0[0],HF+.782,WST0[1]],BAS1=[WST1[0],HF+.782,WST1[1]],BUKP=[TUB[0]-.1,HF,-25.7],BUK1=[BKT[0],HF+.385,BKT[1]],LMPP=[TAB[0]+.02,HF+.782,TAB[1]+.22],LMP1=[SILL[0],HF+.90,SILL[1]],SHTP=[SHELF[0]-.02,HF+.80,SHELF[1]],BSTG=[8.2,SF,5.35],BEND=[.62,SF,2.72];
export function put(k,a,ry=0,rx=0,rz=0){const o=LOOSE[k];if(!o)throw new Error('no '+k);o.position.set(...a);o.rotation.set(rx,ry,rz,'YXZ');o.visible=true;return o;}
export const shade=(k,v)=>LOOSE[k].traverse(q=>{const u=q.material?.uniforms?.shade;if(u)u.value=v;});
export const hide=(...k)=>{for(const n of k)LOOSE[n].visible=false;};
let NV={};export async function loadNavs(step){await loadNav('s12/wgrid.json');NV.w=keepNav();step?.();await loadNav('s12/grid.json');NV.n=keepNav();step?.();}
// ---- the seats: every one of them tipped up, each on its own hinge
const SEAT=[];const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Euler(),v4=V(),s4=V(1,1,1);
function seatM(i){const s=SEAT[i];e4.set(-(1-s.v)*1.32,0,0);q4.setFromEuler(e4);m4.compose(v4.set(s.x,s.y,s.z),q4,s4);for(const o of LOOSE.pan.children){const t=new THREE.Matrix4().multiplyMatrices(m4,o.userData.base);o.setMatrixAt(i,t);}s.d=0;}
export const seats=SEAT;export const seatDown=(i,v=1)=>{SEAT[i].o=v;};
export async function build(){for(const k in LOOSE)scene.add(LOOSE[k]);const L=await(await fetch('s12/seats.json')).json();for(const p of L)SEAT.push({x:p[0],y:p[1],z:p[2],o:0,v:0,w:0});for(const o of LOOSE.pan.children)o.count=SEAT.length;for(let i=0;i<SEAT.length;i++)seatM(i);
 for(const[k,c]of[['lflame',FLM],['tflame',FLS]])LOOSE[k].traverse(o=>{if(o.isMesh){o.material.uniforms.emitC=c;o.userData.nosh=1;}});for(const k of['tcan','lamp'])LOOSE[k].traverse(o=>o.userData.nosh=1);reset();}
export const FLM={value:V()},FLS={value:V()};
export function reset(){for(const k in LOOSE)LOOSE[k].visible=false;LOOSE.pan.visible=true;for(const s of SEAT){if(s.o||s.v){s.o=s.v=0;s.d=1;}}SEAT.forEach((s,i)=>s.d&&seatM(i));for(const k in DOOR){DOOR[k].o=DOOR[k].v=0;}Object.assign(W,{ward:0,gh:0,ghV:0,cand:1,candV:1,dim:1,dimV:1,wat:1});LOOSE.pan.visible=true;setEra(0);doors();}
function doors(){for(const k in DOOR){const d=DOOR[k],o=LOOSE['d'+k];o.position.set(...d.at);o.rotation.set(0,d.a+d.s*d.v,0);o.visible=!W.ward;}}
export function openDoor(k,v=1){DOOR[k].o=v;gate(k,DOOR[k].box,!v);}
export function setEra(w){W.ward=w;era(w);useNav(w?NV.w:NV.n);for(const k in DOOR)gate(k,DOOR[k].box,!w&&!DOOR[k].o);showOut(!w);for(const o of LOOSE.pan.children)o.visible=!w;doors();}
const c3=(u,r,g,b)=>u.value.set(r,g,b);
export function tick(dt,t){for(const k in DOOR){const d=DOOR[k];if(d.v!==d.o){d.v=damp(d.v,d.o,2.6,dt);if(Math.abs(d.v-d.o)<.002)d.v=d.o;}}doors();
 for(let i=0;i<SEAT.length;i++){const s=SEAT[i];if(s.v!==s.o){s.v=damp(s.v,s.o,5,dt);if(Math.abs(s.v-s.o)<.003)s.v=s.o;s.d=1;}if(s.d){seatM(i);for(const o of LOOSE.pan.children)o.instanceMatrix.needsUpdate=true;}}
 W.ghV=damp(W.ghV,W.gh,W.gh?5:9,dt);if(W.ghV<.002)W.ghV=0;W.candV=damp(W.candV,W.cand,2,dt);W.dimV=damp(W.dimV,W.dim,5,dt);const f1=.94+.04*Math.sin(t*9.1)*Math.sin(t*5.3)+.02*Math.sin(t*21);W.fl=f1;
 if(W.ward){const k=W.candV*W.dimV*f1;c3(U.kL,1.30*k,.80*k,.40*k);c3(U.kX,1.15*W.candV*W.dimV*(.85+.12*Math.sin(t*6.7)*Math.sin(t*3.1)),.52*W.candV*W.dimV,.18*W.candV*W.dimV);c3(U.kM,.16*W.dimV,.19*W.dimV,.25*W.dimV);c3(SHADE.c,30*k,17*k,7.5*k);c3(SHADE.t,26*k,14*k,6*k);c3(SHADE.f,9*k,2.6*k,.5*k);U.fogK.value=.020;U.lmH.value=.42;U.lmD.value=.40;}
 else{const g=W.ghV*W.dimV,b=t%17.3<.12||t%7.9<.04?.55:1;c3(U.kL,5.2*g,4.4*g,3.2*g);c3(SHADE.g,40*g,33*g,22*g);const d=.80*W.dimV;c3(U.kX,1.0*d,.70*d,.40*d);for(const n of['a','p','s'])c3(SHADE[n],20*d*(n==='s'?b:1),13.5*d*(n==='s'?b:1),7*d);c3(U.kM,.17,.20,.26);U.fogK.value=roomAt(cam.position.x,cam.position.z)?.013:.018;U.lmH.value=.9;U.lmD.value=.55;}}
