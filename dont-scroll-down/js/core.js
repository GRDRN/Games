// Don't Scroll Down: renderer, picture effects, sound, controls, the player and shared helpers.
import * as THREE from 'three';
export const $=i=>document.getElementById(i),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),hyp=Math.hypot,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const store={get(k,d){try{return JSON.parse(localStorage.getItem('dsd-'+k))??d;}catch{return d;}},set(k,v){try{localStorage.setItem('dsd-'+k,JSON.stringify(v));}catch{}}};
export const PHONE=window.__touch??matchMedia('(pointer:coarse)').matches;
export const opt=Object.assign({look:1,bright:1,vol:1,flash:true,scare:true,beam:true,wet:true},store.get('opt',{}));
export const saveOpt=()=>store.set('opt',opt);

// ---------------------------------------------------------------- picture
const cv=$('c');export const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
export const cam=new THREE.PerspectiveCamera(72,1,.06,160);
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',rt=(s,d)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:d});
const main=rt(PHONE?2:4,true),b1=rt(0,false),b2=rt(0,false),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene();quad.frustumCulled=false;qs.add(quad);
const sm=(f,u)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
const blur=sm('varying vec2 u;uniform sampler2D t;uniform vec2 d;uniform float cut,oy;vec3 S(vec2 p){return max(min(texture2D(t,p).rgb,vec3(8.))-cut,0.);}void main(){vec3 c=vec3(0.);float w=0.;for(int i=-8;i<=8;i++){float g=exp(-float(i*i)/22.);vec2 p=u+d*float(i);c+=(S(p+vec2(0.,oy))+S(p-vec2(0.,oy)))*.5*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',{t:{value:null},d:{value:new THREE.Vector2()},cut:{value:0},oy:{value:0}});
// everything the levels can do to the picture
export const FX={stat:0,lid:0,fade:1,chroma:0,grain:1,vig:1,face:0,faceTex:null,tint:new THREE.Color(1,1,1),sat:1,expo:1,poster:0,lines:0,pix:0,shake:0,flash:0,haze:0};
const out=sm(`varying vec2 u;uniform sampler2D t,b,f,hz;uniform vec3 hc;uniform vec2 hp;uniform float time,stat,lid,fade,chroma,grain,vig,face,sat,expo,poster,lines,asp,flash;uniform vec3 tint;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=u,c=u-.5;float r=dot(c,c);
 float band=stat*step(.86,h(vec2(floor(u.y*38.),floor(time*14.))));q.x+=band*(h(vec2(floor(u.y*90.),floor(time*30.)))-.5)*.14*stat;
 float ca=(chroma+stat*.6)*.012*(.3+r*3.);vec3 k=vec3(texture2D(t,q+c*ca).r,texture2D(t,q).g,texture2D(t,q-c*ca).b)+texture2D(b,q).rgb*.5;if(hc.r>0.)k+=hc*.25*(texture2D(hz,q+hp).r+texture2D(hz,q-hp).r+texture2D(hz,q+vec2(hp.x,-hp.y)).r+texture2D(hz,q+vec2(-hp.x,hp.y)).r);
 k=aces(k*expo*tint);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,sat);k*=1.-vig*smoothstep(.14,.62,r)*.7;k=pow(k,vec3(1./2.2));
 if(poster>0.){k=floor(k*poster+h(floor(gl_FragCoord.xy/3.))*.6+.2)/poster;}
 float n=h(u*vec2(711.,533.)+fract(time)*vec2(37.,91.));k+=(n-.5)*.05*grain*(1.1-l);
 if(lines>0.)k*=1.-lines*.16*step(.5,fract(gl_FragCoord.y*.25));
 if(face>0.){vec2 z=c*vec2(asp,1.)/(1.05+face*.5)+vec2(.5,.52);z.x+=(h(vec2(floor(u.y*50.),floor(time*30.)))-.5)*.05;vec3 g=texture2D(f,clamp(z,0.,1.)).rgb;g=pow(g,vec3(1./2.2));k=mix(k,g*(.75+.5*n)*step(abs(z.x-.5),.5),min(face*2.,1.));}
 k=mix(k,vec3(n*.9),clamp(stat*stat*.95,0.,.92));k+=flash;
 float e=abs(c.y)*2.+(1.-pow(abs(c.x)*2.,2.))*-.18+.18;k*=1.-smoothstep(1.-lid*1.25-.10,1.-lid*1.25+.02,e)*step(.001,lid);
 k*=1.-fade;gl_FragColor=vec4(k,1.);}`,{t:{value:null},b:{value:null},f:{value:null},hz:{value:null},hc:{value:new THREE.Color(0,0,0)},hp:{value:new THREE.Vector2()},time:{value:0},stat:{value:0},lid:{value:0},fade:{value:1},chroma:{value:0},grain:{value:1},vig:{value:1},face:{value:0},sat:{value:1},expo:{value:1},poster:{value:0},lines:{value:0},asp:{value:1},flash:{value:0},tint:{value:FX.tint}});
