// Stop four, Right of Way: three stakes to pull, and something whose road this is
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,LOOSE,isIn,scene} from './gfx.js';
import {W,F,SPOT,put,reset,hgt,surf,tick as wtick} from './world.js';import {FL,ST,F0,F1,DECK,cx,ax,WL,TRUCK,BED,PORCH,WIN} from './place.js';import {yardTick,resetYard,WZ,ring} from './yard.js';
import {HR,ROPE,ropeTick,handTick} from './extras.js';import {C,HP,beastTick,at as bat,calm} from './beast.js';import {push,gate,dist,ground} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes} from '../ctl.js';import {mark,spot} from '../pencil.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
export const TUNE={walk:1.8,run:3.0,eye:1.60,clear:1.25,face:.95,step:1.0,pace:1.15};
export const S={mode:'off',step:'note',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0};
export const STEPS=['note','house','arm','st1','ferry','st2','bed','home','truck'];const at=n=>STEPS.indexOf(S.step)>=STEPS.indexOf(n);
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=t;};
const once=(k,s,t)=>{if(S.f[k])return;S.f[k]=1;say(s,t);};
const pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o});
function goal(){const f=S.f;if(S.mode!=='play'||S.got)return '';if(S.rd&&S.rd.st!=='done'&&S.rd.on)return 'Back away. Keep the light off it.';switch(S.step){
 case'note':return 'Read the red note on the blade';
 case'house':return isIn(P.x,P.z)?'Read the book by the lamp':'There is a light in the house';
 case'arm':return S.arm&&S.arm.t>2.4?'Keep away from the hand':'';
 case'st1':return !f.pul?'Take the stake puller by the couch':S.pull?'':'Pull the stake behind the house';
 case'ferry':return S.onF?(S.tg?(S.tg.t>1.4&&!S.tg.g?'Give it slack':''):'Pull yourself across'):'Take the ferry across';
 case'st2':return S.pull?'':f.p2?'Go on, along the path':'Pull the second stake';
 case'bed':return S.pull?'':f.p3?'Go back to the ferry':'Pull the last stake';
 case'home':return S.onF?'':'Go back to the ferry';
 case'truck':return f.four?'Walk to the truck':'Go back to the truck';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f;if(S.rd&&S.rd.st!=='done'&&S.rd.on)return null;switch(S.step){case'note':return hAt(1);case'house':return isIn(P.x,P.z)?hAt(4):hAt(W.sd.to<.5?2:W.door.to<.5?3:4);case'st1':return !f.pul?hAt(5):S.pull?null:hAt(6);case'ferry':return S.onF?null:hAt(9);
 case'st2':return S.pull?null:f.p2?[BED[0],1,BED[1]]:hAt(7);case'bed':return S.pull?null:f.p3?hAt(10):hAt(8);case'home':return S.onF?null:hAt(10);case'truck':return f.four?[TRUCK[0],1,TRUCK[1]]:hAt(13);}return null;}
export const under=hgt;
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='fouke'?s:null;};const save=()=>store.set('save',{at:'fouke',step:S.step,f:{...S.f},time:S.time,caught:S.caught});
function step(n){S.step=n;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let y0=0,mv=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10){IN.use=0;closePaper();}});}

