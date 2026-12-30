import{Shop,TUNE,UP,WHO,GOALS,usd,tidy,step}from'./sim.js';
import{card,setCards,byName,artCSS,snug,esc}from'./cards.js';
import{line}from'./talk.js';import{idleHint,firstOf}from'./nexthint.js';import*as snd from'./sound.js';
const $=(s,r=document)=>r.querySelector(s),app=$('#app'),over=$('#over'),KEY='penny-sleeve-save',PK='penny-sleeve-prefs';
const store={get(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}};
let G,CARDS,PRICES,CROP,tab='shop',ui={},pref=Object.assign({sfx:.8,music:.45,seen:{}},store.get(PK));snd.prefs(pref);
const ICON={shop:'<path d="M3 9l2-5h14l2 5M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0A2.700 2.700 0 0 0 20 9M9 20v-6h6v6"/>',case:'<path d="M3 6h18v13H3zM3 11h18M9 6v13M15 6v13"/>',stock:'<path d="M5 3h9v13H5zM9 7l9 2-3 12-8-2"/>',market:'<path d="M3 20h18M4 15l5-5 4 3 7-8M15 5h5v5"/>',office:'<path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h3"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const D=()=>new Date(G.date()+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
const save=()=>store.set(KEY,G.s);let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600);};
const pct=x=>Math.abs(x)<.0005?'<span class="soft">no change</span>':`<span class="${x>=0?'up':'down'}">${x>=0?'▲':'▼'} ${Math.abs(x*100).toFixed(Math.abs(x)<.1?1:0)}%</span>`;
// ---- shell
function bar(){const s=G.s,st=G.stars();return`<div class="day"><b>Day ${s.day+1}</b>${D()}</div><div class="cash">${usd(s.cash)}</div><div class="sp"></div><div class="stars" title="Reputation ${Math.round(s.rep)} of 100" aria-label="${st} of 5 stars"><b>${'★'.repeat(st)}</b>${'★'.repeat(5-st)}</div><button class="ic" data-a="menu" aria-label="Menu"><svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>`;}
const TABS=[['shop','Shop'],['case','Case'],['stock','Stock'],['market','Market'],['office','Office']];
function shell(){
  app.classList.toggle('pg',tab!=='shop');
  app.innerHTML=`<header class="bar">${bar()}</header>${tab==='shop'?`<section class="stage"></section><section class="panel"></section>`:`<section class="page"></section>`}<nav class="tabs">${TABS.map(([k,n])=>`<button data-a="tab" data-k="${k}" class="${tab===k?'on':''}">${svg(k)}${n}</button>`).join('')}</nav>`;
  if(tab==='shop'){stage();panel();RO.observe($('.stage'));}else page();
}
const refresh=()=>{$('.bar').innerHTML=bar();save();fresh();};
function fresh(){const f=G.s.fresh;if(f&&f.length){const id=f.shift(),g=GOALS.find(x=>x.id===id);toast('✓ '+g.t);snd.play('goal');if(g.id==='g8')setTimeout(grail,900);save();}}
// ---- the room
const cam={y:-.12,z:1.62,p:16*Math.PI/180,f:.5/Math.tan(33*Math.PI/180)};
const proj=(x,y,z)=>{const dy=y-cam.y,dz=z-cam.z,c=Math.cos(cam.p),s=Math.sin(cam.p),d=dy*c-dz*s,u=dy*s+dz*c;return[.5+x/d*cam.f,.5-u/d*cam.f];};
function homog(W,H,q){ // the flat mat onto its place on the counter
  const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,h=(dx1*sy-sx*dy1)/D,a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3;
  return`matrix3d(${a/W},${d/W},0,${g/W},${b/H},${e/H},0,${h/H},0,0,1,0,${x0},${y0},0,1)`;}
function fit(){const st=$('.stage');if(!st)return;const w=st.clientWidth,h=st.clientHeight,S=Math.max(w,h*1.0),r=$('.room');r.style.width=S+'px';const over=S-h;r.style.top=-over+'px';const z=.957,q=[[-.37,.85],[.37,.85],[.37,.39],[-.37,.39]].map(([x,y])=>proj(x,y,z).map(v=>v*S));$('.mat').style.transform=homog(740,460,q);
  $('.stage').style.setProperty('--s',S+'px');const hd=$('.stage .say');if(hd){const top=proj(0,1.27,1.80)[1]*S-over;hd.style.top=Math.max(8,top-hd.offsetHeight-14)+'px';}}
