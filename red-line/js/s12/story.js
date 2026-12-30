// Stop twelve, Nobody Looks Up: a theater cut into an old hotel, a ward that comes back when the light fails, and a man who sees nobody that is working. Words by Quill
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,LOOSE,scene,BASE,ATLAS as ATL} from './gfx.js';
import {W,DOOR,openDoor,put,shade,hide,setEra,reset,seats,seatDown,hgt,surf,build as wbuild,tick as wtick,NOTEP,PNL,LUCP,HEMP,STONE,BASP,BAS1,BUKP,BUK1,LMPP,LMP1,SHTP,BSTG,BEND,FLM} from './world.js';import {SF,BY,HF,GHOST,SDOOR,SDR,SBD,PDR,PANEL,WST0,WST1,BKT,TAB,SHELF,SILL,CZ,TRK,roomAt} from './place.js';import {yardTick,TR} from './alley.js';
import {hand,handTick} from './extras.js';import {M,HE,KI,SI,DI,MEN,loadPeople,peopleTick,turnTo,hands,FLP} from './people.js';import {push,gate,free,sees} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes} from '../ctl.js';import {found} from '../pencil.js';
export {loadPeople};const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
export const TUNE={slow:.9,walk:1.85,work:1.30,run:3.2,rush:2.3,eye:1.60,see:7.5,idle:2.2,stare:1.1,pat:.86,come:1.45,fix:2.8};
export const S={mode:'off',step:'alley',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0,sus:0};
export const STEPS=['alley','lamp','note','stairs','dark','carry','basin','linen','hem','bucket','water','bench','under','tug','lantern','out','up','page','back','fin','end'];const ix=n=>STEPS.indexOf(n),at=n=>ix(S.step)>=ix(n),PAST={carry:1,basin:1,linen:1,bucket:1,water:1,bench:1,tug:1,lantern:1};
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=s?t:0;};
const once=(k,s,t)=>{if(S.f[k])return false;S.f[k]=1;say(s,t);return true;},pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o}),near=(x,z,r)=>hyp(P.x-x,P.z-z)<r;
const ASK=[5,8,1],LINES=['Is it still raining?','Would you tell her it didn\u2019t hurt?','I had a name when I came in.'],gave=()=>S.f.g?.length||0;
function goal(){const f=S.f;if(S.mode!=='play'||S.got||S.sw||S.pp)return '';
 switch(S.step){
 case'alley':return 'Go in by the stage door, up the steps';
 case'lamp':return 'Light the lamp on the stand';
 case'note':return 'Read the red note on the call board';
 case'stairs':return 'Go through the door on the far side of the stage, and up';
 case'dark':return 'Go into the old rooms at the top';
 case'carry':return 'Pick up the basin, on the stand by the far wall';
 case'basin':return 'Carry the basin to the stand at the other end. Eyes down';
 case'linen':return 'Carry the sheet to the shelves in the laundry, next door down the hall';
 case'hem':return 'Look at the sheet that was left on the shelf';
 case'bucket':return 'Pick up the water bucket';
 case'water':return `Give water to the men who are awake. ${gave()} of 3`;
 case'bench':return 'Set the bucket on its bench, at the end of the hall';
 case'under':return 'Look under the place where the bucket stood';
 case'tug':return f.tg?'Pick up the small lamp from the table':'';
 case'lantern':return 'Carry the lamp to the window at the far end of the hall';
 case'out':return 'Go down, out of the stage door, and round to the other door in the alley';
 case'up':return 'Climb the side stair to the balcony';
 case'page':return 'Look at the loose board in the middle of the front wall';
 case'back':return 'Go back down to the stage';
 case'fin':return S.fn?'':S.f.c?'Set the basin down by the lamp':'Pick up the basin';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f,r=roomAt(P.x,P.z);switch(S.step){case'alley':return hAt(0);case'lamp':return hAt(4);case'note':return hAt(5);case'stairs':return r===1&&!DOOR[Object.keys(DOOR)[1]].o?hAt(1):[-9.4,HF+1.1,-21];case'dark':return[-6.4,HF+1.1,-25.4];case'carry':return hAt(9);case'basin':return hAt(10);case'linen':return hAt(11);case'hem':return hAt(12);case'bucket':return hAt(13);
 case'water':return nrOf([0,1,2].filter(i=>!f.g?.includes(i)).map(i=>hAt(14+i)));case'bench':return hAt(17);case'under':return hAt(18);case'tug':return f.tg?hAt(19):null;case'lantern':return hAt(20);case'out':return hAt(2);case'up':return[0,BY+1.2,-13];case'page':return hAt(21);case'back':return hAt(4);case'fin':return S.fn?null:f.c?hAt(23):hAt(22);}return null;}
export const under=hgt;
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='knox'?s:null;};const save=()=>store.set('save',{at:'knox',step:S.step,f:{...S.f},time:S.time,caught:S.caught});
function step(n){S.step=n;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let mv=0,y0=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10&&ST_===S){IN.use=0;closePaper();}});}const ST_=S;
const told=()=>store.get('told',null)?.v,INK='24px/1.42 pencil,cursive;color:#2c1f14',s_=(f,h)=>`<p style="font:${f}">${h}</p>`,L_=a=>a.map(h=>s_(INK,h)).join('');
const NOTE_='<p>There is a true list.</p><p>Read it where he can hear.</p><p>Do not let him see you idle.</p>',
ORDER='<p style="font:italic 19px/1.5 Georgia,serif">Until further notice no names are to be given out. Men who die are to be entered Unknown. It is bad for the others to hear.</p><p style="font:italic 17px/1.4 Georgia,serif">November, 1863</p><p style="font:15px/1.4 Georgia,serif;opacity:.7">The signature can\u2019t be read.</p>',
BOOK=Array(9).fill('<p style="font:italic 25px/1.25 Georgia,serif;margin:.1em 0;letter-spacing:.03em">Unknown.</p>').join(''),
P1=['Amos Pell, Ohio. Asked for the window open.','Thos. Rudd. Whistled till Friday.','The boy with red hair is Jas. Lyle. He told me twice so I would have it.','Wm. Carrow. Has a wife, Ann.'],
P2=['Henry Stroud, Michigan. Can\u2019t write. I wrote his for him.','Peter Voight. No English. Pointed at himself and said it slow.','John Teller. One of theirs. I put him down too.','Cot 9 would not say. I put: brown eyes, kind.'],
P3=['Dinah.','Old Prince.','Silvy.','Big Isaac, who dug.','My girl.','Hester Gaines, who wrote this.'],
LUC=s_('22px/1.42 pencil,cursive;color:#23304f','My grandmother kept this. She said somebody would want it, and nobody has asked.')+s_('22px/1.42 pencil,cursive;color:#23304f','I came to see the show tonight. They sent us round by the side stair and up to the top. It is right over the rooms she worked in.')+s_('22px/1.42 pencil,cursive;color:#23304f','I am leaving it here, because it\u2019s hers, and because they will never look up here.')+s_('22px/1.42 pencil,cursive;color:#23304f','Lucinda Gaines. March, 1909'),
P3H=s_(INK,'Washed and sat up with by:')+L_(P3);
// the same question as before, asked again: did you ever tell
function note(){const t=told();paper(NOTE_+(t?'<p>You have been a help.</p>':'<p style="font-size:.72em;margin-top:26px;font-style:italic">You may tell me. It has been a while.</p>'),'red');S.onRead=()=>{LOOSE.note.visible=false;if(t)step('stairs');else askStart();};}
let was='';function askStart(){S.pp={t:0};P.lock=1;say('\u201cYou may tell me.\u201d',60);const b=$('rad').querySelector('.big');was=b.textContent;b.textContent='Fold the note';$('rad').classList.toggle('key',!G.touch);after(.5,()=>{$('rad').hidden=false;S.pp.o=1;});}
export function answer(k){const p=S.pp;if(!p||!p.o)return;S.pp=null;P.lock=0;$('rad').hidden=true;$('rad').querySelector('.big').textContent=was;say('');snd.play('paper',{v:.4,r:1.2});if(k)store.set('told',{v:1,d:Date.now()});step('stairs');}
function askTick(){const p=S.pp;if(!p?.o)return;if(K.Digit1)answer(1);else if(K.Digit2)answer(2);else if(K.Digit3)answer(3);else if(K.Digit4||IN.use){IN.use=0;answer(0);}}
// ---- from one time to the other
function swap(w,cb,cap){S.sw={t:0,w,cb,cap};P.lock=1;P.vx=P.vz=0;S.pk=null;if(w){snd.play('swap12',{v:.95});}else snd.play('back12',{v:.9});}
function swapTick(dt){const s=S.sw;if(!s)return;s.t+=dt;const t=s.t;if(s.w&&!s.a){const k=t<.9?(Math.sin(t*47)*Math.sin(t*31)>.1?1:.12):0;torch.k*=k;W.dim=t<.9?.6:0;}else if(!s.w&&!s.a){W.dim=0;}
 FX.fade=Math.max(FX.fade,ss(s.w?.75:.05,s.w?1.05:.5,t));if(!s.a&&t>(s.w?1.35:.75)){s.a=1;setEra(s.w);W.dim=1;W.dimV=0;S.sus=0;S.stare=S.idle=0;const q=free(P.x,P.z,.24);if(q){P.x=q[0];P.z=q[1];}P.y=hgt(P.x,P.z);torch.on=!s.w;torch.k=0;s.cb?.();FX.fade=1;}
 if(s.a&&t>(s.w?1.7:1.2)){S.sw=null;P.lock=0;S.fadeTo=0;S.gr=S.t+5;if(s.cap)after(.3,()=>say(s.cap,4.6));}}
