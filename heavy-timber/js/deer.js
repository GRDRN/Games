// Whitetail deer and elk: skinned body, fur, antlers grown and scored the Boone and Crockett way, gaits and anatomy.
// Both share one skeleton layout. A record with sp:'elk' makes an elk; load it once with loadElk.
import * as THREE from '../lib/three.min.js?v=2';
import {rnd,mesh} from './world.js?v=15';
const V3=THREE.Vector3,IN=.0254,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;

let W,shellTex;
// what differs between the two. neck: line the neck swells about, hd: where the head starts, ant: antler seat on the head bone, graze/browse/bugle: neck1, neck2 and head angles
const SP={
 deer:{sink:[.045,.075],joints:{f:{a:[.31,.79],b:[.20,.60],c:[.24,.33],d:[.26,.08]},r:{a:[-.52,.81],b:[-.43,.60],c:[-.64,.40],d:[-.65,.07]}},alert:[.38,.25,-.57],geos:{},hair:{},hs:[1.16,1.08],len:1,neck:[.28,.34,.80,1.06,.60,.72],hd:.60,ant:[.028,.100,.036],graze:[-1.10,-.38,.42],browse:[-.52,-.30,.30],bugle:[.1,.1,.7],bed:[.53,.60,.05,.3,.18,.09,0,-.2,-.5],bound:1,flag:1,vital:[.12,.70,0],
  kinds:{fawn:[.80,.94,1],doe:[.80,.97,1],young:[.92,.96,0],mature:[1.04,1.0,0],heavy:[1.13,1.03,0]}},
 elk:{sink:[.012,.045],joints:{f:{a:[.31,.79],b:[.185,.515],c:[.235,.285],d:[.26,.08]},r:{a:[-.52,.81],b:[-.41,.560],c:[-.655,.305],d:[-.65,.07]}},alert:[.23,.17,-.36],geos:{},hair:{},hs:[1.02,.97],len:1.0,nw:.48,neck:[.28,.44,.77,1.12,.72,.84],hd:.80,ant:[.040,.112,.046],graze:[-1.24,-.52,.60],browse:[-.55,-.34,.42],bugle:[.12,.02,.78],bed:[.46,.64,.05,0,.06,.05,0,-.2,-.45],bound:.62,flag:0,vital:[.13,.64,0],
  kinds:{fawn:[.62,.88,0],doe:[.72,.95,0],young:[.84,.95,0],mature:[1.07,1.02,0],heavy:[1.14,1.05,0]}}};
const spOf=r=>SP[r.sp==='elk'?'elk':'deer'];
export const loadDeer=(world,tick)=>loadAnimal(world,'deer',tick),loadElk=(world,tick)=>loadAnimal(world,'elk',tick);
async function loadAnimal(world,name,tick){
 W=world;const S=SP[name],[b,j,t]=await Promise.all([mesh(name),fetch(`assets/${name}.json`).then(r=>r.json()),world.tex(`assets/${name}.webp`)]);
 const [n,ni]=new Uint32Array(b,0,2);let o=12;const take=(A,k)=>{const a=new A(b.slice(o,o+k*A.BYTES_PER_ELEMENT));o+=k*A.BYTES_PER_ELEMENT;return a};
 S.base={n,p:take(Float32Array,n*3),u:take(Float32Array,n*2),i:take(Uint32Array,ni),nn:take(Int8Array,n*4),si:take(Uint8Array,n*4),sw:take(Uint8Array,n*4),a:take(Uint8Array,n*4)};S.rig=j;t.anisotropy=8;S.map=t;if(!shellTex)noiseTex();tick?.()}
function noiseTex(){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),im=x.createImageData(256,256),R=rnd(5),g=new Float32Array(65536);for(let i=0;i<65536;i++)g[i]=R();
 for(let i=0;i<65536;i++){const y=i>>8,k=i&255,v=g[i]*.7+g[((y+1&255)<<8)+k]*.3;im.data.set([v*255,g[i]*255,0,255],i*4)}x.putImageData(im,0,0);shellTex=new THREE.CanvasTexture(c);shellTex.wrapS=shellTex.wrapT=THREE.RepeatWrapping}

function geometry(S,kind){
 const{geos,base}=S,[n0,nl,y0,y1,e0,e1]=S.neck;if(geos[kind])return geos[kind];const k=S.kinds[kind],p=base.p.slice();
 for(let i=0;i<base.n;i++){let x=p[i*3],y=p[i*3+1],z=p[i*3+2];
  // neck swells in the rut; does stay slim
  const s=clamp((x-n0)/nl),cy=lerp(y0,y1,s),w=ss(S.nw?.12:.24,S.nw||.40,x)*(1-ss(e0,e1,x))*(y>.55?1:0);if(base.a[i*4+2]<60){y=lerp(y,cy+(y-cy)*k[0],w);z*=lerp(1,k[0],w);
   const trunk=(1-ss(.28,.40,x))*ss(.46,.60,y);z*=lerp(1,k[1],trunk);if(y<.74)y-=(k[1]-1)*trunk*.55*ss(.46,.62,y)*(1-Math.abs(x+.1)*.6);
   if(k[2]&&x>.58&&x<.72){const lim=1.178+.03*Math.abs(z)/.08*0;if(y>lim&&Math.abs(z)<.062)y=lim+(y-lim)*.15}}
  p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z}
 const g=new THREE.BufferGeometry(),B=(a,n,norm)=>new THREE.BufferAttribute(a,n,norm);
 g.setAttribute('position',B(p,3));g.setAttribute('uv',B(base.u,2));g.setAttribute('normal',B(base.nn,4,true));g.setAttribute('skinIndex',B(base.si,4));g.setAttribute('skinWeight',B(base.sw,4,true));g.setAttribute('aAux',B(base.a,4,true));g.setIndex(B(base.i,1));
 g.boundingSphere=new THREE.Sphere(new V3(0,.7,0),1.6);return geos[kind]=g}

