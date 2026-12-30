// The oyster camp: where the loose things sit, the doors, the lamps, the moon and the morning
import {THREE,scene,cam,U,LOOSE,FX,SHADE,GLOW,CHIM,LN8} from './gfx.js';
import {DK,IB,IF,ID,CB,CF,CP,CD,CN,CPD,FB,FF,FD,NOTEP,KNIFE,CAN,RADIO,SHF,CALP,SILL,deck,roomAt,inBoat,inShed} from './place.js';import {ground} from '../nav.js';import {damp,lerp,ss} from '../util.js';
const H=Math.PI/2;
// each door: hinge, closed turn, which way it swings, the opening for the walk map
export const DOOR={i:[[IB[1],IF,ID[0]+.01],-H,-1.6,[IB[1]-.2,ID[0],IB[1]+.2,ID[1]]],c:[[CB[1],CF,CD[0]+.01],-H,-1.62,[CB[1]-.2,CD[0],CB[1]+.2,CD[1]]],n:[[CN[0]+.01,CF,CB[2]],0,-1.6,[CN[0],CB[2]-.2,CN[1],CB[2]+.2]],b:[[CP,CF,CPD[0]+.01],-H,-1.5,[CP-.2,CPD[0],CP+.2,CPD[1]]],f:[[FD[0]+.01,FF,FB[3]],0,1.6,[FD[0],FB[3]-.2,FD[1],FB[3]+.2]]};
export const W={d:Object.fromEntries(Object.keys(DOOR).map(k=>[k,{v:0,to:0}])),lk:[0,0,0,0,0,0],lkV:[0,0,0,0,0,0],moon:.30,day:0,dayV:0,fog:.022};
export const SPOT={note:[NOTEP,.35],can:[CAN,.4],gloves:[[-4.98,SHF[1]+.004,-22.10],1.9],thanks:[[-4.70,SHF[1]+.006,-22.10],.12,-H],celeste:[[-4.20,SHF[1]+.006,-22.08],-.16,-H],cal:[[CALP[0],CALP[1]+.002,CALP[2]],.10,-H],
 knife:[KNIFE,.7],bucket:[[-5.62,IF,16.62],.4],bshell:[[-5.62,IF,16.62],.4],mic:[[RADIO[0]+.07,RADIO[1]+.02,RADIO[2]+.30],.5,-H],wplank:[[-6.4,DK+.024,-20.52],.02]};
export function put(k,a,ry=0,rx=0,rz=0){const o=LOOSE[k];o.position.set(...a);o.rotation.set(rx,ry,rz,'YXZ');o.visible=true;return o;}
export const PLKP=[10.05,DK+.024,-19.97];
export function build(){for(const k in LOOSE)scene.add(LOOSE[k]);reset();}
export function reset(){for(const k in LOOSE)LOOSE[k].visible=false;for(const k in SPOT)put(k,...SPOT[k]);LOOSE.bshell.visible=false;for(const k in DOOR){W.d[k].v=W.d[k].to=0;put('door'+k,DOOR[k][0],DOOR[k][1]);}W.d.b.v=W.d.b.to=.8;deck.laid=false;W.lk=[1,0,0,0,1,0];W.day=W.dayV=0;W.lkV=[...W.lk];}
export const hgt=(x,z)=>deck(x,z)??ground(x,z);
export function surf(x,z){return deck(x,z)!==null?'wood':ground(x,z)>.3&&z>11?'grav':'mud';}
const c3=(u,r,g,b)=>u.value.set(r,g,b);
export function tick(dt,t){for(const k in DOOR){const d=W.d[k];d.v=damp(d.v,d.to,3,dt);LOOSE['door'+k].rotation.y=DOOR[k][1]+DOOR[k][2]*d.v;}
 W.dayV=damp(W.dayV,W.day,.35,dt);const D=W.dayV,m=W.moon*(1-ss(0,.7,D));c3(U.kM,m,m,m);const a=.62*ss(0,1,D),s=ss(.35,1,D);c3(U.kD,a*.80,a*.84,a*.92);c3(U.kDs,2.1*s,1.28*s,.72*s);U.fogK.value=lerp(.022,.013,D);
 for(let i=0;i<6;i++){const f=1+.035*Math.sin(t*9.1+i*2)*Math.sin(t*3.3+i);W.lkV[i]=damp(W.lkV[i],W.lk[i],3,dt);const l=W.lkV[i]*f*(1-.35*D);U.LK.value[i]=l;c3(SHADE[LN8[i]],6*l,4.0*l,1.9*l);c3(CHIM[LN8[i]],.12*l,.065*l,.02*l);}
 c3(U.kL,1.30,.90,.52);c3(GLOW,.42,.27,.125);}
