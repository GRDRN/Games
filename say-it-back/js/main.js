// The shell: title, loading, menus, notes, being caught, the end, and the frame loop. The factory itself is in play.js.
import*as THREE from'three';import{$,clamp,lerp,damp,rnd,store,opt,saveOpt,R,cam,FX,draw,pace,snd,IN,G,P,onPause,grab,release,rig,fear,move,eyes,say,goal,count,use,words,ticks,torch,near,dust,facing}from'./core.js';
import{loadParts}from'./world.js';import{Huff}from'./huff.js';import{hands,makeHands,showHands,tickHands,targets,aim}from'./hands.js';import{Play,AREAS}from'./play.js';import{nextHint,hintSeg}from'./nexthint.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),SC=['title','load','note','dead','pause','end'];
export const scene=new THREE.Scene();scene.background=new THREE.Color(0x020203);scene.fog=new THREE.FogExp2(0x07080b,.013);
const V=store.get('save',{cp:0,far:0,tapes:[],notes:[],best:0,done:0}),save=()=>store.set('save',V);
let mode='load',last=0,huff,play,kill=null,ctxLost=false;
const show=(...i)=>{for(const k of SC)$(k).hidden=!i.includes(k);};
export const fade=(to,s=.6)=>new Promise(r=>{const a=FX.fade;let t=0;fade.f&&ticks.delete(fade.f);const f=d=>{t+=d;FX.fade=lerp(a,to,clamp(t/s));if(t>=s){ticks.delete(f);r();}};fade.f=f;ticks.add(f);});
function hud(on){$('hud').hidden=!on;G.on=on;IN.mx=IN.mz=IN.run=IN.use=IN.L=IN.R=0;IN.tap=null;if(!on){goal('');count(0,0);say('');use('');breath(0);$('stick').classList.remove('on','run');$('aim').classList.remove('on');}}

