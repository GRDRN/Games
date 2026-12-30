// Windup Acres: the loop, the controls, the camera and what happens when.
import {T,G,U,WX,WZ,loadModels,toy,toyMat,damp,angd,cl,mix,ss,sin,cos,PI,abs,min,max,hypot,atan2,noise} from './kit.js';
import * as M from './map.js';import {loadTex,skyMap,buildWorld,W} from './world.js';import {makePost} from './post.js';import {makeLight} from './light.js';import * as Y from './toys.js';
import {flower,plantMat} from './plants.js';
import {Field,Bits,Air,Pests} from './field.js';import {Nana} from './nana.js';import {Sim,fresh,load,pack,goal,KEY,TUNE,CROPS,NAME,many,PRIZE,GIFT,JOBS} from './sim.js';import {UI,place,IC} from './ui.js';import {Snd} from './audio.js';import {nextHint,near,closer} from './nexthint.js';
const $=s=>document.querySelector(s),cv=$('#view'),phone=window.PHONE??(matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches);document.body.classList.toggle('phone',phone);
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const conf={m:.6,s:.8,q:phone?1:2,...(()=>{try{return JSON.parse(store.get('windup-acres.conf'))||{}}catch{return{}}})()};Snd.vol(conf.m,conf.s);
const QL=[{n:'Fast',dpr:.8,msaa:0,ao:0,rays:0,dof:4,blur:.016,sh:2},{n:'Balanced',dpr:1.15,msaa:2,ao:0,rays:0,dof:4,blur:.018,sh:2},{n:'Best',dpr:1.5,msaa:4,ao:1,rays:1,dof:3,blur:.02,sh:1}];
let R,sc,cam,L,post,Q,field,bits,air,pests,nana,m,mode='load',base,trac,ring,ar,sock,gusR,Lines={},grassR;
const P={x:-16,y:0,z:14.6,vy:0,yaw:.6,speed:0,air:0,flop:0,drive:0,act:'',actT:0,steer:0,v:0,hidden:0};
const C={yaw:.6,pitch:.24,dist:6.4,d:6.4,x:0,y:0,z:0,tx:0,ty:0,tz:0,shake:0,fl:0};
const N={};const WHO={calico:{name:'Calico',color:'#c0432f',pitch:420},dozer:{name:'Dozer',color:'#3f8a3a',pitch:150},duchess:{name:'The Duchess',color:'#a0621a',pitch:520},gus:{name:'Gus',color:'#345f92',pitch:190},pip:{name:'Pip',color:'#5d6680',pitch:700},nana:{name:'Nana',color:'#7a4a78',pitch:240},none:{name:'',color:'#6a4a2c',pitch:340}};
const ln=(k)=>Lines[k]||'',pick=(k,n)=>{const i=pick[k]=((pick[k]??(Math.random()*n|0))+1+(Math.random()*(n-1)|0))%n;return ln(`${k}.${i+1}`)};

