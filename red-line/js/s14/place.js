// Stiles Tabernacle, the same numbers the models were built with (b14/place.py)
import {ground} from '../nav.js';
export const SF=1.1,HX=12,HZ0=-.6,AP=.55,SX=8,SZ=-8,CZ=-5,ROWS=Array.from({length:18},(_,k)=>8.6+.95*k).filter((_,k)=>k!==8),AIS=.44,BR=19.3,BY=3.55;
export const MIC=[0,-1.35],DUB=[-2.5,-3.3],COT=[2.2,-4.3],SON=[4.2,-2.8],STAND=[-5.2,-1.5],HATCH=[-9.7,1.45],PLATE=[2.3,20.9],CORD=[11.86,9.75],HOOK=[-11.9,-2.4],SHELF=[11.8,-10.2],FBOX=[-11.86,20.6],DESK=[-9.4,18.42],CLK=[0,5.35],PLAT=[-1,1.3,-7.7,-6.55,SF+2.75],LAD=[1.62,-7.1],FLAT=-6.1;
export const VARCH=[-5.4,-3.2],DDR=[-5.2,-4.3],WDR=[9.2,10.05],SDOOR=[-4.4,-3.45],BDR=[18.45,19.35],E1=12.32,TRK=[16.1,8.6];
export const CX=60,CRW=[-5.6,5.6,-9.4,6.4],CYT=1.06,CHAT=[-4.6,5.2],KNOT=[3.1,-8.2];
// lamps: x y z and the room each is in. 0 alley, 1 hall, 2 stage, 3 vestibule, 4 dressing room, 5 washroom, 6 booth, 7 under the floor
export const LMPH=[[0,6.55,6.2,1],[-6.4,6.55,9.6,1],[6.4,6.55,9.6,1],[-8.6,2.93,12.3,1],[-3.4,2.93,16.7,1],[3.4,2.93,16.7,1],[8.6,2.93,12.3,1],[8.6,2.93,17.6,1],[0,2.93,20.6,1],[-4.7,4.75,-4.6,2],[0,6.4,-1.0,2],[-1.9,SF+2.5,-7.35,2],[10.1,SF+2.45,-3.2,3],[-10.2,SF+2.35,-4.4,4],[10.3,SF+2.15,-9.8,5],[-9.9,2.15,20,6],[12.94,SF+2.95,-3.925,0]],LMPN=[[12.94,SF+2.95,-3.925,0],[10.1,SF+2.45,-3.2,3]];
const dz=(SDOOR[0]+SDOOR[1])/2;
export const roomAt=(x,z)=>x>50?7:x>12.3?0:z>HZ0?(x<-8.1&&z>18.1?6:1):z<-8&&x>8?5:x>8.06?3:x<-8.06?4:2;
export const hgt=(x,z)=>{if(x>50)return ground(x,z);if(x<12.31){if(z<HZ0)return SF;const a=Math.abs(x);if(a<7.7&&z<AP)return SF;if(Math.abs(a-6.9)<.6&&z>=AP&&z<AP+1.68)return Math.max(0,SF-SF/6*((z-AP)/.28+.5));return 0;}if(Math.abs(z-dz)<.8){const a=x-E1;return a<.94?SF:Math.max(0,SF-.22*(1+(a-.94)/.29));}return 0;};
export const surf=(x,z)=>{const r=roomAt(x,z);return r===0||r===5||r===7?'stone':'wood';};
export const loud=r=>r===1||r===2; // where he can hear you
export const seat=(r,a)=>[r*Math.sin(a),CZ+r*Math.cos(a)];
