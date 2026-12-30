// The rules, without any drawing, so a bot can play them. Units are tiles and seconds, y points up.
import {build,LINES} from './levels.js';
export const TUNE={run:7.2,acc:62,dec:70,air:44,jump:16.8,grav:42,fall:1.35,cut:.45,coyote:.1,buffer:.13,maxFall:21,stomp:12.5,stompHi:17.5,spring:25.2,
 headSpeed:19,headTime:.34,headBack:25,inv:1.5,hp:3,embersPerFlame:50,
 nail:1.5,soot:4.7,ratHop:[3.4,8],boar:9.5,crucible:1.15,bird:3.1,monk:1.25,
 boss:{wight:5,bell:5,bull:5,king:7}};
export const EASY={gentle:{hp:5,dmgInv:2.2,boss:.75},normal:{hp:3,dmgInv:1.5,boss:1}};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sgn=v=>v<0?-1:1;
export const CARD={nail:'n',wight:'w',boar:'b',soot:'s',rat:'r',crucible:'h',bird:'f',crow:null};
export class World{
  constructor(def,opt={}){this.L=build(def);this.def=def;this.opt={ease:'normal',...opt};this.E=EASY[this.opt.ease]||EASY.normal;this.t=0;this.ev=[];this.r=opt.seed||7;
    this.embers=0;this.keys=[0,0,0];this.lampsLit=0;this.done=false;this.dead=0;this.freeze=0;this.shake=0;this.deaths=0;
    this.foes=[];this.lamps=[];this.pick=[];this.signs=[];this.soils=[];this.cps=[];this.plats=[];this.haz=[];this.shots=[];this.misc=[];this.boss=null;this.bossX=null;this.lock=null;let k=0;
    for(const e of this.L.ents){const {t,x,y,a}=e;
      if(TUNE[t]!==undefined&&CARD[t]!==undefined||t==='wight'||t==='crow'||t==='rat'||t==='monk')this.foes.push(this.mk(t,x,y));
      else if(t==='lamp')this.lamps.push({x,y,on:0});
      else if(t==='ember')this.pick.push({t,x,y,got:0});
      else if(t==='key')this.pick.push({t,x,y:y+.9,got:0,i:k++});
      else if(t==='candle')this.pick.push({t,x,y:y+.35,got:0});
      else if(t==='sign')this.signs.push({x,y,id:a,who:LINES[a][0],seen:0});
      else if(t==='soil')this.soils.push({x,y,card:null,g:0});
      else if(t==='cp')this.cps.push({x,y,on:0});
      else if(t==='water')this.water=(this.water||[]).concat({x:e.x,y:e.y-.35,w:e.w}),this.plats.push({k:'ferry',x:e.x+2.6,y:e.y+.15,w:3.6,x0:e.x+2.6,x1:e.x+e.w-2.6,on:0,vx:0,vy:0});
      else if(t==='molten')this.haz.push({k:t,x:e.x,y:e.y-.25,w:e.w});
      else if(t==='lift'){const [ax,q]=a.split(','),ph=+(a.split(',')[2]||0);this.plats.push({k:'lift',x,y,w:2.4,x0:x,y0:y,ax,d:+q,ph,vx:0,vy:0})}
      else if(t==='crusher')this.misc.push({k:t,x,y,h:5,p:x*.37});
      else if(t==='bellrope')this.misc.push({k:t,x,y,rung:0});
      else if(t==='gate')this.misc.push({k:t,x,y,open:0});
      else if(t==='boss')this.bossX=x,this.bossY=y;
    }
    const f=this.L;let gy=0;for(let y=0;y<f.H;y++)if(f.S[5+3+y*f.W]===1)gy=y+1;
    this.p={x:7.2,y:gy,vx:0,vy:0,face:1,gr:true,co:0,buf:0,hp:this.E.hp,inv:0,cards:[],head:null,st:0,anim:'',at:0,safe:[7.2,gy],plant:0,run:0,look:0,land:0,sq:0};this.cp=[7.2,gy];
    for(const l of this.lamps)l.d=0;
  }
  rnd(){this.r=(this.r*16807)%2147483647;return this.r/2147483647}
  emit(k,o){this.ev.push({k,...o})}
  mk(t,x,y){const f={t,x,y,x0:x,y0:y,vx:0,vy:0,face:-1,hp:{boar:2,crucible:3}[t]||1,st:'walk',tm:this.r%7*.1,hit:0,dead:0,gr:true,w:{boar:1.7,crucible:1.5,rat:1.1,bird:1,crow:.9}[t]||.8,h:{boar:1.45,crucible:1.8,rat:.85,bird:.8,crow:.6,nail:1.35,wight:1.6,soot:1.35,monk:2.1}[t]||1};
    this.r=(this.r*48271)%2147483647;if(t==='wight'){f.st='under';f.up=0}if(t==='boar')f.st='idle';if(t==='crow')f.st='perch';if(t==='soot'||t==='nail')f.vx=0;return f}
  at(x,y){const {W,H,S}=this.L,i=Math.floor(x),j=Math.floor(y);if(i<0||i>=W)return 1;if(j<0)return 0;if(j>=H)return 0;return S[i+j*W]}
  solid(x,y){for(const m of this.misc)if(m.k==='gate'&&m.open<1&&Math.abs(x-m.x)<.35&&y>=m.y+m.open*4.5&&y<m.y+12)return true;return this.at(x,y)===1}
  slopeY(x,y){ // height of a slope surface at x near height y, or null
    for(const j of [Math.floor(y+.4),Math.floor(y+.4)-1]){const s=this.at(x,j+.5);if(s===3)return j+(x-Math.floor(x));if(s===4)return j+1-(x-Math.floor(x))}return null}
  // move a box through the grid. b: x,y(feet),vx,vy,gr ; hw half width ; ht height
  move(b,dt,hw,ht,opt={}){
    let nx=b.x+b.vx*dt;const d=sgn(b.vx);b.wall=0;
    if(b.vx){const ex=nx+d*hw;let hit=false;for(let y=b.y+.42;y<b.y+ht;y+=.45)if(this.solid(ex,y)){hit=true;break}if(!hit&&this.solid(ex,b.y+ht-.02))hit=true;
      if(!hit&&!b.gr&&this.solid(ex,b.y+.06)&&this.slopeY(b.x,b.y)===null)hit=true;
      if(hit){b.wall=d;nx=d>0?Math.floor(ex)-hw-.001:Math.floor(ex)+1+hw+.001;if(Math.abs(nx-b.x)>.6)nx=b.x;b.vx=0}}
    b.x=nx;const was=b.gr,oy=b.y;let ny=b.y+b.vy*dt;b.gr=false;
    if(b.vy>0){for(const o of [-hw+.05,0,hw-.05])if(this.solid(b.x+o,ny+ht)){ny=Math.floor(ny+ht)-ht-.001;b.vy=0;b.bonk=1;break}b.y=ny}
    else{
      const sy=this.slopeY(b.x,oy);let done=false;
      if(sy!==null&&(ny<=sy+.001||was&&oy-sy<.45&&oy-sy>-.6)){b.y=sy;b.vy=0;b.gr=true;b.slope=1;done=true}
      if(!done){b.slope=0;let g=-1;const j0=Math.floor(oy+.001+(was?.42:.02)),j1=Math.floor(ny-(was?.3:0));
        for(let j=j0;j>=j1&&g<0;j--)for(const o of [-hw+.08,0,hw-.08]){const s=this.at(b.x+o,j-.5),above=this.at(b.x+o,j+.5);
          if((s===1&&above!==1)&&j<=oy+(was?.42:.02)&&j>=ny-(was?.3:0)){g=j;break}
          if(s===2&&!opt.drop&&j<=oy+.02&&j>=ny){g=j;break}
          if((s===3||s===4)&&o===0){const q=j-1+(s===3?(b.x-Math.floor(b.x)):1-(b.x-Math.floor(b.x)));if(q>=ny-(was?.3:0)&&q<=oy+.05){g=q;b.slope=1;break}}}
        if(g>=0){ny=g;b.vy=0;b.gr=true}b.y=ny}
      if(!b.gr&&!opt.nop)for(const p of this.plats.concat(this.grown||[])){const top=p.y;if(p.dead)continue;if(Math.abs(b.x-p.x)<p.w/2+hw*.6&&oy>=top-p.vy*dt-.12&&b.y<=top+.02&&b.vy<=p.vy+.01){b.y=top;b.vy=0;b.gr=true;b.on=p;break}}
    }
    if(!b.gr)b.on=null;
  }
  hurt(d=1,fx=0){const p=this.p;if(p.inv>0||this.done||this.dead||this.god)return false;p.hp-=d;p.inv=this.E.dmgInv;p.vy=9;p.vx=fx?sgn(p.x-fx)*7:-p.face*6;p.st=.28;p.gr=false;p.on=null;this.freeze=.07;this.shake=.35;this.emit('hurt',{x:p.x,y:p.y+1});if(p.hp<=0){p.hp=0;this.dead=.001;this.emit('dead',{x:p.x,y:p.y+1})}return true}
  fall(){const p=this.p;if(this.god||p.inv>0&&p.hp<=1){}p.hp-=this.god?0:1;this.emit('fall',{x:p.x,y:Math.max(0,p.y)});if(p.hp<=0){p.hp=0;this.dead=.001;this.emit('dead',{x:p.x,y:p.y});return}
    p.x=p.safe[0];p.y=p.safe[1]+.02;p.vx=p.vy=0;p.inv=1.6;p.head=null;p.on=null;p.st=.2}
  respawn(){this.deaths++;const p=this.p;this.dead=0;p.x=this.cp[0];p.y=this.cp[1]+.02;p.vx=p.vy=0;p.hp=this.E.hp;p.inv=1.5;p.head=null;p.on=null;p.st=0;p.safe=[...this.cp];this.shots=[];this.lock=null;if(this.boss&&!this.boss.beat){this.boss=null;this.emit('bossoff')}
    for(const f of this.foes)if(f.dead||Math.abs(f.x-p.x)<30){const n=this.mk(f.t,f.x0,f.y0);if(f.calm)n.calm=1;Object.assign(f,n)}
    for(const q of this.pick)if(q.t==='candle')q.got=0;this.emit('respawn')}
  kill(f,by){f.dead=.001;const c=CARD[f.t];this.freeze=Math.max(this.freeze,.05);this.emit('kill',{x:f.x,y:f.y+f.h*.5,f:f.t,by});
    if(c)this.pick.push({t:'card',c,f:f.t,x:f.x,y:f.y+f.h*.6,vy:7,vx:0,got:0,tm:0});
    if('srhf'.includes(c||'-')&&c){ // a runaway fire goes home to the nearest dark lamp
      let b=null,bd=26;for(const l of this.lamps)if(!l.on&&!l.co){const d=Math.abs(l.x-f.x);if(d<bd){bd=d;b=l}}if(b){b.co=1;this.misc.push({k:'home',x:f.x,y:f.y+.6,l:b,t:0})}}}
  dmg(f,n,by){f.hp-=n;f.hit=.16;this.freeze=Math.max(this.freeze,.03);this.emit('hit',{x:f.x,y:f.y+f.h*.6,f:f.t,by});if(f.hp<=0)this.kill(f,by);else if(f.t==='boar'&&f.st!=='run'){f.st='tell';f.tm=.35}}
  light(l){if(l.on)return;l.on=.001;this.lampsLit++;this.emit('lamp',{x:l.x,y:l.y+4,n:this.lampsLit,of:this.lamps.length})}
  bossHit(n,by){const b=this.boss;if(!b||b.beat||b.inv>0||!b.open)return false;b.hp-=n;b.inv=.9;b.hit=.2;this.freeze=.09;this.shake=.4;this.emit('bosshit',{x:b.x,y:b.y+b.h*.6,hp:b.hp,t:b.t});if(b.hp<=0){b.beat=.001;b.st='beat';this.freeze=.14;this.shots=[];this.emit('bossbeat',{t:b.t,x:b.x,y:b.y+b.h*.5})}else b.onhit&&b.onhit();return true}
  step(dt,inp){
    // inp: x (-1..1), down, jump, jumpP, throwP, plantP
    this.t+=dt;if(this.freeze>0){this.freeze-=dt;if(inp.jumpP)this.p.buf=TUNE.buffer;return}
    this.shake=Math.max(0,this.shake-dt);if(this.dead){this.dead+=dt;return}
    const p=this.p,T=TUNE;for(const q of this.plats)this.plat(q,dt);
    // --- Tolly
    if(this.scene){inp={x:this.scene.x||0};}
    p.inv=Math.max(0,p.inv-dt);p.st=Math.max(0,p.st-dt);p.plant=Math.max(0,p.plant-dt);p.land=Math.max(0,p.land-dt);p.toss=Math.max(0,(p.toss||0)-dt);
    let mx=p.st>0||p.plant>.12?0:inp.x||0;if(Math.abs(mx)<.25)mx=0;if(mx)p.face=sgn(mx);
    const tv=mx*T.run,ac=p.gr?(mx&&sgn(tv)===sgn(p.vx||tv)?T.acc:T.dec):T.air;if(p.st<=0){const dv=tv-p.vx;p.vx+=clamp(dv,-ac*dt,ac*dt)}
    if(p.on&&p.gr){p.x+=p.on.vx*dt;p.y=p.on.y}
    if(inp.jumpP)p.buf=T.buffer;p.buf-=dt;p.co=p.gr?T.coyote:p.co-dt;
    if(p.gr&&inp.down&&inp.jumpP&&this.onlyOneWay()){p.drop=.18;p.buf=0;p.gr=false;p.co=0}
    p.drop=Math.max(0,(p.drop||0)-dt);
    if(p.buf>0&&p.co>0&&p.st<=0&&p.plant<=.12){p.vy=T.jump+(p.on&&p.on.vy>0?p.on.vy*.5:0);p.buf=0;p.co=0;p.gr=false;p.on=null;p.held=1;p.slope=0;this.emit('jump',{x:p.x,y:p.y})}
    if(p.held&&!inp.jump){if(p.vy>0)p.vy*=T.cut;p.held=0}if(p.vy<=0)p.held=0;
    const was=p.gr,fv=p.vy;p.vy=Math.max(-T.maxFall,p.vy-T.grav*(p.vy<0?T.fall:1)*dt);if(p.gr&&p.vy<0)p.vy=-1;p.bonk=0;
    this.move(p,dt,.29,1.45,{drop:p.drop>0});
    if(p.gr&&!was&&fv<-5){p.land=.14;this.emit('land',{x:p.x,y:p.y,v:-fv})}if(p.bonk)this.emit('bonk',{x:p.x,y:p.y+1.5});
    p.run+=Math.abs(p.vx)*dt;
    if(this.lock){p.x=clamp(p.x,this.lock[0]+.5,this.lock[1]-.5)}else p.x=clamp(p.x,5.4,this.L.W-1);
    if(p.gr&&!p.on&&!p.slope&&this.at(p.x-.9,p.y-.5)===1&&this.at(p.x+.9,p.y-.5)===1&&!this.haz.some(h=>p.x>h.x-1&&p.x<h.x+h.w+1&&h.k!=='molten')){let ok=true;for(const m of this.misc)if(m.k==='crusher'&&Math.abs(m.x-p.x)<1.6)ok=false;if(ok)p.safe=[p.x,p.y]}
    if(p.y<-1.5)this.fall();for(const w of this.water||[])if(p.x>w.x&&p.x<w.x+w.w&&p.y<w.y-.5&&!p.gr){this.emit('splash',{x:p.x,y:w.y});this.emit('fished');this.fall();break}
    for(const h of this.haz)if(p.x>h.x-.1&&p.x<h.x+h.w+.1&&p.y<h.y){this.emit('burn',{x:p.x,y:h.y});this.fall();break}
    // --- lantern head
    if(inp.throwP&&!p.head&&p.st<=0&&!this.scene){const up=inp.up?1:0;p.head={x:p.x+p.face*.4,y:p.y+1.25,vx:up?p.face*4:p.face*T.headSpeed+p.vx*.35,vy:up?T.headSpeed*.95:0,t:0,back:0,hits:[]};p.toss=.22;if(!p.gr&&p.vy<2)p.vy=Math.max(p.vy,2.5);this.emit('throw',{x:p.x,y:p.y+1.2})}
    if(p.head)this.headStep(p.head,dt);
    // --- planting
    this.near=null;for(const s of this.soils)if(!s.card&&Math.abs(s.x-p.x)<1.25&&Math.abs(s.y-p.y)<1)this.near=s;
    if(inp.plantP&&p.gr&&p.plant<=0&&p.st<=0){if(this.near&&p.cards.length){const s=this.near,c=p.cards.shift();s.card=c;s.g=0;p.plant=.55;p.face=sgn(s.x-p.x||p.face);this.grow(s);this.emit('plant',{x:s.x,y:s.y,c})}else{p.plant=.3;this.emit(this.near?'nocard':'dig',{x:p.x+p.face*.6,y:p.y})}}
    for(const s of this.soils)if(s.card){s.g=Math.min(1,s.g+dt*1.4);this.soil(s,dt)}
    // --- things to touch
    const cx=p.x,cy=p.y+.75;
    for(const l of this.lamps){if(l.on)l.on=Math.min(1,l.on+dt*2);else if(Math.abs(l.x-cx)<.75&&cy>l.y&&cy<l.y+4.5)this.light(l)}
    for(const q of this.pick){if(q.got){q.got+=dt;continue}if(q.t==='card'){q.tm+=dt;q.vy-=16*dt;if(q.vy<-1.6)q.vy=-1.6;const g=this.floor(q.x,q.y);q.y+=q.vy*dt;if(q.y<g+.75){q.y=g+.75;q.vy=0}if(q.tm<.35)continue;if(q.y<-1){q.got=1;continue}}
      const d=Math.hypot(q.x-cx,q.y-cy),hd=p.head?Math.hypot(q.x-p.head.x,q.y-p.head.y):9;if(d<.95||hd<.75){
        if(q.t==='ember'){q.got=.001;this.embers++;this.emit('ember',{x:q.x,y:q.y});if(this.embers%T.embersPerFlame===0){p.hp=Math.min(this.E.hp,p.hp+1);this.emit('flame',{x:p.x,y:p.y+2})}}
        else if(q.t==='key'){q.got=.001;this.keys[q.i]=1;this.emit('key',{x:q.x,y:q.y,i:q.i})}
        else if(q.t==='candle'){if(p.hp<this.E.hp){q.got=.001;p.hp=Math.min(this.E.hp,p.hp+2);this.emit('flame',{x:q.x,y:q.y})}}
        else if(q.t==='card'){if(p.cards.length<3){q.got=.001;p.cards.push(q.c);this.emit('card',{x:q.x,y:q.y,c:q.c})}}}}
    for(const c of this.cps)if(!c.on&&Math.abs(c.x-p.x)<1.3&&Math.abs(c.y-p.y)<4){c.on=1;this.cp=[c.x,c.y];p.hp=Math.min(this.E.hp,p.hp+1);this.emit('cp',{x:c.x,y:c.y+1.5})}
    this.sign=null;for(const s of this.signs)if(Math.abs(s.x-p.x)<2.6&&Math.abs(s.y-p.y)<3){this.sign=s;if(!s.seen){s.seen=1;this.emit('sign',{id:s.id})}}
    for(const m of this.misc)this.extra(m,dt);
    for(const f of this.foes)if(f.dead)f.dead+=dt;else if(Math.abs(f.x-p.x)<24)this.foe(f,dt);
    this.supply(dt);
    for(const s of this.shots)this.shot(s,dt);this.shots=this.shots.filter(s=>!s.off);
    this.bossStep(dt);
    if(this.exit&&p.x>this.exit)this.done=true;
  }
  onlyOneWay(){const p=this.p;if(p.on)return p.on.k!=='ferry';return [-.2,0,.2].every(o=>{const s=this.at(p.x+o,p.y-.5);return s===2||s===0})&&this.at(p.x,p.y-.5)===2}
  floor(x,y){const s=this.slopeY(x,y);if(s!==null&&s<=y+.5)return s;for(let j=Math.floor(y);j>=0;j--){const q=this.at(x,j+.5-1);if(q===1||q===2)return j;if(q===3)return j-1+(x-Math.floor(x));if(q===4)return j-(x-Math.floor(x))}return -9}
  headStep(h,dt){const p=this.p;h.t+=dt;if(!h.back&&h.t>TUNE.headTime)h.back=1;
    if(h.back){const dx=p.x-h.x,dy=p.y+1.25-h.y,d=Math.hypot(dx,dy)||1,v=TUNE.headBack+h.t*10;h.vx+=(dx/d*v-h.vx)*Math.min(1,dt*13);h.vy+=(dy/d*v-h.vy)*Math.min(1,dt*13);if(d<.75||h.t>2.2){p.head=null;p.catch=.15;this.emit('catch');return}}
    h.x+=h.vx*dt;h.y+=h.vy*dt;if(!h.back&&this.solid(h.x,h.y)){h.back=1;h.vx*=-.4;this.emit('clink',{x:h.x,y:h.y})}
    for(const l of this.lamps)if(!l.on&&Math.abs(l.x-h.x)<.8&&h.y>l.y&&h.y<l.y+4.7)this.light(l);
    for(const m of this.misc)if(m.k==='bellrope'&&!m.rung&&Math.abs(m.x-h.x)<1.1&&Math.abs(m.y+.2-h.y)<1.6)this.ring(m);
    for(const f of this.foes)if(!f.dead&&!h.hits.includes(f)&&Math.abs(f.x-h.x)<f.w*.5+.4&&h.y>f.y-.3&&h.y<f.y+f.h+.35&&(f.t!=='wight'||f.up>.35)){h.hits.push(f);if(f.t==='monk'){this.emit('clink',{x:h.x,y:h.y});h.back=1;continue}
      if(f.t==='boar'&&f.st==='run'&&sgn(h.vx)!==f.face){this.emit('clink',{x:h.x,y:h.y});h.back=1;continue}this.dmg(f,1,'head')}
    const b=this.boss;if(b&&!b.beat&&!h.hits.includes(b)&&Math.abs(b.x-h.x)<b.w*.5+.45&&h.y>b.y-.2&&h.y<b.y+b.h+.4){h.hits.push(b);if(!this.bossHit(1,'head')){if(b.solid!==false){h.back=1;this.emit('clink',{x:h.x,y:h.y})}}}
    for(const s of this.shots)if(s.brk&&!s.off&&Math.hypot(s.x-h.x,s.y-h.y)<.9){s.off=1;this.emit('puff',{x:s.x,y:s.y});if(s.k==='crow')this.emit('caw',{x:s.x,y:s.y})}
  }
  ring(m){m.rung=.001;this.shake=.3;this.emit('bell',{x:m.x,y:m.y});for(const f of this.foes)if(f.t==='monk')f.calm=1;for(const g of this.misc)if(g.k==='gate')g.go=1}
  grow(s){this.grown=this.grown||[];const c=s.card,x=s.x,y=s.y;if('srf'.includes(c)){s.kind='spring'}
    else if(c==='b'){s.kind='vine';for(let i=1;i<=3;i++)this.grown.push({k:'leaf',x:x+(i%2?-1:1)*1.15,y:y+i*2,w:2.1,vx:0,vy:0,s,i})}
    else if(c==='w'){s.kind='stone';this.grown.push({k:'stone',x,y:y+.1,y0:y+.1,w:2.1,vx:0,vy:0,s,t:0})}
    else{s.kind='wood';for(let i=1;i<=3;i++)this.grown.push({k:'board',x:x+(i%2?-1:1)*.95,y:y+i*2,w:2.3,vx:0,vy:0,s,i})}}
  soil(s,dt){const p=this.p;if(s.kind==='spring'){s.cd=Math.max(0,(s.cd||0)-dt);if(s.g>.6&&s.cd<=0&&Math.abs(p.x-s.x)<.85&&p.y<s.y+.5&&p.y>s.y-.3&&p.vy<=.1&&p.plant<=0){p.vy=TUNE.spring;p.gr=false;p.on=null;p.held=0;p.co=0;s.cd=.4;s.pop=.4;this.emit('spring',{x:s.x,y:s.y})}s.pop=Math.max(0,(s.pop||0)-dt)}
    for(const q of this.grown){if(q.s!==s)continue;q.dead=q.i?s.g<q.i*.28:0;if(q.k==='stone'){q.t+=dt;const u=q.t%5.2,k=u<.5?0:u<2?(u-.5)/1.5:u<3.6?1:u<4.8?1-(u-3.6)/1.2:0,ny=q.y0+(k*k*(3-2*k))*5.95;q.vy=(ny-q.y)/dt;q.y=ny}}}
  // near a planting spot with nothing to plant, one foe comes back, so nobody can get stuck
  supply(dt){const p=this.p;if(p.cards.length)return;const s=this.soils.find(s=>!s.card&&Math.abs(s.x-p.x)<9&&Math.abs(s.y-p.y)<4);if(!s){this.sup=0;return}
    if(this.pick.some(q=>q.t==='card'&&!q.got&&Math.abs(q.x-s.x)<14)||this.foes.some(f=>!f.dead&&CARD[f.t]&&Math.abs(f.x-s.x)<12&&Math.abs(f.y0-s.y)<3)){this.sup=0;return}
    this.sup=(this.sup||0)+dt;if(this.sup>1.2){let b=null,d=15;for(const f of this.foes)if(f.dead&&CARD[f.t]&&Math.abs(f.x0-s.x)<d&&Math.abs(f.y0-s.y)<3){d=Math.abs(f.x0-s.x);b=f}
      if(!b){b=this.mk('nail',s.x-3.5,s.y);this.foes.push(b)}else Object.assign(b,this.mk(b.t,b.x0,b.y0));if(Math.abs(b.x-p.x)<2.5)b.x+=b.x<p.x?-1.5:1.5;if(this.at(b.x,b.y+.5)===1)b.x=b.x0;b.pop=1;this.emit('poof',{x:b.x,y:b.y+.5});this.sup=0}}
  plat(q,dt){const ox=q.x,oy=q.y;if(q.k==='ferry'){const on=this.p.on===q;if(on){q.on=1;q.idle=0}else q.idle=(q.idle||0)+dt;const tx=on?q.x1:q.idle>2.5&&this.p.x<(q.x0+q.x1)/2&&Math.abs(this.p.x-q.x0)<9?q.x0:q.idle>2.5&&this.p.x>q.x1-2?q.x1:q.x;const d=clamp(tx-q.x,-1,1)*3.1;q.sp=(q.sp||0)+(d-(q.sp||0))*Math.min(1,dt*2);q.x+=q.sp*dt;if(q.y00===undefined)q.y00=q.y;q.y=q.y00+Math.sin(this.t*1.7)*.05}
    else{const u=Math.sin((this.t*.75+q.ph*2.1));if(q.ax==='h')q.x=q.x0+q.d*(u*.5+.5);else q.y=q.y0+q.d*(u*.5+.5)}
    q.vx=(q.x-ox)/dt;q.vy=(q.y-oy)/dt}
  extra(m,dt){const p=this.p;if(m.k==='bellrope'&&m.rung)m.rung+=dt;
    else if(m.k==='gate'&&m.go){if(!m.open)this.emit('gate',{x:m.x,y:m.y});m.open=Math.min(1,m.open+dt*.7)}
    else if(m.k==='home'){m.t+=dt;const u=Math.min(1,m.t/1.3),x=m.l.x+.55,y=m.l.y+3.6;if(m.sx===undefined){m.sx=m.x;m.sy=m.y}m.x=m.sx+(x-m.sx)*u;m.y=m.sy+(y-m.sy)*u+Math.sin(u*Math.PI)*2.2;if(u>=1&&!m.off){m.off=1;this.light(m.l)}}
    else if(m.k==='crusher'){const u=(this.t+m.p)%3.1;let k=u<1.5?0:u<1.72?(u-1.5)/.22:u<2.2?1:1-(u-2.2)/.9;k=clamp(k,0,1);if(u>=1.72&&m.lu<1.72)Math.abs(m.x-p.x)<12&&this.emit('thud',{x:m.x,y:m.y});m.lu=u;m.k2=k;m.warn=u>1.05&&u<1.5;const by=m.y+m.h*(1-k)+.02;m.by=by;if(Math.abs(p.x-m.x)<1.25&&p.y+1.4>by&&p.y<by+1.5&&u<2.3&&u>1.5)this.hurt(1,m.x)}}
  touch(f){const p=this.p;if(f.pop>0)return;const dx=Math.abs(p.x-f.x);if(dx>f.w*.5+.22)return;if(p.y>f.y+f.h||p.y+1.4<f.y)return;
    if(f.t!=='monk'&&p.vy<=0&&!p.gr&&p.y>f.y+f.h*.42&&p.st<=0){p.vy=this.inpJump?TUNE.stompHi:TUNE.stomp;p.held=this.inpJump?1:0;this.emit('stomp',{x:p.x,y:p.y});if(f.stomp)f.stomp();else this.dmg(f,1,'stomp');return}
    if(f.t==='monk'){if(!f.calm){p.vx=sgn(p.x-f.x)*9;p.st=.12;this.emit('shove',{x:p.x,y:p.y+1})}return}
    if(!f.stun)this.hurt(1,f.x)}
  foe(f,dt){const p=this.p,dx=p.x-f.x,ad=Math.abs(dx);f.tm+=dt;f.hit=Math.max(0,f.hit-dt);f.pop=Math.max(0,(f.pop||0)-dt);if(this.scene)return;
    const G=()=>{f.vy-=36*dt;if(f.gr&&f.vy<0)f.vy=-1;this.move(f,dt,f.w*.36,Math.min(1.3,f.h),{nop:1});if(f.y<-2)f.dead=9};
    const edge=()=>f.gr&&this.floor(f.x+f.face*.7,f.y+.6)<f.y-1.1;
    if(f.t==='nail'){f.vx=f.face*TUNE.nail;G();if(f.wall||edge()){f.face*=-1}}
    else if(f.t==='monk'){if(f.calm){f.vx=0;G();return}f.vx=f.face*TUNE.monk;G();if(f.wall||edge()||Math.abs(f.x-f.x0)>2.2&&sgn(f.x-f.x0)===f.face)f.face*=-1}
    else if(f.t==='soot'){f.vx=f.face*TUNE.soot;if(f.gr&&(f.wall||edge()||Math.abs(f.x-f.x0)>5&&sgn(f.x-f.x0)===f.face)){f.face*=-1}if(f.gr&&ad<4.5&&sgn(dx)===f.face&&f.tm>1.4){f.tm=0;f.vy=10.5}G()}
    else if(f.t==='rat'){if(f.gr){f.vx*=.8;if(f.tm>.95){f.tm=0;if(ad<9)f.face=sgn(dx);if(this.floor(f.x+f.face*1.9,f.y+.7)<f.y-1.3)f.face*=-1;f.vx=f.face*TUNE.ratHop[0];f.vy=TUNE.ratHop[1];f.gr=false}}else f.vx=f.face*TUNE.ratHop[0];const v=f.vx;G();if(f.wall)f.face*=-1}
    else if(f.t==='boar'){if(f.st==='idle'){f.vx=0;if(ad<9&&Math.abs(p.y-f.y)<2.6){f.face=sgn(dx);f.st='tell';f.tm=0;this.emit('snort',{x:f.x,y:f.y+1})}}
      else if(f.st==='tell'){f.vx=0;if(f.tm>.62){f.st='run';f.tm=0}}
      else if(f.st==='run'){f.vx=f.face*TUNE.boar;if(edge()){f.vx=0;f.st='rest';f.tm=0}else if(f.wall||f.tm>1.7){if(f.wall){this.shake=.18;this.emit('thud',{x:f.x,y:f.y})}f.st='stun';f.tm=0;f.vx=0}}
      else if(f.st==='stun'){f.vx=0;if(f.tm>1.1){f.st='idle';f.tm=0}}else{f.vx=0;if(f.tm>.7){f.st='idle'}}
      G()}
    else if(f.t==='crucible'){f.vx=f.face*TUNE.crucible*(f.tm>2.1?0:1);if(ad<11&&f.tm>2.1)f.face=sgn(dx);G();if(f.wall||edge())f.face*=-1;if(f.tm>2.75){f.tm=0;if(ad<11){const v=clamp(ad*1.05,3,8.5);this.shots.push({k:'blob',x:f.x+f.face*.7,y:f.y+1.5,vx:sgn(dx)*v,vy:9.5,g:22,r:.32});this.emit('spit',{x:f.x,y:f.y+1.5})}}}
    else if(f.t==='bird'){const a=f.tm*1.6;f.px=f.x;f.x=f.x0+Math.sin(a*.7)*3.2;f.y=f.y0+Math.sin(a*1.9)*1.1;f.face=f.x>f.px?1:-1}
    else if(f.t==='crow'){if(f.st==='perch'){f.y=f.y0+Math.sin(f.tm*2)*.15;f.face=sgn(dx);if(ad<7.5&&p.y<f.y){f.st='tell';f.tm=0;this.emit('caw',{x:f.x,y:f.y})}}else if(f.st==='tell'){f.y+=dt*.8;if(f.tm>.55){f.st='dive';f.tm=0;f.tx=p.x+p.vx*.25;f.ty=p.y+.8;f.sx=f.x;f.sy=f.y;f.face=sgn(f.tx-f.x)}}
      else{const u=f.tm/1.15;f.x=f.sx+(f.tx-f.sx)*u*1.05;f.y=f.ty+(f.sy-f.ty)*(2*u-1)**2;if(u>=1.9){f.st='perch';f.tm=0;f.y0=f.y=f.sy}else if(u>1){f.y=f.sy;f.st='back'}if(f.st==='back'){f.st='perch';f.tm=-1.3;f.x0=f.x;f.y0=f.sy;f.y=f.sy}}}
    else if(f.t==='wight'){const near=ad<5&&Math.abs(p.y-f.y)<4;if(f.st==='under'){f.up=0;if(near&&f.tm>.4){f.st='tell';f.tm=0;this.emit('rumble',{x:f.x,y:f.y})}}else if(f.st==='tell'){if(f.tm>.55){f.st='rise';f.tm=0}}else if(f.st==='rise'){f.up=Math.min(1,f.tm/.22);if(f.tm>.22){f.st='up';f.tm=0}}else if(f.st==='up'){f.up=1;f.face=sgn(dx);if(f.tm>2.6){f.st='sink';f.tm=0}}else{f.up=Math.max(0,1-f.tm/.5);if(f.tm>.5){f.st='under';f.tm=-.8}}
      f.h=.2+1.4*f.up;if(f.up<.5)return}
    this.inpJump=this.jumpHeld;if(!f.dead)this.touch(f)}
  shot(s,dt){const p=this.p;s.t=(s.t||0)+dt;if(s.delay>0){s.delay-=dt;return}
    if(s.k==='wave'){s.x+=s.vx*dt;if(s.t>s.life||this.lock&&(s.x<this.lock[0]||s.x>this.lock[1]))s.off=1;if(Math.abs(p.x-s.x)<.45&&p.y<s.y+.75)this.hurt(1,s.x);return}
    if(s.k==='ring'){s.r=s.t*7.2;const d=Math.hypot(p.x-s.x,p.y+.7-s.y);if(s.t>1.5)s.off=1;if(Math.abs(d-s.r)<.4&&s.t<1.35&&Math.abs(Math.atan2(p.y+.7-s.y,p.x-s.x)-s.gap)>.5&&p.vy<=0&&p.gr)this.hurt(1,s.x);return}
    if(s.k==='spike'){const u=s.t;s.h=u<.75?0:u<.87?(u-.75)/.12:u<1.5?1:Math.max(0,1-(u-1.5)/.25);if(u>1.8)s.off=1;if(s.h>.5&&Math.abs(p.x-s.x)<.6&&p.y<s.y+2.3)this.hurt(1,s.x);if(u>=.75&&!s.snd){s.snd=1;this.emit('spike',{x:s.x,y:s.y})}return}
    if(s.k==='rock'){if(s.t<.7)return;s.vy-=26*dt;s.y+=s.vy*dt;if(s.y<s.fl){s.off=1;this.emit('rock',{x:s.x,y:s.fl})}else if(Math.abs(p.x-s.x)<.6&&s.y<p.y+1.5&&s.y>p.y-.2){s.off=1;this.hurt(1,s.x)}return}
    if(s.k==='staff'){const b=this.boss;if(!b){s.off=1;return}s.x+=s.vx*dt;s.vx+=s.ax*dt;s.a=(s.a||0)+dt*14;if(s.t>.5&&Math.abs(s.x-b.x)<1&&sgn(s.vx)===sgn(s.ax)){s.off=1;b.staff=1}if(s.t>4){s.off=1;b.staff=1}if(Math.abs(p.x-s.x)<1.05&&p.y<s.y+.35&&p.y+1.4>s.y-.35)this.hurt(1,s.x);return}
    if(s.k==='crow'){const u=s.t/1.5;s.x=s.sx+(s.tx-s.sx)*u;s.y=s.ty+(s.sy-s.ty)*(2*u-1)**2;if(u>1.25)s.off=1}
    else{s.vy-=(s.g||0)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.t>5||s.y<-2)s.off=1;if(this.solid(s.x,s.y)||s.vy<0&&s.y<this.floor(s.x,s.y+.4)+.1){s.off=1;this.emit(s.k==='blob'?'splat':'puff',{x:s.x,y:s.y});return}}
    if(Math.hypot(p.x-s.x,(p.y+.7-s.y)*.75)<(s.r||.35)+.38){if(this.hurt(1,s.x))s.off=s.k==='crow'?0:1}}
  // ---- bosses -------------------------------------------------------------
  bossStep(dt){const p=this.p;if(this.bossX===null)return;let b=this.boss;
    if(!b){if(this.beaten)return;const a=this.bossX-10.4;if(p.x>a+2.2&&p.gr){this.lock=[this.bossX-9.6,this.bossX+9.6];b=this.boss=this.mkBoss(this.def.boss);this.emit('boss',{t:b.t})}return}
    b.tm+=dt;b.inv=Math.max(0,b.inv-dt);b.hit=Math.max(0,(b.hit||0)-dt);
    if(b.beat){b.beat+=dt;if(b.beat>(b.t==='king'?1e9:2.6)&&!this.beaten){this.beaten=true;this.lock=null;this.exit=this.bossX+6.5;for(const l of this.lamps)if(!l.on&&!l.co)l.missed=1;this.emit('after',{t:b.t})}return}
    b.go(dt,p);if(!b.beat&&b.touch!==false&&p.inv<=0){const dx=Math.abs(p.x-b.x);if(dx<b.w*.5+.2&&p.y<b.y+b.h&&p.y+1.4>b.y){if(p.vy<0&&!p.gr&&p.y>b.y+b.h*.5&&b.open){p.vy=TUNE.stompHi;p.vx=sgn(p.x-b.x||1)*6;p.held=1;this.emit('stomp',{x:p.x,y:p.y});this.bossHit(1,'stomp')}else if(b.hurts!==false&&!(p.vy<0&&p.y>b.y+b.h*.6))this.hurt(1,b.x);else if(!b.open&&p.vy<0){p.vy=TUNE.stomp;this.emit('clink',{x:p.x,y:p.y})}}}}
  mkBoss(t){const W=this,X=this.bossX,Y=this.bossY,hp=Math.max(3,Math.round(TUNE.boss[t]*this.E.boss)),b={t,x:X,y:Y,hp,max:hp,tm:0,st:'in',inv:0,open:false,w:2,h:3,n:0,face:-1};const ang=()=>1-b.hp/b.max;const to=s=>{b.st=s;b.tm=0};
    if(t==='wight'){b.w=2.3;b.h=3.6;b.up=0;b.spots=[X-6.2,X,X+6.2];b.hurts=true;b.touch=false;b.x=X;
      b.onhit=()=>{to('sink')};
      b.go=(dt,p)=>{b.touch=b.up>.6;b.open=b.up>.6;
        if(b.st==='in'){if(b.tm>1.4)to('tell')}
        else if(b.st==='tell'){b.up=0;if(!b.sh){b.sh=1;W.emit('rumble',{x:b.x,y:Y})}if(b.tm>.95-ang()*.3){to('rise');W.shake=.25;W.emit('burst',{x:b.x,y:Y})}}
        else if(b.st==='rise'){b.sh=0;b.up=Math.min(1,b.tm/.28);if(b.tm>.35){to('up');b.thr=0}}
        else if(b.st==='up'){b.up=1;b.face=sgn(p.x-b.x);const every=.95-ang()*.3;if(b.tm>.55+b.thr*every&&b.thr<(ang()>.5?3:2)){b.thr++;b.arm=.45;const d=p.x-b.x;W.shots.push({k:'helm',x:b.x+b.face*1.2,y:Y+2.7,vx:clamp(d*.95,-8.5,8.5),vy:8.6,g:20,r:.36,brk:1});W.emit('toss',{x:b.x,y:Y+3})}b.arm=Math.max(0,(b.arm||0)-dt);if(b.tm>(ang()>.5?3.6:3.1))to('sink')}
        else if(b.st==='sink'){b.up=Math.max(0,1-b.tm/.45);if(b.tm>.75){let o=b.spots.filter(s=>Math.abs(s-b.x)>1);o.sort((q,r)=>Math.abs(q-p.x)-Math.abs(r-p.x));b.x=W.rnd()<.65?o[0]:o[1];to('tell')}}}}
    else if(t==='bell'){b.w=2.7;b.h=3.6;b.y=Y+9;b.solid=true;b.onhit=()=>{b.st==='stuck'&&to('up')};
      b.go=(dt,p)=>{b.open=b.st==='stuck';b.touch=true;
        if(b.st==='in'){b.y=Y+9-Math.min(1,b.tm/1.6)*3.4;if(b.tm>1.9)to('hunt')}
        else if(b.st==='hunt'){const v=4.2+ang()*2.8;b.x+=clamp(p.x-b.x,-1,1)*v*dt;b.x=clamp(b.x,X-8,X+8);b.y+=((Y+5.7+Math.sin(b.tm*3)*.35)-b.y)*dt*3;if(b.tm>1.7-ang()*.6&&(Math.abs(p.x-b.x)<1.2||b.tm>3)){to(b.n++%3===2?'toll':'shake')}}
        else if(b.st==='shake'){if(b.tm>.5){to('drop');b.vy=0}}
        else if(b.st==='drop'){b.vy-=70*dt;b.y+=b.vy*dt;if(b.y<=Y){b.y=Y;to('stuck');W.shake=.4;W.emit('bell',{x:b.x,y:Y+1.5});for(const d of [-1,1])W.shots.push({k:'wave',x:b.x+d*1.4,y:Y,vx:d*(7.5+ang()*2),life:2.2})}}
        else if(b.st==='stuck'){if(b.tm>1.75)to('up')}
        else if(b.st==='up'){b.y+=dt*8;if(b.y>Y+5.6)to('hunt')}
        else if(b.st==='toll'){if(b.tm>.55&&!b.td){b.td=1;W.emit('bell',{x:b.x,y:b.y+1});for(let i=0;i<(ang()>.45?3:2);i++)W.shots.push({k:'rock',x:clamp(p.x+(i-1)*2.6+(W.rnd()-.5),X-9,X+9),y:Y+10.5,fl:Y,vy:-2,delay:i*.18})}if(b.tm>1.5){b.td=0;to('hunt')}}}}
    else if(t==='bull'){b.w=3.3;b.h=3.4;b.spots=[X-6.2,X,X+6.2];b.z=1;b.touch=false;b.solid=false;b.onhit=()=>{b.st==='stuck'&&to('back')};
      b.go=(dt,p)=>{b.open=b.st==='stuck';b.touch=b.z<.12;
        if(b.st==='in'){if(b.tm>1.2)to('eyes')}
        else if(b.st==='eyes'){b.z=1;if(!b.pk){b.pk=1;const o=[...b.spots].sort((q,r)=>Math.abs(q-p.x)-Math.abs(r-p.x));b.x=W.rnd()<.8?o[0]:o[1];W.emit('snort',{x:b.x,y:Y+2})}if(b.tm>1.15-ang()*.4)to('charge')}
        else if(b.st==='charge'){b.pk=0;const u=Math.min(1,b.tm/(.62-ang()*.12));b.z=1-u*u;if(u>=1){b.z=0;to('stuck');W.shake=.55;W.emit('crash',{x:b.x,y:Y});b.n++;for(const d of [-1,1])W.shots.push({k:'wave',x:b.x+d*1.9,y:Y,vx:d*7,life:1.6});if(ang()>.3)for(let i=0;i<(ang()>.6?4:2);i++)W.shots.push({k:'rock',x:X-8+W.rnd()*16,y:Y+10,fl:Y,vy:-1,delay:.3+i*.3})}}
        else if(b.st==='stuck'){if(b.tm>2.1)to('back')}
        else if(b.st==='back'){b.z=Math.min(1,b.tm/.7);if(b.tm>1)to('eyes')}}}
    else{b.w=1.7;b.h=4.1;b.staff=1;b.x=X+6;b.solid=false;b.onhit=()=>{b.say=(b.say||0)+1;W.emit('taunt',{n:b.say,hp:b.hp});to('away')};
      b.go=(dt,p)=>{b.touch=b.fade===undefined||b.fade<.3;b.open=b.touch&&b.st!=='in';if(b.st!=='away')b.face=sgn(p.x-b.x);b.dark=ang()>.55?1:0;
        if(b.st==='in'){if(b.tm>2)to('idle')}
        else if(b.st==='idle'){b.fade=Math.max(0,(b.fade||0)-dt*3);b.x+=b.face*dt*.9;if(b.tm>.95-ang()*.35){const k=b.n++%3;to(k===0?'throw':k===1?'crows':'corn')}}
        else if(b.st==='throw'){if(b.tm>.55&&b.staff){b.staff=0;const hi=W.rnd()<.4,v=11+ang()*3;W.shots.push({k:'staff',x:b.x+b.face*1.2,y:Y+(hi?2.4:.75),vx:b.face*v,ax:-b.face*v*1.15});W.emit('whoosh',{x:b.x,y:Y+1})}if(b.tm>.8&&b.staff)to('idle');if(b.tm>4){b.staff=1;to('idle')}}
        else if(b.st==='crows'){if(!b.c){b.c=1;W.emit('caw',{x:b.x,y:Y+4});const n=2+(ang()>.4)+(ang()>.75);for(let i=0;i<n;i++){const s=i%2?1:-1;W.shots.push({k:'crow',sx:p.x+s*8,sy:Y+6.5,tx:p.x-s*8,ty:Y+.75,x:p.x+s*8,y:Y+6.5,delay:.5+i*.75,r:.3,brk:1})}}if(b.tm>1.5+ang()){b.c=0;to('idle')}}
        else if(b.st==='corn'){if(!b.c){b.c=1;W.emit('rustle',{x:p.x,y:Y});const n=ang()>.5?5:3;for(let i=0;i<n;i++)W.shots.push({k:'spike',x:clamp(p.x+(i-(n-1)/2)*2.1,X-9,X+9),y:Y,h:0,delay:i*(ang()>.5?.12:.16)})}if(b.tm>2){b.c=0;to('idle')}}
        else if(b.st==='away'){b.c=0;b.fade=Math.min(1,b.tm*3.2);if(b.tm>.55&&!b.mv){b.mv=1;b.x=p.x>X?X-6.3+W.rnd()*2:X+6.3-W.rnd()*2;W.emit('straw',{x:b.x,y:Y+2})}if(b.tm>.95){b.mv=0;b.fade=.99;to('idle')}}}}
    return b}
  // what the ten-second pointer should ring
  goal(){const p=this.p;if(this.boss&&!this.boss.beat){const b=this.boss;return b.open?{key:'b'+b.hp,x:b.x,y:b.y+b.h*.6}:null}if(this.beaten)return{key:'exit',x:this.exit+.5,y:this.floor(this.exit,this.bossY+1)+1};
    const s=this.soils.find(s=>!s.card&&s.x>p.x-6&&s.x-p.x<9&&this.at(s.x+4,s.y+3)===1);
    if(s){if(p.cards.length)return{key:'soil'+s.x,x:s.x,y:s.y+.5};const c=this.pick.find(q=>q.t==='card'&&!q.got&&Math.abs(q.x-s.x)<15);if(c)return{key:'card'+s.x,x:c.x,y:c.y};const f=this.foes.filter(f=>!f.dead&&CARD[f.t]&&Math.abs(f.x-s.x)<15).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];if(f)return{key:'foe'+s.x,x:f.x,y:f.y+.7}}
    const g=this.misc.find(m=>m.k==='gate'&&!m.go&&m.x>p.x&&m.x-p.x<13);if(g){const r=this.misc.find(m=>m.k==='bellrope');return{key:'bell',x:r.x,y:r.y}}
    const grown=this.soils.find(s=>s.card&&s.x>p.x-5&&s.x-p.x<6&&this.at(s.x+4,s.y+3)===1&&p.y<s.y+5);if(grown)return{key:'up'+grown.x,x:grown.x,y:grown.y+(grown.kind==='spring'?.4:2)};
    const f=this.plats.find(q=>q.x-p.x<5&&q.x>p.x-1&&p.on!==q&&q.k==='ferry');if(f)return{key:'ferry'+f.x0,x:f.x,y:f.y+.4};
    return{key:'on'+Math.floor(p.x/8),x:p.x+60,y:p.y+1.5}}
}
