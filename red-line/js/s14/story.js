// Stop fourteen, The Last Three Minutes: a hall built as a church, a Saturday in 1953 that ended early, and the man who built it, who can't abide a wrong note. Words by Quill
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,LOOSE,ATLAS as ATL} from './gfx.js';
import {W,DOOR,openDoor,put,shade,hide,setEra,reset,shake,hgt,surf,build as wbuild,tick as wtick,NOTEP,RADIO,ENVP,FUSEP,KNF,BOWP,STRP,BARP,SHEETP,CARDP,WORDP,SHLF} from './world.js';
import {SF,CZ,ROWS,AIS,SDOOR,DDR,WDR,BDR,HATCH,PLATE,HOOK,CORD,CLK,PLAT,LAD,FLAT,MIC,DUB,COT,SON,KNOT,CX,CYT,CHAT,TRK,roomAt,loud,seat} from './place.js';import {yardTick,TR,showOut} from './alley.js';
import {hand,handTick} from './extras.js';import {C,L,D,B,S as Y,BAND,loadPeople,peopleTick,turnTo,wipe} from './people.js';import * as MU from './music.js';import {push,free,sees,way} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes} from '../ctl.js';import {found} from '../pencil.js';
export {loadPeople};const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}},M=MU.M;
export const TUNE={slow:.9,walk:1.95,run:3.0,beat:1.62,crawl:1.0,eye:1.60,low:.60,cap:1.34,reach:2.6,hear:.17};
export const S={mode:'off',step:'alley',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0};
export const STEPS=['alley','note','booth','env','fuse','switch','show','band','shelf','hatch','under','ask','climb','card','clock','down','walk','song','dawn','end'];const ix=n=>STEPS.indexOf(n),at=n=>ix(S.step)>=ix(n);
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=s?t:0;};
const once=(k,s,t)=>{if(S.f[k])return false;S.f[k]=1;say(s,t);return true;},pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o}),near=(x,z,r)=>hyp(P.x-x,P.z-z)<r;
const IT=['bow','str','bar'],got=k=>S.f[k]||0,given=()=>IT.filter(k=>got(k)===2).length,have=()=>IT.filter(k=>got(k)===1);
function goal(){const f=S.f;if(S.mode!=='play'||S.got||S.sw||S.fd)return '';
 switch(S.step){
 case'alley':return 'Go in by the stage door, up the steps in the alley';
 case'note':return 'Read the red note on the call board';
 case'booth':return 'Go to the control booth, at the back of the hall by the street doors';
 case'env':return 'Open the envelope on the desk';
 case'fuse':return 'Put the fuse in the box on the wall';
 case'switch':return 'Throw the switch';
 case'show':return 'Walk down to the stage. Step when they stamp';
 case'band':{const h=have();if(h.length)return `Give the ${h.map(k=>({bow:'bow to the fiddle player',str:'string to the bass player',bar:'steel bar to the man at the steel'}[k])).join(', and the ')}`;const n=IT.filter(k=>!got(k)).map(k=>({bow:'the fiddle bow is with the coats in the dressing room',str:'the bass string is tied to a window cord',bar:'the steel bar is in the collection plate'}[k]));return n.length?`Wake the band. ${given()} of 3: ${n[0]}`:'';}
 case'shelf':return 'Look at Lorene\u2019s shelf. The women dressed in the washroom';
 case'hatch':return 'Her words went down a knothole in the stage. Open the hatch in the floor, by the wall';
 case'under':return 'Crawl to the light that comes through the knothole';
 case'ask':return 'Show the sheet to the band';
 case'climb':return 'Go behind the painted barn and climb to the clock';
 case'card':return 'Read the card tacked behind the clock';
 case'clock':return 'Put the clock right';
 case'down':return 'Climb down';
 case'walk':return 'Carry the words to the microphone';
 case'dawn':return S.up?'Go out by the stage door, to the truck':'';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p;return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
const I_={bow:4,str:5,bar:6},O_={bow:7,str:8,bar:9};
export function where(){if(S.mode!=='play'||S.got||S.fd)return null;switch(S.step){case'alley':return hAt(0);case'note':return hAt(1);case'booth':return DOOR.booth.o?ENVP:[-8.1,1.05,18.9];case'env':return hAt(2);case'fuse':return hAt(3);case'switch':return hAt(3);case'show':return[DUB[0],SF+1.2,DUB[1]];
 case'band':{const h=have();if(h.length)return nrOf(h.map(k=>hAt(O_[k])));const n=IT.filter(k=>!got(k));return!n.length?null:n[0]==='bow'&&!DOOR.dress.o?[-8.05,SF+1.1,(DDR[0]+DDR[1])/2]:hAt(I_[n[0]]);}
 case'shelf':return DOOR.wash.o?hAt(10):[(WDR[0]+WDR[1])/2,SF+1.1,-8.06];case'hatch':return hAt(11);case'under':return hAt(12);case'ask':return hAt(13);case'climb':return hAt(14);case'card':return hAt(15);case'clock':return hAt(16);case'down':return hAt(17);case'walk':return hAt(18);case'dawn':return S.up?hAt(20):null;}return null;}
export const under=(x,z)=>P.at?P.y:hgt(x,z);
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='ryman'?s:null;};const save=()=>store.set('save',{at:'ryman',step:S.step,f:{...S.f},time:S.time,caught:S.caught});
function step(n){S.step=n;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const q=$('sheet');q.className=cls;q.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;q.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let mv=0,y0=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10&&ST_===S){IN.use=0;closePaper();}});}const ST_=S;
const told=()=>store.get('told',null)?.v,s_=(f,h)=>`<p style="font:${f}">${h}</p>`,INK='24px/1.45 pencil,cursive;color:#23304f',GR='17px/1.5 Georgia,serif',TW='16px/1.5 "Courier New",monospace';
const NOTE_='<p>She was owed three minutes.</p><p>Bring her the words.</p><p>Keep time.</p>',
CARD=s_(TW,'Set her up three min. at the half. The Askew girl runs slow and Evening Star wants the close. Nobody will know but us.'),
ORDER=s_('700 15px/1.4 Georgia,serif;letter-spacing:.10em','THE BIG LANTERN BARN DANCE')+s_('italic 15px/1.4 Georgia,serif;opacity:.75','Saturday, October 17, 1953')+s_(TW,'9:54 &nbsp;Dub, \u201cHen on the Roof.\u201d')+s_(TW,'9:57 &nbsp;<span style="position:relative"><b>L. Askew, own song (first time).</b><i style="position:absolute;left:-6px;right:-6px;top:52%;height:5px;background:#8a4a22;opacity:.72;border-radius:3px;transform:rotate(-1.4deg)"></i></span>')+s_('700 25px/1.1 pencil,cursive;color:#8a4a22;margin:.1em 0 .3em 3.2em','CUT. AD.')+s_(TW,'10:00 Close.'),
DADDY=s_(INK,'Lorene, knock them flat. We\u2019ve got the set on at the store and the whole road is coming in to hear you. Daddy has a clean shirt on.'),
SHEET=s_('italic 20px/1.5 pencil,cursive;color:#23304f;text-align:center;opacity:.8','Carry Me Easy<br>L. Askew')+s_('italic 14px/1.4 Georgia,serif;text-align:center;opacity:.6','Sixteen lines, in pencil. You turn it over.')+s_(INK,'If I get nervous look at the third pew.'),
CUT='<p style="font:600 21px/1.55 Georgia,serif;letter-spacing:.10em;color:#3a2a18;text-shadow:0 1px 0 #efe2bd">NOV 3. I WAS HERE THAT NIGHT, A BOY.<br>NEVER GOT TO HEAR IT.<br>P.</p>',
SONG=['The road was long, the creek was high,','The dark was coming on.','You never said how far it was.','You only carried on.','So carry me easy, carry me slow,','Don\u2019t wake me at the door.','Whatever it was you paid for me,','Don\u2019t pay it any more.','I slept through half of what you did','And all of what it cost.','Nobody counts the ones brought home.','They only count the lost.','So lean on me, and we\u2019ll go slow.','I\u2019m not so little now.','It\u2019s one more mile. I know the way.','I\u2019ll get us home somehow.'];
function note(){paper(NOTE_,'red');S.onRead=()=>{LOOSE.note.visible=false;step('booth');};}
// ---- a short dark between one place and another
function fadeTo(dur,cb,cap,hold=.3){S.fd={t:0,d:dur,cb,cap,h:hold};P.lock=1;P.vx=P.vz=0;S.pk=null;}
function fadeTick(dt){const s=S.fd;if(!s)return;s.t+=dt;FX.fade=Math.max(FX.fade,ss(0,s.d,s.t));if(!s.a&&s.t>s.d+.05){s.a=1;s.cb?.();FX.fade=1;}if(s.a&&s.t>s.d+s.h){S.fd=null;P.lock=0;S.fadeTo=0;if(s.cap)after(.35,()=>say(s.cap,4.8));}}
// ---- keeping time
export const lvl=()=>S.r===7?1:given();const timed=()=>W.era===1&&M.on&&!S.got&&!S.fd&&(S.r===1||S.r===2||S.r===7)&&!P.at&&!S.sit&&!S.fin;
const resting=()=>!MU.stamp(Math.floor(M.b),lvl());
// from where the third row of the back pews can see you: places in the aisles he can come from
const AI=(()=>{const L=[];for(const a of[-AIS,0,AIS])for(let r=8.4;r<25;r+=1.2)L.push(seat(r,a));for(let a=-.36;a<.4;a+=.09)L.push(seat(16.2,a));for(const x of[-10.5,-7,-4,0,4,7,10.5])L.push([x,2.15]);for(const x of[-5,0,5])L.push([x,21]);return L;})();
export const A={m:'off',w:[],t:0,sp:0,n:0,still:0,hx:0,hz:0,ph:0};
function behind(){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let b=null,bs=1e9;for(const[x,z]of AI){const dx=x-P.x,dz=z-P.z,d=hyp(dx,dz);if(d<6.5||d>13)continue;const s=Math.abs(d-9)+Math.max(0,(dx*fx+dz*fz)/d+.25)*14;if(s<bs){bs=s;b=[x,z];}}return b||[0,19];}
export function sour(){if(!timed())return;MU.oops();S.bn=M.n;S.srs=(S.srs||0)+1;A.still=0;const u=S.r===7;snd.play('sour14',{v:u?.35:.7,r:rnd(.94,1.05)});FX.shake=Math.max(FX.shake,.10);A.hx=P.x;A.hz=P.z;const d=C.on||A.u?hyp(A.x-P.x,A.z-P.z):99;
 if(d<TUNE.reach&&A.m!=='off'&&A.m!=='go')return caught();
 if(A.m==='off'||A.m==='go'){const p=u?[P.x+(P.x>CX?-1:1)*rnd(3,4),clamp(P.z+(P.z<0?5:-5),-9,6)]:behind();A.x=p[0];A.z=p[1];if(!u){C.fadeV=0;C.yaw=Math.atan2(-(P.z-A.z),P.x-A.x);}}
 A.m='seek';A.t=0;A.u=u;A.w=u?[[P.x,P.z]]:way(A.x,A.z,P.x,P.z).slice(0);A.at=0;if(!S.f.w1){S.f.w1=1;say('That was yours. So is the one behind you.',4.6);}else if(!S.f.w2&&S.srs>1){after(1,()=>once('w2','Stand still for a bar and he loses you.',4.4));}}
