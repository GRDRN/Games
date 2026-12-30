// Stop sixteen: a path wide enough for one, everything anybody ever lost, and an old man on a small stool. Nothing hunts here. Words by Quill
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,LOOSE,BASE,STAT,SHADE,CHIM} from './gfx.js';
import {W,LAN,SV,NT,BRD,COATP,put,reset,visit,board,tagDraw,build as wbuild,tick as wtick} from './world.js';import {FL,TRUCK,POST,TURN,P1,P2,STOOL,TAB,CHAIR,STUMP,HK,RY,RZ,TAGS,SB,SF,SY2,LAMP,hgt,surf} from './place.js';import {yardTick,resetYard,TR,truckTick} from './yard.js';
import {hand,handTick} from './extras.js';import {push,gate} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes,grab} from '../ctl.js';import {found} from '../pencil.js';
import {CAB,SEAT,PRNT,DOORP,inTruck,loadCab,cabTick} from './cab.js';import * as PP from './pap.js';import * as BG from './big.js';import * as SH from './sheet.js';import {IDS,LINE,CRED,have,NEED} from './lines.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{PA,YC}=PP;export const on={end(){}};export {PP,BG,SH};
export const TUNE={walk:1.8,run:3.0,eye:1.60,pap:1.02};
export const S={mode:'off',step:'truck',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0,sit:0};
export const STEPS=['truck','post','walk','turn','shelves','coat','papaw','stool','table','sheet','tag','peg','out','in','alone'];const idx=n=>STEPS.indexOf(n),at=n=>idx(S.step)>=idx(n);
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=s?t:0;};
const once=(k,s,t)=>{if(S.f[k])return 0;S.f[k]=1;if(s)say(s,t);return 1;},pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o}),near=(x,z,r)=>hyp(P.x-x,P.z-z)<r;
const told=()=>store.get('told',null)?.v,name=()=>store.get('name','');
function goal(){if(S.mode!=='play'||S.fd||S.en||S.tk)return '';if(S.vis)return S.f.vl?'Go back to the truck':'Read the line on the fence';if(S.desk)return 'Choose a line to write back';if(S.sit)return S.step==='truck'?S.t0>4.6?'Get out of the truck':'':S.wipe?'Wipe the glass, or leave it':'';
 switch(S.step){case'post':return 'Take the path down beside the post with the nail in it';case'walk':return 'Follow the path toward the lantern';case'turn':return 'Go past the lamp at the bend';case'shelves':return 'Walk to the end of the shelves';case'coat':return 'Look at the small coat on the last peg';case'papaw':return 'Talk to Papaw, on the stool beside the lamp';case'stool':return 'Read the leg of the stool';case'table':case'sheet':return 'Sit down at the writing table';case'tag':return 'Write your name on the tag';case'peg':return 'Hang up the tag, and take the coat';case'out':return 'Walk Papaw back up the path to the truck';case'in':return 'Get in the truck';case'alone':return 'Go back to the truck';}return '';}
const TD=()=>[TRUCK[0]-1.0,hgt(...TRUCK)+1.2,TRUCK[1]+.25],PH=[STOOL[0],FL+1.0,STOOL[1]],DESK=[TAB[0],FL+.85,TAB[1]+.1],LEG=[STOOL[0]+.05,FL+.22,STOOL[1]+.2];
export function where(){if(S.mode!=='play'||S.fd||S.en||S.tk||S.desk||S.sit)return null;if(S.vis)return S.f.vl?TD():[...BRD];
 switch(S.step){case'post':return[.1,hgt(.1,15.4)+.5,15.4];case'walk':return LAN.a.k>.3&&P.z>9?[LAN.a.x,LAN.a.y,LAN.a.z]:[4.4,hgt(4.4,-26.5)+1.1,-26.5];case'turn':return P.z<-25.4?[3.0,FL+1.1,-31.6]:told()?[LAMP[3][0],LAMP[3][1],LAMP[3][2]]:[TURN[0]-.6,hgt(...TURN)+1.3,TURN[1]];case'shelves':return[-10.7,FL+1.3,-34.25];case'coat':return[HK(15),RY-.35,RZ+.1];case'papaw':return PH;case'stool':return LEG;case'table':case'sheet':return DESK;case'tag':return PA.head?[NT.m.position.x,NT.m.position.y,NT.m.position.z]:PH;case'peg':return[HK(15),RY-.2,RZ+.1];case'out':return hyp(PA.x-P.x,PA.z-P.z)>2.6?[PA.x,PA.y+1.2,PA.z]:null;case'in':case'alone':return TD();}return null;}
export const under=hgt;
const keepS=q=>{store.set('save',q);store.set('hsave',q);};
export const saved=()=>{if(store.get('visit',0))return null;const s=store.get('save',null);return s&&s.at==='hollow'?s:store.get('hsave',null);};const save=()=>{if(!S.vis)keepS({at:'hollow',step:S.step,f:{...S.f},time:S.time,caught:0});};
function step(n){S.step=n;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(S.reading==='free'||!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let mv=0,y0=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10){IN.use=0;closePaper();}});}
const read=(h,cls,then)=>{paper(h,cls);S.onRead=then||null;};
// letting the mouse go for a page of buttons, without that counting as a pause
const free=()=>{if(G.touch||!document.pointerLockElement)return;S.reading='free';S.freeT=.5;try{document.exitPointerLock?.();}catch{}};
// ---- talk: lines one after another
const L_=s=>1.9+s.length*.056;let vz=0;
function talk(L,then,o={}){S.tk={L,i:-1,t:0,d:0,then,...o};}
function talkTick(dt){const k=S.tk;if(!k||k.ask)return;k.t+=dt;if(k.t<k.d)return;k.i++;k.t=0;const l=k.L[k.i];if(!l){S.tk=null;k.then?.();return;}if(Array.isArray(l)){if(l[0]==='w'){k.d=l[1];return;}if(l[0]==='f'){l[1]();k.d=l[2]||.05;return;}if(l[0]==='c'){k.d=L_(l[1]);say(l[1],k.d);return;}}
 k.d=L_(l);say('\u201c'+l+'\u201d',k.d+.35);PA.talk=Math.min(k.d*.72,l.length*.052);const h=PA.head||V(...PH);snd.play('pap16'+(1+vz++%4),{v:.8,at:[h.x,h.y,h.z],ref:2.2,r:rnd(.96,1.04)});}
