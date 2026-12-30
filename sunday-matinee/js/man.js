// The man from F9 (and you, seen on film): one skinned figure used three times. Always black and white, whatever room he stands in.
import {THREE,scene,U,UB,UH,kit,DYN,b64,tex,TX,envU,COMMONX,NMAPX} from './gfx.js';
import {clamp,lerp,damp,rnd,PHONE} from './util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),T=new THREE.Matrix4(),M=new THREE.Matrix4(),t1=V();
const VSK=`precision highp float;precision highp sampler2D;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform sampler2D bones;uniform float jw,bl;in vec4 position;in vec4 normal;in vec4 skinIndex,skinWeight;
#ifdef SKIN
in vec2 uv;in vec3 md,mb;
#else
in vec4 k;out vec4 vK;
#endif
out vec3 vP,vN,vO;out vec2 vUv;out float vAo;
mat4 bm(float i){int x=int(i)*4;return mat4(texelFetch(bones,ivec2(x,0),0),texelFetch(bones,ivec2(x+1,0),0),texelFetch(bones,ivec2(x+2,0),0),texelFetch(bones,ivec2(x+3,0),0));}
void main(){vec3 p=position.xyz;
#ifdef SKIN
 p+=md*jw+mb*bl;vUv=uv;
#else
 vUv=vec2(0.);vK=k;
#endif
 mat4 m=bm(skinIndex.x)*skinWeight.x+bm(skinIndex.y)*skinWeight.y+bm(skinIndex.z)*skinWeight.z+bm(skinIndex.w)*skinWeight.w;m/=m[3][3];vec4 w=modelMatrix*(m*vec4(p,1.));vP=w.xyz;vO=position.xyz;vN=normalize(mat3(modelMatrix)*(mat3(m)*normal.xyz));vAo=position.w;gl_Position=projectionMatrix*viewMatrix*w;}`;
const HEAD=COMMONX+NMAPX+DYN+`uniform vec3 cameraPosition;uniform float fd,lum,hat,burn,real,gain;uniform vec3 fill;in vec3 vP,vN,vO;in vec2 vUv;in float vAo;out vec4 o;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec4 fin(vec3 c){float l=dot(c,vec3(.3,.59,.11));
 // out in the building he is still made of film: grain, a scratch now and then, a flutter in the light
 if(real>0.){float f=floor(time*18.);l*=.90+.16*hs(vec2(f,3.));l=l*(.72+.56*hs(floor(gl_FragCoord.xy*.7)+fract(f*.37)*91.))+.004;float x=gl_FragCoord.x-hs(vec2(f,9.))*900.;l+=smoothstep(1.6,.0,abs(x))*.10*l*6.;}
 return vec4(vec3(l*gain),1.);}
`;
const FSK=`uniform sampler2D map,nrm;void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);vec3 al=vec3(sq(texture(map,vUv).r));vec3 m=texture(nrm,vUv).xyz;vec3 n=bump(ng,vP,vUv,(m.xy*2.-1.)*1.0);float r=clamp(m.z,.12,1.),ao=mix(vAo,1.,.15);vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.032);lampsD(vP,normalize(mix(n,ng,.2)),v,r,f0,ao,df,sp);torch(vP,ng,n,v,r,f0,ao,df,sp);df+=fill*(.6+.4*max(dot(ng,v),0.));df/=1.+dot(df,vec3(.22));vec3 c=al*df*ao+sp*ao*.6;
 // on the print his face is worn away, until he looks at you
 if(burn>0.){vec2 q=vUv*vec2(60.,46.);float f=floor(time*9.),a=0.;for(int i=0;i<4;i++){float z=float(i);vec2 e=q*mat2(.8,.6,-.6,.8)*(1.+z*.4)+hs(vec2(f,z))*9.;a+=smoothstep(.40,.0,abs(fract(e.x*.21+sin(e.y*.35+z)*.22)-.5)*2.)*hs(vec2(floor(e.y*.5),z+f));}float k=smoothstep(.0,.45,burn)*step(vUv.x,.52);c=mix(c,vec3(dot(df,vec3(.33)))*(.05+.55*smoothstep(.5,1.4,a)),k*.93);}
 o=fin(c*fd);}`;
