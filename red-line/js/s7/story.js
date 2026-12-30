// Stop seven, Somebody Showed Me: a song with the wrong name on it, six dogs that won't step where the roads cross, and somebody waiting to be paid
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,LAB,draw,LOOSE,isIn,scene} from './gfx.js';
import {W,SPOT,put,reset,hgt,surf,tick as wtick} from './world.js';import {JB,SB,EB,JF,SF,EF,JD,SD,ED,SP,SIGN,DESK,LATHE,TABLE,GT,BOARD,TRUCK,MA,onCross,crossR,snap,roomAt,porchAt} from './place.js';import {yardTick,resetYard} from './yard.js';import {cottonTick,resetCotton} from './cotton.js';
import {handTick} from './extras.js';import {C,manTick} from './man.js';import {D,PK,place,dogsTick} from './dogs.js';import {dustTick,dust} from './dust.js';import {push,gate,dist,ground} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes} from '../ctl.js';import {found} from '../pencil.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
export const TUNE={walk:1.9,run:3.3,eye:1.60,catch:.95,wait:6.5,song:180};
export const S={mode:'off',step:'note',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0,song:0};
export const STEPS=['note','juke','store','book','wax','ez','strings','peg','cross','man','write','truck'];const at=n=>STEPS.indexOf(S.step)>=STEPS.indexOf(n);
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=t;};
const once=(k,s,t)=>{if(S.f[k])return;S.f[k]=1;say(s,t);};
const pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o});
const HUNT={store:1,book:1,wax:1,ez:1,strings:1,peg:1,cross:1};
const inJ=()=>roomAt(P.x,P.z)===1,inS=()=>{const r=roomAt(P.x,P.z);return r===2||r===3;},inE=()=>roomAt(P.x,P.z)===4;
// indoors, on the step at a door, or where two roads cross
const safeAt=()=>roomAt(P.x,P.z)>0||porchAt(P.x,P.z)>0||!!onCross(P.x,P.z);
function goal(){const f=S.f;if(S.mode!=='play'||S.got||S.hold)return '';if(HUNT[S.step]&&PK.mode==='hunt'&&!PK.alert&&PK.gone&&PK.near<14&&onCross(P.x,P.z)&&!roomAt(P.x,P.z))return 'Let them get farther off';if(HUNT[S.step]&&PK.mode==='hunt'&&PK.alert){if(!safeAt())return 'Get to where two roads cross';if(!roomAt(P.x,P.z)&&onCross(P.x,P.z))return 'Stand still. Wait for them to move off';}
 switch(S.step){
 case'note':return 'Read the red note on the signpost';
 case'juke':return !inJ()?'There is a string of lamps down the road':f.tk?'Take the guitar':'Look at the guitar';
 case'store':return inS()?'Look at the record on the counter':'Go to the music store, past the signpost';
 case'book':return f.lg?'Take the pencil':roomAt(P.x,P.z)===3?'Read the ledger on the desk':'Look in the back room';
 case'wax':return f.wx?'Play it':'Look at the wax on the turntable';
 case'ez':return inE()?'Read the letter on the table':S.song>0?'Find the house with a lamp in the window, out behind the juke house':'Find the house with a lamp in the window, out behind the juke house';
 case'strings':return 'Take the envelope of strings';
 case'peg':return S.str?'':'String the guitar on the bed';
 case'cross':return 'Carry it back to the signpost, where the gravel roads cross';
 case'man':return S.mn?.ask?'Hand him the guitar':'';
 case'write':return S.wr||S.f.wr?'':'Write it down';
 case'truck':return 'Go back to the truck';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f;if(HUNT[S.step]&&PK.mode==='hunt'&&PK.alert&&!roomAt(P.x,P.z))return onCross(P.x,P.z)?null:[snap(P.x),.7,snap(P.z)];switch(S.step){case'note':return hAt(0);case'juke':return hAt(4);case'store':return hAt(5);case'book':return f.lg?hAt(7):hAt(6);case'wax':return hAt(8);case'ez':return hAt(9);case'strings':return hAt(10);
 case'peg':return S.str?null:hAt(11);case'cross':return[0,.7,0];case'man':return S.mn?.ask?[C.x,1.2,C.z]:null;case'truck':return hAt(15);}return null;}
export const under=hgt;
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='cross'?s:null;};const save=()=>store.set('save',{at:'cross',step:S.step,f:{...S.f},time:S.time,caught:S.caught,x:S.lx});
function step(n){S.step=n;PK.kind=0;PK.speed=4.3;S.cn=0;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let y0=0,mv=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10){IN.use=0;closePaper();}});}


