// Everything else that lives out here: hogs rooting in the bottom, turkeys scratching along the edges, rabbits in the briars.
// A few groups are kept within a couple of hundred metres of you. They come in where you are not looking, feed, look up,
// drift along, and get out of there when you, the truck, the dogs or a gun come too close.
import * as THREE from '../lib/three.min.js?v=1';
import {cover,height,clamp,creekD,LINE} from './block.js?v=21';
import {loadCritter,Critter} from './critter.js?v=21';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),R=Math.random,V3=THREE.Vector3;
// near: how close you get before they go. seen: how far off they look up. r, y: the part a shot can hit, for a grown one
const KIND={
 hog:{near:26,run:8.2,walk:.75,gap:2.3,far:[45,135],r:.33,y:.46,sizes:[1.08,.92,.5,.46,.42,.48],like:c=>c.swamp>.5||c.field>.5||c.cut>.6||c.lane>.6&&c.road<.1},
 turkey:{near:30,run:6.2,walk:.7,gap:2.8,far:[45,125],r:.24,y:.5,sizes:[1,.82,.8,.84,.96,.8],like:c=>c.field>.5||c.lane>.6&&c.road<.1||c.timber>.8&&c.swamp<.3&&c.pines<.3},
 rabbit:{near:8,run:8.6,walk:.5,gap:3,far:[12,50],r:.13,y:.13,sizes:[1],like:c=>c.cut>.6||c.lane>.5&&c.road<.1||c.field>.5}};
