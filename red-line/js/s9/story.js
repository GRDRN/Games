// Stop nine, Don't You Know Me: a sea island at night, a neighbor who can't get home, and the one thing she can hear. Words by Quill
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,LOOSE,scene} from './gfx.js';
import {W,DOOR,SPOT,DRW,put,reset,hgt,wet,surf,tick as wtick} from './world.js';import {OB,OPX,OF,NB,NF,CF,DK,CAB,DESK,PUMP,TUB,LINE,NAIL,OLA,MAIL,TRUCK,CUP,BED,NBED,LAMP,deck,roomAt,onPorch,onWalk} from './place.js';import {yardTick,resetYard} from './yard.js';import {resetMarsh} from './marsh.js';
import {hand,handTick} from './extras.js';import {O,N,peopleTick} from './people.js';import {H,TH,makeHag,hagTick,place,roam,hear,route,goTo,walk as hwalk,tracks,clearPrints} from './hag.js';import {push,gate,ground} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes} from '../ctl.js';import {found} from '../pencil.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
export const TUNE={walk:1.9,run:3.1,eye:1.60,still:14,move:10,back:5.5};
export const S={mode:'off',step:'note',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0};
export const STEPS=['note','porch','bed','cross','cottage','back','wash','oil','nail','morning','truck'];const at=n=>STEPS.indexOf(S.step)>=STEPS.indexOf(n);
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=s?t:0;};
const once=(k,s,t)=>{if(S.f[k])return;S.f[k]=1;say(s,t);},pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o}),tm=s=>2.0+s.length*.052;
const ola=(s,t)=>{const d=t||tm(s);say('\u201c'+s+'\u201d',d);O.talk=Math.min(d-.6,s.length*.055);return d;};
const near=(x,z,r)=>hyp(P.x-x,P.z-z)<r,WAKE={porch:[-9.4,7.15,1.57],shed:[-6.7,-10.95,-1.57]};
const blue=()=>{const r=roomAt(P.x,P.z);return r===1||r===2||r===5||onPorch(P.x,P.z);};
const HUNT={cross:1,back:1};
function goal(){const f=S.f;if(S.mode!=='play'||S.got||S.pp||S.tb)return '';const r=roomAt(P.x,P.z);
 if(S.li)return S.li.w?(BR.h?'':G.touch?'Tap the button to hold your breath':'Press Space to hold your breath'):'';
 if(HUNT[S.step]&&H.vis&&H.near<9&&!blue()&&!BR.h&&S.caught<3&&!S.vs)return G.touch?'Hold your breath and step aside':'Hold your breath with Space, and step aside';
 switch(S.step){
 case'note':return 'Read the red note on the mailbox';
 case'porch':return S.tl?'':'Go up to the porch with the lamp';
 case'bed':return r===2?'Lie down on the bed':'Lie down in Miss Ola\u2019s house, behind the second blue door';
 case'cross':return S.tl?'':r===5?'Cross the water to the rented house':onWalk(P.x,P.z)||P.z<-22?'Cross to the rented house':'The causeway is past the little shed with the blue door';
 case'cottage':return S.vs?(BR.h?'':'Hold your breath'):r!==4?'Go into the rented house':!f.lc?'Light the lamp':!f.pg?'Read the page on his desk':!f.fd?'Go through the drawers':'Take it. Use both hands';
 case'back':return P.z<-11?'Bring it back across the water':'Take it to the pump in Miss Ola\u2019s yard';
 case'wash':return f.tb?((f.wn||0)<8?'Wash the salt out':'Take it out of the tub'):'Put it in the tub';
 case'oil':return 'There is oil on the table by Miss Ola';
 case'nail':return f.hg?'':r===3?'Hang it on the nail':'Hang it back on its nail, in the house next door';
 case'morning':return f.ym?'':'Go outside';
 case'truck':return 'Go back to the truck';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f;if(S.li||S.vs)return null;switch(S.step){case'note':return hAt(0);case'porch':return S.tl?null:[-9.6,OF+1,7.15];case'bed':return hAt(8);case'cross':return S.tl?null:hAt(5);case'cottage':return !f.lc?hAt(13):!f.pg?hAt(14):hAt(15);case'back':return hAt(16);case'wash':return f.tb&&(f.wn||0)<8?hAt(17):hAt(16);
 case'oil':return hAt(18);case'nail':return f.hg?null:hAt(19);case'morning':return f.ym?null:[N.x,(N.y||0)+1.3,N.z];case'truck':return hAt(22);}return null;}
export const under=hgt;
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='boohag'?s:null;};const save=()=>store.set('save',{at:'boohag',step:S.step,f:{...S.f},time:S.time,caught:S.caught});
function step(n){S.step=n;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let mv=0,y0=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10){IN.use=0;closePaper();}});}
const told=()=>store.get('told',null)?.v,NOTE=()=>'<p>It is not his.</p><p>Get the salt out of it before day.</p><p>Don\u2019t let it hear you breathe.</p>'+(told()&&!S.f.t9?'<p>Thank you for before.</p>':'<p style="font-size:.72em;margin-top:26px;font-style:italic">Who was it?</p>'),
tag=(n,s)=>`<p style="font:600 19px/1.4 Georgia,serif;letter-spacing:.04em">No. ${n}.</p><p style="font:19px/1.5 Georgia,serif">${s}</p>`,
LAB={5:tag(12,'Cup, blue glass. From a grave. Nobody was using it.'),4:tag(23,'Broom. Taken from beside a door. Asked what it was for. Was told, \u201cSweeping.\u201d'),3:tag(31,'Song, one verse, from a woman shelling beans. Did not catch her name. Did not ask.'),2:tag(38,'Scraping of blue paint. The family repainted by noon.'),1:tag(40,'Garment? Hide? Found hung on a nail, third house. Very fine. Folds like linen.</p><p style="font:19px/1.5 Georgia,serif">Salted, to keep.</p><p style="font:19px/1.5 Georgia,serif">Name: ____________</p><p style="font:italic 18px/1.5 Georgia,serif">Informants would not say. They laughed, then stopped.')},
PAGE=[['Tues.','Delightful people. They tell one anything, and then one finds that they\u2019ve told one nothing.'],['Thurs.','A stroke of luck. The nail, exactly as described! I left a dollar on the table.'],['Fri.','Poor night. Woke at four and couldn\u2019t move hand or foot. A weight on the chest. Most interesting.'],['Sat.','The same. A light at the door that seemed to breathe. I asked it what it wanted, and it asked me something in return. I made a note.'],['Sun.','Nailed the blinds. The same.'],['Mon.','I\u2019ve not been well. I shall take the morning boat, and send for the crates. It would be a great pity if it were lost. I am very nearly the only person who understands its value.']].map(([d,s])=>`<p><i>${d}</i> ${s}</p>`).join(''),
BACK='<p style="font-size:1.9em;line-height:1.35;text-align:center;margin:34px 6px;break-inside:avoid;column-span:all">Don\u2019t you know me?</p>';
// ---- your own breath: 1 is a full chest
export const BR={a:1,h:0,pt:0,nx:1.5,dn:0,out:0,tip:0};let bb=null;
const brOn=()=>S.mode==='play'&&!S.got&&(at('bed')&&!at('morning'))&&!(S.step==='bed'&&!S.li)&&!S.f.hg;
function letGo(gasp){if(!BR.h)return;BR.h=0;const d=1-BR.a;BR.nx=1.2;if(gasp){snd.play('gasp9',{v:.9});BR.out=2.2;heard(TH.gasp);}else{snd.play('let9',{v:.35+.4*d});heard(d>.35?TH.move:TH.still);}}
function hold(){if(BR.h||BR.out>0||!brOn())return;BR.h=1;BR.pt=0;snd.play('hold9',{v:.6});}
function heard(r){S.nz=S.t;if(S.li)return liHeard();if(S.vs)return vsHeard();if(HUNT[S.step]&&!blue())hear(P.x,P.z,r);}
function breathTick(dt){const on_=brOn(),key=K.Space||K.KeyQ,pr=IN.breath||key&&!BR.key;IN.breath=0;BR.key=key;const dn=bb.classList.contains('dn')||key;
 if(!on_){BR.h=0;BR.a=1;}else{if(pr){if(BR.h)letGo();else hold();BR.fresh=BR.h;}if(dn)BR.pt+=dt;else{if(BR.fresh&&BR.pt>.38&&BR.h)letGo();BR.fresh=0;BR.pt=0;}}
 const mv=P.sp>.35;if(BR.h){BR.a-=dt/(mv?TUNE.move:TUNE.still);if(BR.a<=0){BR.a=0;letGo(1);}}else{BR.a=Math.min(1,BR.a+dt/TUNE.back*(BR.out>0?.6:1));if((BR.nx-=dt)<0){BR.nx=mv?1.75:2.7;if(on_){const c=H.vis?ss(14,3,H.near):0;snd.play('brth9'+(1+Math.floor(rnd(2.99))),{v:(mv?.34:.22)+.25*c,r:mv?1.18:1});heard(mv?(P.run?TH.gasp:TH.move):TH.still);}}}
 BR.out=Math.max(0,BR.out-dt);BR.k=damp(BR.k||0,BR.h?1-BR.a:(1-BR.a)*.35,5,dt);FX.vig=1+BR.k*BR.k*2.6;FX.sat=.96-.30*BR.k;
 bb.classList.toggle('on',on_);bb.classList.toggle('h',!!BR.h);const a=Math.round(BR.a*50)/50;if(BR.sh!==a){BR.sh=a;bb.style.setProperty('--a',a);}const t=G.touch?BR.h?'Let go':'Hold breath':BR.h?'Space: let go':'Space: hold breath';if(BR.tx!==t){BR.tx=t;bb.firstChild.textContent=t;}}