// ---------------------------------------------------------------- spoken lines and their words on screen
let ST={},line=null;const Q=[];
const SPLIT=t=>(t.match(/[^.!?]+[.!?]+["”]?\s*/g)||[t]).reduce((L,s)=>{const l=L.at(-1);if(l&&l.length+s.length<54)L[L.length-1]=l+s;else L.push(s);return L;},[]);
export function talk(id,o={}){const text=o.text??ST[id],d=ST._d[id]||3;if(o.queue&&line){Q.push([id,o]);return d;}line?.h?.stop?.(.15);const lead=o.lead??(id[0]==='t'?.9:0),parts=text?SPLIT(text):[],n=parts.reduce((a,p)=>a+p.length,0)||1;let c=lead;const cues=parts.map(p=>{const q=[c,p.trim()];c+=(d-lead-(o.tail??(id[0]==='t'?.8:.5)))*p.length/n;return q;});
  const L=line={id,t:0,d,cues,k:0,end:o.end};L.h=snd.play('v_'+id,{bus:'voc',v:o.v??1.1,at:o.at,ref:o.ref||4,dry:!o.at,r:o.r});if(o.duck!==0)duck=1;return d;}
export const hush=()=>{line?.h?.stop?.(.2);line=null;Q.length=0;say('');};
let duck=0;function talkUp(dt){if(!line){if(Q.length)talk(...Q.shift());return;}const L=line;L.t+=dt;while(L.k<L.cues.length&&L.t>=L.cues[L.k][0]){if(opt.words)say(L.cues[L.k][1],L.k+1<L.cues.length?L.cues[L.k+1][0]-L.t+.2:Math.max(2,L.d-L.t+.8));L.k++;}if(L.t>L.d){line=null;L.end?.();}}
// the little bellows at the top: his breath, for anyone who can't hear it. v: 0 hidden, 1 wheezing, 2 holding
export function breath(v,x=0,bad=0){const b=$('breath');b.classList.toggle('on',v===1);b.classList.toggle('hold',v===2);b.classList.toggle('bad',!!bad);if(v!==breath.v){breath.v=v;$('breathT').textContent=v===2?'Stop moving':v?'wheezing':'';document.body.classList.toggle('freeze',v===2);}if(v)$('bel').style.gap=(v===2?1:1+x*6).toFixed(1)+'px';}
// ---------------------------------------------------------------- paper
export function read(id,extra){const t=ST[id];if(!t&&!extra)return;if(id&&!V.notes.includes(id)){V.notes.push(id);save();}snd.play('paper',{v:.7});P.reading=1;P.lock=2;G.on=false;IN.mx=IN.mz=IN.run=0;$('noteT').textContent=extra||t;show('note');if(!G.touch)release();$('nClose').focus({preventScroll:true});}
function closeNote(){if($('note').hidden)return;show();snd.play('paper',{v:.5,r:.85});P.reading=0;P.lock=0;G.on=true;IN.use=0;if(!G.touch)grab();}
$('nClose').onclick=closeNote;$('note').addEventListener('click',e=>{if(e.target===$('note'))closeNote();});addEventListener('keydown',e=>{if(!$('note').hidden&&(e.code==='KeyE'||e.code==='Escape')&&!e.repeat){e.preventDefault();closeNote();}});
export const gotTape=id=>{if(!V.tapes.includes(id)){V.tapes.push(id);save();}};

// ---------------------------------------------------------------- starting, leaving
const bar=v=>$('loadF').style.transform=`scaleX(${v})`;
async function begin(cp,fresh){mode='load';show('load');$('loadT').textContent=AREAS[cp].load;bar(.05);FX.fade=1;hush();snd.stopAll(.2);if(!G.touch)grab();kill=null;V.cp=cp;V.far=Math.max(V.far,cp);save();
  try{await play.start(cp,v=>bar(.05+.9*v));}catch(e){console.error(e);$('loadT').textContent='A part of the factory did not load. Check the connection and reload the page.';return;}
  bar(1);cam.userData.f=0;dispatchEvent(new Event('resize'));for(const s of['L','R']){hands[s].g.visible=true;}R.compile(scene,cam);await wait(60);show();hud(true);Object.assign(FX,{stat:0,lid:0,chroma:0,grain:.8,vig:1,face:0,sat:1,expo:1,shake:0,flash:0,haze:.5});Object.assign(P,{lock:0,still:0,reading:0,roll:0,vx:0,vz:0,sp:0,stam:1,tired:0,light:1});fear.v=fear.want=0;last=0;mode='play';play.go(cp,fresh);}
async function title(){mode='load';hud(false);show('load');FX.fade=1;await play.title(v=>bar(v));bar(1);mode='title';show('title');$('areas').hidden=true;$('tPlay').textContent=V.cp>0?'Continue':V.done?'Play again':'Start';$('tNew').hidden=!V.cp;$('tAreas').hidden=!V.far;Object.assign(FX,{stat:0,lid:0,chroma:0,grain:.8,vig:1,sat:1,expo:1,shake:0,flash:0,haze:0});P.light=0;fade(0,1.6);if(snd.ctx)snd.play('m_theme',{bus:'mus',id:'mus',loop:1,v:.5,fade:2,dry:1});}
const start=(cp,f)=>{snd.init();if(G.touch)document.documentElement.requestFullscreen?.().catch(()=>{});snd.stop('mus',1);begin(cp,f);};
$('tPlay').onclick=()=>{if(mode==='title')start(V.cp,V.cp===0);};$('tNew').onclick=()=>{V.cp=0;V.tapes=[];V.notes=[];V.t=0;save();start(0,true);};
$('tAreas').onclick=()=>{const A=$('areas');A.hidden=!A.hidden;A.innerHTML='';AREAS.forEach((a,i)=>{if(i>V.far)return;const b=document.createElement('button');b.textContent=a.name;b.onclick=()=>start(i,i===0);A.append(b);});};

// ---------------------------------------------------------------- caught
const hp=new THREE.Vector3(),fw=new THREE.Vector3(),pts=[];
export function caught(tip){if(mode!=='play')return;mode='dead';hud(false);release();hush();snd.stopAll(.06);const big=opt.scare;snd.play('catch',{v:big?1.25:.45,dry:1});setTimeout(()=>mode==='dead'&&snd.play('v_h9',{bus:'voc',v:.9,dry:1}),950);showHands(hands.L.shown);cam.getWorldDirection(fw);fw.y=0;fw.normalize();kill={t:0,d:fw.clone(),l:new THREE.PointLight(0xffe2bd,0,5,1.4)};scene.add(kill.l);V.deaths=(V.deaths||0)+1;save();
  const me=kill;setTimeout(()=>{if(kill!==me)return;$('deadT').textContent=ST.d1.replace('HE SAID IT BACK','He said it back');$('deadR').textContent=ST[tip]||tip;$('dEasy').hidden=opt.easy;show('dead');},big?2100:1700);}
function dying(dt){const k=kill;k.t+=dt;const t=k.t,u=clamp(t*4.5),low=play.low,d=lerp(3,low?1.25:1.48,1-(1-u)**3)-(t>.9?Math.min(.26,(t-.9)*.3):0);P.pitch=damp(P.pitch,.02,14,dt);P.vx=P.vz=P.sp=0;eyes(dt);const c=cam.position;hp.copy(c).addScaledVector(k.d,d);hp.y+=.07;pts.length=0;for(let i=0;i<12;i++){const s=(11-i)*.42;pts.push(new THREE.Vector3().copy(hp).addScaledVector(k.d,s+.32).add(fw.set(Math.sin(s*1.7+t*3)*.09*s*(low?.1:1),low?-s*.02:-Math.min(.55,s*.25)+Math.sin(s*1.3)*.05,0)));pts.at(-1).y-=.18;}
  huff.show(true);huff.t+=dt;huff.look.copy(c);fw.copy(k.d).negate();const sx=fw.z,sz=-fw.x;huff.reach(pts,fw.clone(),{jaw:.15+.55*clamp((t-.7)*3),roll:Math.sin(t*2.3)*.09,flap:Math.sin(t*9)*.1,sq:low?.9:1,paws:low?null:[-1,1].map(s=>new THREE.Vector3(hp.x+sx*s*.62,hp.y-.28+Math.sin(t*7+s)*.03,hp.z+sz*s*.62).addScaledVector(fw,.16))});
  k.l.position.copy(c).addScaledVector(k.d,-.1);k.l.position.y+=.35;k.l.intensity=t<1.5?1.5*(opt.flash&&Math.random()<.12?.3:1):0;torch.intensity*=.25;dust.visible=false;FX.shake=opt.scare&&t<1.2?.55:.05;FX.chroma=.5;FX.fade=t>1.45?damp(FX.fade,.86,4,dt):0;const f=lerp(cam.userData.f||(cam.userData.f=cam.fov),innerWidth>innerHeight?50:62,u);if(Math.abs(cam.fov-f)>.2){cam.fov=f;cam.updateProjectionMatrix();}if(t>2.2)huff.show(false);}
const retry=()=>{if(kill)scene.remove(kill.l);begin(V.cp);};$('dRetry').onclick=retry;$('dEasy').onclick=()=>{opt.easy=true;saveOpt();retry();};$('dQuit').onclick=()=>{if(kill)scene.remove(kill.l);kill=null;snd.stopAll(.3);title();};
export async function finish(){mode='end';hud(false);release();const m=Math.max(1,Math.round((V.t||0)/60)),d=V.deaths||0;V.done=1;V.cp=0;const s=`Your shift: ${m} minute${m===1?'':'s'}. Tapes ${V.tapes.length} of 6, notes ${V.notes.length} of 8. Caught ${d} time${d===1?'':'s'}.`;V.t=0;V.deaths=0;save();$('endP').textContent=ST.e5.replace('HUFFAM TOY WORKS. ','').replace('. ','\n');$('endS').textContent=s;FX.fade=1;show('end');}
$('eGo').onclick=title;
export const checkpoint=i=>{V.cp=i;V.far=Math.max(V.far,i);save();};

// ---------------------------------------------------------------- every frame
// ten seconds on the same job: ring what to use by hand, or what to send a glove to
const nh=nextHint({root:$('hud'),z:0}),SKIP=/^(Read|Play tape|Drop the shutter|Squeeze |Press |Talking|Quiet)/;
function nextAt(){const g=$('goal').textContent,c=cam.position,arr=o=>o&&[o.x,o.y,o.z];if(play.chase||play.br||P.lock)return null;if(!play.armed&&play.nb&&/tune/.test(g)){const b=nh.t<25?null:play.nb();return arr(b);}
 let L=play.items.filter(o=>(!o.live||o.live())&&(!SKIP.test(o.label)||o.label==='Squeeze the dog'));if(hands.L.shown){L=L.filter(o=>!/dog$/.test(o.label));for(const t of targets)if(!t.held&&!SKIP.test(t.label)&&t.live())L.push(t);}
 if(g===ST.o5&&P.z>-12)return[0,1.5,-12.4];if(play.armed&&!play.wave){const o=L.find(o=>o.label==='Pull');if(o)return arr(o.at);}
 const h=play.carry?L.find(o=>o.label==='Broken lever'):L.find(o=>o.label==='Lever handle');if(h&&P.x<-9)return arr(h.at);L=L.filter(o=>o.label!=='Broken lever'||play.carry);
 let b=null,d=60;for(const o of L){const q=c.distanceTo(o.at);if(q<d){d=q;b=o;}}return b&&arr(b.at);}
export function step(dt){if(mode==='play'&&play)nh.see(dt,cam,{key:V.cp+$('goal').textContent+$('count').childElementCount+(hands.L.st==='hold'?'L':'')+(hands.R.st==='hold'?'R':'')+(play.carry||0),target:nextAt,pause:P.reading||P.lock});G.t+=dt;for(const f of[...ticks])f(dt);if(mode==='title'){play.titleUp(dt);eyes(0.0001);return;}
  if(mode==='play'){V.t=(V.t||0)+dt;if(P.reading){eyes(dt);return;}move(dt,play.S);eyes(dt);tickHands(dt);play.up(dt);talkUp(dt);words(dt);FX.flash=damp(FX.flash,0,12,dt);IN.use=0;duck=damp(duck,line?1:0,2,dt);snd.get('mus')?.vol(play.musV*(1-.5*duck),.3);}
  else if(mode==='dead')dying(dt);}
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000,dt=Math.min(.05,raw||.016);last=now;if(window.__manual||G.paused||document.hidden||ctxLost||mode==='load'||mode==='end')return;step(dt);if(mode==='load'||mode==='end')return;scene.environment=play.env;draw(scene,G.t);if(mode==='play'&&raw<.2)pace(raw);}

// ---------------------------------------------------------------- menus
let from='';const syncUI=()=>{for(const s of document.querySelectorAll('.seg'))for(const b of s.children)b.classList.toggle('on',String(opt[s.dataset.o])===b.dataset.v);for(const k of['bright','vol','voc','mus'])$('o_'+k).value=opt[k];$('keys').textContent=G.touch?'Left thumb walks, and pushing past the ring runs. Drag anywhere else to look around. Tap things to touch them, and tap far things to send a glove; tap again to let go. The yellow and green buttons fire the left and right glove at the middle of the screen.':'WASD to walk, Shift to run, mouse to look. Left and right mouse button (or Q and R) fire the gloves, and pressing again lets go. E to use, Esc to pause.';};
function pause(){if(G.paused||mode!=='play'||P.reading)return;G.paused=true;release();snd.mute(true);from='play';settings();}
function settings(){const g=from==='play';$('pQuit').hidden=!g;$('pGo').textContent=g?'Resume':'Done';$('pause').querySelector('h2').textContent=g?'Paused':'Settings';syncUI();$('pause').hidden=false;}
function resume(){$('pause').hidden=true;if(from==='play'){G.paused=false;snd.mute(false);if(!G.touch)grab();last=performance.now();}from='';}
onPause(pause);$('bPause').onclick=pause;$('pGo').onclick=resume;$('tSet').onclick=()=>{from='title';settings();};$('pQuit').onclick=()=>{$('pause').hidden=true;G.paused=false;snd.mute(false);from='';snd.stopAll(.3);hush();title();};
for(const s of document.querySelectorAll('.seg'))for(const b of s.children)b.onclick=()=>{opt[s.dataset.o]=JSON.parse(b.dataset.v);saveOpt();syncUI();};hintSeg(opt);for(const k of['bright','vol','voc','mus'])$('o_'+k).oninput=e=>{opt[k]=+e.target.value;saveOpt();snd.vol();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')pause();else snd.mute(true);}else if(!G.paused)snd.mute(false);});
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();ctxLost=true;$('loadT').textContent='The picture stopped. Reload the page, your place is saved.';bar(0);show('load');});
const boot=async()=>{ST=await(await fetch('a/story.json')).json();await loadParts();bar(.2);rig(scene);makeHands(scene);huff=new Huff();scene.add(huff.root);play=new Play(scene,huff,{talk,hush,read,breath,caught,finish,fade,checkpoint,gotTape,ST});window.__sib={step,draw:()=>{scene.environment=play.env;draw(scene,G.t);},begin,play,huff,P,IN,FX,G,V,opt,cam,R,hands,targets,aim,snd,scene,fear,get mode(){return mode;},closeNote};await title();};
snd.first=['fire','reel','grab','slap','dock','lever','leverup','click','paper','buzz','ding','wheeze','hold','catch','v_h9','m_theme','st_conc1','st_conc2','st_conc3','st_tile1','st_tile2','st_tile3'];
boot().catch(e=>{console.error(e);$('loadT').textContent='The factory did not open: '+e.message;});requestAnimationFrame(loop);
