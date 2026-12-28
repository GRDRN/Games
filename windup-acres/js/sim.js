// The rules, with no drawing: plots, growing, buttons, jobs, Nana's smile, saving. Runs in Node for tests.
import {PLOTS,MARBLES} from './map.js';
export const TUNE={
  // seconds of damp soil from seed to ripe, seconds to fruit again, seed price, sale price, smiles from Nana
  crop:{radish:[30,0,1,4,1],carrot:[60,0,2,8,2],strawberry:[75,45,8,7,2],tomato:[95,50,12,10,3],corn:[120,0,8,24,5],sunflower:[140,0,10,30,7],pumpkin:[180,0,20,60,14]},
  wet:75,dig:1.3,plant:.7,water:.7,pull:1,run:.55,jump:.5,          // spring used
  smile:[8,24,50,85,130],fair:150,night:.82,day:.255,dayLen:400,nightLen:130,
  repeat:1.7,crowEvery:75,crowEats:9,snailEvery:38,snailEats:16};
export const NAME={radish:['radish','radishes'],carrot:['carrot','carrots'],strawberry:['strawberry','strawberries'],tomato:['tomato','tomatoes'],corn:['ear of corn','ears of corn'],sunflower:['sunflower','sunflowers'],pumpkin:['pumpkin','pumpkins']};
export const CROPS=Object.keys(TUNE.crop),many=(c,n)=>NAME[c][n==1?0:1];
// one-time jobs per friend: what they want, what you get
export const JOBS={
  calico:[['radish',4,'basket'],['carrot',6,'basket2']],
  dozer:[['radish',5,'clear'],['corn',3,'finder']],
  duchess:[['strawberry',3,'can'],['sunflower',2,'can2']],
  gus:[['carrot',4,'scare'],['tomato',4,'dawdle']],
  pip:[['carrot',2,'sunseeds'],['strawberry',4,'whisper']]};
export const PRIZE={basket:['A bigger basket','You can carry 8 now.'],basket2:['The biggest basket','You can carry 14 now.'],clear:['The far half of the bed','Dozer pulled every weed. 42 more spots to plant.'],finder:['Marble spotter','Marbles you haven’t found show on the map.'],can:['A proper watering can','It holds 10 splashes now.'],can2:['The royal watering can','It holds 20 splashes now.'],scare:['Gus’s crow stare','Crows won’t land in the bed any more.'],dawdle:['Gus’s secret','He knows when Nana is coming. You get twice the warning.'],sunseeds:['Four sunflower seeds','Pip was saving them for somebody nice.'],whisper:['Worm friends','Damp soil stays damp twice as long.']};
export const GIFT=[null,['A bottle cap of carrot seeds','Nana left it on the step. Calico sells carrots and strawberries now.'],['The shed is open','Nana oiled the hinge. There’s something red in there. Tomatoes are in at the market.'],['A thimble of water and a dry cloth','Left right where a small farmer would find it. Corn and sunflowers are in at the market.'],['Sprinklers every morning','Nana turned the water on, and hung out the washing. Pumpkins are in at the market.'],['One very big seed','It was sitting on the step in a clean thimble. Plant it in the middle of the pumpkin patch.']];
export const fresh=()=>({v:1,day:1,t:.29,btn:4,spring:100,springMax:100,water:0,waterMax:5,cap:4,basket:{},wagon:{},seeds:{radish:6},sel:'radish',open:['radish'],plots:PLOTS.map(p=>({s:p.zone==1?0:1,c:null,g:0,w:0,f:0})),
  smile:0,inBox:0,lvl:0,met:{},job:{},perk:{},marbles:[],tut:0,n:{dig:0,plant:0,water:0,pull:0,sold:0,flop:0,caught:0},fair:{seed:0,g:0,w:0},shed:0,tractor:0,sock:0,gus:0,ask:{},rain:0,done:0,play:0});
