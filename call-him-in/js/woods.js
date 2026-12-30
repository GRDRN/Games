// Outside the cabin: the yard, bare November hardwoods and pines, the ridges behind them, dusk, moon, snow, tracks.
import {THREE,scene,U,COMMONX,NMAPX,tex,TX,cam} from './gfx.js';
import {PHONE,hyp,clamp,lerp,ss} from './util.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// every kind of sky the story needs. z: overhead, h: along the ridges, a: light from the whole sky, s: sun or moon, d: where it stands
const S=(z,h,a,s,d,st,cl,fg,gl)=>({z,h,a,s,d,st,cl,fg,gl});
export const SKIES={
 dusk:S([.040,.070,.140],[.215,.195,.225],[.070,.088,.125],[.095,.052,.036],[-.55,.13,.83],.15,.55,.0050,[.52,.22,.10]),
 night:S([.0030,.0056,.0120],[.0105,.0150,.0240],[.0085,.0125,.0210],[.075,.105,.160],[-.34,.52,.78],1,.35,.0085,[.030,.036,.045]),
 snow:S([.0080,.0105,.0150],[.0135,.0165,.0220],[.0165,.0215,.0300],[.0105,.0135,.0190],[-.34,.52,.78],0,.9,.018,[.012,.014,.018]),
 snowdusk:S([.070,.088,.120],[.150,.160,.185],[.085,.100,.130],[.012,.012,.014],[-.55,.10,.83],0,.95,.013,[.06,.05,.045]),
 dawn:S([.120,.180,.280],[.480,.430,.420],[.150,.180,.230],[.180,.120,.085],[.55,.12,.83],0,.35,.0055,[.60,.36,.20])};
const C3=()=>({value:V(0,0,0)});
export const O={zC:C3(),hC:C3(),aC_:C3(),sC:C3(),sD:C3(),glC:C3(),star:{value:0},cloud:{value:0},fogK:{value:.02},snow:U.snowS,trk:{value:null},wind:{value:0},glow:C3()};
let cur='dusk',from=null,k=1;const VAL={z:'zC',h:'hC',a:'aC_',s:'sC',d:'sD',gl:'glC'};
export const skyName=()=>cur;
function put(a,b,t){for(const q in VAL)for(let i=0;i<3;i++)O[VAL[q]].value.setComponent(i,lerp(a[q][i],b[q][i],t));O.sD.value.normalize();O.star.value=lerp(a.st,b.st,t);O.cloud.value=lerp(a.cl,b.cl,t);O.fogK.value=lerp(a.fg,b.fg,t);}
export function setSky(n,snow=0){cur=n;k=1;put(SKIES[n],SKIES[n],1);O.snow.value=snow;}
export function blendSky(a,b,t){cur=b;put(SKIES[a],SKIES[b],t);}
// ---- the lie of the land: a small flat yard, the holler falling away in front, hillside behind and to the sides
export function gy(x,z){const w=Math.max(0,-z-3.5),e=Math.max(0,x-15),l=Math.max(0,-x-13),f=Math.max(0,z-10);let y=-.55+.20*w+.0035*w*w*.5+.17*l+.13*e-.055*Math.min(f,60)+Math.max(0,z-66)*.18;const o=ss(2,14,Math.max(z-7,-z-1,x-7,-x-5));
 return y+o*(Math.sin(x*.21+1.3)*.16+Math.cos(z*.17+.4)*.18+Math.sin((x-z)*.35)*.07);}
