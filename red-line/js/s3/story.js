// Stop three, The Light on the Tracks: the lantern, the light that answers it, and the way across
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,LOOSE,isIn,scene} from './gfx.js';
import {W,H,TR,SPOT,put,reset,hgt,surf,hisTick,trainTick,pencilAt,CB,tick as wtick} from './world.js';import {onl,cx,PZ,HK,SHED,LOCK,DOOR,SF,TOP} from './line.js';import {yardTick,resetYard} from './yard.js';
import {LAN,handTick} from './extras.js';import {push,gate,dist,ground} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes} from '../ctl.js';import {mark,spot} from '../pencil.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
export const TUNE={walk:1.8,run:3.2,runL:2.5,eye:1.60,front:1.5,behind:1.9,arrive:8.2};
export const S={mode:'off',step:'note',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0};
export const STEPS=['note','shed','key','lantern','light','post1','post2','post3','train','relight','hang','leave'];const at=n=>STEPS.indexOf(S.step)>=STEPS.indexOf(n);
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=t;};
const pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o});
const drumY=()=>ground(-7.2,-8.5);
function goal(){const f=S.f;if(S.mode!=='play'||S.got)return '';if(S.hd)return S.hd.back?'He has stopped behind you. Stand still.':'He has stopped. Stand still.';switch(S.step){
 case'note':return 'Read the red note on the crossing sign';
 case'shed':return isIn(P.x,P.z)?'Read the book on the bench':'Look in the shed by the track';
 case'key':return !f.key?'Find the key, where the oil is':'Take the oil can';
 case'lantern':return f.open?'Take the lantern':'Unlock the iron locker in the shed';
 case'light':return 'Fill the lantern and light it';
 case'post1':return S.sig?'':'Walk up the track to the first post';
 case'post2':return S.sig||S.gap?'':S.turn?'':'Walk to the next post. Stop when he stops.';
 case'post3':return S.sig?'':S.turn?'Turn around':'Walk to the last post. Stop when he stops.';
 case'train':return S.tc>1?'He gave you the stop. Get off the rails.':'';
 case'relight':return S.wait?'':'Light the lantern again';
 case'hang':return f.hung?'':'Hang the lantern on the hook, out on the trestle';
 case'leave':return f.three?'Walk back to the truck':f.gone?'Read the note under the hook':'';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f;switch(S.step){case'note':return hAt(1);case'shed':return isIn(P.x,P.z)?hAt(3):hAt(W.door.to<.5?2:3);case'key':return f.key?hAt(5):hAt(4);case'lantern':return f.open?hAt(7):hAt(6);
 case'post1':case'post2':case'post3':if(S.sig||S.gap||S.hd)return null;if(S.turn)return[H.p[0],H.p[1],H.p[2]];return hAt(8+ +S.step[4]);case'train':return S.tc>1?onl(P.z,3.2,.6):null;case'hang':return f.hung?null:hAt(13);case'leave':return f.three?[4,1,6]:f.gone?hAt(14):null;}return null;}
export const under=hgt;
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='gurdon'?s:null;};const save=()=>store.set('save',{at:'gurdon',step:S.step,f:{...S.f},time:S.time,caught:S.caught});
function step(n){S.step=n;S.cn=0;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let y0=0,mv=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10){IN.use=0;closePaper();}});}
const NOTE='<p>It is not yours.</p><p>Light it before you walk.</p><p>Do what he does.</p>',LOG=`<h3>Section book, L. C. &amp; N. Railway</h3><p><b>June 3.</b> Walked to the trestle and back. All sound.</p><p><b>June 9.</b> There is a lantern hung on the trestle, old kind, clear glass. Clean as a plate. Nobody on this section will say whose it is. Mr. Teel walked this line before me and he has been dead eleven years.</p><p><b>June 10.</b> Took it home. My boy wanted it.</p><p><b>June 14.</b> Light on the track by the trestle, low down, going side to side. Like a man looking for something he dropped.</p><p><b>June 15.</b> I swung mine at it. It swung back. Well, that is only the rule. You give a man his signal back so he knows you seen him.</p><p><b>June 20.</b> It come as far as the shed. It never comes up to the house. It only wants to know is somebody there.</p><p><b>June 28.</b> High water took a pile out from under the trestle in the night. Nobody flagged the 2:10. There has always been a light on that bridge on a bad night. I never thought to wonder who was holding it.</p><p><b>June 29.</b> Lantern is back in the shed. I got as far as the door with it. The key is where the oil is. I can't walk that line.</p>`;
// ---- what can be touched
const post=i=>{const p=onl(PZ[i],2.05);return[p[0],ground(p[0],p[2])+1.25,p[2]];};let HOT=[];
export function build(){const pc=pencilAt();mark(THREE,scene,{id:'gurdon',lines:['Oct. 12. He put his','light down so I could','see to turn around.','They are not all bad. P.'],p:pc.p,ry:pc.ry,w:.125,h:.42,turn:true,size:.20});
 const s=SPOT;HOT=[
 {...spot('gurdon',pc.p,'<p>Oct. 12.</p><p>He put his light down so I could see to turn around.</p><p>They are not all bad.</p><p>P.</p>',(h,c)=>paper(h,c)),face:[-1,0]},
 {p:s.note[0],r:2.2,pri:1,face:[1,0],lab:()=>'Read the note',act(){paper(NOTE,'red');if(S.step==='note')S.onRead=()=>{step('shed');after(.6,()=>say('Somebody wrote this in red, and wrote it neatly.',4.5));};}},
 {p:[-5.62,1.1,-4.1],r:1.9,wide:1,lab:()=>W.door.to<.5?'Open the shed':null,act(){W.door.to=1;pl('creak1',[-5.6,1,-4],.6);}},
 {p:s.log[0],r:1.9,pri:1,lab:()=>'Read the section book',act(){paper(LOG,'pen');if(S.step==='shed')S.onRead=()=>{step('key');glide();};}},
 {p:s.key[0],r:2.3,pri:2,lab:()=>S.step==='key'&&!S.f.key?'Take the key':null,act(){S.f.key=1;LOOSE.key.visible=false;pl('key',s.key[0],.9);if(S.f.tin)step('lantern');else save();}},
 {p:[s.tin[0][0],s.tin[0][1]+.14,s.tin[0][2]],r:1.9,pri:1,lab:()=>S.step==='key'&&!S.f.tin?'Take the oil can':null,act(){S.f.tin=1;LOOSE.tin.visible=false;pl('tin',s.tin[0],.8);if(S.f.key)step('lantern');else save();}},
 {p:s.lock[0],r:1.8,pri:1,wide:1,lab:()=>S.f.open?null:S.step==='lantern'?'Unlock the locker':S.step==='shed'||S.step==='key'?'Try the locker':null,act(){if(S.step!=='lantern'){pl('locked',s.lock[0],.7);say('Locked.',2.2);return;}S.f.open=1;pl('padlock',s.lock[0],.9);LOOSE.lock.visible=false;after(.5,()=>{W.lk.to=1;pl('locker',s.lock[0],.8);});save();}},
 {p:[LOCK[0],SF+.92,LOCK[2]+.05],r:1.9,pri:2,wide:1,lab:()=>S.step==='lantern'&&S.f.open&&W.lk.v>.6?'Take the lantern':null,act(){take();pl('lantern',[LOCK[0],.6,LOCK[2]],.8);say('It is lighter than it looks. The glass is clean.',4.5);step('light');torch.on=true;}},
 {any:1,lab:()=>S.step==='light'&&LAN.k>.9&&!S.busy?'Fill it and light it':null,act(){S.busy=1;snd.play('oil',{v:.8});after(1.7,()=>snd.play('match',{v:.7}));after(2.5,()=>{lightUp();S.busy=0;S.f.lit=1;step('post1');after(1.4,()=>{Object.assign(H,{on:1,z:-76,s:0,low:0,red:0,mv:0,sw:0,dip:0,pow:1});pl('lantern',onl(-60,0,1),.7,{ref:14});say('There is another one, down the line.',4.5);});});}},
 ...PZ.map((z,i)=>({p:post(i),r:2.6,wide:1,pri:1,lab:()=>S.sig||S.turn||S.hd||S.gap?null:S.step==='post'+(i+1)&&Math.abs(P.z-z)<2.6?['Raise the lantern, and lower it','Hold the lantern still','Raise the lantern, and lower it'][i]:null,act(){signal(i);}})),
 {any:1,lab:()=>S.step==='relight'&&!S.busy&&!S.wait?'Light the lantern':null,act(){S.busy=1;snd.play('match',{v:.8});after(.9,()=>{lightUp();S.busy=0;S.f.re=1;step('hang');after(1.5,()=>{S.dip=1.2;});});}},
 {p:[HK[0],1.75,HK[2]],r:2.1,wide:1,pri:2,lab:()=>S.step==='hang'&&!S.f.hung?'Hang it on the hook':null,act(){hang();}},
 {p:[10.785,1.38,-109.45],r:2.3,wide:1,pri:1,lab:()=>S.step==='leave'&&S.f.gone&&!S.f.three?'Read the note':null,act(){paper('<p>He is not looking for it any more.</p>'.slice(0,0)+'<p style="font-size:1.15em">Good. That is three.</p>','red');S.onRead=()=>{S.f.three=1;save();torch.on=true;S.bk=P.z;};}}];}
