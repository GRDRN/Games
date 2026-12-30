// Stop thirteen, Six Legs: a club of men took something small out of the gorge in 1918, and its own kind has cried for it at the camp ever since. Words by Quill
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,LOOSE,BASE} from './gfx.js';
import {W,DOOR,SPOT,CW,CH,CD,put,reset,year,hgt,surf,build as wbuild,tick as wtick} from './world.js';import {FIRE,LODGE,LF,PORX,MANT,DESK,PIN,PHOTO,NOTE,KNEE,TBL,SEAT,STRAKE,CRY,TRUCK,DEN,T5,CL,TOPS,SPAN,lip,back,roomAt,inTent,stepAt} from './place.js';import {yardTick,resetYard} from './yard.js';
import {hand,handTick} from './extras.js';import {SQ,FAR,ST_,loadMen,menTick,place,clear,go,face,avoid,setTrees} from './men.js';import {PUMA,CUB,loadCats,catTick,move,face as cface} from './cat.js';import {push,gate,ground,path} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes} from '../ctl.js';import {found} from '../pencil.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),H=Math.PI/2;export const on={end(){}};
export const TUNE={walk:1.9,run:3.3,eye:1.60,her:3.0,sprint:6.4,see:8.5,meter:1.25,chase:2.55,grace:10};
export const S={mode:'off',step:'fire',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0,cr:null,dn:null};
export const STEPS=['fire','cry','back','note','lodge','tent','river','open','bluff','den','turn','truck'];const idx=n=>STEPS.indexOf(n),at=n=>idx(S.step)>=idx(n),yr=()=>idx(S.step)>=5&&S.step!=='truck';
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=s?t:0;};
const once=(k,s,t)=>{if(S.f[k])return 0;S.f[k]=1;say(s,t);return 1;},pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o}),near=(x,z,r)=>hyp(P.x-x,P.z-z)<r;
const porch=()=>P.x<PORX+.5&&P.z>LODGE[2]-.3&&P.z<LODGE[3]+.3,led=()=>stepAt(P.x,P.z);
function goal(){const f=S.f;if(S.mode!=='play'||S.got||S.sq)return '';
 if(S.dn&&S.step!=='den'&&S.step!=='turn')return S.nod>0?'':'Take it up again';
 if(S.cr&&S.men>.25)return 'Put it down, and be one of them';if(S.cr&&S.noise>.62)return 'Stand still. Hold it close';
 switch(S.step){
 case'fire':return 'Go and sit by your fire';case'cry':return 'See who is hurt, out past the light';
 case'back':return S.hv>.3?'Turn and face her':'Keep facing her, and walk backward to the lodge';
 case'note':return 'Read the red note by the lodge door';
 case'lodge':return roomAt(P.x,P.z)!==1?'Go into the lodge':f.plate?'Lift the cage down':'Look at what they are all looking at';
 case'tent':return !S.cr?'':!inTent(P.x,P.z)?'Take it to the supper tent, past the lanterns':'Set it under the table, by the empty chair';
 case'river':return S.str?'':'Carry it to the man by himself at the river';
 case'open':return 'Unlock the cage';
 case'bluff':{const k=led();return !k?(near(CL[0].x,CL[0].z0,7)?'Climb up after her':'Carry it to the left foot of the bluff'):k<5?'She is above you. Go where she was':'';}
 case'den':return S.cr?'Put it down where the leaves are pressed flat':'';
 case'turn':return S.tn?'':'Face her';
 case'truck':return 'Go back to the truck';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f;if(S.dn&&S.step!=='den'&&S.step!=='turn')return S.nod>0?null:[S.dn.x,S.dn.y+.35,S.dn.z];if(S.cr&&(S.men>.25||S.noise>.62))return null;const cat=()=>PUMA.on?[PUMA.x,PUMA.y+.7,PUMA.z]:null;
 switch(S.step){case'fire':return[FIRE[0],hgt(...FIRE)+.4,FIRE[1]];case'cry':return f.cx?null:[CRY[0],hgt(...CRY)+.5,CRY[1]];case'back':return cat();case'note':return hAt(0);case'lodge':return hAt(2);case'tent':return S.cr?hAt(6):null;case'river':return S.str?null:hAt(8);case'bluff':{const k=led(),L=CL[k];return k<5&&!S.cl?[L.x,(k?TOPS[k]:hgt(L.x,L.z0))+1.2,L.z0]:null;}
 case'den':return S.cr?[NEST[0],T5+.4,NEST[1]]:null;case'turn':return S.tn?null:cat();case'truck':return hAt(16);}return null;}
export const under=hgt;
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='wampus'?s:null;};const save=()=>store.set('save',{at:'wampus',step:S.step,f:{...S.f},time:S.time,caught:S.caught});
function step(n){S.step=n;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let mv=0,y0=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10){IN.use=0;closePaper();}});}
const told=()=>store.get('told',null)?.v,s_=(f,h)=>`<p style="font:${f}">${h}</p>`,PEN='22px/1.4 pencil,cursive',TY='19px/1.5 Georgia,serif';
const NOTE_='<p>It was not theirs to keep.</p><p>Do not turn your back on her.</p><p>Take it up the hill.</p>',
PLATE=s_('20px/1.5 Georgia,serif;text-align:center;letter-spacing:.03em','Taken alive Nov. 28, 1918,<br>by the Thursday Club.<br>Species not determined.<br>Did not thrive.'),
CLIP=s_('600 21px/1.3 Georgia,serif;letter-spacing:.06em','THE CAT AGAIN')+s_(TY,'Two dogs and a mule are the latest to suffer from what is now called by everyone the Wampus. Mr. Harmon Teague saw it Tuesday at dusk and swears to six legs. He was sober. Seventy-five men will go out Thanksgiving Day, and a hot supper is promised to all.')+s_('16px/1.5 Georgia,serif;border-top:1px solid #0005;padding-top:12px','<i>Pinned under it, smaller:</i><br>The mule on the Cope place was killed by dogs, says its owner, who has shot the dogs. The Club has declined to return the reward.'),
GUEST=s_('italic 24px/1.5 pencil,cursive','A fine evening. It makes a noise all night. Can nothing be done?'),
BACK=s_('24px/1.5 pencil,cursive','<i style="font:italic 16px Georgia,serif">On the back:</i><br>Capt. S. would not hold it up.'),
BOOK=['Harmon says it had six legs. They all laughed.','I went back at first light and read the ground. I didn\u2019t laugh.','I have told them it was alone. They\u2019d only want to go back up.','She comes down every night as far as the lanterns.','I have the key. I\u2019ve had it in my hand twice.'].map(h=>s_(PEN,h)).join('');
const read=(h,cls,then)=>{paper(h,cls);S.onRead=then||null;};
// ---- carrying: a cage, then only what was in it
export const CR=[.1,2.2,0,.055,-.525,.35];const cv=V(),q1=new THREE.Quaternion(),e1=new THREE.Euler();
function take(k){S.cr=k;S.dn=null;S.noise=Math.min(S.noise||0,.3);torch.on=false;S.up_=0;snd.play(k==='cage'?'lift13':'cloth',{v:.6});}
function down(x,z,yw,quiet){const k=S.cr;if(!k)return;S.cr=null;S.dn={k,x,z,yaw:yw,y:hgt(x,z),t:0};if(!quiet)snd.play(k==='cage'?'set13':'cloth',{v:.7});}
function downHere(){const a=P.yaw,x=P.x-Math.sin(a)*.9,z=P.z-Math.cos(a)*.9,k=led(),ok=!k||z>back(k,x)+.25&&z<lip(k,x)-.2;down(ok?x:P.x-Math.sin(a)*.2,ok?z:P.z,a);S.nod=0;}
function carryTick(dt){const c=LOOSE.cage,k=S.cr,b=CUB;S.up_=damp(S.up_||0,k?1:0,5,dt);c.visible=true;const in18=W.y;
 if(k){const lo=(1-S.up_)*.5,bob=Math.abs(Math.sin(P.bob*.5))*.012*Math.min(1,P.sp),nz=S.cryT>0?Math.sin(S.t*31)*.006:0;const pit=clamp(P.pitch,-.75,.2)*.55;e1.set(pit,P.yaw,0,'YXZ');q1.setFromEuler(e1);
  if(k==='cage'){cv.set(nz,-.615-lo+bob,-.70).applyQuaternion(q1).add(cam.position);c.position.copy(cv);c.rotation.set(pit+.14,P.yaw,0,'YXZ');}
  else{cv.set(CR[3]+nz,CR[4]-lo+bob+(cam.aspect<.8?.03:0),-.47).applyQuaternion(q1).add(cam.position);b.g.position.copy(cv);b.g.rotation.set(CR[0],P.yaw+CR[1],CR[2],'YXZ');b.g.scale.setScalar(.92);}}
 else if(S.dn&&S.dn.k==='cage'){c.position.set(S.dn.x,S.dn.y+.012,S.dn.z);c.rotation.set(0,S.dn.yaw,0);}
 const caged=!S.f.out&&in18;b.on=!!in18&&S.step!=='turn'||!!S.en;b.lay=0;if(caged){b.held=1;b.g.position.copy(c.position).add(cv.set(.035,.004,.01).applyQuaternion(c.quaternion));b.g.quaternion.copy(c.quaternion);b.g.scale.setScalar(.80);b.look=null;b.hy=.3*Math.sin(S.t*.5);}
 else if(S.f.out&&!S.en){b.held=k?CR[5]:1;if(!k&&S.dn){b.g.position.set(S.dn.x,S.dn.y+.004,S.dn.z);b.g.rotation.set(0,S.dn.yaw+1.9,0);b.g.scale.setScalar(1);}b.hy=.25*Math.sin(S.t*.4)+(k?.35:0);b.hp=.08*Math.sin(S.t*.7)+(k?.45:0);}}
