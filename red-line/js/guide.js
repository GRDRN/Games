// what to do next, after ten seconds on the same thing: the ring, the arrow, and the way there along the floor
import {$,opt,hyp} from './util.js';import {makeHint} from './hint.js';import {P,G} from './ctl.js';
export const H=makeHint({root:$('hud'),z:0});let M=null,nav=null,step='',pt=0,L=[],F=[],tk='',ar=0,E=[0,0,0],ca=0;
export async function start(GX,at){M=new GX.THREE.Matrix4();nav=at==='orpheum'?await import('./s6/nav.js'):await import('./nav.js');}
let W=[],ft=0;
function plan(ST,t){W=P.at||ST.S.sit?[]:nav.way(P.x,P.z,t[0],t[2]);}
// from your feet to the next corner; a corner is dropped once you are there or can see past it
function lay(ST){L=[];F=[];ar=0;const x=P.x,z=P.z,gy=(x,z)=>{try{return ST.under(x,z)??P.y??0;}catch{return P.y||0;}};while(W.length>1&&(hyp(W[0][0]-x,W[0][1]-z)<.5||nav.sees(x,z,W[1][0],W[1][1],.17)))W.shift();if(!W.length)return;ar=W.length>1;const q=W[0];L=[[q[0],gy(...q)+.9,q[1]]];
 const d=hyp(q[0]-x,q[1]-z),k=Math.max(2,Math.ceil(d/.4));if(d<.9)return;for(let i=0;i<=k;i++){const u=i/k,s=u*d;if(s<.8||s>9)continue;const a=x+(q[0]-x)*u,b=z+(q[1]-z)*u;F.push([a,gy(a,b)+.03,b]);}}
// getting nearer is getting somewhere: the ten seconds start over. A ring you are already walking up to, in plain sight and close by, goes away; the way round a corner or to something far off in the dark stays
let bk='',bd=1e9,bt=0;
function nearer(dt,ST,c){if((bt-=dt)>0)return;bt=.4;const t=ST.where();if(!Array.isArray(t))return;const k=ST.S.step+t.map(v=>Math.round(v)),d=hyp(t[0]-c.x,t[2]-c.z);if(k!==bk){bk=k;bd=d;return;}if(d>bd-2.5)return;bd=d;const u=Math.max(0,1-1.3/Math.max(d,.1)),x=P.x+(t[0]-P.x)*u,z=P.z+(t[2]-P.z)*u;if(!H.shown||H.mode==='ring'&&d<12&&nav.sees(P.x,P.z,x,z,.05))H.progress();}
export function tick(dt,ST,GX){if(!M)return;const S=ST.S,on=S.mode==='play'&&G.on&&!S.reading&&!S.got&&!S.pk&&!S.sw&&!S.pp&&$('paper').hidden;H.on=opt.way!==false;if(S.step!==step){step=S.step;H.reset();pt=0;}
 const c=GX.cam;M.multiplyMatrices(c.projectionMatrix,M.copy(c.matrixWorld).invert());E=[c.position.x,c.position.y,c.position.z];let t=null;if(on&&H.on)nearer(dt,ST,c.position);
 if(on&&H.on&&H.t+dt>=10){t=ST.where();if(!t){const h=ST.dbg.hot;if(h?.any&&h.L)t=G.touch?$('bUse'):$('prompt');}}
 if(Array.isArray(t)){const k=t.map(v=>Math.round(v)).join();if((pt-=dt)<0||k!==tk&&pt<(ca>12?4.4:1)){pt=ca>12?5:1.2;tk=k;const a=performance.now();plan(ST,t);ca=performance.now()-a;ft=0;}if((ft-=dt)<0){ft=.12;lay(ST);}}else{L=[];F=[];W=[];tk='';}
 H.tick(dt,{key:$('obj').textContent||(on&&ST.where()?S.step:''),target:t,pause:!on,matrix:M.elements,from:E,way:L,around:ar,floor:F});}