// ---- Miss Ola says a few things, one after another. A press goes on to the next
function tellAll(L,then){S.tl={L,i:-1,t:0,then};}
function tellTick(dt){const T=S.tl;if(!T)return;if((T.t-=dt)<0){T.i++;if(T.i>=T.L.length){S.tl=null;say('');T.then?.();return;}const l=T.L[T.i];T.d=T.t=ola(l)+.35;}}
const L1='You can come up on the porch. That blue isn\u2019t for you.',LA=['I heard you breathing from the road. So did she.','She. Not it. I\u2019ve known her all my life.','Oh, she\u2019s ridden me. Twice. You wake up wrung out like a rag. I put salt down and I told her about herself, and we went on.','That was between neighbors. Then a man came with a notebook.','He was very polite. He wiped his feet. Then he went in her house while she was out and took down what was on the nail.','She can\u2019t go home, so she\u2019s trying every door on this road. And day is coming.','Lie down there a minute. I need to know which way the light is going, and I can\u2019t see it from this chair. Don\u2019t move your head.'],
LB=['There. You see? She isn\u2019t after you. She\u2019s after a place to be.','He\u2019s across the water, in the rented house. My knees won\u2019t do that causeway. Yours will.','Wash it in cold water until it doesn\u2019t taste of salt. Then a little oil, warmed in your hands. Then the nail. The same nail.','And turn your back when she comes in. Everybody is entitled to get dressed.'],
L13='You don\u2019t need that. You need to hurry.',L14=['An old man slept on this porch in October. Took his hat off to me.','He asked did I know anything about red writing. I told him I know not to answer it.'];
// ---- what can be touched
let HOT=[];const door=(k,x,z,y,ok=()=>true)=>({p:[x,y+1.1,z],r:2.1,wide:1,lab:()=>W.d[k].to<.5&&ok()?'Open the door':null,act(){W.d[k].to=1;pl('creak'+(k==='s'?1:2),[x,y+1,z],.6);}});
const lampHot=(i,ok,then)=>({p:LAMP[i],r:2.7,pri:2,wide:1,lab:()=>ok()&&W.lk[i]<.5?'Light the lamp':null,act(){W.lk[i]=1;snd.play('match',{v:.5});after(.5,()=>pl('lamp9',LAMP[i],.6));then?.();}});
const free=()=>!S.tl&&!S.li;
export function build(){makeHag();bb=$('bBr');bb.addEventListener('contextmenu',e=>e.preventDefault());HOT=[
 {p:[.62,2.27,28.45],r:2.6,pri:1,wide:1,lab:()=>'Read the note',act(){paper(NOTE(),'red');if(S.step==='note')S.onRead=()=>{if(told()===0&&!S.f.t9)askStart();else step('porch');};}},
 door('a',OB[1],9.8,OF),door('b',OB[1],4.8,OF),door('p',-12.55,7.5,OF),door('n',NB[0],-1.84,NF,()=>!at('nail')||1),door('c',3.46,-37.2,CF,()=>!S.vs),door('s',-6,-10.92,1.12),
 {any:1,lab:()=>S.tl&&S.tl.i>=0&&S.tl.t<S.tl.d-.5?'Go on':null,act(){S.tl.t=0;}},
 {p:[BED[0],OF+.6,BED[1]],r:2.6,pri:1,wide:1,lab:()=>S.step==='bed'&&free()?'Lie down':null,act(){lieStart();}},
 {p:[OLA[0],OLA[1]+1.05,OLA[2]],r:2.9,wide:1,pri:.5,lab:()=>free()&&!S.car&&S.step==='cross'?!S.f.o13?'Ask who she is':!S.f.o14?'Ask who else slept here':null:null,act(){if(!S.f.o13){S.f.o13=1;ola(L13);}else{S.f.o14=1;tellAll([...L14]);}}},
 {p:[OPX-.10,OF+.70,8.75],r:2.0,pri:.2,wide:1,lab:()=>onPorch(P.x,P.z)&&at('cross')&&free()&&!S.car?'Feel under the rail':null,act(){const f=found();f.boohag=1;store.set('pencil',f);S.pk={x:OPX-.12,y:OF+.72,z:8.75,t:1.6,dy:.95,u:0};P.lock=1;after(1.3,()=>paper('<p style="font:600 24px/1.5 Georgia,serif;letter-spacing:.12em;color:#3a2a18;text-shadow:0 1px 0 #efe2bd">OCT 24.<br>SLEPT SAFE HERE.<br>SHE SAID DONT ANSWER IT.<br>P.</p>',''));}},
 lampHot(4,()=>at('cross')&&!at('morning')),lampHot(2,()=>!at('morning')&&!S.f.hg),lampHot(3,()=>S.step==='cottage'&&!S.vs,()=>{S.f.lc=1;save();}),
 {p:[1.05,CF+.8,-37.62],r:2.3,pri:1,wide:1,lab:()=>S.step==='cottage'&&S.f.lc&&!S.vs&&!S.pg?'Read the page':null,act(){paper(PAGE,'pen');S.onRead=()=>{S.pg=.01;put('pageb',[1.05,2.234,-37.62],.18,-Math.PI/2);LOOSE.page.visible=false;S.onRead=null;after(.35,()=>{paper(BACK,'pen');S.onRead=()=>{S.f.pg=1;S.pg=0;save();};});};}},
 {p:[CAB[0],CF+.72,CAB[1]+.35],r:2.3,pri:1,wide:1,lab:()=>{const f=S.f;if(S.step!=='cottage'||!f.pg||S.vs||S.dq)return null;const n=f.dn||0;return n===0?'Open the top drawer':n<4?'Open the next drawer':!f.vd?null:!f.fd?'Open the last drawer':'Take it with both hands';},act(){drawerAct();}},
 {p:[TUB[0],ground(...TUB)+.55,TUB[1]],r:2.6,pri:1,wide:1,lab:()=>S.step==='wash'&&!S.wa?(!S.f.tb?'Put it in the tub':(S.f.wn||0)>=8?'Take it out':null):null,act(){if(!S.f.tb){S.f.tb=1;S.car=0;put('skinw',[TUB[0],ground(...TUB)+.50,TUB[1]],.3);LOOSE.skin.visible=false;snd.play('wash9',{v:.7});save();}else{S.car=1;LOOSE.skinw.visible=false;LOOSE.skin.visible=true;snd.play('skin9',{v:.7});step('oil');}}},
 {p:[PUMP[0]+.1,2.0,PUMP[1]],r:2.9,pri:1.6,wide:1,lab:()=>S.step==='wash'&&S.f.tb&&(S.f.wn||0)<8&&!S.wa?'Pump':null,act(){S.wa=.01;S.f.wn=(S.f.wn||0)+1;pl('pump9',[PUMP[0],2,PUMP[1]],.8,{ref:2.5,r:rnd(.94,1.05)});const n=S.f.wn;after(.9,()=>pl('wash9',[TUB[0],1.9,TUB[1]],.6,{r:rnd(.9,1.1)}));if(n===2)after(1.2,()=>say('The first water comes away white.',4.6));if(n===4)comes();if(n===6)after(1,()=>say('Let her come. You aren\u2019t finished.',4.6));if(n===8)after(1.6,()=>say('The water comes away clear.',4));save();}},
 {p:[-10.62,2.34,8.28],r:2.5,pri:1,wide:1,lab:()=>S.step==='oil'&&!S.oi?'Rub in a little oil':null,act(){S.oi=.01;P.lock=1;P.vx=P.vz=0;snd.play('oil9',{v:.8});after(1.9,()=>say('It softens. It is warm by itself now.',5));after(3.4,()=>{S.oi=0;P.lock=0;step('nail');toNail();});}},
 {p:[NAIL[0],NAIL[1]-.35,NAIL[2]],r:2.7,pri:2,wide:1,lab:()=>S.step==='nail'&&!S.f.hg?'Hang it on the nail':null,act(){nailStart();}},
 {any:1,lab:()=>S.tb?.ask?'Turn your back':null,act(){S.tb.ask=0;S.tb.u=.01;say('');}},
 {any:1,lab:()=>S.mo?.ask?'Yes, ma\u2019am':null,act(){S.mo.ask=0;S.mo.a=.01;say('');}},
 {p:[TRUCK[0]-.9,1.6,TRUCK[1]-.2],r:3.0,wide:1,pri:1,lab:()=>S.step==='truck'?'Get in the truck':null,act(){board();}}];
 for(const b of $('rad').children)b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();answer(+b.dataset.k);});}
