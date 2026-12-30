// Holler Radio: one night, six callers. The rule: while something goes out over the air he stops and listens; when it goes quiet, he walks.
import {$,opt,store,clamp,lerp,damp,ss,rnd,hyp,PHONE} from './util.js';
import {THREE,scene,cam,U,EM,FX,LOOSE,torch,torchPose,captureEnv,draw,setRoom,W as VW,H as VH} from './gfx.js';
import {W,EMI,ARM,F,CT,pin,mapAt,moveThings,dress,poseFerry,lanternAt} from './world.js';import {O,way,GU,beacons} from './outside.js';
import {G,P,IN,K,axes,hooks,grab,release} from './ctl.js';import {nextHint} from './nexthint.js';import {push,path,free,roomOf,sees,dist} from './nav.js';import {snd} from './sound.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI;
export const TUNE={walk:1.75,run:2.7,eye:1.56,grace:4.5,walkT:[38,34,34,32,30,28],doorT:15,inT:8,back:16,thump:13,reach:1.75};
export let VO={},PINS={};export const on={end(){},fail(){}};
export async function loadStory(){VO=await(await fetch('a/voice.json')).json();}
export const CH=[{t:'Midnight',n:'Arbutus Cole, Caney Creek',d:'Nine miles out',base:.03,pin:'caney'},{t:'Half past one',n:'Dwight, Caney tunnel',d:'Six miles out',base:.30,pin:'tunnel'},{t:'Ten till three',n:'Orville, Sizemore Camp',d:'Four miles out',base:.50,pin:'camp'},{t:'A quarter to four',n:'Tammy, the Pic-Pac',d:'One mile out',base:.66,pin:'picpac'},{t:'Twenty past four',n:'Ruth Vance',d:'At the bottom of the hill',base:.80,pin:'station'},{t:'Four forty-one',n:'Line six',d:'The parking lot',base:1,pin:null}];
const PIN={mine:[150,170],caney:[270,330],tunnel:[470,470],camp:[640,600],picpac:[850,700],station:[960,640]};
const REC=[{t:'Slow Train to Bluefield',d:94},{t:'Lamp in the Window',d:99},{t:'Long Way Round',d:94},{t:'Coal Camp Waltz',d:105},{t:'Wayfaring Stranger',d:76}];
export const S={mode:'title',t:0,time:0,ch:0,part:0,f:{},vu:[0,0],near:0,quiet:0,strikes:0,fails:0};
const L={D:0,R:0,W:0,L:0,B:0},LT={D:1.6,R:0,W:.45,L:3,B:1.2},LC={D:[1,.74,.46],R:[1,.10,.05],W:[.45,.62,1],L:[1,.86,.70],B:[1,.75,.45]},FLK={D:0,L:0,B:0};export {L as LAMP};
// ---------- the script runs as generators, so a test can step the clock itself
let RUN=[];const go=g=>{RUN.push({s:[g],w:null});};
function step(r,dt){for(let n=0;n<60;n++){if(typeof r.w==='number'){r.w-=dt;dt=0;if(r.w>0)return true;r.w=null;}else if(typeof r.w==='function'){if(!r.w())return true;r.w=null;}const g=r.s[r.s.length-1];if(!g)return false;const x=g.next();if(x.done){r.s.pop();if(!r.s.length)return false;continue;}if(typeof x.value==='object'&&x.value?.next)r.s.push(x.value);else r.w=x.value;}return true;}
// ---------- what goes out over the air
const A={v:null,line:0,cart:0,reel:0,mic:0};export const AIR=A;
export const onAir=()=>!!S.f.power&&(W.tt.some(T=>T.on&&T.ply)||(A.v&&A.v.air)||A.reel>0||A.line>0||A.net);
const music=()=>W.tt.findIndex(T=>T.on);
function ttStart(i){const T=W.tt[i];if(T.rec==null||T.on)return;for(const[j,o]of W.tt.entries())if(o.on)ttStop(j);if(T.t>.97)T.t=0;T.on=1;T.ply=0;T.at=1.15;snd.play('btn',{v:.5});W.pot['tt'+(i+1)].to=1;}
function ttStop(i,fade=1.2){const T=W.tt[i];if(!T.on)return;T.on=0;T.ply=0;snd.stop('mus'+i,fade);W.pot['tt'+(i+1)].to=0;}
const musV=()=>(roomOf(P.x)==='ctl'?.62:.30)*(S.f.power?1:.35)*(A.v?.16:1),musLP=()=>roomOf(P.x)==='ctl'?9000:roomOf(P.x)==='lob'?1500:2300;
function tables(dt){for(const[i,T]of W.tt.entries()){if(T.on&&!T.ply){T.at-=dt;if(T.at<.35&&!T.nd){T.nd=1;snd.play('needle',{v:.5});}if(T.at<=0){T.ply=1;T.nd=0;snd.play('m_rec'+T.rec,{id:'mus'+i,v:musV(),off:T.t*REC[T.rec].d,lp:musLP()});}}
  if(T.ply){T.t+=dt/REC[T.rec].d;const h=snd.get('mus'+i);if(h){h.vol(musV(),.25);h.tone?.(musLP());}const left=(1-T.t)*REC[T.rec].d;T.left=left;if(left<TUNE.thump&&!T.warn){T.warn=1;snd.play('alarm',{v:.0});}if(left>=TUNE.thump)T.warn=0;if(T.t>=1){T.t=1;ttStop(i,.2);T.run=1;snd.play('runout',{id:'run'+i,loop:true,v:.5});}}
  if(T.run&&(T.on||T.rec==null||music()>=0)){T.run=0;snd.stop('run'+i,.2);}}}
// ---------- talking
function split(t){const q=t.match(/[^.?!,]+[.?!,…]+(\s|$)|[^.?!,]+$/g)||[t],o=[];let b='';for(const s of q){if((b+s).length>84&&b){o.push(b.trim());b='';}b+=s;if(/[.?!]\s*$/.test(s)&&b.length>46){o.push(b.trim());b='';}}if(b.trim())o.push(b.trim());return o;}
const WHO={june:'June',ferrell:'Ferrell, on tape',arbutus:'Arbutus',dwight:'Dwight',orville:'Orville',tammy:'Tammy',ruth:'Ruth',boy:'Line six',vernon:'1953'};
export function* say(id,o={}){const v=VO[id];if(!v)return;const n='v_'+id;snd.want(n);let w=0;yield()=>{w+=1/60;return snd.has(n)||w>2.5||!snd.ctx||window.__manual;};
 const far=roomOf(P.x)!=='ctl';const c=split(v[3]),tot=c.join('').length;let s=0;const cs=c.map(x=>{const r=[s,x];s+=x.length/tot*v[0];return r;});A.v={id,t:0,d:v[0],e:v[1],air:o.air??1,who:v[2],cs};
 const h=snd.play(n,{id:'vo',v:(o.v??(v[2]==='june'?1:.95))*(far?.75:1),lp:far?2600:12000});yield()=>!A.v||A.v.t>=A.v.d||A.v.id!==id;if(A.v?.id===id)A.v=null;cap('');yield o.gap??.35;}