// ---- the steward's round: in by one door and out by the other, all night
const RT=[[-7.75,-21.1],[-7.75,-22.4],[-7.9,-24.3],[-5.3,-25.6],[-2.7,-27.0],[.3,-26.3],[3.05,-25.2],[3.05,-23.6],[3.05,-22.3],[3.05,-21.1],[-1.4,-21.0]];const PZ={5:[2.6,'cot'],10:[4.5,'tab'],2:[1.4,'cot']};
export const A={m:'off',i:0,d:1,t:0,w:0,say:0,o:0,fix:0};
function place(i,d,t=0){const p=RT[i];M.on=true;M.x=p[0];M.z=p[1];M.y=HF;A.i=(i+d+RT.length)%RT.length;A.d=d;A.m=t?'wait':'pat';A.w=t;A.t=0;A.o=0;M.look=null;M.hold=0;const n=RT[A.i];M.yaw=Math.atan2(-(n[1]-M.z),n[0]-M.x);M.sp=0;M.lampV=1;}
const air=()=>{if(S.t<A.say)return;A.say=S.t+rnd(16,26);M.talk=1.1;pl('mut12',[M.x,HF+1.6,M.z],.55,{ref:2.4,r:rnd(.95,1.04)});if(hyp(M.x-P.x,M.z-P.z)<6&&S.sayT<=0)say(A.sn?'\u201cAnother sheet.\u201d':'\u201cWater here.\u201d',2.8);A.sn=!A.sn;};
function go(tx,tz,sp,dt){// a straight line, but round anybody who is working
 const dx=tx-M.x,dz=tz-M.z,d=hyp(dx,dz)||1e-3,ux=dx/d,uz=dz/d;let o=0;for(const q of[P,SI.on?SI:0,HE.on?HE:0]){if(!q)continue;const ax=q.x-M.x,az=q.z-M.z,f=ax*ux+az*uz,l=ax*-uz+az*ux;if(f>-.3&&f<1.9&&Math.abs(l)<.75){const k=(1-Math.max(0,f-.7)/1.2)*(.80-Math.abs(l));o-=(l>=0?1:-1)*Math.max(0,k)*1.7;}}
 A.o=damp(A.o,clamp(o,-1.1,1.1),4,dt);M.sp=damp(M.sp,Math.min(sp,d*2+.15),3.5,dt);const ox=M.x,oz=M.z;M.x+=(ux*M.sp-uz*A.o*.9)*dt;M.z+=(uz*M.sp+ux*A.o*.9)*dt;push(M,.24);const v=hyp(M.x-ox,M.z-oz)/Math.max(dt,1e-4);if(v>.05)turnTo(M,Math.atan2(-(uz+ux*A.o*.6),ux-uz*A.o*.6),3.2,dt);return d;}
export const working=()=>!!S.f.c&&(S.idle||0)<TUNE.idle&&(S.stare||0)<TUNE.stare&&S.t>(S.nz||0);
function steward(dt){if(!M.on||S.got||S.fn||!W.ward||S.sw)return;A.t+=dt;const dx=P.x-M.x,dz=P.z-M.z,d=hyp(dx,dz),rp=roomAt(P.x,P.z),rm=roomAt(M.x,M.z),ang=Math.cos(Math.atan2(-dz,dx)-M.yaw);const los=rp===rm?sees(M.x,M.z,P.x,P.z,-.02)||d<5&&rp===4:d<4.5&&sees(M.x,M.z,P.x,P.z,.02);S.vis=los&&d<TUNE.see&&(ang>-.25||d<1.3);
 // is it his face you are looking at
 const h=M.head;if(h){fwd.set(0,0,-1).applyQuaternion(cam.quaternion);to.subVectors(h,cam.position);const l=to.length(),c=to.dot(fwd)/l;S.stare=S.vis&&c>(l<2?.955:.982)?(S.stare||0)+dt:Math.max(0,(S.stare||0)-dt*2);}
 const bad=!working(),gr=S.t<(S.gr||0)||S.pk||S.step==='tug'&&!S.f.tg;
 if(A.m!=='see'&&A.m!=='come'){S.sus=clamp(S.sus+(S.vis&&bad&&!gr?dt/(d<3?.75:1.35)*(S.t<(S.nz||0)?1.6:1):-dt*.9));if(S.sus>=1){A.m='see';A.t=0;A.fix=0;M.look=cam.position;M.talk=1.6;pl('who12',[M.x,HF+1.6,M.z],.85,{ref:3});snd.play('seen12',{v:.6});say('\u201cAnd who is this one?\u201d',3);if(opt.flash)FX.ca=.6;}}
 switch(A.m){
 case'wait':M.sp=0;if(A.t>A.w){A.m='pat';A.t=0;}break;
 case'pat':{const p=RT[A.i];M.look=S.t<(S.nz||0)&&d<8?cam.position:null;if(go(p[0],p[1],TUNE.pat,dt)<.32){const z=PZ[A.i];if(z){A.m='pause';A.w=z[0]*rnd(.8,1.3);A.t=0;A.k=z[1];}A.i=(A.i+A.d+RT.length)%RT.length;}else if(rnd()<dt*.05)air();
  if(S.step==='basin'&&!S.f.sh&&d<1.45&&working()&&S.vis){A.m='hand';A.t=0;P.slow=1;}if(!S.f.by&&S.step!=='basin'&&d<1.25&&working())once('by','He has walked around you as if you were a chair.',4.6);break;}
 case'pause':{M.sp=damp(M.sp,0,5,dt);const a=A.k==='tab'?-Math.PI/2+Math.PI:M.x<-5?2.4:1.2;turnTo(M,A.k==='tab'?Math.PI/2:a,2.4,dt);M.nh=damp(M.nh||0,-.25,3,dt);if(A.k==='tab'&&A.t>1&&!A.pn){A.pn=1;pl('pen12',[M.x,HF+.8,M.z],.6,{ref:2});}if(A.t>A.w){A.m='pat';A.t=0;A.pn=0;M.sheet=1;if(A.k==='tab')air();}break;}
 case'hand':{M.sp=damp(M.sp,0,6,dt);turnTo(M,Math.atan2(-dz,dx),4,dt);const g=LOOSE.sheet;if(A.t>.55&&!S.f.sh){S.f.sh=1;M.sheet=0;snd.play('cloth',{v:.7});shade('sheet',1);save();say('He has put a sheet over your arm. He didn\u2019t look.',4.8);}if(A.t>1.5){A.m='pat';A.t=0;S.gr=S.t+2;}break;}
 case'see':{M.sp=damp(M.sp,0,6,dt);turnTo(M,Math.atan2(-dz,dx),4,dt);M.look=cam.position;if(!bad&&P.sp>.3)A.fix+=dt;if(A.fix>.75)return ease();if(A.t>TUNE.fix){A.m='come';A.t=0;M.hold=1;M.sheet=0;pl('cloth',[M.x,HF+1.2,M.z],1,{ref:3});}break;}
 case'come':{M.look=cam.position;go(P.x,P.z,TUNE.come,dt);if(!bad&&P.sp>.3&&d>1.2)A.fix+=dt;else A.fix=Math.max(0,A.fix-dt*.3);if(A.fix>1.5)return ease();if(d<1.0)caught();else if(!S.vis&&A.t>7)ease();break;}}
 if(A.m!=='pause')M.nh=damp(M.nh||0,0,3,dt);sheetTick(dt);}