function capTick(dt){A.t+=dt;const u=S.r===7;if(!timed()&&A.m!=='off'&&!S.got&&!S.fin){if(!loud(S.r)&&S.r!==7&&A.m!=='go'&&!S.fd){A.m='go';A.t=0;}}
 if(S.fin)return;if(A.m==='off'){C.on=false;U.capS.value.w=damp(U.capS.value.w,0,5,dt);return;}
 // beats without a step from you
 if(M.hit){A.still=P.sp<.15?A.still+1:0;}
 const d=hyp(A.x-P.x,A.z-P.z);let want=0;
 if(A.m==='seek'){const w=A.w[0];if(w){const dx=w[0]-A.x,dz=w[1]-A.z,l=hyp(dx,dz),last=A.w.length===1;if(l<(last?.85:.22)){A.w.shift();if(last){A.at=1;A.t=0;}}else{want=TUNE.cap*(A.u?.8:1);A.x+=dx/l*Math.min(l,want*dt);A.z+=dz/l*Math.min(l,want*dt);if(!A.u)turnTo(C,Math.atan2(-dz,dx),4,dt);}}
  if(!A.u&&d<1.3&&A.at)turnTo(C,Math.atan2(-(P.z-A.z),P.x-A.x),1.2,dt);
  if(A.still>=(A.at?3:5)){A.m='go';A.t=0;A.still=0;once('w3','He has lost the place.',4);if(!A.u){const e=behind();A.w=way(A.x,A.z,e[0],e[1]);}}
  else if(A.at&&A.t>6){A.m='go';A.t=0;}}
 else if(A.m==='go'){const w=A.w[0];if(w&&!A.u){const dx=w[0]-A.x,dz=w[1]-A.z,l=hyp(dx,dz);if(l<.3)A.w.shift();else{want=TUNE.cap*.8;A.x+=dx/l*Math.min(l,want*dt);A.z+=dz/l*Math.min(l,want*dt);turnTo(C,Math.atan2(-dz,dx),3,dt);}}if(A.t>4.5||A.u&&A.t>1.5){C.fade=0;if(C.fadeV<.03||A.u){A.m='off';C.on=false;}}}
 if(!A.u){C.on=A.m!=='off';C.x=A.x;C.z=A.z;C.y=damp(C.y,hgt(A.x,A.z),14,dt);if(A.m==='seek')C.fade=1;C.sp=want;C.ph=M.b*Math.PI;if(d<3.4&&once('c1','A very big old man in a river coat, with his eyes shut, listening.',5.2)){}if(d<.52&&P.sp>.4&&A.m==='seek')return caught();const q=U.capS.value;q.w=0;}
 else{C.on=false;const q=U.capS.value;q.x=A.x-CX;q.y=A.z;q.z=.42;q.w=damp(q.w,A.m==='go'?0:1,5,dt);if(d<3)once('u1','He is right over you. Watch the dust.',4.6);}
 if(M.hit&&want>0){const y=A.u?CYT+.1:C.y;pl('bot14'+(1+(M.n&1)),[A.x,y+.1,A.z],A.u?.9:1,{ref:A.u?1.6:3.2,r:rnd(.95,1.03)});if(A.u)shake(A.x,A.z,46,.28);}}
