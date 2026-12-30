// The ground of one hunting area, worked out once and then quick to ask about: the real hills, the banks beside every lane, ruts and puddles.
import {WAYS,CREEKLINES,HALF,DECKS,PENS,STANDS,height as hills,cover,creekD} from './valley.js?v=26';
import {rnd,noise,fbm,ss,lerp,clamp} from './util.js?v=26';
// ---- lanes. d is metres right (+) or left of the middle, s metres along it, a how far out, e the same counted from the edge of a two-track
const CG=8,near=new Map();export let LANES;const lanes=()=>{near.clear();LANES=WAYS.map((w,i)=>{let s=0;const P=w.P.map((p,k)=>{if(k)s+=Math.hypot(p[0]-w.P[k-1][0],p[1]-w.P[k-1][1]);return[p[0],p[1],s]});return{P,len:s,kind:w.kind,name:w.name,i}});
for(const w of LANES)for(let i=0;i<w.P.length-1;i++){const a=w.P[i],b=w.P[i+1];for(let x=Math.floor((Math.min(a[0],b[0])-28)/CG);x<=Math.floor((Math.max(a[0],b[0])+28)/CG);x++)for(let z=Math.floor((Math.min(a[1],b[1])-28)/CG);z<=Math.floor((Math.max(a[1],b[1])+28)/CG);z++){const k=x*4096+z;(near.get(k)||near.set(k,[]).get(k)).push(a[0],a[1],b[0]-a[0],b[1]-a[1],a[2],b[2]-a[2],w.i)}}};
const WIDE=2.3,out={d:99,s:0,a:99,e:99,w:0,gravel:0};
// the answer is one shared object: read it before asking again
export function lane(x,z){const L=near.get(Math.floor(x/CG)*4096+Math.floor(z/CG));out.d=out.a=out.e=99;out.s=0;out.gravel=0;if(!L)return out;let best=99;for(let i=0;i<L.length;i+=7){const u=L[i+2],v=L[i+3],px=x-L[i],pz=z-L[i+1],t=clamp((px*u+pz*v)/(u*u+v*v||1)),dx=px-u*t,dz=pz-v*t,g=LANES[L[i+6]].kind===0,D=Math.sqrt(dx*dx+dz*dz)-(g?WIDE:0);if(D<best){best=D;out.a=D+(g?WIDE:0);out.d=(u*dz-v*dx<0?-1:1)*out.a;out.s=L[i+4]+L[i+5]*t;out.w=L[i+6];out.gravel=g?1:0}}out.e=Math.max(0,best);return out}
export function at(w,s){const P=w.P;let i=0,j=P.length-2;while(i<j){const m=(i+j+1)>>1;if(P[m][2]<=s)i=m;else j=m-1}const a=P[i],b=P[i+1],l=b[2]-a[2]||1,t=clamp((s-a[2])/l),fx=(b[0]-a[0])/l,fz=(b[1]-a[1])/l;return{x:lerp(a[0],b[0],t),z:lerp(a[1],b[1],t),fx,fz,h:Math.atan2(fx,-fz)}}
// ---- the hills and what covers them, on a 2 m grid
const G=2,N=HALF*2/G+1,H=new Float32Array(N*N),F=['timber','cut','young','pines','field','swamp','creek','lane'],K=F.length,Q=new Uint8Array(N*N*K);let ready=false;
export function*lay(){for(let j=0;j<N;j++){for(let i=0;i<N;i++){const x=i*G-HALF,z=j*G-HALF,k=j*N+i,c=cover(x,z);H[k]=hills(x,z,c);for(let q=0;q<K;q++)Q[k*K+q]=clamp(c[F[q]])*255}if(j%6===5)yield}ready=true;puddles()}
const O={};export function cov(x,z){const i=clamp(Math.round((x+HALF)/G),0,N-1),j=clamp(Math.round((z+HALF)/G),0,N-1),k=(j*N+i)*K;for(let q=0;q<K;q++)O[F[q]]=Q[k+q]/255;return O}
function base(x,z){if(!ready)return hills(x,z);const u=clamp((x+HALF)/G,1,N-2.01),v=clamp((z+HALF)/G,1,N-2.01),i=Math.round(u),j=Math.round(v),a=u-i,b=v-j,x0=.5*(.5-a)**2,x1=.75-a*a,x2=.5*(.5+a)**2,y0=.5*(.5-b)**2,y1=.75-b*b,y2=.5*(.5+b)**2,k=j*N+i;
 return y0*(H[k-N-1]*x0+H[k-N]*x1+H[k-N+1]*x2)+y1*(H[k-1]*x0+H[k]*x1+H[k+1]*x2)+y2*(H[k+N-1]*x0+H[k+N]*x1+H[k+N+1]*x2)}
