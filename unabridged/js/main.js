import {T,U,Q,Painter} from './gfx.js';
import {V,mix,clamp,sm,lod} from './forge.js';
import {S,TUNE,LAMENT} from './sound.js';
import {redTick} from './cast.js';
import {tale,CH} from './tale1.js';
import {nextHint,near,hintButton} from './nexthint.js';
const $=q=>document.querySelector(q),KEY='unabridged-v1'+(window.__test||'');
export const G=window.__un={T,U,V,t:0,save:{cp:null,truths:[],kind:false,truth:false,m:.7,s:.9,lookv:1},state:'boot',spots:[],waits:[],vel:V(0,0,0),yaw:0,pitch:.16,dist:3.5,bound:null,blocks:[],canMove:false,free:true,scene:null,ground:()=>0};
try{Object.assign(G.save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
G.store=()=>{try{localStorage.setItem(KEY,JSON.stringify(G.save))}catch{}};
const P=G.P=new Painter($('#c'));
const touch=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window&&navigator.maxTouchPoints>0;document.body.classList.toggle('touch',touch);
// ---- script tools. Each reading of a tale is one Run; throwing it away stops every line still waiting.
const STOP=Symbol('stop');
export class Run{constructor(){this.dead=false}
  until(f){return new Promise((ok,no)=>G.waits.push({f,ok,no,r:this}))}
  sleep(s){const e=G.t+s;return this.until(()=>G.t>=e)}
  async say(text,who='',o={}){this.ck();const c=$('#cap');c.querySelector('b').textContent=who;c.querySelector('p').textContent=text;c.classList.toggle('auto',!!o.auto);c.classList.remove('off');const id=this.sid=(this.sid||0)+1;let hit=false;const f=()=>{hit=true};G.next=f;const e=G.t+(o.auto===true?1.6+text.length*.055:o.auto||1e9),b=G.t+.25;
    await this.until(()=>this.sid!==id||G.t>=e||hit&&G.t>b||(hit=false));if(this.sid===id){c.classList.add('off');G.next=null}}
  tell(text,who=''){this.say(text,who,{auto:true}).catch(()=>{})}
  async ask(q,opts,o={}){this.ck();const a=$('#ask');a.innerHTML='';a.classList.toggle('two',opts.length>2);if(q){const p=document.createElement('p');p.textContent=q;a.append(p)}let r=-1;opts.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t.t||t;if(t.r)b.className='r';b.onclick=()=>{r=i};a.append(b)});a.classList.remove('off');G.askPick=i=>{if(i<opts.length)r=i};const b=G.t+.3;await this.until(()=>r>=0&&G.t>b);a.classList.add('off');G.askPick=null;return r}
  async note(text,small){this.ck();S.play('page');const n=$('#note');n.innerHTML='<div><i></i><small></small></div>';n.querySelector('i').textContent=text;n.querySelector('small').textContent=small||'';n.classList.remove('off');let h=false;const b=G.t+.4;G.next=n.onclick=()=>{h=true};await this.until(()=>h&&G.t>b||(h=false));n.classList.add('off');G.next=null}
  spot(p,label,r=1.7,o={}){return new Promise((ok,no)=>{const s={p,label,r,ok,o,run:this,no};G.spots.push(s)})}
  async peel(cut,shot,o={}){this.ck();this.sid=(this.sid||0)+1;$('#cap').classList.add('off');const m=G.canMove;G.canMove=false;if(shot)this.shot(...shot);await this.sleep(.7);const A=cut.userData.A;$('#drag').classList.remove('off');$('#drag span').textContent=o.text||'Drag across to peel';let from=A.x,to=o.to??1,p=0,snd=0;G.drag=d=>{p=clamp(p+d);if(p-snd>.14){snd=p;S.play('peel',.8)}};
    await this.until(()=>{if(G.keyPeel)G.drag(.018);if(p>.62)p=clamp(p+.03);A.x=mix(from,to,p);return p>=1});G.drag=null;$('#drag').classList.add('off');if(to>=1){cut.visible=false}G.canMove=m}
  shot(p,l,f=46,sp=3.2){G.shot={p:V(...p),l:V(...l),f,sp}}
  cut(p,l,f){this.shot(p,l,f);G.snap=true}
  follow(){G.shot=null}
  big(html){const b=$('#big');b.innerHTML=html;b.classList.toggle('off',!html)}
  todo(t){$('#todo').textContent=t||''}
  ck(){if(this.dead)throw STOP}
}
G.kill=()=>{if(G.run)G.run.dead=true;for(const w of G.waits)if(w.r.dead)w.no(STOP);G.waits=G.waits.filter(w=>!w.r.dead);G.spots=[];G.drag=G.next=G.askPick=null;for(const q of['#cap','#ask','#note','#drag','#big'])$(q).classList.add('off');$('#breath')?.remove();$('#todo').textContent=''};
// ---- the plate: the picture as printed on the page, or grown until you are inside it
const full=[0,0,1,1];let rect=[...full],rectT=full;
const plateRect=()=>innerWidth/innerHeight<=.9?[.05,.545,.95,.965]:[.505,.07,.965,.93];
G.plate=(on,now)=>{G.plated=on;rectT=on?plateRect():full;if(now){rect=[...rectT];P.p.uRect.value.set(...rect);P.fit()}};
G.fx={bleed:0,blood:0,dim:0,fade:0,tear:0,decay:0,day:0};G.fxT={...G.fx};G.fxR=1.2; // where the page is going, and how fast
const DAY={fog:[.93,.88,.69],a:[.67,.78,.74],b:[.98,.88,.62],sun:V(.45,.72,.42),amt:1.08,tone:.05,f0:10},DUSK={fog:[.80,.64,.46],a:[.62,.58,.52],b:[.93,.66,.40],sun:V(-.62,.40,.45),amt:.9,tone:0,f0:7},NIGHT={fog:[.47,.44,.44],a:[.30,.29,.32],b:[.60,.56,.54],sun:V(-.35,.62,-.5),amt:.62,tone:.02,f0:5};
function light(d){const[A,B,k]=d<1?[DAY,DUSK,d]:[DUSK,NIGHT,Math.min(1,d-1)];const p=P.p,L=(u,a,b)=>u.value.set(mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));L(p.uFogC,A.fog,B.fog);L(p.uSkyA,A.a,B.a);L(p.uSkyB,A.b,B.b);if(!G.indoors){U.uSun.value.lerpVectors(A.sun,B.sun,k).normalize();U.uSunAmt.value=mix(A.amt,B.amt,k);U.uTone.value=mix(A.tone,B.tone,k);U.uShadowOn.value=1;p.uFog0.value=mix(A.f0,B.f0,k)}else{U.uSunAmt.value=G.indoors.sun||0;U.uTone.value=G.indoors.tone;U.uShadowOn.value=0;p.uFog0.value=30}}
// ---- hands
const keys={},st={id:null,x:0,y:0},look={id:null};let runHeld=false;
const stickEl=$('#stick'),nub=stickEl.firstElementChild;
const setStick=(x,y)=>{const r=stickEl.getBoundingClientRect();let dx=(x-r.left-r.width/2)/(r.width*.42),dy=(y-r.top-r.height/2)/(r.height*.42);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}st.x=dx;st.y=dy;nub.style.transform=`translate(${dx*36}px,${dy*36}px)`};
const nearStick=e=>{if(!touch||!G.canMove)return false;const r=stickEl.getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.85};
addEventListener('padlook',e=>{if(G.drag){G.drag(Math.hypot(e.dx,e.dy)/900);return}const k=.0026*G.save.lookv;G.yaw-=e.dx*k;G.pitch=clamp(G.pitch+e.dy*k*.7,-.28,.75);G.lookAt=G.t});
const endP=id=>{if(st.id===id){st.id=null;st.x=st.y=0;nub.style.transform=''}if(look.id===id)look.id=null};
addEventListener('pointerdown',e=>{S.start();if(e.target.closest('button,input,#note,.strip,.slot,#book>div'))return;if(G.next&&!G.drag&&(!G.canMove||e.target.closest('#cap'))){G.next();return}if(e.target.closest('#cap'))return;
  if(nearStick(e)&&st.id===null){st.id=e.pointerId;setStick(e.clientX,e.clientY)}else if(look.id===null){look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY;look.t=e.timeStamp}try{$('#c').setPointerCapture(e.pointerId)}catch{}});
