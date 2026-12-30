// Stop eight, One Day Short: an oyster camp on pilings, somebody who has to count every shell, and a name you are asked for
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,LOOSE,isIn,scene} from './gfx.js';
import {W,SPOT,DOOR,PLKP,put,reset,hgt,surf,tick as wtick} from './world.js';import {DK,IB,SB,CB,CP,FB,FF,CF,SF,CN,CPD,HEAPS,LAMP,SILL,NOTEP,KNIFE,MARK,BK2,CAN,RADIO,CALP,TRUCK,GAP,FP,deck,roomAt,inShed,inBoat} from './place.js';import {yardTick,resetYard,ring} from './yard.js';import {resetMarsh} from './marsh.js';
import {hand,handTick} from './extras.js';import {C,HA,bodyTick} from './body.js';import {B,PL,TU,place,rest,leave,keeperTick,lay,clearShells,shellAt} from './keeper.js';import {push,gate} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes} from '../ctl.js';import {found} from '../pencil.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
export const TUNE={walk:1.9,run:3.2,eye:1.60,full:30};
export const S={mode:'off',step:'note',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0,n:0};
export const STEPS=['note','sill','fill','shed','camp','wall','boat','plank','far','trail','treize','still','dawn','radio','mark','truck'];const at=n=>STEPS.indexOf(S.step)>=STEPS.indexOf(n);
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=s?t:0;S.wd=0;};
const once=(k,s,t)=>{if(S.f[k])return;S.f[k]=1;say(s,t);},talk=(s,t=4.4)=>say('\u201c'+s+'\u201d',t);
const pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o});
const HUNT={camp:1,wall:1,boat:1,plank:1,far:1};const hunting=()=>HUNT[S.step]||S.step==='shed'&&S.f.sp;
const FIRST=['ice','shed','camp','gal','boat','far'],AT=[[-4.0,15.6],[1.4,-3.9],[-16.3,-3.9],[-14.2,-4.1],[-.9,-20.1],[18,-30.6]];
const safeAt=()=>{const r=roomAt(P.x,P.z);return r>0||inBoat(P.x,P.z)||deck(P.x,P.z)===null;};
function goal(){const f=S.f;if(S.mode!=='play'||S.got||S.hold||S.hd||S.kn)return '';
 if(hunting()&&C.vis&&!safeAt()&&B.near<9&&(B.m==='hunt'||B.m==='climb'))return S.n?'Put down shells. It will stop to count':'Get away from it. There are shells at the shed, the landing and the far porch';
 const r=roomAt(P.x,P.z);switch(S.step){
 case'note':return 'Read the red note on the gas pump';
 case'sill':return f.sl?'Take the bucket':'Look at the window sill of the ice house';
 case'fill':return 'Fill the bucket at the heap of shells by the water';
 case'shed':return inShed(P.x,P.z)?'Light the lamp':B.m==='count'?'Go on past it, to the shed':'Follow the walk out to the shed';
 case'camp':return r===2||r===3?'Light the lamp':'Go on to the house at the end of the west walk';
 case'wall':return f.wl?'Look in the coffee can':'Look at the wall in the bunk room';
 case'boat':return !inBoat(P.x,P.z)&&r!==5?'There is a light on the boat, out the north door':f.th?'Read the paper under the lamp':'Look at the gloves on the shelf';
 case'plank':return f.pk?'Lay the plank over the gap in the east walk':'Take the loose plank on the walk behind the boat';
 case'far':return r===4?S.f.lit?.[5]?'Look at the calendar':'Light the lamp':'Cross to the other house';
 case'trail':return B.lost?'It has lost the trail. Lay some closer to it':S.n<6&&P.z<-20?'Fill the bucket at the heap on the porch':'Lay a trail of shells to the lamp in the shed';
 case'treize':return S.f.tz?(B.lost?'It has lost the trail. Lay some closer to it':B.m==='count'&&B.P===S.T?'Stay with it':'Wait for it'):S.n<13?'Fill the bucket at the bench':'Lay the last thirteen under the lamp';
 case'still':return S.f.kf?'Go back to it, and hold it out':'Take the oyster knife from the bench';
 case'dawn':return S.f.d1?'':'';
 case'radio':return S.rd?'':'The radio is on in the house at the end of the west walk';
 case'mark':return 'Mark the day on the wall in the bunk room';
 case'truck':return 'Go back to the truck';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f;if(hunting()&&C.vis&&!safeAt()&&B.near<9&&(B.m==='hunt'||B.m==='climb'))return S.n?null:nrOf([hAt(8),hAt(9),hAt(10)]);const bp=()=>[C.x,DK+1,C.z];switch(S.step){case'note':return hAt(0);case'sill':return f.sl?hAt(7):hAt(6);case'fill':return hAt(8);case'shed':return hAt(12);case'camp':return hAt(13);case'wall':return f.wl?hAt(17):hAt(16);
 case'boat':return f.th?hAt(20):hAt(19);case'plank':return f.pk?hAt(22):hAt(21);case'far':return f.lit?.[5]?hAt(23):hAt(14);case'trail':return B.lost?bp():S.n<6&&P.z<-20?hAt(10):hAt(24);case'treize':return f.tz?B.lost?bp():null:S.n<13?hAt(9):hAt(24);case'still':return f.kf?bp():hAt(26);case'radio':return S.rd?null:hAt(29);case'mark':return hAt(16);case'truck':return hAt(30);}return null;}
export const under=hgt;
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='rougarou'?s:null;};const save=()=>store.set('save',{at:'rougarou',step:S.step,f:{...S.f},time:S.time,caught:S.caught,x:S.lp,n:S.n});
function step(n){S.step=n;S.cn=0;save();const w={boat:1.5,plank:5,far:2}[n];if(w){if(B.m!=='rest'&&B.near>13)rest(w);else if(B.m==='rest')B.rest=Math.min(B.rest,w);}const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let mv=0,y0=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10){IN.use=0;closePaper();}});}
const NOTE='<p>It will stop to count.</p><p>Thirteen will hold it.</p><p>Find out who, and tell me.</p>',
PROMISE='<p>You asked me one thing and I will do it. I never saw your face. I never knew your boat. A year and a day, and after that we will laugh about it.</p><p>O.</p>',
THANKS='<p>For your hands, since you hurt one on my account.</p><p>I had forgotten people. You talked to me the whole way in, about the price of ice. I don\u2019t believe you knew you were doing it.</p><p>Nine years, and nobody asks me where I was, they only look. It\u2019s all right. I gave my word too.</p><p>O.</p>',
CEL='<p>Odile,</p><p>I got there. He knew me. He had hold of my sleeve until it was light.</p><p>I went to your house to tell you and the door was open and your boots were by it.</p><p>I have not said a word to anyone. I will not. I\u2019m counting now.</p><p>C.</p>';
// ---- a thing held up to look at
const Q0=new THREE.Quaternion(),Q1=new THREE.Quaternion(),E0=new THREE.Euler(),hv=V(),hw=V();
function hold(names,o={}){S.hold={n:names,t:0,o,from:names.map(n=>({p:LOOSE[n].position.clone(),q:LOOSE[n].quaternion.clone()})),out:0};P.lock=1;P.vx=P.vz=0;snd.play('paper',{v:.4,r:.8});}
function holdTick(dt){const h=S.hold;if(!h){if(!S.kn)U.heldF.value.w=0;return;}h.t+=dt;h.k=damp(h.k||0,h.out?0:1,h.out?9:6,dt);const o=h.o;hv.set(o.x||0,o.y||0,-(o.d||.3)).applyQuaternion(cam.quaternion).add(cam.position);Q1.copy(cam.quaternion).multiply(Q0.setFromEuler(E0.set(-(o.tilt??.1),0,0)));h.n.forEach((n,i)=>{const L=LOOSE[n],f=h.from[i];L.position.lerpVectors(f.p,hv,h.k);L.quaternion.slerpQuaternions(f.q,Q1,h.k);});U.heldF.value.set(hv.x,hv.y,hv.z,(o.lit||.55)*h.k);
 if(h.out&&h.k<.03){S.hold=null;P.lock=0;U.heldF.value.w=0;h.n.forEach((n,i)=>{LOOSE[n].position.copy(h.from[i].p);LOOSE[n].quaternion.copy(h.from[i].q);});o.then?.();}}
