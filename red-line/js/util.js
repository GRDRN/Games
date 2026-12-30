// small helpers, saved options
export const $=i=>document.getElementById(i),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),hyp=Math.hypot,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
export const store={get(k,d){try{return JSON.parse(localStorage.getItem('rline-'+k))??d;}catch{return d;}},set(k,v){try{localStorage.setItem('rline-'+k,JSON.stringify(v));}catch{}}};
export const PHONE=window.__touch??matchMedia('(pointer:coarse)').matches;
export const opt=Object.assign({look:1,bright:1,vol:1,mus:.8,sfx:1,flash:true,way:true,keep:false,hq:PHONE?1:2},store.get('opt',{}));
export const saveOpt=()=>store.set('opt',opt);
