// the lie of the land, the same numbers the models were built with
export const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
export const cx=z=>-7*sm(-50,-74,z),ax=z=>9.2+.7*Math.sin(z*.24);
export const WL=-.62,FL=.55,ROOM=[6,11.4,-15.4,-11],PORCH=[4.15,6,-15.4,-11],LAMP=[9.52,1.615,-15.11],DOOR=[6,-13.35,-12.40],SDOOR=[4.2,-13.41,-12.34],WIN=[6.92,8.16,1.35,2.47];
export const DZ=[-1,2.6],TRUCK=[2.4,18.2],BED=[-7.6,-83.2],H1=[-6.2,-84.4],H2=[-9.2,-82.4],L1=[-29.3,-26.9],L2=[-45.6,-48],F0=-30.55,F1=-44.35,DECK=-.33,RX=1.12,RY=.72;
export const ST=[[1.9,-21.2],[.9,-57.4],[-9.2,-82.4]];