function voice(dt){const v=A.v;if(!v){if(capOn)cap('');return;}v.t+=dt;let c=null;for(const q of v.cs)if(v.t>=q[0])c=q[1];cap(c||'',WHO[v.who]);const far=roomOf(P.x)!=='ctl';snd.get('vo')?.tone?.(far?2600:12000);}
let capOn='';function cap(t,w){if(t===capOn)return;capOn=t;const e=$('say');e.classList.toggle('on',!!t);if(t){e.innerHTML='';if(w){const b=document.createElement('b');b.textContent=w;e.append(b,' ');}e.append(t);}}
export const note=(t,s=5)=>{S.tip=t;S.tipT=s;};
// pick what June says; the line hiss counts as sound for a while, then the air is dead
let pickI=-1;function* choose(ids,o={}){const box=$('pick');box.innerHTML='';pickI=-1;ids.forEach((d,i)=>{const b=document.createElement('button'),t=typeof d==='string'&&VO[d]?VO[d][3]:d;b.innerHTML=`<i>${i+1}</i>`;b.append(t);const f=e=>{e.preventDefault();e.stopPropagation();pickI=i;};b.addEventListener('pointerdown',f);b.onclick=()=>{pickI=i;};box.append(b);});box.hidden=false;S.picking=ids;IN.num=0;if(!o.dead)A.line=o.t||11;
 yield()=>{if(IN.num&&IN.num<=ids.length)pickI=IN.num-1;IN.num=0;return pickI>=0;};box.hidden=true;S.picking=null;A.line=0;snd.play('btn',{v:.3});return pickI;}
function* both(q){const l=q.slice();while(l.length){const g=choose(l.map(x=>x[0]));let r;for(;;){const x=g.next();if(x.done){r=x.value;break;}yield x.value;}const[a,b]=l.splice(r,1)[0];yield say(a);yield say(b);}}
export const pickNow=i=>{pickI=i;};
// ---------- the phone
function* ring(n,o={}){S.ring=n;S.ringT=0;job(o.text||`Line ${n} is ringing. Answer it.`,['phone']);yield()=>S.ans;S.ans=0;S.ring=0;snd.stop('ring',.05);snd.play('pickup',{v:.7});W.hand.visible=false;S.call=n;job('',[]);for(const i of[0,1])ttStop(i,1.6);W.pot.phone.to=1;W.pot.mic.to=1;A.line=9;snd.play('line',{id:'line',loop:true,v:.10,fade:.4});}
function hang(){snd.stop('line',.1);snd.play('hang',{v:.6});W.hand.visible=true;S.call=0;A.line=0;W.pot.phone.to=0;W.pot.mic.to=0;}
export const job=(t,ids=[])=>{S.job=t;S.hot=ids;};
// ---------- things to touch: where, how big, when, what it says, what it does
export const TH={};const th=(id,p,r,when,l,act,room)=>{TH[id]={id,p,r,when,l,act,room:room||roomOf(p.x)};};
let CREW;
function freeTT(){const m=music();for(const i of[0,1])if(W.tt[i].rec==null&&i!==m)return i;return m<0?(S.lastTT===0?1:0):1-m;}
function load(rec){const i=freeTT(),T=W.tt[i];if(T.on)return;const sl=W.slv[rec];for(const o of W.tt)if(o.rec===rec){if(o.on)return;o.rec=null;W.rec[rec].visible=false;}
 if(T.rec!=null){W.slv[T.rec].visible=true;W.rec[T.rec].visible=false;}T.rec=rec;T.t=0;T.run=0;snd.stop('run'+i,.2);S.lastTT=i;sl.visible=false;snd.play('sleeve',{v:.6,at:sl.position.toArray()});snd.want('m_rec'+rec);S.fly={r:rec,i,t:0,a:sl.position.clone()};}
export function buildThings(){
 [0,1,2,3].forEach(i=>th('rec'+i,W.slv[i].position,.10,()=>W.slv[i].visible&&W.slv[i].parent,()=>REC[i].t,()=>load(i)));
 th('rec4',W.slv[4].position,.12,()=>W.slv[4].visible&&S.f.stranger,()=>REC[4].t,()=>{load(4);S.f.got4=1;});
 W.tt.forEach((T,i)=>th('tt'+i,V(T.x-.02,CT+.10,.52),.19,()=>T.rec!=null&&!S.fly,()=>T.on?'Stop the record':'Start the record',()=>{if(T.on){if(T.ply)ttStop(i,.5);}else ttStart(i);}));
 th('phone',V(3.075,CT+.09,.63),.15,()=>S.ring>0,()=>`Answer line ${S.ring}`,()=>{S.ans=1;});
 th('mic',V(2.17,1.13,.89),.12,()=>S.mode==='play'&&!A.v&&!S.call&&S.f.power&&(S.f.opens||S.fill?.length>0&&!(S.micT>0)),()=>S.f.opens?'Open the mic':'Talk on the air',()=>{if(S.f.opens){S.f.opens=0;S.mic1=1;return;}const id=S.fill.shift();S.micT=14;go((function*(){const m=music();W.pot.mic.to=1;yield say(id);W.pot.mic.to=0;})());});
 th('cart',V(.40,CT+.20,1.18),.16,()=>S.f.cart===1,()=>"Play Ferrell's cart",()=>{S.f.cart=2;});
 th('map',V(...mapAt(560,520)),.42,()=>S.f.pinNow,()=>'Mark the map',()=>{const k=S.f.pinNow;S.f.pinNow=0;W.pins.push(pin(...PIN[k]));snd.play('tag',{v:.35,r:.6});});
 th('drawer',V(-2.62,.98,3.40),.20,()=>S.f.drawer===1,()=>'Open the 1953 drawer',()=>{S.f.drawer=2;snd.play('drawer',{v:.8,at:[-2.62,.9,3.3]});});
 th('list',V(-2.62,1.04,3.12),.18,()=>S.f.drawer===3,()=>'Read the shift list',()=>{S.f.drawer=4;});
 th('brk',V(-1.55,1.62,.22),.20,()=>S.f.fix===1,()=>'Reset the breaker',()=>{S.f.fix=2;});
 th('fil',V(-2.80,1.285,1.98),.09,()=>S.f.fix===3,()=>'Filament on',()=>{S.f.fix=4;});
 th('pla',V(-2.80,1.025,1.98),.09,()=>S.f.fix===5,()=>'Plate on',()=>{S.f.fix=6;});
 th('wheel',V(-2.80,1.24,1.12),.13,()=>S.f.fix===7,()=>'Tune it up',()=>{S.tune=(S.tune||0)+1;snd.play('tog',{v:.4,r:.7});});
 th('box',V(-1.38,1.39,3.55),.16,()=>S.f.tape===1,()=>'Take the 1953 tape',()=>{S.f.tape=2;W.box.visible=false;snd.play('box',{v:.7});});
 th('deck',V(4.42,CT+.33,1.62),.24,()=>S.f.tape===2||S.f.tape===3,()=>S.f.tape===2?'Thread the tape':'Play the tape',()=>{S.f.tape++;});
 th('bolt',V(6.63,1.16,.03),.16,()=>S.f.bolt===1,()=>'Bolt the front door',()=>{S.f.bolt=2;});
 th('crew',V(6.15,1.52,3.84),.34,()=>S.f.crew===1,()=>'Count the faces',()=>{S.f.crew=2;});
 th('crate',V(6.96,1.16,1.80),.26,()=>S.f.crate===1,()=>'Look through the dead letters',()=>{S.f.crate=2;});
 for(const k in TH){const t=TH[k],R=t.room==='back'?[-3.5,-.12]:t.room==='lob'?[4.95,k==='crate'?6.5:7.9]:[.12,4.7],c=free(t.p.x,t.p.z,.22,R[0],R[1],.42);t.stand=c;}}