function ease(){A.m='pat';A.t=0;S.sus=0;M.look=null;M.hold=0;M.sheet=1;S.gr=S.t+2.5;snd.play('ease12',{v:.5});once('ea','He has forgotten that you were there.',4);}
// a sheet, held out in both hands
function sheetTick(dt){const o=LOOSE.open;A.hv=damp(A.hv||0,M.hold?1:0,5,dt);if(A.hv>.03&&M.on){const c=Math.cos(M.yaw),s=-Math.sin(M.yaw),f=.46,y=M.y+1.40*A.hv+.05;put('open',[M.x+c*f,y,M.z+s*f],M.yaw+Math.PI/2);o.scale.set(1,.35+.65*A.hv,1);(M.hl??=V()).set(M.x+c*f*.92+s*.44,y,M.z+s*f*.92-c*.44);(M.hr??=V()).set(M.x+c*f*.92-s*.44,y,M.z+s*f*.92+c*.44);M.lampV=damp(M.lampV,.0,6,dt);}else{o.visible=false;M.hl=M.hr=null;if(M.on&&!S.fn)M.lampV=damp(M.lampV,1,3,dt);}}
// ---- the others, who are at work
const SR=[[3.05,-21.0],[3.05,-23.4],[.3,-25.2],[-3.4,-24.95],[-6.4,-25.9],[-7.75,-23.6],[-7.75,-21.1],[-2,-20.75]];
function others(dt){const w=W.ward&&!S.fn&&!S.sw;if(!w)return;
 if(SI.on&&!S.sil){const p=SR[SI.i||=1],dx=p[0]-SI.x,dz=p[1]-SI.z,d=hyp(dx,dz);const block=hyp(P.x-SI.x,P.z-SI.z)<.8&&((P.x-SI.x)*dx+(P.z-SI.z)*dz)>0;SI.sp=damp(SI.sp,block?0:.82,4,dt);if(d<.3)SI.i=(SI.i+1)%SR.length;else{SI.x+=dx/d*SI.sp*dt;SI.z+=dz/d*SI.sp*dt;push(SI,.22);if(SI.sp>.1)turnTo(SI,Math.atan2(-dz,dx),4,dt);}const c=Math.cos(SI.yaw),s=-Math.sin(SI.yaw);(SI.hl??=V()).set(SI.x+c*.33+s*.15,HF+1.02,SI.z+s*.33-c*.15);(SI.hr??=V()).set(SI.x+c*.33-s*.15,HF+1.02,SI.z+s*.33+c*.15);}
 if(DI.on){const k=Math.sin(S.t*2.1)*.07,j=Math.cos(S.t*2.1)*.05;(DI.hl??=V()).set(6.20+k,HF+.98,-28.30+j);(DI.hr??=V()).set(6.16+k*.8,HF+.84,-28.38+j*.8);}
 const h=S.hes;if(h){h.t+=dt;if(h.m==='pass'){const p=h.p[h.i];if(!p){HE.on=KI.on=false;S.hes=null;hide('sheet');return;}const dx=p[0]-HE.x,dz=p[1]-HE.z,d=hyp(dx,dz);HE.sp=damp(HE.sp,1.02,4,dt);if(d<.35)h.i++;else{HE.x+=dx/d*HE.sp*dt;HE.z+=dz/d*HE.sp*dt;turnTo(HE,Math.atan2(-dz,dx),3.5,dt);}if(!h.s&&hyp(HE.x-P.x,HE.z-P.z)<1.9){h.s=1;HE.talk=3.2;pl('hes12',[HE.x,HF+1.5,HE.z],.6,{ref:2});say('\u201cCarry something. They don\u2019t look at who\u2019s carrying.\u201d',6);}kid(dt);}
  else{HE.sp=0;if(h.m==='fold')turnTo(HE,Math.PI/2,3,dt);}
  const c=Math.cos(HE.yaw),s=-Math.sin(HE.yaw),y=h.m==='fold'?HF+.86+.03*Math.sin(S.t*1.7):HF+1.0;(HE.hl??=V()).set(HE.x+c*.34+s*.17,y,HE.z+s*.34-c*.17);(HE.hr??=V()).set(HE.x+c*.34-s*.17,y,HE.z+s*.34+c*.17);if(h.m==='pass'||h.m==='fold')put('sheet',[HE.x+c*.36,y+.01,HE.z+s*.36],HE.yaw+Math.PI/2);}}
