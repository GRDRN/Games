// the long sheet: red down the left, pencil down the right, and a pen that stands up by itself
import {$,clamp,store,ss} from '../util.js';import {snd} from '../sound.js';import {IDS,LINE,TURNS,have,NEED,NUM,signature} from './lines.js';import {pen,NT,tagDraw} from './world.js';
const css=document.createElement('style');css.textContent=`#desk{position:fixed;z-index:2;right:calc(64px + var(--r));top:calc(8px + var(--t));bottom:calc(8px + var(--b));width:min(54vw,620px);display:flex;flex-direction:column;background:radial-gradient(130% 80% at 30% 0,#e0d4b2,#c9ba92 75%,#a8966c);box-shadow:0 10px 60px #000,inset 0 0 34px #5a4a2a55;color:#1d1b1c}
#dl{flex:1 1 0;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:16px 20px 8px;font-size:22px;line-height:1.3}#dl p{max-width:none;margin:0 0 9px;font-size:inherit}#dl .r{font-family:red,cursive;color:#96150f;padding-right:16%}#dl .p{font-family:pencil,cursive;color:#222126;text-align:right;padding-left:18%;font-size:1.16em;line-height:1.16}#dl .s{font-family:red,cursive;color:#96150f;margin:2px 12% 10px -4px;padding:9px 14px;background:#d9c48b linear-gradient(120deg,#0000 48%,#7a5a2222 50%,#0000 52%);box-shadow:0 2px 8px #0005;transform:rotate(-1.4deg);font-size:1.12em}#dl .t{font-size:.8em}#dl .big{font-size:1.75em;line-height:1.1;margin:14px 0}#dl .x{position:relative;display:inline-block;font-size:2em;padding:0 10px}#dl .x i{position:absolute;left:0;top:54%;height:5px;width:0;border-radius:3px;background:#96150f;transform:rotate(-7deg)}
#db{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:7px;padding:10px 14px 12px;border-top:1.5px solid #6b573033;min-height:58px}#db button{min-height:46px;padding:7px 12px;border:1.5px solid #4a3c2466;background:#f0e6c899;color:#1d1b1c;font:21px/1.12 pencil,cursive;text-align:left;touch-action:manipulation}#db button:hover,#db button:active{background:#fff8e0}#db button.w{grid-column:1/-1}#db button.g{font:15px/1.2 Georgia,serif;color:#4d4031;background:none;text-align:center}#db button.lit{border-color:#96150f;box-shadow:0 0 0 2px #96150f55;background:#fff3d4}
body:has(#cred) #bUse,body.still #stick,body.still #dot,body.desk #stick,body.desk #bUse,body.desk #bLight,body.desk #dot,body.desk #prompt{display:none!important}body.desk #say{left:calc((100vw - min(54vw,620px) - 64px)/2)!important;width:calc(100vw - min(54vw,620px) - 100px)!important;bottom:12px!important}
@media(orientation:portrait){#desk{right:0;left:0;width:auto;top:38%;bottom:0;padding-bottom:var(--b)}body.desk #say{left:50%!important;width:calc(100% - 40px)!important;bottom:calc(62% + 10px)!important}}
@media(max-height:430px)and (orientation:landscape){#dl{font-size:19px;padding:11px 16px 6px}#dl p{margin-bottom:6px}#db{gap:5px;padding:7px 10px 8px}#db button{min-height:40px;font-size:18.5px;padding:5px 10px}#db button.g{font-size:13.5px}}
#cred{position:fixed;inset:0;z-index:2;pointer-events:none}#ct{position:absolute;left:calc(30px + var(--l));bottom:calc(34px + var(--b));width:min(440px,calc(100vw - 190px));text-shadow:0 0 5px #000,0 1px 8px #000;opacity:0;transition:opacity .9s}#ct.on{opacity:1}#ct b{display:block;font:400 30px/1.15 red,cursive;color:#f4e6cf}#ct span{font-size:17px;line-height:1.45}#ct.h b{color:#e2483a;font-size:clamp(38px,8vmin,64px)}#cg{position:absolute;right:calc(22px + var(--r));bottom:calc(24px + var(--b));pointer-events:auto;min-height:50px;padding:12px 24px;border:1px solid #ffffff80;background:#000a}
#nmb{position:fixed;z-index:3;left:calc(24px + var(--l));top:calc(20px + var(--t));width:min(330px,calc(100vw - 48px));padding:16px 18px;background:linear-gradient(170deg,#e4dac0,#cfc19c);color:#2b2119;box-shadow:0 12px 40px #000b}#nmb input{width:100%;font:28px/1.2 pencil,cursive;background:none;border:0;border-bottom:1.5px solid #6b5730;color:#1c1b1e;padding:3px 4px;user-select:text;-webkit-user-select:text}#nmb small{color:#4d4031;margin:7px 0 12px}#nmb div{display:flex;gap:9px}#nmb button{flex:1;min-height:46px;border:1.5px solid #6b5730;background:#f0e6c8}`;document.head.append(css);
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild;};
export const box=el('<div id="desk" hidden><div id="dl"></div><div id="db"></div></div>');document.body.insertBefore(box,$('paper'));const L=box.firstElementChild,B=box.lastElementChild;
export const D={on:0,Q:[],cur:null,t:0,opts:[],hooks:{},z:null,busy:0};
const fresh=()=>({turn:0,used:[],off:[],weak:0,true:0,log:[],said:-1,short:0,done:0});
export const state=()=>D.z??=store.get('sheet',null)||fresh();export const keep=()=>store.set('sheet',{...D.z,log:D.z.log.slice(-60)});export const wipeSheet=()=>{D.z=fresh();keep();};
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const line=(k,t,full)=>{const p=document.createElement('p');p.className=k;p.innerHTML=full?esc(t):'';L.append(p);L.scrollTop=1e6;return p;};
// k: r red, p pencil, s the signature on the map. cps: how fast. after: wait
export const write=(k,t,o={})=>{D.Q.push({k,t,cps:k[0]==='p'?19:25,gap:.42,...o});};export const pause=t=>D.Q.push({w:t});export const then=f=>D.Q.push({f});
const quill=(on,red)=>{if(D.snd===on+(red?'r':'p'))return;D.snd=on+(red?'r':'p');if(on)snd.play(red?'pen16':'pencil',{loop:true,id:'write',v:red?.55:.5});else snd.stop('write',.06);};
export function open(){const z=state();D.on=1;D.Q=[];D.cur=null;D.opts=[];box.hidden=false;document.body.classList.add('desk');L.innerHTML='';B.innerHTML='';for(const[k,t]of z.log)line(k,t,1);D.t=0;pause(.7);turn();}
export function close(){D.on=0;D.Q=[];D.cur=null;box.hidden=true;document.body.classList.remove('desk');pen.w=0;quill(0);D.snd=null;snd.stop('write',.05);if(D.z&&!D.z.done)keep();}
const T=()=>TURNS[Math.min(state().turn,TURNS.length-1)];
function turn(){const z=state(),q=T();if(z.short){if(have().length>=NEED){z.short=0;z.said=-1;}else{then(offer3);return;}}
 if(z.said!==z.turn){for(const l of q.sig?signature():q.r)Array.isArray(l)?write(l[0],l[1],{cps:22}):write('r',l);then(()=>{z.said=z.turn;keep();});}then(offer);}
