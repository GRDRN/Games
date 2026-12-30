// Drowned Watch: five ships, one night. What you can touch, what climbs the stair, and how the watch ends.
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from './util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,captureEnv,scene,LOOSE,roomAt,setRoom} from './gfx.js';
import {W,FL,HOMES,put,strength,lightning,hooks as WH,tick as wtick} from './world.js';import {O} from './outside.js';
import {A,ghostTick,facePos} from './ghost.js';import {hand,handRoom,handTick} from './extras.js';
import {move,climbAt,pol,ang,LF,WL} from './nav.js';import {snd} from './sound.js';import {IN,K,P,G,axes} from './ctl.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){},card(){}};
export const TUNE={walk:1.55,run:2.6,eye:1.62,slow:58,fast:12,hold:.45,press:125,wind:112,pumpT:4.0,windT:4.0,guest:.78,reach:.60,bend:24,leave:8};
export let LN={};export const loadLines=async()=>{LN=await(await fetch('a/lines.json')).json();};
export const WATCH=[['The First Watch','Marigold, 1889'],['The Second Watch','Sister Agnes, 1902'],['The Third Watch','Corrie Lass, 1911'],['The Fourth Watch','Ormond, 1917'],['The Last Watch','Halcyon, 1931']];
const HOUR=[18,20,22,0,2],MULT=[.55,1,1.15,1.3,1.45];
export const S={mode:'title',t:0,w:0,st:0,q:[],f:{},time:0,exp:1.6,env:{},c:0,hunt:0,held:null,rad:null,reading:null};
const after=(t,f)=>S.q.push([S.time+t,f]);
const cap=(s,t=4,who='')=>{const e=$('say');e.textContent=s;e.className=(who?'v ':'')+(s?'on':'');S.sayT=t;};
export const say=cap;const RAD=[-2.15,1.0,-.30],HATCH=[1.56,.1,0],OUT=[-30,-8,6];
const has=k=>S.held===k;const step=()=>STEPS[S.w][S.st];
// ---- progress: every step of every watch is kept
export const prog=()=>store.get('prog',{w:0,st:0,max:0,ends:[]});
const keep=()=>{const p=prog();p.w=S.w;p.st=S.st;p.max=Math.max(p.max||0,S.w);p.caught=S.caught;p.time=(p.time||0)+(S.time-(S.kept||0));S.kept=S.time;store.set('prog',p);};
// ---- the wireless
const CALL={
 main:{m:220,say:['main1','main2']},mar:{m:187,say:['mar1','mar2','mar3','mar4']},agn:{m:268,say:['agn1','agn2']},cor:{m:158,say:['cor1','cor2']},fal:{m:236,say:['fal1','fal2']},tru:{m:220,say:['tru1','tru2']},orm:{m:304,say:['orm1','orm2']},hal:{m:343,say:['hal1','hal2','hal3','hal4']}};
const pre=ids=>{for(const i of ids)snd.fetch('v_'+i);};
function call(k){if(k)pre(CALL[k].say);S.call=k?{k,...CALL[k],i:0,near:0,on:null}:null;}
function openRadio(){S.rad={t:0};P.lock=1;P.dial=1;P.dialV=0;snd.play('click',{v:.5});if(S.w===0&&S.st===0)cap('Mainland keeps to 220 metres.',5);$('dialui').hidden=false;$('dialT').textContent=G.touch?'Drag left or right to turn the dial':'Mouse, or A and D, to turn the dial';}
export function closeRadio(){if(!S.rad)return;S.rad=null;P.lock=0;P.dial=0;$('dialui').hidden=true;snd.tone(200,0);S.call?.on?.stop?.(.2);if(S.call)S.call.on=null;}
const metres=()=>140+210*W.tune;
function radioTick(dt){const c=S.call,r=S.rad;const at=RAD;const st=snd.play('static',{loop:true,id:'static',v:0,at,ref:1.1});const sg=snd.get('static');
 if(r){r.t+=dt;const k=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0);let d=P.dialV*.16+(k+(IN.mx||0))*dt*.13;P.dialV=0;if(c&&Math.abs(metres()-c.m)<3.2){d*=.45;W.tune=damp(W.tune,(c.m-140)/210,k||IN.mx?.6:2.2,dt);}W.tune=clamp(W.tune+d);$('dialM').textContent=Math.round(metres());r.turn=damp(r.turn||0,Math.abs(d)/dt,8,dt);}
 const off=c?Math.abs(metres()-c.m):99,near=c?Math.exp(-(off*off)/9.5):0;S.near=near;W.dial.uniforms.sig.value=damp(W.dial.uniforms.sig.value,near,6,dt);
 if(r&&c){r.lost=off>14?(r.lost||0)+dt:0;if(r.lost>13&&!r.hint){r.hint=1;$('dialT').textContent=c.m>metres()?'Something further up the dial':'Something further down the dial';}else if(r.hint&&off<8){r.hint=0;$('dialT').textContent='Hold it there';}}const live=!!(r||c&&c.auto);sg?.vol(r?.34*(1-near*.72)+.02:c?.10:.022,.08);if(r&&c&&off<16)snd.tone(90+off*105,.050*ss(16,5,off)*ss(.0,1.3,off));else snd.tone(200,0);
 if(!c||!r)return;if(near>.45&&r.t>.6){c.near+=dt;if(c.on){c.on.vol?.(near*1.15,.06);c.left-=dt;if(c.left<=0){c.on=null;c.i++;c.gap=.45;if(c.i>=c.say.length){const k=c.k;S.call=null;$('dialui').classList.remove('hot');heard(k);return;}}}else if((c.gap=(c.gap||0)-dt)<=0&&c.near>.35)speak(c);}else{c.near=0;if(c.on&&near<.25){c.on.stop?.(.15);c.on=null;c.gap=.5;cap('',0);}}
 $('dialui').classList.toggle('hot',near>.45);}