const NOTE='<p>It was here first.</p><p>Pull all three.</p><p>When it comes, give it the road.</p>',LOG=`<p><b>Sept. 8.</b> Rented the house at the end of the cut. Dry, cheap, up on blocks. Man who owns it asked was I a sound sleeper.</p><p><b>Sept. 11.</b> Staked four hundred feet. Good straight line. Nothing in the way but cane.</p><p><b>Sept. 12.</b> Yesterday's stakes are pulled and laid side by side. Not broke. Not throwed. Laid.</p><p><b>Sept. 15.</b> Something went by the house in the night, about two o'clock. It stopped at the wall, and it felt along it to the corner, and it went around. Smelled like a wet dog that had been dead.</p><p><b>Sept. 16.</b> Two o'clock. Same again.</p><p><b>Sept. 19.</b> I put down lime and got one good track. Three toes. I laid my rule in it and then I went and laid my rule along the path. It comes up out of the slough, through the yard and out by the oaks, and it is wore a foot deep. That path is older than the county. We set this house square on top of it.</p><p><b>Sept. 23.</b> I met it in the lane. I put the light in its face and it come at me. I dropped the light and backed off, and it went on by like I was a gate somebody had finally opened.</p><p><b>Sept. 30.</b> They want the last three stakes in by Friday. The line goes through a big bed of cane past the ferry. I looked in there. I drove it anyway. I have not had a night's sleep since.</p><p><b>Oct. 2.</b> Gone to town. The puller is by the couch. I would do it myself if I could stand to walk up on it again.</p>`,FOUR='<p style="font-size:1.15em">Good. That is four.</p>',PEN='<p>Oct. 14.</p><p>Stood in its road an hour thinking it was in mine.</p><p>P.</p>';
// ---- what can be touched
let HOT=[];const sp3=i=>[ST[i][0],ground(...ST[i])+.45,ST[i][1]];
export function build(){mark(THREE,scene,{id:'fouke',lines:['Oct. 14.','Stood in its road','an hour thinking it','was in mine.  P.'],p:[.925,1.02,-27.6+.135-.0155],ry:Math.PI,w:.36,h:.32,size:.155});
 const s=SPOT;HOT=[
 {...spot('fouke',[.93,1.02,-27.48],PEN,(h,c)=>paper(h,c)),face:[0,-1]},
 {p:s.note[0],r:2.3,pri:1,face:[0,-1],lab:()=>'Read the note',act(){paper(NOTE,'red');if(S.step==='note')S.onRead=()=>{step('house');after(.5,()=>say('The same red. It has got under the rust.',4.5));};}},
 {p:[4.2,1.55,-12.87],r:1.9,wide:1,lab:()=>W.sd.to<.5&&P.x<4.4?'Open the screen door':null,act(){W.sd.to=1;pl('creak2',[4.2,1.2,-12.9],.6);}},
 {p:[6,1.55,-12.87],r:1.9,wide:1,lab:()=>W.door.to<.5&&S.step!=='arm'&&at('house')?'Open the door':null,act(){W.door.to=1;W.door.k=3;pl('creak1',[6,1.3,-12.9],.6);once('mud','Mud on the door frame. You would need a chair to reach it.',5);}},
 {p:s.log[0],r:1.9,pri:1,lab:()=>S.step==='arm'?null:'Read the day book',act(){paper(LOG,'pen');if(S.step==='house'){S.bk={t:S.t};S.onRead=()=>{S.bk=null;armStart();};}}},
 {p:[8.6,FL+.55,-14.5],r:1.9,pri:2,lab:()=>S.step==='st1'&&!S.f.pul?'Take the stake puller':null,act(){S.f.pul=1;LOOSE.puller.visible=false;pl('clank1',[8.6,1,-14.5],.6);save();}},
 {p:sp3(0),r:2.1,wide:1,pri:1,lab:()=>S.step==='st1'&&S.f.pul&&!S.pull?'Pull the stake':null,act(){pull(0);}},
 {p:sp3(1),r:2.1,wide:1,pri:1,lab:()=>S.step==='st2'&&!S.f.p2&&!S.pull?'Pull the stake':null,act(){pull(1);}},
 {p:sp3(2),r:2.1,wide:1,pri:1,lab:()=>S.step==='bed'&&!S.f.p3&&!S.pull?'Pull the stake':null,act(){pull(2);}},
 {p:[0,.2,F0+1.1],r:2.6,wide:1,lab:()=>S.step==='ferry'&&!S.onF&&P.z<-27.4&&P.z>-31?'Step onto the ferry':null,act(){board();}},
 {p:[0,.2,F1-1.1],r:2.6,wide:1,lab:()=>S.step==='home'&&!S.onF&&P.z>-47.6?'Step onto the ferry':null,act(){board();}},
 {any:1,lab:()=>{const o=S.onF;if(!o||o.go||o.home)return null;if(S.tg)return S.tg.t>1.4&&!S.tg.g?'Give it slack':null;return o.end?'Step off':S.step==='ferry'&&o.cd<=0?'Pull the rope':S.step==='ferry'?'Pull the rope':null;},act(){const o=S.onF;if(S.tg){S.tg.g=1;return;}if(o.end)return ashore();if(o.cd<=0)stroke();else o.nx=1;}},
 {any:1,lab:()=>S.onF?.home&&S.onF.end?'Step off':null,act(){ashore();}},
 {p:s.note4[0],r:2.4,wide:1,pri:1,lab:()=>S.step==='truck'&&!S.f.four?'Read the note':null,act(){paper(FOUR,'red');S.onRead=()=>{S.f.four=1;save();after(.6,()=>{say('They are laid side by side.',4.6);after(5.2,finish);});};}}];}
// ---- the hand at the window
const KEY=[// time, wrist, fingers toward, palm
 [0,[7.85,1.30,-16.0],[0,.2,1],[0,-1,0]],[2.4,[7.85,1.50,-15.50],[.1,.15,1],[0,-1,0]],[3.6,[7.90,1.46,-15.30],[.1,-.45,1],[0,-1,-.2]],[5.4,[8.02,1.53,-14.98],[.35,-.25,1],[0,-1,-.1]],[7.4,[8.30,1.50,-14.86],[.9,-.30,.9],[0,-1,0]],[9.2,[8.10,1.55,-14.84],[.1,-.28,1],[0,-1,-.1]],
 [11.2,[7.72,1.56,-15.02],[-.7,-.10,.6],[0,-1,0]],[13.6,[7.30,1.56,-15.06],[-1,-.06,.12],[0,-1,0]],[15.6,[6.86,1.58,-15.09],[-1,0,-.04],[0,-.5,-1]],[17.6,[6.60,1.64,-15.12],[-1,.10,-.05],[0,-.1,-1]],[19.4,[6.52,1.70,-15.12],[-1,.25,-.02],[0,0,-1]],[21.2,[6.60,1.60,-15.10],[-1,.05,.02],[0,-.2,-1]],[22.8,[7.10,1.56,-15.22],[-.5,0,.6],[0,-1,0]],[24.4,[7.30,1.45,-15.9],[-.3,0,.6],[0,-1,0]]];
