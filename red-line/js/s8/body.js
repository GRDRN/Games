// Somebody in what is left of a yellow coat: thin, wet, stooped, one arm too long, one hand still a hand. The feet and hands are placed and the bones follow
import {THREE,scene,U,COMMONX,NMAPX,cage,b64,tex,TX} from './gfx.js';import {clamp,lerp,damp,ss,hyp} from '../util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),e1=new THREE.Euler(),mA=M4(),mB=M4(),mC=M4(),v1=V(),v2=V(),v3=V(),UP=V(0,1,0);
// y is what it stands on; cr how far down it is bent, rr and rl where a hand is wanted in the world, sit on the edge of the boards, up climbing out, man 1 when it is only a person
export const C={vis:false,x:0,y:0,z:0,yaw:0,sp:0,ph:0,k:0,cr:0,crV:0,look:null,hy:0,hp:0,rr:{k:0,p:V(),v:0},rl:{k:0,p:V(),v:0},sit:0,up:0,wade:0,wv:0,man:0,shine:0,tw:0};
const VS=nb=>`precision highp float;precision highp int;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform mat4 bm[${nb}];in vec4 position,normal,bi,bw;
#ifdef SKIN
in vec2 uv;out vec2 vUv;
#else
in vec4 kc;out vec4 vK;
#endif
out vec3 vP,vN,vO;out float vA;void main(){ivec4 b=ivec4(bi+.5);mat4 m=(bm[b.x]*bw.x+bm[b.y]*bw.y+bm[b.z]*bw.z+bm[b.w]*bw.w)/max(bw.x+bw.y+bw.z+bw.w,.01);vec3 p=position.xyz/8000.;vA=position.w/32767.;
#ifdef SKIN
vUv=uv;
#else
vK=kc;
#endif
vO=p;vec4 w=modelMatrix*m*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*mat3(m)*normal.xyz+1e-6;gl_Position=projectionMatrix*viewMatrix*w;}`;
const LIT=`vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.04);float q=max(dot(n,MD),0.);df+=kM*(q*.8+vec3(.20,.24,.30)*(.6+.4*n.y))*ao;float rm=pow(1.-abs(dot(n,v)),2.6);df+=kM*rm*.9*ao+kDs*rm*1.6*pow(max(dot(-v,DD)*.5+.5,0.),2.);float hv;sp+=min(kM*q*specB(n,v,MD,max(r,.3),hv)*3.14*fres(f0,hv),vec3(4.));lampD(vP,n,v,r,f0,ao,df,sp);{vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,n,v,r,f0,ao,d2,s2);d2/=1.+.55*max(d2.r,max(d2.g,d2.b));df+=d2*.62;sp+=min(s2*.16,vec3(.045));}df+=amb*vec3(.55,.75,1.)*ao;`;
const CL=`
// creases and caked mud in oiled cloth, as a height, and the normal that goes with it
float crs(vec3 p){vec4 a=texture(grunge,p.xy*1.3+p.z*.9),b=texture(grunge,p.zy*vec2(3.1,1.7)+p.x*2.);float w=p.y*30.+p.x*17.-abs(p.z)*21.+a.r*13.+b.g*5.;return pow(1.-abs(sin(w*.5)),2.)*.55+b.r*.22+a.g*.4;}
vec3 hb(vec3 n,vec3 P,vec3 p,float h,float k){vec2 e=vec2(.006,0.);vec3 G=(vec3(crs(p+e.xyy),crs(p+e.yxy),crs(p+e.yyx))-h)/e.x*k;vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);return normalize(abs(d)*n-sign(d)*(dot(G,dFdx(p))*r1+dot(G,dFdy(p))*r2)+n*1e-9);}
void wear(vec3 p,float m,inout vec3 al,inout float r,inout vec3 n,vec3 P){float h=crs(p);vec4 s=texture(grunge,vec2(p.x*1.9+p.z*2.7,p.y*.42)),b=texture(grunge,p.xy*4.3+p.z*3.1);float mud=clamp(smoothstep(.44-m,.66-m,s.r*.55+b.g*.35+(1.-h)*.28),0.,1.);n=hb(n,P,p,h,.0095*(1.-.4*mud));al*=mix(.42,1.15,smoothstep(.35,1.0,h));al=mix(al,mix(vec3(.024,.019,.013),vec3(.052,.043,.028),b.r),mud);r=mix(.50,.75,mud);}
`;
const FS=COMMONX+NMAPX+CL+`uniform float man;
#ifdef SKIN
in vec2 vUv;uniform sampler2D nrm;
#else
in vec4 vK;uniform sampler2D weave;
#endif
in vec3 vP,vN,vO;in float vA;out vec4 o;
void main(){if(mirr>.5&&vP.y<0.)discard;vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng,al;float r=.9,ao=.25+.75*clamp(vA,0.,1.);vec4 g=texture(grunge,vO.xy*.9+vO.z*.7),g2=texture(grunge,vO.zy*3.1+vO.x);
#ifdef SKIN
 vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.)*1.3);
 float hd=smoothstep(1.555,1.60,vO.y),hand=smoothstep(.20,.25,vO.x)*step(0.,vO.z);
 // marsh mud and wet hair everywhere but the one hand
 vec3 bad=mix(vec3(.030,.024,.018),vec3(.075,.062,.045),smoothstep(.35,.7,g2.r))*(.6+.7*g.r),ok=vec3(.36,.235,.17)*(.80+.3*g2.g);al=mix(bad,ok,max(hand,man*(1.-hd)));r=mix(.34,.55,max(hand,man));if(man>.5)al=mix(al,vec3(.030,.020,.014),hd);
 al*=1.-.86*hd*(1.-man);ao*=1.-.8*hd*(1.-man);
#else
 float l=dot(clamp(vK.rgb,0.,1.)*clamp(vK.rgb,0.,1.),vec3(.33));bool coat=l>.14&&vO.y>.42;vec3 an=abs(ng);vec2 wu=(an.y>.6?vO.xz:an.x>.6?vO.zy:vO.xy);vec2 t=texture(weave,wu*9.).xy*2.-1.;
 float tear=texture(grunge,vec2(atan(vO.z,vO.x+.13)*.55,vO.y*.16)).r*.62+texture(grunge,vec2(atan(vO.z,vO.x+.13)*2.3,vO.y*.8)).g*.38;float hem=smoothstep(1.02,.50,vO.y);
 float th_=mix(-.2,.17,smoothstep(1.12,.98,vO.y))+.38*hem;if(coat&&man<.5&&tear<th_)discard;
 n=normalize(ng+(cross(ng,vec3(0.,1.,.01))*t.x+vec3(0.,1.,0.)*t.y)*.10);
 if(coat){al=vec3(.094,.071,.024);wear(vO,man>.5?.02:.10+.22*smoothstep(1.35,.6,vO.y),al,r,n,vP);if(vO.x>.0){float z=vO.z-.012;al*=1.-.75*smoothstep(.006,.0,abs(z));float bt=smoothstep(.013,.010,length(vec2(z+.022,mod(vO.y,.16)-.08)));al=mix(al,vec3(.05,.045,.035),bt);}al*=1.-.55*smoothstep(.008,.0,abs(abs(vO.z)-.195+.02*vO.x))*step(1.2,vO.y);al*=mix(1.,.5,smoothstep(.02,.0,tear-th_-.02)*(1.-man));}else{al=vec3(.045,.043,.040)*(.6+.8*g.g);r=.5;}
#endif
 `+LIT+`o=vec4(air(al*df+sp,vP),1.);}`;