// where a hint leads when its thing is in another room
const DOORS={back:V(-.02,1.15,3.0),lob:V(4.82,1.15,3.05)};
function markAt(id){const t=TH[id];if(!t)return null;const r=roomOf(P.x);if(t.room===r)return t.p;if(r==='ctl')return DOORS[t.room];return DOORS[r];}
const pv=V(),rc=new THREE.Raycaster(),nd=new THREE.Vector2();
const proj=p=>{pv.copy(p).project(cam);const b=pv.z<1&&pv.z>-1;return b?[(pv.x*.5+.5)*innerWidth,(.5-pv.y*.5)*innerHeight]:null;};
function pickAt(x,y,slack){let b=null,bs=1e9;for(const k in TH){const t=TH[k];if(t.room!==roomOf(P.x)||!t.when())continue;const q=proj(t.p);if(!q)continue;const d=cam.position.distanceTo(t.p);if(d>5.6)continue;const px=Math.max(slack,t.r/d*innerHeight/(2*Math.tan(cam.fov*PI/360))*1.15),s=hyp(q[0]-x,q[1]-y);if(s<px){const w=s/px+(d>2.4?.3:0);if(w<bs){bs=w;b=t;}}}return b;}
const near=t=>hyp(P.x-t.p.x,P.z-t.p.z)<TUNE.reach||hyp(P.x-t.stand[0],P.z-t.stand[1])<.32;
function touch(t){if(!t)return;if(near(t)){P.go=null;t.act();return;}P.go={t,path:path(P.x,P.z,t.stand[0],t.stand[1],.2),n:0};if(!P.go.path.length)P.go=null;}
// ---------- papers held up to the light
function paper(k,o={}){S.paper=k;S.paperDone=0;S.paperTap=null;hooks.soft=true;release();$('doc').src='a/doc_'+k+'.webp';$('docT').textContent=o.text||'';const b=$('docB');b.innerHTML='';for(const x of o.btn||[]){const e=document.createElement('button');e.textContent=x;e.onclick=()=>{S.paperTap=x;};b.append(e);}$('paper').hidden=false;snd.play('paper',{v:.6});}
function shut(){S.paper=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});grab();setTimeout(()=>hooks.soft=false,300);}
$('doc').addEventListener('pointerdown',e=>{e.preventDefault();const r=$('doc').getBoundingClientRect();S.paperTap=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];});
export const paperTap=x=>{S.paperTap=x;};
// ---------- the night, part by part. Each part starts from a known state, so a second try begins there.
const needMusic=t=>(function*(){if(music()<0){S.f.sl=1;while(music()<0){const c=W.tt.findIndex(T=>T.rec!=null&&T.t<.97);job(c<0?(t||'Pick a record from the bin by the window.'):'Tap the turntable to start it.',c<0?['rec0','rec1','rec2','rec3']:['tt'+c]);yield()=>music()>=0||(W.tt.findIndex(T=>T.rec!=null&&T.t<.97)!==c);}}job('',[]);})();
function* mark(k,text){S.f.pinNow=k;job(text||'Mark where that call came from on the wall map.',['map']);yield()=>!S.f.pinNow;S.f.pins=W.pins.length;job('',[]);yield 1.2;}
const PARTS=[[
 function*(){A.net=1;S.f.cart=1;S.grace=1e9;yield 2.2;job("Ferrell left a cart in the player. Play it.",['cart']);yield()=>S.f.cart===2;job('',[]);snd.play('clunk',{v:.8});W.cart.position.x-=.030;A.cart=1;A.net=0;yield .8;S.lookRoad=1;yield say('f1',{air:0});yield say('f2',{air:0});S.way=.10;yield say('f3',{air:0});A.cart=0;snd.play('clunk',{v:.6});W.cart.position.x+=.030;yield .6;
  S.f.opens=1;S.grace=9;job('The network feed is over. Open the mic and say good evening.',['mic']);yield()=>S.mic1;job('',[]);W.pot.mic.to=1;yield say('j0');W.pot.mic.to=0;S.grace=14;yield needMusic();S.tut=1;yield()=>W.tt.some(T=>T.ply);yield 3;note('Two tables: put the next record on the other one before this one runs out.',9);yield 9;S.fill=['jw1','jw2'];note('Tap the mic any time to fill a gap yourself.',6);yield 7;},
 function*(){yield*start();yield ring(1);yield say('jp');yield say('a1');yield both([['a_j1','a2'],['a_j2','a3']]);yield say('a4');yield say('a_j3');yield say('a5',{gap:.9});hang();S.grace=2.5;S.lookRoad=1;note("Look out the window. That blue light only moves when you're quiet.",9);yield needMusic();yield mark('caney');}],
 [function*(){yield*start();S.fill=['jw3','jw2'];yield 7;yield ring(2);yield say('jp');yield say('d1');yield both([['d_j1','d2'],['d_j2','d3']]);yield say('d4');yield say('d_j3');yield say('d5',{gap:.8});hang();yield say('d_j4',{air:0});yield needMusic();yield mark('tunnel');},
 function*(){yield*start();S.f.drawer=1;S.fill=['jw1','jw3'];job('Find the 1953 drawer in the back room. It is through the door on your left.',['drawer']);yield()=>S.f.drawer===2;S.drw=1;yield .9;W.list.visible=true;S.f.drawer=3;job('Read the shift list.',['list']);yield()=>S.f.drawer===4;job('',[]);
  paper('list',{text:'Whose number was thirty-one? Tap the name.'});for(;;){yield()=>S.paperTap;const q=S.paperTap;S.paperTap=null;if(Array.isArray(q)){const n=Math.round((q[1]*820-228)/42);if(n===9)break;if(n>=0&&n<12)$('docT').textContent="Not that one. Dwight's tag said thirty-one.";}}$('docT').textContent='Check 31. Harlan Vance. Safe.';yield say('c_list',{air:0});yield .5;shut();S.whisper=1;yield 1.5;note('Twelve down, twelve up. So whose boy was on the road?',7);yield 5;}],
 [function*(){yield*start();S.f.pwrTest=1;S.fill=['jw4','jw1'];yield 6;snd.play('thunder2',{v:.6});light(.35);yield 5;light(1);snd.play('thunder1',{v:1});snd.play('zap',{v:.8});yield .12;power(0);yield 1.2;torch.on=true;snd.play('click',{v:.6});S.slow=1.75;note('The transmitter is down. Nothing you play is going out.',6);
  S.f.fix=1;job('Reset the main breaker in the back room.',['brk']);yield()=>S.f.fix===2;snd.play('breaker',{v:1});S.brk=0;yield .5;S.f.lampB=1;S.f.fix=3;job('Transmitter: switch the filament on.',['fil']);yield()=>S.f.fix===4;snd.play('tog',{v:.7});S.tog1=1;snd.play('txup',{v:.6});job('Let the tubes warm.',[]);yield 4.5;S.f.fix=5;job('Now the plate.',['pla']);yield()=>S.f.fix===6;snd.play('tog',{v:.7});S.tog2=1;snd.play('zap',{v:.35});snd.play('txup',{v:.8});yield 1.2;S.f.fix=7;S.tune=0;job('Turn the tuning wheel until the needle comes up.',['wheel']);yield()=>S.tune>=6;S.f.fix=8;power(1);S.slow=1;job('',[]);yield .6;note("You're back on the air. Get some sound on it!",6);yield needMusic("You're back on. Put a record on, quick.");yield 3;},
 function*(){yield*start();S.fill=['jw4','jw1'];yield ring(3);yield say('jp');yield say('o1');yield both([['o_j1','o2'],['o_j2','o3']]);yield say('o4');yield say('o_j3');yield say('o5',{gap:.9});hang();yield needMusic();yield mark('camp');},
 function*(){yield*start();S.f.tape=1;job("Vernon's 1953 tape is on the shelf in the back room.",['box']);yield()=>S.f.tape===2;job('Take it to the tape deck by the studio glass.',['deck']);yield()=>S.f.tape===3;W.reel[0].visible=true;snd.play('reel',{v:.8});yield 1.4;job('Play it.',['deck']);yield()=>S.f.tape===4;job('',[]);snd.play('clunk',{v:.8});for(const i of[0,1])ttStop(i,.8);W.reelOn=1;W.pot.tape.to=1;A.reel=1;yield 1;yield say('v1');W.reelOn=0;A.reel=0;W.pot.tape.to=0;snd.play('clunk',{v:.5});S.grace=8;yield say('c_tape',{air:0});yield needMusic();yield 4;}],
 [function*(){yield*start();S.fill=['jw2','jw4'];yield 6;yield ring(4);yield say('jp');yield say('t1');yield both([['t_j1','t2'],['t_j2','t3']]);yield say('t4');yield say('t_j3');yield say('t5');yield say('t6',{gap:.5});hang();yield mark('picpac','Mark it. One mile.');yield needMusic();},
 function*(){yield*start();S.fill=['jw3','jw1'];S.f.bolt=1;job('Bolt the front door. Out through the lobby, on your right.',['bolt']);yield()=>S.f.bolt===2;S.bolt=1;snd.play('bolt',{v:1});job('',[]);yield .9;S.stand=[3.4,-.16,-9.5,0];light(1);snd.play('thunder1',{v:.9});yield .5;light(.8);yield 1.4;S.stand=null;snd.play('sting2',{v:.5});yield 1.6;
  S.f.crew=1;job('Vernon hung the crew picture over the bench. Count them.',['crew']);yield()=>S.f.crew===2;paper('crew',{text:'Number Nine, hoot owl shift, taken going down. How many men?',btn:['11','12','13','14']});for(;;){yield()=>S.paperTap&&!Array.isArray(S.paperTap)||(S.paperTap=null);const q=S.paperTap;S.paperTap=null;if(q==='13')break;$('docT').textContent=q==='12'?"That's what the list says. Count them again.":'No. Count again, a row at a time.';}$('docB').innerHTML='';$('docT').textContent='Thirteen.';yield say('c_photo',{air:0});shut();S.tapwin=1;snd.play('knockg',{v:.5,at:[6.2,1.4,0]});yield 1.8;yield needMusic();yield 2;}],
 [function*(){yield*start();S.fill=['jw4','jw1'];yield 5;yield ring(5);yield say('jp');yield say('r1');yield both([['r_j1','r2'],['r_j2','r3']]);yield say('r4');yield say('r5');yield say('r_j3');yield say('r6');yield say('r7',{gap:.9});hang();yield needMusic();yield 1;},
 function*(){yield*start();S.fill=['jw2','jw3'];S.f.crate=1;job('Her letters. Ferrell keeps the dead mail on the lobby counter.',['crate']);yield()=>S.f.crate===2;job('',[]);snd.play('paper',{v:.8});yield .8;paper('letter',{text:'Thirty-four of them. None were ever opened.'});yield say('c_let',{air:0});$('docB').innerHTML='';const b=document.createElement('button');b.textContent='Keep it';b.onclick=()=>{S.paperTap='ok';};$('docB').append(b);yield()=>S.paperTap==='ok';S.paperTap=null;shut();yield .8;yield needMusic();},
 function*(){yield*start();S.f.stranger=1;job("Ruth's song. Wayfaring Stranger, on the library shelf by the back wall.",['rec4']);yield()=>S.f.got4;yield()=>!S.fly;job('Play it for her.',['tt'+W.tt.findIndex(T=>T.rec===4)]);yield()=>W.tt.some(T=>T.rec===4&&T.ply);job('',[]);S.f.pinNow=0;S.hymn=1;yield 9;snd.play('whistle1',{id:'wh',v:.35,at:[1.5,1.2,-7],ref:3});note('Somebody outside knows this one.',6);yield 15;yield()=>{const T=W.tt.find(T=>T.rec===4);return !T||!T.on||T.t>.72;};}],
 [function*(){yield*start();S.near=0;S.grace=1e9;S.fin=1;for(const i of[0,1])ttStop(i,4);snd.stop('wh',2);yield 4;light(.6);snd.play('thunder2',{v:.8});L6(1);yield 3;yield ring(6,{text:'Line six.'});yield 1.2;yield say('e1',{gap:.7});yield say('e2',{gap:.8});yield say('e_j1');yield say('e3',{gap:.8});yield say('e4',{gap:.8});
  S.strikes=0;yield say('k0');const Q=[[['k1a',0],['k1b',1]],[['k2a',0],['k2b',1],['k2c',0]],[['k3a',0],['k3b',1]]],T=['How many men went down?','What was his name?','How old was he?'];
  for(let i=0;i<3;i++){for(;;){job('Read it right. '+T[i],[]);const l=Q[i].slice();const g=choose(l.map(x=>x[0]),{t:20});let r;for(;;){const x=g.next();if(x.done){r=x.value;break;}yield x.value;}job('',[]);yield say(l[r][0]);if(l[r][1])break;S.strikes++;S.f.str=S.strikes;snd.play('sting2',{v:.8});light(.3);yield say(['e5','e6','e7'][S.strikes-1],{gap:.6});if(S.strikes>=3){S.fin=5;yield 1.2;fail(1);yield 1e9;}note(S.strikes===1?"He's standing up. Think back over what the callers told you.":"He's inside. One more wrong and he comes to wait with you.",6);}}
  S.fin=9;yield 1.2;yield say('e8',{gap:1.1});yield say('e9',{gap:.6});yield say('k4',{gap:.8});yield say('e10',{gap:1.4});hang();L6(0);S.endT=0;S.fin=10;snd.play('warm',{id:'warm',loop:true,v:.0});snd.get('warm')?.vol(.4,3);snd.play('whistle',{id:'wh',v:.5,at:[.5,1.2,-8],ref:5});yield 17;S.dawn=1;yield 7;yield say('r8',{gap:2.2});W.tag.visible=true;snd.play('tag',{v:.6,at:[2.62,.8,.8]});yield 5.5;FX.lidTo=0;S.fadeTo=1;yield 3;finish();}]];
