// The night outside: storm cloud, a heaving sea, rain, the beams going round, wet glass, a blue lamp on the water, and the eel.
import {THREE,scene,U,EM,cam,envU,DYN,COMMONX,AMB,b64} from './gfx.js';
import {PHONE,clamp,lerp,ss,rnd} from './util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const O={storm:{value:1},dawn:{value:0},bolt:{value:V(0,0,0)},ferry:{value:new THREE.Vector4(2.6,150,0,0)},rain:{value:1},beam:{value:0},broke:{value:0},eel:null,sick:0};
const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<${PHONE?4:5};i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}`;
export async function buildOutside(){
 const g=new THREE.SphereGeometry(420,48,32);
 const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.BackSide,depthWrite:false,uniforms:{time:U.time,phi:U.phi,K:U.K,...O,cameraPosition:{value:V()}},vertexShader:'precision highp float;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 cameraPosition;in vec3 position;out vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
  fragmentShader:`precision highp float;uniform vec3 cameraPosition,K[5],bolt;uniform float time,phi,storm,dawn,rain,beam;uniform vec4 ferry;in vec3 d;out vec4 o;${NOISE}
  float near(float a){return (fract(a*1.27324+.5)-.5)*.785398;}
  vec3 sky(vec3 r){float y=max(r.y,0.);vec2 q=r.xz/(y+.16);float c=fb(q*.55+vec2(time*.012,time*.005)),c2=fb(q*1.7-vec2(time*.02,0.)+c*1.4);float k=smoothstep(.28,.78,c*.62+c2*.42);
   vec3 n=mix(vec3(.0011,.0018,.0028),vec3(.0105,.0135,.0165),k*k)*(.55+1.*exp(-y*4.));n+=vec3(.0065,.0085,.0095)*exp(-y*13.);
   float az=atan(r.z,r.x);float da=abs(atan(sin(az-bolt.y),cos(az-bolt.y)));n+=vec3(.55,.66,.95)*bolt.x*(.10+.55*exp(-da*da*3.2))*(.25+k*k*1.2)*(.4+.6*exp(-y*1.5));
   // one forked line now and then
   if(bolt.z>0.&&da<.35&&y<.55){float w=0.,u=r.y*9.+bolt.y*31.;float x=(az-bolt.y)*1.;x+=(vn(vec2(u,1.))-.5)*.16+(vn(vec2(u*3.7,4.))-.5)*.05;w=exp(-abs(x)*420.)+.12*exp(-abs(x)*50.);n+=vec3(.8,.9,1.2)*w*bolt.z*smoothstep(.55,.35,y)*3.;}
   if(dawn>0.){float s=max(dot(r,normalize(vec3(-.93,.045,-.36))),0.);vec3 D=mix(vec3(.98,.50,.24),vec3(.20,.31,.46),smoothstep(-.02,.42,y));D=mix(D,vec3(.62,.36,.30)*.8,smoothstep(.45,.8,c*.7+c2*.3)*(1.-y)*.55);D+=vec3(1.,.55,.22)*pow(s,14.)*.7+vec3(1.,.85,.6)*smoothstep(.99955,.9998,s)*9.+vec3(1.,.7,.4)*pow(s,220.)*1.4;n=mix(n,D*.75,dawn);}
   return n;}
  void main(){vec3 r=normalize(d);vec3 c;float hor=-.004;if(r.y>hor)c=sky(r);else{float t=(cameraPosition.y+26.)/-r.y;vec3 p=cameraPosition+r*t;float R=length(p.xz);float am=mix(1.,.16,dawn);
    vec2 q=p.xz;float T=time;float far=smoothstep(500.,60.,t);
    vec2 g=vec2(0.);float h=0.;vec2 D[5];D[0]=vec2(.9,.35);D[1]=vec2(.65,-.72);D[2]=vec2(-.2,.98);D[3]=vec2(.98,-.1);D[4]=vec2(-.75,-.6);float f=.055,a=2.3;for(int i=0;i<5;i++){float w=dot(q,D[i])*f+T*(.55+float(i)*.33);w+=vn(q*f*.6)*2.2;float s=sin(w);float e=exp(s*1.25-1.25);h+=a*e;g+=D[i]*f*a*e*cos(w)*1.25;f*=1.9;a*=.52;}
    float fn=fb(q*.55+vec2(T*.5,T*.3));vec2 fg=vec2(fn-fb(q*.55+vec2(T*.5+.25,T*.3)),fn-fb(q*.55+vec2(T*.5,T*.3+.25)))*3.*far;vec3 n=normalize(vec3(-(g.x+fg.x)*am,1.,-(g.y+fg.y)*am));
    vec3 v=-r;float fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);vec3 rf=reflect(r,n);rf.y=abs(rf.y);vec3 deep=mix(vec3(.0022,.0052,.0062),vec3(.05,.10,.12),dawn);
    c=deep*(1.+h*.35)+sky(rf)*fr;float crest=smoothstep(3.3,4.7,h+fn*2.2-.6)*(1.-dawn);float foam=crest*(.35+.65*fb(q*1.6+T*.2))+smoothstep(34.,4.,R-6.*fn-3.*sin(T*.7))*smoothstep(.35,.62,fb(q*.3+T*.16))*1.3*mix(1.,.3,dawn);
    vec3 fl=vec3(.020,.026,.030)+vec3(.5,.6,.8)*bolt.x*.12+dawn*vec3(.75,.55,.45)*.5;
    // the beams crossing the water
    float az=atan(p.z,p.x)-phi,s=R*sin(near(az));float bw=1.2+R*.035;float lit=beam*exp(-s*s/(bw*bw))*smoothstep(14.,70.,R)*(1./(1.+R*R*.00009));vec3 bc=K[0]*lit;fl+=bc*.30;c+=bc*(fr*.35+.010)+bc*pow(max(dot(n,normalize(v+normalize(vec3(-p.x,8.,-p.z)))),0.),60.)*.5;
    c=mix(c,fl,clamp(foam,0.,1.)*.85);c=mix(c,sky(vec3(r.x,.01,r.z)),smoothstep(120.,600.,t)*.85);
    if(ferry.z>0.){vec3 F=vec3(cos(ferry.x)*ferry.y,-25.,sin(ferry.x)*ferry.y);float fa=atan(r.z,r.x)-ferry.x;fa=atan(sin(fa),cos(fa));float w=exp(-pow(fa*ferry.y/(1.3+abs(n.x)*9.),2.))*smoothstep(ferry.y*1.02,ferry.y*.97,R)*exp(-max(ferry.y-R,0.)/(14.+ferry.y*.25));c+=vec3(.10,.42,.85)*w*ferry.z*(.18+1.4*pow(abs(n.z),1.))*.5;}}
   if(ferry.z>0.){vec3 F=normalize(vec3(cos(ferry.x)*ferry.y,-23.6+.35*sin(time*.9),sin(ferry.x)*ferry.y)-cameraPosition);float a=length(r-F);float z=60./ferry.y;c+=vec3(.16,.55,1.)*ferry.z*(exp(-a*a*26000./z)*5.+.0009*z/(a*a*9.+.0012)*.12);
    // the boat under it, a black sliver with someone standing
    vec3 u=normalize(cross(vec3(0.,1.,0.),F));float x=dot(r,u)*ferry.y,y=(r.y-F.y)*ferry.y;float b=step(abs(x+.9),2.6)*step(y,-1.35+.10*(x+.9)*(x+.9))*step(-2.2,y)+step(length(vec2((x-.55)*2.4,(y+.25)*.9)),.95);c*=1.-.93*clamp(b,0.,1.)*step(ferry.y,190.);}
   // rain in three depths, lit by the beams and by lightning
   if(rain>0.){float az=atan(r.z,r.x),el=r.y/sqrt(max(1.-r.y*r.y,.02));float s=0.;for(int i=0;i<${PHONE?2:3};i++){float n=[70.,130.,230.][i];vec2 q=vec2((az+el*.10)*n/6.2832*6.,el*n*.11+time*[5.2,4.,3.][i]);vec2 id=floor(q);float e=h1(id+float(i)*17.);vec2 f=fract(q);s+=step(.72,e)*smoothstep(.10,.0,abs(f.x-.2-.6*e))*smoothstep(0.,.3,f.y)*smoothstep(1.,.5,f.y)*[1.,.7,.45][i];}
    float b=beam*exp(-pow(near(az-phi)*7.,2.))*exp(-pow((r.y)*2.2,2.));c+=s*rain*(vec3(.0065,.008,.0095)+K[0]*b*.055+vec3(.5,.6,.8)*bolt.x*.10);}
   o=vec4(c,1.);}`.replaceAll('[70.,130.,230.][i]','(i==0?70.:i==1?130.:230.)').replaceAll('[5.2,4.,3.][i]','(i==0?5.2:i==1?4.:3.)').replaceAll('[1.,.7,.45][i]','(i==0?1.:i==1?.7:.45)')});
 const s=new THREE.Mesh(g,m);s.frustumCulled=false;s.renderOrder=2;s.userData={nosh:1};scene.add(s);O.sky=s;
 beams();glass();await eel();
}
// ---- eight beams, each drawn on a long box; brightness from how close the eye's line passes the beam's middle
function beams(){const b=new THREE.BoxGeometry(150,1,1).translate(75,0,0);const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:U.time,phi:U.phi,K:U.K,rain:O.rain,beam:O.beam,gA:U.gA,cameraPosition:{value:V()}},
  vertexShader:'precision highp float;uniform mat4 viewMatrix,projectionMatrix;uniform float phi;in vec3 position;in float ia;out vec3 p;flat out vec3 u;void main(){float a=phi+ia;u=vec3(cos(a),0.,sin(a));vec3 s=vec3(-u.z,0.,u.x);float t=position.x+.3,w=1.6+t*.09;p=u*t+s*position.z*w+vec3(0.,4.45+position.y*(w+.9),0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`precision highp float;uniform vec3 cameraPosition,K[5];uniform float time,rain,beam;in vec3 p;flat in vec3 u;out vec4 o;${NOISE}
  void main(){vec3 C=cameraPosition-vec3(0.,4.45,0.),r=normalize(p-cameraPosition);// closest points of two lines
   float b=dot(u,r),d=dot(u,C),e=dot(r,C),q=max(1.-b*b,.0004);float s=(d-b*e)/q,t=(b*d-e)/q;t=max(t,0.);s=clamp(b*t+d,.0,150.);t=max(s*b-e,0.);vec3 w=C+r*t-u*s;vec3 sd=vec3(-u.z,0.,u.x);float ws=.19+s*.020,wh=.52+s*.022;float x=dot(w,sd)/ws,y=w.y/wh;float k=exp(-x*x*1.5-y*y*y*y*1.2);
   float L=min(1./sqrt(q),9.);float f=smoothstep(.40,.62,s)*exp(-s*.030);float dens=mix(.050,.075,smoothstep(1.9,2.6,s))+.05*step(2.13,s)*fb(vec2(s*.35-time*.6,time*.35+u.x*9.));float z=t;dens*=1.+rain*(s>2.2?1.3*pow(vn(vec2(dot(r,sd)*170.+time*.7,r.y*24.+time*16.)),4.):0.);
   // looking along a beam the nearest point is far off, so add up a few slices instead
   float ab=abs(b);if(ab>.55){float sum=0.,ps=.45;float jt=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));for(int i=0;i<${PHONE?14:24};i++){float si=.50*pow(${PHONE?"1.45":"1.25"},float(i)+jt-.5);float ti=(si-d)/b;if(ti>.05){vec3 wi=C+r*ti-u*si;float xx=dot(wi,sd)/(.19+si*.020),yy=wi.y/(.52+si*.022);sum+=exp(-xx*xx*1.5-yy*yy*yy*yy*1.2)*exp(-si*.030)*(si-ps)*(si>2.1?.105:.05)*smoothstep(.05,.9,ti);}ps=si;}float v2=min(sum*.55/ab,1.1);float v1=k*L*f*dens*smoothstep(.1,.9,z+.2);o=vec4(K[0]*vec3(1.,.93,.80)*beam*mix(v1,v2,smoothstep(.55,.80,ab)),1.);return;}
   o=vec4(K[0]*vec3(1.,.93,.80)*(k*L*f*dens*beam)*smoothstep(.1,.9,z+.2),1.);}`});
 const g=new THREE.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('ia',new THREE.InstancedBufferAttribute(new Float32Array([0,1,2,3,4,5,6,7].map(i=>i*Math.PI/4)),1));g.instanceCount=8;const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.renderOrder=6;q.userData={nosh:1,noenv:1};scene.add(q);O.beams=q;}
// ---- wet glass in the lantern and in the two watch-room windows
const GLV='precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in vec2 uv;in float pn;out vec3 p,n;out vec2 u;flat out float id;void main(){u=uv;id=pn;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}';
export function glassMat(room){return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{...U,...envU(room),bolt:O.bolt,dawn:O.dawn,rain:O.rain,broke:O.broke,dry:{value:0},cameraPosition:{value:V()}},vertexShader:GLV,
 fragmentShader:`precision highp float;uniform samplerCube env;uniform vec3 b0,b1,bc,cameraPosition,K[5],bolt,tP,tD,tC;uniform float time,envK,rain,broke,dry,dawn,tI,phi;in vec3 p,n;in vec2 u;flat in float id;out vec4 o;${NOISE}
 vec3 dr(vec2 q,float s,float sp){q.x+=.012*sin(q.y*9.+q.x*30.);vec2 c=vec2(s,s*.30);vec2 a=q*c;float col=floor(a.x);a.y+=time*sp*(.35+.9*h1(vec2(col,3.)))+h1(vec2(col,1.))*9.;vec2 i=vec2(col,floor(a.y)),f=vec2(fract(a.x),fract(a.y))-.5;float e=h1(i);f.x+=(e-.5)*.5;float r=.10+.13*h1(i+7.);vec2 g=f*vec2(1.,3.3*.33);float on=step(.52,h1(i+11.));float d=length(g)/r;float k=smoothstep(1.,.75,d)*on;float tr=smoothstep(.07,.0,abs(f.x))*step(0.,f.y)*(.5-f.y)*on;return vec3(g/r*k,k+tr*.8);}
 void main(){vec3 N=normalize(n),v=normalize(cameraPosition-p);if(dot(N,v)<0.)N=-N;float pi=id;
  if(id>1.5&&broke>0.){// what is left of the broken pane: teeth round the edge
   vec2 c=abs(u/vec2(1.,.80)-vec2(.5)*1.);float e=min(.5-c.x,.5-c.y);float a=atan(u.y/.8-.5,u.x-.5);float t=.03+.17*pow(vn(vec2(a*3.2,2.)),2.)+.07*abs(fract(a*2.9)-.5);if(e>t)discard;}
  vec3 A=dr(u*vec2(1.,1.),15.,.55),B=dr(u+.37,33.,.22);vec2 m=(A.xy+B.xy*.7);float k=clamp(A.z+B.z*.8,0.,1.)*rain*(1.-dry);vec3 T=normalize(cross(vec3(0.,1.,0.),N)),Bi=cross(N,T);vec3 nn=normalize(N+(T*m.x+Bi*m.y)*.9*rain*(1.-dry));
  float fr=.03+.97*pow(1.-max(dot(nn,v),0.),5.);vec3 r=reflect(-v,nn);vec3 i=1./(abs(r)+1e-4)*sign(r),mm=max((b0-p)*i,(b1-p)*i);float t=max(min(min(mm.x,mm.y),mm.z),0.);vec3 q=p+r*t-bc;q.x=-q.x;vec3 col=textureLod(env,q,.7).rgb*envK*fr*.9;
  // drops hold a small upside-down picture of the sky and catch the lamp
  float up=smoothstep(.6,-.7,m.y);col+=k*(vec3(.010,.014,.018)*up+vec3(.4,.5,.7)*bolt.x*.10*up+dawn*vec3(.5,.36,.28)*up);${room==='lantern'?'vec3 L=normalize(vec3(0.,4.45,0.)-p);float az=(atan(p.z,p.x)-phi)*1.27324;float s=abs(sin((fract(az+.5)-.5)*.785398)*2.13);float be=smoothstep(.27,.10,s)*smoothstep(1.05,.55,abs(p.y-4.45));':'vec3 L=normalize(vec3(-.8,2.,.3)-p);float be=.0;'}
  float sp=pow(max(dot(nn,normalize(L+v)),0.),90.);col+=k*sp*${room==='lantern'?'K[0]*(.10+.8*be)':'K[1]*.7'}+(k*.035+.002)*be*K[0];float salt=smoothstep(.45,.9,vn(u*7.)*.6+vn(u*31.)*.4)*.5+smoothstep(.36,.5,max(abs(u.x-.5),abs(u.y/${room==='lantern'?'.8':'1.2'}-.5)));col+=salt*(.003+.009*be*K[0]);
  vec3 Lt=normalize(tP-p);col+=tC*tI*.02*(salt+k)*smoothstep(.87,.98,dot(-Lt,tD));float al=k*.42+salt*.06+fr*.5;if(id>1.5&&broke>0.){col+=.02*K[0]+vec3(.012);al=.35;}o=vec4(col,al);}`});}
function glass(){const pos=[],nor=[],uv=[],pn=[],ix=[];const R=2.135;const ys=[3.64,4.02,4.88,5.60];for(let i=0;i<12;i++){const a0=i*Math.PI/6,a1=a0+Math.PI/6,am=(a0+a1)/2;for(let j=0;j<3;j++){const n=pos.length/3,br=i===10&&j===1;for(const[a,y,u,v]of[[a0,ys[j],0,0],[a1,ys[j],1,0],[a1,ys[j+1],1,1],[a0,ys[j+1],0,1]]){pos.push(Math.cos(a)*R,y,Math.sin(a)*R);nor.push(-Math.cos(am),0,-Math.sin(am));uv.push(br?u:u+i*1.7,br?v*.8:y*.9);pn.push(br?2:0);}ix.push(n,n+1,n+2,n,n+2,n+3);}}
 const mk=(p,n,u,q,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('pn',new THREE.Float32BufferAttribute(q,1));g.setIndex(i);return g;};O.mk=mk;
 const a=new THREE.Mesh(mk(pos,nor,uv,pn,ix),glassMat('lantern'));a.renderOrder=5;scene.add(a);O.panes=a;a.userData={nosh:1,noenv:1};a.frustumCulled=false;
 const P=[],N=[],T=[],Q=[],I=[];for(const[d,w,s,t]of[[180,.56,1.42,2.14],[296,.50,1.42,2.06]]){const r=d*Math.PI/180,c=Math.cos(r),S=Math.sin(r),D=2.35+.435,n=P.length/3;for(const[x,y]of[[-1,s],[1,s],[1,t],[-1,t]]){P.push(c*D+S*x*w/2,y,S*D-c*x*w/2);N.push(-c,0,-S);T.push(x*w/2+d,y);Q.push(0);}I.push(n,n+1,n+2,n,n+2,n+3);}
 const b=new THREE.Mesh(mk(P,N,T,Q,I),glassMat('watch'));b.renderOrder=5;b.userData={nosh:1,noenv:1};b.frustumCulled=false;scene.add(b);}
// ---- the lantern eel: from the cards of Maybury, grown to the size of a boat
const EU={gape:{value:0},path:{value:Array.from({length:12},()=>V())},glow:{value:1},t:U.time};
async function eel(){const J=await(await fetch('a/eel.json')).json(),B=b64(J.d64),n=J.nv;const g=new THREE.BufferGeometry();
 const at=(k,T,c,nz)=>g.setAttribute(k[1]||k[0],new THREE.BufferAttribute(new T(B,J[k[0]],n*c),c,nz));at(['p','position'],Int16Array,4,false);at(['n','normal'],Int8Array,4,true);at(['d','dat'],Uint8Array,4,true);at(['u','uv'],Uint16Array,2,true);g.setIndex(new THREE.BufferAttribute(new Uint16Array(B,J.i,J.ni),1));
 // modelled straight, nose at x=0: the head is stiff, the rest follows the path
 const VS=`precision highp float;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 path[12];uniform float t,gape;in vec4 position,normal,dat;in vec2 uv;out vec3 vP,vN,vR,vM;out vec2 vU;out vec2 vA;flat out float vK;
 vec3 cr(float s){s=clamp(s,0.,1.)*10.999;int i=int(s);float f=s-float(i);vec3 a=path[max(i-1,0)],b=path[i],c=path[min(i+1,11)],d=path[min(i+2,11)];return .5*((2.*b)+(-a+c)*f+(2.*a-5.*b+4.*c-d)*f*f+(-a+3.*b-3.*c+d)*f*f*f);}
 void main(){vec3 p=position.xyz/4500.,n=normal.xyz;vK=floor(dat.x*6.375+.5);vA=dat.zw;vU=uv*64.;vR=p;
  float g=dat.y*(.27+.08*sin(t*1.7)+gape*.62);if(g>0.){vec2 d=p.xy-vec2(.56,-.045);float c=cos(g),q=sin(g);p.xy=vec2(.56,-.045)+vec2(d.x*c-d.y*q,d.y*c+d.x*q);n.xy=vec2(n.x*c-n.y*q,n.y*c+n.x*q);}
  if(vK==3.)p.z+=vU.y*vA.y*(.10*sin(p.x*5.5-t*5.)+.03*sin(p.x*13.+t*3.));vM=n;
  float s=max(p.x,1.)/6.6;vec3 T=normalize(cr(min(s+.02,1.))-cr(max(s-.02,0.))),sd=normalize(cross(T,vec3(0.,1.,0.))),up=cross(sd,T);vec3 c=cr(s)+T*min(p.x-1.,0.);if(p.x>6.6)c+=T*(p.x-6.6);
  vP=c+up*p.y+sd*p.z;vN=T*n.x+up*n.y+sd*n.z;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
 const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,vertexShader:VS,uniforms:{...U,...EU,bolt:O.bolt,cameraPosition:{value:V()}},fragmentShader:`precision highp float;uniform vec3 cameraPosition,K[5],bolt;uniform float phi,glow,t;in vec3 vP,vN,vR,vM;in vec2 vU,vA;flat in float vK;out vec4 o;${NOISE}
 float hgt(vec2 q){return vn(q*9.)*.6+vn(q*23.)*.4;}
 void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN),m=normalize(vM);if(dot(n,v)<0.&&vK>2.5){n=-n;m=-m;}float x=vR.x,wide=x>1.?pow(max(1.-(x-1.)/5.65,0.),.6):1.;
  float an=atan(vR.y,abs(vR.z)+.001);vec2 q=vec2(x*5.5,an*1.55*wide);vec3 al,em=vec3(0.);float gl=.45,ro=34.,ao=vA.x,tr=0.;
  if(vK<.5){float mt=vn(q*vec2(1.1,1.6)+3.)*.55+vn(q*3.7)*.30+vn(q*11.)*.15,u=m.y+(mt-.5)*.9;
   al=mix(vec3(.115,.120,.098),vec3(.046,.060,.060),smoothstep(-.75,-.05,u));al=mix(al,vec3(.013,.021,.025),smoothstep(-.05,.62,u));al*=.45+1.0*smoothstep(.28,.66,mt);
   // small scales on the body, creases and warts on the head
   vec2 e=vec2(x*46.,an*17.*mix(1.,wide,.5));e.x+=.5*mod(floor(e.y),2.);vec2 f=fract(e)-.5;float sb=smoothstep(.62,1.05,x);float r2=length(f+vec2(.22,0.));float sc=smoothstep(.72,.40,r2);al*=mix(1.,.50+.62*sc,sb*.8);
   float h0=hgt(q),hx=hgt(q+vec2(.05,0.))-h0,hy=hgt(q+vec2(0.,.05))-h0;vec3 tx=normalize(dFdx(vP)*dFdy(x)-dFdy(vP)*dFdx(x)+1e-7),ty=cross(n,tx);n=normalize(n+(ty*hx+tx*hy)*mix(.75,.6,sb)+(ty*f.x+tx*f.y)*sb*.55*sc);al*=.72+.56*h0;
   float in_=smoothstep(.35,.7,vA.y);if(in_>0.){vec3 fl=mix(vec3(.10,.022,.026),vec3(.012,.003,.004),smoothstep(.12,.52,x));fl*=.6+.7*vn(vec2(x*60.,vR.z*50.));al=mix(al,fl,in_);gl=mix(gl,.8,in_);}
   // lamps along its side
   if(x>1.06){float l=(fract(x*4.)-.5)*.25,y0=.085*wide,d=length(vec2(l,(vR.y-y0)*1.))/mix(.5,1.,wide);float sd=smoothstep(.2,.5,abs(m.z));al*=1.-.75*smoothstep(.045,.03,d)*sd;float pu=.65+.35*sin(t*3.-x*2.6);em+=glow*sd*pu*(vec3(.55,.92,1.)*smoothstep(.019,.008,d)*2.6+vec3(.06,.40,.62)*(smoothstep(.027,.015,d)*.9+.030/(1.+d*d*900.)));}}
  else if(vK<1.5){float k=vU.y;al=mix(vec3(.060,.016,.014),vec3(.185,.165,.112),smoothstep(.02,.20,k));al*=mix(.75,1.15,k);gl=1.;ro=70.;tr=.5*k;em+=vec3(.01,.03,.04)*glow*k;}
  else if(vK<2.5){vec3 d=normalize(vR-vec3(.284,.080,sign(vR.z)*.107));float c=dot(d,normalize(vec3(-.30,.10,sign(vR.z))));float a=acos(clamp(c,-1.,1.));vec3 w=normalize(cross(d,vec3(0.,1.,.01)));float fi=vn(vec2(atan(d.y-.1,d.x+.28)*7.,a*5.));al=mix(vec3(.018,.022,.022),mix(vec3(.030,.055,.055),vec3(.115,.135,.095),fi),smoothstep(1.0,.80,a));al*=1.-.75*smoothstep(.10,.0,abs(a-.90));float pu=smoothstep(.34,.50,a);al*=pu;al*=mix(.35,1.,smoothstep(.5,-.35,d.y-.15));em+=glow*(vec3(.02,.09,.11)*(.3+.7*fi)*pu*smoothstep(.95,.55,a)+vec3(.02,.07,.09)*(1.-pu));gl=2.6;ro=160.;}
  else if(vK<3.5){float r=abs(fract(vU.x+.5)-.5),ray=smoothstep(.11,.05,r*(1.+vU.y*.8));float nz=vn(vec2(vU.x*1.7,vU.y*3.+7.))*.6+vn(vec2(vU.x*5.,vU.y*9.))*.4;if(ray<.5&&nz>1.12-.62*vU.y)discard;al=mix(mix(vec3(.014,.030,.036),vec3(.040,.062,.062),nz),vec3(.085,.095,.080),ray)*(1.-.4*vU.y);tr=(1.-ray)*.9;gl=.35;em+=vec3(.02,.12,.17)*glow*.10*smoothstep(1.,.2,vU.y)*(1.-ray);}
  else if(vK<4.5){float ru=vn(vR.xy*90.);al=mix(vec3(.020,.019,.018),vec3(.060,.030,.014),smoothstep(.5,.8,ru));gl=.9;ro=26.;}
  else{float y=(vR.y-.335)/.05,fl=exp(-pow(length(vec2(vR.x+.35,vR.z))*0.,2.));vec3 g=mix(vec3(.10,.55,.85),vec3(.75,1.,1.),pow(max(dot(n,v),0.),2.5)*smoothstep(1.2,-.1,abs(y)));o=vec4(g*glow*(2.1+.5*sin(t*9.)+.3*sin(t*23.)),1.);return;}
  vec3 L=normalize(vec3(0.,4.45,0.)-vP);float az=(atan(vP.z,vP.x)-phi)*1.27324;float R=length(vP.xz);float be=exp(-pow(R*sin((fract(az+.5)-.5)*.785398)/(.35+R*.02),2.));vec3 k=K[0]*(.05+.50*be);float nl=dot(n,L);vec3 c=al*k*(max(nl,0.)+tr*max(-nl,0.)*.7+.06)*ao;vec3 h=normalize(L+v);c+=k*pow(max(dot(n,h),0.),ro)*.30*gl*ao;
  // its own lantern lights its face
  vec3 l2=vec3(-.35,.335,0.)-vR;float d2=dot(l2,l2);l2*=inversesqrt(d2);float w=(max(dot(m,l2),0.)+tr*max(-dot(m,l2),0.)*.6+.05)/(d2+.03);c+=vec3(.16,.60,.85)*glow*min(w,14.)*(al*1.05+.010*gl*pow(max(dot(m,l2),0.),6.))*ao;
  c+=al*(vec3(.020,.034,.044)*2.+bolt.x*vec3(.5,.6,.8)*1.2*max(n.y*.6+.4,0.))*ao;c+=vec3(.03,.08,.10)*pow(1.-abs(dot(n,v)),4.)*.30*ao*(vK<.5?1.:.3);
  o=vec4(c+em,1.);}`});
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.userData={nosh:1,noenv:1};e.visible=false;scene.add(e);
 // teeth and the lamp on its stalk
 const lg=new THREE.PlaneGeometry(1,1),lm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...EU,o:{value:V()}},vertexShader:'precision highp float;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 o;in vec3 position;out vec2 u;void main(){u=position.xy*2.;vec4 w=viewMatrix*vec4(o,1.);w.xy+=position.xy*1.7;gl_Position=projectionMatrix*w;}',fragmentShader:'precision highp float;uniform float glow,t;in vec2 u;out vec4 o;void main(){float r=length(u);float k=.020/(r*r*5.+.030)*(1.-r)*(1.-r)*.62;if(r>1.)discard;o=vec4(vec3(.16,.62,1.)*k*glow*(.85+.15*sin(t*9.)),1.);}'});
 const lamp=new THREE.Mesh(lg,lm);lamp.renderOrder=7;lamp.frustumCulled=false;lamp.userData={nosh:1,noenv:1};lamp.visible=false;scene.add(lamp);
 O.eel={gape:EU.gape,o:e,lamp,lm,a:0,sp:.8,r:4.3,y:4.5,on:0,hist:[],mode:0,strike:0,mat:m};}
