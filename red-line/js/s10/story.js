// Stop ten, Still Looking: put out the lights a man sold tickets to, let your eyes learn the dark, and call a search party home. Words by Quill
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,LOOSE,scene,BASE} from './gfx.js';
import {W,DOOR,SPOT,put,reset,hgt,surf,flood,build as wbuild,tick as wtick} from './world.js';import {TX,TZ,TF,GEN,GF,SHOP,SHF,SCOPES,TRUCK,NOTE,CAMP,KEPT,KNIFE,BOX3,PANEL,PANEL2,LAMPW,DESK,GATE,FF,ST,STL,stairAt,cabPush,deck,roomAt,segd,PATH,PATHT} from './place.js';import {yardTick,resetYard} from './yard.js';
import {hand,handTick} from './extras.js';import {SQ,FAR,loadSeek,seekTick,place,clear,go,climb,face,closest,setThru,setTrees,setRise,seen,BARE} from './seek.js';import {push,gate,ground,path} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes,grab} from '../ctl.js';import {found} from '../pencil.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
export const TUNE={walk:1.9,run:3.2,stair:1.7,eye:1.60,adapt:11,see:36,come:1.95,catch:1.05,still:.95,move:1.95,run_:3.0,feel:1.5};
export const S={mode:'off',step:'note',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0};
export const STEPS=['note','scope','shed','eyes','tower','find','second','camp','pull','home','lamp','wait','morning','truck'];const at=n=>STEPS.indexOf(S.step)>=STEPS.indexOf(n);
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=s?t:0;};
const once=(k,s,t)=>{if(S.f[k])return;S.f[k]=1;say(s,t);},pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o});
const near=(x,z,r)=>hyp(P.x-x,P.z-z)<r,inCab=()=>P.at==='cab',up=()=>!!P.at;
const dark=()=>up()?1-W.abV:1-flood(P.x,P.z),lit=()=>torch.on&&torch.k>.3;// lit: a light of your own that can be seen
const HUNT={tower:1,find:1,second:1,camp:1,pull:1,home:1,lamp:1};
function goal(){const f=S.f;if(S.mode!=='play'||S.got||S.of)return '';const T=G.touch;
 if(S.sc)return S.step==='second'?'Put the light in the middle':'';
 if(S.ff)return !f.b1?(torch.on?'Put the wire on the light that stays in one place':S.ffN?'Too dark to see the map. Turn your light on':'Put the wire on the light that stays in one place'):'';
 if(HUNT[S.step]&&S.caught<3&&lit()&&S.seen>.5)return 'They have seen you. Put your light out';
 if(S.climb&&(up()||S.step!=='camp'))return P.at==='st'?'Go back up':'Somebody is on the stairs. Wait for them to go';
 if(HUNT[S.step]&&W.ad<.45&&dark()>.6&&!torch.on&&S.step!=='lamp')return 'Stand still until you can see';
 switch(S.step){
 case'note':return 'Read the red note at the ticket window';
 case'scope':return 'Look through the last telescope at the rail';
 case'shed':return roomAt(P.x,P.z)===2?'Throw the breaker that still has a handle':'Find what runs the lights, in the shed by the lot';
 case'eyes':return T?'Keep your light off, and let your eyes open':'Keep your light off (F), and let your eyes open';
 case'tower':return f.gt?'Climb the tower':'Go to the lookout tower, past the end of the rail';
 case'find':return !inCab()?'Go back up the tower':'Look over the round map in the middle of the room';
 case'second':return up()?'Go down, and take the light again from the telescope':'Take the same light from the last telescope at the rail';
 case'camp':return !f.rl?'Follow the path down to where the lines cross':!f.oi?'Take the oil':'';
 case'pull':return P.z<-34?'Go back up the path':'Put out the last lights, at the switch beside the path';
 case'home':return 'Take the oil up the tower';
 case'lamp':return !inCab()?'Go back up the tower':!f.fl?'Fill the lamp in the north window':'Light it';
 case'wait':return S.wa?.sit?(S.wa.ask?'Tick the name':''):'Sit down, and wait for them';
 case'morning':return 'Go down when you are ready';
 case'truck':return 'Go back to the truck';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f,top=[ST.at(-1)[0],ST.at(-1)[1]+.9,ST.at(-1)[2]],foot=[ST[0][0],ST[0][1]+.9,ST[0][2]],g=p=>inCab()?top:P.at?null:p,c=p=>inCab()?p:P.at?null:foot;if(S.sc||S.ff||S.climb)return null;switch(S.step){case'note':return hAt(0);case'scope':return hAt(3);case'shed':return hAt(6);case'tower':return f.gt?c(null):hAt(10);case'find':return c(hAt(12));
 case'second':return g(hAt(3));case'camp':return f.oi?null:g(hAt(f.rl?14:13));case'pull':return S.pu?null:g(hAt(16));case'home':return c(null);case'lamp':return S.li?null:c(hAt(17));case'wait':return S.wa?null:c(hAt(19));case'morning':return g(null);case'truck':return hAt(21);}return null;}
export const under=hgt;
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='brown'?s:null;};const save=()=>store.set('save',{at:'brown',step:S.step,f:{...S.f},time:S.time,caught:S.caught});
function step(n){S.step=n;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let mv=0,y0=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10){IN.use=0;closePaper();}});}
const told=()=>store.get('told',null)?.v,s_=(f,h)=>`<p style="font:${f}">${h}</p>`,PEN='22px/1.4 pencil,cursive',TY='19px/1.5 Georgia,serif',BP='24px/1.35 pencil,cursive;color:#1d2f6b';
const NOTE_='<p>Put them out.</p><p>Light the one in the window.</p><p>Do not be found.</p>',
FN=['<b>Night 61.</b> Nothing. They can\u2019t see it\u2019s safe up here, that\u2019s all. Two more lights on the east side.','<b>Night 140.</b> Nothing. Folks asked for their money.','<b>Night 212.</b> Nothing. Bank called. Four more lights.','<b>Night 213.</b> I shut everything off for a minute to change a fuse and I swear to God there was one right there. By the time I got them back on it was gone.','<b>Night 214.</b> More lights.'].map(h=>s_(BP,h)).join(''),
LOG=s_(PEN,'<b>Oct. 26.</b> Child lost off the camp road, 4 in the afternoon. Name of Birdie, 6 years. Eleven out with lanterns by dark. Told them, when she is found I will light the lamp in the window. See it and come in.')+s_(PEN,'<b>Oct. 26, 11:40 p.m.</b> She has walked into camp on her own with no shoes on, wanting supper. Lamp lit. Fog down to the rail. I can\u2019t see my own hand. Rang the bell till the rope broke.')+s_(PEN,'<b>Oct. 27.</b> None in. They wouldn\u2019t quit, not without her. I told them not to.'),
NAMES=['Asa','Minnie','Doc','Big Tom','Little Tom','Harl','Etta','Lottie','Vern','the Reverend','Coy'],
ROLL=s_('26px/1.3 pencil,cursive','<b>Birdie &#10003; in.</b>')+s_('20px/1.2 Georgia,serif;letter-spacing:.08em','OUT')+`<div style="columns:2;font:23px/1.45 pencil,cursive">${NAMES.map((n,i)=>`<div>${n}${i<4?' &#10003;':''}${n==='Coy'?' <span style="font-size:.78em">(her daddy)</span>':''}</div>`).join('')}</div>`,
BIRD=['This is the right oil. The wick wants trimming.','I have come up every October since I could reach the sill. Four have come in. Asa had a cold.','I am eighty-one and they have put a lock on the stairs.','If you are up here, please light it. They only ever wanted to know I was all right.','B.'].map(h=>s_(BP,h)).join(''),
CARD=s_('italic '+TY,'Actual photograph.')+s_(BP,'It\u2019s a flashlight. I held it. D.F.');
// ---- the round map, with your two lines on it. The lookout is in the middle, eight dots to the meter
let AT_=null;const mapXY=(x,z)=>[500+(x-FF[0])*8,500+(z-FF[2])*8];
function roundMap(n){paper(`<canvas width="1000" height="1000" style="width:min(74vh,78vw,560px);display:block;margin:auto;border-radius:50%"></canvas>`,'map');const c=$('sheet').querySelector('canvas'),x=c.getContext('2d');const go_=()=>{x.save();x.beginPath();x.arc(500,500,498,0,7);x.clip();x.drawImage(AT_,.002*AT_.width,(1-.998)*AT_.height,.370*AT_.width,.370*AT_.height,0,0,1000,1000);const pen=(a,b)=>{const d=hyp(b[0]-a[0],b[1]-a[1]),k=1.32;x.strokeStyle='rgba(30,30,36,.82)';x.lineWidth=4.5;x.lineCap='round';x.beginPath();for(let i=0;i<=24;i++){const t=i/24*k;x.lineTo(a[0]+(b[0]-a[0])*t+Math.sin(i*2.1)*.9,a[1]+(b[1]-a[1])*t+Math.cos(i*1.7)*.9);}x.stroke();};const C=mapXY(CAMP[0],CAMP[1]);pen([500,500],C);if(n>1){pen(mapXY(...SCOPES[2]),C);x.strokeStyle='rgba(165,24,18,.0)';x.lineWidth=4;x.strokeStyle='rgba(30,30,36,.85)';x.beginPath();x.ellipse(C[0],C[1],24,21,.4,0,6.6);x.stroke();}x.restore();};if(AT_)go_();else{AT_=new Image();AT_.onload=go_;AT_.src='s10/print.webp';}snd.play('pencil',{v:.5,id:'pen'});setTimeout(()=>snd.stop('pen',.2),900);}
// ---- the small things on the screen that only this stop has
let elS,elR,elO;function ui(){const mk=(id,h)=>{const d=document.createElement('div');d.id=id;d.innerHTML=h||'';d.hidden=true;$('hud').prepend(d);return d;};elS=mk('scp');elR=mk('tck');elO=mk('brm','<p>Are you somewhere bright? This part is played in the dark.</p><button data-b="1">Yes, lift the starlight</button><button data-b="0">No, leave it dark</button>');$('hud').append(elO);
 for(const b of elO.querySelectorAll('button'))b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();offer(+b.dataset.b);});
 const st=document.createElement('style');st.textContent=`#scp{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#0000 0,#0000 min(33vh,40vw),#000d min(36vh,43vw),#000 min(40vh,47vw));pointer-events:none}#scp.gl{background:radial-gradient(circle at 50% 50%,#0000 0,#0000 min(33vh,40vw),#000d min(36vh,43vw),#000 min(40vh,47vw)),repeating-conic-gradient(from 200deg at 50% 104%,#0000 0 1.6deg,#0a0806aa 1.9deg 2.3deg,#0000 2.8deg 4.3deg),radial-gradient(circle at 46% 55%,#c9d0cdd0,#8f979899 min(30vh,36vw),#4a505299)}#scp::after{content:"";position:absolute;left:50%;top:50%;width:1px;height:min(66vh,80vw);transform:translate(-50%,-50%);background:#0007}
#tck{position:absolute;right:calc(18px + var(--r));top:calc(58px + var(--t));padding:12px 18px 12px 16px;background:linear-gradient(170deg,#d9cdaa,#b9a980);color:#2a211a;font:21px/1.32 pencil,cursive;box-shadow:0 8px 30px #000a;transform:rotate(1.4deg);pointer-events:none}#tck b{font-weight:400;display:inline-block;min-width:22px}
#brm{position:absolute;left:50%;bottom:calc(20px + var(--b));transform:translateX(-50%);width:min(440px,calc(100% - 32px));display:grid;gap:9px;z-index:6;text-align:center}#brm[hidden],#scp[hidden],#tck[hidden]{display:none}#brm p{margin:0 0 2px;font-size:18px;text-shadow:0 1px 6px #000}#hud #brm button{position:static;width:auto;height:50px;border-radius:10px;font:17px Georgia,serif;pointer-events:auto;background:#0c0b0acc}
#hud:has(#brm:not([hidden])) #stick,#hud:has(#brm:not([hidden])) #bUse,#hud:has(#brm:not([hidden])) #bLight,#hud:has(#brm:not([hidden])) #say{display:none!important}@media(max-aspect-ratio:3/4){#tck{left:calc(14px + var(--l,0px));right:calc(64px + var(--r));top:calc(46px + var(--t));columns:2;column-gap:10px;white-space:nowrap;font-size:17px;line-height:1.25;padding:8px 14px;transform:rotate(.5deg)}}@media(max-height:420px){#tck{font-size:16px;top:calc(12px + var(--t));right:calc(112px + var(--r));padding:8px 14px}}#sheet.map{width:auto;padding:16px}`;document.head.append(st);
 const im=new Image();im.onload=()=>AT_=im;im.src='s10/print.webp';}