// haze in the flashlight beam: a few steps along each view ray through the torch's own shadow map, at quarter size, so walls stop it and trunks cut shafts in it
const hzT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false}),STEPS=PHONE?8:12;
const haze=sm(`varying vec2 u;uniform highp sampler2DShadow sh;uniform mat4 S,C;uniform vec2 fv;uniform float time;
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 l=fract(sin(a)*437.5453),h=fract(sin(a+113.)*437.5453);vec4 m=mix(l,h,f.z);return mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);}
void main(){vec3 d=(C*vec4((u*2.-1.)*fv,-1.,0.)).xyz,o=C[3].xyz;vec4 A=S*vec4(o,1.),B=S*vec4(d,0.);vec2 g=mod(floor(gl_FragCoord.xy),2.);float j=(g.x*2.+abs(g.x-g.y)*1.+.5)*.25,sum=0.,L=length(d);
 for(int i=0;i<STEPS;i++){float z=.4*pow(42.,(float(i)+j)/float(STEPS));vec4 q=A+B*z;if(q.w<=0.)continue;vec3 s=q.xyz/q.w;float r=length(s.xy-.5)*2.;if(r>1.)continue;
  float c=.13*(1.-smoothstep(.55,1.,r))+.87*exp(-r*r*19.);vec3 w=o+d*z;vec3 v=w*vec3(1.1,2.1,1.1)+vec3(time*.17,-time*.08,time*.12);float n=n3(v)*.65+n3(v*2.3+7.)*.35;n=.2+2.6*n*n;
  sum+=c*n*texture(sh,vec3(s.xy,s.z-.0006))*z*L/(.5+z*z)*exp(-z*.06);}
 gl_FragColor=vec4(sum*3.738/float(STEPS));}`.replaceAll('STEPS',STEPS),{sh:{value:null},S:{value:new THREE.Matrix4()},C:{value:cam.matrixWorld},fv:{value:new THREE.Vector2()},time:{value:0}});
let W=1,H=1,qual=store.get('q',PHONE?.8:1),slow=0,lastPix=-1;
function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,PHONE?2:1.5);R.setPixelRatio(1);const s=FX.pix?FX.pix/H:d*qual*Math.min(1,1300/Math.max(W,H)/d*(PHONE?1:1.5));
  R.setSize(Math.round(W*(FX.pix?Math.min(d,1.5):Math.max(s,Math.min(d,1)))),Math.round(H*(FX.pix?Math.min(d,1.5):Math.max(s,Math.min(d,1)))),false);main.setSize(Math.max(2,W*s|0),Math.max(2,H*s|0));
  main.texture.minFilter=main.texture.magFilter=FX.pix?THREE.NearestFilter:THREE.LinearFilter;main.texture.needsUpdate=true;main.dispose();const a=Math.max(2,main.width>>2),b=Math.max(2,main.height>>2);b1.setSize(a,b);b2.setSize(a,b);hzT.setSize(a,b);cam.aspect=W/H;cam.fov=W>H?68:80;cam.updateProjectionMatrix();lastPix=FX.pix;}
addEventListener('resize',size);size();
const HAZE=.052,pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,oc);};
// wet floors: the scene is drawn once more from below at a small size, and puddles on flat ground show it back
const rfT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),rc=new THREE.PerspectiveCamera();
export const WET={u:{rfT:{value:rfT.texture},rfM:{value:new THREE.Matrix4()},rfK:{value:0},wT:{value:0},wA:{value:new THREE.Vector4()},wM:{value:null},wS:{value:new THREE.Vector4(1,1,0,0)},wL:{value:.55}},meshes:[],
 noise:'float wh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1.,0.)),f.x),mix(wh(i+vec2(0.,1.)),wh(i+1.),f.x),f.y);}'};
// map: optional picture (white = water) laid over [x size, z size, x0, z0]; level: how much noise alone makes a puddle
export function wetSet(scene,{map=null,size=[1,1,0,0],level=.55}={}){WET.meshes=[];scene.traverse(o=>{if(o.userData.wet)WET.meshes.push(o);});blank??=(()=>{const t=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);t.needsUpdate=true;return t;})();WET.u.wM.value=map||blank;WET.u.wS.value.set(...size);WET.u.wL.value=level;}
let blank;
export function wetten(m){m.onBeforeCompile=s=>{Object.assign(s.uniforms,WET.u);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP;uniform sampler2D rfT,wM;uniform mat4 rfM;uniform float rfK,wT,wL;uniform vec4 wA,wS;'+WET.noise)
 .replace('#include <roughnessmap_fragment>',`float wq=wn(wP.xz*.42)*.6+wn(wP.xz*1.3+9.)*.28+wn(wP.xz*5.+3.)*.12+texture2D(wM,(wP.xz-wS.zw)/wS.xy).r*.55;
  float wp=smoothstep(wL,wL+.035,wq),wd=smoothstep(wL-.2,wL+.01,wq);diffuseColor.rgb*=mix(1.,.5,wd)*mix(1.,.5,wp);float roughnessFactor=mix(mix(roughness,.45,wd),.17,wp);`)
 .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=1.-wp*.72;')
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);normal=normalize(mix(normal,up,wp*.97+wd*(1.-wp)*.25));}`)
 .replace('#include <opaque_fragment>',`{vec4 rp=rfM*vec4(wP.x,0.,wP.z,1.);vec2 ru=rp.xy/rp.w;vec3 vv=normalize(cameraPosition-wP);float rd=length(cameraPosition-wP);
  vec2 rr=vec2(wn(wP.xz*7.+wT*.5),wn(wP.xz*7.+31.-wT*.43))-.5;vec2 wd2=wP.xz-wA.xy;float wl=length(wd2);float wk=sin(wl*17.-wT*10.)*exp(-wl*1.1)*wA.z;
  float rough=(1.-wp);vec2 of=rr*(.010+.05*rough)+wk*.035*wd2/max(wl,.1);of/=max(1.,rd*.22);
  vec3 rc=texture2D(rfT,ru+of,rough*3.6+.2).rgb;float fr=.13+.87*pow(1.-clamp(vv.y,0.,1.),3.);
  outgoingLight+=min(rc,vec3(6.))*fr*rfK*mix(wd*.32,1.,wp);}
  #include <opaque_fragment>`);};m.customProgramCacheKey=()=>'wet';}
