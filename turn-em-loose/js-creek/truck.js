// The machine under your hands, truck or four-wheeler: engine, brakes, steering, springs, and what stops it.
import * as THREE from '../lib/three.min.js?v=1';
import {clamp,ss,cover,LINE,posted} from './block.js?v=24';
import {onBridge,BRIDGE} from './country.js?v=24';
import {RIGS,rigParts} from './rigs.js?v=24';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class Truck{
 constructor(C,x,z,h,tires,rig='truck'){Object.assign(this,{C,x,z,h,rig,K:RIGS[rig],tires:tires&&rig==='truck',v:0,steer:0,acc:0,yr:0,pitch:0,roll:0,dp:0,dr:0,vy:0,lean:0,air:0,up:0,on:0,y:C.y(x,z),bob:0,bobV:0,spin:0,ev:[],shake:0,surf:'road',brake:0});
  const parts=this.parts=rigParts(rig),{body,wheels,mat,steer}=parts;this.mat=mat;this.bars=steer;this.root=new THREE.Group();this.root.rotation.order='YXZ';this.body=new THREE.Group();this.body.add(body);this.root.add(this.body);this.wheels=wheels.map((m,i)=>{const s=new THREE.Group();s.position.copy(m.at);s.add(m.mesh);(m.host||this.root).add(s);return{s,m:m.mesh,front:!m.host&&m.at.x>0}});this.root.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.renderOrder=o.material.transparent?3:-.5;if(o.material.transparent)o.castShadow=false;o.frustumCulled=false}});this.pose(1)}
 fwd(){return[Math.sin(this.h),-Math.cos(this.h)]}
 // steer -1 left to 1 right, gas and brake 0 to 1. stop: something is in the way
 step(dt,{steer=0,gas=0,brake=0,stop=0}){const c=cover(this.x,this.z),off=this.tires?1.35:1,[fx,fz]=this.fwd(),br=onBridge(this.x,this.z,3);
  const K=this.K,T=K.top,mud=this.tires,[top,surf]=br?[T.bridge,'bridge']:c.road>.25&&c.lane>.3?[T.road,'road']:c.lane>.4?[T.lane*(mud?1.12:1),'lane']:K.ford&&c.creek>.45?[K.ford,'creek']:c.pond>.5?[T.pond*off,'bog']:c.field>.5?[T.field*(mud?1.15:1),'field']:c.cut>.5?[T.cut*off,'brush']:c.swamp>.5?[T.swamp*off,'bog']:[T.woods*off,'woods'];this.surf=surf;
  if(stop){gas=0;brake=1}let a=0;this.brake=brake;
  if(gas>0&&this.v>=-.3)a=K.gas*gas*(this.tires?1.12:1)*(1-clamp(this.v/top)**2);else if(gas>0)a=8;
  if(brake>0)a-=this.v>.25?13*brake:stop?0:3.2*brake*(1+Math.min(0,this.v)/4.5);
  if(!gas&&!brake)a-=Math.sign(this.v)*Math.min(Math.abs(this.v)/dt,1.3+Math.abs(this.v)*.06);if(this.v>top)a-=Math.min(7,(this.v-top)*2.2);
  if(this.air)a=-.4;
  // a light machine feels the hills
  if(K.hill&&!this.air&&(Math.abs(this.v)>.3||gas))a-=9.8*Math.sin(this.pitch)*K.hill;
  if(stop&&this.v<.4&&this.v>=0){this.v=0;a=0}const v0=this.v;this.v=Math.max(-4.5,this.v+a*dt);if(v0>.25&&this.v<0&&brake)this.v=0;this.acc+=((this.v-v0)/dt-this.acc)*Math.min(1,dt*6);
  // the wheel turns fast enough to dodge a tree and tightens up with speed, so it holds the road
  this.steer+=clamp(clamp(steer,-1,1)-this.steer,-dt*K.turn,dt*K.turn);const sp=Math.abs(this.v),d=this.steer*(K.lock-.54*ss(1,15,sp)-.095*ss(14,28,sp));this.delta=d;let yr=this.v*Math.tan(d)/K.wb;const lim=(surf==='road'||surf==='bridge'?K.lat[0]:K.lat[1])/Math.max(sp,2);yr=clamp(yr,-lim,lim);if(this.air)yr*=.35;this.yr=yr;if(K.two&&sp>2)this.delta=Math.atan(yr*K.wb/this.v)*1.6;this.h=wrap(this.h+yr*dt);
  // up against a trunk with the motor pulling: the nose slides off it the way the wheel is turned, or the way it already leans, so a bump never holds you there
  if(this.pin&&(this.pin.t-=dt)>0){const P=this.pin,go=gas>0?1:brake>0?-1:0;if(go&&go===P.o&&!stop&&sp<3){const k=Math.abs(this.steer)>.12?Math.sign(this.steer)*Math.min(1,.45+Math.abs(this.steer)):P.n>.12?P.s*P.o*.6:0;this.h=wrap(this.h+k*go*dt*K.slip)}}else this.pin=null;
  const[gx,gz]=this.fwd(),ox=this.x,oz=this.z,oh=this.h;this.x+=gx*this.v*dt;this.z+=gz*this.v*dt;this.spin+=this.v*dt/K.wheel;
  // trees: circles down the length of the machine
  const HR=K.hit[0];for(const o of K.hit[1]){const px=this.x+gx*o,pz=this.z+gz*o;for(const t of this.C.close(px,pz,HR)){if(t.small){this.C.flatten(t);this.v*=K.ford?.965:.93;this.ev.push(['brush',.5]);continue}
    let nx=px-t.x,nz=pz-t.z;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const pen=HR+t.r-l,into=-(nx*gx+nz*gz)*this.v;this.x+=nx*pen;this.z+=nz*pen;this.h=wrap(this.h+clamp((gx*nz-gz*nx)*o*.05,-.05,.05));if(into>0){if(into>1.2)this.ev.push(['hit',into]);const head=into/Math.max(.1,Math.abs(this.v));this.v*=head>.75?-.12:1-head*.5;this.shake=Math.max(this.shake,Math.min(1,into/9));if(o*this.v>=0||head>.75)this.pin={t:.25,o:Math.sign(o),s:Math.sign(gx*nz-gz*nx),n:Math.abs(gx*nz-gz*nx)}}}}
  // the creek is deep except under the bridge, and the rails will hold you
  if(surf==='creek'){if(!this.was){this.was=1;this.ev.push(['ford',Math.abs(this.v)]);this.shake=Math.max(this.shake,Math.min(.5,Math.abs(this.v)/14))}}else this.was=0;
  const wet=o=>{const px=this.x+gx*o,pz=this.z+gz*o;return cover(px,pz).creek>.45&&!onBridge(px,pz,1)};if(!K.ford&&(wet(K.nose)&&this.v>0||wet(-K.nose)&&this.v<0)){this.x=ox-gx*Math.sign(this.v)*.05;this.z=oz-gz*Math.sign(this.v)*.05;if(Math.abs(this.v)>1)this.ev.push(['creek',Math.abs(this.v)]);this.v*=-.1}
  for(const o of[K.ax[0],K.ax[1]]){const q=onBridge(this.x+gx*o,this.z+gz*o,0);if(q&&Math.abs(q.b)>1.42){const k=(Math.abs(q.b)-1.42)*Math.sign(q.b),B=BRIDGE;this.x+=B.fz*k;this.z-=B.fx*k;this.v*=1-dt*1.5;if(!this.rail)this.ev.push(['hit',1.5]);this.rail=.5}}this.rail=Math.max(0,(this.rail||0)-dt);
  const M=LINE-7;if(Math.abs(this.x)>M||Math.abs(this.z)>M){this.x=clamp(this.x,-M,M);this.z=clamp(this.z,-M,M);if(Math.abs(this.v)>1)this.ev.push(['line',1]);this.v*=1-Math.min(1,dt*8)}
  // somebody else's land: you stop at the line, but you can always turn back
  if(posted(this.x,this.z)&&!posted(ox,oz)){this.x=ox-gx*Math.sign(this.v)*.05;this.z=oz-gz*Math.sign(this.v)*.05;if(Math.abs(this.v)>.6)this.ev.push(['posted',1]);this.v*=-.08}
  this.shake=Math.max(0,this.shake-dt*2.5);this.pose(dt)}
 pose(dt){const[gx,gz]=this.fwd(),C=this.C,K=this.K,AX=K.ax,at=(o,s)=>C.y(this.x+gx*o-gz*s,this.z+gz*o+gx*s),a=at(AX[0],-K.tr),b=at(AX[0],K.tr),c=at(AX[1],-K.tr),d=at(AX[1],K.tr),y=(a+b+c+d)/4,p=Math.atan2((a+b-c-d)/2,K.wb),r=Math.atan2((b+d-a-c)/2,K.tr*2),k=Math.min(1,dt*15),y0=this.y;
  // over a sharp rise a bike flies: the ground falls away faster than it can drop
  const fly=K.two&&dt<.5&&this.v>5?this.y+this.up*dt-4.9*dt*dt:-1e9;
  if(fly>y+.012){this.y=fly;this.up-=9.8*dt;this.air+=dt;this.pitch+=(p*.6-this.pitch)*Math.min(1,dt*1.5)}
  else{if(this.air>.12){const n=Math.max(0,(y-this.y)/Math.max(dt,.005)-this.up);this.ev.push(['land',Math.min(8,Math.abs(this.up)+n*.1)]);this.bobV-=Math.min(1.6,Math.abs(this.up)*.28);this.shake=Math.max(this.shake,Math.min(.6,Math.abs(this.up)/9))}this.air=0;
   this.y+=(y-this.y)*k;this.up=dt>0&&dt<.5?(this.y-y0)/dt:0;this.pitch+=(p-this.pitch)*k}this.roll+=(r-this.roll)*k;
  // springs: the body lags the wheels, squats on the gas, dips on the brake and leans in a turn
  const vy=dt<.5?(this.y-y0)/dt:0,jolt=clamp((vy-this.vy)*.55,-.6,.6);this.vy=vy;this.bobV+=(-this.bob*95-this.bobV*8)*Math.min(dt,.05)-jolt*.5;this.bob=clamp(this.bob+this.bobV*Math.min(dt,.05),-.09,.09);const q=Math.min(1,dt*6);this.dp+=(clamp(this.acc*.0065*K.rock,-.07,.05)-this.dp)*q;this.dr+=(clamp(this.yr*this.v*.009*K.rock,-.09,.09)-this.dr)*q;
  // two wheels lean into the turn, rest on a foot when stopped and on the stand when parked
  if(K.two){const s=Math.abs(this.v),w=clamp(s/3),L=clamp(Math.atan(this.yr*this.v/9.8),-.72,.72)*w-(1-w)*(this.on?.07:.2);this.lean+=(L-this.lean)*(dt>=.5?1:Math.min(1,dt*9));this.dr=0}
  this.root.position.set(this.x,this.y,this.z);this.root.rotation.set(K.two?this.lean-this.roll*.2:-this.roll,Math.PI/2-this.h,this.pitch);this.body.position.y=this.bob;this.body.rotation.set(-this.dr,0,this.dp);
  for(const w of this.wheels){w.s.rotation.y=w.front?-(this.delta||0):0;w.m.rotation.z=-this.spin}{const a=Math.max(-.44,Math.min(.44,-(this.delta||0)));this.bars?.(a);this.parts.sit?.(dt,a)}this.mat.brake.value=this.brake>0&&this.v>-.2?1:0}
 mount(v){this.on=v?1:0;this.parts.mount?.(v)}
 dispose(){this.root.removeFromParent();this.parts.drop?.()}
}