function offer(v){if(!S.of)return;S.of=0;elO.hidden=true;P.lock=0;grab();W.lift=v;store.set('lift',v);S.f.of=1;throwIt();}
function tcks(){const f=S.f,n=f.tk||0;elR.innerHTML=NAMES.map((a,i)=>`<div><b>${i<4+n?'&#10003;':''}</b> ${a}</div>`).join('');}
// ---- the breakers
function throwIt(){W.lev=1;pl('brk10',PANEL,1);after(.12,()=>{W.ab=0;snd.play('off10',{v:1});});snd.stop('buzz',.4);step('eyes');torch.on=false;W.ad=0;S.f.nt=0;after(1.2,()=>say('Half the mountain goes out.',4));after(5.6,()=>{if(!torch.on)say('Nothing. Wait.',4);});party('far');}
// ---- what can be touched
let HOT=[];const door=(k,x,z,y)=>({p:[x,y+1.1,z],r:2.1,wide:1,lab:()=>W.d[k].to<.5?'Open the door':null,act(){W.d[k].to=1;pl('creak'+(k==='g'?1:2),[x,y+1,z],.6);}});
const NL=()=>'Too dark to read. You need your light',needs=(l)=>dark()<.4||W.day||torch.on||S.f.tw&&inCab()?l:'It is too dark to read this',canRead=()=>dark()<.4||W.day||torch.on;
const read=(h,cls,then)=>{if(!canRead()){say('You would need your light for that.',3.2);return;}if(torch.on&&HUNT[S.step])S.glare=1.6;paper(h,cls);S.onRead=then||null;};
export function build(){ui();wbuild();setTrees(TREES);HOT=[
 {p:[NOTE[0],1.46,11.25],r:2.6,pri:1,wide:1,lab:()=>'Read the note',act(){read(NOTE_,'red',()=>{if(S.step==='note')step('scope');});}},
 door('g',GEN[1],5.88,GF),door('p',9.46,SHOP[3],SHF),
 {p:[SCOPES[2][0],1.24,SCOPES[2][1]+.2],r:2.2,pri:1,wide:1,lab:()=>S.sc?null:S.step==='scope'||S.step==='second'?'Look through the telescope':null,act(){scopeIn();}},
 {any:1,lab:()=>S.sc?(S.sc.gl?null:S.sc.hit?'Draw the line':'Step back'):null,act(){if(S.sc.hit)secondLine();else scopeOut();}},
 {any:1,lab:()=>S.ff?(S.ff.hit?'Draw the line':'Step back'):null,act(){if(S.ff.hit)firstLine();else ffOut();}},
 {p:[PANEL[0],PANEL[1],PANEL[2]],r:2.2,pri:1,wide:1,lab:()=>S.step==='shed'?'Pull the breaker':null,act(){if(!S.f.of&&!store.get('lift',null)){S.of=1;elO.hidden=false;P.lock=1;P.vx=P.vz=0;release();}else throwIt();}},
 {p:[PANEL2[0],PANEL2[1],PANEL2[2]],r:2.0,pri:.6,wide:1,lab:()=>(S.step==='shed'||S.step==='eyes')&&!S.f.sb?'Try the other one':null,act(){S.f.sb=1;snd.play('stub10',{v:.7});say('The handle has snapped off. SLOPE, it says. That bank will have to be put out down there.',5.5);}},
 {p:[GEN[1]-.1,1.75,6.9],r:2.2,pri:.4,wide:1,lab:()=>roomAt(P.x,P.z)===2?needs('Read what is taped up'):null,act(){read(FN,'pen');}},
 {p:[11.95,SHF+1.05,5.42],r:2.1,pri:.4,wide:1,lab:()=>roomAt(P.x,P.z)===1?needs('Turn the postcard over'):null,act(){read(CARD,'');}},
 {p:[GATE[0],GATE[1]+.8,GATE[2]+.47],r:2.4,pri:1.4,wide:1,lab:()=>S.step==='tower'&&!S.f.gt&&!up()?'Lift the gate off its hinge':null,act(){S.f.gt=1;W.gate=1;pl('gate10',[GATE[0],GATE[1]+.5,GATE[2]],1,{ref:4});after(1.1,()=>{save();noise(GATE[0],GATE[2]);});}},
 {p:[DESK[0],DESK[1],DESK[2]],r:1.9,pri:.8,wide:1,lab:()=>inCab()&&at('find')&&!S.wa&&!S.ff?needs('Read the lookout\u2019s log'):null,act(){read(LOG,'pen',()=>{S.f.lg=1;save();if(S.f.sh&&!S.f.rf){S.f.rf=1;after(.6,()=>say('No shoes on, wanting supper.',4.5));}});}},
 {p:[FF[0],FF[1],FF[2]],r:1.7,pri:1,wide:1,lab:()=>inCab()&&S.step==='find'&&!S.ff?'Use the sight on the round map':null,act(){ffIn();}},
 {p:[KEPT[0]+.2,KEPT[1],KEPT[2]],r:2.5,pri:1,wide:1,lab:()=>S.step==='camp'&&!S.f.rl?needs('Open the roll book'):null,act(){read(ROLL,'pen',()=>{S.f.rl=1;save();after(.5,()=>say('Eleven went out.',4));});}},
 {p:[KEPT[0]-.25,KEPT[1]+.12,KEPT[2]],r:2.5,pri:.9,wide:1,lab:()=>S.step==='camp'&&S.f.rl&&!S.f.oi?needs('Read the letter by the oil'):null,act(){read(BIRD,'pen',()=>{S.f.oi=1;LOOSE.oil.visible=LOOSE.birdie.visible=LOOSE.roll.visible=false;snd.play('oil10',{v:.7});step('pull');after(.5,()=>say('You take the oil, and the roll.',4));party('all');});}},
 {p:[KEPT[0]+1.1,KEPT[1]-.3,KEPT[2]+.1],r:2.6,pri:.5,wide:1,lab:()=>at('camp')&&!S.f.sh?'Look at what they brought':null,act(){S.f.sh=1;P.lock=1;S.pk={x:KEPT[0]+1.12,y:KEPT[1]-.35,z:KEPT[2]+.12,t:3.2,dy:.75,u:0};say('A doll. A biscuit in a cloth. One small shoe.',5.5);after(3.3,()=>{if(S.f.lg&&!S.f.rf){S.f.rf=1;}});}},
 {p:[KNIFE[0],KNIFE[1]+.1,KNIFE[2]-.1],r:2.5,pri:1.6,wide:1,lab:()=>S.step==='pull'&&!S.pu?'Pull the switch':null,act(){pullIt();}},
 {p:[LAMPW[0],LAMPW[1]+.12,LAMPW[2]],r:1.9,pri:1.2,lab:()=>inCab()&&S.step==='lamp'&&!S.li?(S.f.fl?'Light the lamp':'Fill the lamp'):null,act(){if(!S.f.fl){S.li=1;P.lock=1;S.pk={x:LAMPW[0],y:LAMPW[1]+.1,z:LAMPW[2],t:2.6,dy:.25,u:0};snd.play('pour10',{v:.8});after(.7,()=>say('It smells like somebody\u2019s kitchen.',4.2));after(2.7,()=>{S.li=0;P.lock=0;S.f.fl=1;save();});}else lampLit();}},
 {p:[LAMPW[0]+.72,LAMPW[1]-.02,LAMPW[2]+.06],r:1.9,pri:.3,wide:1,lab:()=>inCab()&&at('lamp')&&!S.wa&&!S.li&&!S.ff?'Feel along the sill':null,act(){const f=found();f.brown=1;store.set('pencil',f);S.pk={x:LAMPW[0]+.7,y:LAMPW[1],z:LAMPW[2],t:1.6,dy:.4,u:0};P.lock=1;after(1.3,()=>paper('<p style="font:600 24px/1.5 Georgia,serif;letter-spacing:.12em;color:#3a2a18;text-shadow:0 1px 0 #efe2bd">OCT 26.<br>THEY NEVER QUIT.<br>I WOULDNT EITHER.<br>P.</p>',''));}},
 {p:[27.75,TF+.5,-5.75],r:2.2,pri:.8,wide:1,lab:()=>inCab()&&S.step==='wait'&&!S.wa?'Sit down':null,act(){sit();}},
 {any:1,lab:()=>S.wa?.ask?'Tick':null,act(){tick_();}},
 {p:[TRUCK[0]-.9,1.4,TRUCK[1]-.2],r:3.0,wide:1,pri:1,lab:()=>S.step==='truck'?'Get in the truck':null,act(){board();}}];}