function take(){LAN.on=1;LAN.at=null;LAN.lit=0;}
function lightUp(){LAN.on=1;LAN.at=null;LAN.lit=1;torch.on=false;torch.mode=1;pl('whoof',[P.x,1.2,P.z],.5);}
// while the book is being put down, something goes by outside
function glide(){after(1.2,()=>{S.gl={t:0};snd.play('squeak',{loop:true,id:'sq',v:.7,at:[-10,1,0],ref:3});});}
function glideTick(dt){const g=S.gl;if(!g)return;g.t+=dt;const k=clamp(g.t/6.5);H.on=k<.94?1:0;H.base=drumY();const x=lerp(-12.5,-4.6,k),z=-1.15;H.z=z;H.s=x-cx(z);H.mv=1.1;if(k>=1){S.gl=null;H.on=0;H.base=undefined;snd.stop('sq',.5);}}
// ---- signals: up and down, or held still
function signal(i){S.sig={i,t:0};P.lock=1;snd.stop('sq',.2);H.mv=0;}
function sigTick(dt){const g=S.sig;if(!g)return;g.t+=dt;const t=g.t,i=g.i;
 if(i===1){LAN.up=damp(LAN.up,1,4,dt);if(t>1.4&&!g.a){g.a=1;H.on=0;pl('hush',H.p,.4,{ref:8});}if(t>2.6&&!g.b){g.b=1;Object.assign(H,{z:P.z-9.5,s:0,on:1,low:0,red:0,dip:.42,pow:1});pl('lantern',onl(P.z-9.5,0,1),1,{ref:5});}
  if(t>5.6&&!g.c){g.c=1;H.on=0;pl('hush',H.p,.6,{ref:5});}if(t>6.3){S.sig=null;P.lock=0;S.gap=1;H.dip=0;say('It isn\'t there.',3.2);after(2.6,()=>{Object.assign(H,{z:P.z+8,s:-.25,on:1,mv:0,low:0});S.gap=0;S.turn={t:0};S.back=8;step('post3');pl('squeak1',onl(P.z+8,0,1),1,{ref:5});});}return;}
 const u=t<1.9?Math.sin(clamp(t/1.9)*Math.PI*2-Math.PI/2)*.5+.5:0;LAN.up=lerp(LAN.up,u*1.5,1-Math.exp(-14*dt));LAN.vz+=(rnd()-.5)*dt*3;if(!g.k&&t>.2){g.k=1;snd.play('lantern',{v:.5});}
 if(i===0){if(t>2.3&&!g.a){g.a=1;pl('lantern',H.p,.9,{ref:12});}if(t>2.3&&t<4.4)H.dip=(Math.sin((t-2.3)/2.1*Math.PI*2-Math.PI/2)*.5+.5)*1.15;if(t>4.5){H.dip=0;S.sig=null;P.lock=0;LAN.up=0;S.f.sw=1;step('post2');say('It swung back.',4);S.front=34;}return;}
 if(t>.4&&!g.a){g.a=1;H.on=0;snd.stop('sq',.2);}if(t>3.2){S.sig=null;LAN.up=0;stopSignal();}}
