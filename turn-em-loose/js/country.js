// The same woods, seen from a moving truck. The stand view is painted around one spot and cannot be moved through,
// so this keeps the whole block as tiles: solid ground, every tree, and brush laid down near the truck as it goes.
import * as THREE from '../lib/three.min.js?v=1';
import {rnd,fbm,ss,lerp,cover,height,creekD,waterStrip,roadMap,LINE,HALF,GATES,BRIDGEAT,SPURS,GLROAD,GLLANES,POLES,PENS} from './block.js?v=23';
import {TRUNK} from './world.js?v=23';
import {boxes} from './props.js?v=23';
const KIND=['oak','redoak','hickory','maple','beech','pine','cedar','poles'],TALL=[17,14.5,19,16,23,18,6.2,8.5],STRIP={woods:['woodsS',5.2],grass:['grassS',4.4],hay:['hayS',2.3],log:['logS',4.6],fern:['fern',3.6]};
const G=2,N=HALF*2/G+1,TILE=80,TN=HALF*2/TILE,BT=40,V3=THREE.Vector3;
// the one bridge, if the land has one
export const BRIDGE=BRIDGEAT;
export const onBridge=(x,z,m=0)=>{if(!BRIDGE)return null;const dx=x-BRIDGE.x,dz=z-BRIDGE.z,a=dx*BRIDGE.fx+dz*BRIDGE.fz,b=-dx*BRIDGE.fz+dz*BRIDGE.fx;return Math.abs(a)<BRIDGE.len+m&&Math.abs(b)<BRIDGE.half?{a,b}:null};
const instanced=F=>{const g=new THREE.InstancedBufferGeometry(),pq=new THREE.PlaneGeometry(1,1);g.index=pq.index;g.setAttribute('position',pq.attributes.position);g.setAttribute('uv',pq.attributes.uv);g.instanceCount=F.length;for(const[n,k]of[['iPos','p'],['iB','b'],['iR','r'],['iC','c']]){const a=new Float32Array(F.length*4);F.forEach((f,i)=>a.set(f[k],i*4));g.setAttribute(n,new THREE.InstancedBufferAttribute(a,4))}return g};
const lit=(x,z,c)=>1-.66*c.timber*ss(.34,.58,fbm(x*.06+3,z*.06+8));
export class Country{
 constructor(W,q){this.W=W;this.far=q.brushFar;this.dens=q.brush;this.g=new THREE.Group();this.g.visible=false;W.scene.add(this.g);this.brush=new Map();this.cells=new Map();this.ready=false;this.job=this.build()}
 // spend up to ms on building; true when the block is finished
 work(ms){if(this.ready)return true;const t=performance.now();while(performance.now()-t<ms)if(this.job.next().done){this.ready=true;break}return this.ready}
 *build(){
  const W=this.W,H=this.H=new Float32Array(N*N),M=new Uint8Array(N*N*4);
  for(let j=0;j<N;j++){for(let i=0;i<N;i++){const x=i*G-HALF,z=j*G-HALF,k=j*N+i,c=cover(x,z);H[k]=height(x,z,c);const leaf=(c.timber>.5?.55+.45*ss(.5,1,c.timber):0)*(1-c.field)*(1-c.lane),sand=Math.max((1-ss(2.6,5.6,creekD(x,z)))*.9,c.lane*.45*ss(.56,.7,fbm(x*.09,z*.09)));
    M[k*4]=Math.max(leaf,c.cut*.35)*255;M[k*4+1]=sand*255;M[k*4+2]=c.lane*.3*ss(.45,.65,fbm(x*.06+4,z*.06))*255;M[k*4+3]=(c.field>.4?1+c.field:Math.max(c.lane*.9,c.cut,c.pond*.7))*127}if(j%4===0)yield}
  this.materials();yield;
  const n=TILE/G,I=[1,2].map(s=>{const a=[];for(let j=0;j<n;j+=s)for(let i=0;i<n;i+=s){const p=j*(n+1)+i,q=p+s,r=p+s*(n+1),t=r+s;a.push(p,r,q,q,r,t)}return new THREE.BufferAttribute(new Uint16Array(a),1)});this.gt=[];
  const at=(i,j)=>H[Math.min(N-1,Math.max(0,j))*N+Math.min(N-1,Math.max(0,i))];
  for(let tz=0;tz<TN;tz++)for(let tx=0;tx<TN;tx++){const P=new Float32Array((n+1)**2*3),Q=new Int8Array((n+1)**2*4),A=new Uint8Array((n+1)**2*4),cx=(tx+.5)*TILE-HALF,cz=(tz+.5)*TILE-HALF;let k=0;
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++,k++){const a=tx*n+i,b=tz*n+j,dx=at(a-1,b)-at(a+1,b),dz=at(a,b-1)-at(a,b+1),l=Math.hypot(dx,2*G,dz);P.set([a*G-HALF-cx,at(a,b),b*G-HALF-cz],k*3);Q.set([dx/l*127,2*G/l*127,dz/l*127,0],k*4);A.set(M.subarray((b*N+a)*4,(b*N+a)*4+4),k*4)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q,4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array((n+1)**2*2),2));g.setAttribute('aMix',new THREE.BufferAttribute(A,4,true));g.setIndex(I[0]);g.boundingSphere=new THREE.Sphere(new V3(),TILE*.75);const m=new THREE.Mesh(g,this.mG);m.position.set(cx,0,cz);m.renderOrder=.5;m.receiveShadow=true;m.near=I[0];m.farI=I[1];this.gt.push(m);this.g.add(m);yield}
  // every tree on the block, and the dark each one leaves on the ground
  const SN=2048,S=new Float32Array(SN*SN).fill(1),dark=(x,z,r,a)=>{const X=(x+HALF)/(2*HALF)*SN,Z=(z+HALF)/(2*HALF)*SN,q=r/(2*HALF)*SN;for(let j=Math.max(0,Math.ceil(Z-q));j<=Math.min(SN-1,Z+q);j++)for(let i=Math.max(0,Math.ceil(X-q));i<=Math.min(SN-1,X+q);i++){const d=Math.hypot(i-X,j-Z)/q;if(d<1)S[j*SN+i]*=1-a*(1-d)*(1-d*.2)}};
  const L=Array.from({length:TN*TN},()=>[]);let c=0;for(const t of W.trees){const A=W.atlas.trees[KIND[t.k]],h=TALL[t.k]*t.s*(.94+t.t*.12),fl=(t.a*7%1)>.5,[u,v,w,hh]=A.r,small=t.k===5&&t.s<.35,sink=t.k===5?(small?.30:t.s<.7?.17:.05)*h:0,tx=Math.floor((t.x+HALF)/TILE),tz=Math.floor((t.z+HALF)/TILE);if(tx<0||tz<0||tx>=TN||tz>=TN||onBridge(t.x,t.z,6))continue;
   dark(t.x,t.z,t.k===6?2.4:3.2,.30);dark(t.x,t.z,1.5*Math.max(.6,t.s),.5);const l=L[tz*TN+tx],o={x:t.x,z:t.z,r:t.k===6?.35:small?.12:TRUNK[t.k]*t.s,small,tile:tz*TN+tx,i:l.length};
   l.push({p:[t.x,this.y(t.x,t.z)-.1-sink,t.z,h*A.asp*(small?1.3:1)],b:[h,fl?1-A.foot:A.foot,0,0],r:fl?[u+w,v,-w,hh]:A.r,c:[(t.k>3&&t.k<6?.98:.80)+.32*(t.t*5%1),lit(t.x,t.z,cover(t.x,t.z)),t.k===6||small?0:1,0]});
   const k=Math.floor(t.x/8)+','+Math.floor(t.z/8);(this.cells.get(k)||this.cells.set(k,[]).get(k)).push(o);if(++c%300===0)yield}
  const S8=new Uint8Array(SN*SN);for(let i=0;i<S8.length;i++)S8[i]=S[i]*255;const st=this.uS.value=new THREE.DataTexture(S8,SN,SN,THREE.RedFormat);st.minFilter=st.magFilter=THREE.LinearFilter;st.unpackAlignment=1;st.needsUpdate=true;yield;
  this.tt=L.map((F,i)=>{if(!F.length)return null;const g=instanced(F);g.boundingSphere=new THREE.Sphere(new V3(0,8,0),TILE*.72+9);const m=new THREE.Mesh(g,this.mT);m.position.set((i%TN+.5)*TILE-HALF,0,((i/TN|0)+.5)*TILE-HALF);m.customDepthMaterial=W.mForestD;m.castShadow=true;this.g.add(m);return m});yield;
  {const{P,A,I}=waterStrip();
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(A,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(I);const m=new THREE.Mesh(g,W.mWater);m.renderOrder=1;m.receiveShadow=true;this.g.add(m)}
  if(BRIDGE)this.g.add(bridge());for(const g of GATES)this.g.add(gate(g));if(POLES)this.power();for(const p of PENS)this.pen(p)}
 // where the club keeps its dogs: a row of wire runs under a tin roof with a barrel house in each, or the old dog wagon
 pen([name,x,z,a]){const L=[],R=rnd(x*7+z|0),wood=[.20,.155,.11,.92,0,0],pipe=[.40,.42,.43,.45,.7,0],tin=[.44,.45,.45,.42,.55,0],rust=[.30,.16,.09,.8,.2,0],blue=[.10,.21,.38,.6,0,0],dark=[.03,.03,.03,.9,0,0],y=this.y(x,z),A=Math.sin(-a),B=Math.cos(-a),solid=[],put=(u,v,r)=>solid.push([x+u*B+v*A,z-u*A+v*B,r]);
  if(/wagon/.test(name)){for(const s of[-1,1]){L.push([[0,.62,s*.95],[4.9,.16,.12],rust]);for(const u of[-.7,.45])for(let k=0;k<6;k++){const t=k*Math.PI/12,q=.40;L.push([[u,.42,s*1.12],[q*2*Math.cos(t-.785)*.98,q*2*Math.abs(Math.sin(t-.785))+.16,.2],dark])}}
   L.push([[0,.72,0],[5,.07,2.1],wood],[[3.2,.6,0],[1.6,.12,.12],rust],[[3.9,.33,0],[.1,.62,.1],rust]);
   for(let i=0;i<4;i++)for(const s of[-1,1]){const u=-1.8+i*1.2;L.push([[u,1.16,s*.5],[1.12,.8,.96],[.50,.50,.48,.5,.5,0]],[[u,1.16,s*.985],[.62,.56,.03],[.16,.17,.17,.6,.3,0]]);for(let k=-2;k<3;k++)L.push([[u+k*.11,1.16,s*1.01],[.02,.5,.02],pipe])}
   L.push([[0,1.62,0],[5.1,.05,2.3],tin]);for(const u of[-1.6,0,1.6])put(u,0,1.25)}
  else{const n=5,w=2.5,d=4.2,W2=n*w/2;for(let i=0;i<=n;i++){const u=-W2+i*w;for(const v of[-d/2,0,d/2])L.push([[u,1,v],[.06,2.1,.06],pipe]);for(const h of[.08,1,1.98])L.push([[u,h,0],[.04,.04,d],pipe]);for(let k=1;k<14;k++)L.push([[u,1,-d/2+k*d/14],[.012,1.9,.012],pipe])}
   for(const v of[-d/2,d/2]){for(const h of[.08,.7,1.35,1.98])L.push([[0,h,v],[n*w,.035,.035],pipe]);for(let k=1;k<n*8;k++)L.push([[-W2+k*w/8,1,v],[.012,1.9,.012],pipe])}
   for(let i=0;i<n;i++){const u=-W2+(i+.5)*w;L.push([[u,.42,1.1],[.92,.62,.62],blue],[[u,.42,1.1],[.72,.82,.64],blue],[[u,.42,1.1],[.94,.36,.84],blue],[[u,.42,.67],[.34,.38,.02],dark],[[u-.7,.14,-1.4],[.34,.2,.34],[.36,.37,.37,.4,.6,0]])}
   for(let k=0;k<n*w/.4;k++)L.push([[-W2-.2+k*.4,2.42+(k%2)*.025,.7],[.4,.03,3.2],R()<.12?rust:tin]);for(const u of[-W2,0,W2])for(const v of[-.7,2.1])L.push([[u,1.2,v],[.1,2.4,.1],wood]);for(let u=-W2+.6;u<W2;u+=1.2)for(const v of[-1.6,-.6,.4,1.4])put(u,v,.6)
   // the sign out front
   }
  const g=boxes(L);g.position.set(x,y,z);g.rotation.y=-a;this.g.add(g);
  const cv=document.createElement('canvas');cv.width=512;cv.height=160;const q=cv.getContext('2d');q.fillStyle='#d9cda8';q.fillRect(0,0,512,160);for(let i=0;i<60;i++){q.fillStyle=`rgba(90,70,40,${R()*.12})`;q.fillRect(0,R()*160,512,1+R()*2)}q.fillStyle='#2b3a24';q.font='700 58px "Zilla Slab",serif';q.textAlign='center';q.fillText(name,256,72);q.font='600 34px "Barlow Condensed",sans-serif';q.fillText('Peaceful Valley Hunting Club',256,126);
  const T=new THREE.CanvasTexture(cv);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;const s=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.69),new THREE.MeshStandardMaterial({map:T,roughness:.9,fog:false})),sg=boxes([[[0,1.5,.05],[2.3,.78,.05],wood],[[-1,.9,.09],[.1,1.9,.1],wood],[[1,.9,.09],[.1,1.9,.1],wood]]);s.position.set(0,1.5,.02);s.rotation.y=Math.PI;const m=new THREE.Group();m.add(sg,s);const X=x+7.6*B-4.6*A,Z=z-7.6*A-4.6*B;m.position.set(X,this.y(X,Z),Z);m.rotation.y=-a;this.g.add(m);put(7.6,-4.6,.5);
  for(const[X,Z,r]of solid){const k=Math.floor(X/8)+','+Math.floor(Z/8);(this.cells.get(k)||this.cells.set(k,[]).get(k)).push({x:X,z:Z,r,small:false,pole:1})}}
 // a power line up the right of way: creosote poles, a crossarm, and three wires that sag between them
 power(){const L=[],w=[],R=rnd(21),top=10.6,P=[];for(let x=POLES.x0;x<HALF;x+=POLES.step)P.push([x,this.y(x,POLES.z)]);
  P.forEach(([x,y],i)=>{const z=POLES.z,v=.8+R()*.4,c=[.17*v,.125*v,.09*v,.95,0,0],g=[.42,.45,.46,.4,0,0],X=x;L.push([[X,y+top/2-.4,z],[.30,top+.8,.30],c],[[X,y+top-.6,z],[.12,.14,2.6],c],[[X,y+top-1.5,z+.3],[.42,.8,.42],i%4===2?g:c]);
   this.cells.set(Math.floor(x/8)+','+Math.floor(z/8),[...(this.cells.get(Math.floor(x/8)+','+Math.floor(z/8))||[]),{x,z,r:.17,small:false,pole:1}]);
   const n=P[i+1];if(n)for(const[o,h]of[[-1.2,top-.45],[0,top+.12],[1.2,top-.45]])for(let k=0;k<14;k++)for(const t of[k/14,(k+1)/14])w.push(x+(n[0]-x)*t,y+h+(n[1]-y)*t-5.2*t*(1-t),z+o)});
  this.g.add(boxes(L));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(w,3));this.g.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x14161a,transparent:true,opacity:.6})))}
 materials(){this.uMe={value:new THREE.Vector4(0,0,-1,0)};const W=this.W,b=W.mForest,mk=fade=>{const m=b.clone();m.uniforms={...b.uniforms,uMe:this.uMe,uFade:{value:new THREE.Vector4(...fade)}};m.transparent=false;m.alphaToCoverage=true;m.depthWrite=true;
   // uMe: where your machine is from the camera, so what grows between the two thins out
   // edges come from the pixel's own coverage, so nothing has to be drawn in order and the camera is free to move
   m.fragmentShader=b.fragmentShader.replace('void main(){','uniform vec4 uFade,uMe;void main(){').replace('if(c.a<.03)discard;','{float D=length(vFV);c.a=clamp((c.a-.36)/max(fwidth(c.a)*1.2,.22)+.5,0.,1.)*smoothstep(uFade.x,uFade.y,D)*smoothstep(uFade.w,uFade.z,D);float t=dot(vFV,uMe.xyz)/dot(uMe.xyz,uMe.xyz);c.a*=1.-uMe.w*(1.-smoothstep(.9,1.05,t))*smoothstep(1.9,.8,length(vFV-uMe.xyz*t));}if(c.a<.08)discard;');return m};
  this.mT=mk([3,6.5,2e3,3e3]);this.mB=mk([1.5,4.5,this.far*.72,this.far]);this.mN=mk([.5,1.8,20,31]);this.uS={value:null};this.uR={value:null};if(roadMap){const{D,N:n}=roadMap(),t=this.uR.value=new THREE.DataTexture(D,n,n,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true}this.uTr={value:new THREE.Vector4(0,0,0,1)};this.uTs={value:new THREE.Vector2(2.1,.6)};
  const base=W.mGround,m=this.mG=new THREE.MeshStandardMaterial({map:W.T.leaves,roughness:.97}),spur=SPURS.map(s=>s.gl).join('');
  m.onBeforeCompile=(s,r)=>{base.onBeforeCompile(s,r);s.uniforms.uShade=this.uS;s.uniforms.uRoad=this.uR;s.uniforms.uTr=this.uTr;s.uniforms.uTs=this.uTs;s.vertexShader=s.vertexShader.replace('vMix=aMix;','vMix=aMix*vec4(1.,1.,1.,2.008);');let f=s.fragmentShader;const a=f.indexOf('vec2 q,dq,ex,ey;'),z=f.indexOf('return mix(a,b,smoothstep(.40,.60'),e=f.indexOf('}',z)+1;
   f=f.slice(0,a)+`uniform vec4 uTr;uniform vec2 uTs;vec2 gP;void ring(vec2 P,vec2 a,vec2 b,float c,float d){gP=P;}
    vec3 lay(sampler2D t,float k,float seed){vec3 a=texture2D(t,gP*k*.8+seed).rgb,b=texture2D(t,mat2(.8,.6,-.6,.8)*gP*k*.43+seed*3.).rgb;return mix(a,b,smoothstep(.35,.65,vn(gP*.23+seed)+dot(b-a,vec3(.33))));}
    float rut(float d,float h,float g){return 1.-smoothstep(h*.6,h*1.3,abs(abs(d)-g));}
    ${roadMap?`uniform sampler2D uRoad;float bare(vec2 p,float w){vec4 t=texture2D(uRoad,p/${(HALF*2).toFixed(1)}+.5);float d=length((t.rg-.5)*16.06),g=(1.-smoothstep(2.6,3.9,d+w))*(.74+.26*rut(d,.5,1.1)),q=rut(d,.4,.85)*.8;return max(mix(q,g,t.b),t.a*.8);}`:`float bare(vec2 p,float w){float rz=abs(p.y-(${GLROAD})),r=(1.-smoothstep(2.6,3.9,rz+w))*(.74+.26*rut(rz,.5,1.1));${GLLANES}${spur}return r;}`}
    `+f.slice(e);
   f=f.replace('vMix.y+(n3-.5)*.34','max(vMix.y,bare(P,(n2-.5)*.9))+(n3-.5)*.34').replace(/vec2 sq=\(P-uEye\.xz\)[^;]*;float sh=[^;]*;c\*=[^;]*;/,'float sh=texture2D(uShade,P/'+(HALF*2).toFixed(1)+'+.5).r;{vec2 d=P-uTr.xy,q=abs(vec2(dot(d,uTr.zw),dot(d,vec2(-uTr.w,uTr.z))));sh*=1.-.62*smoothstep(uTs.x+1.,uTs.x,q.x)*smoothstep(uTs.y+.9,uTs.y,q.y);}c*=mix(1.,sh,1.-uSnow*.45);');f=f.replace('+.12-vMix.y*.5','+.12-vMix.y*.3-bare(P,0.)*.42');s.fragmentShader=f;this.src=f};
  m.customProgramCacheKey=()=>'country';m.fog=false}
 // ground under a wheel: the same triangles that are drawn, or the bridge deck
 y(x,z){const u=Math.min(N-1.001,Math.max(0,(x+HALF)/G)),v=Math.min(N-1.001,Math.max(0,(z+HALF)/G)),i=u|0,j=v|0,a=u-i,b=v-j,H=this.H,k=j*N+i,h=a+b<1?H[k]+(H[k+1]-H[k])*a+(H[k+N]-H[k])*b:H[k+N+1]+(H[k+N]-H[k+N+1])*(1-a)+(H[k+1]-H[k+N+1])*(1-b);const o=onBridge(x,z,2.5);return o?Math.max(h,lerp(BRIDGE.y,h,ss(BRIDGE.len,BRIDGE.len+2.5,Math.abs(o.a)))):h}
 *close(x,z,r){for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++)for(const t of this.cells.get(i+','+j)||[])if(!t.down&&Math.hypot(t.x-x,t.z-z)<r+t.r)yield t}
 // run over a sapling and it lies down
 flatten(t){t.down=1;const a=this.tt[t.tile].geometry.attributes.iB;a.setX(t.i,a.getX(t.i)*.12);a.needsUpdate=true}
 plantTile(i,j){const R=rnd(i*7919+j*104729+5),F=[],AT=this.W.atlas.strips,x0=i*BT,z0=j*BT;
  const strip=(kind,x,z,k,win,max,tint)=>{const[n,full]=STRIP[kind],A=AT[n],[u,v,w,hh]=A.r,W=full*k*win,h=Math.min(full*k/A.asp,max),o=(1-win)*R(),r=[u+w*o,v,w*win,hh];if(R()<.5){r[0]+=r[2];r[2]*=-1}F.push({p:[x,this.y(x,z)-.07,z,W],b:[h,.5,0,1],r,c:[(tint||(kind==='hay'?.88:kind==='woods'?.84:.9))+R()*.25,lit(x,z,cover(x,z)),kind==='hay'?-1:kind==='grass'?-2:0,1]})};
  for(let n=BT*BT*this.dens;n>0;n--){const x=x0+R()*BT,z=z0+R()*BT,c=cover(x,z),r=R(),e=1-Math.abs(c.timber*2-1);if(creekD(x,z)<3.6||c.road>.25||onBridge(x,z,3)||c.lane>.4&&Math.min(...[c.spur>.3?0:99])<1)continue;
   if(c.field>.6){if(r<.8)strip('hay',x,z,.5+R()*.5,.4+R()*.3,.26,.8)}
   else if(c.cut>.6)strip(r<.5?'grass':r<.94?'woods':'log',x,z,.45+R()*.6,.3+R()*.3,r>.94?.6:1.15)
   else if(c.lane>.5||c.pond>.5){if(fbm(x*.09+9,z*.09)<.36&&r<.5||r>.8)continue;strip(r<.5?'hay':'grass',x,z,.35+R()*.5,.3+R()*.3,.5)}
   else if(e>.4)strip(r<.55?'woods':'grass',x,z,.55+R()*.55,.3+R()*.3,1.5);
   else{if(R()<(c.swamp>.5?.2:c.pines>.5?.6:.45))continue;strip(c.swamp>.5&&R()<.6||R()<.35?'fern':'woods',x,z,.5+R()*.5,.3+R()*.3,c.swamp>.5?1.8:1.1)}}
  if(!F.length)return null;const g=instanced(F);g.boundingSphere=new THREE.Sphere(new V3(0,0,0),BT*.72+4);const m=new THREE.Mesh(g,this.mB);m.position.set(x0+BT/2,this.y(x0+BT/2,z0+BT/2),z0+BT/2);m.renderOrder=.2;this.g.add(m);return m}
 // the grass and litter right around your boots, only while you are on foot
 sod(x,z,on,all){const S=12,R0=on?30:0,ci=Math.floor(x/S),cj=Math.floor(z/S),want=[];this.sods??=new Map();if(on)for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){const d=Math.hypot((i+.5)*S-x,(j+.5)*S-z),k=i+','+j;if(d<R0+6&&!this.sods.has(k))want.push([d,i,j,k])}want.sort((a,b)=>a[0]-b[0]);for(const[,i,j,k]of all?want:want.slice(0,2))this.sods.set(k,this.sodTile(i,j,S));
  for(const[k,m]of this.sods){const[i,j]=k.split(',');if(!on||Math.hypot((+i+.5)*S-x,(+j+.5)*S-z)>R0+16){m?.removeFromParent();m?.geometry.dispose();this.sods.delete(k)}}}
 sodTile(i,j,S){const R=rnd(i*3301+j*50021+9),F=[],AT=this.W.atlas.strips,x0=i*S,z0=j*S;for(let n=S*S*this.dens*3.4;n>0;n--){const x=x0+R()*S,z=z0+R()*S,c=cover(x,z),r=R();if(creekD(x,z)<3.6||c.road>.3||onBridge(x,z,3))continue;const open=c.lane>.5||c.pond>.5,kind=c.field>.6?'hay':open||c.cut>.6?r<.4?'hay':'grass':r<.5?'litter':r<.62?'woods':r<.7?'fern':'';if(!kind||open&&fbm(x*.09+9,z*.09)<.36&&r<.5)continue;
   const[sn,full]=kind==='litter'?[AT.litter?'litter':'woodsS',3.2]:STRIP[kind],A=AT[sn],[u,v,w,hh]=A.r,k=.3+R()*.35,win=.3+R()*.35,W=full*k*win,h=Math.min(full*k/A.asp,kind==='litter'?.12:kind==='grass'||kind==='hay'?.42:.6),o=(1-win)*R(),q=[u+w*o,v,w*win,hh];if(R()<.5){q[0]+=q[2];q[2]*=-1}F.push({p:[x,this.y(x,z)-.05,z,W],b:[h,.5,0,1],r:q,c:[(kind==='hay'?.88:kind==='litter'?.7:.9)+R()*.25,lit(x,z,c),kind==='hay'?-1:kind==='grass'?-2:0,1]})}
  if(!F.length)return null;const g=instanced(F);g.boundingSphere=new THREE.Sphere(new V3(0,0,0),S*.72+3);const m=new THREE.Mesh(g,this.mN);m.position.set(x0+S/2,this.y(x0+S/2,z0+S/2),z0+S/2);m.renderOrder=.2;this.g.add(m);return m}
 // keep brush laid down around the truck. all=true fills it in at once
 around(x,z,all){const r=this.far+BT*.7,ci=Math.floor(x/BT),cj=Math.floor(z/BT),n=Math.ceil(r/BT),want=[];for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){const d=Math.hypot((i+.5)*BT-x,(j+.5)*BT-z),k=i+','+j;if(d<r&&!this.brush.has(k))want.push([d,i,j,k])}want.sort((a,b)=>a[0]-b[0]);for(const[,i,j,k]of all?want:want.slice(0,1))this.brush.set(k,this.plantTile(i,j));
  for(const[k,m]of this.brush){const[i,j]=k.split(',');if(Math.hypot((+i+.5)*BT-x,(+j+.5)*BT-z)>r+BT){m?.removeFromParent();m?.geometry.dispose();this.brush.delete(k)}}
  for(const m of this.gt){const i=Math.hypot(m.position.x-x,m.position.z-z)<190?m.near:m.farI;if(m.geometry.index!==i)m.geometry.setIndex(i)}}
 show(v){this.g.visible=v;this.W.group.visible=!v;if(!v){this.sod(0,0,false);for(const m of this.brush.values()){m?.removeFromParent();m?.geometry.dispose()}this.brush.clear()}}
}
// planks on creosote beams with a rail each side. x runs along the road
export function bridge(){const B=BRIDGE,L=[],R=rnd(8),ys=[-B.len-1,B.len+1].map(a=>height(B.x+B.fx*a,B.z+B.fz*a));B.y=Math.max(...ys)+.10;const wood=k=>{const v=k*(.8+R()*.4);return[.23*v,.185*v,.135*v,.9,0,0]};
 for(let x=-B.len+.15;x<B.len;x+=.3)L.push([[x,-.07,0],[.28,.1,B.half*2],wood(1)]);for(const s of[-1,1]){for(let i=0;i<6;i++)L.push([[-B.len+1.5+i*3,.0,s*.86],[2.96,.06,.62],wood(1.35)]);
  for(let x=-B.len;x<=B.len+.01;x+=2.25)L.push([[x,.42,s*(B.half-.1)],[.16,1.1,.16],wood(.6)]);L.push([[0,.92,s*(B.half-.1)],[B.len*2+.3,.12,.18],wood(1)],[[0,.50,s*(B.half-.2)],[B.len*2+.3,.16,.06],wood(1)],[[0,.12,s*(B.half-.2)],[B.len*2,.18,.18],wood(.7)]);
  for(const e of[-1,1])L.push([[e*(B.len+.35),.55,s*(B.half+.02)],[.05,.9,.28],[.75,.55,.02,.6,0,0]],[[e*(B.len+.38),.55,s*(B.half+.02)],[.03,.16,.30],[.02,.02,.02,.7,0,0]])}
 for(const z of[-2,-.7,.7,2])L.push([[0,-.32,z],[B.len*2,.4,.28],wood(.4)]);for(const x of[-4.4,4.4])for(const z of[-2,0,2])L.push([[x,-1.6,z],[.32,2.6,.32],wood(.4)]);
 const m=boxes(L);m.position.set(B.x,B.y,B.z);m.rotation.y=-Math.atan2(B.fz,B.fx);return m}
// a pipe gate where the club road leaves the block
function gate([x,z,h,s]){const y=height(x,z),c=[.62,.42,.02,.5,.3,0],w=[.16,.13,.1,.9,0,0],L=[[[0,.75,-4.1],[.2,1.9,.2],w],[[0,.75,4.1],[.2,1.9,.2],w],[[0,1.12,0],[.07,.07,8],c],[[0,.45,0],[.07,.07,8],c],[[-s*.04,.8,0],[.03,.5,.75],[.8,.76,.1,.6,0,0]],[[-s*.06,.86,0],[.02,.08,.55],[.03,.03,.03,.8,0,0]],[[-s*.06,.72,0],[.02,.05,.55],[.03,.03,.03,.8,0,0]]];for(const q of[-4,-2,0,2,4])L.push([[0,.78,q],[.06,.7,.06],c]);const m=boxes(L);m.position.set(x,y,z);m.rotation.y=Math.PI/2-h;return m}