// how loud it is: running shakes it, walking wears on it, standing still settles it
function noiseTick(dt){S.cryT=Math.max(0,(S.cryT||0)-dt);if(!S.cr||S.got||S.sq||S.cl){S.noise=damp(S.noise||0,0,.6,dt);return;}const sp=P.sp,hv=S.f.out?.8:1;S.noise=clamp((S.noise||0)+dt*(P.run&&sp>2.2?.42:sp>.5?.034*hv:-.36),0,1.05);
 if((S.mw=(S.mw||3)-dt)<0){S.mw=lerp(9,2.4,S.noise);if(S.noise>.25)snd.play('mew13'+(1+Math.floor(rnd(3))),{v:.12+.35*S.noise,r:rnd(.94,1.06)});}
 if(S.noise>=1&&S.cryT<=0){S.cryT=3.2;S.noise=.45;snd.play('cry13',{v:.85});if(!once('c1','Every lantern has turned.',4.4)&&S.sayT<=0)say('Every lantern has turned.',3.4);if(!S.f.c2){S.f.c2=1;after(4.6,()=>say('Stand still. Hold it close.',4));}for(const q of SQ)if(q.on&&!q.seat&&q.i!==ST_&&q.st!=='nod'){const d=hyp(q.x-P.x,q.z-P.z);if(d<30&&Math.abs(q.y-(P.y||0))<1.6){q.st='hear';q.t=0;q.tx=P.x+rnd(-1.5,1.5);q.tz=P.z+rnd(-1.5,1.5);q.stop=rnd(.4,1);}}}}
// ---- the men
const R1=[[-4.4,6.6],[1.6,3.4],[5.4,-3],[1,-9],[-3.4,-4]],R2=[[6.4,14.6],[10.4,10.6],[8.4,3],[3.6,8.6],[3,13]],R3=[[21.4,1],[21.4,-4],[17.4,-9.4],[11,-6]],R4=[[12,-13.8],[4,-16.4],[-4,-18.6],[1,-12]];
const pat=(i,L,k,sp=.95)=>{const p=L[k%L.length],q=place(i,p[0],p[1]);q.pat=L;q.psp=sp;q.pi=k;q.stop=0;return q;};
function party(m){clear();if(m==='off')return;[...FAR].forEach((f,i)=>{const u=i/69,a=lerp(-1.25,1.25,u)+Math.sin(i*2.7)*.012,r=54+7*Math.sin(u*9)+4*Math.sin(i*1.3),x=clamp(Math.sin(a)*r*1.0,-58,58),z=clamp(6+Math.cos(a)*r,-50,58);f.x=x;f.z=z;f.y=ground(x,z)+1.1;f.k=.85+.15*Math.sin(i*5);f.o=1;});
 const st=place(ST_,STRAKE[0]+.9,STRAKE[1]-1.2,{st:'stand'});st.yaw=.35;
 if(m==='tent'){pat(4,R1,0);pat(5,R2,1);pat(6,R3,2);pat(7,R4,1);[[-1,-.5],[-1,1.3],[1,.3],[1,1.9]].forEach(([s,dz],i)=>{const x=TBL[0]+s*(TBL[2]/2+.27),z=TBL[1]+dz,q=place(i,x,z,{st:'sit',sit:1,seat:1,nol:1,cup:1});q.yaw=s>0?Math.PI:0;q.y=hgt(x,z);});}
 else{pat(4,R1,1);pat(5,R2,3);pat(6,m==='bluff'?[[0,0]]:R3,m==='bluff'?0:3);pat(7,R4,m==='bluff'?0:2);[0,1].forEach(i=>{const s=i?1:-1,x=TBL[0]+s*(TBL[2]/2+.27),z=TBL[1]+.3,q=place(i,x,z,{st:'sit',sit:1,seat:1,nol:1,cup:1});q.yaw=s>0?Math.PI:0;});
  if(m==='bluff'){pat(7,[[9.5,-15],[4,-16.4],[1,-12],[8,-9.5]],1);pat(4,[[-1,-4],[2.4,-9],[5,-3],[0,3]],2);const q=place(6,6.2,mid(3,6.2),{st:'ledge'});q.wait=0;q.dir=-1;}}}