// ---- the foot of the note: the same question as before
let was='';function askStart(){S.pp={t:0};P.lock=1;say('\u201cWho was it?\u201d',60);const b=$('rad').querySelector('.big');was=b.textContent;b.textContent='Fold the note';$('rad').classList.toggle('key',!G.touch);after(.5,()=>{$('rad').hidden=false;S.pp.o=1;});}
export function answer(k){const p=S.pp;if(!p||!p.o)return;S.pp=null;P.lock=0;$('rad').hidden=true;$('rad').querySelector('.big').textContent=was;say('');snd.play('paper',{v:.4,r:1.2});if(k){S.f.t9=1;store.set('told',{v:1,d:Date.now()});}step('porch');}
function askTick(){const p=S.pp;if(!p?.o)return;if(K.Digit1)answer(1);else if(K.Digit2)answer(2);else if(K.Digit3)answer(3);else if(K.Digit4||IN.use){IN.use=0;answer(0);}}
// ---- the porch
function porchTick(){const f=S.f;if(S.step==='porch'){if(!f.p1&&near(-7.6,7.15,7)){f.p1=1;ola(L1);}if(f.p1&&!f.p2&&onPorch(P.x,P.z)&&near(OLA[0],OLA[2],3.4)&&S.sayT<=.6){f.p2=1;tellAll([...LA],()=>{step('bed');W.d.b.to=1;pl('creak1',[OB[1],2.6,4.8],.4);});}}
 if(!f.bd&&at('bed')&&onPorch(P.x,P.z)&&P.z<6.4&&free())once('bd','The paint is fresh. It has been fresh for a hundred years.',5);}