const dropIt=()=>{const h=S.hold;if(h&&h.t>.9){h.out=1;snd.play('paper',{v:.3,r:1.1});}};
// ---- what can be touched
let HOT=[];const door=(k,x,z,y,ok=()=>true)=>({p:[x,y+1.1,z],r:2.1,wide:1,lab:()=>W.d[k].to<.5&&ok()?'Open the door':null,act(){W.d[k].to=1;pl('creak'+(k==='f'?1:2),[x,y+1,z],.6);}});
const lampHot=(i,ok,then)=>({p:LAMP[i],r:2.7,pri:2,wide:1,lab:()=>ok()&&!S.f.lit?.[i]?'Light the lamp':null,act(){light(i);then?.();}});
function light(i){(S.f.lit??={})[i]=1;W.lk[i]=1;snd.play('match',{v:.5});after(.5,()=>pl('lamp8',LAMP[i],.6));S.lp=AT[i];save();}
const fillAt=(h,y,r=2.2)=>({p:[h[0],y,h[1]],r,wide:1,pri:0,lab:()=>S.f.bk&&S.n<TUNE.full-3&&!S.fl?'Fill the bucket':null,act(){S.fl=.01;snd.play('scoop8',{v:.8});}});
export function build(){const s=SPOT;HOT=[
 {p:NOTEP,r:2.4,pri:1,lab:()=>'Read the note',act(){paper(NOTE,'red');if(S.step==='note')S.onRead=()=>step('sill');}},
 door('i',-5,15.38,.8),door('c',-15.2,-3.97,CF),door('n',-17.75,-8.5,CF),door('b',-19.7,-6.15,CF),door('f',18,-29,FF,()=>at('far')),
 {p:[SILL[0],SILL[1]+.05,SILL[2]],r:2.6,pri:1,both:1,wide:1,lab:()=>S.step==='sill'&&!S.f.sl?'Look at the sill':null,act(){say('Thirteen on the sill. Somebody does this every night.',5.5);S.f.sl=1;}},
 {p:[-5.62,1.05,16.62],r:2.3,pri:2,wide:1,lab:()=>S.step==='sill'&&S.f.sl?'Take the bucket':null,act(){S.f.bk=1;S.n=0;LOOSE.bucket.visible=false;pl('scoop8',[-5.6,1,16.6],.25,{r:1.5});step('fill');}},
 fillAt(HEAPS[1],.9,2.9),fillAt([-3.7,-.6],1.95,2.3),fillAt([20.5,-28.15],1.3,2.4),fillAt([1,-23.2],1.0,2.1),
 lampHot(1,()=>S.step==='shed'&&S.f.sp,()=>{step('camp');after(2.2,()=>say('Two sacks torn open. Every shell has been eaten clean, and set down in rows.',6));}),
 lampHot(2,()=>S.step==='camp',()=>step('wall')),lampHot(5,()=>S.step==='far'),lampHot(3,()=>at('camp')),
 {p:[MARK[0]+.02,MARK[1],MARK[2]],r:2.5,wide:1,pri:1,lab:()=>S.step==='mark'?'Mark the day':S.step==='wall'&&!S.f.wl?'Look at the marks':null,act(){if(S.step==='mark'){markIt();return;}S.f.wl=1;peek(MARK[0],MARK[1],MARK[2],4.6,.62);after(.8,()=>say('Three hundred and sixty-five.',5));save();}},
 {p:CAN,r:2.1,pri:1,wide:1,lab:()=>S.f.wl&&at('wall')?'Look in the coffee can':null,act(){pl('lamp8',CAN,.4,{r:1.4});paper(PROMISE,'pen');if(S.step==='wall')S.onRead=()=>step('boat');}},
 {p:[BK2[0]+.2,CF+1.25,BK2[1]+.2],r:2.1,pri:0,wide:1,lab:()=>at('wall')&&S.step!=='mark'?'Look under the top bunk':null,act(){const f=found();f.rougarou=1;store.set('pencil',f);peek(BK2[0],CF+1.40,BK2[1]+.2,1.8,1.05);after(1.5,()=>paper('<p style="font:600 26px/1.5 Georgia,serif;letter-spacing:.14em;color:#3a2a18;text-shadow:0 1px 0 #efe2bd">OCT 22.<br>I KNOW WHO.<br>NOT SAYING.<br>P.</p>',''));}},
 {p:s.gloves[0],r:2.0,pri:1,lab:()=>at('boat')?'Read what is with the gloves':null,act(){say('A new pair of gloves. Nobody has worn them.',4);paper(THANKS,'pen');S.onRead=()=>{S.f.th=1;chk();};}},
 {p:s.celeste[0],r:2.0,pri:1.4,lab:()=>at('boat')?'Read the paper under the lamp':null,act(){paper(CEL,'pen');S.onRead=()=>{S.f.ce=1;chk();};}},
 {p:[-6.4,1.0,-20.5],r:2.5,wide:1,pri:1,lab:()=>S.step==='plank'&&!S.f.pk?'Take the plank':null,act(){S.f.pk=1;pl('plk8',[-6,1,-20.4],.5);}},
 {p:[GAP[0]-.1,1.0,-19.97],r:2.4,wide:1,pri:1,lab:()=>S.step==='plank'&&S.f.pk?'Lay it across':null,act(){put('wplank',PLKP);deck.laid=true;pl('plk8',PLKP,.9);step('far');}},
 {p:[CALP[0],CALP[1],CALP[2]],r:2.1,pri:1,wide:1,lab:()=>S.step==='far'&&S.f.lit?.[5]&&!S.hold?'Look at the calendar':null,act(){hold(['cal'],{d:.33,lit:1.0,then:trailStart});}},
 {p:[.2,1.0,-2.4],r:2.6,wide:1,pri:2,lab:()=>S.step==='treize'&&!S.f.tz&&S.n>=13?'Lay thirteen here':null,act(){layLast();}},
 {any:1,lab:()=>S.step==='treize'&&S.f.tz&&!S.hd&&B.m==='count'&&B.P===S.T&&B.round>=1&&B.near<2.5?'Take its hand':null,act(){S.hd={t:0};B.m='held';P.lock=1;}},
 {p:KNIFE,r:2.4,wide:1,pri:2,lab:()=>S.step==='still'&&!S.f.kf?'Take the knife':null,act(){S.f.kf=1;pl('tap81',KNIFE,.5,{r:.8});}},
 {any:1,lab:()=>S.step==='still'&&S.f.kf&&hyp(C.x-P.x,C.z-P.z)<2.3?(!S.kn?'Hold it out':S.kn.w?'Hold still':null):null,act(){if(!S.kn){S.kn={t:0,w:0,k:0};P.lock=1;say('Hold it out. Don\u2019t move.',5);after(1.3,()=>{if(S.kn)S.kn.w=1;});}else{S.kn.w=0;S.kn.h=.01;}}},
 {any:1,lab:()=>S.step==='dawn'&&S.dn?.ask?'She came':null,act(){S.dn.ask=0;S.dn.a=S.dn.t;say('');}},
 {p:[RADIO[0]+.02,RADIO[1]+.14,RADIO[2]],r:2.2,wide:1,pri:1,lab:()=>S.step==='radio'&&!S.rd?'Pick up the microphone':null,act(){radioStart();}},
 {p:[TRUCK[0]-.9,1.15,TRUCK[1]-.2],r:2.6,wide:1,pri:1,lab:()=>S.step==='truck'?'Get in the truck':null,act(){board();}}];
 B.on={count(P_){if(!S.f.c1)once('c1','It is touching each one.',3.4);else if(P_.n>=13&&S.step!=='treize')say('');},word:word,again(r){if(!S.f.c2){once('c2','Twelve. It starts again.',4);}else if(!S.f.c3&&B.near<4.5)once('c3','One of them is still a hand.',4.4);},pocket(){if(B.near<14)say('It has picked them all up.',3.6);},under(){if(!S.f.u1)once('u1','It is right below you. It is only keeping you company.',5.4);},come(){},climb(){}};
 $('bPour').addEventListener('contextmenu',e=>e.preventDefault());for(const b of $('rad').children)b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();answer(+b.dataset.k);});}
