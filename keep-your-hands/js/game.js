// the ride itself: two times round, what goes wrong, the dark, and the ways home
import * as GX from './gfx.js';import {Doll,all,buildHeads,headSets,headU,heads$,KINDS,NAMES} from './beast.js';import * as PR from './props.js';import {snd,song,BEATS} from './sound.js';import {IN,E,G,clear,keysLook} from './ctl.js';import {nextHint} from './nexthint.js';
import {$,path,off,LEN,clamp,lerp,damp,ss,rnd,hyp,wrap,opt,store,PHONE} from './util.js';
const {THREE,Z,ZN,V3,cam,boat,FX,scene}=GX;
export const TUNE={speed:.66,find:.75,aim:.21,wind:[27,32,37],creep:[.026,.034,.044],windMul:[1.6,1.9,2.2],grace:[1.7,1.2,.85],push:[.75,1,1.2],n:[3,4,5],KA:1.7,KB:1.35,KC:2.6,gain:{st:1.5,town:1,sea:2,tea:1.2,night:1,dark:2.6}};
const T=k=>TUNE[k][opt.lv];
export const S={st:'title',s:2.6,v:0,t:0,found:[],prog:0,ev:[],shake:0,time:0};export const on={end(){}};
const QUIET={town:'t8',sea:'s7',tea:'g5',night:'n9'},QN=Object.values(QUIET);export const D={};let figure,heads;
// ---- light: every room has show lamps, coloured lamps and what stays on in a blackout
export const LV={};for(const z of ZN)LV[z]={a:1,b:1,c:0,ta:1,tb:1,tc:0,k:3,fl:0};
const setL=(z,a,b,c,k=3,now)=>{for(const q of z==='*'?ZN:z.split(' ')){const l=LV[q];l.ta=a;l.tb=b;l.tc=c;l.k=k;if(now){l.a=a;l.b=b;l.c=c;}}};const flick=(z,d=.8)=>{for(const q of z.split(' '))LV[q].fl=d;snd.play('buzz',{v:.35});};
const baseE={};const cube=Array.from({length:6},()=>V3());const lumC=c=>c.reduce((a,v)=>a+v.x*.3+v.y*.59+v.z*.11,0);
function lights(dt,t){for(const z of ZN){const l=LV[z];l.a=damp(l.a,l.ta,l.k,dt);l.b=damp(l.b,l.tb,l.k,dt);l.c=damp(l.c,l.tc,l.k,dt);let f=1;if(l.fl>0){l.fl-=dt;f=opt.flash?(Math.sin(t*47)+Math.sin(t*31.7)>.2?1:.06):.35+.3*Math.sin(t*9);}const w=1+.015*Math.sin(t*9+z.length);const a=l.a*f*w,b=l.b*f*w;const K=Z[z].K.value;K[0].setScalar(a*TUNE.KA*TUNE.gain[z]);K[1].setScalar(b*TUNE.KB*TUNE.gain[z]);const c=l.c*(S.red??1);K[2].setScalar(c*TUNE.KC);Z[z].em.value.set(b*(.92+.08*Math.sin(t*3)),b,Math.max(b,l.c*.95),l.c*(1-Math.min(1,b*1.4))*(S.red??1));Z[z].envK.value=S.envFix?.9:clamp(a*.75+b*.25+c*.12,0,1.1);}GX.U.amb.value=.002+.014*clamp(LV[ZN[GX.zoneAt(S.s)]].a);GX.setLamps();}
// ---- making the world's movers
const rel=(d,s,o)=>{const p=off(s,o,0);d.p.x=p[0];d.p.z=p[2];};export const nearestS=(x,z)=>{let b=0,m=1e9;for(let s=0;s<LEN;s+=.1){const p=path(s),d=(p[0]-x)**2+(p[1]-z)**2;if(d<m){m=d;b=s;}}return b;};
export function init(){const R=GX.RIDE;R.dolls.forEach((o,i)=>{const d=new Doll(o);d.i=i;d.tag=o.tag;const q=Z[o.z].probe;d.probe=[q['d_'+i+'_0.42'],q['d_'+i+'_0.86']];if(!d.probe[0])d.probe=null;d.s0=nearestS(o.p[0],o.p[2]);d.sAt=d.s0;d.quiet=QN.includes(o.tag);d.dirt=d.dirt0=.12+(i*37%10)/30;d.sz=d.s;d.wear=d.wear0=.04+(i*53%10)/90;D[o.tag]=d;d.L.flat().forEach(m=>m.userData.noenv=0);});
 figure=new Doll({p:[1.63,.90-.12*1.42,0],r:Math.PI/2,s:1.42,k:'rat'});figure.inBoat=1;figure.par=boat;figure.u.cutY.value=.10;figure.env(GX.boatEnv,GX.boatEK);figure.dirt=.4;figure.maxTurn=9;D.figure=figure;
 buildHeads(R.heads,nearestS);heads=headSets;PR.buildProps();GX.buildWater();GX.buildAir();for(const m of heads)m.userData.noenv=1;
 GX.hooks.mirror=on=>{for(const d of all)if(d.g.visible)d.lod(on?false:d.near);if(PHONE)for(const m of heads)if(m.userData.far)m.visible=!on;};
 for(const z of ZN){const s={st:2.6,town:12.5,sea:25,tea:36.5,night:45.9,dark:56}[z];}lights(1,0);for(const z of ZN)GX.captureEnv(z);reset();}