const mid=(k,x)=>(lip(k,x)+(k<5?back(k,x):lip(5,x)-2.4))/2+.1;
const vis=q=>{const dx=P.x-q.x,dz=P.z-q.z,d=hyp(dx,dz);if(Math.abs(q.y-(P.y||0))>1.5||d>TUNE.see)return 0;const c=(dx*Math.cos(q.yaw)-dz*Math.sin(q.yaw))/(d||1);return d<2.1?1:c>.35?clamp(1.35-d/TUNE.see):0;};
function mens(dt){let m=0;const safe=S.sq||S.got||S.step==='tent'&&inTent(P.x,P.z,1.4)||S.step==='open'&&S.un||S.cl||near(SQ[ST_].x,SQ[ST_].z,4.2);S.nearest=99;
 for(const q of SQ){if(!q.on||q.i===ST_)continue;const dx=P.x-q.x,dz=P.z-q.z,d=hyp(dx,dz);q.t+=dt;q.stt=(q.stt||0)+q.sp*dt;if(q.stt>.72&&q.near<16){q.stt=0;const s=surf(q.x,q.z);pl('st_'+(s==='wood'?'wood':s==='grav'?'grav':'leaf')+(1+Math.floor(rnd(3))),[q.x,q.y,q.z],.5,{r:rnd(.8,.95)});}
  if(q.seat){const s=S.step==='tent'&&inTent(P.x,P.z,2);q.look=s||S.sq?cam.position:null;continue;}if(Math.abs(q.y-(P.y||0))<1.6)S.nearest=Math.min(S.nearest,d);
  const v=S.cr&&!safe&&S.t>(q.cool||0)?vis(q):0;q.m=clamp((q.m||0)+dt*(v>0?(.45+v)/TUNE.meter:-.45));if(q.st!=='come')m=Math.max(m,q.m);
  if(q.m>=1&&q.st!=='come'){q.st='come';q.t=0;q.lo=0;snd.play('shout13',{v:.8,at:[q.x,q.y+1.5,q.z],ref:4});}
  if(q.st==='come'){m=1;q.up=1;q.look=cam.position;if(!S.cr&&!S.sq){q.st='nod';q.t=0;continue;}if(safe){q.st='roam';q.m=0;continue;}q.lo=v>0?0:q.lo+dt;q.way=[[P.x,P.z]];go(q,TUNE.chase*(S.caught>2?.9:1),dt,q.ledge);if(d<1.15&&Math.abs(q.y-(P.y||0))<1.2)caught('men',q);if(q.lo>2.6||d>15){q.st=q.led_?'ledge':'roam';q.m=0;q.up=0;q.way=[];}continue;}
  if(q.m>.22){q.up=.6;q.look=cam.position;face(q,P.x,P.z,2,dt);q.way=[];go(q,0,dt);continue;}
  if(q.st==='nod'){q.look=cam.position;q.up=.3;face(q,P.x,P.z,3,dt);if(q.t>.5&&!q.nd){q.nd=1;q.nod=1.1;S.nod=1.5;if(!once('nd','They nod to you.',3.6)){}}q.way=[];go(q,0,dt);if(q.t>2){q.st=q.led_?'ledge':'roam';q.nd=0;q.cool=S.t+9;q.up=0;q.m=0;if(q.pat){q.pi=q.pat.reduce((b,p,i)=>hyp(p[0]-P.x,p[1]-P.z)>hyp(q.pat[b][0]-P.x,q.pat[b][1]-P.z)?i:b,0);const p=q.pat[q.pi];q.way=[[...p]];q.stop=0;}}continue;}
  if(!S.cr&&W.y&&d<3.6&&S.t>(q.cool||0)&&!S.sq&&S.dn){q.st='nod';q.t=0;continue;}
  if(q.st==='hear'){q.up=1;q.look=cam.position;if(q.stop>0){q.stop-=dt;face(q,q.tx,q.tz,3,dt);go(Object.assign(q,{way:[]}),0,dt);}else{q.way=[[q.tx,q.tz]];const r=go(q,1.35,dt);if(q.t>7||r<1.2){q.st='roam';q.up=0;q.way=[];}}continue;}
  if(q.i===6&&S.step==='bluff'){q.st='ledge';ledger(q,dt);continue;}
  q.up=0;q.look=null;if(q.stop>0){q.stop-=dt;go(Object.assign(q,{way:[]}),0,dt);}else{if(!q.way.length){q.pi=(q.pi+1)%q.pat.length;const p=q.pat[q.pi];q.way=[[p[0]+rnd(-.5,.5),p[1]+rnd(-.5,.5)]];if(rnd()<.6)q.stop=rnd(1.4,3.4);}go(q,q.psp,dt);if((q.sk=(q.sk||0)+dt)>1.8){if(q.stop<=0&&hyp(q.x-(q.ox||0),q.z-(q.oz||0))<.4)q.way=[];q.ox=q.x;q.oz=q.z;q.sk=0;}}}
 S.men=damp(S.men||0,m,m>(S.men||0)?14:3,dt);}
// one of them walks the third step of the bluff, end to end, and there is no way round him
function ledger(q,dt){q.led_=1;q.up=0;q.look=null;const x0=-6.9,x1=6.3;if(q.wait>0){q.wait-=dt;go(Object.assign(q,{way:[]}),0,dt);return;}const tx=q.dir<0?x0:x1;if(Math.abs(q.x-tx)<.25){q.dir*=-1;q.wait=(q.dir>0?5.5:2.5)*(S.caught>3?2:1);return;}const n=q.x+q.dir*.9;q.way=[[n,mid(3,n)-.25],[n,mid(3,n)]];go(q,1.0,dt,1);const z=mid(3,q.x)-.25;q.z=damp(q.z,z,3,dt);}
// ---- her
const her={m:'off'},hd=()=>hyp(PUMA.x-P.x,PUMA.z-P.z);
function herAt(x,z,m,o={}){const c=PUMA;Object.assign(c,{on:true,x,z,y:hgt(x,z),sp:0,k:0,fade:0,fd:1,lo:0,fly:0,look:null,held:0,jaw:0,sit:0},o);her.m=m;her.t=0;her.a=0;c.yaw=Math.atan2(-(P.z-z),P.x-x);}
function keepOut(c){avoid(c);if(porch()||roomAt(c.x,c.z)||c.x<PORX+2.2&&c.z>LODGE[2]-1&&c.z<LODGE[3]+1){if(c.x<PORX+2.2&&c.z>LODGE[2]-1.5&&c.z<LODGE[3]+1.5)c.x=Math.max(c.x,PORX+2.2);}if(inTent(c.x,c.z,1)){c.x=Math.min(c.x,11);}}
const seen_=()=>{const dx=PUMA.x-P.x,dz=PUMA.z-P.z,d=hyp(dx,dz)||1;return(-Math.sin(P.yaw)*dx-Math.cos(P.yaw)*dz)/d;};
function hunt(dt){const c=PUMA,d=hd(),f=seen_(),safe=porch()||inTent(P.x,P.z)||S.reading,fac=f>.45&&!(P.run&&P.sp>2.4),run=P.run&&P.sp>2.4;c.look=cam.position;her.t+=dt;S.hv=damp(S.hv||0,!fac&&!safe?ss(13,3,d):0,5,dt);
 if(safe){c.lo=.3;c.ear=0;if(d<4.6){const k=1/d;move(c,c.x+(c.x-P.x)*k*2,c.z+(c.z-P.z)*k*2,.8,dt);}else{her.a+=dt*.16;pace(c,dt,Math.max(5.4,Math.min(d,7.5)),.75);}keepOut(c);return;}
 if(fac){her.run=0;c.ear=d<5?1:0;c.lo=d<6?.9:.55;if(d>8.2)move(c,P.x,P.z,1.0,dt,2.2);else if(d<4.2){c.sp=damp(c.sp,0,8,dt);cface(c,P.x,P.z,2.2,dt);if(!her.ch||S.t-her.ch>7){her.ch=S.t;c.jaw=1;after(.7,()=>c.jaw=0);pl('hiss13',[c.x,c.y+.6,c.z],.8,{ref:3});}}else pace(c,dt,d,.7);}
 else{const spr=run||her.run||d<2.6;if(run)her.run=1;if(!run&&d>9)her.run=0;c.lo=spr?.2:1;c.ear=1;move(c,P.x,P.z,(spr?TUNE.sprint*(S.caught>2?.8:1):TUNE.her*(S.caught>2?.8:1)),dt,4);if((her.pd=(her.pd||0)-c.sp*dt)<0){her.pd=.5;pl('pad13',[c.x,c.y+.1,c.z],.55,{ref:2,r:rnd(.9,1.1)});}if(d<7&&S.t-(her.w||-9)>4.5){her.w=S.t;pl('chuff13',[c.x,c.y+.6,c.z],.95,{ref:4});}if(d<(spr?1.75:1.15))caught('her');}
 keepOut(c);}
// she goes round you, side on, and never looks away
function pace(c,dt,r,v){if(!her.dir||rnd()<dt*.12)her.dir=(her.dir||1)*-1;const a=Math.atan2(c.x-P.x,c.z-P.z)+her.dir*.5,b=Math.atan2(-Math.sin(P.yaw),-Math.cos(P.yaw)),w=Math.atan2(Math.sin(a-b),Math.cos(a-b));if(Math.abs(w)>.62)her.dir=-Math.sign(w);move(c,P.x+Math.sin(a)*r,P.z+Math.cos(a)*r,v,dt,2.4);}
// with it in your arms she only goes along, a little way off to the side
function along(dt){const c=PUMA,d=hd();S.hv=damp(S.hv||0,0,4,dt);c.lo=0;c.ear=0;her.run=0;c.look=Math.sin(S.t*.4)>.0?cam.position:null;if(!her.sd)her.sd=1;const s=her.sd*6.8,a=P.yaw,tx=P.x+Math.cos(a)*s-Math.sin(a)*3.2,tz=P.z-Math.sin(a)*s-Math.cos(a)*3.2,D=hyp(tx-c.x,tz-c.z);if(d>24)herAt(P.x+Math.cos(a)*10,P.z-Math.sin(a)*10,her.m);if(D>1.3)move(c,tx,tz,D>7?2.9:1.45,dt,2.2);else c.sp=damp(c.sp,0,4,dt);if(d<3){c.x+=(c.x-P.x)/d*dt*1.2;c.z+=(c.z-P.z)/d*dt*1.2;}
 if(stepAt(c.x,c.z)||c.z<-20.4&&Math.abs(c.x)<16)c.z=Math.max(c.z,-20.4);keepOut(c);}
