// where they found the truck, the way down between the banks, and the dry place under the rock: the same numbers the models were built with (b16/place.py). x east, -z north
import {ground} from '../nav.js';
export const FL=-6.2,TRUCK=[3.6,24.6],POST=[1.75,18.3],TURN=[5.75,-27.3],SHELT=[-21.5,3.4,-39.2,-29.8];
export const P1=[[3.6,24],[1.6,21],[.35,17.5],[-.5,12],[-3.3,5],[.7,-2],[3.3,-9],[-.7,-15.5],[1.9,-22],[4.6,-27]],P2=[[4.6,-27],[3.4,-31.2],[.8,-34.25],[-13.6,-34.25],[-16.4,-33.6]],PATHS=[P1,P2],ROAD=[[-64,29.4],[-20,27.6],[4,26.6],[28,28],[64,31]];
export const AI=-34.25,SB=-36.35,SF=-32.15,SY2=FL+1.34,RX0=-10.35,RX1=-14.30,RZ=-36.55,RY=FL+1.52,HK=i=>RX0-.20-(RX0-RX1-.40)*i/15;
export const STOOL=[-16.7,-35.7],SLAMP=[-17.62,-36.25],TAB=[-17.25,-33.05],CHAIR=[-17.25,-32.15],VIS=[1.75,18.1],STUMP=[2.95,-16.9],TT=FL+.756;
export const LAMP=[[-1.4,-3.76,-34.25],[-5.4,-3.76,-34.25],[-9.4,-3.76,-34.25],[2.75,-4.475,-30.6],[-17.62,-5.63,-36.25],[-17.75,-5.194,-33.21]];
export const TAGS=[['b',-.95],['f',-1.55],['b',-2.75],['f',-3.35],['b',-4.75],['f',-5.2],['b',-6.6],['f',-7.05],['b',-8.55],['f',-8.95],['b',-9.42]];
export const hgt=ground;
export function segd(P,x,z){let b=1e9;for(let i=1;i<P.length;i++){const[a,c]=P[i-1],[d,e]=P[i],t=Math.max(0,Math.min(1,((x-a)*(d-a)+(z-c)*(e-c))/((d-a)**2+(e-c)**2)));b=Math.min(b,Math.hypot(x-a-(d-a)*t,z-c-(e-c)*t));}return b;}
export const boxd=(b,x,z)=>Math.max(b[0]-x,x-b[1],b[2]-z,z-b[3]),dry=(x,z)=>boxd(SHELT,x,z)<0;
export const surf=(x,z)=>segd(ROAD,x,z)<3?'grav':dry(x,z)?'mud':'leaf';