const PATH=new THREE.CatmullRomCurve3([[1.45,6.9],[1.5,8.2],[2.3,11],[1.6,15],[-1.5,20],[-2.5,27],[1,36],[6,48]].map(p=>V(p[0],0,p[1]))).getSpacedPoints(90);
export const near=(x,z)=>{let d=1e9;for(const p of PATH)d=Math.min(d,hyp(p.x-x,p.z-z));return d;};
const NOI=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
const OUT=`uniform vec3 zC,hC,aC_,sC,sD,glC,glow;uniform float fogK,snow;
// yellow light from the porch lantern, cut off by the edge of the porch floor and the roof, and streaked by its posts
float porch(vec3 p){vec3 l=LP[4];if(p.z<6.7)return p.z>4.6&&p.x>-.2&&p.x<5.8?1.:0.;float t=(6.72-l.z)/(p.z-l.z);vec3 q=l+(p-l)*t;float s=smoothstep(-.10,.10,q.y)*smoothstep(2.62,2.40,q.y);float w=.02+.05*(1.-t);for(int i=0;i<4;i++){float x=i==0?.06:i==1?.74:i==2?2.14:5.54;s*=smoothstep(.055-w*.3,.055+w,abs(q.x-x));}s*=mix(1.,.55+.45*smoothstep(.02,.05,abs(fract(q.x/.16)-.5)*.16),step(q.y,.80)*step(.10,q.y)*step(.0,q.x)*step(q.x,5.6)*(1.-step(.76,q.x)*step(q.x,2.12)));return s;}
vec3 lightOut(vec3 p,vec3 n,vec3 v,float r,float ao,inout vec3 sp){float up=.55+.45*n.y;vec3 df=aC_*up*ao;df+=sC*max(dot(n,sD)*.8+.2,0.)*ao;vec3 L=LP[4]-p;float d2=dot(L,L);L*=inversesqrt(d2);df+=K[4]*porch(p)*.95/(d2+.4)*max(dot(n,L)*.8+.2,0.);
 // the lit windows and door throw a little onto the ground
 df+=glow*.5*exp(-length((p-vec3(2.9,-.5,8.2))*vec3(.42,1.,.55)))*(.5+.5*n.y);torch(p,n,n,v,r,vec3(.03),ao,df,sp);return df;}
vec3 fogOut(vec3 c,vec3 p,vec3 cp){float d=distance(p,cp);float f=1.-exp(-d*fogK-d*d*fogK*fogK*.6);float mist=(1.-exp(-max(d-7.,0.)*.022))*exp(-max(p.y+2.6,0.)*.55)*.60;vec3 vd=(p-cp)/d;vec3 h=hC*vec3(.60,.68,.80)+glC*.16*pow(max(dot(normalize(vd+vec3(0.,.05,0.)),normalize(vec3(sD.x,.08,sD.z))),0.),5.);return mix(c,h,clamp(f+mist*(1.-f),0.,1.));}
`;
const ou=()=>({...U,...O,bc:{value:V(0,0,0)},b0:{value:V(0,0,0)},b1:{value:V(0,0,0)},env:{value:null}});
const HEAD=COMMONX.replace(/uniform samplerCube env;[\s\S]*$/,'')+'uniform vec3 cameraPosition;\n'+NOI+NMAPX+OUT;
const mat=(vs,fs,u={},o={})=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec3 cameraPosition;\n'+vs,fragmentShader:HEAD+fs,uniforms:{...ou(),...u},...o});
// ---- sky and ridges
const SKY=`in vec3 dr;out vec4 o;
float ridge(float a,float s,float b,float A){float x=a*s;return b+A*(n2(vec2(x,b*70.))*.6+n2(vec2(x*2.3,b*31.))*.27+n2(vec2(x*5.1,b*17.))*.13);}
vec3 skyc(vec3 v){float e=max(v.y,0.);vec3 c=mix(hC,zC,1.-exp(-e*5.2));float t=max(dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(sD.x,0.,sD.z))),0.);c+=glC*pow(t,4.)*exp(-e*9.)*.8;return c;}
void main(){vec3 v=normalize(dr);float e=v.y/length(v.xz),a=atan(v.x,v.z)*1.5915+5.;vec3 c=skyc(v);
 vec2 cp=v.xz/(v.y+.18);float cl=n2(cp*1.3+time*.004)*.5+n2(cp*3.1+4.)*.3+n2(cp*7.3)*.2;float cm=smoothstep(.62-cloud*.40,.85-cloud*.25,cl)*smoothstep(.02,.22,v.y);float md=max(dot(v,sD),0.);
 vec3 cc=mix(hC*.75+zC*.5,hC*1.15+sC*2.0*pow(md,6.),cl);c=mix(c,cc,cm*.75);
 if(star>.01){vec2 sg=v.xz/(v.y+.4)*130.,sc=floor(sg);float st=h2(sc);c+=star*vec3(.12,.135,.16)*(.3+h2(sc+7.))*step(.9955,st)*smoothstep(.36,.08,length(sg-sc-.5))*smoothstep(.10,.4,v.y)*(1.-cm);if(sC.b>.03){float dm=dot(v,sD);c+=vec3(.75,.80,.86)*smoothstep(.99935,.99960,dm)*(.75+.35*n2(v.xy*90.))*(1.-cm*.6)*step(.02,star)*step(.5,star)+sC*.8*pow(md,60.)+sC*1.4*pow(md,900.);}}
 // the Smokies: five blue ridges, each paler than the one before it
 float open=.5+.5*cos(atan(v.x,v.z)-.15);
 for(int i=0;i<5;i++){float f=float(i);float r=ridge(a+f*3.7,1.05+f*.62,.120-.027*f,.135-.016*f);r=mix(r+.10*(1.-f*.18),r*.92,open);float w=.0022+fwidth(e);float tr=i>2?(n2(vec2(a*(170.+f*30.),f))*.010+n2(vec2(a*420.,f))*.006)*(f-2.)*.6:0.;float m=smoothstep(w,-w,e-r-tr);float p=(4.-f)/4.;vec3 rc=mix(hC*vec3(.085,.115,.165)+zC*.10,hC*vec3(.80,.90,1.04)+zC*.12,p*.80+.04);float mist=exp(-max(r-e,0.)*(16.+f*5.));rc=mix(hC*vec3(.80,.88,.98)*mix(.55,1.,p)+zC*.1,rc,.30+.70*mist);if(snow>.01)rc=mix(rc,hC*.62,snow*.22*(1.-p));c=mix(c,rc,m);}
 o=vec4(c,1.);}`;