function sizing(){const w=innerWidth,h=innerHeight;Q=QL[conf.q];const d=min(window.DPR||devicePixelRatio||1,Q.dpr);R.setPixelRatio(d);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(post)post.size(w*d|0,h*d|0)}
function quality(){Q=QL[conf.q];post=makePost(R,Q);sizing()}
async function boot(){
  const bar=k=>$('#bar i').style.width=k*100+'%';bar(.05);
  try{R=new T.WebGLRenderer({canvas:cv,powerPreference:'high-performance',antialias:false})}catch{return $('#load p').textContent='This browser can’t draw 3D here. Try Chrome or Safari.'}
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;R.info.autoReset=false;
  sc=new T.Scene;cam=new T.PerspectiveCamera(50,1,.14,900);
  const [,,lj]=await Promise.all([loadTex(phone),loadModels('models/models.json',k=>bar(.1+k*.6)),fetch('story/lines.json').then(r=>r.json()),document.fonts?.load('40px Caprasimo').catch(()=>{}),document.fonts?.load('800 20px Grandstander').catch(()=>{})]);Lines=lj;
  bar(.75);await new Promise(r=>setTimeout(r,20));skyMap();bar(.82);await new Promise(r=>setTimeout(r,20));buildWorld(sc,phone);bar(.92);await new Promise(r=>setTimeout(r,20));L=makeLight(sc,R,phone);L.bakeEnv();quality();icons();
  const s=load(store.get(KEY));m=new Sim(s);
  Object.assign(N,{calico:Y.calico(),dozer:Y.dozer(),duchess:Y.duchess(),gus:Y.gus(),pip:Y.pip()});for(const k in N){const r=N[k].root;sc.add(r)}
  N.calico.root.position.set(M.SPOT.calico[0],1.05,M.SPOT.calico[1]-.1);{const a=toy('spool');a.position.set(M.SPOT.calico[0],.53,M.SPOT.calico[1]-.1);sc.add(a)}
  N.dozer.root.position.set(M.SPOT.dozer[0],M.BOX.sand,M.SPOT.dozer[1]);N.dozer.root.rotation.y=-1.3;N.duchess.root.position.set(M.POOL.x-9,M.POOL.water,M.POOL.z-1.5);N.duchess.root.rotation.y=-PI/2;
  gusR=N.gus.root;gusR.position.set(M.SPOT.gus[0],0,M.SPOT.gus[1]);N.pip.root.position.set(M.SPOT.pip[0],M.ground(...M.SPOT.pip),M.SPOT.pip[1]);N.pip.root.rotation.y=.7;
  N.tully=Y.tully();sc.add(N.tully.root);trac=Y.tractor();sc.add(trac.root);Object.assign(trac,{x:64,z:-48,yaw:0,v:0});
  field=new Field(sc,m);bits=new Bits(sc);air=new Air(sc,phone);pests=new Pests(sc,m,pest);nana=new Nana(sc,nanaSays);
  ring=new T.Mesh(new T.RingGeometry(1.2,1.34,40,1).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:U.uTime,c:{value:new T.Color(1,.92,.6)}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 c;uniform float uTime;void main(){float a=atan(p.z,p.x)+uTime*.5;if(fract(a*1.9099)>.62)discard;gl_FragColor=vec4(c*1.5,.92);}'}));ring.renderOrder=5;sc.add(ring);
  ar=toy('button',0);ar.material=toyMat.clone();ar.material.onBeforeCompile=toyMat.onBeforeCompile;ar.material.customProgramCacheKey=()=>'arrow'+toyMat.customProgramCacheKey();ar.material.emissive=new T.Color(0x9a2214);sc.add(ar);
  marbles();sock=toy('pi_body',1);sock.scale.setScalar(.9);sock.rotation.x=-1.3;sock.position.set(39.4,5.35,17.2);sc.add(sock);
  {const g=new T.Group,mt=new T.MeshStandardMaterial({color:0x2458b8,roughness:.45,side:T.DoubleSide}),a=new T.Mesh(new T.CylinderGeometry(1.1,1.1,.25,28).rotateX(PI/2),mt),b=new T.Mesh(new T.CylinderGeometry(.72,.72,.32,28).rotateX(PI/2),new T.MeshStandardMaterial({color:0xf6ecd0,roughness:.6}));for(let i=0;i<22;i++){const q=new T.Mesh(new T.BoxGeometry(.34,.5,.12),mt),k=i/22*2*PI;q.position.set(cos(k)*1.15,sin(k)*1.15,0);q.rotation.set(.4,0,k+PI/2);g.add(q)}for(const s of[-1,1]){const q=new T.Mesh(new T.PlaneGeometry(.75,2.6),mt);q.position.set(s*.45,-1.9,0);q.rotation.z=s*.18;g.add(q)}g.add(a,b);g.visible=false;sc.add(g);W.ribbon=g}
  baseMap();if(s)resume();else Object.assign(P,{x:-16,z:14.6});settle();
  $('#bar').hidden=true;title();new ResizeObserver(sizing).observe(cv);let last=performance.now();const loop=t=>{requestAnimationFrame(loop);if(window.__manual)return;const dt=min(.05,(t-last)/1000);last=t;if(document.hidden)return;auto(dt,t);tick(dt);draw()};requestAnimationFrame(loop);
  window.__wa={tick,draw,m,P,C,N,nana,pests,UI,L,trac,field,sc,R,cam,Snd,doAct,aim,startNew,title,setMode:x=>mode=x,get mode(){return mode},keys,jy,save,goal:()=>goal(m),conf,sizing,end,bits,trac,W,get target(){return tgt},setSim(s){m.S=s},quality};
}
// slow frames for a while: drop the picture one step, once each
let sl=0,fr=0,ff=0;function auto(dt,t){if(mode!='play')return;fr++;ff+=dt;if(ff>4){const a=ff/fr;fr=ff=0;if(a>.034&&conf.q>0){if(++sl>1){sl=0;conf.q--;keep();quality();UI.toast('Picture set to '+QL[conf.q].n+' so it runs smoother')}}else sl=0}}
const keep=()=>{conf.m=Snd.v.m;conf.s=Snd.v.s;store.set('windup-acres.conf',JSON.stringify(conf))};
function save(){if(m&&mode!='title'&&mode!='load'){m.S.pos=[P.x,P.z,P.yaw];m.S.tr=[trac.x,trac.z,trac.yaw];store.set(KEY,pack(m.S))}}
function resume(){const S=m.S;if(S.pos){[P.x,P.z,P.yaw]=S.pos;P.y=M.floorAt(P.x,P.z,99);if(P.y>8)P.y=0}if(S.tr)[trac.x,trac.z,trac.yaw]=S.tr;C.yaw=P.yaw}
function settle(){const S=m.S;M.SHED.gate.off=!!S.shed;if(W.door)sc.remove(W.door);const g=new T.Group;W.door=g;const d=new T.Mesh(new T.BoxGeometry(8,22,.5).translate(4,11,0),W.doorM||=new T.MeshStandardMaterial({map:W.TEX.wood,normalMap:W.TEX.wood_n,roughness:.9,color:0xb9d0c0}));d.castShadow=d.receiveShadow=true;g.add(d);g.position.set(M.SHED.door[0],0,M.SHED.z1-.2);g.rotation.y=S.shed?-1.9:0;g.userData.r=g.rotation.y;sc.add(g);sock.visible=S.sock==1;N.bro=N.bro||null;if(S.sock>=3&&!N.bro)brother();gusR.rotation.y=S.gus?-1.35:1.1;trac.root.visible=true}
function brother(){const b=N.bro=Y.pip();b.root.position.set(M.SPOT.pip[0]-1.5,M.ground(M.SPOT.pip[0]-1.5,M.SPOT.pip[1]+.6),M.SPOT.pip[1]+.6);b.root.rotation.y=1.2;sc.add(b.root)}
function icons(){const r=new T.WebGLRenderTarget(160,160,{samples:4}),s=new T.Scene,c=new T.PerspectiveCamera(26,1,.1,60);s.environment=sc.environment;const a=new T.DirectionalLight(0xfff2dc,3.6);a.position.set(-2,4,5);s.add(a,new T.HemisphereLight(0xffffff,0xbfa880,2.2));const old=U.uSky.value;U.uSky.value=null;const wt=new T.DataTexture(new Uint8Array([255,0,255,255]),1,1);wt.needsUpdate=true;U.uSky.value=wt;const k=document.createElement('canvas');k.width=k.height=160;const x=k.getContext('2d'),b=new Uint8Array(160*160*4);
  const list={...Object.fromEntries(CROPS.map(q=>[q,'v_'+q])),button:'button',boot:'boot',can:'can',pot:'pot',thimble:'thimble',cap:'cap',shroom:'shroom'};
  for(const q in list){const o=toy(list[q],0);G[list[q]].computeBoundingSphere();const B=G[list[q]].boundingSphere;o.position.copy(B.center).negate();const g=new T.Group;if(q!='sunflower')g.add(o);else{const f=new T.Mesh(flower(0,0,0,B.radius*1.75,17,0xf6b51c,0x5a3216,0),plantMat);g.add(f)}g.rotation.set(q=='sunflower'?1.15:q=='button'?1.1:.18,q=='sunflower'?0:-.5,q=='carrot'||q=='corn'?-.55:0);if(q=='can')g.rotation.y=-1.3;s.add(g);const d=B.radius*(q=='sunflower'?1.7:1)/Math.sin(13*PI/180)*1.0;c.position.set(0,0,d);R.setRenderTarget(r);R.setClearColor(0,0);R.clear();R.render(s,c);R.readRenderTargetPixels(r,0,0,160,160,b);const im=x.createImageData(160,160);for(let j=0;j<160;j++)for(let i=0;i<160;i++){const u=(j*160+i)*4,v=((159-j)*160+i)*4,al=b[v+3];for(let z=0;z<3;z++){let w=al?b[v+z]/al:0;if(q=='button')w*=[.62,.09,.05][z];w=w*1.05;w=w*(2.51*w+.03)/(w*(2.43*w+.59)+.14);im.data[u+z]=255*Math.pow(cl(w),1/2.2)}im.data[u+3]=al}x.putImageData(im,0,0);UI.icon[q]=k.toDataURL('image/png');s.remove(g)}
  U.uSky.value=old;R.setRenderTarget(null);r.dispose();document.documentElement.style.setProperty('--btn',`url(${UI.icon.button})`)}
function baseMap(){const w=480,h=374,k=base=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d'),im=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(i+.5)/w*180-90,z=(j+.5)/h*140-70,n=noise(a*.6,z*.6)*.12-.06;let c;const out=abs(a)>80||z>62||z<-62,[g,t]=M.grassAt(a,z);if(out)c=[.84,.77,.6];else if(M.inBed(a,z,-1.1))c=M.inBed(a,z)?[.47,.31,.2]:[.72,.55,.36];else if(abs(a-M.BOX.x)<M.BOX.hx+1&&abs(z-M.BOX.z)<M.BOX.hz+1)c=abs(a-M.BOX.x)<M.BOX.hx&&abs(z-M.BOX.z)<M.BOX.hz?[.93,.83,.62]:[.72,.55,.36];else if(hypot(a-M.POOL.x,z-M.POOL.z)<M.POOL.r+.7)c=hypot(a-M.POOL.x,z-M.POOL.z)<M.POOL.r-.7?[.45,.77,.9]:[.95,.55,.36];else if(a>M.PORCH.x0&&a<M.PORCH.x1&&z<M.PORCH.z1)c=[.62,.7,.72];else if(a>M.STEPS.x0&&a<M.STEPS.x1&&z<M.STEPS.z+13)c=[.7,.77,.78];else if(a>M.SHED.x0&&z<M.SHED.z1)c=[.67,.5,.38];else if(hypot(a-M.OAK.x,z-M.OAK.z)<6.5)c=[.45,.33,.25];else if(hypot(a-M.STUMP.x,z-M.STUMP.z)<4.4)c=[.78,.62,.42];else{const s=[.74,.62,.45],r=[mix(.62,.42,t),mix(.74,.6,t),mix(.4,.32,t)];c=s.map((v,q)=>mix(v,r[q],g))}for(let q=0;q<3;q++)im.data[(j*w+i)*4+q]=255*cl(c[q]+n);im.data[(j*w+i)*4+3]=255}x.putImageData(im,0,0)}
let MB=[];function marbles(){const cs=[0x3f8fd8,0xd8503c,0x5fb04a,0xe8b02c,0x9a62c8,0x3fb8b0];M.MARBLES.forEach(([x,z],i)=>{const g=new T.SphereGeometry(.42,24,16),k=new T.Mesh(g,new T.MeshPhysicalMaterial({color:cs[i%6],roughness:.04,envMapIntensity:2.2,emissive:cs[i%6],emissiveIntensity:.18}));const y=M.floorAt(x,z,z<-43&&x<-8&&x>-50&&i%2?99:x==-64?99:.5);k.position.set(x,y+.42,z);k.castShadow=true;sc.add(k);MB.push(k)})}
// ---------- modes ----------
function title(){mode='title';UI.shut();document.body.className=(phone?'phone ':'')+'title';$('#title').hidden=false;const old=load(store.get(KEY));$('#cont').hidden=!old;$('#new').textContent=old?'New garden':'Play';$('#new').className=old?'':'main'}
function startNew(){m.S=fresh();MB.forEach(k=>k.visible=true);Object.assign(P,{x:-16,y:0,z:14.6,yaw:2.7,flop:0,drive:0,act:''});Object.assign(trac,{x:64,z:-48,yaw:0,v:0});if(N.bro){sc.remove(N.bro.root);N.bro=null}for(const p of['open'])if(p in pick)delete pick[p];nana.st='in';nana.r.root.visible=false;settle();$('#title').hidden=true;document.body.classList.remove('title');
  cards(['open.1','open.2','open.3','open.4'].map(ln),[[-30,5,-10,8,3,0],[-24,12,-22,-30,22,-60],[-10,2.6,-34,-15.5,2.4,-41.5],[-12.6,2.2,17.6,-16,1.3,14.6]],()=>{C.yaw=2.7;play();UI.toast(phone?'Left thumb walks. Drag anywhere to look.':'W A S D to walk. Drag to look.','big')})}
function play(){mode='play';$('#title').hidden=true;$('#cards').hidden=true;document.body.classList.remove('title','cine');UI.shut();last_=0}
let last_=0,cine=null;
function cards(ls,shots,done){mode='cine';document.body.classList.add('cine');const el=$('#cards');el.hidden=false;let i=-1,at=0;const nx=()=>{i++;at=performance.now();if(i>=ls.length){el.hidden=true;document.body.classList.remove('cine');cine=null;done();return}el.querySelector('p').textContent=ls[i];const p=el.querySelector('p');p.style.animation='none';void p.offsetWidth;p.style.animation='';cine={s:shots[i],t:0};UI.advance=()=>{if(performance.now()-at>350){Snd.play('ui');nx()}}};UI.advance=null;nx();$('#skip').onclick=null;UI.tapSkip=()=>{i=ls.length-1;at=0;UI.advance()}}
// ---------- what the toys say and do ----------
function pest(k){if(k=='caw'){Snd.play('caw');UI.bubble('A crow! Run at it before it eats something!')}if(k=='land')Snd.play('flap');if(k=='shoo'){Snd.play('caw');Snd.play('flap');m.S.btn+=2;UI.toast('Shooed! +2 buttons')}if(k=='ate'){Snd.play('flap');UI.toast('The crow got one')}}
let visitDue=0,plan=0,first=1;
function nanaSays(k){const S=m.S;
  if(k=='warn'){Snd.play('creak');UI.bubble(ln(`warn.${1+(Math.random()*8|0)}`));Snd.calm=0}
  if(k=='step'){const d=hypot(nana.x-P.x,nana.z-P.z);Snd.play('thump',1,cl(1.25-d/70,.12,1));C.shake=max(C.shake,cl(1-d/42)*.16)}
  if(k=='look'){const T_=S.plots.some(p=>p.c=='tomato'&&p.g>=1);say_('nana',T_&&!S.said?.tom?(S.said={...S.said,tom:1},'nana.crop.1'):S.rain?`nana.rain.${1+(S.day&1)}`:'nana.crop.2')}
  if(k=='basket'){const r=m.visit();if(r.gain)UI.toast(`Nana smiled +${r.gain}`,'smile');nana.up=r.up;Snd.play(r.gain?'gift':'ui')}
  if(k=='gone'){Snd.calm=1;const u=nana.up;nana.up=0;P.flopHold=0;if(!S.n.flop)S.n.flop=1;if(u){settle();if(u==4)m.soak();Snd.play('fanfare');UI.card(GIFT[u],`Nana’s smile, level ${u}`,UI.icon[['','cap','can','thimble','can','pot'][u]]);P.flop=0}else UI.toast('All clear');save()}
  if(k=='caught'){S.n.caught++;caught()}}
function say_(w,k){const e=$('#mutter');e.textContent=ln(k);e.hidden=false;Snd.talk(WHO[w].pitch,ln(k));clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,4200)}
function caught(){mode='caught';P.act='';P.drive=0;P.flop=1;N.tully.flop=1;Snd.play('uhoh');const i=m.S.lvl>=4&&Math.random()<.6?4:1+(Math.random()*3|0);UI.say(WHO.nana,[ln('nana.caught.'+i)],()=>fade(()=>{P.x=-40;P.z=-48;P.y=M.PORCH.y;P.yaw=0;C.yaw=0;P.flop=1;P.flopHold=1;nana.i=nana.i;mode='play';UI.toast('Back on the porch. Hop down when she’s gone.')}))}
function fade(f){const e=$('#fade');e.classList.add('on');setTimeout(()=>{f();setTimeout(()=>e.classList.remove('on'),250)},520)}
function callNana(){nana.call(m.S.perk.dawdle?9:5.2);if(m.S.n.flop<1)UI.toast(phone?'Nana’s coming! Tap Flop and hold still.':'Nana’s coming! Press F to flop and hold still.','big')}
function wind(){m.S.spring=m.S.springMax;Snd.play('wind');P.act='wind';P.actT=0;P.dur=.9;P.fx=null}
function talk(w){const S=m.S,q=WHO[w],r=N[w].root;C.who=r.position;C.side=0;P.yaw=atan2(r.position.x-P.x,r.position.z-P.z);
  if(!S.met[w]){S.met[w]=1;UI.say(q,[1,2,3].map(i=>ln(`${w}.meet.${i}`)),()=>{wind();if(w=='gus')UI.toast('Friends wind your spring back up');save()});return}
  if(w=='pip'&&S.sock==2){S.sock=3;UI.say(WHO.pip,['Is that... You found him. You found my brother.','We were a pair. We are a pair. Thank you, Tully.'],()=>{brother();Snd.play('fanfare');S.btn+=40;S.springMax+=15;wind();UI.card(['A pair again','Pip and his brother want you to have 40 buttons and a stronger spring.'],'Pip’s thanks',UI.icon.button);save()});return}
  const J=m.jobOf(w),ok=m.has(J.c)>=J.n,ask=ln(w+'.ask').replace('{n}',J.n).replace('{crop}',many(J.c,J.n)),op=[];
  if(ok)op.push([`Give ${J.n} ${many(J.c,J.n)}`,()=>{const j=m.deliver(w);Snd.play('gift');P.act='cheer';P.actT=0;P.dur=1.1;UI.say(q,[ln(w+'.thanks')],()=>{if(j.prize){settle();UI.card(PRIZE[j.prize],`From ${q.name}`,UI.icon[{basket:'cap',basket2:'cap',clear:'carrot',finder:'button',can:'can',can2:'can',scare:'corn',dawdle:'thimble',sunseeds:'sunflower',whisper:'shroom'}[j.prize]]);if(j.prize=='clear'){Snd.play('dig');field.pop.fill(0)}}else UI.toast(`+${j.pay} buttons`);wind();save()})},'main']);
  if(w=='calico')op.push(['Buy and sell',()=>UI.shop(m,save),ok?'':'main']);if(w=='gus'&&!S.gus)op.push(['Turn him to the sunset',()=>{S.gus=1;Snd.play('creak');fade(()=>{settle();if(S.t<.7)S.t=.74;UI.say(WHO.gus,['Oh. There it is.','Eleven years I’ve heard about that. Good work, tin man.'],()=>{S.btn+=15;UI.toast('+15 buttons');save()})})}]);op.push(['Bye',()=>wind()]);
  UI.say(q,[pick(w+'.idle',6),ask+(J.prize?'':` (${J.pay} buttons)`)],null,op)}
// ---------- what is in front of you ----------
let tgt=null;
function aim(){const S=m.S,fx=P.x+sin(P.yaw)*1.15,fz=P.z+cos(P.yaw)*1.15,near=(x,z,r)=>hypot(P.x-x,P.z-z)<r;
  if(P.drive)return{k:'out',label:'Hop off',icon:'out'};
  const s=pests.near(fx,fz,1.9);if(s&&abs(P.y-M.BED.soil)<1.5)return{k:'bop',label:'Shoo',icon:'bop',s,x:s.x,z:s.z,y:M.BED.soil+.1};
  if(S.water<1)for(const w of M.WATER)if(w.n=='pool'&&near(w.x,w.z,w.r+1.6)&&P.y<3.2)return{k:'fill',label:'Fill can',icon:'water',w};
  if(!nana.out)for(const w of['calico','dozer','duchess','gus','pip']){const p=N[w].root.position,r=w=='calico'?4.1:w=='duchess'?10.5:3.1;if(near(p.x,p.z,r)&&abs(P.y-p.y)<4.2)return{k:'talk',w,label:'Talk',icon:'talk'}}
  if(S.sock==1&&near(41,15,8))return{k:'sock',label:'Take sock',icon:'pull'};
  if(near(...M.SPOT.basket,3.6)){const n=m.count()+m.count(S.wagon);return{k:'give',label:n?'Give all':'Basket',icon:'give',no:!n}}
  const tw=S.tractor?1:0;if((S.shed||tw)&&near(trac.x,trac.z,3)&&P.y<3)return{k:'drive',label:'Drive',icon:'drive'};
  if(tw&&S.tractor){const wx=trac.x-sin(trac.yaw)*3.2,wz=trac.z-cos(trac.yaw)*3.2;if(near(wx,wz,2.6)&&m.count())return{k:'load',label:'Load',icon:'load'}}
  for(const w of M.WATER)if(near(w.x,w.z,w.r+(w.n=='pool'?1.6:1.5))&&P.y<3.2&&S.water<S.waterMax)return{k:'fill',label:'Fill can',icon:'water',w};
  const f=S.fair;if(f.seed&&near(M.FAIR.x,M.FAIR.z,f.seed==1?2.6:3.2+f.g*3.4)){if(f.seed==1)return{k:'fair',label:'Plant',icon:'plant'};if(f.g>=1)return{k:'fairnana',label:'Ready!',icon:'wait',no:1};return f.w>4?{k:'grow',label:'Growing',icon:'wait',no:1}:{k:'fairwater',label:S.water?'Water':'Can empty',icon:'water',no:!S.water}}
  let b=null,bd=2.0;if(P.y<4.2)M.PLOTS.forEach((p,i)=>{if(abs((p.big?0:p.y)-P.y)>1.2)return;const d=hypot(p.x-fx,p.z-fz)-(p.big?.5:0);if(d<bd){bd=d;b=i}});
  if(b!==null){const p=M.PLOTS[b],k=m.can(b),T_={dig:['Dig','dig'],plant:['Plant','plant'],water:['Water','water'],pull:['Pull','pull'],dry:['Can empty','water',1],noseed:['No seeds','plant',1],big:['Needs room','plant',1],full:['Basket full','pull',1],grow:['Growing','wait',1],weeds:['Too weedy','wait',1]}[k];return{k,i:b,label:T_[0],icon:T_[1],no:T_[2],x:p.x,z:p.z,y:(p.big?M.ground(p.x,p.z):p.y)+.42,big:p.big}}
  if(near(...M.SPOT.home,3))return S.t>.68||S.t<.25?{k:'sleep',label:'Sleep',icon:'sleep'}:{k:'windup',label:'Wind up',icon:'turn',no:S.spring>S.springMax*.97};
  return null}
const HINT={dry:'Your can is empty. Fill it at the hose, the tap or the pool.',noseed:'No seeds of that kind. Pick another, or buy some from Calico.',big:'Pumpkins need the big patch by the shed.',full:'Your basket is full. Sell to Calico or leave it for Nana.',grow:'Still growing. Come back in a bit.',weeds:'Too many weeds for one tin man. Someone strong could clear them.',windup:'Your spring is already tight.',give:'Bring ripe crops here for Nana.',fairwater:'Your can is empty.',fairnana:'It’s ready. Nana will find it.'};
function doAct(){if(mode!='play'||P.act||P.flop||P.air)return;const a=tgt=aim();if(!a)return;if(a.no){Snd.play('no');if(HINT[a.k])UI.toast(HINT[a.k]);return}
  const S=m.S,go=(n,d,f,at=.5)=>{P.act=n;P.actT=0;P.dur=d*(S.spring<=0?1.5:1);P.fx=f;P.at=at;if(a.x!==undefined)P.yaw=atan2(a.x-P.x,a.z-P.z)};
  switch(a.k){
    case'dig':return go('dig',.62,()=>{m.act(a.i);field.pop[a.i]=0;Snd.play('dig');bits.dirt(a.x,a.y,a.z,14)},.55);
    case'plant':return go('plant',.55,()=>{m.act(a.i);field.pop[a.i]=0;Snd.play('plant');bits.dirt(a.x,a.y,a.z,5,.5)});
    case'water':return go('water',.7,()=>{m.act(a.i);Snd.play('water');bits.drops(P.x+sin(P.yaw)*.8,P.y+1.1,P.z+cos(P.yaw)*.8,16,sin(P.yaw),cos(P.yaw))},.3);
    case'pull':{const c=S.plots[a.i].c;Snd.play('pull');return go('pull',.85,()=>{m.act(a.i);field.pop[a.i]=0;Snd.play('pop');bits.dirt(a.x,a.y,a.z,12);bits.spark(a.x,a.y+.6,a.z,8);fly(c,a.x,a.y,a.z)},.78)}
    case'bop':return go('bop',.45,()=>{pests.bop(a.s,P.x,P.z);Snd.play('bop');S.btn++;UI.toast('+1 button')},.42);
    case'fill':Snd.play('fill');return go('water',.7,()=>{S.water=S.waterMax;bits.drops(P.x+sin(P.yaw),P.y+.8,P.z+cos(P.yaw),10)});
    case'talk':return talk(a.w);
    case'give':{const n=m.give();S.n.gave=(S.n.gave||0)+n[0];Snd.play('gift');bits.spark(M.SPOT.basket[0],1.6,M.SPOT.basket[1],14);UI.toast(`${n[0]} for Nana’s basket (+${n[1]} smiles)`,'smile');P.act='cheer';P.actT=0;P.dur=.9;P.fx=null;if(m.ready())visitDue=min(visitDue||99,14);return save()}
    case'drive':if(!S.tractor){S.tractor=1;Snd.play('fanfare');UI.card(['Pop’s old tractor','It rolls, it hauls, and the wagon holds as much as you can grow.'],'You found it',UI.icon.button,()=>UI.toast(phone?'Hold Go, steer with your left thumb.':'W to go, A and D to steer, E to hop off.','big'))}P.drive=1;P.act='';trac.v=0;$('body').classList.add('driving');return;
    case'out':{P.drive=0;$('body').classList.remove('driving');const s=[1,-1].find(s=>{const x=trac.x+cos(trac.yaw)*2.2*s,z=trac.z-sin(trac.yaw)*2.2*s,q=M.collide(x,z,0,.4);return!q[2]})||1;P.x=trac.x+cos(trac.yaw)*2.2*s;P.z=trac.z-sin(trac.yaw)*2.2*s;P.y=M.floorAt(P.x,P.z,1);P.vy=0;trac.v=0;return save()}
    case'load':{for(const c in S.basket){S.wagon[c]=(S.wagon[c]||0)+S.basket[c];S.basket[c]=0}Snd.play('plant');UI.toast('Loaded into the wagon');return}
    case'sock':S.sock=2;sock.visible=false;Snd.play('gift');UI.say(WHO.none,['A striped sock, a bit lonely. It looks just like Pip.']);return save();
    case'fair':S.fair.seed=2;Snd.play('plant');bits.dirt(M.FAIR.x,.8,M.FAIR.z,20);UI.toast('The big one is in the ground. Keep it damp!','big');return save();
    case'fairwater':return go('water',.7,()=>{if(m.fairWater()){Snd.play('water');bits.drops(P.x+sin(P.yaw),P.y+1.2,P.z+cos(P.yaw),18,sin(P.yaw),cos(P.yaw))}},.3);
    case'sleep':return fade(()=>{m.sleep();S.water=S.waterMax;save();UI.toast('Good morning','big')});
    case'windup':return wind()}}
const flyers=[];function fly(c,x,y,z){const o=toy(G['v_'+c+'_lo']?'v_'+c+'_lo':'v_'+c);sc.add(o);flyers.push({o,x,y,z,t:0,c})}
let packN=-1;function packBack(){const S=m.S,b=N.tully.back,sig=JSON.stringify(S.basket);if(sig===packN)return;packN=sig;b.clear();const n=m.count();if(!n)return;const g=toy('cap');g.scale.set(.5,.95,.42);g.position.set(0,-.16,-.06);b.add(g);let i=0;for(const c in S.basket)for(let k=0;k<S.basket[c]&&i<7;k++,i++){const o=toy('v_'+c+'_lo');const s={radish:.34,carrot:.24,strawberry:.3,tomato:.25,corn:.24,sunflower:.24,pumpkin:.34}[c];o.scale.setScalar(s);const a=i*2.4;o.position.set(cos(a)*.14*(i?1:0),.12+i*.055,-.06+sin(a)*.1);o.rotation.set(c=='carrot'?2.7:.2*i,a,.3);b.add(o)}
  }
let wagN='';function packWagon(){const S=m.S,s=JSON.stringify(S.wagon);if(s==wagN)return;wagN=s;if(trac.load)trac.wb.remove(trac.load);const g=trac.load=new T.Group;trac.wb.add(g);let i=0;for(const c in S.wagon)for(let k=0;k<S.wagon[c]&&i<34;k++,i++){const o=toy('v_'+c+'_lo');o.scale.setScalar(c=='pumpkin'?.55:.62);o.position.set(((i%3)-1)*.58,.34+(i/12|0)*.42,((i/3|0)%4-1.5)*.58);o.rotation.set(i,i*2.1,i*.7);g.add(o)}}
// ---------- input ----------
const keys={},jy={id:-1,x:0,y:0},lk={id:-1,x:0,y:0};
addEventListener('keydown',e=>{if(e.target.matches?.('input'))return;const k=e.key.toLowerCase();if(!e.repeat)keys[k]=1;if([' ','arrowup','arrowdown','arrowleft','arrowright','tab'].includes(k))e.preventDefault();if(e.repeat)return;Snd.start();
  if(k=='escape'){if(UI.open=='panel')UI.close();else if(mode=='play'&&!UI.open)pause();return}
  if(UI.open||mode=='cine'){if((k=='e'||k==' '||k=='enter')&&UI.advance){UI.advance();return}if(UI.open=='talk'&&!UI.advance)return;if(k=='e'||k=='enter')document.querySelector('#talk:not([hidden]) #opts .main')?.dispatchEvent(new PointerEvent('pointerdown'));if(k=='m'&&UI.open=='panel')UI.close();return}
  if(mode!='play')return;if(k=='e')doAct();if(k==' ')P.drive?0:jump();if(k=='f')flop();if(k=='q')nextSeed();if(k=='m')map()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;jy.id=lk.id=-1;jy.x=jy.y=0;hold.go=hold.back=0});
const hold={go:0,back:0};
function jump(){if(mode!='play'||P.act||P.drive)return;if(P.flop){flop();return}if(!P.air){P.vy=8.4;P.air=1;P.sq=0;Snd.play('hop');m.spend(TUNE.jump)}}
function flop(){if(mode!='play'||P.drive&&!nana.out)return;if(P.drive){P.flop=P.flop?0:1;return}P.flop=P.flop?0:1;P.act='';if(P.flop){Snd.play('flop');if(nana.out)m.S.n.flop++}}
function nextSeed(){const S=m.S,l=CROPS.filter(c=>S.seeds[c]>0);if(!l.length)return Snd.play('no');S.sel=l[(l.indexOf(S.sel)+1)%l.length];Snd.play('ui')}
const map=()=>UI.map(m,P.drive?trac:P,base),pause=()=>{save();UI.settings({q:{name:()=>QL[conf.q].n,next:()=>{conf.q=(conf.q+1)%3;keep();quality()}},keep,phone,quit:()=>{save();UI.shut();P.flop=0;title()}})};
const stick=$('#stick'),nub=$('#nub');
function stickAt(e){const b=stick.getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/r,y=(e.clientY-b.top-r)/r;const l=hypot(x,y);if(l>1){x/=l;y/=l}jy.x=x;jy.y=y;nub.style.transform=`translate(${x*r*.62}px,${y*r*.62}px)`}
const endStick=e=>{if(e.pointerId===jy.id){jy.id=-1;jy.x=jy.y=0;nub.style.transform=''}};
stick.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.start();if(jy.id!=-1)return;jy.id=e.pointerId;try{stick.setPointerCapture(e.pointerId)}catch{}stickAt(e)});stick.addEventListener('pointermove',e=>{if(e.pointerId===jy.id)stickAt(e)});for(const k of['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(k,endStick);
addEventListener('padlook',e=>{if(mode!='play'||UI.open)return;C.yaw-=e.dx*.0026;C.pitch=cl(C.pitch+e.dy*.002,-.22,1.05);C.fl=2.2});window.PADcart=()=>!!P.drive;
function look(e){const dx=e.clientX-lk.x,dy=e.clientY-lk.y;lk.x=e.clientX;lk.y=e.clientY;const f=(phone?.0062:.0044)*(1+min(1.2,hypot(dx,dy)*.028));C.yaw-=dx*f;C.pitch=cl(C.pitch+dy*f*.7,-.22,1.05);C.fl=2.2}
const lookStart=e=>{Snd.start();if(lk.id==-1){lk.id=e.pointerId;lk.x=e.clientX;lk.y=e.clientY}},lookEnd=e=>{if(e.pointerId===lk.id)lk.id=-1};
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(UI.advance&&(UI.open||mode=='cine')){UI.advance();return}lookStart(e);try{cv.setPointerCapture(e.pointerId)}catch{}});for(const el of[cv])el.addEventListener('pointermove',e=>{if(e.pointerId===lk.id)look(e)});for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,lookEnd);
cv.addEventListener('wheel',e=>{C.dist=cl(C.dist*(1+Math.sign(e.deltaY)*.1),3,11);e.preventDefault()},{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());
// buttons also turn the view when the finger slides off them
function button(q,f,up){const b=$(q);let id=-1;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.start();id=e.pointerId;try{b.setPointerCapture(id)}catch{}b.classList.add('dn');f();if(phone&&lk.id==-1){lk.id=id;lk.x=e.clientX;lk.y=e.clientY}});b.addEventListener('pointermove',e=>{if(e.pointerId===lk.id&&e.pointerId===id)look(e)});for(const k of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,e=>{if(e.pointerId!==id)return;id=-1;lookEnd(e);b.classList.remove('dn');up?.()})}
button('#act',()=>doAct());button('#jump',jump);button('#flop',flop);button('#mapb',()=>{if(mode=='play'&&!UI.open)map()});button('#pauseb',()=>{if(mode=='play'&&!UI.open)pause()});button('#go',()=>hold.go=1,()=>hold.go=0);button('#rev',()=>hold.back=1,()=>hold.back=0);
// the seed pocket opens only on a clean tap: a thumb that lands here and slides turns the view instead
{const b=$('#seed');let id=-1,x=0,y=0,t=0,far=0;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.start();if(id!=-1)return;id=e.pointerId;x=e.clientX;y=e.clientY;t=e.timeStamp;far=0;try{b.setPointerCapture(id)}catch{}if(lk.id==-1){lk.id=id;lk.x=x;lk.y=y}});
b.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(hypot(e.clientX-x,e.clientY-y)>12)far=1;if(far&&lk.id===id)look(e)});
for(const k of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,e=>{if(e.pointerId!==id)return;id=-1;lookEnd(e);if(k=='pointerup'&&!far&&e.timeStamp-t<450&&mode=='play'&&!UI.open)UI.seeds(m)})}
UI.tap($('#new'),()=>{Snd.play('ui');if(!$('#cont').hidden&&!$('#new').dataset.sure){$('#new').dataset.sure=1;$('#new').textContent='Tap again to start over';setTimeout(()=>{delete $('#new').dataset.sure;if(mode=='title')title()},3000);return}delete $('#new').dataset.sure;startNew()});UI.tap($('#cont'),()=>{Snd.play('ui');m.S=load(store.get(KEY))||fresh();resume();settle();MB.forEach((k,i)=>k.visible=!m.S.marbles.includes(i));play()});UI.tap($('#px'),()=>UI.close());
for(const q of['#talk','#card','#cards'])$(q).addEventListener('pointerdown',e=>{e.preventDefault();Snd.start();if(e.target.closest('button'))return;UI.advance?.()});UI.tap($('#skip'),()=>UI.tapSkip?.());
document.addEventListener('visibilitychange',()=>{Snd.hush(document.hidden);if(document.hidden)save()});addEventListener('pagehide',save);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();save();$('#lost').hidden=false});
// ---------- the step ----------
let clock=0,hudT=0,saveT=0,shN=0,stepD=0,night0=0,fairT=0,thump=0;
const F_=new T.Vector3,D_=new T.Vector3;
// ten seconds without getting anywhere: ring the very plot or friend the job needs
const nh=nextHint({root:$('#hud')||document.body,z:0,near:1e9}),step=closer(12);
function nextAt(g){let p=place(g[1]),y=3.4;if(!p)return null;if(g[1]=='bed'){const n=m.S.n,w=n.dig<3?'dig':n.plant<3?'plant':n.water<3?'water':'pull',q=near(M.PLOTS.map((o,i)=>o.zone==0&&m.can(i)==w&&[o.x,o.y+1.2,o.z]),P.x,P.z);if(q)return q}
 return[p[0],max(M.floorAt(p[0],p[1],y),0)+3,p[1]]}
