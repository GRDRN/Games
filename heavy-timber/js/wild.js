// Everything else that lives in Peaceful Valley: sounders of hogs, flocks of turkeys, and rabbits along the edges.
// They come out of cover, feed, move on and go back. Get too close or too loud and they leave in a hurry.
import * as THREE from '../lib/three.min.js?v=2';
import {loadCritter,Critter} from './critter.js?v=13';
import {cover,height,creekD} from './world.js?v=13';
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{random}=Math,sp=(a,b)=>a+random()*(b-a);
// groups: how many on a phone and on a computer. n: how many in one. d: how far off they feed. far: drawn this far. shy: metres. body: half length, radius and height of what a bullet can hit
const KIND={
 hog:{groups:[2,3],n:[3,6],d:[70,230],far:400,shy:30,walk:.75,run:8.5,gap:2.2,body:[.58,.25,.48],likes:c=>c.swamp*.8+c.cut*.9+c.field*.8+c.lane*.5},
 turkey:{groups:[2,3],n:[4,7],d:[60,220],far:330,shy:46,walk:.6,run:7,gap:2.4,body:[.24,.18,.52],likes:c=>c.field*1+c.lane*.9+c.cut*.4},
 rabbit:{groups:[5,8],n:[1,2],d:[13,65],far:120,shy:8,walk:.5,run:8,gap:1.6,body:[.15,.10,.14],likes:c=>c.lane*.8+c.cut*.8+c.field*.5+(1-Math.abs(c.timber*2-1))*.5}};