function kid(dt){const c=Math.cos(HE.yaw),s=-Math.sin(HE.yaw),tx=HE.x-c*.30+s*.36,tz=HE.z-s*.30-c*.36,dx=tx-KI.x,dz=tz-KI.z,d=hyp(dx,dz);KI.sp=damp(KI.sp,Math.min(1.6,d*3.5),6,dt);if(d>.02){KI.x+=dx/d*Math.min(d,KI.sp*dt);KI.z+=dz/d*Math.min(d,KI.sp*dt);}turnTo(KI,HE.yaw,4,dt);KI.hr=null;(KI.hr=KI.hv??=V()).set(HE.x-c*.02+s*.17,HF+.82,HE.z-s*.02-c*.17);KI.look=S.hes?.s?cam.position:null;}
// ---- what is in your hands
const CAR={basin:[0,-.40,-.52],sheet:[0,-.37,-.46],bucket:[0,-.62,-.52],lamp:[.10,-.36,-.50]},CW={basin:.222,sheet:.185,bucket:.150,lamp:.10},q0=new THREE.Quaternion(),e0=new THREE.Euler(),vc=V(),WG={basin:['basin','water'],bucket:['bucket','water','bail','dipper'],sheet:['sheet'],lamp:['lamp','lflame']};
function take(k){S.f.c=k;S.idle=0;S.wat=k==='bucket'?1:1;S.sl=0;for(const n of WG[k]){LOOSE[n].visible=true;shade(n,1);}snd.play(k==='sheet'?'cloth':k==='lamp'?'lamp12':'basin12',{v:.7,r:k==='bucket'?.7:1});save();}
function setDown(k,p,ry=0){S.f.c=null;S.gr=Math.max(S.gr||0,S.t+6);for(const n of WG[k]){LOOSE[n].scale.set(1,1,1);put(n,[p[0],p[1]+(n==='water'?wy(k):0)+(n==='dipper'?.24:n==='bail'?.245:0),p[2]],ry,n==='bail'?-1.32:0);}if(k==='bucket'||k==='basin')LOOSE.water.scale.set(k==='bucket'?.87:1,1,k==='bucket'?.87:1);snd.play(k==='sheet'?'cloth':k==='lamp'?'lamp12':'set12',{v:.75,r:k==='basin'?1.25:1});U.heldF.value.w=0;}
const wy=k=>k==='bucket'?.225:.058;
function carryTick(dt){const k=S.f.c,h=U.heldF.value;if(!k||S.mode==='end'){h.w=0;if(S.f.sh&&S.step==='linen'&&!k)return;return;}
 const c=CAR[k],b=P.bob,pt=cam.aspect<.8;e0.set(0,P.yaw,0,'YXZ');q0.setFromEuler(e0);const pd=clamp(P.pitch,-.8,.4)*.36;S.lift=damp(S.lift||0,S.got?-.3:0,4,dt);const at_=(n,dx=0,dy=0,dz=0,tx=0,tz=0,ry=0)=>{const o=LOOSE[n];vc.set(c[0]+dx+Math.sin(b*.5)*.010,c[1]+dy+pd+Math.abs(Math.cos(b*.5))*.008+S.lift-(pt?.05:0),c[2]+dz-(pt?.17:0)).applyQuaternion(q0).add(cam.position);o.position.copy(vc);o.rotation.set(tx,P.yaw+ry,tz,'YXZ');o.visible=true;o.traverse(q=>q.userData.nosh=1);return o;};
 h.set(0,0,0,0);if(k==='basin'||k==='bucket'){// the water leans the way you go, and slops if you hurry it
  const ax=(P.vx-(S.ovx||0))/Math.max(dt,1e-3),az=(P.vz-(S.ovz||0))/Math.max(dt,1e-3);S.ovx=P.vx;S.ovz=P.vz;const co=Math.cos(P.yaw),si=Math.sin(P.yaw);const lx=ax*co-az*si,lz=ax*si+az*co;S.wx=(S.wx||0);S.wz=(S.wz||0);S.wvx=(S.wvx||0)+(-S.wx*70-S.wvx*3.2+clamp(lx,-14,14)*1.3)*dt||0;S.wvz=(S.wvz||0)+(-S.wz*70-S.wvz*3.2+clamp(lz,-14,14)*1.3)*dt||0;S.wx=clamp(S.wx+S.wvx*dt,-.24,.24);S.wz=clamp(S.wz+S.wvz*dt,-.24,.24);
  S.sl=clamp((S.sl||0)+dt*(Math.max(0,P.sp-1.55)*1.5+Math.min(3,(P.tr||0)/Math.max(dt,1e-3))*.22)-dt*.75,0,1.2);const jig=S.sl*.05*Math.sin(S.t*23);if(S.sl>1&&!S.got){S.sl=.35;S.wat=Math.max(.45,S.wat-.12);snd.play('slop12'+(1+Math.floor(rnd(3))),{v:.8,r:rnd(.92,1.06)});S.nz=S.t+1.1;S.gr=Math.min(S.gr||0,S.t);if(!S.f.sp&&W.ward&&M.on)once('sp','It slops over. He has turned his head.',4);}
  const kb=k==='bucket';at_(k,0,0,0,0,0,0);const w=at_('water',0,wy(k)-(1-S.wat)*.03,0,-S.wz+jig,S.wx);const sc=kb?.87:1;w.scale.set(sc*(.86+.14*S.wat),1,sc*(.86+.14*S.wat));if(kb){at_('bail',0,.245,0,-1.32,0,0);at_('dipper',.01,.24,.02);}}
 else if(k==='sheet')at_('sheet',0,.03,0);else{const o=at_('lamp',0,-.02,0);at_('lflame',0,-.02,0);}
 // the sheet he put over your arm rides along with the basin
 if(k==='basin'&&S.f.sh){const o=at_('sheet',pt?-.19:-.27,-.012,.10,0,0,.35);o.scale.set(.52,1.0,.56);}else LOOSE.sheet.scale.set(1,1,1);}
// ---- caught
export function caught(){if(S.got||S.mode!=='play')return;S.got={t:0};S.caught++;P.lock=1;S.q=[];S.pk=null;M.look=cam.position;snd.play('down12',{v:1});snd.play('seen12',{v:.8});FX.shake=.5;}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const u=g.t;if(!g.b){const h=M.head;if(h)lookAt(h.x,h.y-.10,h.z,7,dt);M.sp=0;M.hold=0;
  // it goes up, and over, and comes down
  const o=LOOSE.open,k=ss(0,.55,u),d=ss(.45,1.05,u);e0.set(0,P.yaw,0,'YXZ');q0.setFromEuler(e0);vc.set(0,lerp(-.55,.62,k)-d*.10,lerp(-.95,-.42,d)).applyQuaternion(q0).add(cam.position);o.position.copy(vc);o.rotation.set(-.55*k+.5*d,P.yaw,0,'YXZ');o.scale.set(1.35,1.1,1);o.visible=true;FX.vig=1+1.2*k;if(u>.80)FX.fade=Math.max(FX.fade,ss(.8,1.25,u));if(u>1.35){g.b=u;o.visible=false;o.scale.set(1,1,1);say('');}return;}
 FX.fade=1;const b=u-g.b;if(b>.35&&!g.c){g.c=1;snd.play('pen12',{v:1});say(S.caught>1?'Carry something. Keep moving. Don\u2019t look him in the face.':'The sheet comes down. A pencil. \u201cUnknown.\u201d',5.4);}
 if(b>2.4){const f={...S.f},c=S.caught,t=S.sayT,tx=$('say').textContent;S.got=null;FX.vig=1;setup(S.step,f);S.caught=c;S.gr=S.t+6;say(tx,t);save();FX.fade=1;S.fadeTo=0;}}
// ---- the last page
const NAMES=[...P1,...P2,...P3];const hy=z=>-.12+.62*clamp((-2.2-z)/16);
function finGo(){S.fn={n:0,t:0,id:0,z:-18.4,m:'come',tn:0};P.lock=0;M.on=true;M.hold=0;M.sheet=1;M.x=0;M.z=-18.4;M.y=hy(M.z);M.yaw=-Math.PI/2;M.sp=0;M.lampV=1;M.look=null;A.m='off';snd.play('swap12',{v:.7});after(1.2,()=>say('Put it down.',.01));}
function read(){const f=S.fn;if(!f||f.rd>S.t)return;if(f.n===8&&!f.tn){f.tn=1;f.rd=S.t+.6;snd.play('paper',{v:.9});f.id=0;return;}const n=f.n++;f.id=0;f.rd=S.t+(n<8?1.0:1.35);snd.play('name12',{v:.35});say(NAMES[n],20);
 if(n<8)after(.45,()=>{let i,g=0;do{i=Math.floor(rnd(seats.length));}while(g++<60&&(seats[i].o||Math.abs(seats[i].x)<1||seats[i].z<-4-n*1.2||Math.abs(seats[i].x)>6));seatDown(i);pl('seat12'+(1+n%3),[seats[i].x,seats[i].y+.5,seats[i].z],1,{ref:5,r:rnd(.9,1.08)});f.last=i;});
 else after(.5,()=>pl('balc12'+(1+n%2),[rnd(-3.5,3.5),BY+.5,-13.6],1,{ref:9,r:rnd(.92,1.05)}));
 if(f.n===NAMES.length){f.done=S.t;after(3.6,()=>{say('\u201cWho wrote this?\u201d',5);M.talk=1.5;pl('who12',[M.x,1.5,M.z],.9,{ref:6});f.ask=1;});}}
