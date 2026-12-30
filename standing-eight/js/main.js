import {TUNE,PUNCH,FOES,PREMISE,DOT,DRILLS,CALLS,BELT,KEEP,KEEP2,LOOKS} from './data.js';
import {G,boot,text,wrap,R,panel,bar,load,Look,palette,hurtOf,pic,ready,palNames,forget} from './gfx.js';
import {Fight} from './sim.js';import {Brain} from './ai.js';import * as V from './view.js';
import {wake,sfx,music,crowd,V as VOL,vol,hush} from './snd.js';import {IN,touch,poll,pads,rumble,nm} from './input.js';
const $=s=>document.querySelector(s),KEY='standing-eight.v1',cap=(v,a,b)=>v<a?a:v>b?b:v;
const YEL='#ffe060',WH='#f4f4ff',GR='#a8a8c8',RED='#ff5a50',GRN='#70e070',BLU='#80c0ff';
// ---- save
let D={v:1,opt:{music:.6,fx:.9,diff:1,scan:false,shake:true,hints:true,pick:0},c:null,seen:{},best:0};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v)D=Object.assign(D,s,{opt:Object.assign(D.opt,s.opt)})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
VOL.music=D.opt.music;VOL.fx=D.opt.fx;
// ---- screen
const cv=$('#c');G.c=cv;G.g=cv.getContext('2d');
function fit(){const w=innerWidth,h=innerHeight,por=w/h<1.12;document.body.classList.toggle('port',por);const st=getComputedStyle(document.documentElement),top=parseFloat(st.getPropertyValue('--st'))||0;
 if(por){G.W=320;G.H=240;const s=Math.min(w/320,h*.62/240);cv.style.width=320*s+'px';cv.style.height=240*s+'px';const gap=Math.max(0,Math.min(h*.07,h-240*s-top-390));document.documentElement.style.setProperty('--rh',Math.min(h*.36,w*.62,h-240*s-top-gap-16)+'px');document.documentElement.style.setProperty('--ct',top+gap+'px');document.documentElement.style.setProperty('--cm',Math.max(top,(h-240*s)*.36)+'px');document.documentElement.style.setProperty('--ch',240*s+top+gap+'px')}
 else{G.H=240;G.W=cap(Math.round(240*w/h/2)*2,320,560);const s=Math.min(w/G.W,h/240);cv.style.width=G.W*s+'px';cv.style.height=240*s+'px'}
 if(cv.width!==G.W||cv.height!==G.H){cv.width=G.W;cv.height=G.H}G.g.imageSmoothingEnabled=false}
addEventListener('resize',fit);
// ---- screens: each one draws itself and lists its buttons
let cur=null,sel=0,idle=0,fade=0,items=[],now=0;
function go(s){cur=s;items=[];sel=s.first||0;idle=0;fade=.22;document.body.dataset.s=s.fight?'fight':'menu';document.body.dataset.front=s===Title||s===Menu?1:0;if(s.enter)s.enter()}
function btn(x,y,w,h,label,act,o={}){const i=items.length;items.push({x,y,w,h,act,o});const on=i===sel&&!o.off;panel(x,y,w,h,on?{c:o.c2||'#9a2430',hi:'#ff8a70',lo:'#4a0c18'}:{c:o.c||'#2c2a50'});const ls=Array.isArray(label)?label:[label];const y0=y+h/2-ls.length*5+1;ls.forEach((l,k)=>text(l,o.left?x+8:x+w/2,y0+k*10,o.off?'#686890':on?(k?'#ffd8c0':'#fff'):k?GR:'#d8d8f0',{a:o.left?0:'c'}));
 if(on&&idle>10&&D.opt.hints){const b=Math.sin(now*7)*3|0;text('>',x-13+b,y+h/2-4,YEL,{line:'#201008'});if((now*3|0)%2){R(x-2,y-2,w+4,1,YEL);R(x-2,y+h+1,w+4,1,YEL);R(x-2,y-2,1,h+4,YEL);R(x+w+1,y-2,1,h+4,YEL)}}}
function press(i){const it=items[i];if(!it||it.o.off){sfx('no',.6);return}idle=0;sfx('ok',.8);it.act()}
function nav(m){idle=0;if(cur.key&&cur.key(m))return;if(m==='ok')return press(sel);if(m==='back'||m==='pause'){if(cur.back){sfx('move');cur.back()}return}
 const a=items[sel];if(!a){sel=0;return}if(a.o.adj&&(m==='left'||m==='right')){sfx('move');a.o.adj(m==='right'?1:-1);return}
 let b=-1,bs=1e9;items.forEach((q,i)=>{if(i===sel||q.o.off)return;const dx=q.x+q.w/2-a.x-a.w/2,dy=q.y+q.h/2-a.y-a.h/2;const p=m==='up'?-dy:m==='down'?dy:m==='left'?-dx:dx,s=m==='up'||m==='down'?Math.abs(dx):Math.abs(dy);if(p<3)return;const v=p+s*2.2;if(v<bs){bs=v;b=i}});if(b>=0){sel=b;sfx('move',.6)}}
cv.addEventListener('pointerdown',e=>{wake();IN.used++;if(IN.kind!==(e.pointerType==='mouse'?'keys':'touch')&&e.pointerType!=='mouse'){IN.kind='touch';document.body.dataset.kind='touch'}const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*G.W,y=(e.clientY-r.top)/r.height*G.H;const i=items.findIndex(b=>x>=b.x-3&&x<=b.x+b.w+3&&y>=b.y-3&&y<=b.y+b.h+3);if(i>=0){sel=i;const it=items[i];if(it.o.adj&&!it.o.tap){it.o.adj(x<it.x+it.w/2?-1:1);sfx('move');idle=0}else press(i)}else{idle=0;if(cur.tap)cur.tap(x,y)}e.preventDefault()});
// ---- pictures
const LK={};let Ref,Dot;
const crew=async()=>{if(!Dot)await load('dot').then(j=>Dot=new Look(j,j.pal));if(!Ref)await load('ref').then(j=>Ref=new Look(j,j.pal))};
const palKey=(id,p)=>id+JSON.stringify(p);
async function look(id,p){const j=await load(id);const pal=Object.assign({},j.pal,p||{});const k=palKey(id,pal);if(!LK[k]){for(const q in LK)if(Object.keys(LK).length>5)delete LK[q];LK[k]=new Look(j,pal)}return LK[k]}
const myPal=c=>({sk:c.sk,hair:c.hair,trunk:c.trunk,trim:c.trim,glove:c.glove});
const bg=(n,x=0,k=.0)=>{R(0,0,G.W,240,'#06060e');const p=pic(n);if(p.naturalWidth){const e=(p.naturalWidth-G.W)/2|0;G.g.drawImage(p,Math.max(-2*e,Math.min(0,x-e)),0)}else R(0,0,G.W,240,'#14101c');if(k){G.g.fillStyle=`rgba(6,5,16,${k})`;G.g.fillRect(0,0,G.W,240)}};
const studs=()=>{R(0,0,G.W,240,'#24224a');const g=G.g;for(let y=6;y<240;y+=12)for(let x=(G.W/2%12|0);x<G.W;x+=12){R(x,y,4,4,'#0e0c24');R(x,y,3,3,'#3e5a72')}};
// boxers' words, with the right name instead of he
const she=()=>D.c&&LOOKS[D.c.look].she;
const last=n=>n.split(' ').pop();
function call(k,f){const nmv=f&&f.word;let t=CALLS[k];return t.replace('{He}',nmv?nmv:'He').replace("{He's}",nmv?nmv+' is':"He's").replace("{He's}",nmv?nmv+' is':"He's").replace('{he}',nmv||'he').replace('Down '+nmv+' goes','Down goes '+nmv).replace(nmv+' is up at eight, and '+nmv+' wants',nmv+' is up at eight, and wants')}
// ================= title and menus
const cx=()=>G.W/2;
const Title={enter(){music('title');crowd(0);look('p1').then(l=>this.a=l);look('reddick').then(l=>this.b=l)},draw(){const c=cx();bg('arena0',(Math.sin(now*.12)*160)|0,.35);
  R(0,150,G.W,90,'rgba(6,5,16,.55)');
  if(this.a)this.a.draw('idle',(now*7|0)%8,c-104,FLOOR0+52,{cut:240});if(this.b){this.b.draw('idle',((now*7|0)+4)%8,c+104,FLOOR0+52,{cut:240})}
  text('STANDING',c,20,'#ff4838',{a:'c',k:3,line:'#200408',hi:'#ffd060',sh:null});text('EIGHT',c,48,'#ff4838',{a:'c',k:4,line:'#200408',hi:'#ffd060',sh:null});
  if((now*1.7|0)%2===0)text(IN.kind==='touch'?'TAP TO START':IN.kind==='pad'?'PRESS CROSS':'PRESS ENTER',c,150,WH,{a:'c',line:'#100818'});
  text('KEEP YOUR HANDS UP',c,226,WH,{a:'c',line:'#180818'})},
 key(m){if(m==='ok'||m==='pause'){sfx('good');go(Menu)}return true},tap(){sfx('good');go(Menu)}};