function speak(c){const id=c.say[c.i],l=LN[id];if(!snd.has('v_'+id)&&(c.late=(c.late||0)+1)<150)return;c.late=0;c.on=snd.play('v_'+id,{v:1.1,at:RAD,ref:1.6,id:'voice'})||{};c.left=l.d;cap(l.t,l.d+.4,l.who);}
const line=(id,at,o={})=>{const l=LN[id];if(!l)return 0;snd.play('v_'+id,{v:o.v??1.1,at,ref:o.ref||1.6,id:'voice',lp:o.lp});cap(l.t,l.d+.6,l.who);return l.d;};
// a voice that comes out of the set by itself
const lines=(ids,then)=>{pre(ids);let t=.2;for(const i of ids){const tt=t;after(tt,()=>line(i,RAD));t+=(LN[i]?.d||3)+.35;}if(then)after(t,then);};
// ---- the book
const ENTRY=['Marigold, schooner, of Leith. 3rd February 1889. Nine hands. The light went out for one minute.','Sister Agnes, packet. 19th October 1902. Forty passengers in fog. Nobody rang the bell.','Corrie Lass, drifter. 8th March 1911. Nobody showed her the way in.','Ormond, collier. 30th November 1917. Thirty one men, south east of the rock. They were told the light was out.'];
function page(html,cls='',foot){S.reading=cls||'page';const L=$('sheet');L.className=cls;L.innerHTML=html+`<small>${foot||(G.touch?'Tap':'Click')+' to put it down'}</small>`;$('paper').hidden=false;S.pageT=0;snd.play('paper',{v:.5});}
export function closePaper(){if(!S.reading)return;S.reading=null;$('paper').hidden=true;const f=S.onClose;S.onClose=null;f?.();}
function book(write){const n=write?S.w:Math.min(S.w,4);let h='<h3>CARROW ROCK LIGHT<br><i>14th November 1931</i></h3>';for(let i=0;i<n;i++)h+=`<p class="done">${ENTRY[i]}</p>`;if(write)h+=`<p id="ink">${[...ENTRY[S.w]].map((c,i)=>`<b style="animation-delay:${(i*.026).toFixed(2)}s">${c}</b>`).join('')}</p>`;else if(!n)h+='<p>Relief due today by the Halcyon. Wind south west, storm force. Mainland keeps to 220 metres.</p>';else h+='<p class="dim">Mainland keeps to 220 metres.</p>';page(h,'log');}
const CHART=['north west','north east','south west','south east'];
$('paper').addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-k]');if(b){e.preventDefault();e.stopPropagation();const f=S.pick;if(f)f(+b.dataset.k);return;}e.preventDefault();if(S.reading&&S.reading!=='ask'&&S.pageT>.5){closePaper();IN.use=0;}});
// ---- the five watches. Each is a list of things to do; one leads to the next
const go=()=>{S.st++;S.stT=0;S.mark=0;if(S.st>=STEPS[S.w].length)return nextWatch();keep();step().on?.();objective();};
export const next=go;
// go on once, and only from the step that asked for it
const adv=()=>{const w=S.w,s=S.st;S.told=w*10+s;return()=>{if(S.w===w&&S.st===s&&S.mode==='play'&&!S.got)go();};},told=()=>S.told===S.w*10+S.st;
const objective=()=>{const s=step();const o=S.over||S.glass?'':typeof s?.o==='function'?s.o():s?.o||'';const e=$('obj');if(e.textContent!==o){e.textContent=o;e.classList.remove('new');void e.offsetWidth;e.classList.add('new');}};
const S_=(o,at,x={})=>({o,at,...x});
const TANKP=[-.62,3.45,-.28],LAMPP=()=>{const a=Math.atan2(P.z,P.x);return[Math.cos(a)*.5,4.3,Math.sin(a)*.5];},CRANKP=[0,.80,.40],LOGP=[-1.95,.80,.24],PULLP=[-2.02,3.25,0],CANP=[pol(66,1.78)[0],-2.25,pol(66,1.78)[1]],PANEP=[pol(108,1.36)[0],.5,pol(108,1.36)[1]],GAPP=[pol(315,2.05)[0],4.45,pol(315,2.05)[1]];
const log=()=>S_('Write her in the book',LOGP,{log:1});
const light={o:()=>W.press<.35?'Pump the lamp in the lantern room':'Light the lamp',at:()=>W.press<.35?TANKP:[0,4.2,0],lamp:1};
export const STEPS=[
 [S_('Answer the wireless',RAD,{on(){call('main');}}),
  S_('Wind the clockwork that turns the lens',CRANKP,{done:()=>W.wind>.93}),
  {...light,on(){after(.5,()=>cap('Up the iron stair.',3));}},
  S_('Someone is calling. Find them on the wireless',RAD,{on(){after(2,()=>call('mar'));}}),
  {...log(),on(){after(1,()=>cap('Marigold had no wireless. Nobody did, in 1889.',5));}}],
 [S_('The lamp is out of oil. Fetch a can from the landing below',()=>P.lv===-1?CANP:HATCH,{on(){S.oil=0;}}),
  S_('Get the oil up to the lamp',()=>P.lv===-1?[1.56,-1.2,.7]:TANKP,{on(){after(1.2,()=>{S.seen=1;});}}),
  S_('Another ship. Find her on the wireless',RAD,{on(){after(1.5,()=>call('agn'));}}),
  S_('Ring the fog bell in the lantern room. Match hers',PULLP,{bell:1,on(){after(.8,tolls);}}),
  S_('Something is under the hatch. Keep the light strong',()=>W.press<W.wind?TANKP:CRANKP,{siege:1,on(){siege(11);}}),
  log()],
 [S_('Something is circling the light. Go up and look',[0,4.2,0],{on(){eelOn();}}),
  S_('The glass is broken. Fetch the storm pane from under the stair',()=>PANEP),
  S_('Fit the pane in the gap',GAPP),
  light,
  S_('Find who is calling',RAD,{on(){after(1.5,()=>call('cor'));}}),
  S_('Cover the light and show it, three times',LAMPP,{flash:1,on(){S.flash=0;}}),
  S_('She is in the watch room. Stay with the lamp and pump',TANKP,{visit:1,done:()=>S.stT>4&&!S.R&&S.vis,on(){S.vis=0;W.press=Math.min(W.press,.42);W.wind=Math.max(W.wind,.6);S.hunt=0;const n=S.got0?3.2:.6;after(n,()=>{S.vis=1;S.c=6;burst();});}}),
  {...log(),on(){S.hunt=MULT[2]*.8;}}],
 [S_('Answer the wireless',RAD,{on(){W.tuneTo=null;call('fal');after(.3,()=>cap('Mainland is calling.',3));}}),
  S_('Mainland keeps to 220 metres. That voice came in on 236. Ask Mainland',RAD,{on(){after(.5,()=>call('tru'));}}),
  S_('She is at the hatch. Keep the light strong until she goes',()=>W.press<W.wind?TANKP:CRANKP,{siege:1,on(){siege(16);}}),
  S_('Find who is calling',RAD,{on(){after(1.5,()=>call('orm'));}}),
  S_('Find the Ormond on the chart, then tell them where they lie',()=>S.f.chart?RAD:[-2.05,1.62,1.04],{tell:1,on(){S.f.chart=0;}}),
  log()],
 [S_('The bells are all ringing. Keep the light strong',()=>W.press<W.wind?TANKP:CRANKP,{siege:1,on(){siege(30,1);}}),
  S_('One more ship',RAD,{on(){after(2,()=>call('hal'));}}),
  S_('Write her in the book',LOGP,{log:2}),
  S_('Look in the shaving glass',[-1.97,1.56,-1.05],{glass:1}),
  S_('Open the hatch. Or keep the light until six',HATCH,{fin:1,on(){finale();}})]];
function heard(k){// what each call leads to
 if(k==='main'||k==='mar')go();
 if(k==='agn')go();if(k==='cor')go();if(k==='fal')go();
 if(k==='tru'){go();}if(k==='orm')go();
 if(k==='hal'){W.L.M=1;go();}
 snd.play('click',{v:.3});after(.4,closeRadio);}
function tolls(n=0){if(!step()?.bell)return;S.toll=null;for(let i=0;i<4;i++)after(i*1.75,()=>{snd.play('fogbell',{v:.62,r:1.62,at:OUT,ref:9,lp:2300});cap('A ship’s bell'+' •'.repeat(i+1),1.6);});S.tollAt=S.time+7.4;}
function eelOn(){const E=O.eel;E.on=1;E.strike=0;E.far=0;E.sp=.75;E.gape.value=0;E.hist.length=0;S.eel={t:0,seen:0};after(1,()=>snd.play('eel',{v:.55,at:[0,5,6],ref:4}));}
function siege(t,all){S.siege={need:t,have:0,all};S.c=6;S.H=null;for(let i=0;i<5;i++)after(.15*i,()=>ring(i,1));if(all){for(let i=0;i<4;i++)W.wlTo[i]=0;W.Cto=0;after(1.2,()=>{FL.T=.55;});after(2.0,()=>cap('All the bells at once.',3));}W.press=Math.min(W.press,.55);W.wind=Math.min(W.wind,.5);}
function finale(){S.c=6;S.H={t:0,gentle:1};S.fin={t:0};W.clock=5;W.clockSp=0;after(1.6,()=>{snd.play('knock',{v:.7,at:HATCH});});after(3.4,()=>line('wid3',HATCH,{lp:2600}));after(16,()=>S.fin&&line('wid4',HATCH));after(34,()=>S.fin&&line('wid6',HATCH));after(52,()=>S.fin&&line('wid2',HATCH));}
// ---- starting, being caught, going on
function clearCard(){}
function world(w,st){// the tower as it stands at any step
 S.oil=1;S.hunt=MULT[w];S.c=0;S.H=S.R=S.siege=S.fin=S.eel=S.toll=null;S.held=null;S.seen=0;S.over=S.got=S.glass=S.lad=S.onClose=null;S.coverT=0;S.reading=null;$('paper').hidden=true;closeRadio();S.call=null;S.q.length=0;cap('',0);Object.assign(W,{hatch:0,hatchTo:0,bolt:1,boltTo:1,bend:0,cover:0,lit:0,press:.85,wind:.8,dialOn:1,clockSp:14});W.wlTo.fill(1);W.Cto=1;for(const k in FL)FL[k]=0;W.L.T=W.L.B=W.L.M=1;
 W.clock=HOUR[w]+st*.25;Object.assign(A,{vis:0,mirOnly:false,look:0,lean:0,reach:0,jaw:0,sit:0,twitch:1,sp:0,headX:0,headY:0,tilt:0,drop:0,shield:0,fd:1});Object.assign(FX,{ca:0,dof:0,red:0,stat:0,lid:0,warp:0,flash:0,shake:0,sat:1,vig:1});FX.glare.set(0,0,0);
 HOMES.can();HOMES.pane();LOOSE.can.visible=w===1&&st===0;LOOSE.pane.visible=w===2||w>2;O.broke.value=0;O.storm.value=[.75,.85,1.1,1,1.2][w];O.dawn.value=0;O.rain.value=1;O.eel.on=0;O.ferry.value.set([2.6,2.6,2.6,2.9,3.05][w],[400,360,260,170,105][w],w>=2?1:0,0);
 W.litTo=1;if(w===0){W.litTo=st>2?1:0;if(st<=2)W.press=.12;if(st<=1){W.wind=.0;}S.hunt=st>=3?.55:0;}
 if(w===1&&st<=1){W.press=.40;S.oil=0;if(st===1){S.held='can';LOOSE.can.visible=true;}}
 if(w===2){if(st>=1&&st<=3){W.litTo=0;W.press=.25;}if(st>=1&&st<=2)O.broke.value=1;if(st===2)S.held='pane';if(st>=3)HOMES.paneIn();else HOMES.pane();if(st>0&&st<4)S.hunt=.75;}
 if(w>2)HOMES.paneIn();LOOSE.pane.visible=w>=2;W.lit=W.litTo;S.env={};}
