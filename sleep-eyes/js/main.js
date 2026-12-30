import * as T from '../lib/three.module.js';
import {loadDoll,Doll,MARK,geos} from './doll.js';
import {booth,lampU} from './booth.js';
import {Shift,TUNE,lb,RIGHT} from './sim.js';
import {nextHint,hintToggle} from './nexthint.js';import * as A from './snd.js';const S=A.S;
const $=s=>document.querySelector(s),phone=matchMedia('(pointer:coarse)').matches,V=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},R=Math.random;
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem('seyes-'+k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem('seyes-'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('seyes-'+k)}catch{}}};
const opt=Object.assign({fx:.9,mu:.6,on:true,look:1,br:1,gfx:phone?1:2},store.get('opt',{}));
// ---------- picture
const cvs=$('#c'),rn=new T.WebGLRenderer({canvas:cvs,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.__manual});rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFShadowMap;rn.toneMapping=T.NoToneMapping;rn.shadowMap.autoUpdate=true;
const sc=new T.Scene();sc.background=new T.Color(0,0,0);const cam=new T.PerspectiveCamera(46,1,.03,12);sc.add(cam);
let rt,b1,b2;const fs=new T.Mesh(new T.PlaneGeometry(2,2)),fsS=new T.Scene(),fsC=new T.OrthographicCamera(-1,1,1,-1,0,1);fsS.add(fs);fs.frustumCulled=false;
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mB=new T.ShaderMaterial({uniforms:{t:{value:null},d:{value:new T.Vector2()},k:{value:0}},vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float k;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);vec3 q=texture2D(t,v+d*float(i)).rgb;if(k>.5)q=min(max(q-.9,0.),vec3(6.));c+=q*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',depthTest:false});
const mP=new T.ShaderMaterial({uniforms:{t:{value:null},b:{value:null},lid:{value:0},T:{value:0},ex:{value:1.45},pulse:{value:0},asp:{value:1},fade:{value:0}},vertexShader:vs,depthTest:false,fragmentShader:`varying vec2 v;uniform sampler2D t,b;uniform float lid,T,ex,pulse,asp,fade;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 c=v-.5;vec3 q;float ca=.0012*dot(c,c)*4.;q.r=texture2D(t,v+c*ca).r;q.g=texture2D(t,v).g;q.b=texture2D(t,v-c*ca).b;q+=texture2D(b,v).rgb*.16;q*=ex;float vg=dot(c*vec2(1.,.92),c*vec2(1.,.92));q*=1.-vg*(1.05+pulse*1.6);
 q=aces(q*.92);float l=dot(q,vec3(.3,.6,.1));q=mix(vec3(l),q,.90);q=mix(q,q*vec3(.93,1.0,1.03),1.-smoothstep(0.,.35,l));q=pow(q,vec3(1./2.2));q+=(h(v*vec2(913.,717.)+fract(T)*61.)-.5)*.030*(1.-l*.6);
 // two weighted lids, meeting low
 float x=c.x*c.x*.5;float up=1.12-lid*.80+x*(lid*.5)-.12*(1.-lid),lo=-.12+lid*.44-x*lid*.5;float o=smoothstep(up+.03,up-.05,v.y)*smoothstep(lo-.03,lo+.05,v.y);if(lid>.985)o=0.;q*=mix(1.,o,step(.001,lid));q*=1.-fade;gl_FragColor=vec4(q,1.);}`});
let Q=opt.gfx;const br_=()=>mP.uniforms.ex.value=1.45*opt.br;
function size(){const w=innerWidth,h=innerHeight,pr=Math.min(devicePixelRatio||1,[1,1.4,2][Q]);rn.setPixelRatio(pr);rn.setSize(w,h,false);const W=Math.round(w*pr),H=Math.round(h*pr);for(const q of[rt,b1,b2])q&&q.dispose();rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:Q?4:0});const o={type:T.HalfFloatType,depthBuffer:false};b1=new T.WebGLRenderTarget(W>>2,H>>2,o);b2=new T.WebGLRenderTarget(W>>2,H>>2,o);cam.aspect=w/h;cam.updateProjectionMatrix();mP.uniforms.asp.value=w/h}
function draw(){selfieDraw();rn.setRenderTarget(rt);rn.render(sc,cam);const p=(m,o)=>{fs.material=m;rn.setRenderTarget(o);rn.render(fsS,fsC)};mB.uniforms.t.value=rt.texture;mB.uniforms.k.value=1;mB.uniforms.d.value.set(1.6/b1.width,0);p(mB,b1);mB.uniforms.t.value=b1.texture;mB.uniforms.k.value=0;mB.uniforms.d.value.set(0,1.6/b1.height);p(mB,b2);mP.uniforms.t.value=rt.texture;mP.uniforms.b.value=b2.texture;p(mP,null)}
const TL=new T.TextureLoader(),tex=(n,srgb)=>new Promise((k,e)=>TL.load('a/'+n+'.webp',t=>{t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=phone?4:8;k(t)},null,e));
// ---------- world
let B,L,LX,envOn,envOff,tools={},spot,fl,cd,book=0;
const lampPos=V(0,0,0),G={state:'menu',t:0,yaw:0,pitch:-.2,lookY:0,lookP:-.2,lamp:1,lampS:1,press:1,q:[],busy:0,focus:null,fz:0,lay:0,lidF:0,cx:0,cy:0,dollYaw:0,dollPitch:0,dy:0,dp:0,ph:'',n:0,moves:[],ev:null,hint:-1,clock:0,seenBack:0,flick:0,done:{},idle:0,win:0,winS:0};
const car=new T.Group(),piv=new T.Group(),PY=.30;sc.add(car);car.add(piv);piv.position.y=PY;
const after=(s,f)=>G.q.push([G.t+s,f]);
const move=(len,f,end)=>G.moves.push({t:0,len,f,end});
function setLamp(){sc.environment=G.lamp?envOn:envOff}
async function load(){
 LX=await(await fetch('a/lines.json')).json();await loadDoll(tex);B=await booth(sc,tex,phone);B.setList(LX.equip);lampPos.fromArray(B.at.lamp);
 spot=new T.SpotLight(0xffd3a0,4.3,5,.92,.55,1.7);spot.position.copy(lampPos);spot.target.position.set(.02,.12,.03);spot.castShadow=true;const s=spot.shadow;s.mapSize.set(Q>1?2048:1024,Q>1?2048:1024);s.camera.near=.12;s.camera.far=3;s.bias=-.0009;s.normalBias=.012;s.radius=2.4;sc.add(spot,spot.target);
 fl=new T.PointLight(0xff6a20,0,3,1.6);fl.position.set(0,.45,-1.15);sc.add(fl);
 car.add(B.d.stand);B.d.stand.position.set(0,0,0);
 // hand tools
 const br=new T.MeshStandardMaterial({color:0xb98b45,metalness:.95,roughness:.30}),bk=new T.MeshStandardMaterial({color:0x0c0a09,roughness:.45}),lt=(p,m)=>{const o=new T.Mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),40),m);o.castShadow=true;return o};
 const h=tools.horn=new T.Group();const bell=lt([[.001,.030],[.008,.030],[.010,.022],[.016,.012],[.034,.004],[.037,0],[.034,-.002],[.030,.003],[.001,.004]],br);bell.rotation.x=Math.PI/2;bell.position.z=0;h.add(bell);const cr=new T.CatmullRomCurve3([V(0,0,.028),V(0,.004,.10),V(.05,-.06,.22),V(.16,-.24,.36),V(.26,-.5,.62)]);const tb=new T.Mesh(new T.TubeGeometry(cr,40,.0065,10),bk);tb.castShadow=true;h.add(tb);
 const m=tools.mirror=new T.Group();const rim=lt([[.001,-.006],[.050,-.006],[.057,0],[.053,.006],[.048,.003]],br);rim.rotation.x=Math.PI/2;m.add(rim);const gl=new T.Mesh(new T.CircleGeometry(.049,40),new T.MeshStandardMaterial({color:0xdfe6ea,metalness:1,roughness:.04,envMapIntensity:1.6}));gl.position.z=.0035;m.add(gl);tools.fog=new T.Mesh(new T.CircleGeometry(.049,40),new T.ShaderMaterial({transparent:true,uniforms:{f:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float f;void main(){vec2 p=(v-.5)*2.;float d=length(p*vec2(1.,1.25)+vec2(0.,.12));float a=f*(1.-smoothstep(f*.6,f*1.05+.05,d));gl_FragColor=vec4(vec3(.42,.43,.44),a*.92);}'}));tools.fog.position.z=.0048;m.add(tools.fog);
 tools.glass=gl;tools.gm=gl.material;tools.mm=null;const hd=lt([[.001,-.17],[.008,-.166],[.010,-.14],[.006,-.10],[.0085,-.072],[.006,-.054]],br);m.add(hd);for(const k of['horn','mirror']){tools[k].visible=false;sc.add(tools[k])}
 // your own hand, for the end
 const a=tools.arm=new T.Group(),bis=new T.MeshPhysicalMaterial({vertexColors:true,color:new T.Color().setRGB(.86,.60,.49),roughness:.42,clearcoat:.35,clearcoatRoughness:.3});for(const k of['arm_l','finger_l']){const o=new T.Mesh(geos()[k],bis);o.position.fromArray(MARK.hand).negate();a.add(o)}a.visible=false;cam.add(a);
 size();const pm=new T.PMREMGenerator(rn);car.visible=false;for(const on of[0,1]){lampU.value=on;spot.intensity=on?4.3:0;B.bulb.emissiveIntensity=on*14;B.fglow.emissiveIntensity=2.2;B.fback.emissiveIntensity=3;const e=pm.fromScene(sc,.02,.05,12,{size:phone?128:256,position:V(0,.42,.12)}).texture;on?envOn=e:envOff=e}car.visible=true;setLamp()}
// ---------- text
let capT=0;const cap=(s,cls='',len)=>{const c=$('#cap');c.textContent=s;c.className='on '+cls;capT=G.t+(len||Math.max(2.6,s.length*.062))};
let callQ=null;
function call(id,then,k=0){const L_=LX.calls[id];S.ring();after(1.25,()=>S.ring());let i=-1;callQ=id;after(2.6,()=>{S.pick();G.horn=1;const step=()=>{i++;if(i>=L_.length){S.pick();G.horn=0;callQ=null;then&&then();return}const s=L_[i];cap(s,'phone',Math.max(2.5,s.length*.068));if(s=='...')S.breath();else S.talk(s,k);if(id=='c0'&&i==2)G.lightTest=1;after(Math.max(2.5,s.length*.068)+.15,step)};step()})}
function paper(list,i=0,hand){G.paper=1;const sh=()=>{const p=list[i];$('#ptext').innerHTML='';const h=document.createElement('h3'),b=document.createElement('p');h.textContent=p[0];b.textContent=p[1];if(hand)b.className='hand';$('#ptext').append(h,b);$('#pprev').hidden=$('#pnext').hidden=list.length<2;$('#pprev').disabled=!i;$('#pnext').disabled=i>=list.length-1};$('#pprev').onclick=()=>{i--;book=i;S.paper();sh()};$('#pnext').onclick=()=>{i++;book=i;S.paper();sh()};sh();$('#paper').hidden=false;S.paper()}
$('#pclose').onclick=()=>{$('#paper').hidden=true;G.paper=0;S.paper()};
const W1={black:'black',brown:'brown',blonde:'blonde',red:'red',cream:'cream',blue:'blue',green:'green',gray:'gray'},DN={red:'red, sprigged',cream:'cream, sprigged',blue:'blue, dotted',green:'green plaid'};
function ticket(d){const t=$('#ticket');t.innerHTML='';const b=document.createElement('b');t.append(b);const L_=d.last?LX.last.ticket.slice():['Hair: '+W1[d.ticket.hair],'Eyes: '+d.ticket.eyes,'Dress: '+DN[d.ticket.dress],'Weight: '+lb(d.ticket.oz)];b.textContent=d.last?L_.pop():'No. '+d.ticket.no;L_.forEach(s=>{const q=document.createElement('div');q.textContent=s;t.append(q)});const u=document.createElement('u');t.append(u);t.className='away';void t.offsetWidth;t.className='';$('#scale').textContent=d.last?'On the scale: 0 lb 0 oz':'On the scale: '+lb(d.oz)}
const UI=(on)=>{for(const b of document.querySelectorAll('#tools button,#stamps button'))b.disabled=!on;if(!on)for(const b of document.querySelectorAll('.hint'))b.classList.remove('hint')};
// ---------- the shift
const hints=()=>{if(G.hint<0)return;const s=['t0','t1','t2','t3','t4','t5'][G.hint],b={2:'listen',3:'lay',4:'cord'}[G.hint];document.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'));if(b)$(`[data-t=${b}]`).classList.add('hint');if(G.hint==5)$('[data-s=pass]').classList.add('hint');cap(LX.x[s],'',9)};
const step=n=>{if(G.hint==n){G.hint=n+1;if(G.hint>5)G.hint=-1;else after(n>=2?2.2:.6,hints)}};
function begin(run){A.start();$('#menu').hidden=true;$('#hud').hidden=false;$('#end').hidden=true;$('#end').classList.remove('on');const sd=run?run.seed:(Math.random()*1e9|0);cd=new Shift(sd);if(run){cd.i=run.i-1;cd.marks=run.marks;cd.kept=run.kept;cd.burned=run.burned;cd.press=run.press;cd.log=run.log||[];cd.desk=!!run.desk}
 if(G.kin){G.kin.forEach(d=>{sc.remove(d.g);d.dispose()});G.kin=null}clearDoll();Object.assign(G,{state:'play',ph:'idle',q:[],moves:[],yaw:0,pitch:-.2,lookY:0,lookP:-.2,focus:null,fz:0,lay:0,lidF:0,lamp:1,busy:0,ev:null,back:0,cx:0,cy:0,cz:0,horn:0,fade:0,hint:-1,win:0,paper:0,evAt:run?99:0,ev1:null,late:0,oddT:G.t+70,testN:0});mP.uniforms.fade.value=0;$('#paper').hidden=true;callQ=null;setLamp();B.sh.forEach((q,i)=>{q.vis=i<12;q.look=0;q.head=0;q.x=0});B.sh[12].p[0]=.72;B.shelf();car.position.set(-2.4,0,0);UI(false);$('#stamps [data-s=keep]').hidden=true;$('#ticket').className='away';$('#scale').textContent='';G.clock=(cd.i+1)/10*6;relabel(false);$('#stamps').style.visibility='';
 if(run)after(.8,next);else{G.lidF=1;move(2.2,k=>G.lidF=1-sm(k));after(1.2,()=>call('c0',next));}}
const save=()=>store.set('run',{seed:cd.seed,i:cd.i,marks:cd.marks,kept:cd.kept,burned:cd.burned,press:cd.press,log:cd.log,desk:cd.desk});
function clearDoll(){if(G.doll){piv.remove(G.doll.g);G.doll.dispose();G.doll=null}}
function relabel(last){const n=last?['Listen','Mirror','Lean back','Glove off']:['Listen','Mirror','Lay down','Pull cord'];document.querySelectorAll('#tools button').forEach((b,i)=>{b.lastChild.textContent=n[i];b.classList.remove('done')})}
function belt(on){G.belt=on;A.motorOn(on)}
function next(){if(G.state!='play')return;if(cd.press<TUNE.stop){if(!G.stuck){G.stuck=1;call('press')}after(1,next);return}G.stuck=0;const d=cd.next();save();G.done={};G.dollYaw=G.dollPitch=G.dy=G.dp=0;G.lay=0;G.focus=null;relabel(!d);
 if(!d)return last();
 clearDoll();G.doll=new Doll({...d,note:d.note&&LX.notes[d.note]});G.doll.g.position.y=-PY+.024;piv.add(G.doll.g);B.d.stand.visible=true;G.ph='arrive';belt(1);S.flap();G.read=0;
 move(3.1,k=>{car.position.set(-2.4+2.4*(1-Math.pow(1-k,2.2)),0,0);piv.rotation.z=Math.sin(k*40)*.008*(1-k)},()=>{belt(0);piv.rotation.z=0;S.clink(.12);G.ph='inspect';G.t0=G.t;G.turnAt=G.t+9;ticket(d);UI(true);$('#stamps [data-s=keep]').hidden=!cd.desk;if(cd.i==0&&!store.get('tut',0)){G.hint=0;after(.8,hints)}events()})}
// ---- things nobody scripted for you
function events(){const i=cd.i;if(i==4||i==7)after(9+R()*8,()=>bells(i==7?(G.ev1==12?13:R()<.5?12:13):(R()<.5?12:13)));if(i==3||i==6)after(6+R()*14,()=>{if(G.state=='play'){G.win=1;S.click();after(16+R()*8,()=>G.win=0)}})}
function bells(n){if(G.state!='play'||G.ev)return;G.ev1=n;S.bell(2);G.ev={n,t:G.t,seen:0,dark:0};A.mood.v=.6;const x=B.sh[12];x.vis=n==13;x.look=1;x.p[0]=[-.96,-.48,.48,.96][R()*4|0];x.p[2]=B.at.shelfZ+.08;B.shelf(cam.position);if(n==13)S.swell()}
function endEv(ok){const e=G.ev;G.ev=null;A.mood.v=0;B.sh[12].vis=false;B.shelf();if(e.n==13&&ok){S.bell(1);cap(LX.ev.safe)}else if(e.n==13){cd.marks++;save();cap(LX.ev.looked,'',5);B.sh.forEach((q,i)=>{q.look=1});B.shelf(cam.position);S.clink(.3);if(cd.fired)after(3,()=>finish('replaced'));else after(5,()=>call('bad'+cd.marks))}}
const POOL=[()=>{if(callQ)return;call('breath',null,1)},()=>{B.sh.forEach(q=>{q.head=(R()-.5)*.2;q.look=1});if(!behind())B.shelf(cam.position)},()=>{G.stir=1;S.flap()},()=>S.knock(2),()=>{B.sh.forEach((q,i)=>q.head=i==(G.n++%12)?.9*(i%2?1:-1):0);if(!behind())B.shelf(cam.position)},()=>{G.flick=1.2},()=>S.breath()];
const behind=()=>Math.cos(G.yaw)<-.2;
function verdict(v){if(G.ph!='inspect'||G.busy)return;if(cd.press<TUNE.stop){cap(LX.x.belt);S.squeak();return}
 if(cd.last)return choose(v);
 const d=cd.doll,ok=cd.stamp(v);store.set('tut',1);G.hint=-1;UI(false);G.ph='leave';G.focus=null;G.lay=0;G.dy=0;G.dp=0;const st=$('#ticket u');st.textContent={pass:'PASS',repair:'REPAIR',burn:'BURN',keep:''}[v];st.classList.add('on');S.stamp();const si={pass:0,repair:1,burn:2}[v];if(si!=null)move(.5,k=>{const s=B.d['stamp'+si];s.position.y=Math.abs(Math.sin(k*Math.PI*2))*.05*(k<.5?1.6:.5)},()=>B.d['stamp'+si].position.y=0);
 const Y=G.dollYaw,P0=G.dollPitch;move(.6,k=>{const e=1-sm(k);G.dollYaw=Math.atan2(Math.sin(Y),Math.cos(Y))*e;G.dollPitch=P0*e});
 after(.7,()=>$('#ticket').classList.add('away'));const out=()=>{clearDoll();belt(0);car.position.set(-2.4,0,0);aftercall(ok)};
 if(v=='pass'||v=='repair')after(.8,()=>{belt(v=='pass'?1:-1);const s=v=='pass'?1:-1;move(2.6,k=>car.position.x=s*2.5*k*k,out);after(1.7,()=>S.flap())});
 if(v=='burn')after(.8,()=>{S.door();A.fireOn(1);if(d.kind=='awake')G.stare=1;move(1.1,k=>G.fd=sm(k),()=>{belt(-1);S.whoosh();move(d.kind=='awake'?3.4:2.4,k=>{car.position.z=-1.55*k*k*(3-2*k)},()=>{car.visible=false;move(.45,k=>G.fd=1-k*k,()=>{G.fd=0;S.shut();A.fireOn(0);car.visible=true;G.stare=0;out();if(d.kind=='awake')after(1.6,()=>{S.knock(3);cap(LX.x.burnknock)})})})})});
 if(v=='keep')after(.4,()=>{move(1.9,k=>{const e=sm(k);car.position.set(0,.16*Math.sin(k*Math.PI)-(k>.5?(k-.5)*2.2:0),1.02*Math.min(1,e*1.6))},()=>{cap(LX.keepdone);S.clink(.2);out()})})}
function aftercall(ok){save();const i=cd.i,go=()=>{G.clock=(i+1)/10*6;after(.6,next)};if(cd.fired){after(1.6,()=>finish('replaced'));return}
 const c={0:'c1',2:'c2',4:'c3',8:'c4'}[i];const main=()=>c?call(c,go):go();if(!ok)after(1.2,()=>call('bad'+Math.min(2,cd.marks),main));else after(c?1.5:.6,main)}
// ---- the last ticket
function last(){G.ph='arrive';B.d.stand.visible=true;belt(1);S.flap();move(3.4,k=>car.position.set(-2.4+2.4*(1-Math.pow(1-k,2.2)),0,0),()=>{belt(0);G.ph='inspect';ticket({last:1});cap(LX.last.arrive,'',4.5);after(4.6,()=>cap(LX.last.ask,'',4));$('#stamps').style.visibility='hidden';for(const b of document.querySelectorAll('#tools button'))b.disabled=false;G.testN=0;A.mood.v=1})}
// the glass, at the end, shows who is holding it
function selfie(on){if(!on){tools.glass.material=tools.gm;if(selfie.d){selfie.d.dispose();selfie.d=null}return}
 if(!selfie.s){selfie.s=new T.Scene();selfie.s.background=new T.Color(.012,.010,.008);selfie.s.environmentIntensity=.5;selfie.c=new T.PerspectiveCamera(30,1,.05,3);selfie.rt=new T.WebGLRenderTarget(384,384,{type:T.HalfFloatType,samples:Q?4:0});const k=new T.PointLight(0xffd3a0,.32,3,1.8);k.position.set(.32,.72,.45);selfie.s.add(k);tools.mm=new T.MeshBasicMaterial({map:selfie.rt.texture,color:new T.Color(.8,.84,.86)});const u=tools.glass.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));u.needsUpdate=true}
 selfie.s.environment=envOn;selfie.d=new Doll({hair:'brown',eyes:'gray',dress:'cream',style:'C',no:'0009'});selfie.s.add(selfie.d.g);tools.glass.material=tools.mm}
function selfieDraw(){const d=selfie.d;if(!d||!tools.mirror.visible)return;const c=selfie.c;c.position.set(.035+Math.sin(G.t*.8)*.012,.455+Math.sin(G.t*1.1)*.004,.40);c.lookAt(0,.447,0);d.h.rotation.y=Math.sin(G.t*.8)*.05;d.eyesTo(.033,0,null);rn.setRenderTarget(selfie.rt);rn.render(selfie.s,c)}
function selfTest(t){if(G.busy||G.done[t]&&t!='lay')return;G.busy=1;G.focus=null;const end=(s,w)=>after(w,()=>{cap(s,'',6);G.busy=0;if(!G.done[t]){G.done[t]=1;G.testN++;$(`#tools [data-t=${t}]`).classList.add('done');if(G.testN>=2){after(3.5,()=>{$('#stamps').style.visibility='';for(const b of document.querySelectorAll('#stamps button'))b.disabled=false;const k=$('#stamps [data-s=keep]');k.hidden=!cd.canLeave;if(cd.canLeave&&!G.told){G.told=1;after(2.5,()=>cap(LX.x.desk,'',5))}})}else after(5.5,()=>{if(G.testN<2)cap(LX.x.more)})}});
 const hold=(o,a,b,len)=>{o.visible=true;cam.add(o);move(len,k=>{const e=sm(Math.min(1,k*5))*sm(Math.min(1,(1-k)*5));o.position.lerpVectors(a,b,e)},()=>{o.visible=false;sc.add(o)})};
 if(t=='listen'){tools.horn.rotation.set(.9,Math.PI,0);hold(tools.horn,V(.12,-.6,-.4),V(.02,-.20,-.42),4.6);if(cd.heart)[.8,1.8,2.7,3.4,3.9].forEach(x=>after(x,()=>{S.beat(1);G.pulse=1}));else for(const x of[.9,2.4])after(x,()=>S.dust());end(cd.heart?LX.last.listen_beat:LX.last.listen_none,3.9)}
 if(t=='mirror'){selfie(1);after(5.6,()=>selfie(0));tools.mirror.rotation.set(0,0,.12);tools.fog.material.uniforms.f.value=0;hold(tools.mirror,V(-.1,-.5,-.34),V(-.02,-.015,-.30),4.8);if(cd.heart)[.9,2.6].forEach(x=>after(x,()=>{S.breath();move(1.5,k=>tools.fog.material.uniforms.f.value=Math.sin(k*Math.PI)*.95)}));end(cd.heart?LX.last.mirror_beat:LX.last.mirror_none,3.9)}
 if(t=='lay'){const p=G.lookP;move(1.6,k=>G.lookP=p+(1.42-p)*sm(k));after(3.4,()=>move(1.5,k=>G.lookP=1.42+(-.16-1.42)*sm(k)));end(LX.last.lay,2)}
 if(t=='cord'){const a=tools.arm;a.scale.setScalar(1.55);a.rotation.set(-1.9,.5,-2.3);S.paper();after(.8,()=>S.clink(.35));a.visible=true;move(6.2,k=>{const e=sm(Math.min(1,k*5))*sm(Math.min(1,(1-k)*6));a.position.set(.10-.10*e,-.42+.38*e,-.36);a.rotation.y=.5+Math.sin(k*3)*.8},()=>a.visible=false);end(LX.last.glove,2.2)}}
function choose(v){UI(false);G.ph='end';S.stamp();const st=$('#ticket u');st.textContent={pass:'PASS',repair:'REPAIR',burn:'BURN',keep:''}[v];st.classList.add('on');finish({pass:'passed',repair:'repaired',burn:'burned',keep:'kept'}[v])}
function finish(e){if(G.state=='end')return;G.state='end';G.ph='end';store.del('run');G.focus=null;G.lay=0;$('#hud').hidden=true;$('#paper').hidden=true;G.paper=0;const P0=cam.position.clone();G.ride=P0.clone();G.rideL=V(0,.2,0);
 const show=(w)=>after(w,()=>{G.fadeT=1;move(1.2,k=>mP.uniforms.fade.value=k);A.motorOn(0);A.fireOn(0);after(1.3,()=>{const en=new Set(store.get('ends',[]));en.add(e);store.set('ends',[...en]);$('#et').textContent=LX.ends[e][0];$('#eb').textContent=LX.ends[e][1];const g=cd.log.filter(x=>x.ok).length;$('#es').textContent=`${g} of ${cd.log.length} dolls judged right. ${cd.burned} burned awake, ${cd.kept} kept. Endings found: ${en.size} of 5.`;$('#end').hidden=false;void $('#end').offsetWidth;$('#end').classList.add('on')})});
 if(e=='passed'){belt(1);after(.6,()=>{move(4,k=>{G.ride.set(P0.x+2.6*k*k,P0.y-.18*sm(k*2),P0.z*(1-sm(k*1.8)));G.rideL.set(G.ride.x+.9,.33,.02+(1-sm(k*2))*-.4)});after(3,()=>S.flap());show(3.4)})}
 if(e=='replaced'){G.lamp=0;setLamp();S.click();after(1.2,()=>{belt(-1);move(4,k=>{G.ride.set(P0.x-2.6*k*k,P0.y-.18*sm(k*2),P0.z*(1-sm(k*1.8)));G.rideL.set(G.ride.x+.3,.4,-1)});show(3.6);after(3,()=>S.flap())})}
 if(e=='burned'){S.door();A.fireOn(1);car.visible=false;move(1.2,k=>G.fd=sm(k),()=>{S.whoosh();move(4.2,k=>{G.ride.set(0,P0.y+(.40-P0.y)*sm(k*1.3),P0.z-2.55*k*k);G.rideL.set(0,.37,-3)},()=>{});show(3.1)})}
 if(e=='repaired'){move(2.4,k=>G.lidF=sm(k),()=>S.lids());after(2.6,()=>S.dust());show(3.4)}
 if(e=='kept'){G.kin=[[-.20,.62,.42,'blonde','blue','red','B'],[.23,.58,-.45,'red','green','blue','A'],[.02,.42,.02,'black','brown','cream','C']].map(([x,z,ry,hair,eyes,dress,style])=>{const d=new Doll({hair,eyes,dress,style,no:'0000'});d.g.position.set(x,-.98,z);d.g.rotation.y=ry;sc.add(d.g);return d});S.ring();after(1.8,()=>S.ring());G.lamp=0;setLamp();move(3.6,k=>{const q=sm(k);G.ride.set(P0.x,P0.y-1.15*q,P0.z+.1*q);G.rideL.set(0,.2-.86*q,.2)});after(3.6,()=>S.ring());show(4.2)}}
// ---------- tools
const tw=(p)=>p.clone().applyMatrix4(G.doll.g.matrixWorld);
function tool(t){if(t=='book'){paper(LX.book,book);return}if(t=='menu')return pause();if(t=='lamp')return lampSw();if(G.ph!='inspect')return;if(cd.last)return selfTest(t);if(G.busy)return;const d=cd.doll,D=G.doll,bt=$(`#tools [data-t=${t}]`);G.busy=1;const fin=(s,w,q)=>after(w,()=>{cap(s);G.busy=0;bt.classList.add('done');step({listen:2,lay:3,cord:4}[t]??9)});
 const face=()=>{const Y=G.dollYaw,P0=G.dollPitch,n=Math.atan2(Math.sin(Y),Math.cos(Y));G.dy=G.dp=0;move(.45,k=>{G.dollYaw=n*(1-sm(k));G.dollPitch=P0*(1-sm(k))})};
 if(t=='listen'){G.lay=0;face();G.focus={p:V(MARK.chest[0],MARK.chest[1]+.03,MARK.chest[2]),d:.50};const o=tools.horn;o.visible=true;o.rotation.set(0,0,0);move(5,k=>{const e=sm(k*5)*sm((1-k)*5),c=tw(V(-.02,MARK.chest[1]+.018,MARK.chest[2]+.016));o.position.set(c.x+.25*(1-e),c.y-.35*(1-e),c.z+.18*(1-e))},()=>o.visible=false);
  if(d.flaw=='heart')[1.1,2.1,2.9,3.5,4].forEach(x=>after(x,()=>{S.beat(1);G.pulse=1}));else for(const x of[1.2,2.7])after(x,()=>S.dust());fin(d.flaw=='heart'?LX.tools.listen_awake:LX.tools.listen_ok,4.1)}
 if(t=='mirror'){G.lay=0;face();G.focus={p:V(0,MARK.eye[1]-.022,MARK.eye[2]),d:.46};const o=tools.mirror,f=tools.fog.material.uniforms.f;f.value=0;o.visible=true;o.rotation.set(-.35,.55,.5);move(5,k=>{const e=sm(k*5)*sm((1-k)*5),c=tw(V(.062,MARK.eye[1]-.062,MARK.eye[2]+.075));o.position.set(c.x+.3*(1-e),c.y-.3*(1-e),c.z+.12*(1-e))},()=>o.visible=false);
  if(d.flaw=='breath')[1.1,2.8].forEach(x=>after(x,()=>{S.breath();move(1.5,k=>f.value=Math.sin(k*Math.PI)*.95)}));fin(d.flaw=='breath'?LX.tools.mirror_awake:LX.tools.mirror_ok,4.1)}
 if(t=='lay'){G.focus=null;const on=!G.lay;G.lay=on?1:0;const Y=G.dollYaw,P0=G.dollPitch,n=Math.atan2(Math.sin(Y),Math.cos(Y)),P1=on?1.5:0;G.dy=G.dp=0;move(.9,k=>{G.dollYaw=n*(1-sm(k));G.dollPitch=P0+(P1-P0)*sm(k)});bt.lastChild.textContent=on?'Stand up':'Lay down';if(on){if(d.flaw!='open')after(.75,()=>S.lids());fin(d.flaw=='open'?LX.tools.lay_awake:d.flaw=='stuck'?LX.tools.lay_stuck:LX.tools.lay_ok,1.7)}else after(.9,()=>{S.clink(.12);G.busy=0;S.lids()})}
 if(t=='cord'){G.lay=0;$('[data-t=lay]').lastChild.textContent='Lay down';G.focus={p:V(0,MARK.cord[1],0),d:.72};const Y=G.dollYaw,n=Math.atan2(Math.sin(Y),Math.cos(Y)),P0=G.dollPitch;G.dy=G.dp=0;move(.5,k=>{G.dollYaw=n+(Math.PI*.80-n)*sm(k);G.dollPitch=P0*(1-sm(k))});after(.6,()=>{S.cord();move(.9,k=>D.cord.position.z=-.055*Math.sin(Math.min(1,k*1.25)*Math.PI)*1)});after(1.5,()=>{move(.6,k=>{G.dollYaw=Math.PI*.80*(1-sm(k))});G.focus={p:V(0,MARK.eye[1]-.02,MARK.eye[2]),d:.55}});
  const s=LX.voice.odd[(cd.i*7+cd.seed)%5];after(2.3,()=>{if(d.flaw=='mute')S.mute();else if(d.flaw=='voice'){S.odd(s);G.pulse=.6}else S.mama()});after(2.35,()=>{cap(d.flaw=='mute'?LX.voice.none:d.flaw=='voice'?'“'+s+'”':'“'+LX.voice.ok+'”')});after(3.1,()=>{G.busy=0;bt.classList.add('done');step(4)})}}
function lampSw(){G.lamp=G.lamp?0:1;S.click();setLamp();if(!G.lamp&&G.ev&&G.ev.n==13)cap(LX.ev.lampout)}
// ---------- hands on the screen
const ray=new T.Raycaster(),prox=[];
function px(name,g,p){const o=new T.Mesh(g,new T.MeshBasicMaterial());o.visible=false;o.name=name;o.position.fromArray(p);sc.add(o);o.updateMatrixWorld();prox.push(o);return o}
const sph=r=>new T.SphereGeometry(r,10,8);let dp=[];
function proxies(){const a=B.at;px('phone',sph(.2),a.phone);px('lamp',sph(.17),a.lamp);px('wheel',new T.CylinderGeometry(.24,.24,.12,16).rotateZ(Math.PI/2),a.wheel);px('drawer',new T.BoxGeometry(.6,.2,.06),[0,-.155,.88]);px('cup',sph(.09),[a.cup[0],.03,a.cup[2]]);px('list',new T.BoxGeometry(.05,.4,.32),a.list);px('win',new T.BoxGeometry(1.05,.5,.03),[0,1.27,-.95]);
 const q=(g,p,n)=>{const o=new T.Mesh(g,new T.MeshBasicMaterial({visible:false}));o.position.set(p[0],p[1]-PY+.024,p[2]);o.name=n;piv.add(o);dp.push(o)};q(sph(.085),[0,MARK.eye[1]+.02,0],'head');q(new T.CylinderGeometry(.07,.09,.13,14),[0,.32,.0],'body');q(new T.CylinderGeometry(.09,.16,.17,16),[0,.185,.01],'skirt');q(new T.BoxGeometry(.16,.12,.13),[0,.05,.02],'feet');for(const s of[1,-1])q(new T.BoxGeometry(.06,.16,.10),[s*MARK.hand[0],.21,MARK.hand[2]*.6],'hand')}
const pt=(e)=>new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
const hit=(e,list)=>{ray.setFromCamera(pt(e),cam);return ray.intersectObjects(list,false)[0]};
const pts=new Map();let pinch=0;
cvs.addEventListener('pointerdown',e=>{if(G.state!='play'||G.paper)return;try{cvs.setPointerCapture(e.pointerId)}catch{}const D=G.ph=='inspect'&&!cd.last&&hit(e,dp),o=hit(e,prox);const near=D&&(!o||D.distance<o.distance);pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp,mode:near||(D&&G.focus)?'doll':o&&o.object.name=='wheel'?'wheel':'look',D:near?D:null,o:near?null:o});if(o&&!near&&o.object.name=='wheel')G.pump=1;if(pts.size==2){const[a,b]=[...pts.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);for(const q of pts.values())q.mode='pinch'}});
cvs.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;const u=3.4/Math.max(420,Math.min(innerWidth,innerHeight*1.6));
 if(p.mode=='doll'&&!G.busy){G.dy=dx*u*1.15;G.dp=-dy*u*.9*-1;G.dollYaw+=dx*u*1.15;G.dollPitch=cl(G.dollPitch-dy*u*.95,-.5,.8);if(Math.abs(p.x-p.x0)>40)step(0);if(Math.cos(G.dollYaw)<-.6)step(1)}
 if(p.mode=='look'&&Math.hypot(p.x-p.x0,p.y-p.y0)>6){const f=1+Math.min(1.4,Math.hypot(dx,dy)/26);G.lookY-=dx*u*.62*opt.look*f;G.lookP=cl(G.lookP-dy*u*.5*opt.look*f,-1.05,1.42);if(!G.busy)G.focus=null}
 if(p.mode=='pinch'&&pts.size==2){const[a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(d>pinch*1.18){if(!G.focus&&G.doll)G.focus={p:V(0,MARK.eye[1]-.02,.05),d:.5};pinch=d}else if(d<pinch*.82){G.focus=null;pinch=d}}});