export function tick(dt){
  clock+=dt;U.uTime.value+=dt;const S=m.S,busy=!!UI.open&&UI.open!='',live=mode=='play'&&!busy;
  if(live){m.tick(dt);move(dt);if(P.act){P.actT+=dt/P.dur;if(P.fx&&P.actT>=P.at){P.fx();P.fx=null}if(P.actT>=1){P.act='';P.actT=0}}
    events(dt);pests.tick(dt,TUNE,P,S)}
  else{P.speed=0;if(P.act){P.actT+=dt/P.dur;if(P.actT>=1)P.act=''}}
  if(live||mode=='caught')nana.tick(dt,P,P.hidden,(q,n)=>{for(const[i,p]of M.PLOTS.entries())if(!p.big&&abs(p.x-n.x)<9&&S.plots[i].s>0)S.plots[i].w=max(S.plots[i].w,m.wetFor);if(Math.random()<.7)bits.drops(n.x+sin(n.yaw)*6+Math.random()*6-3,8,n.z+cos(n.yaw)*7+Math.random()*4,2)});
  for(const e of m.ev.splice(0)){if(e[0]=='dawn'){Snd.play('rooster');UI.toast(pick('morning',6),'big');if(S.rain)UI.toast('It’s raining. Everything gets a drink.');plan=0}if(e[0]=='dusk')UI.toast(pick('night',6),'big');if(e[0]=='sprinkler')UI.toast('The sprinklers soaked the garden');if(e[0]=='ripe'&&S.n.pull<3)UI.toast(`A ${NAME[e[1]][0]} is ripe!`);if(e[0]=='giant'){UI.toast('It’s enormous. Nana has to see this!','big');fairT=6}}
  // toys
  const flopAll=nana.out,t=clock;const tr=N.tully.root;
  if(P.drive){tr.position.set(trac.x,.0,trac.z);trac.seat.getWorldPosition(D_);tr.position.set(D_.x,D_.y-.42,D_.z);tr.rotation.y=trac.yaw;P.x=trac.x;P.z=trac.z;P.y=trac.root.position.y;P.yaw=trac.yaw}else{tr.position.set(P.x,P.y,P.z);tr.rotation.y=P.yaw+(PI*0)}
  let lk2=null;if(tgt?.k=='talk'||UI.open=='talk'){lk2=[0,.25]}
  N.tully.tick(dt,{speed:P.drive?0:P.speed,air:P.air&&P.y-M.floorAt(P.x,P.z,P.y)>.2,act:P.act,actT:P.actT,flop:P.flop&&!P.drive,drive:P.drive,steer:P.steer,tired:S.spring<S.springMax*.12,look:lk2});packBack();packWagon();
  for(const w of['calico','dozer','duchess','gus','pip']){const r=N[w],p=r.root.position,d=hypot(P.x-p.x,P.z-p.z);if(d>70&&w!='gus')continue;const a=angd(r.root.rotation.y,atan2(P.x-p.x,P.z-p.z)),nr=d<16&&!flopAll;if(nr&&w!='gus'&&abs(a)>.7&&w!='calico'&&w!='duchess')r.root.rotation.y+=a*min(1,dt*1.6);const f=flopAll||nana.st=='warn'&&nana.warn<nana.W*.55;r.tick(dt,{flop:f,talk:UI.open=='talk'&&d<10,look:nr?[cl(a,-1,1),.05]:null})}
  if(N.bro)N.bro.tick(dt,{flop:flopAll});
  trac.root.position.set(trac.x,M.floorAt(trac.x,trac.z,.8),trac.z);trac.root.rotation.y=trac.yaw;trac.tick(dt,trac.v,P.drive?P.steer:0);
  for(let i=flyers.length;i--;){const f=flyers[i];f.t+=dt*1.55;const k=f.t,e=ss(0,1,k);f.o.position.set(mix(f.x,P.x-sin(P.yaw)*.4,e),mix(f.y,P.y+1.05,e)+sin(min(1,k)*PI)*2.3,mix(f.z,P.z-cos(P.yaw)*.4,e));f.o.rotation.set(k*7,k*4,0);f.o.scale.setScalar(mix(1,.35,e));if(k>=1){sc.remove(f.o);flyers.splice(i,1);Snd.play('plant')}}
  MB.forEach((k,i)=>{if(k.visible){if(S.marbles.includes(i)){k.visible=false;return}if(live&&hypot(P.x-k.position.x,P.z-k.position.z)<1.3&&abs(P.y-k.position.y)<2){const r=m.marble(i);k.visible=false;Snd.play('marble');bits.spark(k.position.x,k.position.y,k.position.z,14,[1.6,2.4,3]);UI.toast(r==2?`${S.marbles.length} marbles! Your spring is stronger.`:`Pop’s marble! ${S.marbles.length} of ${M.MARBLES.length}, +3 buttons`,r==2?'big':'');save()}}});
  field.draw(dt);bits.tick(dt);const rn=S.rain&&mode!='title'?1:0;L.rain=damp(L.rain,rn,.5,dt);U.uWet.value=damp(U.uWet.value,rn,.25,dt);if(rn&&live)for(const p of S.plots)if(p.s>0)p.w=max(p.w,20);air.tick(dt,t,P,L.night,rn);U.uWind.value=.45+.25*sin(t*.13)+L.rain*.4;Snd.night=L.night;Snd.rain=L.rain;
  if(W.door&&S.shed){W.door.rotation.y=damp(W.door.rotation.y,-1.9,2,dt)}
  L.set(mode=='title'?.70:cine&&S.play<1?.33:S.t);camera(dt);
  // target ring and pointer
  if(live){tgt=aim();UI.act(tgt);const sh=tgt&&tgt.x!==undefined&&!tgt.no&&!P.act;ring.visible=!!sh;if(sh){ring.position.set(tgt.x,tgt.y,tgt.z);const s=(tgt.big?1.7:1)*(1+.04*sin(t*5));ring.scale.set(s,1,s)}}else ring.visible=false;
  const g=goal(m),gp=g&&place(g[1]);nh.see(dt,cam,{key:gp&&step(g[0],hypot(gp[0]-P.x,gp[1]-P.z)),target:()=>nextAt(g),pause:!gp||!live||nana.out||P.act});ar.visible=mode=='play'&&!nh.shown&&!!gp&&!nana.out&&hypot(gp[0]-P.x,gp[1]-P.z)>5;if(ar.visible){const y=max(M.floorAt(gp[0],gp[1],3.4),0);ar.position.set(gp[0],y+5.4+sin(t*2.4)*.35,gp[1]);ar.rotation.set(PI/2,0,t*0);ar.rotation.y=0;ar.lookAt(cam.position);ar.rotateX(PI/2);const d=ar.position.distanceTo(cam.position);ar.scale.setScalar(1.2+d*.028)}
  if(gp&&mode=='play'){const a=angd(C.yaw,atan2(gp[0]-P.x,gp[1]-P.z));$('#garrow').style.transform=`rotate(${-a}rad)`;$('#garrow').hidden=hypot(gp[0]-P.x,gp[1]-P.z)<4}else $('#garrow').hidden=true;
  hudT-=dt;if(hudT<0&&mode!='title'){hudT=.12;UI.hud(m,mode=='play'?g:null);const e=$('#eye');e.hidden=!nana.out&&nana.st!='warn';e.style.setProperty('--s',nana.sus);e.classList.toggle('safe',!!(P.flop||P.hidden));$('#eyet').textContent=nana.st=='warn'?`Nana in ${Math.ceil(nana.warn)}`:P.flop?'Playing dead':P.hidden?'Hidden':nana.sus>0?'She’s looking!':'Careful';$('#flop').classList.toggle('call',(nana.out||nana.st=='warn')&&!P.flop&&!P.hidden);$('#flopl').textContent=P.flop?'Get up':'Flop'}
  if(live){saveT+=dt;if(saveT>12){saveT=0;save()}}
}
function events(dt){const S=m.S;if(fairT>0&&!nana.out){fairT-=dt;if(fairT<=0)return end()}
  if(S.fair.g>=1&&!S.done&&fairT<=0&&!nana.out)fairT=4;
  if(nana.out||nana.st=='warn')return;
  if(S.n.pull>=3&&S.n.flop<1&&S.t<TUNE.night-.03){first-=dt/3;if(first<=0){callNana();first=1}return}
  if(visitDue>0){visitDue-=dt;if(visitDue<=0){if(S.t>TUNE.day+.01&&S.t<TUNE.night-.03)callNana();else visitDue=5}return}
  if(S.n.flop>0&&S.day>1){if(plan==0&&S.t>.35&&S.t<.42){plan=1;callNana()}else if(plan<2&&S.t>.62&&S.t<.68){plan=2;callNana()}}}