const NOTE='<p>One man paid. One man signed for it.</p><p>Put it right by midnight.</p><p>Stand where the roads cross.</p>',
TICKET='<p><b>No. 114</b></p><p>One guitar, good, no case.</p><p>E. Toomer. $4.</p><p><i>Pays when the record pays.</i></p>',
LEDGER=`<p><b>Mar. 3.</b> E. Toomer, two sides, $10. Paid in full. All rights.</p><p><b>Mar. 3.</b> He asks will his name be on it. Told him we would see.</p><p><b>Apr. 12.</b> "Haskew's Rag", 500 pressed.</p><p><b>Apr. 30.</b> All sold. 1,000 more.</p><p><b>May 2.</b> Toomer in. Asked for a copy. Sold him one, 75c.</p><p><b>May 9.</b> A man on the road out front at midnight. Hat. Would not come in. Said he would wait.</p><p><b>May 10.</b> Same.</p><p><b>May 11.</b> Same. Asked him what he wanted. He said, "Who showed you?"</p><p><b>May 14.</b> Two dogs, $30.</p><p><b>June 1.</b> Four dogs, $60.</p><p><b>June 20.</b> He stands in the crossing. They will not go in after him.</p><p><b>June 21.</b> Six dogs. Sleeping at my sister's.</p><p style="font-family:pencil,cursive;font-size:1.35em;color:#33333a;margin-top:1.1em;line-height:1.25">Oct. 20. Leaving you this. You will need it more than me. P.</p>`,
LETTER='<p>Mr. Haskew,</p><p>I am not writing about the money. Ten dollars was what we said.</p><p>I am asking you to put the right name on it. Not for me only. I gave a man my word I would say who taught me, and I put it in the name of the song so it would be said every time. You have took the name off, and now I am a liar every time it plays.</p><p>I will buy it back. I have the guitar in at four dollars, and I can get the rest by picking.</p><p>If you will not do it, tell me, and I will go stand at the crossing and tell him myself. He was fair with me. I would not want him to think I forgot.</p><p>Ezell Toomer</p>';
// ---- a thing held up to look at
const Q0=new THREE.Quaternion(),Q1=new THREE.Quaternion(),E0=new THREE.Euler(),hv=V(),hw=V();
function hold(names,o={}){S.hold={n:names,t:0,o,from:names.map(n=>({p:LOOSE[n].position.clone(),q:LOOSE[n].quaternion.clone()})),out:0};P.lock=1;P.vx=P.vz=0;snd.play('paper',{v:.4,r:.8});}
function holdTick(dt){const h=S.hold;if(!h){U.heldF.value.w=0;return;}h.t+=dt;h.k=damp(h.k||0,h.out?0:1,h.out?9:6,dt);const o=h.o,d=o.d||.30;hv.set(o.x||0,o.y||0,-d).applyQuaternion(cam.quaternion).add(cam.position);Q1.copy(cam.quaternion).multiply(Q0.setFromEuler(E0.set(Math.PI/2-(o.tilt??.22),o.spin||0,0,'XYZ')));
 h.n.forEach((n,i)=>{if(n==='pencil')return;const L=LOOSE[n],f=h.from[i]||h.from[0];if(o.fresh){L.position.copy(hv);hw.set(0,-.30*(1-h.k),0).applyQuaternion(cam.quaternion);L.position.add(hw);L.quaternion.copy(Q1);}else{L.position.lerpVectors(f.p,hv,h.k);L.quaternion.slerpQuaternions(f.q,Q1,h.k);}});U.heldF.value.set(hv.x,hv.y,hv.z,(o.lit||.55)*h.k);
 if(h.out&&h.k<.03){S.hold=null;P.lock=0;U.heldF.value.w=0;h.n.forEach((n,i)=>{if(o.take)LOOSE[n].visible=false;else if(h.from[i]&&!o.fresh){LOOSE[n].position.copy(h.from[i].p);LOOSE[n].quaternion.copy(h.from[i].q);}});o.then?.();}}