// ---- fades, and things that happen while you can't see
function fadeTo(t,f,v=1.6){S.fd={t:0,d:t,f,v};S.fadeTo=1;P.lock=2;}
function fadeTick(dt){const d=S.fd;if(!d)return;d.t+=dt;if(d.t>d.d&&!d.g){d.g=1;S.fd=null;S.fadeTo=0;P.lock=0;d.f();}}
// ---- the way, as one line you can measure along
const RT=(()=>{let L=[...P1.slice(1),...P2.slice(1)];for(let k=0;k<2;k++){const o=[L[0]];for(let i=0;i<L.length-1;i++){const[a,b]=L[i],[c,d]=L[i+1];o.push([a*.75+c*.25,b*.75+d*.25],[a*.25+c*.75,b*.25+d*.75]);}o.push(L.at(-1));L=o;}return L;})(),RC=[0];for(let i=1;i<RT.length;i++)RC.push(RC[i-1]+hyp(RT[i][0]-RT[i-1][0],RT[i][1]-RT[i-1][1]));const RL=RC.at(-1);
export const along=s=>{s=clamp(s,0,RL);let i=1;while(i<RC.length-1&&RC[i]<s)i++;const u=(s-RC[i-1])/(RC[i]-RC[i-1]||1),a=RT[i-1],b=RT[i];return[lerp(a[0],b[0],u),lerp(a[1],b[1],u),b[0]-a[0],b[1]-a[1]];};
export const nearS=(x,z)=>{let b=1e9,s=0;for(let i=1;i<RT.length;i++){const[a,c]=RT[i-1],[d,e]=RT[i],l=(d-a)**2+(e-c)**2,t=clamp(((x-a)*(d-a)+(z-c)*(e-c))/l),q=hyp(x-a-(d-a)*t,z-c-(e-c)*t);if(q<b){b=q;s=RC[i-1]+(RC[i]-RC[i-1])*t;}}return s;};
const sOf=z=>{for(let s=0;s<RL;s+=.5)if(along(s)[1]<z)return s;return RL;};
// ---- in the truck
const seat=V(),tmp=V();function sitTruck(){S.sit=1;P.at='cab';CAB.on=1;P.lock=0;P.vx=P.vz=P.sp=0;torch.on=false;torch.k=0;P.yaw=0;P.pitch=-.03;}
function getOut(){S.sit=0;P.at=0;CAB.on=0;W.fog=W.fogV=0;P.x=TRUCK[0]-1.45;P.z=TRUCK[1]-.2;P.y=hgt(P.x,P.z);P.yaw=.42;P.pitch=-.04;FX.fade=1;S.fadeTo=0;TR.on.value=0;torch.tr=null;torch.on=true;torch.k=0;snd.play('door',{v:.7});snd.stop('eng',1.2);const h=snd.get('heat');h?.stop(2);step('post');after(.6,()=>snd.play('click',{v:.5}));}
const hdlight=k=>{TR.on.value=k;if(k>.01){const a=TR.g.localToWorld(V(0,.94,2.0)),b=TR.g.localToWorld(V(0,.40,12));torch.tr={p:a,to:b,k:k*300};}else torch.tr=null;};
const truckAt=(x,z,ry)=>{TR.g.position.set(x,hgt(x,z),z);TR.g.rotation.y=ry;TR.g.updateMatrixWorld();};
function introTick(dt){S.t0+=dt;const t=S.t0,k=ss(0,1,t/3.6);truckAt(TRUCK[0],TRUCK[1]+5.2*(1-k)*(1-k),Math.PI);hdlight(1);if(t>3.3&&!S.f.i1){S.f.i1=1;snd.play('stop16',{v:.7});snd.stop('eng',.5);}if(t>4.6)once('i2','This is where they found it.',4.2);if(t>9.4&&!S.f.i3&&S.sit){S.f.i3=1;snd.play('heat16',{loop:true,id:'heat',v:.55,fade:.8});say('You didn\u2019t touch that.',4);}}
// ---- the walk down
const BT=[-.42,-12.9];let BRK=null;
function walkTick(dt){const f=S.f,z=P.z,s=nearS(P.x,P.z),nt=S.sayT<=0||S.sayT<1.2;
 if(S.step==='post'){if(near(POST[0],POST[1],2.6))once('po','A nail, and no note.',4);if(z<16.6){step('walk');after(.3,()=>say('The path is just wide enough for one.',4.2));}}
 if(S.step==='walk'){// up, and down, and on ahead
  const a=LAN.a;if(z<16.6&&!f.ld){{const w=Math.min(s+8.5,z>11.2?sOf(7.8):99);f.la=f.la===undefined?s+7:Math.max(f.la,Math.min(w,f.la+dt*2.6));}a.to=1;const q=along(f.la+S.lx),u=Math.sin(S.t*1.9);S.lx=damp(S.lx,0,1,dt);a.x=q[0];a.z=q[1];a.y=hgt(q[0],q[1])+1.12+.36*u*ss(-.4,.6,Math.sin(S.t*.55));a.sw=.13*Math.sin(S.t*2.3);if(z<14.4)once('w1','Come ahead.',4);if(z<8.6){f.ld=1;a.to=0;}}
  if(!f.bg&&z<17){f.bg=1;BG.calm();BG.C.up=hgt;BG.C.vis=true;BG.at(-3.0,4.4,Math.atan2(-6,1.6));BG.C.lk=1;}
  if(f.bg===1&&(z<11.4)){f.bg=2;say('It steps back, and gives you the road.',5);pl('big16',[-3,1,4.4],.9,{ref:4});}
  if(z<2.4&&SV.to<.5&&!f.sv){SV.to=1;}if(z<.6&&!f.sv){f.sv=1;say('Seven. All of them going home.',5);}if(z<-13)SV.to=0;
  if(z<-2&&!f.hm){f.hm=1;snd.play('hum16',{loop:true,id:'hum',v:.9,at:[-2.8,hgt(-2.8,-9)+1.3,-9],ref:2.4,fade:2});}if(z<-5.4)once('h2','You know this one. She isn\u2019t frightened.',5);if(z<-14)snd.stop('hum',3);
  if(z<-10.4)once('bt','One, two, three. One, two, three.',4.8);if(z<-15)once('ca','Yellow, and straight up.',4.2);
  if(z<-20.8){step('turn');}}
 if(S.step==='turn'||S.step==='walk'){if(z<-23.4)once('tn',told()?'A lamp on a hook. Nobody\u2019s holding it.':'Somebody in a wet yellow coat holds the lamp up for you.',6);}
 if(S.step==='turn'&&z<-29.6){step('shelves');after(.8,()=>say('It\u2019s very tidy.',4));}
 if(S.step==='shelves'&&P.x<-10.0){step('coat');say('Fifteen. All gone home.',5);}
 if((S.step==='table'||S.step==='sheet')&&!f.ch&&near(TAB[0],TAB[1]+.6,3)&&S.sayT<=0){f.ch=1;say('There\u2019s a chair for you. The pen is already writing.',5);}
 if(S.step==='alone')aloneTick(z);}