addEventListener('pointermove',e=>{if(e.pointerId===st.id)setStick(e.clientX,e.clientY);else if(e.pointerId===look.id){const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;if(G.drag){G.drag(Math.hypot(dx,dy)/Math.min(innerWidth*.6,460));return}const v=Math.hypot(dx,dy)/Math.max(4,e.timeStamp-look.t);look.t=e.timeStamp;const k=.0042*(1+Math.min(1.6,v*.7))*G.save.lookv*(touch?1.25:1);G.yaw-=dx*k;G.pitch=clamp(G.pitch+dy*k*.7,-.28,.75);G.lookAt=G.t}});
for(const n of['pointerup','pointercancel','lostpointercapture'])addEventListener(n,e=>endP(e.pointerId));
const holdBtn=(el,dn,up)=>{let id=null;el.addEventListener('pointerdown',e=>{id=e.pointerId;try{el.setPointerCapture(id)}catch{}dn();e.preventDefault()});for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,e=>{if(e.pointerId===id){id=null;up()}})};
holdBtn($('#run'),()=>{runHeld=true;$('#run').classList.add('on')},()=>{runHeld=false;$('#run').classList.remove('on')});
const doAct=()=>{const s=G.near;if(s){if(!s.o.keep)G.spots=G.spots.filter(q=>q!==s);S.play('take',.0);s.ok()}};
holdBtn($('#act'),()=>{G.actHeld=true;doAct()},()=>{G.actHeld=false});
addEventListener('keydown',e=>{S.start();if(e.repeat){return}keys[e.code]=1;if(e.code==='Escape'){G.pause();return}if(e.code==='KeyE'||e.code==='Space'||e.code==='Enter'){if(document.activeElement?.tagName==='BUTTON'&&e.code!=='KeyE')return;if(G.next&&!G.canMove)G.next();else{G.actHeld=true;if(G.near)doAct();else if(G.next)G.next()}G.keyPeel=true;e.preventDefault()}if(/^Digit[1-9]$/.test(e.code))G.askPick?.(+e.code[5]-1)});
addEventListener('keyup',e=>{keys[e.code]=0;if(['KeyE','Space','Enter'].includes(e.code)){G.actHeld=false;G.keyPeel=false}});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;G.actHeld=runHeld=G.keyPeel=false});
$('#cap').addEventListener('click',()=>G.next?.());
document.addEventListener('visibilitychange',()=>{S.hush(document.hidden);last=0});
document.addEventListener('contextmenu',e=>e.preventDefault());
// ---- each moment
let stepAcc=0;const cp=V(0,2,5),cl=V(0,1,0);let cf=50;G.cp=cp;
function movePlayer(dt){const r=G.red;if(!r)return;let x=(window.PAD?.x||0)+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+st.x,y=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+st.y+(window.PAD?.y||0);if(G.bot&&G.canMove){[x,y]=G.bot(dt)||[0,0]}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}if(!G.canMove)x=y=0;
  G.running=(runHeld||keys.ShiftLeft||keys.ShiftRight||G.botRun)&&G.canMove;const sp=(G.running?4.1:1.95)*(G.slow||1);const s=Math.sin(G.yaw),c=Math.cos(G.yaw);const wx=(x*c+y*s)*sp,wz=(-x*s+y*c)*sp;const e=1-Math.exp(-dt*9);G.vel.x+=(wx-G.vel.x)*e;G.vel.z+=(wz-G.vel.z)*e;
  if(G.walkTo&&!G.canMove){const w=G.walkTo,dx=w.x-r.position.x,dz=w.z-r.position.z,d=Math.hypot(dx,dz);if(d<.08){G.walkTo=null;G.vel.set(0,0,0)}else{const v=Math.min(w.sp||1.5,d*5);G.vel.set(dx/d*v,0,dz/d*v)}}
  const p=r.position;p.x+=G.vel.x*dt;p.z+=G.vel.z*dt;for(const b of G.blocks){const dx=p.x-b.x,dz=p.z-b.z,R=b.r+.22,d=dx*dx+dz*dz;if(d<R*R&&d>1e-6){const q=Math.sqrt(d);p.x=b.x+dx/q*R;p.z=b.z+dz/q*R}}G.bound?.(p);p.y+=(G.ground(p.x,p.z)-p.y)*(1-Math.exp(-dt*16));
  const v=Math.hypot(G.vel.x,G.vel.z);if(v>.15){let a=Math.atan2(G.vel.x,G.vel.z)-r.rotation.y;a=((a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;r.rotation.y+=a*(1-Math.exp(-dt*10))}else if(G.face!=null){let a=G.face-r.rotation.y;a=((a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;r.rotation.y+=a*(1-Math.exp(-dt*6))}
  const ph=r.userData.ph;redTick(r,dt,G.vel,{head:G.redHead});if(G.redHead)r.userData.bones.head.rotation.set(...G.redHead);const n=Math.floor(ph/3.1416);if(n!==stepAcc&&v>.3){stepAcc=n;S.play(G.indoors?'board':'step',G.running?1.5:1)}
  if(v>.6&&x*x+y*y>.1&&G.t-(G.lookAt||-9)>1.6&&y<.4){let a=Math.atan2(-G.vel.x,-G.vel.z)-G.yaw;a=((a+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;if(Math.abs(a)<2.2)G.yaw+=a*(1-Math.exp(-dt*.85))}}
function camera(dt){let p,l,f,k;const r=G.red;if(G.shot){p=G.shot.p;l=G.shot.l;f=G.shot.f;k=G.shot.sp}else if(r){const cy=Math.cos(G.pitch),port=P.cam.aspect<.9;let D=(port?4.2:G.dist);const o=V(r.position.x,r.position.y+1.12,r.position.z),d=V(Math.sin(G.yaw)*cy,Math.sin(G.pitch),Math.cos(G.yaw)*cy);for(const b of G.blocks){const bx=b.x-o.x,bz=b.z-o.z,t=bx*d.x+bz*d.z;if(t>0&&t<D+.3){const q=Math.hypot(bx-d.x*t,bz-d.z*t);if(q<b.r*.85+.12)D=Math.max(1.0,Math.min(D,t-Math.sqrt(Math.max(0,(b.r*.85+.12)**2-q*q))-.1))}}G.cd=G.cd?Math.min(D,mix(G.cd,D,1-Math.exp(-dt*3))):D;p=o.clone().addScaledVector(d,G.cd);p.x+=Math.cos(G.yaw)*.32;p.z-=Math.sin(G.yaw)*.32;p.y=Math.max(p.y,G.ground(p.x,p.z)+.35);if(G.clampCam)G.clampCam(p);l=V(o.x-d.x*3+Math.cos(G.yaw)*.32,o.y-.06-d.y*3,o.z-d.z*3-Math.sin(G.yaw)*.32);f=port?62:54;k=10}else return;
  const e=G.snap?1:1-Math.exp(-dt*k);G.snap=false;cp.lerp(p,e);cl.lerp(l,e);cf+=(f-cf)*e;P.cam.fov=P.cam.aspect<.9&&G.shot?Math.min(78,cf*1.32):cf;P.cam.updateProjectionMatrix();const sh=G.shake||0;P.cam.position.set(cp.x+Math.sin(G.t*31)*sh*.05,cp.y+Math.sin(G.t*37)*sh*.05,cp.z);P.cam.lookAt(cl);if(G.shake)G.shake=Math.max(0,G.shake-dt*1.4)}
// ten seconds on the same errand: ring the next thing to touch, or the path ahead
const nh=nextHint({root:$('#play'),z:0,wait:10});
const nextAt=()=>{const p=G.red.position,L=G.spots.filter(s=>!s.o.hide).map(s=>[s.p.x,(s.p.y||0)+1,s.p.z]),b=near(L,p.x,p.z);if(/path|house|wood/i.test($('#todo').textContent)&&G.ahead){const a=G.ahead();return b&&Math.hypot(b[0]-p.x,b[2]-p.z)<9?b:a}return b};
G.tick=dt=>{if(G.red&&P.cam)nh.see(dt,P.cam,{key:$('#todo').textContent+G.spots.length+(G.ahead&&/path|house|wood/i.test($('#todo').textContent)?Math.round(G.red.position.z/6):''),target:nextAt,pause:!G.canMove||G.paused||G.near,from:[G.red.position.x,G.red.position.y+1,G.red.position.z]});G.t+=dt;U.uTime.value=G.t;U.uBoil.value=Math.floor(G.t*6)%64;
  for(const w of[...G.waits]){if(w.r.dead){w.no(STOP);G.waits.splice(G.waits.indexOf(w),1);continue}if(w.f(dt)){const i=G.waits.indexOf(w);if(i>=0)G.waits.splice(i,1);w.ok()}}
  movePlayer(dt);G.world?.(dt);camera(dt);
  if(G.red){U.uHero.value.copy(G.red.position);let n=null,nd=1e9;if(G.canMove)for(const s of G.spots){const d=Math.hypot(s.p.x-G.red.position.x,s.p.z-G.red.position.z);if(d<s.r&&d<nd){n=s;nd=d}}if(n!==G.near){G.near=n;const b=$('#act');b.classList.toggle('off',!n&&!G.actShow);if(n)b.textContent=n.label}}
  const e=1-Math.exp(-dt*G.fxR);for(const k in G.fx)G.fx[k]+=(G.fxT[k]-G.fx[k])*e;const p=P.p;p.uBleed.value=G.fx.bleed;p.uBlood.value=G.fx.blood;p.uDim.value=G.fx.dim;p.uFade.value=G.fx.fade;p.uTear.value=G.fx.tear*(G.plated?.35:innerWidth/innerHeight<.8?.6:1);U.uDecay.value=G.fx.decay;light(G.fx.day);
  if(rect.some((v,i)=>Math.abs(v-rectT[i])>.0008)){const q=1-Math.exp(-dt*3.4);rect=rect.map((v,i)=>mix(v,rectT[i],q));if(rect.every((v,i)=>Math.abs(v-rectT[i])<=.0009))rect=[...rectT];P.p.uRect.value.set(...rect);if(rect[0]===rectT[0]&&rect[2]===rectT[2])P.fit();else{P.cam.aspect=innerWidth*(rect[2]-rect[0])/(innerHeight*(rect[3]-rect[1]));P.cam.updateProjectionMatrix()}}
  $('#play').classList.toggle('off',!(G.canMove||G.actShow));document.body.classList.toggle('walk',!!(G.canMove||G.actShow))};
G.draw=()=>{P.p.uInd.value=G.indoors?1:0;U.uGob.value=G.indoors?0:1;lod(P.cam.position);P.render(G.red?G.red.position:V(0,0,0))};
let last=0,slow=0,fr=0;
function loop(n){requestAnimationFrame(loop);if(document.hidden||G.paused){last=0;return}const ms=last?n-last:16;last=n;G.tick(Math.min(.05,ms/1000));G.draw();fr++;if(fr>90&&ms<200){slow=slow*.97+ms*.03;if(slow>30&&P.scale>.62){P.scale*=.88;P.size(innerWidth,innerHeight);slow=20;fr=0;try{localStorage.setItem(KEY+'q',P.scale)}catch{}}}}
const fit=()=>{P.size(innerWidth,innerHeight);if(G.plated){rectT=plateRect();rect=[...rectT];P.p.uRect.value.set(...rect);P.fit()}if(G.paused)G.draw()};addEventListener('resize',fit);
$('#c').addEventListener('webglcontextlost',e=>{e.preventDefault();G.store();$('#veil').textContent='The picture was lost. Tap to open the book again.';$('#veil').classList.remove('gone');$('#veil').style.pointerEvents='auto';$('#veil').onclick=()=>location.reload()});
// ---- pages of the book
const book=$('#book');
G.page=(html,cls='')=>{document.body.classList.toggle('reading',!!html);if(!html){book.className='';book.innerHTML='';return}book.className='on';book.innerHTML=`<div class="${cls}">${html}</div>`;S.play('page',.7);for(const b of book.querySelectorAll('[data-go]'))b.onclick=()=>{const f=G.go[b.dataset.go];f&&f(b.dataset.a)}};
G.ask1=(html,cls)=>new Promise(ok=>{G.page(html,cls);G.go.next=a=>{G.go.next=null;G.page('');ok(a)}});
const slot=(n,t,a,b,dis)=>`<li><button ${dis?'disabled':`data-go="${b}"`}><b class="n">${n}</b>${t}<small>${a}</small><span>${dis||''}</span></button></li>`;
G.go={
 cover(){G.kill();G.state='cover';G.canMove=false;G.scene('cover');G.plate(true,true);G.fxT={bleed:0,blood:0,dim:0,fade:0,tear:0,decay:0,day:.25};Object.assign(G.fx,G.fxT);S.mood({wind:.04});
  G.page(`<h1>Unabridged</h1><p class="sm">The old tales, from before anyone was kind to them</p><hr><p class="warn">For grown readers. These are the first versions. People are hurt in them, and not everyone comes home. Not for small children.</p><button class="go r" data-go="inscribe">Open the book</button><button class="lk" data-go="options">Sound and controls</button>`)},
 inscribe(){S.start();if(G.save.seen)return G.go.toc();S.box(TUNE.slice(0,14),0);G.page(`<p class="dc">This book came to you in a box, from a nursery that was being cleared. Somebody had been at it with scissors and a paste pot. Page after page, a kinder picture has been glued down over the old one.</p><p>The paste is failing.</p><hr><p class="sm">Inside the cover, in a careful hand:<br>&ldquo;For N<span style="letter-spacing:.1em">&hairsp;_ _ _ _</span>, who does not like the sad ones.<br>I have mended it for you. &mdash; The Editor&rdquo;</p><button class="go" data-go="toc">Turn the page</button>`);G.save.seen=1;G.store()},
 toc(){const s=G.save;G.page(`<h2>The Tales</h2><ul class="toc">${slot('I','Little Red Riding Hood','Perrault, 1697',"tale")}${slot('II','The Slipper','Cinderella. Grimm, 1819','', 'still pasted shut')}${slot('III','Blue Beard','Perrault, 1697','','still pasted shut')}${slot('IV','The Little Mermaid','Andersen, 1837','','still pasted shut')}${slot('V','Snow-White','Grimm, 1812','','still pasted shut')}${slot('?','<i style="opacity:.6">(this title has been scraped off)</i>','','','')
   .replace('data-go=""','disabled')}</ul>${s.kind||s.truth?`<p class="sm">Tale I: ${s.truth?'the true ending read':''}${s.truth&&s.kind?', ':''}${s.kind?'the kind ending kept':''}. Truths found: ${s.truths.length} of 5.</p>`:''}<button class="lk" data-go="cover">Close the book</button>`)},
 tale(){const c=G.save.cp;if(c&&c!=='village'){G.page(`<h2>Little Red Riding Hood</h2><p>A ribbon marks your place, at <i>${CH[c]}</i>.</p><button class="go r" data-go="resume">Read on from here</button><button class="go" data-go="fresh">Begin the tale again</button><button class="lk" data-go="toc">Back to the tales</button>`)}else G.go.fresh()},
 fresh(){G.save.cp='village';G.save.truths=[];G.store();G.begin('village')},resume(){G.begin(G.save.cp)},
 options(){const s=G.save;G.page(`<h2>Sound and controls</h2><div class="set"><label for="vm">Music</label><input id="vm" type="range" min="0" max="1" step=".05" value="${s.m}"></div><div class="set"><label for="vs">Sounds</label><input id="vs" type="range" min="0" max="1" step=".05" value="${s.s}"></div><div class="set"><label for="vl">Look speed</label><input id="vl" type="range" min=".5" max="2" step=".05" value="${s.lookv}"></div><p class="sm">${touch?'Left thumb walks. Drag anywhere else to look around. Hold Run to run.':'WASD or arrows to walk, drag to look, Shift to run, E to act, Esc to pause.'}</p><p class="sm">Type: IM Fell by Igino Marini. Drawn with three.js.</p><button class="go" data-go="${G.paused?'pausepage':'cover'}">Back</button>`);{const r=document.createElement('div');r.className='set';r.innerHTML='<label>Point the way</label>';r.append(hintButton());$('#vl').closest('.set').after(r)}
  for(const[i,k]of[['vm','m'],['vs','s'],['vl','lookv']])$('#'+i).oninput=e=>{s[k]=+e.target.value;S.vol(s.m,s.s);G.store()}},
 pausepage(){G.page(`<h2>The book is face down</h2><button class="go r" data-go="unpause">Read on</button><button class="go" data-go="redo">Start this page over</button><button class="go" data-go="quit">Back to the tales</button><button class="lk" data-go="options">Sound and controls</button>`)},
 unpause(){G.page('');G.paused=false;G.plate(false,true);S.hush(false)},redo(){G.paused=false;S.hush(false);G.page('');G.begin(G.save.cp)},quit(){G.paused=false;S.hush(false);G.go.cover();G.go.toc()}};
G.pause=()=>{if(G.state!=='tale'||G.plated||G.paused||book.classList.contains('on'))return;G.paused=true;G.plate(true,true);S.hush(true);G.go.pausepage();G.draw()};
$('#menu').addEventListener('click',G.pause);
G.begin=async cp=>{G.kill();G.page('');G.plate(false,true);G.state='tale';G.save.cp=cp;G.store();const r=G.run=new Run();G.canMove=false;G.shot=null;G.walkTo=null;G.face=null;G.redHead=null;G.actShow=false;G.slow=1;G.near=undefined;try{await tale(r,cp)}catch(e){if(e!==STOP)console.error(e.stack||e)}};
G.fail=async(line)=>{const cp=G.save.cp;G.run.dead=true;G.kill();const r=G.run=new Run();G.canMove=false;S.play('bite');G.shake=1;G.fxR=9;G.fxT.dim=1;G.fxT.bleed=.8;G.fxT.blood=1;try{await r.sleep(1);G.fxT.blood=.3;r.big(`<div><p>${line}</p><p class="r">But that is not where the page ends.</p></div>`);await r.sleep(3.6);r.big('');G.fxT.blood=0;G.begin(cp)}catch{}};
(async()=>{await document.fonts.load('20px IMFell');await document.fonts.load('italic 20px IMFell');await document.fonts.load('20px FellSC');await new Promise(r=>setTimeout(r,30));try{P.scale=clamp(+localStorage.getItem(KEY+'q')||1,.62,1)}catch{}P.size(innerWidth,innerHeight);S.vol(G.save.m,G.save.s);const m=await import('./tale1.js');await m.build(t=>new Promise(r=>{$('#veil').textContent=t;setTimeout(r,20)}));G.go.cover();G.tick(.016);G.draw();$('#veil').classList.add('gone');G.ready=true;if(!window.__manual)requestAnimationFrame(loop)})().catch(e=>{console.error(e.stack||e);$('#veil').textContent='The book would not open here. It needs WebGL 2.'});