export let P;let hood,hair,hu,eyes,HP=[];
export async function loadBody(){const Dt=await(await fetch('s5/fenn.json')).json(),B=b64(Dt.d);Dt.d=null;const nb=Dt.bones.length;P={B:Dt.bones.map(b=>({n:b[0],p:b[1],h:V(b[2],b[3],b[4]),m:M4()})),ix:{},g:new THREE.Group(),order:[],root:M4()};P.B.forEach((b,i)=>P.ix[b.n]=i);{const dn=new Set();const go=i=>{if(dn.has(i))return;const p=P.B[i].p;if(p>=0)go(p);dn.add(i);P.order.push(i);};for(let i=0;i<nb;i++)go(i);}
 const nrm=await tex('s5/fenn_n.webp',false),man={value:0},u={...U,cage,man,bm:{value:P.B.map(b=>b.m)},nrm:{value:nrm},weave:{value:TX.woven_n}};C.u=man;
 for(const p of Dt.parts){const g=new THREE.BufferGeometry(),A=(k,T,o,n,s,nz)=>g.setAttribute(k,new THREE.BufferAttribute(new T(B,o,p.nv*n),s,nz)),sk=p.name==='skin';A('position',Int16Array,p.p,4,4);A('normal',Int16Array,p.n,4,4,true);A('bi',Uint8Array,p.j,4,4);A('bw',Uint8Array,p.w,4,4,true);if(sk)A('uv',Uint16Array,p.u,2,2,true);else A('kc',Uint8Array,p.k,4,4,true);let ix=new Uint16Array(B,p.i,p.nt*3);if(!sk)ix=cut(ix,B,p);
  g.setIndex(new THREE.BufferAttribute(ix,1));const o=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS(nb),fragmentShader:FS,uniforms:u,defines:sk?{SKIN:1}:{},side:THREE.DoubleSide}));o.frustumCulled=false;o.userData.nosh=1;P.g.add(o);}
 // the hood, pulled up and hanging forward
 {const pos=[],I=[],n=96,m=48;const fold=(a,b)=>{const g=(k,s,p)=>Math.pow(1-Math.abs(Math.sin(a*k+Math.sin(b*s+p)*1.1+p)),2.2);return g(2.5,3.1,.4)*.55+g(4.5,5.3,2.1)*.35+g(8.5,7.7,4.)*.16;};for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=(i/n)*Math.PI*2,b=j/m,th=b*Math.PI*.82,rad=Math.sin(th),x=-Math.cos(th),y=Math.sin(a),z=Math.cos(a),f=fold(a,b*3.),fr=Math.max(0,x),u=Math.max(0,y),d=Math.max(0,-y),w=.92+.20*f*Math.min(1,rad*2.);
   // slumped back at the crown, a heavy lip over the brow, gathered under the chin and spreading to the shoulders
   pos.push(.004+x*.150+fr*(.095*u-.02*d)-.035*u*Math.max(0,-x)+.012*Math.sin(a*3.+1.)*fr,.034+rad*w*(y>0?y*(.158-.050*fr*fr):y*.215)-.030*fr*u,rad*w*z*(.130+.060*d));}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+2,a,a+n+2,a+n+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(I);g.computeVertexNormals();hood=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:u,vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;out vec3 vP,vN,vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:COMMONX+CL+`uniform float man;in vec3 vP,vN,vO;out vec4 o;void main(){if(mirr>.5&&vP.y<0.)discard;vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);bool in_=dot(ng,normalize(vO+vec3(.02,-.02,0.)))<0.!=!gl_FrontFacing;ng=dot(ng,v)<0.?-ng:ng;vec4 g=texture(grunge,vO.xy*1.7+vO.z),g2=texture(grunge,vO.zy*5.);vec3 n;{vec3 s=normalize(cross(ng,vec3(0.,1.,.01)));float w=sin(vO.x*46.+g.r*9.+vO.z*22.);n=normalize(ng+s*w*.34+vec3(0.,1.,0.)*(g2.r-.45)*.9);}float tr=g.r*.6+g2.g*.4;if(tr<.04+.30*smoothstep(.12,.24,vO.x))discard;float back=dot(normalize(vO-vec3(0.,.03,0.)),v);float r=.62,ao=(back<.12?.10:1.)*(.55+.45*smoothstep(-.7,.5,sin(vO.x*46.+g.r*9.+vO.z*22.)));vec3 al=vec3(.080,.061,.022);wear(vO*1.15+vec3(3.),.16,al,r,n,vP);`+LIT+`o=vec4(air(al*df+sp,vP),1.);}`}));hood.frustumCulled=false;hood.userData.nosh=1;hood.matrixAutoUpdate=false;P.g.add(hood);}
 // wet hair and marsh grass, always hanging straight down
 {const g=new THREE.InstancedBufferGeometry(),p=[],I=[];for(let i=0;i<=7;i++)p.push(-1,i/7,0,1,i/7,0);for(let i=0;i<7;i++){const a=i*2;I.push(a,a+1,a+3,a,a+3,a+2);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(I);let sd=9;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,A=[],D=[];
  for(let i=0;i<92;i++){const a=(R()*2-1)*2.0,x=Math.cos(a)*.085+.02,z=Math.sin(a)*.098;A.push(x+.0,.075+.05*R()-.10*Math.abs(a)/2,z,0);D.push(.22+.34*R(),.0035+.005*R(),R(),0);}
  for(let i=0;i<74;i++){const a=R()*6.283,r=.13*Math.sqrt(R());A.push(Math.cos(a)*r*1.05-.01,.036+.150*Math.sqrt(1-r*r/.0196),Math.sin(a)*r*.95,0);D.push(.20+.34*R()*R()+.06,.0035+.006*R(),R(),R()<.32?1:0);}
  for(let i=0;i<110;i++){A.push(-.13+.20*R(),.02+.09*R(),(R()*2-1)*.20,1);D.push(.14+.5*R()*R(),.004+.009*R(),R(),1);}
  for(let i=0;i<34;i++){A.push(R(),0,0,2);D.push(.10+.32*R(),.004+.006*R(),R(),1);}for(let i=0;i<16;i++){A.push(R()*.8,0,0,3);D.push(.08+.2*R(),.004+.005*R(),R(),1);}
  g.setAttribute('iA',new THREE.InstancedBufferAttribute(Float32Array.from(A),4));g.setAttribute('iB',new THREE.InstancedBufferAttribute(Float32Array.from(D),4));g.instanceCount=A.length/4;hu={hM:{value:[M4(),M4(),M4(),M4()]},hE:{value:[V(),V(),V(),V()]},sw:{value:V()},wl:{value:-9}};
  hair=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{...u,...hu},vertexShader:`precision highp float;precision highp int;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 cameraPosition;uniform mat4 hM[4];uniform vec3 hE[4],sw;uniform float time;in vec3 position;in vec4 iA,iB;out vec3 vP,vT;out float vK;void main(){int k=int(iA.w+.5);vec3 r=k<2?(hM[k]*vec4(iA.xyz,1.)).xyz:mix(hM[k][3].xyz,hE[k],iA.x);float t=position.y;vec3 out_=k==0?normalize(mat3(hM[0])*vec3(iA.x,0.,iA.z)+1e-4):k==1?normalize((mat3(hM[1])*vec3(iA.x<-.03?-1.:1.,0.,iA.z*2.5))*vec3(1.,0.,1.)+1e-4)*(.6+.8*iB.z):vec3(0.);vec3 p=r+out_*max(.045,.172-length(iA.xz))*sin(min(t*iB.x/.15,1.57))+vec3(0.,-iB.x*t,0.);p.xz+=(sw.xz*-.10+vec2(sin(time*1.7+iB.z*30.),cos(time*1.4+iB.z*17.))*.018)*t*t+vec2(sin(iB.z*50.+t*9.),cos(iB.z*77.+t*8.))*.008*t;vec3 s=normalize(cross(vec3(0.,1.,0.),cameraPosition-p)+1e-5);p+=s*position.x*iB.y*(1.-.75*t);vP=p;vT=vec3(t,iB.z,iB.w);vK=position.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:COMMONX+`uniform float man;in vec3 vP,vT;in float vK;out vec4 o;void main(){if(mirr>.5&&vP.y<0.)discard;if(man>.5&&vT.z>.5)discard;vec3 v=normalize(cameraPosition-vP),s=normalize(cross(vec3(0.,1.,0.),v)),n=normalize(v+s*vK*.8),ng=v;float r=.32,ao=.5+.5*vT.x;vec3 al=mix(vec3(.018,.013,.010),mix(vec3(.040,.042,.018),vec3(.060,.046,.026),fract(vT.y*7.3)),vT.z)*(.5+.9*vT.y);`+LIT+`sp*=.10;df*=.8;o=vec4(air(al*df+sp,vP),1.);}`}));hair.frustumCulled=false;hair.userData.nosh=1;hair.visible=false;scene.add(hair);}
 // how the light comes back out of its eyes
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([.052,1.672,-.031,.052,1.672,.031],3));eyes=new THREE.Points(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:0},px:{value:500}},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform float px;in vec3 position;void main(){vec4 v=viewMatrix*modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(.020*px/max(-v.z,.2),2.,18.);}',fragmentShader:'precision highp float;uniform float k;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;o=vec4(vec3(.75,1.,.62)*k*(pow(1.-r,3.)+.25*(1.-r)),1.);}'}));eyes.frustumCulled=false;eyes.userData.nosh=1;eyes.matrixAutoUpdate=false;P.g.add(eyes);}
 P.g.scale.setScalar(.97);P.g.visible=false;scene.add(P.g);}
// where the coat was joined to the sleeve in the hanging pose, the join would stretch into a web: cut it, and close each side with a fan of its own edges
function cut(ix,B,p){const J=new Uint8Array(B,p.j,p.nv*4),W=new Uint8Array(B,p.w,p.nv*4),am=P.B.map(b=>/arm|hand/.test(b.n)),aw=i=>{let a=0,t=0;for(let k=0;k<4;k++){t+=W[i*4+k];if(am[J[i*4+k]])a+=W[i*4+k];}return a/(t||1);},q=[],ct=[],X=new Int16Array(B,p.p,p.nv*4),key=i=>X[i*4]+','+X[i*4+1]+','+X[i*4+2],up=new Map(),fd=k=>{while(up.has(k)&&up.get(k)!==k)k=up.get(k);return k;};for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]],a=t.map(aw);if(Math.max(...a)-Math.min(...a)<.8)q.push(...t);else{ct.push(t);const k=t.map(v=>(aw(v)>.5?'a':'b')+key(v));for(let u=0;u<3;u++)for(let w=0;w<u;w++)if(k[u][0]===k[w][0])up.set(fd(k[u]),fd(k[w]));t.k=k;}}
 const hub={};for(const t of ct)t.k.forEach((k,u)=>{hub[fd(k)]??=t[u];});for(const t of ct)for(let u=0;u<3;u++){const w=(u+1)%3;if(t.k[u][0]===t.k[w][0]){const h=hub[fd(t.k[u])];if(h!==t[u]&&h!==t[w])q.push(t[u],t[w],h);}}return new Uint16Array(q);}
const aw=V(),E_=V(),pl=V(),ax=V(),SC=M4(),T1=M4(),qI=new THREE.Quaternion();
const along=(r,s)=>SC.set(1+(s-1)*r.x*r.x,(s-1)*r.x*r.y,(s-1)*r.x*r.z,0,(s-1)*r.x*r.y,1+(s-1)*r.y*r.y,(s-1)*r.y*r.z,0,(s-1)*r.x*r.z,(s-1)*r.y*r.z,1+(s-1)*r.z*r.z,0,0,0,0,1);
// two bones to a point: shoulder, elbow, wrist. st stretches them, hs is the size of the hand, hq how the hand is turned
function arm(s,T,pole,st=1,hs=1,hq=null){const U_=P.B[P.ix['upperarm_'+s]],L=P.B[P.ix['lowerarm_'+s]],H=P.B[P.ix['hand_'+s]],par=P.B[U_.p].m,S=v1.copy(U_.h).applyMatrix4(par);const a0=v2.copy(L.h).sub(U_.h).length(),b0=v2.copy(H.h).sub(L.h).length(),a=a0*(1+(st-1)*.6),b=b0*st;aw.copy(T).sub(S);let d=aw.length();const mx=(a+b)*.998;if(d>mx){aw.multiplyScalar(mx/d);d=mx;}const dir=aw.clone().normalize(),c=clamp((a*a+d*d-b*b)/(2*a*d),-1,1);pl.copy(pole).addScaledVector(dir,-pole.dot(dir)).normalize();E_.copy(S).addScaledVector(dir,a*c).addScaledVector(pl,a*Math.sqrt(Math.max(0,1-c*c)));const W=aw.add(S).clone();
 const mk=(b_,r0,A,Z,s_)=>{q1.setFromUnitVectors(r0,v3.copy(Z).sub(A).normalize());b_.o=T1.clone().makeRotationFromQuaternion(q1).multiply(along(r0,s_)).multiply(mA.makeTranslation(-b_.h.x,-b_.h.y,-b_.h.z)).premultiply(mB.makeTranslation(A.x,A.y,A.z));return q1;};
 mk(U_,ax.copy(L.h).sub(U_.h).normalize(),S,E_,a/a0);const q=mk(L,ax.copy(H.h).sub(L.h).normalize(),E_,W,b/b0).clone();if(hq)q.slerp(hq.q,hq.k);H.o=T1.clone().makeRotationFromQuaternion(q).multiply(SC.makeScale(hs,hs,hs)).multiply(mA.makeTranslation(-H.h.x,-H.h.y,-H.h.z)).premultiply(mB.makeTranslation(W.x,W.y,W.z));}
function pose(R,arms){for(const b of P.B)b.o=null;for(const i of P.order){const b=P.B[i],r=R[b.n],m=b.m;if(b.n==='upperarm_l')arm('l',...arms.l);if(b.n==='upperarm_r')arm('r',...arms.r);if(b.o){m.copy(b.o);continue;}if(b.p<0)m.copy(P.root);else m.copy(P.B[b.p].m);if(r){q1.setFromEuler(e1.set(r[0],r[1],r[2],r[3]||'YZX'));mA.makeTranslation(b.h.x,b.h.y,b.h.z).multiply(mB.makeRotationFromQuaternion(q1)).multiply(mC.makeTranslation(-b.h.x,-b.h.y,-b.h.z));m.multiply(mA);}}}
const jnt=(n,o)=>o.copy(P.B[P.ix[n]].h).applyMatrix4(P.B[P.ix[n]].m);
const wl=V(),wr=V(),nl=V(),nr=V(),inv=M4(),IQ=new THREE.Quaternion(),hqR={q:new THREE.Quaternion(),k:0},hqL={q:new THREE.Quaternion(),k:0};export const HA={r:V(),l:V(),h:V()};
// turn a hand so that its fingers point down at the boards, or flat to be held
const fingR=V(.99,.02,-.06).normalize();
export function bodyTick(dt,t){P.g.visible=C.vis;hair.visible=C.vis;if(!C.vis){if(C.was){U.gA.value.w=0;U.GO.value[1].z=-9;C.was=0;}return;}C.was=1;const mn=C.man;C.u.value=mn;hood.visible=!mn;C.k=damp(C.k,C.sp>.05?1:0,6,dt);C.ph+=C.sp*dt/.62*Math.PI;C.crV=damp(C.crV,C.cr,3.4,dt);C.wv=damp(C.wv,C.wade,3,dt);C.rr.v=damp(C.rr.v,C.rr.k,6,dt);C.rl.v=damp(C.rl.v,C.rl.k,6,dt);const R={},k=C.k,sw=Math.sin(C.ph),br=Math.sin(t*(mn?1.1:1.7)),c=C.crV,st=1-mn,S=C.sit,up=C.up,low=(1-c)*(1-S);
 const tw=st*Math.max(0,Math.sin(t*.61)*Math.sin(t*1.93)-.55)*2.2;// a shiver now and then
 for(const[s,o,g]of[['l',0,-1],['r',Math.PI,1]]){const p=C.ph+o,w=Math.sin(p),u=Math.max(0,Math.cos(p));R['thigh_'+s]=[g*.10*c+.0,g*(.42*c),low*(.34*st+(.34*w+.12*u)*k)+c*(1.98+(g>0?-.35:.1))+S*1.42+up*(g>0?1.3:.2)];R['calf_'+s]=[0,0,low*(-.52*st-(.10+.90*u*u)*k)-c*(2.25+(g>0?.15:0))-S*(1.30+g*.06)-up*(g>0?1.5:.3)];R['foot_'+s]=[0,0,low*(.18*st+(.05-.20*Math.max(0,-w)*(1-u)+.18*u)*k)+c*.42-S*.15];}
 const hun=st*(.40+.05*Math.sin(t*.8))*(1-c*.55)+S*.12;R.pelvis=[.03*sw*k,.06*sw*k,-.10*st-.42*c-.06*S];R.spine_01=[0,-.05*sw*k,-.5*hun-.16*c-S*.10];R.spine_02=[0,0,-.55*hun-.16*c-S*.08];R.spine_03=[.05*tw,-.08*sw*k,-.7*hun+.02*br-.14*c-S*.10];
 let hy=.12*Math.sin(t*.43)*st,hp=st*.42+c*.05-S*.16;if(C.look){const dx=C.look.x-C.x,dz=C.look.z-C.z,a=Math.atan2(-dz,dx)-C.yaw;hy=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.1,1.1);hp=clamp(Math.atan2(C.look.y-(C.y+1.35-.6*c),hyp(dx,dz)),-.8,.5)+st*.95*(1-c*.3)+.55*c;}C.hy=damp(C.hy,hy,2.2,dt);C.hp=damp(C.hp,hp,2.2,dt);R.neck_01=[.10*tw,C.hy*.4,C.hp*.45];R.head=[-.16*st+.2*tw,C.hy*.6,C.hp*.55];
 for(const s of['l','r'])for(const[f,q]of[['index',1],['middle',1.05],['ring',1.1],['pinky',1.15]])for(const[n,g]of[['01',.32],['02',.45],['03',.30]])R[f+'_'+n+'_'+s]=[(s==='l'?-1:1)*g*q*(s==='l'?.9:(C.grip??.35)*(1-C.rr.v*.4)),0,0];
 // where the arms hang
 nr.set(.16*st+.02+.14*sw*k-.25*c,.88-.10*st-.35*c,.27);nl.set(.24*st+.02-.14*sw*k,.80-.24*st-.1*c,-.30);if(S>0){nr.lerp(v1.set(.16,.93,.13),S);nl.lerp(v1.set(.16,.93,-.13),S);}
 // stand first, so that the reach is measured from where it is
 const L0=()=>{let lo=9;for(const n of['ball_l','ball_r','foot_l','foot_r']){jnt(n,v1);lo=Math.min(lo,v1.y-P.B[P.ix[n]].h.y);}return lo;};const lo=S>.5?(jnt('pelvis',v1),v1.y-.10):(C.lo??0);
 P.g.position.set(C.x,C.y-lo*.97-(C.wv*0),C.z);P.g.rotation.set(0,C.yaw,0);P.g.updateMatrixWorld();inv.copy(P.g.matrixWorld).invert();IQ.setFromRotationMatrix(P.g.matrixWorld).invert();
 if(C.rr.v>.01)nr.lerp(wr.copy(C.rr.p).applyMatrix4(inv),C.rr.v);if(C.rl.v>.01)nl.lerp(wl.copy(C.rl.p).applyMatrix4(inv),C.rl.v);
 hqR.k=C.rr.v;hqR.q.setFromUnitVectors(fingR,v2.set(.55,C.rr.flat?-.12:-.83,-.05).normalize());hqL.k=C.rl.v*.8;hqL.q.setFromUnitVectors(v3.set(.1,-.99,.05).normalize(),v2.set(.5,-.85,.05).normalize());
 pose(R,{r:[nr,V(-.45,-.5,.7),1+.10*st,1,hqR],l:[nl,V(-.55,-.35,-.6),1+.34*st,1+.42*st,hqL]});C.lo=S>.5?0:L0();
 P.g.updateMatrixWorld();jnt('hand_r',HA.r).applyMatrix4(P.g.matrixWorld);jnt('hand_l',HA.l).applyMatrix4(P.g.matrixWorld);jnt('head',HA.h).applyMatrix4(P.g.matrixWorld);
 const Hm=P.B[P.ix.head].m;hood.matrix.copy(Hm).multiply(mA.makeTranslation(-.022,1.662,0));eyes.matrix.copy(Hm);hood.matrixWorldNeedsUpdate=eyes.matrixWorldNeedsUpdate=true;eyes.visible=!mn&&C.shine>.01;eyes.material.uniforms.k.value=C.shine;eyes.material.uniforms.px.value=innerHeight*.8;
 const h=hu.hM.value;h[0].copy(P.g.matrixWorld).multiply(hood.matrix);h[1].copy(P.g.matrixWorld).multiply(P.B[P.ix.spine_03].m).multiply(mA.makeTranslation(-.10,1.40,0));const J=n=>jnt(n,V()).applyMatrix4(P.g.matrixWorld);h[2].setPosition(J('lowerarm_l'));hu.hE.value[2].copy(HA.l);h[3].setPosition(J('lowerarm_r'));hu.hE.value[3].copy(HA.r);hu.sw.value.set(Math.cos(C.yaw)*C.sp,0,-Math.sin(C.yaw)*C.sp);
 const sh=C.y>-.3?1:0;U.gA.value.set(C.x,C.y+.10,C.z,.21*sh);U.gB.value.set(HA.h.x,HA.h.y+.12,HA.h.z,0);U.GO.value[1].set(C.x,C.z,1,C.y);}