const wearAll=(re=/./,a=-1,b=a)=>{for(const k in D){const d=D[k];if(!re.test(k))continue;if(k==='figure'){d.wear=a<0?.2:lerp(a,b,.5);d.dirt=.2+.5*d.wear;continue;}d.wear=a<0?d.wear0:lerp(a,b,(d.i*.618)%1);d.dirt=a<0?d.dirt0:.35+.45*d.wear;}};const servo=(d,v=.35)=>snd.play('servo'+(1+(Math.random()*3|0)),{v,at:[d.p.x,d.p.y+.8,d.p.z],r:rnd(.85,1.15)});
export function reset(){S.v=0;S.t=0;S.prog=0;S.shake=0;S.red=1;S.envFix=0;S.w=[];S.g=null;S.guest=null;S.cam=null;S.wake=0;S.warn=0;S.knocks=0;E.yaw=0;E.pitch=-.05;E.lock=0;clear();setL('*',1,1,0,3,true);Object.assign(FX,{fade:1,ca:0,cold:0,expo:1,flash:0,dof:0,sat:1.08,vig:1,lid:0});PR.setCount(36);wearAll();
 for(const k in D){const d=D[k];if(k==='figure')continue;d.s=d.sz;Object.assign(d,{on:true,headK:0,eyeK:.85,jaw:0,tilt:0,nod:0,lean:0,roll:0,mode:'show',speed:5,r:d.hr,z:d.z0??d.z,bob:0,maxTurn:1.35,par:null,inBoat:0,k:1,hold:0,got:0});d.z0??=d.z;d.p.copy(d.home);d.glow=0;d.al=[0,0,0];d.ar=[0,0,0];d.u.wetY.value=-9;d.u.cutY.value=k==='s1'||k==='s2'?.175:-9;}
 S.done=0;S.noBoat=0;S.windK=0;S.crank=0;S.a1=0;S.phase=0;S.hush=0;S.h=0;S.f=0;S.lb=0;S.wait=0;figure.turnTo=0;figure.on=true;figure.nodY=0;figure.look=null;figure.headK=0;figure.eyeK=0;figure.glow=0;figure.tn=0;heads$('turn',0);heads$('wake',0);heads$('glow',0);Object.assign(song,{sour:0,rate:1,tr:0,band:1,choir:1,box:1,sag:0,vol:1,bpm:138});hud();}
let sayT=0;export function say(t,d=4,pa=0){$('say').textContent=t;$('say').classList.add('on');sayT=d;if(pa)snd.play('pa'+pa,{v:.55});}
const hud=()=>{const e=$('found');e.innerHTML='';e.hidden=S.st!=='ride'&&S.st!=='black'&&S.st!=='home';for(let i=0;i<4;i++){const b=document.createElement('i');if(S.found.includes(i))b.className='on';e.append(b);}};
// ---- the running order. s counts on past the first lap
const L1=LEN;const EV=[
 [2.9,()=>{say('Welcome aboard Little Voices. Please keep your hands in the boat.',5,1);}],
 [7.6,()=>say('Everybody sings. In each room, one is only pretending. Look at it until it looks back.',6.5,2)],
 [18.4,()=>say('Out to sea! One of them is keeping very quiet.',4.5,2)],[32.6,()=>say('Tea time. Who has nothing to say?',4,2)],[41.4,()=>say('Hush now. Someone here is awake.',4,2)],
 [50.8,()=>say('Our spare heads. They have heard every word.',4.5,2)],[61.9,()=>say('Wasn\u2019t that lovely? Stay in your seat. Once more around.',5.5,1)],
 [L1+3,()=>{song.sour=.10;wearAll(/./,.42,.66);servo(D.organ0);for(const k of['organ0','organ1']){D[k].headK=1;D[k].mode='stare';}}],
 [L1+7.2,()=>{setL('town',.62,.8,0,1);D[QUIET.town].on=false;for(const k in D)if(/^t/.test(k)){D[k].headK=.9;D[k].mode='follow';}servo(D.t1);figure.turnTo=1.1;}],
 [L1+12.2,()=>{flick('town',1.1);snd.play('groan1',{v:.5});},()=>1],[L1+12.7,()=>{wearAll(/^t/,.78,1);servo(D.t4,.6);for(const k in D)if(/^t\d/.test(k)){D[k].mode='stare';D[k].headK=1;D[k].face=1;}song.sour=.3;}],
 [L1+17.6,()=>{wearAll(/^[sg]\d|swing/,.70,.95);servo(D.s1);setL('sea',.5,.8,0,1);const q=D[QUIET.sea];q.on=true;q.mode='lurk';q.p.set(...off(22.7,2.2,.12));q.r=q.hr;q.face=1;q.headK=1;for(const k in D)if(/^s\d/.test(k)&&k!==QUIET.sea){D[k].mode='follow';D[k].headK=1;}figure.turnTo=1.9;}],
 [L1+19,()=>say('Please keep your hands in the boat.',4,1)],[L1+22.6,()=>{flick('sea',1);snd.play('groan2',{v:.5});}],[L1+23.1,()=>{const q=D[QUIET.sea];q.p.set(...off(26.0,-.92,-.24));}],
 [L1+25.2,()=>{flick('sea',.9);}],[L1+25.6,()=>{D[QUIET.sea].on=false;snd.play('plash1',{v:.9,at:off(26,-.9,.2)});song.sour=.42;}],
 [L1+28.6,()=>{S.hush=2.6;snd.play('rise',{v:.3});}],
 [L1+31.6,()=>{wearAll(/^n|figure/,.85,1);servo(D.g6);setL('tea',.42,.75,0,1);D[QUIET.tea].on=false;for(const k in D)if(/^g\d|swing/.test(k)){D[k].mode='stare';D[k].headK=1;}song.sour=.5;song.bpm=126;figure.turnTo=2.6;}],
 [L1+33.4,()=>say('There is a chair with your name on it.',4.5,2)],...[34.6,35.9,37.1].flatMap((s,i)=>[[L1+s,()=>{flick('tea',.7);}],[L1+s+.28,()=>{tea(i+1);snd.play('clack'+(i+1),{v:.7,at:off(36.6,1.6,.4)});}]]),
 [L1+38.2,()=>{S.guest='wait';snd.play('chuckle',{v:.5,at:toW(-1.4,.9,0),lp:2600});}],
 [L1+40.7,()=>{S.guest=null;D[QUIET.town].on=false;setL('night',.35,.8,.0,1);D[QUIET.night].on=false;for(const k in D)if(/^n\d/.test(k)){D[k].mode='follow';D[k].headK=1;}song.sour=.62;song.bpm=112;song.band=.5;figure.turnTo=Math.PI;}],
 [L1+42.2,()=>say('Goodnight.',3.5,2)],[L1+43.6,()=>{flick('night',.6);song.band=.2;song.bpm=96;}]];