function* start(){S.near=0;S.quiet=0;S.door=0;S.ins=0;}
function L6(v){S.six=v;}
function light(k){O.flash.value=Math.max(O.flash.value,k*3);}
function power(v){S.f.power=v;S.f.lampB=v;if(!v){snd.play('txdown',{v:1});snd.stop('hum',.2);}else{snd.play('txhum',{id:'hum',loop:true,v:.5,at:[-3.2,1,1.55],ref:.8});S.brk=0;S.tog1=S.tog2=1;}S.envAll=1;}
// ---------- him
const wp=V(),lp=V(),PC=V(.16,.42,1);
function him(dt){const C=CH[S.ch],air=onAir(),fin=S.fin||0;S.air=air;const T=TUNE.walkT[S.ch]*(S.slow||1);
 if(S.paper&&!air){}else if(air||S.grace>1e8){S.quiet=0;if(S.door>0)S.door=Math.max(0,S.door-dt*3);if(S.ins>0&&!S.failT){S.ins=0;FLK.L=1;snd.play('buzz',{v:.4});S.near=.8;S.door=0;}if(!fin)S.near=Math.max(0,S.near-dt/TUNE.back);}
 else if(S.grace>0)S.grace-=dt;else{S.quiet+=dt;if(S.quiet>TUNE.grace&&!fin&&!S.failT){if(S.near<1)S.near=Math.min(1,S.near+dt/T);else if(S.door<TUNE.doorT){if(S.door===0)S.kn=0;S.door+=dt;S.kn-=dt;if(S.kn<=0){S.kn=4.4;snd.play('knock3',{v:1,at:[6.2,1.3,-.1],ref:3});}}else{if(S.ins===0){snd.play('door',{v:1,at:[6.2,1.2,0],ref:3});S.kn=2.2;}S.ins+=dt;S.kn-=dt;if(S.kn<=0){S.kn=4;snd.play('knockg',{v:1,at:[4.85,1.4,1.4],ref:2.5});}if(S.ins>TUNE.inT)fail(0);}}}
 if(air)S.grace=Math.max(0,S.grace>1e8?S.grace:Math.min(S.grace,1.5));
 const at=lerp(C.base,1,S.near);S.wayV=damp(S.wayV??at,at,fin?.8:2.5,dt);let out=true,vis=S.ch>0||S.lookRoad||S.near>0?1:0,yaw=0;
 if(S.failT){out=false;}
 else if(fin===10){S.endT+=dt;const k=clamp(S.endT/21);S.wayV=lerp(1,.62,k);if(S.endT>21)vis=0;}
 else if(S.ins>0||fin&&S.strikes>=2&&fin<9){out=false;wp.set(5.42,0,1.45);yaw=-PI/2;}
 else if(S.door>0){wp.set(6.22,-.16,-.62);yaw=0;}
 else if(fin||S.hymn){const u=S.strikes>=1&&fin<9?1:0;wp.set(lerp(2.75,2.45,u),-.16,lerp(-1.75,-.62,u));yaw=0;}
 if(S.stand){wp.set(...S.stand);yaw=0;vis=1;}
 const free_=!S.failT&&!S.ins&&!(fin&&fin<10)&&!S.door&&!S.hymn&&!S.stand;if(free_){way(S.wayV,wp);const mv=Math.abs(at-S.wayV)>.001||(!air&&S.quiet>TUNE.grace&&S.near<1)||fin===10;way(clamp(S.wayV+(fin===10?-.01:.01)),lp);yaw=mv?Math.atan2(lp.x-wp.x,lp.z-wp.z):Math.atan2(2.4-wp.x,0-wp.z);if(mv)F.walk=(F.walk||0)+dt;if(S.wayV<.52)wp.y-=.9;}
 if(S.failT)failPose(dt);else{F.g.position.copy(wp);let a=(yaw-F.yaw+PI*3)%(PI*2)-PI;F.yaw+=S.stand||S.ins?a:a*(1-Math.exp(-3*dt));}
 if(free_&&F.walk)F.g.position.y+=Math.abs(Math.sin(F.walk*2.6))*.03;
 F.look=damp(F.look,S.hymn?.10*Math.sin(S.t*.5):0,2,dt);F.nod=S.hymn?.12:0;F.knock=damp(F.knock,S.door>0&&S.kn>3.1||S.ins>0&&S.kn>2.8||0?1+Math.sin(S.t*14)*.5:0,8,dt);F.write=S.failT?1:0;
 dress(out);const dd=hyp(wp.x-2.4,wp.z);F.g.visible=!!vis&&(out?dd<75:true);poseFerry(dt,S.t);lanternAt(lp);
 const k=vis?F.flick:0;S.lk=damp(S.lk??0,k*(S.six||S.ch>4&&fin<10?1.15:1),4,dt);O.gP.value.copy(out?lp:wp.set(0,-50,-200));O.gC.value.copy(PC).multiplyScalar(out?9*S.lk:0);const wdist=lp.z<0||!out?hyp(lp.x-2.4,lp.z):99;U.PL.value[0].copy(lp);U.PC.value[0].copy(PC).multiplyScalar(out?(wdist<14&&lp.z>-14?2.2*S.lk:0):1.6*S.lk);
 if(F.fl){F.fl.value.set(3,7,16).multiplyScalar(S.lk);F.gl.value.set(.05,.12,.3).multiplyScalar(S.lk);}
 // the boy's own small lamp, going home beside him
 const bl=fin===10&&vis;if(O.boy){O.boy.visible=bl;if(bl){way(clamp(S.wayV+.004),wp);O.boyP.value.set(wp.x-.75,wp.y+1.45+Math.abs(Math.sin(S.t*3.1))*.03,wp.z+.1);}}
 GU.gGlow.value.copy(PC).multiplyScalar(out&&wdist<4?1.5*S.lk:0);GU.wipe.value.set(lp.x,lp.y,0);
 const lnt=wdist<16||!out;const h=snd.get('lant');if(lnt&&!h)snd.play('lant',{id:'lant',loop:true,v:.4,at:lp.toArray(),ref:2.5});else if(h){h.at(lp.toArray());h.vol(lnt&&vis?.45:0,.4);}}