function bigTick(dt){const C=BG.C;if(!C.vis){return;}const b=S.f.bg;C.look.copy(cam.position);if(b>=2){const tx=-7.6,tz=2.6,dx=tx-C.x,dz=tz-C.z,d=hyp(dx,dz);C.sp=damp(C.sp,d>.3?.85:0,1.6,dt);if(d>.05){C.x+=dx/d*C.sp*dt;C.z+=dz/d*C.sp*dt;}C.lk=1;C.yaw+=Math.atan2(Math.sin(Math.atan2(-(P.z-C.z),P.x-C.x)-C.yaw),Math.cos(Math.atan2(-(P.z-C.z),P.x-C.x)-C.yaw))*(1-Math.exp(-1.2*dt));}if(P.z<-7||P.z>18.5&&b<2)C.vis=false;}
// the boots: one flat on the leaves, the other keeping time on its heel
function bootTick(){const v=!S.vis&&W.dayV<.6;LOOSE.bootl.visible=LOOSE.bootr.visible=v;if(!v)return;const g=hgt(...BT);LOOSE.bootl.position.set(BT[0],g+.0,BT[1]);LOOSE.bootl.rotation.set(0,.95,0);const w=S.t*1.15%1*3,b=Math.floor(w),u=w-b,k=Math.sin(Math.PI*clamp(1-u*1.7))*(b?.26:.40);LOOSE.bootr.position.set(BT[0]+.10,g,BT[1]+.17);LOOSE.bootr.rotation.set(-k,.80,0,'YXZ');if(b!==S.bb){S.bb=b;if(near(...BT,9))pl('tap16',[BT[0],g,BT[1]],b?.45:.75,{ref:1.6});}}
// whoever holds the lamp
function coatTick(dt){const t=!told()&&!S.vis,far=P.z>-8&&P.x>-6;YC.on=t&&!far&&W.dayV<.75;if(!YC.on){if(t)LAN.b.to=0;return;}YC.x=TURN[0]-.15;YC.z=TURN[1]+.1;YC.y=hgt(YC.x,YC.z);YC.look=cam.position;PP.turnTo(YC,Math.atan2(-(P.z-YC.z),P.x-YC.x),1.1,dt);const low=S.step==='alone'&&P.z>-29?ss(-29,-25,P.z):0;S.lw=damp(S.lw||0,low,1.4,dt);const l=LAN.b;l.to=1;PP.at3(YC,.36,lerp(1.62,.92,S.lw)+.01*Math.sin(S.t*1.2),.25,tmp);l.x=tmp.x;l.y=tmp.y-.235;l.z=tmp.z;l.sw=.03*Math.sin(S.t*1.4);(YC.hr??=V()).copy(tmp);}
// ---- at the table
const HB=()=>-.154-Math.atan(.54*Math.tan(cam.fov*Math.PI/360)*cam.aspect);
function sitDesk(){S.desk=1;P.lock=2;P.vx=P.vz=P.sp=0;P.at='desk';torch.on=false;S.dk={x:P.x,z:P.z,y:P.y,t:0};snd.play('sit16',{v:.7});if(S.step==='table')step('sheet');free();after(1.0,()=>{if(S.desk)SH.open();});}
function standUp(then){SH.close();S.desk=0;P.at=0;P.lock=0;P.x=CHAIR[0]+.75;P.z=CHAIR[1]+.15;P.y=FL;P.yaw=0;P.pitch=-.05;snd.play('sit16',{v:.5,r:1.15});if(!G.touch)grab();then?.();}
SH.D.hooks={stand:()=>standUp(),lines(){SH.close();S.desk=0;save();leaveMap();},one(){standUp();takeTag();},two(){standUp();goAlone();},good(){snd.play('tag16',{v:.35});},still(v){S.quiet=v;snd.get('shel')?.vol(0,1.5);},won(){standUp();S.quiet=0;SH.D.fade=undefined;NT.k=.28;tagDraw();step('tag');say('The pen lies down.',4);}};
function leaveMap(){fadeTo(1.4,()=>{S.mode='off';snd.stopAll(1);clean();on.end(S.time,'look');});}
function clean(){torch.tr=null;CAB.on=0;P.at=0;S.sit=0;S.desk=0;FX.vig=1;cam.fov=BASE.fov;cam.updateProjectionMatrix();box(0);cred(0);document.body.classList.remove('still');}
// ---- Papaw
const FIRST=['Well. There you are.','You came the whole way round, didn\u2019t you.','I hoped you wouldn\u2019t. I left you the pencil in case you did.','You were four. You went after a frog, I believe.','I was three nights finding the way in.','I ought to have told you. I\u2019d get as far as the porch, and it\u2019d be such a nice evening.'];
function meet(){PA.look=cam.position;talk(FIRST,()=>{S.f.met=1;step('stool');});}
function choice(L){const r=$('rad');r.querySelectorAll('button').forEach((b,i)=>{b.hidden=i>=L.length;if(L[i]){b.textContent=L[i][0];b.onpointerdown=null;}});S.ch=L;r.classList.toggle('key',!G.touch);r.hidden=false;P.lock=1;S.chT=S.t;}
export function answer(i){const L=S.ch;if(!L||!L[i]||S.t-S.chT<.3)return;S.ch=null;$('rad').hidden=true;P.lock=0;snd.play('paper',{v:.3,r:1.2});L[i][1]?.();}
const sure=f=>choice([['You\u2019re sure? Yes',f],['Not yet',null]]);
function again(){talk([S.f.ky?'It\u2019s all right. It\u2019s fair. That\u2019s the trouble with it.':'It\u2019s all right. It\u2019s fair. That\u2019s the trouble with it.'],()=>{const L=[];if(!S.f.ky)L.push(['Ask about the keys',()=>{S.f.ky=1;talk(['I never sent you any keys.'],null);}]);if(S.step==='sheet')L.push(['Take the tag from round his neck',()=>sure(takeTag)],['Go back to the truck alone',()=>sure(goAlone)]);if(L.length){L.push(['Leave him be',null]);choice(L);}});}
function stool(){S.bz=S.time+2;S.pk={x:LEG[0],y:LEG[1],z:LEG[2],t:1.5,dy:.75,u:0};P.lock=1;after(1.1,()=>read('<p style="font:600 25px/1.5 Georgia,serif;letter-spacing:.12em;color:#3a2a18;text-shadow:0 1px 0 #efe2bd;text-align:center">LOST ISNT GIVEN.<br>P.</p>','',()=>{const n=have().length;talk(n>=NEED?['You\u2019ve been reading my scratching.','Then you\u2019ve got more to say to it than I had.']:['You missed some of my scratching. I never did put it where a person would look.','Go on back and get it. I\u2019m not going anywhere.'],()=>step('table'));}));}
function coat(){S.bz=S.time+2;S.pk={x:HK(15),y:RY-.35,z:RZ+.1,t:2.2,dy:.28,u:0};P.lock=1;after(1.0,()=>read('<p>16. Found by the creek.<br>Asleep. Kept dry.</p>','red',()=>{const n=name();S.bz=S.time+5.2;S.pk={x:HK(15),y:RY-.12,z:RZ+.1,t:3.4,dy:.18,u:0};P.lock=1;say(n?`A name tape, sewn by hand: ${n}.`:'A name tape. Washed too many times to read.',4.2);snd.play('cloth',{v:.4});after(4.6,()=>say('It\u2019s your size. It was.',5));after(5,()=>{step('papaw');PA.look=cam.position;});}));}
// ---- one: you sit down
function takeTag(){S.bz=S.time+4;say('\u201cNo. No, now. That isn\u2019t what I\u201d',3.4);snd.play('pap161',{v:.8});snd.play('tag16',{v:.7});PA.look=cam.position;after(1.5,()=>fadeTo(1.5,()=>{P.lock=2;S.en={k:1,t:0};PP.TG.on=0;NT.held=0;NT.m.visible=false;torch.on=false;snd.stop('shel',4);S.sit=1;P.at='stool';P.x=STOOL[0];P.z=STOOL[1];P.y=FL;S.low=.72;P.yaw=-Math.PI/2+.12;P.pitch=.04;PA.sit=0;PA.x=-13.2;PA.z=-34.6;PA.y=FL;PA.yaw=0;PA.sp=0;PA.look=null;PA.hl=PA.hr=null;LAN.a.to=1;LAN.a.k=1;}));}
function oneTick(dt){const e=S.en,t=e.t+=dt;if(t>1)once('o1'+(e.id??=S.t),'It\u2019s warm from him.',4.6);const l=LAN.a;
 if(t<16.5){const wk=t<2.4?0:t<9.2?1:t<13.2?0:1,sp=wk?TUNE.pap:0;PA.sp=damp(PA.sp,sp,4,dt);PA.x+=PA.sp*dt;PA.ph+=PA.sp*dt*4.6;PA.cry=damp(PA.cry||0,t>9.4&&t<13?1:0,2,dt);PP.turnTo(PA,t>9.6&&t<12.6?Math.PI*.80:0,1.6,dt);PA.hr=null;if(PA.cry>.3)(PA.hr??=V()).copy(PA.head||PA).add(tmp.set(Math.cos(PA.yaw)*.13,-.02,-Math.sin(PA.yaw)*.13));l.x=PA.x+2.6;l.z=-34.25;l.y=FL+1.15+.30*Math.sin(S.t*1.9);l.sw=.1*Math.sin(S.t*2.2);if(t>9.2&&!e.b){e.b=1;}}
 if(t>15&&!e.f){e.f=1;S.fadeTo=1;}
 if(t>17.2&&!e.g){e.g=1;S.sit=0;S.low=0;PA.on=false;PA.fadeV=0;l.to=l.k=0;truckAt(TRUCK[0],TRUCK[1],Math.PI);hdlight(.3);TR.on.value=1;e.cam=1;S.fadeTo=0;snd.play('door',{v:.18});snd.play('heat16',{loop:true,id:'heat',v:.16,fade:1});resetYard();}
 if(e.cam===1){P.x=-.55;P.z=11.4;P.y=hgt(P.x,P.z);P.yaw=Math.PI+.30;P.pitch=.02;}
 if(t>20&&!e.h){e.h=1;say('He\u2019s forgotten something. He pats his pockets.',6);}
 if(t>27.5&&!e.p){e.p=1;read('<p>Good. That is sixteen.</p>','red',()=>{e.cr=S.t;});e.cr=S.t+9;}
 if(e.p&&!e.c&&(S.t>e.cr+1.2)){e.c=1;if(S.reading){S.reading=null;$('paper').hidden=true;}S.fadeTo=1;hdlight(0);cred(1,'Get up',()=>{ends(1);getUp();});}}