const rv=new THREE.Vector3(),rq=new THREE.Vector3(),FLIP=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1);
function mirror(scene,t){const U=WET.u;U.wT.value=t%600;U.rfK.value=0;if(!WET.meshes.length||!opt.wet)return false;cam.updateMatrixWorld();cam.getWorldDirection(rv);if(Math.asin(clamp(rv.y,-1,1))>cam.fov*Math.PI/360)return false;
 U.rfK.value=1;U.wA.value.set(P.x,P.z,lerp(U.wA.value.z,Math.min(1,P.sp/2.5),.06),0);const p=cam.position;rq.copy(p).add(rv);rc.position.set(p.x,-p.y,p.z);rc.up.set(0,1,0).applyQuaternion(cam.quaternion);rc.up.y*=-1;rc.up.negate();rc.lookAt(rq.x,-rq.y,rq.z);rc.near=cam.near;rc.far=60;rc.fov=cam.fov;rc.aspect=cam.aspect;rc.updateProjectionMatrix();rc.updateMatrixWorld();
 U.rfM.value.copy(FLIP).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);const k=PHONE?3:2,w=Math.max(4,main.width/k|0),h=Math.max(4,main.height/k|0);if(rfT.width!==w||rfT.height!==h)rfT.setSize(w,h);
 const hv=hand.visible,dv=dust.visible;hand.visible=dust.visible=false;for(const m of WET.meshes)m.visible=false;R.setRenderTarget(rfT);R.render(scene,rc);for(const m of WET.meshes)m.visible=true;hand.visible=hv;dust.visible=dv;return true;}
export function draw(scene,t){if(lastPix!==FX.pix)size();const sa=R.shadowMap.autoUpdate;if(mirror(scene,t))R.shadowMap.autoUpdate=false;R.setRenderTarget(main);R.render(scene,cam);R.shadowMap.autoUpdate=false;const hs=opt.beam&&torch.parent&&torch.shadow.map?FX.haze*torch.intensity/TORCH:0;
  if(hs>.004){const h=haze.uniforms,T=Math.tan(cam.fov*Math.PI/360);h.sh.value=torch.shadow.map.depthTexture;h.S.value.copy(torch.shadow.matrix);h.fv.value.set(T*cam.aspect,T);h.time.value=t%600;pass(haze,hzT);}
  const B=blur.uniforms;B.t.value=main.texture;B.d.value.set(1.15/b1.width,0);B.cut.value=FX.pix?9:.8;B.oy.value=.27/b1.height;pass(blur,b1);B.t.value=b1.texture;B.d.value.set(0,1.15/b1.height);B.cut.value=0;B.oy.value=0;pass(blur,b2);
  const o=out.uniforms;o.t.value=main.texture;o.hz.value=hzT.texture;o.hp.value.set(.5/hzT.width,.5/hzT.height);o.hc.value.setRGB(1,.84,.6).multiplyScalar(hs>.004?hs*HAZE:0);o.b.value=b2.texture;o.f.value=FX.faceTex;o.time.value=t%97;for(const k of['stat','lid','fade','chroma','grain','vig','sat','poster','lines'])o[k].value=FX[k];o.stat.value*=opt.flash?1:.6;o.face.value=FX.faceTex?FX.face:0;o.flash.value=opt.flash?FX.flash:0;o.expo.value=FX.expo*opt.bright*1.45;o.asp.value=W/H;pass(out,null);R.shadowMap.autoUpdate=sa;}
export function pace(dt){if(FX.pix||document.hidden)return;slow=lerp(slow||dt,dt,.02);if(slow>.03&&qual>.55){qual-=.1;slow=.02;size();store.set('q',qual);}else if(slow<.0145&&qual<1&&!PHONE){qual=Math.min(1,qual+.1);slow=.02;size();}}

