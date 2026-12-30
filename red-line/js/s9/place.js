// the lie of the island, the same numbers the models were built with. y = 0 is dead low water; the tide itself moves
import {ground} from '../nav.js';
export const OB=[-15.6,-11,3,12],OF=1.72,OP=7.5,OPX=-8.7,OD1=[9.35,10.27],OD2=[4.35,5.27],OPD=[-13,-12.1],SG=[6.55,7.75],NB=[10.2,14.8,-4.6,.9],NF=1.62,NPX=8.2,ND=[-2.3,-1.38],NG=[-2.42,-1.22],CB=[.4,8.2,-42.2,-37.2],CF=1.45,CPZ=-35.5,CPX=[1.2,6.2],CD=[3,3.92],CG=[2.86,4.06],SB=[-9.2,-6,-12.6,-9.2],SF=1.12,SD=[-11.4,-10.45],DK=.62;
export const WK=[[-1.75,-.45,-21.7,-10.6],[-1.75,4.35,-23,-21.7],[3.05,4.35,-34.4,-23]];
export const TRUCK=[3.5,32.6],MAIL=[.35,28.4],PUMP=[1.2,2.6],TUB=[2.25,2.75],LINE=[10.1,3.4,10.2],GRAVE=[-13.5,-39.5],BED=[-14.45,4.85],NBED=[13.75,-3.05],NAIL=[12.1,NF+1.62,-4.54],OLA=[-10.15,1.69,8.95],CAB=[5.35,-41.83],DESK=[1.35,-38.1],CUP=[-13.47,0,-40.3];
export const LAMP=[[-10.58,2.56,8.02],[-15.25,2.65,3.72],[12.62,2.632,.18],[1.9,2.371,-37.9],[-6.42,2.74,-11.1],[-13.08,2.732,8.57]];// porch, bedroom, next door, cottage, shed, table
export const rx=z=>2.4+1.3*Math.sin((z-14)*.11)*Math.min(1,Math.max(0,(z-12)/10));
const bx=(b,x,z,p=0)=>x>b[0]-p&&x<b[1]+p&&z>b[2]-p&&z<b[3]+p;export const inb=bx;
// 1 Miss Ola's front room, 2 her bedroom, 3 next door, 4 the cottage, 5 the net shed
export const roomAt=(x,z)=>bx(OB,x,z)?(z>OP?1:2):bx(NB,x,z)?3:bx(CB,x,z)?4:bx(SB,x,z)?5:0;
export const onPorch=(x,z)=>x>OB[1]&&x<OPX+.05&&z>OB[2]&&z<OB[3];
export const onWalk=(x,z)=>WK.some(b=>bx(b,x,z,.06));
const ramp=(t,a,b)=>a+(b-a)*Math.min(1,Math.max(0,t));
export function deck(x,z){const r=roomAt(x,z);if(r===1||r===2)return OF;if(r===3)return NF;if(r===4)return CF;if(r===5)return SF;if(onPorch(x,z))return OF-.04;if(x>OPX&&x<OPX+.95&&z>SG[0]&&z<SG[1])return ramp((x-OPX)/.9,OF-.04,ground(-7.7,7.15));if(x>=NPX-.05&&x<=NB[0]&&z>NB[2]&&z<NB[3])return NF-.04;if(x<NPX&&x>NPX-.95&&z>NG[0]&&z<NG[1])return ramp((NPX-x)/.9,NF-.04,ground(7.2,-1.8));
 if(x>CPX[0]&&x<CPX[1]&&z>=CB[3]&&z<CPZ+.05)return CF-.04;if(z>=CPZ&&z<CPZ+.7&&x>CG[0]&&x<CG[1])return ramp((z-CPZ)/.64,CF-.04,DK);if(z>=CPZ+.6&&z<-34.3&&x>CG[0]&&x<4.41)return DK;if(x>=SB[1]&&x<SB[1]+.6&&z>SD[0]&&z<SD[1])return ramp((x-SB[1])/.55,SF,ground(-5.4,-10.9));if(onWalk(x,z))return DK;return null;}