function getUp(){cred(0);S.en=null;clean();setup('sheet',{...S.f});S.f.up=1;PP.TG.on=1;ambience();save();FX.fade=1;S.fadeTo=0;const z=SH.state();z.log.push(['r','Changed your mind?'],['r','That is allowed.']);SH.keep();P.x=CHAIR[0]+.7;P.z=CHAIR[1]+.1;after(.4,()=>say('The tag is round his neck again. The pen is waiting.',5));}
const ends=k=>{const e=store.get('ends',{});e[k]=1;store.set('ends',e);};
// ---- two: you go home alone
function goAlone(){step('alone');PA.look=cam.position;talk(['That\u2019s right. That\u2019s what I\u2019d want.'],null);S.f.dc=0;}
function aloneTick(z){const f=S.f;if(!f.dc&&P.x>-13.2){f.dc=1;PA.look=null;talk(['You drive careful.'],null);}if(z>12&&!TR.on.value){TR.on.value=.0;}}
function twoGo(){fadeTo(1.0,()=>{S.en={k:2,t:0};P.lock=1;sitTruck();truckAt(TRUCK[0],TRUCK[1],Math.PI);snd.play('door',{v:.6});snd.play('heat16',{loop:true,id:'heat',v:.55,fade:.2});});}
function twoTick(dt){const e=S.en,t=e.t+=dt;if(t>3.4&&!e.a){e.a=1;snd.stop('heat',.25);snd.play('click',{v:.4});}if(t>7&&!e.p){e.p=1;read('<p>That is fifteen.</p><p>I can wait.</p>','red',()=>{e.c=S.t;});}if(e.c&&S.t>e.c+.8&&!e.d){e.d=1;S.fadeTo=1;snd.stopAll(3);cred(2,'Open the map',()=>{ends(2);store.set('house',1);finish('two');});}}
// ---- three: you write it down
function askName(){if(name())return signTag();S.nm=1;P.lock=2;free();box(1);}
let NB=null;function box(v){if(!v){NB?.remove();NB=null;S.nm=0;return;}NB=document.createElement('div');NB.id='nmb';NB.innerHTML='<input maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="Your name" placeholder="your name"><small>Kept on this device only.</small><div><button>Write it</button><button>Just make a mark</button></div>';document.body.insertBefore(NB,$('paper'));const i=NB.querySelector('input'),[a,b]=NB.querySelectorAll('button');a.onclick=()=>{const n=i.value.replace(/[<>]/g,'').trim().slice(0,18);if(!n)return i.focus();store.set('name',n);if(window.__rl)window.__rl.M.name=n;done(n);};b.onclick=()=>done('X');const done=n=>{box(0);P.lock=0;if(!G.touch)grab();signTag(n);};i.addEventListener('keydown',e=>{if(e.key==='Enter')a.onclick();});setTimeout(()=>i.focus(),200);}
function signTag(n){const q=NT.m.position;S.pk={x:q.x,y:q.y,z:q.z,t:3.4,dy:.42,u:0};S.sg={t:0,n:n||name()};P.lock=1;snd.play('pencil',{loop:true,id:'write',v:.55});}
function signTick(dt){const g=S.sg;if(!g)return;const t=g.t+=dt;if(t<1.9){NT.name=g.n.slice(0,Math.ceil(g.n.length*clamp(t/1.7)));tagDraw();}else if(!g.a){g.a=1;NT.name=g.n;tagDraw();snd.stop('write',.1);S.f.sn=g.n;talk([['w',.8],['f',()=>{PA.look=null;S.f.nod=1;}],'That\u2019s how it\u2019s spelled.',['w',.4],['f',()=>{snd.play('tag16',{v:.7});PP.TG.on=0;NT.held=1;PA.sit=1;}],['w',.5]],()=>{S.sg=null;P.lock=0;S.f.nod=0;PA.look=cam.position;S.rise=1;step('peg');});}}
function hang(){S.bz=S.time+4;S.pk={x:HK(15),y:RY-.2,z:RZ+.1,t:2.6,dy:.2,u:0};P.lock=1;after(.7,()=>{NT.held=2;snd.play('tag16',{v:.8});});after(1.9,()=>{LOOSE.coat.visible=LOOSE.ctag.visible=false;snd.play('coat16',{v:.8});S.f.ct=1;});after(3.0,()=>talk(['You weren\u2019t given to anybody. You were lost. I went and got you, that\u2019s all I did.','I\u2019d do it again tonight. I\u2019d want better shoes.'],()=>{step('out');S.os=RL-nearS(PA.x,PA.z);W.dk=.03;W.day=.9;snd.play('dawn16',{loop:true,id:'dawn',v:.0,fade:.5});}));}
// he gets up, one hand on his knee, and goes at his own pace
function papTick(dt){const q=PA;if(S.vis||S.en){return;}
 if(!at('tag')||S.step==='alone'||S.step==='tag'){q.on=true;q.sit=1;q.cab=0;q.x=STOOL[0];q.z=STOOL[1];q.y=FL;q.sp=0;const d=hyp(P.x-q.x,P.z-q.z);PP.turnTo(q,S.f.met?clamp(Math.atan2(-(P.z-q.z),P.x-q.x),-1.25,.35):-.62,.7,dt);if(!S.f.met&&S.step!=='papaw')q.look=null;hands(q);return;}
 if(S.step==='peg'){q.on=true;if(S.rise){if(!S.ru)S.ru=0;S.ru+=dt;if(S.ru>1.2)q.sit=0;if(S.ru>1.2){const tx=-15.35,tz=-34.9,dx=tx-q.x,dz=tz-q.z,d=hyp(dx,dz);q.sp=damp(q.sp,d>.15?.7:0,3,dt);if(d>.05){q.x+=dx/d*q.sp*dt;q.z+=dz/d*q.sp*dt;q.ph+=q.sp*dt*4.6;}if(q.sp>.2)PP.turnTo(q,Math.atan2(-dz,dx),3,dt);else PP.turnTo(q,Math.atan2(-(P.z-q.z),P.x-q.x),1.5,dt);}q.hl=q.hr=null;}else hands(q);q.look=cam.position;return;}
 if(S.step==='out'||S.step==='in'){q.on=S.step==='out'||!S.sit;q.sit=0;const me=RL-nearS(P.x,P.z),gap=S.os-me,L=RL-1.2,go=S.os<L&&gap<3.0&&!q.wt;q.sp=damp(q.sp,go?TUNE.pap*(gap<1.1?1.12:1):0,3,dt);S.os=Math.min(L,S.os+q.sp*dt);q.ph+=q.sp*dt*4.9;const a=along(RL-S.os);if(S.ob===undefined){S.ob=0;}S.ob=Math.min(1,S.ob+dt*.5);q.x=lerp(q.x,a[0],S.ob*(1-Math.exp(-5*dt)));q.z=lerp(q.z,a[1],S.ob*(1-Math.exp(-5*dt)));q.y=damp(q.y,hgt(q.x,q.z),10,dt);
  if(q.wt>0)q.wt=Math.max(0,q.wt-dt);PP.turnTo(q,q.wt>0?q.ty:go||q.sp>.25?Math.atan2(a[3],-a[2]):Math.atan2(-(P.z-q.z),P.x-q.x),q.wt>0?2.5:3,dt);q.look=go?null:cam.position;outTick(dt,q);}}