function wake(){Object.assign(P,{x:-1.25,y:0,z:.18,lv:0,yaw:Math.PI/2-.1,pitch:-.12,vx:0,vz:0,lock:0,dial:0});torch.on=false;}
export function setup(w,st){pre([[],['agn3','agn4','agnx','wid1','wid2'],['cor3','cor4'],['orm3','wid7'],['wid2','wid3','wid4','wid5','wid6']][w]);S.w=w;S.st=st;S.stT=0;S.told=-1;S.got0=0;world(w,st);wake();S.got0=S.wasGot;S.wasGot=0;step().on?.();if(step().log)after(.5,()=>cap('Write her in the book.',3));objective();}
export function start(w=0,st=0,quick){document.body.classList.remove('cut');S.mode='play';S.time=0;S.kept=0;S.f={};S.caught=prog().caught||0;ambience();setup(w,st);S.q.length=0;keep();torch.k=0;FX.fade=1;S.fadeTo=0;card(w,quick);}
function card(w,quick){const[a,b]=WATCH[w];S.card={t:0,d:quick?1.2:3.4};S.cardQ=S.q;P.lock=1;FX.fade=1;S.fadeTo=1;$('cardA').textContent=a;$('cardB').textContent=b;$('card').classList.add('on');$('card').hidden=false;}
function endCard(){S.card=null;P.lock=0;S.fadeTo=0;$('card').classList.remove('on');setTimeout(()=>{if(!S.card)$('card').hidden=true;},900);S.time=Math.max(S.time,.01);setup(S.w,S.st);if(S.w>0&&S.st===0)after(.8,()=>lightning(3.0,.8,true));else if(S.w===0&&S.st===0)after(3,()=>cap(G.touch?'Left thumb walks. Drag anywhere else to look.':'WASD to walk, mouse to look. E or click to touch things.',6));}
function nextWatch(){if(S.w>=4)return;S.w++;S.st=0;keep();S.fadeTo=1;P.lock=1;after(1.6,()=>{S.q.length=0;card(S.w);});}
function ambience(){snd.stopAll(.4);snd.play('storm',{loop:true,id:'storm',v:.4,fade:3});snd.play('sea',{loop:true,id:'sea',v:.35,fade:3});snd.play('gear',{loop:true,id:'gear',v:0,at:[0,.8,0],ref:1});snd.play('hiss',{loop:true,id:'hiss',v:0,at:[0,4.4,0],ref:1});snd.play('gale',{loop:true,id:'gale',v:0,at:GAPP,ref:1.5});snd.play('dread',{loop:true,id:'dread',v:0});snd.play('tick',{loop:true,id:'tick',v:.35,at:[-1.6,1.98,-1.7],ref:.7});}
WH.thunder=(az,k)=>{const d=rnd(.4,2.6);after(d,()=>snd.play(k>.6&&d<1.4?'thunder1':'thunder2',{v:.35+.5*k,r:rnd(.85,1.1),at:[Math.cos(az)*30,8,Math.sin(az)*30],ref:14,lp:P.lv===2?7000:P.lv===-1?700:2200}));};
// ---- the bells, and what sets them off
const BELLN=['Sea door','Coal','Water','Store','Oil'];
function ring(i,q){W.bells[i]=1;snd.play('bell',{v:.55,r:[.70,.80,.90,1.02,1.18][i],at:[2.2,2.0,-.40+.2*i],ref:1.8});const e=$('bells').children[i];for(const q of $('bells').children)q.classList.remove('on');e.classList.remove('on');void e.offsetWidth;e.classList.add('on');if(!q&&(S.sayT||0)<=0)cap(BELLN[i]+' bell',2.2);}
const LMPC=[4.93,3.93,2.94,1.95];
function climb(dt){const L=strength();S.L=L;for(let i=0;i<4;i++)if(!S.siege?.all)W.wlTo[i]=S.c>LMPC[i]?0:1;if(!S.siege?.all)W.Cto=S.c>5.25&&S.hunt?0:1;
 if(S.R)return visitor(dt,L);if(S.siege)return siegeTick(dt,L);if(S.fin)return finTick(dt,L);if(!S.hunt||S.over||S.got)return;
 if(S.c<6){const top=P.lv===-1&&!S.seenDone?4.12:S.w===0?3.4:6;const r=(1/lerp(TUNE.fast,TUNE.slow,ss(.10,.72,L)))*S.hunt*(S.held==='pane'?.75:1);const o=S.c;S.c=Math.min(top,S.c+r*dt);const cr=i=>[.05,1,2,3,4.35][i];for(let i=0;i<5;i++)if(o<cr(i)&&S.c>=cr(i))ring(i);if(S.c>=6){S.H={t:0,n:0,warm:0};}
  S.footT=(S.footT||0)-dt;if(S.c>2.2&&S.footT<0&&r>.004){S.footT=clamp(.011/r,.7,2.4);const q=climbAt(S.c);snd.play('st_wet'+(1+Math.random()*3|0),{v:.5,at:[q.x,q.y,q.z],ref:1.2,lp:P.lv===-1||W.hatch>.3?5000:700,r:rnd(.8,.95)});}
  landing(dt);return;}
 atHatch(dt,L);}
// seen from the oil landing: she stands on the stair below and looks up
function landing(dt){const q=climbAt(S.c),v=S.c>2.9&&(P.lv===-1||W.hatch>.3);if(v){Object.assign(A,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,vis:1,mirOnly:false,look:1,lean:0,reach:0,sp:.35,headX:.25,tilt:.10});if(P.lv===-1&&!S.seenDone&&S.c>=4.0){S.look=(S.look||0)+dt;A.sp=0;if(inView(q.x,q.y+1.5,q.z)&&!S.f.saw){S.f.saw=1;snd.play('rise',{v:.5});cap('She is on the stair. Get back up the ladder.',4);}if(S.look>(S.held==='can'?3.2:13)){S.seenDone=1;}}
  if(P.lv===-1){if(S.c>4.55){FL.C=.8;if(!S.f.close){S.f.close=1;cap('Up. Now.',2.5);snd.play('breath',{v:.8,at:[q.x,q.y+1.4,q.z]});}}if(S.c>4.98||hyp(q.x-P.x,q.z-P.z)<.8&&S.c>4.7)catchYou();}else FL.C=0;}
 else{if(!S.glass)A.vis=0;if(S.c<4.4)FL.C=0;}
 if(P.lv===-1&&!S.f.down){S.f.down=1;if(S.c<3.0)S.c=3.0;}}
const inView=(x,y,z,m=1)=>{const v=V(x,y,z).project(cam);return Math.abs(v.x)<m&&Math.abs(v.y)<m&&v.z<1;};
function knock(h=1){snd.play('hammer'+(1+Math.random()*2|0),{v:.85*h,at:HATCH,ref:2});W.shudder=1;FX.shake=Math.max(FX.shake,P.lv===0?.35*h:.12*h);}
function atHatch(dt,L){const H=S.H||(S.H={t:0,n:0,warm:0});H.t+=dt;A.vis=0;
 if(W.hatch>.5||W.boltTo<.5){if(!H.up){H.up=1;H.t=0;cap(W.hatch>.5?'She is on the ladder.':'The hatch is lifting.',3);snd.play('hatch',{v:.8,at:HATCH,r:.8});}W.hatchSp=.10;if(W.hatch<.5)W.hatchTo=.32;if(H.t>3.2)enter();return;}
 if(!H.said&&H.t>.8){H.said=1;H.kn=1.2;H.v=(H.v||0);line(['wid1','wid2','wid7'][(S.hv=(S.hv||0)+1)%3],[1.56,-.5,0]);}
 H.kn=(H.kn||2.6)-dt;if(H.kn<0){H.kn=lerp(2.8,1.25,W.bend);knock(.7+.4*W.bend);}
 if(L>TUNE.hold){H.warm+=dt;W.bend=Math.max(0,W.bend-dt/60);if(H.warm>TUNE.leave){S.H=null;S.c=2.4;W.bend=0;cap('She has gone back down.',3);snd.play('st_wet1',{v:.5,at:[1.5,-3,0],lp:800});return;}}
 else{H.warm=Math.max(0,H.warm-dt*.5);W.bend+=dt/TUNE.bend;if(W.bend>.45&&!H.w1){H.w1=1;cap('The bolt is bending. She can’t stand the light.',4);}if(W.bend>=1){burst();}}}