function word(w,i,P_){if(B.near>13||S.step==='treize'&&S.hd)return;if(S.sayT>0&&!S.wd)return;const e=$('say');e.textContent=w;e.classList.add('on');S.sayT=1.1;S.wd=1;}
const chk=()=>{save();if(S.step==='boat'&&S.f.th&&S.f.ce)step('plank');};
// ---- pouring
const pf=V(),pt=V();
function pourTick(dt){const can=S.f.bk&&!P.lock&&S.mode==='play'&&!S.got&&!S.fl,w=can&&(IN.pour||K.KeyQ);S.pr=damp(S.pr||0,w&&S.n>0?1:0,9,dt);if(S.fl){S.fl+=dt;if(S.fl>1.0){S.fl=0;S.n=TUNE.full;save();if(S.step==='fill')step('shed');}}
 if(w&&S.n>0){if((S.pt=(S.pt??.18)-dt)<0){S.pt=.13;const x=P.x-Math.sin(P.yaw)*.62,z=P.z-Math.cos(P.yaw)*.62;let ox=x,oz=z;if(deck(x,z)===null&&deck(P.x,P.z)!==null){ox=P.x-Math.sin(P.yaw)*.25;oz=P.z-Math.cos(P.yaw)*.25;}pf.set(P.x-Math.sin(P.yaw)*.45,(P.y||0)+1.0,P.z-Math.cos(P.yaw)*.45);S.lpile=lay(ox,oz,pf,S.time);S.n--;snd.play('pour8'+(1+Math.floor(rnd(2.99))),{v:.5,r:rnd(.9,1.15)});S.pc=2;if(S.n===0)say('The bucket is empty.',3.6);}}else S.pt=.14;
 S.pc=(S.pc||0)-dt;const on=S.f.bk&&S.mode==='play'&&!at('still')&&S.step!=='fill';const b=$('bPour');b.classList.toggle('on',!!on);const t=on?(S.pc>0&&S.lpile?`${S.lpile.n} down`:'')+`|${S.n}`:'';if(S.pl_!==t){S.pl_=t;const[d,n]=t.split('|');$('pN').textContent=n||'';$('pD').textContent=d||(G.touch?'Pour':'Hold Q');}}