const up=e=>{const p=pts.get(e.pointerId);if(!p)return;pts.delete(e.pointerId);if(p.mode=='wheel')G.pump=0;if(!pts.size)G.pump=0;const tap=e.type=='pointerup'&&p.mode!='pinch'&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<9&&e.timeStamp-p.t<600;if(tap)poke(p)};
cvs.addEventListener('pointerup',up);cvs.addEventListener('pointercancel',up);cvs.addEventListener('lostpointercapture',up);cvs.addEventListener('contextmenu',e=>e.preventDefault());
cvs.addEventListener('wheel',e=>{if(G.state!='play'||!G.doll||G.busy)return;if(e.deltaY<0&&!G.focus){const D=hit(e,dp);if(D)zoom(D)}else if(e.deltaY>0)G.focus=null},{passive:true});
const zoom=D=>{const p=G.doll.g.worldToLocal(D.point.clone());G.focus={p,d:D.object.name=='head'?.40:.36,n:D.object.name}};
function poke(p){if(p.D&&G.doll&&!G.busy){const l=G.doll.g.worldToLocal(p.D.point.clone());if(G.doll.s.note&&!G.read&&Math.hypot(l.x-MARK.pocket[0],l.y-MARK.pocket[1])<.055&&l.z>0&&G.dollPitch<1){G.read=1;G.doll.note.visible=false;const n=cd.doll.note;if(n=='n2'){cd.desk=true;$('#stamps [data-s=keep]').hidden=false}paper([LX.notes[n]],0,true);return}if(G.focus)G.focus=null;else zoom(p.D);return}
 if(G.focus&&!G.busy){G.focus=null;return}if(!p.o)return;const n=p.o.object.name;if(n=='lamp')lampSw();if(n=='cup'){cap(LX.x.tea);S.clink(.2)}if(n=='wheel')cap(LX.x.wheel);if(n=='list')paper([LX.equip]);if(n=='drawer'){S.drawer();move(.5,k=>B.d.drawer.position.z=.20*sm(k),()=>paper([LX.notes.n0],0,true));after(2.5,()=>move(.6,k=>B.d.drawer.position.z=.20*(1-sm(k))))}if(n=='win'&&G.win)cap(LX.x.win)}