// ---- lying down
const PIL=[-14.42,OF+.80,4.12],FOOT=[-7.12,5.62];
function lieStart(){S.li={t:0,w:0,n:0,ok:0};P.lock=1;P.vx=P.vz=0;snd.play('bed9',{v:.7});torch.on=false;W.d.b.to=1;S.lf=cam.fov;}
function liHeard(){const l=S.li;if(!l.w||l.ok||l.c||l.t<l.w+4.2)return;l.c=.01;l.n++;l.hd=0;say('She heard that.',3.4);H.stay=0;H.glow=1.5;}
function lieTick(dt){const l=S.li;if(!l)return;l.t+=dt;const t=l.t;l.k=damp(l.k||0,l.up?0:1,l.up?2.6:2.2,dt);cam.fov=S.lf*(1-.40*l.k*l.k);cam.updateProjectionMatrix();
 const dx=-11-PIL[0],dz=5.02-PIL[2];P.yaw+=Math.atan2(Math.sin(Math.atan2(-dx,-dz)-P.yaw),Math.cos(Math.atan2(-dx,-dz)-P.yaw))*(1-Math.exp(-2.2*dt));if(!l.up)P.pitch=damp(P.pitch,-.02,2,dt);
 if(t>2.2&&!l.a){l.a=1;say('You can see the door, the ceiling and the quilt.',4.6);W.lk[1]=.22;}
 if(t>5.5&&!l.b){l.b=1;place('free',-1.5,-1.0,0);H.way=[[-4.5,1.6],FOOT];H.glow=1;}
 if(H.m==='free'&&l.b){if(!l.w&&t>9.5){l.w=t;l.hd=0;ola('Now hold your breath.',5);}
  if(!l.gone){const d=hwalk(dt,l.c?.5:.85);if(!H.way.length){H.look=cam.position;const a=Math.PI;H.yaw+=clamp(Math.atan2(Math.sin(a-H.yaw),Math.cos(a-H.yaw)),-1.5*dt,1.5*dt);if(BR.h||l.ok){l.hd=(l.hd||0)+dt;}else if(!l.c)l.hd=0;if(l.hd>1.2&&!S.f.op)once('op','It opens. It shuts. It opens.',4);
    if(l.hd>(l.n>1?3.6:5.6)&&!l.ok){l.ok=1;l.gone=.01;H.look=null;H.glow=1;H.way=[[-5,1.4],[-2,-2.5],[5,-1]];}}
   if(l.c){l.c+=dt;H.reach=damp(H.reach||0,.8,2,dt);if(BR.h&&l.c>1.8){l.c=0;H.glow=1;H.reach=0;}if(l.c>7){l.c=0;H.glow=1;H.reach=0;}}}
  else{l.gone+=dt;H.reach=0;hwalk(dt,.95);if(l.gone>3.4&&!l.up){l.up=1;W.lk[1]=1;P.x=-13.1;P.z=5.0;P.y=OF;snd.play('bed9',{v:.4,r:1.2});BR.h&&letGo();}
   if(l.up&&l.gone>5){S.li=null;P.lock=0;H.glow=1;cam.fov=S.lf;cam.updateProjectionMatrix();place('off');step('cross');torch.on=true;after(.2,()=>tellAll([...LB],()=>{S.f.lb=1;save();}));}}}}
const PAT=[[1.5,1.5],[-4.4,4.5],[-3.2,-4],[-1.2,-9.2],[2.5,-5],[5.2,4]];
const roamYard=()=>roam(PAT,5.4,-4.5,2.4);function trailPrints(){tracks([[-1.1,-13.2,-1.1,-21.4],[-.4,-22.3,3.2,-22.3]]);}
// ---- the rented house: his drawers, and somebody at the door
function drawerAct(){const f=S.f,n=f.dn||0;if(n<4){const k=5-n;W.dr[k]=1;S.dq=.01;pl('drawer9',[CAB[0],CF+.7,CAB[1]],.8);if(n>0)W.dr[k+1]=.0;after(.95,()=>{paper(LAB[k],'');S.onRead=()=>{S.dq=0;f.dn=n+1;save();if(n===0)say('All of it labeled. None of it his.',4.6);if(f.dn===4)vsStart();};});return;}
 if(!f.fd){W.dr[2]=0;W.dr[1]=1;S.dq=.01;pl('drawer9',[CAB[0],CF+.4,CAB[1]],.8);after(1.0,()=>{paper(LAB[1],'');S.onRead=()=>{S.dq=0;f.fd=1;save();};});return;}
 S.car=1;S.ck=0;S.cf=LOOSE.skin.position.clone();LOOSE.tag.visible=false;torch.on=false;snd.play('skin9',{v:.8});say('It is folded. It is lighter than you expected.',5.2);W.wl=.70;tracks([[3.7,-24,3.7,-33.8]]);step('back');W.d.c.to=1;roam(PATB,-1.1,-13,1.6);}
const PATB=[[-1.1,-20.5],[3.7,-22.6],[3.7,-30.5],[-3.5,-27],[-5,-17],[1.5,-15]];
function vsStart(){S.vs={t:0,m:0,hs:0};place('free',3.7,-27.5,Math.PI/2);H.way=[[3.5,-34.2],[3.46,-36.4],[3.46,-38.3]];H.glow=.8;W.lk[3]=.16;pl('lamp9',LAMP[3],.5,{r:.7});after(.8,()=>say('The lamp has gone down.',3));W.d.c.k=1.2;}
function vsHeard(){const v=S.vs;if(v.m>=1&&v.m<4&&hyp(P.x-H.x,P.z-H.z)<7&&!v.sk){v.sk=.01;v.q=0;H.way=[];say('She heard that.',3);H.glow=1.4;}}
function vsTick(dt){const v=S.vs;if(!v)return;v.t+=dt;if(v.m===0){hwalk(dt,1.35);if(H.z<-33.2&&!v.a){v.a=1;W.d.c.to=1;pl('creak1',[3.46,2.6,-37.2],.7);}if(H.z<-35.6){v.m=1;say('Hold your breath.',4);}}
 else if(v.sk){v.sk+=dt;H.look=cam.position;goTo(P.x,P.z,.75,dt);H.reach=damp(H.reach||0,.7,2,dt);if(BR.h)v.q=(v.q||0)+dt;else v.q=0;if(v.q>1.7){v.sk=0;H.glow=.8;H.reach=0;H.way=v.m===1?[[3.46,-38.3]]:v.m===2?[]:[[3.46,-36],[3.6,-33.5],[2,-27],[-1.1,-17]];}}
 else if(v.m===1){hwalk(dt,.95);if(!H.way.length){v.m=2;v.hs=0;}}
 else if(v.m===2){v.hs+=dt;H.look=cam.position;H.yaw+=clamp(Math.atan2(Math.sin(Math.atan2(-(P.z-H.z),P.x-H.x)-H.yaw),Math.cos(Math.atan2(-(P.z-H.z),P.x-H.x)-H.yaw)),-.7*dt,.7*dt);if(v.hs>2.8){v.m=3;H.look=null;H.way=[[3.46,-36],[3.6,-33.5],[2,-27],[-1.1,-17]];}}
 else if(v.m===3){hwalk(dt,1.05);if(H.z>-33.4){v.m=4;S.vs=null;H.glow=1;S.f.vd=1;W.lk[3]=1;W.d.c.k=3;place('off');save();}}
 if(v.m>=1&&!S.f.wm&&BR.h&&H.near<2.7)once('wm','Warm, like standing near a stove.',4.2);}