const btn=(t,f,c='')=>({t,f,c});
function shuf(a,s){a=a.slice();for(let i=a.length-1;i>0;i--){s=(s*16807+11)%2147483647;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
export const offers=()=>{const z=state(),q=T(),h=have().filter(k=>!z.used.includes(k)&&!z.off.includes(k)),tr=h.filter(k=>q.a[k]),ot=shuf(h.filter(k=>!q.a[k]),z.turn*91+z.used.length*7+5);return shuf([...tr,...ot].slice(0,3),z.turn*37+z.off.length*13+3);};
function show(o){D.opts=o;B.innerHTML='';o.forEach((q,i)=>{const b=document.createElement('button');b.textContent=q.t;b.className=q.c;b.addEventListener('click',()=>{if(D.opts[i]===q)pick(i);});B.append(b);});L.scrollTop=1e6;}
export function pick(i){const q=D.opts[i];if(!q)return;D.opts=[];B.innerHTML='';snd.play('paper',{v:.18,r:1.3});q.f();}
function offer(){const z=state(),q=T();if(q.last){const o=[];if(!z.stool)o.push(btn('Lost isnt given.',()=>{z.stool=1;write('p','Lost isnt given.');write('r','He said that too. I did not follow it.');then(keep);then(offer);},'w'));o.push(btn('It is not yours.',mine,'w'));o.push(btn('Stand up',()=>D.hooks.stand(),'g w'));return show(o);}
 const ids=offers();if(!ids.length&&!D.none){}
 show([...ids.map(k=>btn(LINE[k],()=>answer(k),'w')),btn('It is not yours.',mine),btn('Leave it blank.',blank),btn('Stand up',()=>D.hooks.stand(),'g w')]);}
const next=()=>{const z=state();z.turn++;z.off=[];z.weak=0;keep();pause(.5);turn();};
function answer(k){const z=state(),q=T();write('p',LINE[k]);if(q.a[k]){z.used.push(k);z.true++;for(const l of q.a[k])write('r',l);then(()=>{D.fade=1-.09*Math.min(8,z.true);D.hooks.good?.();});then(next);}
 else{z.off.push(k);z.weak++;write('r','Noted.');then(()=>{keep();z.weak>=2?next():offer();});}}
function blank(){write('r','I will leave a space.');then(next);}
function mine(){const z=state(),q=T();write('p','It is not yours.');
 if(!q.last){if(z.turn===7)write('r','You are nearly there. Go on.');else{write('r','That is my line.');write('r','Show me.');}then(offer);return;}
 const n=have().length;if(n<NEED){write('r','It may be so.');write('r',`You are ${NUM[NEED-n]} short of showing me.`);write('r','The path is open. I can wait.');z.short=1;then(keep);then(offer3);return;}
 // the third ending
 const all=have();z.log.length=0;L.innerHTML='';D.Q=[];pause(.4);all.forEach(k=>write('p t',LINE[k],{cps:90,gap:.10}));then(()=>show([btn('It is not yours.',final,'w lit')]));}
function offer3(){show([btn('Go back for the rest of his lines',()=>D.hooks.lines(),'w lit'),btn('Take the tag from round his neck',()=>sure(()=>D.hooks.one()),'w'),btn('Go back to the truck alone',()=>sure(()=>D.hooks.two()),'w'),btn('Stand up',()=>D.hooks.stand(),'g w')]);}
function sure(f){show([btn('You\u2019re sure? Yes',f),btn('Not yet',offer3)]);}
function final(){D.busy=1;D.hooks.still?.(1);write('p big','It is not yours.',{cps:9,gap:.2});pause(4);write('r','I wrote that.',{cps:9,gap:1.3});write('r','I found you. I never asked who had lost you.',{cps:13,gap:1.5});write('r t','No.',{cps:6,gap:.9});write('r t','You were not mine.',{cps:9,gap:1.4});then(cross);pause(3.0);write('r','Good.',{cps:7,gap:0});then(()=>{pen.lie=1;state().done=1;snd.play('lie16',{v:.6});});pause(2.6);then(()=>{D.busy=0;D.hooks.won();});}
function cross(){const p=document.createElement('p');p.className='r';p.innerHTML='<span class="x">16<i></i><i style="top:40%;transform:rotate(6deg)"></i></span>';L.append(p);L.scrollTop=1e6;D.x={t:0,i:[...p.querySelectorAll('i')]};snd.play('cross16',{v:.9});}
L.addEventListener('click',()=>{const c=D.cur;if(c?.p&&!D.busy)c.n=c.t.length;});
addEventListener('keydown',e=>{if(!D.on||e.repeat)return;const m=/^Digit([1-6])$/.exec(e.code);if(m)pick(m[1]-1);else if((e.code==='KeyE'||e.code==='Enter'||e.code==='Space')&&D.cur?.p&&!D.busy)D.cur.n=D.cur.t.length;});
export function tick(dt){if(D.fade!==undefined&&NT.k>D.fade+.002){NT.k=Math.max(D.fade,NT.k-dt*.05);tagDraw();}if(!D.on)return;
 if(D.x){const x=D.x;x.t+=dt;x.i.forEach((e,i)=>e.style.width=100*ss(.1+i*.55,.55+i*.55,x.t)+'%');const c=clamp(x.t/1.2);if(NT.cross<c){NT.cross=c;tagDraw();}pen.w=x.t<1.2?1:0;if(x.t>1.6)D.x=null;return;}
 let c=D.cur;if(!c){c=D.Q.shift();if(!c){pen.w=0;return;}if(c.f){c.f();return tick(0);}D.cur=c;c.u=0;c.n=0;if(c.t)c.p=line(c.k,'');}
 c.u+=dt;if(c.w){pen.w=0;if(c.u>=c.w)D.cur=null;return;}
 if(c.n<c.t.length){c.n=Math.min(c.t.length,c.n+dt*c.cps);c.p.textContent=c.t.slice(0,Math.ceil(c.n));L.scrollTop=1e6;const red=c.k[0]!=='p';pen.w=red&&c.k!=='s'?1:0;pen.x=c.n/c.t.length*.9;pen.y=((state().log.length%12)/12);quill(1,red);c.e=0;if(c.n>=c.t.length){quill(0,red);pen.w=0;state().log.push([c.k,c.t]);}}
 else{quill(0);pen.w=0;c.e+=dt;if(c.e>c.gap)D.cur=null;}}