// ---------------------------------------------------------------- sound
export const snd=(()=>{let A=null,out,verb;const buf={},live={},wait={};
  const load=n=>wait[n]||(wait[n]=fetch('a/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>A.decodeAudioData(b)).then(b=>buf[n]=b).catch(()=>null));
  const S={get ctx(){return A;},init(){if(A){if(A.state!=='running')A.resume?.();return;}try{A=new(window.AudioContext||window.webkitAudioContext)();}catch{return;}
      out=A.createGain();out.gain.value=opt.vol;const c=A.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;out.connect(c);c.connect(A.destination);
      verb=A.createConvolver();const n=A.sampleRate*1.8|0,b=A.createBuffer(2,n,A.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2);}verb.buffer=b;S.wet=A.createGain();S.wet.gain.value=.12;verb.connect(S.wet);S.wet.connect(out);
      for(const n of['s_mouse','s_static','s_amb_room'])load(n);},
    vol(){if(out)out.gain.value=opt.vol;},mute(m){if(A)m?A.suspend():A.resume();},load:L=>A?Promise.all(L.map(load)):Promise.resolve(),dur:n=>buf[n]?.duration||0,
    // o: v volume, r rate, at [x,y,z] position, loop, id (to change or stop it later), dry
    play(n,o={}){if(!A)return null;if(!buf[n]){load(n).then(()=>{if(o.loop&&o.id&&live[o.id]==='wait'){live[o.id]=null;S.play(n,o);}else if(!o.loop)S.play(n,Object.assign({late:1},o));});if(o.id&&o.loop)live[o.id]='wait';return null;}if(o.id&&o.loop&&live[o.id]&&live[o.id]!=='wait')return live[o.id];
      const s=A.createBufferSource(),g=A.createGain();s.buffer=buf[n];s.loop=!!o.loop;s.playbackRate.value=o.r||1;g.gain.value=o.fade?0:(o.v??1);if(o.fade)g.gain.linearRampToValueAtTime(o.v??1,A.currentTime+o.fade);s.connect(g);let p=null,l=g;
      if(o.at){p=A.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=o.ref||2.2;p.rolloffFactor=o.roll||1.3;p.maxDistance=80;S.put(p,o.at);g.connect(p);l=p;}l.connect(out);if(!o.dry)l.connect(verb);
      s.start(0,o.loop&&!o.at?Math.random()*s.buffer.duration*.5:o.off||0);const h={s,g,p,n,stop(f=.25){try{g.gain.cancelScheduledValues(A.currentTime);g.gain.setValueAtTime(g.gain.value,A.currentTime);g.gain.linearRampToValueAtTime(0,A.currentTime+f);s.stop(A.currentTime+f+.05);}catch{}if(o.id&&live[o.id]===h)live[o.id]=null;},vol(v,t=.1){g.gain.setTargetAtTime(v,A.currentTime,t);},rate(r,t=.05){s.playbackRate.setTargetAtTime(r,A.currentTime,t);},at(q){if(p)S.put(p,q);}};if(o.id){if(live[o.id]&&live[o.id]!=='wait')live[o.id].stop?.();live[o.id]=h;}s.onended=()=>{if(o.id&&live[o.id]===h)live[o.id]=null;o.end?.();};return h;},
    put(p,q){const t=A.currentTime;if(p.positionX){p.positionX.setTargetAtTime(q[0],t,.03);p.positionY.setTargetAtTime(q[1],t,.03);p.positionZ.setTargetAtTime(q[2],t,.03);}else p.setPosition(...q);},
    get:id=>live[id]&&live[id]!=='wait'?live[id]:null,stop(id,f){const h=live[id];if(h==='wait')live[id]=null;else h?.stop(f);},stopAll(f=.5){for(const k in live){const h=live[k];live[k]=null;if(h&&h!=='wait')h.stop(f);}},
    ears(c){if(!A)return;const l=A.listener,e=c.matrixWorld.elements,p=[e[12],e[13],e[14]],f=[-e[8],-e[9],-e[10]],u=[e[4],e[5],e[6]];if(l.positionX){l.positionX.value=p[0];l.positionY.value=p[1];l.positionZ.value=p[2];l.forwardX.value=f[0];l.forwardY.value=f[1];l.forwardZ.value=f[2];l.upX.value=u[0];l.upY.value=u[1];l.upZ.value=u[2];}else{l.setPosition(...p);l.setOrientation(...f,...u);}},
    beat(v){if(!A)return;const t=A.currentTime;for(const[d,a]of[[0,1],[.17,.7]]){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(62,t+d);o.frequency.exponentialRampToValueAtTime(34,t+d+.12);g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(v*a,t+d+.015);g.gain.exponentialRampToValueAtTime(.0005,t+d+.17);o.connect(g);g.connect(out);o.start(t+d);o.stop(t+d+.2);}},
    blip(f=660,f2=990,d=.09,v=.12,ty='square'){if(!A)return;const t=A.currentTime;for(const[i,q]of[[0,f],[1,f2]]){const o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.value=q;g.gain.setValueAtTime(v,t+i*d);g.gain.exponentialRampToValueAtTime(.0005,t+i*d+d*1.6);o.connect(g);g.connect(out);o.start(t+i*d);o.stop(t+i*d+d*2);}}};return S;})();

// ---------------------------------------------------------------- controls
export const IN={mx:0,mz:0,run:0,eyes:0,use:0,throw:0};const K={};export const G={on:false,paused:false,touch:PHONE,t:0};
export const P={x:0,y:0,z:0,yaw:0,pitch:0,eye:1.62,sp:0,vx:0,vz:0,bob:0,step:0,r:.27,lock:0,maxWalk:2.5,maxRun:4.2,stam:1,noise:0,floor:'leaf',ground:null,light:1,kick:0,roll:0};
let locked=false;const hooks={pause:()=>{}};export const onPause=f=>hooks.pause=f;
addEventListener('keydown',e=>{if(e.target.matches?.('input,button')&&!G.on)return;K[e.code]=1;if(!G.on)return;if(!e.repeat){if(e.code==='Escape'||e.code==='KeyP')hooks.pause();if(e.code==='KeyE'||e.code==='KeyF')IN.use=1;if(e.code==='KeyQ'||e.code==='KeyG')IN.throw=1;}if(e.code==='Space')IN.eyes=1;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{K[e.code]=0;if(e.code==='Space')IN.eyes=0;});addEventListener('blur',()=>{for(const k in K)K[k]=0;IN.eyes=0;});addEventListener('contextmenu',e=>e.preventDefault());
export function grab(){if(G.touch||locked)return;try{cv.requestPointerLock?.()?.catch?.(()=>{});}catch{}}
export const release=()=>{try{document.exitPointerLock?.();}catch{}};
cv.addEventListener('mousedown',e=>{if(G.touch||!G.on||G.paused)return;if(!locked)grab();if(e.button===2)IN.eyes=1;else if(locked)IN.use=1;});addEventListener('mouseup',e=>{if(e.button===2)IN.eyes=0;});
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===cv;if(was&&!locked&&G.on&&!G.paused&&!P.lock)hooks.pause();});
addEventListener('padlook',e=>{if(G.on&&!G.paused)look(e.dx*.0023,e.dy*.002);});
addEventListener('mousemove',e=>{if(G.touch||!G.on||G.paused||!(locked||e.buttons))return;look(e.movementX*.0023,e.movementY*.002);});
function look(x,y){if(P.lock>1)return;const k=[.7,1,1.45,2][opt.look];P.yaw-=x*k;P.pitch=clamp(P.pitch-y*k,-1.35,1.35);P.looked=(P.looked||0)+Math.abs(x)+Math.abs(y);}
const T={stick:null,look:null};
function swipe(o,t){const n=performance.now(),x=t.clientX-o.x,y=t.clientY-o.y,v=hyp(x,y)/Math.max(4,n-(o.t||n-16));o.t=n;o.x=t.clientX;o.y=t.clientY;const k=1+clamp((v-.35)*.9,0,1.1);look(x*.0062*k,y*.005*k);}
addEventListener('touchstart',()=>{if(!G.touch){G.touch=true;}document.body.classList.add('touch');},{passive:true});if(PHONE)document.body.classList.add('touch');
const knob=(x,y)=>$('knob').style.transform=`translate(${x}px,${y}px)`;
cv.addEventListener('touchstart',e=>{e.preventDefault();if(!G.on)return;for(const t of e.changedTouches){if(t.clientX<innerWidth*.42&&!T.stick){const s=$('stick');s.style.left=t.clientX-60+'px';s.style.top=t.clientY-60+'px';s.classList.add('on');T.stick={id:t.identifier,x:t.clientX,y:t.clientY};}else if(!T.look)T.look={id:t.identifier,x:t.clientX,y:t.clientY};}},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(T.stick?.id===t.identifier){let x=t.clientX-T.stick.x,y=t.clientY-T.stick.y;const l=hyp(x,y),m=48;if(l>m*1.45&&y<-l*.6)IN.run=1;else if(l<m*.95||y>-l*.3)IN.run=0;$('stick').classList.toggle('run',!!IN.run);if(l>m){x*=m/l;y*=m/l;}IN.mx=x/m;IN.mz=y/m;knob(x,y);}else if(T.look?.id===t.identifier)swipe(T.look,t);}},{passive:false});
const tend=e=>{for(const t of e.changedTouches){if(T.stick?.id===t.identifier){T.stick=null;IN.mx=IN.mz=IN.run=0;$('stick').classList.remove('on','run');knob(0,0);}if(T.look?.id===t.identifier)T.look=null;}};cv.addEventListener('touchend',tend);cv.addEventListener('touchcancel',tend);
// a tap presses the button; a drag that starts on it looks around, so the thumb can land anywhere
function btn(id,down,up,holdIt){const b=$(id);let o=null;b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();G.touch=true;if(o)return;const t=e.changedTouches[0];o={id:t.identifier,x:t.clientX,y:t.clientY,x0:t.clientX,y0:t.clientY,t0:performance.now(),mv:0};b.classList.add('dn');if(holdIt)down();},{passive:false});
  b.addEventListener('touchmove',e=>{e.preventDefault();if(!o)return;for(const t of e.changedTouches)if(t.identifier===o.id){if(!o.mv&&hyp(t.clientX-o.x0,t.clientY-o.y0)>11){o.mv=1;o.x=t.clientX;o.y=t.clientY;}if(o.mv)swipe(o,t);}},{passive:false});
  const end=e=>{e.preventDefault();if(!o||![...e.changedTouches].some(t=>t.identifier===o.id))return;const q=o;o=null;b.classList.remove('dn');if(holdIt)up?.();else if(!q.mv&&e.type==='touchend')down();};b.addEventListener('touchend',end);b.addEventListener('touchcancel',end);
  b.addEventListener('mousedown',e=>{e.preventDefault();if(G.touch)return;down();if(holdIt)addEventListener('mouseup',()=>up?.(),{once:true});});}