for(const b of document.querySelectorAll('[data-t]'))b.addEventListener('pointerdown',e=>{e.preventDefault();if(!b.disabled)tool(b.dataset.t)});
for(const b of document.querySelectorAll('[data-s]'))b.addEventListener('click',()=>{if(!b.disabled)verdict(b.dataset.s)});
for(const b of document.querySelectorAll('[data-t],[data-s]'))b.addEventListener('click',e=>{if(e.detail===0&&!b.disabled)b.dataset.t?tool(b.dataset.t):verdict(b.dataset.s)});
$('#ticket').addEventListener('pointerdown',()=>$('#ticket').classList.toggle('big'));
const keys={};addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();keys[k]=1;if(k=='escape'){if(G.paper)$('#pclose').click();else if(G.state=='play')pause();else if(G.state=='pause')$('#go').click();return}if(G.state!='play'||G.paper)return;const m={1:'listen',2:'mirror',3:'lay',4:'cord',h:'book',l:'lamp'}[k];if(m){const b=$(`[data-t=${m}]`);if(!b.disabled)tool(m)}});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
// ---------- menu
function menu(){const run=store.get('run',null),p=G.state=='pause';$('#mt').textContent=LX.title;$('#ms').textContent=p?'The belt is waiting.':LX.sub;$('#note').textContent=p?'':LX.sound+'. Drag to look, drag a doll to turn her.';$('#go').textContent=p?'Back to work':run?'Continue the shift':LX.start;$('#again').hidden=!(p||run);const en=store.get('ends',[]);$('#ends').textContent=en.length?`Endings found: ${en.length} of 5`:'';$('#mute').textContent=opt.on?'Sound on':'Sound off';$('#gfx').textContent='Graphics: '+['low','medium','high'][Q];$('#vfx').value=opt.fx;$('#vmu').value=opt.mu;$('#vbr').value=opt.br;br_();$('#vlk').value=opt.look;$('#menu').hidden=false;$('#hud').hidden=true}
function pause(){if(G.state!='play')return;G.state='pause';A.pause(true);menu()}
$('#go').onclick=()=>{if(G.state=='pause'){G.state='play';$('#menu').hidden=true;$('#hud').hidden=false;A.pause(false);last_=0;return}begin(store.get('run',null))};$('#again').onclick=()=>{store.del('run');A.pause(false);begin()};$('#eagain').onclick=()=>{$('#end').hidden=true;$('#end').classList.remove('on');begin()};
const so=()=>{Object.assign(A.vol,{fx:opt.fx,mu:opt.mu,on:opt.on});A.set();store.set('opt',opt)};
$('#vfx').oninput=e=>{opt.fx=+e.target.value;so()};$('#vbr').oninput=e=>{opt.br=+e.target.value;so();br_();if(G.state!='play')draw()};$('#vmu').oninput=e=>{opt.mu=+e.target.value;so()};$('#vlk').oninput=e=>{opt.look=+e.target.value;so()};$('#mute').onclick=()=>{opt.on=!opt.on;so();$('#mute').textContent=opt.on?'Sound on':'Sound off'};$('#gfx').onclick=()=>{Q=opt.gfx=(Q+2)%3;so();size();$('#gfx').textContent='Graphics: '+['low','medium','high'][Q]};
addEventListener('resize',()=>rt&&size());document.addEventListener('visibilitychange',()=>{if(document.hidden){pts.clear();G.pump=0;if(G.state=='play')pause();else A.pause(true)}else if(G.state!='pause')A.pause(false)});
cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#load').textContent='The picture was lost. Tap to reload. Your shift is saved.';$('#load').style.cssText='opacity:1';$('#load').hidden=false;$('#load').onclick=()=>location.reload()});
// ---------- every frame
const cp=V(0,.62,1.30),look=V(0,0,0),tp=V(0,0,0),tl=V(0,0,0),e0=new T.Euler(),v0=V(0,0,0),q0=new T.Quaternion();let lidWas=0;
// ten seconds without doing anything new: the wheel when the pressure is low, the next test to try, then the stamps
const nh=nextHint({root:$('#hud'),z:0});hintToggle($('#gfx'));
function nextAt(){if(cd.press<TUNE.red){const e=B.d.wheel.matrixWorld.elements;return[e[12],e[13],e[14]]}if(G.ph!='inspect'||G.busy||G.ev)return null;
 const b=[...document.querySelectorAll('#tools [data-t]')].find(b=>b.offsetWidth&&!b.disabled&&!b.classList.contains('done')&&b.dataset.t!='wind');return b||($('#stamps').offsetWidth&&$('#stamps').style.visibility!='hidden'?$('#stamps'):null)}