export class Sim{
  constructor(s){this.S=s||fresh();this.ev=[];this.r=Math.random}
  say(k,...a){this.ev.push([k,...a])}
  count(b=this.S.basket){let n=0;for(const k in b)n+=b[k];return n}
  get wetFor(){return TUNE.wet*(this.S.perk.whisper?2:1)}
  spend(n){this.S.spring=Math.max(0,this.S.spring-n)}
  need(c){return TUNE.crop[c]}
  ripe(p){return p.c&&p.g>=1}
  stage(p){return !p.c?-1:p.g>=1?3:p.g>.55?2:p.g>.2?1:0}
  // what the action button would do at plot i
  can(i){const S=this.S,p=S.plots[i],P=PLOTS[i];if(!p||p.s==0)return p?'weeds':null;if(p.s==1)return'dig';if(!p.c){const c=S.sel;if(P.big&&c!='pumpkin'&&(S.seeds.pumpkin||0)>0)return'plant';return c&&(S.seeds[c]||0)>0?(c=='pumpkin'&&!P.big?'big':'plant'):'noseed'}if(this.ripe(p))return this.count()>=S.cap?'full':'pull';if(p.w<=4)return S.water>0?'water':'dry';return'grow'}
  act(i){const S=this.S,p=S.plots[i],k=this.can(i),n=S.n;
    if(k=='dig'){p.s=2;n.dig++;this.spend(TUNE.dig)}
    else if(k=='plant'){let c=S.sel;if(PLOTS[i].big&&c!='pumpkin'&&(S.seeds.pumpkin||0)>0)c='pumpkin';S.seeds[c]--;Object.assign(p,{c,g:0,f:0});n.plant++;this.spend(TUNE.plant)}
    else if(k=='water'){S.water--;p.w=this.wetFor;n.water++;this.spend(TUNE.water)}
    else if(k=='pull'){const c=p.c;S.basket[c]=(S.basket[c]||0)+1;n.pull++;this.spend(TUNE.pull);if(TUNE.crop[c][1]){p.g=.56;p.f=1}else{p.c=null;p.s=1;p.g=0}this.say('got',c)}
    return k}
  grow(dt){const S=this.S;for(const p of S.plots){if(p.w>0){p.w-=dt;if(p.c&&p.g<1){const C=TUNE.crop[p.c];p.g+=p.f?dt*.44/C[1]:dt/C[0];if(p.g>=1){p.g=1;this.say('ripe',p.c)}}}}
    const f=S.fair;if(f.seed==2&&f.g<1&&f.w>0){f.w-=dt;f.g=Math.min(1,f.g+dt/TUNE.fair);if(f.g>=1)this.say('giant')}}
  soak(){for(const p of this.S.plots)if(p.s>0)p.w=Math.max(p.w,this.wetFor);if(this.S.fair.seed==2)this.S.fair.w=this.wetFor}
  // clock: days are longer than nights
  tick(dt){const S=this.S,T=TUNE;S.play+=dt;const day=S.t>T.day&&S.t<T.night,o=S.t;S.t+=dt*(day?(T.night-T.day)/T.dayLen:(1-T.night+T.day)/T.nightLen);if(S.t>=1){S.t-=1}if(o<T.day&&S.t>=T.day)this.dawn();if(o<T.night&&S.t>=T.night)this.say('dusk');this.grow(dt)}
  dawn(){const S=this.S;S.day++;S.rain=S.day==3||S.day>4&&this.r()<.22?1:0;this.say('dawn');if(S.lvl>=4){this.soak();this.say('sprinkler')}}
  sleep(){const S=this.S,T=TUNE;const left=(S.t<T.day?T.day-S.t:1-S.t+T.day);this.grow(Math.min(75,left*300));S.t=T.day-.0001;S.spring=S.springMax;this.tick(.05)}
  price(c){return TUNE.crop[c][3]}
  sell(){const S=this.S;let b=0,n=0;for(const k of['basket','wagon'])for(const c in S[k]){b+=S[k][c]*this.price(c);n+=S[k][c];S[k][c]=0}S.btn+=b;S.n.sold+=n;return[n,b]}
  sellOne(c,n=1){const S=this.S;let b=0;while(n-->0){const k=S.basket[c]>0?'basket':S.wagon[c]>0?'wagon':0;if(!k)break;S[k][c]--;b+=this.price(c);S.n.sold++}S.btn+=b;return b}
  buy(c,n=1){const S=this.S,p=TUNE.crop[c][2]*n;if(!S.open.includes(c)||S.btn<p)return 0;S.btn-=p;S.seeds[c]=(S.seeds[c]||0)+n;S.sel=c;return 1}
  give(){const S=this.S;let n=0,s=0;for(const k of['basket','wagon'])for(const c in S[k]){n+=S[k][c];s+=S[k][c]*TUNE.crop[c][4];S[k][c]=0}S.inBox+=s;return[n,s]}
  // Nana looks over the garden: returns the new level if it went up
  visit(){const S=this.S,seen=new Set;let bloom=0;for(const p of S.plots)if(p.c){if(p.g>=1)seen.add(p.c);bloom++}const g=S.inBox+seen.size+(bloom>=8?1:0);S.smile+=g;S.inBox=0;let up=0;if(S.lvl<5&&S.smile>=TUNE.smile[S.lvl]){S.lvl++;up=S.lvl;const o=c=>{if(!S.open.includes(c))S.open.push(c)};
      if(up==1){o('carrot');o('strawberry');S.seeds.carrot=(S.seeds.carrot||0)+6}if(up==2){S.shed=1;o('tomato')}if(up==3){o('corn');o('sunflower');S.springMax+=15}if(up==4){o('pumpkin');S.sock=Math.max(S.sock,1)}if(up==5)S.fair.seed=1}return{gain:g,up,ripe:[...seen]}}
  ready(){const S=this.S;return S.lvl<5&&S.smile+S.inBox>=TUNE.smile[S.lvl]}
  jobOf(who){const S=this.S,k=S.job[who]||0,J=JOBS[who][k];if(J)return{c:J[0],n:J[1],prize:J[2]};if(!S.ask[who]){const o=S.open;const c=o[Math.floor(this.r()*o.length)];S.ask[who]=[c,2+Math.floor(this.r()*4)]}const[c,n]=S.ask[who];return{c,n,pay:Math.round(n*this.price(c)*TUNE.repeat)}}
  has(c){return(this.S.basket[c]||0)+(this.S.wagon[c]||0)}
  deliver(who){const S=this.S,J=this.jobOf(who);if(this.has(J.c)<J.n)return null;let n=J.n;for(const k of['basket','wagon']){const t=Math.min(n,S[k][J.c]||0);if(t){S[k][J.c]-=t;n-=t}}
    if(J.prize){S.job[who]=(S.job[who]||0)+1;this.prize(J.prize)}else{S.btn+=J.pay;S.ask[who]=null}return J}
  prize(k){const S=this.S;S.perk[k]=1;if(k=='basket')S.cap=8;if(k=='basket2')S.cap=14;if(k=='can')S.waterMax=10;if(k=='can2')S.waterMax=20;if(k=='can'||k=='can2')S.water=S.waterMax;if(k=='sunseeds')S.seeds.sunflower=(S.seeds.sunflower||0)+4;if(k=='clear')S.plots.forEach((p,i)=>{if(PLOTS[i].zone==1)p.s=1})}
  marble(i){const S=this.S;if(S.marbles.includes(i))return 0;S.marbles.push(i);if(S.marbles.length%7==0){S.springMax+=20;S.spring=S.springMax;return 2}S.btn+=3;return 1}
  fairWater(){const f=this.S.fair;if(f.seed!=2||f.w>4||this.S.water<1||f.g>=1)return 0;this.S.water--;f.w=this.wetFor;return 1}
}
// the next thing worth doing, and where: [text, place]
export function goal(m){const S=m.S,n=S.n;
  const inHand=m.count()+m.count(S.wagon);
  if(n.dig<3)return[`Climb the ruler into the garden bed and dig 3 spots (${n.dig}/3)`,'bed'];
  if(n.plant<3)return[`Plant radish seeds in the holes (${n.plant}/3)`,'bed'];
  if(S.water<1&&n.water<3)return['Fill your can at the dripping hose','hose'];
  if(n.water<3)return[`Water your radishes (${n.water}/3)`,'bed'];
  if(!S.met.gus&&n.pull<1)return['Say hello to Gus while they grow','gus'];
  if(n.pull<3)return[S.plots.some(p=>p.g>=1)?`Pull up the ripe radishes (${n.pull}/3)`:'Keep them watered until the radishes are ripe','bed'];
  if(n.flop<1)return null;
  if(!S.met.calico)return['Take your radishes to the market under the porch','calico'];
  if(n.sold<1&&S.lvl<1)return['Sell something to Calico and buy more seeds','calico'];
  if(S.lvl<1)return[`Leave crops in Nana’s basket by the steps (${Math.min(S.smile+S.inBox,TUNE.smile[0])}/${TUNE.smile[0]} smiles)`,'basket'];
  if((S.job.dozer||0)<1)return S.met.dozer?[`Bring Dozer 5 radishes (${Math.min(5,m.has('radish'))}/5) and he’ll clear the weeds`,'dozer']:['Meet whoever is shouting in the sandbox','dozer'];
  if((S.job.calico||0)<1)return[`Bring Calico 4 radishes for a bigger basket (${Math.min(4,m.has('radish'))}/4)`,'calico'];
  if((S.job.duchess||0)<1&&S.open.includes('strawberry'))return S.met.duchess?[`Bring the Duchess 3 strawberries (${Math.min(3,m.has('strawberry'))}/3)`,'duchess']:['Pay a visit to the kiddie pool','duchess'];
  if(S.lvl<2)return[`Fill Nana’s basket (${S.smile+S.inBox}/${TUNE.smile[1]} smiles)`,'basket'];
  if(!S.tractor)return['The shed door is open. Go and look','shed'];
  if(!S.met.pip)return['Someone small lives by the old stump','pip'];
  if((S.job.pip||0)<1)return[`Bring Pip 2 carrots (${Math.min(2,m.has('carrot'))}/2)`,'pip'];
  if((S.job.gus||0)<1)return[`Bring Gus 4 carrots (${Math.min(4,m.has('carrot'))}/4) to keep the crows off`,'gus'];
  if(S.lvl<4)return[`Fill Nana’s basket (${S.smile+S.inBox}/${TUNE.smile[S.lvl]} smiles)`,'basket'];
  if(S.sock==1)return['There’s an odd sock in the laundry basket','laundry'];
  if(S.sock==2)return['Take the sock home to Pip','pip'];
  if(S.lvl<5)return[`Fill Nana’s basket (${S.smile+S.inBox}/${TUNE.smile[4]} smiles)`,'basket'];
  if(S.fair.seed==1)return['Plant the very big seed in the pumpkin patch','fair'];
  if(S.fair.g<1)return[S.fair.w>0?`It’s growing! Keep it damp (${Math.floor(S.fair.g*100)}%)`:`The giant pumpkin is thirsty (${Math.floor(S.fair.g*100)}%)`,'fair'];
  if(!S.done)return['Everybody flop! Nana has to see this','fair'];
  return[S.marbles.length<MARBLES.length?`Find Pop’s lost marbles (${S.marbles.length}/${MARBLES.length})`:'The garden is yours, Tully',null]}
export const KEY='windup-acres.save.1';
export const pack=S=>JSON.stringify(S);
export function load(t){try{const s=JSON.parse(t);if(!s||s.v!=1||!Array.isArray(s.plots)||s.plots.length!=PLOTS.length)return null;const f=fresh();for(const k in f)if(s[k]===undefined)s[k]=f[k];for(const k of['n','fair'])s[k]={...f[k],...s[k]};return s}catch{return null}}
