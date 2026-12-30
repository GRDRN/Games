// the shape of the line, the same numbers the models were built with
export const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
export const cx=z=>8*sm(-18,-92,z);
export const tan=z=>{const d=(cx(z-.2)-cx(z+.2))/.4,l=Math.hypot(d,1);return[d/l,-1/l];};
// a point s metres to the right of the middle, walking up the line
export const onl=(z,s=0,y=0)=>{const t=tan(z);return[cx(z)-t[1]*s,y,z+t[0]*s];};
export const TOP=.075,PZ=[-28,-60,-96],SHED=[-7.4,-5.0],SF=.10,HK=[10.5,1.862,-109.45],TRUCK=[11.6,10.3];
export const DOOR=[SHED[0]+1.7,SF,SHED[1]+1.45],LOCK=[SHED[0]+.35,SF,SHED[1]-2.3+.30];
