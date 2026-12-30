// The rules of the shop. No drawing in here, so bots can play it in Node.
// Money is in cents. A stock item is {id,k,p,c,fake,paid,day,tag}: k card, p printing, c condition 0 NM .. 3 worn, tag the price in the case.
export const TUNE={
  start:100000,loan:100000,loanDay:14,rentEvery:7,rent:7500,
  cond:[1,.85,.65,.42],condName:['Near Mint','Lightly Played','Played','Heavily Played'],
  slots:[8,14,22],visits:[7,12],post:100,
  mail:[.94,.98,1], // the wholesaler pays the real buy price, a little less for worn cards on top of condition
};
export const UP={
  case1:{n:'Longer glass case',d:'14 places in the case instead of 8.',cost:25000},
  case2:{n:'Corner glass case',d:'22 places in the case.',cost:90000,need:'case1'},
  sign:{n:'Bigger neon sign',d:'One more customer every day.',cost:30000},
  tables:{n:'New play tables',d:'One more customer every day, and more players among them.',cost:70000},
  coffee:{n:'Good coffee',d:'Customers haggle one round longer.',cost:18000},
  ad:{n:'“We buy collections” ad',d:'More people come in to sell, with better cards.',cost:45000},
};
export const WHO={
  dex:{n:'Dex',say:'plays fast red decks',buy:[.86,1.12],sell:[.50,.72],pat:3,bud:[1500,13000],w:1.1},
  marge:{n:'Marge',say:'clearing out her grandson’s closet',buy:[1,1.2],sell:[.28,.55],pat:4,bud:[1500,9000],w:.9,naive:1},
  ron:{n:'Big Ron',say:'collects the oldest printings',buy:[1,1.24],sell:[.68,.85],pat:4,bud:[6000,250000],w:1},
  priya:{n:'Priya',say:'has a tournament on Saturday',buy:[.92,1.08],sell:[.62,.78],pat:3,bud:[4000,60000],w:1.1},
  walter:{n:'Walter',say:'buys cards the way others buy stocks',buy:[.80,.96],sell:[.72,.86],pat:5,bud:[20000,1500000],w:.7},
  tank:{n:'Tank',say:'has one true love: Goblins',buy:[1,1.3],sell:[.5,.7],pat:4,bud:[1500,30000],w:1},
  imani:{n:'Imani',say:'buys cards for the paintings',buy:[1.05,1.4],sell:[.5,.7],pat:4,bud:[2000,45000],w:1},
  ollie:{n:'Ollie',say:'has birthday money',buy:[.95,1.25],sell:[.4,.7],pat:3,bud:[400,2500],w:1,kid:1},
  sid:{n:'Sid',say:'“knows a guy”',buy:[.7,.9],sell:[.30,.55],pat:3,bud:[2000,60000],w:.55,shady:1},
  june:{n:'June',say:'builds a new Commander deck every week',buy:[.95,1.16],sell:[.55,.75],pat:4,bud:[2000,50000],w:1.1},
};
export const GOALS=[
  {id:'g1',t:'Sell your first card',f:s=>s.st.sold>=1},
  {id:'g2',t:'Price 6 cards in the glass case',f:s=>s.stock.filter(i=>i.tag).length>=6},
  {id:'g3',t:'Buy cards from a customer',f:s=>s.st.bought>=1},
  {id:'g4',t:'Pay back the $1,000 loan',f:s=>s.loan<=0},
  {id:'g5',t:'Be worth $5,000 in cash and cards',f:(s,g)=>g.worth()>=500000},
  {id:'g6',t:'Own a single card worth $500',f:(s,g)=>s.stock.some(i=>!i.fake&&g.value(i)>=50000)},
  {id:'g7',t:'Be worth $25,000',f:(s,g)=>g.worth()>=2500000},
  {id:'g8',t:'Hang a real Black Lotus in the brass frame',f:s=>s.stock.some(i=>i.k==='Black Lotus'&&!i.fake)},
];
export const usd=c=>{const a=Math.abs(Math.round(c)),s=a>=100000?Math.round(a/100).toLocaleString('en-US'):(a/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});return (c<0?'−$':'$')+s;};
export const tidy=c=>{c=Math.max(25,c);const s=c<200?5:c<1000?25:c<5000?50:c<20000?100:c<100000?500:2500;return Math.round(c/s)*s;};
export const step=c=>c<200?10:c<1000?25:c<3000?50:c<10000?200:c<50000?1000:5000;