// ---- the one time it does not answer in kind
function stopSignal(){P.lock=0;S.tc=(S.tc||0)+1;step2('train');S.tr={t:0};S.f.tr=1;Object.assign(H,{thr:1,on:1,z:-113.2,s:0,low:0,red:1,mv:0,sw:0,dip:.25,base:TOP,pow:1.7});snd.play('clank',{loop:true,id:'ck',v:1,at:onl(-112,0,1.2),ref:9});after(.8,()=>say('That is not what you gave it.',3.6));after(4.6,()=>say('The rails are humming.',3.6));snd.play('rails',{loop:true,id:'rail',v:0});}
const step2=n=>{const c=S.tc;step(n);S.tc=c;};
function trTick(dt){const R=S.tr;if(!R)return;R.t+=dt;const t=R.t,A=TUNE.arrive+Math.min(3,(S.tc-1)*1.1),z0=P.z;H.sw=Math.sin(t*5.6)*1.15*(t<A+3?1:Math.max(0,1-(t-A-3)));snd.get('rail')?.vol(clamp((t-1.5)/(A-2))*.9,.3);
 if(!TR.on&&!R.go&&t>A-4.4){R.go=1;TR.on=1;TR.t=0;TR.z=-94+TR.v*4.4;snd.play('train',{id:'tr',v:1});}
 if(R.go&&TR.on){const s=Math.abs(P.x-cx(P.z)),f=P.z-TR.z;S.near=ss(-70,-6,f)*(s<2.35?1:.35);if(f>0&&f<TR.len+2&&s<2.25&&P.z<14){S.why='You stood where he told you not to.';return caught('train');}
  if(f>0&&s<4.2&&!isIn(P.x,P.z)){const w=P.x>cx(P.z)?1:-1;P.x+=w*dt*.5*ss(4.2,2.2,s);}
  if(!R.out&&f>5){R.out=1;LAN.gutter=1.6;after(.7,()=>{LAN.lit=0;LAN.gutter=0;snd.play('puff',{v:.9});});}}
 if(R.go&&!TR.on&&!R.end){R.end=t;S.near=0;snd.stop('tr',.05);snd.stop('rail',.6);snd.stop('ck',.3);H.red=0;H.on=0;H.sw=0;W.quiet=1;after(1.0,()=>say('No train. The weeds between the rails are still moving.',4.8));S.f.veil=1;
  after(3,()=>{Object.assign(H,{on:1,z:-133,s:0,low:0,red:0,sw:0,dip:0,pow:1.4,base:TOP});});after(6.6,()=>{say('Out. Down the line, his is still burning.',4.8);});S.wait=1;after(7.6,()=>{S.wait=0;S.tr=null;step('relight');});}}
