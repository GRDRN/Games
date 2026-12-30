// The same woods, seen while you move. The stand view is painted around one spot and cannot be moved through,
// so this keeps the whole ground as tiles: solid earth, every tree, and brush laid down near you as you go.
import * as THREE from '../lib/three.min.js?v=2';
import {rnd,fbm,cover,height,creekX,creekD,TRUNK,KIND,TALL,STRIP} from './world.js?v=16';
import {land,mid,half,toUV,toXZ,riverHeight,gravel,boulder} from './river.js?v=16';
import {track,trackD,glsl,GATE,fenceZ} from './roads.js?v=16';
import {STANDS,here} from './data.js?v=16';
import * as V from './valley.js?v=16';
const VTALL=[17,14.5,19,16,23,18,6.2,8.5],VTRUNK=[.34,.30,.24,.42,.26,.27,.8,.3]; // kind 4 in the valley is a tall loblolly pine
let HALF,N,TN;const G=2,TILE=80,BT=40,V3=THREE.Vector3,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const instanced=F=>{const g=new THREE.InstancedBufferGeometry(),pq=new THREE.PlaneGeometry(1,1);g.index=pq.index;g.setAttribute('position',pq.attributes.position);g.setAttribute('uv',pq.attributes.uv);g.instanceCount=F.length;for(const[n,k]of[['iPos','p'],['iB','b'],['iR','r'],['iC','c']]){const a=new Float32Array(F.length*4);F.forEach((f,i)=>a.set(f[k],i*4));g.setAttribute(n,new THREE.InstancedBufferAttribute(a,4))}return g};
const lit=(x,z,c)=>land.river?1:1-.72*c.timber*ss(.36,.58,fbm(x*.06+3,z*.06+8));
const wetAt=(x,z)=>land.river?riverHeight(x,z)<.02:creekD(x,z)<3.6;
export class Country{
 // k: 0 the home woods, 1 the river, 2 Peaceful Valley. One at a time, since its size is shared by the whole file
 constructor(W,q,k){this.W=W;this.k=k;this.river=k===1;this.valley=k===2;this.half=HALF=k===2?V.HALF:600;N=HALF*2/G+1;TN=HALF*2/TILE;this.far=q.brushFar;this.dens=q.brush;this.phone=q.litter<3000;this.g=new THREE.Group();this.g.visible=false;W.scene.add(this.g);this.brush=new Map();this.sods=new Map();this.cells=new Map();this.ready=false;this.job=this.build()}
 // spend up to ms on building; true when the ground is finished. The grounds share one switch, so it is set just for this
 work(ms){if(this.ready)return true;const t=performance.now(),was=land.k;land.k=this.k;while(performance.now()-t<ms)if(this.job.next().done){this.ready=true;if(this.valley)land.y=(x,z)=>this.y(x,z);break}land.k=was;return this.ready}
 solid(o){const k=Math.floor(o.x/8)+','+Math.floor(o.z/8);(this.cells.get(k)||this.cells.set(k,[]).get(k)).push(o)}
 *build(){
  const W=this.W,H=this.H=new Float32Array(N*N),M=this.M=new Uint8Array(N*N*4),rv=this.river,vl=this.valley;
  for(let j=0;j<N;j++){for(let i=0;i<N;i++){const x=i*G-HALF,z=j*G-HALF,k=j*N+i,c=cover(x,z),t=vl?0:track(x,z);H[k]=vl?V.height(x,z,c):height(x,z)-t*.07;
    if(vl){M[k*4]=Math.max((c.timber>.5?.55+.45*ss(.5,1,c.timber):0)*(1-c.field)*(1-c.lane),c.cut*.35)*255;M[k*4+1]=Math.max((1-ss(2.6,5.6,creekD(x,z)))*.9,c.lane*.45*ss(.56,.7,fbm(x*.09,z*.09)))*255;M[k*4+2]=0;M[k*4+3]=(c.field>.4?1+c.field:Math.max(c.lane*.9,c.cut,c.pond*.7))*127}
    else if(rv){M[k*4]=c.timber*.75*(1-t)*255;M[k*4+1]=gravel(x,z)*255}else{M[k*4]=.35*ss(.6,1,c.timber)*(1-c.field)*(1-t)*255;M[k*4+1]=(1-ss(1.6,3.4,creekD(x,z)))*255;M[k*4+2]=c.field*ss(26,20,Math.hypot((x+18)/1.6,z+62))*255;M[k*4+3]=c.lane*255}}if(j%3===0)yield}
  this.materials();yield;
  const n=TILE/G,I=[1,2].map(s=>{const a=[];for(let j=0;j<n;j+=s)for(let i=0;i<n;i+=s){const p=j*(n+1)+i,q=p+s,r=p+s*(n+1),t=r+s;a.push(p,r,q,q,r,t)}return new THREE.BufferAttribute(new Uint16Array(a),1)});this.gt=[];
  const at=(i,j)=>H[Math.min(N-1,Math.max(0,j))*N+Math.min(N-1,Math.max(0,i))];
  for(let tz=0;tz<TN;tz++)for(let tx=0;tx<TN;tx++){const P=new Float32Array((n+1)**2*3),Q=new Int8Array((n+1)**2*4),A=new Uint8Array((n+1)**2*4),cx=(tx+.5)*TILE-HALF,cz=(tz+.5)*TILE-HALF;let k=0;
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++,k++){const a=tx*n+i,b=tz*n+j,dx=at(a-1,b)-at(a+1,b),dz=at(a,b-1)-at(a,b+1),l=Math.hypot(dx,2*G,dz);P.set([a*G-HALF-cx,at(a,b),b*G-HALF-cz],k*3);Q.set([dx/l*127,2*G/l*127,dz/l*127,0],k*4);A.set(M.subarray((b*N+a)*4,(b*N+a)*4+4),k*4)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q,4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array((n+1)**2*2),2));g.setAttribute('aMix',new THREE.BufferAttribute(A,4,true));g.setIndex(I[0]);g.boundingSphere=new THREE.Sphere(new V3(0,8,0),TILE*.8);const m=new THREE.Mesh(g,this.mG);m.position.set(cx,0,cz);m.renderOrder=.5;m.receiveShadow=true;m.near=I[0];m.farI=I[1];this.gt.push(m);this.g.add(m);yield}
  // every tree on the ground, and the dark each one leaves under it. The painted woods end at 488 metres; more of the same goes on behind them
  const SN=2048,S=new Float32Array(SN*SN).fill(1),dark=(x,z,r,a)=>{const X=(x+HALF)/(2*HALF)*SN,Z=(z+HALF)/(2*HALF)*SN,q=r/(2*HALF)*SN;for(let j=Math.max(0,Math.ceil(Z-q));j<=Math.min(SN-1,Z+q);j++)for(let i=Math.max(0,Math.ceil(X-q));i<=Math.min(SN-1,X+q);i++){const d=Math.hypot(i-X,j-Z)/q;if(d<1)S[j*SN+i]*=1-a*(1-d)*(1-d*.2)}};
  const R=rnd(501),T=vl?timber():[...(rv?W.river.trees:W.trees)],L=Array.from({length:TN*TN},()=>[]);let c=0;
  if(rv)for(let i=0;i<9000;i++){const x=(R()*2-1)*HALF,z=(R()*2-1)*HALF,[u,v]=toUV(x,z),q=cover(x,z);if(u>-66&&u<425&&Math.abs(v-mid(u))<150||q.timber<.4||R()>.55*q.timber)continue;T.push({x,z,k:R()<.6?5:6,s:R()<.2?.3+R()*.3:.72+R()*.62,t:R(),a:R()*6.28})}
  else if(!vl)for(let i=0;i<3400;i++){const x=(R()*2-1)*HALF,z=(R()*2-1)*HALF;if(Math.max(Math.abs(x),Math.abs(z))<486||cover(x,z).timber<.4)continue;T.push({x,z,k:R()<.4?5:R()*4|0,s:.85+R()*.5,t:R(),a:R()*6.28})}
  yield;for(const s of STANDS)if(s.type==='tree'&&here(s))T.push({x:s.x-Math.sin(s.yaw/57.3)*.62,z:s.z+Math.cos(s.yaw/57.3)*.62,k:0,s:1.15,t:.5,a:1,keep:1});
  const tall=vl?VTALL:TALL,trunk=vl?VTRUNK:TRUNK,LP=vl?Array.from({length:TN*TN},()=>[]):null;
  for(const t of T){const pine=t.k===5,tx=Math.floor((t.x+HALF)/TILE),tz=Math.floor((t.z+HALF)/TILE);if(tx<0||tz<0||tx>=TN||tz>=TN)continue;if(!t.keep&&(trackD(t.x,t.z)<(t.k===4&&!vl?1.9:2.9)||STANDS.some(s=>here(s)&&Math.hypot(s.x-t.x,s.z-t.z)<4.5)||vl&&inTheWay(t)))continue;
   const A=W.atlas.trees[KIND[t.k]],h=rv?(pine?21:15.5)*t.s*(.9+t.t*.2):tall[t.k]*t.s*(.94+t.t*.12),fl=(t.a*7%1)>.5,lob=vl&&t.k===4,small=vl?pine&&t.s<.25:t.k===4||t.k===7&&t.s<.6||t.s<.45,sink=rv?(pine?.17:.03)*h:pine?(vl?small?.30:t.s<.4?.10:t.s<.7?.17:.05:.13)*h:0;
   dark(t.x,t.z,t.k===6?2.4:t.k===4&&!vl?1:3.2,.26);dark(t.x,t.z,1.5*Math.max(.6,t.s),.5);const l=(lob?LP:L)[tz*TN+tx],rc=lob?[A.r[0]*4,A.r[1]*2,A.r[2]*4,A.r[3]*2]:A.r,o={x:t.x,z:t.z,r:t.k===6?.4:small?.1:trunk[t.k]*t.s,small,tile:tz*TN+tx,i:l.length};
   l.push({p:[t.x,this.y(t.x,t.z)-.1-sink,t.z,h*A.asp*(rv?pine?.92:.72:vl&&small?1.3:1)],b:[h,fl?1-A.foot:A.foot,0,0],r:fl?[rc[0]+rc[2],rc[1],-rc[2],rc[3]]:rc,c:[rv?(pine?.74:.52)+.30*(t.t*5%1):(vl&&(pine||lob)?.92:.78)+.34*(t.t*5%1),lit(t.x,t.z,cover(t.x,t.z)),t.k===6||t.k===4&&!vl||small&&vl?0:1,-sink-.1]});this.solid(o);if(++c%300===0)yield}
  if(vl)this.works();else if(!rv)this.props(dark);yield;this.blinds();
  const S8=new Uint8Array(SN*SN);for(let i=0;i<S8.length;i++)S8[i]=S[i]*255;const st=this.uS.value=new THREE.DataTexture(S8,SN,SN,THREE.RedFormat);st.minFilter=st.magFilter=THREE.LinearFilter;st.unpackAlignment=1;st.needsUpdate=true;yield;
  const stand=(F,i,mat,shade)=>{if(!F.length)return null;const g=instanced(F);g.boundingSphere=new THREE.Sphere(new V3((i%TN+.5)*TILE-HALF,8,((i/TN|0)+.5)*TILE-HALF),TILE*.72+12);const m=new THREE.Mesh(g,mat);m.customDepthMaterial=shade;m.castShadow=true;this.g.add(m);return m};
  this.tt=L.map((F,i)=>stand(F,i,this.mT,W.mForestD));LP?.forEach((F,i)=>stand(F,i,this.mP,this.mPD));yield;
  if(rv){yield*this.stones();this.sheet()}else if(vl){this.creek();this.beyond(A=>stand(A,0,this.mP,this.mPD))}else this.brook()}
 // creek: a dark ribbon the banks cut to shape
 brook(){const P=[],I=[];let j=0;for(let z=-HALF;z<=HALF;z+=4,j++){const cx=creekX(z),h=height(cx,z)+.34;P.push(cx-4.5,h,z,cx+4.5,h,z);if(j)I.push(j*2-2,j*2,j*2-1,j*2-1,j*2,j*2+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();this.W.mWater.side=THREE.DoubleSide;const m=new THREE.Mesh(g,this.W.mWater);m.renderOrder=1;this.g.add(m)}
 // river: the same water the river stand looks at, all the way down the valley
 sheet(){const w=this.W.river,P=[],A=[],I=[],nv=26,us=[];for(let u=-620;u<470;u+=u>-90&&u<150?2:4)us.push(u);us.forEach((u,j)=>{for(let i=0;i<=nv;i++){const v=mid(u)+(i/nv*2-1)*(half(u)+4),[x,z]=toXZ(u,v);P.push(x,0,z);A.push(u,v,-riverHeight(x,z),0);if(j&&i){const a=j*(nv+1)+i,b=a-nv-1;I.push(b-1,a-1,b,b,a-1,a)}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(A,4));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(I);w.mWater.side=THREE.DoubleSide;const m=new THREE.Mesh(g,w.mWater);m.renderOrder=1;m.receiveShadow=true;m.frustumCulled=false;this.g.add(m)}
 *stones(){const w=this.W.river,R=rnd(63),geo=[1,2,3].map(s=>boulder(s,this.phone?3:5)),B=new Map(),all=w.stones.filter(s=>s.s>.24&&Math.hypot(s.u,s.v)>3);yield;
  for(let i=0;i<420;i++){const u=-14-R()*440,sd=R()<.5?-1:1,e=-2.6+Math.pow(R(),1.7)*11,s=.2+Math.pow(R(),3)*1.6,v=mid(u)+sd*(half(u)+e),[x,z]=toXZ(u,v);all.push({u,x,z,s,k:i,a:R()*6.28,t:R(),sq:.7+R()*.35,y:riverHeight(x,z)+s*.2})}
  for(const s of all){if(trackD(s.x,s.z)<1.6+s.s)continue;if(s.s>.42)this.solid({x:s.x,z:s.z,r:s.s*1.05,top:s.y+s.s*.8*s.sq,rock:1});const k=Math.floor(s.u/70)*3+s.k%3;(B.get(k)||B.set(k,[]).get(k)).push(s)}yield;
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),K=new THREE.Color();for(const[k,L]of B){const m=new THREE.InstancedMesh(geo[(k%3+3)%3],w.mRock,L.length);L.forEach((s,i)=>{Q.setFromEuler(E.set((s.t-.5)*.5,s.a,(s.t*7%1-.5)*.5));M.compose(new V3(s.x,s.y,s.z),Q,new V3(s.s,s.s*s.sq,s.s));m.setMatrixAt(i,M);const c=.72+.5*(s.t*3%1);m.setColorAt(i,K.setRGB(c,c*(.96+.05*s.t),c*(.90+.12*s.t)))});m.computeBoundingSphere();m.castShadow=m.receiveShadow=true;this.g.add(m)}}
 // the valley's creek, at the height it runs through its bed
 creek(){const P=[],I=[];for(const{L}of V.CREEKLINES)L.forEach(([x,z,h],i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=-(b[1]-a[1])/l,v=(b[0]-a[0])/l,j=P.length/3,w=s=>{for(let q=1;q<5;q+=.5)if(this.y(x+u*q*s,z+v*q*s)>h+.05)return s*(q+.6);return s*1.5},A=w(-1),B=w(1);P.push(x+u*A,h,z+v*A,x+u*B,h,z+v*B);if(i)I.push(j-2,j,j-1,j-1,j,j+1)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();this.W.mWater.side=THREE.DoubleSide;const m=new THREE.Mesh(g,this.W.mWater);m.renderOrder=1;this.g.add(m)}
 // past the edge of the map: the ground runs on level, with a wall of pines on it, so there is never an end to the world in view
 beyond(plant){const W=this.W,E=HALF,R=rnd(91),A=W.atlas.trees[KIND[4]],rc=[A.r[0]*4,A.r[1]*2,A.r[2]*4,A.r[3]*2],P=[],Q=[],M=[],I=[],n=88,at=(s,t,o)=>{const e=E+o;return s===0?[t,-e]:s===1?[e,t]:s===2?[-t,e]:[-e,-t]},y=(x,z)=>this.y(x,z);
  for(let s=0;s<4;s++){const F=[];for(let i=0;i<=n;i++)for(const o of[0,24,420]){const t=(i/n*2-1)*(E+o),[x,z]=at(s,t,o),k=P.length/3;P.push(x,y(x,z)-(o?0:.05),z);Q.push(0,1,0);M.push(.9,0,0,0);if(i&&o)I.push(k-4,k-1,k,k-4,k,k-3)}
   for(let o=6;o<70;o+=16)for(let t=-E-40;t<E+40;t+=7+R()*5){const[x,z]=at(s,t,o+R()*12),h=VTALL[4]*(.75+R()*.4);F.push({p:[x,y(x,z)-.4,z,h*A.asp],b:[h,A.foot,0,0],r:rc,c:[.92+R()*.3,1,1,-.4]})}const m=plant(F);if(m){m.frustumCulled=false;m.castShadow=false}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setAttribute('aMix',new THREE.Float32BufferAttribute(M,4));g.setIndex(I);const m=new THREE.Mesh(g,this.mG);m.renderOrder=.5;m.frustumCulled=false;this.g.add(m)}
 // pipe gates where the gravel roads leave, standing open so nobody is shut in
works(){for(const p of V.PENS)this.pen(p);for(const[x,z,a]of V.GATES){const c=[.50,.34,.03],w=[.16,.13,.1],L=[];for(const s of[-1,1]){L.push([[s*4.6,.75,0],[.2,1.9,.2],w]);for(const y of[1.12,.45])L.push([[s*4.6,y,1.9],[.07,.07,3.6],c]);for(const q of[.1,1.9,3.7])L.push([[s*4.6,.78,q],[.06,.7,.06],c])}L.push([[4.7,.8,1.9],[.03,.5,.75],[.62,.58,.10]]);const m=planks(L,this.W);m.position.set(x,this.y(x,z),z);m.rotation.y=-a;this.g.add(m)}}
 // where the club keeps its dogs: wire runs under a tin roof with a barrel house in each, or the old dog wagon
 pen([name,x,z,a]){const L=[],R=rnd(x*7+z|0),wood=[.20,.155,.11],pipe=[.40,.42,.43],tin=[.44,.45,.45],rust=[.30,.16,.09],blue=[.10,.21,.38],dark=[.03,.03,.03],y=this.y(x,z),A=Math.sin(-a),B=Math.cos(-a),put=(u,v,r)=>this.solid({x:x+u*B+v*A,z:z-u*A+v*B,r}),add=(m,u,v)=>{m.position.set(x+u*B+v*A,u||v?this.y(x+u*B+v*A,z-u*A+v*B):y,z-u*A+v*B);m.rotation.y=-a;this.g.add(m)};
  if(/wagon/.test(name)){for(const s of[-1,1])for(const u of[-.7,.45]){L.push([[u,.40,s*1.12],[.56,.56,.2],dark],[[u,.40,s*1.12],[.78,.34,.19],dark],[[u,.40,s*1.12],[.34,.78,.19],dark])}
   L.push([[0,.72,0],[5,.12,2.1],wood],[[3.2,.6,0],[1.6,.12,.12],rust],[[3.9,.33,0],[.1,.62,.1],rust]);
   for(let i=0;i<4;i++)for(const s of[-1,1]){const u=-1.8+i*1.2;L.push([[u,1.16,s*.5],[1.12,.8,.96],[.50,.50,.48]],[[u,1.16,s*.985],[.62,.56,.03],[.16,.17,.17]]);for(let k=-2;k<3;k++)L.push([[u+k*.11,1.16,s*1.01],[.02,.5,.02],pipe])}
   L.push([[0,1.62,0],[5.1,.05,2.3],tin]);for(const u of[-1.6,0,1.6])put(u,0,1.25)}
  else{const n=5,w=2.5,d=4.2,W2=n*w/2;for(let i=0;i<=n;i++){const u=-W2+i*w;for(const v of[-d/2,0,d/2])L.push([[u,1,v],[.06,2.1,.06],pipe]);for(const h of[.08,1,1.98])L.push([[u,h,0],[.04,.04,d],pipe]);for(let k=1;k<14;k++)L.push([[u,1,-d/2+k*d/14],[.012,1.9,.012],pipe])}
   for(const v of[-d/2,d/2]){for(const h of[.08,.7,1.35,1.98])L.push([[0,h,v],[n*w,.035,.035],pipe]);for(let k=1;k<n*8;k++)L.push([[-W2+k*w/8,1,v],[.012,1.9,.012],pipe])}
   for(let i=0;i<n;i++){const u=-W2+(i+.5)*w;L.push([[u,.42,1.1],[.92,.62,.62],blue],[[u,.42,1.1],[.72,.82,.64],blue],[[u,.42,1.1],[.94,.36,.84],blue],[[u,.42,.67],[.34,.38,.02],dark],[[u-.7,.14,-1.4],[.34,.2,.34],pipe])}
   for(let k=0;k<n*w/.4;k++)L.push([[-W2-.2+k*.4,2.42+(k%2)*.025,.7],[.4,.03,3.2],R()<.12?rust:tin]);for(const u of[-W2,0,W2])for(const v of[-.7,2.1])L.push([[u,1.2,v],[.1,2.4,.1],wood]);for(let u=-W2+.6;u<W2;u+=1.2)for(const v of[-1.6,-.6,.4,1.4])put(u,v,.6)}
  add(planks(L,this.W),0,0);
  // the sign out front
  const cv=document.createElement('canvas');cv.width=512;cv.height=160;const q=cv.getContext('2d');q.fillStyle='#d9cda8';q.fillRect(0,0,512,160);q.fillStyle='#2b3a24';q.font='700 58px "Zilla Slab",serif';q.textAlign='center';q.fillText(name,256,72);q.font='600 34px "Barlow Condensed",sans-serif';q.fillText('Peaceful Valley Hunting Club',256,126);
  const T=new THREE.CanvasTexture(cv);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;const s=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.69),this.W.atm(new THREE.MeshStandardMaterial({map:T,roughness:.9}),{key:'sign'})),m=new THREE.Group();s.position.set(0,1.5,-.02);s.rotation.y=Math.PI;m.add(planks([[[0,1.5,.05],[2.3,.78,.05],wood],[[-1,.9,.09],[.1,1.9,.1],wood],[[1,.9,.09],[.1,1.9,.1],wood]],this.W),s);(this.signs??=[]).push(T);add(m,7.6,-4.6);put(7.6,-4.6,.5)}
 // hay bales, fence and power line come from the stand view, set down here once
 props(dark){const W=this.W,g=W.group,h=this.g.children.length;W.group=this.g;W.props(0,-100,null,GATE[1]);W.powerline(60,34);W.group=g;for(const m of this.g.children.slice(h)){m.userData.own=0;if(m.geometry.type==='CylinderGeometry'&&!m.isInstancedMesh){const p=m.position,bale=m.material===W.hay,pole=p.y>height(p.x,p.z)+5;if(bale){m.position.y=this.y(p.x,p.z)+.72;this.solid({x:p.x,z:p.z,r:.95,top:p.y+.8});dark(p.x,p.z,1.7,.6)}else if(pole&&m.geometry.parameters.height>10)this.solid({x:p.x,z:p.z,r:.24})}}}
 // the stands themselves, so you can walk up to one and climb it
 blinds(){for(const s of STANDS){if(!here(s))continue;const a=s.yaw/57.29578,m=carpentry(s,this.W);m.position.set(s.x,this.y(s.x,s.z),s.z);m.rotation.y=-a;this.g.add(m);(this.made??=new Map()).set(s.id,m);if(s.type==='box')for(const[u,v]of[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]])this.solid({x:s.x+u,z:s.z+v,r:.12})}}
 materials(){const W=this.W,b=W.mForest,mk=fade=>{const m=b.clone();m.uniforms={...b.uniforms,uFade:{value:new THREE.Vector4(...fade)}};m.transparent=false;m.alphaToCoverage=true;
   // edges come from the pixel's own coverage, so nothing has to be drawn in order and the camera is free to move
   m.fragmentShader=b.fragmentShader.replace('void main(){','uniform vec4 uFade;uniform float uClr;void main(){').replace('if(c.a<.03)discard;',`{float D=length(vFV);c.a=clamp((c.a-.36)/max(fwidth(c.a)*1.2,.22)+.5,0.,1.)*smoothstep(uFade.x,uFade.y,D)*smoothstep(uFade.w,uFade.z,D);
    // a branch between you and what you drive opens up so you never lose sight of it
    if(D<uClr)c.a*=1.-.92*smoothstep(uClr,uClr-.8,D)*smoothstep(2.3,1.1,length((vFV.xy/-vFV.z*uClr+vec2(0.,.6))*vec2(1.,.85)));}
    // the foot of a trunk goes soft into the leaves and snow piled against it instead of ending in a ruled line
    if(vC.w<0.){float q=vQ.x*31.,g=y+vC.w+.05*sin(vQ.x*5.+vB.x)+.035*sin(q)+.02*sin(q*2.7+y*9.)-(gr-.12)*.12;c.a*=smoothstep(.04,mix(.26,.15,uSnow),g);}if(c.a<.08)discard;`);m.uniforms.uClr=this.uClr??={value:0};return m};
  this.mT=mk([2.2,5.5,2e3,3e3]);this.mB=mk([1.5,4.5,this.far*.72,this.far]);this.mN=mk([.5,1.8,20,31]);this.uS={value:null};
  if(this.valley){const T=W.T,p=this.mP=mk([2.2,5.5,2e3,3e3]);p.map=T.pine;p.alphaTest=.35;Object.assign(p.uniforms,{tT:{value:T.pine},tN:{value:T.pineN}});p.fragmentShader=p.fragmentShader.replace('length(dy)*4096.','length(dy)*2048.');
   const d=this.mPD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:T.pine,alphaTest:.35,side:THREE.DoubleSide});d.onBeforeCompile=W.mForestD.onBeforeCompile}
  this.uTr={value:new THREE.Vector4(0,-1e4,0,1)};this.uTz={value:new THREE.Vector2(1,1)};this.uR={value:null};if(this.valley){const{D,N:n}=V.roadMap(),t=this.uR.value=new THREE.DataTexture(D,n,n,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true}
  const base=W.mGround,m=this.mG=new THREE.MeshStandardMaterial({map:W.T.leaves,roughness:.97}),road=glsl(),cut=(s,a,b,n)=>{const i=s.indexOf(a),j=s.indexOf(b,i)+b.length;if(i<0||j<b.length)throw Error('ground shader: '+a);return s.slice(0,i)+n+s.slice(j)};
  m.onBeforeCompile=(s,r)=>{base.onBeforeCompile(s,r);s.uniforms.uShade=this.uS;s.uniforms.uTr=this.uTr;s.uniforms.uTz=this.uTz;s.uniforms.uRoad=this.uR;let f=s.fragmentShader;
   // the litter picture tiles over the land here instead of running out from the stand
   f=cut(f,'vec2 q,dq,ex,ey;','dot(b-a,vec3(.33))*1.2));}',`uniform vec4 uTr;uniform vec2 uTz;vec2 gP;void ring(vec2 P,vec2 a,vec2 b,float c,float d){gP=P;}
    vec3 lay(sampler2D t,float k,float seed){vec3 a=texture2D(t,gP*k*.8+seed).rgb,b=texture2D(t,mat2(.8,.6,-.6,.8)*gP*k*.43+seed*3.).rgb;return mix(a,b,smoothstep(.35,.65,vn(gP*.23+seed)+dot(b-a,vec3(.33))));}
    ${road}`);
   f=cut(f,'if(uReal>.5&&wl>.3){','*(1.-uSnow*.8));}','');
   f=f.replace('float lum=dot(c,vec3(.33));c*=mix(1.,smooth','float rd=smoothstep(.26,.66,bare(P)+(n3-.5)*.34+(n2-.5)*.22);{float sg=vn(P*9.)*.5+vn(P*31.)*.5;vec3 dirt=mix(vec3(.125,.088,.056),vec3(.215,.165,.112),smoothstep(.3,.75,n2*.6+n1*.4))*(.7+.55*sg)*mix(1.,.62,smoothstep(.55,.8,vn(P*vec2(1.7,1.9)+9.)));c=mix(c,dirt,rd*.94);}\n    float lum=dot(c,vec3(.33));c*=mix(1.,smooth');
   f=cut(f,'vec2 sq=(P-uEye.xz)','step(abs(sq.y-.5),.499));',`float sh=texture2D(uShade,P/${(HALF*2).toFixed(1)}+.5).r;{vec2 d=P-uTr.xy,w=abs(vec2(dot(d,uTr.zw),dot(d,vec2(-uTr.w,uTr.z))))/uTz;sh*=1.-.62*smoothstep(3.1,2.1,w.x)*smoothstep(1.5,.6,w.y);}c*=mix(1.,sh,1.-uSnow*.45);`);
   if(this.valley){const f0=f;f=f.replace('vMix.w*.75','min(vMix.w*2.008,1.)*.75').replace('vec3(.80,.97,.60)','vec3(.92,.96,.66)').replace('c=mix(c,mud,vMix.y*.85);','').replace('float rd=smoothstep(.26,.66,bare(P)+','float rd=smoothstep(.26,.66,max(vMix.y,bare(P))+').replace('vec3(.125,.088,.056),vec3(.215,.165,.112)','vec3(.20,.142,.092),vec3(.31,.235,.158)');if(f===f0)throw Error('valley ground')}
   f=f.replace('+.12-vMix.y*.5','+.12-vMix.y*.5-rd*.34');s.fragmentShader=f;this.src=f};
  m.customProgramCacheKey=()=>'country'+this.k;m.fog=false}
 // ground under a boot or a wheel: the same triangles that are drawn
 y(x,z){const u=Math.min(N-1.001,Math.max(0,(x+HALF)/G)),v=Math.min(N-1.001,Math.max(0,(z+HALF)/G)),i=u|0,j=v|0,a=u-i,b=v-j,H=this.H,k=j*N+i;return a+b<1?H[k]+(H[k+1]-H[k])*a+(H[k+N]-H[k])*b:H[k+N+1]+(H[k+N]-H[k+N+1])*(1-a)+(H[k+1]-H[k+N+1])*(1-b)}
 *close(x,z,r){for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++)for(const t of this.cells.get(i+','+j)||[])if(!t.down&&Math.hypot(t.x-x,t.z-z)<r+t.r)yield t}
 // run over a sapling and it lies down
 flatten(t){t.down=1;if(t.i===undefined)return;const a=this.tt[t.tile].geometry.attributes.iB;a.setX(t.i,a.getX(t.i)*.12);a.needsUpdate=true}
 // one square of brush: B long-range cover, S the grass and litter right round your boots
 patch(i,j,size,near){const R=rnd(i*7919+j*104729+(near?9:5)),F=[],AT=this.W.atlas.strips,x0=i*size,z0=j*size,rv=this.river,vl=this.valley,seat=this.seated;
  const strip=(kind,x,z,k,win,max,tint=.9)=>{const[n,full]=STRIP[kind],A=AT[n],[u,v,w,hh]=A.r,W=full*k*win,d0=seat?Math.hypot(x-seat.x,z-seat.z):0,h=Math.min(full*k/A.asp,seat&&d0>45&&max>.3&&cover(x,z).timber<.5?.46:max),o=(1-win)*R(),r=[u+w*o,v,w*win,hh];if(R()<.5){r[0]+=r[2];r[2]*=-1}F.push({p:[x,this.y(x,z)-(near?.05:.07),z,W],b:[h,.5,0,1],r,c:[tint+R()*.25,lit(x,z,cover(x,z)),kind==='hay'||kind==='grass'?-1:0,1]})};
  const bare=this.bare;for(let n=size*size*this.dens*(near?3.4:seat?1.05:1);n>0;n--){const x=x0+R()*size,z=z0+R()*size,c=cover(x,z),r=R(),e=1-Math.abs(c.timber*2-1),p=fbm(x*.08+9,z*.08);if(wetAt(x,z)||trackD(x,z)<1.7||rv&&gravel(x,z)>.4||vl&&c.road>.3||bare&&Math.hypot(x-bare[0],z-bare[1])<bare[2])continue;
   if(near){if(c.field>.6)strip('hay',x,z,.3+R()*.35,.3+R()*.35,.40,.86);else if(c.timber<.5){if(p>.36||r>.6)strip(r<.45?'hay':'grass',x,z,.3+R()*.35,.3+R()*.35,.42,.95)}else if(r<.44&&!rv)strip('litter',x,z,.6+R()*.6,.3+R()*.4,.12,.66);else if(r<.6)strip(r<.5?'woods':'fern',x,z,.28+R()*.3,.3+R()*.35,.6,.84);else if(rv&&r<.85)strip('hay',x,z,.3+R()*.3,.3+R()*.3,.36,.9)}
   else if(vl&&c.cut>.6){if(p>.38||r>.82)strip(r<.58?'grass':r<.95?'woods':'log',x,z,.42+R()*.5,.3+R()*.3,r>.93?.5:.62)}
   else if(c.field>.6){if(r<.8)strip('hay',x,z,.5+R()*.5,.4+R()*.3,.26,.88)}
   else if(c.timber<.5&&e<.5){if(p<.36||r>.85)continue;strip(r<.45?'hay':'grass',x,z,.35+R()*.5,.3+R()*.3,.5,.95)}
   else if(e>.4)strip(r<.5?'woods':'grass',x,z,.55+R()*.5,.3+R()*.3,1.2);
   else if(vl){if(R()>(c.swamp>.5?.2:c.pines>.5?.6:.5))strip(c.swamp>.5&&R()<.6||R()<.35?'fern':'woods',x,z,.48+R()*.48,.3+R()*.3,c.swamp>.5?1.5:.95,.84)}
   else if(R()>.5)strip(R()<.35?'fern':'woods',x,z,.45+R()*.45,.3+R()*.3,.95,.84)}
  if(!F.length)return null;const g=instanced(F);g.boundingSphere=new THREE.Sphere(new V3(x0+size/2,this.y(x0+size/2,z0+size/2),z0+size/2),size*.72+4);const m=new THREE.Mesh(g,near?this.mN:this.mB);m.renderOrder=.2;this.g.add(m);return m}
 // keep a disc of squares laid down round a point. all=true fills it in at once
 ring(map,size,r,x,z,near,some,fits){const ci=Math.floor(x/size),cj=Math.floor(z/size),n=Math.ceil(r/size),want=[];for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){const d=Math.hypot((i+.5)*size-x,(j+.5)*size-z),k=i+','+j;if(d<r&&!map.has(k)&&(!fits||fits(d,(i+.5)*size-x,(j+.5)*size-z)))want.push([d,i,j,k])}want.sort((a,b)=>a[0]-b[0]);for(const[,i,j,k]of want.slice(0,some))map.set(k,this.patch(i,j,size,near));
  for(const[k,m]of map){const[i,j]=k.split(',');if(Math.hypot((+i+.5)*size-x,(+j+.5)*size-z)>r+size){m?.removeFromParent();m?.geometry.dispose();map.delete(k)}}}
 around(x,z,all){this.ring(this.brush,BT,this.far+BT*.7,x,z,0,all?999:1);for(const m of this.gt){const i=Math.hypot(m.position.x-x,m.position.z-z)<190?m.near:m.farI;if(m.geometry.index!==i)m.geometry.setIndex(i)}}
 // up in a stand in the valley: brush far out, but only the way the stand looks, and cropped so a deer shows over it. null goes back to walking
 seat(s){this.seated=s;for(const[k,m]of this.made)m.visible=k!==s?.id;this.bald(this.sods,this.brush);const f=this.mB.uniforms.uFade.value;if(!s){f.z=this.far*.72;f.w=this.far;return}f.z=230;f.w=300;const a=s.yaw/57.3,h=s.arc/57.3*.72+.5;
  this.ring(this.brush,BT,300,s.x,s.z,0,999,(d,x,z)=>d<60||Math.abs(Math.atan2(Math.sin(Math.atan2(x,-z)-a),Math.cos(Math.atan2(x,-z)-a)))<h);this.ring(this.sods,12,30,s.x,s.z,1,999);for(const m of this.gt)if(m.geometry.index!==m.near)m.geometry.setIndex(m.near)}
 // big trunks within reach of a shot from a stand
 trunks(x,z,r){const L=[];for(const c of this.cells.values())for(const t of c)if(!t.small&&t.i!==undefined&&Math.hypot(t.x-x,t.z-z)<r)L.push(t);return L}
 sod(x,z,all){this.ring(this.sods,12,36,x,z,1,all?999:2)}
 bald(...L){for(const map of L)for(const[k,m]of map){m?.removeFromParent();m?.geometry.dispose();map.delete(k)}}
 show(v){this.g.visible=v;this.W.group.visible=!v;if(!v)this.bald(this.sods,this.brush)}
 dispose(){this.show(false);if(this.valley)land.y=null;this.g.removeFromParent();this.g.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose()});this.uS?.value?.dispose();this.uR?.value?.dispose();this.signs?.forEach(t=>t.dispose())}
 // the lie of the land from above, for the map in the corner
 get map(){if(this.pic)return this.pic;const n=(N-1)/2,c=this.pic=document.createElement('canvas'),H=this.H,M=this.M;c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n),was=land.k;land.k=this.k;const mix=(a,b,t)=>a.map((v,e)=>v+(b[e]-v)*t);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=i*4-HALF,Z=j*4-HALF,k=j*2*N+i*2,q=cover(X,Z),sh=(H[k]-H[k+N+1])*14;let r=mix([170,154,108],[58,76,56],q.timber);if(this.valley){r=mix(r,[190,160,100],q.cut);r=mix(r,[146,152,84],q.young);r=mix(r,[44,84,54],q.pines*.6)}if(this.valley&&V.posted(X,Z))r=mix(r,[196,110,48],.45);r=mix(r,[205,186,146],(this.valley?q.road:track(X,Z))*.95);if(this.river?H[k]<-.02:(this.valley?q.creek>.4:creekD(X,Z)<4.5))r=[104,148,170];im.data.set([...r.map(v=>v+Math.max(-30,Math.min(30,sh))),255],(j*n+i)*4)}x.putImageData(im,0,0);land.k=was;return c}
}
// where every tree in the valley grows: planted pines in rows, a cutover coming back, hardwoods and cane in the bottom, mixed timber on the hills
function timber(){const R=rnd(77),T=[],put=(x,z,k,s)=>T.push({x,z,k,s,a:R()*6.283,t:R()}),[X0,X1,Z0,Z1]=V.PINEBOX;
 for(let x=X0;x<X1;x+=V.PINEROW[0])for(let z=Z0;z<Z1;z+=V.PINEROW[1]){const px=x+(R()-.5)*.7,pz=z+(R()-.5)*.9;if(V.inPines(px,pz)>-1||R()<.10||cover(px,pz).timber<.55)continue;put(px,pz,5,(.50+R()*.12)*V.pineSize(px,pz))}
 const NI=Math.ceil(HALF/6.9);
 for(let i=-NI;i<NI;i++)for(let j=-NI;j<NI;j++){const x=(i+R()*.9)*6.9,z=(j+R()*.9)*6.9,r=R(),c=cover(x,z);if(V.inPines(x,z)<2)continue;
  if(c.young>.6){if(r<.42)put(x,z,5,.05+R()*.05);continue} // knee-high pines
  if(c.cut>.6){if(r<.012)put(x,z,R()<.6?4:R()<.5?0:3,.7+R()*.3);else if(r<.12)put(x,z,5,.06+R()*R()*.13);continue}
  if(c.timber<.35)continue;const e=1-Math.abs(c.timber*2-1);
  if(c.swamp>.5){if(r>.93)continue;const q=R();put(x,z,q<.34?3:q<.52?0:q<.66?7:q<.84?6:4,.8+R()*.55);continue}
  if(r>.84+.1*e)continue;const hard=fbm(x*.012+40,z*.012)+V.hardwood(x,z);let k,s=.82+R()*.45;
  if(e>.15&&R()<.5){k=R()<.5?6:R()<.5?7:5;if(k===5)s*=.6}else if(hard<.53)k=R()<.80?5:R()<.6?6:1;else{const q=R();k=q<.26?0:q<.42?2:q<.55?1:q<.64?3:q<.86?5:6}
  put(x,z,k===5&&s>.7?4:k,s*(k===5?1.12:1))}return T}
