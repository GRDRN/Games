// the lie of the ridge top, the same numbers the models were built with (b10/place.py). y = 0 is the lot
import {ground} from '../nav.js';
export const TX=27,TZ=-5,TY=3,TF=15.7,TH=2.1,SX=1.35,LA=[1.42,.5],HOLE=[-1.05,1.40,.98,1.88],FF=[26.75,16.68,-5.30];
export const BOOTH=[-1.3,.9,9,11.2],SHOP=[8.2,14.2,3.6,8.8],SHF=.32,GEN=[-14.4,-11,4.2,7.6],GF=.16,SCOPES=[[-8,-7.05],[-2.4,-7.05],[4.6,-7.05]],TRUCK=[4.6,24],NOTE=[-.2,1.47,11.26],CAMP=[1,-40.5],KEPT=[1.05,-8.278,-43.55],KNIFE=[-4.6,-3.244,-20.465],BOX3=[-4.6,-20.3];
export const PANEL=[-13.05,1.61,4.42],PANEL2=[-12.30,1.61,4.42],LAMPW=[26.9,16.64,-6.965],DESK=[28.62,16.476,-6.28],COT=[25.4,16.2,-4.7],GATE=[TX-SX-.62,TY+.4,TZ+LA[0]-.48];
// the heads of the six banks of floodlights: two in the lot, two at the rail, two down the slope
export const LAMP=[[-6.4,5.89,14.6],[9.6,5.91,15.2],[-11.6,5.70,-6.6],[11.6,5.65,-6.6],[-5.4,.01,-20.6],[4.8,.62,-23.4]];
export const PATH=[[13.2,-5.2],[15.2,-9.5],[12.6,-13.6],[5,-16.2],[-2.2,-18.4],[-6.6,-22.4],[-3.6,-27],[3.6,-29.6],[8.2,-32.8],[6.4,-37],[2.2,-39.2]],PATHT=[[13,-3.4],[17.5,-2.6],[21,-3.4],[24.2,-3.6]];
const bx=(b,x,z,p=0)=>x>b[0]-p&&x<b[1]+p&&z>b[2]-p&&z<b[3]+p;export const inb=bx;
// 1 the shop, 2 the generator shed
export const roomAt=(x,z)=>bx(SHOP,x,z)?1:bx(GEN,x,z)?2:0;
export function deck(x,z){const r=roomAt(x,z);if(r===1)return SHF;if(r===2)return GF;if(x>8.76&&x<10.16&&z>=8.8&&z<9.46)return .19;return null;}
export const onSlope=z=>z<-11;
// where feet go on the tower, from the ground to the cab: points with the length walked so far
export const ST=(()=>{const R=(TF-TY-.5)/5,P=[[-2.75,0,LA[0]],[-SX-.1,.5,LA[0]]];for(let k=0;k<5;k++){const s=k%2?-1:1,y=.5+R*k,L=LA[k%2];P.push([-s*SX,y,L],[s*SX,y+R,L]);if(k<4)P.push([s*(SX+.38),y+R,L],[s*(SX+.38),y+R,LA[(k+1)%2]]);}P.push([SX+.40,TF-TY,LA[0]]);let l=0;return P.map((p,i)=>{const q=[TX+p[0],TY+p[1],TZ+p[2]];if(i){const a=P[i-1];l+=Math.hypot(p[0]-a[0],p[2]-a[2])+1e-4;}return[...q,l];});})();
export const STL=ST.at(-1)[3];
export function stairAt(s,o=[]){let i=1;while(i<ST.length-1&&ST[i][3]<s)i++;const a=ST[i-1],b=ST[i],l=b[3]-a[3],t=Math.min(1,Math.max(0,(s-a[3])/l));for(let k=0;k<3;k++)o[k]=a[k]+(b[k]-a[k])*t;const d=Math.hypot(b[0]-a[0],b[2]-a[2])||1;o[3]=(b[0]-a[0])/d;o[4]=(b[2]-a[2])/d;return o;}
// inside the cab: what you can't walk through, from the tower's middle
const CB=[[-1.05,1.42,.93,1.93],[-.62,.12,-.67,.07],[-1.80,-1.30,-1.70,-1.20],[-2,-1.22,-.65,1.25],[1.26,2,-1.6,-.96],[.80,1.20,-.95,-.55]];
export function cabPush(p,r=.20){const q=TH-.12-r;let x=p.x-TX,z=p.z-TZ;x=Math.min(q,Math.max(-q,x));z=Math.min(q,Math.max(-q,z));for(let n=0;n<3;n++)for(const b of CB){const cx=Math.min(b[1],Math.max(b[0],x)),cz=Math.min(b[3],Math.max(b[2],z)),dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d>1e-4){if(d<r){x=cx+dx/d*r;z=cz+dz/d*r;}}else{const e=[x-b[0],b[1]-x,z-b[2],b[3]-z],k=e.indexOf(Math.min(...e));if(k===0)x=b[0]-r;else if(k===1)x=b[1]+r;else if(k===2)z=b[2]-r;else z=b[3]+r;}}x=Math.min(q,Math.max(-q,x));z=Math.min(q,Math.max(-q,z));p.x=TX+x;p.z=TZ+z;}
export function segd(P,x,z){let b=1e9;for(let i=1;i<P.length;i++){const[a,c]=P[i-1],[d,e]=P[i],t=Math.max(0,Math.min(1,((x-a)*(d-a)+(z-c)*(e-c))/((d-a)**2+(e-c)**2)));b=Math.min(b,Math.hypot(x-a-(d-a)*t,z-c-(e-c)*t));}return b;}