function burst(){W.bend=0;W.boltTo=0;W.hatchSp=5;W.hatchTo=1;snd.play('hatchshut',{v:1,at:HATCH});snd.play('smash',{v:.25,at:HATCH,r:.6});FX.shake=1;enter();}
function enter(){S.H=null;W.hatchTo=1;W.hatchSp=2;S.R={t:0,ph:'up',x:1.56,y:-1.5,z:-.62,lv:0,warm:0};snd.play('rise',{v:.6});snd.play('breath',{v:.9,at:HATCH,id:'br',loop:true});cap(P.lv===2?'She is in the watch room.':'Up to the light. Go.',3);}
// inside: she walks to you, slowly, and she does not like the lamp
function visitor(dt,L){const R=S.R;R.t+=dt;const d=hyp(P.x-R.x,P.z-R.z,P.y-R.y);snd.get('br')?.at([R.x,R.y+1.5,R.z]);
 if(R.ph==='up'){R.y=Math.min(0,R.y+dt*1.0);R.z=lerp(-.55,-1.05,ss(-.4,0,R.y));Object.assign(A,{x:R.x,y:R.y,z:R.z,vis:1,mirOnly:false,look:1,sp:.3,reach:.25,lean:.15,yaw:Math.atan2(-(P.z-R.z),P.x-R.x),jaw:0,shield:0});if(R.y>=0){R.ph='walk';R.y=0;}return;}
 // up in the lantern room the bare lamp is enough, wound or not
 const strong=L>TUNE.hold||P.lv===2&&W.lit>.5&&W.press>.62&&!W.cover;let tx=P.x,tz=P.z,sp=TUNE.guest;
 if(R.ph==='walk'){R.warm=strong?R.warm+dt:Math.max(0,R.warm-dt*.6);
  if(P.lv>=1||R.lv>=1){// up the stair after you, unless the lamp is strong
   if(R.lv===0){const f=pol(136,1.74);tx=f[0];tz=f[1];if(hyp(tx-R.x,tz-R.z)<.16){if(strong){sp=0;A.shield=damp(A.shield||0,1,3,dt);if(R.warm>3.5)leave(R);}else{R.lv=1;}}}
   if(R.lv===1){const a=ang(R.x,R.z);if(P.lv===0){tx=pol(137,1.74)[0];tz=pol(137,1.74)[1];}const na=a+(P.lv===0?1:-1)*20;if(a<62&&P.lv===2){if(!strong)R.lv=2;}else{[tx,tz]=pol(na,1.74);}if(strong){A.shield=damp(A.shield||0,1,3,dt);sp=.25;if(R.warm>2.6)leave(R);}}
   if(R.lv===2){if(strong){A.shield=damp(A.shield||0,1,3,dt);sp=0;if(R.warm>2.0)leave(R);}else if(P.lv<2){[tx,tz]=pol(57,1.74);if(hyp(tx-R.x,tz-R.z)<.25||ang(R.x,R.z)>56&&ang(R.x,R.z)<70&&hyp(R.x,R.z)>1.6)[tx,tz]=pol(70,1.74);}else{const a=ang(R.x,R.z),c=ang(P.x,P.z),q=((c-a+540)%360)-180;if(Math.abs(q)>30){let n=a+Math.sign(q)*30;if(n>60&&n<130&&a<62)n=a-30;[tx,tz]=pol(n,1.12);}}}
  }else if(strong&&R.warm>7){leave(R);}
  if(!strong)A.shield=damp(A.shield||0,0,3,dt);
  if(d<TUNE.reach+.12&&!(strong&&P.lv===2))return catchYou();}
 if(R.ph==='leave'){if(R.lv===2){[tx,tz]=pol(57,1.74);sp=1.3;const a=ang(R.x,R.z),q=((57-a+540)%360)-180;if(Math.abs(q)>30)[tx,tz]=pol(a+Math.sign(q)*30,1.15);if(hyp(pol(57,1.74)[0]-R.x,pol(57,1.74)[1]-R.z)<.25||a>56&&a<70&&hyp(R.x,R.z)>1.6)[tx,tz]=pol(70,1.74);}else if(R.lv===1){[tx,tz]=pol(ang(R.x,R.z)+20,1.74);sp=1.3;}else{tx=1.56;tz=-1.0;sp=1.25;if(hyp(tx-R.x,tz-R.z)<.15){R.ph='down';}}A.shield=damp(A.shield||0,1,3,dt);}
 if(R.ph==='down'){R.z=damp(R.z,-.5,3,dt);R.y-=dt*1.1;Object.assign(A,{x:R.x,y:R.y,z:R.z,sp:.2});if(R.y<-2.2){S.R=null;A.vis=0;A.shield=0;S.c=2;W.hatchTo=0;W.hatchSp=3;snd.stop('br',1);after(.4,()=>snd.play('hatchshut',{v:.9,at:HATCH}));after(1.6,()=>cap('Bolt the hatch.',3));const st=step(),bk=S.siegeBack,k=S.w*10+S.st;S.siegeBack=null;// a siege or the last hour goes on where it stopped
   if(st?.siege&&!S.siege)after(4,()=>{if(S.w*10+S.st===k&&!S.siege&&!S.R){const h=Math.max(6,(bk?bk.need-bk.have:10));siege(h,bk?.all);}});if(st?.fin&&!S.fin)after(4,()=>{if(!S.fin&&!S.over&&!S.R){S.c=6;S.H={t:0,gentle:1};S.fin=bk||{t:6,have:20};}});}return;}
 // walk round the clockwork, not through it
 if(R.lv===0&&P.lv===0||R.ph==='leave'&&R.lv===0||R.lv===0){const ax=R.x,az=R.z,dx=tx-ax,dz=tz-az,l=hyp(dx,dz)||1,t=clamp(-(ax*dx+az*dz)/(l*l));const nx=ax+dx*t,nz=az+dz*t;if(hyp(nx,nz)<.62&&l>.5){const a=ang(ax,az),b=ang(tx,tz);let q=((b-a+540)%360)-180;const c=a+Math.sign(q||1)*38,r=1.12;tx=Math.cos(c*Math.PI/180)*r;tz=Math.sin(c*Math.PI/180)*r;}}
 const dx=tx-R.x,dz=tz-R.z,l=hyp(dx,dz)||1,ox=R.x,oz=R.z;if(sp>0&&l>.03){const k=Math.min(l,sp*dt);R.x+=dx/l*k;R.z+=dz/l*k;}
 if(R.ph==='leave'&&R.lv===0)R.y=damp(R.y,0,14,dt);else{const y=move(R,ox,oz,.16);R.y=damp(R.y,y,14,dt);}const v=hyp(R.x-ox,R.z-oz)/Math.max(dt,1e-4);A.sp=damp(A.sp,v,6,dt);R.foot=(R.foot||0)+v*dt;if(R.foot>.42){R.foot=0;snd.play(R.lv===0?'st_wet'+(1+Math.random()*3|0):'st_iron'+(1+Math.random()*3|0),{v:.7,at:[R.x,R.y,R.z],r:.85});}
 const face=R.ph==='leave'?Math.atan2(-dz,dx):Math.atan2(-(P.z-R.z),P.x-R.x);let da=(face-A.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;A.yaw+=da*(1-Math.exp(-4*dt));Object.assign(A,{x:R.x,y:R.y,z:R.z,vis:1,look:R.ph==='leave'?0:1,reach:damp(A.reach,R.ph==='walk'&&d<2.2?.85:.1,3,dt),lean:.08,jaw:d<1.4?.25:0});FX.ca=Math.max(FX.ca,ss(2.6,.8,d)*.6);}
function leave(R){R.ph='leave';cap('She can’t bear the light.',3);snd.play('whisper',{v:.7,at:[R.x,1.5,R.z]});}
function siegeTick(dt,L){const g=S.siege;S.H||(S.H={t:0,kn:1});const H=S.H;H.t+=dt;H.kn-=dt;if(H.kn<0){H.kn=rnd(.7,1.9);knock(rnd(.6,1.1));if(Math.random()<.25)ring(Math.random()*5|0,1);}if(H.t>7&&!H.a){H.a=1;line('wid2',[1.56,-.5,0]);}if(H.t>19&&!H.b){H.b=1;line('wid1',[1.56,-.5,0]);}
 const x=g.all?2.1:1.5;W.press=Math.max(0,W.press-dt/TUNE.press*(x-1)*2.2);W.wind=Math.max(0,W.wind-dt/TUNE.wind*(x-1)*2.2);
 if(L>TUNE.hold){g.have+=dt;W.bend=Math.max(0,W.bend-dt/40);}else{W.bend+=dt/TUNE.bend*.8;}if(W.bend>=1){S.siege=null;S.siegeBack=g;burst();return;}
 if(g.have>=g.need){S.siege=null;S.H=null;S.c=0;W.bend=0;FL.T=0;for(let i=4;i>=0;i--)after(.35*(4-i)+.5,()=>ring(i,1));cap('Her feet go down, and down.',3.5);after(3.4,adv());S.hunt=0;after(9,()=>{S.hunt=MULT[S.w]*.8;});}}
function finTick(dt,L){const f=S.fin;f.t+=dt;W.press=Math.max(0,W.press-dt/TUNE.press*1.3);W.wind=Math.max(0,W.wind-dt/TUNE.wind*1.3);if(L>TUNE.hold||f.t<6){f.have=(f.have||0)+dt;W.clock=5+Math.min(1,f.have/72);W.bend=Math.max(0,W.bend-dt/40);}else{W.bend+=dt/20;f.kn=(f.kn||0)-dt;if(f.kn<0){f.kn=1.4;knock(1);}if(W.bend>=1){S.siegeBack=f;S.fin=null;burst();return;}}if((f.have||0)>=72)endB();}
function catchYou(){if(S.got||S.over)return;closeRadio();S.got={t:0,siege:S.siegeBack};S.caught=(S.caught||0)+1;P.lock=1;snd.stop('voice',.05);snd.play('scream',{v:.9});snd.play('sting',{v:.9});FX.shake=1.2;FX.ca=1;S.R0=S.R;S.R=S.H=null;}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const y=P.y;// she is right there, and then nothing
 const f=V(-Math.sin(P.yaw),0,-Math.cos(P.yaw));const d=lerp(.66,.47,ss(0,.5,g.t));Object.assign(A,{x:P.x+f.x*d,y:y+.05,z:P.z+f.z*d,yaw:Math.atan2(f.z,-f.x),vis:1,mirOnly:false,look:1,reach:1,lean:.10,jaw:1,sp:0,shield:0});P.pitch=damp(P.pitch,-.02,8,dt);FX.red=ss(.3,1.1,g.t)*.5;if(g.t>.95)FX.fade=Math.min(1,FX.fade+dt*2.6);
 if(g.t>2.3){S.got=null;S.siegeBack=null;const st=S.st;S.q.length=0;S.wasGot=1;setup(S.w,st);S.f={...S.f,close:0,down:0};S.seenDone=0;S.look=0;FX.fade=1;S.fadeTo=0;S.wakeT=1.6;snd.stop('br',.2);after(1,()=>cap('You wake at the wireless. The light is '+(W.litTo?'low.':'out.'),4));if(W.litTo)W.press=Math.min(W.press,.6);}}