const drop=()=>{const h=S.hold;if(h&&h.t>.7&&!h.o.keep){h.out=1;snd.play('paper',{v:.3,r:1.1});}};
// ---- what can be touched
let HOT=[];const door=(k,b,x,z,y,lab,ok=()=>true)=>({p:[x,y+1.1,z],r:2.1,wide:1,lab:()=>W[k].to<.5&&ok()?lab:null,act(){W[k].to=1;W[k].k=3;pl('creak'+(k==='ds'?1:2),[x,y+1,z],.6);}});
export function build(){const s=SPOT;HOT=[
 {p:s.note[0],r:2.4,pri:1,face:[0,1],lab:()=>'Read the note',act(){paper(NOTE,'red');if(S.step==='note')S.onRead=()=>step('juke');}},
 {...door('dj','',(JD[0]+JD[1])/2,JB[2],JF,'Open the door',()=>at('juke'))},
 {...door('ds','',(SD[0]+SD[1])/2,SB[3],SF,'Open the door',()=>at('store'))},
 {...door('de','',(ED[0]+ED[1])/2,EB[3],EF,'Open the door',()=>at('ez'))},
 {p:[GT[0]-.1,GT[1]-.72,GT[2]],r:2.5,pri:1,wide:1,lab:()=>S.step!=='juke'?null:S.f.tk?'Take the guitar':'Look at the guitar',act(){if(!S.f.tk){say('Dust on everything in here but the guitar.',5);paper(TICKET,'pen');S.onRead=()=>{S.f.tk=1;};}else{LOOSE.guitar.visible=LOOSE.ticket.visible=false;pl('gthud',[GT[0],1.4,GT[2]],.8);step('store');}}},
 {p:s.record[0],r:2.2,pri:1,lab:()=>S.step==='store'&&!S.hold?'Look at the record':null,act(){say('Haskew\u2019s Rag.',4.5);hold(['record','label'],{d:.20,lit:.85,take:1,then(){step('book');}});}},
 {p:s.ledger[0],r:1.9,pri:1,lab:()=>(S.step==='book'&&!S.f.lg||at('wax'))?'Read the ledger':null,act(){paper(LEDGER,'pen');if(S.step==='book')S.onRead=()=>{S.f.lg=1;save();};}},
 {p:s.pencil[0],r:1.9,pri:3,lab:()=>S.step==='book'&&S.f.lg?'Take the pencil':null,act(){LOOSE.pencil.visible=false;const f=found();f.cross=1;store.set('pencil',f);store.set('haspencil',1);snd.play('take7',{v:.5});say('It is worn down short. He sharpened it for you.',5);step('wax');}},
 {p:[LATHE[0],SF+.95,LATHE[2]],r:2.1,pri:1,lab:()=>S.step==='wax'&&!S.hold?S.f.wx?'Play it':'Look at the wax':null,act(){if(!S.f.wx){say('Somebody has scratched the edge with a nail. It isn\u2019t Haskew\u2019s hand.',5.5);hold(['wax'],{d:.36,lit:.8,tilt:.18,spin:Math.PI*.0+W.q*0-Math.PI*.0,then(){S.f.wx=1;save();}});}else playWax();}},
 {p:s.letter[0],r:2,pri:1,lab:()=>at('ez')?'Read the letter':null,act(){paper(LETTER,'pen');if(S.step==='ez')S.onRead=()=>{step('strings');if(S.song>0)songEnd();};}},
 {p:s.strings[0],r:2,pri:2,lab:()=>S.step==='strings'?'Take the strings':null,act(){LOOSE.strings.visible=false;snd.play('paper',{v:.4});say('Six strings in an envelope, each one rolled up and tied.',5);step('peg');}},
 {p:[-19.85,EF+.62,-34.75],r:2.6,pri:1,wide:1,lab:()=>S.step==='peg'&&!S.str?'String the guitar':null,act(){strStart();}},
 {any:1,lab:()=>{const g=S.str;if(!g||g.w>0||g.out)return null;return ['Wind the first string','Wind the second string','Wind the third string','Wind the fourth string','Wind the fifth string','Wind the last string'][g.n]||null;},act(){const g=S.str;g.w=.01;snd.play('peg7',{v:.7,r:rnd(.94,1.06)});}},
 {any:1,lab:()=>S.step==='man'&&S.mn?.ask?'Hand him the guitar':null,act(){S.mn.ask=0;S.mn.st='give';S.mn.t=0;}},
 {any:1,lab:()=>S.step==='write'&&!S.wr&&!S.f.wr?'Write it down':null,act(){writeStart();}},
 {p:[TRUCK[0]-.9,1.15,TRUCK[1]-.2],r:2.6,wide:1,pri:1,lab:()=>S.step==='truck'&&S.f.gone?'Get in the truck':null,act(){board();}}];}
// ---- the wax: three minutes with nothing after you
const SEAT=[[17.4,2.0],[24.2,1.8],[10.2,-1.9],[3.2,-7.6],[-8.6,1.6],[-17.0,-19.5]];
function playWax(){W.spin=1;S.song=TUNE.song;PK.mode='sit';D.forEach((d,i)=>{d.seat=SEAT[i];});pl('needle',[LATHE[0],1.2,LATHE[2]],.6);snd.play('waxsong',{loop:true,id:'wax',v:1,at:[LATHE[0],1.3,LATHE[2]],ref:3.4});snd.play('waxsong',{loop:true,id:'horn',v:.9,at:[21,3.4,-3.2],ref:9,lp:2600});step('ez');after(3.4,()=>say('The dogs have sat down.',4.2));after(8.4,()=>say('Three minutes. Go.',4.6));}
function songEnd(){S.song=0;W.spin=0;snd.stop('wax',.2);snd.stop('horn',.2);pl('needle',[21,3.4,-3.2],.8,{ref:9});after(.8,()=>say('That was the last of it.',4.6));PK.mode='hunt';PK.alert=0;PK.ring=0;PK.open=0;PK.gone=1;}
// ---- six strings
const GB=[-19.84,EF+.665,-34.62],gs=()=>LOOSE.gstr;let NI=0;
function strShow(n){gs().visible=n>0;gs().traverse(o=>{if(o.isMesh){NI=o.geometry.index.count;o.geometry.setDrawRange(0,Math.floor(NI/6)*n);}});}
function layG(){for(const k of['guitar','gstr'])put(k,[GB[0],GB[1],GB[2]],.10,-Math.PI/2,0);strShow(0);}
function strStart(){S.str={n:0,w:0,t:0};P.lock=2;P.vx=P.vz=0;layG();pl('gthud',GB,.6);torch.on=true;}
function strTick(dt){const g=S.str;if(!g)return;g.t+=dt;P.x=damp(P.x,-20.72,4,dt);P.z=damp(P.z,-34.98,4,dt);const yw=Math.atan2(-(GB[0]-P.x),-(GB[2]-(cam.aspect<.8?.30:.42)-P.z));P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-4*dt));P.pitch=damp(P.pitch,-.80,4,dt);
 if(g.w>0){g.w+=dt;if(g.w>.55&&!g.s){g.s=1;strShow(g.n+1);snd.play('str'+(g.n+1),{v:.8});}if(g.w>1.9){g.w=0;g.s=0;g.n++;if(g.n===2||g.n===4){pl('scratch',[-21,.9,-30.4],.9,{ref:1.6});W.de.to=0;W.de.k=7;}if(g.n===6){g.out=.01;}}}
 if(g.out){g.out+=dt;if(g.out>.5&&!g.c){g.c=1;snd.play('strum7',{v:.7});say('It holds. It has been waiting to.',5);}if(g.out>3.2){S.str=null;P.lock=0;LOOSE.guitar.visible=false;gs().visible=false;step('cross');}}}