const kv=(t,j,o)=>{let i=0;while(i<KEY.length-2&&t>KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],k=ss(0,1,(t-a[0])/(b[0]-a[0]));return o.set(lerp(a[j][0],b[j][0],k),lerp(a[j][1],b[j][1],k),lerp(a[j][2],b[j][2],k));};
const hd=V(),hp_=V();
function armStart(){step('arm');W.door.to=0;W.door.k=6;S.arm={t:0};after(.25,()=>pl('door',[6,1.3,-12.9],.7));if(!S.f.bd){S.f.bd=1;pl('board',[5,.6,-13.6],1);}say('Something has stepped up on the porch.',3.6);calm();Object.assign(C,{vis:true,arm:1,low:.18,lean:.30,up:()=>-.07});C.rL.dir=V();C.rL.palm=V();C.rL.k=1;C.rL.ex=.1;C.rL.ey=-.25;bat(9.6,-16.15,Math.PI);C.look.set(4,1.4,-15.6);}
function armTick(dt){const A=S.arm;if(!A)return;A.t+=dt;const t=A.t-3.2,u=clamp(t,0,24.4);
 for(const[k,x]of[[-2.9,4.6],[-1.9,6.2],[-.9,7.6]])if(t>k&&!A['s'+k]){A['s'+k]=1;pl('hstep'+(1+Math.floor(rnd(3))),[x,.4,-16.3],.8,{ref:2.4});}
 if(t<0){C.vis=false;return;}C.vis=true;
 kv(u,1,C.rL.p);kv(u,2,C.rL.dir).normalize();kv(u,3,C.rL.palm).normalize();const w=Math.sin(t*2.3)*.010;C.rL.p.y+=w+(u>4&&u<21?Math.max(0,Math.sin(t*3.4))*.018:0);C.rL.wig=.16;C.hL=.12+.10*Math.sin(t*1.9);
 // the body goes along outside, close against the boards
 const want=u<10?lerp(7.95,8.02,ss(3,7,u)):lerp(8.0,7.16,ss(10.5,15,u)),z=u<22.5?-15.93:-16.4;const x0=C.x;C.x=t<.2?want:damp(C.x,want,2.2,dt);C.z=damp(C.z,z,3,dt);C.sp=0;C.look.set(lerp(9.2,5.4,ss(9,14,u)),1.5,-14.6);C.jaw=.1;
 if(u>3.2&&!A.f){A.f=1;snd.play('feel',{loop:true,id:'feel',v:.75,at:[7.9,1.5,-15.1],ref:1.4});pl('huff',[7.9,1.7,-15.8],.7,{ref:1.6});say('It is not feeling for you. It is feeling for the wall.',5);}
 snd.get('feel')?.at([HP.L.x,HP.L.y,HP.L.z]);
 const d=hyp(HP.L.x-P.x,HP.L.z-P.z);S.near=damp(S.near||0,ss(1.5,.45,d)*(u<22?1:0),6,dt);if(u>2.6&&u<21.5&&d<.40)return caught('arm');
 if(u>19.4&&!A.g){A.g=1;say('It has found the corner. It goes around.',4.6);snd.stop('feel',.8);pl('huff',[6.6,1.7,-15.8],.5,{ref:1.6});}
 if(t>25){C.vis=false;S.near=0;calm();S.arm=null;[[0,[5,.4,-16.4]],[.9,[3.6,.4,-16.6]],[1.8,[2,.3,-17]],[2.7,[.4,.3,-18]]].forEach(([k,p],i)=>after(k,()=>pl('hstep'+(1+i%3),p,.75-.1*i,{ref:2.4})));step('st1');}}
// ---- stakes
function pull(i){S.pull={i,t:0};P.lock=1;P.vx=P.vz=0;const n='st'+(i+1),p=SPOT[n][0];S.pull.p=p;const a=Math.atan2(P.x-p[0],P.z-p[2]);S.pull.a=a;put('puller',[p[0]+Math.sin(a+.9)*.12,p[1]+.02,p[2]+Math.cos(a+.9)*.12],a+.9);pl('pullw',p,1,{ref:1.6});
 if(i===2){after(1.2,()=>{bedCome();});}}
function pullTick(dt){const g=S.pull;if(!g)return;g.t+=dt;const t=g.t,n='st'+(g.i+1),o=LOOSE[n],D=[3.4,3.0,4.6][g.i],k=ss(.3,D,t),r=Math.sin(t*3.2)*(1-k);
 const yw=Math.atan2(-(g.p[0]-P.x),-(g.p[2]-P.z));if(g.i<2||t<1.6){P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-4*dt));P.pitch=damp(P.pitch,-.62,3,dt);}
 o.position.y=g.p[1]+k*.44;o.rotation.x=SPOT[n][2]+r*.05;o.rotation.z=SPOT[n][3]+r*.04;LOOSE.puller.rotation.x=-.25-.35*Math.abs(Math.sin(t*1.6))*(1-k*.4);LOOSE.puller.position.y=g.p[1]+.02;
 if(t>D+.5){S.pull=null;P.lock=0;LOOSE.puller.visible=false;lay(g.i);const f=S.f;f['p'+(g.i+1)]=1;
  if(g.i===0){hush(9);step('ferry');say('It comes up slow. The hole fills with water behind it.',5);}
  if(g.i===1){save();after(1.0,()=>{standUp();});}
  if(g.i===2){save();say('It waits until you have finished.',4.6);if(S.rd)S.rd.hold=0;}}}