function tea(i){['g1','g2','g3','g4'].forEach((k,j)=>{const d=D[k],q=d.home.clone(),e=off(d.s0,1.42+.1*(j%2),.34);q.lerp(V3(e[0],.34,e[2]),i/3);d.p.copy(q);d.u.wetY.value=-9;});if(i===3)D.swing.mode='still';}
const toW=(x,y,z)=>{const v=V3(x,y,z).applyMatrix4(boat.matrixWorld);return[v.x,v.y,v.z];};
function schedule(from){S.ev=EV.filter(e=>e[0]>=from).map(e=>[...e]);}
export const saved=()=>store.get('cp',null);
export function toTitle(){S.st='title';S.s=3.4;S.found=[];reset();S.ti=0;FX.fade=0;song.stop();$('bWind').hidden=true;hud();$('say').classList.remove('on');}
export function start(cont){snd.stopAll(.1);S.found=cont?(saved()?.found||[]):[];reset();if(!cont)store.del('cp');snd.play('water',{id:'water',loop:true,v:.5,fade:1.5});S.time=0;
 if(cont){wearAll(/./,.85,1);S.st='ride';S.s=LEN+43.9;schedule(LEN+90);setL('night',.35,.8,0,1,true);setL('tea dark',.3,.4,0,1,true);for(const t of QN)D[t].on=false;for(const k in D)if(/^n\d/.test(k)){D[k].mode='follow';D[k].headK=1;}song.start(40);song.sour=.62;song.bpm=96;song.band=.2;figure.turnTo=Math.PI;figure.tn=Math.PI;}
 else{S.st='ride';S.s=2.6;S.wait=2.2;schedule(0);song.start(0);}
 S.v=0;snd.play('chain',{id:'chain',loop:true,v:.0});$('bWind').hidden=true;hud();}
// ---- the dark
const SLOT=[[6.4,.72,.95,.84],[-6.2,-.95,-.7,-.84],[5.2,.30,-.95,-.84],[-5.4,-.55,.95,.84],[1.1,.15,2.9,.86],[-1.2,-.3,2.9,.86]];
function blackout(){S.st='black';S.t=0;S.phase=0;S.v=0;S.s=LEN+GX.RIDE.stop;store.set('cp',{found:S.found});snd.stop('chain',.2);snd.play('thunk',{v:1});snd.play('wow',{v:.55});song.sag=9;S.shake=.5;}
function darkStart(){ // four of them are in the water already
 wearAll(/./,.88,1);S.phase=2;const n=T('n'),L=[...QN,'s4'].slice(0,n);S.w=L.map((t,i)=>{const d=D[t];Object.assign(d,{on:true,mode:'wade',probe0:d.probe,headK:1,eyeK:1,face:1,inBoat:0});const w={d,slot:SLOT[[4,0,1,3,2][i]],si:[4,0,1,3,2][i],q:rnd(.02,.10),qs:0,t:rnd(1,3),st:'come',sink:0,hold:0,slow:S.found.includes(i)?.72:1};w.qs=w.q;return w;});
 song.start(0);Object.assign(song,{sour:.30,rate:0,bpm:BEATS/T('wind')*60,band:0,choir:0,box:1.15,tr:-3,sag:0,vol:1});$('bWind').hidden=false;say(G.touch?'The crank is on your left. Hold WIND to bring the power back.':'The crank is on your left. Hold Space or the mouse button to wind it.',6);}
