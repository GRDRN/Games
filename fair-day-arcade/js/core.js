// Fair Day Arcade: the machine every cabinet runs on. Fixed 60 steps a second, low-res canvas, pixel sprites, chip sound.
const FONT='000000000000000038383830300030006c6c6c00000000006cfe6c6c6cfe6c00107cd07c16fc100062a4c810264a8c0070d8d870dacc7e0030303000000000000c18303030180c006030181818306000006c38fe386c00000018187e1818000000000000003030600000007e0000000000000000003030000204081020408000384cc6c6c66438001838181818187e007cc60e3c78e0fe007e0c183c06c67c001c3c6cccfe0c0c00fcc0fc0606c67c003c60c0fcc6c67c00fec60c183030300078c4e4789e867c007cc6c67e060c7800003030003030000000303000303060000c18306030180c000000fe00fe0000006030180c183060007cfec60c380038007c82baaabe807c00386cc6c6fec6c600fcc6c6fcc6c6fc003c66c0c0c0663c00f8ccc6c6c6ccf800fec0c0fcc0c0fe00fec0c0fcc0c0c0003e60c0cec6663e00c6c6c6fec6c6c6007e18181818187e000606060606c67c00c6ccd8f0f8dcce006060606060607e00c6eefed6d6c6c600c6e6f6decec6c6007cc6c6c6c6c67c00fcc6c6c6fcc0c0007cc6c6c6decc7a00fcc6c6cef8dcce007cc6c07c06c67c007e18181818181800c6c6c6c6c6c67c00c6c6c6ee7c381000d6d6d6d6feee4400c6c66c386cc6c6006666663c18181800fe0e1c3870e0fe003c30303030303c0080402010080402007818181818187800386c00000000000000000000000000fe100800000000000000007c067ec67e00c0c0fcc6c6c67c0000007ec0c0c07e0006067ec6c6c67e0000007cc6fec07c000e187e181818180000007ec6c67e067cc0c0fcc6c6c6c6001800381818187e000c001c0c0c0c0c78c0c0c6ccf8ccc6003818181818187e000000fcb6b6b6b6000000fcc6c6c6c60000007cc6c6c67c000000fcc6c6fcc0c000007ec6c67e060600006e706060600000007cc07c06fc0018187e18181818000000c6c6c6c67e0000006666663c18000000d6d6d6d66c000000c66c386cc6000000c6c6c67e067c0000fe1c3870fe000c18183018180c0018181818181818006030301830306000000070ba1c000000'; // Press Start 2P, baked to 8x8 dots. SIL Open Font License 1.1, see OFL.txt
export const GAMES=[],byId={};
export function reg(id,o){o.id=id;o.W=o.W||224;o.H=o.H||288;GAMES.push(o);byId[id]=o;}
export const PAL={k:'#0a0a12',w:'#ffffff',r:'#e8283c',R:'#8c1428',o:'#ff8a1e',O:'#b4500a',y:'#ffd83c',Y:'#c89614',g:'#3cc850',G:'#147832',b:'#3c78ff',B:'#1e3296',c:'#50e6f0',C:'#1e8ca0',p:'#a050e6',P:'#50288c',m:'#ff78be',M:'#be3282',n:'#a0643c',N:'#5a3220',s:'#ffc896',S:'#d2965a',e:'#8c96a0',E:'#46505a',l:'#c8d2dc',t:'#e6c88c'};
export const col=c=>PAL[c]||c;
export const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,sgn=v=>v<0?-1:v>0?1:0,hyp=Math.hypot;
export const hit=(a,b,w,h)=>Math.abs(a.x-b.x)<w&&Math.abs(a.y-b.y)<(h??w);
// ---------- storage ----------
const KEY='fair-day-arcade-';
export const store={get(k,d){try{const v=localStorage.getItem(KEY+k);return v==null?d:JSON.parse(v);}catch{return d;}},set(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v));}catch{}}};
export const opt=Object.assign({music:.5,sfx:.8,crt:true,shake:true,name:'YOU'},store.get('opt',{}));
export const saveOpt=()=>store.set('opt',opt);
const hintsOn=()=>{try{return localStorage.getItem('grdrn-point-the-way')!=='off';}catch{return true;}};
// ---------- sprites ----------
const SPR={},cache=new Map();
// rows: strings of palette letters, '.' is see-through. half: the right side mirrors the left
export function S(name,rows,half){rows=rows.trim().split(/\s+/);const w=Math.max(...rows.map(r=>r.length));rows=rows.map(r=>r.padEnd(w,'.'));if(half)rows=rows.map(r=>r+[...r].reverse().join(''));SPR[name]=rows;}
export const sprNames=()=>Object.keys(SPR);
export const sprSize=n=>[SPR[n][0].length,SPR[n].length];
function bake(name,map,flat){const k=name+'|'+(map||'')+'|'+(flat||'');let c=cache.get(k);if(c)return c;const r=SPR[name];if(!r)throw Error('no sprite '+name);const m={};if(map)for(const q of map.split(' '))m[q[0]]=q[1];
 c=document.createElement('canvas');c.width=r[0].length;c.height=r.length;const g=c.getContext('2d');r.forEach((s,y)=>{for(let x=0;x<s.length;x++){let ch=s[x];if(ch==='.')continue;ch=m[ch]||ch;g.fillStyle=flat?col(flat):PAL[ch]||'#f0f';g.fillRect(x,y,1,1);}});cache.set(k,c);return c;}