// ---- the two ends
function endA(){S.over={k:'a',t:0};S.fin=null;objective();P.lock=1;closeRadio();cap('',0);snd.play('bolt',{v:.7,at:HATCH});W.boltTo=0;}
function endATick(dt){const o=S.over;o.t+=dt;const t=o.t;if(t>.8&&!o.a){o.a=1;W.hatchSp=.55;W.hatchTo=1;snd.play('hatch',{v:.9,at:HATCH});snd.stop('dread',3);snd.play('hymn',{v:.55,id:'hymn',fade:3});}
 // she comes up into the lamplight and holds out a hand
 const tx=lerp(P.x,.55,.04),yw=Math.atan2(-(1.56-P.x),-(-.90-P.z));let da=(yw-P.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;P.yaw+=da*(1-Math.exp(-2*dt));P.pitch=damp(P.pitch,t<5?-.32:-.13,1.5,dt);const px=damp(P.x,.62,.7,dt),pz=damp(P.z,-1.0,.7,dt);if(t<6){P.x=px;P.z=pz;}
 const r=ss(2.2,7.2,t);Object.assign(A,{x:1.56,y:lerp(-2.0,0,r),z:lerp(-.35,-.92,ss(.72,1,r)),yaw:Math.PI,vis:t>1.8?1:0,mirOnly:false,look:1,sp:t<7?.3:0,reach:0,offer:ss(8,9.6,t),lean:.03,jaw:0,tilt:.06,twitch:.2,shield:0});
 if(t>9.6&&!o.b){o.b=1;line('wid5',[1.4,1.5,-.9],{v:1.2});}if(t>12.5&&!o.c){o.c=1;S.fadeTo=1;W.litTo=0;snd.play('match',{v:.0});}
 if(t>16&&!o.d){o.d=1;o.dawn=0;cap('',0);O.dawn.value=1;O.storm.value=0;O.rain.value=0;O.broke.value=0;W.lit=W.litTo=0;W.wind=0;W.turn=0;A.vis=0;W.L.T=W.L.B=0;W.stormT=1e9;O.ferry.value.set(3.36,105,1.5,0);snd.stopAll(1.5);snd.stop('hymn',1);snd.play('dawnm',{v:.75,id:'dawnm',fade:1.5});snd.play('gulls',{v:.4,id:'gulls',loop:true,fade:3});S.fadeTo=0;FX.fade=1;S.env={};S.exp=1.1;o.cam=1;}
 if(o.d){o.dawn+=dt;const u=o.dawn;O.ferry.value.y=105+u*5;const a=2.05+u*.018;cam.position.set(Math.cos(a)*1.15,4.38+Math.sin(u*.4)*.004,Math.sin(a)*1.15);cam.up.set(0,1,0);cam.lookAt(-30,-.5-.02*u,-6.5+u*.05);cam.updateMatrixWorld();if(u>15&&!o.e){o.e=1;S.fadeTo=1;}if(u>18.5)finish('a');}}
function endB(){S.over={k:'b',t:0};S.fin=null;objective();P.lock=1;closeRadio();cap('',0);W.clock=6;snd.stop('storm',2);snd.stop('sea',2);snd.stop('dread',1);W.stormT=1e9;}
function endBTick(dt){const o=S.over;o.t+=dt;const t=o.t;const yw=Math.atan2(-(-1.6-P.x),-(-1.72-P.z));if(t<8){if(P.lv===0){let da=(yw-P.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;P.yaw+=da*(1-Math.exp(-2*dt));P.pitch=damp(P.pitch,.12,1.5,dt);}}if(t>1&&!o.a){o.a=1;cap('Six o’clock. The wind has dropped.',4);}if(t>6&&!o.b){o.b=1;cap('It is not getting light.',3.5);}if(t>10&&t<14)W.clock=6-0*(t-10);if(t>10.5&&!o.c){o.c=1;snd.play('storm',{loop:true,id:'storm',v:.5,fade:2});lightning(3,1,true);line('main1',RAD);}if(t>17.5&&!o.d){o.d=1;S.fadeTo=1;}if(t>20)finish('b');}
function finish(k){if(S.mode==='over')return;S.mode='over';const p=prog();p.ends=[...new Set([...(p.ends||[]),k])];p.max=4;p.w=4;p.st=4;store.set('prog',p);const m=Math.max(1,Math.round((p.time||S.time)/60));snd.stopAll(2.5);
 if(k==='a')on.end('Relieved','The light on Carrow Rock was put out in 1931, the year the Halcyon was lost with her crew and one passenger. Nobody has kept it since. Boats still steer by it.',`Five ships home. ${m} minutes on watch, caught ${p.caught||0} times.`+(p.ends.length<2?' There is another way to end the watch.':' You have seen both endings.'),'VICTORY');
 else on.end('The watch goes on','There was no dawn. It was six in the evening, there was a gale getting up, and Mainland was calling to say your relief had left harbour at four.',`${m} minutes on watch, caught ${p.caught||0} times.`+(p.ends.length<2?' There is another way to end the watch.':' You have seen both endings.'),'NOT RELIEVED');}
// ---- what can be touched
const RULES='<h3>LIGHTHOUSE BOARD<br><i>Rules for the Watch</i></h3><p>1. The light shall not go out between sunset and sunrise.</p><p>2. The clockwork is to be wound before it runs down.</p><p>3. Pressure is to be kept out of the red.</p><p>4. Every vessel heard from is to be entered in the book.</p><p class="red">5. No keeper shall leave his watch until he is relieved.</p>';
const lv=n=>P.lv===n,up=()=>P.lv===2;
const HOT=[
 {p:RAD,r:1.35,wide:.86,pri:()=>S.call||step()?.tell?2:0,lab:()=>S.rad||told()?null:step()?.tell?(S.f.chart?'Tell them where they lie':'Use the wireless'):S.call?'Answer the wireless':'Use the wireless',act(){if(step()?.tell&&S.f.chart)return ask();openRadio();}},
 {p:LOGP,r:1.4,lab:()=>step()?.log?'Write in the book':'Read the book',pri:()=>step()?.log?2:0,act(){const s=step();if(s?.log===1){book(true);snd.play('scratch',{v:.12,r:1.6});S.onClose=()=>{go();};}else if(s?.log===2)lastPage();else book(false);}},
 {p:CRANKP,r:1.35,wide:.86,hold:1,lab:()=>W.wind<.985?'Hold to wind':null,act(dt){W.wind=Math.min(1,W.wind+dt/TUNE.windT);W.crank+=dt*6.2;S.crT=(S.crT||0)-dt;if(S.crT<=0){S.crT=.56;snd.play('crank',{v:.6,at:CRANKP});}}},
 {get p(){return TANKP;},r:1.35,wide:.84,hold:1,lab:()=>has('can')?null:W.press<.985?'Hold to pump':null,act(dt){if(!S.oil){if(!S.f.dry||S.time-S.f.dry>4){S.f.dry=S.time;cap('Sucking air. The tank is dry.',3);snd.play('stroke',{v:.5,at:TANKP,r:1.2});}W.pump=.5+.5*Math.sin(S.time*8);return;}W.press=Math.min(1,W.press+dt/TUNE.pumpT);const o=S.puT||0;S.puT=o+dt*1.75;W.pump=.5-.5*Math.cos(S.puT*Math.PI*2);if((o%1)>(S.puT%1))snd.play('stroke',{v:.6,at:TANKP});if(step()?.lamp)objective();}},
 {p:TANKP,r:1.4,wide:.84,pri:2,lab:()=>has('can')?'Fill the lamp':null,act(){S.held=null;LOOSE.can.visible=false;S.oil=1;W.press=Math.max(W.press,.5);snd.play('pour',{v:.8,at:TANKP});cap('Full. Now keep it pumped.',3);if(S.w===1&&S.st===1)go();}},
 {get p(){return LAMPP();},r:1.6,wide:.80,pri:1,lab:()=>W.litTo||W.press<.35?null:O.broke.value?null:'Light the lamp',act(){lightUp();}},
 {get p(){return LAMPP();},r:1.6,wide:.80,pri:2,hold:1,lab:()=>step()?.flash&&!told()&&W.lit>.3?'Hold to cover the light':null,act(){S.coverT=.12;}},
 {get p(){return LAMPP();},r:1.6,wide:.80,pri:3,lab:()=>S.w===3&&S.st===1&&W.litTo&&!S.rad?'Put out the light':null,act(){W.litTo=0;snd.play('whoomp',{v:.5,r:.6,at:[0,4.4,0]});cap('That was a mistake. Light it again.',4);S.hunt=2.4;}},
 {p:PULLP,r:1.35,wide:.88,lab:()=>'Pull the bell',act(){W.pull=1;snd.play('fogbell',{v:.95,at:[0,6.5,-2.5],ref:4});if(step()?.bell&&!told()){S.toll=(S.toll||0)+1;S.tollT=S.time;cap('Your bell'+' •'.repeat(Math.min(S.toll,9)),2.2);}}},
 {p:[1.70,.10,-.50],r:1.7,wide:.88,pri:1,lab:()=>W.hatchTo>0||S.over?null:W.boltTo>.5?(S.w===0?null:S.fin?null:'Draw the bolt'):'Bolt the hatch',act(){const o=W.boltTo>.5;W.boltTo=o?0:1;snd.play('bolt',{v:.7,at:HATCH});}},
 {p:[1.50,.08,.22],r:1.9,wide:.86,lab:()=>{if(S.over)return null;if(S.fin)return 'Open the hatch';if(W.hatchTo>0)return null;if(W.boltTo>.5)return S.w===3&&S.st===1?'Open the hatch':null;return S.H?null:'Open the hatch';},act(){if(S.fin)return endA();if(S.w===3&&S.st===1&&W.boltTo>.5){W.boltTo=0;snd.play('bolt',{v:.7});S.c=6;S.H={t:0,n:0,warm:0};return;}W.hatchSp=1.5;W.hatchTo=1;snd.play('hatch',{v:.7,at:HATCH});}},
 {p:[1.56,.0,-.45],r:1.7,wide:.84,pri:1,lab:()=>W.hatch>.8&&P.lv===0&&!S.R&&!S.H?'Climb down':null,act(){ladder(-1);}},
 {p:[1.56,.8,.80],r:1.8,wide:.84,lab:()=>W.hatchTo>0&&W.hatch>.8&&P.lv===0&&!S.R?'Shut the hatch':null,act(){W.hatchSp=3.2;W.hatchTo=0;after(.32,()=>{snd.play('hatchshut',{v:.9,at:HATCH});FX.shake=.2;});}},
 {p:[1.56,-1.15,.45],r:1.8,wide:.82,pri:1,lab:()=>lv(-1)?'Climb up':null,act(){ladder(1);}},
 {p:CANP,r:1.8,wide:.86,lab:()=>LOOSE.can.visible&&lv(-1)&&!S.held?'Take the oil':null,act(){S.held='can';S.inT=0;snd.play('take',{v:.7,r:.8});if(S.w===1&&S.st===0)go();}},
 {p:PANEP,r:1.7,wide:.86,pri:1,lab:()=>S.w===2&&S.st===1?'Take the storm pane':null,act(){S.held='pane';S.inT=0;snd.play('take',{v:.7,r:.7});go();}},
 {p:GAPP,r:1.7,wide:.84,pri:2,lab:()=>has('pane')?'Fit the pane':null,act(){S.held=null;HOMES.paneIn();O.broke.value=0;snd.play('door',{v:.6,at:GAPP});snd.play('bolt',{v:.6,at:GAPP});go();}},
 {p:[pol(29.5,2.3)[0],1.52,pol(29.5,2.3)[1]],r:1.5,lab:()=>'Read the rules',act(){page(RULES,'board');}},
 {p:[-2.05,1.62,1.04],r:1.6,lab:()=>'Look at the chart',act(){S.f.chart=1;page('<h3>APPROACHES TO CARROW ROCK</h3><div id="ch"></div>','chart');const a=$('ch');a.className='chartimg';}},
 {p:[-1.97,1.56,-1.05],r:1.5,wide:.88,pri:()=>step()?.glass?2:0,lab:()=>'Look in the glass',act(){if(step()?.glass){S.glass={t:0};P.lock=1;}else cap('You have looked better.',3);}},
 {p:[pol(312.5,2.3)[0],1.62,pol(312.5,2.3)[1]],r:1.4,lab:()=>'Look at the photograph',act(){cap('Mother’s house. You were to be home by the fifteenth.',4.5);}},
 {p:[-.77,.5,-1.40],r:1.3,lab:()=>S.w<4?'Warm your hands':null,act(){cap(S.w<2?'Warm.':'You can’t feel it.',3);}}];
function lightUp(){W.litTo=1;snd.play('match',{v:.5});after(.25,()=>{snd.play('whoomp',{v:.9,at:[0,4.4,0]});FX.flash=.10;});if(S.hunt>2)S.hunt=MULT[S.w];if(step()?.lamp&&!told()){const f=adv();after(S.w?1.5:4.5,f);}if(!S.w)after(1.6,()=>{snd.play('hymn',{v:.42,id:'hymn',fade:2});});}
function ladder(d){P.lock=1;S.lad={d,t:0,x:P.x,z:P.z,y:P.y,yaw:P.yaw,p:P.pitch};for(let i=0;i<4;i++)after(.25+i*.45,()=>snd.play('st_wood'+(1+i%3),{v:.4,r:1.1}));}
function ladTick(dt){const l=S.lad;if(!l)return;l.t+=dt;const u=clamp(l.t/2.0),dn=l.d<0;const path=dn?[[l.x,0,l.z],[1.56,-.15,-.42],[1.56,-1.7,.55],[1.30,WL,1.15]]:[[l.x,WL,l.z],[1.56,-1.9,.62],[1.56,-.35,-.35],[1.05,0,-.98]];const s=u*3,i=Math.min(2,s|0),f=ss(0,1,s-i),a=path[i],b=path[i+1];P.x=lerp(a[0],b[0],f);P.y=lerp(a[1],b[1],f);P.z=lerp(a[2],b[2],f);const ty=dn?2.5:1.3;let da=(ty-P.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;P.yaw+=da*(1-Math.exp(-3*dt));P.pitch=damp(P.pitch,dn?-.25:-.05,3,dt);if(u>=1){S.lad=null;P.lock=0;P.lv=dn?-1:0;}}
function ask(){S.reading='ask';S.pick=k=>{S.reading=null;$('paper').hidden=true;S.pick=null;if(k===3){lines(['orm3'],adv());}else{cap('“No. It is not so deep there. Look again.”',4,'orm');S.f.chart=0;objective();}};const L=$('sheet');L.className='ask';L.innerHTML='<h3>ORMOND, 1917. Where does she lie?</h3><nav>'+CHART.map((c,i)=>`<button data-k="${i}">${c[0].toUpperCase()+c.slice(1)}</button>`).join('')+'</nav>';$('paper').hidden=false;}
function lastPage(){page('<h3>CARROW ROCK LIGHT<br><i>14th November 1931</i></h3><p class="done">Halcyon, relief boat. Lost within sight of the rock, all hands. One passenger, coming to take the watch.</p><p class="done">14 Nov. 1932. Relief did not come.</p><p class="done">14 Nov. 1933. Relief did not come.</p><p class="done">14 Nov. 1934. Relief did not come.</p><p class="dim">It goes on to the last page. It is all in your handwriting.</p>','log');snd.play('boom',{v:.5});S.onClose=()=>go();}
function glassTick(dt){const g=S.glass;if(!g)return;g.t+=dt;const tx=-1.55,tz=-.98;P.x=damp(P.x,tx,3,dt);P.z=damp(P.z,tz,3,dt);const M=[-2.03,1.56,-1.08];const yw=Math.atan2(-(M[0]-P.x),-(M[2]-P.z));let da=(yw+.10-P.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;P.yaw+=da*(1-Math.exp(-4*dt));P.pitch=damp(P.pitch,-.04,4,dt);
 if(g.t>1.8&&!g.a){g.a=1;cap('The stove. The lamp. The hatch behind you.',3.6);}if(g.t>5.4&&!g.b){g.b=1;cap('Not you.',3);snd.play('boom',{v:.8});}
 if(g.t>7.6&&!g.c){g.c=1;snd.play('rise',{v:.5});FL.T=.5;}if(g.t>8.6){{/* stand her where the glass looks */const n=[.883,.469],d=[M[0]-P.x,M[2]-P.z],l=hyp(...d),k=(d[0]*n[0]+d[1]*n[1])/l,rx=d[0]/l-2*k*n[0],rz=d[1]/l-2*k*n[1];g.mx??=M[0]+rx*1.45;g.mz??=M[2]+rz*1.45;}Object.assign(A,{x:g.mx,y:0,z:g.mz,yaw:Math.atan2(-(M[2]-g.mz),M[0]-g.mx),vis:1,mirOnly:true,look:0,reach:0,offer:.8,lean:0,sp:0,tilt:.08});if(!g.d){g.d=1;snd.play('breath',{v:.5,at:[P.x+.4,1.5,P.z+.2]});}}
 if(g.t>12.4){S.glass=null;P.lock=0;A.vis=0;A.mirOnly=false;A.offer=0;FL.T=0;go();}}
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1;if(S.reading||P.lock||S.mode!=='play'||S.got||S.over)return;cam.getWorldDirection(fwd);for(const h of HOT){const p=h.p;to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.45)continue;if(Math.abs(p[1]-(P.y+1.1))>1.7)continue;const c=to.dot(fwd)/d;if(c<(h.wide||lerp(.97,.88,clamp(1.2-d*.6))))continue;const l=h.lab();if(!l)continue;const s=c+((typeof h.pri==='function'?h.pri():h.pri)||0)*.03-d*.02;if(s>best){best=s;hot=h;hot.L=l;}}}
// ---- carried things
const iq=new THREE.Quaternion(),iv=V(),hv=V(),eu=new THREE.Euler();
function heldTick(dt){const k=S.held;W.hf.value=k==='pane'?1:0;U.heldF.value.w=damp(U.heldF.value.w,k?.16:0,6,dt);if(!k)return;const o=LOOSE[k];if(o.parent!==scene)scene.add(o);o.visible=true;S.inT=(S.inT??1)+dt;const u=ss(0,.5,S.inT);const c={can:[-.30,-.60,-.62],pane:[-.10,-.98,-.80]}[k],r={can:[.05,.5,.04],pane:[-.42,.22,.05]}[k];iv.set(...c).add(hv.set(0,-.25*(1-u)+Math.abs(Math.sin(P.bob))*.010*Math.min(1,P.sp),0)).applyQuaternion(cam.quaternion).add(cam.position);o.position.copy(iv);o.quaternion.copy(cam.quaternion).multiply(iq.setFromEuler(eu.set(r[0],r[1],r[2],'YXZ')));U.heldF.value.x=iv.x;U.heldF.value.y=iv.y+.3;U.heldF.value.z=iv.z;}
// ---- each frame
export function tick(dt){S.t+=dt;if(S.mode==='title')return titleTick(dt);if(S.mode==='over'){return;}
 if(S.card){S.card.t+=dt;S.time+=dt;if(S.card.t>S.card.d||(IN.use&&S.card.t>.8)){IN.use=0;endCard();}IN.use=0;look0(dt);common(dt);return;}
 if(S.reading){S.pageT+=dt;if(IN.use&&S.pageT>.5&&S.reading!=='ask')closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;look0(dt);common(dt);return;}
 S.time+=dt;S.stT=(S.stT||0)+dt;for(let i=0;i<S.q.length;i++)if(S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i--,1);f();if(S.card)break;}if(S.card){common(dt);return;}
 if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.rad&&(IN.use||S.R||S.got)){IN.use=0;closeRadio();}
 walk(dt);ladTick(dt);glassTick(dt);pick();const e=$('dot');e.classList.toggle('on',!!hot);$('prompt').classList.toggle('on',!!hot);if(hot)$('prompt').textContent=hot.L;$('useT').textContent=S.rad?'Step back':hot?hot.L:'';$('bUse').classList.toggle('on',!!hot||!!S.rad);
 if(hot){if(hot.hold){if(IN.hold)hot.act(dt);}else if(IN.use)hot.act();}IN.use=0;if(IN.light){IN.light=0;torch.on=!torch.on;snd.play('click',{v:.5});}$('bLight').classList.toggle('lit',torch.on);
 // the lamp eats its pressure and the weight comes down
 if(W.lit>.1&&!S.over){W.press=Math.max(0,W.press-dt/TUNE.press*(S.oil?1:.9));if(W.press<=0&&S.w>0&&W.litTo){W.litTo=0;cap('The light is out.',3);}}if(W.wind>0&&!S.over)W.wind=Math.max(0,W.wind-dt/TUNE.wind);
 const told1=S.w||S.st>2;if(told1&&S.press0>.25&&W.press<=.25&&W.litTo)cap('The lamp is getting low.',3);if(told1&&S.wind0>.15&&W.wind<=.15)cap('The clockwork is running down.',3);S.press0=W.press;S.wind0=W.wind;
 if(!S.oil&&S.w===1&&W.press<.12)W.press=.12;
 // covering the light
 S.coverT=Math.max(0,(S.coverT||0)-dt);const cv=S.coverT>0;if(cv!==S.cov){S.cov=cv;if(step()?.flash&&!told()){if(cv)S.covT=S.time;else if(S.time-S.covT>.28){S.flash++;snd.play('boom',{v:.25});cap('Shown'+' •'.repeat(S.flash),1.6);if(S.flash>=3){const f=adv();after(1.4,()=>lines(['cor3','cor4'],f));}}}}W.cover=damp(W.cover,cv?1:0,16,dt);
 // answering her bell
 if(step()?.bell&&!told()&&S.toll&&S.time-S.tollT>2.6){const n=S.toll;S.toll=null;if(n===4){lines(['agn3','agn4'],adv());}else{lines(['agnx'],()=>tolls());}}
 const s=step();if(s&&!S.got&&!S.over&&s.done?.()){go();}eelStep(dt);objective();if(!S.over&&!S.got)climb(dt);gotTick(dt);if(S.over)S.over.k==='a'?endATick(dt):endBTick(dt);
 radioTick(dt);mood(dt);if(!(S.over&&S.over.cam))look0(dt);else fades(dt);heldTick(dt);common(dt);markTick(dt);gauges();}