function finTick(dt){const f=S.fn;if(!f||S.got)return;f.t+=dt;f.id+=dt;const want=f.up?null:Math.min(-1.75,lerp(-17.5,-1.75,clamp((f.n+f.t*.06)/7.5)));
 if(f.m==='come'){const d=want-M.z;M.sp=damp(M.sp,d>.05?Math.min(1.05,.35+d*.35):0,3,dt);M.z+=M.sp*dt;turnTo(M,-Math.PI/2,3,dt);M.x=damp(M.x,0,2,dt);M.look=M.z>-6?cam.position:null;M.hold=M.z>-3.4&&f.n<8?1:0;if(M.hold)M.sheet=0;
  if(P.sp<.2&&(P.tr||0)<.002&&M.head&&M.z>-13)lookAt(M.head.x,Math.min(M.head.y+.25,P.y+TUNE.eye),M.head.z,.9,dt);
  // stop reading, and he goes on with his work
  if(f.n<NAMES.length&&f.id>9&&!f.w){f.w=1;pl('mut12',[M.x,M.y+1.6,M.z],.8,{ref:5});say('\u201cUnknown.\u201d',2.6);}if(f.id<1)f.w=0;if(f.n<NAMES.length&&f.id>17){S.caughtF=1;return caught();}}
 if(f.up){const u=(f.u=(f.u||0)+dt);if(u<6.2){M.sp=0;const a=u<.5?-Math.PI/2:Math.PI/2;turnTo(M,a,1.5,dt);M.look=u>1.1?v5.set(0,BY+4.6,-14):null;M.hk=1.6;P.lock=1;if(u<4.6)lookAt(0,lerp(3.2,BY+.9,ss(.1,1.3,u)*(1-ss(3.0,4.4,u))),-12,2.6,dt);}
  else if(u<11.8){M.hk=3;P.lock=0;M.look=null;turnTo(M,-Math.PI/2,2,dt);M.lampV=1;if(!f.fo){f.fo=1;M.hold=1;after(.9,()=>pl('fold12',[M.x,1.2,M.z],1,{ref:5}));}
   // corner to corner
   const k=ss(7.0,9.6,u),o=LOOSE.open;if(o.visible)o.scale.set(1-.72*ss(7.2,8.3,u),1-.80*ss(8.3,9.5,u),1);if(u>9.6&&!f.ly){f.ly=1;M.hold=0;A.hv=0;o.visible=false;put('sheet',[.05,SF+.002,.20],0);shade('sheet',.9);snd.play('cloth',{v:.6});M.nh=-.35;}}
  else{M.nh=damp(M.nh||0,0,2,dt);const g=u-11.8;turnTo(M,Math.PI/2,2,dt);if(g>1.1){M.sheet=0;M.sp=damp(M.sp,.95,2,dt);M.z-=M.sp*dt;M.lampV=1-ss(-15,-18.4,M.z);if(M.z<-18.6)M.on=false;}
   if(!M.on||g>21){if(!f.e){f.e=1;M.on=false;S.mode='play';after(1.2,()=>{seats.forEach((s,i)=>after(rnd(0,.02)+(-s.z)*.09,()=>seatDown(i)));pl('all12',[0,1,-8],1,{ref:9});});after(4.2,()=>say('Every seat is empty. All of them are down.',5));after(10,()=>{put('p3',[GHOST[0]+.42,SF+.01,GHOST[1]-.30],.4,-Math.PI/2);shade('p3',1);snd.play('paper',{v:.5});S.pk={x:GHOST[0],y:SF+.5,z:GHOST[1],t:4,dy:.0,u:0};P.lock=1;say('You leave the light on, and the page beside it.',5.4);});after(15.4,()=>{S.fadeTo=1;});after(17,()=>{step('end');S.mode='end';paper(told()?'<p>Good. That is twelve.</p>':'<p>That is twelve.</p>','red');S.onRead=()=>{S.en={t:0};};});}}}}
 M.y=hy(M.z);sheetTick(dt);}
const v5=V();
// ---- what can be touched
let HOT=[];const H_=(p,l,a,o={})=>({p,r:2.2,pri:1,wide:1,lab:l,act:a,...o}),dr=(k,p,l,s)=>H_(p,()=>!W.ward&&!DOOR[k].o?l:null,()=>{openDoor(k);pl('creak1',p,.8);pl('door',p,.5);s?.();},{r:2.3,pri:.8});
const reach=(k,t,dy=.35)=>{S.pk={...k,t,dy,u:0};P.lock=1;};
export async function build(){await wbuild();LOOSE.bail.children.forEach(o=>{o.position.y-=.245;o.updateMatrix();});HOT=[
 dr('stage',[9.2,SF+1.1,6.45],'Open the stage door',()=>{if(S.step==='alley')after(.6,()=>{step('lamp');});}),dr('pass',[-9.05,SF+1.1,1.1],'Open the door'),dr('side',[10.35,1.1,-1.75],'Open the side door'),dr('bal',[8.7,BY+1.1,-12.7],'Open the door'),
 H_([GHOST[0],SF+1.6,GHOST[1]],()=>S.step==='lamp'?'Turn the switch':null,()=>{W.gh=1;snd.play('switch',{v:.8});snd.play('fil12',{v:.6});step('note');after(.5,()=>say('They leave one burning so that nobody falls in.',5));}),
 H_(NOTEP,()=>S.step==='note'?'Read the note':null,note,{pri:1.6,r:2.6}),
 H_([GHOST[0]-.85,SF,GHOST[1]+.35],()=>W.gh&&!S.fn&&!S.f.c?'Look at the words in the floor':null,()=>{const f=found();f.knox=1;store.set('pencil',f);reach({x:GHOST[0]-.85,y:SF,z:GHOST[1]+.35},1.4,.75);after(1.1,()=>paper('<p style="font:600 24px/1.5 Georgia,serif;letter-spacing:.12em;color:#3a2a18;text-shadow:0 1px 0 #efe2bd">OCT 30.<br>NOBODY LOOKS UP.<br>P.</p>',''));},{pri:.2,r:2.1}),
 H_([-.05,HF+1.62,-22.15],()=>W.ward&&!S.f.c?'Read the order':null,()=>{paper(ORDER,'');S.onRead=()=>once('or','It is bad for the others to hear.',4.2);},{pri:.4}),
 H_([TAB[0]+.02,HF+.82,TAB[1]],()=>W.ward&&!S.f.bk&&A.k!=='tab'?'Look in his book':null,()=>{S.f.bk=1;paper(BOOK,'');},{pri:.3,r:1.9}),
 H_(BASP,()=>S.step==='carry'?'Pick up the basin':null,()=>{take('basin');step('basin');place(9,-1,1.6);say('Keep it level. Keep walking. Eyes down.',5);},{pri:1.4,r:2.3}),
 H_(BAS1,()=>S.step==='basin'?'Set the basin down':null,()=>{setDown('basin',BAS1,.4);if(!S.f.sh){S.f.sh=1;}LOOSE.sheet.visible=true;take('sheet');step('linen');},{pri:1.4,r:2.3}),
 H_(SHTP,()=>S.step==='linen'?'Put the sheet with the others':null,()=>{setDown('sheet',SHTP,Math.PI/2);S.f.sh=0;step('hem');swap(0,()=>dress(),'Bare boards. A stack of old scenery.');},{pri:1.3,r:2.3}),
 H_(HEMP,()=>S.step==='hem'?'Feel along the hem':null,()=>{say('Something stiff in the hem.',2.6);snd.play('tear12',{v:.7});reach({x:HEMP[0],y:HEMP[1],z:HEMP[2]},2,.3);after(1.7,()=>{paper(L_(P1),'');S.onRead=()=>{S.f.p1=1;step('bucket');after(2.6,()=>swap(1,()=>dress(),''));};});},{pri:1.3,r:2.3}),
 H_([BUKP[0],HF+.32,BUKP[2]],()=>S.step==='bucket'&&W.ward?'Pick up the bucket':null,()=>{take('bucket');step('water');place(1,1,2);},{pri:1.4,r:2.3}),
 ...ASK.map((i,n)=>({p:()=>MEN[i]?.hd||vc,r:2.1,pri:1.2,wide:1,lab:()=>S.step==='water'&&!S.f.g?.includes(i)?'Give him water':null,act(){const m=MEN[i];(S.f.g??=[]).push(i);reach({x:m.hd.x,y:m.hd.y,z:m.hd.z},2.6,.35);snd.play('dip12',{v:.8});S.wat=Math.max(.6,S.wat-.10);if(A.m==='pat'||A.m==='wait'){let b=9;RT.forEach((p,k)=>{const d=hyp(p[0]-P.x,p[1]-P.z);if(k>2&&k<7&&d<b){b=d;A.i=k;}});A.m='pat';}const l=LINES[S.f.g.length-1];after(1.5,()=>{m.talk=2.2;pl('man12'+S.f.g.length,[m.hd.x,m.hd.y,m.hd.z],.7,{ref:1.8});say('\u201c'+l+'\u201d',5);});save();}})),
 H_(BUK1,()=>S.step==='bench'?'Set the bucket down':null,()=>{setDown('bucket',BUK1,0);step('under');after(1.0,()=>swap(0,()=>dress(),''));},{pri:1.4,r:2.3}),
 H_([STONE[0],HF+.12,STONE[2]],()=>S.step==='under'&&!W.ward?'Lift the slate':null,()=>{say('It never sat quite flat.',3);reach({x:STONE[0],y:HF,z:STONE[2]},2.6,.85);S.st=.001;snd.play('stone12',{v:.8});after(2.4,()=>{paper(L_(P2),'');S.onRead=()=>{S.f.p2=1;LOOSE.oil.visible=false;step('tug');after(1.8,()=>swap(1,()=>dress(),''));};});},{pri:1.4,r:2.5}),
 H_(LMPP,()=>S.step==='tug'&&S.f.tg?'Pick up the lamp':null,()=>{take('lamp');step('lantern');place(6,1,.2);},{pri:1.5,r:2.2}),
 H_(LMP1,()=>S.step==='lantern'?'Set the lamp in the window':null,()=>{setDown('lamp',LMP1,.3);step('out');after(1.2,()=>swap(0,()=>dress(),''));},{pri:1.4,r:2.4}),
 H_([PNL[0],BY+.45,PNL[2]],()=>S.step==='page'?'Take out the board':null,()=>{S.pn=.001;snd.play('panel12',{v:.8});reach({x:PNL[0],y:BY+.35,z:PNL[2]},2.4,.75);after(2.2,()=>{paper(LUC,'');S.onRead=()=>{after(.25,()=>{paper(P3H,'');S.onRead=()=>{LOOSE.luc.visible=false;S.f.p3=1;step('back');};});};});},{pri:1.5,r:2.6}),
 H_([BSTG[0],SF+.1,BSTG[2]],()=>S.step==='fin'&&!S.f.c&&!S.fn?'Pick up the basin':null,()=>{take('basin');},{pri:1.4,r:2.4}),
 H_([BEND[0],SF+.3,BEND[2]],()=>S.step==='fin'&&S.f.c?'Put it down':null,()=>{setDown('basin',BEND,.2);finGo();},{pri:1.4,r:2.4}),
 {any:1,lab:()=>{const f=S.fn;if(!f)return null;if(f.ask&&!f.up)return 'Point';if(f.t<2.4||f.n>=NAMES.length||(f.rd||0)>S.t+.35)return null;return f.n===8&&!f.tn?'Turn the page over':f.n?'Read the next name':'Read the first name';},act(){const f=S.fn;if(f.ask&&!f.up){f.up=1;say('');snd.play('point12',{v:.7});return;}read();}}];
 for(const b of $('rad').children)b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();answer(+b.dataset.k);});}
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null;if(S.reading||S.mode!=='play'||S.got||S.pk||S.sw||S.pp)return;cam.getWorldDirection(fwd);
 for(const h of HOT){if(P.lock&&!h.any)continue;if(h.any){const l=h.lab();if(l){any=h;h.L=l;}continue;}const p=typeof h.p==='function'?h.p():h.p;if(p.isVector3)to.copy(p);else to.set(...p);to.sub(cam.position);const d=to.length();if(d>h.r+.4)continue;const c=to.dot(fwd)/d,l=h.lab();if(!l||c<.66)continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(any&&!hot)hot=any;}
