// The herd and the hunt: who shows up, what they smell, hear and see, and what a bullet does.
import {floats,land,toRiver} from './river.js?v=15';
import {Deer,growAntlers,score} from './deer.js?v=15';
import {rnd,cover,height} from './world.js?v=15';
import {STANDS,GEAR,YD,phaseOf,elkRut,homeOf} from './data.js?v=15';
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),pick=(a,R)=>a[Math.min(a.length-1,R()*a.length|0)];
const COL=['Split Brow','Longshanks','Crab Claw','Old Tines','The Drifter','Patches','High Rack','Kicker','Two-Step','Ridge Runner','Chocolate','Broadside','Slipper','Hook','Wide Load','Sticker','Tall Boy','Ghost Eight','The Deacon','Ladder'];

const ELK=['Rockslide','Ivory','Broken Fifth','Timberline','The Organist','Long Whistle','Saddleback','Big Medicine','Whale Tail','Dark Mane','Switchback','Old Bellows','Cathedral','Swords'];

// ---------- the herd lives on between seasons
const EB=[0,380,520,615,680,730,765,785,780,760,735,715];
// each ground has its own herd, its own old man and its own bull
export const legendOf=(h,elk)=>elk?h.ids?{...ELEGEND,seed:83,name:'Big Cane'}:ELEGEND:h.ids?{...LEGEND,seed:4711,name:'Old Itawamba'}:LEGEND;
export const ELEGEND={id:-2,sp:'elk',seed:59,age:9,gene:1.5,legend:true,name:'Thunderhead'};
const HOME=['oak','creek','lane','field'];
export const VALLEY=['deck','bourland','enon','ridge'];
const bull=(i,seed,age,R,ids=HOME)=>({id:'e'+i,sp:'elk',seed,age,gene:.30+R()*R()*.85+R()*.25,home:pick(ids,R),name:ELK[i%ELK.length]});
// saves from before the elk came get a herd, a legend and tags the first time they load
export function addElk(sv){const h=sv.herd,ids=h.ids||HOME,R=rnd((sv.seed^0x5e1c)>>>0);if(!h.elk){h.elk=[1,2,3,3,4,5,6,8].map((a,i)=>bull(i,(sv.seed*13+i*811)|0,a,R,ids));h.nextElk=8;h.elkAlive=true;h.elkStand=pick(ids.filter(s=>s!==h.legendStand),R)}sv.tags.bull??=1;sv.tags.cow??=1;sv.quarry??='deer';return sv}
const LB=[0,132,168,196,216,230,236,230,220,208];
export function buckRecord(b){if(b.sp==='elk')return{...b,sex:'buck',weight:b.legend?980:Math.round(EB[Math.min(11,b.age)]*(.88+.12*Math.min(1.2,b.gene)+.08*rnd(b.seed+3)())),ant:growAntlers(b)};const w=LB[Math.min(9,b.age)]*(.86+.22*Math.min(1.2,b.gene)*.9+.1*rnd(b.seed+3)());return{...b,sex:'buck',weight:b.legend?546:Math.round(w),ant:growAntlers(b)}}
export function newHerd(seed,ids){const at=ids||HOME,R=rnd(seed),ages=[1,1,1,1,2,2,2,3,3,4,4,5,6,7];return{...(ids&&{ids}),next:ages.length,legendAlive:true,legendStand:pick(at,R),bucks:ages.map((age,i)=>({id:i,seed:(seed*31+i*977)|0,age,gene:.18+R()*R()*1.15+R()*.18,home:pick(at,R),name:COL[(i+(ids?9:0))%COL.length]}))}}
export function ageHerd(h,seed){const at=h.ids||HOME,R=rnd(seed);h.bucks=h.bucks.map(b=>({...b,age:b.age+1})).filter(b=>b.age<10&&R()>(b.age>7?.35:.10));while(h.bucks.length<14){const i=h.next++;h.bucks.push({id:i,seed:(seed*17+i*977)|0,age:R()<.75?1:2+(R()*2|0),gene:.18+R()*R()*1.15+R()*.18,home:pick(at,R),name:COL[i%COL.length]})}h.legendStand=pick(at,R);
 if(h.elk){h.elk=h.elk.map(b=>({...b,age:b.age+1})).filter(b=>b.age<12&&R()>(b.age>9?.35:.10));while(h.elk.length<8){const i=h.nextElk++;h.elk.push(bull(i,(seed*23+i*811)|0,R()<.7?1:2+(R()*2|0),R,at))}h.elkStand=pick(at.filter(s=>s!==h.legendStand),R)}return h}
export const LEGEND={id:-1,seed:4242,age:8,gene:1.5,legend:true,name:'The Governor'};

export function scentLevel(own){let s=1;for(const g of GEAR)if(g.scent&&own[g.id])s-=g.scent;return s}
// How strongly a deer at (x,z) smells you. wind.to is the bearing the air travels toward.
export function scentAt(H,x,z){const dx=x-H.x,dz=z-H.z,d=Math.hypot(dx,dz),b=Math.atan2(dx,-dz),off=Math.abs(wrap(b-H.windTo)),mph=H.mph,half=.20+.75/(mph+1.2);
 if(off>half*1.6)return 0;const edge=1-clamp((off-half*.7)/(half*.9)),reach=190+mph*16,far=clamp(1.25-d/reach),lift=clamp((d-H.h*2.2)/(H.h*5+1),.12,1);return H.scent*edge*far*lift*(mph<1?.7:1)}