function eelStep(dt){const e=S.eel,E=O.eel;if(!e)return;e.t+=dt;if(e.ph===2){e.h=(e.h||0)+dt;E.gape.value=ss(1.6,.5,e.h);if(e.h<.55){E.sp=.06;return;}E.sp=.4;E.far=(E.far||0)+dt*5;if(E.far>30){E.on=0;S.eel=null;}return;}const h=E.hist[0];if(P.lv===2&&h){if(inView(h.x,h.y,h.z,.85))e.seen+=dt;e.up=(e.up||0)+dt;}
 if(e.up&&!e.said){e.said=1;after(.6,()=>cap('A lantern eel. As long as a boat.',4));}if((e.seen>4.5||e.up>14)&&e.ph!==1){const a=((E.a*180/Math.PI)%360+360)%360;const d=(315-a+360)%360;if(d<100&&d>50){e.ph=1;snd.play('eel',{v:1,at:[h.x,h.y,h.z],ref:5});}}
 if(e.ph===1){const a=((E.a*180/Math.PI)%360+360)%360;const d=(315-a+360)%360;E.strike=ss(34,5,d>300?0:d);E.gape.value=E.strike;E.sp=1.15;if(d<7||d>300){e.ph=2;E.sp=.06;E.strike=1;O.broke.value=1;W.litTo=0;W.press=Math.min(W.press,.30);snd.play('smash',{v:1,at:GAPP,ref:3});snd.play('boom',{v:1});FX.shake=1.3;FX.flash=.25;lightning(5.5,1,true);S.hunt=.75;S.c=0;after(.6,()=>cap('The light is out.',3));after(1.2,adv());}}}