btn('bUse',()=>IN.use=1);btn('bThrow',()=>IN.throw=1);btn('bEyes',()=>IN.eyes=1,()=>IN.eyes=0,true);
export const buttons=o=>{for(const[k,id]of[['eyes','bEyes'],['throw','bThrow']])$(id).classList.toggle('show',!!o[k]);};

// ---------------------------------------------------------------- walls the player can't cross, sight lines and path finding
export class Solid{constructor(){this.b=[];this.c=[];}
  box(x0,z0,x1,z1,low){const o={x0:Math.min(x0,x1),z0:Math.min(z0,z1),x1:Math.max(x0,x1),z1:Math.max(z0,z1),low:!!low,on:true};this.b.push(o);return o;}circ(x,z,r){const o={x,z,r};this.c.push(o);return o;}
  push(p,r){for(let k=0;k<2;k++){for(const b of this.b){if(!b.on)continue;const x=clamp(p.x,b.x0,b.x1),z=clamp(p.z,b.z0,b.z1);let dx=p.x-x,dz=p.z-z,d=hyp(dx,dz);if(d>=r)continue;if(d>1e-5){p.x=x+dx/d*r;p.z=z+dz/d*r;}else{const e=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z],m=Math.min(...e),i=e.indexOf(m);if(i===0)p.x=b.x0-r;else if(i===1)p.x=b.x1+r;else if(i===2)p.z=b.z0-r;else p.z=b.z1+r;}}
    for(const c of this.c){const dx=p.x-c.x,dz=p.z-c.z,d=hyp(dx,dz),m=r+c.r;if(d<m&&d>1e-5){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m;}}}}
  sees(ax,az,bx,bz,pad=0){const dx=bx-ax,dz=bz-az;for(const b of this.b){if(!b.on||(b.low&&!pad))continue;let t0=0,t1=1,ok=true;for(const[o,d,lo,hi]of[[ax,dx,b.x0-pad,b.x1+pad],[az,dz,b.z0-pad,b.z1+pad]]){if(Math.abs(d)<1e-7){if(o<lo||o>hi){ok=false;break;}}else{let a=(lo-o)/d,c=(hi-o)/d;if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1){ok=false;break;}}}if(ok)return false;}return true;}}
