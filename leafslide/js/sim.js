// Car physics, rivals, race order and drift scoring. Pure numbers, no drawing.
import { locate, CURB, smooth } from './track.js';

export const TUNE = {
  accel: 21, vmax: 34, brake: 34, reverse: 9, drag: .35,
  turn: 2.45,                       // how fast the nose comes round, rad/s
  grip: 14, slide: 3.1,           // how fast sideways speed dies: gripping, sliding
  dirtGrip: 7, dirtSlide: 2.3, dirtMax: .86,
  nitroAccel: 20, nitroMax: 1.3, nitroUse: .34, nitroFill: .00105,
  gravity: 19,
  // Rivals: share of the road's cornering speed they dare to use, and top speed. These
  // never change during a race: nobody speeds up or slows down for being ahead or behind.
  ai: { easy: { corner: .72, top: .84 }, medium: { corner: .85, top: .915 }, hard: { corner: .98, top: 1.0 } },
};
export const G = { countdown: 0, race: 1, done: 2 };
const clamp=(x,a,b)=>x<a?a:x>b?b:x, wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};

export class Car {
  constructor(T,id){ this.T=T;this.id=id;this.p={};this.in={steer:0,gas:0,brake:0,hand:false,nitro:false};this.reset(0,0); }
  reset(i,lat){
    const T=this.T; i=(i+T.N)%T.N;
    this.x=T.x[i]-T.tz[i]*lat; this.z=T.z[i]+T.tx[i]*lat; this.h=Math.atan2(T.tx[i],T.tz[i]);
    this.vx=this.vz=this.vy=this.w=0; this.i=i; locate(T,this.x,this.z,i,this.p); this.y=this.p.y; this.i=this.p.i;
    this.air=0; this.drift=0; this.beta=0; this.nitro=.35; this.boosting=false; this.speed=0; this.pitch=0; this.steer=0;
    this.lap=0; this.dist=0; this.finished=0; this.lapT=0; this.laps=[]; this.best=0;
    this.combo=0; this.mult=1; this.comboT=0; this.score=0; this.banked=0; this.lost=0; this.hit=0; this.landed=0; this.respawned=0; this.wrong=0; this.stuck=0;
  }
  step(dt){
    const T=this.T,c=this.in,p=this.p; this.hit=0; this.landed=0; this.banked=0; this.lost=0; this.respawned=0;
    const sh=Math.sin(this.h),ch=Math.cos(this.h);
    let vf=this.vx*sh+this.vz*ch, vl=-this.vx*ch+this.vz*sh;              // forward, rightward
    this.steer+=(c.steer-this.steer)*Math.min(1,dt*11);
    const dirt=p.dirt, ground=this.air===0;
    if(ground){
      const sp0=Math.hypot(vf,vl);
      this.boosting=c.nitro&&this.nitro>.01&&vf>3;
      let vm=TUNE.vmax*(1-dirt*(1-TUNE.dirtMax)), ac=TUNE.accel*(1-dirt*.15);
      if(this.boosting){vm*=TUNE.nitroMax;ac+=TUNE.nitroAccel;this.nitro=Math.max(0,this.nitro-TUNE.nitroUse*dt);}
      if(c.gas>0) vf+= vf<vm ? c.gas*ac*(1-(Math.max(0,vf)/vm)**2.2)*dt : -(vf-vm)*1.6*dt;
      else vf-=vf*TUNE.drag*dt;
      if(c.brake>0){ if(vf>.5)vf=Math.max(0,vf-TUNE.brake*c.brake*(1-dirt*.35)*dt); else if(!c.gas)vf=Math.max(-TUNE.reverse,vf-13*dt); }
      // a drift starts with the e-brake and a turn, and lasts while you keep steering into it on the gas;
      // letting go of the steering, or steering the other way, makes the tires bite and the car straighten
      const b=Math.atan2(vl,Math.max(3,Math.abs(vf))), ab=Math.abs(b);
      const loose=dirt>.5?.13:.17;
      const want=(c.hand&&sp0>8&&(Math.abs(this.steer)>.15||ab>.1))||(this.drift>.3&&ab>loose&&-this.steer*Math.sign(b)>.12&&sp0>7&&c.brake<.5&&(c.gas>.1||c.hand));
      this.drift=clamp(this.drift+(want?6:-5)*dt,0,1);
      if(dirt>.5&&sp0>12&&Math.abs(this.steer)>.85) this.drift=Math.max(this.drift,.3);
      const d=this.drift, gr=TUNE.grip+(TUNE.dirtGrip-TUNE.grip)*dirt, sl=TUNE.slide+(TUNE.dirtSlide-TUNE.slide)*dirt;
      // nose
      const roll=clamp(Math.abs(vf)/7,0,1)*Math.sign(vf||1), hs=1-.36*smooth(14,38,Math.abs(vf));
      let w=this.steer*TUNE.turn*roll*hs*(1+d*.22);
      if(d>.05){                                    // sideways: the slide pulls the nose back in line
        w+= d*b*(1+.9*(1-Math.min(1,Math.abs(this.steer)*2)));                                // b<0 while turning right
        const lim=.78; if(ab>lim&&Math.sign(-b)===Math.sign(w)) w*=clamp(1-(ab-lim)*4,0,1);
      }
      this.w+=(w-this.w)*Math.min(1,dt*(d>.3?7:12));
      const h1=this.h-this.w*dt; const vx=vf*sh-vl*ch, vz=vf*ch+vl*sh; this.h=h1;
      const s2=Math.sin(h1),c2=Math.cos(h1); vf=vx*s2+vz*c2; vl=-vx*c2+vz*s2;
      const before=Math.hypot(vf,vl); vl*=Math.exp(-(gr+(sl-gr)*d)*dt);
      const after=Math.hypot(vf,vl), keep=.93-.05*d-dirt*.05;                // most sideways speed turns into forward speed
      if(after>.1&&vf>0){const k=(after+(before-after)*keep)/after;vf*=k;vl*=k;}
      if(c.hand&&d>.2) vf-=3.0*dt;
      this.beta=Math.atan2(vl,Math.max(2,Math.abs(vf)));
      this.vx=vf*s2-vl*c2; this.vz=vf*c2+vl*s2;
    } else { this.h-=this.w*dt; this.w*=1-dt*.8; this.boosting=false; }

    this.x+=this.vx*dt; this.z+=this.vz*dt;
    const y0=p.y, gap0=p.gap; locate(T,this.x,this.z,this.i,p);
    let di=p.i-this.i; if(di>T.N/2)di-=T.N; if(di<-T.N/2)di+=T.N; this.i=p.i;
    const s=p.s; if(this.ps!==undefined){let ds=s-this.ps;if(ds>T.len/2)ds-=T.len;if(ds<-T.len/2)ds+=T.len;this.dist+=ds;} this.ps=s;

    // height
    if(p.gap){ this.air+=dt; this.vy-=TUNE.gravity*dt; this.y+=this.vy*dt; if(this.y<p.y-2.6||(this.air>1.6)) this.respawn(); }
    else if(this.air===0){
      const vg=(p.y-y0)/dt;
      if(!gap0&&vg<this.vy-TUNE.gravity*dt-1.1&&this.speed>9){ this.vy-=TUNE.gravity*dt; this.y+=this.vy*dt; this.air=dt; }
      else { this.y=p.y; this.vy=vg; }
    } else {
      this.air+=dt; this.vy-=TUNE.gravity*dt; this.y+=this.vy*dt;
      if(this.y<=p.y){
        if(gap0&&this.y<p.y-1.1) this.respawn();
        else { const vg=p.slope*(this.vx*p.tx+this.vz*p.tz), n=vg-this.vy; this.landed=this.air>.28?n:0; this.airTime=this.air; this.air=0; this.y=p.y; this.vy=vg; }
      }
    }
    // side walls (they also guide the car over the gap)
    const lim=p.hw+CURB-1.05; this.wall=0;
    if(Math.abs(p.lat)>lim){
      const sg=Math.sign(p.lat), over=Math.abs(p.lat)-lim, nx=-p.tz*sg, nz=p.tx*sg;   // outward
      this.x-=nx*over; this.z-=nz*over; const vn=this.vx*nx+this.vz*nz;
      if(vn>0){ const soft=dirt>.5?.25:.32; this.vx-=nx*vn*(1+soft); this.vz-=nz*vn*(1+soft);
        const loss=Math.min(.45,vn*.022); this.vx*=1-loss; this.vz*=1-loss; this.hit=vn; this.wall=sg;
        // help the nose back along the road
        const along=Math.atan2(p.tx,p.tz), e=wrap(along-this.h); if(Math.abs(e)<1.5) this.h+=e*Math.min(.35,vn*.02+.02);
      }
      p.lat=sg*lim;
    }
    this.speed=Math.hypot(this.vx,this.vz);
    this.wrong = this.vx*p.tx+this.vz*p.tz < -4 ? this.wrong+dt : 0;
    this.score_(dt);
  }
  respawn(){
    const T=this.T,i=(T.landAt+4)%T.N; this.x=T.x[i];this.z=T.z[i];this.h=Math.atan2(T.tx[i],T.tz[i]);
    this.vx=T.tx[i]*9;this.vz=T.tz[i]*9;this.vy=0;this.w=0;this.air=0;this.drift=0;locate(T,this.x,this.z,i,this.p,3);this.i=this.p.i;this.y=this.p.y;
    this.respawned=1; this.dropCombo();
  }
  dropCombo(){ if(this.combo>150)this.lost=Math.round(this.combo*this.mult); this.combo=0;this.mult=1;this.comboT=0;this.chain=0; }
  score_(dt){
    const ab=Math.abs(this.beta), sliding=this.air===0&&this.drift>.3&&ab>.15&&this.speed>9;
    this.sliding=sliding;
    if(sliding){ const g=this.speed*Math.min(1,ab/.5)*dt*8; this.combo+=g; this.comboT=1.5; this.nitro=Math.min(1,this.nitro+g*TUNE.nitroFill);
      this.chain=(this.chain||0)+dt; const sg=Math.sign(this.beta); if(this.lastSide&&sg!==this.lastSide&&this.chain>.35){this.mult=Math.min(8,this.mult+1);this.linked=1;} this.lastSide=sg;
      const m=1+Math.floor(this.chain/1.2); if(m>this.mult)this.mult=Math.min(8,m);
    } else if(this.combo>0){ if(this.air===0)this.comboT-=dt; if(this.comboT<=0){ this.banked=Math.round(this.combo*this.mult); this.score+=this.banked; this.combo=0;this.mult=1;this.chain=0;this.lastSide=0; } }
    if(this.landed&&this.airTime>.45){ const a=Math.round(this.airTime*400); this.jumpPts=a; this.combo+=a; this.comboT=1.5; this.nitro=Math.min(1,this.nitro+.12); }
    if(this.hit>5.5) this.dropCombo();
  }
}

