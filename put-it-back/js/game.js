// Put It Back: what you can touch, what she does about it, and how it ends
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from './util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,captureEnv,scene,LOOSE,ENV} from './gfx.js';
import {W,HOME,ORDER,CRATE,ROOMOF,setDoor,FL,place,tick as wtick} from './world.js';import {setRoom} from './gfx.js';
import {A,ghostTick,facePos} from './ghost.js';import {hand,handRoom,handTick,W_,FP,prints} from './extras.js';
import {push,gate,path,sees,roomOf,free,dist} from './nav.js';import {snd} from './sound.js';import {IN,K,P,G,axes} from './ctl.js';import {nextHint} from './nexthint.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
export const TUNE={walk:1.75,run:3.0,warn1:6.2,warn:4.2,ghost:.82,hunt:2.75,hold1:16,humMin:24,humMax:62,notice:1.0,reach:.78,eye:1.60};
const NAME={photo:'photograph',brush:'hairbrush',music:'music box',locket:'locket',shoe:'red shoe'};
const TELL={photo:"Ada and her girl, Nell. The glass is worn where a thumb has rubbed the child's cheek.",brush:'Long dark hair in the bristles. It is still wet.',music:'The lid is warm.',locket:'Nell, aged six. It was never lost. It was kept here, under the water.',shoe:'One red shoe. They found the other one by the canal.'};
export const S={mode:'title',t:0,crate:[],held:null,ins:null,unrest:0,agit:0,most:0,f:{},E:null,humT:99,hums:0,caught:0,reading:null,q:[],lockCam:null,exp:1.4,env:{},prov:0,time:0};
const n=()=>S.crate.length+(S.held?1:0);
// ---- little scheduler
const after=(t,f)=>S.q.push([S.time+t,f]);const say=(s,t=4.5)=>{const e=$('say');e.textContent=s;e.classList.toggle('on',!!s);S.sayT=t;};
const pos3=o=>{o.updateWorldMatrix(true,false);return V().setFromMatrixPosition(o.matrixWorld);};
const inView=(x,y,z,m=1.1)=>{const v=V(x,y,z).project(cam);return Math.abs(v.x)<m&&Math.abs(v.y)<m&&v.z<1&&V(x,y,z).sub(cam.position).dot(cam.getWorldDirection(V()))>0;};
export const saved=()=>{const s=store.get('save',null);return !!(s&&s.crate&&s.crate.length);};
const save=()=>store.set('save',{crate:S.crate,f:{...S.f},most:S.most,hums:S.hums,caught:S.caught,time:S.time});
const home=k=>{place(k,...HOME[k]);scene.attach(LOOSE[k]);setRoom(LOOSE[k],ROOMOF[k]);LOOSE[k].visible=true;LOOSE[k].scale.setScalar(1);};
const incrate=k=>{const c=CRATE[k];scene.attach(LOOSE[k]);place(k,...c);LOOSE[k].scale.setScalar(1);setRoom(LOOSE[k],'hall');};
export function init(){gate('bath',[-.09,1.9,.03,2.7],true);gate('bed',[1.69,2.7,1.83,3.55],true);scene.add(cam);}
function reset(){for(const k in S)if(!['mode','t','exp'].includes(k))delete S[k];W.lidTo=1;LOOSE.note.visible=false;gu0();Object.assign(S,{crate:[],held:null,ins:null,unrest:0,agit:0,most:0,f:{},E:null,humT:99,hums:0,caught:0,reading:null,q:[],lockCam:null,time:0,prov:0,sayT:0,end:null,fl:{}});for(const k of ORDER)home(k);place('key',[-1.13,1.345,2.875],.5);LOOSE.key.visible=true;place('plug',[-.72,.186,.95],0);LOOSE.plug.visible=true;
 for(const k in W.doors){W.doors[k].v=W.doors[k].to=0;}W.water=1;W.lid=1;W.candles=0;W.red=0;W.dawn.value=0;W.waterStir=0;FL.H=FL.T=FL.B=0;U.rot.value=U.wet.value=0;Object.assign(W.L,{H:1,T:1,B:1,M:1});Object.assign(A,{vis:0,mirOnly:false,look:0,lean:0,reach:0,jaw:0,sit:0,twitch:1,sp:0,headX:0,headY:0,tilt:0});W_.o.visible=false;W_.m.uniforms.k.value=0;FP.o.count=0;Object.assign(FX,{fade:0,ca:0,dof:0,red:0,stat:0,lid:0,warp:0,flash:0,shake:0,sat:1,vig:1});torch.on=false;torch.k=0;closePaper();$('paper').hidden=true;P.lock=0;P.x=.85;P.z=5.15;P.yaw=0;P.pitch=-.05;P.vx=P.vz=0;S.env={};}
export function toTitle(){reset();S.mode='title';W.doors.bath.v=W.doors.bath.to=.75;W.doors.bed.v=W.doors.bed.to=1;A.x=.85;A.z=1.35;A.yaw=-Math.PI/2;A.look=1;A.tilt=.12;say('');}
export function start(cont){reset();S.mode='play';FX.fade=1;S.fadeTo=0;ambience();const s=cont&&store.get('save',null);if(s){S.crate=s.crate.filter(k=>NAME[k]);S.f=s.f||{};S.most=s.most||S.crate.length;S.hums=s.hums||0;S.caught=s.caught||0;S.time=s.time||0;for(const k of S.crate)incrate(k);if(S.crate.length)noteUp(1);if(S.f.plug){W.water=0;LOOSE.plug.visible=false;}if(S.f.key)LOOSE.key.visible=false;if(S.f.writing){W_.o.visible=true;W_.m.uniforms.k.value=1;}W.doors.bed.v=W.doors.bed.to=1;W.doors.bath.v=W.doors.bath.to=1;S.humT=18;S.f.light=1;if(S.crate.length>=5)finalDoor();if(S.crate.includes('locket')&&!S.f.key)childPrints();}
 else{store.set('save',null);after(1.2,()=>say('Five things on the list. They go in the crate by the door.',5.5));after(2.4,()=>{if(!S.reading&&!S.held&&!S.crate.length)openList();});}torch.q.copy(cam.quaternion);}