export class Nav{constructor(s,x0,z0,x1,z1,c=.4,r=.3){Object.assign(this,{s,x0,z0,c,r,w:Math.ceil((x1-x0)/c),h:Math.ceil((z1-z0)/c)});this.scan();}
  scan(){const{w,h,c,r,s}=this;this.g=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=this.x0+(i+.5)*c,z=this.z0+(j+.5)*c;for(const b of s.b)if(b.on&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r){this.g[j*w+i]=1;break;}if(!this.g[j*w+i])for(const o of s.c)if(hyp(x-o.x,z-o.z)<o.r+r){this.g[j*w+i]=1;break;}}}
  cell(x,z){const{w,h,g}=this;let i=clamp((x-this.x0)/this.c|0,0,w-1),j=clamp((z-this.z0)/this.c|0,0,h-1);if(!g[j*w+i])return j*w+i;for(let r=1;r<10;r++){let best=-1,bd=1e9;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const I=i+a,J=j+b;if(I<0||J<0||I>=w||J>=h||g[J*w+I])continue;const d=a*a+b*b;if(d<bd){bd=d;best=J*w+I;}}if(best>=0)return best;}return-1;}
  path(ax,az,bx,bz){const{w,h,g,c}=this,A=this.cell(ax,az),B=this.cell(bx,bz);if(A<0||B<0)return[];const prev=new Int32Array(w*h).fill(-2),q=[B];prev[B]=-1;for(let k=0;k<q.length&&prev[A]===-2;k++){const o=q[k],i=o%w,j=o/w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const I=i+a,J=j+b,n=J*w+I;if(I<0||J<0||I>=w||J>=h||g[n]||prev[n]!==-2)continue;if(a&&b&&(g[j*w+I]||g[J*w+i]))continue;prev[n]=o;q.push(n);}}
    if(prev[A]===-2)return[];const L=[];for(let o=A;o>=0;o=prev[o])L.push([this.x0+(o%w+.5)*c,this.z0+((o/w|0)+.5)*c]);const O=[];let k=0;while(k<L.length-1){let j=Math.min(L.length-1,k+30);while(j>k+1&&!this.s.sees(L[k][0],L[k][1],L[j][0],L[j][1],this.r*.8))j--;O.push(L[j]);k=j;}return O;}}
// moves o (x,z,yaw) along its path; returns true on arrival
export function follow(o,dt,sp){const p=o.path?.[0];if(!p)return true;const dx=p[0]-o.x,dz=p[1]-o.z,d=hyp(dx,dz),s=sp*dt;if(d<=s){o.x=p[0];o.z=p[1];o.path.shift();return!o.path.length;}o.x+=dx/d*s;o.z+=dz/d*s;turn(o,Math.atan2(dx,dz),dt*7);return false;}
export function turn(o,a,k){let d=(a-o.yaw+Math.PI)%(2*Math.PI);if(d<0)d+=2*Math.PI;o.yaw+=(d-Math.PI)*clamp(k);}

