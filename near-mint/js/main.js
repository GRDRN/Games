// Near Mint: title, settings, the loop
import {$,opt,saveOpt,store,PHONE,clamp,lerp,damp} from './util.js';
import * as GX from './gfx.js';import * as WD from './world.js';import * as EX from './extras.js';import {loadNav} from './nav.js';import {snd} from './sound.js';import {G,P,K,hooks,grab,release,resetCtl,IN} from './ctl.js';import * as GM from './game.js';import {hintButton} from './nexthint.js';
const show=(...i)=>{for(const k of['title','pause','opts','end','hours'])$(k).hidden=!i.includes(k);$('hud').hidden=i.length>0;};let back='title';
let n=0;const step=()=>{n++;$('go').textContent='Loading '+Math.min(99,Math.round(n/36*100))+'%';};
async function boot(){try{await loadNav();await GX.loadWorld(step);WD.build();await WD.loadEx();step();await EX.loadExtras();step();await GM.init();GM.toTitle();$('go').disabled=false;$('go').textContent='Clock in';menu();if(!PHONE)$('go').focus({preventScroll:true});window.__ready=1;}catch(e){console.error(e);$('go').textContent='Could not load. Reload the page.';window.__err=String(e.stack||e);}}
const CLK=['','12 AM','1 AM','2 AM','3 AM','4 AM','5 AM'],NM=['','The trade-in','Stocktake','Online order','Lights out','The game','Closing'];
function menu(){const s=GM.saved();$('cont').hidden=!(s&&s.hour>1);if(s)$('cont').textContent='Continue, '+CLK[s.hour];$('hrs').hidden=!(s&&s.best>1);$('go').textContent=s&&s.hour>1?'New shift':'Clock in';const o=$('hl');o.innerHTML='';for(let i=1;i<=6;i++){const b=document.createElement('button');b.innerHTML='<b>'+CLK[i]+'</b>'+NM[i];b.disabled=i>(s?.best||1);b.onclick=()=>begin(i);o.append(b);}}
$('hrs').onclick=()=>show('hours');$('hb').onclick=()=>show('title');
const begin=c=>{snd.init();G.on=true;G.paused=false;show();resetCtl();grab();GM.start(c);};
$('go').onclick=()=>begin(1);$('cont').onclick=()=>begin(GM.saved()?.hour||1);
hooks.pause=()=>{if(!G.on||G.paused)return;G.paused=true;resetCtl();release();snd.mute(true);show('pause');};
$('res').onclick=()=>{G.paused=false;snd.mute(false);show();if(!GM.S.reading)grab();};$('quit').onclick=()=>{G.on=false;G.paused=false;snd.mute(false);snd.stopAll(.3);GM.toTitle();menu();show('title');};
$('set').onclick=()=>{back='title';options();show('opts');};$('set2').onclick=()=>{back='pause';options();show('opts');};$('od').onclick=()=>show(back);$('again').onclick=()=>{GM.toTitle();menu();show('title');};
GM.on.end=(h,p,s)=>{G.on=false;release();$('eh').textContent=h;$('ep').textContent=p;$('es').textContent=s;show('end');};
function options(){const o=$('ol');o.innerHTML='';const row=(t,e)=>{const l=document.createElement('label');l.append(t,e);o.append(l);};const cyc=(t,k,v)=>{const b=document.createElement('button');const p=()=>b.textContent=v[+opt[k]];p();b.onclick=e=>{e.preventDefault();opt[k]=(+opt[k]+1)%v.length;if(typeof v._b!=='undefined')opt[k]=!!opt[k];saveOpt();p();snd.vol();};row(t,b);};
 row('Point the way',hintButton());cyc('Turning speed','look',['Slow','Normal','Fast']);cyc('Brightness','bright',['Dark','Normal','Bright']);cyc('Bright flashes','flash',['Softened','On']);if(PHONE)cyc('Detail (after reload)','hq',['Lower','Normal','High']);const rg=(t,k)=>{const i=document.createElement('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=opt[k];i.oninput=()=>{opt[k]=+i.value;saveOpt();snd.vol();};row(t,i);};
 {const b=document.createElement('button');const p=()=>b.textContent=opt.vol>0?'On':'Off';p();b.onclick=e=>{e.preventDefault();opt.vol=opt.vol>0?0:1;saveOpt();p();snd.vol();};row('Sound',b);}rg('Music','mus');rg('Effects','sfx');}
if(!PHONE)$('keys').textContent='WASD to walk, Shift to hurry, mouse to look. Click or E to touch things, hold Tab or Q to raise a card, F for the flashlight. Headphones on. Contains sudden scares and flashing light.';
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.on&&!G.paused)hooks.pause();snd.mute(true);}else if(!G.paused)snd.mute(false);last=0;});
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();G.on=false;$('eh').textContent='The picture was lost';$('ep').textContent='Your phone ran short of memory. Your place is saved. Reload the page and press Continue.';$('es').textContent='';show('end');$('again').textContent='Reload';$('again').onclick=()=>location.reload();});
let last=0;const loop=t=>{if(!window.__manual)requestAnimationFrame(loop);const dt=last?Math.min((t-last)/1000,.05):.016;last=t;if(document.hidden)return;if(!G.paused&&window.__ready){GM.tick(dt);GM.render();GX.pace(dt);}};
window.__nm={GM,GX,WD,EX,G,P,K,IN,snd,tick:dt=>GM.tick(dt),draw:()=>GM.render(),show};
boot().then(()=>{if(window.__err)return;if(!window.__manual)requestAnimationFrame(loop);else{GM.tick(.016);GM.render();}});