function ambience(){snd.play('amb',{loop:true,id:'amb',v:.5,fade:3});snd.play('rain',{loop:true,id:'rain',v:.42,at:[5.4,1.5,1.9],ref:2.2});snd.play('tick',{loop:true,id:'tick',v:.5,at:[1.5,1.5,1.75],ref:.9});snd.play('dread',{loop:true,id:'dread',v:0});}
// ---- papers
export function openList(){S.reading='list';const L=$('sheet');L.className='';const fin=S.end==='loop';L.innerHTML='<h3>HALDEN HOUSE CLEARANCE</h3>'+(fin?['coat','keys','flashlight','voice','you']:ORDER.map(k=>NAME[k])).map((t,i)=>`<div class="${!fin&&S.crate.includes(ORDER[i])?'x':''}"><i></i><span>${t}</span></div>`).join('')+'<p style="font-size:15px">back door of the van, before 6</p><small>'+(G.touch?'Tap':'Click')+' to put it away</small>';$('paper').hidden=false;snd.play('paper',{v:.5});}
function openNote(h,cls='scrawl'){S.reading='note';const L=$('sheet');L.className=cls;L.innerHTML=h+`<small>${G.touch?'Tap':'Click'} to put it away</small>`;$('paper').hidden=false;snd.play('paper',{v:.6});}
export function closePaper(){if(S.reading==='note'&&!S.f.warned){S.f.warned=1;}S.reading=null;$('paper').hidden=true;}
$('paper').addEventListener('pointerdown',e=>{e.preventDefault();if(S.reading){closePaper();IN.use=0;}});
// ---- what can be touched
const poke=(a,why)=>{S.agit=clamp(S.agit+a);S.prov++;};
const doorHot=(k,p,room)=>({p,r:1.25,wide:1,lab:()=>W.doors[k].to>.5?null:'Open the door',act(){setDoor(k,1,1.5);snd.play(Math.random()<.5?'creak1':'creak2',{v:.55,at:p});poke(.02);}});
const shut=(k,p)=>({p,r:1.1,lab:()=>W.doors[k].to>.5&&W.doors[k].v>.9?'Close the door':null,act(){setDoor(k,0,2.4);after(.42,()=>snd.play('door',{v:.6,at:p}));poke(.03);}});
const has=k=>S.crate.includes(k)||S.held===k;
const itemHot=(k,extra)=>({get p(){const h=HOME[k][0];return[h[0],h[1]+.06,h[2]];},r:1.35,pri:1,lab(){if(S.held===k)return 'Put it back';if(has(k))return null;if(extra&&extra()!==true)return extra();if(S.held)return null;return 'Take the '+NAME[k];},act(){if(S.held===k)return putBack(k);const e=extra&&extra();if(e&&e!==true)return extraAct[k]();take(k);}});
const extraAct={music(){W.lidTo=1;snd.stop('music',.12);snd.play('click',{v:.5,at:HOME.music[0]});S.f.lid=1;poke(.02);if(S.E?.tune)S.E.tune=0;}};
const HOT=[
 itemHot('photo'),itemHot('brush'),itemHot('music',()=>W.lidTo===0?'Shut the lid':true),itemHot('locket',()=>W.water<.05?true:null),itemHot('shoe',()=>W.doors.wardR.v>.6?true:null),
 {p:[1.27,.25,5.35],r:1.6,pri:1,lab:()=>S.held?'Put it in the crate':S.crate.length&&S.most>=3&&S.end!=='loop'?'Take the '+NAME[S.crate.at(-1)]+' back out':null,act:crateAct},
 doorHot('bath',[0,1.1,2.3]),doorHot('bed',[1.74,1.1,3.12]),shut('bath',[-.75,1.0,2.62]),shut('bed',[2.42,1.0,3.52]),
 {p:[.85,1.05,5.95],r:1.35,lab:()=>S.end==='leave'?'Leave':S.f.locked&&!S.f.tried?'Try the front door':S.end==='loop'?'Try the front door':null,act(){if(S.end==='leave')return leave();S.f.tried=1;snd.play('rattle',{v:.8,at:[.9,1,6]});say('Locked. From the outside.');poke(.05);}},
 {p:[-1.05,1.60,2.80],r:1.35,lab:()=>W.doors.cab.to>.5?null:(S.held?null:'Open the cabinet'),act(){setDoor('cab',1,2.6);snd.play('creak1',{v:.25,r:1.7,at:[-1,1.6,2.8]});poke(.02);}},
 {p:[-1.13,1.37,2.87],r:1.35,pri:2,lab:()=>W.doors.cab.v>.7&&LOOSE.key.visible?'Take the little key':null,act(){LOOSE.key.visible=false;S.f.key=1;snd.play('take',{v:.5,r:1.4});say('A wardrobe key.');save();}},
 {p:[-.78,1.60,2.45],r:1.3,lab:()=>W.doors.cab.to>.5&&W.doors.cab.v>.9&&!LOOSE.key.visible?'Close the cabinet':null,act:closeCab},
 {p:[-.72,.50,.93],r:1.35,lab:()=>W.water>=1&&!S.f.plug?'Pull the plug':null,act:pullPlug},
 {p:[4.55,1.05,3.52],r:1.45,lab:()=>W.doors.wardR.to>.5?null:S.f.key?'Unlock the wardrobe':'Open the wardrobe',act(){if(!S.f.key){snd.play('rattle',{v:.5,r:1.3,at:[4.55,1,3.5]});say(S.f.ward?'Still locked.':'Locked. Scratches all round the keyhole.');S.f.ward=1;poke(.03);return;}snd.play('lock',{v:.7,r:1.2,at:[4.55,1,3.5]});after(.5,()=>{setDoor('wardR',1,.9);snd.play('creak2',{v:.6,at:[4.3,1,3.5]});after(.8,()=>{setDoor('wardL',.55,.5);snd.play('giggle',{v:.35,at:[4.6,.6,3.9],lp:2200});});});}},
 {p:[1.60,1.42,5.02],r:1.2,lab:()=>LOOSE.note.visible?'Read the note':null,act(){openNote('<p style="margin:0">They sent me Tuesday for the same five things. I put them all back and she let me out.</p><p>WHEN SHE HUMS, BE FURNITURE.<br>Light off. Stand still.<br>She only sees what moves.</p>');S.f.note=1;}},
 {p:[.86,.24,.27],r:1.3,lab:()=>'Read the newspaper',act(){openNote('<h3>THE HALDEN EVENING POST</h3><b>SEARCH OF CANAL ENDS</b><p style="font-size:16px">Police have given up the search for Nell Marsh, six, last seen on the eve of her seventh birthday. Her mother, Ada, will not have the cake cut or a single thing in the flat moved. &ldquo;She is only late,&rdquo; she said. &ldquo;She knows the place by where things are.&rdquo;</p>','');poke(.01);}},
 {p:[.60,.85,.25],r:1.35,pri:2,lab:()=>S.ring?'Answer it':null,act(){S.ring=0;snd.stop('phone',.05);snd.play('click',{v:.6});after(.7,()=>snd.play('hum',{v:.55,id:'ph',lp:1500,off:.6}));after(4.6,()=>{snd.stop('ph',.05);snd.play('whisper',{v:.8});});after(7.2,()=>{snd.play('click',{v:.6});say('It is not plugged in.');});poke(.06);}},
 {p:[5.03,.86,.52],r:1.4,lab:()=>S.held?null:'Look at the cake',act(){say(W.candles>.3?'Seven candles, burning. Nobody lit them.':'Seven candles, never lit. It has been here a very long time.');}}];
