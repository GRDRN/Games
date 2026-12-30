// Put It Back: where everything loose sits, the doors, water, mirrors, window, candles, lamp levels.
import {THREE,scene,U,EM,LOOSE,mirror,setRoom,dynMat,TX,FX,cam,torch,STAT,captureEnv} from './gfx.js';
import {clamp,lerp,damp,rnd,ss,PHONE} from './util.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// hinge position, angle shut, angle open
export const DOORS={bath:{o:'door',p:[-.055,.004,2.692],a:Math.PI/2,b:Math.PI*.985,room:['bath','hall']},bed:{o:'door2',p:[1.755,.004,3.541],a:Math.PI/2,b:.06,room:['bed','hall']},front:{o:'front',p:[1.290,.004,6.035],a:Math.PI,b:Math.PI*.56,room:['hall','hall']},
 wardL:{o:'wardL',p:[5.012,.128,3.535],a:Math.PI,b:Math.PI*.40,room:['bed','bed']},wardR:{o:'wardR',p:[4.088,.128,3.535],a:Math.PI,b:Math.PI*1.58,room:['bed','bed']},cab:{o:'cab',p:[-.820,1.60,2.800],a:Math.PI,b:Math.PI*.36,room:['bath','bath']}};
export const HOME={photo:[[1.02,.778,.27],-.28],brush:[[1.98,.752,1.06],1.9],music:[[2.80,.557,.44],.12],locket:[[-1.24,.186,.95],.6],shoe:[[4.62,.140,3.84],.5]},ORDER=['photo','brush','music','locket','shoe'],ROOMOF={photo:'hall',brush:'bed',music:'bed',locket:'bath',shoe:'bed',key:'bath',plug:'bath'};
// where each thing lands in the crate
export const CRATE={photo:[[1.10,.075,5.44],.2,-1.45],brush:[[1.36,.05,5.24],1.7,0],music:[[1.40,.04,5.43],.25,0],locket:[[1.22,.045,5.26],.4,0],shoe:[[1.13,.045,5.22],2.4,0]};
export const W={doors:{},water:1,items:{},lid:1,candles:0,L:{H:1,T:1,B:1,M:1,C:0},base:{H:V(1.0,.66,.36).multiplyScalar(1.9),T:V(.92,1.,.86).multiplyScalar(1.15),B:V(1,.60,.30).multiplyScalar(2.2),M:V(.42,.62,1).multiplyScalar(.55),C:V(1,.50,.18).multiplyScalar(2.6)},red:0,dawn:{value:0}};
export const itemObj=k=>LOOSE[k];
export function place(k,a,ry=0,rx=0){const o=LOOSE[k];o.position.set(...a);o.rotation.set(rx,ry,0,'YXZ');}
export function build(){
 for(const k in DOORS){const d=DOORS[k],o=LOOSE[d.o];o.position.set(...d.p);W.doors[k]={...d,o,v:0,to:0,sp:2.2,vel:0};setRoom(o,d.room[0]);scene.add(o);}
 for(const k of['photo','brush','music','mlid','dancer','locket','shoe','key','plug','list','note'])scene.add(LOOSE[k]);
 const m=LOOSE.music;m.add(LOOSE.mlid,LOOSE.dancer);LOOSE.mlid.position.set(0,.064,-.068);LOOSE.dancer.position.set(.058,.032,0);
 for(const k in HOME)place(k,...HOME[k]);for(const k in ROOMOF)setRoom(LOOSE[k],ROOMOF[k]);
 place('key',[-1.13,1.345,2.875],.5);place('plug',[-.72,.186,.95],0);LOOSE.list.visible=LOOSE.note.visible=false;
 // water in the bath
 const g=new THREE.PlaneGeometry(1,1,1,1).rotateX(-Math.PI/2);const wm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;out vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`precision highp float;uniform samplerCube env;uniform vec3 b0,b1,bc,cameraPosition,K[5],tP,tD;uniform float time,envK,tI,st,op;uniform sampler2D grunge;in vec3 p;out vec4 o;
  void main(){vec2 c=(p.xz-vec2(-1.27,.93))/vec2(.62,.265);float e=pow(pow(abs(c.x),3.)+pow(abs(c.y),3.),.3333);if(e>1.02)discard;vec2 a=p.xz;float k=.004+.05*st;vec2 n=vec2(sin(a.x*31.+time*1.7+sin(a.y*17.+time))+sin(a.y*43.-time*2.1),cos(a.y*37.-time*1.3)+sin(a.x*23.+a.y*29.+time*1.9))*k;float d=length(a-vec2(-.78,.93));n+=normalize(a-vec2(-.78,.93)+1e-4)*sin(d*60.-time*7.)*.03*exp(-d*7.)*(1.-smoothstep(3.,4.,mod(time,4.)));
  vec3 N=normalize(vec3(n.x,1.,n.y)),v=normalize(cameraPosition-p),r=reflect(-v,N),i=1./(abs(r)+1e-4)*sign(r),m=max((b0-p)*i,(b1-p)*i);float t=min(min(m.x,m.y),m.z);vec3 q=p+r*t-bc;q.x=-q.x;float f=.03+.97*pow(1.-max(dot(N,v),0.),5.);vec3 col=textureLod(env,q,1.2).rgb*envK*f*1.3;vec3 L=normalize(tP-p),h=normalize(L+v);col+=vec3(1.,.9,.74)*tI*pow(max(dot(N,h),0.),500.)*3.*smoothstep(.88,.97,dot(-L,tD));L=normalize(vec3(-1.05,1.955,2.8)-p);h=normalize(L+v);col+=K[1]*pow(max(dot(N,h),0.),700.)*14.;float sc=smoothstep(.62,.8,texture(grunge,a*1.3+time*.004).a+smoothstep(.8,1.,e)*.35);col+=vec3(.012,.012,.008)*sc*(K[1]+tI*.03);o=vec4(col,op*(.965+.03*sc));}`,
  uniforms:{...U,env:null,b0:null,b1:null,bc:null,st:{value:0},op:{value:1}}});Object.assign(wm.uniforms,STAT.find(s=>s.userData.r==='bath').material.uniforms&&(({env,b0,b1,bc})=>({env,b0,b1,bc}))(STAT.find(s=>s.userData.r==='bath').material.uniforms));
 W.waterM=new THREE.Mesh(g,wm);W.waterM.scale.set(1.3,1,.6);W.waterM.position.set(-1.27,.5,.93);W.waterM.frustumCulled=false;W.waterM.userData.nosh=1;scene.add(W.waterM);
 // mirrors
 const c=mirror(new THREE.PlaneGeometry(.388,.55),'bath',{fog:.35});c.position.set(.23,0,.0025);W.doors.cab.o.add(c);W.mirB=c;
 const sh=new THREE.CircleGeometry(1,48);sh.scale(.302,.387,1);const v=mirror(sh,'bed',{fog:.05});v.position.set(1.862,1.20,1.18);v.rotation.y=Math.PI/2;scene.add(v);W.mirV=v;
 // the night outside both windows: a wet street far below, one lamp, rain on the glass
 const nm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec2 uv;out vec2 u;out vec3 p;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',uniforms:{time:U.time,cameraPosition:{value:V(0,0,0)},K:U.K,dawn:W.dawn},fragmentShader:`precision highp float;uniform vec3 cameraPosition,K[5];uniform float time,dawn;in vec2 u;in vec3 p;out vec4 o;float h(vec2 a){return fract(sin(dot(a,vec2(41.3,289.1)))*43758.5);}
  vec2 drop(vec2 q,float s){q*=vec2(s,s*.32);vec2 i=floor(q);q.y+=time*(.10+.22*h(vec2(i.x,3.)))+h(vec2(i.x,1.))*9.;i=floor(q);vec2 f=fract(q)-.5;f.x+=(h(i)-.5)*.6;float r=.05+.09*h(i+7.);float d=length(f*vec2(1.,.55));float on=step(.80,h(i+11.));float tr=smoothstep(.055,.0,abs(f.x))*smoothstep(-.1,.5,f.y)*.25*on;return vec2(smoothstep(r,r*.3,d)*on+tr,f.y);}
  float bk(vec2 q,vec2 c,float r){return smoothstep(r,r*.82,length(q-c));}
  void main(){vec3 d=normalize(p-cameraPosition);vec2 dr=drop(u,17.);vec2 d2=drop(u+.37,34.);float w=dr.x+d2.x*.6;vec2 q=vec2(d.z,d.y)*vec2(1.,1.)+vec2(0.,dr.y*w*.25+d2.y*d2.x*.1);vec3 c=mix(vec3(.010,.016,.028),vec3(.022,.032,.048),smoothstep(-.3,.6,q.y));float sk=smoothstep(.0,.03,q.y-.05-.13*step(.5,h(vec2(floor(q.x*5.),2.)))-.05*h(vec2(floor(q.x*11.),5.)));c*=mix(.30,1.,sk);c+=vec3(1.,.62,.28)*(bk(q,vec2(-.35,-.02),.05)*.10+bk(q,vec2(.10,-.10),.035)*.05)+vec3(.7,.8,1.)*bk(q,vec2(-.12,-.20),.03)*.03;c+=w*vec3(.022,.027,.034);c=mix(c,vec3(.55,.60,.66)*(.5+.6*smoothstep(-.3,.5,q.y))*(.65+.35*sk),dawn);o=vec4(c,1.);}`});
 const w1=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.3),nm);w1.position.set(5.56,1.45,1.9);w1.rotation.y=-Math.PI/2;const w2=new THREE.Mesh(new THREE.PlaneGeometry(.7,.75),nm);w2.position.set(-2.46,1.715,1.55);w2.rotation.y=Math.PI/2;for(const w of[w1,w2]){w.userData.nosh=1;scene.add(w);}
 // a smooth glass globe over the coarse one
 {const pr=[[0,-.4115],[.05,-.409],[.105,-.376],[.1335,-.32],[.126,-.268],[.086,-.234],[.053,-.2225],[.0505,-.200]].map(q=>new THREE.Vector3(q[0]*1.012,q[1],0)),c=new THREE.CatmullRomCurve3(pr,false,'centripetal').getPoints(40).map(q=>new THREE.Vector2(Math.max(0,q.x),q.y-.0012));const g=new THREE.LatheGeometry(c,56),n=g.attributes.position.count,a=new Uint8Array(n*4).fill(200);for(let i=0;i<n;i++)a[i*4+3]=45;g.setAttribute('color',new THREE.BufferAttribute(a,4,true));const m=dynMat('plain','hall',{wear:0,emit:EM.gH}),o=new THREE.Mesh(g,m);o.position.set(.85,2.592,3.3);o.userData.nosh=1;scene.add(o);}
 // candle flames
 const fg=new THREE.PlaneGeometry(.022,.052);fg.translate(0,.024,0);const fm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:U.time,k:{value:0}},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec2 uv;in mat4 instanceMatrix;out vec2 u;out float s;void main(){u=uv;vec4 c=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);s=c.x*91.+c.z*47.;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));gl_Position=projectionMatrix*viewMatrix*vec4(c.xyz+r*position.x+vec3(0.,position.y,0.),1.);}',fragmentShader:'precision highp float;uniform float time,k;in vec2 u;in float s;out vec4 o;void main(){vec2 p=vec2((u.x-.5)*2.,u.y);p.x+=sin(time*7.+s+p.y*3.)*.18*p.y+sin(time*17.+s*2.)*.06*p.y;float w=.62*pow(max(p.y,0.),.45)*pow(max(1.-p.y,0.),.75)*1.7;float d=abs(p.x)/max(w,.001);float a=smoothstep(1.,.35,d)*smoothstep(0.,.06,p.y);vec3 c=mix(vec3(5.,1.6,.25),vec3(7.,4.6,1.8),smoothstep(1.,.0,d))*smoothstep(.0,.28,p.y)+vec3(.05,.18,.9)*smoothstep(.25,.0,p.y);o=vec4(c*a*k,a*k);}'});
 W.flames=new THREE.InstancedMesh(fg,fm,7);W.flames.frustumCulled=false;W.flames.userData={noenv:1,nosh:1};scene.add(W.flames);W.fm=fm;[[4.945,.515],[4.953,.567],[4.98,.485],[4.985,.595],[5.032,.495],[5.035,.585],[5.055,.54]].forEach((q,i)=>W.flames.setMatrixAt(i,new THREE.Matrix4().makeTranslation(q[0],.905,q[1])));
}
export const doorOf=k=>W.doors[k];
export function setDoor(k,v,sp=2.2){const d=W.doors[k];d.to=v;d.sp=sp;}
export const FL={H:0,T:0,B:0};// extra flicker for each lamp, 0 none .. 1 dying
const st={H:1,T:1,B:1};let ft={H:0,T:0,B:0};
export function flick(k,dt,t){const f=FL[k];if(f<=0)return st[k]=damp(st[k],1,20,dt);ft[k]-=dt;if(ft[k]<=0){const d=Math.random()<.22+f*.55;st[k+'g']=d?rnd(.05,.6)*(1.1-f*.6):rnd(.85,1.08);ft[k]=d?rnd(.03,.14):rnd(.05,1.6*(1.15-f));}return st[k]=damp(st[k],st[k+'g']??1,45,dt);}
const c3=V(0,0,0);
export function tick(dt,t){
 for(const k in W.doors){const d=W.doors[k];if(d.v!==d.to){const s=Math.sign(d.to-d.v),e=Math.min(1,.25+4*Math.min(Math.abs(d.to-d.v),1));d.v+=s*d.sp*e*dt;if((d.to-d.v)*s<=0)d.v=d.to;d.moved=1;}d.o.rotation.y=lerp(d.a,d.b,d.v);}
 const L=W.L,B=W.base,red=W.red;const set=(i,k,f)=>{c3.copy(B[k]).multiplyScalar((k==='C'?1:L[k])*f);if(red>0&&i<3){const l=(c3.x+c3.y+c3.z)/3;c3.lerp(V(l*2.0,l*.10,l*.06),red);}U.K.value[i].copy(c3);};
 set(0,'H',flick('H',dt,t));set(1,'T',flick('T',dt,t));set(2,'B',flick('B',dt,t));set(3,'M',1);const cf=.86+.09*Math.sin(t*11.3)+.05*Math.sin(t*23.7+1);set(4,'C',W.candles*cf);
 EM.gH.value.copy(U.K.value[0]).multiplyScalar(2.2);EM.gT.value.copy(U.K.value[1]).multiplyScalar(4);EM.shade.value.copy(U.K.value[2]).multiplyScalar(1.15);EM.gB.value.set(.02,.02,.018).multiplyScalar(U.K.value[2].x+.1);EM.gX.value.copy(EM.gB.value);
 // doors hold the light back
 const b=ss(.02,.55,W.doors.bath.v),d=ss(.02,.55,W.doors.bed.v),R=U.RF.value;R[0].set(1,b,d);R[1].set(b,1,b*d);R[2].set(d,b*d,1);R[3].set(Math.max(b,d),1,1);R[4].set(d,b*d,1);
 W.fm.uniforms.k.value=W.candles;W.flames.visible=W.candles>.01;
 W.waterM.position.y=lerp(.205,.505,W.water);W.waterM.visible=W.water>.02;W.waterM.material.uniforms.op.value=ss(0,.12,W.water);W.waterM.material.uniforms.st.value=damp(W.waterM.material.uniforms.st.value,W.waterStir||0,3,dt);
 LOOSE.mlid.rotation.x=lerp(0,-1.85,1-W.lid);LOOSE.dancer.rotation.y+=dt*(1-W.lid)*1.6;LOOSE.dancer.visible=W.lid<.95;LOOSE.dancer.position.y=lerp(.004,.032,1-W.lid);
}