// ---- midnight
function manStart(){step('man');S.mn={st:'come',t:0};P.lock=0;PK.mode='hold';D.forEach((d,i)=>{d.v=0;});snd.stop('dogs',1.5);S.hush=S.time+60;after(1.6,()=>say('The dogs have gone quiet. No record is playing.',5));Object.assign(C,{vis:false,x:.2,z:-31,yaw:-Math.PI/2,sp:0,gt:0,play:0,reach:0,give:0,tune:0,look:null,ph:0});}
const talk=(s,t=4.2)=>say('\u201c'+s+'\u201d',t);
function manTo(x,z,sp,dt){const dx=x-C.x,dz=z-C.z,d=hyp(dx,dz);const a=Math.atan2(-dz,dx);if(d>.12){C.yaw+=clamp(Math.atan2(Math.sin(a-C.yaw),Math.cos(a-C.yaw)),-2*dt,2*dt);C.sp=damp(C.sp,Math.min(sp,d*1.4+.15),3,dt);C.x+=dx/d*C.sp*dt;C.z+=dz/d*C.sp*dt;}else C.sp=damp(C.sp,0,6,dt);return d;}
const faceP=dt=>{const a=Math.atan2(-(P.z-C.z),P.x-C.x);C.yaw+=clamp(Math.atan2(Math.sin(a-C.yaw),Math.cos(a-C.yaw)),-1.3*dt,1.3*dt);};
function lookAt(x,y,z,k,dt){const yw=Math.atan2(-(x-P.x),-(z-P.z)),d=hyp(x-P.x,z-P.z);P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-k*dt));P.pitch=damp(P.pitch,Math.atan2(y-(P.y+TUNE.eye),d),k,dt);}
function manStep(dt){const m=S.mn;if(!m)return;m.t+=dt;if(m.st==='go')return;C.look=V(P.x,1.5,P.z);
 if(m.st==='come'){if(m.t<3.4)return;C.vis=true;if(!m.a){m.a=1;}
  const gx=clamp(P.x*.25,-.6,.6),gz=clamp(P.z-1.75,-3.2,1.2),d=manTo(gx,gz,1.30,dt);if(m.t<9)lookAt(C.x,1.4,C.z,1.1,dt);if(!m.b&&C.z>-20){m.b=1;say('A tall man, the color of the road. You can\u2019t make out a face.',5.4);}
  if((m.sf=(m.sf||0)-C.sp*dt)<0&&C.sp>.3){m.sf=.70;pl('st_grav'+(1+Math.floor(rnd(3))),[C.x,.1,C.z],.55,{ref:2.4});dust(C.x,C.y+.05,C.z,.25);}
  if(d<.14){m.st='hi';m.t=0;P.lock=1;}}
 else{lookAt(C.x,m.st==='play'||m.st==='tune'?1.25:1.5,C.z,m.st==='play'?1.2:2.4,dt);faceP(dt);C.sp=damp(C.sp,0,6,dt);const D_=hyp(P.x-C.x,P.z-C.z);if(D_<1.45||D_>2.3){const k=(D_-1.8)*(1-Math.exp(-2*dt));P.x+=(C.x-P.x)/D_*k;P.z+=(C.z-P.z)/D_*k;}
 if(m.st==='hi'){if(m.t>.6&&!m.c){m.c=1;talk('Evening.',3.4);C.nod=1;after(.7,()=>C.nod=0);}if(m.t>4.2){C.reach=damp(C.reach,1,3,dt);if(!m.d){m.d=1;talk('Let me see that a minute.',60);}if(m.t>5)m.ask=1;}if(m.ask===1&&!m.dd)m.dd=1;}
 else if(m.st==='give'){if(!m.e){m.e=1;say('');pl('gthud',[C.x,1.2,C.z],.5);}C.gt=damp(C.gt,1,4,dt);if(m.t>1.4){m.st='tune';m.t=0;C.gt=1;C.reach=0;C.tune=1;snd.play('tune7',{v:.8,at:[C.x,1.2,C.z],ref:3});}}
 else if(m.st==='tune'){if(m.t>1.6&&!m.g){m.g=1;talk('She\u2019s been put up damp.',4.4);}if(m.t>8.4){m.st='play';m.t=0;C.tune=0;C.play=1;C.t=0;say('');snd.play('song7',{v:1,id:'song7',at:[C.x,1.2,C.z],ref:4});}}
 else if(m.st==='play'){FX.expo=S.exp;if(m.t>PLAY){m.st='done';m.t=0;C.play=0;}}
 else if(m.st==='done'){if(m.t>1.4&&!m.h){m.h=1;talk('That\u2019s how it goes.',4);}if(m.t>5){C.give=damp(C.give,1,2.6,dt);}if(m.t>7){C.gt=damp(C.gt,0,7,dt);C.give=damp(C.give,0,7,dt);if(C.gt<.5){LOOSE.guitar.visible=gs().visible=false;}if(!m.i){m.i=1;pl('gthud',[C.x,1.2,C.z],.4);}}if(m.t>8.2){C.gt=0;C.give=0;step('write');m.st='wait';m.t=0;}}
 else if(m.st==='wait'){if(!S.wr&&m.t>7&&!m.j){m.j=1;talk('He said he\u2019d say so.',6);}}}}
