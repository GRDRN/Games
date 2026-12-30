// (made from js/nav.js by b6/mk6.py) the ground plan made from the real geometry: pushing out of walls, ways to walk, how high the floor is
import {hyp,clamp} from '../util.js';
let N=null,D=null;const FL=[];export const gates={};export let lv=0;
// three plans, one for each floor; everything below works on the one that is chosen
export function floor(k){lv=k;N=FL[k].N;D=FL[k].D;}
export const on=(k,f)=>{const o=lv;floor(k);const r=f();floor(o);return r;};
export async function loadNav(f){const L=await(await fetch(f)).json();L.forEach((q,i)=>{q.b=Uint8Array.from(q.g,c=>+c);q.g=null;FL[i]={N:q,D:null};N=q;lv=i;field();FL[i].D=D;});floor(0);}
function field(){const{w,h,b,c}=N;D=new Float32Array(w*h).fill(1e3);const blk=new Uint8Array(b);for(const k in gates){const g=gates[k];if(!g[4]||g[5]!==lv)continue;for(let j=Math.max(0,(g[1]-N.z)/c|0);j<=(g[3]-N.z)/c&&j<h;j++)for(let i=Math.max(0,(g[0]-N.x)/c|0);i<=(g[2]-N.x)/c&&i<w;i++)blk[j*w+i]=1;}
 for(let i=0;i<w*h;i++)if(blk[i])D[i]=0;const s=1.4142;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=j*w+i;let v=D[o];if(i)v=Math.min(v,D[o-1]+1);if(j){v=Math.min(v,D[o-w]+1);if(i)v=Math.min(v,D[o-w-1]+s);if(i<w-1)v=Math.min(v,D[o-w+1]+s);}D[o]=v;}
 for(let j=h-1;j>=0;j--)for(let i=w-1;i>=0;i--){const o=j*w+i;let v=D[o];if(i<w-1)v=Math.min(v,D[o+1]+1);if(j<h-1){v=Math.min(v,D[o+w]+1);if(i<w-1)v=Math.min(v,D[o+w+1]+s);if(i)v=Math.min(v,D[o+w-1]+s);}D[o]=v;}for(let i=0;i<w*h;i++)D[i]=Math.max(0,D[i]-.5)*c;}
export function gate(k,box,shut,l=0){const g=gates[k]||=[...box,0,l];if(g[4]===(shut?1:0))return;g[4]=shut?1:0;on(l,()=>{field();FL[l].D=D;});}
export function dist(x,z){const{w,h,c}=N;let i=(x-N.x)/c-.5,j=(z-N.z)/c-.5;i=clamp(i,0,w-1.001);j=clamp(j,0,h-1.001);const a=i|0,b=j|0,u=i-a,v=j-b,o=b*w+a;return(D[o]*(1-u)+D[o+1]*u)*(1-v)+(D[o+w]*(1-u)+D[o+w+1]*u)*v;}
export function push(p,r){for(let k=0;k<4;k++){const d=dist(p.x,p.z);if(d>=r)return;const e=.06;let gx=dist(p.x+e,p.z)-dist(p.x-e,p.z),gz=dist(p.x,p.z+e)-dist(p.x,p.z-e);const l=hyp(gx,gz);if(l<1e-4){const q=free(p.x,p.z,r);if(q){p.x=q[0];p.z=q[1];}return;}p.x+=gx/l*(r-d)*.9;p.z+=gz/l*(r-d)*.9;}}
export function free(x,z,r=.2){const{w,h,c}=N;let bi=null,bd=1e9;for(let o=0;o<w*h;o++)if(D[o]>=r){const X=N.x+(o%w+.5)*c,Z=N.z+((o/w|0)+.5)*c,d=hyp(X-x,Z-z);if(d<bd){bd=d;bi=[X,Z];}}return bi;}
export function sees(ax,az,bx,bz,pad=0){const n=Math.ceil(hyp(bx-ax,bz-az)/.06);for(let i=1;i<n;i++){const t=i/n;if(dist(ax+(bx-ax)*t,az+(bz-az)*t)<=pad)return false;}return true;}
export function path(ax,az,bx,bz,r=.2){const{w,h,c}=N,A=free(ax,az,r),B=free(bx,bz,r);if(!A||!B)return[];const id=p=>((p[1]-N.z)/c|0)*w+((p[0]-N.x)/c|0),s=id(A),e=id(B),prev=new Int32Array(w*h).fill(-2),cost=new Float32Array(w*h).fill(1e9),bk=[];cost[e]=0;prev[e]=-1;const add=(o,k)=>{(bk[Math.round(k*4)]||=[]).push(o);};add(e,0);
 for(let b=0;b<bk.length;b++){const L=bk[b];if(!L)continue;for(let q=0;q<L.length;q++){const o=L[q];if(Math.round(cost[o]*4)!==b)continue;if(o===s){b=1e9;break;}const i=o%w,j=o/w|0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){if(!x&&!y)continue;const I=i+x,J=j+y,n=J*w+I;if(I<0||J<0||I>=w||J>=h||D[n]<r)continue;const k=cost[o]+(x&&y?1.414:1)*(1+Math.max(0,.36-D[n])*7);if(k<cost[n]-.05){cost[n]=k;prev[n]=o;add(n,k);}}}}
 if(prev[s]===-2)return[];const L=[];for(let o=s;o>=0;o=prev[o])L.push([N.x+(o%w+.5)*c,N.z+((o/w|0)+.5)*c]);const O=[];let k=0;while(k<L.length-1){let j=Math.min(L.length-1,k+30);while(j>k+1&&!sees(L[k][0],L[k][1],L[j][0],L[j][1],r*.92))j--;O.push(L[j]);k=j;}O.push([B[0],B[1]]);return O;}
// the way to a place for the pointer: through shut doors too, if there is no other
export function way(ax,az,bx,bz){let L=path(ax,az,bx,bz,.2);if(L.length)return L;const k0=D;const s=[];for(const k in gates){s.push([k,gates[k][4]]);gates[k][4]=0;}field();L=path(ax,az,bx,bz,.2);for(const[k,v]of s)gates[k][4]=v;D=k0;return L;}