let TREES=[];export async function loadPeople(){TREES=await fetch('s10/trees.json').then(r=>r.json());await loadSeek();}const release=()=>{try{document.exitPointerLock?.();}catch{}};
// ---- the telescope at the rail
const bear=(x,z)=>Math.atan2(-(CAMP[0]-x),-(CAMP[1]-z));// the yaw that looks from a place to the camp
function scopeIn(){const s=SCOPES[2];S.sc={t:0,gl:S.step==='scope',x:s[0],z:s[1],yaw:S.step==='scope'?0:bear(...s)+.30,p0:P.yaw};P.vx=P.vz=0;P.yaw=S.sc.yaw;P.pitch=S.step==='scope'?-.1:-.10;torch.on=false;elS.className=S.sc.gl?'gl':'';elS.hidden=false;snd.play('scope10',{v:.8});if(S.sc.gl)after(1.0,()=>say('Glare. You can see your own eyelashes.',4.2));S.fv=BASE.fov;}
function scopeOut(){elS.hidden=true;S.sc=null;P.x=SCOPES[2][0];P.z=SCOPES[2][1]+.75;P.yaw=clamp(P.yaw,-.6,.6);cam.fov=BASE.fov;cam.updateProjectionMatrix();}
function scopeTick(dt){const s=S.sc;if(!s)return;s.t+=dt;P.yaw=clamp(P.yaw,-.75,.75);P.pitch=clamp(P.pitch,-.50,.14);W.scy=P.yaw;W.scx=P.pitch;const f=(s.gl?20:13)*(cam.aspect<1?1.35:1);if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix();}
 if(s.gl){if(s.t>4.6){scopeOut();step('shed');}return;}const c=SQ[6],dx=c.lp.x-s.x,dz=c.lp.z-s.z,a=Math.atan2(-dx,-dz),e=Math.atan2(seen(c.lp.y)-cam.position.y,hyp(dx,dz));s.hit=Math.abs(a-P.yaw)<.026&&Math.abs(e-P.pitch)<.05;}
function secondLine(){const f=S.f;scopeOut();f.b2=1;roundMap(2);S.onRead=()=>{step('camp');say('The lines cross in the ravine.',4.6);party('camp');};}
// ---- the fire finder: walk round it and look across
function ffIn(){S.ff={t:0};S.ffN=0;P.vx=P.vz=0;P.pitch=-.20;P.yaw=bear(FF[0],FF[2])-.55;}
function ffOut(){S.ff=null;S.ffN=0;P.x=FF[0]+Math.sin(P.yaw)*.62;P.z=FF[2]+Math.cos(P.yaw)*.62;cabPush(P);}
function ffTick(dt){const s=S.ff;if(!s)return;s.t+=dt;P.pitch=clamp(P.pitch,-.55,.05);W.ff=P.yaw;const c=SQ[6],a=Math.atan2(-(c.lp.x-FF[0]),-(c.lp.z-FF[2]));s.on=Math.abs(Math.atan2(Math.sin(a-P.yaw),Math.cos(a-P.yaw)))<.020;if(s.on)s.w=(s.w||0)+dt;else s.w=0;s.hit=s.on&&torch.on;if(s.w>.6&&!torch.on)S.ffN=1;
 if(!s.on&&!s.ot)for(const q of SQ)if(q.i<6&&q.on&&q.bright>.3){const b=Math.atan2(-(q.lp.x-FF[0]),-(q.lp.z-FF[2]));if(Math.abs(Math.atan2(Math.sin(b-P.yaw),Math.cos(b-P.yaw)))<.015){s.ow=(s.ow||0)+dt;if(s.ow>1){s.ot=1;say('That one is walking. Find the one that keeps to one place.',4.5);}}}}