export class Shop{
  constructor(cards,prices,save,seed){
    this.C=Object.fromEntries(cards.map(c=>[c.n,c]));this.P=prices.cards;this.dates=prices.dates;this.off=Math.max(0,Math.min(30,this.dates.length-45));this.names=Object.keys(this.P).filter(n=>this.C[n]);
    this.pool=this.names.flatMap(k=>this.P[k].map((_,p)=>[k,p]));
    this.s=save||{v:1,seed:seed??(Math.random()*2**31|0),day:0,phase:'morning',cash:TUNE.start,rep:20,loan:TUNE.loan,stock:[],up:{},post:[],orders:[],done:{},nid:1,st:{sold:0,bought:0,best:0,spent:0,made:0,fakes:0},hist:[],queue:null,cur:null,today:null};
    if(!save){this.opening();this.s.w0=this.worth();}
  }
  // a small steady random source that is saved with the game
  r(){let t=this.s.seed=(this.s.seed+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
  rr(a,b){return a+(b-a)*this.r();}
  one(l){return l[Math.floor(this.r()*l.length)];}
  // --- prices
  d(day=this.s.day){return Math.max(0,Math.min(day+this.off,this.dates.length-1));} // a month of history lies behind day one
  date(day=this.s.day){return this.dates[this.d(day)];}
  line(k,p){return this.P[k][p].r.slice(0,this.d()+1);}
  retail(k,p,day){return this.P[k][p].r[this.d(day)];}
  buylist(k,p,day){return this.P[k][p].b[this.d(day)];}
  value(i,day){return Math.round(this.retail(i.k,i.p,day)*TUNE.cond[i.c]);}
  offer(i){return i.fake?0:Math.max(5,Math.round(this.buylist(i.k,i.p)*TUNE.cond[i.c]));}
  worth(){return this.s.cash+this.s.stock.reduce((a,i)=>a+(i.fake?0:this.value(i)),0)-this.s.loan;}
  change(k,p,n=1){const a=this.retail(k,p,this.s.day-n),b=this.retail(k,p);return a?b/a-1:0;}
  slots(){return TUNE.slots[this.s.up.case2?2:this.s.up.case1?1:0];}
  stars(){return Math.min(5,Math.floor(this.s.rep/20)+1);}
  rep(n){if(n>0)n*=.62*(1-this.s.rep/125);this.s.rep=Math.max(0,Math.min(100,this.s.rep+n));if(this.s.today)this.s.today.rep+=n;} // each new star is harder to earn
  // --- cards out of thin air
  draw(lo,hi,f){const L=this.pool.filter(([k,p])=>{const v=this.retail(k,p);return v>=lo&&v<=hi&&(!f||f(this.C[k],this.P[k][p]));});return L.length?this.one(L):null;}
  make(k,p,paid=0,c){if(c==null){const q=this.r();c=q<.42?0:q<.75?1:q<.93?2:3;}return{id:this.s.nid++,k,p,c,fake:0,paid,day:this.s.day,tag:0};}
  opening(){for(let i=0;i<22;i++){const q=i<8?[200,600]:i<17?[600,2000]:[2000,6000],z=this.draw(...q);if(z)this.s.stock.push(this.make(z[0],z[1],Math.round(this.retail(...z)*.5)));}}
  item(id){return this.s.stock.find(i=>i.id===id);}
  take(id){const n=this.s.stock.findIndex(i=>i.id===id);return this.s.stock.splice(n,1)[0];}
  // --- the day
  open(){
    const s=this.s;s.phase='open';let n=TUNE.visits[0]+Math.round((TUNE.visits[1]-TUNE.visits[0])*s.rep/100)+(s.up.sign?1:0)+(s.up.tables?1:0);
    s.today={sales:0,spend:0,sold:0,bought:0,rep:0,from:s.cash,lines:[],walk:0};
    const q=[];for(const o of s.orders.filter(o=>o.due<=s.day))q.push({o});s.orders=s.orders.filter(o=>o.due>s.day);
    let last=null;const ids=Object.keys(WHO);
    while(q.length<n){let w=ids.map(i=>[i,WHO[i].w*(i===last?0:q.some(x=>x.w===i)?.35:1)*(s.up.tables&&/priya|dex|june/.test(i)?1.4:1)]),t=this.r()*w.reduce((a,x)=>a+x[1],0),i=0;while((t-=w[i][1])>0)i++;q.push({w:last=w[i][0]});}
    s.queue=q;s.cur=null;
  }
  scale(){return (1+Math.pow(this.s.rep/100,1.5)*2.4)*Math.min(12,1+(this.s.st.turn||0)/1000000);} // richer customers as the shop gets known: by reputation, and by all it ever sold
  next(){
    const s=this.s;s.cur=null;if(!s.queue||!s.queue.length)return null;const q=s.queue.shift();let v=null;
    if(q.o)v=this.pickup(q.o);
    for(let i=0;i<8&&!v;i++)v=this.visit(q.w);
    if(!v)return this.next();
    v.pat=v.pat??WHO[v.w].pat+(s.up.coffee?1:0);v.said=[];s.cur=v;return v;
  }
  pickup(o){const L=this.s.stock.filter(i=>i.k===o.k&&!i.fake);return{w:o.w,t:'pickup',k:o.k,price:o.price,have:L.length?L.sort((a,b)=>a.c-b.c)[0].id:0,pat:1};}
  visit(w){
    const s=this.s,W=WHO[w],q=this.r(),bud=Math.round(this.rr(...W.bud)*this.scale()),pay=this.rr(...W.buy),take=this.rr(...W.sell),tagged=s.stock.filter(i=>i.tag);
    const sells=w==='marge'?.80:w==='sid'?.75:w==='walter'?.35:w==='ollie'?.12:s.up.ad?.36:.28;
    if(q<sells){
      if(w!=='ollie'&&w!=='sid'&&s.day>0&&this.r()<(w==='marge'?.30:.12))return this.box(w);
      return this.seller(w,take,bud);
    }
    if(w!=='sid'&&w!=='marge'&&this.r()<.14&&s.stock.length>6){const t=this.trader(w,pay,take);if(t)return t;}
    if(tagged.length&&this.r()<.5){
      const L=tagged.filter(i=>{const v=this.value(i);return i.tag<=v*pay*1.35&&i.tag<=bud*1.3&&this.taste(w,i)>.5;});if(L.length){const i=L.sort((a,b)=>b.tag/this.value(b)*-1+a.tag/this.value(a))[Math.floor(this.r()*Math.min(3,L.length))];return{w,t:'case',id:i.id,max:Math.min(bud*1.2,Math.round(this.value(i)*pay*this.like(w,i)))};}
    }
    const a=this.r()<(w==='imani'||w==='ollie'||w==='tank'?.2:.55)?this.wantCard(w):null;
    if(a)return{w,t:'want',k:a,pay,bud:Math.max(bud,Math.round(this.lowest(a)*pay*1.1))};
    let th;for(let i=0;i<4;i++){th=this.theme(w);if(s.stock.some(x=>this.fits({t:'theme',th},x)))break;if(i===3&&this.r()<.75)return null;}return{w,t:'theme',th,pay,bud:Math.max(bud,400)};
  }
  lowest(k){return Math.min(...this.P[k].map((_,p)=>this.retail(k,p)));}
  wantCard(w){ // mostly things the shop has, sometimes things it could order
    const s=this.s,L=[...new Set(s.stock.filter(i=>!i.fake&&this.taste(w,i)>.5&&this.value(i)>=250&&this.value(i)<=WHO[w].bud[1]*this.scale()).map(i=>i.k))];
    if(L.length&&this.r()<.66)return this.one(L);
    const hi=WHO[w].bud[1]*this.scale()*.8,z=this.draw(400,hi,(c,p)=>this.taste(w,{k:c.n,p:0})>.5);return z&&z[0];
  }
  taste(w,i){const c=this.C[i.k],P=this.P[i.k][i.p]||{};
    if(w==='tank')return c.S.includes('Goblin')||/Goblin/.test(c.n+c.x)?2:c.k.includes('R')?.7:.2;
    if(w==='dex')return c.k.includes('R')||c.v<=1?1:.35;if(w==='ron')return P.y&&P.y<=1997?1.2:.2;
    if(w==='june')return /Legendary/.test(c.t)||c.T.includes('Land')||c.T.includes('Artifact')?1.1:.6;
    if(w==='walter')return this.retail(i.k,i.p)>=4000?1:.1;if(w==='imani')return c.T.includes('Creature')||c.T.includes('Land')?1:.55;return .8;}
  like(w,i){return w==='tank'&&this.taste(w,i)>1?1.08:w==='ron'&&this.P[i.k][i.p].y<=1994?1.05:1;}
  theme(w){
    const col={W:'white',U:'blue',B:'black',R:'red',G:'green'},k=this.one([...'WUBRG']);
    const T={dragon:['a Dragon, or anything with wings and fire',c=>/Dragon/.test(c.t)||/flying/i.test(c.x)&&c.k.includes('R')],angel:['an Angel, or something holy',c=>/Angel/.test(c.t)||c.k==='W'],water:['a card with water in the painting',c=>c.k.includes('U')||/Island|River|Lake|Delta|Coast|Strand/.test(c.n)],
      place:['a painting of a place, no people',c=>c.T.includes('Land')],goblin:['Goblins. Any Goblins',c=>/Goblin/.test(c.n+c.t)],cheapcool:['something cool. A monster!',c=>c.T.includes('Creature')],
      color:[`something ${col[k]} for my deck`,c=>c.k.includes(k)],land:['lands for my deck',c=>c.T.includes('Land')],artifact:['an artifact with some history',c=>c.T.includes('Artifact')],old:['anything printed before 1996',(c,p)=>p.y<=1995],inv:['one card worth more than my car payment. $40 and up',(c,p,v)=>v>=4000],cheap:['a one-drop or a cheap spell',c=>c.v<=1&&!c.T.includes('Land')],creature:['a good creature',c=>c.T.includes('Creature')]};
    const by={dex:['color','cheap'],marge:['angel','place'],ron:['old'],priya:['color','land','creature'],walter:['inv'],tank:['goblin'],imani:['dragon','angel','water','place'],ollie:['cheapcool','dragon'],sid:['old','inv'],june:['land','artifact','color','creature']};
    const id=this.one(by[w]);return{id,k,say:T[id][0]};
  }
  fits(v,i){
    const c=this.C[i.k],P=this.P[i.k][i.p];if(v.t==='want')return i.k===v.k;const col=v.th.k;
    switch(v.th.id){case'dragon':return /Dragon/.test(c.t)||(/flying/i.test(c.x)&&c.k.includes('R'));case'angel':return /Angel/.test(c.t)||c.k==='W';case'water':return c.k.includes('U')||/Island|River|Lake|Delta|Coast|Strand/.test(c.n);case'place':case'land':return c.T.includes('Land');case'goblin':return /Goblin/.test(c.n+c.t);case'cheapcool':case'creature':return c.T.includes('Creature');case'color':return c.k.includes(col);case'artifact':return c.T.includes('Artifact');case'old':return P.y<=1995;case'inv':return this.retail(i.k,i.p)>=4000;case'cheap':return c.v<=1&&!c.T.includes('Land');}
  }
  seller(w,take,bud){
    const s=this.s,W=WHO[w],n=w==='walter'?1:1+Math.floor(this.r()*(w==='marge'?5:3.2)),cap=(w==='walter'?140000:w==='ollie'?2000:w==='sid'?40000:14000)*this.scale()*(s.up.ad?1.5:1),L=[];
    for(let i=0;i<n;i++){const hi=cap*Math.pow(this.r(),1.5)+300,lo=w==='walter'?10000:150,z=this.draw(Math.max(lo,hi*.35),Math.max(hi,lo*2),(c,p)=>w==='marge'?p.y<=1999:w==='ron'?p.y<=1997:w==='tank'?!/Goblin/.test(c.n+c.t):1);if(!z)continue;const it=this.make(z[0],z[1]);it.says=it.c;
      if(w==='sid'){if(this.r()<.42&&this.retail(...z)>=600)it.fake=1;it.says=Math.max(0,it.c-(this.r()<.7?1+Math.floor(this.r()*2):0));}else if(this.r()<.16)it.says=Math.max(0,it.c-1);L.push(it);}
    if(!L.length)return null;const claim=L.reduce((a,i)=>a+this.retail(i.k,i.p)*TUNE.cond[i.says],0),real=L.reduce((a,i)=>a+this.value(i),0);
    return{w,t:'sell',L,min:Math.round(claim*take*(W.shady?.9:1)),claim,real,ask:this.r()<.45||W.shady?tidy(claim*Math.min(.92,take*this.rr(1.25,1.6))):0};
  }
  box(w){
    const n=12+Math.floor(this.r()*9),L=[];for(let i=0;i<n;i++){const q=this.r(),z=q<.60?this.draw(35,300):q<.88?this.draw(300,2000):q<.98?this.draw(2000,9000*this.scale()):this.draw(9000*this.scale(),50000*this.scale());if(z)L.push(this.make(z[0],z[1]));}
    const v=L.reduce((a,i)=>a+this.value(i),0),mean=n*1300*(.6+.4*this.scale());return{w,t:'box',L,see:3,price:tidy(Math.max(600,mean*this.rr(.45,.8))),v};
  }
  trader(w,pay,take){
    const L=this.s.stock.filter(i=>!i.fake&&this.value(i)>=1000&&this.value(i)<=WHO[w].bud[1]*this.scale()&&this.taste(w,i)>.5);if(!L.length)return null;const i=this.one(L),v=this.value(i),give=[];let g=0;
    for(let t=0;t<14&&g<v*.82&&give.length<4;t++){const z=this.draw(Math.max(60,(v-g)*.2),(v-g)*1.02);if(!z)break;const x=this.make(z[0],z[1],0,this.r()<.6?0:1);if(g+this.value(x)>v*1.12)continue;x.says=x.c;give.push(x);g+=this.value(x);}
    if(g<v*.55)return null;return{w,t:'trade',id:i.id,L:give,cash:0,max:Math.max(0,Math.round(v*pay-g))};
  }
  // --- talking money. Each answer: {r:'yes'|'counter'|'no'|'gone', price}
  sure(v){v.pat--;return v.pat<=0;}
  setItem(v,id){const i=this.item(id);v.id=id;v.max=Math.min(v.bud,Math.round(this.value(i)*v.pay*this.like(v.w,i)*(v.t==='theme'&&this.taste(v.w,i)>1?1.04:1)));v.low=0;return i;}
  ask(price){ // you name a price for card v.id
    const v=this.s.cur,m=v.max;
    if(price<=m){return this.sell(v.id,price,price<=m*.84?'great':'ok');}
    if(price>m*1.75||this.sure(v)){if(price>m*1.75){this.rep(-1);v.pat=0;}return this.leave('high',price>m*1.75);}
    v.low=Math.max(v.low||0,Math.round(m*(v.low?.93:.82)));v.offer=Math.min(tidy(v.low),price);if(v.offer>m)v.offer=Math.floor(m);return{r:'counter',price:v.offer,poor:m>=v.bud};
  }
  sell(id,price,how){
    const i=this.item(id),v=this.s.cur,s=this.s;
    if(i.fake&&(this.value(i)>=1500||this.r()<.5)){this.take(id);this.rep(-6);if(v)v.done='fake';s.today&&s.today.lines.push({t:'A customer spotted a fake',k:i.k,m:0});return{r:'fake'};}
    this.take(id);s.cash+=price;s.st.turn=(s.st.turn||0)+price;s.st.sold++;s.st.made+=price-i.paid;if(s.today){s.today.sales+=price;s.today.sold++;s.today.lines.push({t:'Sold',k:i.k,m:price,g:price-i.paid});}
    if(price-i.paid>s.st.best){s.st.best=price-i.paid;s.st.bestk=i.k;}this.rep(how==='great'?2:1);if(v){v.done='sold';v.got=price;}this.goals();return{r:'yes',price,how};
  }
  bid(price){ // you offer to buy v.L
    const v=this.s.cur,W=WHO[v.w];if(price>this.s.cash)return{r:'cash'};
    if(price>=v.min||(v.offer&&price>=v.offer))return this.buy(price);
    if(price<v.min*.5){v.pat-=2;this.rep(-1);}else v.pat--;
    if(v.pat<=0)return this.leave('low');
    v.last=v.last?v.last-(v.last-v.min)*.5:Math.max(v.min*1.28,v.ask||0);v.offer=Math.max(v.min,Math.min(tidy(v.last),v.offer||1e12));return{r:'counter',price:v.offer};
  }
  buy(price){
    const v=this.s.cur,s=this.s,W=WHO[v.w];if(price>s.cash)return{r:'cash'};s.cash-=price;const base=v.L.reduce((a,i)=>a+Math.max(1,this.value(i)),0);
    for(const i of v.L){i.paid=Math.round(price*Math.max(1,this.value(i))/base);delete i.says;i.day=s.day;s.stock.push(i);}
    s.st.bought+=v.L.length;s.st.spent+=price;s.today.spend+=price;s.today.bought+=v.L.length;s.today.lines.push({t:v.t==='box'?'Bought a shoebox':'Bought',k:v.L.length>1?v.L.length+' cards':v.L[0].k,m:-price});
    let how='ok';if(v.t==='sell'){const f=price/Math.max(1,v.real);if(W.naive||W.kid){if(f<.42){how='steal';this.rep(-3);}else if(f>=.6){how='fair';this.rep(3);}else this.rep(1);}else this.rep(f>=.75?2:1);}else this.rep(1);
    v.done='bought';this.goals();return{r:'yes',price,how};
  }
  call(id){ // "this one is a fake"
    const v=this.s.cur,i=v.L.find(x=>x.id===id);if(i.fake){v.L=v.L.filter(x=>x.id!==id);this.s.st.fakes++;this.rep(4);const c=this.retail(i.k,i.p)*TUNE.cond[i.says];v.min=Math.round(v.min*Math.max(0,v.claim-c)/v.claim);v.claim-=c;v.ask=v.ask?tidy(v.claim*.5):0;v.offer=0;v.last=0;if(!v.L.length){v.done='busted';}return{r:'busted'};}
    v.pat-=2;this.rep(-2);if(v.pat<=0){v.done='left';return{r:'gone'};}return{r:'wrong'};
  }
  grade(id){ // "this is more worn than you said"
    const v=this.s.cur,i=v.L.find(x=>x.id===id);if(i.c>i.says){const o=this.retail(i.k,i.p)*TUNE.cond[i.says],n=this.value(i);v.min=Math.round(v.min*(v.claim-o+n)/v.claim);v.claim+=n-o;i.says=i.c;if(v.ask)v.ask=tidy(v.ask*.85);v.offer=0;v.last=0;return{r:'right'};}
    v.pat--;if(v.pat<=0){v.done='left';this.rep(-1);return{r:'gone'};}return{r:'wrong'};
  }
  swap(extra=0){const v=this.s.cur,s=this.s;if(extra>v.max){if(this.sure(v))return this.leave('high');v.offer=Math.max(0,Math.floor(tidy(v.max*.8)));if(v.offer>v.max||v.max<50)v.offer=0;return{r:'counter',price:v.offer};}
    const i=this.take(v.id),b=v.L.reduce((a,x)=>a+this.value(x),0)+extra;s.cash+=extra;for(const x of v.L){x.paid=Math.round(i.paid*this.value(x)/b);delete x.says;s.stock.push(x);}s.today.sales+=extra;s.today.lines.push({t:'Traded away',k:i.k,m:extra});s.st.sold++;s.st.bought+=v.L.length;this.rep(2);v.done='traded';this.goals();return{r:'yes',price:extra};}
  order(){ // you don't have it: order it in for them
    const v=this.s.cur,s=this.s,p=this.P[v.k].map((_,p)=>p).sort((a,b)=>this.retail(v.k,a)-this.retail(v.k,b))[0],cost=this.retail(v.k,p)+TUNE.post,price=tidy(Math.min(v.bud,cost*Math.max(1.06,Math.min(1.18,v.pay+.05))));
    if(cost>s.cash)return{r:'cash'};s.cash-=cost;s.today.spend+=cost;s.post.push({k:v.k,p,c:0,paid:cost,due:s.day+1});s.orders.push({w:v.w,k:v.k,price,due:s.day+2});s.today.lines.push({t:'Ordered in',k:v.k,m:-cost});this.rep(1);v.done='ordered';return{r:'yes',price,cost};}
  leave(why,rude){const v=this.s.cur;v.done='left';return{r:'gone',why,rude};}
  pass(){const v=this.s.cur;if(!v.done){v.done='left';if(v.t==='pickup'){this.rep(-4);}}return v;}
  hand(){const v=this.s.cur;return this.sell(v.have,v.price,'great');}
  // --- case, wholesaler, upgrades
  tag(id,price){const i=this.item(id);if(price&&!i.tag&&this.s.stock.filter(x=>x.tag).length>=this.slots())return false;i.tag=price;this.goals();return true;}
  mail(ids){let t=0;for(const id of ids){const i=this.item(id);if(!i||i.fake||this.busy(id))continue;t+=this.offer(i);const o=this.offer(i);this.take(id);if(this.s.today&&this.s.phase==='open')this.s.today.lines.push({t:'Mailed off',k:i.k,m:o,g:o-i.paid});this.s.st.made+=o-i.paid;}this.s.cash+=t;return t;}
  bin(id){if(!this.busy(id))this.take(id);}
  busy(id){const v=this.s.cur;return!!v&&!v.done&&(v.id===id||v.have===id);} // it lies on the counter in front of a customer
  wholesale(k,p){const c=this.retail(k,p)+TUNE.post;if(c>this.s.cash)return 0;this.s.cash-=c;this.s.post.push({k,p,c:0,paid:c,due:this.s.day+1});return c;}
  upgrade(u){const U=UP[u];if(this.s.up[u]||U.cost>this.s.cash||(U.need&&!this.s.up[U.need]))return false;this.s.cash-=U.cost;this.s.up[u]=1;return true;}
  repay(n){n=Math.min(n,this.s.loan,this.s.cash);this.s.cash-=n;this.s.loan-=n;this.goals();return n;}
  goals(){const s=this.s,N=GOALS.filter(g=>!s.done[g.id]&&g.f(s,this));for(const g of N){s.done[g.id]=s.day+1;s.fresh=(s.fresh||[]).concat(g.id);}return N;}
  // --- closing time
  close(){
    const s=this.s,T=s.today;s.cur=null;s.queue=null;
    for(const i of s.stock.filter(i=>i.tag)){const f=i.tag/Math.max(1,this.value(i)),want=Math.max(0,Math.min(.5,(1.35-f)*.75))*(.5+s.rep/130)*(this.value(i)>20000?.35:this.value(i)>5000?.6:1);if(!i.fake&&this.r()<want){this.take(i.id);s.cash+=i.tag;s.st.turn=(s.st.turn||0)+i.tag;T.walk++;T.sales+=i.tag;T.sold++;s.st.sold++;s.st.made+=i.tag-i.paid;T.lines.push({t:'Sold from the case',k:i.k,m:i.tag,g:i.tag-i.paid});}}
    T.rent=0;if((s.day+1)%TUNE.rentEvery===0){T.rent=TUNE.rent+(s.up.case1?1500:0)+(s.up.case2?3000:0)+(s.up.tables?2500:0);s.cash-=T.rent;}
    if(s.loan>0&&s.day+1>=(s.due||TUNE.loanDay)){ // the bank takes what it can; the rest waits a week and costs a twentieth more
      T.loan=Math.max(0,Math.min(s.loan,s.cash));s.cash-=T.loan;s.loan-=T.loan;if(s.loan>0){T.late=Math.round(s.loan*.05);s.loan+=T.late;s.due=s.day+1+TUNE.rentEvery;}}
    s.phase='night';this.goals();s.hist.push(this.worth());T.end=s.cash;return T;
  }
  broke(){return this.s.cash<0&&this.s.stock.reduce((a,i)=>a+this.offer(i),0)+this.s.cash<0;}
  morning(){
    const s=this.s;if(s.cash<0)return false;s.day++;s.phase='morning';s.today=null;s.news=[];
    for(const o of s.post.filter(o=>o.due<=s.day)){const i=this.make(o.k,o.p,o.paid,o.c);s.stock.push(i);s.news.push(o.k);}s.post=s.post.filter(o=>o.due>s.day);this.goals();return true;
  }
  movers(n=4,back=1){const L=this.pool.filter(([k,p])=>this.retail(k,p)>=300).map(([k,p])=>({k,p,c:this.change(k,p,back)})).filter(x=>Math.abs(x.c)>.004).sort((a,b)=>b.c-a.c);return{up:L.slice(0,n).filter(x=>x.c>0),down:L.slice(-n).reverse().filter(x=>x.c<0)};}
}