export function fail(k){if(S.failT||S.mode!=='play')return;S.failT=.001;S.failK=k;P.lock=1;P.go=null;S.fails++;$('pick').hidden=true;S.picking=null;cap('');A.v=null;snd.stop('vo',.2);snd.stop('ring',.1);if(S.paper)shut();snd.play('txdown',{v:1});RUN=[];
 // a clear spot a step and a half in front of the way she is facing, or the clearest one near it
 let b=null,bs=-1;for(let i=0;i<16;i++){const a=P.yaw+(i%2?1:-1)*(i>>1)*.40,x=P.x-Math.sin(a)*1.25,z=P.z-Math.cos(a)*1.25,d=dist(x,z)>.26&&sees(P.x,P.z,x,z,.05)?3-i*.12:dist(x,z);if(d>bs){bs=d;b=[x,z];}}S.fp=b;}
function failPose(dt){const t=S.failT+=dt;if(t<1.25){F.g.position.set(0,-40,0);U.PC.value[0].set(0,0,0);}else{if(!S.fs){S.fs=1;snd.play('sting',{v:1});FX.shake=.6;}F.g.position.set(S.fp[0],0,S.fp[1]);F.yaw=Math.atan2(P.x-S.fp[0],P.z-S.fp[1]);setRoomF();const a=Math.atan2(-(S.fp[0]-P.x),-(S.fp[1]-P.z));let q=(a-P.yaw+PI*3)%(PI*2)-PI;P.yaw+=q*(1-Math.exp(-7*dt));P.pitch=damp(P.pitch,.13,6,dt);}
 if(t>3.4)S.fadeTo=1;if(t>4.8&&S.mode==='play'){S.mode='over';snd.stopAll(1.5);on.fail(S.failK?'You read it wrong':'He came in to wait','The station went quiet, and he had nothing left to listen to.',S.failK?'':'Keep a second record cued, and start it before the first one runs out.');if(S.failK)$('ep').textContent="That's what they told him before.";}}