// ---------- hair: small curved cards of 34 hairs each, rooted on the skin and coloured by the coat under them
let tuft;
function tuftTex(){
 const w=128,h=256,R=rnd(8),N=()=>(R()+R()+R()+R()-2)*1.7,c=document.createElement('canvas');c.width=w*4;c.height=h;const x=c.getContext('2d');x.lineCap='round';
 for(let k=0;k<4;k++)for(let j=0;j<20;j++){const x0=k*w+w/2+clamp(N()*.13,-.4,.4)*w,off=(x0-k*w-w/2)/w,L=h*(.35+.63*R())*(1-.8*Math.abs(off)),b=N()*.13*w+off*w*.25,s=150+R()*60,lw=2.2+R()*2.2;let px=x0,py=h;
  for(let i=1;i<=10;i++){const q=i/10,nx=clamp(x0+b*q**1.8,k*w+2,(k+1)*w-2),ny=h-L*q,v=Math.min(255,s*(.80+.22*q))|0;x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=Math.max(.5,lw*(1-q*.93)**.6);x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny}}
 tuft=new THREE.CanvasTexture(c);tuft.anisotropy=4}
function hair(S,kind,count){
 if(S.hair[kind])return S.hair[kind];if(!tuft)tuftTex();
 const g0=geometry(S,kind),elk=S===SP.elk,H0=S.hd,P=g0.attributes.position.array,{i:I,u:U,nn:N,si,sw,a:A}=S.base,R=rnd(4),nT=I.length/3,cum=new Float32Array(nT);let tot=0;
 for(let t=0;t<nT;t++){const[a,b,c]=[I[t*3],I[t*3+1],I[t*3+2]],e=[0,1,2].map(k=>P[b*3+k]-P[a*3+k]),f=[0,1,2].map(k=>P[c*3+k]-P[a*3+k]),fu=[a,b,c].map(v=>A[v*4]/255),x=(P[a*3]+P[b*3]+P[c*3])/3,y=(P[a*3+1]+P[b*3+1]+P[c*3+1])/3;
  if(Math.min(...fu)>.12)tot+=Math.hypot(e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0])*((fu[0]+fu[1]+fu[2])/3)**.7*(1+2.2*clamp((x-H0)/.05))*(x<-.66&&y>.55&&!elk?1.8:1);cum[t]=tot}
 const wide=.8*Math.sqrt(26000/count),nv=count*6,p=new Float32Array(nv*3),n=new Int8Array(nv*4),uv=new Float32Array(nv*2),tv=new Float32Array(nv*2),xi=new Uint8Array(nv*4),xw=new Uint8Array(nv*4),ax=new Uint8Array(nv*4),ix=new Uint32Array(count*12),nm=new V3,d=new V3,s=new V3,o=new V3,q=new V3,G=()=>(R()+R()+R()-1.5)*.32;
 for(let c=0;c<count;c++){const z=R()*tot;let lo=0,hi=nT-1;while(lo<hi){const m=lo+hi>>1;cum[m]<z?lo=m+1:hi=m}
  let a=R(),b=R();if(a+b>1){a=1-a;b=1-b}const w=[1-a-b,a,b],v=[I[lo*3],I[lo*3+1],I[lo*3+2]],mix=(B,S,k)=>B[v[0]*S+k]*w[0]+B[v[1]*S+k]*w[1]+B[v[2]*S+k]*w[2],best=v[w.indexOf(Math.max(...w))];
  o.set(mix(P,3,0),mix(P,3,1),mix(P,3,2));nm.set(mix(N,4,0),mix(N,4,1),mix(N,4,2)).normalize();const L=mix(A,4,0)/255,leg=clamp((.56-o.y)/.1),hd=clamp((o.x-H0)/.05),tail=!elk&&o.x<-.66&&o.y>.55,mane=elk?ss(.72,.98,L)*(kind==='doe'||kind==='fawn'?.35:1):0,nk=clamp((o.x-.26)/.12)*(1-hd);
  // which way it lies: back and down the flank, down the legs and tail, swept back on the neck and face
  if(tail)d.set(-.05,-1,0);else{d.set(-1,-.42,0).lerp(q.set(-.12,-1,0),leg).lerp(q.set(-.65,-.75,0),nk).lerp(q.set(-1,.25,0),hd)}d.z+=Math.sign(o.z)*.12;d.x+=G();d.y+=G();d.z+=G();d.addScaledVector(nm,-d.dot(nm)).normalize();
  const ln=(.014+.036*L)*(1-.45*hd)*(1-.3*leg)*(tail?1.7:1)*(1+2.4*mane)*(elk?.8:1)*(.75+R()*.5),wd=ln*(.4+R()*.15)*wide,lift=ln*(tail?.06:.10+.05*mane)*(.6+R()*.7),k=R()*4|0;s.crossVectors(nm,d);
  [[0,-.05],[.5,.7],[1,.95]].forEach(([t,up],row)=>{for(let e=0;e<2;e++){const j=c*6+row*2+e,sd=e?1:-1;q.copy(o).addScaledVector(d,ln*t).addScaledVector(nm,lift*up-.0015).addScaledVector(s,wd*.5*sd).toArray(p,j*3);
   n[j*4]=nm.x*127;n[j*4+1]=nm.y*127;n[j*4+2]=nm.z*127;uv[j*2]=mix(U,2,0);uv[j*2+1]=mix(U,2,1);tv[j*2]=(k+.5+.49*sd)/4;tv[j*2+1]=t;for(let m=0;m<4;m++){xi[j*4+m]=si[best*4+m];xw[j*4+m]=sw[best*4+m];ax[j*4+m]=A[best*4+m]}}});
  ix.set([0,3,1,0,2,3,2,5,3,2,4,5].map(e=>e+c*6),c*12)}
 const g=new THREE.BufferGeometry(),B=(a,k,f)=>new THREE.BufferAttribute(a,k,f);g.setAttribute('position',B(p,3));g.setAttribute('normal',B(n,4,true));g.setAttribute('uv',B(uv,2));g.setAttribute('aT',B(tv,2));g.setAttribute('skinIndex',B(xi,4));g.setAttribute('skinWeight',B(xw,4,true));g.setAttribute('aAux',B(ax,4,true));g.setIndex(B(ix,1));g.boundingSphere=g0.boundingSphere;return S.hair[kind]=g}