// ---- the pump: she comes over the marsh while you work
function comes(){place('free',-4,-19,1.4);H.way=[[1.4,-9],[3.6,-2.2]];H.glow=1.1;W.wl=.55;}
function standNear(dt){if(H.m!=='free'||S.li||S.vs||S.tb)return;if(S.step==='wash'||S.step==='oil'||S.step==='nail'){hwalk(dt,S.step==='wash'?.85:1.15);H.look=!H.way.length?cam.position:null;if(!H.way.length){const a=Math.atan2(-(P.z-H.z),P.x-H.x);H.yaw+=clamp(Math.atan2(Math.sin(a-H.yaw),Math.cos(a-H.yaw)),-1.2*dt,1.2*dt);}
  if(S.step==='oil'&&!S.f.fo){S.f.fo=1;H.way=route(H.x,H.z,-6.4,9.2);}}}
function toNail(){H.way=route(H.x,H.z,5.6,1.6);}
// ---- the nail
function nailStart(){S.f.hg=1;S.car=0;S.tb={t:0};P.lock=1;P.vx=P.vz=0;LOOSE.skin.visible=false;put('skinh',[NAIL[0],NAIL[1]+.0,NAIL[2]+.02]);snd.play('skin9',{v:.9});say('');BR.h=0;W.d.n.to=1;W.lk[2]=.035;place('free',7.0,-1.84,0);H.way=[[9.0,-1.84],[10.75,-1.84]];H.glow=1.1;snd.stop('dread',2);}
function nailTick(dt){const b=S.tb;if(!b)return;b.t+=dt;const t=b.t;
 if(!b.u){// stand clear of the nail and look at the door
  const gx=12.9,gz=-.9;P.x+=(gx-P.x)*(1-Math.exp(-1.6*dt));P.z+=(gz-P.z)*(1-Math.exp(-1.6*dt));lookAt(H.x+.1,H.y+1.35,H.z,2.4,dt);hwalk(dt,.95);H.look=cam.position;if(t>1.2&&!b.a){b.a=1;say('The lamp has gone down, and the room is red.',4.2);}if((!H.way.length||t>7)&&t>5.2&&!b.q){b.q=1;say('\u201cDon\u2019t you know me?\u201d',60);after(1.4,()=>{if(S.tb&&!S.tb.u)S.tb.ask=1;});}if(b.q&&t>24&&!b.u){b.ask=0;b.u=.01;say('');}return;}
 b.u+=dt;const u=b.u,y0=Math.PI;H.look=null;const off=Math.atan2(Math.sin(P.yaw-y0),Math.cos(P.yaw-y0));
 if(u<1.8){P.yaw-=off*(1-Math.exp(-3.4*dt));P.pitch=damp(P.pitch,-.04,3,dt);}else{if(P.lock&&!b.fr){b.fr=1;P.lock=0;b.hold=1;}if(Math.abs(off)>.95&&!b.sw){b.sw=1;say('Miss Ola told you not to.',4);}if(b.sw){P.lock=1;P.yaw-=off*(1-Math.exp(-3*dt));if(Math.abs(off)<.12){b.sw=0;P.lock=0;}}}
 if(u>1.6){if(!H.way.length&&!b.w){b.w=1;H.way=[[11.6,-2.4],[12.1,-3.7]];}hwalk(dt,.8);}
 if(u>6.2&&!b.c){b.c=1;snd.play('skin9',{v:.9,r:.8,at:[12.1,2.6,-4.2]});snd.play('cloth',{v:.7,at:[12.1,2.4,-4.2]});say('Cloth.',2.8);LOOSE.skinh.visible=false;}
 if(u>7.6)H.glow=damp(H.glow??1,0,.9,dt);if(u>9.4&&!b.d){b.d=1;pl('hag9out',[12.3,2.7,-3.9],1,{r:.8});say('A long breath out.',3.2);H.vis=false;}
 if(u>13&&!b.e){b.e=1;pl('bed9',[NBED[0],2,NBED[1]],1);say('Then a bed, taking somebody\u2019s weight.',4.4);}
 if(u>17.4)S.fadeTo=1;if(u>20.6){S.tb=null;morning();}}
// ---- day
function hangN(){const LY=ground(10.1,6.8)+1.84;Object.assign(N,{vis:true,x:9.45,z:5.6,yaw:0,sp:0,up:1,laugh:0,look:null});N.y=hgt(N.x,N.z);N.hl.set(10.06,LY-.03,5.15);N.hr.set(10.06,LY-.03,6.05);put('sheet',[LINE[0],LY,5.6]);put('basket',[9.2,hgt(9.2,6.5),6.5],.4);}
function morning(){S.f.hg=1;S.car=0;P.lock=0;W.day=1;W.dayV=.9;W.wl=W.wlV=.05;W.lk=[0,0,0,0,0,0];W.lkV=[0,0,0,0,0,0];place('off');H.vis=false;H.k=0;H.glow=1;clearPrints();LOOSE.skinh.visible=LOOSE.skin.visible=LOOSE.skinw.visible=false;W.d.n.v=W.d.n.to=1;P.x=12.0;P.z=-1.7;P.y=NF;P.yaw=-.95;P.pitch=-.22;torch.on=false;S.mo={t:0};hangN();resetYard();resetMarsh();snd.stop('night',2);snd.stop('dread',1);snd.play('dawn9',{loop:true,id:'dawn',v:.7,fade:4});S.fadeTo=0;step('morning');after(1.8,()=>say('The bed has been slept in.',4.8));}
function mornTick(dt){const m=S.mo;if(!m||S.step!=='morning')return;m.t+=dt;const d=hyp(P.x-N.x,P.z-N.z);
 if(!m.h&&m.t>6&&d<12){m.h=1;pl('hum9',[N.x,N.y+1.5,N.z],.7,{ref:3});}if(!m.s&&roomAt(P.x,P.z)!==3&&P.z>-1.5&&m.t>4){m.s=1;say('A woman is hanging out a white sheet.',4.6);pl('sheet9',[10.1,2.5,5.6],.7);}
 if(!m.k&&d<3.0){m.k=1;m.w=0;}if(m.k&&!m.a){m.w+=dt;N.up=0;N.look=cam.position;const a=Math.atan2(-(P.z-N.z),P.x-N.x);N.yaw+=clamp(Math.atan2(Math.sin(a-N.yaw),Math.cos(a-N.yaw)),-1.6*dt,1.6*dt);if(m.w>1.3&&!m.q){m.q=1;N.talk=1.6;say('\u201cDid you sleep all right?\u201d',60);after(1.2,()=>{if(S.mo&&!S.mo.a)S.mo.ask=1;});}}
 if(m.a){m.a+=dt;S.f.ym=1;if(m.a>.8&&!m.l){m.l=1;N.laugh=1;say('She laughs, and goes back to her washing.',5);}if(m.a>3){N.laugh=damp(N.laugh,0,3,dt);N.look=null;N.yaw+=clamp(-Math.atan2(Math.sin(N.yaw),Math.cos(N.yaw)),-1.2*dt,1.2*dt);N.up=1;}if(m.a>3.6&&S.step==='morning')step('truck');}}