// ---- the house: stamps, fans, dust, and what your own feet are doing
function beatTick(dt){const r=S.r,u=r===7;MU.tick(dt,lvl(),u);M.vol=u?.8:r===0?.12:loud(r)?1:.42;for(let i=0;i<3;i++)M.part[i]=got(IT[i])===2?1:0;W.hold=W.era===1&&M.on&&at('show')?1:0;
 if(W.era!==1||!M.on)return;const f=MU.frac(),st=M.st;
 if(M.hit){if(st){const v=u?.62:loud(r)?.95:.30;if(u){after(.11,()=>{shake(P.x,P.z-.8,26,2.2);shake(P.x+rnd(-1,1),P.z-2.5,26,2.4);});}snd.play('stm14'+(1+Math.floor(rnd(3))),{v,r:rnd(.96,1.04),lp:u?520:loud(r)?0:900});if(!u&&loud(r)&&W.holdV>.4)snd.play('fan14',{v:.30,r:rnd(.9,1.1)});}
  // your foot, on the beat
  if(timed()&&P.sp>.35&&st){const q=u?'crawl14':'st_wood'+(1+Math.floor(rnd(3)));snd.play(q,{v:u?.30:.42,r:rnd(.94,1.06)});P.step=0;}}
 if(!timed())return;const held=S.held&&P.sp>.22;if(!st&&held&&f>TUNE.hear&&f<.80&&S.bn!==M.n&&S.t>(S.gr||0))sour();
 if(S.step==='show'||S.f.n1){if(!S.f.n2&&S.r===1&&!S.sayT)once('n2',`The mark below shows the beat. Full: walk. Empty: stand still.`,6);}}
// ---- caught
export function caught(){if(S.got||S.mode!=='play'||S.fin)return;S.got={t:0};S.caught++;P.lock=1;S.q=[];S.pk=null;MU.stop(.12);snd.play('stop14',{v:1});FX.shake=.7;say('');}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const u=g.t;W.house=.35;if(!g.b){if(A.u){cam0;lookAt(A.x,CYT,A.z,6,dt);}else{C.sp=0;if(C.head)lookAt(C.x,C.y+1.62,C.z,6,dt);C.look=cam.position;}FX.vig=1+.8*ss(0,.8,u);if(u>.75)FX.fade=Math.max(FX.fade,ss(.75,1.25,u));if(u>1.4){g.b=u;say(S.caught>1?'Step when they stamp. If you lose it, stand still for a bar.':'The boot comes down, and the whole house stops.',5.4);}return;}
 FX.fade=1;if(u-g.b>1.5){const f={...S.f},c=S.caught,t=S.sayT,tx=$('say').textContent,un=S.step==='under';S.got=null;FX.vig=1;setup(S.step,f);S.caught=c;S.gr=S.t+3;if(!un&&ix(S.step)<ix('climb')){[P.x,P.z]=[.95,20.6];P.yaw=0;P.y=0;S.fanT=5.5;}say(tx,t);save();FX.fade=1;S.fadeTo=0;if(c===3)after(6,()=>say('The house will hold you still on the empty beats now. Just walk.',6));else if(c===2)after(6,()=>say('Settings has “Keep time for me”, if you would rather only steer.',6));}}
// ---- the last walk, and after
function finTick(dt){const f=S.fin;if(!f||S.got)return;f.t+=dt;
 if(f.m==='walk'){// one of yours, one of his
  W.house=.5;if(P.sp>.3){if(!f.n)f.n=.001;}if(f.st){f.st=0;f.n++;if(f.n>1.5&&!f.a){f.a=1;}if(f.n>=1&&f.n<2){say('That one is all you.',3.2);}
   if(f.n>=3){const c=C;if(!f.on){f.on=1;const q=follow(3.4);c.on=true;c.fade=1;c.fadeV=0;c.x=q[0];c.z=q[1];c.y=hgt(c.x,c.z);A.m='off';once('b1','He\u2019s giving you the time.',4.6);}after(MU.M.BT*.5,()=>{if(!S.fin||S.fin.m!=='walk')return;pl('bot14'+(1+(f.n&1)),[C.x,C.y+.1,C.z],1,{ref:4});});}}
  f.tr??=[];const q=f.tr;if(!q.length||hyp(q.at(-1)[0]-P.x,q.at(-1)[1]-P.z)>.12)q.push([P.x,P.z]);if(f.on){const g=follow(2.5),dx=g[0]-C.x,dz=g[1]-C.z,l=hyp(dx,dz),v=Math.min(P.sp*1.05+.1,l*2.5);C.sp=l>.12?v:0;if(l>.12){C.x+=dx/l*Math.min(l,v*dt);C.z+=dz/l*Math.min(l,v*dt);turnTo(C,Math.atan2(-dz,dx),4,dt);}C.ph+=C.sp*dt/.72*Math.PI;C.y=damp(C.y,hgt(C.x,C.z),12,dt);}}
 else if(f.m==='song')songTick(dt,f);}
