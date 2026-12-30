// Follow the Red Line: the map, the drive, and the stop at the end of it
import {$,opt,saveOpt,store,PHONE,clamp} from './util.js';
import * as MP from './map.js';import {snd} from './sound.js';import {G,P,K,hooks,grab,release,resetCtl,IN} from './ctl.js';
let GX,WD,YD,TL,EX,ST;const M=MP.M,PG=['title','pause','opts','card','intro'];
const show=(...i)=>{for(const k of PG)$(k).hidden=!i.includes(k);};const hud=v=>$('hud').hidden=!v;let back='title',ready=false,n=0,wait=null;
// one stop is loaded at a time; choosing another one keeps the place and starts the page again
const sv=store.get('save',null),AT=sv?(sv.at||'tailypo'):store.get('at',store.get('done',{}).tailypo?'lyric':'tailypo'),TOT={tailypo:46,lyric:44}[AT]||46;
const step=()=>{n++;const p=Math.min(99,Math.round(n/TOT*100));if(!ready&&wait)$('go2').textContent=`Warming up the truck ${p}%`;window.__n=n;};
async function boot(){try{await MP.loadMap();M.done=store.get('done',{});M.name=store.get('name','');$('nm').value=M.name;M.on=true;$('map').hidden=false;M.z=0;MP.size();if(Object.keys(M.done).length){M.sign=1;M.lyric=1;}const au=store.get('auto',0);store.set('auto',0);if(au&&MP.STOPS.some(q=>q.id===AT)){M.dimTo=0;M.dim=1;MP.focus(AT,.1);if(!M.done[AT]&&AT!=='tailypo')M.held={id:AT};T(.3,()=>{card(AT);if(!M.done[AT])$('go2').textContent='Get out';});}else title();window.__map=1;}catch(e){fail(e);return;}
 try{const nav=await import('./nav.js');
  if(AT==='lyric'){snd.use('door creak1 creak2 click paper boom lunge drone dread theme pencil drive cloth st_stone1 st_stone2 st_stone3 st_wood1 st_wood2 st_wood3','night buzz tubes switch lever popcorn popgrab arcade hush shoe1 shoe2 st_carp1 st_carp2 st_carp3 gdoor locked keys knock stand screw plug hum house organ slam','s2/');GX=await import('./s2/gfx.js');WD=await import('./s2/world.js');EX=await import('./s2/extras.js');ST=await import('./s2/story.js');await nav.loadNav('s2/grid.json');step();await GX.loadWorld(step);await WD.build();step();}
  else{GX=await import('./gfx.js');WD=await import('./world.js');YD=await import('./yard.js');TL=await import('./tail.js');EX=await import('./extras.js');ST=await import('./story.js');await nav.loadNav();step();await GX.loadWorld(step);await YD.loadYard();step();WD.build();await TL.loadTail();step();}
  await EX.loadExtras();step();ST.on.end=ended;$('chn').textContent=MP.STOPS.find(q=>q.id===AT).n;ready=true;const e=store.get('save',null);if(e&&e.step&&(e.at||'tailypo')===AT&&e.step!=='note')$('cont').hidden=false,$('go').textContent='Start over';Object.assign(window.__rl,{GX,WD,YD,TL,EX,ST});window.__ready=1;if(wait){const f=wait;wait=null;f();}}catch(e){fail(e);}}