export const PLAY=41.7;
function writeStart(){S.wr={t:0};say('');LOOSE.label2.visible=false;for(const k of['record','label'])LOOSE[k].visible=true;LAB.value=0;hold(['record','label','label2','pencil'],{d:.150,lit:.95,take:1,fresh:1,keep:1,tilt:.12,then(){S.wr=null;S.mn.st='go';S.mn.t=0;S.f.wr=1;}});LOOSE.label2.visible=false;LOOSE.pencil.visible=true;}
const pq=new THREE.Quaternion(),pe=new THREE.Euler();
function writeTick(dt){const w=S.wr;if(!w)return;w.t+=dt;const t=w.t,o=LOOSE.pencil,R=LOOSE.record;const strokes=t>1.2&&t<7.4;let x=0,z=0;const L=clamp((t-1.2)/6.2),q=L*3%1;LAB.value=L;if(L<1/3){x=q;z=-.0085;}else if(L<2/3){x=q;z=.0110;}else{x=q;z=.0225;}x=-.036+.072*x;const wg=strokes?Math.sin(t*23)*.0022:0;
 hv.set(x,.0035,z+wg);pe.set(0,2.15,-.62+.05*Math.sin(t*11)*(strokes?1:0));pq.setFromEuler(pe);const q2=pq.clone();hw.set(-.066,0,0).applyQuaternion(q2);hv.add(hw);if(!strokes)hv.y+=.03;o.position.lerp(hv.applyQuaternion(R.quaternion).add(R.position),t<.3?1:1-Math.exp(-22*dt));o.quaternion.copy(R.quaternion).multiply(q2);
 if(strokes&&!w.s){w.s=1;snd.play('pencil',{loop:true,id:'pen',v:.6});}if(t>7.4&&w.s===1){w.s=2;snd.stop('pen',.1);}LOOSE.label2.visible=true;
 if(t>7.9&&!w.c){w.c=1;say('The pencil goes over the print and it stays.',4.6);o.visible=false;}if(t>12&&S.hold)S.hold.out=1;}
function goTick(dt){const m=S.mn;if(!m||m.st!=='go')return;m.t+=0;const t=m.t;if(t>.6&&!m.k){m.k=1;C.nod=1;talk('There. That\u2019s all it was.',4.4);after(1.2,()=>C.nod=0);}
 if(t>6&&!m.l){m.l=1;talk('Come on, then.',3.6);C.look=V(-4,.6,2);}if(t>7.4&&!m.n){m.n=1;PK.mode='follow';}
 if(t>8.6){C.look=null;P.lock=0;const d=manTo(.3,-60,1.25,dt);if((m.sf=(m.sf||0)-C.sp*dt)<0){m.sf=.70;pl('st_grav'+(1+Math.floor(rnd(3))),[C.x,.1,C.z],.5,{ref:2.4});dust(C.x,C.y+.05,C.z,.22);}if(t<13)lookAt(C.x,1.4,C.z,1.2,dt);
  if(t>12.6&&!m.o){m.o=1;talk('You be careful what you sign in red.',5.4);}if(t>19&&!m.p){m.p=1;say('They follow him up the road like anybody\u2019s dogs.',5);S.f.gone=1;step('truck');}
  if(C.z<-46){C.vis=false;PK.mode='off';S.mn=null;}}}