function firstLine(){const f=S.f;ffOut();f.b1=1;S.glare=2;roundMap(1);S.onRead=()=>{step('second');};}
// ---- the search party: who is where at each part of the night. Coy keeps coming back to the camp
const LOT=[[-9,-9.6],[-2,-9.8],[6,-9.7],[12,-8.8],[15.5,-1.2],[13,3],[4,2],[4,7],[-8,8.6],[-9.4,1],[12.6,12],[5,13]],SLOPE=[[14.8,-10.5],[10,-15],[3,-17],[-3.4,-19.8],[-6,-24],[-1,-28.6],[5,-30.4],[8.4,-34],[4,-38]],WOOD=[[18.2,2.8],[21,5],[24.4,6.2],[31.4,3.6],[34.5,-4],[31.5,-11.6],[23,-12],[18.6,-9.8]],RAV=[[9.6,-44.6],[-8,-41.5],[-9,-36],[12.4,-38],[4,-51],[-5.4,-51],[14.6,-45]],FARR=[[-26,-70],[-8,-78],[14,-74],[34,-66],[2,-66],[24,-84]];
const pat=(q,L,sp=1.05)=>{q.pat=L;q.psp=sp;q.pi=Math.floor(rnd(L.length));};
function put_(i,L,k,sp){const p=L[k%L.length],q=place(i,p[0],p[1]);pat(q,L,sp);q.pi=k+1;return q;}
function party(m){S.pm=m;if(m==='off'){clear();return;}const u=SQ[6];const coy=()=>{const q=SQ[6];if(!q.on||m!==S.pc){place(6,CAMP[0]+.4,CAMP[1]+1.3);q.home=1;pat(q,[[CAMP[0]+.4,CAMP[1]+1.3]]);}};
 if(m==='far'){clear();coy();[0,1,2].forEach(i=>put_(i,FARR,i*2,.9));put_(3,RAV,0);put_(4,RAV,4);S.pc=m;return;}
 if(m==='top'||m==='camp'){coy();put_(0,LOT,2);put_(1,WOOD,3);put_(2,FARR,0,.9);put_(3,m==='camp'?RAV:LOT,m==='camp'?0:8);put_(4,m==='camp'?SLOPE:FARR,m==='camp'?3:4,1);put_(5,m==='camp'?SLOPE:WOOD,6);S.pc=m;if(m==='camp'){u.home=0;pat(u,[[CAMP[0]+.4,CAMP[1]+1.3],[CAMP[0]+.5,CAMP[1]+1.2],[7.2,-37.8],[9.4,-33.6],[7,-37],[CAMP[0]+2.6,CAMP[1]+.6]],.95);u.pi=1;}return;}
 if(m==='all'){[[6,[[11,-37],[13.6,-41],[9.6,-44.8]],0],[5,RAV,1],[4,SLOPE,4],[3,SLOPE,6],[2,SLOPE,1],[1,LOT,3],[0,WOOD,2]].forEach(([i,L,k])=>put_(i,L,k,.95));u.home=0;S.pc=m;}
 if(m==='slope'){[[6,SLOPE,5],[5,RAV,6],[4,RAV,5],[3,RAV,2],[2,LOT,1],[1,LOT,8],[0,WOOD,4]].forEach(([i,L,k],n)=>{const q=SQ[i];if(q.on){pat(q,L,1);q.pi=k;}else put_(i,L,k,1);});S.pc=m;}}
const CALL=['Birdie!','Birdie, honey!','Hold up your light!'];
function noise(x,z){for(const q of SQ)if(q.on&&!q.home&&q.st==='roam'&&hyp(q.x-x,q.z-z)<30&&!S.f.nz){S.f.nz=1;q.st='look';q.tx=x-1.4;q.tz=z;q.t=0;}}
// what each of them does: walk a round, call; come to a light; look where it was; lose it and go on
function seek(dt){const own=lit()&&dark()>.4,H_=HUNT[S.step];let any=0;S.nearest=99;
 for(const q of SQ){if(!q.on||q.st==='up'||q.cab)continue;const fl=flood(q.x,q.z)>.12,dx=P.x-q.x,dz=P.z-q.z,d=hyp(dx,dz),dy=Math.abs((P.y||0)-q.y);q.t+=dt;if(!fl)S.nearest=Math.min(S.nearest,hyp(d,dy));q.stt=(q.stt||0)+q.sp*dt;if(q.stt>.72&&q.near<16){q.stt=0;pl((up()&&dy>3?'st_leaf':'st_'+surf(q.x,q.z)==='st_grav'?'st_grav':'st_leaf')+(1+Math.floor(rnd(3))),[q.x,q.y,q.z],.5,{r:rnd(.8,.95)});}
  if(!H_||S.got||fl&&q.st==='roam'){if(q.st!=='roam')q.st='roam';}
  const seesLight=own&&H_&&!fl&&hyp(d,dy)<TUNE.see*(S.glare>0?1.2:1);
  if(q.st==='roam'){q.up=q.stop>0?1:0;q.look=null;if(q.stop>0){q.stop-=dt;go(Object.assign(q,{way:[]}),0,dt);if(q.stop<=0)q.stop=0;}else{if(!q.way.length){q.pi=(q.pi+1)%q.pat.length;const p=q.pat[q.pi];q.way=[[p[0]+rnd(-.7,.7),p[1]+rnd(-.7,.7)]];if(rnd()<.55||q.home){q.stop=rnd(2.2,4.6)*(q.home?2.5:1);if(H_&&!S.got&&q.near<30&&S.sayT<=0&&!S.reading&&!S.sc&&!S.ff&&S.t-(S.cl||-20)>13&&!fl){S.cl=S.t;say('\u201c'+CALL[Math.floor(rnd(3))]+'\u201d',2.6);}}}go(q,q.psp,dt);if((q.sk=(q.sk||0)+dt)>1.6){if(q.stop<=0&&hyp(q.x-(q.ox||0),q.z-(q.oz||0))<.5)q.way=[];q.ox=q.x;q.oz=q.z;q.sk=0;}}
   if(H_&&seesLight){q.st='see';q.t=0;q.up=1;}
   // walking close to one of them is as good as a light
   else if(H_&&!fl&&!up()&&dy<2.2&&S.t>(S.gr||0)&&S.t>(q.cool||0)&&d<(P.sp<.35?TUNE.still:P.run?TUNE.run_:TUNE.move)*(S.caught>5?.55:S.caught>2?.78:1)*(Math.abs(P.x-TX)<3.6&&Math.abs(P.z-TZ)<3?.6:1)&&dark()>.35){q.st='see';q.t=0;q.cl=1;q.tx=P.x;q.tz=P.z;}}
  if(q.st==='see'){any=1;q.up=1;q.look=cam.position;const live=own||d<(P.sp<.35?1.25:2.4)&&dy<2.2;if(live){q.tx=P.x;q.tz=P.z;q.lo=0;}else{q.lo=(q.lo||0)+dt;}
   if(q.t<(q.cl&&!own?1.7:1.0)){q.way=[];face(q,q.tx,q.tz,3,dt);go(q,0,dt);if(q.t-dt<=0||!q.sd){q.sd=1;if(S.t-(S.th||-20)>9&&S.sayT<2){S.th=S.t;say(q.cl||d<6?'\u201cDon\u2019t you move, we\u2019re coming!\u201d':'\u201cThere! There she is!\u201d',3);}}}
   else{const far=d>9||up();let tx=q.tx,tz=q.tz;if(up()){const f=own&&!SQ.some(o=>o!==q&&(o.st==='up'||o.st==='see'&&o.i<q.i));tx=f?TX-3.6:TX-7.5-q.i*.5;tz=f?TZ+1.3:TZ+.4+(q.i%3)*1.3;}q.way=[[tx,tz]];const r=go(q,(own?TUNE.come*(far?1.05:1):TUNE.feel)*(S.caught>1?.88:1),dt);
    if(up()&&hyp(q.x-tx,q.z-tz)<.6){if(own&&tx>TX-4&&!SQ.some(o=>o.st==='up')){q.st='up';q.s=0;q.dn=0;}else if(!own&&q.lo>1){q.st='look';q.t=0;}}
    else if(!live&&(hyp(q.x-q.tx,q.z-q.tz)<.8||q.lo>9)||!own&&q.t>8){if(q.t>8)q.cool=S.t+12;q.st='look';q.t=0;}
    if(d<TUNE.catch&&dy<1.4&&!up())caught(q);}}
  if(q.st!=='see')q.sd=0;
  if(q.st==='look'){q.up=1;q.look=null;if(q.tx!==undefined&&q.t<14&&hyp(q.x-q.tx,q.z-q.tz)>1&&!q.arr){q.way=[[q.tx,q.tz]];go(q,1.3,dt);}else{q.arr=1;q.way=[];go(q,0,dt);q.yaw+=Math.sin(q.t*.9)*.5*dt;q.lk=(q.lk||0)+dt;if(q.lk>3.6||q.t>16){q.st='roam';q.t=0;q.cool=S.t+7;q.lk=q.arr=q.cl=0;q.way=[];q.up=0;let b=0,bd=-1;q.pat.forEach((p,k)=>{const e=hyp(p[0]-P.x,p[1]-P.z);if(e>bd&&e<34){bd=e;b=k;}});q.pi=(b+q.pat.length-1)%q.pat.length;}}
   if(seesLight||H_&&!fl&&!up()&&S.t>(q.cool||0)&&dy<2.2&&d<(P.sp<.35?.9:1.8)){q.st='see';q.t=0;q.arr=q.lk=0;}}}
 // the one who climbs after a light in the tower, and goes back when it is out
 const c=SQ.find(q=>q.st==='up'&&!S.wa);S.climb=c&&up()?1:0;if(c&&S.step!=='wait'){any=1;c.up=1;c.look=cam.position;c.dn=own?0:(c.dn||0)+dt;const ps=P.at==='st'?P.s:inCab()?STL:0;const to=c.dn>1.4?0:P.at==='st'&&P.s<c.s?0:STL;climb(c,to,c.dn>1.4?1.9:1.1,dt);c.stt=(c.stt||0)+c.sp*dt;if(c.stt>.5){c.stt=0;pl('bst'+(1+Math.floor(rnd(3))),[c.x,c.y,c.z],.7,{ref:3});}if(!S.f.cl){S.f.cl=1;say('Somebody is on the stairs. Put your light out.',4.5);}if(c.dn<=1.4&&(P.at==='st'?Math.abs(P.s-c.s)<1:inCab()&&c.s>STL-.3)||P.at==='st'&&Math.abs(P.s-c.s)<.8)caught(c);if(c.s<=0&&to===0){c.st='look';c.t=0;c.tx=c.x-2;c.tz=c.z+1;c.dn=0;}}
 S.seen=damp(S.seen||0,any?1:0,any?6:1.2,dt);if(any&&own&&!S.f.sn){S.f.sn=1;after(.2,()=>{});}}
