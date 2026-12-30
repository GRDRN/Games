// The storm as numbers only: no drawing here, so bots can chase it in Node.
import {TUNE} from './days.js?v=6';
export const YD=1.0936;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot;
export {clamp,ss};
export class Storm{
 constructor(day){this.d=day;this.t=0;this.rot=day.rot||0;this.c=Math.cos(this.rot);this.q=Math.sin(this.rot);const a=day.storm.dir*Math.PI/180;this.vx=Math.sin(a)*day.storm.v;this.vz=-Math.cos(a)*day.storm.v;this.H=780;
  this.tors=day.tor.map((q,i)=>({q,i,x:0,z:0,vx:0,vz:0,r:0,k:0,cond:0,deb:0,v:0,tx:0,tz:0,spin:i*2,on:false,done:false,ph:i*1.7+(day.ph??day.seed)}));this.gone=[];this.step(0)}
 meso(t=this.t){return[this.d.storm.x+this.vx*t,this.d.storm.z+this.vz*t]}
 // storms are written as if they move east northeast. off() turns an offset the way this one really goes, rel() turns a place back
 off(x,z){return[x*this.c-z*this.q,x*this.q+z*this.c]}
 rel(x,z){x-=this.mx;z-=this.mz;return[x*this.c+z*this.q,z*this.c-x*this.q]}
 // where a tornado's foot is at time t, whether or not it is down yet
 foot(q,ph,t){if(q.sat){const m=this.tors?.[0]||this.lead,[a,b]=this.foot(m.q,m.ph,t),k=q.sat.a+(t-q.t0)*q.sat.w,r=m.r+q.sat.r+Math.sin(t*.21)*45;return[a+Math.cos(k)*r,b-Math.sin(k)*r]}const[mx,mz]=this.meso(t),u=t-q.t0,jig=q.multi?70:38,w=.045;const[ox,oz]=this.off(q.off[0]+Math.sin(u*w+ph)*jig+Math.sin(u*w*2.7+ph*2)*jig*.35-ss(q.dur*.8,q.dur,u)*260,q.off[1]+Math.cos(u*w*.83+ph)*jig+Math.sin(u*w*3.1+ph)*jig*.3+ss(q.dur*.8,q.dur,u)*180);return[mx+ox,mz+oz]}
 step(dt){this.t+=dt;const t=this.t;[this.mx,this.mz]=this.meso();this.wall=ss(5,30,t);
  for(const T of this.tors){const q=T.q,u=t-q.t0,[x,z]=this.foot(q,T.ph,t),[x2,z2]=this.foot(q,T.ph,t+.5);T.x=x;T.z=z;T.vx=(x2-x)*2;T.vz=(z2-z)*2;
   const grow=ss(-2,q.grow||26,u),die=ss(q.dur*.74,q.dur,u);T.k=ss(0,8,u)*(1-ss(q.dur-6,q.dur+2,u));T.r=q.w*(.32+.68*grow)*(1-.78*die);T.cond=(ss(-22,3,u)*q.cond)*(1-ss(q.dur-4,q.dur+12,u));
   T.deb=T.k*q.dust*(.45+.55*grow);T.v=q.v*(.62+.38*grow)*(1-.35*die)*T.k;const b=q.bend*(.45+1.5*die)+die*1.1;T.rope=b;
   const s=hyp(this.vx,this.vz)||1;const[lx,lz]=this.off(-90,-110);T.tx=(this.vx/s*260+lx)*b+Math.sin(t*.13+T.ph)*35*(1+b);T.tz=(this.vz/s*230+lz)*b+Math.cos(t*.11+T.ph)*35*(1+b);T.spin+=dt*(q.multi?1.1:clamp(105/(T.r+22),.5,2.6));
   const was=T.on;T.on=u>0&&u<q.dur;if(T.on&&!was)this.ev?.('down',T);if(was&&!T.on){T.done=true;this.ev?.('up',T)}}}
 // wind at a point: how fast (m/s) and which way
 wind(x,z,o={}){const[ax,az]=this.off(-5-this.d.storm.v*.18,-5);let wx=ax,wz=az,top=null,best=1e9,edge=1e9;const dm=hyp(x-this.mx,z-this.mz),inf=9*Math.exp(-Math.pow((dm-900)/1800,2));wx+=(this.mx-x)/(dm+1)*inf;wz+=(this.mz-z)/(dm+1)*inf;
  for(const T of this.tors){const dx=x-T.x,dz=z-T.z,r=hyp(dx,dz)+.01;if(r-T.r<edge&&T.k>.01){edge=r-T.r;best=r;top=T}if(T.k<.01)continue;const R=T.r*1.05+6;let v=T.v*(r<R?Math.pow(r/R,.8):Math.pow(R/r,T.q.fall||.86));
   if(T.q.multi&&r<R*1.9){for(let i=0;i<3;i++){const[ox,oz]=this.sub(T,i),q=hyp(dx-ox,dz-oz);v+=T.v*.32*Math.exp(-q*q/(R*R*.09))}}
   // counterclockwise seen from above: x east, z south
   const tx=dz/r,tz=-dx/r,inn=r>R?.42:.1;wx+=v*(tx*.92-dx/r*inn)+T.vx*.5*Math.min(1,R/r);wz+=v*(tz*.92-dz/r*inn)+T.vz*.5*Math.min(1,R/r)}
  // the rush of outflow behind the storm
  const[qx,qz]=this.rel(x,z),rx=qx+700,rz=qz-900,rf=13*Math.exp(-(rx*rx+rz*rz)/9e5),[ex,ez]=this.off(rf,rf*.3);wx+=ex;wz+=ez;o.x=wx;o.z=wz;o.v=hyp(wx,wz);o.near=top;o.dist=best;return o}
 sub(T,i){const a=T.spin*1.0+i*2.094,r=T.r*.62;return[Math.cos(a)*r,-Math.sin(a)*r]}
 // rain and hail, 0 to about 1.3. The same three soft circles are drawn by the sky shader
 blobs(){const d=this.d,p=(a,b,...o)=>{const[x,z]=this.off(a,b);return[this.mx+x,this.mz+z,...o]},b=[p(900,-2350,1650,1*d.rain),p(-900,-900,900,.5*d.rain)],T=this.tors.find(q=>q.q.wrap&&q.cond>.05);b.push(T?(([x,z])=>[T.x+x,T.z+z,T.r*2+230,1.7*T.cond])(this.off(-150,-60)):p(-500,250,420,.22*d.rain));return b}
 rain(x,z){let s=0;for(const[a,b,r,k]of this.blobs()){const q=((x-a)**2+(z-b)**2)/(r*r);if(q<6)s+=k*Math.exp(-q)}return s}
 hail(x,z){const[a,b]=this.rel(x,z),q=((a-300)**2+(b+1250)**2)/(620*620);return q<5?this.d.hail*Math.exp(-q)*ss(4,16,this.t):0}
 // how much rain stands between two points
 veil(x0,z0,x1,z1){let s=0;for(let i=0;i<8;i++){const k=(i+.5)/8;s+=this.rain(x0+(x1-x0)*k,z0+(z1-z0)*k)}return s/8*hyp(x1-x0,z1-z0)/900}
 over(){return this.t>this.d.len||this.tors.every(T=>T.done)&&this.t>Math.max(...this.tors.map(T=>T.q.t0+T.q.dur))+14}
}
// ---- one chase: money, footage, probes and damage
export class Chase{
 constructor(day,gear){this.day=day;this.g=gear;this.s=new Storm(day);this.film=0;this.filmPay=0;this.dataPay=0;this.repPay=0;this.bonus=[];this.dmg=0;this.probes=[];this.left=[1,2,3,5][gear.probes||0];this.close=1e9;this.reported=null;this.view=120;this.peakV=120;this.q=0;this.both=0;this.inside=0;this.shot={};this.wreck=false;this.top=0;this.rate=0;this.ev=()=>{};this.s.ev=(k,T)=>{if(k==='down'){T.down=this.s.t}this.ev(k,T)};this.W={}}
 resist(sp){const q=this.g.shell||0;return Math.max(sp?TUNE.shell[q]:0,8*q+TUNE.roll+TUNE.armorRoll*(this.g.armor||0)+(sp?TUNE.spikes:0))}
 // anchored in a shell that is rated for this wind: nothing gets through
 sealed(tr,w){const q=this.g.shell||0;return!!q&&tr.spikes&&!tr.fly&&w.v<=TUNE.shell[q]}
 // cam: {on,x,z,ax,ay (aim error in half screens),size (share of picture height),steady 0..1}
 step(dt,tr,cam){const s=this.s;s.step(dt);const w=s.wind(tr.x,tr.z,this.W);this.top=Math.max(this.top,w.v);
  // damage
  const arm=this.arm=[1,.62,.42,.28][this.g.armor||0]*[1,.6,.4,.25][this.g.shell||0]*(this.sealed(tr,w)?0:1),h=s.hail(tr.x,tr.z);if(h>.12){this.hurt(TUNE.hail*h*dt*arm*2);this.hailed=(this.hailed||0)+TUNE.hail*h*dt*2}if(w.v>50&&!tr.fly)this.hurt((w.v-50)*.10*dt*arm*(tr.spikes?.35:1));
  if(!tr.fly&&w.near&&w.dist<w.near.r&&w.near.k>.6){this.inside+=dt;if(this.inside>4&&!this.shot.in){this.shot.in=1;this.add('Inside the tornado',2500)}if(this.sealed(tr,w)){this.dataPay+=dt*w.near.v*.5;this.view+=dt*(this.view*.010+60)}}
  // any tornado picks up a truck that is caught in its core and not anchored; a strong one reaches further out
  const T=w.near,core=T&&T.k>.5&&w.dist<T.r*1.1+5&&!tr.spikes&&T.v>TUNE.core+5*(this.g.armor||0)+6*(this.g.shell||0);if(tr.fly||s.t<(this.safe||0)||this.done)this.lift=0;else if(w.v>this.resist(tr.spikes)||core){this.lift=(this.lift||0)+dt;if(this.lift>.45){this.lift=0;this.thrown=(this.thrown||0)+1;this.ev('toss',T)}}else this.lift=Math.max(0,(this.lift||0)-dt*2);
  // footage
  this.q=0;let seen=0;if(cam?.on)for(const T of s.tors){if(T.k<.15)continue;const a=cam.see(T);if(!a)continue;const d=hyp(T.x-tr.x,T.z-tr.z),clear=Math.exp(-s.veil(tr.x,tr.z,T.x,T.z)*1.15)*(this.day.light==='night'?.55+.45*(cam.flash||0):1),aim=clamp(1.35-hyp(a.x*.9,a.y*.8),0,1),size=ss(.10,.42,a.size)*(1-.5*ss(1.6,3,a.size)),q=clear*aim*size*(cam.steady??1);if(q>.12)seen++;if(q>this.q){this.q=q;this.qd=d;this.qT=T;this.clear=clear;this.aim=aim;this.size=size}}
  if(this.q>.12){this.film+=dt;const qe=this.qT.q.f5?Math.max(0,this.qd-this.qT.r):this.qd;this.close=Math.min(this.close,qe*YD);this.rate=Math.max(this.rate,this.qT.v);const near=1+2.6*ss(1100,120,this.qd-this.qT.r),pay=TUNE.film*this.q*near*(1+.3*(this.g.lens||0))*(1+this.qT.v/160);this.filmPay+=pay*dt;this.view+=dt*(this.view*.012+30)*this.q*near;
   for(const[k,y,n,p]of[['a',800,'Inside 800 yards',120],['b',400,'Inside 400 yards',260],['c',200,'Inside 200 yards',600]])if(qe*YD<y&&this.q>.3&&!this.shot[k]){this.shot[k]=1;this.add(n,p)}
   if(seen>1){this.both+=dt;if(this.both>2&&!this.shot.two){this.shot.two=1;this.add('Two in one shot',700)}}}
  else this.view+=(60-this.view)*dt*.01;this.peakV=Math.max(this.peakV,this.view);
  // probes on the ground
  for(const p of this.probes){if(p.done)continue;const o=s.wind(p.x,p.z,{});p.peak=Math.max(p.peak||0,o.v);if(o.near&&o.dist<o.near.r*1.1+10&&o.near.k>.5){p.done=true;const pay=Math.round(TUNE.probe*(.7+o.near.v/90)*(1+.15*(this.g.lens||0)));this.dataPay+=pay;this.hit=(this.hit||0)+1;this.add('Probe in the core',0,pay);this.ev('probe',p)}else if(o.near&&o.near.k<.1&&p.peak>40){p.done=true;const pay=Math.round(p.peak*2.5);this.dataPay+=pay;this.add('Probe near miss',0,pay)}}
  if(s.over()&&!this.done)this.end('over')}
 add(n,p,show){if(p)this.filmPay+=p;this.bonus.push([n,p||show]);this.ev('bonus',[n,p||show])}
 hurt(x,how='dead'){if(this.done)return;this.dmg=Math.min(100,this.dmg+x);if(this.dmg>=100)this.end(how)}
 // back on the ground after a throw: how hard it came down decides what is left
 land(vn,vh,T,first){const a=this.g.armor||0;if(T?.q.f5){this.hurt(100,'rolled');return}this.hurt((vn*1.6+Math.max(0,vh-8)*1.05)*(first?1:.35)*[1,.82,.66,.5][a]*[1,.8,.62,.45][this.g.shell||0],'rolled')}
 report(){const T=this.s.tors.find(T=>T.on&&!T.rep);if(!T)return'none';T.rep=true;const late=this.s.t-T.down,p=Math.round(TUNE.report*(1-.7*ss(4,60,late)));this.repPay+=p;if(this.reported===null||late<this.reported)this.reported=late;this.add(late<15?'Early warning':'Warning called in',0,p);return'ok'}
 drop(x,z){if(this.left<1)return false;this.left--;const p={x,z,t:this.s.t};this.probes.push(p);return p}
 end(how){if(this.done)return;this.done=how;this.wreck=how!=='over'&&how!=='home';this.ev('end',how)}
 goal([k,n]){switch(k){case'film':return this.film>=n;case'close':return this.close<=n;case'dmg':return!this.wreck&&this.dmg<n;case'probe':return(this.hit||0)>=n;case'report':return this.reported!==null&&this.reported<=n;case'live':return!this.wreck&&this.film>5;case'both':return this.both>2;case'inside':return this.inside>4&&!this.wreck}}
 bill(){const k=this.wreck?TUNE.keep:1,film=Math.round(this.filmPay*k),fix=Math.min(Math.round((this.wreck?100:this.dmg)*TUNE.repair),Math.round((film+this.dataPay+this.repPay)*.45)),g=this.day.goals.map(q=>!!this.goal(q));return{film,data:this.dataPay,rep:this.repPay,fix,goals:g,star:g.filter(Boolean).length,total:film+this.dataPay+this.repPay-fix}}
}
