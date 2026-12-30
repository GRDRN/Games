// Right of Way: where the loose things sit, the doors, the ferry
import {THREE,scene,cam,U,LOOSE,torch,FX,isIn,SHADE,GLOW} from './gfx.js';
import {FL,PORCH,DOOR,SDOOR,DZ,TRUCK,ST,DECK,F0,F1,L1,L2,cx,WL} from './place.js';import {ground} from '../nav.js';import {clamp,lerp,damp,ss,hyp} from '../util.js';import {SK} from './yard.js';import {ROPE} from './extras.js';
export const W={door:{v:0,to:0},sd:{v:0,to:0},moon:.27,head:1,headV:1,lamp:1,lampV:1};
export const F={z:F0,v:0,at:0,rock:0,rv:0,y:DECK};
export let SPOT={};
export function put(k,a,ry=0,rx=0,rz=0){const o=LOOSE[k];o.position.set(...a);o.rotation.set(rx,ry,rz,'YXZ');o.visible=true;return o;}
export function build(){SPOT={st1:[[ST[0][0],ground(...ST[0]),ST[0][1]],.5,.04,.05],st2:[[ST[1][0],ground(...ST[1]),ST[1][1]],-.4,.03,-.04],st3:[[ST[2][0],ground(...ST[2]),ST[2][1]],.2,-.05,.03],
  std:[[0,0,0]],laid:[[0,0,0]],ferry:[[0,DECK,F0]],puller:[[8.70,FL+.03,-14.62],-.4,-.16,.06],door:[[DOOR[0],FL,DOOR[1]+.01]],sdoor:[[SDOOR[0],FL,SDOOR[1]]],log:[[9.12,FL+.742,-14.98],.12],
  note:[[-.20,.68,.215],Math.PI,.06,.03],note4:[[TRUCK[0]-.32,1.26,TRUCK[1]-1.3],Math.PI,-1.2,.1]};
 for(const k in SPOT)scene.add(LOOSE[k]);reset();}
export function reset(){for(const k in SPOT)put(k,...SPOT[k]);LOOSE.laid.visible=LOOSE.note4.visible=false;W.door.v=W.door.to=0;W.sd.v=W.sd.to=0;Object.assign(F,{z:F0,v:0,rock:0,rv:0});ROPE.t=.3;ROPE.shake=0;}
const ON=(x,z)=>Math.abs(x)<.95&&Math.abs(z-F.z)<1.2;
export function hgt(x,z){if(x>PORCH[0]-.02&&x<11.4&&z>-15.4&&z<-11)return FL;if(x>PORCH[0]-.92&&x<=PORCH[0]&&z>-13.55&&z<-12.2)return FL-.05-.16*(1+Math.floor((PORCH[0]-.02-x)/.27));if(ON(x,z))return F.y+.0;if(Math.abs(x)<1&&(z<-26.8&&z>-29.4||z<-45.5&&z>-48.1))return -.275;return ground(x,z);}
export function surf(x,z){if(x>PORCH[0]-1&&x<11.4&&z>-15.4&&z<-11||Math.abs(x)<1&&z<-26.8&&z>-48.1)return 'wood';if(z>-2||Math.abs(z+37)<16)return 'mud';return z<-79?'cane':'leaf';}
export function tick(dt,t){for(const o of[W.door,W.sd])o.v=damp(o.v,o.to,o.k||3.2,dt);LOOSE.door.rotation.y=-W.door.v*1.75;LOOSE.sdoor.rotation.y=W.sd.v*1.7;
 F.z+=F.v*dt;F.rv+=(-F.rock*14-F.rv*1.3-F.v*.0)*dt;F.rock+=F.rv*dt;F.y=DECK+Math.sin(t*.9)*.010;const b=LOOSE.ferry;b.position.set(0,F.y,F.z);b.rotation.set(F.rock*.05+Math.sin(t*.7)*.004,0,Math.sin(t*.83)*.006);
 W.headV=damp(W.headV,W.head,1.2,dt);W.lampV=damp(W.lampV,W.lamp*(1+.035*Math.sin(t*9.1)*Math.sin(t*3.3)),9,dt);const m=W.moon;U.kM.value.set(m,m,m);U.kH.value.set(3*W.headV,2.45*W.headV,1.75*W.headV);const l=W.lampV;U.kL.value.set(1.15*l,.72*l,.32*l);SHADE.value.set(1.0*l,.60*l,.22*l);{const g=isIn(cam.position.x,cam.position.z)?0:.30*l;GLOW.value.set(g,g*.58,g*.20);}SK.wind.value=.8;}