const hp=V3(),v1=V3(),fw=V3();
function wader(w,dt,t){const d=w.d,[ds,xe,o0,o1]=w.slot;w.qs=damp(w.qs,w.q,9,dt);const q=w.qs,e=q*q*.35+q*.65,s=GX.RIDE.stop+lerp(ds,xe-0,e),o=lerp(o0,o1,Math.min(1,e*1.35)),deck=o>1.25;d.p.set(...off(s,o,0));const dep=lerp(-.46,-.40,q);d.p.y=damp(d.p.y,deck?.34:dep-w.sink*.9,w.st==='sink'?3:7,dt);d.sAt=s;d.z='night';d.probe=null;d.u.wetY.value=deck?-9:.10;d.r=Math.atan2(cam.position.x-d.p.x,cam.position.z-d.p.z);d.roll=Math.sin(w.q*61)*.07;d.tilt=Math.sin(w.q*43)*.28;
 d.headPos(hp);v1.copy(hp).project(cam);cam.getWorldDirection(fw);const to=hp.clone().sub(cam.position),dist=to.length(),ang=Math.acos(clamp(to.normalize().dot(fw),-1,1)),seen=v1.z<1&&Math.abs(v1.x)<1.02&&Math.abs(v1.y)<1.05&&ang<1.3;w.seen=seen;w.dist=dist;
 const wind=S.windK>.3;d.glow=damp(d.glow,w.st==='sink'?0:(seen?1.5:1)*lerp(.8,1.25,q),6,dt);
 if(w.st==='come'){if(!seen){w.t-=dt*(wind?T('windMul'):1)*w.slow*(S.phase===2?1:0);if(w.t<=0){w.t=rnd(.75,1.25);const st=T('creep')*rnd(.8,1.25);w.q=Math.min(1,w.q+st);snd.play(deck?'clack'+(1+(Math.random()*3|0)):'plash'+(1+(Math.random()*2|0)),{v:.25+.45*q,at:[d.p.x,.4,d.p.z],r:rnd(.9,1.12)});if(!deck)GX.ring(d.p.x,d.p.z);if(Math.random()<.45)servo(d,.15+.4*q);}w.hold=Math.max(0,w.hold-dt*.6);}
  else if(ang<TUNE.aim*(G.touch?1.15:1)+.10/dist){w.hold+=dt;d.jaw=damp(d.jaw,.9*ss(.2,1,w.hold/T('push')),5,dt);if(w.hold>T('push')){back(w);snd.play('snort',{v:.7,at:[hp.x,hp.y,hp.z],r:rnd(.8,1.2)});servo(d,.5);}}else w.hold=Math.max(0,w.hold-dt*.5);
  if(w.q>=1&&w.qs>.985){w.st='rim';w.rt=0;w.off=0;snd.play('knockw',{v:1,at:[d.p.x,.4,d.p.z]});if(S.knocks++<2)say('A knock on the boat. Hands in!',2.4);}}
 else if(w.st==='rim'){w.rt+=dt;const g=T('grace');const k=ss(0,.5,w.rt);d.al[0]=d.ar[0]=-1.42*k;d.jaw=damp(d.jaw,.5,4,dt);d.p.y=lerp(-.40,-.13,k);S.warn=1;if(IN.wind){if(w.rt>g)grab(w);}else w.off+=dt;if(w.off>1.35){back(w,1);snd.play('plash1',{v:.8,at:[d.p.x,.2,d.p.z]});}}
 else if(w.st==='sink'){w.sink=Math.min(1,w.sink+dt*1.6);w.rt+=dt;d.al[0]=d.ar[0]=damp(d.al[0],0,5,dt);if(w.rt>w.wait){let i;do i=Math.random()*SLOT.length|0;while(S.w.some(x=>x!==w&&x.si===i));w.si=i;w.slot=SLOT[i];w.q=w.qs=w.nq;w.sink=0;w.st='come';w.hold=0;d.jaw=0;d.p.y=-1.4;w.t=1.2;GX.ring(d.p.x,d.p.z);}}}
function back(w,soft){w.st='sink';w.rt=0;w.nq=clamp(w.q-(soft?.62:.5),.02,.45);w.wait=rnd(1.6,3.2);w.d.jaw=0;if(!soft)snd.play('plash2',{v:.6,at:[w.d.p.x,.2,w.d.p.z]});GX.ring(w.d.p.x,w.d.p.z);}
function grab(w){S.st='grab';S.t=0;S.g=w.d;S.warn=0;E.lock=1;song.stop();snd.stopAll(.1);snd.play('grab',{v:.9});snd.play('roar',{v:1.2});$('bWind').hidden=true;S.shake=1;$('say').classList.remove('on');for(const x of S.w)if(x!==w)x.d.on=false;}
function powerOn(){S.phase=3;S.t=0;$('bWind').hidden=true;song.stop();snd.play('thunk',{v:1,r:1.3});snd.play('sting',{v:.7});S.shake=.6;setL('night',2.1,1.6,.3,30);FX.expo=1;for(const w of S.w)w.d.on=false;
 // the lamps come up for a moment on everyone who came to look
 let i=0;const N=['n1','n2','n3','n4','n5','n6','n7','n8','n9','n10','t8','s7','g5'],P=[[1.5,1.25],[2.2,1.6],[.7,1.32],[-.2,1.3],[-1.1,1.34],[1.1,-1.3],[2.0,-1.4],[-1.7,-1.45],[2.9,1.25],[-2.0,1.4],[1.9,.35],[2.7,-.45],[3.3,.4]];for(const k of N){const d=D[k],p=P[i++];const water=Math.abs(p[1])<1.1;d.p.set(...off(GX.RIDE.stop+p[0],p[1],water?-.36:.34));Object.assign(d,{on:true,mode:'stare',face:1,headK:1,jaw:1,glow:0,probe:null,z:'night',sAt:GX.RIDE.stop+p[0],hy:0,al:[0,0,0],ar:[0,0,0],lean:0,tilt:rnd(-.3,.3)});d.u.wetY.value=water?.1:-9;d.snap=1;}}
