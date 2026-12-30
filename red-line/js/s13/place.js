// the lie of the hunt club's ground, the same numbers the models were built with (b13/place.py). x east, -z north toward the bluff
import {ground} from '../nav.js';
export const TRUCK=[8,31],FIRE=[1,19],LODGE=[-17,-9.4,-2.6,4],LF=.46,PORX=-7.1,DOOR_=[.25,1.22],HZ=.72,MANT=[-16.02,LF+1.46,HZ],DESK=[-10.05,LF+.76,2.75],PIN=[-14.9,LF+1.55,-2.44],PHOTO=[-15.6,LF+1.6,3.84],NOTE=[-9.22,LF+1.5,1.62],KNEE=[-7.24,.98,-2.38];
export const TENT=[12.2,19,-1.6,7.5],TBL=[15.6,2.5,.96,5.2],SEAT=[15.6,5.75],STRAKE=[24.9,-10.6],CRY=[3,-13],RW=5.2,WY=-1.35;
export const RIV=[[23,-62],[26.5,-36],[29.5,-20],[32.5,-6],[34,10],[31.5,28],[33,62]];
export const PATHS=[[[8,40],[8,27],[3.4,21.5],[1,19]],[[1,17],[-1.5,8],[-4.5,1.6],[-7,.72]],[[2.5,17.5],[9,11.5],[15.2,8.2]],[[16.5,-2.4],[20,-6.5],[24.2,-9.6]],[[23,-10.5],[14,-15.5],[4,-18.6],[-7.5,-20.6]],[[-5,.4],[-3.5,-6],[-1.5,-12],[-7.5,-20.6]]];
const BF=.6,ST=2.3,RUN=2.75,LEAN=.45,DEEP=6;export const BX=17,TOPS=[0,1,2,3,4,5].map(k=>BF+ST*k),SPAN=[0,[-10.4,4.6],[-8,5.6],[-8.4,8.2],[-3.4,8.4],[-5.6,6]],CLIMB=[-7.6,3.4,-6.4,6.6,-1.2];
export const zf=x=>-23-.0065*(x+1)**2+.55*Math.sin(x*.43+1.1)+.30*Math.sin(x*1.13),lip=(k,x)=>zf(x)-(k-1)*RUN-LEAN-.18*Math.sin(x*.7+k*2.1),back=(k,x)=>k<5?lip(k+1,x)+LEAN:lip(5,x)-DEEP;
export const DEN=[-1,back(5,-1)+1.75],T5=TOPS[5];
// where each climb starts and where it leaves you
export const CL=CLIMB.map((x,i)=>({x,z0:i?back(i,x)+.75:zf(x)+.95,z1:lip(i+1,x)-.95,k:i+1}));
export const LAMP=[[15.6,2.42,.2],[15.6,2.42,2.5],[15.6,2.42,4.9],[MANT[0]-.02,LF+1.705,HZ-.92],[DESK[0]-.1,LF+1.03,DESK[2]+.36],[-8.35,LF+2.02,1.75]];
const bx=(b,x,z,p=0)=>x>b[0]-p&&x<b[1]+p&&z>b[2]-p&&z<b[3]+p;export const inb=bx;
export const roomAt=(x,z)=>bx(LODGE,x,z)?1:0,inTent=(x,z,p=.6)=>bx(TENT,x,z,p);
// which step of the bluff: 0 on the ground
export const stepAt=(x,z)=>{if(Math.abs(x)>BX||z>lip(1,x)+.05)return 0;for(let k=1;k<6;k++)if(z>back(k,x)+.12)return k;return 5;};
export function deck(x,z){if(bx(LODGE,x,z))return LF;if(x>=LODGE[1]&&x<PORX&&z>LODGE[2]&&z<LODGE[3])return LF-.07;if(z>-.05&&z<1.5&&x>=PORX&&x<PORX+.66)return x<PORX+.32?LF-.24:LF-.41;const k=stepAt(x,z);return k?TOPS[k]+.03:null;}
export const hgt=(x,z)=>deck(x,z)??ground(x,z);
export function segd(P,x,z){let b=1e9;for(let i=1;i<P.length;i++){const[a,c]=P[i-1],[d,e]=P[i],t=Math.max(0,Math.min(1,((x-a)*(d-a)+(z-c)*(e-c))/((d-a)**2+(e-c)**2)));b=Math.min(b,Math.hypot(x-a-(d-a)*t,z-c-(e-c)*t));}return b;}
export const surf=(x,z)=>x<PORX+.66&&deck(x,z)!==null&&!stepAt(x,z)?'wood':stepAt(x,z)||Math.hypot(x-STRAKE[0],z-STRAKE[1])<3.4?'grav':'leaf';
