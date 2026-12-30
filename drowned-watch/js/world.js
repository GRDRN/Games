// Drowned Watch: everything that moves in the tower. Hatch, bells, lamp, clockwork, wireless, gauge, clock, weather.
import {THREE,scene,U,EM,LOOSE,LMP,mirror,setRoom,dynMat,TX,FX,cam,torch,STAT,ATLAS,LPOS,envU} from './gfx.js';
import {clamp,lerp,damp,rnd,ss,PHONE} from './util.js';import {buildLens,LENS} from './lens.js';import {buildOutside,O,eelTick} from './outside.js';import {nav} from './nav.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),D=Math.PI/180;
export const W={hatch:0,hatchTo:0,hatchSp:1.6,bolt:1,boltTo:1,bend:0,crank:0,pump:0,pumpV:0,pull:0,bells:[0,0,0,0,0],lit:0,litTo:0,press:.0,wind:0,turn:0,tune:.12,dialOn:1,L:{H:0,T:1,B:1,M:1,C:1},wl:[1,1,1,1],wlTo:[1,1,1,1],Cto:1,clock:0,clockSp:1,cover:0,pane:0,sick:0,
 base:{H:V(1.0,.84,.60).multiplyScalar(2.1),T:V(1,.70,.38).multiplyScalar(1.25),B:V(1,.40,.13).multiplyScalar(1.5),M:V(.50,.66,1).multiplyScalar(.020),C:V(1,.56,.25).multiplyScalar(1.25)},stormT:4,thunder:null,ready:0};