// level places: where trucks turn round, and the pens
let FLAT;const flats=()=>FLAT=[...DECKS.map(([x,z,r])=>[x,z,r+3]),...PENS.map(p=>[p[1],p[2],19])],flat=(x,z)=>{let k=1;for(const[a,b,r]of FLAT){const d=Math.hypot(x-a,z-b);if(d<r+8)k=Math.min(k,ss(r,r+8,d))}return k};
export const RUT=.80,RUTG=1.1;
export function bankAt(x,z){return ss(.38,.70,fbm(x*.055+2,z*.055))}
export function dry(x,z){let h=base(x,z);const L=lane(x,z),{d,s,a,e,gravel}=L;if(e>=26)return h;
 // the lane is worn below the woods beside it, deeper in some places than others
 if(e>2){const cd=creekD(x,z),k=cd<18?ss(7,18,cd):1;h+=((.10+1.15*bankAt(x,z)*(gravel?.7:1))*ss(2.1,4.4,e)*(1-ss(6.5,17,e))*k+(noise(x*1.6,z*1.6)-.5)*.10*ss(1.6,3.2,e))*flat(x,z)*(1-.88*graded(x,z))}
 if(gravel){if(a<4.4){const r=Math.abs(a-RUTG);h-=.035*(1-ss(.2,.7,r));h+=.05*(1-ss(0,3.6,a));h+=(noise(x*4,z*4)-.5)*.022}}
 else if(a<2.6){const side=d>0?3.7:0,wob=(noise(s*.23+L.w*7,side)-.5)*.16,r=Math.abs(a-RUT-wob),dep=.05+.055*noise(s*.31+L.w*7,side+5);h-=dep*(1-ss(.10,.42,r));h+=.02*ss(.25,.42,r)*(1-ss(.42,.75,r));h+=.03*(1-ss(0,.55,a));h+=(noise(x*5,z*5)-.5)*.035}
 return h}
// puddles stand in the ruts where a trail lies nearly level
export const PUD=[];const pn=new Map();
function puddles(){const R=rnd(31);for(const w of LANES){if(w.kind===0||w.len<40)continue;for(let s=10;s<w.len-10;s+=5+R()*8){const p=at(w,s);if(Math.abs(p.x)>HALF-10||Math.abs(p.z)>HALF-10)continue;const q=at(w,s+1.6),o=at(w,s-1.6),g=Math.abs(base(q.x,q.z)-base(o.x,o.z))/3.2;if(g>.055)continue;const side=R()<.5?-1:1,L=1.1+R()*1.6,wd=.30+R()*.16;PUD.push({w,s:s+R(),d:side*RUT+(R()-.5)*.1,L,wd});if(R()<.4)PUD.push({w,s:s+R()*2,d:-side*RUT,L:L*.7,wd:wd*.9})}}
 for(const p of PUD){const c=at(p.w,p.s);p.fx=c.fx;p.fz=c.fz;p.x=c.x-c.fz*p.d;p.z=c.z+c.fx*p.d;p.y=Math.min(...[-.8,-.3,0,.3,.8].map(k=>dry(p.x+c.fx*p.L*k,p.z+c.fz*p.L*k)))-.02;for(let i=Math.floor((p.x-4)/4);i<=Math.floor((p.x+4)/4);i++)for(let j=Math.floor((p.z-4)/4);j<=Math.floor((p.z+4)/4);j++){const k=i*4096+j;(pn.get(k)||pn.set(k,[]).get(k)).push(p)}}}