const bq=new THREE.Quaternion(),be=new THREE.Euler();
function bucketTick(dt){const o=LOOSE.bucket,b=LOOSE.bshell;if(!S.f.bk){return;}const show=S.mode==='play'&&!at('still')&&!S.got&&!S.hd;S.bk=damp(S.bk??0,show&&!S.hold&&!S.reading?1:0,6,dt);o.visible=S.bk>.02;b.visible=o.visible&&S.n>0;if(!o.visible)return;const asp=cam.aspect,X=asp<.8?-.20:asp<1.2?-.30:-.46,p=S.pr||0,sw=Math.sin(P.bob*.5)*.012*Math.min(1,P.sp/1.7);hv.set(X+p*.10,-.66-.4*(1-S.bk)+p*.10+(S.fl?-.12*Math.sin(Math.min(1,S.fl)*3.14):0)+Math.abs(sw),-.62-.06*p).applyQuaternion(cam.quaternion).add(cam.position);be.set(P.pitch*.35-p*.95,P.yaw,sw*3,'YXZ');bq.setFromEuler(be);for(const q of[o,b]){q.position.copy(hv);q.quaternion.copy(bq);}hw.set(0,-.13*(1-clamp(S.n/TUNE.full)),0).applyQuaternion(bq);b.position.add(hw);}
export function heldNosh(){for(const k of['bucket','bshell','knife','cal'])LOOSE[k].traverse(o=>{o.userData.nosh=1;});}
// ---- first sight
function firstSight(dt){const f=S.f;if(S.step!=='shed'||f.sp===1)return;if(!f.s0&&deck(P.x,P.z)!==null&&Math.abs(P.x)<1&&P.z<11&&P.z>2){f.s0=1;place('show',-3.1,3.7,.75);C.y+=.30;C.wade=1;C.cr=.62;C.look=null;S.fs=0;after(.8,()=>say('Somebody is out there, bent over, looking for something.',5.4));}
 if(f.s0&&!S.sp){C.look=null;C.cr=.55+.2*Math.sin(S.time*.9);C.yaw=.84-.3*Math.sin(S.time*.5);if((S.fs+=dt)>3.4&&P.z<7.6||P.z<5.4){S.sp={t:0};P.lock=1;}}
 if(S.sp){const s=S.sp;s.t+=dt;lookAt(s.t<1.2||s.t>2.1?C.x:s.x??P.x,s.t<1.2||s.t>2.1?.9:.6,s.t<1.2||s.t>2.1?C.z:P.z-1,3.2,dt);if(s.t>.5&&!s.a){s.a=1;snd.play('spill8',{v:.95});FX.shake=.25;s.x=P.x*.4;s.z=P.z-.95;s.n=0;C.cr=.1;}if(s.a&&s.n<13&&s.t>.5+s.n*.075){pf.set(P.x,(P.y||0)+.8,P.z-.4);s.P=lay(s.x+(s.n<6?0:0),s.z,pf,S.time);s.n++;S.n--;}
  if(s.t>1.0){C.look=(C.look||V()).set(P.x,2,P.z);C.cr=.05;}if(s.t>1.5&&!s.b){s.b=1;say('It has stopped.',3.4);}if(s.t>3.2){f.sp=1;S.sp=null;P.lock=0;B.m='come';B.t=0;B.pt=9;B.safeT=0;B.c={ox:-1.28,oz:s.z,ix:-.42,iz:s.z};snd.play('dread',{loop:true,id:'dread',v:0});save();}}}
// lean in
function peek(x,y,z,t,dy){S.pk={x,y,z,t,dy,u:0};P.lock=1;P.vx=P.vz=0;}
function peekTick(dt){const k=S.pk;S.low=damp(S.low||0,k?k.dy:0,3,dt);if(!k)return;k.u+=dt;lookAt(k.x,k.y+k.dy*.0,k.z,3,dt);if(k.u>k.t&&!S.reading){S.pk=null;P.lock=0;}}
function lookAt(x,y,z,k,dt){const yw=Math.atan2(-(x-P.x),-(z-P.z)),d=hyp(x-P.x,z-P.z);P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-k*dt));P.pitch=damp(P.pitch,Math.atan2(y-((P.y||0)+TUNE.eye-(S.low||0)),d),k,dt);}
// ---- the calendar, the trail, the last thirteen
function trailStart(){step('trail');S.lp=AT[5];place('come',13,-25.5,0);B.pt=0;after(1.2,()=>say('Lay them close together. It has a long way to come.',5.6));}
function layLast(){S.f.tz=1;S.ly={n:0,t:0};P.lock=1;}
function lastTick(dt){const l=S.ly;if(l){l.t+=dt;lookAt(.2,DK,-2.5,3,dt);if(l.n<13&&l.t>.3+l.n*.16){pf.set(P.x*.5+.1,1.9,P.z*.5-1.25);S.T=lay(.2,-2.5,pf,S.time);S.T.t=S.time;S.n--;l.n++;snd.play('pour8'+(1+Math.floor(rnd(2.99))),{v:.55,r:rnd(.9,1.1)});}if(l.n===13&&l.t>3){S.ly=null;P.lock=0;save();}}
 if(S.step==='treize'&&S.T&&B.m==='count'&&B.P===S.T&&!S.f.y1&&B.t>1.5)once('y1','What\u2019s left of a yellow coat.',4.6);
 const h=S.hd;if(h){h.t+=dt;const s=shellAt(S.T,12),k=ss(.6,2.4,h.t),a=shellAt(S.T,11);C.cr=1;C.rr.k=1;C.rr.p.set(lerp(a.x,s.x,k),lerp(a.y,s.y,k)+.10+.05*Math.sin(k*3.14),lerp(a.z,s.z,k));C.look=(C.look||V()).copy(s);if(h.t<7)lookAt(s.x,s.y,s.z,2.2,dt);const d=hyp(P.x-s.x,P.z-s.z);if(d>1.05){P.x+=(s.x-P.x)/d*(d-1.05)*(1-Math.exp(-2*dt));P.z+=(s.z-P.z)/d*(d-1.05)*(1-Math.exp(-2*dt));}if(h.t>2.5&&!h.a){h.a=1;pl('tap81',[s.x,s.y,s.z],.9,{r:.82});say('Treize.',5);snd.stop('dread',3);}if(h.t>6.2&&!h.b){h.b=1;P.lock=0;S.hd=null;step('still');}}}