// ---- the hook
function hang(){S.f.hung=1;LAN.at=[HK[0],HK[1]+.012,HK[2]];LAN.atR=.4;LAN.on=0;LAN.vx=.8;torch.mode=0;pl('lantern',HK,1);say('It hangs there as if it had never been gone.',4.5);save();S.hg={t:0};H.on=0;}
function hangTick(dt){const g=S.hg;if(!g)return;g.t+=dt;const t=g.t,L=LAN;U.hP.value.copy(L.lp);const f=(L.lit??0)*L.flick*2.0;
 if(t<5.4){lampL(f);return;}
 if(!g.a){g.a=1;pl('squeak1',HK,.9);}const u=t-5.4;let y=0,x=HK[0],z=HK[2];if(u<3.4){y=(Math.sin(clamp((u-.5)/2.6)*Math.PI*2-Math.PI/2)*.5+.5)*.42;x-=.22*ss(0,.6,u);y-=.55*ss(2.6,3.4,u);if(u>.6&&!g.b){g.b=1;say('The light goes up, and down. Come ahead.',5);pl('lantern',HK,.8);}}
 else{const w=u-3.4;if(!g.c){g.c=1;snd.play('squeak',{loop:true,id:'sq',v:.9,at:HK,ref:4});}const d=w*1.25,out=ss(0,2.4,w),zz=-109.45-Math.max(0,d-1.6),c=onl(zz,2.28*(1-out),0);x=c[0];z=c[2];y=-.55+Math.abs(Math.sin(w*3.4))*.045;snd.get('sq')?.at([x,1.2,z]);if(w>17){L.lit=Math.max(0,1-(w-17)/3);}
  if(w>7&&!g.n){g.n=1;S.f.gone=1;LOOSE.note3.visible=true;step('leave');}if(w>21){S.hg=null;L.lit=0;LOOSE.lan.visible=false;snd.stop('sq',1);H.on=0;U.hC.value.set(0,0,0);return;}}
 L.at=[x,HK[1]+.012+y,z];if(u>3.4){L.vx+=Math.sin(u*6.8)*dt*5;}lampL(f);}