export class Hunt{
 constructor(o){ // {save, stand, evening, wx, windFrom(deg), mph, temp, scene, sound, R}
  Object.assign(this,o);const s=this.stand;this.x=s.x;this.z=s.z;this.h=s.h;this.yaw=s.yaw/57.29578;this.R=rnd(o.seed);this.deer=[];this.t=0;this.min=0;this.len=170;this.base=o.evening?15*60+5:6*60+38;this.rate=.42;
  this.baseWind=(o.windFrom+180)/57.29578;this.windTo=this.baseWind;this.baseMph=o.mph;this.elk=o.save.quarry==='elk';this.scent=scentLevel(o.save.gear)*(1-.0);this.motion=0;this.log=[];this.rut=phaseOf(o.save.hunt).rut;this.erut=elkRut(o.save.hunt);this.farT=3+this.R()*8;this.spooked=0;this.seen=new Set();this.calls=[];this.reach=1e9;this.foot=0;this.look={yaw:this.yaw,half:.68};this.plan();this.next=0}
 get clock(){const m=Math.floor(this.base+this.min),h=Math.floor(m/60);return`${(h+11)%12+1}:${String(m%60).padStart(2,'0')} ${h<12?'AM':'PM'}`}
 get light(){return clamp(this.min/this.len)}
 plan(){ // timetable of visits, in game minutes: only the animal picked at camp
  if(this.elk)return this.planElk();
  const R=this.R,sv=this.save,wxm=this.wx.move,v=[];let t=2.4;const mine=b=>b.home===homeOf(this.stand)?3:1;
  const pool=sv.herd.bucks.map(b=>({b,w:(b.age<=2?1.4:b.age===3?1:.35+.65*this.rut)*mine(b)}));
  const buck=()=>{const s=pool.reduce((a,p)=>a+p.w,0);let r=R()*s;for(const p of pool)if(p.w>0&&(r-=p.w)<=0){p.w=0;return p.b}return null};
  const n=Math.round((this.stand.valley?8.4:6.2)*wxm+R()*2);for(let i=0;i<n;i++){const isB=i===1||R()<.36+.22*this.rut;
   if(isB){const b=buck();if(b)v.push({t,bucks:[b],does:R()<this.rut*.45?1:0})}else v.push({t,bucks:R()<.12+this.rut*.25?[buck()].filter(Boolean):[],does:1+(R()*2.4|0),fawns:R()<.55?1+(R()*1.4|0):0});
   t+=(9+R()*18)*(this.stand.valley?.74:1)/wxm}
  // the old man of the valley: his stand, a clean wind, low odor, and he likes cold fronts and the rut
  if(this.legendOdds()>R()){v.splice(Math.min(v.length,2+(R()*3|0)),0,{t:32+R()*70,bucks:[legendOf(sv.herd)],does:this.rut>.8?1:0});v.sort((a,b)=>a.t-b.t)}
  this.visits=v}
 planElk(){ // a string of cows with a bull behind them, or a bull on his own; one of the first two visits always has a bull
  const R=this.R,E=this.save.herd.elk,e=this.erut,w=this.wx.move,v=[],bag=E.map(b=>({b,w:(b.age<=2?1.2:b.age<5?1:.4+.6*e)*(b.home===homeOf(this.stand)?3:1)})),n=Math.round(4*w+R()*1.4),sure=R()*2|0;let t=5+R()*5;
  const bull=()=>{let r=R()*bag.reduce((a,p)=>a+p.w,0);for(const p of bag)if(p.w>0&&(r-=p.w)<=0){p.w=0;return p.b}return null};
  for(let i=0;i<n;i++){const alone=R()<.28,b=i===sure||alone||R()<.35+.45*e?bull():null,herd=!alone||!b;v.push({elk:1,t,bucks:b?[b]:[],does:herd?2+(R()*2.6|0):0,fawns:herd&&R()<.6?1:0});t+=(18+R()*24)/w}
  if(this.legendOdds('elk')>R())v.push({elk:1,t:28+R()*70,bucks:[legendOf(this.save.herd,1)],does:e>.5?2:0});
  this.visits=v.sort((a,b)=>a.t-b.t)}
 legendOdds(sp){const s=this.save;if((sp==='elk')!==this.elk)return 0;if(sp==='elk')return!s.herd.elkAlive||s.total<4||s.herd.elkStand!==homeOf(this.stand)?0:clamp((.05+.18*this.erut+(this.wx.snow||this.temp<32?.08:0)+.03*Math.min(6,s.elkMiss||0))*(1.3-this.scent),0,.6);if(!s.herd.legendAlive||s.total<4||s.herd.legendStand!==homeOf(this.stand))return 0;return clamp((.03+.20*this.rut+(this.wx.snow||this.temp<32?.10:0)+.03*Math.min(6,s.legendMiss||0))*(1.3-this.scent),0,.6)}
 add(rec,x,z,h){const d=new Deer(rec);Object.assign(d,{x,z,h,born:this.t,y:height(x,z),st:'walk',nerv:0,goal:[],i:0,tm:0,want:0,name:rec.name,think:this.R()});d.pose(0);this.scene.add(d.root);this.deer.push(d);return d}
 polar(r,a){return[this.x+Math.sin(a)*r,this.z-Math.cos(a)*r]}
 spot(rmin,rmax,arc,test){const R=this.R;let best;for(let i=0;i<40;i++){const p=this.polar(rmin+R()*(rmax-rmin),this.yaw+(R()-.5)*arc);if(test(cover(...p)))return p;best??=p}return best}
 spawn(v){
  if(this.foot)return this.spawnWild(v);
  const R=this.R,E=!!v.elk,gap0=E?6.5:4,[f0,f1]=this.stand.far,arc=this.stand.arc/57.3,first=this.t<14;
  // they start back in the timber where you can't see them, or past the edge of the picture, then step out and cross
  const home=this.yaw,V=this.look,lim=arc*.46;let side=R()<.5?-1:1,open=[],r=0;
  for(let i=0;i<30&&open.length<3;i++){r=f0+(f1-f0)*(first?.05+R()*.35:R());open=[];for(let b=-lim;b<=lim;b+=.02)if(this.open(...this.polar(r,home+b)))open.push(b)}
  if(!open.length)open=[0];
  const cover0=sd=>{let b=sd>0?Math.max(...open):Math.min(...open);for(let i=0;i<120;i++,b+=sd*3/r){const p=this.polar(r,home+b);if(this.hidden(...p)||Math.abs(wrap(home+b-V.yaw))>V.half+(E?9:6)/r)return p}return this.polar(r,home+b)};
  if(first){const gap=sd=>{const p=cover0(sd),q=this.polar(r,home+(sd>0?Math.max(...open):Math.min(...open)));return Math.hypot(p[0]-q[0],p[1]-q[1])};side=gap(1)<gap(-1)?1:-1} // the first ones take the short way out
  const start=cover0(side),out=cover0(-side),n=1+(R()*2.4|0),L=side>0?[...open].reverse():open,way=[];
  for(let i=0;i<n;i++){const b=L[Math.min(L.length-1,(i+.15+R()*.6)/n*L.length|0)];let p=this.polar(r*(.95+R()*.1),home+b);if(!this.open(...p))p=this.polar(r,home+b);way.push(land.river&&i?toRiver(...p):p)}
  way.push(out);
  return this.troop(v,start,way,(q,h,k)=>{let p=[q[0]-Math.sin(h)*k*gap0+(R()-.5)*3,q[1]+Math.cos(h)*k*gap0+(R()-.5)*3];for(let i=0;i<60&&!this.hidden(...p)&&this.sees(...p,(E?8:5)/r);i++)p=[p[0]+Math.cos(home)*side*3,p[1]+Math.sin(home)*side*3];return p})}
 // everyone who came on this visit, strung out behind the first
 troop(v,start,way,line){
  const R=this.R,E=!!v.elk,h=Math.atan2(way[0][0]-start[0],-(way[0][1]-start[1]));let lead=null;const team=[];
  const put=(rec,k)=>{const d=this.add(rec,...line(start,h,k),h);d.way=way.map(p=>[p[0]+(k?(R()-.5)*9:0),p[1]+(k?(R()-.5)*9:0)]);d.want=(.68+R()*.2)*(E?1.35:1);d.lead=lead;team.push(d);return d};
  let k=0;for(let i=0;i<(v.does||0);i++){const age=1+(R()*(E?9:5)|0),d=put(E?{sp:'elk',sex:'doe',age,weight:Math.round(410+Math.min(age,4)*22+R()*45),seed:(R()*1e9)|0}:{sex:'doe',age,weight:Math.round(105+Math.min(age,4)*11+R()*18),seed:(R()*1e9)|0},k++);lead??=d}
  for(let i=0;i<(v.fawns||0);i++)put(E?{sp:'elk',sex:'doe',age:.5,weight:Math.round(205+R()*50),seed:(R()*1e9)|0}:{sex:'doe',age:.5,weight:Math.round(62+R()*18),seed:(R()*1e9)|0},k++);
  for(const b of v.bucks){const d=put(buckRecord(b),k?k+2+R()*3:0);k++;if(lead&&(E||this.rut>.5)){d.chase=lead;d.want*=E?1.15:1.35}else d.lead=null}
  return team}
 // while you are out on foot they come and go about their own business: out of the timber, across an opening, back into it
 spawnWild(v){
  const R=this.R,E=!!v.elk,L=this.reach,inside=(x,z)=>Math.abs(x)<L-25&&Math.abs(z)<L-25,dry=c=>c.creek<.3,near=cover(this.x,this.z).timber>.5?48:105;let to=null,best=-1e9;
  for(let i=0;i<70;i++){const p=this.polar(near+R()*(near<60?85:170),R()*6.283),c=cover(...p);if(!inside(...p)||!dry(c))continue;const s=(c.timber<.4?near<60?8:30:0)+(this.los(...p)?28:0)+(this.hidden(...p)?-12:0)+R()*16;if(s>best){best=s;to=p}}to??=this.polar(150,this.look.yaw);
  const wood=(from,k)=>{let b=null,bs=-1e9;for(let i=0;i<60;i++){const a=R()*6.283,r=(E?30:20)+R()*50,p=[from[0]+Math.sin(a)*r,from[1]-Math.cos(a)*r],c=cover(...p),d=Math.hypot(p[0]-this.x,p[1]-this.z);if(!inside(...p)||!dry(c)||d<95)continue;const s=c.timber*40+(this.hidden(...p)?30:0)+(this.sees(...p,.1)?0:18)+(k?-24*Math.max(0,Math.cos(a-k)):0)+R()*10;if(s>bs){bs=s;b=[p,a]}}return b||[from,0]};
  const[start,a0]=wood(to,0),[out]=wood(to,a0||.01),way=[to];for(let i=0;i<20&&way.length<2;i++){const a=R()*6.283,r=15+R()*25,p=[to[0]+Math.sin(a)*r,to[1]-Math.cos(a)*r],c=cover(...p);if(inside(...p)&&(c.timber<.4||near<60)&&dry(c)&&this.los(...p)&&Math.hypot(p[0]-this.x,p[1]-this.z)>near*.8)way.push(p)}way.push(out);
  return this.troop(v,start,way,(p,h,k)=>[p[0]-Math.sin(h)*k*(E?6.5:4),p[1]+Math.cos(h)*k*(E?6.5:4)])}
 // a clear line from the hunter's eye to a deer's chest, over the lie of the land
 los(x,z){const e=height(this.x,this.z)+this.h+1,y=height(x,z)+(this.foot?.85:.5),n=Math.hypot(x-this.x,z-this.z)/(this.foot?4:9)|0;for(let i=this.foot?1:3;i<n;i++){const k=i/n;if(height(this.x+(x-this.x)*k,this.z+(z-this.z)*k)>e+(y-e)*k)return false}return true}
 open(x,z){return cover(x,z).timber<.4&&this.los(x,z)&&this.clear(x,z)}
 // no trunk or boulder standing in that line
 clear(x,z){const dx=x-this.x,dz=z-this.z,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d,e=height(this.x,this.z)+this.h+1,y=height(x,z)+.6;
  for(const t of this.near||[]){const ax=t.x-this.x,az=t.z-this.z,l=ax*ux+az*uz;if(l<4||l>d+1)continue;if(Math.abs(ax*uz-az*ux)<(t.top!==undefined?t.r+.5:this.stand.id==='oak'?5:2.2)&&(t.top??1e9)>e+(y-e)*l/d)return false}return true}
 // fifteen metres of standing timber in the way hides a deer
 hidden(x,z){const d=Math.hypot(x-this.x,z-this.z);let m=0;for(let q=d;q>76&&m<15;q-=3)if(cover(this.x+(x-this.x)*q/d,this.z+(z-this.z)*q/d).timber>.6)m+=3;return m>=15}
 // inside the picture the hunter has with the eye off the glass
 sees(x,z,m=.03){return Math.abs(wrap(Math.atan2(x-this.x,-(z-this.z))-this.look.yaw))<this.look.half+m}
 noise(L,x=this.x,z=this.z){ // loudness in dB at one metre
  for(const d of this.deer){if(d.dead||d.st==='flee')continue;const r=Math.max(1,Math.hypot(d.x-x,d.z-z)),e=L-20*Math.log10(r)-(20+this.mph*1.6)-r*.02;if(e>0){d.nerv+=e/34*(d.rec.age>3?1.2:.85);d.earAt=1;if(d.nerv>.25&&d.st!=='alert')this.toAlert(d)}}}
 toAlert(d){d.back=d.st==='alert'?d.back:d.st;d.st='alert';d.tm=2.5+this.R()*4;d.ata=0}
 flee(d,hard=true){if(d.st==='flee'||d.dead||d.hit)return;if(d.st!=='x')this.spooked++;d.st='flee';const R=this.R,a=Math.atan2(d.x-this.x,-(d.z-this.z));let best=null,bs=-1e9;for(let i=0;i<14;i++){const b=a+(R()-.5)*2.6,p=[d.x+Math.sin(b)*(60+R()*90),d.z-Math.cos(b)*(60+R()*90)],c=cover(...p),s=c.timber*40+Math.hypot(p[0]-this.x,p[1]-this.z)*.35-Math.abs(wrap(b-d.h))*12-(Math.max(Math.abs(p[0]),Math.abs(p[1]))>this.reach-10?300:0);if(s>bs){bs=s;best=p}}
  d.goal=best;d.want=hard?9+R()*3:4;d.flagW=d.rec.sex==='doe'||R()<.5?1:.2}
 blow(d){this.sound?.blow?.(d);this.log.push('blow');for(const o of this.deer)if(o!==d&&Math.hypot(o.x-d.x,o.z-d.z)<110){if(d.elk&&o.elk&&!o.dead&&!o.hit){o.nerv+=2;continue}o.nerv+=.55;if(o.st!=='flee'&&!o.dead)this.toAlert(o)}this.flee(d)}
 call(kind){ // grunt | bleat | rattle | stop | mew | bugle
  const now=this.min,ek=kind==='mew'||kind==='bugle';this.calls=this.calls.filter(c=>now-c.t<14);const spam=this.calls.length;this.calls.push({t:now,kind});let ans='';
  for(const d of this.deer){if(d.dead||d.hit||d.st==='flee')continue;const r=Math.hypot(d.x-this.x,d.z-this.z),hear=(kind==='rattle'||ek?520:kind==='stop'?400:420)-this.mph*6;if(r>hear)continue;const b=d.rec.sex==='buck',R=this.R();
   if(kind==='stop'){if(d.v>.4){d.st='halt';d.tm=3+R*3;d.nerv+=.06+.07*spam;ans='stop'}continue}
   if(ek!==!!d.elk)continue; // each kind only minds its own
   if(spam>=3){d.nerv+=.22;this.toAlert(d);ans='wary';continue}
   if(ek){const a=d.rec.age,e=this.erut;
    if(kind==='mew'){d.nerv=Math.max(0,d.nerv-.25);if(R<(b?.22+.5*e:.25)*(d.rec.legend?.6:1)){this.curious(d);ans='come'}else{this.toAlert(d);d.tm=2;ans||='look'}}
    else if(b&&a>=4){const go=R<(.12+.62*e)*(d.rec.legend?.7:1);if(go)this.curious(d);d.bq=1.5+this.R()*2;d.called=1;ans=go?'fight':ans||'answer'}
    else if(b){d.nerv+=.18;this.toAlert(d);ans||='shy'}else{this.toAlert(d);ans||='look'}
    continue}
   if(!b){if(kind==='rattle'){d.nerv+=.35;this.toAlert(d)}else if(kind==='bleat'&&R<.35)this.curious(d);continue}
   const a=d.rec.age,p=kind==='grunt'?.38+.3*this.rut:kind==='bleat'?.10+.62*this.rut:(a>=3?.12+.6*this.rut:-.1);
   if(R<p*(d.rec.legend?.55:1)&&!d.chase){this.curious(d);ans='come'}else if(kind==='rattle'&&a<3){d.nerv+=.5;this.toAlert(d)}else{d.nerv+=.03;this.toAlert(d);d.tm=2;ans||='look'}}
  // something unseen may answer
  if(!ans&&spam<3&&kind!=='stop'&&this.R()<(kind==='rattle'?.40*this.rut:ek?.10+.45*this.erut:.16)+.06){const v=this.visits.slice(this.next).find(v=>v.bucks.length&&!v.elk===!ek&&v.t-now<60);if(v){v.t=now+1.5+this.R()*3;this.visits=[...this.visits.slice(0,this.next),...this.visits.slice(this.next).sort((a,b)=>a.t-b.t)];ans=ek?'farelk':'far';if(ek)this.sound?.play?.('bugle-far',{gain:.7,delay:2.4,pan:(this.R()-.5)*1.4})}}
  return ans}
 curious(d){d.st='come';const a=Math.atan2(d.x-this.x,-(d.z-this.z)),down=wrap(this.windTo-a),r=this.stand.far[0]+this.R()*45;d.goal=this.polar(r,a+clamp(down,-.55,.55)*.7);d.want=d.elk?1.55:1.1;d.lead=null}
 update(dt,time=1){
  this.t+=dt;this.min+=dt*this.rate*time;const T=this.t,w=Math.sin(T*.043)*.5+Math.sin(T*.11+2)*.3+Math.sin(T*.37)*.2;this.windTo=this.baseWind+w*(.10+.55/(this.baseMph+1.5));this.mph=Math.max(.2,this.baseMph*(1+.35*Math.sin(T*.17+1)+.2*Math.sin(T*.61)));
  while(time>0&&this.next<this.visits.length&&this.visits[this.next].t<=this.min&&this.deer.filter(d=>!d.dead).length<9)this.spawn(this.visits[this.next++]);
  // a bull sounding off somewhere out of sight, while there is one still to come
  if(this.elk&&this.erut>.05&&this.min>this.farT){this.farT=this.min+(9+this.R()*16)/(.4+this.erut);if(this.visits.slice(this.next).some(v=>v.elk&&v.bucks.length)&&!this.deer.some(d=>d.st==='bugle')){this.sound?.play?.('bugle-far',{gain:.35+this.R()*.3,pan:(this.R()-.5)*1.4});this.heard=1}}
  this.motion*=Math.exp(-dt*3);
  for(const d of this.deer)this.brain(d,dt);
  for(let i=this.deer.length;i--;){const d=this.deer[i];if(d.gone){d.dispose();this.deer.splice(i,1)}}}
 brain(d,dt){
  const R=this.R,k=(x,to,r)=>x+(to-x)*Math.min(1,dt*r);
  if(d.dead){d.dead=Math.min(1,d.dead+dt*1.15);d.bed=Math.min(d.bed,1-d.dead);d.v=k(d.v,0,3);d.x+=Math.sin(d.h)*d.v*dt;d.z-=Math.cos(d.h)*d.v*dt;d.y=height(d.x,d.z);d.y+=(floats(d.x,d.z,d.y)-d.y)*d.dead;d.flag=k(d.flag,0,4);d.graze=k(d.graze,0,4);d.lookY=k(d.lookY,0,3);d.bugle=k(d.bugle,0,5);if(d.dead<1||d.v>.02)d.pose(dt);return}
  // the quarter second a bullet it can't hear yet is in the air: it carries on with the step it was taking
  if(d.hold&&!d.hit){d.x+=Math.sin(d.h)*d.v*dt;d.z-=Math.cos(d.h)*d.v*dt;d.y=height(d.x,d.z);d.pose(dt);return}
  const dx=d.x-this.x,dz=d.z-this.z,dist=Math.hypot(dx,dz),toMe=wrap(Math.atan2(-dx,dz)-d.h);if((d.hq=(d.hq??0)-dt)<0){d.hq=.3;d.hid=this.hidden(d.x,d.z)}d.unseen=!d.hid&&this.sees(d.x,d.z)?0:(d.unseen||0)+dt;let speed=0,goal=null,graze=0,browse=0,alert=0,bugle=0,look=0,lookP=0,flag=0,turn=1.8;
  // ---- senses
  if(!d.hit&&d.st!=='flee'){let s=scentAt(this,d.x,d.z)*(d.rec.age>3?1.15:.9);if(this.save.gear.lure&&d.rec.sex==='buck'&&this.rut>.3)s*=.55;d.smell=s;if(s>.03)d.nerv+=s*dt*.30;
   const headUp=1-.7*Math.max(d.graze,d.browse),face=Math.abs(toMe)<2.3?1:.25,see=this.motion*headUp*face*(this.foot?d.hid?0:clamp(1.15-dist/130):clamp(1.15-dist/85)*(this.h>3?.6:1))*(1-this.stand.cover*.7);d.nerv+=see*dt*1.5;
   d.nerv=Math.max(0,d.nerv-dt*.022);const lim=d.rec.legend?.62:d.rec.age>3?.75:1;
   if(d.nerv>lim){R()<.65?this.blow(d):this.flee(d);d.why=s>.12?'wind':see>.05?'saw':'heard'}else if(d.nerv>.36&&d.st!=='alert'&&d.st!=='halt'&&R()<dt*.9)this.toAlert(d)}
  // ---- a bull in the rut stops, stretches out his neck and bugles
  if(d.elk&&d.rec.ant&&d.rec.age>=3&&(d.st==='walk'||d.st==='feed'||d.st==='come'||d.st==='alert'&&d.nerv<.42)&&!d.hit&&(d.bq=(d.bq??4+R()*14)-dt)<0){d.bq=(16+R()*30)/(.15+this.erut);if(this.erut>.05||d.called){d.called=0;d.back=d.st==='alert'?'walk':d.st;d.st='bugle';d.tm=6;this.sound?.at?.('bugle',d,70)}}
  // ---- what it does
  if(d.hit){this.hurt(d,dt);speed=d.want;goal=d.goal;flag=d.flagW;turn=3}
  else switch(d.st){
   case'bugle':bugle=1;if((d.tm-=dt)<0)d.st=d.back;break;
   case'walk':{const last=d.way.length-1;if(d.lead?.gone){d.lead=null;d.i=last}if(d.chase?.gone){d.chase=null;d.i=last}let g=d.way[d.i];if(d.lead&&!d.lead.dead&&d.lead.st!=='flee'&&d.i<d.way.length-1){const L=d.lead;const b=d.elk?7.5:5,c=d.elk?5:3;g=[L.x-Math.sin(L.h)*b+Math.sin(d.rec.seed)*c,L.z+Math.cos(L.h)*b+Math.cos(d.rec.seed)*c];if(Math.hypot(g[0]-d.x,g[1]-d.z)<3.5){if(L.st==='feed'){d.st='feed';d.tm=4+R()*8}g=null}}
    if(d.chase&&!d.chase.dead&&d.chase.st!=='flee'){const L=d.chase;g=Math.hypot(L.x-d.x,L.z-d.z)>(d.elk?13:9)?[L.x,L.z]:null}
    goal=g;speed=g?d.want*(d.lead&&!d.chase&&Math.hypot(g[0]-d.x,g[1]-d.z)>6?1.3:1):0;if(g&&!d.lead&&Math.hypot(g[0]-d.x,g[1]-d.z)<2){if(++d.i>=d.way.length){d.i--;d.way[d.i]=this.polar(dist+25,Math.atan2(dx,-dz)-Math.sign(wrap(this.yaw-Math.atan2(dx,-dz)))*.25)}else{d.st='feed';d.tm=7+R()*13*(d.rec.sex==='buck'?.6:1);d.up=0}}if(d.i>=d.way.length-1&&d.unseen>14)d.gone=1;break}
   case'feed':d.tm-=dt;d.upT=(d.upT??3)-dt;if(d.upT<0){d.up=!d.up;d.upT=d.up?1.6+R()*3:4+R()*7;d.side0=(R()-.5)*2}if(d.up){alert=.55;look=d.side0*1.1}else cover(d.x,d.z).timber>.5&&d.rec.seed%3===0?browse=1:graze=1;if(d.tm<0){d.st='walk';if(d.lead&&d.lead.st==='feed')d.st='feed',d.tm=3}break;
   case'alert':alert=1;look=clamp(toMe,-1.45,1.45);d.tm-=dt;d.stT=(d.stT??2)-dt;if(d.stT<0&&d.nerv>.4&&!d.elk){d.stomp=.5;d.stT=1.8+R()*3;this.sound?.stomp?.(d)}if(d.tm<0){if(d.nerv<.42){d.st=d.back==='come'?'come':'walk'}else{d.tm=2;if(R()<.3){this.flee(d,false)}}}break;
   case'halt':alert=.8;look=clamp(toMe,-1.3,1.3);d.tm-=dt;if(d.tm<0)d.st='walk';break;
   case'come':goal=d.goal;speed=d.want;alert=.35;if(Math.hypot(goal[0]-d.x,goal[1]-d.z)<3){d.st='alert';d.back='walk';d.tm=6+R()*6;d.i=Math.max(0,d.way.length-1)}break;
   case'flee':goal=d.goal;speed=d.want;flag=d.flagW;turn=3.2;if(d.hid&&d.unseen>4){d.gone=1;break}if(goal&&Math.hypot(goal[0]-d.x,goal[1]-d.z)<5){if(d.unseen>3||dist>this.stand.far[1]*1.7)d.gone=1;else this.flee((d.st='x',d))}break}
  if(d.hid&&speed>.3&&speed<(d.elk?2:1.5)&&!d.hit)speed*=1.8; // no dawdling while nobody can see it
  if(d.stomp>0)d.stomp-=dt;
  // ---- steering, with trunks to dodge
  let hT=d.h;if(goal){hT=Math.atan2(goal[0]-d.x,-(goal[1]-d.z));if((d.nT=(d.nT||0)-dt)<0){d.nT=.12;d.av=0;const la=2+d.v*.6;for(const t of this.close?this.close(d.x,d.z,9):this.near||[]){const ax=t.x-d.x,az=t.z-d.z;if(Math.abs(ax)>9||Math.abs(az)>9)continue;const f=ax*Math.sin(d.h)-az*Math.cos(d.h),l=ax*Math.cos(d.h)+az*Math.sin(d.h);if(f>0&&f<la+(t.r||0)&&Math.abs(l)<.4+(t.r||.35))d.av=l>0?-.7:.7}}hT+=d.av||0}
  const dh=wrap(hT-d.h);d.h+=clamp(dh,-dt*turn,dt*turn)*(speed>0?1:0);const slow=Math.abs(dh)>1&&speed<3?.35:1;d.v=k(d.v,speed*slow,speed>5?2.6:2.4);if(d.v<.03)d.v=0;
  d.x+=Math.sin(d.h)*d.v*dt;d.z-=Math.cos(d.h)*d.v*dt;d.y=height(d.x,d.z);const e=.45*d.scale,sl=Math.atan2(height(d.x+Math.sin(d.h)*e,d.z-Math.cos(d.h)*e)-height(d.x-Math.sin(d.h)*e,d.z+Math.cos(d.h)*e),2*e);d.pitch=k(d.pitch,sl*.8,6);d.roll=k(d.roll,clamp(-dh*d.v*.035,-.2,.2),4);
  if(d.v>.8*(d.elk?1.4:1))graze=browse=0;d.bugle=k(d.bugle,bugle,2.6);if(d.bugle<.002)d.bugle=0;d.graze=k(d.graze,graze,2.2);d.browse=k(d.browse,browse,2.2);d.alert=k(d.alert,alert,5);d.lookY=k(d.lookY,-look,3.5);d.flag=k(d.flag,flag,6);d.pin=k(d.pin||0,d.st==='flee'||d.hit?1:0,5);
  d.pose(dt)}
 // ---------- terminal effect
 strike(d,hits,shot){ // shot: {fps, gr, energy, pen, dist, p(world), dir}
  const R=this.R;let left=(9+Math.sqrt(Math.max(0,shot.energy)/100)*4.6)*shot.pen*(d.elk?.88:1),last=hits[0].t,L=hits.len;const org=[],pathIn=u=>u*L/.0254;let exit=true,end=hits[0];const inside=hits.filter(h=>!['body','neck','ham','jaw'].includes(h.o)),flesh=hits.filter(h=>['body','neck','ham','jaw'].includes(h.o)),t0=hits[0].t,t1=Math.max(...hits.map(h=>h.t1));let used=0,bone=0;
  for(const h of inside){used=pathIn(h.t-t0)+bone;if(used>left){exit=false;break}org.push(h.o);if(['shoulder','leg'].includes(h.o))bone+=h.o==='shoulder'?d.elk?9:7:3;if(['spine','neckbone','brain'].includes(h.o))bone+=6;end=h}
  if(exit)exit=pathIn(t1-t0)+bone<left;
  const has=o=>org.includes(o),lungs=has('lungL')+has('lungR'),r={org,exit,in:hits[0],out:exit?hits.reduce((a,h)=>h.t1>a.t1?h:a):end,entryBone:hits[0].bone};
  const S=(label,sec,good,blood,wait,now,later,o={})=>Object.assign(r,{label,sec,good,blood,wait,now,later,...o});
  if(has('brain'))S('Brain',0,3,'',0,1,1,{drop:1});
  else if(has('neckbone')||has('spine'))S(has('neckbone')?'Neck, spine broken':'Spine',0,3,'',0,1,1,{drop:1});
  else if(has('heart'))S(lungs?'Heart and lungs':'Heart',4+R()*4,3,'Heavy bright red blood on both sides of the trail.',0,1,1);
  else if(lungs===2)S('Double lung',5+R()*5,3,'Bright pink blood with tiny bubbles.',0,1,1);
  else if(lungs)S('One lung',34+R()*20,2,'Pink, frothy blood, but only on one side.',60,.50,.88);
  else if(has('liver'))S('Liver',60+R()*30,1,'Dark red blood, steady drops.',240,.32,.93);
  else if(has('paunch'))S('Gut shot',90,0,'Thin, greenish-brown fluid with a sour smell.',480,.10,.78);
  else if(has('shoulder'))S('Shoulder only',60,1,'Bright blood and a chip of bone, then less and less.',30,.38,.30,{limp:1});
  else if(has('leg'))S('Leg',90,0,'A few drops of watery red blood and one track that drags.',30,.22,.12,{limp:1});
  else if(flesh.some(h=>h.o==='ham'))S('Ham',70,0,'Bright red muscle blood that thins out.',30,.35,.30,{limp:1});
  else if(flesh.some(h=>h.o==='neck'))S('Neck muscle',90,0,'A splash of bright blood, then almost nothing.',30,.15,.12);
  else S('Flesh wound',99,0,'White belly hair and a drop or two of blood.',30,.04,.04);
  if(d.elk&&!r.drop){r.sec*=1.5;if(r.good<3)r.wait*=1.5} // half again as tough as a whitetail
  if(!exit&&r.good>=1&&!r.drop)r.now*=.9,r.sec*=1.12;
  d.hit=r;r.dist=shot.dist;this.fate(d,r);d.nerv=0;if(r.drop){d.dead=.001;d.v*=.5;d.side=R()<.5?1:-1;return r}
  // reaction tells you where it hit: heart kick, hunched gut walk, stumble
  const goal=()=>{d.st='flee0';d.hit=null;this.flee(d);d.hit=r};goal();d.want=r.good===3?10.5+R()*2:r.good===2?9.5:has('paunch')||has('liver')?2.0:8;d.flagW=r.good>=2?0:has('paunch')||has('liver')?0:.7;d.hunchW=has('paunch')||has('liver')?1:0;if(r.good===3&&!has('shoulder'))d.kick=.45;if(r.limp)d.limp=d.B?pick(['FL','FR'],R):0;return r}
 hurt(d,dt){const r=d.hit;r.t=(r.t||0)+dt;d.hunch+=((d.hunchW||0)-d.hunch)*Math.min(1,dt*4);
  if(r.good===3){if(r.t>r.sec*.75)d.want=Math.max(3.5,d.want-dt*5);if(r.t>r.sec){d.dead=.001;d.side=this.R()<.5?1:-1;return}}
  else{const dist=Math.hypot(d.x-this.x,d.z-this.z);
   if(r.down){d.want=0;d.goal=null;d.flagW=0;d.bed+=(1-d.bed)*Math.min(1,dt*1.6);if(this.min>=r.dies){d.dead=.001;d.side=this.R()<.5?1:-1;return}
    if(this.foot&&dist<34&&d.bed>.9){r.down=0;r.bumped=(r.bumped||0)+1;r.ran=0;r.leg=70+this.R()*50;d.st='x';d.hit=null;this.flee(d);d.hit=r;d.want=r.dies<1e8?4.5:8;d.flagW=0}return}
   d.bed*=Math.exp(-dt*5);r.ran=(r.ran||0)+d.v*dt;
   if(r.ran>r.leg&&(cover(d.x,d.z).timber>.5||r.ran>r.leg*1.8)&&!(cover(d.x,d.z).creek>.3)){if(r.dies<1e8||r.lives===0){r.down=1;return}r.quit=1;if(d.unseen>2){d.gone=1;return}}}
  if(d.goal&&Math.hypot(d.goal[0]-d.x,d.goal[1]-d.z)<4){if(r.good===3&&cover(d.x,d.z).timber>.9&&r.t>r.sec*.6)d.dead=.001;else{const keep=[d.want,d.flagW];d.st='x';d.hit=null;this.flee(d);d.hit=r;[d.want,d.flagW]=keep}}}
 // how long it will last, in minutes on the clock, and how far it goes before it lies down. Settled when the bullet lands
 fate(d,r){const R=this.R,u=R();r.at=this.min;r.dies=u<r.now?this.min+3+R()*4:u<r.later?this.min+r.wait*(.6+.4*R()):1e9;r.leg=(r.label==='One lung'||r.label==='Liver'?85+R()*50:r.label==='Gut shot'?110+R()*50:150+R()*60)*(d.elk?1.2:1)}
}
export {score};