// ---- your eyes
function eyes(dt){let g=0;const D=dark();if(W.dayV>.1){W.ad=1;return;}if(D<.45)g=1;else if(torch.on)g=.75;else if(W.lampV>.3&&inCab())g=.35;let l=0;for(const q of SQ)if(q.on&&q.bright>.3&&q.near<7){l=Math.max(l,ss(7,1.5,q.near));}
 const w=W.ad;if(g===1)W.ad=damp(W.ad,0,4,dt);else{const top=1-Math.max(g,l*.55);if(W.ad>top)W.ad=damp(W.ad,top,torch.on?5:2,dt);else W.ad=Math.min(top,W.ad+dt/TUNE.adapt*(P.sp>.4?.62:1.05)*(S.step==='eyes'?.62:1));}
 if(HUNT[S.step]&&w>.62&&W.ad<.34&&!S.gn&&!torch.on){S.gn=1;}if(W.ad>.7)S.gn=0;
 if(S.step==='eyes'){const f=S.f;if(torch.on&&!f.te&&S.time>0){f.te=1;say('Gone. Wait again.',3.4);}if(!torch.on)f.te=f.te&&W.ad>.3?0:f.te;if(W.ad>.42&&!f.e1){f.e1=1;say('There\u2019s a rail. There\u2019s a path. There is a great deal of sky.',5.4);}
  if(W.ad>.66&&!f.e2&&f.e1&&S.sayT<=0&&roomAt(P.x,P.z)!==2&&P.z<4){f.e2=1;say('A light, on the ridge, moving. It stops when it calls.',5.6);after(6.2,()=>say('\u201cBirdie!\u201d',3));after(8.4,()=>{step('tower');party('top');});}
  if(f.e1&&!f.e2&&W.ad>.9&&!f.e3){f.e3=1;f.w0=S.time;}if(f.e3&&!f.e2&&S.time-f.w0>25){f.e2=1;step('tower');party('top');}}}
// ---- the last bank, by hand
function pullIt(){S.pu=.01;P.lock=1;P.vx=P.vz=0;W.kn=1;snd.play('knife10',{v:1});torch.on=false;
 // they were beside you all along
 [[6,3.1,.4],[5,-3.6,1.2],[4,1.2,-3.4],[3,-1.8,-4.4],[2,5.6,-1.8],[1,-6.0,-2.2],[0,.6,5.0]].forEach(([i,x,z])=>{const q=place(i,KNIFE[0]+x,KNIFE[2]+z,{vis:0});q.yaw=Math.atan2(-(KNIFE[2]-q.z),KNIFE[0]-q.x);q.up=1;q.st='halt';q.look=cam.position;});
 after(.15,()=>{W.c=0;snd.play('off10',{v:1});snd.stop('gen',1.4);});after(3.0,()=>say('Seven lights, all at once. They can see each other.',5.4));after(8.8,()=>say('They have stopped calling.',4));after(11.5,()=>{P.lock=0;S.pu=0;W.ad=Math.max(W.ad,.55);step('home');for(const q of SQ){q.st='roam';q.up=0;q.look=null;}party('slope');for(const q of SQ){const d=hyp(q.x-P.x,q.z-P.z);q.way=[[P.x+(q.x-P.x)/d*8,P.z+(q.z-P.z)/d*8]];}});}
function pullTick(dt){if(!S.pu)return;S.pu+=dt;const o=S.pu;if(o>1.6&&o<5.2)softLook(KNIFE[0]+1.8,KNIFE[1]+.05,KNIFE[2]-2.6,1.5,dt);for(const q of SQ){if(q.st!=='halt')continue;go(q,0,dt);const b=SQ[(q.i+3)%7];if(o>3.4){q.look=b.lp;face(q,b.x,b.z,1.4,dt);}if(o>8)q.up=0;}}
// ---- the lamp in the window, and who comes to it
function lampLit(){S.f.tw=1;S.li=1;P.lock=1;torch.on=false;S.pk={x:LAMPW[0],y:LAMPW[1]+.2,z:LAMPW[2],t:3.0,dy:.2,u:0};snd.play('match',{v:.6});after(.7,()=>{W.lamp=1;pl('lamp10',LAMPW,.7);});after(2.0,()=>say('One light, in the window.',4.6));
 const from=[[17,-22],[5,-27],[-6,-25],[12,-33],[-2,-34],[22,-20],[1,-40]];from.forEach((p,i)=>{const q=place(i,p[0],p[1]);q.st='halt';q.up=1;q.yaw=1.6;});after(5.4,()=>{S.li=0;P.lock=0;step('wait');for(const q of SQ){q.st='home';q.way=[[21,-7.6],[23.6,-3.8]];}say('Seven lights turn around.',5);});}
