// small helpers, saved options
export const $=i=>document.getElementById(i),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),hyp=Math.hypot,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const store={get(k,d){try{return JSON.parse(localStorage.getItem('kyh-'+k))??d;}catch{return d;}},set(k,v){try{localStorage.setItem('kyh-'+k,JSON.stringify(v));}catch{}},del(k){try{localStorage.removeItem('kyh-'+k);}catch{}}};
export const PHONE=window.__touch??matchMedia('(pointer:coarse)').matches;
export const opt=Object.assign({look:1,bright:1,vol:1,mus:.9,sfx:1,flash:true,hq:PHONE?1:2,lv:1},store.get('opt',{}));
export const saveOpt=()=>store.set('opt',opt);
// the canal's middle line: s metres round from the station. Same sums as build/world.py
const A=9,D=4.5,RC=4.5;export const LEN=4*A+2*Math.PI*RC;
export function path(s){s=((s%LEN)+LEN)%LEN;const c=Math.PI*RC;if(s<2*A)return[-A+s,D,0];s-=2*A;if(s<c){const a=s/RC;return[A+RC*Math.sin(a),RC*Math.cos(a),a];}s-=c;if(s<2*A)return[A-s,-D,Math.PI];const a=(s-2*A)/RC;return[-A-RC*Math.sin(a),-RC*Math.cos(a),Math.PI+a];}
export function off(s,o,y=0){const[x,z,h]=path(s),dx=Math.cos(h),dz=-Math.sin(h);return[x-dz*o,y,z+dx*o];}