const follow=d=>{const q=S.fin.tr||[];let l=0;for(let i=q.length-1;i>0;i--){l+=hyp(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);if(l>=d)return q[i-1];}return q[0]||[P.x,P.z+1];};
const PEW=seat(ROWS[2]-.40,.13),FRONT=seat(ROWS[0]-.28,-.105);let NT=[],SJ=null;
function sit(){S.sit=1;P.x=PEW[0];P.z=PEW[1];P.y=0;P.yaw=.15;P.pitch=.06;P.vx=P.vz=P.sp=0;P.lock=0;}
function songGo(){S.fin={m:'song',t:0,n:-1};S.fanT=0;sit();torch.on=false;W.house=.42;W.air=0;put('sheet',WORDP,0,.62-H2);shade('sheet',1);L.on=true;L.x=MIC[0];L.z=MIC[1]-.52;L.y=SF;L.yaw=-H2;L.fadeV=0;L.look=V(PEW[0],1.2,PEW[1]);C.on=true;C.sit=1;C.sh=.55;C.x=FRONT[0];C.z=FRONT[1];C.y=0;C.yaw=H2+.12;C.fade=1;C.fadeV=1;C.look=null;C.sp=0;C.off=0;for(const q of BAND)q.on=true;}
const H2=Math.PI/2;
function songTick(dt,f){const t=f.t,s0=8.4,u=t-s0;if(t>.8)W.spot=1;if(t>1.2&&!f.a){f.a=1;say('She\u2019s looking at the third pew.',3.4);}if(t>5.0&&!f.b){f.b=1;L.talk=2.6;pl('lor14',[L.x,SF+1.5,L.z],.9,{ref:6});say('\u201cThis is one that I wrote for my daddy. He\u2019s got the set on.\u201d',3.2);}
 if(u>0&&!f.c){f.c=1;say('');snd.play('song14',{v:.95,id:'song',off:0});}
 const q=SJ;if(u>0&&f.c&&!f.d){// she sings where the tune does; the words stay up until she has sung them
  let i=-1;for(let k=0;k<16;k++)if(u>=q.lines[k]-.15)i=k;if(i!==f.n){f.n=i;if(i>=0)say(SONG[i],99);}let v=0;for(const[a,d]of NT)if(u>=a&&u<a+d){v=.30+.45*Math.sin(clamp((u-a)/d)*Math.PI);break;}L.sing=v;W.mins=3*clamp(u/q.end);C.off=clamp((u-(q.lines[4]+1))/2.2);for(const w of BAND){w.mood=1;}
  if(u>q.end+5.2){f.d=t;L.sing=0;say('');}}
 if(f.d){const k=t-f.d;if(k>1.0&&!f.e){f.e=1;L.talk=2;pl('thx14',[L.x,SF+1.5,L.z],.9,{ref:6});say('\u201cThank you. That\u2019s all it was.\u201d',4);}if(k>6&&!f.g){f.g=1;W.spot=0;L.on=false;for(const w of BAND)w.on=false;say('He has taken his cap off.',4.4);}if(k>9.5)C.fade=0;if(k>12&&!f.h){f.h=1;fadeTo(2.2,()=>dawnGo(),'',1.0);}}}