const glyph=new Map();
function glyphs(c){let a=glyph.get(c);if(a)return a;a=document.createElement('canvas');a.width=95*8;a.height=8;const g=a.getContext('2d');g.fillStyle=col(c);for(let i=0;i<95;i++)for(let y=0;y<8;y++){const b=parseInt(FONT.substr(i*16+y*2,2),16);for(let x=0;x<8;x++)if(b&(128>>x))g.fillRect(i*8+x,y,1,1);}glyph.set(c,a);return a;}
// ---------- sound ----------
let AC,master,busS,busM,noiseB;
export const audio={
 wake(){if(!AC){const K=window.AudioContext||window.webkitAudioContext;if(!K)return;AC=new K();master=AC.createDynamicsCompressor();master.connect(AC.destination);busS=AC.createGain();busM=AC.createGain();busS.connect(master);busM.connect(master);noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseB.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){if(i%3===0)v=Math.random()*2-1;d[i]=v;}audio.vol();}
  if(AC.state!=='running')AC.resume?.().catch?.(()=>{});},
 vol(){if(!AC)return;busS.gain.value=opt.sfx*.5;busM.gain.value=opt.music*.22;},
 sleep(){AC?.suspend?.();}};
function tone(bus,w,f0,f1,d,at=0,v=.3){if(!AC||AC.state!=='running')return;const t=AC.currentTime+at,g=AC.createGain();let o;if(w==='n'){o=AC.createBufferSource();o.buffer=noiseB;o.loop=true;o.playbackRate.setValueAtTime(f0/1000,t);o.playbackRate.exponentialRampToValueAtTime(Math.max(.01,f1/1000),t+d);}else{o=AC.createOscillator();o.type={q:'square',t:'triangle',s:'sawtooth',i:'sine'}[w];o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);}
 g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+d*.6);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.02);}
