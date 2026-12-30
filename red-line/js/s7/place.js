// the lie of the land, the same numbers the models were built with
export const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
export const LX=[-42,-28,-14,0,14,28,42];
export const JB=[-24.6,-17.4,4.8,10.4],JF=.42,SB=[17,25,-11.8,-3.8],SF=.20,SP=-8.1,EB=[-22.8,-19.2,-36.8,-30.6],EF=.50;
export const JD=[-21.5,-20.55],SD=[20.5,21.5],PD=[22.6,23.5],ED=[-21.45,-20.55];
export const TRUCK=[2,17.4],SIGN=[-3.35,3.45],GY=[3.6,-10.6,10.4,-3.9],BOARD=[5.6,-6.4],DESK=[18.15,-10.35],LATHE=[20.98,1.045,-10.75],TABLE=[-21.95,-33.65],GT=[-17.5,2.14,7.65],MA=[18.73,1.40,-6.92];
export const YARDS=[[JB[0]-2.2,JB[1]+2.2,2,JB[3]+1.6],[SB[0]-1.6,SB[1]+1.6,SB[2]-1.4,-2],[EB[0]-2.6,EB[1]+2.6,EB[2]-2.4,-27.5],[GY[0]-.4,GY[2]+.4,GY[1]-.4,GY[3]+.6]];
export const near=v=>{let b=99;for(const l of LX)b=Math.min(b,Math.abs(v-l));return b;};
export const snap=v=>{let b=99,r=0;for(const l of LX)if(Math.abs(v-l)<b){b=Math.abs(v-l);r=l;}return r;};
// where two roads cross: the gravel ones are wider
export const crossR=(X,Z)=>X===0&&Z===0?3.3:X===0||Z===0?2.5:1.75;
export const onCross=(x,z)=>{const X=snap(x),Z=snap(z);return Math.hypot(x-X,z-Z)<crossR(X,Z)?[X,Z]:null;};
const bx=(b,x,z,p=0)=>x>b[0]-p&&x<b[1]+p&&z>b[2]-p&&z<b[3]+p;
// 1 juke house, 2 store, 3 its back room, 4 Ezell's
export const roomAt=(x,z)=>bx(JB,x,z)?1:bx(SB,x,z)?(z>SP?2:3):bx(EB,x,z)?4:0;
export const porchAt=(x,z)=>bx([JB[0]+.6,JB[1]-.6,2.95,JB[2]],x,z,.02)?1:bx([SB[0]-.2,SB[1]+.2,SB[3],-1.05],x,z)?2:bx([EB[0],EB[1],EB[3],-29.05],x,z,.02)?4:0;
export const boxd=(b,x,z)=>Math.max(b[0]-x,x-b[1],b[2]-z,z-b[3]);