function setRoomF(){const r=roomOf(P.x);if(F.rm!==r){F.rm=r;setRoom(F.g,r);}}
function finish(){S.mode='over';store.set('save',{ch:0,part:0,f:{},done:1});store.set('done',1);snd.stopAll(3);const m=Math.floor(S.time/60);on.end('Read right','Ruth Vance left her porch light on for thirty-four years. This morning she turned it off.',`Holler Radio, on the air ${m} min. ${S.fails?`He got in ${S.fails} time${S.fails>1?'s':''}.`:'He never got in.'}`);}
// ---------- chapters
export const saved=()=>store.get('save',null),reached=()=>store.get('far',0);
export function begin(ch,part,f={}){RUN=[];snd.stopAll(.3);Object.assign(S,{mode:'play',ch,part,quiet:0,near:0,door:0,ins:0,grace:6,ring:0,ans:0,call:0,job:'',hot:[],failT:0,fs:0,fly:null,fin:0,strikes:0,stand:null,hymn:0,six:0,drw:0,bolt:ch>3||ch===3&&part>1?1:0,brk:0,tog1:1,tog2:1,slow:1,fill:[],micT:0,mic1:0,lookRoad:ch>0||part>0,dawn:0,endT:0,wayV:undefined,paper:null,tune:0,fadeTo:0,lk:0,tip:''});S.f={power:1,lampB:1,pins:f.pins||0};
 Object.assign(A,{v:null,line:0,cart:0,reel:0,mic:0,net:0});for(const T of W.tt){T.rec=null;T.on=T.ply=T.t=T.run=T.nd=0;T.k=0;}W.rec.forEach(r=>r.visible=false);W.slv.forEach(s=>s.visible=true);W.hand.visible=true;W.reel[0].visible=false;W.reelOn=0;W.list.visible=false;W.box.visible=true;W.tag.visible=false;for(const k in W.pot)W.pot[k].to=0;torch.on=false;U.tI.value=0;
 W.pins=W.pins||[];for(const p of W.pins)scene.remove(p);W.pins=[pin(...PIN.mine)];for(let i=0;i<ch||(i===ch&&i<0);i++)if(CH[i].pin&&W.pins.length<=i+1)W.pins.push(pin(...PIN[CH[i].pin]));if(ch===2&&part>1||ch===3&&part>0||ch===1&&part>0)W.pins.push(pin(...PIN[CH[ch].pin]));
 Object.assign(P,{x:2.4,z:2.15,yaw:0,pitch:-.10,vx:0,vz:0,sp:0,lock:0,go:null});$('pick').hidden=true;$('paper').hidden=true;cap('');FX.fade=1;S.envAll=1;S.envQ=['ctl','back','lob'];O.dawn.value=0;O.rain.value=1;dress(true);F.rm=null;setRoom(F.g,'lob');for(const n in L)L[n]=LT[n];
 if(ch||part){const i=(ch+part)%4;W.tt[0].rec=i;W.slv[i].visible=false;W.tt[0].on=1;W.tt[0].at=.4;W.pot.tt1.to=1;W.tt[0].k=1;S.f.sl=1;}
 store.set('save',{ch,part,f:{pins:S.f.pins}});store.set('far',Math.max(reached(),ch));ambience();if(part===0)S.card=5.2;else S.card=0;const c=CH[ch];$('ct').textContent=c.t;$('cn').textContent=c.n;$('cd').textContent=c.d;const e=$('card');e.classList.toggle('on',S.card>0);document.body.classList.toggle('carded',S.card>0);if(S.card)S.grace=9;
 for(const v of ['jp',...Object.keys(VO).filter(k=>(ch===0?'faj':ch===5?'ekr':'adotr'[ch]+'jcv').includes(k[0]))])snd.want('v_'+v);
 go((function*(){if(S.card)yield 4.2;for(let p=part;p<PARTS[ch].length;p++){S.part=p;if(p>part){store.set('save',{ch,part:p,f:{}});}yield PARTS[ch][p]();}S.next=1;})());}
function ambience(){snd.play('rain',{id:'rain',loop:true,v:.34,at:[2.4,1.5,-.4],ref:2.2,roll:.8});snd.play('roof',{id:'roof',loop:true,v:.16});snd.play('air',{id:'air',loop:true,v:.25});snd.play('txhum',{id:'hum',loop:true,v:.5,at:[-3.2,1,1.55],ref:.8});snd.play('txhum',{id:'pop',loop:true,v:.28,r:1.5,at:[7.5,.8,2.9],ref:.7});snd.play('wind',{id:'wind',loop:true,v:.18});snd.play('dread',{id:'dread',loop:true,v:.0});}
export function next(){if(S.ch+1<CH.length)begin(S.ch+1,0);}
// ---------- each frame
let tr=0,capT=0,bz=0,al=0,cr=9;
function meters(dt){const t=S.t;let v=0;if(A.v){const e=A.v.e,i=A.v.t*20|0;v=((e.charCodeAt(i)||48)-48)/9*.8;}else if(music()>=0&&W.tt[music()].ply)v=.36+.22*Math.abs(Math.sin(t*5.1)*Math.sin(t*2.3+1))+.12*Math.random();else if(A.line>0)v=.06+Math.random()*.03;if(!S.f.power)v*=S.f.power?1:.9;S.vu[0]=v;S.vu[1]=v*(.88+.12*Math.sin(t*9));
 const p=S.f.power;W.txm[0].v=S.tog1?.62:.02;W.txm[1].v=p?.55+v*.06:S.tog2?.2:.02;W.txm[2].v=p?.66+v*.10:S.f.fix===7?clamp((S.tune||0)/6)*.6:.02;for(const m of W.txm)m.e.set(p?.55:S.tog1&&S.f.lampB?.35:.03);
 W.wheel.rotation.y=damp(W.wheel.rotation.y,(S.tune||0)*.9,8,dt);W.tFil.rotation.x=damp(W.tFil.rotation.x,PI/2+(S.tog1?-.5:.5),14,dt);W.tPla.rotation.x=damp(W.tPla.rotation.x,PI/2+(S.tog2?-.5:.5),14,dt);W.brk.rotation.x=damp(W.brk.rotation.x,S.brk?.55:0,12,dt);
 W.drawer.position.z=damp(W.drawer.position.z,3.214-(S.drw?.30:0),5,dt);W.list.position.z=W.drawer.position.z+.02;W.bolt.position.x=damp(W.bolt.position.x,S.bolt?.905:.845,16,dt);
 EMI.air.set(p?damp(EMI.air.k,onAirMic()?5.5:0,14,dt):0);for(let i=0;i<6;i++){const r=S.ring===i+1,b=r?(Math.sin(S.ringT*9)>0?2.6:.05):S.call===i+1?1.6:.05;EMI.ln[i].set(i===5&&r?b*1.4:b*(p||i===5?1:.0));}for(const u of W.vu)u.e.set(damp(u.e.k,p?.55:.02,8,dt));EMI.exit.set(1.3);EMI.pop.set(.62*FL('L')*(p||S.f.lampB?1:.0)*(S.ins>0?.1:1));}
const onAirMic=()=>S.call>0||W.pot.mic.to>0;const FL=k=>FLK[k]>0?(Math.random()<.4?.15:1):1;
const ENVN={};function lamps(dt){for(const k in FLK)FLK[k]=Math.max(0,FLK[k]-dt);const p=S.f.power,b=S.f.lampB,fin=S.fin||0,bad=S.ins>0||S.failT?1:0,close=S.near>.75?1:0;bz-=dt;if(bz<0){bz=rnd(3,11)/(1+close*3+(S.six?2:0));if(close||S.six||Math.random()<.35)FLK[['D','L','B'][Math.random()*3|0]]=rnd(.08,.3);}
 const T={D:(p?1.6:.0)*(bad?.12:1)*(fin&&fin<9?.62:1),R:(p&&onAirMic()?.24:0),W:.45+O.flash.value*2.2,L:(p||b?3.9:0)*(bad?.05:1)*(fin&&fin<9?.4:1),B:b?1.25*(bad?.2:1):0};if(S.mode==='title')T.R=.24;
 for(const k in L){L[k]=damp(L[k],T[k],k==='W'?30:T[k]<L[k]?12:5,dt);const i='DRWLB'.indexOf(k),c=LC[k],f=FL(k);const kk=L[k]*(k==='W'?1:f);U.K.value[i].set(c[0],c[1],c[2]).multiplyScalar(kk);if(k==='W'&&O.flash.value>.01)U.K.value[i].lerp(V(.8,.9,1.1).multiplyScalar(kk),clamp(O.flash.value));if(k==='W'&&O.dawn.value>0)U.K.value[i].set(lerp(.45,1.,O.dawn.value),lerp(.62,.80,O.dawn.value),lerp(1,.72,O.dawn.value)).multiplyScalar(L.W*(1+O.dawn.value*5));}
 const g=L.D/1.6;EM.gD.value.set(9,7,4.5).multiplyScalar(g*FL('D'));EM.gB.value.set(9,6,3).multiplyScalar(L.B/1.25*FL('B'));EM.gX.value.set(3,1.2,.3).multiplyScalar(p?1:S.tog1&&b?.7:.04);EM.shade.value.set(1.2,.8,.45).multiplyScalar(L.L/3.4*FL('L'));
 O.flash.value=O.flash.value>.02?O.flash.value*Math.exp(-dt*(4+Math.random()*9)):0;O.lampC.value.set(.62,.80,.86).multiplyScalar(26*(S.near>.55&&S.near<.95&&!S.air?(Math.random()<.25?.25:.8):1)*(1-O.dawn.value));O.headE.value.set(9,11,12).multiplyScalar(O.lampC.value.x/16.1);const bc=Math.max(0,Math.sin(S.t*1.9))**.6*14*(p?1:0);for(const x of beacons)x.value.setScalar(bc);
 U.amb.value=.011+O.dawn.value*.03;
 // the small reflections follow the light: one room at a time
 const r=roomOf(cam.position.x),sig=[Math.round(L.D),Math.round(L.R*6),Math.round(L.L*.7),Math.round(L.B),Math.round(O.dawn.value*4)].join();S.envT=(S.envT||0)-dt;if(S.envQ?.length){const q=S.envQ.shift();captureEnv(q);ENVN[q]=sig;S.envT=.6;}else if(ENVN[r]!==sig&&S.envT<0){captureEnv(r);ENVN[r]=sig;S.envT=1.4;}}