function lay(i){const n='st'+(i+1),p=SPOT[n][0],x=p[0]+.42,z=p[2]+.1;put(n,[x,ground(x,z)+.05,z],.3,Math.PI/2,0);}
const hush=s=>{S.hush=S.time+s;};
// ---- the ferry
function board(){S.onF={go:1,t:0,x0:P.x,z0:P.z,y0:P.y,cd:0,end:0};P.lock=1;pl('st_wood1',[P.x,0,P.z],.7);after(.7,()=>{pl('slosh',[0,WL,F.z],.7);F.rv+=1.1;ring(1.4,F.z,S.t,.8);ring(-1.3,F.z,S.t,.8);});}
const SX=.34,SZ=.30;
function ride(dt){const o=S.onF;o.t+=dt;P.sp=0;P.vx=P.vz=0;P.turn=0;if(o.go){const k=ss(0,1,o.t/1.15);if(o.out){P.x=lerp(o.x0,0,k);P.z=lerp(o.z0,o.z1,k);P.y=lerp(o.y0,-.275,k)+Math.sin(k*Math.PI)*.10;}else{P.x=lerp(o.x0,SX,k);P.z=lerp(o.z0,F.z+SZ,k);P.y=lerp(o.y0,F.y,k)+Math.sin(k*Math.PI)*.12;}P.bob+=dt*3;if(k>=1){if(o.out){S.onF=null;P.lock=0;HR.on=0;P.y=-.275;return;}o.go=0;o.t=0;HR.on=1;HR.z=P.z-.55;if(S.step==='home')homeStart();}return;}
 P.x=SX;P.z=F.z+SZ;P.y=F.y;if(o.home)return homeTick(dt);o.cd-=dt;
 if(S.tg)return tight(dt);
 if(o.st){const g=o.st;g.t+=dt;const k=clamp(g.t/.95),e=ss(0,1,k);F.z=g.z-g.d*e;HR.z=F.z+SZ-lerp(.95,.20,k<.92?e:lerp(1,0,(k-.92)/.08));ROPE.t=damp(ROPE.t,.93,9,dt);ROPE.shake=.25*(1-k);if(k>=1){o.st=null;pl('slosh',[0,WL,F.z],.35);}P.z=F.z+SZ;}else{ROPE.t=damp(ROPE.t,.5,2,dt);ROPE.shake=0;HR.z=damp(HR.z,P.z-.75,6,dt);}
 if(!S.f.tg&&F.z<-37.0&&!o.st){S.tg={t:0};pl('ropet',[1.1,.5,F.z-1],1,{ref:3});F.rv-=2.2;FX.shake=Math.max(FX.shake,.35);after(.25,()=>say('Something has the other end.',4));return;}
 if(F.z<=F1+.02&&!o.st){F.z=F1;o.end=1;}if(o.nx&&o.cd<=0&&!o.end){o.nx=0;stroke();}}
function stroke(){const o=S.onF;o.cd=.98;o.nx=0;const d=Math.min(1.55,F.z-F1);if(d<.03){F.z=F1;o.end=1;return;}o.st={t:0,z:F.z,d};pl('ropes',[1,.6,P.z-.6],.7,{r:rnd(.9,1.1)});F.rv-=.5;ring(rnd(-1.2,1.2),F.z-1.4,S.t,.6);}
function tight(dt){const g=S.tg,o=S.onF;g.t+=dt;HR.z=damp(HR.z,P.z-.95,7,dt);if(!g.g){ROPE.t=damp(ROPE.t,1,10,dt);ROPE.shake=1.1+.5*Math.sin(S.t*2.1);S.near=damp(S.near||0,.6,3,dt);F.z=Math.max(F1+4,F.z-dt*.10);if((g.n=(g.n||0)-dt)<0){g.n=rnd(1.4,2.4);pl('ropet',[1.1,.5,F.z-1.5],.7,{r:rnd(.8,1.05)});F.rv-=1.1;}return;}
 g.s=(g.s||0)+dt;S.near=damp(S.near||0,0,3,dt);HR.on=g.s>.15&&g.s<2.6?0:1;ROPE.t=damp(ROPE.t,g.s<2.4?.02:.45,g.s<2.4?5:1.5,dt);ROPE.shake=damp(ROPE.shake,0,4,dt);if(g.s>.4&&!g.w){g.w=1;pl('splash',[.8,WL,F.z-7],.6,{ref:4});ring(1.2,F.z-5.5,S.t,1.4);}
 if(g.s>2.2&&!g.c){g.c=1;say('The rope goes slack. It has let you have the turn.',5);}if(g.s>4.2){S.f.tg=1;S.tg=null;HR.on=1;save();}}
function ashore(){const o=S.onF,h=!!o.home;Object.assign(o,{go:1,out:1,home:0,t:0,x0:P.x,z0:P.z,y0:P.y,z1:h?-28.6:-46.3});HR.on=0;pl('st_wood2',[P.x,0,P.z],.7);F.rv+=.8;after(1.2,()=>{if(h)step('truck');else{step('st2');treeUp();}});}
// ---- coming home: the rope pulls, and what is pulling it
function homeStart(){const o=S.onF;o.home=1;o.t=0;ROPE.t=.4;calm();S.rd=null;Object.assign(C,{vis:false,wade:1,wy:WL-2.7,wet:1,lean:.10,up:null});bat(1.5,F.z+4.0,-Math.PI/2);}
function homeTick(dt){const o=S.onF,t=o.t;HR.z=damp(HR.z,P.z-.7,5,dt);HR.on=t<2.4?1:0;
 if(t>1.2&&!o.a){o.a=1;pl('ropet',[1,.5,F.z+2],1,{ref:3});F.rv+=2;say('The rope is moving. You are not pulling it.',5);}
 if(t>1.2){ROPE.t=damp(ROPE.t,1,6,dt);ROPE.shake=.35;}
 if(t>1.9&&!o.b){o.b=1;C.vis=true;pl('splash',[1.5,WL,F.z+3.6],.9,{ref:3});snd.play('wade',{loop:true,id:'wade',v:.7,at:[1.5,WL,F.z+3.4],ref:2.6,fade:1});}
 const end=F0;const k=ss(2.4,5,t),left=end-F.z,v=o.end?0:.82*k*clamp(left/1.2+.12);if(!o.dn)F.v=v;if(left<.03&&!o.end){F.z=end;F.v=0;o.end=1;ROPE.shake=0;}
 const off=ss(3.4,1.3,left);if(C.vis){C.wy=damp(C.wy,WL-1.30,1.6,dt);const bz=Math.min(F.z+4.0,-29.6),bx=lerp(1.5,4.4,off);C.sp=v+off*.3;C.x=damp(C.x,bx,off?.9:3,dt);C.z=damp(C.z,off>0?lerp(bz,-31.2,off):bz,off?1.2:4,dt);const yw=off>.02?lerp(-Math.PI/2,-Math.PI*1.1,off*(o.end?1:.5)):-Math.PI/2;C.yaw=damp(C.yaw,yw,1.6,dt);
  const st=Math.sin(t*2.0)*.05;C.y=Math.abs(Math.sin(t*2.0))*.04;C.wv=st;const g=clamp(1-off*3);C.rR.k=damp(C.rR.k,g,4,dt);C.rR.p.set(1.12,.50+.02*Math.sin(t*2),C.z-.42+st);C.rR.dir=V(-.3,0,1).normalize();C.rR.palm=V(-1,0,0);C.hR=.85;C.look.set(o.end?P.x:C.x,o.end?1.2:1.3,o.end?P.z:C.z+6);if((o.r=(o.r||0)-dt)<0){o.r=.55;ring(C.x+rnd(-.2,.2),C.z,S.t,1.1);}snd.get('wade')?.at([C.x,WL,C.z]);if(o.end)snd.stop('wade',1.5);}
 if(F.z>-38.5&&!o.c){o.c=1;say('The water is over your head here. It is up to its chest.',5);}}