const hands=q=>{const n=S.step==='tag'&&S.f.nod;PP.at3(q,.25,.56,-.15,q.hl??=V());PP.at3(q,.25,.56,.15,q.hr??=V());};
function outTick(dt,q){const f=S.f,z=q.z,x=q.x;if(told()&&!f.lt){if(hyp(x-LAMP[3][0],z-LAMP[3][2])<1.75){f.lt=1;q.wt=2.4;q.ty=Math.atan2(-(LAMP[3][2]-z),LAMP[3][0]-x);after(1.1,()=>{S.cr=1;snd.play('lan16',{v:.6});});say('Papaw takes the lamp down off the hook, and carries it.',5);}}
 else if(!told()&&!f.lt&&x>3.6&&z>-28.4){f.lt=1;q.wt=2.6;q.ty=Math.atan2(-(YC.z-z),YC.x-x);say('Papaw touches his hat to them.',4.6);S.ht=2.2;}
 if(S.ht>0){S.ht-=dt;const h=q.head;if(h)(q.hr??=V()).set(h.x+Math.cos(q.yaw)*.10-Math.sin(q.yaw)*-.10,h.y+.10,h.z-Math.sin(q.yaw)*.10+Math.cos(q.yaw)*.10);}
 else if(S.cr){PP.at3(q,.20,.86+.02*Math.sin(S.t*2),-.30,q.hl??=V());q.hr=null;const l=LAN.a;l.to=l.k=1;l.x=q.hl.x;l.y=q.hl.y-.235;l.z=q.hl.z;l.ry=q.yaw;l.sw=.05*Math.sin(S.t*2.4);}else{q.hl=null;q.hr=null;}
 const d=snd.get('dawn');if(d&&W.dayV>.2)d.vol(.65*ss(.2,.7,W.dayV),1);if(S.os>=RL-1.4&&S.step==='out'){step('in');q.wt=0;}}
function threeGo(){fadeTo(1.2,()=>{S.en={k:3,t:0};LAN.a.to=LAN.a.k=0;S.cr=0;sitTruck();P.lock=0;truckAt(TRUCK[0],TRUCK[1],Math.PI);snd.play('door',{v:.6});PA.on=true;PA.fadeV=1;PA.sit=1;PA.cab=1;PA.look=null;PA.hl=PA.hr=null;W.day=W.dayV=.86;W.fog=0;TR.g.updateMatrixWorld();P.yaw=.25;P.pitch=-.02;S.wipe=0;});}
const PSEAT=[-.40,.81,-.60];
function threeTick(dt){const e=S.en,t=e.t+=dt,q=PA;inTruck(PSEAT,tmp);q.x=tmp.x;q.y=tmp.y;q.z=tmp.z;q.sh=.001;q.yaw=Math.PI/2;q.sp=0;
 if(t>1.6&&!e.a){e.a=1;W.fog=1;snd.play('fog16',{v:.5});}const pr=inTruck(PRNT,V());if(t>2.4&&t<9&&S.t-(S.mt||-9)>1.2)lookAt(pr.x,pr.y-.06,pr.z+.1,1.3,dt);
 if(t>8.5&&!e.w&&!e.b){S.wipe=1;}if(t>12.5&&!e.w||e.w&&S.t-e.w>1.2){S.wipe=0;}
 const h0=(e.w?S.t-e.w-1.4:t-13);if(h0>0){q.look=h0<1.6?pr:h0<8?pr:cam.position;if(!e.w||h0>0){const u=ss(1.2,3.0,h0);if(h0<8.4){inTruck([PRNT[0]+.055,PRNT[1]-.02,PRNT[2]+.21],q.hr??=V());q.hr.y=lerp(q.hr.y-.4,q.hr.y,u);}else q.hr=null;}}
 if(h0>9.4&&!e.e){e.e=1;talk(['Did you eat?'],null);}if(h0>14.5&&!e.f){e.f=1;S.fadeTo=1;snd.stop('heat',2);}
 if(h0>17&&!e.g){e.g=1;S.sit=0;P.at='end';CAB.on=0;W.fog=W.fogV=0;q.on=false;q.fadeV=0;e.r=0;W.day=W.dayV=.92;snd.stopAll(1.2);snd.play('song14',{v:.95,id:'song',off:0});S.fadeTo=0;resetYard();cred(3,'Open the map',()=>{ends(3);finish('three');});}
 if(e.g){e.r+=dt;const r=e.r,d=2.2*Math.max(0,r-1.5)+.55*Math.max(0,r-1.5)**1.7;P.x=11.5;P.z=30.4;P.y=hgt(P.x,P.z);P.yaw=1.50;P.pitch=.015;const x=1.0-d;TR.g.visible=x>-75;truckAt(Math.max(-90,x),27.1+Math.max(0,-x-20)*.03+Math.min(0,x+20)*0,-Math.PI/2);}}