const FX={shoot:[['q',900,220,.12,0,.16]],zap:[['s',1400,120,.16,0,.14]],hit:[['n',900,200,.09,0,.3]],boom:[['n',700,60,.35,0,.5],['t',160,40,.3,0,.4]],bigboom:[['n',500,30,.8,0,.6],['t',110,28,.8,0,.5]],die:[['q',600,80,.55,0,.2],['q',300,50,.4,.45,.2]],eat:[['t',420,640,.05,0,.35]],eat2:[['t',640,420,.05,0,.35]],coin:[['q',988,988,.06,0,.15],['q',1319,1319,.16,.06,.15]],jump:[['q',240,620,.16,0,.15]],hop:[['t',300,520,.07,0,.4]],power:[['q',330,330,.07,0,.15],['q',440,440,.07,.07,.15],['q',660,660,.07,.14,.15],['q',880,880,.14,.21,.15]],tick:[['q',1200,1200,.02,0,.1]],blip:[['q',520,520,.04,0,.13]],bop:[['t',220,180,.06,0,.45]],brick:[['q',440,440,.04,0,.14]],thud:[['t',120,50,.12,0,.6]],step1:[['t',98,92,.08,0,.6]],step2:[['t',87,82,.08,0,.6]],step3:[['t',78,73,.08,0,.6]],step4:[['t',73,69,.08,0,.6]],swoop:[['q',1100,300,.5,0,.07]],bad:[['q',160,110,.3,0,.2]],warn:[['q',700,700,.08,0,.14],['q',500,500,.08,.1,.14]],dig:[['n',300,220,.05,0,.18]],pour:[['n',1500,900,.18,0,.14]],splash:[['n',1200,300,.3,0,.4]],bell:[['i',880,878,.9,0,.4],['i',2217,2210,.5,0,.12]],flap:[['n',500,250,.07,0,.25]],clear:[['q',523,523,.09,0,.15],['q',659,659,.09,.1,.15],['q',784,784,.09,.2,.15],['q',1047,1047,.25,.3,.15]],extra:[['q',784,784,.08,0,.15],['q',1047,1047,.08,.1,.15],['q',1319,1319,.08,.2,.15],['q',1568,1568,.2,.3,.15]],engine:[['s',70,75,.09,0,.05]],thrust:[['n',250,200,.08,0,.16]],crowd:[['n',1100,800,.7,0,.2]],punch:[['n',700,150,.08,0,.5],['t',180,70,.08,0,.5]],n0:[['q',330,330,.32,0,.2]],n1:[['q',415,415,.32,0,.2]],n2:[['q',494,494,.32,0,.2]],n3:[['q',659,659,.32,0,.2]]};
let muted=false;export const setMute=v=>muted=v;
export function sfx(n){if(muted)return;const f=FX[n];if(f)for(const q of f)tone(busS,...q);}
// each cabinet gets its own loop, made from its name: a bass line, chords broken into notes and a small tune
const tune={on:false,step:0,next:0,q:null};
const MODES={dark:[0,2,3,5,7,8,10],bright:[0,2,4,5,7,9,11],odd:[0,1,4,5,7,8,10],calm:[0,2,4,7,9,12,14]};
export function music(id,mood='dark',bpm=132){if(!id){tune.on=false;return;}let s=7;for(const c of id)s=(s*31+c.charCodeAt(0))>>>0;const r=n=>{s=(s*1664525+1013904223)>>>0;return(s>>>8)%n;};const m=MODES[mood]||MODES.dark,root=40+r(8),pr=[[0,5,3,4],[0,3,5,4],[0,0,3,4],[0,6,5,4],[0,2,3,4]][r(5)];
 const note=(d,o=0)=>root+12*(o+Math.floor(d/7))+m[((d%7)+7)%7];const bass=[],arp=[],mel=[];const bp=[[1,0,0,1,0,0,1,0],[1,0,1,0,1,0,1,0],[1,0,0,0,1,0,1,1]][r(3)],mp=[[1,0,1,1,0,1,0,0],[1,0,0,1,0,0,1,0],[0,1,1,0,1,0,1,0]][r(3)];let d=r(3)*2;const th=[];for(let i=0;i<8;i++){d+=[-2,-1,1,2,0][r(5)];d=clamp(d,-1,8);th.push(d);}
 for(let b=0;b<8;b++)for(let i=0;i<8;i++){const c=pr[b%4];bass.push(bp[i]?note(c+(i===6?4:0),0):0);arp.push(note(c+[0,2,4,2][i%4],1));mel.push(mp[i]?note(th[(i+(b%2)*4)%8]+(b%4===3?1:0)+(i===0?c:0)%3,2):0);}
 Object.assign(tune,{on:true,step:0,next:0,q:{bass,arp,mel,dt:30/bpm}});}