// ---- meeting it on its road
const RP2=[[-3.4,-66],[-2.6,-63.4],[-.7,-60],[.15,-57],[.1,-53.6],[1.1,-51.2],[3.2,-49.4],[4.6,-46.6],[5.0,-43]],RP3=[[-7.0,-74.5],[-7.1,-78],[-7.7,-80.2],[-8.5,-81.35]];
function treeUp(){calm();Object.assign(C,{vis:true,tree:1,sway:0,shut:1,hR:.15,hL:.15,up:ground,lk:.0,lean:.04});bat(-3.6,-66.2,Math.PI*.62);S.tr={t:0};C.look.set(-7,1.6,-60);}
function standUp(){const o=S.tr;if(!C.vis)treeUp();o&&(o.up=S.time);S.tr={t:0,up:1};pl('cane',[C.x,1,C.z],.7,{ref:4});}
function treeTick(dt){const o=S.tr;if(!o)return;o.t+=dt;if(!o.up)return;C.shut=0;C.lk=damp(C.lk,1,1.6,dt);C.quick=1.5;C.look.set(P.x,1.4,P.z);if(o.t>1.1&&!o.s){o.s=1;say('What you took for a tree has turned its head.',5);pl('huff',[C.x,2,C.z],.9,{ref:4});}if(o.t>2.6){C.tree=damp(C.tree,0,1.6,dt);C.sway=1;}if(o.t>3.6){S.tr=null;road(RP2,'a');}}
function bedCome(){calm();Object.assign(C,{vis:true,up:ground});bat(-7.0,-75.6,-Math.PI/2-Math.PI);C.yaw=Math.PI/2;C.look.set(P.x,1.4,P.z);S.f.bh=1;pl('cane',[-7,1,-77],1,{ref:3});after(.8,()=>{pl('huff',[C.x,2,C.z],1,{ref:4});say('It is behind you. You are between it and the bed.',5);});road(RP3,'b');S.rd.hold=1;}
function road(p,k){S.rd={p,k,i:1,on:1,st:'wait',L:0,A:0,w:0,v:0,t:0};if(k==='a')bat(p[0][0],p[0][1],C.yaw);C.up=ground;}
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],k=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return hyp(x-a[0]-dx*k,z-a[1]-dz*k);};
const tf=V();
function roadTick(dt){const R=S.rd;if(!R||!C.vis)return;R.t+=dt;const d=hyp(C.x-P.x,C.z-P.z)||.01,ux=(C.x-P.x)/d,uz=(C.z-P.z)/d;S.keep=1;
 let on=1e9,ahead=0,q=[C.x,C.z];for(let i=R.i;i<R.p.length;i++){on=Math.min(on,seg(P.x,P.z,q,R.p[i]));q=R.p[i];}ahead=(R.p[Math.min(R.i,R.p.length-1)][0]-C.x)*-ux+(R.p[Math.min(R.i,R.p.length-1)][1]-C.z)*-uz;
 // is the light on its face
 cam.getWorldDirection(tf);const h=HP.head,hx=h.x-cam.position.x,hy=h.y-cam.position.y,hz=h.z-cam.position.z,l=hyp(hyp(hx,hy),hz)||1,ca=(tf.x*hx+tf.y*hy+tf.z*hz)/l;const lit=torch.on&&ca>.965&&d<14&&!R.end;
 const vt=(P.vx*ux+P.vz*uz);// toward it
 if(R.chg){R.chg+=dt;C.quick=6;C.look.set(P.x,1.5,P.z);C.jaw=damp(C.jaw,.9,6,dt);C.lean=damp(C.lean,.45,5,dt);C.sp=damp(C.sp,R.chg>.35?4.6:0,5,dt);turn(Math.atan2(-(P.z-C.z),P.x-C.x),6,dt);C.x+=Math.cos(C.yaw)*C.sp*dt;C.z-=Math.sin(C.yaw)*C.sp*dt;S.near=1;if(d<1.25)caught('road');return;}
 const calmT=R.t>1.2&&!S.pull;R.L=clamp(R.L+(lit&&calmT?dt:-dt*1.4),0,3);R.A=clamp(R.A+(vt>.35&&vt>.6*P.sp&&d<5.4&&!R.end&&calmT?vt*dt:-dt*.35),0,3);
 const lim=TUNE.face+Math.min(1.2,(S.cn||0)*.4),ap=TUNE.step+Math.min(1.5,(S.cn||0)*.4);const warn=Math.max(R.L/lim,R.A/ap);S.near=damp(S.near||0,clamp(warn)*.9,8,dt);if(warn>.42&&!R.wn){R.wn=1;pl('growl',[h.x,h.y,h.z],.8,{r:.62,ref:3});}if(warn<.1)R.wn=0;
 if(warn>=1&&!R.end||R.end&&d<1.15){R.chg=.01;pl('growl',[h.x,h.y,h.z],1,{r:.75,ref:4});return;}
 const clr=on>TUNE.clear,away=vt<-.12;let want=0;if(R.hold)want=d>4.4&&C.z>-77.2?.8:0;else if(warn>.42)want=0;else if(R.past||clr)want=TUNE.pace;else if(away&&d>1.9)want=Math.min(1.25,-vt+.15);else if(d>5.5)want=.75;
 if(!clr&&!R.past&&d<1.7)want=0;R.v=damp(R.v,want,want>R.v?1.8:4.5,dt);C.sp=R.v;
 if(!R.hold&&want===0&&!R.past)R.w+=dt;else R.w=0;if(R.w>6){R.w=-4;say(torch.on?'Lower the light. Walk backward.':'Walk backward, off the path.',4.5);}
 const T=R.p[R.i];if(T){const tx=T[0]-C.x,tz=T[1]-C.z;if(R.v>.05)turn(Math.atan2(-tz,tx),1.9,dt);else turn(Math.atan2(-(P.z-C.z),P.x-C.x),.5,dt);C.x+=Math.cos(C.yaw)*R.v*dt;C.z-=Math.sin(C.yaw)*R.v*dt;if(hyp(tx,tz)<.55&&R.i<R.p.length)R.i++;}
 if(!R.past&&R.t>2){// has it gone by
  const nx=R.p[Math.min(R.i,R.p.length-1)];const fx=Math.cos(C.yaw),fz=-Math.sin(C.yaw);if((P.x-C.x)*fx+(P.z-C.z)*fz<-.35&&d<4.5&&clr){R.past=1;}}
 if(clr&&d<2.3&&!R.by&&R.v>.3){R.by=1;say('It goes by close enough to move your sleeve.',4.8);pl('huff',[h.x,h.y,h.z],.8,{ref:2});}
 C.look.set(d<9&&!R.past?P.x:C.x+Math.cos(C.yaw)*4,d<9&&!R.past?1.45:1.3,d<9&&!R.past?P.z:C.z-Math.sin(C.yaw)*4);C.quick=2.2;C.jaw=damp(C.jaw,warn>.4?.35:0,5,dt);C.lean=damp(C.lean,.06+warn*.2,3,dt);
 WZ.value.set(C.x,C.z);
 if(R.k==='a'){if(C.z>-48.6){R.on=0;C.wet=1;}if(R.past)R.on=0;if(R.i>=R.p.length||C.z>-44.5){S.rd=null;S.near=0;C.vis=false;S.keep=0;ring(C.x,C.z,S.t,1.5);snd.stop('wade',2);S.f.a=1;step('bed');return;}if(C.z>-49&&!R.sp){R.sp=1;pl('splash',[C.x,WL,C.z],.8,{ref:3});snd.play('wade',{loop:true,id:'wade',v:.5,at:[C.x,WL,C.z],ref:2.5});}if(R.sp&&(R.r=(R.r||0)-dt)<0){R.r=.5;ring(C.x,C.z,S.t,1.2);}if(R.past&&S.step==='st2'&&P.z<-70){S.rd=null;C.vis=false;S.keep=0;S.near=0;snd.stop('wade',1);S.f.a=1;step('bed');}}
 else if(R.i>=R.p.length&&!R.end){R.end=1;R.on=0;R.v=0;C.sp=0;R.past=1;}
 if(R.end){// down on its knees at the small one, feeling where the stake was
  C.sp=0;C.low=damp(C.low,.95,1.1,dt);C.lean=damp(C.lean,.75,1.1,dt);C.look.set(-9.25,-.2,-82.45);C.lk=1;const t=S.t;C.rR.k=damp(C.rR.k,.95,1.2,dt);C.rR.p.set(-9.1+Math.sin(t*.8)*.16,-.02+Math.max(0,Math.sin(t*1.6))*.05,-82.25+Math.cos(t*.8)*.12);C.rR.dir=V(-.5,-.5,-.6).normalize();C.rR.palm=V(0,-1,0);C.hR=.2;if(!R.sd){R.sd=1;S.f.lk=1;save();}}}
