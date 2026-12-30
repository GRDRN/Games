// The crossroads: where the loose things sit, the doors, the lamps, the records
import {THREE,scene,cam,U,LOOSE,torch,FX,isIn,SHADE,GLOW,CHIM,dynMat} from './gfx.js';
import {JB,SB,EB,JF,SF,EF,JD,SD,ED,SIGN,DESK,LATHE,TABLE,GT,BOARD,TRUCK,roomAt,porchAt} from './place.js';import {ground} from '../nav.js';import {clamp,damp,ss,hyp} from '../util.js';import {SK} from './yard.js';
export const W={dj:{v:0,to:0},ds:{v:0,to:0},de:{v:0,to:0},moon:.27,head:1,headV:1,lamp:1,lampV:1,spin:0,rec:0,q:0};
export let SPOT={};
export function put(k,a,ry=0,rx=0,rz=0){const o=LOOSE[k];o.position.set(...a);o.rotation.set(rx,ry,rz,'YXZ');o.visible=true;return o;}
export function build(){const by=ground(...BOARD);SPOT={note:[[SIGN[0],ground(...SIGN)+1.42,SIGN[1]+.064],0,0,.03],
  guitar:[[GT[0]+.01,GT[1]-.735,GT[2]],-Math.PI/2,0,0],gstr:null,ticket:[[GT[0]-.075,GT[1]-.245,GT[2]+.03],-Math.PI/2,.08,.12],
  doorj:[[JD[0]+.035,JF,JB[2]+.02]],doors:[[SD[0]+.01,SF,SB[3]-.02]],doorsg:[[SD[0]+.01,SF,SB[3]-.02]],door:[[ED[0]+.01,EF,EB[3]-.02]],
  record:[[19.62,SF+1.0005,-6.80],.35],label:[[19.62,SF+1.0005,-6.80],.35],label2:null,
  ledger:[[DESK[0]+.17,SF+.782,DESK[1]+.02],Math.PI/2],pencil:[[DESK[0]+.155,SF+.812,DESK[1]+.10],Math.PI*.5+.05,0,0],
  wax:[[LATHE[0],SF+.86+.064,LATHE[2]],.5],lplat:null,
  letter:[[TABLE[0]+.10,EF+.756,TABLE[1]+.18],Math.PI/2-.12,-Math.PI/2+.015],strings:[[TABLE[0]+.12,EF+.756,TABLE[1]-.16],Math.PI/2+.3],
  board0:[[BOARD[0],by+.47,BOARD[1]+.029],0,-.05,.02],board1:[[BOARD[0],by+.47,BOARD[1]+.031],0,-.05,.02]};
 for(const k in LOOSE)scene.add(LOOSE[k]);for(const k of['doorsg'])LOOSE[k].traverse(o=>{o.userData.nosh=1;});reset();}
export function reset(){for(const k in LOOSE)LOOSE[k].visible=false;for(const k in SPOT)if(SPOT[k])put(k,...SPOT[k]);LOOSE.board1.visible=false;for(const d of[W.dj,W.ds,W.de])d.v=d.to=0;W.spin=W.sp=0;}
const inb=(b,x,z)=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3];
export function hgt(x,z){if(inb([JB[0]-.1,JB[1]+.1,2.9,JB[3]+.1],x,z)&&!(z<4.75&&(x<JB[0]+.6||x>JB[1]-.6)))return z<4.75?JF-.08:JF;if(x>JD[0]-.25&&x<JD[1]+.25&&z>2.3&&z<=2.9)return JF-(z>2.63?.27:.39);
 if(inb([SB[0]-.3,SB[1]+.3,SB[2]-.2,-.98],x,z))return SF;if(inb([EB[0]-.1,EB[1]+.1,EB[2]-.1,-29],x,z))return EF-(z>-30.55?.03:0);if(x>ED[0]-.15&&x<ED[1]+.15&&z>-29&&z<-28.1)return Math.max(ground(x,z),EF-.10-.15*(1+Math.floor((z+29.05)/.26)));return ground(x,z);}
export function surf(x,z){if(roomAt(x,z)||porchAt(x,z)===1||porchAt(x,z)===4)return 'wood';if(porchAt(x,z)===2)return 'stone';return Math.abs(x)<2.9||Math.abs(z)<2.9?'grav':'mud';}
export function tick(dt,t){for(const o of[W.dj,W.ds,W.de])o.v=damp(o.v,o.to,o.k||3.2,dt);LOOSE.doorj.rotation.y=-W.dj.v*1.72;LOOSE.doors.rotation.y=LOOSE.doorsg.rotation.y=W.ds.v*1.70;LOOSE.door.rotation.y=W.de.v*1.75;
 W.sp=damp(W.sp||0,W.spin,1.6,dt);W.q+=W.sp*8.17*dt;LOOSE.wax.rotation.y=.5-W.q;LOOSE.lplat.visible=true;LOOSE.lplat.position.set(LATHE[0],SF+.86-.015+.0425,LATHE[2]);LOOSE.lplat.rotation.y=-W.q;
 W.headV=damp(W.headV,W.head,1.2,dt);W.lampV=damp(W.lampV,W.lamp*(1+.030*Math.sin(t*9.1)*Math.sin(t*3.3)),9,dt);const m=W.moon;U.kM.value.set(m,m,m);U.kH.value.set(3*W.headV,2.45*W.headV,1.75*W.headV);const l=W.lampV;U.kL.value.set(1.06*l,.78*l,.48*l);SHADE.value.set(5*l,3.4*l,1.75*l);CHIM.value.set(.10*l,.05*l,.015*l);{const g=isIn(cam.position.x,cam.position.z)?0:.34*l;GLOW.value.set(g,g*.66,g*.32);}SK.wind.value=.8;}