const FLOOR0=275;
const Menu={enter(){music('title');look('p1');crew()},draw(){const c=cx();bg('arena0',(Math.sin(now*.12)*160)|0,.6);text('STANDING EIGHT',c,16,'#ff5040',{a:'c',k:2,line:'#200408',hi:'#ffd060',sh:null});
  const w=190,x=c-w/2;let y=44;const C=D.c;
  btn(x,y,w,36,C?['CAREER',C.champ?'CHAMPION':'RANKED NO. '+(C.rank>12?'--':C.rank)+'  '+C.w+'-'+C.l]:['CAREER','WIN THE BELT'],()=>C?go(Hub):go(Intro));y+=42;
  btn(x,y,w,26,'EXHIBITION',()=>{Pick.two=false;go(Pick)});y+=32;btn(x,y,w,26,'TWO PLAYERS',()=>{Pick.two=true;go(Pick)});y+=32;btn(x,y,w,26,'PRACTICE',()=>startPractice());y+=32;btn(x,y,w,26,'OPTIONS',()=>{Opt.from=Menu;go(Opt)});
  text(D.seen.practice?'':'NEW HERE? TRY PRACTICE FIRST.',c,228,YEL,{a:'c'})},back(){go(Title)}};
const Intro={enter(){this.i=0;music('menu');pic('gym')},draw(){bg('gym',0,.35);const c=cx();const l=wrap(PREMISE[this.i],34);panel(c-150,84,300,60);l.forEach((t,i)=>text(t,c,104-(l.length-1)*7+i*14,WH,{a:'c'}));btn(c-60,166,120,26,this.i<2?'GO ON':'SIGN UP',()=>{this.i<2?this.i++:go(Make)})},back(){go(Menu)}};
// ---- create a boxer
const CL=['blue','red','green','purple','gold','black','white','orange','maroon','navy','pale','silver','gray'];const cyc=(a,v,d)=>a[(a.indexOf(v)+d+a.length)%a.length];
const Make={enter(){this.c=this.c||{name:'KID MALLOY',look:0,sk:'tan',hair:'black',trunk:'blue',trim:'white',glove:'red'};this.re()},
 re(){const c=this.c;look(LOOKS[c.look].id,myPal(c)).then(l=>this.l=l)},
 draw(){studs();const c=cx(),q=this.c;text('YOUR BOXER',c,8,YEL,{a:'c',k:2});panel(c-152,32,116,166,{c:'#14122e'});G.g.save();G.g.beginPath();G.g.rect(c-151,33,114,164);G.g.clip();if(this.l)this.l.draw('stand',0,c-94,250,{});G.g.restore();
  const row=(l,v,y,f)=>btn(c-28,y,180,20,l+' '.repeat(Math.max(1,9-l.length))+'<'+v+'>',()=>f(1),{left:1,adj:f});const set=(k,a)=>d=>{q[k]=cyc(a,q[k],d);this.re()};
  btn(c-28,32,180,20,'NAME     '+q.name,()=>go(Name),{left:1});row('BUILD',q.look+1+' OF 4',56,d=>{q.look=(q.look+d+4)%4;const L=LOOKS[q.look];q.sk=L.sk;q.hair=L.hair;this.re()});
  row('SKIN',{pale:'1',fair:'2',olive:'3',tan:'4',brown:'5',dark:'6',deep:'7'}[q.sk],80,set('sk',Object.keys(palNames().SK)));row('HAIR',q.hair.toUpperCase(),104,set('hair',Object.keys(palNames().HR)));row('TRUNKS',q.trunk.toUpperCase(),128,set('trunk',CL));row('TRIM',q.trim.toUpperCase(),152,set('trim',CL));row('GLOVES',q.glove.toUpperCase(),176,set('glove',CL));
  btn(c-152,206,116,24,'BACK',()=>go(Menu));btn(c-28,206,180,24,'START CAREER',()=>{D.c=Object.assign({},q,{st:[3,3,3,3],rank:12,w:0,l:0,ko:0,money:0,sess:2,champ:0,def:0,beat:{},log:[],met:{}});save();sfx('great');go(Hub)},{c:'#284a30'})},first:0,back(){go(Menu)}};