function coat(o,shell=-1){
 const m=new THREE.MeshStandardMaterial({map:o.S.map,roughness:.86,envMapIntensity:.9});if(shell>=0){m.side=THREE.DoubleSide;m.alphaTest=.42;m.alphaToCoverage=true}else{m.bumpMap=o.S.map;m.bumpScale=1.6}
 W.atm(m,{key:shell<0?'coat4':'hair3',uniforms:{uW:{value:o.wounds},uRip:{value:o.rip},uTone:{value:o.tone},uCow:{value:o.cow},uSh:{value:shell},uNoise:{value:shellTex},uTuft:{value:tuft||null},uWet:{value:0}},
  vh:(shell<0?'':'attribute vec2 aT;varying vec2 vT;')+'attribute vec4 aAux;varying vec4 vA;varying vec3 vM;uniform float uSh;uniform vec2 uRip;uniform vec4 uW[2];',
  // the hide ripples away from where a bullet went in, seen only in slow motion
  v:'vA=aAux;vM=position;if(uRip.y>0.){float rd=distance(position,uW[0].xyz),rf=uRip.x*.62;transformed+=normal*uRip.y*.022*exp(-uRip.x*2.6)*sin((rd-rf)*34.)*smoothstep(rf+.05,rf-.02,rd)*exp(-rd*3.2)*step(aAux.y,.3);}'+(shell<0?'':'vT=aT;'),
  fh:(shell<0?'':'#undef DOUBLE_SIDED\nvarying vec2 vT;uniform sampler2D uTuft;')+'varying vec4 vA;varying vec3 vM;uniform vec4 uW[2];uniform vec3 uTone;uniform float uCow;uniform float uSh;uniform sampler2D uNoise;float gW=0.;',
  f:`#include <map_fragment>
   diffuseColor.rgb*=mix(vec3(1.),uTone,step(vA.z,.1));
   ${shell<0?'':'{vec4 h=texture2D(uTuft,vT);vec2 g=fwidth(vT)*vec2(512.,256.);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv,5.).rgb,.65);diffuseColor.a=min(1.,h.a*(1.+.12*max(0.,log2(max(g.x,g.y)))))*(1.-.35*vT.y);diffuseColor.rgb*=clamp(h.rgb/max(h.a,.05),.45,.74)*1.5;}'}
   diffuseColor.rgb*=1.+uCow*(1.-smoothstep(.02,.15,dot(diffuseColor.rgb,vec3(.3,.6,.1))))*step(vA.y,.3); // cows and calves are paler where a bull is dark
   for(int i=0;i<2;i++)if(uW[i].w>0.){vec3 q=vM-uW[i].xyz;q.y=q.y>0.?q.y*1.3:q.y*.45;float d=length(q)+.012*(texture2D(uNoise,vM.xy*1.7+vM.z).r-.5);gW=max(gW,1.-smoothstep(uW[i].w*.55,uW[i].w,d));}
   diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.67,.59),smoothstep(80.,190.,length(vFV))); // far off, a deer reads darker than dry grass, as in photographs
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.004,.003),gW*.9);`,
  fr:'roughnessFactor=mix(mix(roughnessFactor,.16,vA.y),.22,gW);',
  fe:'{float ao=vA.w;diffuseColor.rgb*=mix(1.,ao*ao,.55);float fr=pow(1.-abs(dot(normalize(vFV),normal)),3.);float bk=pow(max(dot(normalize(vFV)*mat3(viewMatrix),uSun),0.),4.);totalEmissiveRadiance+=diffuseColor.rgb*(uSunC*(bk*fr*1.3)+vec3(.10,.11,.13)*fr);}'});
 return m}

// ---------- antlers. spec (inches): spread, L/R beams, tines [G1..], circumferences, abnormal points
export function growAntlers(b){ // b: buck or bull record {sp, seed, age, gene(0..1.6)}
 if(b.sp==='elk')return growElk(b);
 const R=rnd(b.seed),a=b.age,g=b.gene,L=!!b.legend;
 const mat=[0,.12,.40,.62,.82,.95,1,.98,.92,.84][Math.min(9,a)],q=mat*(.74+.34*g);
 const pts=L?6:a<=1?(R()<.55?1:2):a===2?3+(R()<.4?1:0):4+(R()<.32+g*.25?1:0)+(R()<g*.16?1:0);
 const beam=L?30.6:7+18.2*q+R()*2.2,sp=L?26.4:Math.min(beam+1,5+13.6*q*(.88+R()*.26));
 const T=[0,3+3.2*q,2+8.6*q,1+8.2*q,.5+6.2*q,4.0*q,2.6*q],vary=.88+R()*.24;
 const side=()=>{const jit=()=>L?1+(R()-.5)*.05:.91+R()*.18;return{beam:beam*(L?1+(R()-.5)*.02:.97+R()*.06),t:T.slice(1,pts).map((v,i)=>L?[8.2,14.4,13.6,11.4,7.4,3.3][i]*jit():Math.max(1,v*vary*jit())),c:[1,.86,.9,.8].map((k,i)=>(L?[6.4,5.6,5.7,5.1][i]:(1.7+3.2*q)*k*(1.04))*(.98+R()*.04))}};
 const s={spread:sp,l:side(),r:side(),ab:[]};
 if(!L&&a>=4&&R()<.16+.05*(a-4))for(let i=0;i<1+R()*3;i++)s.ab.push({side:R()<.5?'l':'r',len:1.2+R()*4.5,at:.12+R()*.7,dir:R()<.3?-1:1});
 return s}
// a bull: spike at one, five points a side by three, six from four on. Tines are brow, bez, trez, dagger, fifth, sixth
function growElk(b){
 const R=rnd(b.seed),a=b.age,g=b.gene,L=!!b.legend,mat=[0,.14,.44,.62,.78,.90,.97,1,1,.96,.90,.84][Math.min(11,Math.ceil(a))],q=mat*(.70+.30*g);
 const pts=L?7:a<=1?1:a===2?4+(R()<.4?1:0):a===3?5+(R()<.35?1:0):6+(R()<g*.12?1:0),beam=L?59:a<=1?12+R()*10:16+38*q+R()*3,sp=L?47:Math.min(beam+1,8+36*q*(.88+R()*.24)),T=[17.5,15.5,16.5,21,12,8],vary=.90+R()*.2;
 const side=()=>{const jit=()=>L?1+(R()-.5)*.05:.91+R()*.18;return{beam:beam*(L?1+(R()-.5)*.02:.97+R()*.06),t:T.slice(0,pts-1).map((v,i)=>L?[19.6,17.9,19.2,24.2,15.6,8.4][i]*jit():Math.max(1.5,v*(.10+.95*q)*vary*jit())),c:[1,.80,.82,.86].map((k,i)=>(L?[10.6,8.3,8.6,8.9][i]:(3.2+6.2*q)*k)*(.98+R()*.04))}};
 const s={sp:'elk',spread:sp,l:side(),r:side(),ab:[]};
 if(!L&&a>=6&&R()<.12+.04*(a-6))for(let i=0;i<1+R()*2;i++)s.ab.push({side:R()<.5?'l':'r',len:2+R()*6,at:.25+R()*.55,dir:R()<.3?-1:1});
 return s}