function walk(dt){let[mx,mz,run]=axes();if(P.lock||S.paper)mx=mz=0;const l=hyp(mx,mz);let sp=run?TUNE.run:TUNE.walk;if(l>.1)P.go=null;
 if(P.go&&!P.lock){const g=P.go,t=g.t;g.n+=dt;if(!t.when()||g.n>7){P.go=null;}else if(near(t)&&(!g.path.length||hyp(P.x-t.stand[0],P.z-t.stand[1])<.9)){P.go=null;t.act();}else{const q=g.path[0];if(q){const dx=q[0]-P.x,dz=q[1]-P.z,d=hyp(dx,dz);if(d<.10)g.path.shift();else{P.vx=damp(P.vx,dx/d*1.9,9,dt);P.vz=damp(P.vz,dz/d*1.9,9,dt);}}else P.go=null;}}
 else{const s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55&&l>0?.75:1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);}
 const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;push(P,.20);if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;}P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>.70&&P.sp>.3){P.step=0;snd.play((roomOf(P.x)==='ctl'?'st_c':'st_t')+(1+Math.random()*3|0),{v:.32,r:rnd(.9,1.1)});}
 const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5);cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.010*b,TUNE.eye+Math.abs(Math.cos(P.bob*.5))*.016*b-.008*b+Math.sin(S.t*1.3)*.003,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.010*b);cam.rotation.set(P.pitch+Math.sin(S.t*.9)*.002+(k?rnd(-k,k)*.02:0),P.yaw+Math.sin(S.t*.6)*.002+(k?rnd(-k,k)*.02:0),Math.sin(P.bob*.5)*.003*b,'YXZ');cam.updateMatrixWorld();}
const MK=[0,1,2,3].map(()=>{const e=document.createElement('i');e.className='mk';$('hud').prepend(e);return e;});
// the job is out of view: an arrow at the edge of the screen says which way to turn, and a tap on it turns you
const EG=document.createElement('button');EG.id='edge';EG.setAttribute('aria-label','Turn toward it');EG.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg>';$('hud').append(EG);let egA=null;
EG.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(egA)P.face=[...egA,P.turn];});
function edge(dt){let b=null,seen=false;if(S.mode==='play'&&!S.paper&&!(S.card>0)&&!P.lock&&!P.go)for(const id of S.hot||[]){if(!TH[id]?.when())continue;const p=markAt(id);if(!p)continue;const q=proj(p);if(q&&q[0]>14&&q[0]<innerWidth-14&&q[1]>0&&q[1]<innerHeight){seen=true;break;}const dx=p.x-P.x,dz=p.z-P.z,a=(Math.atan2(-dx,-dz)-P.yaw+PI*5)%(PI*2)-PI;if(!b||Math.abs(a)<Math.abs(b[0]))b=[a,Math.atan2(p.y-TUNE.eye,Math.hypot(dx,dz))];}
 egA=seen||!b||hint.shown?null:[P.yaw+b[0],clamp(b[1],-.6,.3)];EG.classList.toggle('on',!!egA);if(egA)EG.classList.toggle('l',b[0]>0);
 if(P.face){const[y,t,o]=P.face,q=y-P.yaw;if(P.lock||P.turn-o>.06||S.mode!=='play')P.face=null;else{const k=1-Math.exp(-6*dt);P.yaw+=q*k;P.pitch+=(t-P.pitch)*k;if(Math.abs(q)<.02)P.face=null;}}}
// ten seconds on the same job: point at the thing itself, or the door toward it
const hint=nextHint({root:$('hud'),z:0});
const nextAt=()=>{let b=null,m=1e9;for(const id of S.hot||[]){if(!TH[id]?.when())continue;const p=markAt(id);if(!p)continue;const d=hyp(p.x-P.x,p.z-P.z);if(d<m){m=d;b=p;}}return b&&[b.x,b.y,b.z];};
let hot=null;function hud(dt){edge(dt);hint.see(dt,cam,{key:S.job,target:nextAt,pause:S.mode!=='play'||S.paper||S.card>0||P.lock||S.failT});const x=innerWidth/2,y=innerHeight/2;hot=P.lock||S.paper||S.mode!=='play'?null:pickAt(x,y,34);const e=$('dot');e.classList.toggle('on',!!hot);$('prompt').classList.toggle('on',!!hot);const l=hot?hot.l():'';if($('prompt').textContent!==l)$('prompt').textContent=l;$('useT').textContent=l;$('bUse').classList.toggle('on',!!hot);$('bLight').classList.toggle('lit',torch.on);
 let n=0;for(const id of S.hot||[]){const t=TH[id];const p=S.mode==='play'&&!S.paper&&!(S.card>0)&&(t?.when()?markAt(id):null);const q=p&&proj(p);const m=MK[n++];if(!m)break;const d=p?cam.position.distanceTo(p):9;m.style.opacity=q&&hot!==t?(.35+.35*Math.sin(S.t*3.4+n)):0;if(q)m.style.transform=`translate(${q[0]}px,${q[1]}px) scale(${clamp(1.6/d,.55,1.2)})`;}for(;n<MK.length;n++)MK[n].style.opacity=0;
 const j=$('job');const jt=S.tipT>0&&S.tip&&!S.job?S.tip:S.job||'';if(j.textContent!==jt)j.textContent=jt;const tip=$('tip'),tt=S.tipT>0&&S.job&&S.tip?S.tip:'';if(tip.textContent!==tt)tip.textContent=tt;S.tipT-=dt;
 const a=$('air');let s,c='';const m=music(),T=m>=0?W.tt[m]:null,o=onAir();if(S.mode!=='play'||S.card||S.fin||S.grace>1e8)s='';else if(!S.f.power){s='OFF THE AIR';c='dead';}else if(T&&T.ply&&!A.v){const q=Math.max(0,T.left|0);s=`${REC[T.rec].t}  ${q/60|0}:${String(q%60).padStart(2,'0')}`;c=q<TUNE.thump?'warn':'';}else if(o)s='ON THE AIR';else if(S.quiet>.8||S.grace<=0){s=S.ins>0?'DEAD AIR. He is inside.':S.door>0?'DEAD AIR. He is at the door.':S.near>.55?'DEAD AIR. He is in the lot.':S.quiet>TUNE.grace?'DEAD AIR. He is walking.':'DEAD AIR';c='dead';}else s='';if(a.textContent!==s)a.textContent=s;a.className=c;}