const kp=V();
function knifeTick(dt){const L=LOOSE.knife;if(S.step!=='still')return;C.look=(C.look||V()).copy(kp);C.cr=1;if(!S.f.kf){C.rr.k=1;C.look.copy(shellAt(S.T,12));return;}const n=S.kn;if(n?.gone){return;}const k=S.kk=damp(S.kk||0,n?1:0,4,dt);L.visible=true;U.heldF.value.set(kp.x,kp.y,kp.z,.5);
 if(n){n.t+=dt;lookAt(lerp(C.x,HA.h.x,.4),1.42,lerp(C.z,HA.h.z,.4),2.5,dt);const d=hyp(P.x-C.x,P.z-C.z);if(d>1.35||d<1.05){const q=(d-1.2)*(1-Math.exp(-2*dt));P.x+=(C.x-P.x)/d*q;P.z+=(C.z-P.z)/d*q;}C.cr=.62;C.yaw+=clamp(Math.atan2(Math.sin(Math.atan2(-(P.z-C.z),P.x-C.x)-C.yaw),Math.cos(Math.atan2(-(P.z-C.z),P.x-C.x)-C.yaw)),-dt,dt);
  if(n.h){n.h+=dt;const[mx,mz]=S.ax||[0,0];if(hyp(mx,mz)>.35&&n.h<4.2){n.h=0;n.w=1;C.rr.flat=0;say('It drew back. Don\u2019t move.',3.4);}C.rr.k=n.h?1:.2;C.rr.flat=1;const q=ss(.3,3.4,n.h);hw.copy(shellAt(S.T,12));hw.y+=.12;C.rr.p.lerpVectors(hw,kp,q);C.grip=lerp(.35,1.5,ss(3.5,4.3,n.h));
   if(n.h>4.4&&!n.c){n.c=1;snd.play('give8',{v:.8});}if(n.h>5.6&&!n.d){n.d=1;n.gone=1;L.visible=true;L.position.set(C.x+(P.x-C.x)*.45,DK+.012,C.z+(P.z-C.z)*.45);L.rotation.set(0,1.1,0);pl('tap82',[C.x,1,C.z],.9,{r:.7});say('The knife is on the boards. The hand is just a hand.',5.4);C.shine=0;S.fadeTo=0;after(4.6,()=>S.fadeTo=1);after(7.6,dawn);}}
  else C.rr.k=damp(C.rr.k,.2,3,dt);}}
// ---- morning
export const SITP=[7.5,-4.60];
function sitDown(){Object.assign(C,{vis:true,x:SITP[0],z:SITP[1],y:DK,yaw:1.22,sit:1,man:1,cr:0,crV:0,wade:0,sp:0,shine:0});C.rr.k=C.rl.k=0;C.rr.flat=0;C.grip=.35;C.look=V(40,5,-20);B.m='free';}
function dawn(){S.dn={t:0};S.kn=null;S.hd=null;S.f.kf=1;LOOSE.knife.visible=false;clearShells();S.T=null;step('dawn');W.day=1;W.dayV=.72;W.lk=[0,1,1,1,0,0];sitDown();P.lock=0;P.x=2.7;P.z=-3.95;P.y=DK;P.yaw=-Math.PI/2;P.pitch=.02;torch.on=false;S.lp=[2.7,-3.95];resetYard();resetMarsh();snd.stop('night',3);snd.play('dawn8',{loop:true,id:'dawn',v:.7,fade:4});S.fadeTo=0;after(1.6,()=>say('It is getting light. You haven\u2019t seen that in a while.',5.4));}
function dawnTick(dt){const d=S.dn;if(!d||S.step!=='dawn')return;d.t+=dt;const nr=hyp(P.x-C.x,P.z-C.z)<4.2;if(!d.a){if(d.t>8.5&&(nr||d.t>20)&&!d.b){d.b=1;talk('Did she come in time?',60);after(1,()=>d.ask=1);}}else{const u=d.t-d.a;if(u>4.6&&!d.c){d.c=1;talk('Then that\u2019s all right.',5);}if(u>11&&!d.e){d.e=1;step('radio');radioOn();say('Somebody is calling on the radio, back at the house.',5);}}}
function radioOn(){snd.play('static8',{loop:true,id:'rad',v:.5,at:[RADIO[0],2.2,RADIO[2]],ref:3.2});}
// ---- the radio
function radioStart(){S.rd={t:0};P.lock=1;P.vx=P.vz=0;snd.play('key8',{v:.6});say('');LOOSE.mic.visible=false;}
function radioTick(dt){const r=S.rd;if(!r)return;r.t+=dt;lookAt(RADIO[0]+.0,RADIO[1]+.12,RADIO[2]-.1,2.4,dt);const t=r.t,q=(n,s,l,d)=>{if(t>n&&!r[s]){r[s]=1;snd.play('talk8'+d,{v:.7});talk(l,60);}};
 if(r.done){if(t-r.done>2.6&&!r.z){r.z=1;$('rad').hidden=true;snd.stop('rad',1);snd.play('key8',{v:.5,r:.8});S.rd=null;P.lock=0;say('');step('mark');torch.on=true;}return;}
 q(1,'a','Camp, this is the landing. You read me?',1);q(5.4,'b','They\u2019re saying somebody walked in out of the marsh this morning. Who was it?',2);if(t>8.6&&!r.o){r.o=1;$('rad').hidden=false;$('rad').classList.toggle('key',!G.touch);}q(19,'c','It\u2019s all right. You can tell me.',1);q(33,'d','I would only like to write it down.',2);
 if(r.o){if(K.Digit1)answer(1);else if(K.Digit2)answer(2);else if(K.Digit3)answer(3);else if(K.Digit4||IN.use){IN.use=0;answer(0);}}}