const FCL=`uniform sampler2D wn;in vec4 vK;void main(){if(vK.z>.18&&vK.z<.3&&hat<.5)discard;vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 an=abs(ng);vec2 u=an.x>.6?vO.zy:an.z>.6?vO.xy:vO.xz;vec4 g=texture(grunge,u*.8+.2),g2=texture(grunge,u*2.6);vec3 m=texture(wn,u*5.).xyz;vec3 n=bump(ng,vP,u,(m.xy*2.-1.)*.35);float L=vK.x*vK.x;vec3 al=vec3(L*(L<.4?lum:1.))*mix(.72,1.18,g.r)*mix(.88,1.08,g2.b);float r=vK.y,ao=mix(vAo,1.,.10);vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.032);lampsD(vP,n,v,r,f0,ao,df,sp);torch(vP,ng,n,v,r,f0,ao,df,sp);df+=fill;df/=1.+dot(df,vec3(.18));
 float rim=pow(1.-max(dot(ng,v),0.),3.);o=fin((al*df*(ao*(1.+rim*1.2))+sp*ao*.6)*fd);}`;
let J,BUF,GEO=[],TXM;
export async function loadMan(){J=await(await fetch('a/man.json')).json();BUF=b64(J.d);J.d=null;TXM=await Promise.all([tex('man_c.webp',false),tex('man_n.webp',false)]);
 for(const p of J.parts){const q=new THREE.BufferGeometry(),pa=new Int16Array(BUF,p.p,p.nv*4),f=new Float32Array(p.nv*4);for(let i=0;i<p.nv*4;i++)f[i]=pa[i]/(i%4===3?32767:8000);const A=(n,a,s,z)=>q.setAttribute(n,new THREE.BufferAttribute(a,s,z));A('position',f,4);A('normal',new Int16Array(BUF,p.n,p.nv*4),4,true);A('skinIndex',new Uint8Array(BUF,p.j,p.nv*4),4);A('skinWeight',new Uint8Array(BUF,p.w,p.nv*4),4,true);
  if(p.u!==undefined){A('uv',new Uint16Array(BUF,p.u,p.nv*2),2,true);for(const[k,o]of[['md',p.d],['mb',p.b]]){const s=new Int16Array(BUF,o,p.nv*4),e=new Float32Array(p.nv*3);for(let i=0;i<p.nv;i++)for(let c=0;c<3;c++)e[i*3+c]=s[i*4+c]/2e5;A(k,e,3);}}
  if(p.k!==undefined)A('k',new Uint8Array(BUF,p.k,p.nv*4),4,true);q.setIndex(new THREE.BufferAttribute(new Uint16Array(BUF,p.i,p.nt*3),1));GEO.push([p.name,q]);}}
