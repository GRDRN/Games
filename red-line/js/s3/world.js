// The Light on the Tracks: where the loose things sit, the doors, the other light, and what comes down the line
import {THREE,scene,cam,U,LOOSE,torch,FX,isIn} from './gfx.js';
import {onl,cx,TOP,PZ,SHED,SF,HK,DOOR,LOCK} from './line.js';import {ground} from '../nav.js';import {clamp,lerp,damp,ss,hyp,rnd} from '../util.js';import {HIS} from './extras.js';import {WZ,SK} from './yard.js';
const h=Math.PI/2;export const W={door:{v:0,to:0},lk:{v:0,to:0},moon:.30,head:1,headV:1};
export const CB=[4.0,7.75];const gy=()=>ground(...CB);
export let SPOT={};
export function put(k,a,ry=0,rx=0,rz=0){const o=LOOSE[k];o.position.set(...a);o.rotation.set(rx,ry,rz,'YXZ');o.visible=true;return o;}
export function build(){const y=gy(),d=ground(-7.0,-8.55);SPOT={door:[[-5.655,SF,-3.55],0],lkdoor:[[LOCK[0]-.31,SF,LOCK[2]+.215],0],lock:[[LOCK[0]+.235,SF+.63,LOCK[2]+.262],0],key:[[-6.93,1.2,-7.383],Math.PI],note:[[CB[0]+.0915,y+1.46,CB[1]+.012],h,0,.02],note3:[[10.785,1.38,-109.45],-h,0,-.03],log:[[SHED[0]-1.28,.968,SHED[1]+.25],h+.10],tin:[[-6.98,d+.0,-8.62],.5],lan:[[LOCK[0]+.002,SF+1.152,LOCK[2]],.5]};
 for(const k in SPOT)if(k!=='lan')scene.add(LOOSE[k]);reset();}
export function reset(){for(const k in SPOT)put(k,...SPOT[k]);W.door.v=W.door.to=0;W.lk.v=W.lk.to=0;}
export const pencilAt=()=>({p:[CB[0]-.0585,gy()+1.52,CB[1]+.012],ry:-h});
// how high the floor is, and what it is made of
export function hgt(x,z){if(isIn(x,z))return SF;const s=Math.abs(x-cx(z)),g=ground(x,z);if(x>-5.75&&x<-5.2&&z>-4.75&&z<-3.45)return Math.max(g,.06);if(z<-103.4&&s<3.2)return TOP;if(z>8.6&&z<12.4&&s<1.5)return .17;if(s<1.32)return Math.max(TOP,g);return g;}
export function surf(x,z){if(isIn(x,z))return 'wood';const s=Math.abs(x-cx(z));if(z<-103.4)return 'wood';if(z>8.6&&z<12.4)return s<1.5?'wood':'dirt';if(s<1.2)return Math.floor(z/.55)&1?'grav':'wood';return s<2.4?'grav':'leaf';}
// ---- his light. s: beside the middle of the line, z: how far along, y: how high it is carried
export const H={on:0,k:0,z:-80,s:0,y:.95,red:0,ph:0,mv:0,sw:0,swA:0,dip:0,low:0,p:[0,0,0],vis:1};
const cW=new THREE.Vector3(1,.60,.27),cR=new THREE.Vector3(1,.20,.055),cc=new THREE.Vector3();
export function hisTick(dt,t){H.k=damp(H.k,H.on,H.on?3.5:7,dt);if(H.k<.004&&!H.on){H.k=0;U.hC.value.set(0,0,0);U.hP.value.set(0,-50,0);HIS.visible=false;return;}
 H.ph+=H.mv*dt*3.6;H.lowV=damp(H.lowV||0,H.low,7,dt);H.redV=damp(H.redV||0,H.red,6,dt);const w=clamp(H.mv/1.2),bob=Math.abs(Math.sin(H.ph))*.05*w,side=Math.sin(H.ph)*.07*w+H.sw;const q=onl(H.z,H.s+side,0);const b=H.base??Math.max(ground(q[0],q[2]),H.z<-103?TOP:-9,Math.abs(H.s)<1.3?TOP:-9);
 const y=b+lerp(.98,.30,H.lowV)+bob+H.dip-Math.abs(H.sw)*.12;H.p=[q[0],y,q[2]];const fl=1+.05*Math.sin(t*12.7)+.04*Math.sin(t*19.1);cc.copy(cW).lerp(cR,H.redV);const near=hyp(q[0]-cam.position.x,q[2]-cam.position.z);
 U.hP.value.set(...H.p);const k=H.k*fl*(H.pow||1);H.thV=damp(H.thV||1,H.thr||1,2,dt);const c3=3.2*k*H.thV;U.hC.value.set(cc.x*c3,cc.y*c3,cc.z*c3);U.hG.value=lerp(1.6,1,ss(4,14,near))*(1+.8*H.redV)/H.thV;HIS.visible=H.k>.01;HIS.position.set(...H.p);HIS.material.uniforms.k.value=k*(1.1+.7*H.redV)*(1+ss(20,60,near)*.5);HIS.material.uniforms.c.value.copy(cc);}
// ---- the train that is not there: its light, its wind, and the moon going on and off between the cars
export const TR={on:0,t:0,z:0,k:0,gone:0,v:25,len:78};
export function trainTick(dt,t){if(!TR.on){WZ.value.x=damp(WZ.value.x,0,1.1,dt);torch.tr=null;W.flick=1;return;}
 TR.t+=dt;TR.z-=TR.v*dt;const z=TR.z,p=onl(Math.max(-119,z),0,2.1),q=onl(z-26,0,.6),a=ss(0,1.4,TR.t);TR.k=z<-119?0:a*230;torch.tr=TR.k>0?{p:new THREE.Vector3(...p),to:new THREE.Vector3(...q),k:TR.k}:null;
 const d=cam.position.z-z;const by=ss(-14,3,d)*(1-ss(TR.len-4,TR.len+10,d));WZ.value.set(1.5*by,-1);TR.by=by;W.flick=by>.5?(Math.sin((d)*.62)>-.35?.10:1):1;FX.shake=Math.max(FX.shake,.10*ss(-40,-4,d)*(1-ss(TR.len,TR.len+6,d))+.16*by);if(z<-117-TR.len)TR.on=0;}
export function tick(dt,t){for(const o of[W.door,W.lk])o.v=damp(o.v,o.to,o===W.door?2.4:3,dt);LOOSE.door.rotation.y=-W.door.v*1.95;LOOSE.lkdoor.rotation.y=-W.lk.v*1.9;
 W.headV=damp(W.headV,W.head,1.2,dt);const f=W.flick??1;W.fl=damp(W.fl??1,f,30,dt);const m=W.moon*W.fl;U.kM.value.set(m,m,m);U.kH.value.set(3*W.headV,2.45*W.headV,1.75*W.headV);SK.wind.value=1+(TR.by||0)*3;if(!TR.on)TR.by=0;}