const lampL=f=>{U.hC.value.set(f,f*.60,f*.27);U.hG.value=.22;};
// ---- keeping pace: he walks when you walk, and stops when he likes
const HOLDS={post2:[-37,-49],post3:[-67,-77,-88]};
function hold(back){S.hd={t:0,back,mv:0,still:0,dur:rnd(2.4,3.6)};H.mv=0;H.low=1;H.red=back?.85:.7;snd.stop('sq',.12);pl('squeak1',H.p,.6,{ref:back?4:10,r:.8});S.nh=(S.nh||0)+1;if(S.nh===1&&!back)after(1.0,()=>say(S.f.st?"It has stopped. You didn't stop first, this time.":'It has stopped. It is waiting for you to.',4));}
function paceTick(dt){const st=S.step;if(!H.on||S.sig||S.gap||!(st==='post1'||st==='post2'||st==='post3'))return;const back=st==='post3',sp=P.sp,h=S.hd;
 if(h){h.t+=dt;const gr=(back?TUNE.behind:TUNE.front)+Math.min(2,(S.cn||0)*.35);if(sp>.25){h.still=0;if(h.t>gr){h.mv+=sp*dt;S.near=clamp(h.mv/.55);if(h.mv>.55){S.why='He stopped. You did not.';return caught('hold');}}}else{h.still+=dt;h.mv=Math.max(0,h.mv-dt*.3);}
  if(h.still>h.dur&&h.t>gr){S.hd=null;S.near=0;H.low=0;H.red=0;S.go=1.1;pl('lantern',H.p,.7,{ref:back?4:10});}return;}
 S.near=damp(S.near||0,0,4,dt);if(S.go>0){S.go-=dt;H.dip=Math.sin(clamp(1-S.go/1.1)*Math.PI)*.35;}
 if(S.turn){const T=S.turn;T.t+=dt;cam.getWorldDirection(fwd);const dx=H.p[0]-P.x,dz=H.p[2]-P.z,l=hyp(dx,dz)||1,c=(dx*fwd.x+dz*fwd.z)/l;const w=T.t;if(c>.80){T.s=(T.s||0)+dt;if(T.s>.35){S.turn=null;say('It is behind you. It is holding very still.',4.5);S.f.bh=1;save();}}return;}
 const mv=sp>.35;H.thr=back?4.5:1;H.mv=damp(H.mv,mv?sp:0,mv?8:10,dt);if(back){const dw=Math.max(0,S.pz-P.z);S.back=Math.max(4.6,(S.back||8)-dw*.10);H.z=lerp(H.z,P.z+S.back,1-Math.exp(-(mv?2.6:3.2)*dt));if(H.z<P.z+4.4)H.z=P.z+4.4;H.s=damp(H.s,-.25,2,dt);}
 else{const dw=Math.max(0,S.pz-P.z);if(st==='post1'){if(H.z<P.z-36)H.z+=dw*1.0;else H.z-=dw;}else{S.front=Math.max(21,(S.front||34)-dw*.45);H.z=Math.min(H.z+dw*.45,P.z-20)-dw*.9;H.z=Math.max(H.z,P.z-S.front-8);if(H.z>P.z-S.front)H.z=P.z-S.front;}}
 if(st==='post1'&&!S.f.st&&S.wk&&!mv&&P.sp<.05){S.st=(S.st||0)+dt;if(S.st>.5){S.f.st=1;say('It stopped.',3);}}else if(mv)S.wk=(S.wk||0)+dt>1.5?1:S.wk;if(mv){S.wa=(S.wa||0)+dt;if(S.wa>1.5)S.wk=1;S.st=0;}
 const q=snd.get('sq');if(mv&&H.on){if(!q)snd.play('squeak',{loop:true,id:'sq',v:back?.9:.8,at:H.p,ref:back?3:11,fade:.2});else q.at(H.p);}else if(q)snd.stop('sq',.25);
 const L=HOLDS[st];if(L&&mv&&P.z>PZ[st==='post2'?1:2]+3){for(const z of L)if(P.z<z&&!S.done[z]){S.done[z]=1;if(P.z>z-6)hold(back);break;}}}
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null;if(S.reading||P.lock||S.mode!=='play'||S.got)return;cam.getWorldDirection(fwd);const ins=isIn(P.x,P.z);for(const h of HOT){if(h.any){const l=h.lab();if(l){any=h;h.L=l;}continue;}const p=h.p;to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.4)continue;if(h.face&&(P.x-p[0])*h.face[0]+(P.z-p[2])*h.face[1]<.1)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.76:lerp(.95,.84,clamp(1.25-d*.55))))continue;const l=h.lab();if(!l)continue;if(!h.wide&&ins!==isIn(p[0],p[2]))continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(!hot)hot=any;}
// ---- the state of things at any point in the night
function setup(n,f){if(n==='train'){n='post3';f.bh=1;}const i=STEPS.indexOf(n);S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=null;S.sig=S.hd=S.turn=S.tr=S.gl=S.hg=null;S.gap=S.busy=S.wait=0;S.done={};S.near=0;S.go=0;S.wk=S.wa=S.st=0;S.dip=0;$('paper').hidden=true;P.lock=0;P.vx=P.vz=P.sp=0;reset();
 Object.assign(H,{thr:n==='post3'&&f.bh?4.5:1,on:0,k:0,red:0,redV:0,low:0,lowV:0,mv:0,sw:0,dip:0,base:undefined,pow:1});Object.assign(TR,{on:0,k:0,by:0});torch.tr=null;U.hC.value.set(0,0,0);Object.assign(LAN,{on:0,at:null,lit:0,up:0,side:0,gutter:0,k:0});torch.mode=0;torch.lit=0;
 if(i>0)W.door.v=W.door.to=i>1?1:0;if(i<3){delete f.open;}if(f.key||i>2)LOOSE.key.visible=false;if(f.tin||i>2)LOOSE.tin.visible=false;if(f.open||i>3){LOOSE.lock.visible=false;W.lk.v=W.lk.to=1;}
 if(i<4)LAN.at=[...SPOT.lan[0]],LAN.atR=.5;else{take();LAN.k=1;if(i>4&&n!=='relight')LAN.lit=1;}
 LOOSE.lan.visible=true;if(n==='hang'&&f.hung){delete f.hung;}if(n==='leave'){LAN.on=0;torch.mode=0;LAN.lit=0;LAN.at=[HK[0],-9,HK[2]];LOOSE.lan.visible=false;f.gone=1;}LOOSE.note3.visible=n==='leave';
 if(n==='post1')Object.assign(H,{on:1,z:-76,s:0});if(n==='post2'){Object.assign(H,{on:1,z:PZ[0]-34,s:0});S.front=34;}if(n==='post3'){S.back=8;Object.assign(H,{on:1,z:PZ[1]+4,s:-.25});if(!f.bh)S.turn={t:0};}if(n==='relight'||n==='hang')Object.assign(H,{on:1,z:-133,s:0,pow:1.4,base:TOP});
 U.veil.value=i>=9?0:1;S.veil=U.veil.value;Object.assign(FX,{ca:0,red:0,shake:0,flash:0,sat:.86,vig:1,hands:0});
 const o=(z,s,y=0)=>{const p=onl(z,s);return[p[0],p[2],y];},pt={note:[8.6,12.9,1.0],shed:[4.9,8.7,.9],key:[-7.6,-4.4,Math.PI/2],lantern:[-7.4,-5.2,0],light:[-7.2,-5.0,0],post1:[-3.6,-4.0,-.6],post2:o(PZ[0]-.5,.4),post3:f.tr?o(PZ[2]+2.5,.3,-.02):o(PZ[1]-.5,.4),relight:o(-96.5,2.9),hang:o(-97,1.2),leave:o(-110,1.9,-.9)}[n];
 if(n==='post3'&&f.tr){Object.assign(H,{z:PZ[2]+8});for(const z of HOLDS.post3)S.done[z]=1;}P.x=pt[0];P.z=S.pz=pt[1];P.yaw=pt[2];P.pitch=0;P.y=hgt(P.x,P.z);torch.on=i<5&&i>0||n==='leave';torch.k=0;S.dangL=S.dangR=0;edges();resetYard();}