// on the rock she is always one step above, looking back
function lead(dt){const c=PUMA,want=S.step==='den'||S.step==='turn'?9:Math.min(5,led()+(S.cl?2:1));c.look=cam.position;c.lo=.1;S.hv=damp(S.hv||0,0,4,dt);her.led??=0;
 if(her.j){const j=her.j;j.u+=dt/.62;const u=Math.min(1,j.u),k=u*u*(3-2*u);c.fly=1;c.x=lerp(j.a[0],j.b[0],k);c.z=lerp(j.a[2],j.b[2],k);c.y=lerp(j.a[1],j.b[1],Math.min(1,u*1.35))+Math.sin(u*Math.PI)*.45;c.pit=damp(c.pit,.7*Math.cos(u*2.6),9,dt);c.sp=0;c.look=null;if(u>=1){her.j=null;c.fly=0;her.led++;pl('pad13',[c.x,c.y,c.z],.8,{ref:3});}return;}
 if(her.led<want&&her.led<5){const L=CL[her.led],tx=L.x+1.5*(her.led%2?-1:1),tz=her.led?mid(her.led,tx)-.35:L.z0+.7;c.look=null;const D=move(c,tx,tz,her.led?3.2:2.6,dt,5);if(her.led)c.z=damp(c.z,mid(her.led,c.x)-.25,4,dt);if(D<.35){cface(c,tx,tz-3,20,dt);c.yaw=H;const z=her.led+1<5?mid(her.led+1,tx)-.1:lip(5,tx)-1.1;her.j={u:0,a:[c.x,c.y,c.z],b:[tx,TOPS[her.led+1]+.03,z]};}return;}
 c.sp=damp(c.sp,0,6,dt);cface(c,P.x,P.z,1.8,dt);}
function herTick(dt){const c=PUMA;if(c.fd!==undefined)c.fade=damp(c.fade,c.fd,2.2,dt);if(her.m==='off'){c.on=false;return;}if(S.sq&&her.m!=='turn')c.sp=damp(c.sp,0,5,dt);else if(her.m==='hunt')hunt(dt);else if(her.m==='along'){if(S.cr||S.dn&&S.dn.t<TUNE.grace)along(dt);else hunt(dt);}else if(her.m==='lead')lead(dt);else if(her.m==='den')denTick(dt);}
// ---- the night, a piece at a time
function appear(){const a=Math.atan2(P.x+9.4,P.z-.7);let x=P.x+Math.sin(a)*9,z=P.z+Math.cos(a)*9;z=Math.max(z,-20);herAt(x,z,'hunt',{lo:.6});her.hold=1;S.pk={x,y:PUMA.y+.75,z,t:2.6,dy:0,u:0,soft:1};P.lock=1;snd.play('seen13',{v:.8});say('Two green lights, low. They don\u2019t blink.',4.4);step('back');after(2.6,()=>{S.pk=null;P.lock=0;});after(4.6,()=>say('Don\u2019t run. Don\u2019t turn round. Walk back.',6));}
function liftCage(){S.sq={k:'lift',t:0};P.lock=1;P.vx=P.vz=0;snd.play('lift13',{v:.9});say('It\u2019s heavier than an empty cage.',4.4);}
function sqTick(dt){const s=S.sq;if(!s)return;s.t+=dt;const t=s.t,go_=(k)=>{if(s.n===k)return 0;if((s.n||0)<k){s.n=k;return 1;}};
 if(s.k==='lift'){if(t>.5&&t<2.6)FX.fade=ss(.5,1.5,t);if(t>1.5&&!s.a){s.a=1;take('cage');S.f.lift=1;year(1);W.yV=1;LOOSE.cage.children.forEach(o=>{});cageKit();torch.on=false;torch.k=0;party('tent');herAt(1,-9,'along');W.d.l.to=1;W.d.l.v=1;step('tent');snd.play('then13',{v:.9});ambience();resetYard();}if(t>2.6){FX.fade=damp(FX.fade,0,1.6,dt);}if(t>3.6&&!s.b){s.b=1;S.sq=null;P.lock=0;S.fadeTo=0;after(1.0,()=>say('Something small, right at the back.',4.6));}}
 if(s.k==='sup'){P.x=damp(P.x,SEAT[0],3,dt);P.z=damp(P.z,SEAT[1]+.05,3,dt);S.low=damp(S.low||0,.42,2.5,dt);if(!s.turned)softLook(TBL[0],1.18,TBL[1]-.6,1.6,dt);const L=[[3.2,1,'\u201cDid it put up a fight?\u201d',2],[6.6,2,'\u201cIt was asleep.\u201d',1],[10.4,3,'\u201cWhat\u2019s it eat?\u201d',0],[13.6,4,'\u201cIt won\u2019t.\u201d',3],[17.4,5,'\u201cGentlemen. To the last one.\u201d',2]];
  for(const[a,n,h,i]of L)if(t>a&&go_(n)){say(h,3.4);snd.play('say13'+(1+n%3),{v:.6,at:[SQ[i].x,1.3,SQ[i].z],ref:3});SQ[i].nod=.9;if(n===5){for(let q=0;q<4;q++)SQ[q].up=1;s.w=1;}}
  if(s.w&&t>19&&!s.r)s.ask=1;if(s.r){const u=t-s.r;LOOSE.glassw.position.y=.778+.42*ss(0,.8,u)-.42*ss(3.6,4.6,u);LOOSE.glassw.position.z=TBL[1]+TBL[3]/2-.34+.16*ss(0,.8,u);if(u>1.0&&!s.c){s.c=1;snd.play('clink13',{v:.8});}if(u>1.8&&!s.d){s.d=1;say('\u201cMay there always be another.\u201d',4);snd.play('laugh13',{v:.7,at:[TBL[0],1.3,TBL[1]],ref:4});}if(u>3)for(let q=0;q<4;q++)SQ[q].up=0;if(u>5.4)s.done=1;}}
 if(s.k==='key'){S.str=s;if(t<.1)s.n=0;const q=SQ[ST_];q.look=t>1?(t<4.4?LOOSE.cage.position:cam.position):null;face(q,P.x,P.z,1.6,dt);softLook(q.x,q.y+1.45,q.z,1.2,dt);if(t>1.6&&go_(1))say('\u201cYou\u2019ve got it there with you.\u201d',3.8);if(t>5.6&&go_(2))say('\u201cI can hear it\u2019s quiet. It never was, for us.\u201d',4.6);if(t>10){const k=LOOSE.key;if(!s.p){s.p=1;s.pt=V(P.x+(q.x-P.x)*.55,(P.y||0)+1.16,P.z+(q.z-P.z)*.55);q.pt=s.pt;}if(q.rc>.35){k.visible=true;k.position.set(q.kx,q.kY-.03,q.kz);k.rotation.set(0,q.yaw+H,0);}s.ask=1;}}
 if(s.k==='unl'){if(t>.7&&go_(1)){snd.play('lock13',{v:.9});LOOSE.plock.visible=false;}if(t>1.4){LOOSE.cdoor.rotation.y=-1.9*ss(1.4,2.4,t);if(go_(2))snd.play('cdoor13',{v:.8});}const d=S.dn;if(d)lookAt(d.x,d.y+.15,d.z,3,dt);if(t>3.1&&go_(3)){S.f.out=1;take('arms');LOOSE.key.visible=false;S.cage0=1;after(1,()=>say('It has put its face inside your coat.',5));}if(t>3.4){S.sq=null;P.lock=0;S.pk=null;step('bluff');party('bluff');her.m='along';}}
 if(s.k==='turn')turnTick(dt,s);}