// ---- ten seconds with nothing done: the one who isn't singing, or the crank
const hint=nextHint({root:$('hud'),z:0});
function hintTick(dt){let key=null,t=null;if(S.st==='ride'&&S.s<LEN){const i=QN.findIndex(k=>!D[k].got&&Math.abs(D[k].s0-S.s)<4.5);if(i>=0){const d=D[QN[i]];key='q'+i;d.headPos(hp);t=[hp.x,hp.y,hp.z];}}
 else if(S.st==='black'&&S.phase===2){key='w'+Math.floor(S.prog*12);t=$('bWind');}hint.see(dt,cam,{key,target:t,pause:S.warn});}
// ---- one step of everything
const rk=[0,0];
export function tick(dt){const t=S.time+=dt;S.t+=dt;keysLook(dt);if(sayT>0&&(sayT-=dt)<=0)$('say').classList.remove('on');
 const s1=((S.s%LEN)+LEN)%LEN,zi=GX.zoneAt(s1),z=ZN[zi];
 if(S.st==='title'){S.s=3.0+Math.sin(t*.11)*.35;E.yaw=Math.sin(t*.13)*.16+.05;E.pitch=.02;song.on&&0;FX.fade=0;}
 if(S.st==='ride'){S.wait>0?S.wait-=dt:0;FX.fade=Math.max(0,FX.fade-dt*.7);const stop=LEN+GX.RIDE.stop,to=stop-S.s,vt=S.wait>0?0:TUNE.speed*(S.hush>0?.5:1)*(to<1.2?Math.max(.25,to/1.2):1);S.v=damp(S.v,vt,1.2,dt);S.s+=S.v*dt;while(S.ev.length&&S.s>=S.ev[0][0])S.ev.shift()[1]();
  if(S.hush>0){S.hush-=dt;song.vol=damp(song.vol,0,9,dt);}else song.vol=damp(song.vol,1,3,dt);
  if(S.s<LEN)find(dt);if(S.guest)guest(dt);if(S.s>=stop-.03)blackout();}
 if(S.st==='black'||S.st==='home')FX.fade=Math.max(0,FX.fade-dt*.7);if(S.st==='black')dark(dt,t);
 if(S.st==='grab')grabbed(dt,t);if(S.st==='show')showView(dt,t);if(S.st==='home')home(dt,t);if(S.st==='fin')fin(dt,t);
 {const c=snd.get('chain');if(c)c.vol(clamp(S.v/.6)*.42);}
 lights(dt,t);if(song.on)song.step(dt);PR.moveProps(t,D.swing.mode==='still'?0:1);place(dt,t);dolls(dt,t);hintTick(dt);}
function place(dt,t){const[x,zz,h]=path(S.s);const br=.9+S.v;boat.position.set(x,Math.sin(t*1.1)*.010*br,zz);boat.rotation.set(Math.sin(t*.83+1)*.016*br+(S.lean||0),h+Math.sin(t*.6)*.012,Math.sin(t*1.27)*.010*br,'YXZ');boat.visible=!S.noBoat;boat.updateMatrixWorld(true);GX.wake.value.set(x,zz,h,clamp(S.v*1.4,.12,1)*(S.noBoat?0:1));
 S.shake=Math.max(0,S.shake-dt*1.6);const k=S.shake*S.shake*.05;if(S.cam){cam.position.set(...S.cam.p);cam.rotation.set(S.cam.pitch+E.pitch*.5,S.cam.yaw+clamp(E.yaw,-.5,.5),0,'YXZ');}
 else{const ln=S.windK||0;const e=toW(-.2-.10*ln,1.15-.06*ln,-.16*ln);cam.position.set(e[0]+rnd(-k,k),e[1]+rnd(-k,k),e[2]+rnd(-k,k));cam.rotation.set(E.pitch+rnd(-k,k),h-Math.PI/2+E.yaw+rnd(-k,k),Math.sin(t*.83+1)*.008,'YXZ');}cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
 const s1=((S.s%LEN)+LEN)%LEN;GX.pathCube(s1,GX.boatAC.value);{const A=GX.boatAC.value,m=v1.set(0,0,0);for(const v of A)m.addScaledVector(v,1/6);for(const v of A)v.multiplyScalar(.7).addScaledVector(m,.6).multiplyScalar(2);}const z=ZN[GX.zoneAt(s1)];GX.boatEnv.value=Z[z].env.value;GX.boatEK.value=Z[z].envK.value;PR.P.crank.rotation.z=S.crank||0;}