// ---- the truck, and the board
function board(){S.mode='end';P.lock=2;S.en={t:0};S.fadeTo=1;pl('door',[1,1,17],.6);say('');}
function endTick(dt){const e=S.en;e.t+=dt;const t=e.t;if(t>1.6&&!e.a){e.a=1;S.fadeTo=0;C.vis=false;PK.mode='off';LOOSE.board0.visible=false;LOOSE.board1.visible=true;P.x=TRUCK[0]-.36;P.z=TRUCK[1]-.45;P.y=.34;e.f=cam.fov;snd.play('engine',{loop:true,id:'eng',v:.35,fade:1});resetYard();resetCotton();}
 if(t>1.6){U.heldF.value.set(BOARD[0],ground(...BOARD)+.58,BOARD[1]+.25,5.*ss(3,8,t));const by=ground(...BOARD)+.56,k=ss(4,11,t);P.yaw=lerp(-.02,Math.atan2(-(BOARD[0]-P.x),-(BOARD[1]-P.z)),ss(2.4,6,t));P.pitch=lerp(-.02,Math.atan2(by-(P.y+TUNE.eye),hyp(BOARD[0]-P.x,BOARD[1]-P.z)),ss(2.4,6,t));cam.fov=Math.exp(lerp(Math.log(e.f),Math.log(cam.aspect<.8?6.2:4.2),k));cam.updateProjectionMatrix();}
 if(t>9.4&&!e.b){e.b=1;say('There are words on it now. You don\u2019t need to get out.',5.6);}if(t>17&&!e.c){e.c=1;snd.play('radio7',{v:.9,id:'rad'});}if(t>19&&!e.d){e.d=1;say('The radio comes back on. It is the whole song.',6);}
 if(t>26.4&&!e.n){e.n=1;paper('<p>That is seven.</p><p>Who gave you a pencil?</p>','red');}if(t>27)S.fadeTo=1;if(t>30.5){cam.fov=e.f;cam.updateProjectionMatrix();S.mode='off';store.set('save',null);snd.stopAll(3);on.end(S.time,S.caught);}}
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null;if(S.reading||P.lock&&!S.str&&!S.mn?.ask&&S.step!=='write'||S.hold||S.mode!=='play'||S.got)return;cam.getWorldDirection(fwd);const ins=isIn(P.x,P.z);for(const h of HOT){if(P.lock&&!h.any)continue;if(h.any){const l=h.lab();if(l){any=h;h.L=l;}continue;}const p=h.p;to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.4)continue;if(h.face&&(P.x-p[0])*h.face[0]+(P.z-p[2])*h.face[1]<.1)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.72:lerp(.95,.84,clamp(1.25-d*.55))))continue;const l=h.lab();if(!l)continue;if(!h.wide&&ins!==isIn(p[0],p[2]))continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(!hot)hot=any;}
// ---- the state of things at any point in the night
export function setup(n,f,x){const i=STEPS.indexOf(n);S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=S.hold=S.str=S.mn=S.wr=S.en=null;S.near=0;S.song=0;S.hush=0;$('paper').hidden=true;P.lock=0;P.vx=P.vz=P.sp=0;reset();Object.assign(C,{vis:false,sp:0,gt:0,play:0,reach:0,give:0,tune:0,nod:0});for(const k of['wax','horn','song7','rad','dogs','run'])snd.stop(k,.1);
 if(i>1){LOOSE.guitar.visible=LOOSE.ticket.visible=false;W.dj.v=W.dj.to=1;}if(i>2){LOOSE.record.visible=LOOSE.label.visible=false;W.ds.v=W.ds.to=1;}if(i>3)LOOSE.pencil.visible=false;if(i>5)W.de.v=W.de.to=1;if(i>6)LOOSE.strings.visible=false;
 if(n==='ez'){// the record has stopped by the time you come back
  }Object.assign(FX,{ca:0,red:0,shake:0,flash:0,sat:.90,vig:1});
 const pt=x||{note:[.3,12.6,.22],juke:[-1.5,1.2,1.4],store:[-20.4,6.4,.3],book:[20.6,-5.6,0],wax:[20.2,-9.6,-.6],ez:[21,-.4,.8],strings:[-20.9,-32.4,.6],peg:[-20.9,-32.9,0],cross:[-20.9,-31.6,Math.PI],man:[0,1.6,0],write:[0,1.6,0],truck:[0,2.6,Math.PI]}[n];P.x=pt[0];P.z=pt[1];P.yaw=pt[2]??Math.atan2(P.x,P.z);P.pitch=0;P.y=hgt(P.x,P.z);S.lx=null;torch.on=i>0;torch.k=0;
 place(HUNT[n]?'hunt':'off',P.x,P.z,32);
 if(n==='man'||n==='write'){step('man');place('hold',0,0,5.6);manStart();if(n==='write'){Object.assign(C,{vis:true,x:0,z:-.2,yaw:-Math.PI/2});S.step='write';S.mn={st:'wait',t:0};P.lock=1;}}
 if(n==='truck')S.f.gone=1;
 PK.kind=0;PK.speed=4.3;S.cn=0;S.dangL=S.dangR=0;edges();resetYard();resetCotton();}
