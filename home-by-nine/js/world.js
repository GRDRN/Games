// Home by Nine: doors, the way round, clock, glass, night outside, changing pictures and notes.
import {THREE,scene,U,EM,LOOSE,ATLAS,FRAMES,mirror,setRoom,dynMat,TX,FX,cam,torch,STAT,PORTAL,envU} from './gfx.js';
import {clamp,lerp,damp,rnd,ss} from './util.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
// hinge position, angle shut, angle open. "end" and "start" are the two sides of one door
export const DOORS={bath:{o:'door',p:[-2.292,.004,8.345],a:0,b:PI*.47,room:'bath'},front:{o:'front',p:[-4.758,.004,11.985],a:PI,b:PI*.56,room:'a2'},start:{o:'loop',p:[1.275,.004,.02],a:PI,b:PI*1.46,room:'a1'},end:{o:'loop2',p:[-9.18,-.506,9.625],a:PI/2,b:PI/2,room:'a2'},cab:{o:'cab',p:[-2.4,1.60,7.58],a:PI/2,b:-PI*.14,room:'bath'}};
export const W={doors:{},water:1,L:{H:1,T:1,B:1,M:1,C:1},base:{H:V(1.0,.93,.78).multiplyScalar(2.4),T:V(.86,1.,.82).multiplyScalar(.8),B:V(1.0,.95,.80).multiplyScalar(2.3),M:V(.56,.70,.95).multiplyScalar(.20),C:V(1.,.84,.62).multiplyScalar(3.6)},red:0,time:8+59/60,sway:0,home:0};
const quads={};
const quad=(w,h)=>{const g=new THREE.PlaneGeometry(w,h),n=4,a=new Uint8Array(n*4).fill(255);for(let i=0;i<n;i++)a[i*4+3]=60;g.setAttribute('color',new THREE.BufferAttribute(a,4,true));return g;};
// a sheet from the print page laid over a frame, or a note on the wall
export function printQuad(k,w,h,p,ry,room,rz=0){const m=dynMat('print',room,{map:TX.print,wear:.25}),o=new THREE.Mesh(quad(w,h),m);o.position.set(...p);o.rotation.set(0,ry,rz,'YXZ');o.frustumCulled=false;o.userData={nosh:1,m:'print'};scene.add(o);quads[k]=o;o.show=n=>{o.visible=!!n;if(n){const a=ATLAS[n];m.uniforms.uvR.value.set(a[0],a[1],a[2]-a[0],a[3]-a[1]);}};o.show(null);return o;}
export const Qd=quads;
export function build(){
 LOOSE.loop2=LOOSE.loop.clone();for(const c of LOOSE.loop2.children)c.material=Object.assign(dynMat(c.userData.m,'a2'),{});LOOSE.loop.children.forEach((c,i)=>{const m=LOOSE.loop2.children[i].material;m.uniforms.uvR.value.copy(c.material.uniforms.uvR.value);m.uniforms.cm.value=c.material.uniforms.cm.value;});
 for(const k in DOORS){const d=DOORS[k],o=LOOSE[d.o];o.position.set(...d.p);W.doors[k]={...d,o,v:0,to:0,sp:2.2};setRoom(o,d.room);scene.add(o);}
 for(const k of['hour','minute']){const o=LOOSE[k];o.position.set(k==='hour'?.3265:.3285,1.71,6.55);o.rotation.set(0,PI/2,0,'YXZ');setRoom(o,'a1');scene.add(o);}
 // a second picture over each frame, changed as things go wrong
 FRAMES.forEach((f,i)=>{const n=V(Math.sin(f.ry),0,Math.cos(f.ry)).multiplyScalar(.0012);printQuad('f'+i,f.w,f.h,[f.p[0]+n.x,f.p[1],f.p[2]+n.z],f.ry,f.p[2]<8.4?'a1':'a2',f.rz);});
 printQuad('note',.15,.173,[1.6165,1.50,9.02],-PI/2,'a2',.03).material.uniforms.gain.value=.30;
 // water in the bath (its sums are in the old flat's metres)
 const g=new THREE.PlaneGeometry(1,1,1,1).rotateX(-PI/2);const e=envU('bath');const wm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;out vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`precision highp float;uniform samplerCube env;uniform vec3 b0,b1,bc,cameraPosition,K[5],tP,tD,LP[5];uniform float time,envK,tI;uniform sampler2D grunge;in vec3 p;out vec4 o;
  void main(){vec2 a=vec2(p.z-8.4,.4-p.x);vec2 c=(a-vec2(-1.27,.93))/vec2(.62,.265);float e=pow(pow(abs(c.x),3.)+pow(abs(c.y),3.),.3333);if(e>1.02)discard;vec2 n=vec2(sin(a.x*31.+time*1.7+sin(a.y*17.+time))+sin(a.y*43.-time*2.1),cos(a.y*37.-time*1.3)+sin(a.x*23.+a.y*29.+time*1.9))*.004;float d=length(a-vec2(-.78,.93));n+=normalize(a-vec2(-.78,.93)+1e-4)*sin(d*60.-time*7.)*.03*exp(-d*7.)*(1.-smoothstep(3.,4.,mod(time,4.)));
  vec3 N=normalize(vec3(n.x,1.,n.y)),v=normalize(cameraPosition-p),r=reflect(-v,N),i=1./(abs(r)+1e-4)*sign(r),m=max((b0-p)*i,(b1-p)*i);float t=min(min(m.x,m.y),m.z);vec3 q=p+r*t-bc;q.x=-q.x;float f=.03+.97*pow(1.-max(dot(N,v),0.),5.);vec3 col=textureLod(env,q,1.2).rgb*envK*f*1.3;vec3 L=normalize(tP-p),h=normalize(L+v);col+=vec3(1.,.9,.74)*tI*pow(max(dot(N,h),0.),500.)*3.*smoothstep(.88,.97,dot(-L,tD));L=normalize(LP[1]-p);h=normalize(L+v);col+=K[1]*pow(max(dot(N,h),0.),700.)*14.;float sc=smoothstep(.62,.8,texture(grunge,a*1.3+time*.004).a+smoothstep(.8,1.,e)*.35);col+=vec3(.012,.012,.008)*sc*(K[1]+tI*.03);o=vec4(col,.965+.03*sc);}`,uniforms:{...U,...e}});
 const wo=W.waterM=new THREE.Mesh(g,wm);wo.scale.set(.6,1,1.3);wo.position.set(-.53,.5,7.13);wo.frustumCulled=false;wo.userData.nosh=1;scene.add(wo);
 const c=mirror(new THREE.PlaneGeometry(.388,.55),'bath',{fog:.16});c.position.set(.23,0,.0025);W.doors.cab.o.add(c);W.mir=c;
 // rain on the glass and a wet road under one lamp
 const nm=W.night=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec2 uv;out vec2 u;out vec3 p;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',uniforms:{time:U.time,home:{value:0},rd:{value:0},dk:{value:1},fig:{value:0}},fragmentShader:`precision highp float;uniform vec3 cameraPosition;uniform float time,home,rd,dk,fig;in vec2 u;in vec3 p;out vec4 o;float h(vec2 a){return fract(sin(dot(a,vec2(41.3,289.1)))*43758.5);}
  vec2 drop(vec2 q,float s){q*=vec2(s,s*.32);vec2 i=floor(q);q.y+=time*(.10+.22*h(vec2(i.x,3.)))+h(vec2(i.x,1.))*9.;i=floor(q);vec2 f=fract(q)-.5;f.x+=(h(i)-.5)*.6;float r=.05+.09*h(i+7.);float d=length(f*vec2(1.,.55));float on=step(.80,h(i+11.));float tr=smoothstep(.055,.0,abs(f.x))*smoothstep(-.1,.5,f.y)*.25*on;return vec2(smoothstep(r,r*.3,d)*on+tr,f.y);}
  float bk(vec2 q,vec2 c,float r){return smoothstep(r,r*.6,length(q-c));}
  void main(){vec3 d=normalize(p-cameraPosition);vec2 dr=drop(u*vec2(1.,2.),14.);vec2 d2=drop(u*vec2(1.,2.)+.37,30.);float w=dr.x+d2.x*.6;vec2 q=vec2(atan(d.x,abs(d.z)),d.y)+vec2(0.,dr.y*w*.25+d2.y*d2.x*.1);vec3 c=mix(vec3(.0032,.0045,.0065),vec3(.010,.0135,.018),smoothstep(-.3,.5,q.y));float tr=smoothstep(.0,.05,q.y-.02-.16*h(vec2(floor(q.x*9.),2.))-.05*h(vec2(floor(q.x*31.),5.)));c*=mix(.35,1.,tr);
  c+=vec3(1.,.62,.28)*(bk(q,vec2(-.30,.16),.022)*.55+exp(-length((q-vec2(-.30,.16))*vec2(1.,.8))*7.)*.030);c+=home*vec3(1.,.86,.6)*(.25+.5*exp(-length(q)*2.));c+=w*vec3(.010,.013,.016);c=mix(c,vec3(.034,.0014,.001)*(.25+tr),rd*.9);o=vec4(c*dk,1.);}`});
 for(const[x,z,ry,w,h,y]of[[.85,10.03,PI,.74,1.36,1.45],[-2.59,10.03,PI,.74,1.36,1.45],[-1.15,5.94,0,.7,.75,1.715]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),nm);o.position.set(x,y,z);o.rotation.y=ry;o.userData.nosh=1;o.frustumCulled=false;scene.add(o);}
 // what waits behind the front door when it finally opens: a porch full of light
 const pl=W.porch=new THREE.Mesh(new THREE.PlaneGeometry(1.4,2.4),new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{k:{value:0},time:U.time},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;uniform float k,time;in vec2 u;out vec4 o;void main(){float d=length((u-vec2(.5,.62))*vec2(1.,1.3));o=vec4(vec3(1.,.90,.72)*(.6+3.2*exp(-d*3.2))*k,1.);}'}));pl.position.set(-5.2,1.1,12.12);pl.rotation.y=PI;pl.userData.nosh=1;scene.add(pl);
}
export function setDoor(k,v,sp=2.2){const d=W.doors[k];d.to=v;d.sp=sp;if(k==='start')W.doors.end.to=v;}
export const FL={H:0,T:0,B:0,C:0};const st={H:1,T:1,B:1,C:1},ft={H:0,T:0,B:0,C:0};
export function flick(k,dt){const f=FL[k];if(f<=0)return st[k]=damp(st[k],1,20,dt);ft[k]-=dt;if(ft[k]<=0){const d=Math.random()<.22+f*.55;st[k+'g']=d?rnd(.05,.6)*(1.1-f*.6):rnd(.85,1.08);ft[k]=d?rnd(.03,.14):rnd(.05,1.6*(1.15-f));}return st[k]=damp(st[k],st[k+'g']??1,45,dt);}
const c3=V(0,0,0);
export const levels=()=>W.L;
export function tick(dt,t,px=0){
 for(const k in W.doors){const d=W.doors[k];if(d.v!==d.to){const s=Math.sign(d.to-d.v),e=Math.min(1,.25+4*Math.min(Math.abs(d.to-d.v),1));d.v+=s*d.sp*e*dt;if((d.to-d.v)*s<=0)d.v=d.to;}d.o.rotation.y=lerp(d.a,d.b,d.v);}
 const op=W.doors.start.v>.004;W.doors.end.o.visible=!op;PORTAL.on=op?(px<-7.4?1:W.nearStart?-1:0):0;W.doors.start.o.rotation.y=lerp(DOORS.start.a,DOORS.start.b,W.doors.start.v);
 const L=W.L,B=W.base,red=W.red,sw=1+.05*Math.sin(t*1.9)*W.sway;['H','T','B','M','C'].forEach((k,i)=>{c3.copy(B[k]).multiplyScalar(L[k]*(k==='M'?1:flick(k,dt))*(k==='B'?sw:1));if(red>0&&k!=='T'){const l=(c3.x+c3.y+c3.z)/3;c3.lerp(V(l*2.3,l*.05,l*.035),red);}U.K.value[i].copy(c3);});
 const K=U.K.value;EM.gH.value.copy(K[0]).multiplyScalar(5);EM.gT.value.copy(K[1]).multiplyScalar(5);EM.gB.value.copy(K[2]).multiplyScalar(4.);EM.shade.value.copy(K[4]).multiplyScalar(1.3);EM.gX.value.set(.02,.02,.018);
 const b=ss(.02,.55,W.doors.bath.v),R=U.RF.value;R[0].set(1,b,1);R[1].set(b,1,b);R[2].set(1,b,1);R[3].set(1,1,1);R[4].set(1,b,1);
 W.night.uniforms.home.value=W.home;W.night.uniforms.rd.value=red;W.night.uniforms.dk.value=L.M;W.porch.material.uniforms.k.value=W.home;W.porch.visible=W.doors.front.v>.004;
 const h=W.time;LOOSE.hour.rotation.z=-h/12*PI*2;LOOSE.minute.rotation.z=-(h%1)*PI*2;}
