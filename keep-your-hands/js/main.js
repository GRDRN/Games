// Keep Your Hands in the Boat: title, settings, the loop
import {$,opt,saveOpt,store,PHONE} from './util.js';
import * as GX from './gfx.js';import * as DL from './beast.js';import * as PR from './props.js';import {snd,song} from './sound.js';import {G,E,IN,hooks,grab,release,clear} from './ctl.js';import * as GM from './game.js';import {hintButton} from './nexthint.js';
const show=(...i)=>{for(const k of['title','pause','opts','end'])$(k).hidden=!i.includes(k);$('hud').hidden=i.length>0;};let back='title';
let n=0;const step=()=>{n++;$('go').textContent='Loading '+Math.min(99,Math.round(n/57*100))+'%';};
async function boot(){try{await Promise.all([GX.loadWorld(step),DL.loadDolls(step)]);GM.init();GM.toTitle();$('go').disabled=false;$('go').textContent='Climb in';$('cont').hidden=!GM.saved();if(!PHONE)$('go').focus({preventScroll:true});window.__ready=1;window.__n=n;}catch(e){console.error(e);$('go').textContent='Could not load. Reload the page.';window.__err=String(e.stack||e);}}
const begin=f=>{snd.init();G.on=true;G.paused=false;show();clear();grab();f();};
$('go').onclick=()=>begin(()=>GM.start(false));$('cont').onclick=()=>begin(()=>GM.start(true));
hooks.pause=()=>{if(!G.on||G.paused)return;G.paused=true;clear();release();snd.mute(true);show('pause');};
$('res').onclick=()=>{G.paused=false;snd.mute(false);show();grab();};
const title=()=>{G.on=false;G.paused=false;snd.mute(false);snd.stopAll(.3);song.stop();GM.toTitle();$('cont').hidden=!GM.saved();show('title');};$('quit').onclick=title;$('again').onclick=title;$('re').onclick=()=>begin(()=>GM.retry());
$('set').onclick=()=>{back='title';options();show('opts');};$('set2').onclick=()=>{back='pause';options();show('opts');};$('od').onclick=()=>show(back);
GM.on.end=(h,p,s,again)=>{G.on=false;release();$('eh').textContent=h;$('ep').textContent=p;$('es').textContent=s||'';$('re').hidden=!again;show('end');};
function options(){const o=$('ol');o.innerHTML='';const row=(t,e)=>{const l=document.createElement('label');l.append(t,e);o.append(l);};const cyc=(t,k,v)=>{const b=document.createElement('button');const p=()=>b.textContent=v[+opt[k]];p();b.onclick=e=>{e.preventDefault();const w=typeof opt[k]==='boolean';opt[k]=(+opt[k]+1)%v.length;if(w)opt[k]=!!opt[k];saveOpt();p();};row(t,b);};
 cyc('The creatures are','lv',['Gentle','Normal','Cruel']);row('Point the way',hintButton());cyc('Turning speed','look',['Slow','Normal','Fast']);cyc('Brightness','bright',['Dark','Normal','Bright']);cyc('Flickering lamps','flash',['Softened','On']);if(PHONE)cyc('Detail (after reload)','hq',['Lower','Normal','High']);const rg=(t,k)=>{const i=document.createElement('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=opt[k];i.oninput=()=>{opt[k]=+i.value;saveOpt();snd.vol();};row(t,i);};
 {const b=document.createElement('button');const p=()=>b.textContent=opt.vol>0?'On':'Off';p();b.onclick=e=>{e.preventDefault();opt.vol=opt.vol>0?0:1;saveOpt();p();snd.vol();};row('Sound',b);}rg('Song','mus');rg('Effects','sfx');}
if(!PHONE)$('keys').textContent='Move the mouse or use the arrow keys to look around. Headphones on. Contains animatronics, darkness, sudden scares and flickering lamps.';
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.on&&!G.paused)hooks.pause();snd.mute(true);}else if(!G.paused)snd.mute(false);last=0;});
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();G.on=false;$('eh').textContent='The picture was lost';$('ep').textContent='Your phone ran short of memory. Reload the page to ride again.';$('es').textContent='';$('re').hidden=true;show('end');$('again').textContent='Reload';$('again').onclick=()=>location.reload();});
let last=0;const loop=t=>{if(!window.__manual)requestAnimationFrame(loop);const dt=last?Math.min((t-last)/1000,.05):.016;last=t;if(document.hidden)return;if(!G.paused){GM.tick(dt);GM.render();GX.pace(dt);}};
window.__kyh={GM,GX,DL,PR,G,E,IN,snd,song,S:GM.S,D:GM.D,opt,tick:dt=>GM.tick(dt),draw:()=>GM.render(),show};
boot().then(()=>{if(window.__err)return;if(!window.__manual)requestAnimationFrame(loop);else{GM.tick(.016);GM.render();}});