function ambience(){snd.play('night7',{loop:true,id:'night',v:.7,fade:2});snd.play('drone',{loop:true,id:'drone',v:.26,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});}
export function start(cont){S.mode='play';const s=cont&&saved();if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('note',{});after(.6,()=>pl('radio11',[1.6,1.1,16.2],.8,{ref:3}));after(1.6,()=>say('Eleven seconds of a guitar. Then only the motor.',5));after(8,()=>pl('door',[1.4,.8,16.6],.6));after(9.4,()=>say('Two gravel roads, and cotton to the edge of the sky.',5));}ambience();FX.fade=1;S.fadeTo=0;}
// ---- caught
function caught(){if(S.got||S.mode!=='play')return;S.got={t:0,x:S.lx};S.caught++;S.cn=S.cs===S.step?S.cn+1:1;S.cs=S.step;PK.kind=Math.min(3,S.cn);PK.speed=Math.max(2.9,4.3-.45*S.cn);P.lock=2;S.near=0;S.q=[];say('');snd.play('lunge7',{v:.8});snd.play('boom',{v:.8});FX.shake=.7;}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const u=g.t;P.pitch=damp(P.pitch,-.55,3,dt);FX.ca=1;FX.shake=Math.max(FX.shake,.22);if(u>1.1)FX.fade=1;if(u>2.5){const x=g.x||[0,0];S.got=null;P.lock=0;P.x=x[0];P.z=x[1];P.y=hgt(P.x,P.z);P.vx=P.vz=0;P.pitch=0;place('hunt',P.x,P.z,34);FX.fade=1;S.fadeTo=0;torch.on=true;S.song=0;resetYard();resetCotton();save();after(.6,()=>say(S.caught>1?'Move while they\u2019re far. Stand where two roads cross.':'They had your light. You wake up where the roads cross.',5.5));}}
const edges=()=>{$('eL').style.opacity=S.dangL||0;$('eR').style.opacity=S.dangR||0;};
function sides(dt){let l=0,r=0;if(PK.mode==='hunt'&&PK.alert&&!safeAt()&&!S.got)for(const d of D){const dx=d.x-P.x,dz=d.z-P.z,q=hyp(dx,dz);if(q>13)continue;const a=Math.atan2(-dx,-dz)-P.yaw,s=Math.sin(a),k=ss(13,3,q)*.7;l=Math.max(l,k*clamp(.45+s));r=Math.max(r,k*clamp(.45-s));}S.near=damp(S.near||0,Math.max(l,r)/.7,5,dt);S.dangL=damp(S.dangL||0,l,7,dt);S.dangR=damp(S.dangR||0,r,7,dt);edges();if(S.near>.15&&(S.beatT=(S.beatT||0)-dt)<0){S.beatT=lerp(1,.42,S.near);snd.beat(.7*S.near);}const d=snd.get('dread');if(d)d.vol(PK.mode==='hunt'&&PK.alert?.22+.35*S.near:0,.8);}
// ---- each moment
const cz=[[JB[0],JB[1],JB[2],JB[3]],0,[EB[0],EB[1],EB[2],EB[3]]];
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;if(S.mode==='end')endTick(0);cam0(dt);common(dt,1);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.mode==='end'){$('prompt').classList.remove('on');$('dot').classList.remove('on');$('bUse').classList.remove('on');$('obj').textContent='';endTick(dt);P.sp=0;cam0(dt);common(dt);return;}
 walk(dt);pick();$('dot').classList.toggle('on',!!hot&&!hot.any);let L=hot?hot.L:'';if(S.hold&&!S.hold.o.keep&&S.hold.t>.7)L='Put it down';$('prompt').classList.toggle('on',!!L);if($('prompt').textContent!==L&&L)$('prompt').textContent=L;if($('useT').textContent!==L)$('useT').textContent=L;$('bUse').classList.toggle('on',!!L);const o=goal();if($('obj').textContent!==o)$('obj').textContent=o;
 if(IN.use){IN.use=0;if(S.hold)drop();else hot?.act();}if(IN.light){IN.light=0;if(P.lock!==2){torch.on=!torch.on;snd.play('click',{v:.5});}}$('bLight').classList.toggle('lit',torch.on);
 if(!S.got){const c=onCross(P.x,P.z);if(c)S.lx=[...c];
  strTick(dt);manStep(dt);goTick(dt);writeTick(dt);
  if(S.step==='juke'&&inJ())once('jk','One string of lamps. A piano with its lid shut.',5);if(S.step==='store'&&!roomAt(P.x,P.z)&&!porchAt(P.x,P.z)){once('dg','Dogs, a long way off. They have stopped to listen.',5);}
  if(S.step==='book'&&roomAt(P.x,P.z)===3)once('bk','\u201cTalking Machines and Records.\u201d There is a cot blanket nailed up to keep the road out.',6);
  if(PK.mode==='hunt'&&PK.alert&&c&&PK.near<9){if(!S.f.s1)once('s1','They won\u2019t step where the roads cross.',5);else if(!S.f.s2&&!(S.sayT>0))once('s2','They are all around you. None of them is looking at you.',5.4);}
  if(S.song>0){S.song-=dt;if(S.song<=0)songEnd();}
  if(S.step==='cross'&&hyp(P.x,P.z)<2.5)manStart();
  if(PK.mode==='hunt'&&PK.near<TUNE.catch&&!safeAt()&&!P.lock)caught();}
 gotTick(dt);sides(dt);cam0(dt);holdTick(dt);common(dt);}
function walk(dt){let[mx,mz,run]=axes();if(P.lock)mx=mz=0;P.run=run&&!P.lock;const l=hyp(mx,mz),sp=(P.run?TUNE.run:TUNE.walk)*(K.KeyC||K.ControlLeft?.45:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;if(P.lock!==2)push(P,.20);if(S.step==='man'){const d=hyp(P.x,P.z),r=2.9;if(d>r){P.x*=r/d;P.z*=r/d;}if(C.vis){const e=hyp(P.x-C.x,P.z-C.z);if(e<1.2&&e>.01){P.x=C.x+(P.x-C.x)/e*1.2;P.z=C.z+(P.z-C.z)/e*1.2;}}}if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}
 P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.y=damp(P.y??0,hgt(P.x,P.z),11,dt);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?.98:.70)&&P.sp>.3){P.step=0;const m=surf(P.x,P.z);snd.play('st_'+m+(1+Math.floor(rnd(3))),{v:(P.run?.6:.36)*(m==='wood'?.8:.9),r:rnd(.9,1.1)});}P.turn=0;}