function dawnGo(){S.fin=null;step('dawn');wipe();setEra(2);showOut(true,0);W.day=1;W.dim=1;W.mins=3;W.clk=W.clkV=1;hide('sheet','bow','bar','fiddle','bass','bstr','bstr4','steel','pearl','stool');S.up=0;sit();P.pitch=.02;MU.stop();snd.stop('song',.5);snd.play('dawn14',{loop:true,id:'dawn',v:.75,fade:3});after(1.6,()=>say('Red and blue and gold, all down the pews.',5.4));after(8,()=>say('The clock says ten.',5));after(9,()=>{S.up=1;S.sit=0;});}
// ---- what can be touched
let HOT=[];const H_=(p,l,a,o={})=>({p,r:2.2,pri:1,wide:1,lab:l,act:a,...o}),dr=(k,p,l,s)=>H_(p,()=>!DOOR[k].o?l:null,()=>{openDoor(k);pl('creak1',p,.8);pl('door',p,.5);s?.();},{r:2.3,pri:.8});
const reach=(k,t,dy=.35)=>{S.pk={...k,t,dy,u:0};P.lock=1;};
const wake=(k,q,s,c,n,v)=>{S.f[k]=2;q.on=true;q.fade=1;q.look=cam.position;save();snd.play('peg14',{v:.6});after(.9,()=>{if(s){q.talk=2.2;pl(v,[q.x,SF+1.6,q.z],.85,{ref:3});say(s,4.2);after(4.6,()=>say(c,3.8));}else say(c,4.2);});after(5,()=>{q.look=null;});if(given()===3)after(6.5,()=>step('shelf'));};
export async function build(){await wbuild();SJ=await(await fetch('s14/song.json')).json();NT=SJ.notes;HOT=[
 dr('alley',[12.2,SF+1.1,-3.92],'Open the stage door',()=>{if(S.step==='alley')after(.5,()=>{step('note');say('A church, with a stage door.',4.6);});}),
 H_(NOTEP,()=>S.step==='note'?'Read the note':null,note,{pri:1.6,r:2.5}),
 H_(ENVP,()=>S.step==='env'?'Open the envelope':null,()=>{snd.play('paper',{v:.8});reach({x:ENVP[0],y:ENVP[1],z:ENVP[2]},1.6,.25);say('The fuse for this has been taken out, and put in an envelope.',5);after(1.1,()=>{LOOSE.env.visible=false;S.f.fu=1;step('fuse');});},{pri:1.4,r:2.2}),
 H_([FUSEP[0],1.5,FUSEP[2]],()=>S.step==='fuse'?'Put the fuse in':S.step==='switch'?'Throw the switch':null,()=>{if(S.step==='fuse'){put('fuse',FUSEP,0);shade('fuse',1);snd.play('fuse14',{v:.9});step('switch');}else throwIt();},{pri:1.4,r:2.3}),
 H_(BOWP,()=>at('show')&&!got('bow')&&W.era===1?'Take the bow':null,()=>pickUp('bow',BOWP),{pri:1.4,r:2.3}),
 H_(STRP,()=>at('show')&&!got('str')&&W.era===1?'Untie the string':null,()=>pickUp('str',STRP),{pri:1.4,r:2.3}),
 H_(BARP,()=>at('show')&&!got('bar')&&W.era===1?'Take the steel bar':null,()=>pickUp('bar',BARP),{pri:1.4,r:2.3}),
 H_([DUB[0],SF+1.25,DUB[1]],()=>got('bow')===1&&W.era===1?'Hand over the bow':null,()=>wake('bow',D,'','It has a tune now.',0),{pri:1.4,r:2.7}),
 H_([COT[0],SF+1.25,COT[1]],()=>got('str')===1&&W.era===1?'Hand over the string':null,()=>wake('str',B,'\u201cThere. Now you can feel it in the floor.\u201d','It has a floor.',1,'cot14'),{pri:1.4,r:2.7}),
 H_([SON[0],SF+.95,SON[1]-.1],()=>got('bar')===1&&W.era===1?'Hand over the bar':null,()=>wake('bar',Y,'\u201cThat\u2019s the sweet in it.\u201d','It has a sky.',2,'son14'),{pri:1.4,r:2.7}),
 H_(SHLF,()=>S.step==='shelf'?'Read the card on her shelf':null,()=>{paper(DADDY,'');S.onRead=()=>{after(.3,()=>say('Hairpins, a fan, a bus ticket. No words.',4));step('hatch');};},{pri:1.4,r:2.3}),
 H_([HATCH[0],.05,HATCH[1]],()=>S.step==='hatch'?'Open the hatch':null,()=>{W.hat=1;snd.play('hatch14',{v:.9});reach({x:HATCH[0],y:0,z:HATCH[1]},1.5,.5);after(1.5,()=>fadeTo(.7,()=>{step('under');goUnder();},'The men who built this had to lie on their backs.'));},{pri:1.4,r:2.4}),
 H_(()=>[SHEETP[0],hgt(SHEETP[0],SHEETP[2])+.04,SHEETP[2]],()=>S.step==='under'?'Pick up the folded paper':null,()=>{reach({x:SHEETP[0],y:.05,z:SHEETP[2]},1.6,.12);say('Folded small, and pushed down through a knothole.',4);after(1.5,()=>{LOOSE.fold.visible=false;paper(SHEET,'');S.onRead=()=>{S.f.sh=1;after(.3,()=>fadeTo(.8,()=>{step('ask');goUp();},'',.5));};});},{pri:1.6,r:1.9}),
 H_(()=>nearBand(),()=>S.step==='ask'?'Ask them about the song':null,()=>{for(const q of BAND){q.look=cam.position;q.talk=2.2;}pl('all14',[D.x+2,SF+1.6,D.z],.9,{ref:4});say('\u201cShe never even got to say the name of it.\u201d',5.4);after(5,()=>{for(const q of BAND)q.look=null;step('climb');});S.asked=1;},{pri:1.3,r:3}),
 H_([LAD[0]+.45,SF+1.3,LAD[1]],()=>(S.step==='climb')&&!P.at?'Climb up':null,()=>{fadeTo(.55,()=>{goPlat();step('card');},'Three minutes fast. It has been three minutes fast ever since.',.3);snd.play('hatch14',{v:.4,r:1.3});},{pri:1.4,r:2.3}),
 H_(CARDP,()=>P.at&&S.step==='card'?'Read the card':null,()=>{paper(CARD,'');S.onRead=()=>step('clock');},{pri:1.5,r:2.4}),
 H_([CLK[0],CLK[1],FLAT-.2],()=>P.at&&S.step==='clock'?'Put it back three minutes':null,()=>{W.clk=1;snd.play('clk14',{v:.9});step('down');say('9:57.',2.6);const q=[[2.9,'\u201cFriends, is your stove ashamed of itself? Evening Star puts the shine back on.\u201d',4.6],[7.6,'\u201cEvening Star, for the home that has a light in it. And that\u2019s all the time we have.\u201d',5]];for(const[t,s,d]of q)after(t,()=>{snd.play('wat14',{v:.5,r:.96,id:'ad'});say(s,d);});after(12.8,signOut);},{pri:1.5,r:2.4}),
 H_([1.42,PLAT[4]+.5,LAD[1]],()=>P.at&&S.step==='down'?'Climb down':null,()=>{fadeTo(.55,()=>{P.at=null;[P.x,P.z]=[2.35,-7.05];P.y=SF;P.yaw=H2;P.pitch=0;if(!S.off)signOut();step('walk');S.fin={m:'walk',t:0,n:0};},'',.3);},{pri:1.3,r:2.6}),
 H_(WORDP,()=>S.step==='walk'?'Put the words where she can see them':null,()=>{put('sheet',WORDP,0,.62-H2);shade('sheet',1);snd.play('lay14',{v:.9});step('song');P.lock=1;S.pk=null;S.fin.m='';fadeTo(2.6,()=>songGo(),'',1.2);S.fd.w=1;},{pri:1.5,r:2.0}),
 H_(()=>{const r=ROWS[2]-.23;return[r*Math.sin(.155),.42,CZ+r*Math.cos(.155)];},()=>(W.era!==1||!S.fin)&&!S.sit?'Look under the seat':null,()=>{const f=found();f.ryman=1;store.set('pencil',f);const r=ROWS[2]-.23;reach({x:r*Math.sin(.155),y:.36,z:CZ+r*Math.cos(.155)},1.5,.85);after(1.1,()=>paper(CUT,''));},{pri:.25,r:1.7}),
 H_([TRK[0]-1.0,1.1,TRK[1]-.3],()=>S.step==='dawn'?'Get in the truck':null,()=>{S.fadeTo=1;P.lock=1;snd.play('door',{v:.7});after(1.4,()=>{step('end');S.mode='end';paper(told()?'<p>Good. That is fourteen.</p>':'<p>That is fourteen.</p>','red');S.onRead=()=>{S.en={t:0};};});},{pri:1,r:2.8}),
 H_([10.02-.27,SF+1.68,-.76],()=>at('booth')&&S.step!=='dawn'?'Read the running order':null,()=>{paper(ORDER,'');},{pri:.3,r:2.0}),
 dr('dress',[-8.05,SF+1.1,(DDR[0]+DDR[1])/2],'Open the door'),dr('wash',[(WDR[0]+WDR[1])/2,SF+1.1,-8.06],'Open the door'),dr('booth',[-8.1,1.1,(BDR[0]+BDR[1])/2],'Open the door',()=>{if(S.step==='booth')after(.5,()=>step('env'));})];}