// lamp sets of the painted film scenes; filled in by the shot
export const UF=kit([[0,3,1],[5,4,3],[0,2,0],[0,2,0],[0,2,0]],[1,1,1,1,1],[2,2,2,2,2]);
export class Figure{
 constructor(real,hat=1,lum=1){const g=this.g=new THREE.Group();g.visible=false;scene.add(g);this.B={};this.rest={};const bones=J.bones.map(b=>{const o=new THREE.Bone();o.name=b[0];return o;});J.bones.forEach((b,i)=>{const o=bones[i],p=b[1]>=0?J.bones[b[1]]:null;o.position.set(b[2]-(p?p[2]:0),b[3]-(p?p[3]:0),b[4]-(p?p[4]:0));(p?bones[b[1]]:g).add(o);this.B[b[0]]=o;this.rest[b[0]]=o.position.clone();});this.bones=bones;this.inv=J.bones.map(b=>new THREE.Matrix4().makeTranslation(-b[2],-b[3],-b[4]));
  const N=bones.length;this.data=new Float32Array(N*16);this.bt=new THREE.DataTexture(this.data,N*4,1,THREE.RGBAFormat,THREE.FloatType);this.u={bones:{value:this.bt},jw:{value:0},bl:{value:0},fd:{value:1},lum:{value:lum},hat:{value:hat},burn:{value:0},real:{value:real?1:0},gain:{value:1},fill:{value:V()}};
  this.mats=GEO.map(([n,q])=>{const sk=n==='skin';const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSK,fragmentShader:HEAD+(sk?FSK:FCL),defines:sk?{SKIN:1}:{},side:sk?THREE.FrontSide:THREE.DoubleSide,uniforms:{...U,...UB,...envU('booth'),...this.u,map:{value:TXM[0]},nrm:{value:TXM[1]},wn:{value:TX.woven_n}}});const o=new THREE.Mesh(q,m);o.frustumCulled=false;o.userData={noenv:1};const dm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSK,fragmentShader:'precision highp float;out vec4 o;void main(){o=vec4(1.);}',defines:sk?{SKIN:1}:{},side:THREE.DoubleSide,uniforms:m.uniforms,colorWrite:false});o.userData.depth=dm;o.userData.look=m;g.add(o);return m;});
  this.s={x:0,y:0,z:0,yaw:0,ph:0,walk:0,sit:0,twist:0,hy:0,hz:0,tilt:0,clutch:0,armup:0,reach:0,lean:0,jaw:0,wide:0,work:0};this.t=rnd(9);this.bt_=3;this.room='';}
 lights(u){for(const m of this.mats)for(const k in u)m.uniforms[k]=u[k];}
 R(n,x,y,z){this.B[n].rotation.set(x,y,z,'YZX');}
 // s: a plain description of the pose; turned into bones here. x forward, y up, z to his right
 pose(dt){const s=this.s,g=this.g,R=(n,x,y,z)=>this.R(n,x,y,z);this.t+=dt;const t=this.t,w=s.walk,S=Math.sin(s.ph),C=Math.cos(s.ph),st=s.sit,br=Math.sin(t*1.3)*.012;
  g.position.set(s.x,s.y,s.z);g.rotation.y=s.yaw;const B=this.B;B.pelvis.position.y=this.rest.pelvis.y-st*.45+Math.abs(C)*.014*w;B.pelvis.position.x=this.rest.pelvis.x-st*.06;
  R('pelvis',0,S*.05*w,-st*-.06);R('thigh_l',-.05*st,0,S*.40*w+st*1.42);R('thigh_r',.05*st,0,-S*.40*w+st*1.42);R('calf_l',0,0,-Math.max(0,-C)*.70*w-st*1.30-.04*w);R('calf_r',0,0,-Math.max(0,C)*.70*w-st*1.30-.04*w);R('foot_l',0,0,Math.max(0,-S)*.25*w-st*.10);R('foot_r',0,0,Math.max(0,S)*.25*w-st*.10);
  const L=s.lean,k=s.clutch;R('spine_01',S*.02*w,s.twist*.22,-L*.3-k*.10+st*.04);R('spine_02',0,s.twist*.32-S*.05*w,-L*.3-k*.12+br);R('spine_03',-k*.05,s.twist*.36-S*.05*w,-L*.3-k*.10+br);R('neck_01',s.tilt*.4,s.hy*.45,s.hz*.45+k*.1);R('head',s.tilt*.6,s.hy*.55,s.hz*.55);
  for(const[q,z]of[['l',-1],['r',1]]){const sw=(q==='l'?-S:S)*.30*w,c=q==='r'?k:k*.35,a=q==='r'?s.armup:0,r=s.reach,o=s.work;R('upperarm_'+q,z*(.02+a*-.2),z*(c*.45+o*.12),sw+br*.4+c*.55+a*2.1+r*1.35+st*.42*(1-c)+o*.55);R('lowerarm_'+q,0,z*(c*1.15),.06+Math.max(0,sw)*.4+c*1.62+a*.35+r*.12+st*.75*(1-c)+o*.95+Math.sin(t*5+z)*.05*o);R('hand_'+q,z*(-.2*c),0,-c*.2+r*.3);}
  for(const e of['eye_l','eye_r'])R(e,0,s.ey||0,(s.ez||0)-.04);
  this.bt_-=dt;if(this.bt_<0)this.bt_=rnd(2.5,7);this.u.bl.value=s.stare?0:clamp(1-Math.abs(this.bt_-.12)/.10);this.u.jw.value=damp(this.u.jw.value,s.jaw,8,dt);this.sync();}
 sync(){const g=this.g;g.updateMatrixWorld(true);T.copy(g.matrixWorld).invert();for(let i=0;i<this.bones.length;i++){M.copy(T).multiply(this.bones[i].matrixWorld).multiply(this.inv[i]);M.toArray(this.data,i*16);}this.bt.needsUpdate=true;}
 // turn head and eyes toward a point; k = how much
 lookAt(p,k=1){const s=this.s;const y0=1.6-s.sit*.45+s.y,dx=p.x-s.x,dy=p.y-y0,dz=p.z-s.z;let d=(Math.atan2(-dz,dx)-s.yaw-s.twist*.9+Math.PI*5)%(Math.PI*2)-Math.PI;const pi=Math.atan2(dy,Math.hypot(dx,dz));s.hy=clamp(d,-1.25,1.25)*k;s.hz=clamp(pi+s.lean*.9+s.clutch*.3,-.7,.95)*k;s.ey=clamp(d-s.hy,-.5,.5)*k;s.ez=clamp(pi-s.hz,-.35,.35)*k*.6;}
 face(o=V()){this.B.head.updateWorldMatrix(true,false);return o.set(.09,.05,0).applyMatrix4(this.B.head.matrixWorld);}
}