function homeTick(dt){for(const q of SQ)if(q.st==='halt'&&!S.pu){face(q,TX,TZ,.9,dt);go(q,0,dt);}else if(q.st==='home'){q.up=0;if(q.way.length)go(q,1.55,dt);else{q.hq=1;go(q,0,dt);face(q,TX,TZ,2,dt);if(q.i!==0){q.x+=(23.2-.5*(q.i%3)-q.x)*.4*dt;q.z+=(-3.6+.75*(q.i-3)-q.z)*.4*dt;}}}}
const SEAT=[27.46,-5.72],ARR=[0,1,2,3,4,5,6],LINE=['Little Tom.','Harl.','Etta.','Lottie, and my feet are wet.','Vern.','Reverend, if you\u2019re writing it down.'];
function sit(){S.wa={t:0,sit:1,n:-1,ph:'gap',u:0};P.lock=1;P.vx=P.vz=0;tcks();elR.hidden=false;S.low0=0;put('roll',[28.45,DESK[1]+.012,-6.12],.5,-Math.PI/2);LOOSE.log1.visible=LOOSE.log2.visible=false;S.f.tk=0;}
function next(){const w=S.wa;w.n++;w.ph='up';w.u=0;w.ask=0;const q=SQ[w.n];Object.assign(q,{on:true,st:'up',s:STL-(w.n===6?10.5:w.n?5.4:8.6),up:1,look:null,cab:0,vis:1,fade:1,lan:1});q.x=0;climb(q,q.s+.01,1,.001);}
function waitTick(dt){const w=S.wa;if(!w)return;w.t+=dt;w.u+=dt;P.x=damp(P.x,SEAT[0],3,dt);P.z=damp(P.z,SEAT[1],3,dt);S.low=damp(S.low||0,.62,2.5,dt);if(w.t<2.2)lookAt(28.2,TF+.4,-3.6,2,dt);
 if(w.ph==='gap'&&w.u>(w.n<0?7:w.n===5?10:1.2)&&w.n<6){if(w.n<5||SQ[6].on)next();}
 const q=SQ[w.n];if(!q)return;
 if(w.ph==='up'){climb(q,STL,w.n===6?.85:1.15,dt);q.stt=(q.stt||0)+q.sp*dt;if(q.stt>.52){q.stt=0;pl('bst'+(1+Math.floor(rnd(3))),[q.x,q.y,q.z],.8,{ref:3});}if(q.s>=STL-.02){q.cab=1;q.st='cab';q.y=TF;w.ph='in';w.u=0;q.way=w.n===6?[[28.72,-4.6],[28.40,-5.34]]:[[28.72,-4.45]];q.up=w.n===6?0:.6;}}
 else if(w.ph==='in'){go(q,1.0,dt,1);q.y=TF;q.look=cam.position;if(!q.way.length){face(q,P.x,P.z,2.4,dt);if(w.u>1.7&&!w.sd){w.sd=1;if(w.n<6){say('\u201c'+LINE[w.n]+'\u201d',60);w.ask=1;}else{say('\u201cCoy.\u201d',4);w.ph='coy';w.u=0;}}}}
 else if(w.ph==='gone'){q.look=null;go(q,.95,dt,1);q.y=TF;if(!q.way.length&&!w.bl){w.bl=.01;face(q,LAMPW[0],LAMPW[2],3,dt);}if(w.bl){w.bl+=dt;face(q,LAMPW[0],LAMPW[2],3,dt);if(w.bl>.9&&q.lan){q.lan=0;pl('blow10',[q.x,q.y+1.4,q.z],.7);}if(w.bl>1.5)q.fade=Math.max(0,q.fade-dt*.75);if(q.fade<=0){q.on=false;w.bl=0;w.ph='gap';w.u=0;}}}
 else if(w.ph==='coy'){// he comes to the book himself
  q.y=TF;const u=w.u;if(u<3){face(q,28.5,-6.3,2,dt);q.look=LOOSE.roll.position;}q.pt=u>.6&&u<7.4?(w.pt||=V(28.36,DESK[1]+.05,-6.0)):null;if(u<6.6)lookAt(28.42,DESK[1]+.12,-5.95,1.5,dt);
  if(u>1.2&&!w.c1){w.c1=1;S.f.tk=7;tcks();snd.play('pen10',{v:.6});say('He puts his finger on the top line, and keeps it there.',5);}
  if(u>7&&u<16){face(q,P.x,P.z,2,dt);q.look=cam.position;q.up=.38;lookAt(q.x,TF+1.52,q.z,1.6,dt);}
  if(u>10.5&&!w.c2){w.c2=1;say('\u201cNo. Somebody\u2019s already found this one.\u201d',5.4);}
  if(u>17){q.up=damp(q.up,.75,2,dt);}if(u>18.5&&q.lan){q.lan=0;pl('blow10',[q.x,q.y+1.4,q.z],.9);}if(u>19.4)q.fade=Math.max(0,q.fade-dt*.6);
  if(u>22.4&&!w.c3){w.c3=1;q.on=false;elR.hidden=true;say('Eleven.',4);}if(u>27)S.fadeTo=1;if(u>30.4){S.wa=null;morning();}}
 if(w.ph!=='coy'&&w.t>2.2&&w.n>=0&&(w.ph==='up'||w.ph==='in')){const p=q.lp;if(q.s>STL-6)softLook(p.x,Math.max(TF+.3,p.y),p.z,.55,dt);}}
function tick_(){const w=S.wa;w.ask=0;w.sd=0;S.f.tk=w.n+1;tcks();snd.play('pen10',{v:.6});say('');const q=SQ[w.n];w.ph='gone';w.u=0;q.way=[[28.55,-5.3],[28.0,-6.35],[27.35,-6.42]];q.up=.2;}
function softLook(x,y,z,k,dt){if(P.turn>.0005)S.mt=S.t;if(S.t-(S.mt||-9)<2)return;lookAt(x,y,z,k,dt);}
// ---- day
function morning(){clear();elR.hidden=true;Object.assign(W,{day:1,dayV:.9,ab:0,abV:0,c:0,cV:0,lamp:1,lampV:1,ad:1,kn:1,lev:1,gate:1,gateV:1});P.at='cab';P.lock=0;S.low=0;P.x=27.6;P.z=-5.6;P.y=TF;P.yaw=.5;P.pitch=-.16;torch.on=false;S.f.tk=7;resetYard();snd.stop('night',2);snd.stop('dread',1);snd.stop('gen',.1);snd.play('dawn10',{loop:true,id:'dawn',v:.7,fade:4});S.fadeTo=0;step('morning');after(2.2,()=>say('Nobody on the ridge.',5));}
function board(){S.mode='end';P.lock=2;P.at=0;S.en={t:0};S.fadeTo=1;pl('door',[3.6,1.2,24],.6);say('');}
function endTick(dt){const e=S.en;e.t+=dt;const t=e.t;if(t>1.7&&!e.a){e.a=1;snd.play('engine',{loop:true,id:'eng',v:.14,fade:1});e.f=BASE.fov;S.fadeTo=0;W.day=.42;W.dayV=.42;resetYard();}
 if(t>1.6){const k=ss(1.7,13,t),p=[21.4-1.2*k,TF+.9+.3*k,-19.0+1.0*k],q=[LAMPW[0]+.1,LAMPW[1]+.15,LAMPW[2]];P.x=p[0];P.z=p[2];P.y=p[1]-TUNE.eye;P.yaw=Math.atan2(-(q[0]-P.x),-(q[2]-P.z));P.pitch=Math.atan2(q[1]-p[1],hyp(q[0]-P.x,q[2]-P.z));cam.fov=(e.f||66)*(.62-.12*k);cam.updateProjectionMatrix();}
 if(t>4&&!e.l){e.l=1;say('You leave the lamp lit.',5);}if(t>11.4&&!e.n){e.n=1;say('');paper(told()?'<p>Good. That is ten.</p>':'<p>That is ten.</p>','red');}if(t>12.4)S.fadeTo=1;if(t>15.4){cam.fov=BASE.fov;cam.updateProjectionMatrix();S.mode='off';store.set('save',null);snd.stopAll(3);FX.vig=1;on.end(S.time,S.caught);}}
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null;if(S.reading||S.mode!=='play'||S.got||S.of||S.pk)return;cam.getWorldDirection(fwd);for(const h of HOT){if((P.lock||S.sc||S.ff)&&!h.any)continue;if(h.any){const l=h.lab();if(l){any=h;h.L=l;}continue;}const p=h.p;to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.4)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.70:lerp(.95,.84,clamp(1.25-d*.55))))continue;const l=h.lab();if(!l)continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(any)hot=any;}
function lookAt(x,y,z,k,dt){const yw=Math.atan2(-(x-P.x),-(z-P.z)),d=hyp(x-P.x,z-P.z);P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-k*dt));P.pitch=damp(P.pitch,Math.atan2(y-((P.y||0)+TUNE.eye-(S.low||0)),d),k,dt);}
function peekTick(dt){const k=S.pk;if(!S.wa&&!S.got)S.low=damp(S.low||0,k?k.dy:0,3,dt);if(!k)return;k.u+=dt;lookAt(k.x,k.y,k.z,3,dt);if(k.u>k.t&&!S.reading){S.pk=null;if(!S.li)P.lock=0;}}
const shade=(o,v)=>o.traverse(q=>{const u=q.material?.uniforms?.shade;if(u)u.value=v;});
// ---- the state of things at any point in the night
export function setup(n,f){const i=STEPS.indexOf(n);S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=S.sc=S.ff=S.wa=S.en=S.pk=S.of=S.li=S.pu=null;S.climb=S.gr=0;S.low=S.glare=S.seen=S.nearest=0;S.pc='';$('paper').hidden=true;$('rad').hidden=true;elS.hidden=elR.hidden=elO.hidden=true;P.lock=0;P.at=0;P.s=0;P.vx=P.vz=P.sp=0;reset();clear();setThru(-1);cam.fov=BASE.fov;cam.updateProjectionMatrix();for(const k of['dawn','eng','night','gen','buzz'])snd.stop(k,.2);
 for(const k of['log1','log2','lampb','alid'])shade(LOOSE[k],.12);for(const k of['lever','stub','pcard'])shade(LOOSE[k],.1);LOOSE.pcard.visible=true;
 if(i>=2)W.scy=0;if(i>=3){W.lev=W.levV=1;W.ab=W.abV=0;W.d.g.v=W.d.g.to=1;f.of=1;}if(i<4)f.gt=0;if(i>4)f.gt=1;if(f.gt)W.gate=W.gateV=1;if(i<5)f.b1=0;if(i<7)f.rl=f.oi=0;if(i>8){W.c=W.cV=0;W.kn=W.knV=1;}if(i>7)LOOSE.oil.visible=LOOSE.birdie.visible=LOOSE.roll.visible=false;if(i<=10)f.fl=i===10?f.fl:0;if(i>10){W.lamp=W.lampV=1;f.fl=1;}if(i<12)f.tk=0;if(i===3)f.e1=f.e2=f.e3=f.te=0;
 const q={note:[1.6,20.6,.1],scope:[-.2,12.9,.2],shed:[3.4,-5.7,2.6],eyes:[-12.6,5.7,-1.5],tower:[13,-3.4,-1.5],find:[28.6,-5.0,.9],second:[28.6,-4.6,1.2],camp:[4.6,-6.1,.2],pull:[1.1,-41.9,2.4],home:[-4.7,-21.6,3.1],lamp:[28.5,-4.9,.7],wait:[27.6,-5.7,.3],morning:[27.6,-5.6,.5],truck:[14.4,-3.2,1.6]}[n];P.x=q[0];P.z=q[1];P.yaw=q[2];P.pitch=0;if(['find','lamp','wait','morning'].includes(n)||n==='second'){P.at='cab';P.y=TF;}else P.y=hgt(P.x,P.z);
 W.ad=i>3&&i<13?.75:0;S.wk=null;torch.on=false;torch.k=0;if(i>=3&&i<9)snd.play('gen10',{loop:true,id:'gen',v:.5});party(i===3?'far':n==='tower'||n==='find'||n==='second'?'top':n==='camp'?'camp':n==='pull'?'all':n==='home'||n==='lamp'?'slope':'off');
 if(n==='wait'){[0,1,2,3,4,5,6].forEach(k=>{const p=place(k,22.6+.3*k,-3.8);p.st='home';});}if(n==='morning')morning();if(n==='truck'){Object.assign(W,{day:1,dayV:1,lamp:1,lampV:1,ad:1});snd.play('dawn10',{loop:true,id:'dawn',v:.7,fade:2});}
 S.dangL=S.dangR=0;edges();resetYard();}