function fail(e){console.error(e);window.__err=String(e.stack||e);$('tp').textContent='This page could not load everything. Check the connection and reload.';}
function title(){show('title');M.dimTo=.52;MP.whole(.01);M.free=false;}
// ---- the start of the trip
const IN_=["Papaw has been gone since October.","They found his truck pulled over on a county road with the heater running and the door open.","The keys came to you in an envelope. This was in the glovebox."];
let ii=0;const intro=()=>{ii=0;show('intro');M.dimTo=.86;line();snd.play('theme',{loop:true,id:'theme',v:.6,fade:2});};
const line=()=>{const p=$('ip');p.textContent=IN_[ii];p.classList.remove('in2');void p.offsetWidth;p.classList.add('in2');};
$('intro').addEventListener('pointerup',()=>{if(++ii<IN_.length)return line();show();M.dimTo=0;MP.look(M.home[0],M.home[1],1.05,2.4);T(2.9,()=>leg('tailypo',5.5));});
const Q=[];const T=(t,f)=>Q.push([t,f]);
function leg(id,sec){M.held=null;MP.drawLeg(id,sec,()=>{MP.focus(id,1.2);T(.5,()=>card(id));});}
function card(id,plain){const s=MP.STOPS.find(s=>s.id===id),i=MP.STOPS.indexOf(s);M.sel=id;$('cn').textContent=s.end?'Scratched out':`${i+1}. ${s.n}`;$('cs').textContent=s.end?'Papaw went over this one with the pencil until the paper tore.':s.s;$('cm').textContent=`${MP.miles(id)} miles`;const g=$('go2'),again=M.done[id];g.hidden=!s.open;g.disabled=false;g.textContent=again?'Go back there':'Drive';$('cz').hidden=!!s.open;$('cz').textContent=s.end?'':'This stop is still being built.';show('card');M.free=true;$('hint').hidden=false;}
MP.on.pick=id=>{$('ce').textContent='';MP.focus(id,.8);card(id);};
$('go2').onclick=()=>{$('go2').disabled=true;if(M.sel!==AT){store.set('save',null);store.set('at',M.sel);store.set('auto',1);$('go2').textContent='On the road';$('blk').classList.add('on');setTimeout(()=>location.reload(),500);setTimeout(()=>{$('blk').classList.remove('on');$('go2').textContent='Reload the page to drive on';},7000);return;}M.free=false;snd.init();snd.play('drive',{loop:true,id:'drive',v:.7,fade:1.2});M.dimTo=1;$('hint').hidden=true;const f=()=>{show();T(1.8,()=>enter(false));};if(ready)f();else{wait=f;step();}};
function enter(c){snd.stop('theme',1.5);snd.stop('drive',.8);$('blk').classList.add('on');T(.7,()=>{M.on=false;$('map').hidden=true;show();hud(true);G.on=true;G.paused=false;resetCtl();grab();ST.start(c);$('ch').classList.remove('go');void $('ch').offsetWidth;if(!c)$('ch').classList.add('go');T(.15,()=>$('blk').classList.remove('on'));});}
$('go').onclick=()=>{snd.init();if(Object.keys(M.done).length)return onward();intro();};
// the trip so far: straight to the map, looking at the next open stop
function onward(){show();M.dimTo=0;snd.play('theme',{loop:true,id:'theme',v:.6,fade:2});const q=MP.STOPS.find(s=>s.open&&!M.done[s.id])||MP.STOPS.filter(s=>s.open).at(-1);T(.4,()=>{MP.focus(q.id,1.8);card(q.id);});}$('cont').onclick=()=>{snd.init();M.dimTo=1;show();enter(true);};
const full=()=>{};
$('nm').addEventListener('input',()=>{M.name=$('nm').value.replace(/[<>]/g,'').slice(0,18);store.set('name',M.name);});$('nm').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur();});
// ---- back on the road
const NEXT={tailypo:'lyric',lyric:'gurdon'},END={tailypo:'One night at the cabin',lyric:'One night at the picture show'},HURT={tailypo:'It never laid a hand on you.',lyric:'It never got hold of your shadow.'};
function ended(t,c){const me=AT,nx=NEXT[me],a=MP.STOPS.find(s=>s.id===me).p;G.on=false;release();hud(false);show();$('hint').hidden=true;$('blk').classList.add('on');M.on=true;$('map').hidden=false;M.done[me]=1;store.set('done',M.done);store.set('at',nx==='lyric'?'lyric':me);M.dim=1;M.dimTo=0;M.named=null;M.held=null;M.notes=[];M.sign=me==='tailypo'?0:1;M.signTo=0;MP.size();M.z=1;M.cx=a[0];M.cy=a[1];snd.play('theme',{loop:true,id:'theme',v:.6,fade:3});$('cont').hidden=true;$('go').textContent='Open the map';
 const pen=(on)=>on?snd.play('pencil',{loop:true,id:'pencil',v:.55}):snd.stop('pencil',.1);
 const last=()=>{MP.focus(nx,1.6);const m=Math.floor(t/60);$('ce').textContent=`${END[me]}, ${m<1?'under a minute':m+(m===1?' minute':' minutes')}. ${c?`It got to you ${c===1?'once':c===2?'twice':c+' times'}.`:HURT[me]}`;card(nx);};
 T(1,()=>{$('blk').classList.remove('on');MP.look(a[0]+(me==='lyric'&&innerWidth<620?165:0),a[1],me==='lyric'&&innerWidth<620?.72:1,.1);});
 if(me==='tailypo')T(3.4,()=>{M.lyric=1;MP.drawLeg(nx,5,()=>{MP.focus(nx,1.2);T(1.4,()=>{MP.look(1720,1900,.8,2.2);});T(3.2,()=>{pen(1);M.signTo=1;M.sign=.001;});T(6.4,()=>pen(0));T(8.2,last);});});
 else{T(2.2,()=>{M.notes=[{s:MP.NOTES.lyric[0],p:MP.NOTES.lyric[1],c:0,k:0}];pen(1);});T(4.6,()=>pen(0));T(6,()=>{M.notes.push({s:MP.NOTES.lyric[2],p:MP.NOTES.lyric[3],c:1,k:0});pen(1);});T(7.2,()=>pen(0));T(9,()=>MP.drawLeg(nx,5,()=>{MP.focus(nx,1.2);T(1.2,last);}));}}