function pumpMusic(){if(!tune.on||!AC||AC.state!=='running'||muted||opt.music<=0)return;const now=AC.currentTime;if(tune.next<now-.2)tune.next=now+.05;while(tune.next<now+.12){const i=tune.step%64,q=tune.q,hz=n=>440*2**((n-69)/12),at=tune.next-now,D=q.dt;if(q.bass[i])tone(busM,'t',hz(q.bass[i]),hz(q.bass[i]),D*.9,at,.9);if((tune.step>>6)%2||i%2===0)tone(busM,'q',hz(q.arp[i]),hz(q.arp[i]),D*.45,at,.13);if(q.mel[i]&&(tune.step>>5)%4!==0)tone(busM,'q',hz(q.mel[i]),hz(q.mel[i]),D*.85,at,.26);if(i%4===2)tone(busM,'n',2500,2000,.03,at,.15);tune.step++;tune.next+=D;}}
// ---------- input ----------
export const pad={x:0,y:0,a:false,b:false,rx:0,ry:0,dx:0,dy:0,tap:null,ptr:null,gas:0,brk:0};
export const last={kind:matchMedia('(pointer:coarse)').matches?'touch':'keys'};
const keys=new Set(),press=new Set();
export const touch={x:0,y:0,rx:0,ry:0,a:false,b:false,dx:0,dy:0,taps:[],ptr:null,mouse:false};
export const nav={fn:null}; // menus listen here: up down left right ok back start
const KN={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'ok',Escape:'back'};
addEventListener('keydown',e=>{if(e.target.closest?.('input,select'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;audio.wake();last.kind='keys';if(!e.repeat){press.add(e.code);if(KN[e.code]||e.code==='Space'||e.code==='KeyP'){const n=e.code==='Space'?'ok':e.code==='KeyP'?'start':KN[e.code];if(nav.fn?.(n,e))e.preventDefault();}}keys.add(e.code);if(run.on&&/^(Arrow|Space|Tab)/.test(e.code))e.preventDefault();});
addEventListener('keyup',e=>keys.delete(e.code));
export function clearInput(){keys.clear();press.clear();Object.assign(touch,{x:0,y:0,rx:0,ry:0,a:false,b:false,dx:0,dy:0,ptr:null});touch.taps.length=0;}
addEventListener('blur',()=>{keys.clear();});
let gpPrev={},gpRep=0;
const K=(...c)=>c.some(k=>keys.has(k)),P=(...c)=>c.some(k=>press.has(k));
export function pollPad(){ // a controller in the usual PlayStation layout: Cross and R2 act, Square and L2 are the second button, Options pauses
 let g=null;try{for(const q of navigator.getGamepads?.()||[])if(q&&q.connected&&q.buttons.length>9){g=q;break;}}catch{}
 const o={x:0,y:0,rx:0,ry:0,a:false,b:false,gas:0,brk:0};if(!g){gpPrev={};return o;}
 const b=i=>g.buttons[i]?.pressed||g.buttons[i]?.value>.4,ax=i=>Math.abs(g.axes[i]||0)>.32?g.axes[i]:0;
 o.x=b(14)?-1:b(15)?1:ax(0);o.y=b(12)?-1:b(13)?1:ax(1);o.rx=ax(2);o.ry=ax(3);o.a=b(0)||b(7)||b(5);o.b=b(2)||b(1)||b(6)||b(4);o.gas=Math.max(g.buttons[7]?.value||0,b(0)?1:0);o.brk=Math.max(g.buttons[6]?.value||0,b(2)?1:0);
 const n={up:o.y<-.5,down:o.y>.5,left:o.x<-.5,right:o.x>.5,ok:b(0),back:b(1),start:b(9)};let any=false;for(const k in n){if(n[k]&&!gpPrev[k]){any=true;gpRep=0;nav.fn?.(k);}}
 if(['up','down','left','right'].some(k=>n[k])){if(++gpRep>24&&gpRep%7===0)for(const k of['up','down','left','right'])if(n[k])nav.fn?.(k,null,true);}
 if(any||o.a||o.b||o.rx||o.ry)last.kind='pad',audio.wake();gpPrev=n;return o;}
function readInput(gp){const p=pad,l=K('ArrowLeft','KeyA'),r=K('ArrowRight','KeyD'),u=K('ArrowUp','KeyW'),d=K('ArrowDown','KeyS');const tw=run.game?.ctl==='twin';
 let x=(r?1:0)-(l?1:0),y=(d?1:0)-(u?1:0),rx=0,ry=0;if(tw){x=(K('KeyD')?1:0)-(K('KeyA')?1:0);y=(K('KeyS')?1:0)-(K('KeyW')?1:0);rx=(K('ArrowRight','KeyL')?1:0)-(K('ArrowLeft','KeyJ')?1:0);ry=(K('ArrowDown','KeyK')?1:0)-(K('ArrowUp','KeyI')?1:0);}
 p.x=clamp(x+gp.x+touch.x,-1,1);p.y=clamp(y+gp.y+touch.y,-1,1);p.rx=clamp(rx+gp.rx+touch.rx,-1,1);p.ry=clamp(ry+gp.ry+touch.ry,-1,1);
 p.a=K('Space','KeyZ','Enter')||gp.a||touch.a||P('Space','KeyZ','Enter');p.b=K('KeyX','ShiftLeft','ShiftRight','KeyM')||gp.b||touch.b||P('KeyX');p.gas=Math.max(gp.gas,touch.a||u||K('Space')?1:0);p.brk=Math.max(gp.brk,touch.b||d||K('KeyX')?1:0);
 p.dx=touch.dx;p.dy=touch.dy;touch.dx=touch.dy=0;p.tap=touch.taps.shift()||null;p.ptr=touch.ptr;press.clear();}
const pv={};
function edges(p){const n={l:p.x<-.5,r:p.x>.5,u:p.y<-.5,d:p.y>.5,a:!!p.a,b:!!p.b};for(const k in n){p[k+'p']=n[k]&&!pv[k];pv[k]=n[k];}p.l=n.l;p.r=n.r;p.u=n.u;p.d=n.d;p.sx=n.l?-1:n.r?1:0;p.sy=n.u?-1:n.d?1:0;
 // four-way games: the stronger direction wins
 if(n.l||n.r||n.u||n.d){if(Math.abs(p.x)>=Math.abs(p.y)&&!((n.u||n.d)&&(n.l||n.r)&&Math.abs(p.x)===Math.abs(p.y)&&pv.lastH)){p.dir=n.l?[-1,0]:[1,0];}else p.dir=n.u?[0,-1]:[0,1];if(!((n.u||n.d)&&(n.l||n.r)))pv.lastH=n.l||n.r;}else p.dir=null;}
// ---------- one run of a game ----------
const lo=document.createElement('canvas'),lg=lo.getContext('2d');
export const run={on:false,paused:false,game:null,E:null,g:null,demo:false,end:null};
const fmt=n=>String(Math.floor(n)).padStart(6,'0');
export const best=id=>store.get('hi-'+id,[])[0]?.s||0;
export const starsFor=(g,s)=>g.stars.filter(v=>s>=v).length;
function makeE(game){
 const E={W:game.W,H:game.H,g:lg,p:pad,lives:game.lives??3,level:1,pts:0,t:0,st:'ready',tm:0,idle:0,parts:[],pops:[],sh:0,fr:0,next:game.extra??10000,msg:'',cb:null,
  rnd:n=>Math.random()*n,ri:n=>Math.floor(Math.random()*n),pick:a=>a[Math.floor(Math.random()*a.length)],
  sfx(n){if(!run.demo)sfx(n);},prog(){E.idle=0;},
  add(n,x,y){if(!n)return;E.pts+=n;if(n>0)E.idle=0;if(x!=null)E.pops.push({x,y,s:String(n),t:40});if(E.pts>=E.next&&!run.demo){E.next+=(game.extra??10000)*2;if(game.lives!==0){E.lives++;sfx('extra');E.pops.push({x:E.W/2,y:40,s:'EXTRA LIFE',t:90,c:'c'});}}},
  die(cb,o={}){if(E.st!=='play')return;E.st='dead';E.tm=o.t??75;E.cb=cb;E.sfx(o.s||'die');E.sh=Math.max(E.sh,6);},
  win(cb,s){if(E.st!=='play')return;E.st='clear';E.tm=100;E.cb=cb;E.msg=s||'';E.sfx('clear');},
  over(s){if(E.st==='over')return;E.st='over';E.tm=110;E.msg=s||'GAME OVER';E.sfx('die');},
  shake(n){E.sh=Math.max(E.sh,n);},freeze(n){E.fr=Math.max(E.fr,n);},
  boom(x,y,c='yow',n=14,v=1.6){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=v*(.3+Math.random());E.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:14+Math.random()*18,c:c[i%c.length]});}},
  spr(n,x,y,o={}){const c=bake(n,o.map,o.flat);x=Math.round(x);y=Math.round(y);const w=c.width,h=c.height,sc=o.s||1;if(!o.fx&&!o.fy&&!o.r&&sc===1){lg.drawImage(c,x-(w>>1),y-(h>>1));return;}lg.save();lg.translate(x,y);if(o.r)lg.rotate(o.r);lg.scale(o.fx?-sc:sc,o.fy?-sc:sc);lg.drawImage(c,-(w>>1),-(h>>1));lg.restore();},
  txt(s,x,y,c='w',al=0,sc=1){s=String(s);const a=glyphs(c),w=s.length*8*sc;x=Math.round(al===1?x-w/2:al===2?x-w:x);y=Math.round(y);for(let i=0;i<s.length;i++){const k=s.charCodeAt(i)-32;if(k>0&&k<95)lg.drawImage(a,k*8,0,8,8,x+i*8*sc,y,8*sc,8*sc);}},
  box(x,y,w,h,c){lg.fillStyle=col(c);lg.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));},
  rect(x,y,w,h,c,lw=1){lg.strokeStyle=col(c);lg.lineWidth=lw;lg.strokeRect(Math.round(x)+.5,Math.round(y)+.5,Math.round(w),Math.round(h));},
  line(x0,y0,x1,y1,c,lw=1){lg.strokeStyle=col(c);lg.lineWidth=lw;lg.beginPath();lg.moveTo(x0,y0);lg.lineTo(x1,y1);lg.stroke();},
  poly(pts,c,fill,lw=1){lg.beginPath();pts.forEach((q,i)=>i?lg.lineTo(q[0],q[1]):lg.moveTo(q[0],q[1]));if(fill){lg.closePath();lg.fillStyle=col(fill);lg.fill();}if(c){if(!fill)lg.closePath();lg.strokeStyle=col(c);lg.lineWidth=lw;lg.stroke();}},
  circ(x,y,r,c,line){lg.beginPath();lg.arc(x,y,Math.max(0,r),0,TAU);if(line){lg.strokeStyle=col(c);lg.lineWidth=line;lg.stroke();}else{lg.fillStyle=col(c);lg.fill();}},
  // a paddle or a sliding hero: finger drags, sticks and keys all move it
  slide(v,a,b,sp){return clamp(v+pad.dx*1.25+pad.x*sp,a,b);},
  // pointing games: a finger or mouse points straight at the spot, a stick or keys move a cursor. Returns true on a shot
  aim(c,sp=3.2){if(pad.tap){c.x=pad.tap.x;c.y=pad.tap.y;c.seen=0;return true;}if(pad.ptr&&touch.mouse&&!run.demo){c.x=pad.ptr.x;c.y=pad.ptr.y;}if(pad.x||pad.y){c.x=clamp(c.x+pad.x*sp,4,E.W-4);c.y=clamp(c.y+pad.y*sp,18,E.H-4);c.seen=200;}return pad.ap;}
 };return E;}
