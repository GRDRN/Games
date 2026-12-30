// the lie of the Penrod place, the same numbers the models were built with (b15/place.py). x east, -z north toward the bluff
import {ground} from '../nav.js';
export const LF=.50,UF=3.28,EV=4.63,RG=7.05,PZ=4.95,FD=[-.49,.49],BD=[.22,1.14],AD=[1.45,2.35],ED=[-.46,.46],LD=[-2.74,-1.98],STX=[-1.50,-.66],STZ=[.62,-2.0];
export const CLK=[-1.32,1.02],CHU=[-.28,-2.50],TAB=[-4.35,.10,1.02,2.55],BAR=[-2.12,-2.42],DSK=[4.70,2.28],BEDB=[6.35,-1.95],BEDL=[-5.55,-.95],LBZ=2.20,MANT=[-7.02,LF+1.58,0],FLU=[7.0,LF+1.0,0],NOTE=[.72,LF+1.52,3.11];
export const TRUCK=[3.4,27],GATE=[0,14.6],STONE=[-1,-33.2],TREE=[2.3,-35.2],RW=7,WY=-3.2,TOP=[-6.5,7.5,-35.6,-28.4];
export const RIV=[[-64,-50],[-30,-51],[-6,-53],[20,-50],[64,-54]];
export const PATHS=[[[3.4,40],[3.4,27],[.6,20],[0,14.6],[0,6.2]],[[.7,-3.6],[1.8,-9.5],[-2.8,-17],[3.6,-24],[-.6,-31.6]],[[.7,-4],[-4.6,-6.4],[-10.4,-4]]];
export const WIN=[[-4.9,2.82,-1],[-4.9,-2.82,1],[4.7,2.82,-1],[4.7,-2.82,1]];
// two fires and four candles of one night in 1818
export const LAMP=[[-7.20,1.0,.10],[7.18,.96,.06],[-4.35,1.566,.12],[1.36,2.10,-1.35],[4.30,1.546,2.28],[-4.28,4.09,-1.62]],WICK=[[-4.35,1.545,.12],[1.36,2.083,-1.35],[4.30,1.529,2.28],[-4.28,4.073,-1.62]];
export const UP={v:0};                                                    // 1 while you are in the loft
const bx=(b,x,z,p=0)=>x>b[0]-p&&x<b[1]+p&&z>b[2]-p&&z<b[3]+p;export const inb=bx,HOUSE=[-7.6,7.6,-3,3];
// 1 the west room, 2 the hall, 3 the father's room, 4 the loft, 0 out of doors
export const roomAt=(x,z)=>UP.v?4:!bx(HOUSE,x,z)?0:x<-1.65?1:x<1.65?2:3;
export function deck(x,z){if(UP.v)return UF;if(bx(HOUSE,x,z))return LF;if(Math.abs(x)<4&&z>=3&&z<PZ)return LF-.06;if(Math.abs(x)<.82&&z>=PZ&&z<PZ+.64)return z<PZ+.32?LF-.23:LF-.40;if(x>BD[0]-.15&&x<BD[1]+.15&&z<=-3&&z>-3.75)return LF-.22;return null;}
export const hgt=(x,z)=>deck(x,z)??ground(x,z);
export function segd(P,x,z){let b=1e9;for(let i=1;i<P.length;i++){const[a,c]=P[i-1],[d,e]=P[i],t=Math.max(0,Math.min(1,((x-a)*(d-a)+(z-c)*(e-c))/((d-a)**2+(e-c)**2)));b=Math.min(b,Math.hypot(x-a-(d-a)*t,z-c-(e-c)*t));}return b;}
export const surf=(x,z)=>{const d=deck(x,z);return d===null?(z<-14||z>16?'leaf':'grav'):Math.abs(d-LF)<.07||UP.v?'wood':'stone';};