const Name={enter(){this.n=Make.c.name},draw(){studs();const c=cx();text('NAME',c,10,YEL,{a:'c',k:2});panel(c-100,34,200,24,{c:'#14122e'});text(this.n+((now*2|0)%2?'_':' '),c,42,WH,{a:'c'});const A="ABCDEFGHIJKLMNOPQRSTUVWXYZ-.' ";for(let i=0;i<30;i++){const x=c-145+(i%10)*29,y=68+(i/10|0)*32;btn(x,y,26,28,A[i]===' '?'SP':A[i],()=>{if(this.n.length<16)this.n=(this.n+A[i]).replace(/^ /,'')})}btn(c-145,172,90,28,'ERASE',()=>{this.n=this.n.slice(0,-1)});btn(c-45,172,190,28,'DONE',()=>{Make.c.name=this.n.trim()||'KID MALLOY';go(Make)},{c:'#284a30'})},back(){go(Make)}};
addEventListener('keydown',e=>{if(cur!==Name)return;if(/^[a-zA-Z.\-' ]$/.test(e.key)){IN.menu.length=0;if(Name.n.length<16)Name.n=(Name.n+e.key.toUpperCase()).replace(/^ /,'')}else if(e.key==='Backspace'){IN.menu.length=0;Name.n=Name.n.slice(0,-1)}});
// ---- the gym between fights
const foeNow=()=>{const C=D.c;return C.champ?FOES[C.nextDef??11]:FOES[12-C.rank]};
const Hub={enter(){music('menu');crowd(0);const C=D.c;look(LOOKS[C.look].id,myPal(C)).then(l=>this.l=l);this.foe=foeNow();load(this.foe.id);crew()},
 draw(){const C=D.c,c=cx(),f=this.foe;bg('gym',0,.15);if(this.l){this.l.draw('stand',0,c-106,268,{cut:240})}
  panel(c-152,6,304,26);text(C.name,c-146,11,YEL);text(`WON ${C.w}  LOST ${C.l}  KO ${C.ko}`,c-146,21,GR);text('$'+C.money.toLocaleString('en-US'),c+146,11,GRN,{a:'r'});text(C.champ?'CHAMPION':'RANK '+(C.rank>11?'NONE':C.rank),c+146,21,WH,{a:'r'});
  panel(c-56,38,208,62,{c:'#14122e'});['POWER','STAMINA','SPEED','DEFENSE'].forEach((n,i)=>{text(n,c-50,44+i*14,GR);bar(c+14,45+i*14,130,7,C.st[i]/10,'red')});
  panel(c-56,106,208,36,{c:'#301420',hi:'#904050'});text(C.champ?'TITLE DEFENSE':f.champ?'TITLE FIGHT':'NEXT: NO. '+(12-FOES.indexOf(f)-1||1)+(FOES.indexOf(f)<11?'':''),c-50,111,RED);text(f.name,c-50,121,WH);text(`PURSE $${f.purse.toLocaleString('en-US')}`,c-50,131,GRN);
  btn(c-56,148,208,24,'FIGHT',()=>go(Tape),{c:'#5a1822'});btn(c-56,178,100,24,C.sess>0?`TRAIN (${C.sess})`:'TRAIN',()=>go(Train));btn(c+52,178,100,24,'LADDER',()=>go(Ladder));btn(c-56,208,100,24,'OPTIONS',()=>{Opt.from=Hub;go(Opt)});btn(c+52,208,100,24,'MENU',()=>go(Menu))},first:0,back(){go(Menu)}};
const Ladder={draw(){studs();const c=cx(),C=D.c;text('THE LADDER',c,6,YEL,{a:'c',k:2});FOES.slice().reverse().forEach((f,i)=>{const k=11-i,y=28+i*15,me=!C.champ&&C.rank===i,b=C.beat[f.id];panel(c-152,y,304,13,{c:me?'#5a1822':'#14122e'});text(i?String(i).padStart(2):'CH',c-147,y+3,i?GR:YEL);text(f.name,c-122,y+3,b?GR:WH);text(b?'BEATEN':me?'NEXT':`${f.w}-${f.l}`,c+147,y+3,b?GRN:me?YEL:GR,{a:'r'})});btn(c-60,214,120,20,'BACK',()=>go(Hub))},back(){go(Hub)}};
// ---- training
const Train={enter(){music('menu')},draw(){const c=cx(),C=D.c;bg('gym',0,.5);text('TRAINING',c,8,YEL,{a:'c',k:2});const cost=this.cost();text(C.sess>0?`${C.sess} SESSION${C.sess>1?'S':''} BEFORE THE FIGHT`:`EXTRA SESSION COSTS $${cost.toLocaleString('en-US')}`,c,30,C.sess>0?GRN:RED,{a:'c'});
  DRILLS.forEach((d,i)=>{const y=44+i*34;btn(c-152,y,304,30,[d.n+' - '+d.s,'LEVEL '+C.st[i].toFixed(1)],()=>{if(C.st[i]>=10)return;if(C.sess<=0){if(C.money<cost)return sfx('no');C.money-=cost;C.bought=(C.bought||0)+1;sfx('cash')}else C.sess--;save();Drill.d=d;go(Drill)},{left:1,off:C.st[i]>=10||C.sess<=0&&C.money<cost})});
  btn(c-152,186,146,26,'REST',()=>go(Hub));btn(c+6,186,146,26,'BACK TO GYM',()=>go(Hub));text('REST: GO HOME. THAT IS TRAINING TOO.',c,222,GR,{a:'c'})},cost(){const C=D.c;return Math.round((150+foeNow().purse*.25)*(1+(C.bought||0)*.8)/50)*50},back(){go(Hub)}};
const Drill={enter(){music('train');const C=D.c;look(LOOKS[C.look].id,myPal(C)).then(l=>this.l=l);this.t=-1.6;this.n=0;this.sc=0;this.mk=null;this.hitT=9;this.fin=false;this.sw=0;this.q=0;this.x=0;this.dir=1;this.new()},
 new(){this.x=0;this.zone=.30+Math.random()*.42;this.zw=.17-.012*this.n},
 key(m){if(this.fin)return false;if(m==='pause')return false;if(['ok','up','down','left','right','back'].includes(m))this.hit();return true},tap(){if(!this.fin)this.hit()},
 hit(){if(this.t<0||this.hitT<.28)return;const e=Math.abs(this.x-this.zone);const g=e<this.zw*.28?2:e<this.zw?1:0;this.grade(g)},
 grade(g){this.sc+=g;this.mk=['MISSED','GOOD','PERFECT'][g];this.mg=g;this.hitT=0;this.n++;sfx(g?['hit','big'][g-1]:'whoosh',g?.8:.5);if(g===2)V.S.shake=3;this.sw=g?1:.3;if(this.n>=8){this.fin=true;this.done()}else this.new()},
 done(){const C=D.c,i=this.d.id,g=.35+this.sc*.052;this.g=Math.min(10-C.st[i],g*(1-.045*Math.max(0,C.st[i]-4)));C.st[i]=Math.min(10,+(C.st[i]+this.g).toFixed(2));save();setTimeout(()=>sfx(this.sc>10?'great':'good'),500)},
 step(dt){this.t+=dt;this.hitT+=dt;this.sw*=Math.exp(-dt*2.2);V.tick(dt);if(this.fin||this.t<0)return;for(const k of pads(false)[0].all||[])this.hit();if(this.hitT<.35)return;const sp=[.86,.78,1.12,.95][this.d.id]*(1+this.n*.06);this.x+=sp*dt;if(this.x>1)this.grade(0)},
 draw(){const c=cx(),d=this.d,g=G.g,i=d.id;
  if(i===1){R(0,0,G.W,240,'#f0a060');for(let k=0;k<7;k++)R(0,k*16,G.W,16,['#2a2858','#443468','#6c4070','#a05070','#d07060','#f09858','#ffc070'][k]);R(c+70,74,24,24,'#fff0b0');R(c+66,78,32,16,'#fff0b0');const s=now*30;for(let k=-1;k<9;k++){const x=((k*70-s*.4)%560+560)%560-60;R(x,82+(k*37%20),52,60,'#3a2848');for(let w=0;w<6;w++)R(x+6+(w%3)*15,90+(k*37%20)+(w/3|0)*16,6,7,(k+w)%3?'#5c4060':'#ffd070')}R(0,136,G.W,104,'#50444c');R(0,136,G.W,3,'#8c7c80');for(let k=0;k<9;k++)R(((k*80-s*2)%640+640)%640-60,176,40,4,'#b0a080')}
  else{const p=pic('gym');bg('gym',i===0?-180+(p.naturalWidth?0:0):40,0)}
  const px=c-60;let a='idle',k=(now*(i===1?14:8)|0)%8;if(this.hitT<.36&&!this.fin||this.hitT<.36){const f=this.hitT/.36;if(i===0){a=this.n%2?'crossb':'hookb';k=f*10|0}else if(i===2){a=this.n%2?'jabh':'crossh';k=f*8|0}else if(i===3){a='duck';k=f<.15?0:f<.8?2:0}}
  if(i===0){const w=this.sw*Math.sin(this.hitT*9)*16,bx=c+54;this.bag(bx,w)}
  if(i===2){const w=this.sw*Math.sin(this.hitT*26)*12,bx=c+44;R(bx-26,20,60,5,'#6a4a30');R(bx+2,25,2,8,'#888');for(let y=0;y<26;y++){const r=Math.sqrt(1-((y-15)/14)**2)*10||0,o=w*y/26;R(bx+3-r+o,33+y,r*2,1,'#8c2c28');R(bx+3-r*.5+o,33+y,r*.5,1,'#d86858')}}
  if(i===3){const y=70+(this.x*0);R(0,64,G.W,2,'#e8d8a0');R(0,66,G.W,1,'#6a5a30');const rx=c+130-this.x*150;if(this.t>0&&!this.fin){R(rx,40,10,24,'#c03030');R(rx+2,42,3,20,'#ff8070')}}
  if(this.l)this.l.draw(a,k,px,FLOOR0+(i===1?Math.abs(Math.sin(now*9))*-4:0),{cut:204});
  text(d.n,c,8,YEL,{a:'c',k:2,line:'#180818'});text(this.t<1.2?d.t:this.fin?'':'PRESS WHEN THE MARK IS IN THE GREEN',c,28,WH,{a:'c',line:'#180818'});
  panel(c-152,204,304,32);if(this.fin){text(`${d.s} UP ${this.g.toFixed(1)}`,c-140,211,GRN);text(`NOW ${D.c.st[i].toFixed(1)} OF 10`,c-140,222,WH);btn(c+40,208,106,24,'DONE',()=>go(D.c.sess>0?Train:Hub))}
  else{const x0=c-140,w=280;R(x0,212,w,10,'#0a0816');R(x0+(this.zone-this.zw)*w,212,this.zw*2*w,10,'#208838');R(x0+(this.zone-this.zw*.28)*w,212,this.zw*.56*w,10,'#a0ff90');R(x0+this.x*w-1,209,3,16,'#fff');for(let q=0;q<8;q++)R(x0+q*12,226,8,5,q<this.n?'#ffe060':'#383860')}
  if(this.mk&&this.hitT<.6)text(this.mk+(this.mg===2?'!':''),c,56-this.hitT*14,[RED,WH,YEL][this.mg],{a:'c',k:2,line:'#180818'})},
 bag(x,w){for(let y=0;y<112;y++){const o=w*(y+30)/112;for(const[a,b,c]of[[-17,34,'#5c2c1c'],[-14,16,'#a4583a'],[-11,6,'#d08860']])if(y>1&&y<110)R(x+a+o,40+y,b,1,(y===12||y===98)?'#3a1a10':c)}for(let y=0;y<40;y+=2)R(x+w*y/112,y,2,1,'#9898b0')},back(){}};
// ---- tale of the tape
let M=null; // the match being set up or fought
const topAt=(L,y)=>y-L.j.f[L.j.a.idle[0]][3];
const Tape={async enter(){music('menu');this.a=this.b=null;const C=D.c,f=foeNow();if(!this.m)M={mode:'career',foe:f,rounds:f.rounds,me:{name:C.name,st:C.st.slice(),w:C.w,l:C.l,look:LOOKS[C.look].id,pal:myPal(C),word:LOOKS[C.look].she?last(C.name):null}};else M=this.m;this.m=null;const q=M;await crew();q.la=await look(q.me.look,q.me.pal);q.lb=await look(q.foe.id,q.foePal);forget([q.me.look,q.foe.id]);if(q===M){this.a=q.la;this.b=q.lb}},
 draw(){studs();const c=cx(),m=M;if(!m)return;const box=(x)=>{R(x+3,13,99,107,'#0e0c24');R(x,10,100,108,'#05040c');R(x+1,11,98,106,'#1c1a44')};box(c-152);box(c+52);const g=G.g;g.save();g.beginPath();g.rect(c-151,11,98,106);g.rect(c+53,11,98,106);g.clip();if(this.a)this.a.draw('idle',(now*6|0)%8,c-122,topAt(this.a,14),{cut:117});if(this.b)this.b.draw('idle',(now*6+4|0)%8,c+122,topAt(this.b,14),{cut:117});g.restore();
  const cr=M.mode==='career',row=(l,a,b,y)=>{text(l,c,y,WH,{a:'c'});text(a,c-24,y+10,YEL,{a:'c'});text(b,c+24,y+10,YEL,{a:'c'})};
  row('RANK',cr?(D.c.champ?'CH':D.c.rank>11?'--':D.c.rank):'--',m.foe.champ?'CH':12-FOES.indexOf(m.foe)-1,14);row('WON',m.me.w,m.foe.w,40);row('LOST',m.me.l,m.foe.l,66);if(cr){text('PURSE',c,92,WH,{a:'c'});text('$'+m.foe.purse.toLocaleString('en-US'),c,102,GRN,{a:'c'})}
  const nm2=n=>n.length>16?n.slice(0,16):n;text(nm2(m.me.name),c-152,124,YEL);text(nm2(m.foe.name),c+152,124,WH,{a:'r'});text('VS',c,124,RED,{a:'c'});text(`"${m.foe.nick}"`.toUpperCase(),c+152,134,GR,{a:'r'});text(`OVER ${m.rounds} ROUNDS`,c-152,134,GR);
  ['POWER','STAMINA','SPEED','DEFENSE'].forEach((n,i)=>{const y=147+i*14;text(n,c,y,WH,{a:'c'});bar(c-152,y,112,7,m.me.st[i]/10,'red');bar(c+40,y,112,7,m.foe.st[i]/10,'red')});
  btn(c-152,207,96,24,'BACK',()=>go(M.mode==='career'?Hub:Pick));btn(c-46,207,198,24,this.b?'TO THE RING':'GETTING READY',()=>{if(this.b)go(M.mode==='career'?Pre:FightS)},{c:'#5a1822',off:!this.b})},first:1,back(){go(M.mode==='career'?Hub:Pick)}};
function bustBox(L,name,lines,c0,o={}){const c=cx();panel(c-152,38,116,104,{c:'#14122e'});G.g.save();G.g.beginPath();G.g.rect(c-151,39,114,102);G.g.clip();if(L)L.draw(o.a||'bust',0,c-150,42,{});G.g.restore();text(name,c-28,42,YEL);let y=58;for(const l of lines){for(const t of wrap(l,22)){text(t,c-28,y,c0||WH);y+=12}y+=4}}
const Pre={enter(){this.t=0;const m=M.foe;sfx('move')},draw(){const f=M.foe;bg(f.hall+'0',0,.5);text(f.name,cx(),12,WH,{a:'c',line:'#180818'});text(f.home.toUpperCase(),cx(),24,GR,{a:'c'});bustBox(M.lb,'"'+f.nick.toUpperCase()+'"',[f.pre]);const met=D.c.met[f.id];if(met){panel(cx()-152,150,304,42);text('DOT:',cx()-146,155,YEL);wrap(f.tip+' '+f.punish,36).slice(0,3).forEach((t,i)=>text(t,cx()-146,155+(i+1)*11-(0),WH))}
  btn(cx()-90,204,180,26,'RING THE BELL',()=>go(FightS),{c:'#5a1822',off:f.pre==='...'&&this.t<2})},step(dt){this.t+=dt},back(){go(Hub)}};
// ---- exhibition and two players
const Pick={enter(){music('menu');this.a=this.a||0;this.b=this.b??0;this.r=this.r||3;this.re()},re(){look(LOOKS[this.a].id).then(l=>this.la=l);const id=FOES[this.b].id;look(id).then(l=>{if(FOES[this.b].id===id)this.lb=l})},
 draw(){studs();const c=cx();text(this.two?'TWO PLAYERS':'EXHIBITION',c,8,YEL,{a:'c',k:2});for(const[x,L,s]of[[c-152,this.la,0],[c+22,this.lb,1]]){panel(x,30,130,96,{c:'#14122e'});G.g.save();G.g.beginPath();G.g.rect(x+1,31,128,94);G.g.clip();if(L)L.draw('idle',((now*7|0)+s*4)%8,s?x+84:x+46,topAt(L,36),{cut:125});G.g.restore()}
  btn(c-152,132,130,22,'<BOXER '+(this.a+1)+'>',()=>{this.a=(this.a+1)%4;this.re()},{adj:d=>{this.a=(this.a+d+4)%4;this.re()}});btn(c+22,132,130,22,'<'+last(FOES[this.b].name)+'>',()=>0,{adj:d=>{this.b=(this.b+d+12)%12;this.re()}});btn(c-152,160,130,22,'<'+this.r+' ROUNDS>',()=>0,{adj:d=>{this.r=cyc([1,3,6,9,12],this.r,d)}});
  const need=this.two&&IN.pads<1;if(this.two)text(need?'':IN.pads<2?'P1 KEYS':'P1 PAD 1',c+87,163,GR,{a:'c'}),text(need?'CONNECT A PAD':IN.pads<2?'P2 PAD':'P2 PAD 2',c+87,173,need?RED:GR,{a:'c'});else text('EVEN STATS',c+87,167,GR,{a:'c'});
  btn(c-152,204,96,26,'BACK',()=>go(Menu));btn(c-46,204,198,26,'FIGHT',()=>{const f=FOES[this.b],s=this.two?6:Math.min(9,4+this.b*.45);const F=this.two?Object.assign({},f,{st:[6,6,6,6]}):f;Tape.m={mode:this.two?'two':'ex',foe:F,rounds:this.r,me:{name:C1(this.a),st:[s,s,s,s],w:0,l:0,look:LOOKS[this.a].id,word:null}};go(Tape)},{c:'#5a1822',off:need})},first:4,back(){go(Menu)}};
const C1=i=>['KID MALLOY','DUTCH REEVES','CAL HOLLIS','ROSA BANKS'][i];
// ---- options and pause
const Opt={draw(){studs();const c=cx(),o=D.opt;text('OPTIONS',c,8,YEL,{a:'c',k:2});const row=(l,v,i,f)=>btn(c-130,32+i*25,260,21,l.padEnd(16)+v,()=>{f(1);save()},{left:1,adj:d=>{f(d);save()}});
  row('DIFFICULTY',TUNE.diff[o.diff].n,0,d=>o.diff=(o.diff+d+3)%3);row('MUSIC',Math.round(o.music*10),1,d=>{o.music=cap(+(o.music+d*.1).toFixed(1),0,1);VOL.music=o.music;vol()});row('SOUND',Math.round(o.fx*10),2,d=>{o.fx=cap(+(o.fx+d*.1).toFixed(1),0,1);VOL.fx=o.fx;vol()});row('SCREEN SHAKE',o.shake?'ON':'OFF',3,()=>o.shake=!o.shake);row('SCAN LINES',o.scan?'ON':'OFF',4,()=>o.scan=!o.scan);row('POINT THE WAY',o.hints?'ON':'OFF',5,()=>o.hints=!o.hints);
  btn(c-130,184,126,20,'CONTROLS',()=>go(Ctl));btn(c+4,184,126,20,this.sure?'REALLY ERASE?':'ERASE CAREER',()=>{if(this.sure){D.c=null;save();this.sure=0;this.from=Menu}else this.sure=1},{off:!D.c||this.from===Pause});btn(c-60,212,120,22,'BACK',()=>{this.sure=0;go(this.from)})},back(){this.sure=0;go(this.from)}};
const Ctl={draw(){studs();const c=cx(),k=IN.kind;text('CONTROLS',c,8,YEL,{a:'c',k:2});const L=[['MOVE IN, OUT, ROUND',nm('move')],['JAB (LEFT)',nm('jab')],['STRAIGHT (RIGHT)',nm('cross')],['HOOK (LEFT)',nm('hook')],['UPPERCUT (RIGHT)',nm('upper')],['PUNCH THE BODY',k==='touch'?nm('low'):'HOLD '+nm('low')],['GUARD','HOLD '+nm('guard')],['GUARD THE BODY',k==='touch'?'BODY + GUARD':nm('low')+'+'+nm('guard')],['DUCK','GUARD + DOWN'],['LEAN BACK','GUARD + AWAY']];L.forEach((l,i)=>{panel(c-156,30+i*17,312,15,{c:'#14122e'});text(l[0],c-151,34+i*17,WH);text(l[1],c+151,34+i*17,YEL,{a:'r'})});btn(c-60,210,120,22,'BACK',()=>go(Opt))},back(){go(Opt)}};
const Pause={draw(){FightS.paint();G.g.fillStyle='rgba(6,5,16,.66)';G.g.fillRect(0,0,G.W,240);const c=cx();text('PAUSED',c,40,WH,{a:'c',k:2,line:'#180818'});btn(c-80,70,160,26,'KEEP FIGHTING',()=>FightS.resume());btn(c-80,102,160,26,'CONTROLS',()=>{Opt.from=Pause;go(Ctl)});btn(c-80,134,160,26,'OPTIONS',()=>{Opt.from=Pause;go(Opt)});btn(c-80,166,160,26,M.mode==='career'?'THROW THE TOWEL':'QUIT',()=>{crowd(0);if(M.mode==='career'){M.F.end(1,'TKO');FightS.resume()}else go(Menu)})},back(){FightS.resume()}};
// ================= the fight
let F,BR,faces,LKS;
const FightS={fight:1,enter(){const m=M;for(const n of[0,1])pic(m.foe.hall+n);this.keep=null;
  F=m.F=new Fight({a:{name:m.me.name,st:m.me.st},b:{name:m.foe.name,st:m.foe.st,cpu:m.mode!=='two'},rounds:m.rounds,diff:m.mode==='career'||m.mode==='ex'?D.opt.diff:1,noTime:m.mode==='practice',noDown:m.mode==='practice'});F.f[0].word=m.me.word||(m.mode!=='career'?last(m.me.name):null);if(m.mode==='two')F.f[1].word=last(m.foe.name);
  if(m.mode==='career'&&!m.me.word)F.f[0].word=last(m.me.name);
  BR=m.mode==='two'||m.mode==='practice'?null:new Brain(F,1,m.foe.id,FOES.indexOf(m.foe));if(m.mode==='career'&&!D.c.met[m.foe.id]){D.c.met[m.foe.id]=1}
  LKS=[m.la,m.lb];V.S.drop=Math.max(0,...LKS.map(l=>-l.j.f[l.j.a.idle[0]][3]-236));LKS.forEach(l=>l.paint([0,0,0]));V.reset();faces=[null,null];this.st='intro';this.t=0;this.idleP=0;this.missed=0;this.tipT=0;this.hud=[1,1];this.slow=0;touch.reset();music('');crowd(.35);if(D.opt.shake!==undefined)V.S.fxOn=true;this.lesson=m.mode==='practice'?Lesson(F):null;if(this.lesson){F.startRound();this.st='fight'}},
 resume(){cur=this;document.body.dataset.s='fight';items=[];touch.reset();if(this.st==='fight')crowd(.35)},
 key(m){if(m==='pause'){sfx('move');cur=Pause;items=[];sel=0;idle=0;document.body.dataset.s='menu'}else if(this.st==='over'&&this.t>1.2&&m==='ok')this.leave();return true},
 tap(){if(this.st==='over'&&this.t>1.2)this.leave();if(F.phase==='down')this.mash(F.who)},
 mash(i){F.mash(i);sfx('step',.4)},
 leave(){if(M.mode==='practice')return go(Menu);go(Result)},
 step(dt){V.tick(dt);this.t+=dt;
  const[a,b]=pads(M.mode==='two');
  if(this.st==='intro'){if(this.t>.5&&!this.r1){this.r1=1;sfx('v_round',.9)}if(this.t>1.05&&this.r1===1){this.r1=2;sfx('n'+F.round,.9)}if(this.t>2.4){this.r1=0;this.st='fight';this.t=0;F.startRound();sfx('v_box',.8);if(F.round===1)V.say(call('bell'))}V.S.cheer=.5;return}
  if(this.st==='over'){for(const f of F.f)f.t+=dt;if(F.phase==='over'&&this.t>5.2)this.leave();return}
  F.ctl[0]=Object.assign(F.ctl[0],{mx:a.mx,my:a.my,guard:a.guard,low:a.low,duck:a.duck,back:a.back,hold:a.hold});if(a.punch)F.ctl[0].punch=a.punch;
  if(M.mode==='two'){Object.assign(F.ctl[1],{mx:b.mx,my:b.my,guard:b.guard,low:b.low,duck:b.duck,back:b.back,hold:b.hold});if(b.punch)F.ctl[1].punch=b.punch}
  if(F.phase==='down'){if(!F.up&&F.stage==='count'){V.S.cheer=0;crowd(.05)}const n=F.who?b.taps:a.taps;for(let i=0;i<n;i++)this.mash(F.who)}
  if(BR)BR.step(dt);if(this.lesson)this.lesson.step(dt,a);
  if(F.stop>0){F.stop-=dt;return this.events()}
  if(this.slow>0){this.slow-=dt;dt*=.35}
  this.idleP+=dt;if(a.punch)this.idleP=0;
  F.step(dt);this.events();
  if(F.phase==='fight'){this.tipT-=dt;if(D.opt.hints&&!this.lesson&&this.idleP>10&&this.tipT<0){this.tipT=9;V.say(F.dist()>1.4?`STEP IN WITH ${nm('move')}. PRESS ${nm('jab')} TO JAB.`:M.mode==='two'?`PRESS ${nm('jab')} TO JAB.`:'DOT: '+M.foe.tip,YEL,5)}
   if(F.quiet>14){F.quiet=0;V.say(call('quiet'))}crowd(.30+V.S.cheer*.4)}
 },
 events(){for(const e of F.ev){if(BR)BR.on(e);if(this.lesson)this.lesson.on(e);const f=e.i!==undefined?F.f[e.i]:null;
  switch(e.k){
  case'swing':if(e.big||e.p!=='jab')sfx('whoosh',.45,e.big?.75:1);break;
  case'hit':{sfx(e.heavy?'big':e.l==='b'?'body':e.p==='jab'?'jab':'hit',e.heavy?1:.85,.94+Math.random()*.12);V.hitFx(F,e);if(!D.opt.shake)V.S.shake=0;if(e.tag&&(e.heavy||e.wasTell))V.pop(e.tag+'!',e.i,YEL,F);if(e.heavy){sfx('ooh',.5);rumble(e.i===0?0:M.mode==='two'?1:0,e.i===0?.9:.35,160);if(Math.random()<.45)V.say(e.wasTell||e.tag?call('walk',f):Math.random()<.5?call('clean'):call('cheap'))}else rumble(0,e.i===0?.4:.12,60);
   if(e.wasTell&&e.i===1&&M.mode==='career')D.c.log.includes(M.foe.id)||D.c.log.push(M.foe.id);
   if(e.l==='b'&&F.f[1-e.i].stats.la%9===8&&F.f[e.i].body>F.f[e.i].head)V.say(call('bodyw',F.f[1-e.i]));break}
  case'block':sfx('block',e.soft?.4:.7);V.S.shake=Math.max(V.S.shake,e.big&&D.opt.shake?2.5:0);break;
  case'miss':sfx('whoosh',.3,1.2);if(e.dodge)V.pop(e.i?'SLIPPED':'MISSED',1-e.i,BLU,F);break;
  case'tell':sfx('tell',.5);if(e.n==='breath')setTimeout(()=>{V.puff(F,e.i);sfx('puff',.5)},420);if(e.n==='plant'){V.S.shake=D.opt.shake?4:0;sfx('down',.35)}if(M.mode==='career'&&FOES.indexOf(M.foe)<2&&!D.c.log.includes(M.foe.id)&&e.i===1)V.pop('!',1,YEL,F);break;
  case'daze':V.say(call('hurt',f));sfx('cheer',.7);V.S.cheer=1;V.pop('HURT!',e.i,RED,F);break;
  case'second':V.pop('SECOND WIND!',e.i,BLU,F);sfx('cheer',.6);break;
  case'change':V.pop('NEW STYLE!',e.i,BLU,F);break;
  case'down':sfx('big');sfx('v_down',.9);setTimeout(()=>sfx('down'),650);sfx('cheer');this.slow=.5;V.S.cheer=1;V.say(call('down',f));rumble(0,1,350);break;
  case'eight':sfx('bell',.4);V.say('A standing eight count!',YEL);this.repaint();break;
  case'count':sfx('n'+e.n,1);break;
  case'rise':sfx('good');this.upWho=f;break;
  case'box':sfx('v_box',.9);if(this.upWho){V.say(call('up',this.upWho));this.upWho=null}this.repaint();break;
  case'bell':if(!e.start){sfx('bell');V.say(call('round'));setTimeout(()=>sfx('bell',.7),260)}else sfx('bell');break;
  case'over':this.st='over';this.t=0;if(e.how!=='DECISION'){sfx(e.how==='KO'?'v_ko':'v_tko');sfx('cheer');sfx('bell');V.S.cheer=1;V.say(call('over'))}else V.say(call('cards'));this.repaint();break}}
  F.ev.length=0;if(F.phase==='rest'&&this.st==='fight'){this.st='rest';this.repaint();setTimeout(()=>{if(cur===FightS)go(Corner)},1100)}},
 repaint(){LKS.forEach((l,i)=>l.paint(hurtOf(F.f[i])))},
 hudFace(i){const f=F.f[i],h=hurtOf(f),k=h.join();if(!faces[i]||faces[i].k!==k){const L=LKS[i],P=palette(L.p,h),j=L.j,s=j.a.stand[0],q=j.f[s];const ch=q[1];faces[i]={k,face:L.small('face',0,P,[j.f[j.a.face[0]][0]/2-15,0,30,32]),torso:L.small('stand',0,P,[-q[2]-17,Math.max(0,-q[3]-166),34,32])}}return faces[i]},
 paint(){const g=G.g,sh=V.S.shake;const dx=sh?(Math.random()-.5)*sh*2|0:0,dy=sh?(Math.random()-.5)*sh*2|0:0;g.save();g.translate(dx,dy);const hall=M.foe.hall;
  if((F.phase==='down'&&F.stage==='count')||(F.phase==='over'&&F.over.how!=='DECISION'&&F.who!==undefined&&F.f[F.who].act==='down')){V.floor(F,hall,LKS,Ref);}
  else{V.ring(F,hall);if(F.phase==='eight'&&Ref){const s=F.who?-1:1,x=cx()+s*46;const o=F.f[F.who];LKS[F.who].draw('daze',(o.t*6|0)%8,cx()-s*36,V.FLOOR+V.S.drop,{cut:204});Ref.draw('eight',(F.pt*1.6|0)%2,x,V.FLOOR-18,{cut:204})}else V.boxers(F,LKS);V.fx()}
  g.restore();if(!(F.phase==='down'&&F.stage==='count'))this.top();
  const c=cx();
  if(this.st==='intro'){text('ROUND '+F.round,c,86,'#ff5040',{a:'c',k:4,line:'#200408',hi:'#ffd060',sh:null});if(F.round===1&&this.t>1)text(M.mode==='career'?'DOT: '+wrap(DOT.first,30)[0]:'',c,300,WH,{a:'c'})}
  if(F.phase==='fight'&&this.t<.9&&this.st==='fight'&&F.time<1)text('BOX!',c,86,WH,{a:'c',k:4,line:'#200408',sh:null});
  if(F.phase==='down'&&F.stage==='count'){if(F.count>0){const p=F.pt%1;text(F.count,c,46,F.count>7?'#ff5040':'#fff',{a:'c',k:p<.12?6:5,line:'#200408',sh:null})}
   const me=F.who===0||M.mode==='two';if(me&&!F.up){const o=F.f[F.who];panel(c-104,206,208,30);text('GET UP!',c,210,(now*6|0)%2?YEL:WH,{a:'c'});bar(c-94,221,188,9,o.meter,'gold');text(IN.kind==='touch'?'TAP FAST!':'PRESS PUNCHES FAST!',c,196,WH,{a:'c',line:'#180818'})}}
  if(F.phase==='eight'){text(F.pt<.9?'STANDING EIGHT COUNT':F.count||'',F.pt<.9?c:c+(F.who?-1:1)*112,F.pt<.9?70:92,YEL,{a:'c',k:F.pt<.9?1:4,line:'#200408',sh:null})}
  if(this.st==='over'&&F.over.how!=='DECISION')text(F.over.how==='KO'?'KNOCKOUT!':'STOPPED!',c,66,'#ff5040',{a:'c',k:3,line:'#200408',hi:'#ffd060',sh:null});
  if(V.S.capT>0&&V.S.cap){const l=wrap(V.S.cap.toUpperCase(),Math.min(48,(G.W-(document.body.dataset.kind==='touch'&&G.W>400?190:16))/8|0)),h=l.length*10+4,y=(F.phase==='down'&&F.stage==='count'?60:200)-h;const w=Math.max(...l.map(t=>t.length))*8+10;g.fillStyle='rgba(8,6,20,.78)';g.fillRect(c-w/2|0,y,w,h);l.forEach((t,i)=>text(t,c,y+3+i*10,V.S.capC,{a:'c'}))}
  if(this.lesson)this.lesson.draw()},
 top(){const c=cx(),g=G.g,[a,b]=F.f,floor=F.phase==='down'&&F.stage==='count'||F.phase==='over';
  const plate=(x,n,col,al)=>{panel(x,6,124,14,{c:col[0],hi:col[1],lo:col[2]});text(n.slice(0,15),al?x+(n.length>14?122:119):x+5,10,'#fff',{a:al?'r':0})};plate(c-156,a.name,['#1c50a0','#70a8ff','#0c2050'],0);plate(c+32,b.name,['#a02828','#ff8878','#500c10'],1);
  panel(c-28,4,56,50,{c:'#4858b8',hi:'#a0b0ff',lo:'#1c2460'});R(c-24,8,48,42,'#6878d8');g.fillStyle='#8898f0';g.fillRect(c-22,10,44,38);for(const f of F.f){const x=c+f.p[0]/3*22,y=29-f.p[1]/3*19;R(x-3,y-3,7,7,'#101028');R(x-2,y-2,5,5,f.i?'#ff4838':'#40a0ff');R(x-1,y-2,2,2,'#fff')}
  const s=Math.max(0,TUNE.clock-F.time/TUNE.roundSecs*TUNE.clock)|0;g.fillStyle='rgba(8,6,20,.72)';g.fillRect(c-88,20,60,24);g.fillRect(c+28,20,60,24);text('TIME',c-60,24,RED,{a:'c'});text(F.noTime?'--':`${s/60|0}:${String(s%60).padStart(2,'0')}`,c-60,34,WH,{a:'c'});text('ROUND',c+60,24,RED,{a:'c'});text(`${F.round}/${F.rounds}`,c+60,34,WH,{a:'c'});
  if(floor)return;
  panel(c-158,204,316,35,{c:'#48486c',hi:'#8c8cb8',lo:'#1c1c34'});for(const f of F.f){const s=f.i,H=this.hudFace(s),x=s?c+3:c-155;const tx=s?x+118:x,fx=s?x:x+120;this.hud[s]+=(f.en/100-this.hud[s])*.25;
   R(tx,206,36,31,'#10102c');R(fx,206,32,31,'#10102c');g.save();g.beginPath();g.rect(tx,206,36,31);g.rect(fx,206,32,31);g.clip();g.drawImage(H.torso,tx+1,206);g.drawImage(H.face,fx+1,206);g.restore();
   const bx=s?x+37:x+40,w=76;text('ENERGY',bx+w/2,207,WH,{a:'c'});bar(bx,217,w,7,this.hud[s],f.en<25&&(now*8|0)%2?'gold':'red');R(bx+w*f.cap/100,217,1,7,'#fff');bar(bx,229,w,5,f.wind/100,f.wind<20?'gray':'blue')}},
 draw(){this.paint()}};
// ---- the corner between rounds
const Corner={enter(){this.did=null;crowd(.18);touch.reset();const[a,b]=F.f,t=F.totals();let l;if(F.round===F.rounds-1&&t[0]<t[1]-2)l=DOT.ko;else if(a.rdowns)l=DOT.down;else if(b.cap<55&&a.wcap<65)l=DOT.hurt2;else if(b.cap<50)l=DOT.hurt;else if(a.wcap<62)l=DOT.tired;else if(a.body>a.head&&a.body>16)l=DOT.body;else if(a.head>30)l=DOT.head;else if(M.foe.habit&&M.mode==='career'&&!D.c.log.includes(M.foe.id))l=DOT.habit;else l=t[0]>t[1]?DOT.ahead:t[0]<t[1]?DOT.behind:Math.random()<.5?DOT.even:DOT.start[Math.random()*2|0];this.l=l;sfx('step')},
 draw(){const c=cx(),[a,b]=F.f;bg(M.foe.hall+'0',90,.55);text('END OF ROUND '+F.round,c,8,WH,{a:'c',line:'#180818'});if(M.mode==='two'){text('EVEN CORNERS, CLEAN TOWELS.',c,60,GR,{a:'c'})}else{panel(c-156,22,312,96,{c:'#1c1a3c'});G.g.save();G.g.beginPath();G.g.rect(c-155,23,104,94);G.g.clip();if(Dot)Dot.draw(this.did==='tip'?'dot3':(now*2|0)%5<2&&this.t<3?'dot2':'dot',0,c-158,24,{});G.g.restore();text('DOT PURCELL',c-46,28,YEL);const L=this.did==='tip'?M.foe.tip+' '+M.foe.punish:this.did==='ice'?'Hold still. That eye wants to shut.':this.did==='water'?'Small sips. Breathe through your nose.':this.l;wrap(L,24).forEach((t,i)=>text(t,c-46,42+i*12,WH))}
  this.card(c,124);
  if(M.mode!=='two'&&!this.did){[['ICE','+ENERGY','ice'],['WATER','+WIND','water'],['ADVICE','HIS HABIT','tip']].forEach(([n,s,k],i)=>btn(c-156+i*106,172,100,30,[n,s],()=>{this.did=k;this.t=0;if(k==='ice'){a.cap=Math.min(100,a.cap+9);a.head*=.7}if(k==='water'){a.wcap=Math.min(100,a.wcap+16);a.body*=.8}if(k==='tip'){a.cap=Math.min(100,a.cap+3)}sfx('good');sel=0}))}
  else btn(c-156,176,312,26,'ROUND '+(F.round+1),()=>{F.next();F.phase='pre';F.time=0;FightS.st='intro';FightS.t=0;FightS.r1=0;FightS.repaint();cur=FightS;items=[];document.body.dataset.s='fight';touch.reset();V.reset();for(const f of F.f){f.p=[f.i?1.15:-1.15,0];f.act='idle'}},{c:'#5a1822'});
  for(const f of F.f){const x=f.i?c+4:c-156;text('ENERGY',x,210,GR);bar(x+54,210,98,7,f.cap/100,'red');text('WIND',x,224,GR);bar(x+54,224,98,6,f.wcap/100,'blue')}},
 step(dt){this.t=(this.t||0)+dt},key(m){if(m==='pause'||m==='back')return true},
 card(c,y){const n=F.rounds,w=Math.min(18,Math.floor(200/n));panel(c-156,y,312,42,{c:'#48486c',hi:'#8c8cb8',lo:'#1c1c34'});const wide=n<=8,x0=wide?c-58:c-96,ln=wide?11:6;text('ROUND',c-150,y+5,WH);text(last(F.f[0].name).slice(0,ln),c-150,y+18,BLU);text(last(F.f[1].name).slice(0,ln),c-150,y+30,RED);for(let i=0;i<n;i++){const x=x0+i*w+w/2;if(w>=16||i%2===0)text(i+1,x,y+5,GR,{a:'c'});const q=F.card[i];if(q)[0,1].forEach(k=>{const v=q[k];text(typeof v==='string'?(v?(w>=22?v:v[0]):''):w>=16||v<10?v:'X',x,y+18+k*12,typeof v==='string'?YEL:v===10?WH:GR,{a:'c'})})}const t=F.card.filter(q=>typeof q[0]==='number'&&typeof q[1]==='number').reduce((s,q)=>[s[0]+q[0],s[1]+q[1]],[0,0]);text('TOTAL',c+150,y+5,WH,{a:'r'});text(t[0],c+150,y+18,YEL,{a:'r'});text(t[1],c+150,y+30,YEL,{a:'r'})}};
// ---- the result
const Result={enter(){const w=F.over.w,C=D.c,car=M.mode==='career',won=w===0;crowd(.3);music(won||M.mode==='two'?'win':'lose');sfx('cheer',won?1:.5);sfx(won&&car&&M.foe.champ&&!C.champ?'v_newchamp':'v_win',.9);V.S.cheer=1;this.lines=[];this.t=0;setTimeout(()=>{if(cur===this)music('')},4200);
  if(car){const f=M.foe,was=C.champ;if(won){C.w++;if(F.over.how!=='DECISION')C.ko++;C.money+=f.purse;C.beat[f.id]=1;C.sess=(C.sess||0)+3;C.bought=0;if(was){C.def++}else if(f.champ){C.champ=1;C.rank=0}else C.rank=11-FOES.indexOf(f);this.money=f.purse}
   else{C.l++;const p=Math.round(f.purse*.25/10)*10;C.money+=p;this.money=p;C.sess=(C.sess||0)+1;C.bought=0;if(!was){C.rank=Math.min(12,C.rank+1);if(FOES.indexOf(f)===0)C.rank=12}else{C.champ=0;C.rank=1;}}
   if(C.champ){const o=[...FOES.keys()].filter(i=>i>5&&FOES[i].id!==f.id);C.nextDef=o[Math.random()*o.length|0]}this.belt=won&&(f.champ||was)?(was?(C.def===1?KEEP:[KEEP2[Math.random()*3|0]]):BELT):null;save()}},
 step(dt){this.t+=dt;V.tick(dt)},
 draw(){const c=cx(),w=F.over.w,car=M.mode==='career';const g=G.g;V.ring({f:[{p:[-.6,0]},{p:[.6,0]}],axis:()=>[1,0]},M.foe.hall);
  const y=258,cut=184;const up=(now*2|0)%5?0:0;LKS[0].draw(w===0?'upL':this.t>1?'lose':'stand',0,c-78,y,{cut});LKS[1].draw(w===1?'upR':this.t>1?'lose':'stand',0,c+78,y,{cut});if(Ref)Ref.draw(w===0?'upR':'upL',0,c,y-4,{cut});
  R(0,0,G.W,28,'rgba(6,5,16,.7)');text(F.f[w].name,c,5,YEL,{a:'c'});const h=F.over.how;text(h==='DECISION'?'WINS ON THE CARDS':`WINS BY ${h==='KO'?'KNOCKOUT':'STOPPAGE'}, ROUND ${F.over.round}`,c,16,WH,{a:'c'});
  Corner.card(c,148);panel(c-156,194,312,42);if(car&&this.t>.6)text((w===0?'PURSE $':'LOSER\'S SHARE $')+this.money.toLocaleString('en-US'),c-148,202,GRN),text(D.c.champ?'CHAMPION':'RANK '+(D.c.rank>11?'NONE':'NO. '+D.c.rank),c-148,216,WH);else if(!car)text(`LANDED ${F.f[0].stats.la} OF ${F.f[0].stats.th}`,c-148,202,WH),text(`HIS ${F.f[1].stats.la} OF ${F.f[1].stats.th}`,c-148,216,GR);
  btn(c+40,201,108,28,'GO ON',()=>car?go(After):go(Pick))},key(m){return this.t<.8}};
const After={enter(){music('menu');crowd(0);this.k=0},draw(){const won=F.over.w===0,f=M.foe,c=cx();bg('gym',0,.45);if(this.k===0){text(f.name,c,12,WH,{a:'c',line:'#180818'});bustBox(M.lb,'"'+f.nick.toUpperCase()+'"',[won?f.lose:f.win])}else{bustBox(Dot,'DOT PURCELL',[won?DOT.won:DOT.lost],WH,{a:won?'dot2':'dot3'});text(won?`TRAINING EARNED: ${D.c.sess} SESSIONS`:'YOU GET THE REMATCH.',c,156,YEL,{a:'c'})}
  btn(c-70,200,140,26,'GO ON',()=>{if(this.k===0)this.k=1;else Result.belt?go(Belt):go(Hub)})}};
const Belt={enter(){this.i=0;music('win');sfx('cheer');look(M.me.look,M.me.pal).then(l=>this.l=l)},draw(){const c=cx(),L=Result.belt;bg('arena1',(now*10|0)%2*0,.25);if(this.l)this.l.draw('upB',(now*3|0)%2,c,262,{cut:178});belt(c,152);panel(c-156,182,312,50);wrap(L[this.i],37).forEach((t,i)=>text(t,c-148,190+i*12,WH));btn(c+72,214,80,18,this.i<L.length-1?'MORE':'HOME',()=>{if(this.i<L.length-1)this.i++;else go(Hub)});if(this.i===0)text(D.c.def?'STILL THE CHAMPION':'CHAMPION OF THE WORLD',c,10,YEL,{a:'c',line:'#180818'})}};
function belt(x,y){R(x-74,y-7,148,15,'#200c10');R(x-74,y-6,148,12,'#7a1c24');R(x-74,y-6,148,2,'#b84048');const disc=(cx0,r)=>{for(let j=-r;j<=r;j++){const w=Math.sqrt(r*r-j*j)|0;R(cx0-w,y+j,w*2,1,j<-r*.3?'#fff0a0':j<r*.4?'#f0b830':'#a86810');if(w>4)R(cx0-w+3,y+j,w*2-6,1,j<-r*.4?'#ffd860':j<r*.3?'#d09020':'#885008')}};disc(x-50,10);disc(x+50,10);disc(x,20);R(x-9,y-8,18,3,'#ffffd0');R(x-7,y-3,14,3,'#fff0a0');R(x-9,y+2,18,3,'#fff0a0');R(x-3,y+7,6,5,'#e02838')}
// ---- practice: seven small wins against a sparring partner
function startPractice(){Promise.all([look('p1'),look('tackett',{trunk:'black'}),crew()]).then(([a,b])=>{M={mode:'practice',foe:Object.assign({},FOES[0],{name:'SPARRING MATE',st:[1,9,4,0]}),rounds:1,me:{name:'YOU',st:[4,8,5,5],w:0,l:0,look:'p1'},la:a,lb:b};go(FightS)})}
function Lesson(F){let k=0,n=0,t=0,ok=0,cool=1.2;const c=F.ctl[1],me=F.f[0],o=F.f[1];
 const L=[{t:()=>`Move in close with ${nm('move')}.`,b:'left',ck:()=>F.dist()<1.28},{t:()=>`Jab him twice. Press ${nm('jab')}.`,b:'jab',n:2,on:e=>e.k==='hit'&&e.i===1&&e.p==='jab'},{t:()=>`Throw a straight, a hook and an uppercut: ${nm('cross')}, ${nm('hook')}, ${nm('upper')}.`,b:'cross',n:3,on:e=>e.k==='hit'&&e.i===1&&e.p!=='jab'&&!L[2].s.has(e.p)&&L[2].s.add(e.p),s:new Set()},
  {t:()=>IN.kind==='touch'?'Now the body. Tap HEAD/BODY, then punch.':`Now the body. Hold ${nm('low')} and punch.`,b:'low',n:2,on:e=>e.k==='hit'&&e.i===1&&e.l==='b'},{t:()=>`He throws back. Hold ${nm('guard')} to block two.`,b:'guard',n:2,atk:()=>({punch:'jab',low:false,popt:{load:4}}),on:e=>e.k==='block'&&e.i===0},{t:()=>`Hold ${nm('guard')} and push down to duck one.`,b:'guard',n:1,atk:()=>({punch:'cross',low:false,popt:{load:5}}),on:e=>e.k==='miss'&&e.i===1&&e.dodge},{t:()=>'He yawns before the big one. Hit him during the yawn!',b:'cross',n:1,tell:1,on:e=>e.k==='hit'&&e.i===1&&e.wasTell}];
 const next=()=>{k++;n=0;cool=1.4;sfx('great');V.pop('GOOD!',0,GRN,F);if(k===4||k===5){touch.reset()}if(k>=L.length){D.seen.practice=1;save()}};
 return{get k(){return k},step(dt,a){t+=dt;ok=0;me.wind=me.wcap=100;me.en=Math.max(me.en,40);o.en=Math.max(o.en,40);const q=L[k];c.mx=c.my=0;if(!q)return;if(q.atk)F.ctl[0].low=false;cool-=dt;if(q.ck&&q.ck()&&t>1)return next();const d=F.dist();if(d>1.3&&k>0)c.mx=.6;if(cool<=0&&o.free&&d<1.45){if(q.atk){Object.assign(c,q.atk());cool=1.9}else if(q.tell){if(this.th){this.th=0;Object.assign(c,{punch:'cross',low:false,popt:{load:1.8}});cool=1.6}else{F.tell(o,'yawn',1.5);this.th=1;cool=0}}}},
  on(e){const q=L[k];if(q&&q.on&&q.on(e)){n++;if(n>=q.n)next()}},
  draw(){const x=cx();const q=L[k];document.querySelectorAll('.hintb').forEach(b=>b.classList.remove('hintb'));if(!q){panel(x-140,70,280,76);text('YOU ARE READY.',x,80,YEL,{a:'c'});text("Same as the gym. Only he",x,96,WH,{a:'c'});text('hits back.',x,108,WH,{a:'c'});items=[];btn(x-60,122,120,20,'DONE',()=>go(Menu));if(IN.menu.includes('ok')){IN.menu.length=0;go(Menu)}return}
   const w=wrap(q.t(),29),h=w.length*11+18,y=200-h;panel(x-120,y,240,h,{c:'#14122e'});text(`${k+1}/${L.length}`,x+115,y+h-11,GR,{a:'r'});w.forEach((l,i)=>text(l,x-115,y+4+i*11,WH));if(q.n)for(let i=0;i<q.n;i++)R(x-114+i*14,y+h-9,10,5,i<n?'#70e070':'#383860');const b=document.querySelector(q.b==='left'?'#stick':q.b==='guard'?'#guard':q.b==='low'?'#low':`[data-p=${q.b}]`);b&&b.classList.add('hintb')}}}
// ================= the loop
function scan(){if(!D.opt.scan)return;const g=G.g;g.fillStyle='rgba(0,0,0,.24)';for(let y=1;y<240;y+=2)g.fillRect(0,y,G.W,1)}
function step(dt){now+=dt;idle+=dt;fade=Math.max(0,fade-dt);poll(dt,M&&M.mode==='two');const m=IN.menu.splice(0);const was=cur;for(const k of m){if(cur!==was)break;nav(k)}if(cur.step)cur.step(dt);if(!cur.fight&&cur!==Drill)pads(false)}
function draw(){if(!cur)return;if(cur.fight&&!(FightS.lesson&&items.length))items=[];else items=[];G.g.imageSmoothingEnabled=false;cur.draw();if(sel>=items.length)sel=Math.max(0,items.length-1);if(items[sel]&&items[sel].o.off){const i=items.findIndex(q=>!q.o.off);if(i>=0)sel=i}
 if(fade>0){const g=G.g,n=Math.ceil(fade/.22*6);g.fillStyle='#05040c';for(let y=0;y<240;y+=8)for(let x=0;x<G.W;x+=8)if(((x/8+y/8*3)%6)<n)g.fillRect(x,y,8,8)}scan()}
let lt=0,acc=0;function loop(t){requestAnimationFrame(loop);let dt=Math.min(.1,(t-lt)/1000||0);lt=t;acc+=dt;let n=0;while(acc>=1/60&&n<5){step(1/60);acc-=1/60;n++}if(n>=5)acc=0;draw()}
document.addEventListener('visibilitychange',()=>{hush(document.hidden);lt=performance.now();if(document.hidden&&cur===FightS&&FightS.st!=='over'){cur=Pause;items=[];sel=0;document.body.dataset.s='menu'}});
window.__se={step,draw,get cur(){return cur},go,S:{Title,Menu,Intro,Make,Name,Hub,Ladder,Train,Drill,Tape,Pre,Pick,Opt,Ctl,Pause,FightS,Corner,Result,After,Belt},D,G,V,IN,get F(){return F},get M(){return M},set M(v){M=v},get BR(){return BR},look,LKS:()=>LKS,FOES,items:()=>items,press,save};
fit();touch();boot().then(()=>{$('#load').remove();for(const n of['arena0','arena1','gym','hall0','hall1','theatre0','theatre1'])pic(n);go(Title);if(!window.__manual)requestAnimationFrame(loop)}).catch(e=>{$('#load').textContent='Could not load. Check your connection and reload.'});