function fly(dt){const f=S.fly;if(!f)return;f.t+=dt;const T=W.tt[f.i],r=W.rec[f.r],u=ss(0,.75,f.t);r.visible=true;r.position.copy(f.a).lerp(V(T.x-.035,CT+.1021,.51),u);r.position.y+=Math.sin(u*PI)*.16;r.rotation.set(0,0,lerp(1.3,0,u));if(f.t>.8){r.rotation.set(0,0,0);S.fly=null;snd.play('tog',{v:.5,r:.8});}}
function sounds(dt){const r=roomOf(P.x),far=r!=='ctl';snd.ears(cam);if(S.ring){S.ringT+=dt;if(S.ringT%3.6<dt)snd.play(S.ring===6?'ring6':'ring',{id:'ring',v:S.ring===6?.8:.55,at:[3.075,.85,.63],ref:1.6,roll:.7});}
 if(!S.air&&S.quiet>2.2&&S.f.power&&!S.fin){al-=dt;if(al<0){al=2.4;snd.play('alarm',{v:.35,at:[2.4,1,.5]});}}const fear=clamp(S.near*.8+(S.door>0?.3:0)+(S.fin&&S.fin<9?.45+S.strikes*.2:0));snd.get('dread')?.vol(fear*.75,.6);snd.get('rain')?.vol(.34*(1-O.dawn.value),.4);snd.get('roof')?.vol(.16*(1-O.dawn.value),.4);tr-=dt;if(tr<0&&fear>.5){snd.beat(fear*.5);tr=lerp(1.2,.55,fear);}
 cr-=dt;if(cr<0){cr=rnd(14,34);const a=Math.random();if(a<.4)snd.play('creak'+(Math.random()<.5?1:2),{v:.16,r:rnd(.7,.95),lp:1500,at:[rnd(-3,7),2,3.5]});else if(a<.75&&S.ch!==5){snd.play('thunder2',{v:.32,r:rnd(.8,1)});light(rnd(.05,.18));}else if(S.ch>1)snd.play('scrape',{v:.18,at:[rnd(1,4),1.6,-.3]});}
 FX.ca=damp(FX.ca,clamp(S.near-.6)*.8+(S.failT?.6:0),3,dt);FX.sat=damp(FX.sat,1-clamp(S.near-.4)*.35,2,dt);FX.stat=damp(FX.stat,S.ring===6||S.six&&S.fin<9?.03:0,3,dt);FX.shake=damp(FX.shake,0,4.5,dt);}
export function tick(dt){S.t+=dt;if(S.mode==='title')return title(dt);if(S.mode==='over'){lamps(dt);return;}S.time+=dt;if(A.line>0)A.line-=dt;if(S.micT>0)S.micT-=dt;
 for(let i=0;i<RUN.length;i++){const r=RUN[i];if(!step(r,dt)){const j=RUN.indexOf(r);if(j>=0)RUN.splice(j,1);i--;}}if(S.next){S.next=0;next();return;}
 if(S.card>0){S.card-=dt;if(S.card<=0)$('card').classList.remove('on');if(S.card<1)document.body.classList.remove('carded');}FX.fade=S.card>1?1:damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.8,dt);if(FX.fade<.004)FX.fade=0;
 tables(dt);voice(dt);walk(dt);if(!P.lock&&!S.paper&&!(S.card>1)){if(IN.tap){const t=pickAt(IN.tap[0],IN.tap[1],30);touch(t);}else if(IN.use)touch(hot);if(IN.light){torch.on=!torch.on;snd.play('click',{v:.5});}}IN.tap=null;IN.use=IN.light=0;
 him(dt);common(dt);hud(dt);if(S.dawn)O.dawn.value=damp(O.dawn.value,1,.14,dt),O.rain.value=damp(O.rain.value,0,.4,dt),GU.wet.value=lerp(1,.35,O.dawn.value);if(S.dawn&&!S.brd){S.brd=1;snd.play('birds',{id:'birds',loop:true,v:.3,at:[3,3,-8],ref:4});}if(!S.dawn){S.brd=0;GU.wet.value=1;}
 if(S.whisper){S.whisper=0;snd.play('static',{v:.12,off:.2});}}
function common(dt){meters(dt);lamps(dt);fly(dt);moveThings(dt,S.t,S);clock();torch.k=damp(torch.k,torch.on?(S.near>.8&&Math.random()<.15?.35:1):0,20,dt);if(torch.k<.004)torch.k=0;torchPose(cam.position,cam.quaternion,dt);sounds(dt);}
const HR=[[0,3],[1,31],[2,50],[3,46],[4,19],[4,41]];function clock(){const[h,m]=HR[S.ch]||[0,0],t=h*60+m+Math.min(24,(S.time-(S.t0??0))/60);W.hh.rotation.z=-(t/720)*2*PI;W.mh.rotation.z=-(t/60%1)*2*PI;W.sh.rotation.z=-(Math.floor(S.t%60)/60)*2*PI;}
// ---------- title: the room as she finds it
export function toTitle(){RUN=[];S.mode='title';S.ch=0;S.f={power:1,lampB:1};S.job='';S.hot=[];S.fin=0;S.near=0;S.door=S.ins=S.failT=0;S.six=0;S.hymn=0;S.stand=null;S.strikes=0;S.dawn=0;S.tT=0;O.dawn.value=0;O.rain.value=1;GU.wet.value=1;FX.fade=1;S.envQ=['ctl','back','lob'];W.tt[0].rec=1;W.rec[1].visible=true;W.tt[0].on=1;W.tt[0].t=.3;S.call=0;S.ring=0;A.v=null;W.pins??=[pin(...PIN.mine)];cap('');$('pick').hidden=true;$('card').classList.remove('on');document.body.classList.remove('carded');torch.on=false;dress(true);for(const n in L)L[n]=LT[n];}
function title(dt){S.tT+=dt;FX.fade=damp(FX.fade,0,1.4,dt);const t=S.tT*.11;const up=innerWidth<innerHeight;cam.position.set(2.35+Math.sin(t)*.16,1.40+Math.sin(t*.7)*.02,up?2.5:1.95);cam.lookAt(up?2.5:2.05+Math.sin(t*.6)*.12,up?1.16:1.28,-2);cam.updateMatrixWorld();P.x=2.35;P.z=1.9;
 const w=.93+.03*Math.sin(S.tT*.1);way(w,wp);F.g.position.copy(wp);F.g.position.set(3.1,-.16,-6.6);F.yaw=-.12;dress(true);F.g.visible=true;F.look=0;F.nod=0;F.knock=0;F.write=0;poseFerry(dt,S.t);lanternAt(lp);O.gP.value.copy(lp);O.gC.value.copy(PC).multiplyScalar(9*F.flick);F.fl.value.set(3,7,16);F.gl.value.set(.05,.12,.3);U.PL.value[0].copy(lp);U.PC.value[0].copy(PC).multiplyScalar(1.2);if(O.boy)O.boy.visible=false;
 S.vu=[.4+.2*Math.sin(S.t*5),.4];S.air=1;meters(dt);lamps(dt);moveThings(dt,S.t,S);clock();torch.k=0;torchPose(cam.position,cam.quaternion,dt);FX.shake=0;FX.ca=0;FX.sat=1;}
export const render=()=>draw(S.t);
export const T_={A,RUN:()=>RUN,touch,TH,ttStart,load,onAir,music,hot:()=>hot,pickAt};
