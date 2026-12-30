// the lie of the hollow, the same numbers the models were built with (b11/place.py). s metres into the bore from the near mouth, l to the right of the way in
import {ground} from '../nav.js';
export const A=[-19,27],RD=48,TE=.917,TL=RD*TE,HW=2.3,SPR=1.75,CRN=4.15;
export const cen=(s,o=[])=>{if(s<=0){o[0]=A[0];o[1]=A[1]-s;o[2]=0;o[3]=-1;}else if(s>=TL){const h=Math.sin(TE),k=-Math.cos(TE);o[0]=A[0]+RD-RD*Math.cos(TE)+h*(s-TL);o[1]=A[1]-RD*Math.sin(TE)+k*(s-TL);o[2]=h;o[3]=k;}else{const t=s/RD;o[0]=A[0]+RD-RD*Math.cos(t);o[1]=A[1]-RD*Math.sin(t);o[2]=Math.sin(t);o[3]=-Math.cos(t);}return o;};
export const off=(s,l,o=[])=>{cen(s,o);const x=o[0]-o[3]*l,z=o[1]+o[2]*l;o[0]=x;o[1]=z;return o;};
export const FAR=cen(TL).slice(0,2),FARH=cen(TL).slice(2);
export const sl=(x,z,o=[])=>{if(z>A[1]){o[0]=A[1]-z;o[1]=x-A[0];return o;}const a=Math.atan2(A[1]-z,A[0]+RD-x);if(a>TE){const dx=x-FAR[0],dz=z-FAR[1];o[0]=TL+dx*FARH[0]+dz*FARH[1];o[1]=-dx*FARH[1]+dz*FARH[0];return o;}o[0]=a*RD;o[1]=RD-Math.hypot(A[0]+RD-x,z-A[1]);return o;};
export const HOU=[8.2,16.8,-37.2,-31.6],HF=.62,HE=HF+2.62,PZ=-29.5,PART=12.75,DOOR=[10,10.92],DIN=[-33.4,-32.5],BR=[10.46,-22.2,-25.4],STAND=[6.0,-11.5],TRUCKS=22.5,TRUCKL=.72;
export const BELL=[34,-2.3],MBOX=[9,2.3],CRAD=[-17.2,38.4],SHELF=[8.62,-33.42],NAIL=[11.35,-31.75],CPL=[15.35,-33.55],TBL=[9.35,-32.4],FRAMES=[[10.55,1.62],[11.08,1.50],[11.60,1.64],[12.16,1.52]];
export const CRUNCH=[[5.5,.4,.8,'glass'],[12.8,-.35,.7,'cans'],[17.4,.9,.75,'glass'],[29,.55,.8,'cans'],[33,-.1,.6,'glass'],[39.2,.8,.8,'glass']];
export const LAMP=[11.6,HE-.52,-30.5],TM=[(A[0]+FAR[0])/2,(A[1]+FAR[1])/2];{}const c_=Math.hypot(FAR[0]-A[0],FAR[1]-A[1]);export const CN=[(FAR[0]-A[0])/c_,(FAR[1]-A[1])/c_],CT=[-CN[1],CN[0]],TOP=13;
export const ROADN=[[-19,27],[-19,36],[-16.4,46],[-10,60]],ROADF=[FAR,[5.4,-15.2],[11.6,-18.7],[19,-20.4],[28,-20.2],[40,-17.5],[60,-14]],CRN_=[[-20.55,27],[-21,31.5],[-24.2,37],[-33,43.5],[-60,50]],CRF=[[FAR[0]-1.55*.608,FAR[1]-1.55*.794],[3.4,-17.6],[8.6,-22.4],[13.5,-24],[20.5,-24.3],[30,-25.2],[44,-29],[60,-35]];
const bx=(b,x,z,p=0)=>x>b[0]-p&&x<b[1]+p&&z>b[2]-p&&z<b[3]+p;export const inb=bx;
export const T_=[];// in the bore: 3. the front room 1, the bedroom 2, the porch 4
export const roomAt=(x,z)=>{if(bx(HOU,x,z))return x<PART?1:2;sl(x,z,T_);if(T_[0]>-.2&&T_[0]<TL+.2&&Math.abs(T_[1])<2.7)return 3;return bx([HOU[0],HOU[1],HOU[3],PZ],x,z)?4:0;};
export function segd(P,x,z){let b=1e9;for(let i=1;i<P.length;i++){const[a,c]=P[i-1],[d,e]=P[i],t=Math.max(0,Math.min(1,((x-a)*(d-a)+(z-c)*(e-c))/((d-a)**2+(e-c)**2)));b=Math.min(b,Math.hypot(x-a-(d-a)*t,z-c-(e-c)*t));}return b;}
// the ground plan already knows the floors, the steps and the bridge
export const wet=(x,z)=>{const r=roomAt(x,z);if(r===3)return T_[1]<-.92;if(r)return false;if(Math.abs(x-BR[0])<.62&&z<BR[1]+.1&&z>BR[2]-.1)return false;return Math.min(segd(CRN_,x,z),segd(CRF,x,z))<.85;};
