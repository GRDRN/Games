// the Halcyon and the hotel it was cut into, the same numbers the models were built with (b12/place.py)
import {ground} from '../nav.js';
export const SX=9,SZ1=9,SF=1,BY=7.6,HF=4.2,HC=7.3,GHOST=[0,3.4],SDOOR=[5.95,6.95],BOARD=[8.9,4.4],SDR=[-2.25,-1.25],SBD=[-13.2,-12.25],PANEL=[0,-12.32],PDR=[.6,1.6];
export const LX=4.82,CZ=[-22.2,-20],WZ=[-29.6,-22.35],WD=[[-8.3,-7.2],[2.5,3.6]],LD=[6.5,7.5],WST0=[-10.1,-25.5],WST1=[4.35,-27.7],BKT=[-10.05,-21.55],TAB=[-1.4,-21.85],SHELF=[9.18,-26.2],TUB=[6.9,-28.9],SILL=[9.2,-21.1],STOVE=[-2.75,-25.9];
export const COTN=[-9.4,-7.5,-5.6,-3.7,-1.8,.1,2.0],COTS=[-9.7,-5.6,-3.7,-1.8,.1];
export const BR_=[[-12.2,7.6],[-13.45,7.95],[-14.7,8.3],[-15.95,8.65],[-17.2,9.0]],PST=[-14,-19.6],SS=[-2.7,-12.0],TRK=[12.6,12.9];
// lamps: x y z and the room each is in. 0 alley, 1 stage and house, 2 passage, 3 corridor, 4 ward, 5 laundry, 6 side stair
export const NOWH=[[0,SF+1.73,3.4,1]],NOWD=[[9.62,3.95,6.45,0],[-9.75,3.25,-3,2],[9.55,8.9,-12.9,6],[13.35,7.38,13.35,0],[11.6,8,-38,0]],
 WARDH=[[-7.5,5.82,-29.45,4],[-2.75,5.82,-29.45,4],[1,5.82,-29.45,4],[-6.6,5.82,-22.5,4],[-2.75,5.82,-22.5,4],[1.05,5.82,-22.5,4],[-6,5.82,-20.15,3],[4.6,5.82,-20.15,3],[5.8,5.82,-22.5,5],[-1.82,5.32,-21.85,3]],WARDD=[[-2.75,4.62,-25.65,4],[8.25,4.44,-23.2,5]];
export const roomAt=(x,z)=>{if(z<-20)return x>9.6?0:z>-22.28?3:x<LX?4:5;if(x<-9.02&&z<2.3)return 2;if(x>8.72&&x<10.42&&z<-.95&&z>-13.5)return 6;return x>9.05?0:1;};
export const hgt=(x,z)=>{const r=roomAt(x,z);if(r===2)return z>PST[0]?SF:z<PST[1]?HF:Math.min(HF,SF+(PST[0]-z)/(PST[0]-PST[1])*(HF-SF)+.10);if(r>2&&r<6)return HF;if(r===6)return z>SS[0]?0:z<SS[1]?BY:Math.min(BY,(SS[0]-z)/(SS[0]-SS[1])*BY+.10);if(r===1){if(z>-1)return SF;let y=BY;for(const[a,b]of BR_)if(z<a)y=b;return y;}if(z>5.7&&z<7.2&&x<11.3)return x<9.92?SF:Math.max(0,SF-(x-9.92)/.3*.2-.05);return ground(x,z);};
export const surf=(x,z)=>{const r=roomAt(x,z);return r===0?'stone':'wood';};