function truckTick_(){if(S.step==='truck'&&!S.f.o15&&S.sayT<=0&&(near(OLA[0],OLA[2],14.5)||P.z>14)){S.f.o15=1;ola('That\u2019s done, then. You did it right.',5.5);}if(S.step==='truck'&&N.laugh>0)N.laugh=Math.max(0,N.laugh-.01);}
// ---- the end: what he took has gone home too
function board(){S.mode='end';P.lock=2;S.en={t:0};S.fadeTo=1;pl('door',[2.6,1.4,32],.6);say('');}
const SHOT=[[[3.5,CF+1.45,-38.9],[CAB[0]+.05,CF+.55,CAB[1]]],[[-9.75,2.30,-36.15],[CUP[0]+.2,1.15,CUP[2]]]];
function endTick(dt){const e=S.en;e.t+=dt;const t=e.t;if(t>1.7&&!e.a){e.a=1;snd.play('engine',{loop:true,id:'eng',v:.14,fade:1});for(let k=0;k<6;k++){W.dr[k]=W.drV[k]=k===0?0:.35+.12*((k*7)%5);for(const o of LOOSE['dw'+k].children)if(/print|straw|woven|plain/.test(o.userData.m)||k===2&&o.position.y>.005)o.visible=false;}LOOSE.page.visible=LOOSE.pageb.visible=LOOSE.skin.visible=LOOSE.tag.visible=false;put('cup',[CUP[0],ground(CUP[0],CUP[2])+.09,CUP[2]],.5);W.d.c.v=W.d.c.to=1;N.vis=false;e.f=cam.fov;e.s=0;S.fadeTo=0;resetYard();resetMarsh();}
 if(t>6.6&&!e.b){e.b=1;S.fadeTo=1;}if(t>8.2&&!e.c){e.c=1;e.s=1;S.fadeTo=0;resetYard();resetMarsh();}
 if(e.s!==undefined){const[p,q]=SHOT[e.s],k=e.s?ss(8.2,15,t):ss(1.7,8,t);P.x=p[0]+(e.s?-.35:.18)*k;P.z=p[2]-(e.s?.35:.25)*k;P.y=p[1]-TUNE.eye;P.yaw=Math.atan2(-(q[0]-P.x),-(q[2]-P.z));P.pitch=Math.atan2(q[1]-p[1],hyp(q[0]-P.x,q[2]-P.z));cam.fov=e.f*(e.s?.80-.12*k:.9);cam.updateProjectionMatrix();}
 if(t>14.2&&!e.n){e.n=1;paper(told()?'<p>Good. That is nine.</p><p>Thank you.</p>':'<p>That is nine.</p><p>You are very quiet.</p>','red');}if(t>15)S.fadeTo=1;if(t>18){cam.fov=e.f;cam.updateProjectionMatrix();S.mode='off';store.set('save',null);snd.stopAll(3);FX.vig=1;on.end(S.time,S.caught);}}
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null;if(S.reading||S.mode!=='play'||S.got||S.pp||S.pk)return;cam.getWorldDirection(fwd);const ins=roomAt(P.x,P.z);for(const h of HOT){if((P.lock||S.tb||S.dq)&&!h.any)continue;if(h.any){const l=h.lab();if(l){any=h;h.L=l;}continue;}const p=h.p;to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.4)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.70:lerp(.95,.84,clamp(1.25-d*.55))))continue;const l=h.lab();if(!l)continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(any)hot=any;}
function lookAt(x,y,z,k,dt){const yw=Math.atan2(-(x-P.x),-(z-P.z)),d=hyp(x-P.x,z-P.z);P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-k*dt));P.pitch=damp(P.pitch,Math.atan2(y-((P.y||0)+TUNE.eye-(S.low||0)),d),k,dt);}
function peekTick(dt){const k=S.pk;S.low=damp(S.low||0,k?k.dy:0,3,dt);if(!k)return;k.u+=dt;lookAt(k.x,k.y,k.z,3,dt);if(k.u>k.t&&!S.reading){S.pk=null;P.lock=0;}}
const shade=(o,v)=>o.traverse(q=>{const u=q.material?.uniforms?.shade;if(u)u.value=v;});
// ---- what you carry: folded, on both hands
const bq=new THREE.Quaternion(),be=new THREE.Euler(),hv=V(),hw=V();
function carryTick(dt){const o=LOOSE.skin;shade(o,roomAt(P.x,P.z)?.12:1);if(!S.car){S.ck=0;U.heldF.value.w=0;if(S.step==='cottage'){o.position.z=CAB[1]+.09+.40*W.drV[1];LOOSE.tag.position.z=CAB[1]+.13+.40*W.drV[1];}return;}if(S.mode!=='play'){o.visible=false;return;}S.ck=damp(S.ck||0,S.got?0:1,3,dt);o.visible=true;const sw=Math.sin(P.bob*.5)*.010*Math.min(1,P.sp/1.7);hv.set(sw,-.335-.02*Math.sin(S.t*1.4)*.3+(S.oi?.05:0)+Math.abs(sw)*.6,cam.aspect<.8?-.60:-.54).applyQuaternion(cam.quaternion).add(cam.position);be.set(P.pitch*.55+.12,P.yaw,sw*2,'YXZ');bq.setFromEuler(be);U.heldF.value.set(hv.x,hv.y+.05,hv.z,.10);if(S.cf)hv.lerpVectors(S.cf,hw.copy(hv),S.ck>.96?1:S.ck);if(S.ck>.96)S.cf=null;o.position.copy(hv);o.quaternion.copy(bq);}
// ---- the state of things at any point in the night
export function setup(n,f){const i=STEPS.indexOf(n);S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=S.li=S.vs=S.tb=S.mo=S.en=S.pp=S.pk=S.tl=S.cf=null;S.low=S.car=S.dq=S.pg=S.wa=S.oi=S.hh=0;$('paper').hidden=true;$('rad').hidden=true;P.lock=0;P.vx=P.vz=P.sp=0;reset();clearPrints();place('off');H.k=0;H.glow=1;H.reach=0;H.look=null;H.lit=undefined;H.slow=Math.min(.75,.28*S.caught);Object.assign(N,{vis:false,laugh:0,look:null,up:0});Object.assign(BR,{a:1,h:0,nx:1.5,out:0,k:0});for(const k of['dawn','eng','night'])snd.stop(k,.2);for(let k=0;k<6;k++)for(const o of LOOSE['dw'+k].children)o.visible=true;LOOSE.skin.traverse(o=>o.userData.nosh=1);
 put('skin',[CAB[0],CF+.12+.165+.0825-.055,CAB[1]+.09]);put('tag',[CAB[0]-.02,CF+.12+.165+.0825+.033,CAB[1]+.12],.2,-Math.PI/2);
 if(i>1)f.p1=f.p2=1;if(i>2)f.op=1;if(i<4)f.lc=f.pg=f.fd=f.vd=f.dn=0;if(i<6)f.tb=f.wn=f.fo=0;if(i<8)f.hg=0;if(i<9)f.ym=0;if(i===8)f.hg=0;
 if(i>=2)W.d.b.v=W.d.b.to=1;if(i>3){W.d.c.v=W.d.c.to=i===4?0:1;W.wl=W.wlV=.50;}if(i===3)W.wl=W.wlV=.50;if(i>4)W.lk[3]=1;if(i===4){if(f.lc)W.lk[3]=1;if(f.dn===4&&!f.vd)f.vd=1;W.d.c.v=W.d.c.to=1;}if(i===5)W.wl=W.wlV=.70;if(i>5)W.wl=W.wlV=.55;if(i>4&&i<9){LOOSE.tag.visible=false;S.car=1;W.dr[1]=W.drV[1]=1;}W.lkV=[...W.lk];Object.assign(FX,{ca:0,red:0,shake:0,flash:0,sat:.96,vig:1});
 const q={note:[1.7,30.6,.35],porch:[1.5,28.6,.6],bed:[-9.6,7.6,1.0],cross:[-9.6,7.0,1.0],cottage:[3.6,-38.2,-.4],back:[4.9,-40.4,2.9],wash:[1.9,4.4,.1],oil:[1.9,4.4,1.2],nail:[-9.6,7.4,1.0],morning:[12,-1.7,-.95],truck:[8.2,6.5,2.6]}[n];for(let k=0;k<6;k++)shade(LOOSE['dw'+k],.15);for(const k of['skinh','page','pageb','tag'])shade(LOOSE[k],.12);P.x=q[0];P.z=q[1];P.yaw=q[2];P.pitch=0;P.y=hgt(P.x,P.z);S.wk='porch';torch.on=i>0&&i<5;torch.k=0;
 if(n==='cross'){if(!f.lb)tellAll([...LB],()=>{S.f.lb=1;save();});}if(n==='back')roam(PATB,-1.1,-13,1.6);if(n==='wash'){if(f.tb){S.car=0;put('skinw',[TUB[0],ground(...TUB)+.50,TUB[1]],.3);LOOSE.skin.visible=false;}if((f.wn||0)>=4)place('free',3.6,-2.2,0);}if(n==='oil')place('free',3.6,-2.2,0),f.fo=0;if(n==='nail')place('free',-6.4,9.2,0),toNail();
 if(n==='morning')morning();if(n==='truck'){W.day=W.dayV=1;W.wl=W.wlV=.05;W.lk=[0,0,0,0,0,0];W.lkV=[...W.lk];W.d.n.v=W.d.n.to=1;hangN();snd.play('dawn9',{loop:true,id:'dawn',v:.7,fade:2});}
 S.dangL=S.dangR=0;edges();resetYard();resetMarsh();}