const wallG=(a,R,y=0,off=0)=>{const g=new THREE.Group();g.position.set(Math.cos(a*D)*(R-off),y,Math.sin(a*D)*(R-off));g.rotation.y=Math.atan2(-Math.cos(a*D),-Math.sin(a*D));scene.add(g);return g;};
const col=(q,c,r)=>{const n=q.attributes.position.count,a=new Uint8Array(n*4);for(let i=0;i<n;i++){a[i*4]=Math.sqrt(c[0])*255;a[i*4+1]=Math.sqrt(c[1])*255;a[i*4+2]=Math.sqrt(c[2])*255;a[i*4+3]=r*255;}q.setAttribute('color',new THREE.BufferAttribute(a,4,true));return q;};
const mk=(g,c,r,room,o={})=>{const m=dynMat(o.tex||'plain',room,{wear:0,...o});m.uniforms.uvR.value.set(0,0,1,1);if(o.uv)m.uniforms.uvR.value.set(o.uv[0],o.uv[1],o.uv[2]-o.uv[0],o.uv[3]-o.uv[1]);const q=new THREE.Mesh(col(g,c,r),m);q.frustumCulled=false;return q;};
export const put=(k,x,y,z,ry=0,rx=0,rz=0)=>{const o=LOOSE[k];if(o.parent!==scene)scene.add(o);o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.visible=true;};
const pol=(a,r)=>[Math.cos(a*D)*r,Math.sin(a*D)*r];
export const HOMES={can(){const[x,z]=pol(66,1.78);put('can',x,-2.5,z,.5);setRoom(LOOSE.can,'well');},pane(){const[x,z]=pol(108,1.40);put('pane',x,.01,z,Math.atan2(-x,-z)+.12,.16);setRoom(LOOSE.pane,'watch');},paneIn(){const[x,z]=pol(315,2.13);put('pane',x,4.02,z,Math.atan2(-x,-z));setRoom(LOOSE.pane,'lantern');}};
export async function build(){
 buildLens();await buildOutside();
 scene.add(LOOSE.hatch);LOOSE.hatch.position.set(1.56,.004,.774);LOOSE.hatch.add(LOOSE.bolthouse,LOOSE.bolt);LOOSE.bolthouse.position.set(.27,.062,-1.30);LOOSE.bolt.position.set(.27,.064,-1.30);
 scene.add(LOOSE.crank);LOOSE.crank.position.set(0,.86,.258);
 const tk=W.tank=new THREE.Group();tk.position.set(-.729,2.9,-.456);tk.rotation.y=Math.atan2(-.729,-.456);scene.add(tk);tk.add(LOOSE.pump);LOOSE.pump.position.set(.215,.51,0);setRoom(tk,'lantern');
 {const f=new THREE.Group();f.position.set(0,.80,.045);f.rotation.x=1.25;tk.add(f);const d=mk(new THREE.CircleGeometry(.0635,40).rotateX(-Math.PI/2),[.9,.9,.9],.5,'lantern',{tex:'print',uv:ATLAS.gauge});d.position.y=.0135;f.add(d);const n=W.needle=mk(new THREE.BoxGeometry(.003,.0015,.050).translate(0,0,-.017),[.02,.015,.012],.4,'lantern');n.position.y=.016;f.add(n);}
 {const g=wallG(180,2.10,3.45);g.add(LOOSE.pull);LOOSE.pull.position.set(0,.02,.04);setRoom(g,'lantern');}
 {const g=wallG(0,2.35,2.02,.075);W.bell=[];for(let i=0;i<5;i++){const b=i?LOOSE.bell.clone():LOOSE.bell;b.position.set(-.40+.20*i,.085,.022);g.add(b);W.bell.push(b);}}
 // the wireless: lit dial, needle, turning knobs
 {const g=wallG(180,2.35,0),r=new THREE.Group();r.position.set(.20,.763,.19);r.rotation.y=-.10;g.add(r);W.radio=r;const a=ATLAS.radio;const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{map:{value:TX.print},R:{value:new THREE.Vector4(a[0],a[1],a[2]-a[0],a[3]-a[1])},tune:{value:.1},k:{value:1},sig:{value:0},time:U.time},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
   fragmentShader:'precision highp float;uniform sampler2D map;uniform vec4 R;uniform float tune,k,sig,time;in vec2 u;out vec4 o;void main(){vec3 t=texture(map,R.xy+u*R.zw).rgb;t*=t;float l=.35+.75*exp(-pow((u.y-.1)*1.5,2.))*(.7+.3*cos((u.x-.5)*5.));vec3 c=t*vec3(1.,.62,.24)*l*1.15*k;float x=u.x-(.048+.904*tune);float n=smoothstep(.0055,.003,abs(x))*step(.10,u.y)*step(u.y,.92);c=mix(c,vec3(1.6,.22,.08)*k,n);c+=vec3(1.,.5,.15)*k*sig*.12*exp(-x*x*300.);c+=vec3(.02)*pow(1.-u.y,3.);o=vec4(c+vec3(.002),1.);}'});
  const d=new THREE.Mesh(new THREE.PlaneGeometry(.224,.12),m);d.position.set(.125,.24,.1135);d.userData.nosh=1;r.add(d);W.dial=m;const k2=W.knob2=LOOSE.knob.clone();r.add(LOOSE.knob,k2);LOOSE.knob.position.set(.205,.105,.113);k2.position.set(.045,.105,.113);for(const q of[LOOSE.knob,k2])q.scale.setScalar(.86);W.knob=LOOSE.knob;setRoom(r,'watch');}
 // clock hands
 {const g=wallG(227,2.35,1.98,.03);const h=(l,w,z)=>{const q=mk(new THREE.BoxGeometry(w,l,.002).translate(0,l*.40,0),[.015,.013,.012],.4,'watch');q.position.z=z;g.add(q);return q;};W.hh=h(.085,.009,.0350);W.mh=h(.125,.006,.0375);const c=mk(new THREE.CylinderGeometry(.007,.007,.006,14).rotateX(Math.PI/2),[.5,.36,.15],.3,'watch',{metal:1});c.position.z=.038;g.add(c);}
 // the shaving glass: over your shoulder it shows the hatch
 {const g=wallG(208,2.35,1.56,.05),m=mirror(new THREE.PlaneGeometry(.33,.41),'watch',{fog:.04});m.position.set(0,0,-.004);g.add(m);W.mir=m;}
 // storm pane glass
 {const p=new THREE.Mesh(new THREE.PlaneGeometry(.93,.80).translate(0,.43,0),new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{...U,...envU('watch'),hf:W.hf={value:0},cameraPosition:{value:V()}},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;out vec3 p,n;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'precision highp float;uniform samplerCube env;uniform vec3 bc,cameraPosition,K[5];uniform float envK,hf;uniform sampler2D grunge;in vec3 p,n;out vec4 o;void main(){vec3 N=normalize(n),v=normalize(cameraPosition-p);if(dot(N,v)<0.)N=-N;float f=.04+.96*pow(1.-max(dot(N,v),0.),5.);vec3 r=reflect(-v,N);r.x=-r.x;float g=texture(grunge,p.xy*1.3).r;o=vec4(textureLod(env,r,1.).rgb*envK*f*(1.4-1.1*hf)+vec3(.006,.007,.007)*g*(1.+K[0]*2.),.07+.06*g+f*.4*(1.-hf));}'}));p.userData={nosh:1,noenv:1};p.renderOrder=5;LOOSE.pane.add(p);}
 HOMES.can();HOMES.pane();LOOSE.pane.visible=false;W.ready=1;}