export const loadWild=async W=>Object.fromEntries(await Promise.all(Object.keys(KIND).map(async k=>{const kit=await loadCritter(k,'assets/',W);if(k==='hog')kit.mat.color.setScalar(1.9);W.atm(kit.mat,{key:'wild'});return[k,kit]})));
export class Wild{
 constructor(W,kits,C,phone){Object.assign(this,{kits,C,t:0,f:0,on:true});this.g=new THREE.Group();W.scene.add(this.g);this.packs=[];for(const k in KIND)for(let i=0;i<KIND[k].groups[phone?0:1];i++)this.packs.push({k,K:KIND[k],all:[],wait:i*sp(4,16)})}
 // me: where the hunter is, how he moves and which way he looks
 sees(x,z,pad=.12){const m=this.me;return Math.abs(wrap(Math.atan2(x-m.x,-(z-m.z))-m.yaw))<m.half+pad}
 near(x,z){return Math.hypot(x-this.me.x,z-this.me.z)}
 los(x,z){const m=this.me,e=m.y,y=height(x,z)+.5,n=this.near(x,z)/9|0;for(let i=1;i<n;i++){const k=i/n;if(height(m.x+(x-m.x)*k,m.z+(z-m.z)*k)>e+(y-e)*k)return false}return true}
 // the best of some random places a to b metres round a point
 find(x0,z0,a,b,score,n=26){let p=null,s0=-1e9;for(let i=0;i<n;i++){const r=sp(a,b),q=random()*6.283,x=x0+Math.sin(q)*r,z=z0-Math.cos(q)*r;if(Math.max(Math.abs(x),Math.abs(z))>this.me.reach+30||creekD(x,z)<7)continue;const s=score(x,z,cover(x,z))+random()*.3;if(s>s0){s0=s;p=[x,z]}}return p||[x0,z0]}
 // come out of cover somewhere you are not looking, on the way to a good place to feed
 enter(P){const K=P.K,m=this.me,small=P.k==='rabbit';P.at=this.find(m.x,m.z,...K.d,(x,z,c)=>K.likes(c)+(this.los(x,z)?.7:0)+(m.seat&&this.sees(x,z,0)?.6:0)-(c.road>.4?.5:0),small?16:36);
  const s=small&&(!this.sees(...P.at,.3)||this.near(...P.at)>70)?P.at:this.find(...P.at,small?8:35,small?30:120,(x,z,c)=>c.timber+(this.sees(x,z)?0:1)+(this.near(x,z)<(small?12:60)?-2:0));
  P.moves=2+random()*4|0;P.gone=0;P.st='move';const n=Math.round(sp(...K.n));for(let i=0;i<n;i++){const pig=P.k==='hog'&&i>1&&random()<.6,hen=P.k==='turkey'&&i>0&&random()<.75,size=P.k==='hog'?pig?sp(.4,.6):sp(.86,1.16):P.k==='turkey'?hen?.8:sp(.95,1.06):sp(.92,1.06),c=new Critter(this.kits[P.k],size);
   const o=[sp(-1,1)*K.gap*Math.sqrt(n),sp(-1,1)*K.gap*Math.sqrt(n)],a={c,P,size,hen,pig,x:s[0]+o[0],z:s[1]+o[1],o,h:Math.atan2(P.at[0]-s[0],-(P.at[1]-s[1])),v:0,up:0,vy:0,tm:sp(0,3),act:'graze',q:random(),dead:0,pace:sp(.85,1.15)};a.y=height(a.x,a.z);this.g.add(c.root);P.all.push(a)}}
 leave(P){for(const a of P.all)a.c.dispose();P.all=[];P.wait=sp(8,30)}
 scare(P,x=this.me.x,z=this.me.z){if(P.st==='run'||!P.all.length)return;P.st='run';P.t0=0;const a=P.all[0],b=Math.atan2(a.x-x,-(a.z-z));P.at=this.find(a.x,a.z,P.k==='rabbit'?25:80,P.k==='rabbit'?45:150,(u,v,c)=>c.timber*1.2-Math.abs(wrap(Math.atan2(u-a.x,-(v-a.z))-b))*.9);
  for(const q of P.all){q.zig=sp(0,6);q.fly=P.k==='turkey'&&Math.hypot(q.x-x,q.z-z)<sp(20,75)?-sp(0,1.1):null}}
 // loud: how loud at one metre, in dB
 noise(loud,x=this.me.x,z=this.me.z){for(const P of this.packs)if(P.all.length){const r=Math.hypot(P.all[0].x-x,P.all[0].z-z);if(loud-20*Math.log10(Math.max(1,r))-r*.02>(P.k==='rabbit'?34:27))this.scare(P,x,z)}}
 update(dt,me){this.me=me;this.t+=dt;this.f++;for(const P of this.packs){
  if(!P.all.length){if((P.wait-=dt)<0)this.enter(P);continue}
  const K=P.K,L=P.all.find(a=>!a.dead);if(!L){P.t0=(P.t0||0)+dt;if(P.t0>90&&!this.sees(P.all[0].x,P.all[0].z))this.leave(P);continue}
  const d=this.near(L.x,L.z),shy=K.shy*(me.seat?.35:me.truck?1.3:.55+me.motion*1.3);if(P.st!=='run'&&d<shy)this.scare(P);
  if(d>K.d[1]*2+60||P.gone&&(cover(L.x,L.z).timber>.6||d>150)&&!this.sees(L.x,L.z)){this.leave(P);continue}
  if(P.st==='move'&&Math.hypot(L.x-P.at[0],L.z-P.at[1])<K.gap*2.5){P.st='feed';P.tm=sp(12,36)}
  else if(P.st==='feed'&&(P.tm-=dt)<0){P.st='move';if(--P.moves<0){P.gone=1;P.at=this.find(L.x,L.z,60,150,(x,z,c)=>c.timber+(this.sees(x,z)?0:.6))}else P.at=this.find(L.x,L.z,12,45,(x,z,c)=>K.likes(c)+(this.near(x,z)<K.shy*1.4?-1:0))}
  else if(P.st==='run'){P.t0+=dt;if(P.t0>14||Math.hypot(L.x-P.at[0],L.z-P.at[1])<8){P.gone=1;P.st='move';P.at=this.find(L.x,L.z,40,110,(x,z,c)=>c.timber+(this.near(x,z)>this.near(L.x,L.z)?.8:0))}}
  for(const a of P.all)this.step(a,dt)}}
 step(a,dt){const{c,P}=a,K=P.K,d=this.near(a.x,a.z);c.root.visible=d<K.far;
  if(a.dead){if(a.dead<1){a.dead=Math.min(1,a.dead+dt*1.1);if(a.up>0)a.up=Math.max(0,a.up-dt*9);c.play('fall',a.dead);this.pose(a,dt)}return}
  const gx=P.at[0]+a.o[0],gz=P.at[1]+a.o[1],r=Math.hypot(gx-a.x,gz-a.z),run=P.st==='run';let want=0,turn=2.2;
  if(run){want=K.run*a.pace;turn=5}else if(r>(P.st==='feed'?1.6:1))want=K.walk*a.pace*(r>14?1.9:1);
  if(a.act!=='walk'&&!run&&want&&P.st==='feed'&&a.tm>0)want=0;
  let to=Math.atan2(gx-a.x,-(gz-a.z));if(run&&P.k==='rabbit')to+=Math.sin(P.t0*5+a.zig)*.8;const da=wrap(to-a.h);if(want)a.h+=clamp(da,-turn*dt,turn*dt);a.v+=(want*(Math.abs(da)>1.2&&!run?.3:1)-a.v)*Math.min(1,dt*(run?5:3));if(a.v<.02)a.v=0;
  // a turkey crouches, leaps and goes over the trees
  if(run&&a.fly!=null){a.fly+=dt;if(a.fly>.55){a.vy+=((a.up>13?0:4.6)-a.vy)*Math.min(1,dt*2);a.v=Math.min(14,a.v+dt*12);a.up+=a.vy*dt}}else if(a.up>0){a.up=Math.max(0,a.up-dt*4)}
  a.x+=Math.sin(a.h)*a.v*dt;a.z-=Math.cos(a.h)*a.v*dt;if(d<140&&a.up<1&&P.k!=='rabbit')for(const t of this.C.close(a.x,a.z,.3)){if(t.small)continue;const x=a.x-t.x,z=a.z-t.z,l=Math.hypot(x,z)||1,p=.3+t.r-l;a.x+=x/l*p;a.z+=z/l*p}
  this.pose(a,dt);if(!c.root.visible||d>130&&(this.f+(a.q*9|0))%2){a.late=(a.late||0)+dt;return}const T=dt+(a.late||0);a.late=0;
  if(a.fly>.55&&a.up>0||a.up>0){c.loop('fly',a.vy>2?.34:.5,T);return}if(a.fly>0){c.play('flush',a.fly/.55);return}
  if(a.v>.12){a.act='walk';c.move(a.v>K.walk*2.6?'run':'walk',a.v*T);return}
  // standing: mostly feeding, now and then a look round
  if(a.act==='walk'||(a.tm-=T)<0){a.act=random()<.72?'graze':'look';a.tm=a.act==='graze'?sp(4,11):sp(1.5,4);a.k=0}
  if(a.act==='graze'){a.k=Math.min(1,a.k+T*1.3);if(a.tm<.8)a.k=Math.max(0,a.tm/.8);a.k<1?c.play('graze',a.k):c.loop('nib',1.1,T)}else c.play('look',(a.k=Math.min(1,(a.k||0)+T/3.2)))}
 pose(a,dt){const{c}=a,y=height(a.x,a.z);a.y+=(y-a.y)*Math.min(1,dt*10);const e=.4*a.size,s=(height(a.x+Math.sin(a.h)*e,a.z-Math.cos(a.h)*e)-height(a.x-Math.sin(a.h)*e,a.z+Math.cos(a.h)*e))/(2*e);a.sl=(a.sl||0)+(s-(a.sl||0))*Math.min(1,dt*6);c.root.position.set(a.x,a.y+a.up,a.z);c.root.rotation.set(0,Math.PI/2-a.h,a.up>0?0:Math.atan(a.sl)*.85,'YXZ')}
 mid(a,v=new THREE.Vector3()){return v.set(a.x,a.y+a.up+a.P.K.body[2]*a.size,a.z)}
 // does the bullet's path from p to q go through one of them?
 struck(p,q){const v=new THREE.Vector3(),w=q.clone().sub(p),l2=w.lengthSq();for(const P of this.packs)for(const a of P.all){if(a.dead)continue;this.mid(a,v);const[L,R]=P.K.body,k=clamp(v.clone().sub(p).dot(w)/l2),x=p.x+w.x*k-v.x,y=p.y+w.y*k-v.y,z=p.z+w.z*k-v.z,f=x*Math.sin(a.h)-z*Math.cos(a.h),s=x*Math.cos(a.h)+z*Math.sin(a.h),n=a.size;if((f/(L*n))**2+(s*s+y*y)/(R*n)**2<1)return a}return null}
 // the one under the crosshair, and how far
 aimed(o,d){let b=null;const v=new THREE.Vector3();for(const P of this.packs)for(const a of P.all){if(a.dead||!a.c.root.visible)continue;this.mid(a,v).sub(o);const l=v.dot(d);if(l>0&&v.addScaledVector(d,-l).length()<P.K.body[0]*a.size&&(!b||l<b.d))b={d:l,a}}return b}
 down(a){a.dead=.01;a.v=0;const P=a.P;P.st='feed';P.t0=0;this.scare(P,a.x-Math.sin(a.h)*3,a.z+Math.cos(a.h)*3)}
 show(v){this.g.visible=v}
 dispose(){for(const P of this.packs)this.leave(P);this.g.removeFromParent()}}