function ambience(){snd.play('nightp',{loop:true,id:'night',v:.75,fade:2});snd.play('drone',{loop:true,id:'drone',v:.35,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});}
export function start(cont){S.mode='play';const s=cont&&saved();S.nh=0;S.tc=0;S.cn=0;if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('note',{});after(1.0,()=>pl('door',[10.4,.8,11.4],.6));after(4,()=>say('The rails are rusted over. Nothing has come through here in years.',5));}ambience();FX.fade=1;S.fadeTo=0;}
function finish(){S.mode='end';P.lock=1;S.fadeTo=1;const t=S.time,c=S.caught;store.set('save',null);S.endT=2.6;S.endA=[t,c];}
// ---- caught
function caught(k){if(S.got||S.mode!=='play')return;S.got={t:0,k,why:S.why,n:S.step,f:{...S.f}};S.caught++;S.cn=(S.cs===S.step?S.cn||0:0)+1;S.cs=S.step;P.lock=2;S.near=0;S.q=[];say('');S.hd=null;S.sig=null;snd.stop('sq',.05);snd.play('lunge',{v:.7});snd.play('boom',{v:1});FX.shake=.8;if(k==='hold'){H.low=0;H.red=1;H.on=1;pl('clank1',H.p,1,{ref:6});}}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const u=g.t;if(g.k==='hold'){// it comes, all at once
  cam.getWorldDirection(fwd);const tz=P.z-(S.step==='post3'?-1:1)*.9;if(S.step==='post3'){P.yaw=damp(P.yaw,Math.round(P.yaw/(2*Math.PI))*2*Math.PI+Math.PI*(P.yaw>Math.round(P.yaw/(2*Math.PI))*2*Math.PI?1:-1),9,dt);}else P.yaw=damp(P.yaw,Math.round(P.yaw/(2*Math.PI))*2*Math.PI,6,dt);P.pitch=damp(P.pitch,0,6,dt);if(u>.35){H.z=damp(H.z,tz,5.5,dt);H.s=damp(H.s,P.x-cx(P.z),6,dt);H.dip=damp(H.dip,.45,5,dt);}H.pow=1+4*ss(.7,1.2,u);H.mv=0;LAN.lit=u>.9?0:1;}
 else{FX.flash=Math.max(FX.flash,.9*ss(.0,.15,u)*(1-ss(.15,.6,u)));}
 FX.ca=1;FX.shake=Math.max(FX.shake,.35);if(u>1.35)FX.fade=1;if(u>2.9){const w=g.why,n=g.n,f=g.f;S.got=null;snd.stopAll(.2);setup(n,f);if(n==='train')S.step='post3';ambience();FX.fade=1;S.fadeTo=0;save();after(.8,()=>say(w,3.6));if(g.k==='train')after(4.8,()=>say('Across the track means stop. Get well off the rails, either side.',5));else if(S.cn>1)after(4.8,()=>say(n==='post3'?'When the squeak stops, he has stopped. Stand still until it starts again.':'When his light drops low, stand still until it comes back up.',5.5));}}