// Fastest speed each metre of the racing line allows, for a given nerve.
export function speedPlan(T,corner){
  const N=T.N,v=new Float32Array(N),P=i=>{i=(i+N)%N;return[T.x[i]-T.tz[i]*T.line[i],T.z[i]+T.tx[i]*T.line[i]];};
  for(let i=0;i<N;i++){const a=P(i-6),b=P(i),c=P(i+6),A=Math.hypot(b[0]-a[0],b[1]-a[1]),B=Math.hypot(c[0]-b[0],c[1]-b[1]),C=Math.hypot(c[0]-a[0],c[1]-a[1]);
    const ar=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2, r=ar<.01?1e4:A*B*C/(4*ar); v[i]=Math.min(60,Math.sqrt(r*36)*corner*(1-T.dirt[i]*.16));}
  for(let k=0;k<2;k++)for(let i=N-1;i>=0;i--){const n=v[(i+1)%N];v[i]=Math.min(v[i],Math.sqrt(n*n+2*20*T.ds));}
  return v;
}

export class Bot {
  constructor(car,skill,seed=1){ this.car=car;this.k=skill;this.plan=speedPlan(car.T,skill.corner);this.r=seed*7919%97/97;this.lane=(this.r-.5)*3.2;this.t=0;this.wob=skill.wobble||.35; }
  drive(dt,cars){
    const c=this.car,T=c.T,o=c.in; this.t+=dt;
    const look=Math.round((5+c.speed*.34)/T.ds), j=(c.i+look)%T.N;
    let lat=T.line[j]+this.lane*(1-Math.min(1,Math.abs(T.k[j])*22))+Math.sin(this.t*.7+this.r*9)*this.wob;
    let slow=1;
    for(const q of cars||[]){ if(q===c||Math.abs(q.y-c.y)>2.5)continue; const dx=q.x-c.x,dz=q.z-c.z,f=dx*Math.sin(c.h)+dz*Math.cos(c.h),l=-dx*Math.cos(c.h)+dz*Math.sin(c.h);
      if(f>0&&f<11&&Math.abs(l)<2.3&&q.speed<c.speed+1.5){ lat+=(l>0?-1:1)*2.6*(1-f/13); if(f<4.5&&q.speed<c.speed)slow=.9; } }
    const lim=T.hw[j]-1.5; lat=clamp(lat,-lim,lim);
    const tx=T.x[j]-T.tz[j]*lat-c.x,tz=T.z[j]+T.tx[j]*lat-c.z;
    const travel=c.speed>4?Math.atan2(c.vx,c.vz):c.h, want=Math.atan2(tx,tz);
    const e=wrap(c.h-want), et=wrap(travel-want);                 // + means turn right
    o.steer=clamp(e*1.9+et*1.5,-1,1);
    const tgt=this.plan[(c.i+3)%T.N]*slow, top=TUNE.vmax*this.k.top, ramp=c.i>T.lip-60&&c.i<T.landAt;
    o.gas = c.speed<Math.min(tgt,top)||ramp ? 1 : 0; o.brake = c.speed>tgt+2.5&&!ramp ? .8 : 0;
    // throw it sideways where the road really bends
    const bend=Math.abs(T.k[(c.i+7)%T.N]); o.hand = bend>.038&&c.speed>15&&Math.abs(e)>.16&&c.drift<.8&&!ramp;
    if(c.drift>.3&&c.speed>9)o.gas=Math.max(o.gas,c.speed<tgt+3?1:.3);
    o.nitro = this.k.top>.9&&c.nitro>(this.on?.05:.55)&&bend<.012&&Math.abs(e)<.2&&T.dirt[c.i]<.5&&Math.abs(T.k[(c.i+28)%T.N])<.02; this.on=o.nitro;
    this.stuck=c.speed<2.5?(this.stuck||0)+dt:0; if(this.stuck>1.4){o.brake=1;o.gas=0;o.steer*=-1;if(this.stuck>2.6)this.stuck=0;}
  }
}

