// the lie of the camp, the same numbers the models were built with. The water is y = 0
export const DK=.95,IB=[-9.4,-5,13.2,17.6],IF=.80,ID=[14.9,15.85],SB=[-5,5,-7,2],SF=DK,CB=[-23,-15.2,-8.5,-.5],GX=-13.2,CF=1.07,CP=-19.7,CD=[-4.45,-3.5],CN=[-18.25,-17.25],CPD=[-6.6,-5.7],FB=[14,22,-36,-29],FF=1.07,FD=[17.55,18.45],FP=-27,BC=[-1.6,-22.9],BL=9.4,BW=3.1,BF=.72;
export const WK=[[-.8,.8,2,11.9],[-13.2,-5,-4.75,-3.2],[1.25,2.75,-19.2,-7],[5,18.8,-4.7,-3.2],[17.2,18.8,-27,-4.7],[2.75,17.2,-20.75,-19.2],[-18.55,-16.95,-19.2,-8.5],[-18.55,2.75,-20.75,-19.2]],GAP=[9.2,10.9],PLK=[-1.28,-.52,-21.75,-20.55];
export const TRUCK=[3.4,19.4],PUMP=[-3,13.6],HEAPS=[[-3.7,-.6],[7.6,14.2],[20.6,-28.15],[1,-23.25]];
export const LAMP=[[-4.38,2.85,14.55],[.2,3.05,-2.6],[-16.85,2.69,-5.6],[-14,2.79,-3.3],[-4.4,2.22,-22.85],[15.8,1.988,-33.02]];
export const SILL=[-4.98,1.785,16.75],NOTEP=[-2.926,1.72,13.802],KNIFE=[-3.95,1.81,1.35],MARK=[-22.948,2.09,-7.2],BK1=[-22.45,-7.25],BK2=[-22.45,-1.75],CAN=[-20.55,1.538,-7.9],RADIO=[-19.36,1.99,-2],SHF=[-4.6,1.52,-22.12],CALP=[16.24,1.838,-32.74],BOOT=[18.77,1.04,-28.72],SIT=[4.92,-3.95];
const bx=(b,x,z,p=0)=>x>b[0]-p&&x<b[1]+p&&z>b[2]-p&&z<b[3]+p;export const inb=bx;
const bw=x=>{const t=(x-BC[0])/BL+.5;return BW/2*(1-Math.max(0,(t-.45)/.55)**2.3*.985)*(1-.1*Math.max(0,.25-t)/.25);};
export const inBoat=(x,z,p=0)=>x>BC[0]-BL/2+.2-p&&x<BC[0]+BL/2-.5+p&&Math.abs(z-BC[1])<bw(x)-.04+p;
// 1 ice house, 2 camp, 3 the bunk room, 4 the far house, 5 the boat's own little house
export const roomAt=(x,z)=>bx(IB,x,z)?1:bx(CB,x,z)?(x>CP?2:3):bx(FB,x,z)?4:x>-5.95&&x<-3.55&&Math.abs(z+22.9)<1.08?5:0;
export const inShed=(x,z)=>bx(SB,x,z);
// planks and floors: how high, or null over open water
export function deck(x,z){if(bx(WK[5],x,z)&&x>GAP[0]&&x<GAP[1])return Math.abs(z+19.97)<.40&&deck.laid?DK+.045:null;const r=roomAt(x,z);if(r===1)return IF;if(r===2||r===3||bx([CB[1],GX,CB[2],CB[3]],x,z,.05))return CF-(x>CB[1]?.03:0);if(r===4)return FF;if(bx([FB[0],FB[1],FB[3],FP],x,z,.05))return FF-.05;if(bx(PLK,x,z)&&z>-21.7)return DK+.05;if(inBoat(x,z))return z>-22.02&&Math.abs(x+.9)<.36?BF+.30:BF;if(inShed(x,z))return SF;for(const b of WK)if(bx(b,x,z,.08))return DK;if(z>11.9&&z<12.3&&Math.abs(x)<.85)return DK-.17;return null;}
deck.laid=false;