const edges=()=>{$('eL').style.opacity=S.dangL||0;$('eR').style.opacity=S.dangR||0;};
function sides(dt){let q=0;if(!S.got){if(S.hd)q=S.hd.back?.42+.5*S.near:.55*S.near;else if(S.step==='train'&&TR.on)q=.85*S.near;}S.dangL=damp(S.dangL||0,q,7,dt);S.dangR=damp(S.dangR||0,q,7,dt);edges();if(S.near>.15&&(S.beatT=(S.beatT||0)-dt)<0){S.beatT=lerp(1,.45,S.near);snd.beat(.7*S.near);}const d=snd.get('dread');if(d)d.vol(at('post2')&&!at('relight')?.16+(S.step==='post3'?.14:0)+.3*(S.near||0)+(S.hd?.2:0):0,.8);}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;cam0(dt);common(dt);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.mode==='end'){S.endT-=dt;cam0(dt);common(dt);if(S.endT<=0){S.mode='off';snd.stopAll(1.5);on.end(...S.endA);return;}return;}
 S.pz=P.z;walk(dt);pick();$('dot').classList.toggle('on',!!hot&&!hot.any);$('prompt').classList.toggle('on',!!hot);if(hot&&$('prompt').textContent!==hot.L)$('prompt').textContent=hot.L;const ut=hot?hot.L:'';if($('useT').textContent!==ut)$('useT').textContent=ut;$('bUse').classList.toggle('on',!!hot);const o=goal();if($('obj').textContent!==o)$('obj').textContent=o;
 if(IN.use){IN.use=0;hot?.act();}if(IN.light){IN.light=0;if(!P.lock&&!LAN.on){torch.on=!torch.on;snd.play('click',{v:.5});}}$('bLight').classList.toggle('lit',torch.on);$('bLight').style.visibility=LAN.on?'hidden':'';
 if(S.dip>0){S.dip-=dt;H.dip=Math.sin(clamp(1-S.dip/1.2)*Math.PI)*-.4;}
 // not before it is lit
 const early=!at('post1');gate('line',[-15,-15.2,17,-14.9],early);if(early&&P.z<-14.2&&P.sp<.6&&(S.er||0)<S.time){S.er=S.time+9;say('Light it before you walk.',3.5);}
 if(S.step==='hang'&&!S.f.tz&&P.z<-101.5){S.f.tz=1;say('The middle of the trestle is gone. It has been gone for years.',5.5);}
 if(S.step==='leave'&&S.f.three&&!S.f.lst&&S.bk!==undefined&&(P.z>-104.5||(S.bt=(S.bt||0)+dt)>14)){S.f.lst=1;say('You give it back to him.',4.5);after(P.z>-104.5?4.6:9,finish);}
 if(!S.got){sigTick(dt);paceTick(dt);trTick(dt);glideTick(dt);}hangTick(dt);if(!S.sig)LAN.up=damp(LAN.up,0,6,dt);gotTick(dt);sides(dt);cam0(dt);common(dt);}