// ---- menus
hooks.pause=()=>{if(!G.on||G.paused)return;if(ST.S.reading){ST.closePaper();return;}G.paused=true;resetCtl();release();snd.mute(true);hud(false);show('pause');};
$('res').onclick=()=>{G.paused=false;snd.mute(false);hud(true);show();grab();};$('quit').onclick=()=>{G.on=false;G.paused=false;snd.mute(false);snd.stopAll(.3);ST.S.mode='off';hud(false);M.on=true;$('map').hidden=false;M.dim=1;M.held=null;MP.size();$('cont').hidden=!store.get('save',null);if(!$('cont').hidden)$('go').textContent='Start over';title();};
$('set').onclick=()=>{back='title';options();show('opts');};$('set2').onclick=()=>{back='pause';options();show('opts');};$('od').onclick=()=>show(back);
function options(){const o=$('ol');o.innerHTML='';const row=(t,e)=>{const l=document.createElement('label');l.append(t,e);o.append(l);};const cyc=(t,k,v,B)=>{const b=document.createElement('button');const p=()=>b.textContent=v[+opt[k]];p();b.onclick=e=>{e.preventDefault();opt[k]=(+opt[k]+1)%v.length;if(B)opt[k]=!!opt[k];saveOpt();p();snd.vol();};row(t,b);};
 cyc('Turning speed','look',['Slow','Normal','Fast']);cyc('Brightness','bright',['Dark','Normal','Bright']);cyc('Flashes and shaking','flash',['Softened','On'],1);if(PHONE)cyc('Detail (after reload)','hq',['Lower','Normal','High']);const rg=(t,k)=>{const i=document.createElement('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=opt[k];i.oninput=()=>{opt[k]=+i.value;saveOpt();snd.vol();};row(t,i);};
 {const b=document.createElement('button');const p=()=>b.textContent=opt.vol>0?'On':'Off';p();b.onclick=e=>{e.preventDefault();opt.vol=opt.vol>0?0:1;saveOpt();p();snd.vol();};row('Sound',b);}rg('Music','mus');rg('Effects','sfx');}
if(!PHONE)$('keys').textContent='WASD to walk, Shift to hurry, mouse to look. Click or E to use things, F for the flashlight. Headphones on, lights off. Contains sudden scares and the death of animals.';
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.on&&!G.paused)hooks.pause();snd.mute(true);}else if(!G.paused)snd.mute(false);last=0;});
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();G.on=false;hud(false);show('title');$('tp').textContent='The phone ran short of memory. Your place is saved. Reload the page and press Continue.';$('go').textContent='Reload';$('go').onclick=()=>location.reload();});
let last=0;function run(dt){for(let i=Q.length-1;i>=0;i--)if((Q[i][0]-=dt)<=0){const f=Q[i][1];Q.splice(i,1);f();}if(M.on)MP.tick(dt);if(ST&&ST.S.mode!=='off'&&!G.paused){ST.tick(dt);}}
function paint(){if(ST&&ST.S.mode!=='off'&&!G.paused)ST.render();}
const loop=t=>{requestAnimationFrame(loop);const dt=last?Math.min((t-last)/1000,.05):.016;last=t;if(document.hidden)return;run(dt);paint();if(G.on&&!G.paused&&GX)GX.pace(dt);};
window.__rl={MP,M,G,P,K,IN,snd,run,paint,show,Q,enter,ended};if(!window.__manual)requestAnimationFrame(loop);boot();