const nearBand=()=>{const L=[[DUB[0],SF+1.4,DUB[1]],[COT[0],SF+1.4,COT[1]],[SON[0],SF+1.2,SON[1]]];return nrOf(L);};
function pickUp(k,p){S.f[k]=1;const o={bow:'bow',str:'string',bar:'bar'}[k];reach({x:p[0],y:p[1],z:p[2]},1.0,p[1]<1?.2:0);after(.5,()=>{LOOSE[o].visible=false;});snd.play({bow:'coat14',str:'str14',bar:'bar14'}[k],{v:.85});save();}
function throwIt(){W.sw=1;snd.play('on14',{v:1});P.lock=1;S.pk={x:-9.4,y:1.6,z:16,t:2.6,dy:0,u:0};after(.12,()=>{FX.flash=.10;setEra(1);W.house=1;W.houseV=0;torch.on=false;MU.start(-6);D.y=B.y=Y.y=SF;stage();say('ON AIR.',2.6);});after(2.8,()=>{step('show');say('The fans are moving. Nobody is holding them.',5);});}
function signOut(){if(S.off)return;S.off=1;W.air=0;W.house=.5;MU.stop(.25);snd.play('off14',{v:.9});W.hold=0;W.quiet=1;for(const q of BAND)q.quiet=1;after(.9,()=>say('No band. No beat. Thirty feet.',4.6));}
function goUnder(){[P.x,P.z]=[CX+CHAT[0]+.15,CHAT[1]-.75];P.yaw=-.5;P.pitch=0;P.y=hgt(P.x,P.z);A.m='off';C.on=false;S.r=7;S.gr=S.t+3;}
function goUp(){[P.x,P.z]=[HATCH[0]+.3,HATCH[1]+.95];P.yaw=-1.0;P.pitch=.05;P.y=0;S.r=1;W.hat=0;A.m='off';S.gr=S.t+3;}
function goPlat(){P.at='plat';P.x=.42;P.z=-7.05;P.y=PLAT[4];P.yaw=Math.PI+.12;P.pitch=-.05;A.m='off';C.on=false;}
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null;if(S.reading||S.mode!=='play'||S.got||S.pk||S.fd||P.lock)return;cam.getWorldDirection(fwd);
 for(const h of HOT){if(h.any){const l=h.lab();if(l){any=h;h.L=l;}continue;}const p=typeof h.p==='function'?h.p():h.p;if(p.isVector3)to.copy(p);else to.set(...p);to.sub(cam.position);const d=to.length();if(d>h.r+.4)continue;const c=to.dot(fwd)/d,l=h.lab();if(!l||c<.62)continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(any&&!hot)hot=any;}
const eye=()=>S.sit?1.16:S.r===7?TUNE.low:TUNE.eye;
function lookAt(x,y,z,k,dt){const yw=Math.atan2(-(x-P.x),-(z-P.z)),d=hyp(x-P.x,z-P.z);P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-k*dt));P.pitch=damp(P.pitch,Math.atan2(y-((P.y||0)+eye()-(S.low||0)),d),k,dt);}
function peekTick(dt){const k=S.pk;if(!S.got)S.low=damp(S.low||0,k?k.dy:0,3,dt);if(!k)return;k.u+=dt;lookAt(k.x,k.y,k.z,3,dt);if(k.u>k.t&&!S.reading){S.pk=null;P.lock=0;}}
// ---- the state of things at any point in the night
function stage(){const f=S.f;Object.assign(D,{x:DUB[0],z:DUB[1],y:SF,yaw:-H2-.15});Object.assign(B,{x:COT[0],z:COT[1],y:SF,yaw:-H2+.12});Object.assign(Y,{x:SON[0],z:SON[1]-.56,y:SF,yaw:-H2,sh:.52});
 D.on=got('bow')===2;B.on=got('str')===2;Y.on=got('bar')===2;for(const q of BAND)if(q.on)q.fadeV=1;if(!D.on){put('chair',[DUB[0]+.1,SF,DUB[1]-.2],Math.PI);put('fiddle',[DUB[0]+.1,SF+.485,DUB[1]-.12],Math.PI*.5,-H2+.05,.5);}else LOOSE.chair.visible=false;if(!B.on){put('bass',[COT[0]+.1,SF+.0,COT[1]-.35],0,-.30);LOOSE.bass.position.y=SF+.02;put('bstr',[COT[0]+.1,SF+.02,COT[1]-.35],0,-.30);}for(const k of['chair','fiddle','bass','bstr','bstr4','bow','bar'])shade(k,.8);}
function dress(){const f=S.f,e=W.era;hide('note','sheet','fold','env','fuse','bow','string','bar');if(!at('booth')){put('note',NOTEP,Math.PI,0,.03);shade('note',.6);}if(!at('fuse')){put('env',ENVP,.3,-H2);shade('env',.5);}if(at('switch')){put('fuse',FUSEP,0);shade('fuse',.7);}
 if(e===1){if(!got('bow')){put('bow',BOWP,0,0,H2-.03);LOOSE.bow.rotation.set(0,H2,-H2+.04);shade('bow',.8);}if(!got('str')){put('string',STRP,0,0,H2);shade('string',.8);}if(!got('bar')){put('bar',BARP,.6);shade('bar',.8);}stage();if(!at('ask')){const y=hgt(SHEETP[0],SHEETP[2]);put('fold',[SHEETP[0],y+.012,SHEETP[2]],.5);shade('fold',1);}}}