function dolls(dt,t){const cs=S.cam?S.cam.s:((S.s%LEN)+LEN)%LEN;for(const z of ZN){const q=[[-2.8,7],[7,18],[18,32.1],[32.1,41],[41,50.2],[50.2,61.5]][ZN.indexOf(z)];let d=Math.min(...[-LEN,0,LEN].map(k=>cs>=q[0]+k&&cs<=q[1]+k?0:Math.min(Math.abs(cs-q[0]-k),Math.abs(cs-q[1]-k))));Z[z].g.visible=d<(PHONE?9:11);}
 for(const m of heads){let d=Math.abs(m.userData.s-cs);d=Math.min(d,LEN-d);m.visible=d<9&&(Z.dark.g.visible||Z.st.g.visible);m.userData.far=m.visible&&d>4;}
 cam.getWorldDirection(fw);const bt=song.pos*Math.PI/3,nr=PHONE&&opt.hq<2?3.2:5.5;
 for(const k in D){const d=D[k];if(k==='figure'){d.tn=damp(d.tn||0,d.turnTo||0,(d.turnTo||0)-(d.tn||0)>.02&&Math.abs(E.yaw)>.75?9:.0,dt);d.nodY=d.tn;d.speed=30;if(d.tn>2.9&&S.st!=='title'){d.eyeK=1;d.look=null;}d.jaw=S.st==='black'?.35:0;d.g.visible=!S.noBoat;d.near=true;d.lod(true);d.light();d.pose(dt,t);continue;}
  v1.copy(d.p).sub(cam.position);const ds=v1.length();v1.y=0;v1.normalize();const vis=d.on&&(d.inBoat||ds<(PHONE?13:16)&&(!d.z||Z[d.z].g.visible||d.inBoat)&&(ds<2.2||v1.x*fw.x+v1.z*fw.z>-.25));d.g.visible=!!vis;if(!vis&&d.mode!=='wade'){continue;}
  d.near=ds<nr;d.lod(d.near);d.look=cam.position;const ph=d.ph;
  if(d.mode==='show'||d.mode==='follow'){const w=d.mode==='show'?1:.55;d.roll=Math.sin(bt+d.i*Math.PI)*.055*w;d.tilt=Math.sin(bt+d.i*Math.PI)*.10*w;d.nodY=Math.sin(bt*.5+ph)*.25;d.bob=Math.abs(Math.sin(bt))*.008;if(!d.quiet){d.jaw=damp(d.jaw,song.on&&song.sing?.55+.4*Math.sin(song.pos*3+ph)**2:0,16,dt);d.al[0]=-(.25+.22*Math.sin(bt+ph))*w;d.ar[0]=-(.25+.22*Math.sin(bt+ph+2.4))*w;d.al[2]=.10+.10*Math.sin(bt*.5+ph);d.ar[2]=-d.al[2];}
   else{d.roll*=.25;d.jaw=damp(d.jaw,0,6,dt);if(d.got){d.headK=damp(d.headK,1,3,dt);d.al[0]=damp(d.al[0],-2.5,3,dt);d.al[2]=.25+Math.sin(t*7)*.16;d.tilt=.22;}}}
  else if(d.mode==='stare'||d.mode==='lurk'||d.mode==='still'){d.roll=damp(d.roll,0,3,dt);d.tilt=damp(d.tilt,d.mode==='lurk'?.3:Math.sin(ph)*.22,2,dt);if(d.mode!=='lurk')d.jaw=damp(d.jaw,S.hush>0?1:song.on&&song.sing&&!d.quiet?.8:.12,10,dt);if(d.face){const w=Math.atan2(cam.position.x-d.p.x,cam.position.z-d.p.z);d.r=d.snap?w:d.r+wrap(w-d.r)*Math.min(1,dt*3);d.snap=0;}}
  if(S.hush>0&&d.mode==='follow')d.jaw=damp(d.jaw,1,12,dt);
  if(k==='swing'){const a=PR.P.swingA*(d.mode==='still'?0:1),pv=GX.RIDE.swing[0],l=pv[1]-.7;d.p.set(d.home.x,pv[1]-Math.cos(a)*l,d.home.z);const r=GX.RIDE.swing[1];d.p.y-=.10*d.s;d.u.cutY.value=.10;d.p.x+=Math.sin(r)*-Math.sin(a)*l*-1*-1;d.p.z+=Math.cos(r)*-Math.sin(a)*l;d.lean=a;}
  d.gain=S.st==='grab'?3.2:S.st==='black'&&S.phase<3?1.7:0;d.light();d.pose(dt,t);}
 PR.lightProps();{const u0=headU[0];GX.pathCube(cs>50?cs:56,u0.A0.value);const hz=cs>61.5||cs<20?'st':'dark';for(const u of headU){u.look.value.copy(cam.position);for(let i=0;i<6;i++){u.A0.value[i].copy(u0.A0.value[i]);u.A1.value[i].copy(u0.A0.value[i]);}u.env=Z[hz].env;u.envK=Z[hz].envK;}for(const m of heads){m.material.uniforms.env=Z[hz].env;m.material.uniforms.envK=Z[hz].envK;}}
 {const a=off(cs+1.6,-2.4,1.1),b=off(cs+1.6,2.6,1.1);snd.choirAt(a,b);snd.ears(cam);}
 GX.stepRings(dt);}
// looking for the one who isn't singing
function find(dt){const s1=S.s%LEN;QN.forEach((k,i)=>{const d=D[k];if(d.got||Math.abs(d.s0-s1)>4.5)return;d.headPos(hp);const to=hp.clone().sub(cam.position),r=to.length(),a=Math.acos(clamp(to.normalize().dot(cam.getWorldDirection(fw)),-1,1));if(a<.13+.16/r*1.6&&Math.abs(E.yaw)>.12){d.hold+=dt;if(d.hold>TUNE.find){d.got=1;S.found.push(i);snd.play('bell',{v:.6,at:[hp.x,hp.y,hp.z]});say(['There. The Patchwork Hound didn\u2019t think you would look.','You found the Kelp Stag. It has nothing to sing with.','The Furnace Bull. It has been watching you eat.','Found. The Smolder-Wyrm will remember you.'][i],4);hud();}}else d.hold=Math.max(0,d.hold-dt);});}
// she sits behind you, and is gone when you look again
function guest(dt){const d=D[QUIET.town],b=Math.abs(E.yaw)>1.7;if(S.guest==='wait'){Object.assign(d,{on:true,inBoat:1,par:boat,mode:'lurk',headK:1,eyeK:1,face:0,r:Math.PI/2,lean:0,roll:0});d.p.set(-1.16,.47-.10*d.s,.05);d.u.cutY.value=.10;if(b)S.guest='seen';}else if(S.guest==='seen'&&!b){d.on=false;d.par=null;d.inBoat=0;d.u.cutY.value=-9;S.guest=null;snd.play('plash2',{v:.8,at:toW(-2,.2,0)});}
 if(d.inBoat){/* eyes are measured in the boat's own space */d.lookLocal=1;}}