// ---- ten seconds with nothing done: point at the next thing on the list, or what stands in its way
const hint=nextHint({root:$('hud'),z:0});
function nextAt(){const CR=[1.27,.35,5.35],FD=[.85,1.05,5.95],via=t=>{const a=roomOf(P.x),b=roomOf(t[0]);if(a===b)return t;for(const[k,p]of[['bath',[0,1.1,2.3]],['bed',[1.74,1.1,3.12]]])if(a===k||a==='hall'&&b===k)return p;return t;};
 if(S.end==='leave'||S.end==='loop')return via(FD);if(S.end)return null;if(S.held)return via(CR);const k=ORDER.find(k=>!S.crate.includes(k)&&(k!=='locket'||!S.drain));if(!k)return via(FD);const h=HOME[k][0];
 if(k==='locket'&&W.water>.05)return via([-.72,.50,.93]);if(k==='shoe'&&W.doors.wardR.v<.6)return via(S.f.key?[4.55,1.05,3.52]:W.doors.cab.to<.5?[-1.05,1.60,2.80]:[-1.13,1.37,2.87]);return via([h[0],h[1]+.06,h[2]]);}
const hintTick=dt=>hint.see(dt,cam,{key:[S.held,S.crate.length,S.f.plug,!!S.drain,S.f.key,W.doors.cab.to>.5,W.doors.wardR.to>.5,S.end].join(),target:nextAt,pause:P.lock||S.ins&&S.ins.t<2.7||S.E||S.got||FX.fade>.5});
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1;if(S.ins||S.reading||P.lock||S.mode!=='play')return;cam.getWorldDirection(fwd);const rm=roomOf(P.x);for(const h of HOT){const p=h.p;to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.55)continue;const c=to.dot(fwd)/d;const nd=h.wide?.80:lerp(.97,.86,clamp(1.2-d*.6));if(c<nd)continue;const l=h.lab();if(!l)continue;if(rm!==roomOf(p[0])&&!h.wide&&!sees(P.x,P.z,p[0],p[2],-.01)&&d>1.0)continue;const s=c+(h.pri||0)*.03-d*.02;if(s>best){best=s;hot=h;hot.L=l;}}}
// ---- taking and putting back
function take(k){S.held=k;S.most=Math.max(S.most,n());S.ins={k,t:0,a:LOOSE[k].position.clone(),q:LOOSE[k].quaternion.clone()};setRoom(LOOSE[k],roomOf(P.x));P.lock=0;snd.play('take',{v:.6});say(TELL[k],5.5);S.agit=clamp(S.agit+.12);if(!S.f['got_'+k]){S.f['got_'+k]=1;after(.1,()=>onTake(k));}}
function putBack(k){home(k);S.held=null;snd.play('drop',{v:.35,r:1.25,at:HOME[k][0]});S.agit=0;S.unrest=Math.max(0,S.unrest-.2);if(k==='shoe'){S.f.dark=0;S.f.cake=0;S.f.got_shoe=0;for(const q in FL)FL[q]=0;}say(S.crate.length?'Back where it was. The flat settles a little.':'Back where it was.');after(.9,()=>snd.play('breath',{v:.12,lp:900}));
 if(S.most>=3&&!S.crate.length&&!S.held)after(1.6,peace);else save();}
function crateAct(){if(S.held){const k=S.held;S.held=null;S.crate.push(k);S.most=Math.max(S.most,S.crate.length);incrate(k);snd.play('drop',{v:.7,at:[1.27,.1,5.35]});save();onCrate(k);}else{const k=S.crate.pop();if(S.end==='leave'){S.end=null;setDoor('front',0,2);}take(k);save();}}
// ---- the things she does
const flash=(v=.5)=>{FX.flash=v;};const dip=(k,t,v=1)=>{FL[k]=v;after(t,()=>FL[k]=S.fl?.[k]||0);};
function onTake(k){
 if(k==='photo'){after(1.0,()=>{snd.stop('tick',.05);snd.play('tick',{v:.6,at:[1.5,1.5,1.75]});});after(3.4,()=>say('The clock has stopped.',3));}
 if(k==='brush'){after(1.1,()=>{S.shape={t:0};Object.assign(A,{x:3.02,z:1.72,yaw:Math.PI*.98,vis:1,mirOnly:true,look:.9,lean:0,reach:0,jaw:0,sp:0,tilt:.16});});}
 if(k==='music'){after(.8,()=>{if(!S.E)S.humT=Math.min(S.humT,2.5);});}
 if(k==='locket'){after(1.6,()=>{dip('T',1.3,1);snd.play('tap',{loop:true,id:'tap',v:.5,at:[-1.05,.9,2.8],fade:.2});});after(6,()=>snd.stop('tap',1.5));S.f.sight=1;}
 if(k==='shoe'){after(1.3,()=>{for(const q of['H','T','B'])FL[q]=1;snd.play('pop',{v:.9,at:[.85,2.2,3.3]});snd.play('boom',{v:.9});FX.shake=1;S.f.dark=1;after(1.3,()=>{S.f.cake=1;snd.play('match',{v:.6,at:[5,1,.5]});});after(2.2,()=>say('Get it to the crate.',4));S.humT=5;});}
}
function onCrate(k){const c=S.crate.length;poke(.05);
 if(c===1&&!S.f.locked){S.f.locked=1;after(.9,()=>{snd.play('lock',{v:.9,at:[.9,1,6]});FX.shake=.3;});after(2.3,()=>{say('The front door has locked itself.',4);dip('H',1.4,.8);});after(3.6,()=>{if(W.doors.bed.to<.5){setDoor('bed',1,.55);snd.play('creak2',{v:.75,at:[1.8,1.2,3.1]});}});after(4.6,()=>{noteUp();});S.humT=TUNE.hold1;}
 if(c===2&&!S.f.phone){S.f.phone=1;after(7,()=>{if(S.E){S.f.phone=0;return;}S.ring=1;snd.play('phone',{loop:true,id:'phone',v:.8,at:[.6,.9,.25],ref:1.8});after(18,()=>{if(S.ring){S.ring=0;snd.stop('phone',.1);}});});}
 if(c>=3&&!S.f.writing){S.f.writing=1;after(2.6,()=>{W_.o.visible=true;S.write=1;snd.play('scratch',{v:.8,at:[.05,1.6,4.1]});after(1.2,()=>snd.play('scratch',{v:.8,r:.8,at:[.05,1.6,4.1]}));});}
 if(k==='locket'&&!S.f.key)after(4,()=>{childPrints();snd.play('giggle',{v:.3,at:[.8,.8,5.4],lp:2400});say('Small wet footprints. Bare feet.',4);});
 if(c>=5)after(1.5,finalDoor);}