// how far out in a puddle: 0 middle, 1 edge
export const pud=(p,x,z)=>{const dx=x-p.x,dz=z-p.z,u=(dx*p.fx+dz*p.fz)/p.L,v=(-dx*p.fz+dz*p.fx)/p.wd;return u*u+v*v};
export const puds=(x,z)=>pn.get(Math.floor(x/4)*4096+Math.floor(z/4));
export function ground(x,z){let h=dry(x,z);const L=pn.size&&puds(x,z);if(L)for(const p of L){const q=pud(p,x,z);if(q<2.2)h=lerp(Math.min(h,p.y-.075*(1-q)+.02*(noise(x*4,z*4)-.5)),h,ss(1,2.2,q))}return h}
// ground kept open so a hunter can see his crossing: from each stand down to it, and a little each side of where the deer comes over
let LOOK;const looks=()=>LOOK=STANDS.map(s=>{const[a,b]=s.cross,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,l=Math.hypot(mx-s.x,mz-s.z),c=Math.hypot(b[0]-a[0],b[1]-a[1]);return{x:s.x,z:s.z,u:(mx-s.x)/l,v:(mz-s.z)/l,l,mx,mz,cu:(b[0]-a[0])/c,cv:(b[1]-a[1])/c}});
export function open(x,z){for(const q of LOOK){const dx=x-q.x,dz=z-q.z;if(dx*dx+dz*dz>9e3)continue;const d=Math.hypot(dx,dz);if(d<5)return 1;const f=dx*q.u+dz*q.v,r=Math.abs(-dx*q.v+dz*q.u);if(f>0&&f<q.l+7&&r<1.6+f*.21)return 1;const ex=x-q.mx,ez=z-q.mz;if(Math.abs(ex*q.cu+ez*q.cv)<13&&Math.abs(-ex*q.cv+ez*q.cu)<8)return 1}return 0}
export const level=flat;
// the same, with soft edges: banks are graded down there so they never hide a crossing deer
function graded(x,z){let k=0;for(const q of LOOK){const dx=x-q.x,dz=z-q.z;if(dx*dx+dz*dz>1.1e4)continue;const f=dx*q.u+dz*q.v,r=Math.abs(-dx*q.v+dz*q.u);k=Math.max(k,(1-ss(1.6,7,r-Math.max(0,f)*.21))*ss(-8,-2,f)*(1-ss(q.l+7,q.l+14,f)));const ex=x-q.mx,ez=z-q.mz;k=Math.max(k,(1-ss(13,20,Math.abs(ex*q.cu+ez*q.cv)))*(1-ss(8,14,Math.abs(-ex*q.cv+ez*q.cu))))}return k}
export function waterStrip(x=0,z=0,r=1e9,w=3.4,n=4){const P=[],E=[],I=[];for(const{L}of CREEKLINES){let was=false;for(let i=0;i<L.length;i++){const p=L[i],a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(Math.hypot(p[0]-x,p[1]-z)>r||Math.abs(p[0])>HALF||Math.abs(p[1])>HALF||creekD(p[0],p[1])>50){was=false;continue}
 for(let k=0;k<=n;k++){const o=(k/n*2-1)*w,X=p[0]+nx*o,Z=p[1]+nz*o;P.push(X,p[2],Z);E.push(1-clamp((p[2]-ground(X,Z))/.12));if(was&&k){const c=P.length/3-1,d=c-n-1;I.push(d-1,c-1,d,d,c-1,c)}}was=true}}return{P,E,I}}
// start over on whatever area is loaded now. lay() has to run again after this
export function relay(){ready=false;PUD.length=0;pn.clear();lanes();flats();looks()}
relay();