export function score(s){
 const sum=a=>a.reduce((x,y)=>x+y,0),credit=Math.min(s.spread,Math.max(s.l.beam,s.r.beam)),c4=x=>x.c.slice(0,4),n=Math.max(s.l.t.length,s.r.t.length);
 const gross=credit+s.l.beam+s.r.beam+sum(s.l.t)+sum(s.r.t)+sum(c4(s.l))+sum(c4(s.r));let d=Math.abs(s.l.beam-s.r.beam);for(let i=0;i<n;i++)d+=Math.abs((s.l.t[i]||0)-(s.r.t[i]||0));for(let i=0;i<4;i++)d+=Math.abs(s.l.c[i]-s.r.c[i]);
 const ab=sum(s.ab.map(x=>x.len)),r=x=>Math.round(x*8)/8;const points=s.l.t.length+s.r.t.length+2+s.ab.length;
 return{gross:r(gross),diff:r(d),ab:r(ab),net:r(gross-d-ab),nt:r(gross-d+ab),points,credit:r(credit)}}
const DEERB=[[0,0,0],[-.08,.09,.20],[-.11,.22,.50],[-.02,.34,.84],[.16,.43,1.0],[.36,.52,.92],[.54,.64,.68]],ELKB=[[0,0,0],[-.10,.05,.30],[-.26,.11,.66],[-.43,.20,.90],[-.55,.35,1.0],[-.64,.52,.99],[-.76,.66,.93],[-.93,.74,.85]];
const beamPath=(L,sp,sg,B=DEERB)=>{const k=L*IN,h=sp*IN*.5-.02,pt=B.map(([x,y,z],i)=>new V3(x*k*1.02,y*k*1.02,sg*(i?.012+z*h:0)));let c=new THREE.CatmullRomCurve3(pt,false,'centripetal');const f=k/c.getLength();pt.forEach(p=>{p.x*=f;p.y*=f});c=new THREE.CatmullRomCurve3(pt,false,'centripetal');return c};
function tube(curve,rad,segs,rn,out,tone,seed,horn=[[.16,.075,.032],[.76,.62,.45]]){const fr=curve.computeFrenetFrames(segs),b=out.p.length/3,R=rnd(seed),ph=R()*6;
 for(let i=0;i<=segs;i++){const t=i/segs,c=curve.getPointAt(t),r0=rad(t);for(let j=0;j<rn;j++){const a=j/rn*6.28318,gro=1+.07*Math.sin(a*5+ph+t*3)*(1-t)+.05*(R()-.5),r=r0*gro,n=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a));out.p.push(c.x+n.x*r,c.y+n.y*r,c.z+n.z*r);out.n.push(n.x,n.y,n.z);
   const v=clamp(tone(t))*(.86+.28*R()),[d,e]=horn;out.c.push(...d.map((x,q)=>lerp(x,e[q],v)))}}
 for(let i=0;i<segs;i++)for(let j=0;j<rn;j++){const a=b+i*rn+j,k=b+i*rn+(j+1)%rn;out.i.push(a,k,a+rn,k,k+rn,a+rn)}}
let mAnt;
export function antlerMesh(s){
 const o={p:[],n:[],c:[],i:[]},elk=s.sp==='elk';let sd=3,split=0;const HC=elk?[[.20,.130,.080],[.80,.70,.56]]:undefined; // elk antlers weather to a grayer brown
 for(const[side,sg]of[['l',-1],['r',1]]){const A=s[side],c=beamPath(A.beam,s.spread,sg,elk?ELKB:DEERB),r1=A.c[0]*IN/6.283,r4=A.c[3]*IN/6.283;
  const rB=t=>t<.03?r1*(1.5-t*14):lerp(r1,r4*.86,ss(0,.5,t))*(1-ss(...(elk?[.62,1.05]:[.45,1.02]),t)*.88);tube(c,rB,44,10,o,t=>elk?.03+.7*t**7+.07*t:.10+.75*t*t+.2*t,sd++,HC);
  const n=A.t.length,at=[.085,...[.32,.52,.69,.82,.91].slice(0,n-1)];
  if(elk){ // brow and bez reach out over the face and hook up, the trez forward, the dagger tall, the last ones off the back
   // each point leaves the beam one way (D) and ends up heading another (F): thick for half its length, then drawn to a tip
   const D=[[1,-.05,.34],[1,.12,.48],[.75,.60,.45],[.22,1,.10],[.10,1,-.02],[-.05,1,-.1]],F=[[.30,1,.02],[.28,1,.06],[-.10,1,.02],[-.38,1,-.20],[-.45,1,-.22],[-.5,1,-.1]],E=[.022,.095,.34,.60,.77,.88];
   A.t.forEach((len,i)=>{const t=E[i]??.93,b=c.getPointAt(t),L=len*IN,v=q=>new V3(q[0],q[1],q[2]*sg).normalize(),d=v(D[i]||D[5]),f=v(F[i]||F[5]),m=b.clone().addScaledVector(d,L*.55),e=m.clone().addScaledVector(f,L*.55),tr=Math.min(rB(Math.max(t,.03))*.97,.011+L*.044);
    tube(new THREE.QuadraticBezierCurve3(b,m,e),u=>tr*(1-.9*u**1.8)*(1+.12*(1-ss(.05,.2,u)))*(u>.97?.5:1),16,8,o,u=>.05+.95*u**2.6,sd++,HC)})}
  else A.t.forEach((len,i)=>{const t=at[i],b=c.getPointAt(t),L=len*IN,d=i?new V3(.10+.06*i,1,sg*(.10-.10*i)):new V3(.42,1,-sg*.10);d.normalize();const q=c.getTangentAt(t),e=b.clone().addScaledVector(d,L*.98),m=b.clone().addScaledVector(d,L*.45).add(new V3(i?-.10*L:.07*L,0,sg*.05*L));
   const tr=Math.min(lerp(r1,r4,t)*.66,.005+L*.045);tube(new THREE.CatmullRomCurve3([b,m,e]),u=>tr*(1.06-u*.92+.38*(1-ss(0,.13,u)))*(u>.97?.4:1),12,8,o,u=>.18+.95*u+.1*t,sd++)});
  for(const a of s.ab)if(a.side===side){const b=c.getPointAt(a.at),L=a.len*IN,d=new V3(-.2,a.dir,sg*.55).normalize();tube(new THREE.CatmullRomCurve3([b,b.clone().addScaledVector(d,L*.5),b.clone().addScaledVector(d,L).add(new V3(.12*L,.1*L,0))]),u=>.0075*(1.1-u*.95),8,7,o,u=>.2+.8*u,sd++)}if(sg<0)split=o.p.length/3}
 const g=new THREE.BufferGeometry();g.userData.split=split;g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));g.setIndex(o.i);g.computeVertexNormals();
 mAnt??=W.atm(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.52}),{key:'ant',vh:'varying vec3 vM;',v:'vM=position;',fh:'varying vec3 vM;',f:'#include <map_fragment>\n float sg=sin(vM.x*900.+sin(vM.y*300.)*2.)*sin(vM.z*760.+vM.y*210.);diffuseColor.rgb*=.90+.16*sg;'});
 return new THREE.Mesh(g,mAnt)}