function noteUp(q){LOOSE.note.visible=true;place('note',[1.612,1.42,5.02],-Math.PI/2);if(!q)snd.play('paper',{v:.5,at:[1.6,1.4,5]});}
const childPrints=()=>prints([[.85,5.75],[.85,2.75],[.55,2.32],[-.35,2.28],[-.98,2.32]]);
function finalDoor(){S.end='leave';snd.play('lock',{v:.9,at:[.9,1,6]});setDoor('front',.10,.4);snd.play('creak1',{v:.7,at:[.9,1,6]});S.humT=9;say('The front door is open.',4);}
function pullPlug(){S.f.plug=1;LOOSE.plug.visible=false;snd.play('drain',{v:.8,at:[-.8,.4,.93]});W.waterStir=1;S.drain=1;poke(.06);after(2.5,()=>dip('T',.9,.9));after(4.6,()=>{if(!S.E){snd.play('breath',{v:.35,at:[-1.7,1.2,1.2]});}});after(8.6,()=>say('Something silver at the bottom.',3.5));}
function closeCab(){setDoor('cab',0,1.6);after(.45,()=>snd.play('click',{v:.5,at:[-1,1.6,2.8]}));if(S.f.mirror)return;S.f.mirror=1;S.behind={t:0};}
export function sting(v=1){snd.play('sting',{v:.9*v});FX.ca=1*v;FX.shake=Math.max(FX.shake,.8*v);}
function clearSight(){if(A.mirOnly||S.sightG){A.vis=0;A.mirOnly=false;S.sightG=0;A.tilt=0;}}
// ---- the hum
const SPOTS=[[.85,.95],[.85,4.75],[-1.15,1.95],[2.75,2.75],[3.0,2.95],[4.95,2.85]];
function hum(){if(S.E)return;clearSight();S.hums++;S.shape=S.behind=null;const c=SPOTS.map(p=>({p,d:hyp(p[0]-P.x,p[1]-P.z),v:inView(p[0],1.2,p[1])&&sees(P.x,P.z,p[0],p[1])})).filter(o=>o.d>2.0&&(!o.v||S.f.dark)).sort((a,b)=>Math.abs(a.d-3.6)-Math.abs(b.d-3.6));const s=(c[0]||{p:[.85,.95]}).p;
 S.E={ph:'warn',t:0,w:S.hums===1?TUNE.warn1:TUNE.warn,N:0,seen:0,from:s};snd.play('hum',{id:'hum',v:.85,at:[s[0],1.4,s[1]],ref:1.8,roll:.9,loop:true,off:.55,r:S.hums>4?.94:1});if(S.hums<=2||S.caught===1&&S.hums<6)after(.9,()=>say(S.hums===1?'Someone is humming. Stand still. Light off.':'She is humming. Stand still, light off.',5));}