function tick(dt){
 if(G.state=='pause')return;if(cd)nh.see(dt,cam,{key:cd.i+G.ph+(cd.press<TUNE.red?'low':'')+document.querySelectorAll('#tools .done').length,target:nextAt,pause:G.state!='play'||G.paper||!!callQ});G.t+=dt;G.idle+=dt;
 for(let i=0;i<G.q.length;i++)if(G.q[i][0]<=G.t){const f=G.q[i][1];G.q.splice(i,1);i--;f()}
 for(const m of[...G.moves]){m.t+=dt;const k=Math.min(1,m.t/m.len);m.f(k);if(k>=1){G.moves.splice(G.moves.indexOf(m),1);m.end&&m.end()}}
 if(capT&&G.t>capT){$('#cap').className='';capT=0}
 const play=G.state=='play';
 // pressure
 if(play){if(G.pump){cd.pump(dt);if(R()<dt*5)S.squeak();if(R()<dt*3)S.hiss();B.d.wheel.rotation.x-=dt*2.2}else if(!callQ||callQ=='press')cd.tick(dt);const lo=cd.press<TUNE.red;$('#edge').textContent=cd.press<TUNE.stop?'Belt stopped: hold the wheel, right':'Pressure low: wheel on the right';$('#edge').classList.toggle('on',lo);G.low=lo?(TUNE.red-cd.press)/TUNE.red:0}
 B.needle.rotation.z=-(-2.3+4.6*(cd?cd.press:1))+Math.sin(G.t*23)*.01;
 // light
 G.flick=Math.max(0,G.flick-dt);let l=G.lamp;if(G.low&&G.lamp)l=1-G.low*.45-(Math.sin(G.t*31)*Math.sin(G.t*13.7)>.55?.3*G.low:0);if(G.flick>0&&G.lamp)l*=Math.sin(G.t*47)*Math.sin(G.t*29)>.1?.25:1;G.lampS+=(l-G.lampS)*Math.min(1,dt*22);lampU.value=G.lampS;spot.intensity=4.3*G.lampS;{const w=sm(G.layS||0);spot.intensity*=1-.42*w;spot.position.copy(lampPos).lerp(v0.set(-.22,1.12,.10),w);spot.target.position.set(.02,.12+.3*w,.03-.25*w)}spot.castShadow=G.lampS>.03;B.bulb.emissiveIntensity=14*G.lampS;sc.environmentIntensity=G.lamp?.5+.75*G.lampS:1.3;A.humOn(G.lamp);
 const fd=G.fd||0;B.d.fdoor.rotation.y=-1.95*fd;B.d.fglow.rotation.y=B.d.fdoor.rotation.y;B.d.fglow.position.set(0,0,0);B.d.fglow.visible=fd<.02;{const bk=fd<.001&&Math.cos(G.yaw)<.2,kn=G.kin&&G.state=='end';fl.position.set(0,bk?.62:.45,bk?1.75:-1.15);if(kn)fl.position.set(.12,-.42,1.0);fl.color.setHex(bk?0xffd9ae:0xff6a20);fl.intensity=kn?.16:bk?.85*(G.lamp?1:.45):fd*(3.2+Math.sin(G.t*9)*.3+Math.sin(G.t*23)*.25)}B.fglow.emissiveIntensity=.62+Math.sin(G.t*3.1)*.13+Math.sin(G.t*7.7)*.07;B.fback.emissiveIntensity=2.4+fd*1.6+Math.sin(G.t*11)*.5;
 B.ft.value=G.t;
 // window
 G.winS+=((G.win?1:0)-G.winS)*Math.min(1,dt*(G.win?9:2.2));B.wu.l.value=.22+G.winS*1.5;B.wu.s.value+=((G.win?1:0)-B.wu.s.value)*Math.min(1,dt*.5);B.wu.x.value=Math.sin(G.t*.11)*.12;B.wu.t.value=G.t;
 // clock
 const ct=(cd?G.clock:0)+(play&&G.ph=='inspect'?Math.min(.5,(G.t-G.t0)/160*.55):0);B.hh.rotation.z=-ct/12*Math.PI*2;B.mh.rotation.z=-(ct%1)*Math.PI*2;
 // belt, strips, receiver
 if(G.belt){const s=G.belt*dt;B.beltTex.map.offset.x-=s*1.5;B.beltTex.normalMap.offset.x-=s*1.5}
 for(const[s,x]of[['L',-1.75],['R',1.75]])for(let i=0;i<8;i++){const g=B.d['strip'+s+i],z=-.29+i*.083,dx=car.position.x-x,nr=Math.exp(-(((Math.abs(dx)-.0)/.24)**2))*(Math.abs(z)<.21?1:.25);let t=nr*(G.belt>0?1:-1)*1.1;if(G.stir)t+=Math.sin(G.t*5+i)*.12*(s=='L'?1:0);g.rotation.z+=(t-g.rotation.z)*Math.min(1,dt*9)}
 if(G.stir&&(G.stir+=dt)>2.5)G.stir=0;
 const hz=G.horn?1:0;B.d.horn.position.y+=(B.d.horn.userData.y0+hz*.10-B.d.horn.position.y)*Math.min(1,dt*7);B.d.horn.rotation.z+=(hz*.35-B.d.horn.rotation.z)*Math.min(1,dt*7);
 if(G.kin)for(const d of G.kin){v0.copy(cam.position);d.g.updateWorldMatrix(true,true);const l=d.h.worldToLocal(v0);l.x+=MARK.neck[0];l.y+=MARK.neck[1];l.z+=MARK.neck[2];d.eyesTo(Math.min(dt,.033),0,l)}
 // doll
 if(!pts.size&&play){G.dollYaw+=G.dy;G.dy*=Math.exp(-dt*7)}
 if(keys.arrowleft)G.dollYaw-=dt*2;if(keys.arrowright)G.dollYaw+=dt*2;if(keys.arrowup)G.dollPitch=cl(G.dollPitch+dt*1.4,-.5,.8);if(keys.arrowdown)G.dollPitch=cl(G.dollPitch-dt*1.4,-.5,.8);
 const P=G.dollPitch;piv.rotation.set(-P,G.dollYaw,0,'XYZ');piv.position.y=PY+.17*Math.sin(Math.min(Math.PI/2,Math.abs(P)))+.02*sm(Math.abs(G.dollYaw)*.0);
 // camera
 const f=G.focus&&G.doll?1:0;G.fz+=((f?1:0)-G.fz)*Math.min(1,dt*6);G.layS=(G.layS||0)+((G.lay?1:0)-(G.layS||0))*Math.min(1,dt*4);
 const br=Math.sin(G.t*1.1)*.004;const kk=1-Math.exp(-dt*16);G.yaw+=(G.lookY-G.yaw)*kk;G.pitch+=(G.lookP-G.pitch)*kk;
 {const bk=sm((-Math.cos(G.yaw)-.1)/.6),fv=(cam.aspect<.75?60:cam.aspect<1.2?50:cam.aspect>1.9?38:42)+bk*(cam.aspect<.75?14:13);if(Math.abs(fv-cam.fov)>.05){cam.fov=fv;cam.updateProjectionMatrix()}}cp.set(0,.56+br,cam.aspect<.75?1.22:1.10);e0.set(G.pitch+.17*Math.abs(Math.sin(G.yaw))*Math.max(0,1-Math.abs(G.pitch+.2)*2),G.yaw,0,'YXZ');tl.set(0,0,-1).applyEuler(e0).multiplyScalar(1.3).add(cp);
 if(G.layS>.002){v0.set(.0,1.08,.24);cp.lerp(v0,sm(G.layS));v0.set(0,.43,-.07);const w=sm(G.layS)*Math.max(0,Math.cos(G.yaw));tl.lerp(v0,w)}
 if(G.doll){sc.updateMatrixWorld();if(f)G.fl={p:G.focus.p.clone(),d:G.focus.d};if(G.fl&&G.fz>.002){const w=tw(G.fl.p.clone());tp.copy(cp).sub(w).normalize().multiplyScalar(G.fl.d*(cam.aspect<.75?1.15:1)).add(w);const z=sm(G.fz);cp.lerp(tp,z);tl.lerp(w,z)}}
 if(G.state=='end'&&G.ride){cp.copy(G.ride);tl.copy(G.rideL);if(G.lidF>0&&!G.moves.length)tl.set(0,.2,0)}
 cam.position.copy(cp);cam.lookAt(tl);cam.updateMatrixWorld();
 // eyes and small disobediences
 if(G.doll){const D=G.doll,d=D.s;D.g.updateWorldMatrix(true,true);v0.set(0,0,1).transformDirection(D.h.matrixWorld);const pe=Math.asin(cl(v0.y,-1,1));let lk=null;const c=D.h.worldToLocal(cam.position.clone());c.x+=MARK.neck[0];c.y+=MARK.neck[1];c.z+=MARK.neck[2];if(d.flaw=='follow'&&c.z>.05)lk=c;if(d.flaw=='open'&&pe>.45)lk=c;if(G.stare)lk=c;D.eyesTo(Math.min(dt,.033),pe,lk,d.flaw=='stuck');
  v0.copy(car.position).setY(.3).sub(cam.position).normalize();const seen=v0.dot(tp.set(0,0,-1).applyQuaternion(cam.quaternion))>.72;if(d.turns&&!seen&&G.t>G.turnAt&&play){D.h.rotation.y=cl(-Math.sin(G.yaw)*-.55,-.6,.6);G.turnAt=G.t+7;S.clink(.05)}if(G.stare)D.h.rotation.y*=1-dt*2}
 // the room answers to being looked at
 if(play){if(G.ev){const e=G.ev,b=behind();if(b&&!e.seen&&(e.look=(e.look||0)+dt)>1.6){e.seen=1;cap(e.n==13?LX.ev.count13:LX.ev.count12);if(e.n==12)after(3,()=>{if(G.ev==e)endEv(1)})}if(e.n==13){if(!G.lamp){e.dark+=dt;if(e.dark>TUNE.dark)endEv(1)}else if(G.t-e.t>TUNE.late&&!callQ)endEv(0)}else if(G.t-e.t>60)endEv(1)}
  else if(G.ph=='inspect'&&G.t>G.oddT&&!callQ&&!G.busy&&!cd.last&&cd.i>1){G.oddT=G.t+38+R()*40;POOL[(G.n=G.n+1+(R()*2|0))%POOL.length]()}}
 // your own weighted lids
 const wl=sm((G.pitch-.72)/.50);let lid=Math.max(G.lidF,wl*(G.state=='play'?1:0));if(lid>.97&&lidWas<=.97&&wl>.5)S.lids();lidWas=lid;mP.uniforms.lid.value=lid;
 G.pulse=Math.max(0,(G.pulse||0)-dt*2.4);mP.uniforms.pulse.value=G.pulse;mP.uniforms.T.value=G.t%10}