export class Race {
  constructor(T){ this.T=T;this.cars=[];this.bots=[];this.t=0;this.state=G.countdown;this.count=3.6;this.laps=3; }
  setup({rivals=5,laps=3,level='medium',mode='race'}){
    const T=this.T; this.mode=mode;this.laps=laps;this.t=0;this.count=3.6;this.state=G.countdown;this.cars=[];this.bots=[];this.order=[];
    const n=mode==='race'?rivals+1:1, slot=mode==='race'?rivals:0;
    for(let k=0;k<n;k++){ const g=k===0?slot:k-1, c=new Car(T,k), row=Math.floor(g/2);
      const i=T.start-6-row*8-(g%2)*4; c.reset(i,g%2?2.7:-2.7); c.dist=-(T.start-i)*T.ds; c.ps=c.p.s; this.cars.push(c);
      if(k>0){ const a=TUNE.ai[level], d=[.025,.008,-.012,-.035,-.06][k-1]||0; this.bots.push(new Bot(c,{corner:a.corner+d,top:a.top+d*.6},k)); } }
    this.rank();
  }
  rank(){ this.order=[...this.cars].sort((a,b)=>(a.finished&&b.finished)?a.finished-b.finished:a.finished?-1:b.finished?1:b.dist-a.dist); this.order.forEach((c,i)=>c.place=i+1); }
  step(dt){
    if(this.state===G.countdown){ this.count-=dt; if(this.count<=.6)this.state=G.race; for(const b of this.bots)b.car.in.gas=0; return; }
    this.t+=dt;
    for(const b of this.bots) b.drive(dt,this.cars);
    for(const c of this.cars){
      if(c.finished&&c.id===0&&!this.auto){this.auto=new Bot(c,{corner:.8,top:.8},3);} if(c.finished&&c.id===0)this.auto.drive(dt,this.cars);
      c.step(dt); c.lapped=0;
      const lap=Math.floor(c.dist/this.T.len); c.lapT+=dt;
      if(lap>c.lap||(lap===c.lap&&false)){ c.lap=lap; if(!c.finished){c.laps.push(c.lapT);c.lapped=c.lapT;c.best=c.best?Math.min(c.best,c.lapT):c.lapT;c.lapT=0; if(lap>=this.laps){ c.finished=this.t; if(c.combo){c.score+=Math.round(c.combo*c.mult);c.combo=0;} } } }
    }
    for(let i=0;i<this.cars.length;i++)for(let j=i+1;j<this.cars.length;j++)bump(this.cars[i],this.cars[j]);
    this.rank();
    if(this.cars[0].finished&&this.state===G.race)this.state=G.done;
  }
}
function bump(a,b){
  if(Math.abs(a.y-b.y)>1.4)return; const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz,R=2.5; if(d2>R*R*2.2||d2<1e-4)return;
  // longer than wide: shrink the contact distance when side by side
  const f=Math.abs(dx*Math.sin(a.h)+dz*Math.cos(a.h)),l=Math.abs(dx*Math.cos(a.h)-dz*Math.sin(a.h)),d=Math.sqrt(d2),r=1/Math.sqrt((f/d/3.7)**2+(l/d/2.05)**2);
  if(d>=r)return; const nx=dx/d,nz=dz/d,o=(r-d)/2; a.x-=nx*o;a.z-=nz*o;b.x+=nx*o;b.z+=nz*o;
  const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz; if(rv<0){const j=-rv*.62;a.vx-=nx*j;a.vz-=nz*j;b.vx+=nx*j;b.vz+=nz*j;a.bump=b.bump=-rv;}
}