function move(dt){const S=m.S;let ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+(window.PAD?.x||0)+jy.x,iy=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-(window.PAD?.y||0)*(P.drive?0:1)-jy.y;const il=hypot(ix,iy);
  if(P.drive){if(P.flop){trac.v=damp(trac.v,0,6,dt);P.speed=0;return}const go=cl(hold.go+(window.PAD?.r2>.15?PAD.r2:0)+(iy>.35&&!phone?1:0)),bk=cl(hold.back+(window.PAD?.l2>.15?PAD.l2:0)+(iy<-.35&&!phone?1:0));P.steer=damp(P.steer,cl(ix,-1,1),7,dt);const gm=M.grassAt(trac.x,trac.z),top=mix(15,10.5,gm[0]*(.5+gm[1]*.5));const w=go?top:bk?-5:0;trac.ac=(w-trac.v)*.2;trac.v+=cl(w-trac.v,-14*dt,(go&&trac.v>=0?7.5:14)*dt);const k=trac.v/2.6*Math.tan(P.steer*.5);trac.yaw-=cl(k,-2.1,2.1)*dt;let nx=trac.x+sin(trac.yaw)*trac.v*dt,nz=trac.z+cos(trac.yaw)*trac.v*dt;const a=M.collide(nx+sin(trac.yaw)*.9,nz+cos(trac.yaw)*.9,.0,1.05,1.6),b=M.collide(nx-sin(trac.yaw)*.8,nz-cos(trac.yaw)*.8,.0,1.05,1.6);if(a[2]||b[2]){nx=(a[0]-sin(trac.yaw)*.9+b[0]+sin(trac.yaw)*.8)/2;nz=(a[1]-cos(trac.yaw)*.9+b[1]+cos(trac.yaw)*.8)/2;if(abs(trac.v)>5){Snd.play('land');C.shake=.12}trac.v*=.86}trac.x=nx;trac.z=nz;P.speed=abs(trac.v);thump-=dt*(1+abs(trac.v)*.35);if(thump<0){thump=.13;Snd.play('engine',1+abs(trac.v)*.05,.7)}if(abs(trac.v)>5&&Math.random()<dt*14)bits.puff(trac.x-sin(trac.yaw),.1,trac.z-cos(trac.yaw),1,[.4,.5,.25]);P.air=0;P.hidden=0;
    if(lk.id==-1){C.fl-=dt;if(C.fl<0&&abs(trac.v)>1)C.yaw+=angd(C.yaw,trac.yaw)*min(1,dt*1.7)}return}
  const slow=S.spring<=0?.5:1;let sp=0;
  if(il>.12&&!P.flop&&!P.act){const run=keys.shift||jy.id!=-1&&il>.88,a=C.yaw+atan2(-ix,iy),gm=M.grassAt(P.x,P.z),y=P.y<1.6?gm[0]*gm[1]:0;sp=(run?7.6:il>1?4.2:mix(1.4,5.2,min(1,il)))*slow*(1-y*.22);if(run&&!P.air)m.spend(TUNE.run*dt);P.yaw+=angd(P.yaw,a)*min(1,dt*(P.air?5:13))}
  P.speed=damp(P.speed,sp,sp>P.speed?11:15,dt);if(P.speed<.05)P.speed=0;let nx=P.x+sin(P.yaw)*P.speed*dt,nz=P.z+cos(P.yaw)*P.speed*dt;[nx,nz]=M.collide(nx,nz,P.y,.42);for(const w in N){if(w=='tully'||w=='bro')continue;const p=N[w].root.position,d=hypot(nx-p.x,nz-p.z),r=w=='dozer'?1.6:.95;if(d<r&&abs(P.y-p.y)<2){nx=p.x+(nx-p.x)/d*r;nz=p.z+(nz-p.z)/d*r}}
  if(P.y<2.4){for(const[o,r]of[[0,1.35],[-2.7,1.3]]){const a=trac.x+sin(trac.yaw)*o,b=trac.z+cos(trac.yaw)*o,d=hypot(nx-a,nz-b);if(d<r+.2){nx=a+(nx-a)/(d||1)*(r+.2);nz=b+(nz-b)/(d||1)*(r+.2)}}}
  P.x=nx;P.z=nz;const f=M.floorAt(P.x,P.z,P.y);
  if(P.air){P.vy-=19*dt;P.y+=P.vy*dt;if(P.y<=f&&P.vy<=0){P.y=f;P.air=0;if(P.vy<-6){Snd.play('land');bits.puff(P.x,P.y,P.z,6)}P.vy=0}}else if(P.y-f>.75){P.air=1;P.vy=0}else P.y=damp(P.y,f,22,dt);
  if(!P.air&&P.speed>.4){stepD+=P.speed*dt;const st=P.speed>5.6?1.55:1.05;if(stepD>st){stepD=0;Snd.play(P.speed>5.6?'steprun':'step',.9+Math.random()*.2);if(P.speed>5.6)bits.puff(P.x,P.y,P.z,2,P.y>2?[.3,.2,.13]:[.6,.55,.35])}}
  const g=M.grassAt(P.x,P.z);P.hidden=!P.drive&&P.y<1.8&&(g[0]>.6&&g[1]>.62||P.z<-44&&P.x>-50&&P.x<-8&&P.y<4||P.x>M.SHED.x0&&P.z<M.SHED.z1)?1:0;
  if(lk.id==-1&&P.speed>1){C.fl-=dt;if(C.fl<0&&(phone||il>0)){const a=angd(C.yaw,P.yaw);if(abs(a)<2.2)C.yaw+=a*min(1,dt*.75)}}
}
function lowSide(a,now){let b=1e9,r=.35;for(const k of[now,.35,-.35,.9,-.9,1.5,-1.5,2.3,-2.3]){let c=k===now?0:.3+abs(k-now)*.15;for(let i=1;i<=7;i++){const x=P.x-sin(a+k)*.7*i,z=P.z-cos(a+k)*.7*i;if(M.collide(x,z,P.y+.4,.5,.5)[2])c+=1}if(c<b){b=c;r=k}}return r}
function camera(dt){const S=m.S;let fov=innerWidth<innerHeight?62:50,fx=6.4,near=3.2,far=34,amt=1;C.shake=max(0,C.shake-dt*.35);
  if(mode=='title'){const a=clock*.05-.5,w=innerWidth/innerHeight;F_.set(-3+0*a,4.1,1);const d=w>1?1:1.2;cam.position.set(-6.9+sin(a)*.8,4.35,5.6*d+cos(a)*.5);const off=w>1.1?1.9:0;D_.set(-3.2-off,w>1.1?4.25:5.0,1.2);cam.lookAt(D_);fx=5;far=22;P.x=-3;P.z=1;P.y=M.BED.soil;P.yaw=-.55;P.speed=0;P.flop=0}
  else if(cine){cine.t+=dt;const s=cine.s,k=cine.t*.16;if(!s.fix)cam.position.set(s[0]+k*(s[3]-s[0])*.05,s[1]+k*.12,s[2]+k*(s[5]-s[2])*.05);D_.set(s[3],s[4],s[5]);cam.lookAt(D_);fx=cam.position.distanceTo(D_);far=max(20,fx*2);fov=s[6]||fov}
  else{let tx=P.x,ty=P.y+1.35,tz=P.z,d=C.dist,pit=C.pitch,yaw=C.yaw;const low=(P.flop||mode=='caught')&&nana.out;C.low=damp(C.low||0,low?1:0,3.5,dt);if(P.drive){d*=1.55;ty+=.7}
    C.d=damp(C.d,d,6,dt);const cp=cos(pit),dx=-sin(yaw)*cp,dy=sin(pit),dz=-cos(yaw)*cp;let q=C.d;for(let i=1;i<=14;i++){const r=C.d*i/14,x=tx+dx*r,y=ty+dy*r,z=tz+dz*r;const c=M.collide(x,z,y+.62,.25,.1);if(c[2]||y<M.floorAt(x,z,y+.1)+.25&&i<4&&0){q=max(3.5,r-.5);break}}C.q=C.q===undefined?q:q<C.q?damp(C.q,q,18,dt):damp(C.q,q,4,dt);let x=tx+dx*C.q,y=ty+dy*C.q,z=tz+dz*C.q;y=max(y,M.floorAt(x,z,y+.4)+.45);if(P.z<-44&&P.y<4&&P.x<-8&&P.x>-50)y=min(y,5.6);
    C.tk=damp(C.tk||0,UI.open=='talk'&&C.who&&mode=='play'?1:0,4.5,dt);
    if(C.tk>.01&&C.who){const w=C.who,e=ss(0,1,C.tk),a=atan2(w.x-P.x,w.z-P.z),sp=hypot(w.x-P.x,w.z-P.z),big=w.y>3&&w.x>40?1.5:1,d=(4.1+sp*.55)*big,mx=mix(P.x,w.x,.55),mz=mix(P.z,w.z,.55),my=mix(P.y,w.y,.55)+1.15*big;
      if(!C.side){let b=1e9;for(const k of[.95,-.95,.6,-.6,.3,-.3]){let c=abs(k-.95)*.2;for(let i=1;i<=8;i++){const q=d*i/8,X=mx-sin(a+k)*q,Z=mz-cos(a+k)*q;if(M.collide(X,Z,my+.4,.35,.3)[2]||M.floorAt(X,Z,my)>my-.1)c+=1}if(c<b){b=c;C.side=k}}}
      const X=mx-sin(a+C.side)*d,Z=mz-cos(a+C.side)*d;x=mix(x,X,e);y=mix(y,max(my+.55,M.floorAt(X,Z,my)+.4),e);z=mix(z,Z,e);tx=mix(tx,mx,e);tz=mix(tz,mz,e);ty=mix(ty,my-.35,e);fov=mix(fov,innerWidth<innerHeight?56:40,e)}
    if(C.low<=.01)C.lowk=undefined;if(C.low>.01){const a=atan2(nana.x-P.x,nana.z-P.z),e=ss(0,1,C.low),lk_=C.lowk=C.lowk===undefined?lowSide(a,.35):damp(C.lowk,lowSide(a,C.lowk),2.5,dt),lx=P.x-sin(a+lk_)*4.3,lz=P.z-cos(a+lk_)*4.3,ly=max(P.y,M.floorAt(lx,lz,P.y+.4))+.75;x=mix(x,lx,e);y=mix(y,ly,e);z=mix(z,lz,e);const nd=hypot(nana.x-P.x,nana.z-P.z),up=min(17,4.5+nd*.34);tx=mix(tx,mix(P.x,nana.x,.6),e);tz=mix(tz,mix(P.z,nana.z,.6),e);ty=mix(ty,P.y+up*.62,e);fov=mix(fov,62,e);far=mix(far,60,e)}
    const s=C.shake;cam.position.set(x+sin(clock*61)*s*.3,y+sin(clock*53)*s,z);D_.set(tx,ty+sin(clock*47)*s*.4,tz);cam.lookAt(D_);fx=hypot(x-P.x,z-P.z)+.3;if(UI.open=='talk')far=26}
  if(abs(cam.fov-fov)>.05){cam.fov=fov;cam.updateProjectionMatrix()}
  post.DN.uniforms.foc.value.set(max(2.5,fx),near,far,amt)}