function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);cam.rotation.set(P.pitch+Math.sin(t*.9)*.0025+w(),P.yaw+Math.sin(t*.6)*.003+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,9,dt);if(!S.got||S.got.t<1.1){if(S.fadeTo!==undefined&&!S.got)FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}

function common(dt,still){for(const[k,x0,x1,z]of[['dj',JD[0],JD[1],JB[2]],['ds',SD[0],SD[1],SB[3]],['de',ED[0],ED[1],EB[3]]])gate(k,[x0,z-.18,x1,z+.18],W[k].v<.5);
 W.head=1;wtick(dt,S.t);manTick(dt,S.t);const c=onCross(P.x,P.z),r=roomAt(P.x,P.z),pc=porchAt(P.x,P.z),b=r||pc?[JB,SB,SB,EB][(r||pc)-1]:null;
 dogsTick(still?dt*0:dt,b?{x:(b[0]+b[1])/2,z:(b[2]+b[3])/2,vx:0,vz:0}:P,{safe:safeAt()||S.got||P.lock===2,cross:c,lit:torch.on,still:P.sp<.3,wait:S.step==='cross'?7.5:TUNE.wait,house:b?6.8:0,face:C.vis?{x:C.x,z:C.z}:null,follow:{x:C.x,z:C.z,h:Math.PI/2+C.yaw},hide:r===3});dustTick(S.t);
 // what you can hear of them
 {const a=PK.mode==='hunt'&&PK.alert&&!still,n=a?clamp(1-(PK.near-2)/14):0;let q=D[0];for(const d of D)if(hyp(d.x-P.x,d.z-P.z)<hyp(q.x-P.x,q.z-P.z))q=d;for(const[id,f,v]of[['dogs','pant7',.8],['run','paws7',.9]]){let h=snd.get(id);if(a&&!h)h=snd.play(f,{loop:true,id,v:0,at:[q.x,.4,q.z],ref:2.4});if(h){h.at([q.x,.4,q.z]);h.vol(id==='run'?v*n*clamp(q.v/3.5):v*n*(r?.4:1),.2);}}if(PK.mode==='hunt'&&!PK.alert&&!r&&(S.far=(S.far??4)-dt)<0){S.far=rnd(7,15);const d=D[Math.floor(rnd(6))];pl('woof7',[d.x,.5,d.z],.5,{ref:7,r:rnd(.9,1.05)});}}
 const inn=r>0;torch.pow=damp(torch.pow,S.got?1.5:11*(hot&&!hot.any?clamp((hyp(hot.p[0]-P.x,hot.p[2]-P.z)**2)/9,.14,1):S.str||S.hold?.16:S.mn?.34:inn?.6:pc?.6:1),S.got?14:4,dt);torch.k=damp(torch.k,torch.on&&!S.got&&S.mode!=='end'&&!(S.mn&&S.mn.st!=='come')?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torch.mode=0;
 handTick(dt,S.t,!S.got&&(torch.on||torch.k>.2)&&!S.str&&!S.hold&&!S.mn&&S.mode!=='end',P.bob*.5,Math.min(1,P.sp/1.7));torchPose(cam.position,cam.quaternion,dt,P.yaw);cull(r);yardTick(dt);cottonTick(r===3||r===2&&Math.cos(P.yaw)>.35);snd.ears(cam);
 const e=(S.mode==='end'?2.3:torch.k>.4?1.75:inn?1.8:2.35);S.exp=damp(S.exp,e,1.8,dt);FX.expo=S.exp;U.amb.value=inn?.010:.012;const n=snd.get('night');if(n)n.vol(S.time<S.hush?0:PK.mode==='hunt'&&PK.alert?.12:S.song>0?.35:inn?.25:.7,.5);const wx=snd.get('wax');if(wx)wx.vol(r===3?1:r===2?.55:.12,.3);const hn=snd.get('horn');if(hn)hn.vol(r===3?.1:r===2?.3:.95,.3);}
// rooms you can't see into from here are not drawn
let RM=null;function cull(r){if(!RM){RM={};scene.traverse(o=>{const k=o.userData?.r;if(o.isMesh&&k&&['jk','st','bk','ez','oe','og'].includes(k))(RM[k]??=[]).push(o);});}const e=S.mode==='end',far=(b,d)=>Math.max(b[0]-P.x,P.x-b[1],b[2]-P.z,P.z-b[3],0)<d,v={jk:e||r===1||!r,st:r===2||r===3||!r,bk:r===3||r===2||!r&&far(SB,9),ez:r===4||!r,oe:!r&&!e||r===4,og:r!==4&&r!==3};for(const k in RM)for(const o of RM[k])o.visible=!!v[k];}
export function render(){draw(S.t);}
export const dbg={get HOT(){return HOT;},setup,caught,step,C,D,PK,W,place,playWax,songEnd,manStart,writeStart,board,strStart,safeAt,onCross,get hot(){return hot;}};