function wipe(){S.en.w=S.t;S.wipe=0;CAB.fog.value=0;W.fog=W.fogV=0;snd.play('cloth',{v:.6});}
function finish(k){S.fadeTo=1;S.en=null;S.mode='off';snd.stopAll(2.5);clean();keepS(k==='three'?null:{at:'hollow',step:'sheet',f:{...S.f,dc:0},time:S.time,caught:0});on.end(S.time,k);}
// ---- the names of the stories, low in a corner, one at a time
let CR=null;function cred(k,b,f){CR?.el.remove();CR=null;if(!k)return;const d=document.createElement('div');d.id='cred';d.innerHTML='<div id="ct"></div><button id="cg"></button>';document.body.insertBefore(d,$('paper'));const g=d.lastElementChild;g.textContent=b;free();CR={el:d,t:-1.2,i:-1,k,each:k===3?5.2:4.4,go(){const F=f;cred(0);F();}};g.onclick=()=>CR?.go();$('obj').textContent='';}
function credTick(dt){const c=CR;if(!c)return;c.t+=dt;const i=Math.floor(c.t/c.each),e=c.el.firstElementChild;if(c.t<0)return;const u=c.t-i*c.each;if(i!==c.i){c.i=i;const q=CRED[i];if(q){e.innerHTML='';e.className=i?'':'h';if(q[0]){const b=document.createElement('b');b.textContent=q[0];e.append(b);}if(q[1]){const s=document.createElement('span');s.textContent=q[1];e.append(s);}}}e.classList.toggle('on',!!CRED[i]&&u<c.each-1);if(c.k===3&&c.t>124)c.go();}
export const dbgCred=()=>CR;
// ---- a morning, some other place: his line, and nothing else
function visitGo(id){S.vis=id;setup('post',{});S.f={};visit(1);board(LINE[id]);W.day=W.dayV=.95;PA.on=false;PA.fadeV=0;for(const k of['coat','ctag','candle','sheet','pen'])LOOSE[k].visible=false;torch.on=false;gate('vis',[-3,17.8,6.6,18.3],1);P.x=TRUCK[0]-1.9;P.z=TRUCK[1]-.4;P.yaw=.35;after(1.4,()=>say('Nobody\u2019s here now. He wrote something, somewhere.',5.5));}
function readBoard(){S.bz=S.time+1.6;const id=S.vis,f=found();S.pk={x:BRD[0],y:BRD[1],z:BRD[2],t:1.4,dy:.15,u:0};P.lock=1;after(1.0,()=>read(`<p>${LINE[id]}</p><p>P.</p>`,'pen',()=>{f[id]=1;store.set('pencil',f);S.f.vl=1;after(.4,()=>say('That\u2019s one more.',4.5));}));}
// ---- what can be touched
let HOT=[];
export function build(){wbuild();loadCab();for(const b of $('rad').children)b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();answer([...$('rad').children].indexOf(b));});
 HOT=[{any:1,lab:()=>S.sit&&S.step==='truck'&&S.t0>4.6&&!S.fd?'Get out':S.wipe?'Wipe the glass':null,act(){if(S.wipe)wipe();else fadeTo(.8,getOut,2.4);}},
 {p:[HK(15),RY-.35,RZ+.1],r:2.6,pri:1,wide:1,lab:()=>S.step==='coat'||S.step==='shelves'&&P.x<-9.6?'Look at the coat':S.step==='peg'&&!S.f.ct?'Hang up the tag':at('papaw')&&!S.f.ct&&S.step!=='tag'&&!S.vis?'Look at the coat again':null,act(){if(S.step==='peg')hang();else if(at('papaw'))read('<p>16. Found by the creek.<br>Asleep. Kept dry.</p>','red');else coat();}},
 {p:[...PH],r:2.6,pri:1,wide:1,lab:()=>S.step==='papaw'?'Talk to Papaw':S.step==='tag'?(S.sg?null:'Write your name on the tag'):['stool','table','sheet','coat'].includes(S.step)&&S.f.met?'Talk to Papaw':null,act(){if(S.step==='papaw')meet();else if(S.step==='tag')askName();else again();}},
 {p:LEG,r:2.5,pri:2.2,wide:1,lab:()=>S.step==='stool'?'Read the leg of the stool':null,act:stool},
 {p:LEG,r:1.7,pri:-1,wide:0,lab:()=>at('table')&&!at('tag')?'Read the leg of the stool':null,act(){read('<p style="font:600 25px/1.5 Georgia,serif;letter-spacing:.12em;color:#3a2a18;text-align:center">LOST ISNT GIVEN.<br>P.</p>','');}},
 {p:DESK,r:2.5,pri:1.2,wide:1,lab:()=>S.step==='table'||S.step==='sheet'?'Sit down':null,act:sitDesk},
 {p:TD(),dyn:q=>q.splice(0,3,...TD()),r:3.0,pri:.5,wide:1,lab:()=>S.vis?(S.f.vl?'Get in the truck':null):S.step==='in'?'Get in':S.step==='alone'?'Get in the truck':S.step==='sheet'||S.step==='table'?'Go home alone':null,act(){if(S.vis)fadeTo(1,()=>{store.set('visit',0);S.mode='off';snd.stopAll(1);clean();on.end(0,'visit');});else if(S.step==='in')threeGo();else if(S.step==='alone')twoGo();else sure(()=>{step('alone');twoGo();});}},
 {p:[...BRD],r:2.9,pri:1,wide:1,lab:()=>S.vis?'Read the pencil':null,act:readBoard},
 {p:[POST[0],hgt(...POST)+1.1,POST[1]],r:2.0,pri:-.5,lab:()=>S.step==='post'&&!S.vis?'Look at the nail':null,act(){S.f.po=1;say('A nail, and no note.',4);}},
 {p:[STUMP[0],hgt(...STUMP)+.6,STUMP[1]],r:2.2,pri:-.5,lab:()=>S.step==='walk'?'Look at the candle':null,act(){S.f.ca=1;say('Yellow, and straight up.',4);}}];
 const T_=['Umbrella. Black. One of 212.','Glove, left. The right is at home.','Dog\u2019s collar. \u201cBiscuit.\u201d She waited nine days.','Wedding ring. He says that it went down the drain.','Door key. The house is gone.','Letter, not posted. I have not read it.','Red shoe. Creek, spring flood.','Spectacles. They were on his head.','Harmonica. Still in tune. I checked.','A tooth. Under the wrong pillow.','Kite. I had to climb.'];
 TAGS.forEach(([r,x],i)=>{const z=r==='b'?SB+.24:SF-.24;HOT.push({p:[x,SY2+.0,z],r:1.75,pri:.2,lab:()=>S.vis?null:'Read the tag',act(){S.pk={x,y:SY2-.08,z,t:3.2,dy:.18,u:0};S.pkf=1;say(T_[i],5.4);snd.play('tag16',{v:.3});}});});dbg.HOT=HOT;}