// ---- plants
const VP=`in vec3 position;in vec3 normal;in vec2 uv;in vec4 aC;in mat4 instanceMatrix;uniform float wind,time;out vec3 vP,vN;out vec2 vUv;out vec4 vC;out float vH;
void main(){vec3 ip=instanceMatrix[3].xyz,p=position;vH=fract(sin(dot(ip.xz,vec2(12.9898,78.233)))*43758.5453);float w=aC.y;p.xz+=vec2(1.,.6)*(sin(time*.8+ip.x*.4+ip.z*.3)*.6+.2)*w*.10*(.4+wind);vec4 q=instanceMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(instanceMatrix)*normal;vUv=uv;vC=aC;gl_Position=projectionMatrix*viewMatrix*q;}`;
const FB=`uniform sampler2D map,nrm;uniform vec3 col;uniform float rep,moss;in vec3 vP,vN;in vec2 vUv;in vec4 vC;in float vH;out vec4 o;
void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);vec2 u=vUv*rep;vec4 t=texture(map,u);vec3 c=t.rgb*t.rgb;float l=dot(c,vec3(.33));c=mix(vec3(l),c,.7)*col*(.7+.6*vH);float n=n2(vUv*7.)*.6+n2(vUv*23.)*.4,ms=clamp(vC.z*moss-n*.9+l,0.,1.);c=mix(c,vec3(.030,.040,.016)*(.5+n),ms*.7);
 float d=distance(vP,cameraPosition);vec3 nn=ng;if(d<18.){vec3 m=texture(nrm,u).xyz;nn=bump(ng,vP,u,(m.xy*2.-1.)*.9);}
 float s=snow*smoothstep(.25,.65,nn.y+(n-.5)*.4+.16*nn.x);c=mix(c,vec3(.62,.66,.72),s);vec3 sp=vec3(0.);vec3 df=lightOut(vP,nn,v,.9,mix(.35,1.,vC.x),sp);o=vec4(fogOut(c*df+sp,vP,cameraPosition),1.);}`;
