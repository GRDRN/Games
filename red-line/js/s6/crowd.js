// Five hundred and thirty-nine seats, and the people in them. Every seat knows how much of each lamp reaches it.
import {THREE,scene,cam,U,TX,LOOSE,COMMONX,DYN,envU,b64} from './gfx.js';import {clamp,damp,PHONE,hyp} from '../util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const CR={n:0,on:0,turn:0,look:V(0,1.2,-22),stand:new Float32Array(16),s:[],aud:0,seatsOn:1};
const HD=`uniform highp sampler2D dat;uniform float turnK;
in float iI;vec4 D(int r){return texelFetch(dat,ivec2(int(iI+.5),r),0);}
`;
const HEAD=COMMONX.replace('uniform vec3 fogC,cameraPosition;','uniform vec3 fogC,cameraPosition;');
// light at a seat, for a surface that looks along n (n in the seat's own frame: -z is the stage)
const LIT=`vec3 seatL(vec3 n,vec3 wp){vec4 a=D(1),b=D(2),c=D(3),d=D(4);float u=max(n.y,0.)+.22+.10*n.y,f=max(-n.z,0.)+.20,k=max(n.z,0.)+.20;vec3 w=vec3(u,f,k);
 vec3 e=K[0]*RF[0].x*vec3(1.,.80,.54)*dot(a.xyz*a.xyz,w)*MX[0]+K[1]*RF[1].x*vec3(1.,.76,.48)*dot(vec3(a.w,b.xy)*vec3(a.w,b.xy),w)*MX[1]+K[2]*RF[2].x*vec3(1.,.76,.48)*dot(vec3(b.zw,c.x)*vec3(b.zw,c.x),w)*MX[2]+K[3]*RF[3].x*vec3(1.,.80,.52)*dot(c.yzw*c.yzw,w)*MX[3];
 vec3 h=d.xyz;e+=K[4]*RF[4].x*vec3(1.,.76,.48)*(dot(h*h,w)*MX[4]*1.3+.012*(1.-max(n.y,0.)*.6))*aisG(wp-vec3(0.,.3,0.));return e;}
`;
let dat,SG=[],PG=[],S;
export async function build(){
 const j=await(await fetch('s6/seats.json')).json();S=j.s;CR.s=S;const n=CR.n=S.length,W=n,a=new Float32Array(W*5*4);
 for(let i=0;i<n;i++){const s=S[i],l=j.l[i].map(v=>v/255);a.set(s.slice(0,4),i*4);a.set(l.slice(0,4),(W+i)*4);a.set(l.slice(4,8),(2*W+i)*4);a.set(l.slice(8,12),(3*W+i)*4);a.set([...l.slice(12,15),(Math.sin(i*127.1+s[6]*31.7)*43758.5453%1+1)%1],(4*W+i)*4);}
 dat=new THREE.DataTexture(a,W,5,THREE.RGBAFormat,THREE.FloatType);dat.needsUpdate=true;
 const UN={...U,...envU('in'),dat:{value:dat},turnK:{value:0},look:{value:CR.look},aud:{value:0},standK:{value:0},shade:{value:.5}};CR.u=UN;
 // ---- seats, near and far
 const VSs=`${HEAD}${HD}${LIT}uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec4 position,normal,color;in vec2 uv;uniform vec4 uvR;uniform float cm,ps;uniform vec3 po;out vec3 vP,vN,vC,vL;out vec2 vUv;out float vR;
void main(){vec4 s=D(0);float c=cos(s.w),q=sin(s.w);mat3 R=mat3(c,0.,-q,0.,1.,0.,q,0.,c);vec3 p=position.xyz*ps+po;vP=R*p+s.xyz;vN=R*normal.xyz+1e-6;vUv=uvR.xy+uv*uvR.zw;vC=color.rgb*color.rgb*cm;vR=color.a;float low=smoothstep(.02,.75,p.y);vL=seatL(normal.xyz,vP)*(.42+.58*low);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
 const FSs=COMMONX+`in vec3 vP,vN,vC,vL;in vec2 vUv;in float vR;uniform sampler2D map;uniform float metal;out vec4 o;void main(){IN_=1.;vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 alb=vC;float r=vR;
#ifdef MAP
 vec3 t=texture(map,vUv).rgb;alb*=t*t*(t*.305+.695);
#endif
#ifdef VELV
 alb*=.8+1.1*pow(1.-max(dot(ng,v),0.),2.5);r=.9;
#else
 alb*=G_;
#endif
 vec3 f0=mix(vec3(.04),alb,metal),df=vL,sp=vec3(0.);torch(vP,ng,ng,v,r,f0,1.,df,sp);df+=amb*vec3(.55,.75,1.)*.8;o=vec4(air(alb*(1.-metal*.7)*df+sp+vL*f0*.35,vP),1.);}`;
 const dep=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,colorWrite:false,side:THREE.DoubleSide,uniforms:{},vertexShader:`precision highp float;uniform highp sampler2D dat;in float iI;in vec4 position;uniform float ps;uniform vec3 po;uniform mat4 viewMatrix,projectionMatrix;void main(){vec4 s=texelFetch(dat,ivec2(int(iI+.5),0),0);float c=cos(s.w),q=sin(s.w);gl_Position=projectionMatrix*viewMatrix*vec4(mat3(c,0.,-q,0.,1.,0.,q,0.,c)*(position.xyz*ps+po)+s.xyz,1.);}`,fragmentShader:'precision highp float;out vec4 o;void main(){o=vec4(1.);}'});
 for(const[k,name]of[[0,'seat'],[1,'seatf']]){const ib=new THREE.InstancedBufferAttribute(new Float32Array(n),1);ib.setUsage(THREE.DynamicDrawUsage);const ms=[];
  for(const o of LOOSE[name].children){const m=o.userData.m,g=new THREE.InstancedBufferGeometry();for(const q of['position','normal','uv','color'])g.setAttribute(q,o.geometry.attributes[q]);g.setIndex(o.geometry.index);g.setAttribute('iI',ib);g.instanceCount=0;const om=o.material.uniforms,mt=m==='velvet'?TX.velvet:null;
   const u={...UN,uvR:om.uvR,cm:om.cm,ps:{value:o.scale.x},po:{value:o.position.clone()},map:{value:mt},metal:{value:m==='metal'?.8:0}};const mat=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSs,fragmentShader:FSs,defines:{...(mt?{MAP:1,VELV:1}:{}),G_:m==='veneer'?'.42':'1.'},side:THREE.DoubleSide,uniforms:u});
   const e=new THREE.Mesh(g,mat);e.frustumCulled=false;e.userData={noenv:0};if(k===0){const d=dep.clone();d.uniforms={dat:UN.dat,ps:u.ps,po:u.po};e.userData.depth=d;e.userData.look=mat;}else e.userData.nosh=1;scene.add(e);ms.push(e);}SG.push({ib,ms});}
 // ---- people
 const A=await(await fetch('s6/aud.json')).json(),B=b64(A.d);
 const VSp=`${HEAD}${HD}${LIT}uniform mat4 viewMatrix,projectionMatrix;in vec4 position,normal;uniform vec3 piv,look;uniform float fem,aud,standK;out vec3 vP,vN,vC,vL,vO,vM,vH;out float vK;
float h1(float a){return fract(sin(a*91.7)*4375.54);}
void main(){vec4 s=D(0);float sd=D(4).w,c=cos(s.w),q=sin(s.w);mat3 R=mat3(c,0.,-q,0.,1.,0.,q,0.,c);vec3 p=position.xyz/8000.,n=normal.xyz/127.;float hw=position.w/8000.;int k=int(normal.w+.5);vO=p-piv;vM=n;if(hw>0.||(k==0&&abs(vO.x)<.09))hw=k==4?0.:clamp((vO.y+.112+max(0.,-vO.z-.025)*1.1)/.052,0.,1.)*step(-.2,vO.y);hw=smoothstep(0.,1.,hw);
 // the head turns to whoever is worth looking at, the shoulders a little
 vec3 L=transpose(R)*(look-s.xyz)-piv;float ya=atan(-L.x,-L.z),lim=clamp(ya,-1.25,1.25),st=smoothstep(0.,1.,clamp(turnK*2.2-sd*1.2,0.,1.))*(sd<.94||turnK>1.5?1.:0.);float y=(lim*st+sin(time*(.2+.3*sd)+sd*40.)*.05)*hw;float cy=cos(y),sy=sin(y);mat3 T=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy);p=T*(p-piv)+piv;n=T*n;float pt=(clamp(atan(L.y,length(L.xz)),-.5,.4)*st*.7+(h1(sd)-.5)*.10)*hw;float cp=cos(pt),sp=sin(pt);vec3 e=p-piv;p=piv+vec3(e.x,e.y*cp-e.z*sp,e.y*sp+e.z*cp);n=vec3(n.x,n.y*cp-n.z*sp,n.y*sp+n.z*cp);
 float sc=.95+.09*h1(sd+3.);p.y*=sc;p.x*=.97+.08*h1(sd+5.);p.x+=(h1(sd+9.)-.5)*.05;
 vP=R*p+s.xyz;vN=R*n+1e-6;vec3 c1=h1(sd+1.)<.35?vec3(.050,.048,.055):h1(sd+1.)<.6?vec3(.10,.075,.055):h1(sd+1.)<.8?vec3(.045,.060,.075):vec3(.085,.085,.080);
 if(fem>.5){float a=h1(sd+2.);c1=a<.13?vec3(.17,.035,.042):a<.30?vec3(.050,.095,.088):a<.48?vec3(.26,.215,.15):a<.62?vec3(.085,.066,.115):a<.80?vec3(.045,.045,.052):a<.90?vec3(.20,.125,.105):vec3(.12,.135,.15);}
 vec3 sk=mix(vec3(.50,.32,.24),vec3(.60,.41,.32),h1(sd+4.)),hr=h1(sd+6.)<.5?vec3(.035,.022,.016):h1(sd+6.)<.8?vec3(.10,.058,.030):vec3(.32,.30,.28);
 vC=k==0?sk:k==1?c1:k==2?hr:k==3?c1*.75+vec3(.02):k==4?vec3(.62,.60,.55):k==5?vec3(.018):k==6?vec3(.36,.24,.18):vec3(.55,.53,.49);vH=hr;vK=float(k);float low=smoothstep(.15,.95,p.y);vL=seatL(n,vP)*(k==0?1.:.35+.65*low);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
 const FSp=COMMONX+`uniform float fem,aud;uniform vec4 eyeP;in vec3 vP,vN,vC,vL,vO,vM,vH;in float vK;out vec4 o;void main(){IN_=1.;vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 a=vC;float K_=vK;
 if(abs(K_-1.)<.4){vec2 u=vec2(vO.x+vO.z*.7,vO.y);float fo=texture(grunge,vec2(u.x*2.6,u.y*.55)+vP.xz*.01).r*.65+texture(grunge,u*vec2(6.,2.2)).g*.35;a*=.62+.8*fo;float y=-vO.y,x=abs(vO.x);
  if(vM.z<-.1){if(fem<.5){float w=.054-(y-.05)*.16,l=w+.040-abs(y-.17)*.10;if(y>.02&&y<.37&&x<w)a=x<.015+.035*(y-.05)*.6?vec3(.05,.012,.016)*(.7+.6*fo):vec3(.56,.54,.50)*(.8+.3*fo);else if(y<.37&&x<l)a*=1.28;else if(y<.40&&x<l+.006)a*=.35;if(length(vec2(vO.x-.012,y-.42))<.007||length(vec2(vO.x-.012,y-.52))<.007)a*=.25;}
   else{float w=.050-(y-.03)*.42,l=w+.032;if(y<.16&&x<w)a=vec3(.52,.34,.26);else if(y<.23&&x<l)a=mix(a*1.5,vec3(.40,.36,.30),.35);else if(y<.24&&x<l+.005)a*=.4;}}}
 // a face, painted on: sockets, lashes, brows, mouth
 if(K_<.6&&vM.z<-.05&&vO.y>-.08){vec2 e=vec2(abs(vO.x)-eyeP.x,vO.y-eyeP.y+.0065);float d=length(e*vec2(1.,1.7));a*=mix(vec3(.60,.50,.48),vec3(1.),smoothstep(.013,.030,d));a*=1.-.72*smoothstep(.0026,.0,abs(d-.0150))*smoothstep(-.001,.004,e.y);
  float b=smoothstep(.0052,.0026,abs(e.y-.027+e.x*e.x*14.))*smoothstep(.026,.018,abs(e.x-.002));a=mix(a,vH*1.3,b*.8);vec2 m=vec2(vO.x,vO.y-eyeP.w);float lp=smoothstep(1.15,.80,length(m/vec2(.0235,.0085)));a=mix(a,fem>.5?vec3(.33,.055,.06):vec3(.34,.17,.13),lp*(fem>.5?.85:.6));a*=mix(.28,1.,clamp(smoothstep(.0006,.0022,abs(m.y+.0005))+smoothstep(.020,.026,abs(m.x)),0.,1.));a*=1.+vec3(.12,-.06,-.05)*smoothstep(.030,.008,length(vec2(e.x-.012,e.y+.034)));a*=mix(.72,1.,smoothstep(.0,.012,length(vec2(vO.x,(m.y-.021)*1.6))));}
 if(K_>6.6){float c=-vM.z;vec2 q=vM.xy+vec2(0.,.36);a=mix(vec3(.10,.06,.035),a,smoothstep(.40,.47,length(q)));a*=mix(.05,1.,smoothstep(.15,.20,length(q)));a*=mix(.35,1.,smoothstep(.75,.2,q.y));}
 vec4 g=texture(grunge,vP.xy*1.7+vP.z);a*=.85+.3*g.r;vec3 df=vL,sp=vec3(0.);torch(vP,ng,ng,v,.75,vec3(.04),1.,df,sp);df+=amb*vec3(.55,.75,1.)*.8;df+=vL*pow(1.-max(dot(ng,v),0.),3.)*.8;o=vec4(air(a*df,vP),1.);}`;
 for(const p of A.m){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Int16Array(B,p.p,p.nv*4),4));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(B,p.n,p.nv*4),4));g.setIndex(new THREE.BufferAttribute(new Uint16Array(B,p.i,p.nt*3),1));const ib=new THREE.InstancedBufferAttribute(new Float32Array(p.sit?n:16),1);ib.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iI',ib);g.instanceCount=0;
  const e=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSp,fragmentShader:FSp,side:THREE.DoubleSide,uniforms:{...UN,piv:{value:V(...p.piv)},fem:{value:p.k.startsWith('w')?1:0},eyeP:{value:new THREE.Vector4(...p.eye)}}}));e.frustumCulled=false;e.userData={nosh:1};e.visible=false;scene.add(e);PG.push({...p,e,ib,c:0,v:['man','oldman','wom','wom2'].indexOf(p.k)});}
}
// who sits where: her seat and ours stay empty
export const empty=new Set();const kind=i=>{const s=S[i],h=Math.abs(Math.sin(i*12.9898+s[5]*78.2)*43758.5)%1;return h<.32?0:h<.50?1:h<.82?2:3;};
const f=V();export function tick(dt,vis){const on=CR.on>0;cam.getWorldDirection(f);const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,nr=PHONE?3.6:6,p0=PHONE?2.6:4.4,pr=PHONE?5:9;let a=0,b=0;const A=SG[0].ib.array,B=SG[1].ib.array;for(const p of PG)p.c=0;
 CR.u.turnK.value=CR.turn;if(vis)for(let i=0;i<S.length;i++){const s=S[i],dx=s[0]-cx,dy=s[1]+.6-cy,dz=s[2]-cz,d=hyp(dx,dy,dz);if(d>2&&(dx*f.x+dy*f.y+dz*f.z)/d<.25)continue;if(d<nr)A[a++]=i;else B[b++]=i;
  if(on&&!empty.has(i)&&(CR.on>=1||(Math.sin(i*7.7)*999%1+1)%1<CR.on)){const st=CR.up?.has(i)?0:1,lo=d>pr?2:d>p0?1:0,k=kind(i);for(const p of PG)if(p.v===k&&p.sit===st&&p.lo===lo){p.ib.array[p.c++]=i;break;}}}
 for(const[k,c]of[[0,a],[1,b]]){SG[k].ib.needsUpdate=true;for(const e of SG[k].ms){e.geometry.instanceCount=c;e.visible=vis&&c>0;}}
 for(const p of PG){p.e.visible=p.c>0;p.e.geometry.instanceCount=p.c;if(p.c)p.ib.needsUpdate=true;}}
