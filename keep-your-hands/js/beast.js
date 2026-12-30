// The creatures: nine mascot animatronics. Plush, vinyl and cloth over a steel frame; `wear` peels them open.
import {THREE,R,scene,cam,V3,V4,U,Z,ZN,COMMON,b64,mixCube,pathCube,boatAC,FX} from './gfx.js';
import {PHONE,clamp,lerp,damp,wrap,rnd} from './util.js';
const TL=new THREE.ImageLoader(),img=f=>new Promise((ok,no)=>TL.load('a/'+f+'.webp',ok,undefined,()=>no(new Error('missing '+f))));
export const KINDS=['lynx','hound','boar','bull','furrow','stag','rat','cock','wyrm'];
export const NAMES={lynx:'Moor Lynx',hound:'Patchwork Hound',boar:'Bristle Boar',bull:'Furnace Bull',furrow:'Furrow Beast',stag:'Kelp Stag',rat:'Kiln Rat',cock:'Brass Weathercock',wyrm:'Smolder-Wyrm'};
const G={},X={};export const MK={};
//            fur length, accent for patterned cloth, second accent
const KS={lynx:[.0062,[.90,.72,.28],[.36,.17,.46]],hound:[.0095,[.62,.20,.15],[.8,.7,.5]],boar:[.0085,[.95,.85,.62],[.80,.22,.16]],bull:[.0032,[.75,.55,.2],[.5,.2,.1]],furrow:[.0095,[.78,.62,.34],[.2,.3,.2]],stag:[.0060,[.90,.88,.76],[.2,.36,.52]],rat:[.0052,[.70,.16,.12],[.9,.5,.1]],cock:[.0060,[.95,.88,.70],[.8,.1,.1]],wyrm:[.0022,[.42,.14,.46],[.9,.7,.3]]};
const flat2=im=>{const t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=PHONE?2:4;t.colorSpace=THREE.NoColorSpace;t.flipY=true;t.needsUpdate=true;return t;};
const VS=`precision highp float;precision highp int;uniform mat4 viewMatrix,projectionMatrix;in vec3 position,normal;in vec4 aC,aX;
#ifdef INST
in vec4 iP,iQ;uniform vec3 look,mE,mJ;uniform float turn,wake;flat out vec4 vQ;
#else
uniform mat4 B[7];
#endif
#ifdef SHELL
uniform float fl,ns;out float vH;
#endif
out vec3 vP,vN,vL,vM;out vec4 vC;out vec2 vS;flat out int vI,vB;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
void main(){int b=int(aX.y+.5);vI=int(aX.x+.5);vB=b;vC=aC;vS=aX.zw/255.;vec3 p=position,n=normal;vL=p;vM=n;
#ifdef SHELL
 float h=(float(gl_InstanceID)+1.)/ns;vH=h;if(vI/16!=0){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 cb=(b==1||b==2)?normalize(vec3(p.x*3.,.35-(.42-p.y)*4.,-1.)):vec3(0.,-1.,.1);cb=cb-n*dot(cb,n);p+=(n*h+cb*h*h*.75)*fl;
#endif
#ifdef INST
 vQ=iQ;vec3 nk=vec3(0.,.330,0.);float S=1.62;vec3 T=look-(iP.xyz+vec3(0.,.1,0.));float yw=atan(T.x,T.z)-iP.w;yw=atan(sin(yw),cos(yw));float pi=atan(T.y,length(T.xz));float k=turn*smoothstep(iQ.w*.7,iQ.w*.7+.3,wake);float hy=clamp(yw,-1.35,1.35)*k,hp=clamp(-pi,-.35,.35)*k;
 if(b==3||b==4){vec3 e=vec3(b==3?mE.x:-mE.x,mE.yz);float ey=clamp(yw-hy,-.42,.42)*wake,ep=clamp(-pi-hp,-.3,.3)*wake;mat3 q=ry(ey)*rx(ep);p=q*(p-e)+e;n=q*n;}
 if(b==2){mat3 q=rx(.17+.36*k*(.5+.5*sin(iQ.w*40.)));p=q*(p-mJ)+mJ;n=q*n;}
 mat3 q=ry(iP.w+hy)*rx(hp);vP=iP.xyz+q*(p-nk)*S;vN=q*n;
#else
 vec4 w=B[b]*vec4(p,1.);vP=w.xyz;vN=mat3(B[b])*n;
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FS=COMMON.replace('precision highp float;','precision highp float;precision highp int;')+`uniform sampler2D tFl,tSt,tWn,tCr;uniform vec3 A0[6],A1[6],mE,iris,acc,ac2;uniform float mR,slit,cutY,y0,y1,wetY,fire,ns;uniform vec4 eg;
#ifdef INST
flat in vec4 vQ;
#else
uniform float dirt,wear,noeye;uniform vec3 tint;uniform vec4 H[4];
#endif
#ifdef SHELL
in float vH;
#endif
in vec3 vP,vN,vL,vM;in vec4 vC;in vec2 vS;flat in int vI,vB;out vec4 o;
vec3 W;vec4 T3(sampler2D s,vec3 p){return texture(s,p.zy)*W.x+texture(s,p.xz)*W.y+texture(s,p.xy)*W.z;}
vec3 N3(sampler2D s,vec3 p,float k){vec2 a=texture(s,p.zy).xy*2.-1.,b=texture(s,p.xz).xy*2.-1.,c=texture(s,p.xy).xy*2.-1.;return (vec3(0.,a.y,a.x)*W.x+vec3(b.x,0.,b.y)*W.y+vec3(c.x,c.y,0.)*W.z)*k;}
float wob(vec3 p){return sin(p.x*61.+p.y*37.)+sin(p.y*83.-p.z*52.+1.3)+sin(p.z*97.+p.x*44.+2.1);}
void main(){if(vP.y<clipY||vL.y<cutY)discard;
#ifdef INST
 float dirt=.75,noeye=vQ.z>1.5&&vQ.w>.5?1.:0.;vec3 tint=vec3(1.);float wear=.35+.6*vQ.w;vec4 H[4];float q0=vQ.w>.5?1.:-1.;H[0]=vec4(.065*q0,.41,.055,.045*step(.3,vQ.w));H[1]=vec4(-.05*q0,.45,.0,.045);H[2]=vec4(.03*q0,.33,.07,.03);H[3]=vec4(0.);
#endif
 int m=vI/16,pt=vI-m*16;vec3 v=normalize(cameraPosition-vP),ng=normalize(vN),nl=normalize(vM);bool bk=!gl_FrontFacing;W=abs(nl);W=W*W*W*W;W/=W.x+W.y+W.z;
 vec4 g=T3(grunge,vL*3.1),g2=T3(grunge,vL*8.3+.31);float sk=vS.y,wb=wob(vL)*.0030+(g2.r-.5)*.010;
 // torn open: a hole, and round it a crust where the skin has gone stiff
 float hd=-1.,cd=-1.;if(m<3||m==10){float a=smoothstep(.40,.95,wear)*1.05,c=smoothstep(.15,.8,wear)*1.75;for(int i=0;i<4;i++){float d=length(vL-H[i].xyz);hd=max(hd,H[i].w*a-d);cd=max(cd,H[i].w*c-d);}hd+=wb;cd+=wb*1.8;}
 float hole=smoothstep(0.,.0015,hd);
#ifndef SHELL
 if(hole>.5&&(H[0].w>0.))discard;
#endif
 float cru=smoothstep(.0,.0035,cd)*(m<3?1.:.5);float pw=smoothstep(.62,.66,g.g*.55+g.r*.45+(wear-1.)*.32)*step(.3,wear)*(m<3?1.:0.)*sk;cru=max(cru,pw);
 vec3 al=vC.rgb*vC.rgb*mix(vec3(1.),tint,sk),em=vec3(0.),dn=vec3(0.),f0=vec3(.04);float r=.8,ao=pow(clamp(vC.a,0.,1.),1.3),coat=0.,sss=0.,met=0.,fz=0.;
 if(m==0){fz=1.;r=.95;dn=N3(tFl,vL*9.,.85);vec4 f=T3(tFl,vL*9.);al*=1.25+1.1*(f.b-.5)*1.3;}
 else if(m==1){r=.42+.2*g.r;coat=.55;sss=.6;dn=N3(tFl,vL*21.,.10);if(pt==5){float k=smoothstep(.30,.5,abs(fract(vL.y*46.)-.5));al*=mix(.45,1.05,k);dn.y+=(1.-k)*.3*sign(fract(vL.y*46.)-.5);}}
 else if(m==2){r=.93;fz=.35;dn=N3(tWn,vL*14.,.75);float a=atan(vL.x,vL.z);vec3 A=acc*acc;if(pt==1){float k=smoothstep(.013,.016,length(vL.xz)-.030)*step(.5,fract(length(vL.xz)*24.));al=mix(al,A,smoothstep(.40,.46,abs(fract(length(vL.xz)*21.)-.5)));}else if(pt==2)al=mix(al,A,smoothstep(.0,.06,sin(vL.y*230.)*.5));else if(pt==3)al=mix(al,A,smoothstep(.30,.26,length(fract(vL.xy*62.+vec2(floor(vL.y*62.)*.5,0.))-.5)));else if(pt==4){vec2 q=abs(fract(vec2(a*3.2,vL.y*32.))-.5);al=mix(al,A,.55*step(.36,q.x));al=mix(al,ac2*ac2,.5*step(.36,q.y));}}
 else if(m==3){met=1.;r=.38+.35*g.r;vec3 ru=vec3(.20,.075,.030);float k=smoothstep(.45,.75,g.g*.6+g2.r*.5+dirt*.12);al*=.85;al=mix(al,ru*(.5+g2.g),k);met=1.-k*.9;r=mix(r,.92,k);dn=N3(tFl,vL*25.,.10);}
 else if(m==4){met=1.;float k=smoothstep(.45,.85,g.r*.6+g2.g*.4);r=.24+.35*k;al*=mix(vec3(1.),vec3(.40,.42,.30),k*(.45+.5*dirt));}
 else if(m==5){r=.30;coat=.35;sss=.5;al*=mix(vec3(1.),vec3(.52,.40,.22),clamp((1.-ao)*.9+g2.r*.5*dirt,0.,1.));}
 else if(m==6){r=.24;coat=.7;sss=.4;}
 else if(m==7){vec3 q=(vL-vec3(vB==3?mE.x:-mE.x,mE.yz))/mR;if(noeye>.5&&vB==4)discard;float d=length(q.xy)+(q.z<0.?2.:0.);float pd=slit>.5?length(q.xy*vec2(3.4,.62)):d;al=vec3(.74,.70,.60);al*=1.-.35*smoothstep(.62,1.,d);float an=atan(q.y,q.x);float ray=.72+.28*sin(an*34.+sin(an*9.)*3.)*sin(d*30.);vec3 I=iris*iris*ray*(.55+1.1*smoothstep(.22,.55,d));float ir=smoothstep(.60,.575,d);al=mix(al,I,ir);al*=1.-.85*smoothstep(.05,.0,abs(d-.595));float pu=smoothstep(.285,.265,pd);al=mix(al,vec3(.006),pu);r=.08;coat=1.;ao=mix(ao,1.,.55);float gl=eg.w;em=(iris*iris*ir*(1.-pu)*1.5+eg.rgb*(pu*1.7+exp(-d*d*3.)*.16))*gl;}
 else if(m==8){r=.34;coat=.4;}
 else if(m==9){if(vC.r>.95){al=vec3(.03);em=vec3(1.,.30,.05)*fire*(.55+.9*g2.r)*(.8+.2*sin(time*7.+vL.y*90.));}else r=.4;}
 else{r=.55;fz=.4;dn=N3(tFl,vL*14.,.4);}
 // seams: a pinched line with thread across it
 if(m<3&&vS.x<.98){float d=vS.x*.02;float k=smoothstep(.0030,.0004,d);al*=1.-.60*k;ao*=1.-.4*k;float th=step(.55,fract((vL.y+vL.x*.6+vL.z*.35)*105.))*smoothstep(.0046,.0036,d)*smoothstep(.0004,.0012,d);al=mix(al,vec3(.32,.26,.17),th*.8);}
 al*=mix(vec3(1.),vec3(.46,.37,.27),clamp(dirt*(.08+.75*smoothstep(.42,.8,g.r*.6+g2.g*.4)+.55*(1.-ao)),0.,1.)*(m==7?.25:1.));
 if(cru>0.&&m!=7){vec4 c=T3(tCr,vL*5.);float ck=clamp(dot(c.rgb,vec3(1.)),0.,1.);float ed=cru*(1.-smoothstep(.0,.008,cd))*step(0.,cd);vec3 cc=mix(vec3(.36,.32,.24),vec3(.13,.11,.075),clamp(g2.r*1.3-.2,0.,1.))*(1.-.75*ck);cc=mix(cc,al,.18);al=mix(al,cc,cru*.93);r=mix(r,.9,cru);coat*=1.-cru;fz*=1.-cru;dn=mix(dn,N3(tFl,vL*5.,.55)+N3(tWn,vL*4.,.25),cru);ao*=1.-.45*ed;}
 {float e=smoothstep(-.009,.0,hd);al*=1.-.75*e;}
 if(bk){al=vec3(.035,.028,.020)*(.5+g.r);r=.95;coat=0.;fz=0.;met=0.;dn*=.3;ao*=.35;ng=-ng;}
#ifdef SHELL
 if(m!=0||bk||hole>.2||cru>.5)discard;{vec3 q=vL*16.;vec3 w=W;vec2 u=w.x>w.y&&w.x>w.z?q.zy:(w.y>w.z?q.xz:q.xy);vec4 s=texture(tSt,u);float L=mix(.62,1.,s.b)*(1.-.45*wear*g.r)*smoothstep(.0,.12,vS.x);if(s.r*L<vH*.92)discard;al*=mix(.60,1.45,vH)*(.80+.40*s.g);ao*=mix(.55,1.,vH);}
#endif
 // the rest-pose detail normal, carried into the world through the pose
 vec3 n=ng;{vec3 up=abs(nl.y)>.95?vec3(1.,0.,0.):vec3(0.,1.,0.);vec3 t=normalize(cross(up,nl)),b=cross(nl,t);vec3 X1=dFdx(vP),X2=dFdy(vP),Y1=dFdx(vL),Y2=dFdy(vL);float tx=dot(dn,t),bx=dot(dn,b);vec3 U_=abs(ng.y)>.95?vec3(1.,0.,0.):vec3(0.,1.,0.);vec3 tw=normalize(cross(U_,ng)),bw=cross(ng,tw);n=normalize(ng+tw*tx+bw*bx);}
 {vec3 dx=dFdx(n),dy=dFdy(n);r=clamp(sqrt(r*r+min(.3,.4*(dot(dx,dx)+dot(dy,dy)))),0.,1.);}
 float wt=smoothstep(wetY+.09+g.r*.09,wetY-.01,vP.y);if(m!=7){al*=1.-.60*wt;r=mix(r,.20,wt*.8);coat=max(coat,wt*.8);}
 float hh=clamp((vP.y-y0)/(y1-y0),0.,1.);vec3 C[6];for(int i=0;i<6;i++)C[i]=mix(A0[i],A1[i],hh);
 vec3 Dm=vec3(lum(C[0])-lum(C[1]),lum(C[2])-lum(C[3]),lum(C[4])-lum(C[5]));float tot=lum(C[0]+C[1]+C[2]+C[3]+C[4]+C[5])+1e-5,cn=clamp(length(Dm)/tot*2.2,0.,1.);vec3 L=normalize(Dm+vec3(1e-5,2e-5,0.));vec3 Lc=cube6(C,L);
 vec3 E=cube6(C,n);float nd=dot(n,L);E*=mix(1.,clamp(.62+.62*nd,.1,1.3),cn*.75);if(sss>0.){vec3 E2=cube6(C,normalize(n*.55+L*.45));E=mix(E,E2,vec3(.30,.16,.10)*sss);}
 float aoD=mix(ao,1.,.08);f0=mix(vec3(.04),al,met);vec3 da=al*(1.-met);vec3 c=da*(E*aoD+amb*vec3(.55,.75,1.)*ao);float ls=smoothstep(-.1,.35,nd)*ao;
 vec3 S=Lc*ls*3.*specL(n,v,L,max(r,.16),f0)*(1.-.7*fz);
#ifndef SHELL
 S+=refl(n,v,r,f0)*mix(ao,1.,.1)*(1.-.8*fz);if(met>0.)S+=al*met*cube6(C,reflect(-v,n))*.8*ao;
 if(coat>0.)S+=coat*(refl(ng,v,.13,vec3(.04))*.6*mix(ao,1.,.2)+Lc*ls*min(specL(ng,v,L,.18,vec3(.04)),vec3(6.))*.9);
#endif
 float rim=pow(clamp(1.-dot(ng,v),0.,1.),3.);vec3 bl=cube6(C,-v);S+=(bl*.7+E*.35)*rim*ao*(.35+fz*1.1)*mix(vec3(1.),al*2.,.6*fz);
 S=min(S,vec3(1.6)*(.35+lum(Lc)*1.5+lum(E)));c+=S+em;if(!(dot(c,c)<1e6))c=vec3(0.);o=vec4(air(c,vP),1.);}`;
const six=()=>Array.from({length:6},()=>V3());
function mk(kind,mode){const M=MK[kind],K=KS[kind],u={...U,tFl:{value:X.fleece},tSt:{value:X.strand},tWn:{value:X.weave_n},tCr:{value:X.crack},env:Z.st.env,envK:Z.st.envK,A0:{value:six()},A1:{value:six()},mE:{value:V3(...M.eye)},mJ:{value:V3(...M.jaw)},mR:{value:M.er},iris:{value:V3(...M.iris)},acc:{value:V3(...K[1])},ac2:{value:V3(...K[2])},slit:{value:M.slit},cutY:{value:-9},y0:{value:.5},y1:{value:1.4},wetY:{value:-9},fire:{value:1},eg:{value:V4(1,.55,.16,0)},fl:{value:K[0]},ns:{value:1}};
 if(mode==='INST')Object.assign(u,{look:{value:V3()},turn:{value:0},wake:{value:0}});else Object.assign(u,{B:{value:Array.from({length:7},()=>new THREE.Matrix4())},dirt:{value:.25},wear:{value:0},noeye:{value:0},tint:{value:V3(1,1,1)},H:{value:Array.from({length:4},()=>V4())}});return u;}
const mat=(u,d)=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:FS,side:d.SHELL?THREE.FrontSide:THREE.DoubleSide,defines:d,uniforms:u});
export async function loadDolls(step){await Promise.all(KINDS.map(async k=>{const D=await(await fetch('a/c_'+k+'.json')).json();step?.();const B=b64(D.d);MK[k]=D.mark;G[k]=['b0','b1'].map(l=>{const q=D[l],n=q.n,g=new THREE.BufferGeometry(),p=new Int16Array(B,q.p,n*4),P=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++)P[i*3+c]=p[i*4+c]/50000;
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(B.slice(q.N,q.N+n*4)),4,true));g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(B.slice(q.c,q.c+n*4)),4,true));g.setAttribute('aX',new THREE.BufferAttribute(new Uint8Array(B.slice(q.x,q.x+n*4)),4));g.setIndex(new THREE.BufferAttribute(new Uint16Array(B.slice(q.I,q.I+q.i*2)),1));g.boundingSphere=new THREE.Sphere(V3(),1e9);return g;});
  // plush only, for the pile
  const s=G[k][1],x=s.attributes.aX.array,ix=s.index.array,I=[];for(let i=0;i<ix.length;i+=3)if(x[ix[i]*4]<16)I.push(ix[i],ix[i+1],ix[i+2]);const f=new THREE.InstancedBufferGeometry();for(const a of['position','normal','aC','aX'])f.setAttribute(a,s.attributes[a]);f.setIndex(I);f.instanceCount=1;f.boundingSphere=s.boundingSphere;G[k][2]=f;}));
 const T=['fleece','strand','weave_n','crack'],I=await Promise.all(T.map(f=>img(f).then(i=>{step?.();return i;})));T.forEach((k,i)=>X[k]=flat2(I[i]));}
const m4=()=>new THREE.Matrix4(),tA=m4(),tB=m4(),tC=m4(),eu=new THREE.Euler(),wp=V3(),Tm=(m,x,y,z)=>m.makeTranslation(x,y,z);
function joint(out,par,px,py,pz,x,y,z){eu.set(x,y,z,'YXZ');out.copy(par).multiply(Tm(tA,px,py,pz)).multiply(tB.makeRotationFromEuler(eu)).multiply(Tm(tA,-px,-py,-pz));}
export const all=[];const NS=PHONE?7:14;
const FACE=[[.062,.415,.050,.050],[.068,.365,.045,.042],[.045,.452,.015,.044],[.030,.342,.085,.030]],BODY=[[.045,.165,.070,.050],[-.040,.215,.050,.040],[.0,.130,.085,.045]],LIMB=[[.098,.222,.012,.036],[.126,.150,.040,.036],[.056,.070,.030,.034],[.128,.100,.062,.030]];
export class Doll{constructor(o){Object.assign(this,{k:'lynx',s:2,r:0,z:null,bob:0,lean:0,roll:0},o);this.kind=o.k;this.p=V3(...o.p);this.home=this.p.clone();this.hr=this.r;const M=this.M=MK[this.kind];this.m=mat(this.u=mk(this.kind),{});this.uf={...this.u,ns:{value:NS}};this.mf=mat(this.uf,{SHELL:1});this.g=new THREE.Group();this.g.matrixAutoUpdate=false;
  const q=G[this.kind];const f=q[2].clone();f.instanceCount=NS;for(const a of['position','normal','aC','aX'])f.setAttribute(a,q[2].attributes[a]);f.index=q[2].index;this.fur=new THREE.Mesh(f,this.mf);
  this.L=[[new THREE.Mesh(q[0],this.m),this.fur],[new THREE.Mesh(q[1],this.m)]];this.L.flat().forEach(m=>{m.frustumCulled=false;m.matrixAutoUpdate=false;this.g.add(m);});
  this.hy=0;this.hp=0;this.hz=0;this.ey=0;this.ep=0;this.jaw=0;this.al=[0,0,0];this.ar=[0,0,0];this.look=null;this.headK=0;this.eyeK=0;this.nod=0;this.tilt=0;this.speed=5;this.sing=0;this.ph=rnd(6.28);this.on=true;this.probe=null;scene.add(this.g);all.push(this);this.par=null;this.seed(all.length);}
 // where this one comes apart
 seed(i){const e=i%2?1:-1,h=this.u.H.value,f=FACE[i%4],f2=FACE[(i+1+(i>>2)%2)%4],b=BODY[i%3],l=LIMB[(i*3)%4];h[0].set(f[0]*e,f[1],f[2],f[3]);h[1].set(-f2[0]*e,f2[1],f2[2],f2[3]*.8);h[2].set(b[0]*e,b[1],b[2],b[3]);h[3].set(l[0]*-e,l[1],l[2],l[3]);this.eyeless=i%4===0;const t=(i*.618)%1,q=(i*.381)%1;this.u.tint.value.set(1+.16*(t-.5),1+.12*(q-.5),1+.18*(((i*.27)%1)-.5)).multiplyScalar(.92+.2*q);}
 lod(near){const s=near&&this.kind!=='wyrm';this.L[0][0].visible=near;this.fur.visible=s;this.L[1][0].visible=!near;}
 headPos(out=V3()){return out.set(0,.40,.03).applyMatrix4(this.u.B.value[1]);}
 set dirt(v){this.u.dirt.value=v;}set wear(v){this.u.wear.value=v;this.u.noeye.value=v>.6&&this.eyeless?1:0;}get wear(){return this.u.wear.value;}set glow(v){this.u.eg.value.w=v;}get glow(){return this.u.eg.value.w;}
 light(){const u=this.u;if(this.inBoat){for(let i=0;i<6;i++){u.A0.value[i].copy(boatAC.value[i]);u.A1.value[i].copy(boatAC.value[i]);}return;}
  if(this.probe){mixCube(this.probe[0],Z[this.z].K.value,u.A0.value);mixCube(this.probe[1],Z[this.z].K.value,u.A1.value);}else if(this.sAt!==undefined){pathCube(this.sAt,u.A0.value);for(let i=0;i<6;i++)u.A1.value[i].copy(u.A0.value[i]);}
  if(this.gain)for(let i=0;i<6;i++){u.A0.value[i].multiplyScalar(this.gain);u.A1.value[i].multiplyScalar(this.gain);}
  u.y0.value=this.p.y+.42;u.y1.value=this.p.y+.9;if(this.z){this.env(Z[this.z].env,Z[this.z].envK);}}
 env(e,k){this.u.env=this.uf.env=e;this.u.envK=this.uf.envK=k;}
 pose(dt,t){const M=this.M,B=this.u.B.value,W=B[0];eu.set(this.lean,this.r,this.roll,'YXZ');W.makeRotationFromEuler(eu);W.scale(wp.set(this.s,this.s,this.s));W.setPosition(this.p.x,this.p.y+this.bob,this.p.z);if(this.par)W.premultiply(this.par.matrixWorld);
  let ty=this.nodY||0,tp=this.nod,ey=0,ep=0;const N=M.neck;
  if(this.look){wp.copy(this.look).applyMatrix4(tC.copy(W).invert());const dx=wp.x,dy=wp.y-.40,dz=wp.z,yw=Math.atan2(dx,dz),pi=-Math.atan2(dy,Math.hypot(dx,dz)),mx=this.maxTurn??1.35;const hy=clamp(yw,-mx,mx)*this.headK,hp=clamp(pi,-.4,.45)*this.headK;ty=lerp(ty,hy,this.headK);tp=lerp(tp,hp,this.headK);ey=clamp(yw-this.hy,-.40,.40)*this.eyeK;ep=clamp(pi-this.hp,-.28,.28)*this.eyeK;}
  const k=this.speed;this.hy=dt?damp(this.hy,ty,k,dt):ty;this.hp=dt?damp(this.hp,tp,k,dt):tp;this.hz=dt?damp(this.hz,this.tilt,k,dt):this.tilt;this.ey=dt?damp(this.ey,ey,14,dt):ey;this.ep=dt?damp(this.ep,ep,14,dt):ep;
  joint(B[1],W,...N,this.hp,this.hy,this.hz);joint(B[2],B[1],...M.jaw,.17+this.jaw*.34,0,0);const E=M.eye;joint(B[3],B[1],E[0],E[1],E[2],this.ep,this.ey,0);joint(B[4],B[1],-E[0],E[1],E[2],this.ep,this.ey,0);const S=M.sh;joint(B[5],W,S[0],S[1],S[2],...this.al);joint(B[6],W,-S[0],S[1],S[2],...this.ar);}
 show(v){this.g.visible=v;}
 drop(){scene.remove(this.g);this.m.dispose();this.mf.dispose();const i=all.indexOf(this);if(i>=0)all.splice(i,1);}}
// ---- spare heads on the tunnel shelves
export const headSets=[];export const headU=[];export const heads$=(k,v)=>{for(const u of headU){if(k==='glow')u.eg.value.w=v;else u[k].value=v;}};
export function buildHeads(H,sOf){H=H.filter((h,i)=>{h[8]=Math.abs(Math.sin(h[0]*91.7+h[2]*37.1+h[1]*13));return i%5<3;});
 KINDS.forEach((kd,ki)=>{const g=G[kd][1],x=g.attributes.aX.array,ix=g.index.array,I=[];const ok=k=>x[k*4+1]>=1&&x[k*4+1]<=4;for(let i=0;i<ix.length;i+=3)if(ok(ix[i])&&ok(ix[i+1])&&ok(ix[i+2]))I.push(ix[i],ix[i+1],ix[i+2]);const u=mk(kd,'INST');u.cutY.value=.312;headU.push(u);const m=mat(u,{INST:1}),L=H.filter((h,i)=>(i*7+(i/9|0))%KINDS.length===ki),gr={};L.forEach(h=>(gr[Math.floor(sOf(h[0],h[2])/5.2)]??=[]).push(h));
  for(const k in gr){const l=gr[k],q=new THREE.InstancedBufferGeometry();for(const a of['position','normal','aC','aX'])q.setAttribute(a,g.attributes[a]);q.setIndex(I);const P=new Float32Array(l.length*4),Q=new Float32Array(l.length*4);l.forEach((h,i)=>{P.set([h[0],h[1],h[2],h[3]],i*4);Q.set([0,0,h[6],h[8]],i*4);});q.setAttribute('iP',new THREE.InstancedBufferAttribute(P,4));q.setAttribute('iQ',new THREE.InstancedBufferAttribute(Q,4));q.instanceCount=l.length;const o=new THREE.Mesh(q,m);o.frustumCulled=false;o.userData.s=(+k+.5)*5.2;scene.add(o);headSets.push(o);}});}
