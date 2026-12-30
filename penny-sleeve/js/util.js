export const $=i=>document.getElementById(i),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const store={get(k,d){try{return JSON.parse(localStorage.getItem('pss-'+k))??d;}catch{return d;}},set(k,v){try{localStorage.setItem('pss-'+k,typeof v==='string'?v:JSON.stringify(v));}catch{}},del(k){try{localStorage.removeItem('pss-'+k);}catch{}}};
export const PHONE=window.__touch??matchMedia('(pointer:coarse)').matches;
export const opt=Object.assign({look:1,sfx:.8,music:.4,way:true,hq:PHONE?0:1},store.get('opt',{}));
export const saveOpt=()=>store.set('opt',opt);