export function setup(n,f){MU.stop(.05);S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=S.pk=S.fd=S.fin=S.en=null;S.sit=0;S.up=0;S.off=0;S.asked=0;S.srs=0;S.fanT=0;W.quiet=0;P.at=null;$('rad').hidden=true;S.low=0;S.gr=S.t+3;S.bn=-9;S.held=0;$('paper').hidden=true;P.lock=0;P.vx=P.vz=P.sp=0;P.bob=0;P.step=0;wipe();for(const q of BAND)q.quiet=0;reset();showOut(true);torch.tr=null;FX.vig=1;FX.fade=0;A.m='off';A.still=0;U.capS.value.w=0;snd.stop('dawn',.3);snd.stop('song',.3);
 const i=ix(n);if(i>=1)openDoor('alley');if(i>=3)openDoor('booth');if(i>=ix('hatch'))openDoor('wash');if(f.bow)openDoor('dress');for(const k in DOOR)DOOR[k].v=DOOR[k].o;
 if(i>=ix('shelf'))for(const k of IT)f[k]=2;
 const q={alley:[16.2,4.0,.12],note:[11.0,-3.6,1.9],booth:[9.4,-1.9,1.9],env:[-9.2,19.5,.9],fuse:[-10.2,19.6,1.6],switch:[-10.7,20.5,1.5],show:[-7.0,18.9,-.6],band:[-3.2,-1.6,.4],shelf:[1,-2.2,-1.2],hatch:[10.0,-9.4,3.0],under:[0,0,0],ask:[0,0,0],climb:[0,-3,1.5],card:[0,0,0],clock:[0,0,0],down:[0,0,0],walk:[2.35,-7.05,H2],song:[0,0,0],dawn:[0,0,0],end:[0,0,0]}[n];P.x=q[0];P.z=q[1];P.yaw=q[2];P.pitch=0;
 if(i>=ix('show')&&i<ix('dawn')){setEra(1);W.sw=W.swV=1;W.houseV=W.house=1;W.airV=1;}else if(i>=ix('dawn'))setEra(2);S.r=roomAt(P.x,P.z);dress();
 if(i>=ix('show')&&i<ix('walk'))MU.start(0);if(i>=ix('show'))W.holdV=1;if(i>=ix('down')&&i<ix('dawn')){W.clk=W.clkV=1;}
 if(n==='under')goUnder();else if(n==='ask')goUp();else if(n==='card'||n==='clock'||n==='down')goPlat();else if(n==='walk'){S.off=1;W.air=W.airV=0;W.house=W.houseV=.5;W.quiet=1;S.fin={m:'walk',t:0,n:0};}else if(n==='song'){S.off=1;W.air=W.airV=0;W.quiet=1;songGo();}else if(n==='dawn')dawnGo();
 if(n==='down')after(.6,()=>signOut());if(!P.at&&!S.sit){const p=free(P.x,P.z,.24);if(p&&hyp(p[0]-P.x,p[1]-P.z)<2){P.x=p[0];P.z=p[1];}P.y=hgt(P.x,P.z);}
 torch.on=W.era===0;torch.k=torch.on?1:0;say('');}
function ambience(){snd.play('night14',{loop:true,id:'night',v:.5,fade:2});snd.play('hall14',{loop:true,id:'hall',v:0});snd.play('crowd14',{loop:true,id:'crowd',v:0});snd.play('under14',{loop:true,id:'under',v:0});snd.play('drone',{loop:true,id:'drone',v:.10,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});snd.play('tick14',{loop:true,id:'tick',v:0,at:[CLK[0],CLK[1],FLAT],ref:1.6});}
export function start(cont){S.mode='play';const s=cont&&saved();if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('alley',{});}ambience();FX.fade=1;S.fadeTo=0;}
function events(dt){const f=S.f,r=S.r=roomAt(P.x,P.z);
 if(r===3&&!f.wm&&at('note')&&W.era===0&&near(11.3,-1.7,2.6)){f.wm=1;pl('wat14',RADIO,.9,{ref:1.6});say('The night watchman\u2019s radio: \u201c...and that was nearly all of it, folks.\u201d',5.4);}
 if(W.era===0&&r===1)once('h0','Every seat is a pew. There\u2019s a paper fan on each one.',5);
 if(S.step==='show'&&r===1&&!S.fd){if(once('n1','They stamp. Step when they do.',5)){S.gr=S.t+5;}}
 if(S.step==='show'&&r===2){step('band');}
 if(S.step==='band'&&!got('bow')&&near(DUB[0],DUB[1],3.0)&&!f.d0&&S.sayT<=0){f.d0=1;pl('dub14',[DUB[0],SF+1.5,DUB[1]],.9,{ref:3});say('\u201cI can\u2019t start without my bow, honey.\u201d',5);}
 if(S.fanT>0)S.fanT-=dt;}
function walk(dt){let[mx,mz,run]=axes();if(P.lock||S.sit||P.at){mx=mz=0;}const T=timed(),l=Math.min(1,hyp(mx,mz));S.held=l>.12;P.run=run&&!P.lock&&!T;let sp;const slow=!P.run&&(K.KeyC||K.ControlLeft||l<.6);if(S.r===7)sp=TUNE.crawl;else if(T)sp=TUNE.beat+.10*given();else sp=S.fin?1.25:P.run?TUNE.run:slow?TUNE.slow*clamp(l/.35,.35,1):TUNE.walk;
 // in time somebody else can do the counting for you
 if(T&&(opt.keep||S.caught>2)){const f=MU.frac(),n=Math.floor(M.b);if(!MU.stamp(n,lvl())&&f<.86||f>.92&&!MU.stamp(n+1,lvl())){mx=mz=0;S.held=0;}}
 const s=Math.sin(P.yaw),c=Math.cos(P.yaw),ox=P.x,oz=P.z;const N=Math.max(T||S.r===7||slow&&l>.02?l||1:1,hyp(mx,mz));mx/=N;mz/=N;const k=T?13:9;P.vx=damp(P.vx,(mx*c+mz*s)*sp,k,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp,k,dt);P.x+=P.vx*dt;P.z+=P.vz*dt;
 if(P.lock!==2&&!S.sit&&!P.at){for(const q of[C,D,B,Y]){if(!q.on||Math.abs(q.y-(P.y||0))>1.2||S.fin&&q===C)continue;const r=.5,dx=P.x-q.x,dz=P.z-q.z,d=hyp(dx,dz);if(d<r&&d>.01){P.x+=dx/d*(r-d)*.5;P.z+=dz/d*(r-d)*.5;}}for(let i=0;i<2;i++)push(P,S.r===7?.24:.20);}
 if(!P.at)P.y=S.sit?0:damp(P.y??0,hgt(P.x,P.z),12,dt);if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}P.sp=P.at||S.sit?0:hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.step+=P.sp*dt;
 if(T){const w=M.b*Math.PI*2;P.bob+=Math.atan2(Math.sin(w-P.bob),Math.cos(w-P.bob))*Math.min(1,dt*10)*Math.min(1,P.sp)+P.sp*dt*4;return tr();}
 P.bob+=P.sp*dt*4.3;if(P.step>(P.run?1.0:P.sp<1.1?.56:.72)&&P.sp>.25){P.step=0;const q=P.run?3:P.sp>1.4?2:1,b=S.fin?.8:[0,.20,.34,.55][q];snd.play('st_'+surf(P.x,P.z)+(1+Math.floor(rnd(3))),{v:b,r:rnd(.9,1.1)});if(S.fin?.m==='walk'){S.fin.st=1;}}tr();}