const RO=new ResizeObserver(fit);RO.observe(app);
let FACE='calm';
function stage(){
  const eve=G.s.phase==='night'||(G.s.phase==='open'&&G.s.queue&&G.s.queue.length<=1),st=$('.stage');
  st.innerHTML=`<div class="room ${eve?'eve':''}"><img src="img/day.webp" alt=""><img class="ngt" src="img/night.webp" alt="" style="opacity:${eve?1:0}"><div class="who" hidden></div><div class="mat"></div></div>`;
  const v=G.s.cur;if(v)person(v.w,v.done?'':'idle');mat();fit();if(ui.say&&v)say(ui.say,v);
}
const box=(c,o='')=>`left:${c[0]*100}%;width:${(c[1]-c[0])*100}%;bottom:${c[2]*100}%;${o}`;
function person(w,cls){const e=$('.who');if(!e)return;e.hidden=false;const kid=WHO[w].kid?-.085:0,h=[CROP.head[0],CROP.head[1],CROP.head[2]+kid];e.className='who '+(cls||'');e.innerHTML=`<img src="img/${w}_calm.webp" alt="${esc(WHO[w].n)}" style="${box(CROP.full)}"><img class="fc" alt="" hidden style="${box(h)}">`;e.dataset.w=w;for(const f of['happy','think','cross','shock','blink']){const i=new Image();i.src=`img/${w}_${f}.webp`;}}
function face(f,ms=0){const e=$('.who .fc');if(!e)return;FACE=f;e.hidden=f==='calm';if(f!=='calm')e.src=`img/${e.parentNode.dataset.w}_${f}.webp`;clearTimeout(face.t);if(ms)face.t=setTimeout(()=>face('calm'),ms);}
setInterval(()=>{const e=$('.who .fc');if(e&&FACE==='calm'&&!$('.who').hidden&&Math.random()<.6){e.src=`img/${e.parentNode.dataset.w}_blink.webp`;e.hidden=false;setTimeout(()=>{if(FACE==='calm')e.hidden=true;},130);}},2300);
const act=c=>{const e=$('.who');if(!e)return;e.classList.remove('nod','shake','idle');void e.offsetWidth;e.classList.add(c);setTimeout(()=>{e.classList.remove(c);if(!G.s.cur||!G.s.cur.done)e.classList.add('idle');},520);};
const side=matchMedia('(min-aspect-ratio:1/1) and (min-width:640px)');side.addEventListener('change',()=>{const v=G&&G.s.cur;if(v&&ui.say&&tab==='shop')say(ui.say,v);});
function say(t,v){ui.say=t;const st=side.matches?app:$('.stage');if(!st||!$('.stage'))return;$('.say')?.remove();if(!t)return;const W=WHO[v.w],p=v.done||v.t==='pickup'?'':`<span class="pips" title="Patience">${Array.from({length:Math.max(v.pat,0)},()=>'<i></i>').join('')}</span>`;st.insertAdjacentHTML('beforeend',`<div class="say">${p}<b>${esc(W.n)} <i>${esc(W.say)}</i></b>${esc(t)}</div>`);fit();}
const fly=(t,c)=>{const s=$('.stage');if(!s)return;s.insertAdjacentHTML('beforeend',`<div class="fly ${c}">${t}</div>`);const e=s.lastChild;setTimeout(()=>e.remove(),1500);};
function coach(k,t){const s=$('.stage');$('.coach')?.remove();if(!s||pref.seen[k]>1)return;pref.seen[k]=(pref.seen[k]||0)+1;store.set(PK,pref);s.insertAdjacentHTML('beforeend',`<div class="coach">${t}</div>`);}
function lay(L,o={}){const n=L.length,w=n===1?250:n===2?215:n===3?190:n===4?165:150,gap=Math.min((720-w)/Math.max(1,n-1),w+14),x0=370-(w+gap*(n-1))/2,h=w*1.4;return L.map((i,j)=>`<button class="lay" data-a="look" data-id="${i.id}" style="left:${x0+gap*j}px;top:${Math.max(0,(460-h)/2+(o.dy||0))}px;width:${w}px;rotate:${((i.id*37%7)-3)*.8}deg;animation-delay:${j*.08}s">${o.tag?`<span class="ptag${n===1?' one':''}">${o.tag}</span>`:''}${card(i.k,{item:i,P:G.P[i.k][i.p],big:n<=2})}</button>`).join('');}
function mat(){
  const m=$('.mat'),v=G.s.cur;if(!m)return;if(!v){m.innerHTML='';return;}let h='';
  if(v.t==='sell'&&!v.done)h=lay(v.L);
  else if(v.t==='trade'&&!v.done)h=lay(v.L);
  else if(v.t==='box'&&!v.done)h=`<div class="shoe">${Array.from({length:13},(_,i)=>`<i style="top:${24+i*23}px"></i>`).join('')}</div>`+v.L.slice(0,v.see).map((i,j)=>`<button class="lay" data-a="look" data-id="${i.id}" style="left:${[18,300,582][j]}px;top:${j===1?120:150}px;width:150px;rotate:${[-8,3,9][j]}deg;animation-delay:${j*.1}s">${card(i.k,{item:i,P:G.P[i.k][i.p]})}</button>`).join('');
  else if(v.t==='pickup'&&!v.done){const i=G.item(v.have);h=i?lay([i],{tag:usd(v.price)}):'';}
  else if((v.t==='case'||v.id)&&!v.done){const i=G.item(v.id);h=i?lay([i],{tag:usd(ui.price||i.tag||0)}):'';}
  m.innerHTML=h;snug(m);
}
// ---- the panel
const dial=(v,ref,o={})=>{const lo=.2,hi=o.hi||1.8,x=Math.max(0,Math.min(100,(v/ref-lo)/(hi-lo)*100));return`<div class="price"><button data-a="dn" data-hold aria-label="Lower">−</button><div><div class="big">${usd(v)}</div><small class="rel">${rel(v,ref,o)}</small></div><button data-a="upp" data-hold aria-label="Higher">+</button></div><input type="range" min="0" max="100" step="0.5" value="${x}" data-r="${ref}" data-hi="${hi}" aria-label="Price">`;};
const rel=(v,ref,o={})=>`${Math.round(v/ref*100)}% of ${o.what||'market'} (${usd(ref)})`;
function panel(){
  const p=$('.panel');if(!p)return;const s=G.s,v=s.cur;let h='';
  if(s.phase==='morning')h=morningP();else if(s.phase==='night')h=nightP();
  else if(!v)h=`<div class="row sb"><b>${s.queue.length?`${s.queue.length} more ${s.queue.length===1?'customer':'customers'} today`:'The street is getting quiet'}</b><span class="soft">Today ${usd(s.today.sales)}</span></div><button class="main" data-a="${s.queue.length?'next':'close'}">${s.queue.length?'Next customer':'Close up for the night'}</button>${s.queue.length?`<button class="quiet" data-a="close">Close early</button>`:''}`;
  else if(v.done)h=`<button class="main" data-a="bye">${s.queue.length?'Next customer':'Finish the day'}</button>`;
  else h=deal(v);
  p.innerHTML=h;
}
function morningP(){const s=G.s,m=G.movers(2),r=TUNE.rentEvery-(s.day%TUNE.rentEvery),L=[];if(s.news&&s.news.length)L.push(`<div>📦 In the mail: <b>${s.news.map(esc).join(', ')}</b></div>`);
  if(s.day>=G.dates.length-1-G.off)L.push('<div class="soft">You’ve caught up with the real market. Prices hold still from here.</div>');
  const mv=[...m.up.slice(0,1),...m.down.slice(0,1)].map(x=>`<div class="ln"><span>${esc(x.k)}</span><span>${usd(G.retail(x.k,x.p))} ${pct(x.c)}</span></div>`).join('');
  return`${L.join('')}${mv?`<div><small class="soft">Moved overnight, in real life</small>${mv}</div>`:''}<div class="row sb soft"><span>Rent in ${r} ${r===1?'day':'days'}</span>${s.loan>0?`<span>Loan ${usd(s.loan)}, due day ${s.due||TUNE.loanDay}</span>`:''}</div><button class="main" data-a="open">Open the shop</button>`;}