function draw(){cam.updateMatrixWorld();cam.getWorldDirection(D_);const v=new T.Vector3(D_.x,0,D_.z).normalize(),p=cam.position;L.follow(new T.Vector3(p.x,0,p.z),v);for(const[i,g]of W.grass.entries())g.userData.u.uC.value.set(p.x+v.x*(i?34:14),p.y,p.z+v.z*(i?34:14));U.uYou.value.set(P.x,P.y,P.z,mode=='title'?0:P.drive?1.6:1);
  const s=F_.copy(L.dir).multiplyScalar(400).add(p).project(cam),f=D_.dot(L.dir);post.GR.uniforms.sp.value.set(s.x*.5+.5,s.y*.5+.5,0);post.FN.uniforms.ray.value.setFromColor(L.sun.color).multiplyScalar(max(0,f)**2*.4*(1-L.night)*(1-L.rain));post.FN.uniforms.tintS.value.copy(L.tint);post.FN.uniforms.t.value=(clock*60|0)%97;
  if(shN++%Q.sh==0)R.shadowMap.needsUpdate=true;R.shadowMap.autoUpdate=false;R.info.reset();post.draw(sc,cam)}
// ---------- the fair ----------
function end(){const S=m.S;fairT=0;S.rain=0;L.rain=0;U.uWet.value=0;P.drive=0;$('body').classList.remove('driving');Object.assign(P,{x:M.FAIR.x-6.5,z:M.FAIR.z+7,yaw:2.4,flop:1,act:''});P.y=M.ground(P.x,P.z);Snd.play('creak');const nr=nana.r.root;nr.visible=true;nr.position.set(M.FAIR.x+3,0,M.FAIR.z-13);nr.rotation.y=-.2;nana.r.can.visible=false;for(let i=0;i<60;i++)nana.r.tick(.05,{speed:0,bend:.7});
  const X=M.FAIR.x,Z=M.FAIR.z;UI.say(WHO.nana,[ln('nana.fair.2'),ln('nana.fair.1')],()=>fade(()=>{const rr=(G.v_pumpkin.boundingSphere?.radius||1)*6.6;W.ribbon.visible=true;W.ribbon.scale.setScalar(1.25);W.ribbon.position.set(X+.6-3.0,5.6,Z+.4+rr*.93);W.ribbon.rotation.set(-.12,-.42,0);S.done=1;S.t=.72;Snd.play('fanfare');nr.visible=false;S.met.end=1;save();
    const a=[X-9,3.4,Z+15,X+.6,4.6,Z],gt=[P.x+2.2,1.2,P.z+4.6,P.x+.2,1.1,P.z,40];
    cards([1,2,3,4,5,6].map(i=>ln('end.'+i)),[a,[14.5,6.4,51,19,8.2,61.6],[P.x+7,1.6,P.z+8,X-1,6,Z-3],gt,[P.x+1.8,1.5,P.z+3.6,P.x+.1,1.2,P.z,34],[P.x+1.9,2.0,P.z+4.4,P.x,1.2,P.z,36]],()=>{nr.visible=false;P.flop=0;S.spring=S.springMax;Snd.play('wind');P.act='cheer';P.actT=0;P.dur=1.6;C.yaw=PI+.4;play();UI.card(['The garden is yours','Keep growing, find Pop’s marbles, or just drive around. Nana will be out tomorrow.'],'The end, and the start',UI.icon.sunflower)});
    const step=()=>{if(mode!='cine')return;const t=$('#cards p').textContent;if(t==ln('end.2')){W.ribbon.position.set(19,9.2,61.75);W.ribbon.rotation.set(0,PI,0);W.ribbon.scale.setScalar(1.6)}if(t==ln('end.6')){P.flop=0;P.yaw=.4;S.spring=S.springMax}else P.flop=1;if(t==ln('end.3')||t==ln('end.4')||t==ln('end.5')||t==ln('end.6')){nr.visible=true;nr.position.set(P.x-4,-6.4,P.z-9);nr.rotation.y=.25;S.t=.76;nana.r.tick(.016,{speed:0,bend:t==ln('end.3')?0:1})}else nr.visible=false;if(t==ln('end.6')&&!P.act){P.act='wind';P.actT=0;P.dur=1.2;Snd.play('wind')}setTimeout(step,33)};step()}))}
boot().catch(e=>{console.error(e);$('#load p').textContent='Something went wrong while loading. Reload to try again.'});