// ---------- anatomy in rest-pose model space: organ, bone, centre, radii (ellipsoid) or segment + radius
const ORG_ELK=[
 ['heart','chest',[.185,.545,0],[.080,.072,.056]],['lungL','chest',[.10,.700,-.054],[.180,.165,.068]],['lungR','chest',[.10,.700,.054],[.180,.165,.068]],['liver','spine',[-.09,.655,0],[.060,.15,.105]],['paunch','spine',[-.28,.640,0],[.17,.185,.130]],
 ['spine','spine',[-.50,.930,0],[.24,.945,0],.028],['neckbone','neck1',[.26,.875,0],[.49,.955,0],.030],['neckbone','neck2',[.49,.955,0],[.72,1.13,0],.028],['brain','head',[.755,1.205,0],[.058,.044,.042]],
 ['shoulder','fAL',[.31,.78,-.115],[.185,.56,-.115],.040],['shoulder','fAR',[.31,.78,.115],[.185,.56,.115],.040],['leg','fBL',[.185,.54,-.095],[.235,.285,-.09],.044],['leg','fBR',[.185,.54,.095],[.235,.285,.09],.044],['leg','fCL',[.235,.285,-.09],[.26,.05,-.09],.024],['leg','fCR',[.235,.285,.09],[.26,.05,.09],.024],
 ['leg','rBL',[-.43,.56,-.1],[-.645,.305,-.09],.058],['leg','rBR',[-.43,.56,.1],[-.645,.305,.09],.058],['leg','rCL',[-.645,.305,-.09],[-.65,.07,-.08],.026],['leg','rCR',[-.645,.305,.09],[-.65,.07,.08],.026],
 ['ham','hips',[-.52,.73,0],[.19,.24,.165]],['jaw','head',[.70,1.15,0],[1.03,1.08,0],.068],['neck','neck1',[.28,.78,0],[.49,.90,0],.125],['neck','neck2',[.49,.90,0],[.71,1.06,0],.105],
 ['body','chest',[.10,.715,0],[.28,.288,.172]],['body','spine',[-.22,.720,0],[.31,.278,.170]]];
export const ORG=[
 ['heart','chest',[.185,.65,0],[.075,.062,.05]],['lungL','chest',[.10,.755,-.046],[.175,.115,.058]],['lungR','chest',[.10,.755,.046],[.175,.115,.058]],['liver','spine',[-.09,.72,0],[.055,.11,.088]],['paunch','spine',[-.28,.72,0],[.16,.13,.110]],
 ['spine','spine',[-.50,.915,0],[.24,.905,0],.026],['neckbone','neck1',[.26,.885,0],[.46,.975,0],.028],['neckbone','neck2',[.46,.975,0],[.60,1.10,0],.026],['brain','head',[.645,1.145,0],[.05,.038,.036]],
 ['shoulder','fAL',[.31,.79,-.10],[.20,.60,-.10],.035],['shoulder','fAR',[.31,.79,.10],[.20,.60,.10],.035],['leg','fBL',[.2,.6,-.09],[.24,.33,-.09],.03],['leg','fBR',[.2,.6,.09],[.24,.33,.09],.03],['leg','fCL',[.24,.33,-.09],[.26,.05,-.09],.02],['leg','fCR',[.24,.33,.09],[.26,.05,.09],.02],
 ['leg','rBL',[-.43,.6,-.1],[-.64,.4,-.09],.045],['leg','rBR',[-.43,.6,.1],[-.64,.4,.09],.045],['leg','rCL',[-.64,.4,-.09],[-.65,.07,-.08],.022],['leg','rCR',[-.64,.4,.09],[-.65,.07,.08],.022],
 ['ham','hips',[-.52,.76,0],[.17,.20,.155]],['jaw','head',[.60,1.09,0],[.84,1.03,0],.05],['neck','neck1',[.27,.80,0],[.46,.88,0],.095],['neck','neck2',[.46,.88,0],[.60,1.02,0],.09],
 ['body','chest',[.10,.775,0],[.27,.225,.150]],['body','spine',[-.22,.785,0],[.30,.195,.150]]];