const FL=`uniform sampler2D map;uniform float tr;in vec3 vP,vN;in vec2 vUv;in vec4 vC;in float vH;out vec4 o;
void main(){vec4 t=texture(map,vUv,-1.4);float a=clamp((t.a-mix(.52,.66,tr))/max(fwidth(t.a),.04)+.5,0.,1.);if(a<.02)discard;vec3 c=t.rgb*t.rgb;float l=dot(c,vec3(.33));c=mix(vec3(l),c,mix(.45,.40,tr))*mix(vec3(1.,.86,.66),vec3(.74,.86,.72),mix(vH*.25,.55+vH*.45,tr))*(.55+.35*fract(vC.z+vH*3.));vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;n=normalize(n*.7+v*.35+vec3(0.,.25,0.));c=mix(c,vec3(.55,.59,.66),snow*mix(.86,smoothstep(.1,.6,n.y+vC.z*.2-.1)*.72,tr));vec3 sp=vec3(0.);vec3 df=lightOut(vP,n,v,.8,mix(.35,1.,vC.x),sp);o=vec4(fogOut(c*df+sp,vP,cameraPosition),a);}`;
// ---- ground
const GVS=`in vec3 position,normal;out vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const GFS=`uniform sampler2D gL_,gLn,gC_,gCn,gPt,trk;in vec3 vP,vN;out vec4 o;vec2 rt(vec2 p){return vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8);}
void main(){vec2 P=vP.xz;vec3 v=normalize(cameraPosition-vP),ng=normalize(vN);float dist=distance(vP,cameraPosition);float nb=n2(P*1.9),nc=n2(P*7.),n1=n2(P*.23),k=smoothstep(.35,.65,n2(P*.6+3.));
 vec3 la=mix(texture(gL_,P*.48).rgb,texture(gL_,rt(P)*.31+.4).rgb,k),q1=texture(gLn,P*.48).xyz,q2=texture(gLn,rt(P)*.31+.4).xyz,ln=mix(q1,vec3(.5+(q2.x-.5)*.8+(q2.y-.5)*.6,.5-(q2.x-.5)*.6+(q2.y-.5)*.8,q2.z),k);la*=la;float ll=dot(la,vec3(.33));la=mix(vec3(ll),la,.55)*mix(vec3(.82,.76,.66),vec3(1.,.86,.68),n1)*(.55+.6*nb);
 // the yard: trodden dirt near the steps, dead grass beyond it
 vec3 ca=mix(texture(gC_,P*.42).rgb,texture(gC_,rt(P)*.19).rgb,.45),cn=texture(gCn,P*.42).xyz;ca*=ca;float cl=dot(ca,vec3(.33));ca=mix(vec3(cl),ca,.35)*vec3(.80,.68,.54)*(.55+.45*n1+.3*nc);
 float yard=smoothstep(11.,4.,length((P-vec2(2.4,8.))*vec2(.8,1.)));float gs=n2(vec2(P.x*31.+P.y*7.,P.y*9.))*.6+n2(P*vec2(47.,17.))*.4;vec3 ga=vec3(.115,.092,.050)*(.35+1.0*gs)*(.7+.6*nb);
 float d=texture(gPt,P/150.+.5).r*4.;float bare=1.-smoothstep(.45,1.5,d+(nb-.5)*.9);bare=max(bare,yard*smoothstep(.50,.72,n2(P*.8+9.)+.25*yard+(nc-.5)*.2));float b=smoothstep(.35,.65,bare+(cn.z-.5)*.4);
 float mead=smoothstep(26.,9.,abs(P.x-3.))*smoothstep(2.,8.,P.y)*smoothstep(.30,.55,n2(P*.35+5.)+.2);vec3 c=mix(la,ga,mead*.8);c=mix(c,ca,b);vec3 nm=vec3((mix(ln,cn,b).xy-.5)*2.*mix(1.4,1.,b),0.)*smoothstep(26.,5.,dist);vec3 n=normalize(ng+vec3(nm.x,0.,-nm.y));float ao=mix(.55,1.,smoothstep(0.,.55,mix(ln.z,cn.z,b)));c*=.7+.3*ao;
 if(snow>.01){vec2 uv=(P-vec2(-6.,6.))/vec2(18.,14.);vec2 px=vec2(.012,0.);float h=n2(P*.9)*.5+n2(P*3.7)*.25+n2(P*13.)*.09;vec3 t=uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.?vec3(texture(trk,uv).r,texture(trk,uv+vec2(.012/18.,0.)).r,texture(trk,uv+vec2(0.,.012/14.)).r):vec3(0.);
  float hx=n2((P+px.xy)*.9)*.5+n2((P+px.xy)*3.7)*.25+n2((P+px.xy)*13.)*.09,hz=n2((P+px.yx)*.9)*.5+n2((P+px.yx)*3.7)*.25+n2((P+px.yx)*13.)*.09;float cov=smoothstep(.0,.35,snow*1.5-.42+h*.35-mix(ln.z,cn.z,b)*.18-.18*smoothstep(7.7,6.9,P.y)-t.x*.55);
  vec3 sn=normalize(vec3(-(hx-h)*5.+(t.y-t.x)*9.,1.,-(hz-h)*5.+(t.z-t.x)*9.));sn=normalize(sn+ng-vec3(0.,1.,0.));vec3 sc=vec3(.47,.51,.57)*(1.-t.x*.62)*(.88+.24*h);float gl=step(.985,h2(floor(P*170.)))*smoothstep(7.,1.5,dist);c=mix(c,sc,cov);n=normalize(mix(n,sn,cov));ao=mix(ao,1.-t.x*.45,cov);c+=gl*cov*.8;}
 vec3 sp=vec3(0.);vec3 df=lightOut(vP,n,v,.9,ao,sp);if(gA.w>0.){vec2 ab=gB.xz-gA.xz,ap=P-gA.xz;float h=clamp(dot(ap,ab)/max(dot(ab,ab),1e-4),0.,1.);float q=length(ap-ab*h);df*=1.-.65*exp(-q*q*18.)*smoothstep(.6,.0,abs(vP.y-gF));}
 o=vec4(fogOut(c*df+sp,vP,cameraPosition),1.);}`;
export const G={};export const W={trees:[]};
let trC,trX;
export async function loadWoods(){
 const J=await fetch('a/wood.json').then(r=>r.json()),b=atob(J.d),A=new Uint8Array(b.length);for(let i=0;i<b.length;i++)A[i]=b.charCodeAt(i)^Math.floor(i*J.k*7919/32)&255;const B=A.buffer;J.d=null;
 const geo=p=>{if(!p)return null;let o=p.o;const n=p.n,P=new Int16Array(B,o,n*4);o+=n*8;const N=new Int8Array(B,o,n*4);o+=n*4;const u=new Uint16Array(B,o,n*2);o+=n*4;const C=new Uint8Array(B,o,n*4);o+=n*4;const I=new Uint16Array(B,o,p.t*3),F=new Float32Array(n*3),uv=new Float32Array(n*2);for(let i=0;i<n;i++)for(let k=0;k<3;k++)F[i*3+k]=P[i*4+k]/32767*p.s;for(let i=0;i<n*2;i++)uv[i]=u[i]/65535*p.u;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(F,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('aC',new THREE.BufferAttribute(C,4,true));g.setIndex(new THREE.BufferAttribute(I,1));return g;};
 const M={};for(const k in J.m)M[k]=J.m[k].map(v=>v.map(l=>({b:geo(l.b),c:geo(l.c)})));
 const[pl,li,lin,ca,cn]=await Promise.all([tex('w_plants.webp',false),tex('w_litter.webp'),tex('w_litter_n.webp'),tex('w_clay.webp'),tex('w_clay_n.webp')]);
 trC=document.createElement('canvas');trC.width=PHONE?1536:2560;trC.height=Math.round(trC.width*14/18);trX=trC.getContext('2d');trX.fillStyle='#000';trX.fillRect(0,0,trC.width,trC.height);const tt=O.trk.value=new THREE.CanvasTexture(trC);tt.flipY=false;tt.colorSpace=THREE.NoColorSpace;tt.generateMipmaps=false;tt.minFilter=THREE.LinearFilter;
 // sky
 const sky=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat('in vec3 position;out vec3 dr;void main(){dr=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}','uniform float star,cloud;'+SKY,{},{side:THREE.BackSide,depthWrite:false}));sky.frustumCulled=false;sky.renderOrder=12;sky.userData={nosh:1};scene.add(sky);G.sky=sky;
 // ground
 {const n=PHONE?120:170,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-Math.PI/2);const a=g.attributes.position;const w=t=>Math.sign(t)*(Math.abs(t)*14+Math.pow(Math.abs(t),3.2)*61);for(let i=0;i<a.count;i++){const x=w(a.getX(i))+2,z=w(a.getZ(i))+7;a.setXYZ(i,x,gy(x,z)-(near(x,z)<1?.03:0),z);}g.computeVertexNormals();
  const N=PHONE?256:512,D=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){D[(j*N+i)*4]=Math.min(255,near(((i+.5)/N-.5)*150,((j+.5)/N-.5)*150)/4*255);D[(j*N+i)*4+3]=255;}const pm=new THREE.DataTexture(D,N,N);pm.minFilter=pm.magFilter=THREE.LinearFilter;pm.needsUpdate=true;
  const m=new THREE.Mesh(g,mat(GVS,GFS,{gL_:{value:li},gLn:{value:lin},gC_:{value:ca},gCn:{value:cn},gPt:{value:pm}}));m.frustumCulled=false;m.renderOrder=8;scene.add(m);G.ground=m;}
 // what grows where
 const R=seeded(23),tr=()=>R()*6.283,sets={};const add=(k,v,x,z,s,o={})=>{const d=hyp(x-2.5,z-6.5),tree=k==='pine'||k==='beech'||k==='maple';if(!tree&&x>-1.4&&x<3.2&&z<0&&z>-4.6)return;const L=M[k][v].length>1&&d>(tree?(PHONE?13:20):(PHONE?7:12))?1:0;const sec=z<-1?'n':x<-4?'w':x>9?'e':'s';const key=[k,v,L,sec].join();const e=new THREE.Euler(o.rx||0,o.ry??tr(),o.rz||0,'YXZ');(sets[key]??={k,v,L,a:[]}).a.push(new THREE.Matrix4().compose(V(x,(o.y??gy(x,z))-(o.sink||0),z),new THREE.Quaternion().setFromEuler(e),V(s,s*(o.sy||1),s)));};
 const big=[],ok=(x,z,r)=>!(x>-5.2&&x<7.4&&z>-1.6&&z<8.5)&&big.every(t=>hyp(t[0]-x,t[1]-z)>r);const lane=(x,z)=>z>6?smooth(z)-Math.abs(x-2.5-(z-7)*.05):-1,smooth=z=>8+Math.max(0,z-7)*.36;
 for(let q=0,n=0;q<6000&&n<(PHONE?190:300);q++){const r=9+Math.pow(R(),.8)*62,a=tr(),x=2+Math.cos(a)*r,z=4+Math.sin(a)*r;const op=lane(x,z)>0;if(op&&(z<48||R()<.6)&&R()>.012)continue;if(near(x,z)<2||!ok(x,z,2.0+r*.012))continue;big.push([x,z]);n++;const lean={rx:(R()-.5)*.07,rz:(R()-.5)*.07,sink:.12};
  if(R()<.24)add('pine',R()*2|0,x,z,.50+R()*.42,lean);else{const bt=R()<.6;add(bt?'beech':'maple',bt?R()*2|0:0,x,z,(1.25+R()*.95)*(bt&&0?1:1),{...lean,sy:1.12+R()*.25});}}
 W.big=big;
 const K=PHONE?.55:1,each=(n,f)=>{n=Math.round(n*K);for(let i=0,q=0;i<n&&q<n*14;q++){const r=5+Math.pow(R(),1.3)*34,a=tr(),x=2.4+Math.cos(a)*r,z=5+Math.sin(a)*r;if(x>-4.6&&x<6.8&&z>-1&&z<8.0||near(x,z)<1.1)continue;if(f(x,z,lane(x,z)))i++;}};
 each(90,(x,z,l)=>{if(l>1.5||!ok(x,z,.5))return 0;add(R()<.6?'beech':'maple',0,x,z,.5+R()*.5,{rx:(R()-.5)*.16,rz:(R()-.5)*.16,sink:.05});return 1;});
 each(120,(x,z,l)=>{if(l>.5)return 0;add('laurel',R()*2|0,x,z,.9+R()*.8,{sink:.05});return 1;});
 each(150,(x,z,l)=>{if(l>2.5||R()<.3)return 0;add('scrub',R()*2|0,x,z,.6+R()*.6,{sink:.04});return 1;});
 each(420,(x,z,l)=>{if(l<-1&&R()<.6)return 0;add('grass',0,x,z,.35+R()*.55,{rx:(R()-.5)*.25,sink:.02});return 1;});each(240,(x,z,l)=>{if(l<-3)return 0;add('sedge',0,x,z,.22+R()*.30);return 1;});
 each(160,(x,z,l)=>{if(l>0)return 0;add('fern',R()*2|0,x,z,.5+R()*.5,{sink:.02,rx:(R()-.5)*.3});return 1;});each(70,(x,z,l)=>{if(l>2)return 0;add('limb',0,x,z,.5+R()*.8);return 1;});each(26,(x,z,l)=>{if(l>1)return 0;add('rock',R()*2|0,x,z,.3+R()*.9,{sink:.15});return 1;});
 add('stump',0,-2.7,9.0,.85,{sink:.03});add('log',0,-3.9,10.0,.8,{ry:.5});add('log',0,8.6,12.4,1.0,{ry:-1.1});add('rock',0,3.7,7.7,.32,{sink:.1});add('rock',1,.2,7.6,.28,{sink:.1});
 const U1={rep:{value:1},moss:{value:.8}},bt=TX.bark,bn=TX.bark_n;const bark=(col,rep,moss)=>mat(VP,FB,{map:{value:bt},nrm:{value:bn},col:{value:V(...col)},rep:{value:rep},moss:{value:moss}});
 const MT={pine:bark([.80,.66,.56],1,.8),smooth:bark([1.05,1.05,1.05],.6,.45),wood:bark([.78,.70,.62],.8,1.2),rock:bark([1.1,1.12,1.08],.4,1.3)},leaf=t=>mat(VP,FL,{map:{value:pl},tr:{value:t}},{side:THREE.DoubleSide,alphaToCoverage:true}),LT={tree:leaf(1),brush:leaf(0)};
 for(const key in sets){const S=sets[key],L=M[S.k][S.v][S.L],tree=S.k==='pine'||S.k==='beech'||S.k==='maple',bare=S.k==='beech'||S.k==='maple';for(const[g,m,lf]of[[L.b,S.k==='pine'?MT.pine:S.k==='rock'?MT.rock:tree?MT.smooth:MT.wood,0],[bare||(S.k==='scrub'&&0)?null:L.c,tree?LT.tree:LT.brush,1]]){if(!g)continue;const I=new THREE.InstancedMesh(g,m,S.a.length);S.a.forEach((q,i)=>I.setMatrixAt(i,q));I.computeBoundingSphere();I.userData={nosh:lf||!tree?1:0,noenv:0};I.renderOrder=lf?7:6;scene.add(I);(G.pl??=[]).push(I);}}
 // falling snow
 {const n=PHONE?900:1800,g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=R();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=mat(`in vec3 position;uniform float time,amt;uniform vec2 hs;out float a;out vec3 vP;void main(){vec3 s=vec3(18.,8.,14.);vec3 q=position;q.y=fract(q.y-time*(.085+.06*fract(q.x*17.)));q.x=fract(q.x+time*.012+sin(time*.5+q.z*30.)*.006);vec3 p=vec3(-6.,-1.,6.75)+q*s;vec4 e=viewMatrix*vec4(p,1.);vP=p;gl_Position=projectionMatrix*e;float r=.011+.012*fract(position.z*53.);gl_PointSize=min(hs.y*r*projectionMatrix[1][1]/max(-e.z,.2),14.);a=step(fract(position.x*91.),amt);if(a<.5)gl_Position=vec4(9.);}`,`in float a;in vec3 vP;out vec4 o;void main(){float r=length(gl_PointCoord-.5);float k=smoothstep(.5,.1,r);vec3 sp=vec3(0.);vec3 c=lightOut(vP,vec3(0.,1.,0.),normalize(cameraPosition-vP),.9,1.,sp)*1.6;o=vec4(c,k*.75);}`,{amt:{value:0},hs:{value:new THREE.Vector2(1,1)}},{transparent:true,depthWrite:false});const o=new THREE.Points(g,m);o.frustumCulled=false;o.userData={nosh:1,noenv:1};o.visible=false;scene.add(o);G.snow=o;}
}
export const snowfall=a=>{G.snow.visible=a>.01;G.snow.material.uniforms.amt.value=a;};
export const snowSize=(w,h)=>G.snow.material.uniforms.hs.value.set(w,h);
// ---- tracks: pressed into the snow. kind 'foot' (bare, long, two of them) or 'paw'
const X=x=>(x+6)/18*trC.width,Z=z=>(z-6)/14*trC.height;
export function clearTracks(){trX.globalCompositeOperation='source-over';trX.fillStyle='#000';trX.fillRect(0,0,trC.width,trC.height);O.trk.value.needsUpdate=true;}
export function print(kind,x,z,yaw,side){const s=trC.width/18*1.45,c=trX;c.save();c.translate(X(x),Z(z));c.rotate(-yaw);c.filter='blur('+(s*.006).toFixed(2)+'px)';c.fillStyle='#fff';const e=(a,b,w,h,r=0)=>{c.beginPath();c.ellipse(a*s,b*s,w*s,h*s,r,0,7);c.fill();};
 if(kind==='paw'){e(0,-.022,.034,.028);for(const[a,b]of[[-.036,.020],[-.014,.044],[.014,.044],[.036,.020]])e(a,b,.013,.018);}else{// long and narrow: heel, a thin instep, a ball, four toes that end in points
  e(0,-.115,.036,.042);e(.006*side,-.03,.020,.075);e(0,.060,.048,.046);for(let i=0;i<4;i++){const a=(-.040+.027*i);e(a,.118+(i===1||i===2?.016:0),.011,.026,a*2);c.beginPath();const t=(.150+(i===1||i===2?.018:0))*s;c.moveTo((a-.005)*s,t);c.lineTo((a+.005)*s,t);c.lineTo(a*1.25*s,t+.034*s);c.fill();}}
 c.restore();O.trk.value.needsUpdate=true;}
// show only what can be seen from where you stand
export function showOut(v){G.sky.visible=G.ground.visible=v;for(const o of G.pl)o.visible=v;}