export function start(id,o={}){const game=byId[id];run.demo=!!o.demo;run.game=game;lo.width=game.W;lo.height=game.H;lg.imageSmoothingEnabled=false;run.paused=false;run.on=true;run.end=o.end||null;clearInput();for(const k in pv)delete pv[k];
 const E=run.E=makeE(game);Object.assign(pad,{x:0,y:0,a:false,b:false,rx:0,ry:0,dx:0,dy:0,tap:null,ptr:null});if(o.level)E.level=o.level;run.g=game.make(E);E.tm=run.demo?20:o.quick?1:game.ready??120;if(!run.demo){music(null);sfx('power');}resize();return E;}
export function stop(){run.on=false;run.g=null;music(null);}
function step(gp){const E=run.E,G=run.g,p=pad;
 if(run.demo){Object.assign(p,{x:0,y:0,a:false,b:false,rx:0,ry:0,dx:0,dy:0,tap:null,ptr:null,gas:0,brk:0});if(E.st==='play')G.bot?.(p);}
 else{readInput(gp);if(window.__bot&&E.st==='play'){Object.assign(p,{x:0,y:0,a:false,b:false,rx:0,ry:0,dx:0,tap:null,ptr:null,gas:0,brk:0});window.__bot(p,G,E);}}
 edges(p);
 if(E.sh>0)E.sh-=.5;if(E.fr>0){E.fr--;return;}
 for(const q of E.parts){q.x+=q.vx;q.y+=q.vy;q.t--;}if(E.parts.length)E.parts=E.parts.filter(q=>q.t>0).slice(-300);
 for(const q of E.pops){q.y-=.35;q.t--;}if(E.pops.length)E.pops=E.pops.filter(q=>q.t>0);
 E.t++;
 if(E.st==='ready'){if(--E.tm<=0||(E.tm<90&&(p.ap||p.tap))){E.st='play';if(!run.demo&&!tune.on&&run.game.mood!=='none')music(run.game.id,run.game.mood,run.game.bpm);}return;}
 if(E.st==='play'){E.idle++;G.up(p);if(E.parts.length>300)E.parts.length=300;return;}
 if(E.st==='dead'){G.dying?.(E.tm);if(--E.tm<=0){E.lives--;if(E.lives<=0){E.st='play';E.over();}else{E.st='ready';E.tm=50;E.idle=0;E.cb?.();}}return;}
 if(E.st==='clear'){G.clearing?.(E.tm);if(--E.tm<=0){E.level++;E.st='ready';E.tm=50;E.idle=0;E.cb?.();}return;}
 if(E.st==='over'){if(--E.tm===0){music(null);run.end?.(E);}}}