function walk(dt){let[mx,mz,run]=axes();if(P.lock||P.dial){mx=mz=0;}P.run=run;const l=hyp(mx,mz);const sp=(run?TUNE.run:TUNE.walk)*(S.held?.86:1)*(P.lv===1?.80:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);if(S.lad||S.glass||S.got||S.over){P.turn=0;return;}
 const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;const lv0=P.lv;const y=move(P,ox,oz);P.y=damp(P.y,y,16,dt);if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;}P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;
 if(P.step>(P.lv===1?.42:run?.92:.66)&&P.sp>.25){P.step=0;const b=P.lv>=1?'st_iron':P.lv<0?'st_wood':'st_wood';snd.play(b+(1+Math.random()*3|0),{v:run?.5:.28,r:rnd(.88,1.1)});}P.turn=0;}
function fades(dt){FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,9,dt);if(S.fadeTo!==undefined&&!S.got)FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?2.2:1.3,dt);if(FX.fade<.004)FX.fade=0;}
const rp=V(),rq=new THREE.Quaternion(),rm=new THREE.Matrix4(),rt=V();
function look0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5);const idle=S.t;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.012*b,P.y+.004+TUNE.eye-(S.wakeT>0?ss(0,1.6,S.wakeT)*1.0:0)+Math.abs(Math.cos(P.bob*.5))*.020*b-.010*b+Math.sin(idle*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.012*b);cam.rotation.set(P.pitch+Math.sin(idle*.9)*.0025+(k?rnd(-k,k)*.022:0),P.yaw+Math.sin(idle*.6)*.003+(k?rnd(-k,k)*.022:0),Math.sin(P.bob*.5)*.003*b+(k?rnd(-k,k)*.02:0)+(S.wakeT>0?ss(0,1.6,S.wakeT)*.5:0),'YXZ');
 // at the wireless: lean in to the dial, the shaving glass over to the left
 S.lean=damp(S.lean||0,S.rad?1:0,S.rad?4:6,dt);if(S.lean>.002){const w=cam.aspect<1;rp.set(w?-1.30:-1.42,1.31,w?-.18:-.10);rt.set(-2.25,w?.90:1.02,w?-.33:-.36);rm.lookAt(rp,rt,rt.clone().set(0,1,0));rq.setFromRotationMatrix(rm);cam.position.lerp(rp,S.lean);cam.quaternion.slerp(rq,S.lean);}
 cam.updateMatrixWorld();if(S.wakeT>0)S.wakeT-=dt;fades(dt);}