// nobody hangs a stand behind a trunk
const inTheWay=t=>STANDS.some(s=>{if(!s.valley)return false;const x=t.x-s.x,z=t.z-s.z,d=Math.hypot(x,z),a=Math.atan2(x,-z)-s.yaw/57.3;return d<(s.clear||34)&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<s.arc/57.3*.6});
// plain carpentry: boards as [centre, size, colour], z towards the back of the stand
function carpentry(s,W){const L=[],wood=[.30,.245,.18],dark=[.17,.14,.105],camo=[.17,.19,.125],steel=[.085,.095,.075],b=(c,z,m)=>L.push([c,z,m]),R=rnd(s.x|0);
 if(s.type==='box'){const f=3.55;for(const x of[-.9,.9])for(const z of[-.9,.9])b([x,f/2,z],[.15,f+.3,.15],dark);for(const[x,z,a,d]of[[0,-.9,1.9,.07],[0,.9,1.9,.07],[-.9,0,.07,1.9],[.9,0,.07,1.9]]){b([x,f*.45,z],[a,.12,d],wood);b([x,f+.52,z],[a+.05,.94,d],camo);b([x,f+1.86,z],[a+.05,.30,d],camo)}
  b([0,f,0],[2,.1,2],wood);b([0,f+2.05,.05],[2.3,.07,2.4],dark);for(const x of[-.9,.9])for(const z of[-.9,.9])b([x,f+1.3,z],[.12,1.4,.12],dark);for(const x of[-.28,.28])b([x,f/2,1.06],[.07,f+1,.09],wood);for(let y=.35;y<f+.3;y+=.36)b([0,y,1.06],[.62,.06,.1],wood)}
 else if(s.type==='tree'){const f=s.h-.65;for(const x of[-.24,.24])b([x,f/2,-.75],[.05,f,.05],steel);for(let y=.3;y<f;y+=.34)b([0,y,-.75],[.48,.04,.05],steel);b([0,f,-.42],[.78,.05,.75],steel);b([0,f+.5,.08],[.6,.08,.34],[.10,.12,.08]);for(const x of[-.42,.42])b([x,f+.72,-.35],[.05,.05,.9],steel);b([0,f+.72,-.8],[.86,.07,.07],[.11,.13,.09]);for(const y of[f*.5,f+.05])b([0,y,-.3],[.05,.05,.9],steel)}
 else{for(let i=0;i<11;i++){const x=-1.7+i*.34;b([x,.34+R()*.1,-1.25+.12*Math.abs(i-5)+R()*.08],[.07+R()*.05,.75+R()*.3,.07],[.26,.22,.16])}b([0,.26,-1.12],[3.5,.2,.2],[.30,.25,.19]);b([0,.55,-1.08],[3.3,.13,.14],[.27,.23,.17]);b([.1,.2,.35],[1.4,.36,.36],[.28,.23,.17])}
 return planks(L,W)}
function planks(L,W){const R=rnd(L.length),P=[],Q=[],C=[],I=[];for(const[c,z,m]of L)for(let ax=0;ax<3;ax++)for(const d of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,o=P.length/3,k=.8+R()*.35;for(const[a,e]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],n=[0,0,0];p[ax]=c[ax]+d*z[ax]/2;p[u]=c[u]+a*z[u]/2;p[v]=c[v]+e*z[v]/2;n[ax]=d;P.push(...p);Q.push(...n);C.push(...m.map(x=>x*k))}d>0?I.push(o,o+1,o+2,o,o+2,o+3):I.push(o,o+2,o+1,o,o+3,o+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const m=new THREE.Mesh(g,W.mCarp??=W.atm(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}),{key:'carp'}));m.castShadow=m.receiveShadow=true;return m}