function walk(dt){let[mx,mz,run]=axes();if(P.lock)mx=mz=0;P.run=run&&!P.lock;const l=hyp(mx,mz),sp=(P.run?(LAN.on?TUNE.runL:TUNE.run):TUNE.walk)*(K.KeyC||K.ControlLeft?.45:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;push(P,.20);if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}
 P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.y=damp(P.y??0,hgt(P.x,P.z),11,dt);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?.98:.70)&&P.sp>.3){P.step=0;const m=surf(P.x,P.z);snd.play('st_'+(m==='dirt'?'leaf':m)+(1+Math.floor(rnd(3))),{v:(P.run?.6:.36)*(m==='wood'?.8:.9),r:rnd(.9,1.1)});}P.turn=0;}
function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);cam.rotation.set(P.pitch+Math.sin(t*.9)*.0025+w(),P.yaw+Math.sin(t*.6)*.003+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,9,dt);if(!S.got||S.got.t<1.3){if(S.fadeTo!==undefined&&!S.got)FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
const inn_=()=>isIn(P.x,P.z);
function common(dt){gate('shed',[-5.78,-4.65,-5.52,-3.55],W.door.v<.5);W.head=1;wtick(dt,S.t);if(!S.hg)hisTick(dt,S.t);trainTick(dt,S.t);U.veil.value=damp(U.veil.value,at('train')&&S.f.veil||at('relight')?0:1,.55,dt);
 U.heldF.value.w=0;torch.pow=damp(torch.pow,11*(hot&&!hot.any?clamp((hyp(hot.p[0]-P.x,hot.p[2]-P.z)**2)/9,.14,1):inn_()?.6:1),4,dt);torch.k=damp(torch.k,torch.on&&!(LAN.on&&LAN.lit)&&!S.got?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;const q=LAN.on?(LAN.lit||0)*LAN.flick*(LAN.dim=damp(LAN.dim??1,S.step==='post3'&&H.on&&!S.turn?.34:1,1.1,dt)):0;torch.lit=damp(torch.lit,q,LAN.lit?20:26,dt);if(torch.lit<.004)torch.lit=0;torch.mode=torch.lit>.02||LAN.lit?1:0;
 handTick(dt,S.t,!S.got&&(torch.on||torch.k>.2),P.bob*.5,Math.min(1,P.sp/1.7),P.yaw);torchPose(cam.position,cam.quaternion,dt,P.yaw);U.gA.value.set(P.x,(P.y||0)+.10,P.z,.21);U.gB.value.set(P.x,(P.y||0)+1.50,P.z,0);yardTick(dt);snd.ears(cam);
 const inn=isIn(P.x,P.z),e=TR.k>50?1.25:torch.lit>.4?1.55:torch.k>.4?1.75:inn?2.6:2.35;S.exp=damp(S.exp,e,1.8,dt);FX.expo=S.exp;U.amb.value=inn?.010:.012;const n=snd.get('night');if(n)n.vol(TR.on||S.hd?.12:W.quiet&&S.step==='train'?.05:inn?.4:.75,.5);}
export function render(){draw(S.t);}
export const dbg={get HOT(){return HOT;},setup,caught,step,H,TR,LAN,W,HOLDS,get hot(){return hot;}};