const cageKit=()=>{LOOSE.wire.visible=!W.y;LOOSE.plock.visible=!!W.y&&!S.f.out;LOOSE.cdoor.rotation.y=S.f.out?-1.9:0;};
function climb(){const k=led(),L=CL[k];if(!L)return;S.cl={k,u:0,x:P.x,z:P.z,y:P.y,L};P.lock=2;P.vx=P.vz=0;snd.play('climb13',{v:.8});}
function climbTick(dt){const c=S.cl;if(!c)return;c.u+=dt/2.1;const u=c.u,L=c.L,y1=TOPS[c.k+1]+.03,a=ss(0,.22,u);P.x=lerp(c.x,L.x,a);P.z=u<.22?lerp(c.z,L.z0-.35,a):lerp(L.z0-.35,L.z1,ss(.60,1,u));P.y=lerp(c.y,y1,ss(.16,.80,u))+Math.sin(u*19)*.02;P.yaw+=Math.atan2(Math.sin(-P.yaw),Math.cos(-P.yaw))*(1-Math.exp(-3*dt));P.pitch=damp(P.pitch,u<.6?.45:-.05,3,dt);P.bob+=dt*3;P.sp=.6;if(u>=1){S.cl=null;P.lock=0;P.x=L.x;P.z=L.z1;P.y=y1;P.sp=0;S.f.led=c.k+1;save();resetYard();}}
// ---- at the top
const NEST=[DEN[0],DEN[1]+.1];
function layDown(){const y=Math.PI*0;S.cr&&down(NEST[0],NEST[1],.4);S.dn.yaw=.4;S.f.laid=1;step('turn');snd.play('purr13',{v:.35,loop:true,id:'purr',fade:2});after(3.4,()=>{const x=P.x+4.2,z=lip(5,x)-1.5;herAt(x,z,'den');her.led=5;pl('pad13',[x,T5,z],.9,{ref:3});after(.5,()=>pl('chuff13',[x,T5+.6,z],.6,{ref:4}));say('She has come in behind you.',5);S.tnA=1;});}
function denTick(dt){const c=PUMA,d=hd();c.look=cam.position;c.lo=.5;S.hv=damp(S.hv||0,0,3,dt);if(S.tn)return;if(d>3.1)move(c,P.x,P.z,.55,dt,1.6);else{c.sp=damp(c.sp,0,6,dt);cface(c,P.x,P.z,1.6,dt);}S.fc=seen_()>.72?(S.fc||0)+dt:0;}
function turnBack(){S.tn=1;S.sq={k:'turn',t:0,y0:P.yaw};P.lock=1;P.vx=P.vz=0;say('');}
function turnTick(dt,s){const t=s.t,go_=k=>(s.n||0)<k?(s.n=k,1):0;const ty=Math.atan2(.78,-.62);P.yaw+=clamp(Math.atan2(Math.sin(ty-P.yaw),Math.cos(ty-P.yaw)),-1.1*dt,1.1*dt);P.pitch=damp(P.pitch,-.13,1.2,dt);snd.stop('dread',2);
 if(t>4&&go_(1)){PUMA.on=false;her.m='off';for(let i=0;i<5;i++)after(i*.55,()=>snd.play('pad13',{v:.35+.1*i,r:.95}));}
 if(t>8.2&&go_(2)){snd.play('brush13',{v:.8});FX.shake=.18;say('Something goes past your knee.',3.4);snd.stop('purr',1.2);}
 if(t>12.4&&go_(3)){snd.play('brush13',{v:.35,r:1.5});say('Then something small.',3.6);CUB.on=false;S.gone=1;for(let i=0;i<7;i++)after(.8+i*.3,()=>snd.play('pad13',{v:.3-.035*i,r:1.4}));}
 if(t>17.5&&go_(4)){say('One goes out. Then another.',5);snd.play('puff13',{v:.5});}
 if(t>17.5){const n=ss(17.5,31,t)*70;FAR.forEach((f,i)=>{const o=(i*29+7)%70;f.k=damp(f.k,o<n?0:.95,5,dt);if(o<n&&f.o){f.o=0;if(i%6===0)snd.play('puff13',{v:.16,r:rnd(.8,1.2)});}});for(const q of SQ)if(q.on)q.lan=n>30+q.i*4?0:1;W.y1=1;}
 if(t>32)S.fadeTo=1;if(t>35.5){S.sq=null;morning();}}
function morning(){clear();Object.assign(W,{day:1,dayV:.92,fire:0,fireV:0,fro:.62});year(0);W.yV=0;S.f.day=1;S.f.out=0;S.cr=S.dn=null;S.tn=0;S.gone=0;her.m='off';PUMA.on=CUB.on=false;W.d.l.v=W.d.l.to=1;LOOSE.tracks.visible=true;LOOSE.tracks.position.set(0,0,0);LOOSE.tracks.rotation.set(0,0,0);LOOSE.cage.visible=false;LOOSE.note.visible=false;S.noCage=1;P.lock=0;P.x=-5.6;P.z=1.4;P.y=hgt(P.x,P.z);P.yaw=-2.35;P.pitch=-.28;P.vx=P.vz=0;S.low=0;torch.on=false;S.hv=S.men=0;for(const k of['night','wind','purr','murm','dread'])snd.stop(k,2);snd.play('dawn13',{loop:true,id:'dawn',v:.7,fade:4});S.fadeTo=0;step('truck');resetYard();after(2.4,()=>say('Big tracks, and small ones inside them.',5));after(9,()=>say('From the side it would look like six.',5.4));}
// ---- what can be touched
let HOT=[];
export function build(){wbuild();setTrees(TREES);HOT=[
 {p:[NOTE[0],NOTE[1],NOTE[2]],r:2.5,pri:1.5,wide:1,lab:()=>!yr()&&!S.f.day&&porch()&&at('back')?'Read the note':null,act(){read(NOTE_,'red',()=>{if(S.step==='note'||S.step==='back')step('lodge');});}},
 {p:[-9.4,LF+1.1,.73],r:2.3,wide:1,lab:()=>W.d.l.to<.5&&at('note')?'Open the door':null,act(){W.d.l.to=1;pl('creak1',[-9.4,LF+1,.7],.7);}},
 {p:[MANT[0]+.1,MANT[1]+.16,MANT[2]],r:2.3,pri:1,wide:1,lab:()=>S.step==='lodge'?(S.f.plate?'Lift the cage':'Look at the cage'):null,act(){if(!S.f.plate){read(PLATE,'',()=>{S.f.plate=1;save();after(.4,()=>say('It\u2019s empty. The bars are warm.',5));});}else liftCage();}},
 {p:[PIN[0],PIN[1],PIN[2]],r:2.2,pri:.5,wide:1,lab:()=>free()?'Read the clippings':null,act(){read(CLIP,'');}},
 {p:[PHOTO[0],PHOTO[1],3.7],r:2.2,pri:.5,wide:1,lab:()=>free()&&roomAt(P.x,P.z)?'Turn the photograph over':null,act(){read(BACK,'pen');}},
 {p:[DESK[0],DESK[1]+.05,DESK[2]-.1],r:2.0,pri:.5,wide:1,lab:()=>free()&&roomAt(P.x,P.z)?'Read the guest book':null,act(){read(GUEST,'pen');}},
 {p:[SEAT[0],.75,SEAT[1]-.2],r:2.5,pri:2,wide:1,lab:()=>S.step==='tent'&&S.cr&&!S.sq?'Set it under the table':null,act(){down(SEAT[0]-.02,TBL[1]+TBL[3]/2-.5,0);S.f.und=1;S.sq={k:'sup',t:0};P.lock=1;P.vx=P.vz=0;after(.8,()=>{if(!S.f.nd)once('nd','They nod to you.',2.4);for(let q=0;q<4;q++)SQ[q].nod=1.1;});}},
 {any:1,lab:()=>S.sq?.k==='sup'?(S.sq.done?'Take it up again':S.sq.ask&&!S.sq.r?'Raise your glass':null):S.sq?.k==='key'&&S.sq.ask?'Take the key':S.step==='turn'&&S.tnA&&!S.tn&&S.fc>1.4?'Turn your back':null,act(){const s=S.sq;if(s?.k==='sup'){if(s.done){S.sq=null;P.lock=0;take('cage');P.z=SEAT[1]+.75;S.f.sup=1;const a=[2,3];step('river');for(const i of[2,3]){const q=SQ[i];place(i,i===2?11:13.6,i===2?-3.4:11.4);q.pat=i===2?[[11,-3.4],[9.5,-9],[4,-6]]:[[10,12],[13.6,11.4],[20.5,9.4]];q.psp=.9;q.pi=0;q.stop=2;}after(1.2,()=>say('She has stopped. She\u2019s walking beside you.',4.8));}else{s.r=s.t;s.ask=0;}}
  else if(s?.k==='key'){s.ask=0;S.f.key=1;S.sq=null;S.str=0;P.lock=0;snd.play('key13',{v:.8});LOOSE.key.visible=false;SQ[ST_].pt=null;say('It\u2019s warm from his hand.',3.4);after(3.8,()=>say('\u201cGo up by the left. That\u2019s how she goes.\u201d',5));step('open');S.wt=0;}else turnBack();}},
 {p:[STRAKE[0]+.9,1.3,STRAKE[1]-1.2],r:3.4,pri:1,wide:1,dyn:q=>{const s=SQ[ST_];q[0]=s.x;q[1]=s.y+1.3;q[2]=s.z;},lab:()=>S.step==='river'&&S.cr&&S.men<.3?'Show him':null,act(){S.sq={k:'key',t:0};P.lock=1;P.vx=P.vz=0;}},
 {p:[STRAKE[0]+.9,0,STRAKE[1]-.75],r:2.4,pri:.8,dyn:q=>q[1]=LOOSE.pbk.position.y,lab:()=>W.y&&at('open')&&LOOSE.pbk.visible&&!S.f.bk?'Read his pocket book':null,act(){S.f.bk=1;read(BOOK,'pen');}},
 {any:1,low:1,lab:()=>S.step==='open'&&S.cr&&S.f.key&&!S.sq&&!S.sayT?'Unlock the cage':null,act(){downHere();S.un=1;S.sq={k:'unl',t:0};P.lock=1;P.vx=P.vz=0;}},
 {any:1,lab:()=>{const k=led(),L=CL[k];return S.step==='bluff'&&S.cr&&!S.cl&&k<5&&L&&hyp(P.x-L.x,P.z-L.z0)<1.35?'Climb up after her':null;},act(){climb();}},
 {any:1,lab:()=>S.step==='den'&&S.cr&&hyp(P.x-NEST[0],P.z-NEST[1])<1.9?'Put it down':null,act(){layDown();}},
 {any:1,low:1,lab:()=>S.dn&&!S.sq&&S.step!=='turn'&&S.step!=='den'&&near(S.dn.x,S.dn.z,1.8)?'Take it up':null,act(){take(S.dn.k);}},
 {any:1,low:1,lab:()=>S.cr&&!S.sq&&!S.cl&&['tent','river','open','bluff'].includes(S.step)?'Put it down':null,act(){downHere();}},
 {p:KNEE,r:2.6,pri:.6,wide:1,lab:()=>!W.y&&(S.f.day||S.step!=='back')?'Look low down on the post':null,act(){const f=found();f.wampus=1;store.set('pencil',f);S.pk={x:KNEE[0],y:KNEE[1],z:KNEE[2],t:1.4,dy:.75,u:0};P.lock=1;after(1.1,()=>paper('<p style="font:600 24px/1.5 Georgia,serif;letter-spacing:.12em;color:#3a2a18;text-shadow:0 1px 0 #efe2bd">NOV 1.<br>IT ISNT THE SAME.<br>P.</p>',''));}},
 {p:[TRUCK[0]-.9,1.4,TRUCK[1]-.2],r:3.0,wide:1,pri:1,lab:()=>S.step==='truck'?'Get in the truck':null,act(){board();}}];}