// ---------------------------------------------------------------- flashlight
export const torch=new THREE.SpotLight(0xffe9c4,13,42,.62,.6,1.0);torch.castShadow=true;torch.shadow.mapSize.setScalar(PHONE?512:1024);torch.shadow.camera.near=.25;torch.shadow.camera.far=26;torch.shadow.bias=-.002;torch.shadow.normalBias=.03;torch.shadow.radius=2.5;
{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);const g=x.createRadialGradient(128,128,0,128,128,126);for(const[a,v]of[[0,1],[.18,.98],[.3,.72],[.42,.62],[.52,.7],[.6,.42],[.78,.26],[.9,.13],[1,0]])g.addColorStop(a,`rgb(${v*255|0},${v*250|0},${v*238|0})`);x.fillStyle=g;x.fillRect(0,0,256,256);x.globalAlpha=.05;x.strokeStyle='#000';for(let i=0;i<9;i++){x.lineWidth=2+i%3*2;x.beginPath();x.ellipse(128+(i%3-1)*5,128+(i%2)*6,18+i*12,17+i*12,i,0,7);x.stroke();}torch.map=new THREE.CanvasTexture(c);}
export const near=new THREE.PointLight(0xffe2bd,1.5,9,1.5),TORCH=17;const tq=new THREE.Quaternion(),tv=new THREE.Vector3();
export const hand=new THREE.Group();
// everything held sits very close to the lamp at your eyes, so its light is turned down, less so toward the lens
const held=(m,edit)=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float gz;').replace('#include <begin_vertex>','#include <begin_vertex>\ngz=(modelViewMatrix*vec4(position,1.)).z;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float gz;').replace('#include <opaque_fragment>','outgoingLight*=mix(.030,.062,smoothstep(-.30,-.50,gz));\n#include <opaque_fragment>'.replace('smoothstep(-.30,-.50,gz)','(1.-smoothstep(-.50,-.28,gz))'));edit?.(s);};m.customProgramCacheKey=()=>'held'+(edit?1:0);return m;};
{const g=new THREE.Group();const kc=document.createElement('canvas');kc.width=kc.height=32;{const x=kc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,32,32);x.strokeStyle='#000';x.lineWidth=5;for(const q of[-32,0,32]){x.beginPath();x.moveTo(q,0);x.lineTo(q+32,32);x.moveTo(q+32,0);x.lineTo(q,32);x.stroke();}}const kt=new THREE.CanvasTexture(kc);kt.wrapS=kt.wrapT=THREE.RepeatWrapping;kt.repeat.set(26,18);kt.anisotropy=4;
 const S=o=>held(new THREE.MeshStandardMaterial(o)),bl=S({color:0x53565c,roughness:.42,metalness:.35}),kn=S({color:0x5c5f66,roughness:.5,metalness:.35,bumpMap:kt,bumpScale:1.2,map:kt}),st=S({color:0x9a9a98,roughness:.3,metalness:1}),C=(a,b,l,z,m=bl)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(a,b,l,32).rotateX(-Math.PI/2),m);q.position.z=z;g.add(q);return q;};
 C(.0165,.0165,.075,-.0675);C(.0168,.0168,.085,.0125,kn);C(.0172,.0172,.012,.061);C(.0150,.0172,.004,.069,S({color:0x17181b,roughness:.7}));C(.0265,.0172,.034,-.122);for(const z of[-.108,-.114,-.120])C(.0172+(-z-.105)*.27+.0008,.0172+(-z-.105)*.27+.0002,.0022,z,bl);C(.0275,.0272,.030,-.154);C(.0290,.0290,.007,-.172,st);C(.025,.025,.002,-.1762,new THREE.MeshBasicMaterial({color:0xfff2d0}));
 {const b=new THREE.Mesh(new THREE.CylinderGeometry(.0055,.006,.004,16),S({color:0x5a1512,roughness:.6}));b.position.set(0,.0175,-.088);g.add(b);}
 const fl=new THREE.PointLight(0xffd9ae,.05,.8,1.6);fl.position.set(-.05,.12,.06);g.add(fl);g.position.set(.245,-.2,-.36);g.rotation.set(.04,.06,0);hand.add(g);
 const T=(f,c)=>{const t=new THREE.TextureLoader().load('a/'+f);if(c)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
 fetch('a/hand.json').then(r=>r.json()).then(o=>{const d=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer);},geo=o=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(d(o.p,Int16Array),v=>v/1e4),3));q.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(d(o.n,Int8Array),v=>v/127),3));q.setAttribute('uv',new THREE.BufferAttribute(d(o.u,Uint16Array),2,true));if(o.c){const c=d(o.c,Uint8Array),a=new Float32Array(c.length*3);for(let i=0;i<a.length;i++)a[i]=c[i/3|0]/255*1.2;q.setAttribute('color',new THREE.BufferAttribute(a,3));}q.setIndex(new THREE.BufferAttribute(d(o.i,Uint16Array),1));return q;};
  const n=T('hand_n.webp'),skin=new THREE.MeshStandardMaterial({map:T('hand_c.webp',1),normalMap:n,roughness:1,color:0xe8e6ee});held(skin,s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=texture2D(normalMap,vNormalMapUv).b;').replace('#include <normal_fragment_maps>','vec3 mapN;mapN.xy=texture2D(normalMap,vNormalMapUv).xy*2.-1.;mapN.xy*=normalScale;mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));normal=normalize(tbn*mapN);');});
  const ct=T('t_cloth.webp',1),cn=T('t_cloth_n.webp');for(const t of[ct,cn]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);}
  g.add(new THREE.Mesh(geo(o.hand),skin),new THREE.Mesh(geo(o.sleeve),S({map:ct,normalMap:cn,vertexColors:true,color:new THREE.Color(1.1,.36,.27),roughness:.95})));}).catch(()=>{});}