function ambience(){if(!at('morning'))snd.play('night10',{loop:true,id:'night',v:.8,fade:2});if(!at('eyes')){snd.play('buzz10',{loop:true,id:'buzz',v:.5,fade:2});}if(!at('home'))snd.play('gen10',{loop:true,id:'gen',v:.5});snd.play('drone',{loop:true,id:'drone',v:.16,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});}
export function start(cont){S.mode='play';const s=cont&&saved();if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('note',{});after(.6,()=>pl('door',[3.6,1.4,24],.6));after(2.0,()=>say('It is brighter than noon. There isn\u2019t a star.',5.6));}ambience();FX.fade=1;S.fadeTo=0;}
// ---- found, by the wrong people
function caught(q){if(S.got||S.mode!=='play')return;S.got={t:0,q};S.caught++;P.lock=2;S.q=[];S.sc=S.ff=null;elS.hidden=true;cam.fov=BASE.fov;cam.updateProjectionMatrix();S.pk=null;torch.on=false;q.up=1;q.look=cam.position;say('\u201cI\u2019ve got her! I\u2019ve got her!\u201d',4);snd.play('grab10',{v:.9});FX.shake=.7;}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const u=g.t,q=g.q;if(!g.b){lookAt(q.lp.x,q.lp.y+.08,q.lp.z,5,dt);if(q.st!=='up'){const d=hyp(q.x-P.x,q.z-P.z);face(q,P.x,P.z,5,dt);if(d>.72){q.x+=(P.x-q.x)/d*dt*.9;q.z+=(P.z-q.z)/d*dt*.9;}q.sp=damp(q.sp,0,5,dt);}FX.vig=1+1.6*ss(0,1.2,u);if(u>1.5)FX.fade=Math.max(FX.fade,ss(1.5,2.6,u));if(u>2.8)g.b=u;return;}
 FX.fade=1;if(u-g.b>.8){S.got=null;P.lock=0;FX.vig=1;const w=S.wk||{x:P.x,z:P.z,y:P.y,at:P.at,s:P.s,yaw:P.yaw};P.x=w.x;P.z=w.z;P.y=w.y;P.at=w.at;P.s=w.s||0;P.yaw=w.yaw;P.pitch=0;P.vx=P.vz=0;for(const o of SQ)if(o.on){o.up=0;o.cl=o.lk=o.arr=0;if(o.st==='up'){o.st='roam';o.x=TX-3.6;o.z=TZ+1.4;o.s=0;}o.st='roam';o.way=[];if(!o.home&&hyp(o.x-P.x,o.z-P.z)<11){let b=null,bd=-1;for(const p of o.pat){const d=hyp(p[0]-P.x,p[1]-P.z);if(d>bd){bd=d;b=p;}}o.x=b[0];o.z=b[1];o.y=hgt(o.x,o.z);}}W.ad=.12;S.seen=0;S.gr=S.t+6;FX.fade=1;S.fadeTo=0;resetYard();save();after(.7,()=>say(S.caught>1?'Put your light out. Stand still until you can see.':'They were so glad. You\u2019re back in the dark, and alone.',6));}}
const edges=()=>{$('eL').style.opacity=S.dangL||0;$('eR').style.opacity=S.dangR||0;};
function sides(dt){let l=0,r=0,n=0;for(const q of SQ)if(q.on&&q.st==='see'&&!S.got){const dx=q.x-P.x,dz=q.z-P.z,d=hyp(dx,dz),k=ss(14,2,d)*.55,s=Math.sin(Math.atan2(-dx,-dz)-P.yaw);l=Math.max(l,k*clamp(.42+s));r=Math.max(r,k*clamp(.42-s));n=Math.max(n,ss(14,2,d));}S.near=damp(S.near||0,n,4,dt);S.dangL=damp(S.dangL||0,l,7,dt);S.dangR=damp(S.dangR||0,r,7,dt);edges();if(S.near>.2&&(S.beatT=(S.beatT||0)-dt)<0){S.beatT=lerp(1,.5,S.near);snd.beat(.5*S.near);}const q=snd.get('dread');if(q)q.vol(HUNT[S.step]?.08+.36*S.near:0,.9);}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;if(S.mode==='end')endTick(0);cam0(dt);common(dt,1);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.mode==='end'){for(const k of['prompt','dot','bUse'])$(k).classList.remove('on');$('obj').textContent='';endTick(dt);P.sp=0;cam0(dt);common(dt);return;}
 S.glare=Math.max(0,(S.glare||0)-dt);walk(dt);pick();$('dot').classList.toggle('on',!!hot&&!hot.any);const L=hot?hot.L:'';$('prompt').classList.toggle('on',!!L);if($('prompt').textContent!==L&&L)$('prompt').textContent=L;if($('useT').textContent!==L)$('useT').textContent=L;$('bUse').classList.toggle('on',!!L);const o=goal();if($('obj').textContent!==o)$('obj').textContent=o;
 if(IN.use&&!S.got&&!S.of){IN.use=0;hot?.act();}if(IN.light){IN.light=0;if(P.lock!==2&&!S.wa&&!S.sc&&!S.li){torch.on=!torch.on;snd.play('click',{v:.5});}}$('bLight').classList.toggle('lit',torch.on);
 if(!S.got){peekTick(dt);scopeTick(dt);ffTick(dt);if(S.pu)pullTick(dt);else if(!S.wa&&!at('wait')&&S.step!=='lamp'||S.step==='lamp'&&!S.li)seek(dt);if(S.li||S.step==='wait')homeTick(dt);waitTick(dt);eyes(dt);spots(dt);}
 gotTick(dt);sides(dt);cam0(dt);common(dt);}