const hexw='#fff4d6';
function draw(){const E=run.E,G=run.g,g=lg;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,E.W,E.H);
 g.save();if(E.sh>0&&opt.shake)g.translate(Math.round((Math.random()-.5)*E.sh),Math.round((Math.random()-.5)*E.sh));G.draw(g);
 for(const q of E.parts){g.fillStyle=col(q.c);g.fillRect(Math.round(q.x),Math.round(q.y),q.t>12?2:1,q.t>12?2:1);}
 for(const q of E.pops)E.txt(q.s,clamp(q.x,q.s.length*4,E.W-q.s.length*4),q.y-4,q.c||(q.t%8<4?'w':'y'),1);g.restore();
 // score line, the same on every cabinet
 E.box(0,0,E.W,18,'#000');E.txt(fmt(E.pts),4,2,'w');const hi=Math.max(best(run.game.id),run.demo?0:E.pts);E.txt((E.W<240?'':'HI ')+fmt(hi),E.W/2,2,'r',1);E.txt('LV'+E.level,E.W-4,2,'c',2);
 for(let i=0;i<Math.min(6,E.lives-1);i++)E.spr('life',9+i*10,14);if(run.game.hud)G.hud?.();
 const bar=(s,y,c)=>{const w=s.length*8+10;E.box(E.W/2-w/2,y-4,w,16,'#000');E.txt(s,E.W/2,y,c,1);};const my=E.H*.5-4;
 if(!run.demo){if(E.st==='ready'){bar(E.level>1||E.lives<(run.game.lives??3)?'READY':'LEVEL 1',my,'y');if(E.level===1&&E.tm>1&&run.game.goal){const w=wrap(run.game.goal,Math.floor(E.W/8)-2);w.forEach((s,i)=>bar(s,my+18+i*12,'w'));}}
  if(E.st==='clear')bar(E.msg||'LEVEL '+E.level+' CLEAR',my,E.t%16<8?'y':'w');if(E.st==='over')bar(E.msg,my,'r');
  // after ten seconds with no points: ring the next thing to do
  if(E.st==='play'&&E.idle>600&&hintsOn()&&G.hint){const h=G.hint();if(h){const s=1+.18*Math.sin(E.t/8);if(h.x!=null){const x=clamp(h.x,10,E.W-10),y=clamp(h.y,28,E.H-10),r=(h.r||12)*s;E.circ(x,y,r+1,'#000',4);E.circ(x,y,r,hexw,2);const up=y>50,ay=y+(up?-1:1)*(r+5+Math.sin(E.t/6)*2),d=up?-1:1;E.poly([[x,ay],[x-5,ay+d*8],[x+5,ay+d*8]],'#000',hexw);}
    if(h.t){const w=wrap(h.t,Math.floor(E.W/8)-2),low=!(h.y>E.H-60);w.forEach((q,i)=>bar(q,(low?E.H-10-w.length*12:26)+i*12,'y'));}}}
 }else{if(E.t%70<44)bar(run.press||'PRESS START',E.H-22,'y');}}