const turn=(a,k,dt)=>{const e=Math.atan2(Math.sin(a-C.yaw),Math.cos(a-C.yaw));C.yaw+=clamp(e,-k*dt*1.6,k*dt*1.6);};
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null;if(S.reading||P.lock&&!(S.onF&&!S.onF.go)||S.mode!=='play'||S.got)return;cam.getWorldDirection(fwd);const ins=isIn(P.x,P.z);for(const h of HOT){if(h.any){const l=h.lab();if(l){any=h;h.L=l;}continue;}const p=h.p;to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.4)continue;if(h.face&&(P.x-p[0])*h.face[0]+(P.z-p[2])*h.face[1]<.1)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.76:lerp(.95,.84,clamp(1.25-d*.55))))continue;const l=h.lab();if(!l)continue;if(!h.wide&&ins!==isIn(p[0],p[2]))continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(!hot)hot=any;}
// ---- the state of things at any point in the night
function setup(n,f){const i=STEPS.indexOf(n);S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=null;S.arm=S.pull=S.tg=S.onF=S.rd=S.tr=S.bk=null;S.near=0;S.keep=0;S.hush=0;$('paper').hidden=true;P.lock=0;P.vx=P.vz=P.sp=0;reset();calm();C.vis=false;WZ.value.set(0,-900);HR.on=0;HR.k=0;
 if(i>1){W.sd.v=W.sd.to=1;W.door.v=W.door.to=i>2?1:0;}if(f.pul||i>3){LOOSE.puller.visible=false;f.pul=1;}for(const k of[1,2,3])if(i>[0,3,5,6][k]||f['p'+k])lay(k-1);
 if(i>4&&i<8)F.z=F1;W.lamp=i>=8?0:1;W.lampV=W.lamp;
 if(i>=8){LOOSE.std.visible=false;LOOSE.laid.visible=LOOSE.note4.visible=true;}
 Object.assign(FX,{ca:0,red:0,shake:0,flash:0,sat:.90,vig:1});
 const pt={note:[1.0,13.2,.25],house:[1.6,-.4,-.35],arm:[9.25,-14.35,0],st1:[8.9,-13.4,.6],ferry:[.3,-24.4,0],st2:f.p2?[.35,-55.2,.25]:[0,-47.2,0],bed:f.p3?[-8.4,-81.2,2.2]:[-1.2,-61.5,.3],home:[0,-50.2,Math.PI],truck:[0,-27.6,Math.PI]}[n];P.x=pt[0];P.z=pt[1];P.yaw=pt[2];P.pitch=0;P.y=hgt(P.x,P.z);torch.on=i>0;torch.k=0;
 if(n==='arm'){f.bd=1;armStart();}
 if(n==='ferry'&&f.tg)delete f.tg;
 if(n==='st2'){treeUp();if(f.p2){Object.assign(C,{tree:0,shut:0,lk:1,sway:1});road(RP2,'a');torch.on=false;}}
 if(n==='bed'&&f.p3){if(f.lk){step2('home');}else{f.bh=1;bedCome();S.q=[];S.rd.hold=0;torch.on=false;}}
 S.dangL=S.dangR=0;edges();resetYard();}