const hp=V(),pp=V(),q3=V(),q4=V();
const crj=(P,s,o)=>{s=Math.min(1,Math.max(0,s))*10.999;const i=s|0,f=s-i,a=P[Math.max(i-1,0)],b=P[i],c=P[Math.min(i+1,11)],d=P[Math.min(i+2,11)];for(const k of['x','y','z'])o[k]=.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f);return o;};
// swims round the lantern; mode 2 drives its head at the broken pane
export function eelTick(dt,t){const E=O.eel;E.o.visible=E.lamp.visible=E.on>0;if(E.on<=0){E.hist.length=0;return;}
 E.a+=E.sp*dt;const wob=Math.sin(t*.7)*.5;let r=E.r+Math.sin(t*.53)*.6,y=E.y+Math.sin(t*.9)*.45+wob*.2;if(E.strike>0){r=lerp(r,1.95,E.strike);y=lerp(y,4.42,E.strike);}const d=E.far||0;hp.set(Math.cos(E.a)*(r+d),y-d*.4,Math.sin(E.a)*(r+d));
 // the body follows where the head has been
 const h=E.hist;if(!h.length||h[0].distanceToSquared(hp)>.0025){h.unshift(hp.clone());if(h.length>260)h.pop();}const P=EU.path.value;P[0].copy(hp);let k=0,acc=0,last=hp,seg=.60;for(let i=1;i<12;i++){const want=i*seg;while(k<h.length-1&&acc+h[k].distanceTo(last)<want){acc+=h[k].distanceTo(last);last=h[k];k++;}const q=h[Math.min(k,h.length-1)];const L=q.distanceTo(last)||1e-4,f=clamp((want-acc)/L);P[i].copy(last).lerp(q,f);P[i].y+=Math.sin(t*3.2-i*.8)*.05*i*.25;}
 crj(P,1/6.6,hp);crj(P,1/6.6+.02,pp);crj(P,1/6.6-.02,q3);pp.sub(q3).normalize();q3.set(-pp.z,0,pp.x).normalize();q4.copy(q3).cross(pp);E.lm.uniforms.o.value.copy(hp).addScaledVector(pp,-1.35).addScaledVector(q4,.335);EU.glow.value=E.on;}
export {EU};