function nightP(){const T=G.s.today,d=G.worth()-(G.s.hist.at(-2)??G.s.w0);return`<div class="row sb"><h2>Closed</h2><span>Worth ${usd(G.worth())} <span class="${d>=0?'up':'down'}">${d>=0?'+':''}${usd(d)}</span></span></div><div><div class="ln"><span>Sales${T.walk?` (${T.walk} from the case)`:''}</span><span class="up">${usd(T.sales)}</span></div><div class="ln"><span>Cards bought</span><span>${usd(-T.spend)}</span></div>${T.rent?`<div class="ln"><span>Rent</span><span class="down">${usd(-T.rent)}</span></div>`:''}${T.loan?`<div class="ln"><span>Loan came due</span><span class="down">${usd(-T.loan)}</span></div>`:''}${T.late?`<div class="ln"><span>The bank will wait a week</span><span class="down">+${usd(T.late)}</span></div>`:''}</div>${G.s.cash<0?`<div class="down">You’re ${usd(-G.s.cash)} short. Mail cards to the wholesaler from Stock to cover it.</div>`:''}<div class="row"><button data-a="report" class="fit">Every deal</button><button class="main" data-a="morning"${G.s.cash<0?' disabled':''}>Sleep</button></div>`;}
function deal(v){
  const pass=`<button class="quiet fit" data-a="pass">${v.t==='sell'||v.t==='box'?'No thanks':'Send away'}</button>`;
  if(v.t==='pickup'){return v.have?`<div class="row">${pass}<button class="main" data-a="hand">Hand it over for ${usd(v.price)}</button></div>`:`<div class="soft">The card isn’t in your stock.</div><button class="main" data-a="pass">Apologize</button>`;}
  if(v.t==='want'||v.t==='theme'){
    if(!v.id){const n=v.t==='want'?G.s.stock.filter(i=>i.k===v.k).length:G.s.stock.filter(i=>G.fits(v,i)).length;
      return`${n?`<button class="main" data-a="pick">${v.t==='want'?`Show ${esc(v.k)}`:`Choose from ${n} ${n===1?'card':'cards'} that fit`}</button>`:`<div class="soft">You have nothing like that in stock.</div>`}<div class="row">${pass}${v.t==='want'?`<button data-a="order">Order it in, ${usd(G.lowest(v.k)+TUNE.post)}</button>`:''}</div>`;}
    const i=G.item(v.id);return`${dial(ui.price,G.value(i))}<div class="row"><button class="fit" data-a="${v.t==='want'?'pass':'unpick'}">${v.t==='want'?'Send away':'Another card'}</button>${v.offer?`<button data-a="takeoffer">Take ${usd(v.offer)}</button>`:''}<button class="main" data-a="say">Ask this</button></div>`;}
  if(v.t==='case'){const i=G.item(v.id);return`${v.hag?dial(ui.price,G.value(i)):''}<div class="row">${pass}${v.offer?`<button data-a="takeoffer">Take ${usd(v.offer)}</button>`:''}<button class="main" data-a="say">${v.hag?'Ask this':`Sell for ${usd(i.tag)}`}</button></div>`;}
  if(v.t==='sell'){const c=v.claim;return`${dial(ui.price,c,{hi:1.2,what:'market, if they’re as described'})}<div class="row">${pass}${v.offer||v.ask?`<button data-a="takeoffer"${(v.offer||v.ask)>G.s.cash?' disabled':''}>Pay ${usd(v.offer||v.ask)}</button>`:''}<button class="main" data-a="say"${ui.price>G.s.cash?' disabled':''}>Offer this</button></div>`;}
  if(v.t==='box')return`<div class="soft">${v.L.length} old cards. You can see three. The rest is luck.</div><div class="row">${pass}<button class="main" data-a="buybox"${v.price>G.s.cash?' disabled':''}>Buy the box, ${usd(v.price)}</button></div>`;
  if(v.t==='trade'){const i=G.item(v.id),g=v.L.reduce((a,x)=>a+G.retail(x.k,x.p)*TUNE.cond[x.says],0);return`<div class="row sb"><button class="fit" data-a="look" data-id="${i.id}">Your ${esc(i.k)}<br><small>${usd(G.value(i))}</small></button><span style="text-align:right">Their ${v.L.length} ${v.L.length===1?'card':'cards'}<br><b>${usd(g)}</b></span></div><div class="row">${pass}<button data-a="more">Ask for cash too</button><button class="main" data-a="swap">Trade${v.offer?` +${usd(v.offer)}`:''}</button></div>`;}
  return'';
}
// ---- customers
function arrive(){
  const v=G.next();ui={};save();if(!v){shell();return;}tab='shop';shell();snd.play('bell');person(v.w,'in');setTimeout(()=>{const e=$('.who');if(e&&e.classList.contains('in'))e.className='who idle';},1000);
  let t;if(v.t==='want')t=line(v.w,'want',{c:v.k});else if(v.t==='theme')t=line(v.w,'theme',{t:v.th.say});else if(v.t==='case'){const i=G.item(v.id);t=line(v.w,'case',{c:i.k});ui.price=i.tag;}
  else if(v.t==='sell'){t=line(v.w,'sell')+' '+(v.ask?line(v.w,'ask',{p:usd(v.ask)}):'');ui.price=tidy(Math.min(v.claim*.5,Math.max(G.s.cash,25)));}else if(v.t==='box')t=line(v.w,'box',{p:usd(v.price)});else if(v.t==='trade')t=line(v.w,'trade',{c:G.item(v.id).k});else t=line(v.w,v.have?'pickup':'pickup',{c:v.k});
  setTimeout(()=>{if(G.s.cur!==v)return;say(t,v);mat();panel();if(v.t!=='want'&&v.t!=='theme')snd.play('deal',v.L?Math.min(5,v.L.length):1);
    if(v.t==='sell')coach('sell','Tap a card to check its wear and what it’s worth');else if(v.t==='theme')coach('theme','Pick a card that fits, then name a price');else if(v.t==='want')coach('want','The red dots are patience. Each “no” costs one');else if(v.t==='box')coach('box','A shoebox is a gamble. Most of it is bulk');},620);
  $('.panel').innerHTML='<div class="soft" style="text-align:center;padding:14px">…</div>';$('.mat').innerHTML='';
}
function done(v,k,f,t,o={}){v.done=v.done||'left';face(f);act(f==='cross'||f==='shock'?'shake':'nod');say(t??line(v.w,k,o),v);mat();panel();refresh();}
function answer(r,v,buying){
  if(r.r==='cash')return toast('You don’t have that much cash');
  if(r.r==='yes'){snd.play(buying?'deal':'cash',3);if(r.price)fly((buying?'−':'+')+usd(r.price),buying?'r':'g');if(r.how==='steal')return done(v,'steal','think',line(v.w,'steal'));return done(v,'yes','happy');}
  if(r.r==='counter'){snd.play('hm');face('think',2600);act('nod');say(line(v.w,r.poor?'broke':'counter',{p:usd(r.price)}),v);panel();return save();}
  if(r.r==='fake'){snd.play('no');return done(v,'fakefound','shock',line(v.w,'fakefound'));}
  if(r.r==='gone'){snd.play('no');return done(v,r.why||'gone',r.rude?'shock':'cross',line(v.w,r.why||'gone'));}
}
const setP=p=>{ui.price=Math.max(5,Math.round(p));const b=$('.panel .big');if(!b)return;b.textContent=usd(ui.price);const r=$('.panel input[type=range]'),ref=+r.dataset.r,o=G.s.cur.t==='sell'?{what:'market, if they’re as described'}:{};$('.rel').textContent=rel(ui.price,ref,o);const lo=.2,hi=+r.dataset.hi;if(document.activeElement!==r||!setP.drag)r.value=(ui.price/ref-lo)/(hi-lo)*100;const t=$('.mat .ptag');if(t)t.textContent=usd(ui.price);const m=$('.panel [data-a=say]');if(m&&G.s.cur.t==='sell')m.disabled=ui.price>G.s.cash;};
// ---- pages
const group=L=>{const M=new Map();for(const i of L){const k=[i.k,i.p,i.c,i.fake&&i.known,!!i.tag&&i.id].join('|');(M.get(k)||M.set(k,[]).get(k)).push(i);}return[...M.values()];};
const tile=(i,n,o={})=>`<button class="slot" data-a="${o.a||'look'}" data-id="${i.id}">${n>1?`<span class="x">×${n}</span>`:''}${card(i.k,{item:i,P:G.P[i.k][i.p]})}<span class="lb">${o.lb??`<b>${i.known?'Fake':usd(G.value(i))}</b>${TUNE.condName[i.c]}${i.tag?' · in case':''}`}</span></button>`;
const SORT={value:['Value',(a,b)=>G.value(b)-G.value(a)],gain:['Profit',(a,b)=>(G.value(b)-b.paid)-(G.value(a)-a.paid)],fresh:['Newest',(a,b)=>b.id-a.id],name:['Name',(a,b)=>a.k<b.k?-1:1]};
function page(){
  const p=$('.page'),s=G.s;if(!p)return;const top=p.scrollTop;let h='';
  if(tab==='case'){const L=s.stock.filter(i=>i.tag).sort((a,b)=>b.tag-a.tag),n=G.slots();
    h=`<div class="head"><div><h2>The glass case</h2><div class="soft">Customers ask for these by name, and passers-by buy them at your price.</div></div><b>${L.length}/${n}</b></div><div class="case"><div class="grid">${L.map(i=>{const f=i.tag/G.value(i);return tile(i,1,{lb:`<span class="tg ${f>1.18?'hi':f<.9?'lo':''}">${usd(i.tag)}</span>`});}).join('')}${Array.from({length:Math.max(0,n-L.length)},()=>`<button class="slot" data-a="fill" aria-label="Add a card"><span class="empty">+</span></button>`).join('')}</div></div><p class="soft" style="margin-top:12px">Red tags sit well above market and sell slowly. Green tags are bargains.</p>`;}
  if(tab==='stock'){const k=ui.sort||'value',L=group(s.stock).sort((a,b)=>SORT[k][1](a[0],b[0])),t=s.stock.reduce((a,i)=>a+(i.known?0:G.value(i)),0),bulk=s.stock.filter(i=>!G.busy(i.id)&&!i.tag&&!i.fake&&G.value(i)<100);
    h=`<div class="head"><div><h2>Stock</h2><div class="soft">${s.stock.length} cards, ${usd(t)} at market</div></div>${bulk.length>3?`<button data-a="bulk">Mail ${bulk.length} bulk cards, ${usd(bulk.reduce((a,i)=>a+G.offer(i),0))}</button>`:''}</div><div class="chips">${Object.entries(SORT).map(([a,b])=>`<button data-a="sort" data-k="${a}" class="${a===k?'on':''}">${b[0]}</button>`).join('')}</div><div class="grid">${L.map(g=>tile(g[0],g.length)).join('')||'<p class="soft">Nothing in stock.</p>'}</div>`;}
  if(tab==='market')h=market();
  if(tab==='office'){const u=Object.entries(UP),h2=s.hist;
    h=`<div class="two"><div class="boxy"><h3>Goals</h3>${GOALS.map(g=>`<div class="goal ${s.done[g.id]?'ok':''}"><span>${s.done[g.id]?'✓':'○'}</span>${g.t}</div>`).join('')}</div><div class="boxy"><h3>The books</h3><div class="ln"><span>Cash</span><span>${usd(s.cash)}</span></div><div class="ln"><span>Cards at market</span><span>${usd(G.worth()-s.cash+s.loan)}</span></div>${s.loan>0?`<div class="ln"><span>Loan, due day ${s.due||TUNE.loanDay}</span><span class="down">${usd(-s.loan)}</span></div>`:''}<div class="ln"><span><b>Worth</b></span><span><b>${usd(G.worth())}</b></span></div><div class="ln"><span>Profit on cards so far</span><span>${usd(s.st.made)}</span></div><div class="ln"><span>Best deal${s.st.bestk?': '+esc(s.st.bestk):''}</span><span class="up">${usd(s.st.best)}</span></div>${h2.length>1?spark(h2):''}${s.loan>0?`<button data-a="repay"${s.cash<5000?' disabled':''}>Pay ${usd(Math.min(s.loan,s.cash,Math.max(5000,Math.floor(s.cash/20000)*10000)))} on the loan</button>`:''}</div>
    <div class="boxy" style="grid-column:1/-1"><h3>Improve the shop</h3>${u.map(([k,x])=>`<div class="row sb"><span><b>${x.n}</b><br><span class="soft">${x.d}</span></span>${s.up[k]?'<b class="up fit">Yours</b>':`<button class="fit" data-a="up" data-k="${k}"${s.cash<x.cost||(x.need&&!s.up[x.need])?' disabled':''}>${usd(x.cost)}</button>`}</div>`).join('')}</div></div>`;}
  p.innerHTML=h;p.scrollTop=top;snug(p);
}
const spark=(L,id)=>{if(L.length<2)return'';const a=Math.min(...L),b=Math.max(...L),r=b-a||1,P=L.map((v,i)=>`${(i/(L.length-1)*300).toFixed(1)},${(48-(v-a)/r*42).toFixed(1)}`),up=L.at(-1)>=L[0];return`<svg class="spark" viewBox="0 0 300 54" preserveAspectRatio="none" aria-hidden="true"><path d="M0 54L${P.join('L')}L300 54Z" fill="${up?'#7fd0a022':'#f08d8622'}"/><path d="M${P.join('L')}" fill="none" stroke="${up?'#7fd0a0':'#f08d86'}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;};
const li=(k,p,r)=>`<button class="li" data-a="mk" data-k="${esc(k)}" data-p="${p}"><span class="pic" style="${artCSS(k)}"></span><span><b>${esc(k)}</b><small>${esc(G.P[k][p].s)} · ${G.P[k][p].y}</small></span><span class="r">${r}</span></button>`;
function mlist(){const q=(ui.q||'').toLowerCase(),L=q?G.pool.filter(([k])=>k.toLowerCase().includes(q)).slice(0,40):G.pool.slice().sort((a,b)=>G.retail(...b)-G.retail(...a)).slice(0,25);return L.map(([k,p])=>li(k,p,`<b>${usd(G.retail(k,p))}</b><small>${pct(G.change(k,p,7))} this week</small>`)).join('')||'<p class="soft">No card by that name in this shop’s world.</p>';}
function market(){const m=G.movers(5,7),r=x=>`<b>${usd(G.retail(x.k,x.p))}</b><small>${pct(x.c)}</small>`,mine=group(G.s.stock.filter(i=>!i.tag&&!i.known)).map(g=>g[0]).filter(i=>G.buylist(i.k,i.p)*TUNE.cond[i.c]>i.paid&&i.paid>0&&G.offer(i)>200).sort((a,b)=>(G.offer(b)-b.paid)-(G.offer(a)-a.paid)).slice(0,4);
  return`<div class="head"><div><h2>Market, ${D()}</h2><div class="soft">Real prices from Card Kingdom, through MTGJSON. Each day here is a real day.</div></div></div><div class="two"><div class="boxy"><h3>Up this week</h3><div class="list">${m.up.map(x=>li(x.k,x.p,r(x))).join('')||'<span class="soft">Nothing moved</span>'}</div></div><div class="boxy"><h3>Down this week</h3><div class="list">${m.down.map(x=>li(x.k,x.p,r(x))).join('')||'<span class="soft">Nothing moved</span>'}</div></div>${mine.length?`<div class="boxy"><h3>The wholesaler wants yours</h3><div class="list">${mine.map(i=>`<button class="li" data-a="look" data-id="${i.id}"><span class="pic" style="${artCSS(i.k)}"></span><span><b>${esc(i.k)}</b><small>You paid ${usd(i.paid)}</small></span><span class="r"><b class="up">${usd(G.offer(i))}</b></span></button>`).join('')}</div></div>`:''}<div class="boxy"><h3>${ui.q?'Found':'Most valuable'}</h3><input type="search" placeholder="Find a card" value="${esc(ui.q||'')}" aria-label="Find a card"><div class="list" id="ml">${mlist()}</div></div></div>`;}
// ---- one card, full size
function look(id,o={}){
  const s=G.s,v=s.cur,mine=G.item(id),i=mine||(v&&v.L||[]).find(x=>x.id===id);if(!i)return;const P=G.P[i.k][i.p],theirs=!mine,said=theirs?i.says:null,c=theirs?said:i.c;ui.look=id;
  const why=v&&theirs&&v.t==='sell';
  over.innerHTML=`<button class="shut" data-a="shut" aria-label="Close">×</button><div class="read"><div class="cw">${card(i.k,{item:i,P,big:1})}</div><div class="inf"><div class="row sb"><span><b>${esc(P.s)}, ${P.y}</b><br><span class="soft">${theirs?`Sold to you as ${TUNE.condName[c]}`:TUNE.condName[c]}</span></span><button class="fit" data-a="light">Hold to the light</button></div>${spark(G.line(i.k,i.p))}<div class="facts"><div><b>${usd(G.retail(i.k,i.p)*TUNE.cond[c])}</b><small>sells for</small></div><div><b>${usd(Math.max(5,G.buylist(i.k,i.p)*TUNE.cond[c]))}</b><small>wholesaler pays</small></div><div>${theirs?`<b>${pct(G.change(i.k,i.p,7))}</b><small>this week</small>`:`<b>${usd(i.paid)}</b><small>you paid</small>`}</div></div>
  ${why?`<div class="row"><button data-a="worn">It’s more worn than that</button><button class="warn" data-a="fake">It’s a fake</button></div>`:''}
  ${mine&&!o.pick&&G.busy(id)?'<p class="soft">On the counter, in front of a customer.</p>':mine&&!o.pick?(i.tag&&ui.tagging!==id?`<div class="row"><button data-a="untag">Take out of the case</button><button data-a="retag">Change price</button></div>`:ui.tagging===id?`${dial(ui.price,G.value(i))}<button class="main" data-a="settag">Put in the case at this price</button>`:i.known?`<button data-a="bin">Throw the fake away</button>`:`<div class="row"><button data-a="mail">Mail for ${usd(G.offer(i))}</button><button class="main" data-a="retag">Put in the case</button></div>`):''}
  ${o.pick?`<button class="main" data-a="choose">Show this one</button>`:''}</div></div>`;snug(over);
}
function mk(k,p){const P=G.P[k][p],all=G.P[k];ui.mk=[k,p];const own=G.s.stock.filter(i=>i.k===k).length;over.innerHTML=`<button class="shut" data-a="shut" aria-label="Close">×</button><div class="read"><div class="cw">${card(k,{P,big:1})}</div><div class="inf"><div><b>${esc(P.s)}, ${P.y}</b>${own?`<br><span class="soft">You have ${own} in stock</span>`:''}</div>${spark(G.line(k,p))}<div class="facts"><div><b>${usd(G.retail(k,p))}</b><small>market</small></div><div><b>${usd(G.buylist(k,p))}</b><small>wholesaler pays</small></div><div><b>${pct(G.change(k,p,30))}</b><small>30 days</small></div></div>${all.length>1?`<div class="chips">${all.map((x,j)=>`<button data-a="mk" data-k="${esc(k)}" data-p="${j}" class="${j===p?'on':''}">${esc(x.s)}</button>`).join('')}</div>`:''}<button class="main" data-a="ws"${G.retail(k,p)+TUNE.post>G.s.cash?' disabled':''}>Order one for ${usd(G.retail(k,p)+TUNE.post)}, here tomorrow</button></div></div>`;snug(over);}
function picker(){const v=G.s.cur,L=v?G.s.stock.filter(i=>G.fits(v,i)):G.s.stock.filter(i=>!i.tag&&!i.known);ui.picking=v?'deal':'case';over.innerHTML=`<button class="shut" data-a="shut" aria-label="Close">×</button><div class="sheet" style="max-width:760px;align-self:start"><h2>${v?'Which one?':'What goes in the case?'}</h2><div class="grid">${group(L).sort((a,b)=>G.value(b[0])-G.value(a[0])).map(g=>tile(g[0],g.length,{a:'picked'})).join('')||'<p class="soft">Nothing here.</p>'}</div></div>`;snug(over);}
const shut=()=>{over.innerHTML='';ui.tagging=0;ui.look=0;};
const sheet=h=>{over.innerHTML=`<div class="sheet">${h}</div>`;};
function menu(){sheet(`<h2>The Penny Sleeve</h2><label>Sounds<input type="range" min="0" max="100" value="${pref.sfx*100}" data-v="sfx"></label><label>Music<input type="range" min="0" max="100" value="${pref.music*100}" data-v="music"></label><button data-a="full">Full screen</button><button data-a="point">Point the way: ${window.__hint.on?'on':'off'}</button><button data-a="how">How the shop works</button><button class="warn" data-a="restart">Start a new shop</button><button class="main" data-a="shut">Back to the counter</button><p class="soft" style="font-size:14px">Prices: Card Kingdom, through <b>MTGJSON</b> (MIT license). Card names and rules text belong to Wizards of the Coast. This is an unofficial, free fan game, not made, endorsed or sponsored by Wizards of the Coast. Paintings and frames are our own.</p>`);}
function how(){sheet(`<h2>How the shop works</h2><p><b>Buy low.</b> People bring in cards. Check each one: worn edges, scratches and creases cut its value. Hold it to the light: a real card glows, a fake stays dark.</p><p><b>Sell high, but not too high.</b> Everyone has a limit. Each “no” costs one red dot of patience. Fair deals build your name, and a known shop gets more and richer customers.</p><p><b>Watch the market.</b> Prices are real and move the way they really did, one day at a time. The wholesaler pays the real buy price at any time.</p><p><b>Fill the case.</b> Priced cards also sell to passers-by.</p><button class="main" data-a="shut">Got it</button>`);}
function report(){const T=G.s.today;sheet(`<h2>Day ${G.s.day+1}</h2><div style="max-height:52dvh;overflow:auto">${T.lines.map(l=>`<div class="ln"><span>${esc(l.t)}: ${esc(l.k)}</span><span>${l.m?usd(l.m):''}${l.g!=null?` <small class="${l.g>=0?'up':'down'}">(${l.g>=0?'+':''}${usd(l.g)})</small>`:''}</span></div>`).join('')||'<p class="soft">A quiet day.</p>'}</div><button class="main" data-a="shut">Close</button>`);}
function grail(){const i=G.s.stock.find(i=>i.k==='Black Lotus');sheet(`<h2>The brass frame is full</h2><div style="width:min(60vw,240px);margin:auto">${i?card(i.k,{item:i,P:G.P[i.k][i.p],big:1}):''}</div><p>For thirty years the frame by the door hung empty. Aunt Penny would have straightened it, stepped back, and gone to make coffee.</p><p>You did it on day ${G.s.day+1}, worth ${usd(G.worth())}. The shop stays open as long as you like.</p><button class="main" data-a="shut">Back to work</button>`);snug(over);}
function lost(){sheet(`<h2>The sign goes dark</h2><p>The bills came and the shop could not cover them, not even with every card sold. You lasted ${G.s.day+1} days.</p><button class="main" data-a="again">Open a new shop</button>`);}
function title(){const has=store.get(KEY),fan=['Serra Angel','Shivan Dragon','Black Lotus','Force of Will','Goblin King'].filter(byName);
  over.innerHTML='';const t=document.createElement('div');t.className='title';t.innerHTML=`<div><div class="fan">${fan.map((n,i)=>`<div class="card-w" style="display:contents">${card(n,{}).replace('style="',`style="--i:${i};`)}</div>`).join('')}</div><h1>The Penny Sleeve</h1><p>Aunt Penny left you her card shop: a box of old cards, $1,000 in the till, a $1,000 loan, and an empty brass frame by the door. She always said it was for a Black Lotus.</p>${has?`<button class="main" data-a="go">Continue, day ${has.day+1}</button><button data-a="again">New shop</button>`:`<button class="main" data-a="go">Unlock the door</button>`}</div>`;document.body.append(t);snug(t);}
// ---- taps
const act_={
  tab(b){if(tab===b.dataset.k)return;tab=b.dataset.k;snd.play('tick');shell();},menu,how,report,shut(){shut();if(tab!=='shop')page();},
  go(){snd.wake();$('.title').remove();if(!pref.seen.how){pref.seen.how=1;store.set(PK,pref);how();}shell();fresh();},
  again(){if(store.get(KEY)&&$('.title')){sheetOver('Start over? Your current shop will be gone.','wipe');return;}act_.wipe();},restart(){sheet(`<h2>Start a new shop?</h2><p>This one will be gone.</p><div class="row"><button data-a="shut">Keep it</button><button class="main" data-a="wipe">Start over</button></div>`);},
  wipe(){snd.wake();$('.title')?.remove();shut();G=new Shop(CARDS,PRICES);ui={};tab='shop';save();shell();},
  open(){G.open();save();snd.play('bell');arrive();},next(){const e=$('.who');if(e)e.hidden=true;arrive();},
  bye(){const e=$('.who');say('',G.s.cur);G.s.cur=null;save();if(e){e.className='who out';}setTimeout(()=>{if(G.s.queue&&G.s.queue.length)arrive();else act_.close();},620);$('.panel').innerHTML='';},
  close(){G.close();ui={};tab='shop';snd.play('shut');shell();refresh();if(G.broke())lost();},
  morning(){if(!G.morning())return;ui={};shell();refresh();snd.play('hm');},
  pass(){const v=G.pass();if(!v)return;snd.play('no');const bad=v.t==='pickup';done(v,'no',bad?'cross':'calm',line(v.w,bad?'late':(v.t==='want'||v.t==='theme')&&!v.id?'nocard':'no'));},
  hand(){const v=G.s.cur;answer(G.hand(),v);},pick(){const v=G.s.cur;if(v.t==='want'){const L=G.s.stock.filter(i=>i.k===v.k);if(group(L).length===1)return act_.set(L[0].id);}picker();},
  set(id){const v=G.s.cur;const i=G.setItem(v,id);ui.price=i.tag||tidy(G.value(i));shut();if(v.t==='theme'&&G.value(i)>v.bud*1.6){say(line(v.w,'broke',{p:usd(tidy(v.bud))}),v);}mat();panel();snd.play('card');coach('price','Slide to set your price, then ask');},
  picked(b){const id=+b.dataset.id;if(ui.picking==='deal')return act_.set(id);ui.tagging=id;ui.price=tidy(G.value(G.item(id))*1.05);look(id);},unpick(){picker();},
  order(){const v=G.s.cur,r=G.order();if(r.r==='cash')return toast('You don’t have enough cash to order it');snd.play('hm');done(v,'ordered','happy',line(v.w,'ordered')+` ${usd(r.price)}, right?`);},
  say(){const v=G.s.cur;if(v.t==='sell')return answer(G.bid(ui.price),v,1);const r=G.ask(ui.price);if(r.r==='counter'&&v.t==='case')v.hag=1;answer(r,v);mat();},
  takeoffer(){const v=G.s.cur;if(v.t==='sell')return answer(G.buy(v.offer||v.ask),v,1);answer(G.sell(v.id,v.offer,'great'),v);},
  buybox(){const v=G.s.cur,L=v.L.slice(),r=G.buy(v.price);if(r.r!=='yes')return answer(r,v,1);answer(r,v,1);reveal(L,v.price);},
  swap(){const v=G.s.cur,r=G.swap(v.offer||0);if(r.r==='yes')r.price=v.offer||0;answer(r,v);},
  more(){const v=G.s.cur,r=G.swap(v.max+1+Math.round(G.value(G.item(v.id))*.1));if(r.r==='counter'){snd.play('hm');face('think',2200);say(r.price?line(v.w,'trademore',{p:usd(r.price)}):line(v.w,'tradeno'),v);panel();save();}else answer(r,v);},
  look(b){look(+b.dataset.id);snd.play('card');},light(b){const r=$('.read');r.classList.toggle('lit');snd.play('light');b.textContent=r.classList.contains('lit')?'Lamp off':'Hold to the light';const i=G.item(ui.look);if(i&&i.fake&&!i.known){i.known=1;i.tag=0;toast('It stays dark. This one is a fake.');save();}},
  fake(){const v=G.s.cur,r=G.call(ui.look);shut();if(r.r==='busted'){snd.play('goal');toast('Good eye. Your reputation went up.');const t=line(v.w,WHO[v.w].shady?'busted':'bustedgood');if(v.done)return done(v,'','shock',t);face('shock',2200);say(t,v);ui.price=tidy(v.claim*.5);mat();panel();refresh();}else if(r.r==='gone')answer({r:'gone'},v);else{face('cross',2400);act('shake');snd.play('no');say(line(v.w,'notfake'),v);refresh();}},
  worn(){const v=G.s.cur,r=G.grade(ui.look);shut();if(r.r==='right'){face('think',2000);snd.play('hm');say(line(v.w,'right'),v);ui.price=tidy(v.claim*.5);panel();mat();save();}else if(r.r==='gone')answer({r:'gone'},v);else{face('cross',2200);act('shake');snd.play('no');say(line(v.w,'notworn'),v);save();}},
  fill(){ui.picking='case';const v=G.s.cur;G.s.cur=null;picker();ui.picking='case';G.s.cur=v;},
  retag(){const i=G.item(ui.look);if(!i.tag&&G.s.stock.filter(x=>x.tag).length>=G.slots())return toast('The case is full. A longer one is for sale in the Office.');ui.tagging=i.id;ui.price=i.tag||tidy(G.value(i)*1.05);look(i.id);},
  settag(){G.tag(ui.tagging,ui.price);snd.play('card');shut();save();if(tab==='shop')panel();else page();refresh();},untag(){G.tag(ui.look,0);shut();page();save();},
  mail(){const n=G.mail([ui.look]);snd.play('cash');shut();toast('Mailed off for '+usd(n));if(tab==='shop')shell();else page();refresh();},bin(){G.bin(ui.look);shut();page();save();},
  bulk(){const n=G.mail(G.s.stock.filter(i=>!G.busy(i.id)&&!i.tag&&!i.fake&&G.value(i)<100).map(i=>i.id));snd.play('cash');toast('Bulk mailed for '+usd(n));page();refresh();},
  sort(b){ui.sort=b.dataset.k;page();},mk(b){mk(b.dataset.k,+b.dataset.p);snd.play('card');},ws(){const c=G.wholesale(...ui.mk);if(c){snd.play('cash');toast('Ordered. It arrives tomorrow.');shut();refresh();page();}},
  up(b){if(G.upgrade(b.dataset.k)){snd.play('goal');page();refresh();}},repay(){const s=G.s;G.repay(Math.min(s.loan,s.cash,Math.max(5000,Math.floor(s.cash/20000)*10000)));snd.play('cash');page();refresh();},
  point(){window.__hint.on=!window.__hint.on;$('#over [data-a=point]').textContent='Point the way: '+(window.__hint.on?'on':'off');},
  full(){const d=document;if(d.fullscreenElement)d.exitFullscreen();else d.documentElement.requestFullscreen?.().catch(()=>toast('Full screen isn’t available here'));},
  dn(){setP(tidy(ui.price-1)===ui.price?ui.price-step(ui.price-1):Math.min(ui.price-5,ui.price-step(ui.price-1)));},upp(){setP(ui.price+step(ui.price));},
};
function sheetOver(t,a){const d=$('.title>div');d.insertAdjacentHTML('beforeend',`<p>${t}</p><button data-a="${a}">Yes, start over</button>`);d.querySelector('[data-a=again]').remove();}
function reveal(L,paid){const v=L.reduce((a,i)=>a+G.value(i),0);L=L.slice().sort((a,b)=>G.value(a)-G.value(b));setTimeout(()=>{over.innerHTML=`<div class="sheet" style="max-width:760px"><h2>Inside the shoebox</h2><p>${L.length} cards, worth <b class="${v>=paid?'up':'down'}">${usd(v)}</b>. You paid ${usd(paid)}.</p><div class="grid">${L.map(i=>tile(i,1)).reverse().join('')}</div><button class="main" data-a="shut">Into the stock</button></div>`;snug(over);snd.play('deal',6);if(v>paid*1.6)setTimeout(()=>snd.play('goal'),500);},700);}
let hold;const stop=()=>{clearInterval(hold);clearTimeout(hold);hold=0;};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b){if(e.target===over&&over.querySelector('.shut'))act_.shut();return;}if(b.disabled||b.hasAttribute('data-hold'))return;snd.wake();act_[b.dataset.a]?.(b);});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-hold]');if(!b)return;e.preventDefault();snd.wake();const f=()=>{act_[b.dataset.a]();snd.play('tick');};f();stop();hold=setTimeout(()=>{hold=setInterval(f,70);},380);});
for(const k of['pointerup','pointercancel','blur'])window.addEventListener(k,stop);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&over.querySelector('[data-a=shut]'))act_.shut();const b=document.activeElement;if((e.key==='Enter'||e.key===' ')&&b?.hasAttribute('data-hold'))act_[b.dataset.a]();});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.v){pref[t.dataset.v]=t.value/100;store.set(PK,pref);snd.prefs(pref);if(t.dataset.v==='sfx')snd.play('tick');}else if(t.dataset.r){setP.drag=1;const ref=+t.dataset.r,hi=+t.dataset.hi;setP(tidy(ref*(.2+(hi-.2)*t.value/100)));setP.drag=0;}else if(t.type==='search'){ui.q=t.value;$('#ml').innerHTML=mlist();}});
// ---- start
(async()=>{
  const j=u=>fetch(u).then(r=>r.json());[CARDS,PRICES,CROP]=await Promise.all([j('cards.json'),j('prices.json'),j('img/crop.json')]);setCards(CARDS);
  const s=store.get(KEY);G=new Shop(CARDS,PRICES,s&&s.v===1?s:null);if(G.s.phase==='open'&&!G.s.queue)G.s.queue=[];if(s)save();
  if(G.s.cur&&!ui.price){const v=G.s.cur;ui.price=v.t==='sell'?tidy(v.claim*.5):v.id&&G.item(v.id)?(G.item(v.id).tag||tidy(G.value(G.item(v.id)))):0;ui.say=v.done?'':({want:line(v.w,'want',{c:v.k}),theme:line(v.w,'theme',{t:v.th?.say}),sell:line(v.w,'sell'),box:line(v.w,'box',{p:usd(v.price||0)}),trade:G.item(v.id)?line(v.w,'trade',{c:G.item(v.id).k}):'',case:G.item(v.id)?line(v.w,'case',{c:G.item(v.id).k}):'',pickup:line(v.w,'pickup',{c:v.k})})[v.t];}
  // ten seconds without a tap: ring the button that moves the day on
  idleHint(()=>$('.title')?firstOf('.title .main','.title button'):over.firstElementChild?firstOf('#over .main','#over .slot'):tab!=='shop'?firstOf('.tabs [data-k=shop]'):firstOf('.panel .main','.panel [data-a=pass]','.panel button'));
  shell();title();window.__ps={get G(){return G;},act:act_,get ui(){return ui;},shell,arrive};
})();
