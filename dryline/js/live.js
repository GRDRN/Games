// People, cattle and horses: they stand about, run from a tornado, get thrown by it, and get up again. Models: assets/live.json
import * as THREE from '../lib/three.min.js';import{atm}from'./scene.js?v=5';
const q=Math.random,D={cow:{run:6.5,fear:170,lift:44,rad:1.5,spin:3,up:.85,big:1,n:'cow'},horse:{run:12,fear:260,lift:46,rad:1.5,spin:3,up:.85,big:1,n:'horse'},man:{run:5,fear:300,lift:38,rad:.7,spin:4,up:1},hat:{run:4.6,fear:300,lift:38,rad:.7,spin:4,up:1},woman:{run:5.2,fear:300,lift:38,rad:.7,spin:4,up:1}},FOLK=['man','hat','woman'];
let K=null;const wait=fetch('assets/live.json').then(r=>r.json()).then(j=>{K=j}).catch(()=>{});export const ready=()=>wait;
const dec=(b,A)=>new A(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);
export class Live{
 constructor(world,land,phone,st,F){this.w=world;this.land=land;this.phone=phone;this.a=[];this.o=new THREE.Object3D();this.o.rotation.order='YXZ';this.M=null;this.air=0;this.place(land,st,F)}
 add(k,x,z,r){this.a.push({k,D:D[k],x,z,y:this.land.height(x,z),r:r??q()*6.3,v:q()*3|0,ph:q()*9,s:k==='cow'?.92+q()*.14:.96+q()*.08,st:0,t:0,a:0,b:0,hx:x,hz:z})}
 place(L,st,foot){let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647,open=(x,z)=>L.road(x,z).d>16&&!L.inTown(x,z),
  herd=(x,z,n,k='cow')=>{for(let i=0;i<n;i++){const a=x+(R()-.5)*64,b=z+(R()-.5)*52;if(open(a,b))this.add(k,a,b,R()*6.3)}},folk=(x,z,n)=>{for(let i=0;i<n;i++)this.add(FOLK[R()*3|0],x+(R()-.5)*9,z+(R()-.5)*5,R()*6.3)};
  for(let i=0;i<L.yd.length;i+=8){const[fx,fz,sd,h,bx,bz]=L.yd.subarray(i,i+6);if(!h)continue;if(R()<.6)folk(fx+sd*4,fz-12,1+R()*3);if(R()<.4)folk(bx-sd*15,bz,1);if(R()<.35)herd(bx+sd*42,bz+12,2+R()*3,'horse')}
  for(let x=-6200;x<6200;x+=400)for(let z=-6200;z<6200;z+=400)if(L.field(x+200,z+200)===0&&R()<.55)herd(x+200+(R()-.5)*160,z+200+(R()-.5)*160,5+R()*8);
  // some of every storm's path crosses somebody's cattle
  for(const p of foot){let k=0;while(k<8&&![0,1,5].includes(L.field(p[0],p[1]))){k++;p[0]+=(R()-.5)*240;p[1]+=(R()-.5)*240}if(open(p[0],p[1])){if(p[2]%3===2)herd(p[0],p[1],3,'horse');else herd(p[0],p[1],8)}}
  const T=L.town;if(T)for(let i=0;i<16;i++)folk(T.x+(R()-.5)*640,T.z+(R()<.5?-1:1)*14,1+R()*2)}
 build(){const m=(lo)=>atm(new THREE.MeshStandardMaterial({roughness:.82,metalness:0}),{key:'live',vh:'attribute vec3 aP,aN,aC1,aC2,aC0;attribute vec2 aI;varying vec3 vC;',vn:'objectNormal=mix(normal,aN,aI.x);',v:'transformed=mix(position,aP,aI.x);vC=aI.y<.5?aC0:aI.y<1.5?aC1:aC2;vC*=vC;',fh:'varying vec3 vC;',f:'diffuseColor.rgb=vC*(1.-.25*uWet);',fr:'roughnessFactor*=1.-.35*uWet;'});
  const mat=m(),dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dep.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aP;attribute vec2 aI;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=mix(position,aP,aI.x);')};
  this.M={};for(const k in K)for(const lo of[0,1]){const j=lo?K[k].lo:K[k],ix=new THREE.BufferAttribute(dec(j.i,Uint16Array),1),P=j.p.map(b=>new THREE.BufferAttribute(Float32Array.from(dec(b,Int16Array),x=>x/32767*j.s),3)),N=j.q.map(b=>new THREE.BufferAttribute(dec(b,Int8Array),3,true)),C=Object.values(j.c).map(b=>new THREE.BufferAttribute(dec(b,Uint8Array),3,true));
   for(let p=0;p<3;p++){const n=lo?(this.phone?40:90):(this.phone?10:26),g=new THREE.BufferGeometry();g.setIndex(ix);g.setAttribute('position',P[p*2]);g.setAttribute('normal',N[p*2]);g.setAttribute('aP',P[p*2+1]);g.setAttribute('aN',N[p*2+1]);for(let c=0;c<3;c++)g.setAttribute('aC'+c,C[c]||C[c%C.length]);const I=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2);I.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aI',I);const x=this.w.im(g,mat,n,!lo,dep);this.M[k+p+lo]={m:x,I,n,c:0}}}}
 step(dt,st,tr,ev){const W={};this.air=0;for(const f of this.a){const g=f.y;let T=null,e=1e9;for(const o of st.tors)if(o.on&&o.k>.2){const d=Math.hypot(f.x-o.x,f.z-o.z)-o.r;if(d<e){e=d;T=o}}
   const fear=T&&e<f.D.fear;if(f.st===0&&!fear&&!(tr&&Math.abs(f.x-tr.x)<9&&Math.abs(f.z-tr.z)<9))continue;f.t+=dt;
   if(f.st<2||f.st===4){// on their feet: run straight away from the track
    if(T&&e<T.r*.5+45){st.wind(f.x,f.z,W);if(W.v>f.D.lift&&f.st!==4||W.v>f.D.lift*1.25){f.st=2;f.t=0;f.vx=T.vx*.5;f.vz=T.vz*.5;f.vy=4;f.hold=2.5+q()*3.5;f.up=.55+q()*.6;f.wa=(q()-.5)*f.D.spin;f.wb=(q()-.5)*f.D.spin;f.wr=(q()-.3)*f.D.spin;f.y+=.8;ev('up',f);continue}}
    if(f.st===4){if(f.t<.9){f.b*=Math.exp(-dt*5);continue}f.st=0;f.b=0;f.a=0;ev('ok',f)}
    let ux=0,uz=0,sp=0;if(fear){const s=Math.hypot(T.vx,T.vz)||1,cx=(f.x-T.x),cz=(f.z-T.z),side=Math.sign(-cx*T.vz/s+cz*T.vx/s)||1;ux=-T.vz/s*side+cx/(e+T.r+1)*.6;uz=T.vx/s*side+cz/(e+T.r+1)*.6;sp=f.D.run}
    if(tr){const dx=f.x-tr.x,dz=f.z-tr.z,d=Math.hypot(dx,dz),v=Math.hypot(tr.vx,tr.vz);if(d<9&&v>1.5&&!tr.fly){const s=Math.sign(dx*tr.vz-dz*tr.vx)||1;ux=tr.vz/v*s*1.5+dx/d;uz=-tr.vx/v*s*1.5+dz/d;sp=Math.max(sp,8);if(d<2.6){f.x+=dx/d*(2.6-d);f.z+=dz/d*(2.6-d)}}}
    if(sp){const l=Math.hypot(ux,uz)||1,h=Math.atan2(-uz/l,ux/l);let k=h-f.r;k=Math.atan2(Math.sin(k),Math.cos(k));f.r+=k*Math.min(1,dt*4);f.sp=(f.sp||0)+(sp-(f.sp||0))*Math.min(1,dt*2);f.x+=Math.cos(f.r)*f.sp*dt;f.z-=Math.sin(f.r)*f.sp*dt;f.y=this.land.height(f.x,f.z);f.st=1;f.go=f.t+1.5}else if(f.t>(f.go||0)){f.st=0;f.sp=0}else{f.sp*=Math.exp(-dt*2);f.x+=Math.cos(f.r)*f.sp*dt;f.z-=Math.sin(f.r)*f.sp*dt;f.y=this.land.height(f.x,f.z)}}
   else if(f.st===2){this.air++;const G=this.land.height(f.x,f.z)+(f.D.big?.75:.45);st.wind(f.x,f.z,W);const N=W.near;let up=false;
    if(N&&N.k>.2&&f.t<f.hold){const dx=f.x-N.x,dz=f.z-N.z,l=Math.hypot(dx,dz)||1;if(l<N.r*2.4+60){up=true;const s=Math.min(48,N.v*.42)*Math.min(1,(N.r+30)/l),n=-Math.min(9,(l-N.r)*.05),k=Math.min(1,dt*1.3),H=Math.min(60,Math.max(5,(N.v-34)*.7))*f.up*f.D.up;f.vx+=(dz/l*s+dx/l*n+N.vx-f.vx)*k;f.vz+=(-dx/l*s+dz/l*n+N.vz-f.vz)*k;f.vy+=((H-(f.y-G))*.9-f.vy*1.3)*dt}}
    if(!up){const v=Math.hypot(f.vx,f.vy,f.vz);f.vy-=9.8*dt;const k=Math.exp(-dt*.006*v);f.vx*=k;f.vy*=k;f.vz*=k}
    f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.a+=f.wa*dt;f.b+=f.wb*dt;f.r+=f.wr*dt;
    if(f.D.big&&tr&&!tr.fly&&!f.hit){const dx=f.x-tr.x,dz=f.z-tr.z,s=Math.hypot(f.vx-tr.vx,f.vy,f.vz-tr.vz);if(dx*dx+dz*dz<8&&Math.abs(f.y-tr.y-1)<2.1&&s>8){f.hit=1;ev('hit',f,s);f.vx*=-.3;f.vz*=-.3}}
    if(f.y<G&&f.vy<=0){f.y=G;if(f.vy<-4){f.vy*=-.28;f.wa*=.5;f.wb*=.5}else f.vy=0;f.vx*=1-Math.min(.5,dt*5);f.vz*=1-Math.min(.5,dt*5);if(!f.vy&&!up){f.st=3;f.t=0;f.a=0;f.b=(Math.sin(f.b)>0?1:-1)*1.45;f.hit=0;f.rest=2+q()*2}}}
   else if(f.st===3){const k=Math.exp(-dt*3);f.vx*=k;f.vz*=k;f.x+=f.vx*dt;f.z+=f.vz*dt;f.y=this.land.height(f.x,f.z)+(f.D.big?.26:.15);st.wind(f.x,f.z,W);if(W.v>f.D.lift*1.3){f.st=4;f.t=0;continue}if(f.t>f.rest&&W.v<30){f.st=4;f.t=0;f.y-=f.D.big?.26:.15}}}}
 draw(cx,cz,t,dt){if(!K)return;if(!this.M)this.build();const o=this.o,nd=this.phone?55:95,fd=this.phone?420:750;for(const k in this.M)this.M[k].c=0;for(const f of this.a){const d=Math.hypot(f.x-cx,f.z-cz);if(d>fd*(f.st===2?1.5:1))continue;const p=f.st===1?1:f.st===2?2:0;let B=this.M[f.k+p+(d<nd?0:1)];if(B.c>=B.n){B=this.M[f.k+p+1];if(B.c>=B.n)continue}
   let mix;if(p===1){f.ph+=dt*(f.sp||0)*(f.D.big?1.15:2.1)*.8;mix=.5+.5*Math.sin(f.ph*1.5)}else if(p===2)mix=.5+.5*Math.sin(t*7+f.ph*3);else if(f.D.big){const s=Math.sin(t*.22+f.ph*2);mix=f.st?0:Math.max(0,Math.min(1,s*3+.5))}else mix=f.st?0:.5+.5*Math.sin(t*.7+f.ph);
   o.rotation.set(f.b,f.r,f.a);if(p===2||f.st>2){o.rotation.order='YXZ'}o.position.set(f.x,f.y,f.z);o.scale.setScalar(f.s);o.updateMatrix();const i=B.c++;B.m.setMatrixAt(i,o.matrix);B.I.array[i*2]=mix;B.I.array[i*2+1]=f.v}
  for(const k in this.M){const B=this.M[k];B.m.count=B.c;B.m.visible=B.c>0;if(B.c){B.m.instanceMatrix.needsUpdate=true;B.I.needsUpdate=true}}}
}
