// the big one that keeps the road at the cut in Arkansas, on its own way home; the same bones, hair and feet
import {THREE,scene,U,COMMONX,b64,cam} from './gfx.js';
import {PHONE,clamp,lerp,damp,ss,rnd,hyp} from '../util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4();
// rR, rL: where a hand is wanted in the world, with how much; hR, hL: how closed the fingers are; low: how far it sinks; lean: bent forward
export const C={vis:false,x:0,y:0,z:0,yaw:0,look:V(0,1,0),lk:1,sp:0,low:0,lean:0,jaw:0,glow:.0,tree:0,rR:{k:0,p:V(),r:0},rL:{k:0,p:V(),r:0},hR:.3,hL:.3,up:null,g:null,wet:0,sway:1,step:null,wade:0,huff:0};
let B=[],IX={},rest=[],BM,EY,NL,feet=[];
export async function loadBeast(){const D=await(await fetch('s4/beast.json')).json(),n=D.n,q=D.q;const F=(s,T,m)=>Float32Array.from(new T(b64(s)),v=>v*m);
 const p=F(D.p,Int16Array,1/q),N=new Int8Array(b64(D.N)),K=new Uint8Array(b64(D.k)),f=new Uint8Array(b64(D.f)),bi=new Uint8Array(b64(D.b)),bw=new Uint8Array(b64(D.w)),idx=new Uint16Array(b64(D.i));
 const mkG=()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('comb',new THREE.BufferAttribute(F(D.c,Int8Array,.01),3));g.setAttribute('col',new THREE.BufferAttribute(K,3,true));g.setAttribute('fa',new THREE.BufferAttribute(f,2,true));g.setAttribute('bi',new THREE.BufferAttribute(bi,4));g.setAttribute('bw',new THREE.BufferAttribute(bw,4,true));g.setIndex(new THREE.BufferAttribute(idx,1));return g;};
 rest=D.bones.map(b=>V(...b[2]));D.bones.forEach((b,i)=>{IX[b[0]]=i;B.push({n:b[0],p:b[1],h:rest[i],m:M4()});});BM={value:B.map(b=>b.m)};const NB=B.length,SHN=PHONE?8:14;
 const SKIN=`uniform mat4 bm[${NB}];mat4 skin(vec4 bi,vec4 bw){ivec4 b=ivec4(bi+.5);mat4 m=bm[b.x]*bw.x+bm[b.y]*bw.y+bm[b.z]*bw.z+bm[b.w]*bw.w;return m/max(bw.x+bw.y+bw.z+bw.w,.01);}`;
 const HEAD='precision highp float;precision highp int;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;'+SKIN;
 const VSk=HEAD+`uniform float len;in vec3 position,normal,comb,col;in vec2 fa;in vec4 bi,bw;out vec3 vP,vN,vC,vO;out float vF,vAo,vS;
 void main(){float s=float(gl_InstanceID)/float(${SHN});mat4 m=skin(bi,bw);float l=len*fa.x;vec3 p=position+normal*l*s*(.62-.30*s)+comb*l*s*s*1.05;vec4 w=modelMatrix*m*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*mat3(m)*normal);vC=col*col;vO=position;vF=fa.x;vAo=fa.y;vS=s;gl_Position=projectionMatrix*viewMatrix*w;}`;
 // the light on it, the same for skin and hair: moon through the trees, the lamp, the flashlight
 const LT=`uniform float shade,wetK;void lit(vec3 ng,vec3 n,vec3 v,float r,vec3 f0,float ao,float h,inout vec3 df,inout vec3 sp){float q=max(dot(n,MD),0.)*.85+.15*max(dot(ng,MD)+.4,0.);float gp=smoothstep(.35,.62,texture(grunge,vP.xz*.11+vP.y*.04).r+.12);float k=shade*mix(.35,1.,gp);df+=kM*k*(q+vec3(.15,.20,.27)*(.55+.45*n.y))*ao;float hv;sp+=min(kM*k*q*specB(n,v,MD,max(r,.14),hv)*3.14*fres(f0,hv),vec3(4.))*ao;lampD(vP,n,v,r,f0,ao,df,sp);torch(vP,ng,n,v,r,f0,ao,df,sp);df+=amb*vec3(.55,.75,1.)*ao;}
 vec3 hairC(float t,float g){vec3 c=mix(vec3(.020,.0125,.0085),vec3(.095,.056,.033),t*t*(.45+.9*g));return mix(c,c*.55,wetK*smoothstep(1.15,.9,vP.y+.0));}`;
 const FSk=COMMONX+`in vec3 vP,vN,vC,vO;in float vF,vAo,vS;out vec4 o;`+LT+`float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 void main(){if(mirr>.5&&vP.y<WL)discard;vec3 q=vO*vec3(210.,150.,210.),c=floor(q);float h=hh(c),h2=hh(c+17.);float bl=texture(grunge,vO.xy*1.3+vO.z*.7).r;if(vS>0.){if(vF<.10)discard;vec3 f=fract(q)-.5-(vec3(h2,h,fract(h*7.))-.5)*.4;if(h*(.5+.9*bl)<vS*.86||length(f)>.66-.42*vS)discard;}
  vec3 ng=normalize(vN),v=normalize(cameraPosition-vP),n=ng;if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);float fz=smoothstep(.10,.34,vF);vec3 fur=hairC(h2,bl)*(.18+1.1*vS);vec3 al=mix(vC*(.75+.9*bl),fur,fz);float r=mix(.48-.12*wetK,.62,fz),ao=mix(vAo,1.,vS*.6);vec3 f0=vec3(.04),df=vec3(0.),sp=vec3(0.);lit(ng,n,v,r,f0,ao,h,df,sp);
  vec3 c3=al*df+sp*mix(.9,.22+.25*wetK,fz);o=vec4(air(c3,vP),1.);}`;
 const u={...U,cage:{value:new THREE.Vector2()},bm:BM,len:{value:.085},shade:{value:.55},wetK:{value:0}};C.u=u;const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSk,fragmentShader:FSk,uniforms:u,side:THREE.DoubleSide});
 const g=mkG();g.instanceCount=SHN;const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.userData={nosh:1};
 const dg=mkG();dg.instanceCount=1;const dm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSk.replace('float(gl_InstanceID)','.5*float('+SHN+')'),fragmentShader:'precision highp float;out vec4 o;void main(){o=vec4(0.);}',uniforms:u,colorWrite:false,side:THREE.DoubleSide});const d=new THREE.Mesh(dg,m);d.frustumCulled=false;d.userData={depth:dm};
 // the long hair, hanging
 const H=D.h,st=2*H.s+1,hn=H.n,hp=F(H.p,Int16Array,1/q),hr=new Uint16Array(b64(H.r)),ht=new Uint8Array(b64(H.t)),hN=new Int8Array(hn*3),hB=new Uint8Array(hn*4),hW=new Uint8Array(hn*4),hA=new Uint8Array(hn*4),hI=[];const nr=hn/st;
 for(let i=0;i<nr;i++){const r=hr[i];for(let j=0;j<st;j++){const k=i*st+j,t=j===st-1?1:Math.floor(j/2)/H.s;for(let c=0;c<3;c++)hN[k*3+c]=N[r*3+c];for(let c=0;c<4;c++){hB[k*4+c]=bi[r*4+c];hW[k*4+c]=bw[r*4+c];}hA[k*4]=t*255;hA[k*4+1]=ht[i];hA[k*4+2]=f[r*2+1];hA[k*4+3]=(i*37)%255;}
  for(let j=0;j<H.s-1;j++){const a=i*st+2*j;hI.push(a,a+1,a+3,a,a+3,a+2);}const a=i*st+2*(H.s-1);hI.push(a,a+1,a+2);}
 const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.BufferAttribute(hp,3));hg.setAttribute('normal',new THREE.BufferAttribute(hN,3,true));hg.setAttribute('bi',new THREE.BufferAttribute(hB,4));hg.setAttribute('bw',new THREE.BufferAttribute(hW,4,true));hg.setAttribute('ha',new THREE.BufferAttribute(hA,4,true));hg.setIndex(new THREE.BufferAttribute(hn>65535?new Uint32Array(hI):new Uint16Array(hI),1));if(PHONE)hg.setDrawRange(0,Math.floor(nr*.62)*(H.s*2-1)*3);
 const hm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{...u,vel:{value:V()}},vertexShader:HEAD+`uniform float time;uniform vec3 vel;in vec3 position,normal;in vec4 bi,bw,ha;out vec3 vP,vN;out vec4 vH;void main(){mat4 m=skin(bi,bw);vec4 w=modelMatrix*m*vec4(position,1.);float t=ha.x;w.xyz-=vel*t*t*.07;w.xz+=vec2(sin(time*1.7+ha.w*40.),cos(time*1.4+ha.w*31.))*t*t*.006;w.y-=t*t*.012;vP=w.xyz;vN=normalize(mat3(modelMatrix)*mat3(m)*normal);vH=ha;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:COMMONX+`in vec3 vP,vN;in vec4 vH;out vec4 o;`+LT+`void main(){if(mirr>.5&&vP.y<WL)discard;vec3 ng=normalize(vN),v=normalize(cameraPosition-vP),n=ng;if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);vec3 T=normalize(cross(dFdx(vP),dFdy(vP)));n=normalize(n+T*sign(dot(T,v))*.35);vec3 al=hairC(vH.y,.55)*(.40+.85*vH.x);vec3 df=vec3(0.),sp=vec3(0.);lit(ng,n,v,.5-.14*wetK,vec3(.04),mix(vH.z,1.,vH.x*.7),0.,df,sp);o=vec4(air(al*df+sp*(.20+.4*wetK),vP),1.);}`});
 C.hm=hm;const hair=new THREE.Mesh(hg,hm);hair.frustumCulled=false;hair.userData={nosh:1};
 C.g=new THREE.Group();C.g.add(d,o,hair);
 // eyes: dark, until a light finds them
 const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(D.eyes.p,3));eg.setIndex(D.eyes.i);eg.computeVertexNormals();
 EY=new THREE.Mesh(eg,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,cage:u.cage,glow:{value:0},lid:{value:0}},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;out vec3 vP,vN,l;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;l=normal;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:COMMONX+`uniform float glow,lid;in vec3 vP,vN,l;out vec4 o;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP),q=normalize(l);float d=length(q.yz)*step(0.,q.x);float iris=smoothstep(.72,.60,d)*step(0.,q.x),pu=smoothstep(.36,.28,d)*step(0.,q.x);vec3 L=normalize(tP-vP);float D=distance(tP,vP);float ret=tI*cookie(dot(-L,tD))*pow(max(dot(L,v),0.),24.)/(1.6+D*D*.07);vec3 c=mix(vec3(.05,.035,.025),vec3(.12,.040,.012),iris)*(1.-pu);vec3 df=vec3(0.),sp=vec3(0.);torch(vP,n,n,v,.15,vec3(.04),1.,df,sp);df+=kM*.3;c=c*df+sp*.4;c+=vec3(1.,.085,.02)*(ret*.75+glow)*smoothstep(.80,.2,d);c*=1.-lid;o=vec4(air(c,vP),1.);}`}));
 const ng=new THREE.BufferGeometry(),nb=Uint8Array.from(D.nails.b.flatMap(b=>[b,0,0,0])),nw=Uint8Array.from(D.nails.b.flatMap(()=>[255,0,0,0])),nn=D.nails.b.length;ng.setAttribute('position',new THREE.Float32BufferAttribute(D.nails.p,3));ng.setIndex(D.nails.i);ng.computeVertexNormals();ng.setAttribute('comb',new THREE.Float32BufferAttribute(new Float32Array(nn*3),3));ng.setAttribute('col',new THREE.BufferAttribute(new Uint8Array(nn*3).fill(46),3,true));ng.setAttribute('fa',new THREE.BufferAttribute(Uint8Array.from({length:nn*2},(_,i)=>i&1?255:0),2,true));ng.setAttribute('bi',new THREE.BufferAttribute(nb,4));ng.setAttribute('bw',new THREE.BufferAttribute(nw,4,true));
 NL=new THREE.Mesh(ng,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSk.replace('float(gl_InstanceID)','0.'),fragmentShader:FSk,uniforms:u,side:THREE.DoubleSide}));for(const x of[EY,NL]){x.frustumCulled=false;x.userData={nosh:1};C.g.add(x);}EY.matrixAutoUpdate=false;
 for(const[i,s]of[1,-1].entries()){const h=rest[IX[s>0?'foR':'foL']];feed(h,s);}
 C.g.visible=false;scene.add(C.g);reseat();}
const feed=(h,s)=>feet.push({s,h:V(h.x,0,h.z),y0:h.y,p:V(),a:V(),t:1,to:V(),yaw:0,ya:0});
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),e1=new THREE.Euler(),m1=M4(),m2=M4(),v1=V(),v2=V(),v3=V(),v4=V();
const G=(x,z)=>C.up?C.up(x,z):0;
const toW=(p,o)=>o.set(C.x+p.x*Math.cos(C.yaw)+p.z*Math.sin(C.yaw),0,C.z-p.x*Math.sin(C.yaw)+p.z*Math.cos(C.yaw));
export function reseat(){for(const f of feet){toW(f.h,f.p);f.p.y=G(f.p.x,f.p.z);f.t=1;f.yaw=C.yaw;}}
const rotAt=(b,q)=>{const h=b.h;return m1.makeTranslation(h.x,h.y,h.z).multiply(m2.makeRotationFromQuaternion(q)).multiply(M4().makeTranslation(-h.x,-h.y,-h.z));};
const setB=(n,x,y,z)=>{const b=B[IX[n]];q1.setFromEuler(e1.set(x,y,z,'YZX'));b.m.copy(b.p>=0?B[b.p].m:ROOT).multiply(rotAt(b,q1));};
const ROOT=M4(),HW=M4(),inv=M4();
function lay(n,a,b,ra,rb,pole){const bn=B[IX[n]];const fr=(d,p,m)=>{const x=d.clone().normalize(),z=x.clone().cross(p).normalize(),y=z.clone().cross(x);return m.makeBasis(x,y,z);};const A=fr(v1.copy(rb).sub(ra),pole[0],M4()),Q=fr(v2.copy(b).sub(a),pole[1],M4());bn.m.makeTranslation(a.x,a.y,a.z).multiply(Q.multiply(A.transpose())).multiply(M4().makeTranslation(-ra.x,-ra.y,-ra.z));}
function limb(u,l,f,par,ft,rp,hook){const S=B[IX[u]].h.clone().applyMatrix4(B[IX[par]].m),ru=B[IX[u]].h,rl=B[IX[l]].h,rf=B[IX[f]].h,a=ru.distanceTo(rl),b=rl.distanceTo(rf);const T=ft.clone();let d=v3.copy(T).sub(S),L=d.length();const mx=(a+b)*.995;if(L>mx){T.copy(S).addScaledVector(d,mx/L);L=mx;}const mn=Math.abs(a-b)+.12;if(L<mn)L=mn;d=T.clone().sub(S).normalize();const c=clamp((a*a+L*L-b*b)/(2*a*L),-1,1),h=a*Math.sqrt(1-c*c);const pl=hook.clone().addScaledVector(d,-hook.dot(d)).normalize();const K_=S.clone().addScaledVector(d,a*c).addScaledVector(pl,h);lay(u,S,K_,ru,rl,[rp,hook]);lay(l,K_,T,rl,rf,[rp,hook]);return T;}
const HS=1.28;let t0=0,blink=0,nb=3,hx=0,hy=0,gp=0,swX=0,lx=0,lz=0;export const HP={R:V(),L:V(),head:V()};
export function beastTick(dt,t){C.g.visible=C.vis;if(!C.vis){U.gA.value.w=U.gC.value.w=0;return;}
 const co=Math.cos(C.yaw),si=Math.sin(C.yaw),sp=C.sp,tr=C.tree;t0+=dt*(1+sp*.8)*(1-tr*.9);
 const vx=clamp((C.x-lx)/Math.max(dt,.004),-3,3),vz=clamp((C.z-lz)/Math.max(dt,.004),-3,3);lx=C.x;lz=C.z;const hv=C.hm.uniforms.vel.value;hv.x=damp(hv.x,vx,5,dt);hv.z=damp(hv.z,vz,5,dt);
 // feet: heavy, one at a time
 const stride=clamp(.22+sp*.24,.2,.62),dur=clamp(.62-sp*.13,.24,.6);let base=0,lift2=[0,0];
 for(const[i,f]of feet.entries()){toW(f.h,v1);const lead=sp*dur*.75+stride*.42*(sp>.05);v1.x+=co*lead;v1.z-=si*lead;const oth=feet[1-i],away=hyp(f.p.x-v1.x,f.p.z-v1.z),tw=Math.abs(Math.atan2(Math.sin(C.yaw-f.yaw),Math.cos(C.yaw-f.yaw)));
  if(f.t>=1&&(away>stride||tw>.6)&&(oth.t>=.86&&away>=hyp(oth.p.x-toW(oth.h,v4).x-co*lead,oth.p.z-v4.z+si*lead)-.02||away>stride*2.4)){f.t=0;f.a.copy(f.p);f.ya=f.yaw;}
  if(f.t<1){f.t=Math.min(1,f.t+dt/dur);f.to.copy(v1);f.to.y=G(v1.x,v1.z);const k=ss(0,1,f.t);f.p.lerpVectors(f.a,f.to,k);f.p.y+=Math.sin(f.t*Math.PI)*(.09+.06*Math.min(1,sp));f.yaw=f.ya+Math.atan2(Math.sin(C.yaw-f.ya),Math.cos(C.yaw-f.ya))*k;lift2[i]=Math.sin(f.t*Math.PI);if(f.t>=1)C.step?.(f.p.x,f.p.z,f.s);}base+=(f.t>=1?f.p.y:lerp(f.a.y,f.to.y,f.t))/2;}
 if(C.wade)base=C.wy;C.gy=damp(C.gy??base,base,7,dt);if(Math.abs(C.gy-base)>.7)C.gy=base;
 C.g.position.set(C.x,C.y+C.gy,C.z);C.g.rotation.y=C.yaw;C.g.updateMatrixWorld(true);inv.copy(C.g.matrixWorld).invert();
 const br=Math.sin(t0*1.25)*.5+.5;gp=lerp(gp,(feet[0].t<1?feet[0].t:1-feet[1].t<1&&feet[1].t<1?-feet[1].t:0),1-Math.exp(-7*dt));const sway=Math.sin(t0*.55)*.02*C.sway*(1-tr);
 const wR=(feet[0].p.x-feet[1].p.x)*co-(feet[0].p.z-feet[1].p.z)*si;// how far the right foot is ahead
 const low=C.low,ln=C.lean;
 ROOT.makeTranslation(-low*.10,-.075*(1-tr*.8)-low*.42-.012*(1-br)-.03*Math.abs(wR),(lift2[0]-lift2[1])*-.035);
 setB('pel',(lift2[1]-lift2[0])*.05,clamp(wR,-.7,.7)*.20,-.06-ln*.35-low*.45);setB('mid',sway,-clamp(wR,-.7,.7)*.16,-.05-ln*.22-low*.2+.012*br+tr*.06);setB('chest',sway,-clamp(wR,-.7,.7)*.26+swX*.35,-.06-ln*.20-low*.12-.016*br+tr*.07);
 v1.copy(C.look).applyMatrix4(inv);v2.copy(B[IX.neck].h).applyMatrix4(B[IX.chest].m);const dd=v1.sub(v2),yw=clamp(Math.atan2(-dd.z,dd.x),-1.5,1.5)*C.lk,pt=clamp(Math.atan2(dd.y,hyp(dd.x,dd.z)),-.9,.7)*C.lk;const tk=C.quick||2.6;hx=damp(hx,yw,tk,dt);hy=damp(hy,pt,tk,dt);swX=damp(swX,clamp(yw,-.8,.8)*.4,1.4,dt);
 const ch=Math.atan2(B[IX.chest].m.elements[1],B[IX.chest].m.elements[0]);const til=C.tilt||0;
 setB('neck',til*.3,hx*.45-swX*.2,(hy-ch)*.42);setB('head',til,hx*.55-swX*.15,(hy-ch)*.58+Math.sin(t0*.8)*.012*(1-tr));setB('jaw',0,0,-C.jaw*.45-.02*br);
 // legs
 const F0=V();for(const[i,n]of['R','L'].entries()){const f=feet[i],s=i?-1:1;F0.copy(f.p).applyMatrix4(inv);F0.y+=f.y0+lift2[i]*.03;if(C.wade){F0.copy(f.h);F0.y=f.y0;}F0.copy(limb('ul'+n,'ll'+n,'fo'+n,'pel',F0,V(1,.1,0),V(1,.1,s*.22)));const O=B[IX['fo'+n]],pch=(f.t<1?-.55*Math.sin(clamp(f.t*1.7)*Math.PI)*(f.t<.6?1:0)+.18*Math.sin(clamp((f.t-.5)*2)*Math.PI):0);q1.setFromEuler(e1.set(0,f.yaw-C.yaw-s*.12,pch,'YZX'));O.m.makeTranslation(F0.x,F0.y,F0.z).multiply(m2.makeRotationFromQuaternion(q1)).multiply(m1.makeTranslation(-O.h.x,-O.h.y,-O.h.z));setB('to'+n,0,0,-pch*.8);}
 // arms: they hang and swing against the legs, unless a hand is wanted somewhere
 for(const[i,n]of['R','L'].entries()){const s=i?-1:1,R_=C['r'+n],cl=C['h'+n],w=clamp(wR,-.7,.7)*s;setB('ua'+n,s*(-.05-.04*br+tr*.05),0,-w*.42+.10+ln*.45+low*.55-tr*.08);setB('la'+n,0,0,.16+Math.max(0,-w)*.35+low*.25-tr*.12);const k=R_.k;
  if(k>0){v4.copy(B[IX['ha'+n]].h).applyMatrix4(B[IX['la'+n]].m);const T=R_.p.clone().applyMatrix4(inv);T.lerpVectors(v4,T,k);const W_=limb('ua'+n,'la'+n,'ha'+n,'chest',T,V(-1,.1,0),V(-.55+(R_.ex||0),R_.ey??-.55,s*.8));const H=B[IX['ha'+n]];
   // the hand: from its hanging pose turned toward a wanted direction
   q1.setFromRotationMatrix(B[IX['la'+n]].m);if(R_.dir){const dl=v1.copy(R_.dir).transformDirection(inv),rst=v2.set(.38,-.92,0).normalize();const zz=(R_.palm?v3.copy(R_.palm).transformDirection(inv):v3.set(0,-1,0));const X=dl.clone().normalize(),Z=X.clone().cross(zz).normalize(),Y=Z.clone().cross(X);const Mw=M4().makeBasis(X,Y,Z);const x0=rst.clone(),pal=V(0,0,-s),z0=x0.clone().cross(pal).normalize(),y0=z0.clone().cross(x0);const M0=M4().makeBasis(x0,y0,z0);q2.setFromRotationMatrix(Mw.multiply(M0.transpose()));q1.slerp(q2,k*(R_.turn??1));}
   H.m.makeTranslation(W_.x,W_.y,W_.z).multiply(m2.makeRotationFromQuaternion(q1)).multiply(m2.makeScale(HS,HS,HS)).multiply(m1.makeTranslation(-H.h.x,-H.h.y,-H.h.z));}
  else{setB('ha'+n,0,0,.05);const H=B[IX['ha'+n]],h=H.h;H.m.multiply(m1.makeTranslation(h.x,h.y,h.z)).multiply(m2.makeScale(HS,HS,HS)).multiply(m1.makeTranslation(-h.x,-h.y,-h.z));}
  // fingers close toward the palm, which faces the thigh
  const fl=(cl+.05*Math.sin(t0*1.7+i*2)*C.sway*(1-tr)+(R_.wig||0)*Math.sin(t*3.1+i))*s;setB('g'+n,-fl*1.0,0,cl*.12);setB('h'+n,-fl*1.35,0,cl*.16);
  HP[n].copy(B[IX['h'+n]].h).applyMatrix4(B[IX['h'+n]].m).applyMatrix4(C.g.matrixWorld);}
 nb-=dt;if(nb<0){nb=rnd(3,8);blink=.18;}blink-=dt;EY.matrix.copy(B[IX.head].m);EY.matrixWorldNeedsUpdate=true;const eu=EY.material.uniforms;eu.lid.value=damp(eu.lid.value,blink>0||C.shut?1:0,30,dt);eu.glow.value=damp(eu.glow.value,C.glow,4,dt);
 C.u.wetK.value=damp(C.u.wetK.value,C.wet,1.5,dt);C.g.updateMatrixWorld(true);HW.copy(C.g.matrixWorld).multiply(B[IX.head].m);HP.head.set(.36,2.08,0).applyMatrix4(HW);
 // what it keeps off the lamp or the moon
 const jp=(n,o)=>o.copy(B[IX[n]].h).applyMatrix4(B[IX[n]].m).applyMatrix4(C.g.matrixWorld);if(C.arm){jp('laL',v1);jp('haL',v2);U.gA.value.set(v1.x,v1.y,v1.z,.085);U.gB.value.set(v2.x,v2.y,v2.z,0);v3.copy(HP.L);U.gC.value.set(v3.x,v3.y,v3.z,0);}else{jp('pel',v1);U.gA.value.set(C.x,C.g.position.y+.30,C.z,.36);U.gB.value.set(v1.x+co*.05,C.g.position.y+1.8,v1.z-si*.05,0);U.gC.value.set(v1.x+co*.05,C.g.position.y+1.85,v1.z-si*.05,0);}}
export const at=(x,z,yaw,y=0)=>{C.x=lx=x;C.z=lz=z;C.yaw=yaw;C.y=y;C.gy=undefined;C.sp=0;reseat();};
export const calm=()=>{Object.assign(C,{lk:1,sp:0,low:0,lean:0,jaw:0,glow:0,tree:0,hR:.3,hL:.3,wet:0,sway:1,wade:0,arm:0,shut:0,quick:0,tilt:0,y:0});for(const r of[C.rR,C.rL])Object.assign(r,{k:0,dir:null,palm:null,wig:0,ex:0,ey:undefined,turn:1});};