function spots(dt){const f=S.f;
 // the last dark place you stood in with nobody near
 if((S.wt=(S.wt||0)-dt)<0){S.wt=1.5;if(HUNT[S.step]&&dark()>.7&&W.ad>.5&&S.nearest>9&&!torch.on&&!S.sc&&!S.ff)S.wk={x:P.x,z:P.z,y:P.y,at:P.at,s:P.s,yaw:P.yaw};}
 if(S.step==='tower'){if(!f.gt&&!f.pd&&near(GATE[0],GATE[2]+.4,3.4)){f.pd=1;say('Somebody has padlocked the first flight. The hinge is rusted through.',5.4);}if(inCab()){step('find');}}
 if(S.step==='find'&&inCab()&&!f.c1){f.c1=1;after(.8,()=>say('A round map, a sight that turns on a ring, and a window on every side.',5.4));}
 if(HUNT[S.step]&&S.seen>.6&&!f.sw){f.sw=1;after(2.6,()=>say('They have seen you.',3.4));}
 if(S.step==='camp'&&near(CAMP[0],CAMP[1],4.2)&&!f.cf){f.cf=1;say('A cold fire, and the things they brought to show her.',5);}
 if(S.step==='camp'&&P.z<-14&&P.z>-32&&!f.fz&&W.cV>.5){f.fz=1;say('Somebody walks past you, calling. There is nobody there.',5);}
 if(S.step==='pull'&&near(KNIFE[0],KNIFE[2],5)&&!f.al){f.al=1;say('They are all around you. Pull it.',5);}
 if(S.step==='home'&&inCab())step('lamp');if((S.step==='morning')&&!up())step('truck');
 if((S.step==='camp'||S.step==='pull')&&flood(P.x,P.z)>.3&&(S.vt=(S.vt||0)-dt)<0){S.vt=rnd(3.4,6);const a=rnd(6.28),d=rnd(1.6,4);for(let i=0;i<5;i++)after(i*.5,()=>pl('st_leaf'+(1+Math.floor(rnd(3))),[P.x+Math.cos(a+i*.25)*d,P.y,P.z+Math.sin(a+i*.25)*d],.8,{r:.88}));pl('lsq'+(1+Math.floor(rnd(2))),[P.x+Math.cos(a)*d,P.y+1.1,P.z+Math.sin(a)*d],.5);if(S.sayT<=0&&rnd()<.6)say('\u201c'+CALL[Math.floor(rnd(3))]+'\u201d',2.4);}}
function walk(dt){let[mx,mz,run]=axes();S.ax=[mx,mz];if(P.lock||S.sc||S.ff)mx=mz=0;P.run=run&&!P.lock;const l=Math.min(1,hyp(mx,mz)),sp=(P.run?TUNE.run:TUNE.walk)*(K.KeyC||K.ControlLeft?.45:1)*(P.at==='cab'?.8:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1;const ox=P.x,oz=P.z;
 if(P.at==='st'&&!S.got){// on the stairs you can only go up or down, and the view comes round with you
  const p=stairAt(P.s,S.sp||=[]),tx=p[3],tz=p[4],fx=-s,fz=-c,d=fx*tx+fz*tz;if(Math.abs(d)>.22||!S.sd)S.sd=d>=0?1:-1;const v=(-mz+Math.abs(mx)*.0)*S.sd*(P.run?2.5:TUNE.stair)*k;P.vs=damp(P.vs||0,v,9,dt);P.s=clamp(P.s+P.vs*dt,-.01,STL+.01);if(-mz>.3&&(P.turn||0)<.004){const q=stairAt(clamp(P.s+.35*S.sd,0,STL),[]),a=Math.atan2(-q[3]*S.sd,-q[4]*S.sd);P.yaw+=clamp(Math.atan2(Math.sin(a-P.yaw),Math.cos(a-P.yaw)),-2.6*dt,2.6*dt);const slope=q[4]?0:.0;P.pitch=damp(P.pitch,S.sd>0?.06:-.22,1.2,dt);}
  P.x=p[0];P.z=p[2];P.y=damp(P.y??0,p[1],14,dt);P.sp=Math.abs(P.vs);if(P.s>=STL&&P.vs>.05){P.at='cab';P.y=TF;P.x=TX+1.72;P.z=TZ+1.30;P.vx=P.vz=0;P.vs=0;resetYard();}else if(P.s<=0&&P.vs<-.05){P.at=0;P.x=TX-3.15;P.z=TZ+1.42;P.vs=P.vx=P.vz=0;resetYard();}}
 else{P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);P.x+=P.vx*dt;P.z+=P.vz*dt;
  if(P.at==='cab'){const ix=P.x-TX,iz=P.z-TZ;if(!S.wa&&!P.lock&&ix<1.60&&iz>.98&&iz<1.88&&P.vx<-.15&&ox-TX>=1.40){P.at='st';P.s=STL-.05;S.sd=-1;P.vs=-.5;}else{cabPush(P);P.y=TF;}}
  else{if(P.lock!==2)push(P,.20);if(S.f.gt&&W.gateV>.9&&!P.lock&&P.x>TX-2.78&&P.x<TX-2.0&&Math.abs(P.z-TZ-1.42)<.55&&P.vx>.1){P.at='st';P.s=.02;S.sd=1;P.vs=.8;}P.y=damp(P.y??0,hgt(P.x,P.z),11,dt);}
  if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);}
 P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.at==='st'?.42:P.run?.98:.70)&&P.sp>.3){P.step=0;const n=P.at==='st'?'bst':P.at==='cab'?'st_wood':'st_'+surf(P.x,P.z);snd.play(n+(1+Math.floor(rnd(3))),{v:(P.run?.6:.36)*(P.at==='st'?.7:.8),r:rnd(.9,1.1)});}P.tr=P.turn;P.turn=0;}
function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;if(S.sc)cam.position.set(S.sc.x+Math.sin(P.yaw)*.0-Math.sin(P.yaw)*.4,1.24,S.sc.z-Math.cos(P.yaw)*.4);else if(S.ff)cam.position.set(FF[0]+Math.sin(P.yaw)*.66,FF[1]+.30,FF[2]+Math.cos(P.yaw)*.66);
 else cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye-(S.low||0)+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.005,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);
 const h=S.sc?.0004:.0025;cam.rotation.set(P.pitch+Math.sin(t*.9)*h+w(),P.yaw+Math.sin(t*.6)*h+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);if(S.fadeTo!==undefined&&!S.got){FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
function common(dt,still){for(const k in DOOR)gate(k,DOOR[k][3],W.d[k].v<.5);wtick(dt,S.t);const r=roomAt(P.x,P.z);setThru((S.step==='find'||S.step==='second')&&(inCab()||S.sc)?6:-1);setRise(inCab()&&!S.wa&&S.step!=='wait'?.30:S.sc?.5:1);BARE.value=damp(BARE.value,inCab()&&W.lampV>.3?1:0,2,dt);seekTick(still?0:dt,S.t);U.GO.value[0].set(P.x,P.z,up()?-9:1,P.y||0);const n1=SQ.reduce((a,q)=>q.on&&q.near<(a?.near??12)&&q.F.g.visible&&q.st!=='up'&&!q.cab?q:a,null);U.GO.value[1].set(n1?.x||0,n1?.z||0,n1?1:-9,n1?.y||0);
 const inn=r>0||inCab(),D=W.dayV,fl=up()?W.abV:flood(P.x,P.z);torch.pow=damp(torch.pow,hot&&!hot.any?15*clamp((hyp(hot.p[0]-P.x,hot.p[2]-P.z)**2)/9,.14,1):inn?6:13,4,dt);torch.k=damp(torch.k,torch.on&&!S.got&&S.mode!=='end'?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torch.mode=0;
 hand.userData.tool=-1;hand.userData.carry=0;handTick(dt,S.t,!S.got&&(torch.on||torch.k>.2)&&!S.wa&&!S.sc&&S.mode!=='end',P.bob*.5,Math.min(1,P.sp/1.7));torchPose(cam.position,cam.quaternion,dt,P.yaw);yardTick(dt);snd.ears(cam);
 const e=lerp(lerp(torch.k>.4?1.5:inCab()?lerp(3.6,1.5,W.lampV):2.3,r?1.1:.80,fl),inCab()?1.15:.82,ss(0,1,D));S.exp=damp(S.exp,e,2.4,dt);FX.expo=S.exp;FX.sat=lerp(.80,.98,Math.max(D,fl));U.amb.value=inn?lerp(.0016,.045,D)+(inCab()?.030:.012)*W.ad*(1-.8*W.lampV)+(inCab()?.022*W.lampV:0):lerp(.0006,.004,D)+.0012*W.ad;const n=snd.get('night');if(n)n.vol((inn?.35:.8)*(fl>.5?.35:1),.6);const g=snd.get('gen');if(g){const d=hyp(P.x+12.7,P.z-5.9,(P.y||0));g.vol(Math.min(.8,3/(1+d*.9)),.2);}const z=snd.get('buzz');if(z)z.vol(.34*W.abV,.2);const dw=snd.get('dawn');if(dw)dw.vol(inn?.3:.7,.6);}
export function render(){draw(S.t);}
export const dbg={get HOT(){return HOT;},setup,caught,step,W,SQ,TUNE,party,place,pullIt,lampLit,sit,next,morning,board,scopeIn,ffIn,flood,offer,get hot(){return hot;}};