function goTo(E,x,z){E.path=path(A.x,A.z,x,z,.2,true);}
function openFor(){for(const[k,p]of[['bath',[0,2.3]],['bed',[1.74,3.12]]]){if(W.doors[k].to<.5&&hyp(A.x-p[0],A.z-p[1])<.75){setDoor(k,1,1);snd.play('creak2',{v:.7,at:[p[0],1.2,p[1]]});}}}
function walkG(E,dt,sp){const p=E.path?.[0];if(!p){A.sp=damp(A.sp,0,8,dt);return true;}const dx=p[0]-A.x,dz=p[1]-A.z,d=hyp(dx,dz);A.sp=damp(A.sp,sp,5,dt);const s=A.sp*dt;let a=(Math.atan2(-dz,dx)-A.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;A.yaw+=a*(1-Math.exp(-dt*(sp>2?9:3.6)));if(d<=Math.max(s,.05)){E.path.shift();return!E.path.length;}A.x+=dx/d*s;A.z+=dz/d*s;E.foot=(E.foot||0)+s;if(E.foot>(sp>2?.6:.42)){E.foot=0;snd.play('st_wet'+(1+Math.random()*3|0),{v:sp>2?.8:.5,at:[A.x,.1,A.z],r:rnd(.9,1.1)});}openFor();return false;}
function event(dt){const E=S.E;if(!E)return;E.t+=dt;const moving=P.sp>.28,lit=torch.on;const h=snd.get('hum');
 if(E.ph==='warn'){if(E.t>E.w){E.ph='walk';E.t=0;Object.assign(A,{x:E.from[0],z:E.from[1],vis:1,mirOnly:false,look:0,lean:0,reach:0,jaw:0,sit:0,sp:0,headX:-.2,headY:0,tilt:.10,twitch:1+S.unrest});A.yaw=Math.atan2(-(P.z-A.z),P.x-A.x);
   // stop a little short of where the player stands, on the near side
   const L=path(A.x,A.z,P.x,P.z,.2,true);let q=[P.x,P.z];if(L.length){const a=L.length>1?L[L.length-2]:[A.x,A.z],dx=a[0]-P.x,dz=a[1]-P.z,l=hyp(dx,dz)||1;q=[P.x+dx/l*.62,P.z+dz/l*.62];}E.goal=q;goTo(E,...q);}return;}
 const d=hyp(P.x-A.x,P.z-A.z),same=roomOf(P.x)===roomOf(A.x),vis=d<6.5&&(same||sees(A.x,A.z,P.x,P.z,-.01));h?.at([A.x,1.45,A.z]);
 if(E.ph==='walk'||E.ph==='look'||E.ph==='leave'){const near=clamp(1.5-d/5,.35,1.3)*(E.ph==='leave'?.55:1);let m=0;if(vis){if(moving)m+=1.15*near*(P.run?1.6:1);if(lit)m+=.95*near;if(E.ph==='look'&&P.turn>.07)m+=.5;}E.N=clamp(E.N+(m>0?m:-.45)*dt,0,1.2);A.look=damp(A.look,E.ph==='look'?1:E.N>.25?clamp(E.N*1.4):0,4,dt);h?.vol(.85*(1-clamp(E.N*1.1)),.1);FX.ca=Math.max(FX.ca,E.N*.35);
  if(E.N>=TUNE.notice){E.ph='turn';E.t=0;snd.stop('hum',.05);snd.play('gasp',{v:.9,at:[A.x,1.5,A.z]});A.look=1;A.twitch=2.5;return;}}
 if(E.ph==='walk'){const there=walkG(E,dt,TUNE.ghost*(S.f.dark?1.12:1));if(vis&&d<.80||there){E.ph=d<1.7&&vis?'look':'leave';E.t=0;if(E.ph==='leave')exit(E);else{E.hold=rnd(3.2,4.4);snd.play('breath',{id:'br',v:.7,at:[A.x,1.5,A.z],ref:.8});}}else if(E.t>5&&!vis&&E.path?.length===0){exit(E);}}
 else if(E.ph==='look'){A.sp=damp(A.sp,0,8,dt);let a=(Math.atan2(-(P.z-A.z),P.x-A.x)-A.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;A.yaw+=a*(1-Math.exp(-dt*2.5));A.lean=damp(A.lean,ss(.4,2.2,E.t)*.62,3,dt);h?.vol(.25,.4);if(!E.seen&&E.t>1){E.seen=1;}if(E.t>E.hold){E.ph='leave';E.t=0;exit(E);h?.vol(.8,.8);}}
 else if(E.ph==='leave'){A.lean=damp(A.lean,0,3,dt);const there=walkG(E,dt,TUNE.ghost*1.15);if(E.t>1.5&&(there||(!vis&&d>2.4&&!inView(A.x,1.2,A.z)))||E.t>14)over(true);}
 else if(E.ph==='turn'){let a=(Math.atan2(-(P.z-A.z),P.x-A.x)-A.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;A.yaw+=a*(1-Math.exp(-dt*7));A.sp=damp(A.sp,0,9,dt);A.lean=damp(A.lean,.1,5,dt);if(E.t>.75){E.ph='hunt';E.t=0;snd.play('scream',{v:.95,at:[A.x,1.5,A.z],ref:3});FX.shake=1;A.jaw=1;}}
 else if(E.ph==='hunt'){A.reach=damp(A.reach,1,6,dt);A.jaw=1;A.lean=damp(A.lean,.25,5,dt);E.re=(E.re||0)-dt;const dr=roomOf(P.x),gr=roomOf(A.x),sh=(dr!==gr)&&((dr==='bath'||gr==='bath')&&W.doors.bath.to<.5||(dr==='bed'||gr==='bed')&&W.doors.bed.to<.5);
  if(sh){E.ph='bang';E.t=0;A.vis=0;const p=(dr==='bath'||gr==='bath')?[0,1.2,2.3]:[1.74,1.2,3.1];snd.play('knock',{v:1,at:p});after(1.5,()=>snd.play('knock',{v:.8,at:p}));after(3.4,()=>over(true));return;}
  if(E.re<=0){E.re=.25;goTo(E,P.x,P.z);}walkG(E,dt,TUNE.hunt);A.look=1;if(d<TUNE.reach)return grabP();if(E.t>9)over(true);}}
function exit(E){const c=SPOTS.slice().sort((a,b)=>hyp(b[0]-P.x,b[1]-P.z)-hyp(a[0]-P.x,a[1]-P.z));goTo(E,...c[0]);}
function over(ok){const E=S.E;if(!E)return;S.E=null;A.vis=0;Object.assign(A,{look:0,lean:0,reach:0,jaw:0,twitch:1,tilt:0,sp:0});snd.stop('hum',1.2);snd.stop('br',.5);S.agit*=.4;S.humT=lerp(TUNE.humMax,TUNE.humMin,clamp(S.unrest+.0))*rnd(.85,1.2);if(S.f.dark)S.humT=Math.min(S.humT,24);if(ok&&S.hums===1)after(1.2,()=>say('She has gone back to looking.',3.5));}
function grabP(){const E=S.E;E.ph='got';P.lock=2;S.got={t:0};snd.play('scream',{v:1});snd.play('boom',{v:1});flash(.7);A.jaw=1;A.sp=0;S.caught++;}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const f=facePos();const c=cam.position;
 // she closes the last half metre herself
 const dx=A.x-P.x,dz=A.z-P.z,l=hyp(dx,dz)||1;const w=.50;A.x=damp(A.x,P.x+dx/l*w,14,dt);A.z=damp(A.z,P.z+dz/l*w,14,dt);A.yaw=Math.atan2(-(P.z-A.z),P.x-A.x);A.look=1;A.reach=damp(A.reach,.75,8,dt);A.lean=damp(A.lean,.10,8,dt);
 const yaw=Math.atan2(-(f.x-c.x),-(f.z-c.z)),pt=Math.atan2(f.y-c.y,hyp(f.x-c.x,f.z-c.z));let a=(yaw-P.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;P.yaw+=a*(1-Math.exp(-14*dt));P.pitch=damp(P.pitch,pt,14,dt);FX.shake=.9;FX.ca=1;FX.red=damp(FX.red,.35,3,dt);if(g.t>.95)FX.fade=1;if(g.t>2.5){S.got=null;wake();}}
function wake(){over(false);let k=S.held;if(k){home(k);S.held=null;}else if(S.crate.length&&S.end!=='leave'){k=S.crate.pop();home(k);}if(S.f.dark&&!has('shoe')&&k==='shoe'){S.f.got_shoe=0;}Object.assign(P,{x:.85,z:5.05,yaw:0,pitch:0,vx:0,vz:0,lock:0});S.ins=null;torch.on=false;FX.fade=1;S.fadeTo=0;S.wakeT=1.6;FX.red=0;S.unrest*=.5;S.agit=0;S.humT=S.f.dark?22:34;snd.play('breath',{v:.4,r:1.25});after(1.4,()=>say(k?`You are by the door. The ${NAME[k]} is back where it was.`:'You are by the door.',5));save();}
// ---- endings
function leave(){S.end='go';P.lock=1;S.humT=1e9;if(S.E)over(false);setDoor('front',1,.7);snd.play('creak2',{v:.8});after(1.1,()=>{S.fadeTo=1;});after(3.2,()=>{store.set('save',null);const t=S.time,c=S.caught;reset();S.time=t;S.caught=c;S.mode='play';S.end='loop';ambience();FX.fade=1;S.fadeTo=0;P.yaw=0;for(const k in FL)FL[k]=0;S.humT=1e9;after(1.6,()=>say('The same hall.',4));after(4.2,()=>{if(!S.reading)openList();S.loopT=0;});});}
function loopTick(dt){if(S.loopT===undefined||S.reading)return;S.loopT+=dt;const t=S.loopT;if(t>1.4&&!S.lp1){S.lp1=1;Object.assign(A,{x:.85,z:1.15,yaw:-Math.PI/2,vis:1,mirOnly:false,look:1,tilt:.14,lean:0,reach:0,jaw:0});snd.play('hum',{id:'hum',v:.8,at:[.85,1.4,1.2],loop:true,off:.55});dip('H',1.2,1);}
 if(S.lp1&&!S.lp2){const E=S.LE??={};E.re=(E.re||0)-dt;if(E.re<=0){E.re=.4;E.path=path(A.x,A.z,P.x,P.z,.18,true);}walkG(E,dt,.62+t*.03);W.L.H=damp(W.L.H,clamp(1.1-t*.055,.12,1),2,dt);FX.ca=clamp(t*.03);if(hyp(P.x-A.x,P.z-A.z)<.85){S.lp2=1;P.lock=2;A.jaw=0;S.loopEnd=0;snd.stop('hum',.1);}}
 if(S.lp2){S.loopEnd+=dt;const f=facePos(),c=cam.position,yaw=Math.atan2(-(f.x-c.x),-(f.z-c.z));let a=(yaw-P.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;P.yaw+=a*(1-Math.exp(-5*dt));P.pitch=damp(P.pitch,Math.atan2(f.y-c.y,hyp(f.x-c.x,f.z-c.z)),5,dt);A.sp=0;A.lean=damp(A.lean,.22,2,dt);if(S.loopEnd>2.6&&!S.lp3){S.lp3=1;A.jaw=1;snd.play('scream',{v:1});FX.shake=1;}if(S.loopEnd>3.3)FX.fade=1;if(S.loopEnd>5.2&&S.mode!=='over')finish('Everything must go',"The crate went out on the van before six. The list came back with five new things on it, in the same handwriting. The last one was you.",'There is another way out of the flat.');}}
function peace(){if(S.end)return;S.end='peace';if(S.E)over(false);S.humT=1e9;S.f.dark=0;snd.stopAll(3);say('Everything is where she left it.',5);S.pt=0;prints([[.85,5.75],[.85,3.5],[1.2,3.15],[2.3,3.05],[2.95,2.55],[2.85,1.9]]);FP.m.uniforms.cnt.value=-1;store.set('save',null);}
function peaceTick(dt){const t=S.pt+=dt;if(t>3&&!S.p1){S.p1=1;setDoor('front',.5,.5);snd.play('creak1',{v:.5,at:[.9,1,6]});after(1.5,()=>snd.play('giggle',{v:.4,at:[.85,.9,5.6]}));setDoor('bed',1,1);}
 W.dawn.value=damp(W.dawn.value,ss(5,16,t),1,dt);W.L.M=lerp(1,3.4,W.dawn.value);if(t>6){const c=(t-6)/.42;if(c<FP.o.count+1&&(c|0)!==S.pc){S.pc=c|0;FP.m.uniforms.cnt.value=S.pc;const m=new THREE.Matrix4();FP.o.getMatrixAt(Math.min(S.pc,FP.o.count-1),m);snd.play('st_wet'+(1+S.pc%3),{v:.35,r:1.35,at:[m.elements[12],0,m.elements[14]]});}}
 if(t>9&&!S.p2){S.p2=1;Object.assign(A,{x:2.72,z:1.55,yaw:-Math.PI*.55,vis:1,mirOnly:false,look:0,lean:.35,headX:-.35,tilt:0,reach:0,jaw:0,twitch:.2,sp:0});snd.play('music',{id:'music',v:.5,at:HOME.music[0]});say('The bedroom.',3);}
 if(S.p2&&!S.p3&&(roomOf(P.x)==='bed'||t>32)){S.p3=t;}
 if(S.p3){A.fd=1;const u=t-S.p3;W.candles=damp(W.candles,1,.6,dt);if(u>7.5){S.fadeTo=1;}if(u>10.5&&S.mode!=='over')finish('She was only late','You put every single thing back. In the morning the front door was open, the cake had been cut, and one small slice was gone.','');}}
function finish(h,p,s){S.mode='over';snd.stopAll(2);const m=Math.floor(S.time/60),c=S.caught;on.end(h,p,`${m} min ${Math.floor(S.time%60)} s. ${c?'She caught you '+c+(c===1?' time. ':' times. '):'She never caught you. '}${s}`);}
// ---- how the flat changes with every thing taken
const LV=[{rot:0,wet:0,H:1,T:1,B:1,f:0,a:.014},{rot:.14,wet:.05,H:.92,T:.95,B:.95,f:.06,a:.008},{rot:.34,wet:.18,H:.80,T:.85,B:.85,f:.16,a:.0075},{rot:.54,wet:.38,H:.66,T:.72,B:.65,f:.28,a:.007},{rot:.78,wet:.62,H:.52,T:.55,B:.45,f:.42,a:.0085},{rot:1,wet:.85,H:.55,T:.0,B:.0,f:.35,a:.013}];
const gu0=()=>{A.fd=1;A.mirOnly=false;};let beat=0,dripT=4,creakT=9;
function mood(dt){const k=S.end==='peace'||S.end==='loop'?0:Math.min(5,S.f.dark?5:Math.min(4,n())),L=LV[k];S.unrest=damp(S.unrest,clamp(k*.17+S.agit*.6),.5,dt);const ev=S.E?(S.E.ph==='warn'?ss(0,1.4,S.E.t):1):0,r=S.end==='peace'?.25:.35;U.rot.value=damp(U.rot.value,L.rot,r,dt);U.wet.value=damp(U.wet.value,L.wet,r,dt);
 if(S.end!=='loop'){for(const q of['H','T','B'])W.L[q]=damp(W.L[q],L[q]*(1-ev*.48),ev?1.6:.8,dt);if(S.end!=='peace')W.L.M=damp(W.L.M,1+k*.10,.5,dt);}if(!S.q.some(q=>q[1].name==='x'))for(const q of['H','T','B']){S.fl[q]=clamp(L.f+ev*.35);if(FL[q]<.75)FL[q]=S.fl[q];}if(S.f.dark&&FL.H===1&&S.time>S.darkT)FL.H=.35;W.red=damp(W.red,S.f.dark?.85:0,.8,dt);if(S.f.cake||S.end==='peace'&&S.p3)W.candles=damp(W.candles,1,1.2,dt);else if(S.end!=='peace')W.candles=damp(W.candles,0,2,dt);
 U.amb.value=L.a;FX.vig=1+ev*.35;FX.sat=damp(FX.sat,S.f.dark?.95:lerp(1,.80,k/5)*(1-ev*.18),1,dt);const near=S.E&&A.vis?clamp(1.3-hyp(P.x-A.x,P.z-A.z)/4):0,fear=clamp(S.unrest*.35+ev*.35+near*.6);snd.get('dread')?.vol(fear*.75,.6);snd.get('amb')?.vol(.42+S.unrest*.3,.6);beat-=dt;if(fear>.42&&beat<0){snd.beat(fear*.55);beat=lerp(1.2,.5,fear);}
 dripT-=dt;if(dripT<0){dripT=rnd(1.8,6)/(1+U.wet.value*2);const p=Math.random()<.6?[-1.05,.8,2.75]:[rnd(0,3),.1,rnd(1,4)];snd.play('drip'+(1+Math.random()*3|0),{v:.35,at:p,r:rnd(.85,1.15)});}
 creakT-=dt;if(creakT<0&&!S.E&&S.end!=='peace'){creakT=rnd(11,26)/(1+S.unrest);const a=Math.random();const p=[rnd(-1.5,4.5),rnd(.2,2.4),rnd(.8,5)];if(a<.4)snd.play('creak'+(Math.random()<.5?1:2),{v:.16+S.unrest*.25,at:p,r:rnd(.6,.9),lp:1400});else if(a<.62&&k>=1)snd.play('st_wet'+(1+Math.random()*3|0),{v:.3,at:p});else if(a<.78&&k>=2)snd.play('whisper',{v:.18+S.unrest*.2,at:p});else if(a<.9&&k>=2)snd.play('knock',{v:.22,at:p,lp:600});else if(k>=3)snd.play('giggle',{v:.18,at:p,lp:1600});}}
// ---- glimpses
function glimpses(dt){
 if(S.shape){const s=S.shape;s.t+=dt;const look=inView(1.86,1.2,1.18,.9)&&P.x>1.8&&P.x<4;if(look)s.l=(s.l||0)+dt;if(s.l>.12&&!s.st){s.st=1;sting(.75);}if((s.l>2.6)||(s.st&&!look&&s.t>1)||s.t>16){if(s.st){dip('B',.5,1);snd.play('pop',{v:.3,at:[3,.9,.3]});}S.shape=null;clearSight();}}
 if(S.behind){const b=S.behind;b.t+=dt;if(b.t>.12&&!b.on){b.on=1;S.sightG=1;}if(b.on&&b.t<3.2){const x=clamp(P.x+.10,-1.9,-.3),z=Math.max(P.z-.85,1.6);Object.assign(A,{x,z,yaw:-Math.PI/2,vis:1,mirOnly:true,look:1,lean:0,tilt:-.12});}if(b.t>.75&&!b.st&&inView(-1.05,1.6,2.8,.9)){b.st=1;b.s=b.t;sting(1);A.jaw=.25;}if(b.st&&b.t-b.s>1.15){FL.T=1;after(.7,()=>FL.T=0);A.jaw=0;clearSight();S.behind=null;S.humT=Math.min(S.humT,14);}else if(b.t>6){A.jaw=0;clearSight();S.behind=null;}}
 if(S.f.sight===1&&!S.E&&roomOf(P.x)==='hall'&&P.x<1.0){S.f.sight=2;S.stand={t:0};Object.assign(A,{x:.85,z:P.z>3?1.0:4.9,vis:1,mirOnly:false,look:0,lean:0,tilt:0,headX:-.25,reach:0,jaw:0,sp:0});A.yaw=P.z>3?Math.PI/2:-Math.PI/2;S.sightG=1;}
 if(S.stand){const s=S.stand;s.t+=dt;const v=inView(A.x,1.3,A.z,.95);if(v&&!s.v){s.v=s.t;snd.play('rise',{v:.45});}if(s.v&&s.t-s.v>1.5&&!s.o){s.o=1;FL.H=1;}if(s.v&&s.t-s.v>2.15||s.t>10||S.E){S.stand=null;if(!S.E)clearSight();FL.H=S.fl.H||0;S.sightG=0;}}
 // the music box opens itself when someone comes near
 if(S.mode==='play'&&!S.f.lid&&!has('music')&&W.lidTo!==0&&S.end!=='peace'&&S.end!=='loop'&&hyp(P.x-2.8,P.z-.5)<1.5&&roomOf(P.x)==='bed'){W.lidTo=0;S.f.tune=S.time;snd.play('music',{id:'music',v:.8,at:HOME.music[0],ref:1.4});poke(.05);}
 if(W.lidTo===0&&S.f.tune&&!S.E&&S.time-S.f.tune>9&&!S.f.tuneHum){S.f.tuneHum=1;S.humT=Math.min(S.humT,.5);}
 W.lid=damp(W.lid,W.lidTo??1,W.lidTo===0?2.2:9,dt);if(S.end==='peace')W.lidTo=0;}
// ---- each frame
const inQ=new THREE.Quaternion(),iv=V(),hv=V();
function held(dt){const k=S.held;U.heldF.value.w=damp(U.heldF.value.w,k&&S.ins&&S.ins.t<2.7?.62:k?.10:0,6,dt);if(!k)return;const o=LOOSE[k];if(o.parent!==scene)scene.attach(o);const I=S.ins;const big={photo:.95,music:.8,brush:1,locket:1.6,shoe:1}[k];
 // first held up close to look at, then carried low on the left
 const near={photo:[0,-.13,-.34],brush:[.0,-.035,-.27],music:[0,-.07,-.36],locket:[0,.0,-.20],shoe:[.01,-.03,-.40]}[k],rN={photo:[.10,0,0],brush:[1.15,.6,0],music:[.55,-.35,0],locket:[1.35,.2,0],shoe:[.42,.75,0]}[k],car={photo:[-.20,-.34,-.46],brush:[-.20,-.20,-.42],music:[-.20,-.28,-.48],locket:[-.15,-.16,-.36],shoe:[-.20,-.22,-.44]}[k],rC={photo:[-.35,.35,.05],brush:[.5,-.5,.2],music:[.12,.4,0],locket:[1.1,.3,0],shoe:[.2,.9,0]}[k];
 let a=1;if(I){I.t+=dt;const u=ss(0,.45,I.t);a=ss(2.7,3.3,I.t);FX.dof=damp(FX.dof,I.t<2.6?.9:0,6,dt);if(I.t>3.3){S.ins=null;FX.dof=0;}const e=new THREE.Euler(lerp(rN[0],rC[0],a),lerp(rN[1]+Math.sin(I.t*1.1)*.28*(1-a),rC[1],a),lerp(rN[2],rC[2],a),'YXZ');inQ.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(e));iv.set(...near).lerp(hv.set(...car),a).applyQuaternion(cam.quaternion).add(cam.position);o.position.copy(I.a).lerp(iv,u);o.quaternion.copy(I.q).slerp(inQ,u);}
 else{const e=new THREE.Euler(...rC,'YXZ');o.position.copy(iv.set(...car).applyQuaternion(cam.quaternion).add(cam.position)).add(hv.set(0,Math.abs(Math.sin(P.bob))*.008*Math.min(1,P.sp),0));o.quaternion.copy(cam.quaternion).multiply(inQ.setFromEuler(e));}
 U.heldF.value.x=o.position.x;U.heldF.value.y=o.position.y;U.heldF.value.z=o.position.z;}
let room='';
export function tick(dt){S.t+=dt;if(S.mode==='title')return titleTick(dt);if(S.mode==='over')return;const rd=S.reading;if(rd){if(IN.use||IN.list){closePaper();}IN.use=IN.light=IN.list=0;P.vx=P.vz=P.sp=0;P.turn=0;look0(dt);common(dt);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}
 if(S.f.dark&&!S.darkT)S.darkT=S.time+3.4;if(!S.f.dark)S.darkT=0;if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 walk(dt);pick();const e=$('dot');e.classList.toggle('on',!!hot);$('prompt').classList.toggle('on',!!hot);if(hot)$('prompt').textContent=hot.L;$('useT').textContent=hot?hot.L:'';$('bUse').classList.toggle('on',!!hot);
 if(IN.use){IN.use=0;if(hot)hot.act();}if(IN.list){IN.list=0;openList();}if(IN.light){IN.light=0;if(!P.lock){torch.on=!torch.on;S.f.light=1;snd.play('click',{v:.5});}}$('bLight').classList.toggle('lit',torch.on);
 // first time in the dark, say how the light works
 if(!S.f.light&&roomOf(P.x)==='bed'){S.f.light=1;after(.6,()=>say(G.touch?'The flashlight button is on the right.':'F turns the flashlight on.',4));}
 if(S.drain){W.water=Math.max(0,W.water-dt/8.2);if(W.water<=0){S.drain=0;W.waterStir=0;}}
 if(S.write)W_.m.uniforms.k.value=Math.min(1,W_.m.uniforms.k.value+dt/2.6);if(FP.o.count&&FP.m.uniforms.k.value<1&&S.end!=='peace'){FP.m.uniforms.k.value=Math.min(1,FP.m.uniforms.k.value+dt*.3);FP.m.uniforms.cnt.value=Math.min(40,Math.max(0,FP.m.uniforms.cnt.value)+dt*3.2);}if(S.end==='peace')FP.m.uniforms.k.value=1;
 if(!S.E&&!S.got&&S.end!=='peace'&&S.end!=='loop'&&S.end!=='go'&&S.crate.length+(S.held?1:0)>0&&S.f.locked||S.f.tuneHum&&!S.E&&S.end!=='peace'){if(!S.ins&&!S.shape&&!S.behind&&!S.stand)S.humT-=dt*(1+S.agit*1.2);if(S.humT<=0){S.humT=99;hum();}}
 S.agit=Math.max(0,S.agit-dt*(P.sp<.1?.030:.008));if(P.run)S.agit=clamp(S.agit+dt*.035);
 event(dt);gotTick(dt);glimpses(dt);if(S.end==='peace')peaceTick(dt);if(S.end==='loop')loopTick(dt);mood(dt);look0(dt);held(dt);common(dt);hintTick(dt);}
function walk(dt){let[mx,mz,run]=axes();if(P.lock||S.ins&&S.ins.t<2.2){mx=mz=0;}run=run&&!P.lock;P.run=run;const l=hyp(mx,mz),sp=(run?TUNE.run:TUNE.walk)*(K.KeyC||K.ControlLeft?.45:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;push(P,.20);if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;}
 // she is solid too
 if(A.vis&&!A.mirOnly&&!S.got){const dx=P.x-A.x,dz=P.z-A.z,d=hyp(dx,dz);if(d<.42&&d>.001){P.x=A.x+dx/d*.42;P.z=A.z+dz/d*.42;push(P,.2);}}
 P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(run?.95:.68)&&P.sp>.3){P.step=0;const b=roomOf(P.x)==='bath';snd.play((b?'st_tile':'st_wood')+(1+Math.random()*3|0),{v:(run?.55:.30),r:rnd(.88,1.1)});}
 P.turnV=damp(P.turnV||0,P.turn/Math.max(dt,.001),8,dt);P.turn*=0;}
function look0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5);const idle=S.time;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.012*b,.004+TUNE.eye-(S.wakeT>0?ss(0,1.6,S.wakeT)*1.2:0)+Math.abs(Math.cos(P.bob*.5))*.020*b-.010*b+Math.sin(idle*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.012*b);cam.rotation.set(P.pitch+Math.sin(idle*.9)*.0025+(k?rnd(-k,k)*.022:0),P.yaw+Math.sin(idle*.6)*.003+(k?rnd(-k,k)*.022:0),Math.sin(P.bob*.5)*.003*b+(k?rnd(-k,k)*.02:0)+(S.wakeT>0?ss(0,1.6,S.wakeT)*.5:0),'YXZ');cam.updateMatrixWorld();if(S.wakeT>0)S.wakeT-=dt;FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,9,dt);if(S.fadeTo!==undefined&&!S.got)FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?2.2:1.3,dt);if(FX.fade<.004)FX.fade=0;}
function common(dt){gate('bath',[-.09,1.9,.03,2.7],W.doors.bath.v<.55);gate('bed',[1.69,2.7,1.83,3.55],W.doors.bed.v<.55);wtick(dt,S.t);torch.k=damp(torch.k,torch.on?(S.E&&S.E.ph!=='warn'?(Math.random()<.12?.35:.9):1):0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torchPose(cam.position,cam.quaternion,dt);const r=roomOf(P.x);if(r!==room){room=r;handRoom(r);if(S.held)setRoom(LOOSE[S.held],r);}handTick(dt,torch.on||torch.k>.2,P.bob*.5,Math.min(1,P.sp/1.7));ghostTick(dt,S.t);snd.ears(cam);
 // eyes get used to the dark
 const L=W.L,q=r==='hall'?L.H*(1-FL.H*.2)+.0:r==='bath'?L.T*1.2+L.H*.15*W.doors.bath.v:L.B*.42+L.H*.12*W.doors.bed.v+W.candles*.35+L.M*.05;const e=clamp(2.1/(.60+q*1.05+torch.k*.45),1.08,2.75);S.exp=damp(S.exp,e,e>S.exp?.8:2.5,dt);FX.expo=S.exp;U.envK.value=1;
 S.envT=(S.envT||0)-dt;}
function titleTick(dt){const t=S.t;W.L.H=1;FL.H=.12;wtick(dt,t);A.vis=0;const y=.16*Math.sin(t*.10);P.x=.62;P.z=5.25;P.yaw=0;cam.position.set(.62+Math.sin(t*.13)*.03,1.52,5.35);cam.rotation.set(-.05+Math.sin(t*.17)*.008,-.03+Math.sin(t*.11)*.012,0,'YXZ');cam.updateMatrixWorld();FX.fade=damp(FX.fade,0,.8,dt);FX.expo=1.15;torch.k=0;torchPose(cam.position,cam.quaternion,dt);hand.visible=false;
 // she stands at the end of the hall whenever the bulb dips
 const ph=t%14;if(ph>9&&ph<9.9){FL.H=1;}if(ph>9.45&&ph<12.2)A.vis=1;if(ph>12.2&&ph<12.7)FL.H=1;ghostTick(dt,t);snd.ears(cam);}
// pictures of the room for reflections: taken again when the lamps have really changed
const kOf=()=>[0,1,2,3,4].reduce((s,i)=>s+(U.K.value[i].x+U.K.value[i].y+U.K.value[i].z)*[1,1,1,1,1][i],0);
export function render(){const L=W.L,sig=[L.H>.3?Math.round(L.H*3):0,Math.round(L.T*2),Math.round(L.B*2),Math.round(W.candles),Math.round(W.red),Math.round(W.doors.bath.v),Math.round(W.doors.bed.v),Math.round(W.dawn.value*3)].join();const e=S.env[room||'hall'];if((!e||e!==sig)&&(S.envT||0)<=0){const keep=[FL.H,FL.T,FL.B];const r=room||'hall';captureEnv(r);S.env[r]=sig;S.envT=1.2;}
 else if(!S.env.bath&&S.t>.2)captureEnv('bath'),S.env.bath='-';else if(!S.env.bed&&S.t>.4)captureEnv('bed'),S.env.bed='-';
 draw(S.t);}