let last_=0,slow=0,fc=0;function loop(t){requestAnimationFrame(loop);const dt=last_?(t-last_)/1000:.016;last_=t;if(document.hidden)return;if(G.state=='pause')return;tick(Math.min(dt,.06));draw();if(G.state=='play'&&dt<.5){fc++;slow+=(dt-slow)*.02;if(fc>200&&slow>.034&&Q>0){Q--;fc=0;slow=.016;size()}}}
load().then(()=>{B.d.horn.userData.y0=B.d.horn.position.y;proxies();
 // the title: one doll waiting on the desk
 G.doll=new Doll({hair:'brown',eyes:'blue',dress:'red',style:'A',no:'0008'});G.doll.g.position.y=-PY+.024;piv.add(G.doll.g);G.lookY=G.yaw=cam.aspect>1?.17:0;G.lookP=G.pitch=cam.aspect>1?-.2:-.42;G.t0=0;so();menu();tick(.016);draw();$('#load').style.opacity=0;setTimeout(()=>$('#load').hidden=true,700);if(!window.__manual)requestAnimationFrame(loop);window.__se={next,rn,G,tick,draw,cam,get cd(){return cd},get B(){return B},tool,verdict,begin,T,V,sc,rn,LX,bells,finish,lampSw,car,store,Doll,zoom,ready:1}}).catch(e=>{$('#load').textContent='Something went wrong loading the game. Please reload.';console.error(e)});