const step2=n=>{S.step=n;P.x=-7;P.z=-76;P.yaw=Math.PI;P.y=hgt(P.x,P.z);};
function ambience(){snd.play('nightc',{loop:true,id:'night',v:.7,fade:2});snd.play('drone',{loop:true,id:'drone',v:.3,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});snd.play('water',{loop:true,id:'water',v:.6,at:[0,WL,-37],ref:5});}
export function start(cont){S.mode='play';const s=cont&&saved();S.cn=0;if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('note',{});after(1.0,()=>pl('door',[1.4,.8,17.6],.6));after(3.6,()=>say('The road stops here. It was not meant to.',4.8));}ambience();FX.fade=1;S.fadeTo=0;}
function finish(){S.mode='end';P.lock=1;S.fadeTo=1;const t=S.time,c=S.caught;store.set('save',null);S.endT=2.6;S.endA=[t,c];}
// ---- caught
function caught(k){if(S.got||S.mode!=='play')return;S.got={t:0,k,n:S.step,f:{...S.f}};S.caught++;S.cn=(S.cs===S.step?S.cn||0:0)+1;S.cs=S.step;P.lock=2;S.near=0;S.q=[];say('');snd.stop('feel',.05);snd.play('lunge',{v:.7});snd.play('boom',{v:1});FX.shake=.9;}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const u=g.t;
 // it only moves you out of the road
 if(g.k==='road'){C.sp=damp(C.sp,0,6,dt);C.look.set(P.x,1.6,P.z);const a=Math.atan2(C.x-P.x,C.z-P.z),yw=a+Math.PI;P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-9*dt));P.pitch=damp(P.pitch,.30,7,dt);C.rR.k=damp(C.rR.k,1,8,dt);C.rR.p.set(P.x,1.35,P.z);C.rR.dir=V(-Math.sin(a),0,-Math.cos(a));C.rR.palm=V(0,-.3,0).add(V(-Math.sin(a),0,-Math.cos(a)));if(u>.35){P.x-=Math.sin(a)*dt*2.6*Math.exp(-(u-.35)*3);P.z-=Math.cos(a)*dt*2.6*Math.exp(-(u-.35)*3);}}
 FX.ca=1;FX.shake=Math.max(FX.shake,.35);if(u>.95)FX.fade=1;if(u>2.3){const n=g.n,f=g.f;S.got=null;snd.stopAll(.2);setup(n,f);ambience();FX.fade=1;S.fadeTo=0;save();after(.6,()=>say(S.caught>1?'Lower the light. Walk backward.':'You were in its way.',4.5));}}