// dust: one batch of soft specks in a box that wraps around you, lit only inside the beam
const DUST=2,DN=PHONE?260:520,DB=4.4;
export const dust=(()=>{const g=new THREE.BufferGeometry(),r=seeded(77),a=new Float32Array(DN*3),b=new Float32Array(DN);for(let i=0;i<DN;i++){a[i*3]=r()*DB;a[i*3+1]=r()*DB;a[i*3+2]=r()*DB;b[i]=r();}g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('s',new THREE.BufferAttribute(b,1));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{o:{value:new THREE.Vector3()},lp:{value:new THREE.Vector3()},ld:{value:new THREE.Vector3()},time:{value:0},px:{value:400},k:{value:0}},
  vertexShader:`attribute float s;uniform vec3 o,lp,ld;uniform float time,px,k;varying float a;void main(){float t=time*(.5+s);vec3 p=position+vec3(sin(t*.31+s*40.)*.35+time*.035,sin(t*.23+s*71.)*.22-time*.02*(s+.3),cos(t*.27+s*23.)*.35);p=o+mod(p-o,${DB.toFixed(1)})-${(DB/2).toFixed(2)};vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
   vec3 l=p-lp;float d=length(l),c=dot(l/d,ld),z=-v.z;float b=smoothstep(.83,.95,c)*(.35+.65*smoothstep(.95,.995,c))/(.6+d*d*.35)*smoothstep(.45,.9,z)*(1.-smoothstep(1.5,2.2,length(p-o)));
   float w=(.005+.013*s*s*s)*px/max(z,.1);gl_PointSize=clamp(w,1.8,12.);b*=min(1.,w*w/2.56)*min(1.,81./(w*w)+.25);a=b*k*(.7+.3*sin(time*(.6+s)+s*90.));if(a<.002)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:'varying float a;void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.)discard;gl_FragColor=vec4(vec3(1.,.9,.72)*a*(1.-r)*(1.-r),0.);}'});
 const q=new THREE.Points(g,m);q.frustumCulled=false;q.renderOrder=5;return q;})();
export function rig(scene){scene.add(torch,torch.target,near,hand,dust);tq.copy(cam.quaternion);}
function torchUp(dt,on){tq.slerp(cam.quaternion,1-Math.exp(-11*dt));tv.set(.2,-.17,-.12).applyQuaternion(cam.quaternion);torch.position.copy(cam.position).add(tv);tv.set(-.02,.0,-6).applyQuaternion(tq);torch.target.position.copy(cam.position).add(tv);torch.intensity=TORCH*P.light*on;near.position.copy(cam.position);near.intensity=1.5*Math.max(.3,P.light);hand.position.copy(cam.position);hand.quaternion.copy(cam.quaternion).slerp(tq,.35);hand.visible=P.light>0&&!P.noHand;const D=dust.material.uniforms;dust.visible=opt.beam&&FX.haze>0&&torch.intensity>.2;D.lp.value.copy(torch.position);D.ld.value.copy(torch.target.position).sub(torch.position).normalize();D.o.value.set(0,0,-2.3).applyQuaternion(cam.quaternion).add(cam.position);D.time.value=G.t%3600;D.px.value=main.height/Math.tan(cam.fov*Math.PI/360)/2;D.k.value=torch.intensity/TORCH*DUST;hand.rotateX(Math.sin(P.bob)*.006*Math.min(1,P.sp));hand.translateX(-clamp((1.35-cam.aspect)*.17,0,.14));hand.translateY(Math.abs(Math.cos(P.bob))*.008*Math.min(1,P.sp));}

// ---------------------------------------------------------------- the player
let beatT=0;export const fear={v:0,want:0};
export function move(dt,S){
  let mx=IN.mx+(window.PAD?.x||0)+(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),mz=IN.mz+(window.PAD?.y||0)+(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0),l=hyp(mx,mz);if(l>1){mx/=l;mz/=l;l=1;}
  if(P.lock||P.still){mx=mz=l=0;}const key=K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight,slowK=(K.KeyC||K.ControlLeft)&&key;let run=(IN.run||K.ShiftLeft||K.ShiftRight)&&l>.6&&P.stam>.02&&!P.tired;
  P.stam=clamp(P.stam+dt*(run?-.16:l<.1?.22:.13));if(P.stam<=.02)P.tired=1;if(P.stam>.3)P.tired=0;
  const curve=l<.55?l*.72:l,sp=run?P.maxRun:P.maxWalk*(slowK?.4:curve),s=Math.sin(P.yaw),c=Math.cos(P.yaw),n=l||1,wx=(mx*c+mz*s)/n*sp*(l?1:0),wz=(-mx*s+mz*c)/n*sp*(l?1:0);
  P.vx=damp(P.vx,wx,10,dt);P.vz=damp(P.vz,wz,10,dt);const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;S?.push(P,P.r);if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;}P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.run=run;
  P.step+=P.sp*dt;P.bob+=P.sp*dt*3.6;const stride=run?1.05:.78;if(P.step>stride&&P.sp>.3){P.step=0;foot(P.sp);}
  P.y=P.ground?P.ground(P.x,P.z):0;}
function foot(sp){const f=P.wet?.()?'splash':P.floor,v=clamp(.10+sp*.11,.06,.6);if(f==='splash')snd.play('s_splash',{v:v*.9,r:rnd(.85,1.15)});else if(f==='chip')snd.blip(150,120,.03,.03);else snd.play(`s_st_${f}${Math.random()<.5?1:2}`,{v:v*({leaf:.8,wood:1,conc:.9,dirt:.9}[f]||1),r:rnd(.85,1.12)});P.onStep?.(sp,f==='splash');}
export function eyes(dt){ // camera from the player
  const b=Math.min(1,P.sp/2.5),k=FX.shake;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob)*.018*b,P.y+P.eye+Math.abs(Math.cos(P.bob))*.03*b-.015*b+Math.sin(G.t*1.3)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob)*.018*b);
  cam.rotation.set(P.pitch+(k?rnd(-k,k)*.05:0),P.yaw+(k?rnd(-k,k)*.05:0),P.roll+Math.sin(P.bob)*.0035*b+(k?rnd(-k,k)*.04:0),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,5,dt);torchUp(dt,1);snd.ears(cam);
  fear.v=damp(fear.v,fear.want,2.5,dt);beatT-=dt;if(fear.v>.12&&beatT<0){snd.beat(fear.v*.55);beatT=lerp(1.15,.42,fear.v);}snd.get('dread')?.vol(.05+fear.v*.5,.5);}
const v3=new THREE.Vector3(),fr=new THREE.Vector3();
// how near the middle of the view a point is: 1 dead centre, 0 side, negative behind
export function facing(x,y,z){v3.set(x,y,z).sub(cam.position);const d=v3.length();cam.getWorldDirection(fr);return v3.dot(fr)/Math.max(d,.001);}
export function inView(x,y,z){v3.set(x,y,z).project(cam);return Math.abs(v3.x)<1.05&&Math.abs(v3.y)<1.15&&v3.z<1&&facing(x,y,z)>0;}

// ---------------------------------------------------------------- words on screen
let sayT=0,hintT=0;export const say=(s,t=4)=>{const e=$('say');e.textContent=s;e.classList.toggle('on',!!s);sayT=t;};export const goal=s=>{$('goal').textContent=s||'';};
export const count=(n,of,label)=>{$('count').innerHTML='';if(of){for(let i=0;i<of;i++){const d=document.createElement('i');if(i<n)d.className='f';$('count').append(d);}const b=document.createElement('b');b.textContent=label;$('count').append(b);}};
export const use=(s)=>{const e=$('bUse');e.classList.toggle('show',!!s);if(s){$('useT').textContent=s;$('prompt').textContent=s;}$('prompt').classList.toggle('on',!!s&&!G.touch);};
export function words(dt){if(sayT>0&&(sayT-=dt)<=0)$('say').classList.remove('on');}
export const sleep=ms=>new Promise(r=>{let t=ms/1000;const f=d=>{t-=d;if(t<=0){ticks.delete(f);r();}};ticks.add(f);});export const ticks=new Set();