function ambience(){if(!at('morning'))snd.play('marsh9',{loop:true,id:'night',v:.8,fade:2});snd.play('drone',{loop:true,id:'drone',v:.18,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});}
export function start(cont){S.mode='play';const s=cont&&saved();if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('note',{});after(.6,()=>pl('door',[3,1.4,32],.6));after(2.0,()=>say('Sand, oyster shell, and moss down to the roof of the truck.',5.6));}ambience();FX.fade=1;S.fadeTo=0;}
// ---- caught: a weight, three seconds of it, and any press ends it
function caught(){if(S.got||S.mode!=='play')return;S.got={t:0,y:P.yaw};S.caught++;H.slow=Math.min(.75,.28*S.caught);P.lock=2;S.q=[];S.tl=null;BR.h=0;say('');snd.play('ride9',{v:.8});IN.use=0;}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const u=g.t;if(!g.b){S.low=damp(S.low||0,1.28,4,dt);P.pitch=damp(P.pitch,.95,3.2,dt);FX.vig=1+2.4*ss(0,1.2,u);FX.sat=.6;H.look=cam.position;H.m='free';H.sp=0;const d=hyp(H.x-P.x,H.z-P.z);if(d>.55)goTo(P.x,P.z,.7,dt);if(u>.7&&(IN.use||IN.breath)||u>3){IN.use=IN.breath=0;g.b=u;}if(u>2.2)FX.fade=Math.max(FX.fade,ss(2.2,3,u));return;}
 FX.fade=damp(FX.fade,1,8,dt);if(u-g.b>.7){const v=!!S.vs,back=S.step!=='cross',w=WAKE[back||P.z<-22?'shed':'porch'];S.got=null;S.vs=null;P.lock=0;S.low=0;P.x=w[0];P.z=w[1];P.yaw=w[2];P.y=hgt(P.x,P.z);P.vx=P.vz=0;P.pitch=0;BR.a=1;W.d.s.to=1;H.reach=0;H.look=null;H.glow=1;W.d.c.k=3;if(S.step==='cottage'){W.lk[3]=1;S.f.dn=3;W.dr[2]=0;place('off');}else if(S.step==='back')roam(PATB,3.7,-30,1.6);else roam(PAT,6,-3,2.4);FX.fade=1;S.fadeTo=0;torch.on=!S.car;resetYard();resetMarsh();save();after(.6,()=>say(S.caught>1?'Hold your breath before the light opens. Get behind blue.':'There\u2019s a weight on your chest, and you can\u2019t turn your head. Then it\u2019s gone, and the door is blue.',6.5));}}
