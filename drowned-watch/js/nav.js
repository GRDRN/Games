// the tower as the feet know it: round floors, the iron stair, the hatchway, what stands on them
import {hyp,clamp} from './util.js';
export const D=Math.PI/180,LF=2.9,WL=-2.5,SA0=60,SA1=134,SR0=1.42,SR1=2.07,HX0=1.14,HX1=1.98,HZ0=-.80,HZ1=.78;
export const pol=(a,r)=>[Math.cos(a*D)*r,Math.sin(a*D)*r],ang=(x,z)=>(Math.atan2(z,x)/D+360)%360;
export const nav={hatch:0};// 1 when the hatchway is open
const C=(a,r,q,y=0)=>{const p=pol(a,r);return[p[0],p[1],q,y];};
const CIRC=[[-1.12,-.62,.22],C(241,1.82,.30),C(230,1.86,.16),C(208,2.12,.25),[-.729,-.456,.20,LF],[-.90,-.33,.0,LF],C(326,2.32,.10)];
const BUNK=[.515,-1.683],BA=Math.atan2(-BUNK[0],-BUNK[1]);
const box=(p,x0,z0,x1,z1,r)=>{const qx=clamp(p.x,x0,x1),qz=clamp(p.z,z0,z1);let dx=p.x-qx,dz=p.z-qz;const d=hyp(dx,dz);if(d>=r)return;if(d>1e-5){p.x=qx+dx/d*r;p.z=qz+dz/d*r;}else{const a=[p.x-x0,x1-p.x,p.z-z0,z1-p.z],m=a.indexOf(Math.min(...a));if(m===0)p.x=x0-r;else if(m===1)p.x=x1+r;else if(m===2)p.z=z0-r;else p.z=z1+r;}};
const ring=(p,a,b)=>{const d=hyp(p.x,p.z)||1e-5;if(d>b){p.x*=b/d;p.z*=b/d;}else if(d<a){p.x*=a/d;p.z*=a/d;}};
export const stairY=a=>LF*(SA1-a)/(SA1-SA0);
// p {x,y,z,lv}: levels 0 watch room, 1 on the stair, 2 lantern room, -1 oil landing
export function move(p,ox,oz,r=.22){
 for(let k=0;k<3;k++){
  if(p.lv===0){ring(p,0,2.35-r);box(p,-.29,-.26,.29,.26,r*.9);box(p,-2.4,-.62,-1.67,.62,r*.85);if(nav.hatch>.15)box(p,HX0,HZ0,HX1,HZ1,.10);for(const c of CIRC)if(!c[3])circ(p,c,r);
   // bunk, in its own frame
   const s=Math.sin(BA),c=Math.cos(BA),dx=p.x-BUNK[0],dz=p.z-BUNK[1],q={x:dx*c-dz*s,z:dx*s+dz*c};box(q,-.92,-.35,.92,.34,r*.85);p.x=BUNK[0]+q.x*c+q.z*s;p.z=BUNK[1]-q.x*s+q.z*c;
   // the stair from below: walk on at its foot, or be stopped by its side
   const a=ang(p.x,p.z),d=hyp(p.x,p.z);if(a>SA0-2&&a<SA1+1&&d>SR0-.12){const y=stairY(a),pa=ang(ox,oz);if(y<.42&&d>SR0+.10&&(pa>=SA1-11||pa<SA0)){p.lv=1;}else{const n=SR0-.13;p.x*=n/d;p.z*=n/d;}}
  }
  if(p.lv===1){ring(p,SR0+.15,SR1-.15);const a=ang(p.x,p.z);if(a>SA1+.5)p.lv=0;else if(a<SA0-.5&&a>SA0-40)p.lv=2;}
  if(p.lv===2){ring(p,.66,1.86);for(const c of CIRC)if(c[3]&&c[2])circ(p,c,r);const a=ang(p.x,p.z),d=hyp(p.x,p.z);
   if(a>SA0-1&&a<126&&d>SR0-.16){const pa=ang(ox,oz);if(pa<SA0+3&&a<SA0+8&&d>SR0+.10){p.lv=1;ring(p,SR0+.15,SR1-.15);}else if(d<SR0+.12||a>100&&d<SR0+.3){const n=SR0-.17;p.x*=n/d;p.z*=n/d;}else{const t=a>93?128:SA0-1.2;const q=pol(t,d);p.x=q[0];p.z=q[1];}}}
  if(p.lv===-1){ring(p,1.12,2.35-r);let a=ang(p.x,p.z);const d=hyp(p.x,p.z);if(a<12||a>340){const q=pol(12,d);p.x=q[0];p.z=q[1];}else if(a>158&&a<=340){const q=pol(158,d);p.x=q[0];p.z=q[1];}a=ang(p.x,p.z);if(a>76&&a<110&&hyp(p.x,p.z)>1.74){const n=1.74/hyp(p.x,p.z);p.x*=n;p.z*=n;}}
 }
 const a=ang(p.x,p.z);const ty=p.lv===0?0:p.lv===1?clamp(stairY(a),0,LF):p.lv===2?LF:WL;return ty;}
function circ(p,c,r){const dx=p.x-c[0],dz=p.z-c[1],d=hyp(dx,dz),m=c[2]+r;if(d<m){const k=d>1e-4?m/d:1;p.x=c[0]+(d>1e-4?dx*k:m);p.z=c[1]+dz*k;}}
// where she is for a climb value 0 (sea door) to 6 (under the hatch)
export function climbAt(c){if(c<5){const a=170+144*(5-c),r=1.72,q=pol(a,r);return{x:q[0],z:q[1],y:-2.5-2.4*(5-c),yaw:-(a-90)*D};}
 if(c<5.55){const a=170-(170-48)*(c-5)/.55,q=pol(a,1.45);return{x:q[0],z:q[1],y:WL,yaw:-(a-90)*D};}
 const t=clamp((c-5.55)/.45);return{x:1.56,z:1.02-.55*t,y:WL+1.05*t,yaw:Math.PI/2,ladder:t};}