export class Wild{
 constructor(W,C,few,rich){this.W=W;this.C=C;this.few=few;this.rich=rich;this.kits={};this.packs=[];this.wait=0;this.on=false;this.spare={}}
 async load(){for(const k of['rabbit','hog','turkey']){const q=await loadCritter(k,'assets/',this.W);this.W.atm(q.mat,{key:'wild'+k,spec:'.35'});q.mat.color.setRGB(...{hog:[.50,.53,.62],turkey:[.84,.86,.94],rabbit:[.92,.92,.95]}[k]);this.kits[k]=q}}
 // models are put back on the shelf, not thrown away
 drop(a,k){a.c.root.removeFromParent();(this.spare[k]??=[]).push(a.c)}
 take(k,s){const c=this.spare[k]?.pop()||new Critter(this.kits[k]);c.size=s;c.root.scale.setScalar(s);c.root.rotation.order='YZX';this.C.g.add(c.root);return c}
 free(x,z,r){for(const t of this.C.close(x,z,r))if(!t.small)return false;return creekD(x,z)>4}
 // somewhere they would be, that you can't see right now
 come(k,me,look,sees){const K=KIND[k];for(let n=0;n<18;n++){const a=R()*6.283,L=K.far[0]+R()*(K.far[1]-K.far[0]),x=me.x+Math.sin(a)*L,z=me.z-Math.cos(a)*L;if(Math.max(Math.abs(x),Math.abs(z))>LINE+40||!K.like(cover(x,z))||n<11&&k!=='rabbit'&&cover(x,z).timber>.4||!this.free(x,z,.8))continue;if(Math.abs(wrap(a-look))<1&&sees(x,z))continue;return this.pack(k,x,z)}return null}
 pack(k,x,z,n){const K=KIND[k];n??=k==='rabbit'?1:this.few?4:3+(R()*4|0);const p={kind:k,x,z,h:R()*6.283,t:8+R()*14,st:'feed',list:[]};for(let i=0;i<n;i++){const s=K.sizes[i%K.sizes.length]*(.96+R()*.08),a=i*2.4,L=i?K.gap*Math.sqrt(i)*(.8+R()*.4):0;let X=x+Math.sin(a)*L,Z=z+Math.cos(a)*L;if(!this.free(X,Z,.4)){X=x+(R()-.5)*3;Z=z+(R()-.5)*3}
   p.list.push({c:this.take(k,s),s,x:X,z:Z,y:0,lift:0,ox:X-x,oz:Z-z,h:R()*6.283,v:0,st:'feed',act:'nib',q:1,t:1+R()*4,ph:R()*9})}this.packs.push(p);return p}
 // a shot, or anything else loud
 noise(x,z,r){for(const p of this.packs)if(p.st!=='run'&&Math.hypot(p.x-x,p.z-z)<r)this.spook(p,{x,z},1)}
 spook(p,from,loud){p.st='run';p.t=0;const a=Math.atan2(p.x-from.x,-(p.z-from.z));p.from=from;p.h=a+(R()-.5)*.7;for(const b of p.list){if(b.st==='dead')continue;b.st='run';b.go=p.h+(R()-.5)*(p.kind==='hog'?.35:1);b.t=R()*(loud?.25:.5);b.L=0;if(p.kind==='turkey'&&R()<.6){b.st='flush';b.q=0}}this.cry(p.kind==='turkey'?'putt':p.kind==='hog'?'hogrun':'',p.list[0]);if(p.list.some(b=>b.st==='flush'))this.cry('wings',p.list[0])}
 cry(n,a){if(n&&a)this.sound?.(n,a)}
 // what the shot ran into. v is how fast the load flies
 hit(o,d,far,v){let best=null;for(const p of this.packs){const K=KIND[p.kind];for(const a of p.list){if(a.st==='dead')continue;const tt=Math.hypot(a.x-o.x,a.z-o.z)/v,dx=a.x+Math.sin(a.h)*a.v*tt-o.x,dy=a.y+a.lift+K.y*a.s-o.y,dz=a.z-Math.cos(a.h)*a.v*tt-o.z,q=dx*d.x+dy*d.y+dz*d.z;if(q<1||q>far||best&&q>best.L)continue;if(Math.hypot(dx-d.x*q,dy-d.y*q,dz-d.z*q)<K.r*a.s)best={a,p,L:q}}}return best}
 kill(a){a.st='dead';a.q=0;a.v0=a.v}
 // me: where you are. pace: how much you give yourself away, .5 standing still to 1.35 in a truck. dogs, deer: anything else moving. sees(x,z): is that spot in the open from here
 tick(dt,me,look,movers,sees,pace){
  if(!this.on||!this.kits.turkey)return;const near=(x,z)=>Math.hypot(x-me.x,z-me.z);
  if((this.wait-=dt)<0){this.wait=1.2;for(const p of this.packs)p.hid=sees(p.x,p.z)?0:(p.hid||0)+1.2; // a bunch you could never see from here gives its place to another
   const n=k=>this.packs.filter(p=>p.kind===k&&p.list.some(a=>a.st!=='dead')).length,want=this.rich?{hog:1,turkey:1,rabbit:this.few?2:3}:{hog:1,turkey:1,rabbit:1};
   for(const k in want)if(n(k)<want[k]&&(this.packs.length<2||R()<(k==='rabbit'?.35:this.rich?.12:.04))&&this.come(k,me,look,sees))break}
  for(const p of[...this.packs]){const K=KIND[p.kind],live=p.list.filter(a=>a.st!=='dead');let X=0,Z=0;for(const a of live){X+=a.x/live.length;Z+=a.z/live.length}if(live.length){p.x=X;p.z=Z}const D=near(p.x,p.z);
   if((D>(p.kind==='rabbit'?110:205)||p.hid>32&&D>35&&p.st!=='run')&&!p.list.some(a=>a.st==='dead'&&near(a.x,a.z)<150)){for(const a of p.list)this.drop(a,p.kind);this.packs.splice(this.packs.indexOf(p),1);continue}
   p.t-=dt;
   if(p.st!=='run'&&live.length){let who=null;const close=K.near*pace;if(live.some(a=>near(a.x,a.z)<close))who=me;else for(const m of movers)if(live.some(a=>Math.hypot(a.x-m.x,a.z-m.z)<(p.kind==='rabbit'?9:20))){who=m;break}
    if(who)this.spook(p,{x:who.x,z:who.z});
    else if(p.t<0){if(p.st==='feed'){let a,L,x,z;for(let k=0;k<4;k++){a=p.h+(R()-.5)*(2.2+k);L=7+R()*12;x=p.x+Math.sin(a)*L;z=p.z-Math.cos(a)*L;if(cover(x,z).timber<.4&&near(x,z)>K.near)break} // they like the edges and the open
     p.t=1;if(Math.max(Math.abs(x),Math.abs(z))<LINE+35&&K.like(cover(x,z))&&this.free(x,z,1)){p.h=a;p.st='move';p.t=L/K.walk+3;for(const b of live){b.tx=x+b.ox;b.tz=z+b.oz;b.st='move';b.t=R()*3}}else p.h=R()*6.283}else{p.st='feed';p.t=9+R()*16;for(const b of live)if(b.st==='move'){b.st='feed';b.act='nib';b.q=0;b.t=1+R()*3}}}
    if(p.kind==='hog'&&(p.snd=(p.snd??R()*6)-dt)<0){p.snd=5+R()*9;if(D<120)this.cry('hog',live[0])}}
   if(p.st==='run'&&live.every(a=>a.st==='feed')){p.st='feed';p.t=6+R()*8}
   for(const a of p.list)this.one(a,p,K,dt,me,D)}}
 one(a,p,K,dt,me,D){const c=a.c,C=this.C;let clip=null;
  if(a.st==='dead'){a.q=Math.min(1,a.q+dt/.75);a.v0*=Math.exp(-dt*3.2);a.x+=Math.sin(a.h)*a.v0*dt;a.z-=Math.cos(a.h)*a.v0*dt;if(a.lift>0){a.vy=(a.vy||0)-9.8*dt;a.lift=Math.max(0,a.lift+a.vy*dt)}if(a.still)return;c.play('fall',a.q);a.still=a.q>=1&&a.lift<=0}
  else if(a.st==='run'||a.st==='fly'){
   if((a.t-=dt)>0){c.play('look',1);a.v=0}else{const fly=a.st==='fly',V=fly?13:K.run*(.9+.2*(a.s>.8?1:.6)),h=a.go+(p.kind==='rabbit'?Math.sin((a.ph+=dt*4.4))*.75:0);
    if(!fly||a.lift<9){const f=q=>[a.x+Math.sin(q)*3,a.z-Math.cos(q)*3];if(!this.clear(...f(a.go)))for(const q of[.5,-.5,1,-1,1.6,-1.6])if(this.clear(...f(a.go+q))){a.go+=q*Math.min(1,dt*7);break}}
    a.h+=clamp(wrap(h-a.h),-dt*6,dt*6);a.v+=(V-a.v)*Math.min(1,dt*3.2);a.x+=Math.sin(a.h)*a.v*dt;a.z-=Math.cos(a.h)*a.v*dt;a.L+=a.v*dt;
    if(fly){a.air+=dt;const top=11,up=a.L<95?Math.min(4.2,(top-a.lift)*1.3):-2.6;a.vy=(a.vy||2)+(up-(a.vy||2))*Math.min(1,dt*2.4);a.lift=Math.max(0,a.lift+a.vy*dt);a.L<95&&a.lift<top-1.2?c.loop('fly',.17,dt):c.loop('fly',.30,dt);if(a.lift<=0&&a.L>95){a.st='run';a.L=60;a.lift=0;a.t=0}}
    else{c.move('run',a.v*dt);if(a.L>(p.kind==='rabbit'?26:70)&&Math.hypot(a.x-me.x,a.z-me.z)>K.near*1.7||Math.max(Math.abs(a.x),Math.abs(a.z))>LINE+80){a.st='feed';a.act='look';a.q=0;a.t=3+R()*4;a.ox=(R()-.5)*K.gap*2;a.oz=(R()-.5)*K.gap*2}}}}
  else if(a.st==='flush'){if((a.t-=dt)<0){a.q+=dt/.55;a.h+=clamp(wrap(a.go-a.h),-dt*9,dt*9);c.play('flush',a.q);if(a.q>=1){a.st='fly';a.lift=.25;a.v=6;a.air=0;a.vy=4;a.t=0}}else c.play('look',1)}
  else if(a.st==='move'){if((a.t-=dt)<0){const dx=a.tx-a.x,dz=a.tz-a.z,L=Math.hypot(dx,dz);if(L<.4){a.st='feed';a.act='graze';a.q=0;a.t=2+R()*4}else{a.h+=clamp(wrap(Math.atan2(dx,-dz)-a.h),-dt*1.8,dt*1.8);a.v=K.walk*(a.s<.7&&p.kind==='hog'?1.15:1);const x=a.x+Math.sin(a.h)*a.v*dt,z=a.z-Math.cos(a.h)*a.v*dt;if(this.clear(x+Math.sin(a.h)*.4,z-Math.cos(a.h)*.4,.25)){a.x=x;a.z=z}else a.h+=dt*2;c.move('walk',a.v*dt)}}else c.play('look',.2)}
  else{ // feeding: head down, work at it, look up now and then, and look hard at whatever is coming
   a.v=0;a.t-=dt;const wary=D<K.near*1.5;
   if(a.act==='nib'){c.loop('nib',p.kind==='hog'?.8:.55,dt);if(a.t<0||wary&&R()<dt*.7){a.act='up';a.q=1}}
   else if(a.act==='graze'){a.q+=dt/.7;c.play('graze',a.q);if(a.q>=1){a.act='nib';a.t=2+R()*6}}
   else if(a.act==='up'){a.q-=dt/.45;c.play('graze',a.q);if(a.q<=0){a.act='look';a.q=0;a.t=(wary?2.5:1)+R()*2.5}}
   else{a.q=Math.min(1,a.q+dt/.4);if(wary)a.h+=clamp(wrap(Math.atan2(me.x-a.x,-(me.z-a.z))+.7-a.h),-dt*.9,dt*.9);c.play('look',a.t<.4?Math.max(0,a.t/.4):a.q);if(a.t<0){a.act='graze';a.q=0;if(R()<.5)a.h+=(R()-.5)*1.4}}}
  a.y=C.y(a.x,a.z);const r=c.root;r.position.set(a.x,a.y+a.lift,a.z);const e=.35*a.s+.1,s=a.lift>.1?clamp((a.vy||0)*.05,-.2,.3):Math.atan2(C.y(a.x+Math.sin(a.h)*e,a.z-Math.cos(a.h)*e)-C.y(a.x-Math.sin(a.h)*e,a.z+Math.cos(a.h)*e),2*e);r.rotation.set(0,Math.PI/2-a.h,s);
  c.mesh.castShadow=D<60;c.root.visible=D<190}
 clear(x,z,r=.45){if(x===undefined){for(const p of this.packs)for(const a of p.list)this.drop(a,p.kind);this.packs=[];this.wait=0;return}for(const t of this.C.close(x,z,r))if(!t.small)return false;return true}
}