const free=()=>!W.y&&!S.cr&&at('note');
let TREES=[];export async function loadPeople(){TREES=await fetch('s13/trees.json').then(r=>r.json());await loadMen();await loadCats();}const release=()=>{try{document.exitPointerLock?.();}catch{}};
function softLook(x,y,z,k,dt){if(P.turn>.0005)S.mt=S.t;if(S.t-(S.mt||-9)<2)return;lookAt(x,y,z,k,dt);}
// ---- the end
function board(){S.mode='end';P.lock=2;S.en={t:0,x:-6.4};S.fadeTo=1;pl('door',[TRUCK[0],1.2,TRUCK[1]],.6);say('');}
function endTick(dt){const e=S.en;e.t+=dt;const t=e.t;if(t>1.7&&!e.a){e.a=1;snd.play('engine',{loop:true,id:'eng',v:.14,fade:1});e.f=BASE.fov;S.fadeTo=0;resetYard();const c=PUMA,b=CUB;Object.assign(c,{on:true,x:-6.2,z:mid(5,-6.2)+1.9,fade:1,fd:1,look:null,sp:0,lo:0,fly:0,k:0,ph:.1});Object.assign(b,{on:true,held:0,fade:1,look:null,sp:0,k:0,ph:.3});c.yaw=b.yaw=0;c.y=b.y=T5;e.x=-6.4;}
 if(t>1.6){const k=ss(1.7,14,t);e.x+=dt*.62;const c=PUMA,b=CUB;for(const[q,d,z]of[[c,0,0],[b,-.02,.17]]){q.x=e.x+d;q.z=lip(5,q.x)-.75+z;q.sp=.62;q.yaw=0;q.look=null;}
  const p=[-1.5+1.5*k,T5+1.0,-13.5],q=[e.x+.4,T5+.45,lip(5,e.x)-.7];P.x=p[0];P.z=p[2];P.y=p[1]-TUNE.eye;P.yaw=Math.atan2(-(q[0]-P.x),-(q[2]-P.z));P.pitch=Math.atan2(q[1]-p[1],hyp(q[0]-P.x,q[2]-P.z));cam.fov=(cam.aspect<.8?22:11.5)+(cam.aspect<.8?6:4.5)*ss(.45,1,k);cam.updateProjectionMatrix();}
 if(t>10.6&&!e.n){e.n=1;say('');paper(told()?'<p>Good. That is thirteen.</p><p>You see how it is.</p>':'<p>That is thirteen.</p><p>You see how it is.</p>','red');}if(t>11.8)S.fadeTo=1;if(t>14.8){cam.fov=BASE.fov;cam.updateProjectionMatrix();S.mode='off';store.set('save',null);snd.stopAll(3);FX.vig=1;on.end(S.time,S.caught);}}
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null,low=null;if(S.reading||S.mode!=='play'||S.got||S.pk||S.cl)return;cam.getWorldDirection(fwd);for(const h of HOT){if(P.lock&&!h.any)continue;if(h.any){const l=h.lab();if(l){h.L=l;if(h.low)low??=h;else any??=h;}continue;}const p=h.p;h.dyn?.(p);to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.4)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.70:lerp(.95,.84,clamp(1.25-d*.55))))continue;const l=h.lab();if(!l)continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(any)hot=any;else if(!hot)hot=low;}
function lookAt(x,y,z,k,dt){const yw=Math.atan2(-(x-P.x),-(z-P.z)),d=hyp(x-P.x,z-P.z);P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-k*dt));P.pitch=damp(P.pitch,Math.atan2(y-((P.y||0)+TUNE.eye-(S.low||0)),d),k,dt);}
function peekTick(dt){const k=S.pk;if(S.sq?.k!=='sup'&&!S.got)S.low=damp(S.low||0,k?k.dy:S.sq?.k==='unl'?.55:0,3,dt);if(!k)return;k.u+=dt;lookAt(k.x,k.y,k.z,3,dt);if(k.u>k.t&&!S.reading){S.pk=null;P.lock=0;}}
// ---- the state of things at any point in the night
export function setup(n,f){$('say').classList.remove('on');S.sayT=0;const i=idx(n);S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=S.sq=S.en=S.pk=S.cl=S.cr=S.dn=S.str=null;S.noCage=S.un=S.tn=S.tnA=S.fc=S.gone=S.wt=S.cryT=S.noise=S.men=S.hv=S.nod=S.low=0;$('paper').hidden=true;$('rad').hidden=true;P.lock=0;P.vx=P.vz=P.sp=0;reset();clear();her.m='off';her.led=0;her.j=null;her.run=0;PUMA.on=CUB.on=false;cam.fov=BASE.fov;cam.updateProjectionMatrix();for(const k of['dawn','eng','night','wind','murm','fire','purr'])snd.stop(k,.2);
 if(i<8)f.out=0;if(i<8)f.led=0;if(i<7)f.key=0;if(i>=4)f.plate??=0;if(n!=='truck')f.day=0;
 let q={fire:[7.2,27.2,.45],cry:[3,20.6,.1],back:[CRY[0],CRY[1]+.4,.6],note:[-8,.9,1.6],lodge:[-8.3,.9,1.6],tent:[-14.2,.7,-1.57],river:[SEAT[0],6.6,.4],open:[24.4,-9.4,.4],bluff:[23.2,-9.8,1.3],den:[-.6,lip(5,-.6)-1.2,0],turn:[-.6,DEN[1]+1.2,0],truck:[-5.6,1.4,-2.35]}[n];
 if(n==='bluff'&&f.led){const L=CL[f.led-1];q=[L.x,L.z1,0];}P.x=q[0];P.z=q[1];P.yaw=q[2];P.pitch=0;P.y=hgt(P.x,P.z);torch.on=false;torch.k=0;
 if(i>=4)W.d.l.v=W.d.l.to=1;if(i>=2&&i<5)W.fire=.7;
 if(yr()){f.lift=1;f.plate=1;year(1);W.yV=1;W.fire=W.fireV=0;take(f.out||i>=8?'arms':'cage');if(i>=8)f.out=1;if(f.out){LOOSE.cage.position.set(24.2,hgt(24.2,-10.2)+.012,-10.2);LOOSE.cage.rotation.set(0,.3,0);S.cage0=1;}cageKit();party(n==='tent'?'tent':i>=8?'bluff':'river');herAt(P.x+5,P.z+3,i>=9?'lead':n==='bluff'&&f.led?'lead':'along');if(f.led){her.led=Math.min(5,f.led+1);const x=CL[Math.min(4,f.led)].x+1.4;PUMA.x=x;PUMA.z=her.led<5?mid(her.led,x):lip(5,x)-1.4;PUMA.y=TOPS[her.led];}if(i>=9){her.led=5;her.m='off';PUMA.on=false;}LOOSE.pbk.visible=true;if(n==='turn'){S.step='den';S.cr&&layDown();}}
 if(n==='back'){after(.5,appear);S.step='cry';f.cx=1;}
 if((n==='note'||n==='lodge')){herAt(-1.4,1.6,'hunt');}if(n==='truck')morning();S.dangL=S.dangR=0;edges();resetYard();}