function dark(dt,t){const R=GX.RIDE;S.windK=damp(S.windK||0,S.phase===2&&IN.wind?1:0,S.phase===2&&IN.wind?3:7,dt);S.warn=0;
 if(S.phase===0){ // lamps go one bank at a time
  const n=[.0,.55,1.15,1.7];if(S.t>.05&&!S.a1){S.a1=1;setL('dark tea sea st town',0,0,0,8);}if(S.t>.55&&S.a1===1){S.a1=2;snd.play('thunk',{v:.8,r:.94});setL('night',.10,.7,0,12);}if(S.t>1.25&&S.a1===2){S.a1=3;snd.play('thunk',{v:.8,r:.88});setL('night',0,.28,0,12);}if(S.t>2.0&&S.a1===3){S.a1=4;snd.play('thunk',{v:1,r:.8});setL('night',0,0,.0,14);song.stop();}
  if(S.t>4.2&&S.a1===4){S.a1=5;setL('night',0,0,1,1.4);setL('dark',0,0,.6,1);FX.cold=.0;snd.play('amb',{id:'amb',loop:true,v:.5,fade:3});snd.play('dread',{id:'dread',loop:true,v:.0});for(const k in D)if(/^n\d/.test(k)&&D[k].on){D[k].mode='stare';D[k].face=0;D[k].jaw=0;}}
  if(S.t>5.2){for(const k in D)if(/^n\d/.test(k)&&D[k].on)D[k].glow=damp(D[k].glow,.9,.8,dt);figure.glow=damp(figure.glow,1.1,.8,dt);}FX.expo=lerp(1,1.9,ss(3,7,S.t));if(S.t>7.4){S.a1=0;darkStart();}return;}
 if(S.phase===2){song.rate=damp(song.rate,IN.wind?1:0,IN.wind?4:9,dt);if(song.rate<.02)song.rate=0;S.prog=clamp(song.pos/BEATS);const dc=song.rate*dt*5.2;const o=S.crank||0;S.crank=o+dc;if(Math.floor(S.crank/.7)!==Math.floor(o/.7)){snd.play('ratchet'+(1+(Math.random()*2|0)),{v:.35,at:R.crank[0]});}
  S.red=.80+.45*song.rate*(1+.12*Math.sin(t*23))+.35*S.prog;for(const w of S.w){wader(w,dt,t);if(S.st!=='black')return;}const nq=Math.max(...S.w.map(w=>w.st==='sink'?0:w.q));{const h=snd.get('dread');h?.vol(nq*nq*.55,.5);}S.hb=(S.hb||0)-dt;if(nq>.55&&S.hb<0){S.hb=lerp(1.3,.55,(nq-.55)/.45);snd.beat(.35+.5*nq);}FX.ca=damp(FX.ca,S.warn?.12:nq>.8?.05:0,4,dt);
  $('bWind').classList.toggle('no',!!S.warn);$('ring').style.setProperty('--p',S.prog);$('hands').classList.toggle('on',!!S.warn);if(S.prog>=1)powerOn();return;}
 if(S.phase===3){$('hands').classList.remove('on');if(S.t>1.25&&!S.a1){S.a1=1;setL('night',0,0,.9,18);snd.play('thunk',{v:1,r:.85});}if(S.t>1.7){S.a1=0;S.st='home';S.t=0;S.phase=0;S.h=0;for(const w of S.w)w.d.on=false;snd.play('chain',{id:'chain',loop:true,v:0});say('Please keep your hands in the boat.',3.5,1);setL('dark',.0,0,2,3);setL('st',0,.12,.5,3);setL('town',1,1,0,3);for(const k in D){const d=D[k];if(/^n/.test(k)||['t8','s7','g5'].includes(k)){d.jaw=.1;d.glow=1;}}}}}
function home(dt,t){const e=2*LEN+2.7,to=e-S.s;S.windK=0;S.red=1;S.v=damp(S.v,to<2?Math.max(.12,to/2*.8):S.s>LEN+61?.7:.92,1.1,dt);S.s+=S.v*dt;const s1=S.s-LEN;FX.expo=lerp(FX.expo,s1>60?1:1.7,dt);
 if(s1>50&&!S.h){S.h=1;snd.play('rise',{v:.5});}const k=ss(50.5,54,s1);heads$('wake',ss(50.2,53.5,s1));heads$('turn',k);heads$('glow',1.2*ss(50.4,52.5,s1)*(1-ss(62,64,s1)));
 if(s1>55.6&&S.h===1){S.h=2;for(let i=0;i<6;i++)setTimeout(()=>snd.play('la'+(1+i%3),{v:.34,r:[.94,1.02,.89,1.06,.97,.91][i],at:off(s1+1.4,i%2?1.7:-1.7,1.2)}),i*140);S.shake=.25;}
 if(s1>60.4&&S.h===2){S.h=3;setL('st',1,1,0,1.6);setL('dark',.15,.3,.7,1);Object.assign(song,{sour:0,rate:1,bpm:138,band:1,choir:.35,box:1,tr:0,sag:0,vol:1});song.start(0);wearAll(/organ|figure/);snd.stop('dread',2);for(const q of['organ0','organ1'])Object.assign(D[q],{mode:'show',headK:0});figure.turnTo=0;figure.glow=0;snd.stop('amb',3);}
 if(s1>63.6&&S.h===3){S.h=4;say('Thank you for riding Little Voices. Mind your step.',5,1);if(S.found.length<4){const d=D[QUIET.town];Object.assign(d,{on:true,inBoat:1,par:boat,mode:'lurk',headK:1,eyeK:1,glow:.0,face:0,r:Math.PI/2,lean:0,roll:0,jaw:0});d.p.set(-1.16,.47-.10*d.s,.05);d.u.cutY.value=.10;}}
 if(to<.03){S.st='fin';S.t=0;S.v=0;snd.stop('chain',.4);S.f=0;store.del('cp');const b=store.get('best',{});b.out=(b.out||0)+1;if(S.found.length===4)b.all=1;store.set('best',b);}}