function lookAt(x,y,z,k,dt){const yw=Math.atan2(-(x-P.x),-(z-P.z)),d=hyp(x-P.x,z-P.z);P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-k*dt));P.pitch=damp(P.pitch,Math.atan2(y-((P.y||0)+TUNE.eye-(S.low||0)),d),k,dt);}
function peekTick(dt){const k=S.pk;if(!S.got)S.low=damp(S.low||0,k?k.dy:0,3,dt);if(!k)return;k.u+=dt;S.idle=0;lookAt(k.x,k.y,k.z,3,dt);if(k.u>k.t&&!S.reading){S.pk=null;P.lock=0;}}
// ---- the state of things at any point in the night
function dress(){const s=S.step,f=S.f;hide('note','p1','p2','p3','luc','hem','stone','oil','panel','basin','water','bucket','bail','dipper','sheet','ssheet','open','lamp','lflame','tcan','tflame');M.on=HE.on=KI.on=SI.on=DI.on=false;M.hold=0;M.sheet=1;KI.point=0;HE.look=KI.look=null;HE.hl=HE.hr=KI.hr=null;A.hv=0;S.hes=null;A.m='off';S.sus=0;for(const m of MEN){m.look=null;}
 if(!W.ward){if(!at('stairs')){put('note',NOTEP,-Math.PI/2,0,.03);shade('note',.5);}put('hem',HEMP,Math.PI/2);shade('hem',.3);put('stone',STONE);shade('stone',.3);if(s==='under'||ix(s)<ix('under')){put('oil',[STONE[0],HF+.075,STONE[2]],.2);shade('oil',.2);}put('panel',PNL,Math.PI);shade('panel',.4);if(at('page')||at('up')){}S.pn=at('back')?2:0;S.st=at('tug')?2:0;props(0);if(s==='fin'&&!f.c){wb('basin',BSTG,.5);}return;}
 const wbk=()=>{wb('bucket',BUKP);};SI.on=DI.on=true;DI.x=6.42;DI.z=-27.78;DI.yaw=Math.PI/2+.25;SI.i=2;SI.x=SR[1][0];SI.z=SR[1][1];
 if(s==='carry'){wb('basin',BASP,.3);wb('bucket',BUKP);HE.on=KI.on=true;const lf=Math.sin(P.yaw)>.2&&P.x>-7.4,sd=lf?-1:1,x=lf?Math.max(-9.5,P.x-5.2):Math.min(1.6,P.x+5.2);HE.x=x;HE.z=-25.4;const q=free(HE.x,HE.z,.3);if(q){HE.x=q[0];HE.z=q[1];}HE.yaw=lf?0:Math.PI;KI.x=HE.x+.5*sd;KI.z=HE.z+.3;KI.yaw=HE.yaw;SI.on=false;S.hes={m:'pass',t:0,i:0,p:lf?[[P.x-.55,P.z+(P.z<-25.6?.62:-.62)],[Math.max(P.x+1.6,-4),-25.0],[2.4,-24.9],[3.05,-23.4],[3.05,-21.0],[6.2,-20.9]]:[[P.x+.55,P.z+(P.z<-25.6?.62:-.62)],[Math.min(P.x-1.6,-6.6),-25.0],[-7.75,-23.6],[-7.75,-21.0],[-3,-20.9],[3,-20.9]]};S.mh=1;}
 else if(s==='basin'){place(9,-1,1);}else if(s==='linen'){wb('basin',BAS1,.4);place(3,-1,0);}else if(s==='bucket'){wb('bucket',BUKP);wb('basin',BAS1,.4);place(1,1,6);}
 else if(s==='water'||s==='bench'){wb('basin',BAS1,.4);place(1,1,1);for(const i of ASK)MEN[i].look=1;}
 else if(s==='tug'||s==='lantern'){wb('bucket',BUK1);wb('basin',BAS1,.4);if(s==='tug')wbl(LMPP);HE.on=KI.on=true;HE.x=-6.9;HE.z=-20.62;HE.yaw=Math.PI/2;S.hes={m:'fold',t:0};SI.on=false;if(s==='tug'){S.kt=0;KI.x=-8.0;KI.z=-20.8;KI.yaw=Math.PI;place(5,1,1e9);M.x=1.4;M.z=-26;}else{KI.x=-7.35;KI.z=-20.72;KI.yaw=Math.PI/2;place(6,1,.2);}}}