let room='',glareK=0;
function common(dt){wtick(dt,S.t);torch.k=damp(torch.k,torch.on?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torchPose(cam.position,cam.quaternion,dt);const r=roomAt(cam.position.y-1.4>1.4?4:cam.position.y<-.2?-1:1);if(r!==room){room=r;handRoom(r);if(S.held)setRoom(LOOSE[S.held],r);}handTick(dt,(torch.on||torch.k>.2)&&!S.rad,P.bob*.5,Math.min(1,P.sp/1.7));ghostTick(dt,S.t);snd.ears(cam);
 // eyes get used to the dark, and are dazzled when a beam comes round
 const up=ss(1.6,3.4,cam.position.y),dn=ss(.2,-.6,cam.position.y);let e=lerp(1.85,lerp(2.5,1.35,W.L.H),up);e=lerp(e,2.9,dn);e=lerp(e,1.0,O.dawn.value);if(S.siege?.all)e*=1.1;if(S.over&&!S.over.d)e*=1.25;S.exp=damp(S.exp,e,e>S.exp?.9:2.5,dt);FX.expo=S.exp;U.envK.value=1;
 let g=0;if(up>.5&&W.L.H>.05){const r=hyp(cam.position.x,cam.position.z),a=(Math.atan2(cam.position.z,cam.position.x)-U.phi.value)*1.27324,s=Math.abs(r*Math.sin(((a+.5)%1+1)%1*.785398-.392699));cam.getWorldDirection(fwd);const f=-(fwd.x*cam.position.x+fwd.z*cam.position.z)/Math.max(r,.1);g=ss(.23,.08,s)*ss(.35,.95,f)*W.L.H*.26;}glareK=damp(glareK,g,14,dt);FX.glare.set(1,.86,.62).multiplyScalar(glareK);}
function mood(dt){const L=S.L??1,near=S.R?1:S.H?.8:S.siege?.95:ss(3,5.6,S.c)*(S.hunt?1:0);S.fear=damp(S.fear||0,near,1.2,dt);snd.get('dread')?.vol(S.fear*.7,.6);S.beatT=(S.beatT||0)-dt;if(S.fear>.55&&S.beatT<0){snd.beat(S.fear*.45);S.beatT=lerp(1.2,.55,S.fear);}
 const u=P.lv===2?1:P.lv===1?.5:0,d=P.lv===-1?1:0;snd.get('storm')?.vol((.26+.34*u-.12*d)*(O.storm.value>.3?1:.2),.4);snd.get('sea')?.vol(.22+.22*u+.10*d,.4);snd.get('gear')?.vol(.5*W.turn,.2);snd.get('hiss')?.vol(.6*W.L.H,.2);snd.get('gale')?.vol(O.broke.value*.9,.2);
 FX.vig=1+S.fear*.25;FX.sat=lerp(1,.86,S.fear);U.amb.value=P.lv===2?.007:.0045;W.stormT=O.storm.value>.3&&!S.over?W.stormT:1e9;if(S.w<4&&W.stormT>1e8&&!S.over)W.stormT=8;}
const D2=180/Math.PI;function gauges(){document.body.classList.toggle('cut',!!(S.over||S.glass));$('gL').style.setProperty('--v',W.press.toFixed(3));$('gW').style.setProperty('--v',W.wind.toFixed(3));$('gL').classList.toggle('low',W.press<.3||!W.litTo);$('gW').classList.toggle('low',W.wind<.18);const s=S.siege,f=S.fin;$('hold').hidden=!(s||f);if(s)$('holdB').style.width=clamp(s.have/s.need)*100+'%';if(f)$('holdB').style.width=clamp((f.have||0)/72)*100+'%';$('gB').hidden=!(W.bend>.03);$('gB').style.setProperty('--v',(1-W.bend).toFixed(3));$('gauges').hidden=S.w===0&&S.st===0||!!S.over;}
// after a while with nothing done, a small mark shows the way
const mk=V();function markTick(dt){const s=step(),e=$('mark');let p=s&&(typeof s.at==='function'?s.at():s.at);if(p&&P.lv===-1&&p[1]>-.5)p=[1.56,-1.1,.5];if(!p||S.rad||P.lock||S.R||S.over||S.stT<(S.w===0?6:18)&&!(s.siege)){e.hidden=true;return;}e.hidden=false;mk.set(...p);let q=p;if(p[1]>2.9&&P.lv===0){const f=pol(131,1.74);mk.set(f[0],.9,f[1]);}else if(p[1]<2.6&&P.lv===2){const f=pol(60,1.74);mk.set(f[0],3.2,f[1]);}
 mk.project(cam);let x=mk.x,y=mk.y;const back=mk.z>1;if(back){x=-x;y=-y;}const m=Math.max(Math.abs(x)/.88,Math.abs(y)/.80);const off=back||m>1;if(off){const k=1/Math.max(m,1e-3);x*=k;y*=k;}e.classList.toggle('off',off);e.style.left=(x*.5+.5)*100+'%';e.style.top=(.5-y*.5)*100+'%';e.style.setProperty('--a',Math.atan2(-y,x)*D2+90+'deg');}
export function toTitle(){document.body.classList.remove('cut');closeRadio();S.reading=null;$('paper').hidden=true;$('card').hidden=true;S.card=null;S.over=S.got=null;S.mode='title';world(2,4);S.c=0;S.hunt=0;O.eel.on=1;O.eel.sp=.42;O.eel.r=5.4;O.eel.strike=0;O.eel.far=0;W.press=W.wind=.9;W.stormT=3;P.lock=0;cap('',0);$('obj').textContent='';FX.fade=1;}
function titleTick(dt){const t=S.t;W.press=W.wind=.9;S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}const w=cam.aspect<1;const a=.62+Math.sin(t*.05)*.10;cam.position.set(Math.cos(a)*(w?1.72:1.62),4.28+Math.sin(t*.11)*.03,Math.sin(a)*(w?1.72:1.62));cam.up.set(0,1,0);cam.lookAt(w?-.3:.30,w?4.55:4.42,w?-1.0:-1.7);cam.updateMatrixWorld();P.y=2.9;P.sp=0;common(dt);hand.visible=false;S.fadeTo=0;fades(dt);FX.glare.multiplyScalar(.4);A.vis=0;}
// pictures of the room for reflections, taken again when its lamps have really changed
export function render(){const r=room||'lantern',sig=[Math.round(W.L.H*3),W.hatch>.4?1:0,Math.round(W.L.T),Math.round(W.L.C*1.2),O.dawn.value>.5?1:0,O.broke.value,FL.T>0?1:0].join();S.envT=(S.envT||0)-1/60;const e=S.env[r];if((!e||e!==sig)&&S.envT<=0){captureEnv(r);S.env[r]=sig;S.envT=.8;}draw(S.t);}