export const wrap=(s,n)=>{const o=[];let l='';for(const w of s.toUpperCase().split(' ')){if((l+' '+w).trim().length>n){o.push(l);l=w;}else l=(l+' '+w).trim();}o.push(l);return o;};
// ---------- the glass: curved tube, scan lines and glow, or plain pixels ----------
let cv,gl,prog,tex,plain,U={};
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 n,o;uniform float k;
vec3 T(vec2 u){vec2 p=u*n,f=fract(p-.5),b=floor(p-.5)+.5;float s=max(1.,o.y/n.y);f=clamp((f-.5)*s+.5,0.,1.);return texture2D(t,(b+f)/n).rgb;}
void main(){vec2 c=v-.5;vec2 u=c*(1.+k*.055*(c.yx*c.yx)*vec2(1.4,1.))+.5;if(k<.5)u=v;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=vec4(0,0,0,1);return;}
vec3 a=T(u);if(k<.5){gl_FragColor=vec4(a,1.);return;}
vec3 g=vec3(0.);vec2 e=1.6/n;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){g+=texture2D(t,u+vec2(float(i),float(j))*e).rgb+texture2D(t,u+vec2(float(i),float(j))*e*2.6).rgb*.6;}g/=14.4;
float big=step(2.2,o.y/n.y);float sl=1.-big*.2*(.5+.5*cos(6.28318*(u.y*n.y)));float m=mod(gl_FragCoord.x,3.);vec3 ma=big*step(3.2,o.y/n.y)>.5?vec3(m<1.?1.05:.95,m>=1.&&m<2.?1.05:.95,m>=2.?1.05:.95):vec3(1.);
vec3 q=a*sl*ma*1.08+g*g*.75+g*.12;float vg=1.-dot(c,c)*.42;gl_FragColor=vec4(q*vg,1.);}`;
export function screen(canvas){cv=canvas;try{gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});}catch{}if(gl){const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(q));return q;};const mk=()=>{prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(prog,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(prog,'a'),2,gl.FLOAT,false,0,0);tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);for(const k of['n','o','k'])U[k]=gl.getUniformLocation(prog,k);};mk();cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',mk);}else plain=cv.getContext('2d');}
export let fit=()=>[300,400];export const setFit=f=>{fit=f;};
export function resize(){if(!cv||!run.game)return;const[w,h]=fit(),k=Math.min(w/lo.width,h/lo.height),cw=Math.floor(lo.width*k),ch=Math.floor(lo.height*k),d=Math.min(window.devicePixelRatio||1,1600/Math.max(cw,ch));cv.style.width=cw+'px';cv.style.height=ch+'px';const W=Math.round(cw*d),H=Math.round(ch*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}}
addEventListener('resize',()=>resize());
export function show(){draw();if(gl&&!gl.isContextLost()){gl.viewport(0,0,cv.width,cv.height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,lo);gl.uniform2f(U.n,lo.width,lo.height);gl.uniform2f(U.o,cv.width,cv.height);gl.uniform1f(U.k,opt.crt?1:0);gl.drawArrays(gl.TRIANGLES,0,3);}else if(plain){plain.imageSmoothingEnabled=false;plain.drawImage(lo,0,0,cv.width,cv.height);}}
// a finger or mouse on the glass, in game dots
export function toGame(e){const r=cv.getBoundingClientRect();let u=(e.clientX-r.left)/r.width-.5,v=(e.clientY-r.top)/r.height-.5;if(opt.crt&&gl){const a=u,b=v;u=a*(1+.055*1.4*b*b);v=b*(1+.055*a*a);}return{x:(u+.5)*lo.width,y:(v+.5)*lo.height};}
let prev=0,acc=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,(t-prev)/1000||0);prev=t;const gp=pollPad();if(!run.on||run.paused||document.hidden){acc=0;return;}pumpMusic();acc+=dt;let n=0;while(acc>=1/60-.0005&&n<5){step(gp);acc-=1/60;n++;}if(acc<0)acc=0;if(n&&run.on)show();}
export function boot(){if(!window.__manual)requestAnimationFrame(loop);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.sleep();clearInput();}else{prev=performance.now();audio.wake();}});
window.__arc={GAMES,byId,run,pad,start,stop,show,opt,store,step:(n=1)=>{for(let i=0;i<n&&run.on;i++)step({x:0,y:0,rx:0,ry:0,a:false,b:false,gas:0,brk:0});},lo,touch,sprNames,S};