export function answer(k){const r=S.rd;if(!r||!r.o||r.done)return;r.done=r.t;$('rad').hidden=true;say('');S.f.told=k?1:0;store.set('told',{v:k?1:0,d:Date.now()});snd.play('key8',{v:.7});LOOSE.mic.visible=true;if(k)after(.9,()=>{if(S.rd)talk('Thank you.',2);});save();}
let mk=null;function markIt(){if(S.mkT)return;S.mkT=.01;if(!mk){const c=document.createElement('canvas');c.width=32;c.height=128;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,32,128);x.strokeStyle='#1d1d22';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(15,10);x.quadraticCurveTo(19,60,14,118);x.stroke();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;mk=new THREE.Mesh(new THREE.PlaneGeometry(.022,.088),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,toneMapped:false}));mk.rotation.y=Math.PI/2;mk.renderOrder=3;mk.userData={nosh:1};scene.add(mk);}mk.position.set(MARK[0]+.022,MARK[1]-.30,MARK[2]+.62);mk.visible=true;mk.scale.y=.01;P.lock=1;snd.play('pencil',{v:.7,id:'pen'});}
function markTick(dt){if(!S.mkT)return;S.mkT+=dt;const t=S.mkT;S.low=damp(S.low||0,.62,3,dt);lookAt(MARK[0],MARK[1]-.28,MARK[2]+.60,2.6,dt);mk.scale.y=clamp((t-.5)/.6,.01,1);if(t>1.3)snd.stop('pen',.1);if(t>1.6&&!S.f.m1)once('m1','One.',3);if(t>5.4&&!S.f.m2)once('m2','Three hundred and sixty-five to go.',5);if(t>6){S.mkT=0;P.lock=0;step('truck');}}
// ---- the truck
function board(){S.mode='end';P.lock=2;S.en={t:0};S.fadeTo=1;pl('door',[1.6,1,18.6],.6);say('');}
function endTick(dt){const e=S.en;e.t+=dt;const t=e.t;if(t>1.6&&!e.a){e.a=1;S.fadeTo=0;C.vis=false;P.x=TRUCK[0]-.36;P.z=TRUCK[1]-.45;P.y=hgt(TRUCK[0],TRUCK[1]+3)*0+.34;e.f=cam.fov;snd.play('engine',{loop:true,id:'eng',v:.3,fade:1});resetYard();resetMarsh();}
 if(t>1.6){const k=ss(2,12,t);P.yaw=lerp(.32,.18,k);P.pitch=lerp(-.05,-.015,k);cam.fov=lerp(e.f,e.f*.55,k);cam.updateProjectionMatrix();}
 if(t>11.5&&!e.n){e.n=1;paper(S.f.told?'<p>Good. That is eight.</p><p>Thank you.</p>':'<p>That is eight.</p><p>You did not say.</p>','red');}if(t>12.4)S.fadeTo=1;if(t>15.5){cam.fov=e.f;cam.updateProjectionMatrix();S.mode='off';store.set('save',null);snd.stopAll(3);on.end(S.time,S.caught);}}
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null;if(S.reading||S.hold||S.mode!=='play'||S.got||S.fl||S.rd||S.mkT||S.sp||S.ly||S.hd||S.pk)return;cam.getWorldDirection(fwd);const ins=roomAt(P.x,P.z);for(const h of HOT){if(P.lock&&!h.any)continue;if(h.any){const l=h.lab();if(l){any=h;h.L=l;}continue;}const p=h.p;to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.4)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.70:lerp(.95,.84,clamp(1.25-d*.55))))continue;const l=h.lab();if(!l)continue;if(!h.wide&&ins!==roomAt(p[0],p[2]))continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(any)hot=any;}
// ---- the state of things at any point in the night
export function setup(n,f,x){const i=STEPS.indexOf(n);S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=S.hold=S.hd=S.kn=S.sp=S.ly=S.rd=S.dn=S.en=S.T=S.pk=null;S.low=0;S.mkT=S.fl=S.kk=S.near=0;S.bk=0;$('paper').hidden=true;$('rad').hidden=true;P.lock=0;P.vx=P.vz=P.sp=0;reset();heldNosh();clearShells();if(mk)mk.visible=false;place('off');Object.assign(C,{vis:false,sit:0,man:0,cr:0,crV:0,grip:.35});for(const k of['dawn','rad','eng','night'])snd.stop(k,.2);
 if(i>1){f.sl=1;}if(i>2-1&&(i>1)){f.bk=1;LOOSE.bucket.visible=false;}S.n=i>2?TUNE.full:0;f.lit??={};if(i>3){f.sp=f.s0=1;f.lit[1]=1;}if(i>4)f.lit[2]=1;if(i>5)f.wl=1;if(i>6)f.th=f.ce=1;if(i>7){f.pk=1;put('wplank',PLKP);deck.laid=true;}else f.pk=0;if(i>8)f.lit[5]=1;if(n==='shed'&&!f.sp)f.s0=0;f.tz=0;f.kf=0;
 for(const k in f.lit)W.lk[k]=1;if(i>3)W.d.i.v=W.d.i.to=1;if(i>5)W.d.c.v=W.d.c.to=1;if(i>6)W.d.n.v=W.d.n.to=1;if(i>8)W.d.f.v=W.d.f.to=1;W.lkV=[...W.lk];Object.assign(FX,{ca:0,red:0,shake:0,flash:0,sat:.94,vig:1});
 const q=x||{note:[.5,17.4,.35],sill:[-2.6,15,1.4],fill:[-5.9,15.6,-1.4],shed:[.2,12.9,0],camp:[1.4,-3.9,1.57],wall:[-16.4,-3.9,1.4],boat:[-20.6,-6.6,-1],plank:[-.9,-20.2,1.5],far:[8.0,-20,-1.57],trail:[17.2,-31.6,3.0],treize:[3.6,-3.9,1.4],still:[1.5,-3.2,1.2],dawn:[2.7,-3.95,-1.57],radio:[2.7,-3.95,1.57],mark:[-18.6,-3.2,1.3],truck:[-20.6,-6.6,-1.2]}[n];P.x=q[0];P.z=q[1];P.yaw=q[2]??0;P.pitch=0;P.y=hgt(P.x,P.z);S.lp=x?[...x]:[q[0],q[1]];torch.on=i>0&&i<12||n==='mark';torch.k=0;
 if(HUNT[n])rest(n==='wall'||n==='camp'?14:9);if(n==='shed'&&f.sp)rest(5);if(n==='trail')trailStart();if(n==='treize'){place('come',10,-7,0);}
 if(n==='still'){S.f.tz=1;for(let k=0;k<13;k++){pf.set(.2,1.1,-2.5);S.T=lay(.2,-2.5,pf,0);}place('held',.62,-2.95,2.2);B.P=S.T;}
 if(i>=12){W.day=1;W.dayV=n==='dawn'?.72:1;W.lk=[0,1,1,1,0,0];if(n==='dawn')dawn();else if(n==='radio'){sitDown();radioOn();snd.play('dawn8',{loop:true,id:'dawn',v:.7,fade:2});}else snd.play('dawn8',{loop:true,id:'dawn',v:.7,fade:2});if(n==='truck'&&mk){}}
 S.cn=0;S.dangL=S.dangR=0;edges();resetYard();resetMarsh();}
