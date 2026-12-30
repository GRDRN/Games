// The rules of the shop, with people walking about in it. No drawing here, so test players can run it in Node.
import{TUNE as T,PROD,COST,FIX,LOTS,UP,STAFF,PEOPLE}from'./data.js';
export const DEP=8,CTR={x:4.9,z:6.25,w:2.1,d:.62},TILL={x:4.9,z:7.05},FRONT={x:4.9,z:5.55},DOOR={x:1.8,z:8},DROP={x:3.4,z:9.3},BIN={x:.42,z:7.55},FRAME={x:.6,z:7.93},SIGN={x:2.62,z:7.9},STAFFDOOR={x:1.35,z:0};
const QUEUE=[[4.9,5.55],[4.22,5.42],[3.54,5.40],[2.95,5.02],[2.95,4.36],[2.95,3.70],[2.95,3.04],[2.95,2.4]];
const KEEP=[[.8,6.3,2.8,8.2],[3.55,5.0,6.35,8],[.5,-.9,2.2,.95],[-.1,7.1,.8,8.1]]; // where nothing may be built: door, counter, stockroom door, bin
const C=.2,OX=-3.2,OZ=-4.2,NX=104,NZ=76; // walking grid
export const usd=(c,b)=>{const a=Math.abs(Math.round(c));return(c<0?'−$':'$')+(a%100===0&&!b||a>=1000000?Math.round(a/100).toLocaleString('en-US'):(a/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}));};
export const near25=c=>Math.max(25,Math.round(c/25)*25);
export const need=l=>Math.round(T.xp[0]*Math.pow(l,T.xp[1]));
export class Sim{
  constructor(cards,prices,save,seed){
    this.C=Object.fromEntries(cards.map(c=>[c.n,c]));this.P=prices.cards;this.dates=prices.dates;this.pool=Object.keys(this.P).filter(n=>this.C[n]).flatMap(k=>this.P[k].map((_,p)=>[k,p]));
    this.ev=[];this.people=[];this.trip=0;this.fields=new Map;this.till=null;this.van=null;this.spawn=3;
    this.s=save||{v:2,seed:seed??(Math.random()*2**31|0),day:1,t:T.open,open:0,cash:T.cash,rep:30,lv:1,xp:0,nid:1,lots:0,up:{},staff:{},own:{},price:{},fix:[],box:[],cards:[],done:{},st:{sold:0,served:0,packs:0,best:0,built:0,made:0},log:null,hist:[],frame:0};
    if(!save){this.own('ember');this.own('sleeve');this.newBox('fix','wall',1,[2.35,0,4.1],.2);this.newBox('prod','ember',24,[3.5,0,3.9],-.3);this.newBox('prod','sleeve',24,[4.05,0,3.4],.25);this.fresh();}
    if(!this.s.log)this.fresh();for(const b of this.s.box)if(b.at==='hand'){b.at='floor';b.x=3;b.z=4.5;}
    this.grid();
  }
  fresh(){this.s.log={sales:0,items:0,served:0,lost:0,goods:0,fix:0,wages:0,other:0,play:0,from:this.s.cash,xp:0,why:{}};}
  own(p){this.s.own[p]=1;this.s.price[p]??=PROD[p].m;}
  r(){const s=this.s;let t=s.seed=(s.seed+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
  one(l){return l[Math.floor(this.r()*l.length)];}
  say(k,o={}){this.ev.push({k,...o});}
  get W(){return 7+this.s.lots*2.6;}get SW(){return this.s.up.store?6.6:3.4;}
  // ---- market. Boxed goods drift a little; single cards follow their real daily prices
  date(){return this.dates[Math.min(this.s.day-1,this.dates.length-1)];}
  market(p){const d=this.s.day,i=Object.keys(PROD).indexOf(p),w=Math.sin(d*.37+i*1.9)*.045+Math.sin(d*.113+i*4.1)*.05;return near25(PROD[p].m*(1+w));}
  cost(p){return Math.round(this.market(p)*COST)*PROD[p].box;}
  card(k,p){const L=this.P[k][p].r;return L[Math.min(this.s.day-1,L.length-1)];}
  // ---- the floor plan
  inside(x,z){return x>=.12&&x<=this.W-.12&&z>=.12&&z<=DEP-.12||(x>=.12&&x<=this.SW-.12&&z>=-3.38&&z<=-.12)||(x>.78&&x<1.92&&z>-.3&&z<.3)||(x>1.22&&x<2.38&&z>7.7&&z<8.4)||(x>-3&&x<this.W+2&&z>=8.35&&z<=10.4);}
  rect(f,m=0){const F=FIX[f.k],q=f.r%2,w=q?F.d:F.w,d=q?F.w:F.d;return[f.x-w/2-m,f.z-d/2-m,f.x+w/2+m,f.z+d/2+m];}
  solid(){return[[CTR.x-CTR.w/2,CTR.z-CTR.d/2,CTR.x+CTR.w/2,CTR.z+CTR.d/2],[BIN.x-.2,BIN.z-.2,BIN.x+.2,BIN.z+.2],...this.s.fix.map(f=>this.rect(f))];}
  grid(){ // cells a person's middle can stand on
    const g=this.g=new Uint8Array(NX*NZ),S=this.solid();for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=OX+i*C,z=OZ+j*C;g[j*NX+i]=this.inside(x,z)&&!S.some(r=>x>r[0]-.17&&x<r[2]+.17&&z>r[1]-.17&&z<r[3]+.17)?1:0;}
    this.fields.clear();this.ver=(this.ver||0)+1;
  }
  cell(x,z){let i=Math.round((x-OX)/C),j=Math.round((z-OZ)/C);if(this.g[j*NX+i])return j*NX+i;let b=-1,bd=9;for(let a=-4;a<=4;a++)for(let e=-4;e<=4;e++){const n=(j+e)*NX+i+a,d=a*a+e*e;if(d<bd*bd&&i+a>=0&&i+a<NX&&j+e>=0&&j+e<NZ&&this.g[n]&&d<(bd=Math.min(bd,99))**2){if(b<0||d<this._d){b=n;this._d=d;}}}return b;}
  field(x,z){ // steps from everywhere to one spot, kept until something is moved
    const c=this.cell(x,z);if(c<0)return null;let f=this.fields.get(c);if(f)return f;f=new Float32Array(NX*NZ).fill(1e9);const Q=[[c]];f[c]=0;let cur=[c];const N=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
    const heap=[c];let h=0;while(h<heap.length){const n=heap[h++],i=n%NX,j=n/NX|0;for(const[a,b,w]of N){const m=(j+b)*NX+i+a;if(i+a<0||i+a>=NX||j+b<0||j+b>=NZ||!this.g[m])continue;if(a&&b&&(!this.g[j*NX+i+a]||!this.g[(j+b)*NX+i]))continue;const d=f[n]+w;if(d<f[m]-.01){f[m]=d;heap.push(m);}}if(heap.length>400000)break;}
    if(this.fields.size>90)this.fields.clear();this.fields.set(c,f);return f;}
  reach(x,z,X=DOOR.x,Z=7.2){const f=this.field(X,Z),c=this.cell(x,z);return!!f&&c>=0&&f[c]<1e8;}
  fronts(f){const F=FIX[f.k],a=f.r*Math.PI/2,o=(lx,lz)=>[f.x+lx*Math.cos(a)+lz*Math.sin(a),f.z-lx*Math.sin(a)+lz*Math.cos(a)],k=F.d/2+.34;return F.seats?[o(0,k),o(0,-k)]:f.k==='isle'?[o(0,k),o(0,-k)]:[o(0,k)];}
  at(f,lx,lz){const a=f.r*Math.PI/2;return[f.x+lx*Math.cos(a)+lz*Math.sin(a),f.z-lx*Math.sin(a)+lz*Math.cos(a)];}
  canPlace(k,x,z,r,skip){ // '' or the reason it can't stand here
    const t={k,x,z,r},q=this.rect(t),store=z<0;
    if(store?(q[0]<0||q[2]>this.SW||q[1]<-3.5||q[3]>-.05):(q[0]<0||q[2]>this.W||q[1]<0||q[3]>DEP))return'It has to fit inside the shop';
    if(store&&!FIX[k].hold&&!FIX[k].charm)return'Customers can’t get in here. Put it in the shop';
    if(KEEP.some(b=>q[0]<b[2]&&q[2]>b[0]&&q[1]<b[3]&&q[3]>b[1]))return'Keep the door and the counter clear';
    if(this.s.fix.some(f=>{if(f.id===skip)return 0;const b=this.rect(f);return q[0]<b[2]-.01&&q[2]>b[0]+.01&&q[1]<b[3]-.01&&q[3]>b[1]+.01;}))return'Something is already standing here';
    const old=this.s.fix;this.s.fix=[...old.filter(f=>f.id!==skip),t];this.grid();let bad='';const F=FIX[k];
    if(!F.charm||F.coins)for(const[a,b]of this.fronts(t))if(!this.free(a,b)||!this.reach(a,b))bad='Leave room to stand in front of it';
    if(!bad&&!(this.reach(FRONT.x,FRONT.z)&&this.reach(TILL.x,TILL.z)&&this.reach(1.35,-1.2)))bad='That would block the way';
    if(!bad)for(const f of old)if(f.id!==skip&&f.k!=='plant'&&!this.fronts(f).some(([a,b])=>this.reach(a,b)))bad='That would block another shelf';
    this.s.fix=old;this.grid();return bad;
  }
  free(x,z){const i=Math.round((x-OX)/C),j=Math.round((z-OZ)/C);return!!this.g[j*NX+i];}
  // ---- cartons and furniture
  newBox(kind,k,n,[x,y,z],a=0){const b={id:this.s.nid++,kind,k,n,at:'floor',x,y,z,a};this.s.box.push(b);return b;}
  get held(){return this.s.box.find(b=>b.at==='hand');}
  box(id){return this.s.box.find(b=>b.id===id);}fixo(id){return this.s.fix.find(f=>f.id===id);}
  lift(id){const b=this.box(id);if(!b||this.held||this.moving)return false;b.at='hand';delete b.rack;this.say('lift',{b});return true;}
  drop(x,z){const b=this.held;if(!b)return false;b.at='floor';let y=0;for(const o of this.s.box)if(o!==b&&o.at==='floor'&&Math.hypot(o.x-x,o.z-z)<.34)y=Math.max(y,o.y+(o.kind==='fix'?.16:.36));if(y>1.1)return b.at='hand',false;b.x=x;b.z=z;b.y=y;b.a=(this.r()-.5)*.5;this.say('thud');return true;}
  settle(){for(const b of this.s.box.filter(b=>b.at==='floor').sort((a,b)=>a.y-b.y)){let y=0;for(const o of this.s.box)if(o!==b&&o.at==='floor'&&o.y<b.y&&Math.hypot(o.x-b.x,o.z-b.z)<.34)y=Math.max(y,o.y+(o.kind==='fix'?.16:.36));b.y=y;}}
  bin(){const b=this.held;if(!b||b.kind!=='prod'||b.n>0)return false;this.s.box=this.s.box.filter(o=>o!==b);this.say('bin');this.mark('bin');return true;}
  build(x,z,r){ // put the held flat pack here
    const b=this.held;if(!b||b.kind!=='fix')return'Nothing to build';const bad=this.canPlace(b.k,x,z,r);if(bad)return bad;const F=FIX[b.k];this.s.box=this.s.box.filter(o=>o!==b);
    const f={id:this.s.nid++,k:b.k,x,z,r,step:0,...(F.slots?{slot:F.slots.map(()=>null)}:{}),...(F.hold?{hold:Array(F.hold).fill(0)}:{}),...(F.cards?{card:Array(F.cards).fill(0)}:{})};this.s.fix.push(f);this.grid();this.say('build',{f});return'';}
  bolt(id){const f=this.fixo(id);if(!f||f.step>=FIX[f.k].steps)return false;f.step++;this.say('bolt',{f});if(f.step>=FIX[f.k].steps){this.s.st.built++;this.say('built',{f});this.mark('built_'+f.k);this.gain(4);}return true;}
  ready(f){return f.step>=FIX[f.k].steps;}
  move(id,x,z,r){const f=this.fixo(id),bad=this.canPlace(f.k,x,z,r,id);if(bad)return bad;Object.assign(f,{x,z,r});this.grid();this.say('thud');return'';}
  sellFix(id){const f=this.fixo(id);if(f.slot?.some(s=>s&&s.n)||f.hold?.some(h=>h)||f.card?.some(c=>c))return'Empty it first';this.s.cash+=Math.round(FIX[f.k].cost*T.resale);this.s.fix=this.s.fix.filter(o=>o!==f);this.grid();this.say('cash');return'';}
  room(p){return PROD[p].grid.reduce((a,b)=>a*b,1);}
  why(f,i,p){const s=f.slot[i],F=FIX[f.k];if(!this.ready(f))return'Finish building it first';if(PROD[p].cold&&!F.slots[i].cold)return'Drinks go in the fridge';if(!PROD[p].cold&&F.slots[i].cold)return'The fridge is for drinks';if(PROD[p].grid[1]*PROD[p].h>.36)return'Too tall';if(s&&s.n&&s.p!==p)return'Another product is on this space';if(s&&s.p===p&&s.n>=this.room(p))return'This space is full';return'';}
  shelve(id,i){const b=this.held,f=this.fixo(id);if(!b||b.kind!=='prod'||b.n<1)return'The carton is empty';const w=this.why(f,i,b.k);if(w)return w;const s=f.slot[i];if(!s||s.p!==b.k)f.slot[i]={p:b.k,n:0};f.slot[i].n++;b.n--;this.say('place',{f,i,p:b.k});if(f.slot[i].n>=this.room(b.k)||!b.n)this.mark('stock');return'';}
  unshelve(id,i){const b=this.held,f=this.fixo(id),s=f.slot[i];if(!b||!s||!s.n||b.kind!=='prod'||(b.k!==s.p&&b.n)||b.n>=PROD[s.p].box)return false;b.k=s.p;b.n++;s.n--;if(!s.n)f.slot[i]=null;this.say('place',{f,i,p:b.k,back:1});return true;}
  store(id){const b=this.held,f=this.fixo(id);if(!b||b.kind!=='prod'||!this.ready(f))return'Only cartons of goods go on the rack';const i=f.hold.indexOf(0);if(i<0)return'The rack is full';f.hold[i]=b.id;b.at='rack';b.rack=f.id;this.say('thud');this.mark('stored');return'';}
  unstore(id,i){const f=this.fixo(id),n=f.hold[i];if(!n||this.held)return false;f.hold[i]=0;return this.lift(n);}
  setPrice(p,c){this.s.price[p]=near25(c);this.mark('price');this.say('tag',{p});}
  // ---- buying
  order(list){ // [[kind,key,count]]
    let c=list.length?(this.s.up.van?0:T.fee):0;for(const[k,p,n]of list)c+=n*(k==='fix'?FIX[p].cost:this.cost(p));if(!list.length)return'Nothing chosen';if(c>this.s.cash)return'Not enough cash';if(this.van&&this.van.L.length>14)return'The van is full. Wait for it';
    this.s.cash-=c;for(const[k,p,n]of list)this.s.log[k==='fix'?'fix':'goods']+=n*(k==='fix'?FIX[p].cost:this.cost(p));this.s.log.other+=this.s.up.van?0:T.fee;this.van=this.van||{t:this.s.up.van?3:T.van,L:[]};for(const[k,p,n]of list)for(let i=0;i<n;i++)this.van.L.push([k,p]);this.say('order');this.mark('order');return'';}
  deliver(){let i=0;for(const[k,p]of this.van.L){const x=DROP.x+(i%4)*.72-.6,z=DROP.z-.3+(Math.floor(i/4)%2)*.62;let y=0;for(const o of this.s.box)if(o.at==='floor'&&Math.hypot(o.x-x,o.z-z)<.34)y=Math.max(y,o.y+(o.kind==='fix'?.16:.36));this.newBox(k,p,k==='fix'?1:PROD[p].box,[x,y,z],(this.r()-.5)*.25);i++;}this.van=null;this.say('van');}
  licence(p){const L=PROD[p];if(this.s.own[p]||this.s.lv<L.lv||this.s.cash<L.fee)return false;this.s.cash-=L.fee;this.s.log.other+=L.fee;this.own(p);this.mark('licence');this.say('good');return true;}
  upgrade(u){const U=UP[u];if(this.s.up[u]||this.s.lv<U.lv||this.s.cash<U.cost)return false;this.s.cash-=U.cost;this.s.log.other+=U.cost;this.s.up[u]=1;this.grid();this.say('good',{big:u==='store'});return true;}
  lot(){const L=LOTS[this.s.lots];if(!L||this.s.lv<L.lv||this.s.cash<L.cost)return false;this.s.cash-=L.cost;this.s.log.other+=L.cost;this.s.lots++;this.grid();this.mark('expand');this.say('good',{big:1});return true;}
  hire(k){const H=STAFF[k];if(this.s.staff[k]){delete this.s.staff[k];return true;}if(this.s.lv<H.lv||this.s.cash<H.hire)return false;this.s.cash-=H.hire;this.s.log.wages+=H.hire;this.s.staff[k]=1;this.mark('hire');this.mark(k);this.say('good');return true;}
  rentNow(){return T.rent+this.s.lots*T.lotRent+(this.s.up.store?1500:0);}
  bills(){let w=0;for(const k in this.s.staff)w+=STAFF[k].wage;return{rent:this.rentNow(),power:T.power+this.s.fix.filter(f=>f.k==='cooler'||f.k==='arcade').length*250,wages:w};}
  // ---- boosters and single cards
  themed(t){this._t??={};return this._t[t]??=this.pool.filter(([k,p])=>{const c=this.C[k],y=this.P[k][p].y;return t==='OLD'?y<=1996:t==='LA'?c.T.includes('Artifact')||c.T.includes('Land'):[...t].some(q=>c.k.includes(q));});}
  rip(p){ // five cards; the last is the rare one, now and then worth far more than the booster
    const L=this.themed(PROD[p].pack),m=PROD[p].m,out=[];const pick=t=>{let b=null,bd=1e9;for(let i=0;i<46;i++){const z=this.one(L),d=Math.abs(Math.log(this.card(...z)/t))+this.r()*.15;if(d<bd&&!out.some(o=>o.k===z[0])){bd=d;b=z;}}return b;};
    for(let i=0;i<5;i++){const t=i<3?m*.05+20*this.r():i===3?m*(.10+.15*this.r()):m*.17*Math.pow(1/(this.r()+.0012),.72);const z=pick(Math.max(35,t));if(z)out.push({id:this.s.nid++,k:z[0],p:z[1]});}
    return out;}
  openPack(){const b=this.held;if(!b||!PROD[b.k]?.pack||b.n<1)return null;b.n--;const L=this.rip(b.k);this.s.cards.push(...L);this.s.st.packs++;const top=Math.max(...L.map(c=>this.card(c.k,c.p)));if(top>this.s.st.best){this.s.st.best=top;this.s.st.bestk=L.find(c=>this.card(c.k,c.p)===top).k;}this.mark('pack');this.say('rip');return L;}
  inCase(id){return this.s.fix.some(f=>f.card&&f.card.includes(id));}
  show(f,i,id){const c=this.s.cards.find(c=>c.id===id);c.ask??=near25(this.card(c.k,c.p)*1.03);f.card[i]=id;this.mark('single');this.say('place');}
  sellBulk(ids){let t=0;for(const id of ids){const i=this.s.cards.findIndex(c=>c.id===id);if(i<0||this.inCase(id))continue;const c=this.s.cards[i],L=this.P[c.k][c.p].b;t+=Math.max(5,L[Math.min(this.s.day-1,L.length-1)]);this.s.cards.splice(i,1);}this.s.cash+=t;this.s.log.sales+=t;if(t)this.say('cash');return t;}
  lotus(){const L=this.P['Black Lotus'];if(!L)return 1e12;const i=Math.min(this.s.day-1,L[0].r.length-1);return Math.min(...L.map(x=>x.r[i]));}
  buyLotus(){const c=this.lotus();if(this.s.frame||this.s.cash<c)return false;this.s.cash-=c;this.s.frame=1;this.say('good');return true;}
  hang(){if(this.s.frame!==1)return false;this.s.frame=2;this.mark('lotus');this.say('grail');return true;}
  // ---- growing
  mark(k){if(!this.s.done[k]){this.s.done[k]=this.s.day;this.say('mark',{m:k});}}
  gain(x){const s=this.s;s.xp+=x;s.log.xp+=x;while(s.xp>=need(s.lv)){s.xp-=need(s.lv);s.lv++;this.say('level',{lv:s.lv});}}
  rep(n,why){const s=this.s;s.rep=Math.max(0,Math.min(100,s.rep+(n>0?n*(1-s.rep/118):n)));if(why)s.log.why[why]=(s.log.why[why]||0)+1;}
  stars(){return Math.max(1,Math.min(5,Math.floor(this.s.rep/20)+1));}
  charm(){return Object.keys(this.s.up).reduce((a,u)=>a+(UP[u].charm||0),0)+Math.min(26,this.s.fix.reduce((a,f)=>a+(FIX[f.k].charm||0)*(this.ready(f)?1:0),0));}
  stocked(){const S={};for(const f of this.s.fix)if(f.slot&&this.ready(f))f.slot.forEach((s,i)=>{if(s&&s.n)(S[s.p]??=[]).push([f,i]);});return S;}
  // ---- the day
  setOpen(){const s=this.s;if(s.over)return false;s.open=1;this.spawn=1.2;this.say('open');this.mark('open');return true;}
  shut(){this.s.open=0;this.say('shut');}
  endDay(){const s=this.s,b=this.bills(),L=s.log;for(const f of s.fix)if(FIX[f.k].coins&&this.ready(f)){const c=Math.round(FIX[f.k].coins*(.6+.8*this.r())/25)*25;L.play+=c;s.cash+=c;}
    Object.assign(L,{rent:b.rent,power:b.power});L.wages+=b.wages;s.cash-=b.rent+b.power+b.wages;L.end=s.cash;L.day=s.day;this.people=[];this.till=null;s.hist.push(s.cash);this.mark('close');s.over=1;this.say('night');return L;}
  morning(){const s=this.s;s.day++;s.t=T.open;s.open=0;s.over=0;if(this.van)this.deliver();this.fresh();if(this.s.cash<0||(this.s.cash<16000&&!this.s.box.some(b=>b.kind==='prod'&&b.n)&&!Object.keys(this.stocked()).length)){this.s.cash+=20000;this.s.log.from=this.s.cash;this.s.tin=(this.s.tin||0)+1;this.say('tin');}this.say('morning');}
  broke(){return this.s.cash<0;}
  hours(){const t=this.s.t,h=Math.floor(t),m=Math.floor((t-h)*6)*10;return`${(h+11)%12+1}:${String(m).padStart(2,'0')} ${h<12?'am':'pm'}`;}
  tick(dt){
    const s=this.s;if(this.van&&(this.van.t-=dt)<=0)this.deliver();
    if(s.open&&s.t<T.close){s.t=Math.min(T.close,s.t+dt/T.hour);if(s.t>=T.close){this.say('late');s.open=0;}
      this.spawn-=dt;if(this.spawn<=0){const var_=Object.keys(this.stocked()).length,rush=1+.35*Math.sin((s.t-9)/10*Math.PI*2-2.2),rate=(T.rate[0]+T.rate[1]*s.lv+T.rate[2]*var_+T.rate[3]*this.charm())*(.55+s.rep/90)*rush;this.spawn=T.hour/rate*(.55+.9*this.r());if(this.people.filter(p=>!p.staff).length<T.most)this.enter();}}
    this.crew(dt);for(const p of this.people)this.mind(p,dt);this.people=this.people.filter(p=>!p.gone);
  }
  closed(){return!this.s.open&&!this.people.some(p=>!p.staff);}
  enter(){
    const s=this.s,here=new Set(this.people.map(p=>p.w)),L=Object.keys(PEOPLE).filter(w=>!here.has(w)),w=L.length?this.one(L):this.one(Object.keys(PEOPLE));
    const p={id:++this.trip,w,x:DOOR.x+(this.r()-.5)*5-1,z:9.7+this.r()*.5,a:Math.PI,v:0,sp:1.05+this.r()*.3,cart:[],st:'in',wait:T.patience*(s.up.music?1.5:1),t:0,mood:0,list:[]};
    const S=this.stocked(),have=Object.keys(S),n=1+Math.floor(Math.pow(this.r(),1.3)*(3.4+Math.min(2,s.lv*.12)));
    for(let i=0;i<n;i++){const all=Object.keys(PROD).filter(q=>s.own[q]),src=have.length&&this.r()<.84?have:all;let t=this.r()*src.reduce((a,q)=>a+PROD[q].want,0),q=src[0];for(q of src)if((t-=PROD[q].want)<=0)break;if(!p.list.some(l=>l.p===q))p.list.push({p:q,n:PROD[q].m<900?1+Math.floor(this.r()*2.6):1});}
    const cs=s.fix.filter(f=>f.card&&this.ready(f)&&f.card.some(c=>c));if(cs.length&&this.r()<.34)p.list.push({c:1});
    const tb=s.fix.filter(f=>f.k==='table'&&this.ready(f));if(tb.length&&this.r()<.30)p.play=1;
    this.people.push(p);this.go(p,DOOR.x,7.3);p.st='in';return p;
  }
  go(p,x,z){p.gx=x;p.gz=z;p.f=null;p.arr=0;p.stuck=0;}
  walk(p,dt){ // true when there
    const d=Math.hypot(p.gx-p.x,p.gz-p.z);if(d<.07||(d<.32&&p.stuck>1.2)){p.v=0;return true;}
    let tx=p.gx,tz=p.gz;if(d>.34){const f=this.field(p.gx,p.gz);if(f){let c=this.cell(p.x,p.z);for(let k=0;k<3;k++){const i=c%NX,j=c/NX|0;let b=c;for(let a=-1;a<=1;a++)for(let e=-1;e<=1;e++){const m=(j+e)*NX+i+a;if(this.g[m]&&f[m]<f[b]&&(!a||!e||(this.g[j*NX+i+a]&&this.g[(j+e)*NX+i])))b=m;}if(b===c)break;c=b;if(k===1||f[c]<1.5){}}tx=OX+(c%NX)*C;tz=OZ+(c/NX|0)*C;if(f[c]<2){tx=p.gx;tz=p.gz;}}}
    let vx=tx-p.x,vz=tz-p.z,l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;
    for(const o of this.people)if(o!==p&&!o.sit){const ax=p.x-o.x,az=p.z-o.z,q=Math.hypot(ax,az);if(q<.46&&q>.001){const k=(.46-q)*1.7*(o.v>.1?1:.55);vx+=ax/q*k+az/q*k*.6;vz+=az/q*k-ax/q*k*.6;}}
    if(this.me&&!p.staff){const ax=p.x-this.me.x,az=p.z-this.me.z,q=Math.hypot(ax,az);if(q<.5&&q>.001){const k=(.5-q)*2;vx+=ax/q*k+az/q*k;vz+=az/q*k-ax/q*k;}}
    l=Math.hypot(vx,vz)||1;const v=p.sp*Math.min(1,d*3+.25),nx=p.x+vx/l*v*dt,nz=p.z+vz/l*v*dt,ok=(x,z)=>this.free(x,z)||!this.free(p.x,p.z);
    const ox=p.x,oz=p.z;if(ok(nx,nz)){p.x=nx;p.z=nz;}else if(ok(nx,p.z))p.x=nx;else if(ok(p.x,nz))p.z=nz;
    const m=Math.hypot(p.x-ox,p.z-oz)/Math.max(dt,.001);p.v+=(m-p.v)*Math.min(1,dt*8);p.stuck=m<.2?p.stuck+dt:Math.max(0,p.stuck-dt*2);if(p.stuck>4){const c=this.field(p.gx,p.gz);if(c){p.x=p.x*.7+tx*.3;p.z=p.z*.7+tz*.3;}p.stuck=2;}
    this.face(p,Math.atan2(vx,vz),dt);return false;}
  face(p,a,dt){let d=((a-p.a)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;p.a+=d*Math.min(1,dt*9);}
  talk(p,k,o){p.say=k;p.sayt=3.4;this.say('talk',{p,line:k,...o});}
  next(p){ // the next thing on their list, or the till, or home
    const S=this.stocked();while(p.list.length){const l=p.list[0];
      if(l.c){const L=this.s.fix.filter(f=>f.card&&this.ready(f)&&f.card.some(c=>c));if(!L.length){p.list.shift();continue;}p.tf=this.one(L);const[a,b]=this.fronts(p.tf)[0];p.ti=-1;this.go(p,a+(this.r()-.5)*.6,b);p.st='go';return;}
      const L=S[l.p];if(!L){p.list.shift();p.miss=(p.miss||0)+1;if(this.r()<.5){this.talk(p,'not_stocked',{q:l.p});}this.rep(-.5,'empty');continue;}
      const[f,i]=this.one(L),q=FIX[f.k].slots[i],F=FIX[f.k];const[a,b]=this.at(f,q.x*.9,(F.d/2+.36)*q.side);p.tf=f;p.ti=i;this.go(p,a,b);p.st='go';return;}
    if(p.play){const t=this.s.fix.find(f=>f.k==='table'&&this.ready(f)&&[0,1].some(i=>!this.people.some(o=>o.seat===f.id+':'+i)));p.play=0;if(t){const i=this.people.some(o=>o.seat===t.id+':0')?1:0;p.seat=t.id+':'+i;const[a,b]=this.fronts(t)[i];p.tf=t;p.si=i;this.go(p,a,b);p.st='tosit';return;}}
    if(p.cart.length){p.st='queue';p.qt=0;}else{if(p.miss||p.dear)this.lose(p);p.st='leave';this.go(p,DOOR.x+(this.r()-.5)*.3,8.9);}
  }
  lose(p){this.s.log.lost++;}
  line(){return this.people.filter(p=>p.st==='queue').sort((a,b)=>a.qn-b.qn);}
  mind(p,dt){
    if(p.sayt>0&&(p.sayt-=dt)<=0)p.say='';p.t+=dt;const s=this.s;
    if(p.st==='in'){if(this.walk(p,dt)){this.say('bell');p.st='look';p.t=0;if(this.r()<.35)this.talk(p,'hello');}}
    else if(p.st==='look'){if(p.t>.5)this.next(p);}
    else if(p.st==='go'){if(!this.s.fix.includes(p.tf)){this.next(p);return;}if(this.walk(p,dt)){p.st='pick';p.t=0;p.reach=0;}}
    else if(p.st==='pick'){const f=p.tf,q=p.ti>=0&&FIX[f.k].slots?FIX[f.k].slots[p.ti]:{x:0,z:0,side:1};this.face(p,Math.atan2(f.x-p.x,f.z-p.z),dt);if(p.t<1.1)return;this.choose(p);}
    else if(p.st==='queue'){
      if(!p.qn)p.qn=++this.trip;const L=this.line(),i=L.indexOf(p),q=QUEUE[Math.min(i,QUEUE.length-1)];if(p.qi!==i){p.qi=i;this.go(p,q[0],q[1]);}
      const there=this.walk(p,dt);if(there)this.face(p,i===0?0:Math.atan2(QUEUE[i-1>=0?Math.min(i-1,7):0][0]-p.x,(QUEUE[i-1>=0?Math.min(i-1,7):0][1]-p.z)||.01),dt);
      if(there&&i===0){if(!this.till){p.st='pay';this.till={p,L:p.cart.map(c=>({...c,ok:0})),step:'scan',sum:0,t:0};this.say('till');}}
      p.wait-=dt*(i===0?.6:1);if(p.wait<14&&!p.warn){p.warn=1;this.talk(p,'slow_queue');}if(p.wait<=0){for(const c of p.cart)this.back(c);p.cart=[];this.rep(-4,'queue');this.lose(p);p.mood=-1;p.st='leave';this.go(p,DOOR.x,8.9);}}
    else if(p.st==='pay'){this.face(p,0,dt);p.wait-=dt*.45;if(p.wait<=0&&this.till?.p===p&&this.till.step==='scan'&&!this.till.L.some(c=>c.ok)){for(const c of p.cart)this.back(c);p.cart=[];this.till=null;this.rep(-4,'queue');this.lose(p);p.mood=-1;p.st='leave';this.go(p,DOOR.x,8.9);this.say('tillgone');}}
    else if(p.st==='tosit'){if(!s.fix.includes(p.tf)){p.seat='';this.next(p);return;}if(this.walk(p,dt)){p.sit=1;p.st='sit';p.t=0;p.for=24+this.r()*26;const[a,b]=this.at(p.tf,0,(p.si?-1:1)*.62);p.x=a;p.z=b;s.cash+=300;s.log.play+=300;this.gain(1);if(this.r()<.5)this.talk(p,'wants_to_play');this.say('coin');}}
    else if(p.st==='sit'){this.face(p,Math.atan2(p.tf.x-p.x,p.tf.z-p.z),dt);if(p.t>p.for||!s.fix.includes(p.tf)||!s.open&&p.t>6){p.sit=0;p.seat='';const[a,b]=this.fronts(p.tf)[p.si];p.x=a;p.z=b;const S=Object.keys(this.stocked()).filter(q=>PROD[q].cat==='Snacks'||PROD[q].pack);if(s.open&&S.length&&this.r()<.7)p.list.push({p:this.one(S),n:1+Math.floor(this.r()*2)});this.next(p);}}
    else if(p.st==='leave'){if(this.walk(p,dt)){if(p.far)p.gone=1;else{p.far=1;this.go(p,this.r()<.5?-2.6:this.W+1.6,9.9);}}}
  }
  chance(ratio){return Math.max(0,Math.min(1,1-(ratio-T.dear[0])*T.dear[1]));}
  choose(p){
    const l=p.list.shift(),f=p.tf,s=this.s;
    if(l.c){const L=f.card.filter(c=>c);if(L.length){const id=this.one(L),c=s.cards.find(c=>c.id===id),v=this.card(c.k,c.p),ok=this.r()<this.chance(c.ask/v)*.8;if(ok){p.cart.push({c:id,k:c.k,cp:c.p,price:c.ask,v});f.card[f.card.indexOf(id)]=0;p.mood=1;this.say('take',{p});}else if(c.ask>v*1.12){p.dear=1;this.talk(p,'too_dear');}}p.st='look';p.t=0;return;}
    const q=f.slot[p.ti];if(!q||q.p!==l.p||!q.n){l.again=(l.again||0)+1;if(l.again<2)p.list.unshift(l);p.st='look';p.t=0;return;}
    const ratio=s.price[l.p]/this.market(l.p);if(this.r()<this.chance(ratio)){const n=Math.min(l.n+(ratio<.85&&this.r()<.4?1:0),q.n);for(let i=0;i<n;i++)p.cart.push({p:l.p,price:s.price[l.p]});q.n-=n;if(!q.n){f.slot[p.ti]=null;this.say('empty',{f,i:p.ti,q:l.p});}this.say('take',{p,f});if(ratio<.88&&this.r()<.4)this.talk(p,'bargain');}
    else{p.dear=1;this.rep(-.7,'dear');if(this.r()<.75)this.talk(p,'too_dear');}
    p.st='look';p.t=.1;
  }
  back(c){if(c.c){const f=this.s.fix.find(f=>f.card&&f.card.includes(0));if(f)f.card[f.card.indexOf(0)]=c.c;return;}for(const f of this.s.fix)if(f.slot)for(const q of f.slot)if(q&&q.p===c.p&&q.n<this.room(c.p)){q.n++;return;}const S=this.s.fix.find(f=>f.slot&&f.slot.some((q,i)=>!q&&!this.why(f,i,c.p)));if(S){const i=S.slot.findIndex((q,i)=>!q&&!this.why(S,i,c.p));S.slot[i]={p:c.p,n:1};}}
  // ---- the till
  scan(i){const t=this.till;if(!t||t.step!=='scan')return false;const L=this.s.up.scan?t.L.filter(c=>!c.ok):[t.L[i]].filter(c=>c&&!c.ok);if(!L.length)return false;for(const c of L){c.ok=1;t.sum+=c.price;}this.say('beep');if(t.L.every(c=>c.ok)){t.step='pay';t.card=this.r()<.45||t.sum>20000;if(!t.card){const B=[500,1000,2000,5000,10000],r=this.r();let g=r<.12?t.sum:0;if(!g)for(const b of B){const x=Math.ceil(t.sum/b)*b;if(x>=t.sum&&this.r()<.6){g=x;break;}}t.paid=g||Math.ceil(t.sum/10000)*10000;t.due=t.paid-t.sum;}this.say('sum');}return true;}
  settleUp(amount){ // change handed over, or the amount typed into the card reader
    const t=this.till;if(!t||t.step!=='pay')return'';const right=t.card?t.sum:t.due,d=amount-right;
    if(t.card&&d>0){t.oops=1;this.talk(t.p,'wrong_change');this.rep(-1,'change');return'over';}
    if(!t.card&&d<0){t.oops=1;this.talk(t.p,'wrong_change');this.rep(-1,'change');return'short';}
    this.finish(t,t.card?amount:t.sum-d,t.oops);return d===0?'yes':'lost';}
  finish(t,got,oops){const s=this.s,p=t.p;s.cash+=got;s.log.sales+=got;s.log.items+=t.L.length;s.log.served++;s.st.sold+=t.L.length;s.st.served++;s.st.made+=got;let x=2;for(const c of t.L){x+=1+Math.min(9,(c.price||0)/500);if(c.c){s.cards=s.cards.filter(o=>o.id!==c.c);if(c.v>=5000)s.st.big=(s.st.big||0)+1;}}this.gain(Math.round(x));this.rep(oops?.4:1.5+(p.wait>30?.5:0),'happy');p.mood=1;p.bag=1;p.cart=[];p.st='leave';if(this.r()<.5)this.talk(p,'thanks');this.go(p,DOOR.x+(this.r()-.5)*.3,8.9);this.till=null;this.mark('sold');this.say('paid',{got,p,L:t.L});}
  // ---- staff
  crew(dt){
    const s=this.s;for(const k of['clerk','stocker']){let p=this.people.find(p=>p.staff===k);if(s.staff[k]&&!p&&!s.over){p={id:++this.trip,w:k==='clerk'?'nell':'gus',staff:k,x:k==='clerk'?TILL.x+.1:2,z:k==='clerk'?TILL.z:-1.2,a:Math.PI,v:0,sp:1.15,t:0,st:'staff',cart:[]};this.people.push(p);}if(!s.staff[k]&&p)p.gone=1;}
    const c=this.people.find(p=>p.staff==='clerk');if(c){if(!this.player_till){this.go2(c,TILL.x,TILL.z,Math.PI,dt);const t=this.till;if(t){t.t+=dt;if(t.step==='scan'&&t.t>T.clerk[1]){t.t=0;this.scan(t.L.findIndex(q=>!q.ok));}else if(t.step==='pay'&&t.t>T.clerk[0]-2)this.finish(t,t.sum);}}else this.go2(c,TILL.x+.75,TILL.z+.1,Math.PI,dt);}
    const w=this.people.find(p=>p.staff==='stocker');if(w)this.stocker(w,dt);
  }
  go2(p,x,z,a,dt){if(p.gx!==x||p.gz!==z)this.go(p,x,z);if(this.walk(p,dt)){this.face(p,a,dt);return true;}return false;}
  low(){let b=null,bs=.62;for(const f of this.s.fix)if(f.slot&&this.ready(f))f.slot.forEach((q,i)=>{if(q&&q.n/this.room(q.p)<bs&&this.s.fix.some(r=>r.hold&&r.hold.some(h=>h&&this.box(h)?.k===q.p&&this.box(h).n>0))){bs=q.n/this.room(q.p);b=[f,i,q.p];}});
    if(!b){const L=this.memory||{};for(const key in L){const[id,i]=key.split(':'),f=this.fixo(+id);if(f&&!f.slot[i]&&this.s.fix.some(r=>r.hold&&r.hold.some(h=>h&&this.box(h)?.k===L[key]&&this.box(h).n>0)))return[f,+i,L[key]];}}return b;}
  stocker(w,dt){ // rack -> shelf -> rack
    const m=this.memory??={};for(const f of this.s.fix)if(f.slot)f.slot.forEach((q,i)=>{if(q&&q.n)m[f.id+':'+i]=q.p;});
    if(!w.job){w.t+=dt;this.go2(w,1.9,.95,0,dt);if(w.t>1.5){w.t=0;const l=this.low();if(l){const r=this.s.fix.find(r=>r.hold&&r.hold.some(h=>h&&this.box(h)?.k===l[2]&&this.box(h).n>0));w.job={f:l[0],i:l[1],p:l[2],r};w.jt=0;}}return;}
    const j=w.job;if(!this.s.fix.includes(j.f)||!this.s.fix.includes(j.r)){this.quit(w);return;}
    if(!w.box){const[a,b]=this.fronts(j.r)[0];if(this.go2(w,a,b,Math.atan2(j.r.x-a,j.r.z-b),dt)){const i=j.r.hold.findIndex(h=>h&&this.box(h)?.k===j.p&&this.box(h).n>0);if(i<0){w.job=null;return;}w.box=j.r.hold[i];j.r.hold[i]=0;const b=this.box(w.box);b.at='crew';j.h=i;}return;}
    const b=this.box(w.box),q=FIX[j.f.k].slots[j.i],[x,z]=this.at(j.f,q.x*.9,(FIX[j.f.k].d/2+.36)*q.side);
    if(!j.back){if(this.go2(w,x,z,Math.atan2(j.f.x-x,j.f.z-z),dt)){w.jt+=dt;if(w.jt>T.stock){w.jt=0;if(b.n<1||this.why(j.f,j.i,j.p)){j.back=1;return;}const s=j.f.slot[j.i];if(!s)j.f.slot[j.i]={p:j.p,n:0};j.f.slot[j.i].n++;b.n--;this.say('place',{f:j.f,i:j.i,p:j.p,crew:1});}}return;}
    if(b.n<1){this.s.box=this.s.box.filter(o=>o!==b);w.box=0;w.job=null;return;}
    const[a,c]=this.fronts(j.r)[0];if(this.go2(w,a,c,Math.atan2(j.r.x-a,j.r.z-c),dt)){let i=j.r.hold[j.h]?j.r.hold.indexOf(0):j.h;if(i<0){b.at='floor';b.x=a;b.z=c;b.y=0;}else{j.r.hold[i]=b.id;b.at='rack';b.rack=j.r.id;}w.box=0;w.job=null;}
  }
  quit(w){if(w.box){const b=this.box(w.box);if(b){b.at='floor';b.x=w.x;b.z=w.z;b.y=0;}w.box=0;}w.job=null;}
  pack(){ // a copy that is safe to store at any moment: baskets go back on the shelves, helpers put their cartons down
    const c=JSON.parse(JSON.stringify(this.s)),q=Object.create(this);q.s=c;for(const p of this.people){for(const i of p.cart||[])q.back(i);if(p.staff&&p.box){const b=c.box.find(b=>b.id===p.box);if(b)Object.assign(b,{at:'floor',x:Math.max(.4,p.x),y:0,z:p.z});}}for(const b of c.box)if(b.at==='hand')Object.assign(b,{at:'floor',x:3,y:0,z:4.6});return JSON.stringify(c);}
}