export async function loadPeople(){await Promise.all([PP.loadPeople(),BG.loadBeast()]);snd.use2('song14','s14/');}
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null;if(S.reading||S.mode!=='play'||S.pk||S.ch||S.nm||S.tk||S.desk||S.fd||S.sg||S.time<S.bz)return;cam.getWorldDirection(fwd);for(const h of HOT){if(h.any){const l=h.lab();if(l){h.L=l;any??=h;}continue;}if(P.lock||S.sit||S.en)continue;const p=h.p;h.dyn?.(p);to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.4)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.70:lerp(.95,.84,clamp(1.25-d*.55))))continue;const l=h.lab();if(!l)continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(any)hot=any;}
const eyeH=()=>S.sit&&P.at==='cab'?0:TUNE.eye-(S.low||0);
function lookAt(x,y,z,k,dt){const yw=Math.atan2(-(x-cam.position.x),-(z-cam.position.z)),d=hyp(x-cam.position.x,z-cam.position.z);P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-k*dt));P.pitch=damp(P.pitch,Math.atan2(y-cam.position.y,d),k,dt);}
function peekTick(dt){const k=S.pk;if(!S.sit)S.low=damp(S.low||0,k?k.dy:0,3,dt);if(!k)return;k.u+=dt;lookAt(k.x,k.y,k.z,3,dt);if(k.u>k.t&&!S.reading){S.pk=null;P.lock=0;}}
// ---- the state of things at any point
export function setup(n,f){$('say').classList.remove('on');S.sayT=0;S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.pk=S.tk=S.en=S.fd=S.ch=S.sg=null;S.desk=S.sit=S.low=S.wipe=S.cr=S.ht=S.nm=S.lx=S.quiet=0;S.ru=0;S.rise=0;S.ob=undefined;S.t0=0;S.bz=0;NT.held=0;P.at=0;$('paper').hidden=true;$('rad').hidden=true;SH.close();box(0);cred(0);P.lock=0;P.vx=P.vz=P.sp=0;P.pitch=-.03;reset();W.dk=0;PP.wipe();BG.C.vis=false;U.gA.value.w=0;for(const k of['eng','heat','hum','dawn','song','shel','night','write'])snd.stop(k,.3);gate('vis',[-3,17.8,6.6,18.3],0);
 torch.tr=null;TR.on.value=0;CAB.on=0;CAB.fog.value=0;TR.g.visible=true;truckAt(TRUCK[0],TRUCK[1],Math.PI);cam.fov=BASE.fov;cam.updateProjectionMatrix();const i=idx(n);
 const q={truck:[TRUCK[0],TRUCK[1],0],post:[TRUCK[0]-1.45,TRUCK[1]-.2,.42],walk:[.2,16.4,.1],turn:[1.4,-20.6,-.4],shelves:[3.0,-31.5,.8],coat:[-10.6,-34.25,1.2],papaw:[-14.2,-35.0,1.4],stool:[-15.6,-34.9,.9],table:[-15.6,-34.4,2.2],sheet:[-16.4,-32.1,.1],tag:[-16.4,-32.1,.1],peg:[-15.6,-34.7,.6],out:[-14.6,-35.2,-1.2],in:[1.4,22.6,-2.4],alone:[-15,-34.3,-1.6]}[n];P.x=q[0];P.z=q[1];P.yaw=q[2];P.y=hgt(P.x,P.z);
 if(i>=idx('walk'))f.po=1;if(i>=idx('turn'))Object.assign(f,{ld:1,bg:3,w1:1,sv:1,hm:1,h2:1,bt:1,ca:1});else if(n==='walk')for(const k of['la','ld','bg','w1','sv','hm','h2','bt','ca','tn'])delete f[k];if(i>=idx('stool'))f.met=1;
 torch.on=n!=='truck'&&i<idx('out');torch.k=torch.on?1:0;PA.on=i<idx('out')||n==='alone';PA.fadeV=PA.on?1:0;PA.x=STOOL[0];PA.z=STOOL[1];PA.y=FL;PA.yaw=-.5;NT.k=1-.09*Math.min(8,SH.state().true);SH.D.fade=undefined;
 if(n==='truck'){sitTruck();P.x=TRUCK[0];P.z=TRUCK[1];}if(n==='tag'||n==='peg'||n==='out'||n==='in'){NT.k=.28;NT.cross=1;}if(n==='peg'||n==='out'||n==='in'){NT.name=name()||f.sn||'X';PP.TG.on=0;NT.held=n==='peg'?1:2;}
 if(n==='peg'){S.rise=1;S.ru=2;PA.sit=0;f.ct=0;}if(n==='out'||n==='in'){PA.on=true;PA.fadeV=1;PA.sit=0;LOOSE.coat.visible=LOOSE.ctag.visible=false;f.ct=1;S.os=n==='in'?RL-1.2:RL-nearS(-14.4,-34.4);const a=along(RL-S.os);PA.x=a[0];PA.z=a[1];W.day=.9;W.dk=.03;if(n==='in')W.dayV=.8;f.lt=n==='in'?1:0;if(n==='in'&&told())S.cr=1;snd.play('dawn16',{loop:true,id:'dawn',v:0,fade:.5});}
 tagDraw();resetYard();}
function ambience(){if(S.vis){snd.play('dawn16',{loop:true,id:'dawn',v:.7,fade:2});return;}snd.play('night16',{loop:true,id:'night',v:.45,fade:2});snd.play('shel16',{loop:true,id:'shel',v:0,fade:1});snd.play('drone',{loop:true,id:'drone',v:.06,fade:4});}
export function start(cont){S.mode='play';const v=store.get('visit',0);S.vis=0;S.time=0;S.caught=0;if(v&&IDS.includes(v)){visitGo(v);ambience();FX.fade=1;S.fadeTo=0;return;}
 const s=cont&&saved();if(s&&STEPS.includes(s.step)){S.time=s.time||0;setup(s.step==='alone'?'sheet':s.step,{...s.f});}else{SH.wipeSheet();keepS(null);setup('truck',{});snd.play('engine',{loop:true,id:'eng',v:.30,fade:.3});}ambience();FX.fade=1;S.fadeTo=0;}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading==='free'){if((S.freeT-=dt)<0)S.reading=null;}
 if(S.reading&&S.reading!=='free'){if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;if(S.en?.k===1)oneTick(dt);credTick(dt);cam0(dt);common(dt,1);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0){S.sayT=0;$('say').classList.remove('on');}
 walk(dt);pick();$('dot').classList.toggle('on',!!hot&&!hot.any);const L=hot?hot.L:'';$('prompt').classList.toggle('on',!!L);if($('prompt').textContent!==L&&L)$('prompt').textContent=L;if($('useT').textContent!==L)$('useT').textContent=L;$('bUse').classList.toggle('on',!!L);const o=goal();if($('obj').textContent!==o)$('obj').textContent=o;
 if(S.ch&&!G.touch)for(let i=0;i<4;i++)if(K['Digit'+(i+1)])answer(i);if(IN.use){IN.use=0;hot?.act();}
 if(IN.light){IN.light=0;if(!S.sit&&!S.desk&&!S.en){torch.on=!torch.on;snd.play('click',{v:.5});}}
 {const b=$('bLight');b.classList.toggle('lit',torch.on);b.style.visibility=S.sit||S.desk||S.en?'hidden':'';}
 peekTick(dt);talkTick(dt);fadeTick(dt);signTick(dt);if(S.sit&&S.step==='truck')introTick(dt);if(!S.en&&!S.vis)walkTick(dt);bigTick(dt);if(S.en)(S.en.k===1?oneTick:S.en.k===2?twoTick:threeTick)(dt);credTick(dt);cam0(dt);common(dt);}