const edges=()=>{$('eL').style.opacity=S.dangL||0;$('eR').style.opacity=S.dangR||0;};
function sides(dt){let l=0,r=0;const d=H.vis&&!S.got&&(HUNT[S.step]||S.vs)&&!blue();if(d){const dx=H.x-P.x,dz=H.z-P.z,q=hyp(dx,dz),k=ss(10,2.4,q)*(H.heard||S.vs?.6:.32),s=Math.sin(Math.atan2(-dx,-dz)-P.yaw);l=k*clamp(.42+s);r=k*clamp(.42-s);}S.near=damp(S.near||0,d?ss(10,2,H.near):0,5,dt);S.dangL=damp(S.dangL||0,l,7,dt);S.dangR=damp(S.dangR||0,r,7,dt);edges();if((S.near>.2||BR.h&&BR.a<.45)&&(S.beatT=(S.beatT||0)-dt)<0){const k=Math.max(S.near,BR.h?1-BR.a:0);S.beatT=lerp(1,.5,k);snd.beat(.5*k);}const q=snd.get('dread');if(q)q.vol(d?.10+.35*S.near:0,.9);}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use)closePaper();IN.use=IN.light=IN.breath=0;P.vx=P.vz=P.sp=0;P.turn=0;if(S.mode==='end')endTick(0);cam0(dt);common(dt,1);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.mode==='end'){for(const k of['prompt','dot','bUse'])$(k).classList.remove('on');bb.classList.remove('on');$('obj').textContent='';endTick(dt);P.sp=0;cam0(dt);common(dt);return;}
 walk(dt);pick();$('dot').classList.toggle('on',!!hot&&!hot.any);const L=hot?hot.L:'';$('prompt').classList.toggle('on',!!L);if($('prompt').textContent!==L&&L)$('prompt').textContent=L;if($('useT').textContent!==L)$('useT').textContent=L;$('bUse').classList.toggle('on',!!L);const o=goal();if($('obj').textContent!==o)$('obj').textContent=o;
 askTick();if(IN.use&&!S.got&&!S.pp){IN.use=0;hot?.act();}if(IN.light){IN.light=0;if(P.lock!==2){if(S.car)say('Use both hands.',2.4);else{torch.on=!torch.on;snd.play('click',{v:.5});}}}$('bLight').classList.toggle('lit',torch.on);
 if(!S.got){breathTick(dt);tellTick(dt);porchTick();lieTick(dt);vsTick(dt);standNear(dt);nailTick(dt);mornTick(dt);truckTick_();peekTick(dt);
  if(S.wa){S.wa+=dt;const a=Math.sin(Math.min(1,S.wa/1.15)*Math.PI);LOOSE.handle.rotation.z=.62*a;if(S.wa>1.15){S.wa=0;LOOSE.handle.rotation.z=0;}}
  const r=roomAt(P.x,P.z);if(S.step==='cross'){if(!H.vis&&!S.li&&(!S.tl||!blue())){roamYard();trailPrints();}if(S.tl);else if(onWalk(P.x,P.z)&&P.z<-12.6)once('pr','Wet, on dry boards. They steam a little.',4.6);if(onWalk(P.x,P.z)&&P.z<-23.4&&!S.tl)once('wt','The water is at the boards.',4.4);if(r===4){step('cottage');place('off');torch.on=true;after(.6,()=>say('Every blind is nailed shut from the inside.',4.8));}}
  if(r===3&&!at('morning')&&S.sayT<=0)once('nh','Everything is put away. There is one nail, and a clean place on the wall under it.',6);
  if(S.step==='back'){if(onWalk(P.x,P.z)&&P.z>-33.6)once('uw','The causeway is under. You can still feel the boards.',5);if(near(PUMP[0],PUMP[1],6.5)){step('wash');place('off');}}
  if(!blue()&&H.vis&&!P.lock&&H.near<TH.catch&&!BR.h&&(HUNT[S.step]||S.vs)&&S.t-(S.nz||-9)<1.4)caught();if(HUNT[S.step]&&!S.f.wm&&BR.h&&H.vis&&H.near<2.1)once('wm','Warm, like standing near a stove.',4.2);}
 gotTick(dt);sides(dt);cam0(dt);common(dt);}
function walk(dt){let[mx,mz,run]=axes();S.ax=[mx,mz];if(P.lock||S.tb)mx=mz=0;P.run=run&&!P.lock&&!S.car;const w=wet(P.x,P.z)>.10&&!deck(P.x,P.z),l=hyp(mx,mz),sp=(P.run?TUNE.run:S.car?1.7:TUNE.walk)*(w?.55:wet(P.x,P.z)>.03?.82:1)*(K.KeyC||K.ControlLeft?.45:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;
 for(const[q,r]of[[O,.62],[N,.5]])if(q.vis&&!S.li){const dx=P.x-q.x,dz=P.z-q.z,d=hyp(dx,dz);if(d<r&&d>.001){P.x=q.x+dx/d*r;P.z=q.z+dz/d*r;}}
 if(P.lock!==2&&!S.li&&!S.tb)push(P,.20);if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}
 P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.y=damp(P.y??0,hgt(P.x,P.z),11,dt);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?.98:.70)&&P.sp>.3){P.step=0;snd.play('st_'+surf(P.x,P.z)+(1+Math.floor(rnd(3))),{v:(P.run?.6:.36)*.8,r:rnd(.9,1.1)});}P.turn=0;}
function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0,q=BR.h?.25:1;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye-(S.low||0)+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.005*q,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);let rl=Math.sin(P.bob*.5)*.003*b;const l=S.li;if(l){const e=l.k*l.k*(3-2*l.k);cam.position.lerp(hw.set(...PIL),e);cam.position.y+=Math.sin(t*1.35)*.006*q;rl+=.13*e;}cam.rotation.set(P.pitch+Math.sin(t*.9)*.0025*q+w(),P.yaw+Math.sin(t*.6)*.003*q+w(),rl+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,9,dt);if(S.fadeTo!==undefined&&!S.got){FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
function common(dt,still){for(const k in DOOR)gate(k,DOOR[k][3],W.d[k].v<.5);wtick(dt,S.t);const r=roomAt(P.x,P.z);O.look=S.mode==='play'&&hyp(P.x-O.x,P.z-O.z)<11?cam.position:null;if((S.rk=(S.rk||2)-dt)<0){S.rk=4.05;if(O.vis&&hyp(P.x-O.x,P.z-O.z)<9)pl('rock9',[O.x,O.y+.2,O.z],.35,{r:rnd(.94,1.05)});}
 peopleTick(dt,S.t);hagTick(still?0:dt,S.t,P,{safe:blue()||!!S.got});U.GO.value[0].set(P.x,P.z,1,P.y||0);
 const inn=r>0;torch.pow=damp(torch.pow,S.got?1.2:15*(hot&&!hot.any?clamp((hyp(hot.p[0]-P.x,hot.p[2]-P.z)**2)/9,.14,1):inn?.50:onPorch(P.x,P.z)?.35:1),S.got?14:4,dt);torch.k=damp(torch.k,torch.on&&!S.got&&!S.car&&S.mode!=='end'?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torch.mode=0;
 hand.userData.tool=-1;hand.userData.carry=S.car&&S.mode==='play'&&!S.got&&S.ck>.5?1:0;handTick(dt,S.t,!S.got&&(torch.on||torch.k>.2||S.car&&S.ck>.5)&&!S.li&&S.mode!=='end',P.bob*.5,Math.min(1,P.sp/1.7));carryTick(dt);torchPose(cam.position,cam.quaternion,dt,P.yaw);yardTick(dt);snd.ears(cam);
 const D=W.dayV,e=lerp(torch.k>.4?1.75:S.li?2.9:S.tb?1.7:2.2,inn?2.6:.80,ss(0,1,D));S.exp=damp(S.exp,e,1.8,dt);FX.expo=S.exp;U.amb.value=inn?lerp(.010,.055,D):.011;const n=snd.get('night');if(n)n.vol((inn?.3:.8)*(BR.h?.55:1)*(H.vis&&H.near<8?.5:1),.6);const dw=snd.get('dawn');if(dw)dw.vol(inn?.25:.7,.6);}
export function render(){draw(S.t);}
export const dbg={get HOT(){return HOT;},setup,caught,step,W,C:O,B:H,N,BR,TUNE,TH,place,roam,hold,letGo,lieStart,vsStart,nailStart,morning,board,answer,blue,get hot(){return hot;}};