function ambience(){const y=W.y;if(S.f.day){snd.play('dawn13',{loop:true,id:'dawn',v:.7,fade:2});}else{snd.play('night13',{loop:true,id:'night',v:.8,fade:2});if(y)snd.play('murm13',{loop:true,id:'murm',v:0,fade:1});else snd.play('fire',{loop:true,id:'fire',v:.4,fade:1});}snd.play('drone',{loop:true,id:'drone',v:.16,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});snd.play('river13',{loop:true,id:'river',v:.2,fade:2});}
export function start(cont){S.mode='play';const s=cont&&saved();if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('fire',{});after(.5,()=>pl('door',[TRUCK[0],1.4,TRUCK[1]],.6));after(2.0,()=>say('Your fire is the only light for eleven miles.',5.6));}ambience();FX.fade=1;S.fadeTo=0;}
// ---- caught, by either of them
function caught(who,q){if(S.got||S.mode!=='play'||S.sq)return;S.got={t:0,who,q};S.caught++;P.lock=2;S.q=[];S.pk=null;torch.on=false;if(who==='her'){say('Weight, and breath on your neck.',4);snd.play('pounce13',{v:1});FX.shake=1;}else{for(const o of SQ)if(o.on&&!o.seat&&hyp(o.x-P.x,o.z-P.z)<16&&o!==q&&o.i!==ST_)o.st='ring';q.st='ring';say('Lanterns all round. Somebody laughs. \u201cHold it up!\u201d',4.6);snd.play('laugh13',{v:.9});FX.shake=.4;}}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const u=g.t;if(!g.b){if(g.who==='her'){S.low=damp(S.low||0,1.25,5,dt);P.pitch=damp(P.pitch,-.9,4,dt);PUMA.sp=0;FX.fade=Math.max(FX.fade,ss(.15,.8,u));}else{const q=g.q;lookAt(q.lp.x,q.lp.y+.2,q.lp.z,5,dt);for(const o of SQ)if(o.st==='ring'){o.up=1;o.look=cam.position;const d=hyp(o.x-P.x,o.z-P.z);o.way=d>1.2?[[P.x+(o.x-P.x)/d*1.05,P.z+(o.z-P.z)/d*1.05]]:[];go(o,2.6,dt,1);face(o,P.x,P.z,4,dt);}if(u>2.6&&!g.fl){g.fl=1;snd.play('flash13',{v:.9});if(opt.flash)FX.flash=1;}if(u>2.75)FX.fade=1;}FX.vig=1+1.6*ss(0,.8,u);if(u>(g.who==='her'?2.2:3.6))g.b=u;return;}
 FX.fade=1;if(u-g.b>.9){const who=g.who,w=led()&&S.step==='bluff',n=S.step,f=S.f,c=S.caught;S.got=null;FX.vig=1;S.low=0;setup(n==='back'?'cry':n,f);if(n==='back'){f.cx=0;}if(!w&&n!=='den'){P.x=FIRE[0]+.3;P.z=FIRE[1]+1.7;P.yaw=.0;P.y=hgt(P.x,P.z);W.fire=W.fireV=0;W.cold=1;if(yr()){S.up_=0;const k=S.cr;down(FIRE[0]+.55,FIRE[1]+1.0+.0,.3,1);S.dn.t=-20;herAt(P.x+7,P.z-9,'along');}else if(n==='note'||n==='lodge'){P.x=-8.3;P.z=.9;P.yaw=1.6;}}
  ambience();resetYard();FX.fade=1;S.fadeTo=0;save();after(.7,()=>{if(!w)say('You wake beside your own cold fire.',4.6);after(w?.2:5,()=>say(who==='her'?'Face her. Walk backward. Never run.':'Put it down, and be one of them.',5.4));});}}
const edges=()=>{$('eL').style.opacity=S.dangL||0;$('eR').style.opacity=S.dangR||0;};
function sides(dt){let l=0,r=0,n=0;const add=(x,z,k)=>{const s=Math.sin(Math.atan2(-(x-P.x),-(z-P.z))-P.yaw);l=Math.max(l,k*clamp(.42+s));r=Math.max(r,k*clamp(.42-s));n=Math.max(n,k);};if(!S.got){if(PUMA.on&&S.hv>.05)add(PUMA.x,PUMA.z,S.hv*.8);for(const q of SQ)if(q.on&&(q.m>.1||q.st==='come'))add(q.x,q.z,(q.st==='come'?1:q.m)*.55);}S.near=damp(S.near||0,n,4,dt);S.dangL=damp(S.dangL||0,l,7,dt);S.dangR=damp(S.dangR||0,r,7,dt);edges();if(S.near>.2&&(S.beatT=(S.beatT||0)-dt)<0){S.beatT=lerp(1,.5,S.near);snd.beat(.5*S.near);}const q=snd.get('dread');if(q)q.vol(S.step==='turn'||S.f.day?0:.05+.36*S.near+(her.m==='hunt'?.08:0),.9);}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;if(S.mode==='end')endTick(0);cam0(dt);common(dt,1);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0){S.sayT=0;$('say').classList.remove('on');}
 if(S.mode==='end'){for(const k of['prompt','dot','bUse'])$(k).classList.remove('on');$('obj').textContent='';endTick(dt);P.sp=0;cam0(dt);common(dt);return;}
 walk(dt);pick();$('dot').classList.toggle('on',!!hot&&!hot.any);const L=hot?hot.L:'';$('prompt').classList.toggle('on',!!L);if($('prompt').textContent!==L&&L)$('prompt').textContent=L;if($('useT').textContent!==L)$('useT').textContent=L;$('bUse').classList.toggle('on',!!L);const o=goal();if($('obj').textContent!==o)$('obj').textContent=o;
 if(IN.use&&!S.got){IN.use=0;hot?.act();}if(IN.light){IN.light=0;if(P.lock!==2&&!W.y&&!S.sq){torch.on=!torch.on;snd.play('click',{v:.5});}}$('bLight').classList.toggle('lit',torch.on);$('bLight').style.visibility=W.y?'hidden':'';
 if(S.dn&&!S.sq&&!S.reading)S.dn.t+=dt;S.nod=Math.max(0,(S.nod||0)-dt);
 if(!S.got){peekTick(dt);sqTick(dt);climbTick(dt);noiseTick(dt);if(W.y)mens(dt);herTick(dt);spots(dt);}
 gotTick(dt);sides(dt);cam0(dt);common(dt);}