export class Deer{
 constructor(rec){ // rec: {sex, age, weight, seed, gene, ant, legend}
  this.rec=rec;const R=rnd(rec.seed+11),buck=rec.sex==='buck',S=this.S=spOf(rec),elk=this.elk=S===SP.elk,rig=S.rig;
  this.scale=elk?(rec.legend?1.60:rec.age<1?.92+R()*.06:buck?1.45*Math.pow(rec.weight/700,.26):1.30*Math.pow(rec.weight/500,.26)):(rec.legend?1.235:rec.age<1?.70+R()*.05:Math.pow(rec.weight/(buck?195:165),.26)*(buck?1:.93));
  this.kind=rec.legend?'heavy':rec.age<1?'fawn':!buck?'doe':rec.age<=2?'young':rec.age>=6&&rec.weight>(elk?740:240)?'heavy':'mature';
  this.wounds=[new THREE.Vector4(0,0,0,0),new THREE.Vector4(0,0,0,0)];this.rip=new THREE.Vector2(9,0);const d=.9+R()*.2;this.cow=elk&&!buck?1.2:0;this.tone=elk?new V3(d*(rec.legend?.9:1.0),d*(rec.legend?.88:.99),d*(rec.legend?.86:.97)):rec.legend?new V3(.80,.74,.70):new V3(d*(1+R()*.06),d,d*(.96+R()*.05));
  this.root=new THREE.Group();this.body=new THREE.Group();this.root.add(this.body);this.body.scale.set(this.scale*S.len,this.scale,this.scale);
  this.B={};const bones=rig.names.map((n,i)=>{const b=new THREE.Bone();b.name=n;b.rotation.order='YZX';const h=rig.heads[i],p=rig.par[i];b.position.fromArray(p<0?h:h.map((v,k)=>v-rig.heads[p][k]));b.r0=b.position.clone();this.B[n]=b;return b});
  rig.par.forEach((p,i)=>p<0?this.body.add(bones[i]):bones[p].add(bones[i]));this.body.updateMatrixWorld(true);
  const inv=rig.heads.map(h=>new THREE.Matrix4().makeTranslation(-h[0],-h[1],-h[2]));this.skel=new THREE.Skeleton(bones,inv);this.inv={};rig.names.forEach((n,i)=>this.inv[n]=inv[i]);
  const hs=S.hs[buck?0:1];this.B.head.scale.setScalar(hs);this.geo=geometry(S,this.kind);const mk=s=>{const m=new THREE.SkinnedMesh(this.geo,coat(this,s));m.bind(this.skel,new THREE.Matrix4());m.frustumCulled=false;this.body.add(m);return m};
  this.mesh=mk(-1);this.mesh.castShadow=this.mesh.receiveShadow=true;
  if(rec.ant){const a=this.ant=antlerMesh(rec.ant);a.position.set(S.ant[0],S.ant[1],0);a.scale.setScalar(1/this.scale/hs);const s=new THREE.Group();s.add(a);for(const c of[a])c.castShadow=true;
   // seat each side on its own pedicle; the side comes from the vertex order, as the thick base reaches over the middle
   const p=a.geometry.attributes.position,sp=a.geometry.userData.split;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+(i<sp?-1:1)*S.ant[2]*this.scale*hs*(1-ss(0,.25,p.getY(i))*.6));this.B.head.add(s)}
  Object.assign(this,{x:0,z:0,y:0,h:0,v:0,ph:R()*6,t:R()*50,graze:0,browse:0,alert:0,lookY:0,lookP:0,flag:0,dead:0,side:1,limp:0,hunch:0,bed:0,earT:0,ear:[0,0],w:[0,0,0],R,pitch:0,roll:0,lift:0,kick:0,rub:0,bugle:0});
 }
 dispose(){this.root.removeFromParent();this.mesh.material.dispose();this.hair?.material.dispose();this.ant?.geometry.dispose();this.skel.dispose()}
 fur(n){if(!n){if(this.hair)this.hair.visible=false;return}
  if(!this.hair){const g=hair(this.S,this.kind,n),m=this.hair=new THREE.SkinnedMesh(g,coat(this,1));m.bind(this.skel,new THREE.Matrix4());m.frustumCulled=false;m.receiveShadow=true;this.body.add(m)}this.hair.visible=true}
 pos(b,o=[0,0,0]){return new V3(...o).applyMatrix4(this.B[b].matrixWorld)}
 at(model,bone){return new V3(...model).applyMatrix4(this.inv[bone]).applyMatrix4(this.B[bone].matrixWorld)}
 get vital(){return this.at(this.S.vital,'chest')}
 // two-bone reach in the body plane; foot target is in rest-pose coordinates of the body
 leg(front,s,tx,ty,curl,cp,px,py){
  const f=front?'f':'r',A=this.B[f+'A'+s],Bn=this.B[f+'B'+s],C=this.B[f+'C'+s],D=this.B[f+'D'+s],J=this.S.joints[f];
  // joint a in the moved body frame
  const c=Math.cos(cp),n=Math.sin(cp);const dx=tx-px,dy=ty-py,lx=dx*c+dy*n,ly=-dx*n+dy*c; // target in body frame relative to body pivot
  const T=[lx+(front?0:-.5),ly+(front?.86:.88)],off=T[0]-J.d[0],up=T[1]-J.d[1];
  const ra=clamp(front?off*.55+up*.55:off*.75-up*.2,-1.1,1.1),R2=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
  const e=R2([J.b[0]-J.a[0],J.b[1]-J.a[1]],ra),E=[J.a[0]+e[0],J.a[1]+e[1]],u=[J.c[0]-J.b[0],J.c[1]-J.b[1]],w=[J.d[0]-J.c[0],J.d[1]-J.c[1]],l1=Math.hypot(...u),l2=Math.hypot(...w);
  const gx=T[0]-E[0],gy=T[1]-E[1],d=clamp(Math.hypot(gx,gy),.06,(l1+l2)*.9995),ang=Math.atan2(gy,gx),k=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),sg=front?1:-1;
  const a1=ang+sg*k,r1=a1-Math.atan2(u[1],u[0]),kx=E[0]+Math.cos(a1)*l1,ky=E[1]+Math.sin(a1)*l1,a2=Math.atan2(T[1]-ky,T[0]-kx)-Math.atan2(w[1],w[0]),W2=x=>Math.atan2(Math.sin(x),Math.cos(x));
  A.rotation.z=ra;Bn.rotation.z=W2(r1-ra);C.rotation.z=W2(a2-r1);D.rotation.z=W2(-cp-a2)*(1-Math.min(1,curl*1.6))-curl*1.5}
 pose(dt){
  const B=this.B,t=this.t+=dt,v=this.v/this.scale/this.S.len;
  // gait weights
  const wt=[1-ss(1.9,2.7,v),ss(1.9,2.7,v)*(1-ss(4.6,6,v)),ss(4.6,6,v)],mv=ss(.02,.35,v);for(let i=0;i<3;i++)this.w[i]+=(wt[i]-this.w[i])*Math.min(1,dt*7);const[ww,tw,bw]=this.w,sm=ww+tw+bw||1;
  const G=[[.36+.22*clamp(v/1.4),.64],[.54,.42],[.74,.21]],L=(G[0][0]*ww+G[1][0]*tw+G[2][0]*bw)/sm,du=(G[0][1]*ww+G[1][1]*tw+G[2][1]*bw)/sm;
  const T=L/(du*Math.max(v,.05));if(v>.03)this.ph+=dt/T;const ph=this.ph,fr=x=>x-Math.floor(x);
  const off={FL:[.0,.0,.56],FR:[.5,.5,.46],RL:[.75,.5,.0],RR:[.25,0,.92]},pick=bw>.5?2:tw>.5?1:0;this.stand??={FL:.07-this.R()*.03,FR:-.06+this.R()*.03,RL:-.10+this.R()*.05,RR:.10-this.R()*.04};this.off??={FL:0,FR:.5,RL:.75,RR:.25};for(const k in off){let d=off[k][pick]-this.off[k];d-=Math.round(d);this.off[k]+=d*Math.min(1,dt*6)}
  const D=this.dead,bed=this.bed,al=1-D,air=bw/sm*mv,bph=fr(ph),K=this.S,bd=K.bound; // elk run flatter than a bounding whitetail
  // body heave
  // timing follows Muybridge's 1887 plates of a running Virginia deer: hind pair, long reach, fore pair with the rump high, then gathered in the air
  let y=0,pit=0;const cy_=(k,o)=>Math.cos((bph-o)*6.2832*k),trot=tw/sm*mv;y+=air*bd*(.022+.012*cy_(1,.34)+.030*cy_(2,.36));pit+=air*bd*(.13*cy_(1,.18)-.045);y-=air*pit*.42;
  y+=mv*(1-air-trot)*(Math.abs(Math.sin(ph*6.2832))*.012-.020)-trot*(.022*Math.cos((ph-.21)*12.566)+.020);y-=K.sink[0]*this.graze+.02*this.hunch+bed*K.bed[0];pit-=K.sink[1]*this.graze;pit+=this.hunch*-.06;
  y-=.16*Math.sin(clamp(D*1.6)*3.14)*(D<.62?1:0);pit-=.35*Math.sin(clamp(D*1.5)*3.14);
  const kick=this.kick>0?(this.kick-=dt,Math.sin(clamp(this.kick/.45)*3.14)):0;pit-=kick*.28;y+=kick*.05;
  const br=Math.sin(t*(1.4+v))*.0035;
  const H=B.hips;H.position.set(-.5,.88+y,0);H.rotation.z=pit;
  const flex=air*.20*cy_(1,.88)+this.hunch*.16;B.spine.rotation.z=-flex*.5;B.chest.rotation.z=-flex*.5+br;B.spine.scale.set(1,1+br*2,1+br*3);
  // chest frame, for the forelegs
  const a1=pit,a2=a1+B.spine.rotation.z,cp=a2+B.chest.rotation.z,hx=-.5+.25*Math.cos(a1),hy=.88+y+.25*Math.sin(a1),cx=hx+.25*Math.cos(a2)+.02*Math.sin(a2),cy=hy+.25*Math.sin(a2)-.02*Math.cos(a2);
  // legs
  for(const[k,f,s]of[['FL',1,'L'],['FR',1,'R'],['RL',0,'L'],['RR',0,'R']]){
   const p=fr(ph+this.off[k]),nx=f?.26:-.65,ny=f?.08:.07;let fx,fy=0,curl=0;const kf=f?1+.25*air:1,dk=du*kf,S=L*mv*kf*(this.limp===k?.45:1); // forelegs carry the landing longer
   
   if(p<dk)fx=S*(.5-p/dk);else{const q=(p-dk)/(1-dk);
     // running legs fold late or trail long: a hind foot flies up behind before it swings through, a forefoot tucks, then reaches
     const qe=lerp(q,f?q**1.15:q**1.45,air),e=qe*qe*(3-2*qe);fx=S*(e-.5)+(f?.07*air*Math.sin(clamp((q-.5)*2)*3.14):0);const lift=(f?lerp(.13,.17,trot):lerp(.10,.12,trot))*(1-air)*mv+air*mv*(f?.27:.25);fy=Math.sin(Math.pow(q,lerp(1,f?.8:.62,air))*3.14)*lift+(this.limp===k?.06:0);curl=Math.sin(Math.min(1,q*1.25)*3.14)*mv*lerp(.75,1,Math.max(trot,air))}
     fx+=air*(f?.03:.13);const lt=ss(.62,1,p/dk)*(p<dk?1:0);fy+=lt*(.022+.035*air+.015*trot)*mv;curl-=lt*.28*mv;
   let tx=nx+fx+this.stand[k]*(1-mv)*(1-bed)*al+(f?this.graze*.05*(k==='FL'?1.6:-1):0),ty=ny+fy+(D>0?0:0);
   if(kick&&!f){tx-=kick*.42;ty+=kick*.34;curl=kick*.7}
   if(this.stomp>0&&k==='FL'){const q=Math.sin(clamp(this.stomp/.5)*3.14);ty+=q*.16;curl=q*.6;tx+=q*.05}
   if(bed){const b=K.bed,bx=f?b[1]:b[4],by=f?b[2]:b[5];tx=lerp(tx,bx,bed);ty=lerp(ty,by,bed);curl=lerp(curl,b[f?3:6],bed)}
   if(D){const dx=f?.36:-.80;tx=lerp(tx,dx+(s==='L'?.06:-.05),ss(.3,1,D));ty=lerp(ty,(f?.10:.11)+.04*(s==='L'),D);curl=lerp(curl,.25,D)}
   f?this.leg(1,s,tx,ty,curl,cp,cx,cy):this.leg(0,s,tx,ty,curl,pit,-.5,.88+y);
   const A=B[(f?'fA':'rA')+s];A.rotation.x=D>.3?(s==='L'?1:-1)*-.10*ss(.4,1,D):bed*K.bed[f?7:8]*(s==='L'?-1:1)}
  // neck and head: absolute angles from the rest carriage
  const gz=this.graze,bz=this.browse,wa=1-ss(.5,1,this.alert),bob=ww/sm*mv*Math.sin(ph*12.566)*.035;
  let n1=lerp(.12-.20*mv*wa*ww,K.alert[0],this.alert),n2=lerp(.07-.22*mv*wa*ww,K.alert[1],this.alert),hd=lerp(-.18+.18*mv*wa*ww,K.alert[2],this.alert)+this.lookP;
  n1+=bob;hd-=bob*.8;n1=lerp(n1+tw*.06/sm,.16,air);n2=lerp(n2,.10,air);hd=lerp(hd,-.20,air);const nib=gz*Math.sin(t*3.1)*.04;
  n1=lerp(n1,K.graze[0],gz);n2=lerp(n2,K.graze[1],gz);hd=lerp(hd,K.graze[2]+nib,gz);n1=lerp(n1,K.browse[0],bz);n2=lerp(n2,K.browse[1],bz);hd=lerp(hd,K.browse[2],bz);
  if(this.bugle){const q=this.bugle,u=q*q*(3-2*q);n1=lerp(n1,K.bugle[0],u);n2=lerp(n2,K.bugle[1],u);hd=lerp(hd,K.bugle[2]+.03*Math.sin(t*11)*u,u)} // nose up, rack laid back along the spine
  if(this.lip){n1=lerp(n1,.12,this.lip);n2=lerp(n2,.10,this.lip);hd=lerp(hd,.55,this.lip)}
  if(bed){n1=lerp(n1,.10,bed);n2=lerp(n2,.24,bed);hd=lerp(hd,-.30,bed)}
  if(D){const q=ss(.2,1,D);n1=lerp(n1,-.30,q);n2=lerp(n2,-.10,q);hd=lerp(hd,.16,q)}
  const ly=this.lookY*al;B.neck1.rotation.set(0,ly*.32,n1-cp*.6*al);B.neck2.rotation.set(0,ly*.33,n2);B.head.rotation.set(ly*.12,ly*.42,hd-cp*.4*al);
  // ears swivel on their own, tail flicks or flags
  if((this.earT-=dt)<0){this.earT=.5+this.R()*2.6;this.earG=[(this.R()-.4)*.9*(1-this.alert),(this.R()-.4)*.9*(1-this.alert)]}
  for(const[i,s,g]of[[0,'L',1],[1,'R',-1]]){this.ear[i]+=((this.earG?.[i]||0)-this.ear[i])*Math.min(1,dt*9);B['ear'+s].rotation.set(g*D*.3,g*(this.ear[i]+this.pin*.9||0),-(this.pin||0)*.5)}
  const fl=this.flag*K.flag,wag=fl*Math.sin(t*13)*.35+(1-fl)*(Math.sin(t*.9)>.93?Math.sin(t*22)*.35:0)*al;B.tail1.rotation.set(0,wag,-2.35*fl);B.tail2.rotation.set(0,wag*.7,-.35*fl);B.tail1.scale.set(1,1+.25*fl,1+1.1*fl);B.tail2.scale.set(1,1+.1*fl,1+.5*fl); // a raised flag fans out wide and white
  
  // whole animal
  const r=this.root;r.position.set(this.x,this.y,this.z);r.rotation.set(0,Math.PI/2-this.h,0);const fallen=ss(.25,.92,D);
  this.body.rotation.set(fallen*1.50*this.side+this.roll,0,this.pitch*(1-fallen*.5),'ZXY');this.body.position.set(0,fallen*.165*this.scale,fallen*.45*this.side*-1*0);this.root.updateMatrixWorld(true)}
 // every organ a straight line passes, in order, with depth travelled (metres)
 trace(a,b){
  if(this._c===undefined)this._c=new V3();const c=this._c.copy(this.vital),ab=b.clone().sub(a),q=clamp(c.clone().sub(a).dot(ab)/ab.lengthSq());if(a.clone().addScaledVector(ab,q).distanceTo(c)>1.7*this.scale)return[];
  const hits=[],M=new THREE.Matrix4(),cache={};
  for(const[o,bone,p,r,rad]of this.elk?ORG_ELK:ORG){const L=cache[bone]??=(()=>{M.multiplyMatrices(this.B[bone].matrixWorld,this.inv[bone]).invert();return[a.clone().applyMatrix4(M),b.clone().applyMatrix4(M)]})(),A=L[0],d=L[1].clone().sub(A),len=d.length();
   if(rad){ // segment vs segment
    const u=new V3(...r).sub(new V3(...p)),w=new V3().subVectors(A,new V3(...p)),dd=d.dot(d),uu=u.dot(u),du=d.dot(u),dw=d.dot(w),uw=u.dot(w),den=dd*uu-du*du;let s=clamp(den>1e-9?(du*uw-uu*dw)/den:0),t=clamp((du*s+uw)/uu);s=clamp((du*t-dw)/dd);
    const P=A.clone().addScaledVector(d,s),Q=new V3(...p).addScaledVector(u,t),e=P.distanceTo(Q);if(e<rad&&s>0&&s<1){const h=Math.sqrt(rad*rad-e*e)/len;hits.push({o,t:s-h,t1:s+h,p:A.clone().addScaledVector(d,s-h),q:A.clone().addScaledVector(d,s+h),bone})}}
   else{const f=(v)=>new V3((v.x-p[0])/r[0],(v.y-p[1])/r[1],(v.z-p[2])/r[2]),s=f(A),e=new V3(d.x/r[0],d.y/r[1],d.z/r[2]),aa=e.dot(e),bb=s.dot(e),cc=s.dot(s)-1,D=bb*bb-aa*cc;if(D>0){const sq=Math.sqrt(D),t0=(-bb-sq)/aa,t1=(-bb+sq)/aa;if(t0>0&&t0<1)hits.push({o,t:t0,t1,p:A.clone().addScaledVector(d,t0),q:A.clone().addScaledVector(d,Math.min(1,t1)),bone})}}}
  return hits.sort((x,y)=>x.t-y.t)}
}
// flat side silhouette for the shot report
export const organs=sp=>sp==='elk'?ORG_ELK:ORG;
export function silhouette(ctx,w,h,color,sp){const base=spOf({sp}).base,s=w/(sp==='elk'?2.25:1.95);ctx.fillStyle=color;ctx.beginPath();const X=i=>w*.44+base.p[i*3]*s,Y=i=>h*.985-base.p[i*3+1]*s;for(let k=0;k<base.i.length;k+=3){const a=base.i[k],b=base.i[k+1],c=base.i[k+2];if((X(b)-X(a))*(Y(c)-Y(a))-(Y(b)-Y(a))*(X(c)-X(a))<0)continue;ctx.moveTo(X(a),Y(a));ctx.lineTo(X(b),Y(b));ctx.lineTo(X(c),Y(c))}ctx.fill('nonzero');return{X:x=>w*.44+x*s,Y:y=>h*.985-y*s,s}}