const wb=(k,p,ry=0)=>{for(const n of WG[k]){LOOSE[n].scale.set(1,1,1);put(n,[p[0],p[1]+(n==='water'?wy(k):0)+(n==='dipper'?.24:n==='bail'?.245:0),p[2]],ry,n==='bail'?-1.32:0);shade(n,.6);}if(k==='bucket')LOOSE.water.scale.set(.87,1,.87);},wbl=p=>{for(const n of WG.lamp)put(n,p,.4);};
function props(dt){// a board laid aside, a slate turned up
 if(S.pn>0){S.pn=Math.min(2,S.pn+dt*1.1);const k=ss(0,1.6,S.pn);put('panel',[PNL[0]-.62*k,PNL[1]-.09*k,PNL[2]-.05-.16*Math.sin(k*Math.PI)-.04*k],Math.PI,.22*k);if(!at('back')){put('luc',[LUCP[0]-.03,LUCP[1]-.12,LUCP[2]+.01],Math.PI,.10);shade('luc',.8);}}
 if(S.st>0){S.st=Math.min(2,S.st+dt*1.1);const k=ss(0,1.7,S.st);put('stone',[STONE[0]+.36*k,STONE[1]+.10*k,STONE[2]+.30*k],0,0,1.05*k*.9);}}
export function setup(n,f){S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=S.pk=S.sw=S.fn=S.en=S.hes=S.pp=null;$('rad').hidden=true;S.low=S.sus=S.stare=S.idle=S.sl=S.lift=S.near=0;S.wat=1;S.gr=S.t+5;S.nz=0;S.pn=S.st=0;S.kt=0;$('paper').hidden=true;P.lock=0;P.vx=P.vz=P.sp=0;P.bob=0;reset();torch.tr=null;FX.vig=1;FX.fade=0;W.ward=0;
 const i=ix(n);if(i>=1)openDoor('stage');if(i>=4)openDoor('pass');if(i>=17)openDoor('side'),openDoor('bal');for(const k in DOOR)DOOR[k].v=DOOR[k].o;W.gh=W.ghV=i>=2?1:0;
 const q={alley:[11.05,11.9,.30],lamp:[8.1,6.45,1.35],note:[1.2,3.7,-1.4],stairs:[7.6,4.4,1.5],dark:[-9.75,-20.9,-1.2],carry:[-6.6,-25.3,1.4],basin:[-9.3,-25.5,-1.57],linen:[3.5,-27.4,2.6],hem:[8.2,-26.2,-1.5],bucket:[8.2,-26.2,.2],water:[7.4,-25.4,2.7],bench:[-7.75,-23.4,3.14],under:[-9.2,-21.4,1.4],tug:[-9.2,-21.35,-1.3],lantern:[-1.2,-21.0,-1.57],out:[8.4,-21.1,1.5],up:[9.6,-1.7,0],page:[7.6,-12.7,1.5],back:[.3,-12.85,-1.5],fin:[7.9,6.3,1.0],end:[1,3,0]}[n];P.x=q[0];P.z=q[1];P.yaw=q[2];P.pitch=0;P.y=hgt(P.x,P.z);
 if(PAST[n])setEra(1);f.c={basin:'basin',linen:'sheet',water:'bucket',bench:'bucket',lantern:'lamp'}[n]||null;f.sh=n==='basin'?f.sh:0;if(n==='tug')f.tg=0;if(n==='water'){f.g=f.g||[];}dress();{const p=free(P.x,P.z,.24);if(p&&hyp(p[0]-P.x,p[1]-P.z)<2){P.x=p[0];P.z=p[1];}}if(f.c){for(const k of WG[f.c])shade(k,1);}
 torch.on=!W.ward;torch.k=torch.on?1:0;say('');edges();}
function ambience(){snd.play('night12',{loop:true,id:'night',v:.5,fade:2});snd.play('house12',{loop:true,id:'house',v:0});snd.play('ward12',{loop:true,id:'ward',v:0});snd.play('drone',{loop:true,id:'drone',v:.12,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});}
export function start(cont){S.mode='play';const s=cont&&saved();if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('alley',{});}ambience();FX.fade=1;S.fadeTo=0;}
const edges=()=>{const v=(S.dang||0).toFixed(2);$('eL').style.opacity=v;$('eR').style.opacity=v;};
function events(dt){const f=S.f,r=roomAt(P.x,P.z);
 if(S.step==='lamp'&&r===1)once('l0','A stage, a bare bulb on a stand, and the bulb is out.',5);
 if(S.step==='stairs'&&r===3)step('dark'),once('s0','The theater stops here. This part is older.',5);
 if(S.step==='dark'&&r===4&&(P.x>-6.9||P.z<-25)&&!S.sw){step('carry');swap(1,()=>dress(),'');after(.8,()=>say('Your light goes out. It wasn\u2019t the battery.',3.2));after(4.6,()=>say('Candles. Cots, all the way back.',4));}
 if(S.step==='carry'&&W.ward&&!S.hes&&S.mh&&!S.sw){S.mh=0;SI.on=true;place(7,-1,1.2);A.d=-1;S.gr=S.t+12;after(2.2,()=>once('m0','A long apron. A candle held so you see the light and not the man.',5.2));}
 if(S.step==='tug'&&W.ward&&!S.sw&&!f.tg){S.kt+=dt;const c=Math.cos(P.yaw),s=Math.sin(P.yaw);if(S.kt>1.4&&S.kt<20){// she comes round to your side
   const tx=P.x-c*.62-s*.50,tz=P.z+s*.62-c*.50,dx=tx-KI.x,dz=tz-KI.z,d=hyp(dx,dz);if(d>.12&&!KI.at){KI.sp=damp(KI.sp,Math.min(1.5,d*3),6,dt);KI.x+=dx/d*Math.min(d,KI.sp*dt);KI.z+=dz/d*Math.min(d,KI.sp*dt);turnTo(KI,Math.atan2(-dz,dx),6,dt);if(!S.pulled&&S.kt>3){}}else{KI.sp=0;if(!KI.at){KI.at=S.t;snd.play('tug12',{v:.9});FX.shake=.12;say('A small pull at your sleeve.',3.4);}turnTo(KI,Math.atan2(-(P.z-KI.z),P.x-KI.x),5,dt);KI.look=S.t-KI.at>2.2?v5.set(KI.x+(P.x-KI.x)*.3,HF+3.1,KI.z+(P.z-KI.z)*.3):cam.position;if(S.t-KI.at>2.0)KI.point=damp(KI.point||0,1,4,dt);if(S.t-KI.at<3.2&&P.turn<.002&&!S.ln)lookAt(KI.x,HF+1.15,KI.z,2.2,dt);if(S.t-KI.at>3.6){f.tg=1;KI.at=0;say('She is pointing at the ceiling.',4.8);after(4.2,()=>{S.kb=1;});}}}}
 if(f.tg&&KI.on&&S.kb){KI.point=damp(KI.point,0,3,dt);KI.look=cam.position;const tx=-7.4,tz=-20.62,dx=tx-KI.x,dz=tz-KI.z,d=hyp(dx,dz);if(d>.1){KI.sp=damp(KI.sp,1,4,dt);KI.x+=dx/d*KI.sp*dt;KI.z+=dz/d*KI.sp*dt;turnTo(KI,Math.atan2(-dz,dx),5,dt);}else{KI.sp=0;turnTo(KI,Math.PI/2,4,dt);}}
 if(S.step==='water'&&gave()>=3&&!S.pk&&!S.q.length&&S.sayT<2.2)step('bench');
 if(S.step==='out'&&r===6){step('up');once('u0','It has its own door, from the street. It doesn\u2019t go anywhere else.',5.4);}
 if(S.step==='up'&&r===1&&P.z<-12){step('page');once('b0','Wooden benches. You can see the whole stage, very small.',5.2);after(6,()=>S.step==='page'&&say('Nobody down there would ever see you.',4.6));}
 if(S.step==='back'&&r===1&&P.z>-1){step('fin');wb('basin',BSTG,.5);}
 if(W.ward)for(const i of ASK){const m=MEN[i];m.look=(S.step==='water'||S.step==='bench')&&!(f.g||[]).includes(i)||m.talk>-1.5?1:null;m.lookY=(P.x-m.x)*m.s*.9;}
 if(W.ward&&(S.cgh=(S.cgh??6)-dt)<0){S.cgh=rnd(6,14);const m=MEN[Math.floor(rnd(MEN.length))];pl('cough12'+(1+Math.floor(rnd(3))),[m.x,HF+.8,m.z],rnd(.3,.6),{ref:2.2,r:rnd(.88,1.1)});}
 if(M.on&&M.sp>.15){S.ms=(S.ms||0)+M.sp*dt;if(S.ms>.64){S.ms=0;pl('mst12'+(1+Math.floor(rnd(3))),[M.x,M.y+.1,M.z],S.fn?.7:.55,{ref:S.fn?5:2.6,r:rnd(.92,1.04)});}}}
