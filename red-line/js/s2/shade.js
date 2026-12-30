// the usher: a shadow on lit walls and nothing else
import {THREE,U,torch,cam,ST} from './gfx.js';import {clamp,lerp,damp,ss,hyp,rnd} from '../util.js';import {W,zone} from './world.js';
// k: how plain it shows. mode: wall (walks along a hall wall), front (faces you, its shadow lies toward you), beam (stands in your flashlight), stage
export const M={x:4.5,z:-16,yaw:0,k:0,to:0,mode:'wall',want:'wall',ph:0,sp:0,side:-1,fr:6,reach:0,big:1,look:{x:0,z:0},dark:.92,eyes:1,lamp:null,pose:null,y:0};
const B=U.sB.value,L=U.sL.value,F=U.sF.value,D=U.sD.value;
export function shadeTick(dt,t){if(M.want!==M.mode){M.k=damp(M.k,0,14,dt);if(M.k<.05){M.mode=M.want;}}else M.k=damp(M.k,M.to,M.to>M.k?5:9,dt);if(M.k<.004){B.w=0;U.bG.value=0;return;}B.w=M.k*M.dark;U.bG.value=M.mode==='beam'?M.k*torch.k*2.6:0;
 M.ph+=M.sp*dt*3.2;const w=(M.ph/(Math.PI*2)*6%6+6)%6,i=Math.floor(w);const H=2.0*M.big*(1+.10*M.reach),fx=M.look.x-M.x,fz=M.look.z-M.z,l=hyp(fx,fz)||1,sway=Math.sin(t*1.7)*.05;D.set(1.25*M.big*(1+.12*M.reach),H,0,0);
 if(M.mode==='wall'){const s=M.side,x=4.5+s*.92;B.x=x;B.y=0;B.z=M.z;L.set(4.5-s*1.25,1.25+sway*.3,M.z-Math.sign(M.dir||1)*.55,1);const mv=Math.abs(M.sp)>.08;F.set(mv?i:6,mv?(i+1)%6:6,mv?w-i:0,s*(M.dir||1)>0?1:-1);if(M.reach>.05)F.set(mv?i:11,11,mv?ss(.15,.6,M.reach):0,F.w);if(M.pose!=null)F.set(M.pose,M.pose,0,1);D.z=0;}
 else{B.x=M.x;B.y=M.y;B.z=M.z;const bx=-fx/l,bz=-fz/l;
  if(M.lamp)L.set(...M.lamp,.30);else{const c=cam.position,o=M.mode==='beam'?.08:.30;L.set(c.x-bz*o+sway*.5,c.y+o*.7,c.z+bx*o,M.mode==='beam'?.29:.35);}
  const r=M.reach;F.set(M.pose??6,M.pose??7,M.pose!=null?0:ss(.15,.6,r),1);if(M.pose==null&&Math.abs(M.sp)>.08)F.w=Math.sin(M.ph)>0?1:-1;D.z=M.eyes*(M.mode==='beam'?.45+.55*r:r);}}