const edges=()=>{$('eL').style.opacity=S.dangL||0;$('eR').style.opacity=S.dangR||0;};
function sides(dt){const q=S.got?0:.62*(S.near||0);S.dangL=damp(S.dangL||0,q,7,dt);S.dangR=damp(S.dangR||0,q,7,dt);edges();if(S.near>.15&&(S.beatT=(S.beatT||0)-dt)<0){S.beatT=lerp(1,.45,S.near);snd.beat(.7*S.near);}const d=snd.get('dread');if(d)d.vol(S.arm||S.rd&&!S.rd.end?.34+.3*(S.near||0):S.tr?.2:S.tg?.3:0,.8);}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(S.bk&&!S.f.bd&&S.t-S.bk.t>7){S.f.bd=1;pl('board',[5,.6,-13.6],1);W.door.to=.12;W.door.k=1.2;pl('creak1',[6,1.3,-12.9],.35);}if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;cam0(dt);common(dt);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.mode==='end'){S.endT-=dt;cam0(dt);common(dt);if(S.endT<=0){S.mode='off';snd.stopAll(1.5);on.end(...S.endA);return;}return;}
 walk(dt);pick();$('dot').classList.toggle('on',!!hot&&!hot.any);$('prompt').classList.toggle('on',!!hot);if(hot&&$('prompt').textContent!==hot.L)$('prompt').textContent=hot.L;const ut=hot?hot.L:'';if($('useT').textContent!==ut)$('useT').textContent=ut;$('bUse').classList.toggle('on',!!hot);const o=goal();if($('obj').textContent!==o)$('obj').textContent=o;
 if(IN.use){IN.use=0;hot?.act();}if(IN.light){IN.light=0;if(P.lock!==2){torch.on=!torch.on;snd.play('click',{v:.5});}}$('bLight').classList.toggle('lit',torch.on);$('bLight').style.visibility='';
 if(!S.got){armTick(dt);pullTick(dt);treeTick(dt);roadTick(dt);
  if(S.step==='bed'){if(!S.f.bed&&hyp(P.x-BED[0],P.z-BED[1])<4.3)once('bed','Something sleeps here. The cane is pressed flat, and it is still warm.',5);if(S.f.bed&&!S.f.sm&&hyp(P.x-ST[2][0],P.z-ST[2][1])<2.2&&!(S.sayT>0))once('sm','There is a smaller one beside it. The stake is through that.',5);
   if(S.f.p3&&S.rd?.end&&P.z>-75.5){S.rd=null;S.keep=0;C.vis=false;S.near=0;calm();step('home');}}
  if(S.step==='truck'&&!S.f.ln&&P.z>2.6)once('ln','Every stake on the line is lying down. You pulled three.',5);
  if(S.step==='truck'&&C.vis&&P.z>-22){C.vis=false;calm();}else if(S.step==='truck'&&C.vis){C.look.set(P.x,1.4,P.z);C.sp=0;}}
 if(S.keep===1&&!S.rd)S.keep=0;gotTick(dt);sides(dt);cam0(dt);common(dt);}
function walk(dt){if(S.onF)return ride(dt);let[mx,mz,run]=axes();if(P.lock)mx=mz=0;P.run=run&&!P.lock;const l=hyp(mx,mz),sp=(P.run?TUNE.run:TUNE.walk)*(K.KeyC||K.ControlLeft?.45:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;push(P,.20);if(S.keep){const d=hyp(P.x-C.x,P.z-C.z);if(d<.62){P.x=C.x+(P.x-C.x)/d*.62;P.z=C.z+(P.z-C.z)/d*.62;}}if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}
 P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.y=damp(P.y??0,hgt(P.x,P.z),11,dt);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?.98:.70)&&P.sp>.3){P.step=0;const m=surf(P.x,P.z);snd.play((m==='cane'?'cane':'st_'+m+(1+Math.floor(rnd(3)))),{v:(P.run?.6:.36)*(m==='wood'?.8:.9),r:rnd(.9,1.1)});}P.turn=0;}
function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);cam.rotation.set(P.pitch+Math.sin(t*.9)*.0025+w(),P.yaw+Math.sin(t*.6)*.003+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,9,dt);if(!S.got||S.got.t<1.1){if(S.fadeTo!==undefined&&!S.got)FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}

const inn_=()=>isIn(P.x,P.z);
function common(dt){gate('door',[5.86,-13.35,6.14,-12.40],W.door.v<.5);gate('sd',[4.08,-13.45,4.30,-12.30],W.sd.v<.5);gate('fy1',[-1,-29.6,1,-29.2],true);gate('fy2',[-1,-45.7,1,-45.3],true);gate('st',[-4.5,-61.6,4.5,-61.2],S.step==='st2'&&!S.f.p2);
 W.head=1;W.lamp=at('truck')?0:1;wtick(dt,S.t);const wd=C.vis&&S.onF?.home&&C.rR.k>.3;ropeTick(dt,S.t,F.z,F.y,HR.on,wd?[HP.R.x,HP.R.y,HP.R.z]:null);beastTick(dt,S.t);
 torch.pow=damp(torch.pow,S.got||S.rd?.chg>.4?2.2:11*(hot&&!hot.any?clamp((hyp(hot.p[0]-P.x,hot.p[2]-P.z)**2)/9,.14,1):inn_()?.32:P.x>4.1&&P.x<6&&P.z>-15.4&&P.z<-11?.4:1),S.got?14:4,dt);torch.k=damp(torch.k,torch.on&&(!S.got||S.got.k==='road')?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torch.mode=0;
 handTick(dt,S.t,!S.got&&(torch.on||torch.k>.2)&&!S.pull,P.bob*.5,Math.min(1,P.sp/1.7));torchPose(cam.position,cam.quaternion,dt,P.yaw);yardTick(dt);snd.ears(cam);
 C.u.shade.value=damp(C.u.shade.value,S.onF?1.5:.8,2,dt);
 const inn=isIn(P.x,P.z),sl=ss(-20,-29,P.z)*ss(-62,-50,P.z),e=(torch.k>.4?1.75:inn?1.8:2.35)*(1+.35*sl);S.exp=damp(S.exp,e,1.8,dt);FX.expo=S.exp;U.amb.value=inn?.010:.012;const n=snd.get('night');if(n)n.vol(S.time<S.hush?0:S.rd&&S.rd.on||S.tr?.up||S.tg?.06:S.arm?.08:inn?.3:.7,.35);const w=snd.get('water');if(w)w.at([clamp(P.x,-12,12),WL,clamp(P.z,-44,-30)]);}
export function render(){draw(S.t);}
export const dbg={get HOT(){return HOT;},setup,caught,step,C,HP,W,F,ROPE,road,RP2,RP3,get hot(){return hot;}};