function spots(dt){const f=S.f;
 if(S.step==='fire'&&near(FIRE[0],FIRE[1],3.4)&&!f.sat){f.sat=1;after(2.8,()=>{pl('scream13',[CRY[0],1,CRY[1]-6],1,{ref:14});after(3.4,()=>{say('Somebody is hurt, out past the light.',5);step('cry');});});}
 if(S.step==='cry'&&!f.cx){if((S.cy=(S.cy||9)-dt)<0){S.cy=rnd(11,15);pl('scream13',[CRY[0]+rnd(-2,2),1,CRY[1]-5],.8,{ref:12,r:rnd(.95,1.04)});}if(near(CRY[0],CRY[1],2.7)){f.cx=1;S.pk={x:CRY[0],y:ground(...CRY),z:CRY[1],t:2.4,dy:.5,u:0};P.lock=1;say('There\u2019s nobody here. The leaves are pressed flat.',4.6);after(4.6,appear);}}
 if(S.step==='back'&&porch()){step('note');}
 if((S.step==='lodge'||S.step==='note')&&roomAt(P.x,P.z)===1&&P.x<-10&&!f.hd){f.hd=1;if(S.step==='note')step('lodge');if(!torch.on){torch.on=true;snd.play('click',{v:.5});}say('Forty heads on the wall. All of them are looking at the mantel.',5.6);}
 if(S.step==='tent'){if(!f.lt&&P.x>-8.6&&roomAt(P.x,P.z)!==1){f.lt=1;say('Lanterns, all along the ridge.',4.8);}if(f.lt&&!f.bs&&PUMA.on&&P.x>-4&&S.sayT<=0){f.bs=1;say('She has stopped. She\u2019s walking beside you.',5);}if(inTent(P.x,P.z,1)&&!f.ch){f.ch=1;say('One empty chair. They have been expecting somebody.',5);}}
 if(W.y&&at('river'))LOOSE.pbk.visible=true;
 if(S.step==='open'&&near(STRAKE[0]+.9,STRAKE[1]-1.2,4)&&!f.wt){S.wt=(S.wt||0)+dt;if(S.wt>15&&S.sayT<=0){f.wt=1;say('\u201cI\u2019d come. I don\u2019t believe she\u2019d have me.\u201d',5);}}
 if(S.step==='bluff'){const k=led();if(her.m==='along'&&near(CL[0].x,CL[0].z0,11)&&S.cr){her.m='lead';her.led=0;her.j=null;}if(!k&&near(CL[0].x,CL[0].z0,6)&&!f.ab){f.ab=1;say('She is above you. Go where she was.',5);}if(k===4&&!f.lb&&Math.cos(P.yaw)<-.35){f.lb=1;say('Seventy-five lanterns in a line. From here it looks like a town.',6);}if(k===5){step('den');her.m='off';PUMA.on=false;}}
 if(S.step==='den'&&!f.dl&&hyp(P.x-NEST[0],P.z-NEST[1])<3.4){f.dl=1;say('The leaves are still pressed to the shape of two.',5);}
 if(S.dn&&S.dn.t>TUNE.grace-1&&S.dn.t<TUNE.grace&&her.m==='along'&&!f.cm){f.cm=1;pl('chuff13',[PUMA.x,PUMA.y+.6,PUMA.z],.8,{ref:5});}}
function walk(dt){let[mx,mz,run]=axes();if(P.lock)mx=mz=0;P.run=run&&!P.lock;const l=Math.min(1,hyp(mx,mz)),bk=mz>.3?.80:1,sp=(P.run?TUNE.run*(S.cr?.86:1):TUNE.walk*(S.cr?.88:1))*bk*(K.KeyC||K.ControlLeft?.45:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1,ox=P.x,oz=P.z;
 P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);P.x+=P.vx*dt;P.z+=P.vz*dt;if(P.lock!==2)push(P,.20);if(!S.cl&&S.mode==='play')P.y=damp(P.y??0,hgt(P.x,P.z),11,dt);
 if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}if(!S.cl)P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);
 P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?.98:.70)&&P.sp>.3&&!S.cl){P.step=0;const n=led()?'st_stone':'st_'+surf(P.x,P.z);snd.play(n+(1+Math.floor(rnd(3))),{v:(P.run?.6:.36)*.8,r:rnd(.9,1.1)});}P.tr=P.turn;P.turn=0;}
function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye-(S.low||0)+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.005,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);
 cam.rotation.set(P.pitch+Math.sin(t*.9)*.0025+w(),P.yaw+Math.sin(t*.6)*.0025+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,4,dt);if(S.fadeTo!==undefined&&!S.got&&S.sq?.k!=='lift'){FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
const GL=[];
function common(dt,still){for(const k in DOOR)gate(k,DOOR[k][3],W.d[k].v<.5);wtick(dt,S.t);if(led()===5&&W.dayV<.1&&S.mode==='play'){U.hP.value.set(DEN[0]+.4,T5+1.5,DEN[1]+1.1);U.hC.value.set(.060,.078,.10);U.hG.value=0;}carryTick(dt);if(S.noCage)LOOSE.cage.visible=false;menTick(still?0:dt,S.t);const r=roomAt(P.x,P.z),D=W.dayV;catTick(still?0:dt,S.t,1-D);
 // where bodies stand the ground is darker
 const Q=U.GO.value;Q[0].set(P.x,P.z,S.mode==='end'?-9:1,P.y||0);GL.length=0;if(PUMA.on)GL.push([PUMA.near,PUMA.x,PUMA.z,PUMA.y]);if(CUB.on&&!CUB.held)GL.push([CUB.near+1,CUB.x,CUB.z,CUB.y]);for(const q of SQ)if(q.on&&q.near<14&&!q.seat)GL.push([q.near,q.x,q.z,q.y]);GL.sort((a,b)=>a[0]-b[0]);for(let i=1;i<Q.length;i++){const g=GL[i-1];if(g)Q[i].set(g[1],g[2],1,g[3]);else Q[i].z=-9;}
 const inn=r>0,tn=inTent(P.x,P.z,1.5);torch.pow=damp(torch.pow,hot&&!hot.any?15*clamp((hyp(hot.p[0]-P.x,hot.p[2]-P.z)**2)/9,.4,1.6):inn?20:13,4,dt);torch.k=damp(torch.k,torch.on&&!S.got&&S.mode!=='end'&&!W.y?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torch.mode=0;
 hand.userData.tool=-1;hand.userData.carry=S.cr&&S.mode==='play'?(S.cr==='arms'?2:1):0;handTick(dt,S.t,!S.got&&S.mode==='play'&&(!!S.cr||torch.on||torch.k>.2)&&!S.sq,P.bob*.5,Math.min(1,P.sp/1.7));torchPose(cam.position,cam.quaternion,dt,P.yaw);yardTick(dt);snd.ears(cam);
 const e=lerp(torch.k>.4?1.6:W.y?(inn?1.25:tn?1.15:2.2):inn?2.6:2.2,.85,ss(0,1,D));S.exp=damp(S.exp,e,2.4,dt);FX.expo=S.exp;FX.sat=lerp(.85,.98,D);U.amb.value=inn?lerp(W.y?.0045:.034,.030,D):lerp(led()===5?.0062:.0026,.006,D);
 const v=(k,x)=>{const n=snd.get(k);if(n)n.vol(x,.4);};v('night',(inn?.35:.8)*(1-D));v('dawn',inn?.3:.7);v('river',Math.min(.75,2.6/(1+hyp(P.x-28.5,P.z+8,(P.y||0))*.36))*(inn?.5:1));v('fire',W.fireV*Math.min(.7,1.5/(1+hyp(P.x-FIRE[0],P.z-FIRE[1])*.8)));v('murm',W.yV*(1-D)*Math.min(.6,2/(1+hyp(P.x-TBL[0],P.z-TBL[1])*.4))*(W.y1?0:1));}
export function render(){draw(S.t);}
export const dbg={LOOSE,CR,get HOT(){return HOT;},setup,caught,step,W,SQ,get PUMA(){return PUMA;},get CUB(){return CUB;},her,TUNE,party,appear,liftCage,layDown,turnBack,morning,board,take,downHere,vis,led,FAR,get hot(){return hot;}};