// strength of the light, 0 to 1: pressure in the lamp and the lens still turning
export const strength=()=>W.lit*ss(0,.55,W.press)*(1-W.cover)*(.45+.55*ss(0,.12,W.wind));
export const FL={H:0,T:0,B:0,C:0};const st={},ft={};
export function flick(k,dt){const f=FL[k];if(f<=0)return st[k]=damp(st[k]??1,1,20,dt);ft[k]=(ft[k]??0)-dt;if(ft[k]<=0){const d=Math.random()<.22+f*.55;st[k+'g']=d?rnd(.05,.6)*(1.1-f*.6):rnd(.85,1.08);ft[k]=d?rnd(.03,.14):rnd(.05,1.6*(1.15-f));}return st[k]=damp(st[k]??1,st[k+'g']??1,45,dt);}
const c3=V(),WC=[1,.60,.27];export const hooks={thunder(){},gust(){}};let fl=0,fl2=0;
export function lightning(az=rnd(0,6.28),k=1,line=Math.random()<.45){O.bolt.value.set(k,az,line?1:0);fl=k;fl2=rnd(.10,.2);hooks.thunder(az,k);}
export function tick(dt,t){
 W.hatch=clamp(W.hatch+clamp(W.hatchTo-W.hatch,-W.hatchSp*dt,W.hatchSp*dt),-1,2);LOOSE.hatch.rotation.x=W.hatch*1.68+(W.shudder||0)*Math.abs(Math.sin(t*41.))*.05;W.shudder=damp(W.shudder||0,0,9,dt);nav.hatch=W.hatch;W.bolt=damp(W.bolt,W.boltTo,14,dt);LOOSE.bolt.position.x=.27+W.bolt*.13;LOOSE.bolt.rotation.z=-W.bend*.35;
 LOOSE.crank.rotation.z=-W.crank;W.pump=damp(W.pump,0,5,dt);LOOSE.pump.position.y=.51+W.pump*.17;W.pull=damp(W.pull,0,5,dt);LOOSE.pull.rotation.x=-W.pull*.55;
 for(let i=0;i<5;i++){W.bells[i]=damp(W.bells[i],0,1.1,dt);W.bell[i].rotation.z=Math.sin(t*38.+i)*W.bells[i]*.42;}
 // the clockwork turns the lens; it slows as the weight comes down
 W.turn=damp(W.turn,W.wind>0?lerp(.35,1,ss(0,.18,W.wind)):0,.8,dt);U.phi.value=(U.phi.value+W.turn*dt*.155)%(Math.PI*2);LENS.g.rotation.y=-U.phi.value;
 W.lit=damp(W.lit,W.litTo,W.litTo?1.6:7,dt);if(W.lit<.004)W.lit=0;const s=W.lit*(.10+.90*ss(0,.6,W.press))*(1-.985*W.cover);const hf=flick('H',dt)*(1-.03*Math.sin(t*19.)*Math.sin(t*7.3));W.L.H=s;O.beam.value=s;
 const set=(i,k,f)=>{c3.copy(W.base[k]).multiplyScalar(W.L[k]*f);U.K.value[i].copy(c3);};set(0,'H',hf);set(1,'T',flick('T',dt)*(1+.04*Math.sin(t*5.1)*Math.sin(t*3.3)));set(2,'B',flick('B',dt)*(.82+.12*Math.sin(t*7.1+Math.sin(t*3.1)*2.)+.06*Math.sin(t*17.)));W.L.C=damp(W.L.C,W.Cto,5,dt);set(4,'C',flick('C',dt)*(1+.06*Math.sin(t*8.3)*Math.sin(t*5.)));
 // lightning
 if(O.storm.value>.3){W.stormT-=dt;if(W.stormT<0){W.stormT=rnd(9,24)/O.storm.value;lightning(undefined,rnd(.35,1));}}const b=O.bolt.value;fl=damp(fl,0,7,dt);if(fl2>0){fl2-=dt;if(fl2<=0)fl=Math.max(fl,b.x*.9+.3);}b.x=fl*(.7+.3*Math.sin(t*90.));if(fl<.25)b.z=0;
 U.K.value[3].copy(W.base.M).multiplyScalar(W.L.M*(1-O.dawn.value)).add(c3.set(.62,.74,1.).multiplyScalar(b.x*.85)).add(c3.set(1.,.66,.46).multiplyScalar(O.dawn.value*1.15));
 const K=U.K.value;EM.gH.value.copy(K[0]).multiplyScalar(11);EM.gT.value.copy(K[1]).multiplyScalar(3.4);EM.gB.value.copy(K[4]).multiplyScalar(3.4);EM.gX.value.copy(K[2]).multiplyScalar(1.7);
 for(let i=0;i<4;i++){W.wl[i]=damp(W.wl[i],W.wlTo[i],6,dt);const f=W.wl[i]*(1+.07*Math.sin(t*(7.+i)+i));U.wl.value[i].w=f*1.05;EM['gL'+(i+1)].value.set(WC[0],WC[1],WC[2]).multiplyScalar(f*3.6);}
 // hatch down: the watch room's light stays up here, and the landing's stays down there
 const h=ss(.03,.6,W.hatch),R=U.RF.value;R[0].set(1,1,h);R[1].set(1,1,h);R[2].set(1,1,h);R[3].set(1,1,h);R[4].set(h,h,1);
 const T=2.35-4.7*W.press;W.needle.rotation.y=T;W.dial.uniforms.tune.value=W.tune;W.dial.uniforms.k.value=damp(W.dial.uniforms.k.value,W.dialOn,4,dt);W.knob.rotation.z=-W.tune*22;W.clock+=dt*W.clockSp/3600;W.hh.rotation.z=-W.clock/12*Math.PI*2;W.mh.rotation.z=-(W.clock%1)*Math.PI*2;
 eelTick(dt,t);}