function walk(dt){let[mx,mz,run]=axes();if(P.lock)mx=mz=0;P.run=run&&!P.lock;const l=Math.min(1,hyp(mx,mz)),slow=!P.run&&(K.KeyC||K.ControlLeft||l<.6),c_=S.f.c;if(slow&&l>.02){mx/=l;mz/=l;}const sp=P.run?(c_&&c_!=='sheet'?TUNE.rush:TUNE.run):slow?TUNE.slow*clamp(l/.35,.35,1):c_||W.ward?TUNE.work:TUNE.walk,s=Math.sin(P.yaw),c=Math.cos(P.yaw),ox=P.x,oz=P.z;const L=Math.max(1,hyp(mx,mz));mx/=L;mz/=L;const u=1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*u,c_?5:9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*u,c_?5:9,dt);P.x+=P.vx*dt;P.z+=P.vz*dt;
 if(P.lock!==2){for(const q of[M,HE,KI,SI,DI]){if(!q.on||Math.abs(q.y-(P.y||0))>1.2||S.fn)continue;const r=q===KI?.36:.46,dx=P.x-q.x,dz=P.z-q.z,d=hyp(dx,dz);if(d<r&&d>.01){P.x+=dx/d*(r-d)*.5;P.z+=dz/d*(r-d)*.5;}}for(let i=0;i<2;i++)push(P,.20);}P.y=damp(P.y??0,hgt(P.x,P.z),12,dt);if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);S.idle=P.sp>.28?Math.max(0,(S.idle||0)-dt*6):hot&&!hot.any?Math.min((S.idle||0)+dt*.35,TUNE.idle+.6):Math.min((S.idle||0)+dt,TUNE.idle+.6);
 // with something in both hands the eyes go down to it
 if(c_&&W.ward&&M.on&&S.vis&&P.turn<.004&&P.pitch>-.40&&!P.lock)P.pitch=damp(P.pitch,-.42,1.6,dt);
 P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?1.0:P.sp<1.1?.56:.70)&&P.sp>.25){P.step=0;const q=P.run?3:P.sp>1.4?2:1;snd.play('st_'+surf(P.x,P.z)+(1+Math.floor(rnd(3))),{v:[0,.20,.36,.62][q],r:rnd(.9,1.1)});if(q===3&&W.ward)S.nz=S.t+.9;}P.tr=P.turn;P.turn=0;}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;S.idle=0;S.gr=Math.max(S.gr||0,S.t+1.5);cam0(dt);common(dt,1);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.en){S.en.t+=dt;S.fadeTo=1;if(S.en.t>1.6){S.mode='off';S.en=null;store.set('save',null);snd.stopAll(3);FX.vig=1;on.end(S.time,S.caught);return;}}
 if(S.mode==='play'){if(IN.light){if(!W.ward&&!S.sw){torch.on=!torch.on;snd.play('click',{v:.6});}else snd.play('click',{v:.4});IN.light=0;}askTick();pick();if(IN.use){IN.use=0;if(hot)hot.act();}}else IN.use=IN.light=0;
 walk(dt);events(dt);steward(dt);others(dt);finTick(dt);gotTick(dt);peekTick(dt);props(dt);carryTick(dt);sides(dt);swapTick(dt);cam0(dt);common(dt);hud();}
function hud(){const g=goal(),o=$('obj');if(o.textContent!==g)o.textContent=g;const p=$('prompt'),h=S.mode==='play'&&hot&&!S.got&&!S.sw?hot:null,l=h?h.L:'';if(p.textContent!==l)p.textContent=l;p.classList.toggle('on',!!l);if($('useT').textContent!==l)$('useT').textContent=l;$('bUse').classList.toggle('on',!!l);$('bLight').classList.toggle('lit',torch.on);}
function sides(dt){const on_=M.on&&W.ward&&!S.got&&!S.fn,d=on_?hyp(M.x-P.x,M.z-P.z):99,n=ss(9,1.4,d)*(roomAt(M.x,M.z)===roomAt(P.x,P.z)?1:.5);S.near=damp(S.near||0,n,3,dt);S.dang=damp(S.dang||0,on_?A.m==='come'?.75:A.m==='see'?.55:S.sus*.5:0,6,dt);edges();if((S.near>.3||S.sus>.2)&&(S.beatT=(S.beatT||0)-dt)<0){S.beatT=lerp(1.15,.5,Math.max(S.near*.6,S.sus));snd.beat(.45*Math.max(S.near,S.sus));}const q=snd.get('dread');if(q)q.vol(W.ward?.05+.30*S.near+.25*S.sus:0,.9);}
const cq=V();function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.012*b,(P.y||0)+TUNE.eye-(S.low||0)+Math.abs(Math.cos(P.bob*.5))*.020*b-.010*b+Math.sin(t*1.35)*.005,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.012*b);
 const h=.0025;cam.rotation.set(P.pitch+Math.sin(t*.9)*h+w(),P.yaw+Math.sin(t*.6)*h+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);if(S.fadeTo!==undefined&&!S.got&&!S.sw){FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.3,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
function common(dt,still){wtick(dt,S.t);peopleTick(still?0:dt,S.t);U.GO.value[0].set(P.x,P.z,1,P.y||0);U.GO.value[1].set(M.x,M.z,M.on?1:-9,M.y);const r=roomAt(P.x,P.z);
 // the small lamp, in your hands or where it stands
 const lf=LOOSE.lflame,q=U.LQ.value[1];if(lf.visible){const f=(.93+.05*Math.sin(S.t*12.7)*Math.sin(S.t*6.1));q.set(lf.position.x,lf.position.y+.22,lf.position.z,.62*f);FLM.value.set(52*f,30*f,12*f);}else q.w=0;
 // what little there is to see a face by, when it is close to yours
 U.LQ.value[2].set(cam.position.x,cam.position.y+.35,cam.position.z,W.ward&&!S.fn?.15*W.candV*W.dimV:0);
 torch.pow=damp(torch.pow,hot&&!hot.any&&!W.ward?9:r===0?19:r===1?19:15,4,dt);if(!S.sw)torch.k=damp(torch.k,torch.on&&S.mode!=='end'?(S.fn?.0:1):0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torch.mode=0;const c=S.f.c;
 hand.userData.tool=-1;hand.userData.carry=c?CW[c]:0;handTick(dt,S.t,!S.got&&!S.sw&&!S.fn&&(torch.on||torch.k>.2||c)&&S.mode!=='end',P.bob*.5,Math.min(1,P.sp/1.7));torchPose(cam.position,cam.quaternion,dt,P.yaw);if(r)U.bC.value.multiplyScalar(1.6);yardTick(dt);snd.ears(cam);
 const e=W.ward?2.1:torch.k>.4?1.35:2.0;S.exp=damp(S.exp,e,2.4,dt);FX.expo=S.exp;FX.sat=.88;U.amb.value=W.ward?.010:r===0?.006:.0065;
 const n=snd.get('night');if(n)n.vol(W.ward?0:r===0?.7:r===6?.25:.07,.6);const h=snd.get('house');if(h)h.vol(W.ward||r===0?0:.5,.6);const w=snd.get('ward');if(w)w.vol(W.ward?.6:0,.5);}
export function render(){draw(S.t);}
export const dbg={get HOT(){return HOT;},setup,caught,step,W,M,A,TUNE,place,take,setDown,swap,read,finGo,openDoor,seats,HE,KI,SI,DI,MEN,get hot(){return hot;}};