function ambience(){if(!at('dawn'))snd.play('marsh8',{loop:true,id:'night',v:.8,fade:2});snd.play('drone',{loop:true,id:'drone',v:.22,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});snd.play('breath8',{loop:true,id:'br',v:0,at:[0,1,0],ref:1.6});}
export function start(cont){S.mode='play';const s=cont&&saved();if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f},s.step==='shed'||HUNT[s.step]?s.x:undefined);S.n=Math.max(s.n||0,at('shed')&&!at('still')?13:0);}else{S.time=0;S.caught=0;store.set('save',null);setup('note',{});after(.6,()=>pl('door',[2,.8,18.8],.6));after(2.0,()=>say('The road is made of shells. It stops where the ground does.',5.6));}ambience();FX.fade=1;S.fadeTo=0;}
// ---- caught
function caught(){if(S.got||S.mode!=='play')return;S.got={t:0};S.caught++;S.cn=S.cs===S.step?S.cn+1:1;S.cs=S.step;B.slow=Math.min(.6,.2*S.cn);P.lock=2;S.q=[];say('');snd.play('lunge8',{v:.8});snd.play('boom',{v:.6});FX.shake=.5;C.sp=0;B.m='free';}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const u=g.t;C.look=(C.look||V()).copy(cam.position);C.rr.k=C.rl.k=1;C.rr.p.set(P.x,(P.y||0)+1.35,P.z);C.rl.p.set(P.x,(P.y||0)+1.2,P.z);lookAt(HA.h.x,HA.h.y,HA.h.z,5,dt);FX.ca=.7;if(u>1.0)FX.fade=1;if(u>2.6){const x=S.lp||[0,13];S.got=null;P.lock=0;P.x=x[0];P.z=x[1];P.y=hgt(P.x,P.z);P.vx=P.vz=0;P.pitch=0;S.n=Math.max(S.n,13);C.rr.k=C.rl.k=0;if(S.step==='trail'||S.step==='treize'){place('come',13,-25.5,0);if(S.step==='treize'){step('trail');}P.x=18;P.z=-30.6;P.y=hgt(P.x,P.z);}else rest(16);FX.fade=1;S.fadeTo=0;torch.on=true;resetYard();resetMarsh();save();after(.6,()=>say(S.caught>1?'Put down thirteen. It will always stop to count.':'It only wanted to hold on to somebody. Your light went out.',5.5));}}
const edges=()=>{$('eL').style.opacity=S.dangL||0;$('eR').style.opacity=S.dangR||0;};
const danger=()=>C.vis&&!S.got&&!safeAt()&&(B.m==='hunt'||B.m==='climb'||B.m==='come');
function sides(dt){let l=0,r=0;if(danger()){const dx=C.x-P.x,dz=C.z-P.z,q=hyp(dx,dz),k=ss(9,2.2,q)*.7,s=Math.sin(Math.atan2(-dx,-dz)-P.yaw);l=k*clamp(.45+s);r=k*clamp(.45-s);}S.near=damp(S.near||0,Math.max(l,r)/.7,5,dt);S.dangL=damp(S.dangL||0,l,7,dt);S.dangR=damp(S.dangR||0,r,7,dt);edges();if(S.near>.15&&(S.beatT=(S.beatT||0)-dt)<0){S.beatT=lerp(1,.46,S.near);snd.beat(.6*S.near);}const d=snd.get('dread');if(d)d.vol(hunting()&&C.vis?.14+.4*S.near:0,.8);const b=snd.get('br');if(b){b.at([HA.h.x,HA.h.y,HA.h.z]);b.vol(C.vis&&!C.man?.8*ss(9,1.5,B.near):0,.3);}}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;if(S.mode==='end')endTick(0);cam0(dt);common(dt,1);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.mode==='end'){for(const k of['prompt','dot','bUse','bPour'])$(k).classList.remove('on');$('obj').textContent='';endTick(dt);P.sp=0;cam0(dt);common(dt);return;}
 walk(dt);pick();$('dot').classList.toggle('on',!!hot&&!hot.any);let L=hot?hot.L:'';if(S.hold&&S.hold.t>2.2)L='Put it down';if(S.step==='far'&&S.hold)L=S.hold.t>2.2?L:'';$('prompt').classList.toggle('on',!!L);if($('prompt').textContent!==L&&L)$('prompt').textContent=L;if($('useT').textContent!==L)$('useT').textContent=L;$('bUse').classList.toggle('on',!!L);const o=goal();if($('obj').textContent!==o)$('obj').textContent=o;
 if(IN.use&&!S.rd){IN.use=0;if(S.hold)dropIt();else hot?.act();}if(IN.light){IN.light=0;if(P.lock!==2){torch.on=!torch.on;snd.play('click',{v:.5});}}$('bLight').classList.toggle('lit',torch.on);
 pourTick(dt);
 if(!S.got){firstSight(dt);peekTick(dt);lastTick(dt);knifeTick(dt);dawnTick(dt);radioTick(dt);markTick(dt);
  const r=roomAt(P.x,P.z);if(deck(P.x,P.z)!==null&&!r&&P.z<11&&P.z>9&&S.step==='shed'&&!S.f.s0)once('pk0','One walk, a yard above the water. The fog is under it as well.',5);
  if(S.step==='far'&&P.z<-27.2)once('bt','Her boots are by the door.',5);if(S.step==='trail'&&inShed(P.x,P.z))step('treize');
  if(at('radio')&&C.man&&r===2)C.vis=false,C.man=0;
  if(hunting()&&B.m==='hunt'&&B.near<TU.catch&&!safeAt()&&!P.lock||(S.step==='trail'||S.step==='treize'&&!S.f.tz)&&B.m==='hunt'&&B.near<TU.catch&&!safeAt()&&!P.lock)caught();}
 gotTick(dt);sides(dt);cam0(dt);holdTick(dt);common(dt);}
