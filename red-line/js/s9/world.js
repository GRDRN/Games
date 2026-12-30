// The island: where the loose things sit, the doors, the lamps, the tide, the moon and the morning
import {THREE,scene,cam,U,LOOSE,FX,SHADE,GLOW,CHIM,LN8} from './gfx.js';
import {DK,OB,OF,OP,OD1,OD2,OPD,NB,NF,ND,CB,CF,CD,SB,SF,SD,CAB,LINE,NAIL,CUP,OLA,deck,roomAt,onWalk} from './place.js';import {ground} from '../nav.js';import {damp,lerp,ss} from '../util.js';
const H=Math.PI/2;
// each door: hinge, closed turn, which way it swings, the opening for the walk map
export const DOOR={a:[[OB[1],OF,OD1[0]+.01],-H,-1.55,[OB[1]-.2,OD1[0],OB[1]+.2,OD1[1]]],b:[[OB[1],OF,OD2[0]+.01],-H,-1.55,[OB[1]-.2,OD2[0],OB[1]+.2,OD2[1]]],p:[[OPD[0]+.01,OF,OP],0,1.5,[OPD[0],OP-.2,OPD[1],OP+.2]],n:[[NB[0],NF,ND[0]+.01],-H,1.6,[NB[0]-.2,ND[0],NB[0]+.2,ND[1]]],c:[[CD[0]+.01,CF,CB[3]],0,1.6,[CD[0],CB[3]-.2,CD[1],CB[3]+.2]],s:[[SB[1],SF,SD[0]+.01],-H,-1.5,[SB[1]-.2,SD[0],SB[1]+.2,SD[1]]]};
export const W={d:Object.fromEntries(Object.keys(DOOR).map(k=>[k,{v:0,to:0,k:3}])),lk:[1,1,0,0,0,1],lkV:[1,1,0,0,0,1],moon:.30,day:0,dayV:0,fog:.022,wl:.12,wlV:.12,dr:[0,0,0,0,0,0],drV:[0,0,0,0,0,0]};
// the case of drawers: 0 is the bottom one. Closed it sits flush, open it comes a forearm out
export const DRW=k=>[CAB[0],CF+.12+.165*k+.0825,CAB[1]+.03];
export const SPOT={note:[[.64,2.2737,28.40],0],page:[[1.05,2.232,-37.62],.25,-H],oil:[[-10.62,2.306,8.28],.4],rocker:[[OLA[0],OLA[1],OLA[2]],-H]};
export function put(k,a,ry=0,rx=0,rz=0){const o=LOOSE[k];o.position.set(...a);o.rotation.set(rx,ry,rz,'YXZ');o.visible=true;return o;}
export function build(){for(const k in LOOSE)scene.add(LOOSE[k]);reset();}
export function reset(){for(const k in LOOSE)LOOSE[k].visible=false;for(const k in SPOT)put(k,...SPOT[k]);put('handle',[1.18,2.141,2.60],0);for(let k=0;k<6;k++){put('dw'+k,DRW(k));W.dr[k]=W.drV[k]=0;}for(const k in DOOR){W.d[k].v=W.d[k].to=0;W.d[k].k=3;put('door'+k,DOOR[k][0],DOOR[k][1]);}W.d.p.v=W.d.p.to=1;W.lk=[1,1,0,0,0,1];W.day=W.dayV=0;W.wl=W.wlV=.12;W.lkV=[...W.lk];}
export const hgt=(x,z)=>deck(x,z)??ground(x,z);
export const wet=(x,z)=>U.WL.value-hgt(x,z);// how deep the water is over the ground you stand on
export function surf(x,z){return wet(x,z)>.015?'wade':deck(x,z)!==null?'wood':ground(x,z)<.8?'mud':'grav';}
const c3=(u,r,g,b)=>u.value.set(r,g,b);
export function tick(dt,t){for(const k in DOOR){const d=W.d[k];d.v=damp(d.v,d.to,d.k,dt);LOOSE['door'+k].rotation.y=DOOR[k][1]+DOOR[k][2]*d.v;}
 for(let k=0;k<6;k++){W.drV[k]=damp(W.drV[k],W.dr[k],5,dt);LOOSE['dw'+k].position.z=DRW(k)[2]+.40*W.drV[k];}
 W.wlV+=Math.max(-.02*dt,Math.min(.02*dt,W.wl-W.wlV));U.WL.value=W.wlV+.006*Math.sin(t*.7);
 W.dayV=damp(W.dayV,W.day,.35,dt);const D=W.dayV,m=W.moon*(1-ss(0,.7,D));c3(U.kM,m*.86,m*.95,m*1.1);const a=.62*ss(0,1,D),s=ss(.35,1,D);c3(U.kD,a*.80,a*.86,a*.94);c3(U.kDs,2.3*s,1.62*s,1.02*s);U.fogK.value=lerp(.013,.009,D);
 for(let i=0;i<6;i++){const f=1+.035*Math.sin(t*9.1+i*2)*Math.sin(t*3.3+i);W.lkV[i]=damp(W.lkV[i],W.lk[i],3,dt);const l=W.lkV[i]*f*(1-.35*D);U.LK.value[i]=l;if(SHADE[LN8[i]])c3(SHADE[LN8[i]],6*l,4.0*l,1.9*l);if(CHIM[LN8[i]])c3(CHIM[LN8[i]],.12*l,.065*l,.02*l);}
 c3(U.kL,1.30,.90,.52);c3(GLOW,.42,.27,.125);}