function walk(dt){let[mx,mz,run]=axes();if(P.lock||S.sit||S.desk||S.en)mx=mz=0;P.run=run&&!P.lock;let sp=P.run?TUNE.run:TUNE.walk;if(S.step==='out')sp=TUNE.pap*1.12;const l=Math.min(1,hyp(mx,mz)),bk=mz>.3?.80:1,s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1,ox=P.x,oz=P.z;sp*=bk*(K.KeyC||K.ControlLeft?.45:1);
 P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);P.x+=P.vx*dt;P.z+=P.vz*dt;if(!S.sit&&!S.desk&&!S.en){push(P,.20);if(PA.on)keep(PA.x,PA.z,.55);if(YC.on)keep(YC.x,YC.z,.5);if(BG.C.vis)keep(BG.C.x,BG.C.z,1.5);if(LOOSE.bootl.visible)keep(BT[0]+.05,BT[1]+.08,.42);P.y=damp(P.y??0,hgt(P.x,P.z),11,dt);}
 if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}P.sp=S.sit||S.desk||S.en?0:hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);if(P.turn>.0005)S.mt=S.t;
 P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?.98:.70)&&P.sp>.3){P.step=0;snd.play('st_'+surf(P.x,P.z)+(1+Math.floor(rnd(3))),{v:(P.run?.6:.36)*.8,r:rnd(.9,1.1)});}P.tr=P.turn;P.turn=0;}
const keep=(x,z,r)=>{const a=P.x-x,b=P.z-z,d=hyp(a,b);if(d<r&&d>1e-4){P.x=x+a/d*r;P.z=z+b/d*r;}};
function cam0(dt){const b=Math.min(1,P.sp/1.7),t=S.t;
 if(S.sit&&P.at==='cab'){inTruck([SEAT[0],SEAT[1]+Math.sin(t*1.35)*.003,SEAT[2]],seat);cam.position.copy(seat);P.yaw=clamp(P.yaw,-2.2,2.2);}
 else if(S.desk){const d=S.dk;d.t=Math.min(1,d.t+dt*1.1);const u=ss(0,1,d.t),yw=cam.aspect<1?-.154:HB(),py=cam.aspect<1?-.20-Math.atan(.52*Math.tan(cam.fov*Math.PI/360))+.10:-.13;cam.fov=lerp(BASE.fov,cam.aspect<1?58:46,u);cam.updateProjectionMatrix();P.x=lerp(d.x,CHAIR[0],u);P.z=lerp(d.z,CHAIR[1]+.04,u);P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-4*dt));P.pitch=damp(P.pitch,py,4,dt);cam.position.set(P.x,FL+lerp(TUNE.eye,1.24,u)+Math.sin(t*1.35)*.004,P.z);}
 else{if(cam.fov!==BASE.fov&&!S.en){cam.fov=BASE.fov;cam.updateProjectionMatrix();}cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye-(S.low||0)+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.005,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);}
 cam.rotation.set(P.pitch+Math.sin(t*.9)*.0025,P.yaw+Math.sin(t*.6)*.0025,Math.sin(P.bob*.5)*.003*b,'YXZ');cam.updateMatrixWorld();FX.shake=0;if(S.fadeTo!==undefined){FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?(S.fd?.v||1.6)*1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
const hv=V();function common(dt,still){papTick(still?0:dt);coatTick(dt);bootTick();PP.peopleTick(dt,S.t);BG.beastTick(dt,S.t);if(NT.held){NT.m.visible=true;if(NT.held===1){hv.set(cam.aspect<1?-.05:-.17,-.15,-.46).applyQuaternion(cam.quaternion).add(cam.position);NT.m.position.copy(hv);NT.m.quaternion.copy(cam.quaternion);}else{const c=COATP();NT.m.position.set(c[0]+.012,c[1]-.16,c[2]-.02);NT.m.rotation.set(0,0,.05);}}
 SH.tick(dt);truckTick();cabTick();CAB.fog.value=W.fogV;wtick(dt,S.t);if(S.cr)for(const o of[SHADE.s4,CHIM.s4])o.value.set(0,0,0);if(S.en?.k===1&&!S.en.cam||S.step==='out'||S.step==='in');
 const D=W.dayV,inn=ss(-26,-31,P.z),r=at('turn');torch.pow=damp(torch.pow,hot&&!hot.any?15*clamp((hyp(hot.p[0]-P.x,hot.p[2]-P.z)**2)/9,.35,1.5):lerp(21,13,inn),4,dt);torch.k=damp(torch.k,torch.on&&!S.fd?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;hand.userData.tool=-1;hand.userData.carry=0;handTick(dt,S.t,!S.sit&&!S.desk&&!S.en&&(torch.on||torch.k>.2),P.bob*.5,Math.min(1,P.sp/1.7));
 if(S.sit&&P.at==='cab'){inTruck([0,1.02,.30],U.hP.value);const k=S.step==='truck'?1:.6;U.hC.value.set(.020*k,.026*k,.022*k);U.hG.value=0;}else U.hC.value.set(0,0,0);
 torchPose(cam.position,cam.quaternion,dt,P.yaw);yardTick(dt);snd.ears(cam);{const q=snd.get('shel');if(q&&!S.quiet)q.vol(.5*inn*(1-D),.6);const n=snd.get('night');if(n)n.vol(S.quiet?0:.45*(1-.6*inn)*(1-D),.8);}
 const Q=U.GO.value;Q[0].set(P.x,P.z,S.sit||S.desk||S.en?-9:1,P.y||0);Q[1].set(PA.x,PA.z,PA.on&&!PA.cab?1:-9,PA.y);Q[2].set(YC.x,YC.z,YC.on?1:-9,YC.y);Q[3].set(BG.C.x,BG.C.z,BG.C.vis?1:-9,hgt(BG.C.x,BG.C.z));for(let i=4;i<Q.length;i++)Q[i].z=-9;
 document.body.classList.toggle('still',!!(S.en||S.sit||S.nm));
 const e=lerp(S.sit&&P.at==='cab'?1.9:lerp(torch.k>.4?2.15:2.7,torch.k>.4?1.5:1.75,inn),S.vis?2.0:1.6,ss(0,1,D));S.exp=damp(S.exp,S.desk?1.25:e,2.4,dt);FX.expo=S.exp;FX.sat=lerp(.90,.98,D);U.amb.value=lerp(lerp(.0035,.0045,inn),.006,D);}
export const render=()=>draw(S.t);
export const dbg={W,LAN,SV,NT,step,setup,get hot(){return hot;},HOT,talk,sitDesk,standUp,takeTag,goAlone,threeGo,twoGo,visitGo,PA,YC,BG,SH,along,nearS,free};