function fin(dt,t){const full=S.found.length===4;if(S.t<2.6){const y=E.yaw+wrap(-1.02-E.yaw)*Math.min(1,dt*2.2);E.yaw=y;E.pitch=damp(E.pitch,.10,2.2,dt);}if(full){if(S.t>2.6&&!S.f){S.f=1;snd.play('bell',{v:.5});}if(S.t>5.4&&S.f<2){S.f=2;finish('You got off','Thirty-six little voices, and none of them yours. The four quiet ones held the others back.','All four quiet creatures found.');}}
 else{if(S.t>2.2&&!S.f){S.f=1;PR.setCount(37);snd.play('tick',{v:.9});say('Little Voices: thirty-seven.',2.4);flick('st',.7);song.stop();}if(S.t>3.6&&S.f===1){S.f=2;snd.play('la2',{v:.6,r:.97,at:toW(-1.2,.9,0)});say('Look behind you.',3);}if((S.t>8.5||(S.t>4.4&&Math.abs(E.yaw)>1.9&&(S.lb=(S.lb||0)+dt)>1.6))&&S.f===2){S.f=3;S.lb=0;finish('You got off','The board says thirty-seven. One of them came with you.',`You found ${S.found.length} of the 4 quiet creatures. Find them all on the first lap and see who is left in the boat.`);}}
 if(S.f>=2&&S.st==='fin'&&S.done)FX.fade=Math.min(.6,FX.fade+dt);}
function finish(h,p,s,again){S.done=1;on.end(h,p,s,again);}
function grabbed(dt,t){const d=S.g;cam.getWorldDirection(fw);const k=ss(0,.16,S.t);d.on=true;d.mode='wade';d.s=2.3;d.lean=lerp(0,-.23,ss(.02,.22,S.t));d.headK=.12;d.hy=d.hp=0;const r=lerp(1.0,d.kind==='boar'?.62:.56,k)-.06*ss(.3,.8,S.t),h=.385*d.s,sl=Math.sin(d.lean)*h;d.r=Math.atan2(-fw.x,-fw.z)+rnd(-.05,.05);d.p.copy(cam.position).addScaledVector(fw,r);d.p.x-=Math.sin(d.r)*sl;d.p.z-=Math.cos(d.r)*sl;d.p.y+=.045-Math.cos(d.lean)*h;d.jaw=lerp(.2,1.0,ss(.05,.3,S.t))+rnd(.06);d.glow=.8;d.al[0]=d.ar[0]=-1.75;d.al[2]=.3;d.ar[2]=-.3;d.tilt=rnd(-.12,.12);d.u.wetY.value=-9;S.red=1.6;S.shake=Math.max(S.shake,.5);FX.ca=.35;if(S.t>.85)FX.fade=1;
 if(S.t>2.6){d.on=false;S.st='show';S.t=0;FX.ca=0;FX.expo=1;FX.cold=0;S.red=1;PR.setCount(37);setL('*',1,1,0,3,true);S.noBoat=0;E.lock=0;E.yaw=0;E.pitch=0;S.s=LEN+GX.RIDE.stop-3.4;S.v=.55;const p=off(GX.RIDE.stop+1.0,2.35,1.22);S.cam={p,yaw:path(GX.RIDE.stop)[2]+.25,pitch:-.10,s:GX.RIDE.stop};for(const x of S.w)x.d.on=false;S.w=[];wearAll();for(const k2 in D){const q=D[k2];q.s=q.sz;if(/^n\d/.test(k2)){Object.assign(q,{on:true,mode:'show',headK:0,glow:0,face:0,r:q.hr});q.p.copy(q.home);}}figure.glow=0;figure.turnTo=0;figure.tn=0;Object.assign(song,{sour:.06,rate:1,bpm:134,band:1,choir:1,box:1,tr:0,sag:0,vol:1});song.start(0);snd.play('water',{id:'water',loop:true,v:.5,fade:1});}}
function showView(dt,t){FX.fade=S.done?Math.min(.12,FX.fade+dt*.3):Math.max(0,1-S.t/1.6);S.s+=S.v*dt;S.lean=0;if(S.t>7&&!S.done)finish('You\u2019re in the show now','Little Voices: 37. The next boat is coming round. Sing.','When they knock, let go of the crank. Hold your eyes on one and it goes under.',1);}
export function render(){const c=GX.pathCube(S.cam?S.cam.s:S.s,cube);GX.draw(S.time,c);}
export function retry(){S.cam=null;S.noBoat=0;S.done=0;start(true);}