function walk(dt){let[mx,mz,run]=axes();S.ax=[mx,mz];if(P.lock)mx=mz=0;P.run=run&&!P.lock;const cr=S.f.pk&&S.step==='plank',l=hyp(mx,mz),sp=(P.run?cr?2.4:TUNE.run:TUNE.walk)*(K.KeyC||K.ControlLeft?.45:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;
 if(C.vis&&Math.abs(C.y-(P.y||0))<.5&&!S.got){const dx=P.x-C.x,dz=P.z-C.z,d=hyp(dx,dz),r=B.m==='count'||B.m==='held'||C.sit?.46:.5;if(d<r&&d>.001&&!S.kn&&!S.hd){P.x=C.x+dx/d*r;P.z=C.z+dz/d*r;}}
 if(P.lock!==2)push(P,.20);if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}
 P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.y=damp(P.y??0,hgt(P.x,P.z),11,dt);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?.98:.70)&&P.sp>.3){P.step=0;const m=surf(P.x,P.z);snd.play('st_'+m+(1+Math.floor(rnd(3))),{v:(P.run?.6:.36)*.85,r:rnd(.9,1.1)});if(m==='wood'&&Math.random()<.14&&!roomAt(P.x,P.z))snd.play('board8',{v:.3,r:rnd(.85,1.15)});}P.turn=0;}
function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye-(S.low||0)+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);cam.rotation.set(P.pitch+Math.sin(t*.9)*.0025+w(),P.yaw+Math.sin(t*.6)*.003+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,9,dt);if(!S.got||S.got.t<1){if(S.fadeTo!==undefined&&!S.got)FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
function common(dt,still){for(const k in DOOR)gate(k,DOOR[k][3],W.d[k].v<.5);gate('gap',[GAP[0]-.1,-20.4,GAP[1]+.1,-19.5],!deck.laid);
 wtick(dt,S.t);const r=roomAt(P.x,P.z),tr=S.step==='trail'||S.step==='treize';keeperTick(still?0:dt,P,{safe:safeAt()||!!S.got||P.lock===2,lit:torch.on,trail:tr,last:S.step==='treize'&&!!S.f.tz&&B.P===S.T,hush:!hunting()&&!tr});U.GO.value[0].set(P.x,P.z,1,P.y||0);bodyTick(dt,S.t);
 const inn=r>0;torch.pow=damp(torch.pow,S.got?1.2:15*(hot&&!hot.any?clamp((hyp(hot.p[0]-P.x,hot.p[2]-P.z)**2)/9,.14,1):S.hold?.14:S.kn||S.hd?.10:inn?.55:1),S.got?14:4,dt);torch.k=damp(torch.k,torch.on&&!S.got&&S.mode!=='end'?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torch.mode=0;
 const tl=S.step==='still'&&S.f.kf&&!S.kn?.gone&&!S.got;hand.userData.tool=tl?(S.kk||0):-1;handTick(dt,S.t,tl||!S.got&&(torch.on||torch.k>.2)&&!S.hold&&!S.kn&&!S.hd&&S.mode!=='end',P.bob*.5,Math.min(1,P.sp/1.7));if(tl){const g=hand.userData.g;hand.updateMatrixWorld(true);LOOSE.knife.position.set(0,.001,-.045).applyMatrix4(g.matrixWorld);g.getWorldQuaternion(LOOSE.knife.quaternion).multiply(Q0.setFromEuler(E0.set(0,Math.PI/2,0)));kp.set(0,0,-.125).applyMatrix4(g.matrixWorld);}bucketTick(dt);torchPose(cam.position,cam.quaternion,dt,P.yaw);cull(r);yardTick(dt);snd.ears(cam);
 const D=W.dayV,e=lerp(torch.k>.4?1.75:2.2,inn?1.9:.80,ss(0,1,D));S.exp=damp(S.exp,S.hold?1.35:e,1.8,dt);FX.expo=S.exp;U.amb.value=inn?.010:.011;const n=snd.get('night');if(n)n.vol(inn?.3:C.vis&&B.near<9?.3:.8,.6);const dw=snd.get('dawn');if(dw)dw.vol(inn?.25:.7,.6);const q=B.near<7&&hunting();S.q0=q;}
let RM=null;function cull(r){if(!RM){RM={};scene.traverse(o=>{const k=o.userData?.r;if(o.isMesh&&k)(RM[k]??=[]).push(o);});S.rm=Object.keys(RM);}const c=P.x,z=P.z,nr=(b,d)=>Math.max(b[0]-c,c-b[1],b[2]-z,z-b[3],0)<d;const v={bk:r===3||r===2};for(const k in v)if(RM[k])for(const o of RM[k])o.visible=!!v[k];}
export function render(){draw(S.t);}
export const dbg={get HOT(){return HOT;},setup,caught,step,C,B,PL,W,TU,place,rest,leave,lay,dawn,sitDown,board,layLast,trailStart,safeAt,answer,light,get hot(){return hot;}};