const tr=()=>{P.tr=P.turn;P.turn=0;};
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;S.gr=Math.max(S.gr||0,S.t+1.2);MU.tick(dt,lvl(),S.r===7);cam0(dt);common(dt,1);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.en){S.en.t+=dt;S.fadeTo=1;if(S.en.t>1.6){S.mode='off';S.en=null;store.set('save',null);MU.stop();MU.mark(false,9);snd.stopAll(3);FX.vig=1;on.end(S.time,S.caught);return;}}
 if(S.mode==='play'){if(IN.light){if(W.era===0){torch.on=!torch.on;snd.play('click',{v:.6});}else snd.play('click',{v:.4});IN.light=0;}pick();if(IN.use){IN.use=0;if(hot)hot.act();}}else IN.use=IN.light=0;
 walk(dt);events(dt);beatTick(dt);capTick(dt);finTick(dt);gotTick(dt);peekTick(dt);fadeTick(dt);sides(dt);cam0(dt);common(dt);hud();}
function hud(){const g=goal(),o=$('obj');if(o.textContent!==g)o.textContent=g;const p=$('prompt'),h=S.mode==='play'&&hot&&!S.got&&!S.fd?hot:null,l=h?h.L:'';if(p.textContent!==l)p.textContent=l;p.classList.toggle('on',!!l);if($('useT').textContent!==l)$('useT').textContent=l;$('bUse').classList.toggle('on',!!l);$('bLight').classList.toggle('lit',torch.on);}
function sides(dt){const o=A.m==='seek'&&!S.got,d=o?hyp(A.x-P.x,A.z-P.z):99,n=ss(9,1.6,d);S.near=damp(S.near||0,o?.25+.75*n:0,3,dt);const v=(S.near*.6).toFixed(2);$('eL').style.opacity=v;$('eR').style.opacity=v;const q=snd.get('dread');if(q)q.vol(S.near*.34,.7);
 const T=timed(),u=S.r===7;MU.mark(T&&!S.reading&&S.mode==='play'&&(!u||S.caught>0),dt,u?.45:1);}
function cam0(dt){{const f=S.fin,z=f?.m==='song'?1+.85*ss(9,30,f.t)*(f.d?1-ss(5.5,9,f.t-f.d):1):1;if(Math.abs(cam.zoom-z)>.0004){cam.zoom=z;cam.updateProjectionMatrix();}}const T=timed(),b=Math.min(1,P.sp/1.7)*(S.r===7?.6:1),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;S.eye=damp(S.eye??1.6,eye(),S.fd?99:6,dt);cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.012*b,(P.y||0)+S.eye-(S.low||0)+Math.abs(Math.cos(P.bob*.5))*.020*b-.010*b+Math.sin(t*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.012*b);
 const h=.0022;cam.rotation.set(P.pitch+Math.sin(t*.9)*h+w(),P.yaw+Math.sin(t*.6)*h+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,6,dt);if(S.fadeTo!==undefined&&!S.got&&!S.fd){FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.3,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
const vf=V();function common(dt,still){wtick(dt,S.t,M);const play=S.fin?.m==='song'?(S.fin.c&&!S.fin.d?.55:0):M.on?1:0;S.pl=damp(S.pl||0,play,3,dt);peopleTick(dt,S.t,S.fin?.m==='song'?Math.max(0,S.fin.t-8.4)/.8333:M.b,S.pl);U.GO.value[0].set(P.x,P.z,1,P.y||0);U.GO.value[1].set(C.x,C.z,C.on&&!C.sit?1:-9,C.y);const r=S.r;
 // the fan you wake up holding
 {const o=LOOSE.hfan,v=S.fanT>0?ss(0,1,Math.min(S.fanT,5.5-S.fanT+.6)):0;if(o){o.visible=v>.02;if(o.visible){vf.set(.16,-.30-.3*(1-v),-.52).applyQuaternion(cam.quaternion).add(cam.position);o.position.copy(vf);o.quaternion.copy(cam.quaternion);o.rotateX(-.25);o.rotateZ(-.18);o.rotateY(.25);}}}
 torch.pow=damp(torch.pow,hot&&!hot.any?8:r===0?19:r===1?21:13,4,dt);torch.k=damp(torch.k,torch.on&&S.mode!=='end'&&W.era===0?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torch.mode=0;
 hand.userData.tool=-1;hand.userData.carry=0;handTick(dt,S.t,!S.got&&!S.fd&&torch.on&&S.mode!=='end',P.bob*.5,Math.min(1,P.sp/1.7));torchPose(cam.position,cam.quaternion,dt,P.yaw);if(r)U.bC.value.multiplyScalar(1.6);yardTick(dt);snd.ears(cam);
 const e=W.era===1?(r===7?1.9:S.fin?.m==='song'?1.35:1.05):W.era===2?(r===0?.9:1.25):torch.k>.4?1.35:1.9;S.exp=damp(S.exp,e,2.4,dt);FX.expo=S.exp;FX.sat=.92;U.amb.value=r===7?.022:W.era===1?.006:r===0?.006:.0065;
 const vol=(k,v)=>{const q=snd.get(k);if(q)q.vol(v,.5);},e1=W.era===1;vol('night',e1?0:W.era===2?.10:r===0?.7:.08);vol('hall',W.era===2?0:e1?(r===7?.12:loud(r)?.34:.12)*(W.quiet?.7:1):r?.12:0);vol('crowd',e1&&!W.quiet&&M.on&&!S.got?(r===7?.05:loud(r)?.22:.07):0);vol('under',r===7?.6:0);vol('tick',P.at||r===2&&P.z<-6?.5:.0);}
export function render(){draw(S.t);}
export const dbg={get HOT(){return HOT;},setup,caught,step,W,M,A,C,L,D,B,Y,TUNE,sour,openDoor,pickUp,throwIt,signOut,goUnder,goUp,goPlat,songGo,dawnGo,timed,lvl,MU,get hot(){return hot;}};
