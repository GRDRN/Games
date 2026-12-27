// The truck, the ATV or the side by side under your hands: engine, brakes, steering, springs, and what stops it.
import * as THREE from '../lib/three.min.js?v=2';
import {cover} from './world.js?v=13';
import {land,riverHeight,gravel} from './river.js?v=13';
import {trackD,line,posted,GATE,fenceZ} from './roads.js?v=13';
import {truckParts} from './pickup.js?v=13';
import {ohvParts} from './ohv.js?v=13';
import {loadRider} from './rider.js?v=13';
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
// size and manners. len and wid: half the box that keeps your legs out. o, r: circles down its length that meet the trees. top: metres a second by ground
export const RIDES={
 truck:{name:'Truck',WB:3.34,AX:[1.72,-1.62],tr:.82,R:.4,len:3.15,wid:1.4,o:[1.75,0,-1.75],r:1,off:2.6,door:2.1,top:{water:5,road:21,gravel:10,field:18,cut:11,lane:15,woods:8.5}},
 atv:{name:'ATV',ohv:1,WB:1.28,AX:[.64,-.64],tr:.47,R:.318,len:1.4,wid:.95,o:[.55,-.55],r:.55,off:1.2,door:1.15,grip:8.6,lock:.66,top:{water:4.5,road:20,gravel:13,field:19,cut:14,lane:17,woods:12.5}},
 utv:{name:'Side by side',ohv:1,WB:2.1,AX:[1.05,-1.05],tr:.67,R:.335,len:1.9,wid:1.15,o:[.85,-.85],r:.76,off:1.7,door:1.35,grip:8.2,lock:.62,top:{water:5,road:21,gravel:13,field:19,cut:13.5,lane:17,woods:11.5}}};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class Truck{
 constructor(C,x,z,h,kind='truck'){const K=RIDES[kind];Object.assign(this,{C,x,z,h,kind,K,v:0,steer:0,acc:0,yr:0,pitch:0,roll:0,dp:0,dr:0,vy:0,y:C.y(x,z),bob:0,bobV:0,spin:0,ev:[],shake:0,surf:'road',brake:0});
  const P=K.ohv?ohvParts(kind):truckParts(),{body,wheels,mat}=P;this.bars=P.steer;if(K.ohv)loadRider(C.W,kind).then(m=>{this.you=m;m.visible=!!this.on;m.renderOrder=-.5;body.add(m)}).catch(e=>console.warn('rider',e));this.eye=P.eye;this.mat=mat;this.root=new THREE.Group();this.root.rotation.order='YXZ';this.body=new THREE.Group();this.body.add(body);this.root.add(this.body);this.wheels=wheels.map((m,i)=>{const s=new THREE.Group();s.position.copy(m.at);s.add(m.mesh);this.root.add(s);return{s,m:m.mesh,front:m.at.x>0,at:m.at}});this.root.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.renderOrder=o.material.transparent?3:-.5;if(o.material.transparent)o.castShadow=false;o.frustumCulled=false}});this.pose(1)}
 fwd(){return[Math.sin(this.h),-Math.cos(this.h)]}
 // steer -1 left to 1 right, gas and brake 0 to 1. stop: something is in the way
 step(dt,{steer=0,gas=0,brake=0,stop=0}){const K=this.K,c=cover(this.x,this.z),wet=land.river?riverHeight(this.x,this.z)<-.08:c.creek>.75;
  const surf=wet?'water':trackD(this.x,this.z)<2.4?'road':land.river&&gravel(this.x,this.z)>.5?'gravel':c.field>.5?'field':c.cut>.5?'cut':c.timber<.5?'lane':'woods',top=K.top[surf];this.surf=surf;
  if(stop){gas=0;brake=1}let a=0;this.brake=brake;
  if(gas>0&&this.v>=-.3)a=(K.ohv?8.6:7.8)*gas*(1-clamp(this.v/top)**2);else if(gas>0)a=8;
  if(brake>0)a-=this.v>.25?13*brake:stop?0:3.2*brake*(1+Math.min(0,this.v)/4.5);
  if(K.ohv)a-=3.2*Math.sin(this.pitch);if(!gas&&!brake)a-=Math.sign(this.v)*Math.min(Math.abs(this.v)/dt,1.3+Math.abs(this.v)*.06);if(this.v>top)a-=Math.min(7,(this.v-top)*2.2);
  if(stop&&this.v<.4&&this.v>=0){this.v=0;a=0}const v0=this.v;this.v=Math.max(-4.5,this.v+a*dt);if(v0>.25&&this.v<0&&brake)this.v=0;this.acc+=((this.v-v0)/dt-this.acc)*Math.min(1,dt*6);
  // the wheel turns fast enough to dodge a tree and tightens up with speed, so it holds the road
  this.steer+=clamp(clamp(steer,-1,1)-this.steer,-dt*4.2,dt*4.2);const sp=Math.abs(this.v),d=this.steer*(K.ohv?Math.min(K.lock,Math.atan(1.12*K.grip*K.WB/Math.max(sp*sp,1))):.74-.54*ss(1,15,sp)-.095*ss(14,28,sp));this.delta=d;let yr=this.v*Math.tan(d)/K.WB;const lim=(K.grip||(surf==='road'?9.8:7.6))/Math.max(sp,2);yr=clamp(yr,-lim,lim);this.yr=yr;const oh=this.h;this.h=wrap(this.h+yr*dt);
  const[gx,gz]=this.fwd(),ox=this.x,oz=this.z;this.x+=gx*this.v*dt;this.z+=gz*this.v*dt;this.spin+=this.v*dt/K.R;
  // trees: circles down the length of it
  for(const o of K.o){const px=this.x+gx*o,pz=this.z+gz*o;for(const t of this.C.close(px,pz,K.r)){if(t.small){this.C.flatten(t);this.v*=K.ohv?.96:.93;this.ev.push(['brush',.5]);continue}
    let nx=px-t.x,nz=pz-t.z;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const pen=K.r+t.r-l,into=-(nx*gx+nz*gz)*this.v;this.x+=nx*pen;this.z+=nz*pen;this.h=wrap(this.h+clamp((gx*nz-gz*nx)*o*.05,-.05,.05));if(into>0){if(into>1.2)this.ev.push(['hit',into]);const head=into/Math.max(.1,Math.abs(this.v));this.v*=head>.75?-.12:1-head*.5;this.shake=Math.max(this.shake,Math.min(1,into/9))}}}
  // the hayfield fence stops you everywhere but the gate
  if(!land.k)for(const o of[K.off,-K.off]){const px=this.x+gx*o,pz=this.z+gz*o,qx=ox+Math.sin(oh)*o,qz=oz-Math.cos(oh)*o,f=fenceZ(px);if((pz>f)!==(qz>f)&&Math.abs(px)<109&&Math.abs(px-GATE[0])>GATE[1]-1.1){this.x=ox;this.z=oz;this.h=oh;if(Math.abs(this.v)>1)this.ev.push(['fence',Math.abs(this.v)]);this.v*=-.12;break}}
  const M=line()-7;if(Math.abs(this.x)>M||Math.abs(this.z)>M){this.x=clamp(this.x,-M,M);this.z=clamp(this.z,-M,M);if(Math.abs(this.v)>1)this.ev.push(['line',1]);this.v*=1-Math.min(1,dt*8)}
  if(posted(this.x,this.z)&&!posted(ox,oz)){this.x=ox-gx*Math.sign(this.v)*.05;this.z=oz-gz*Math.sign(this.v)*.05;if(Math.abs(this.v)>.6)this.ev.push(['posted',1]);this.v*=-.08}
  this.shake=Math.max(0,this.shake-dt*2.5);this.pose(dt)}
 // on and off: are you aboard
 man(on){this.on=on;if(this.you)this.you.visible=!!on}
 pose(dt){const K=this.K,AX=K.AX,T=K.tr,[gx,gz]=this.fwd(),C=this.C,rough=K.ohv?this.surf==='road'?.012:.034:0; // roots, ruts and leaves under a light machine
  const at=(o,s)=>{const x=this.x+gx*o-gz*s,z=this.z+gz*o+gx*s;return C.y(x,z)+rough*(Math.sin(x*2.3+z*1.1)*Math.sin(z*1.9-x*.7)+.5*Math.sin(x*4.7)*Math.sin(z*5.3))},a=at(AX[0],-T),b=at(AX[0],T),c=at(AX[1],-T),d=at(AX[1],T),y=(a+b+c+d)/4,p=Math.atan2((a+b-c-d)/2,K.WB),r=Math.atan2((b+d-a-c)/2,T*2),k=Math.min(1,dt*15),y0=this.y;
  this.y+=(y-this.y)*k;this.pitch+=(p-this.pitch)*k;this.roll+=(r-this.roll)*k;
  // springs: the body lags the wheels, squats on the gas, dips on the brake and leans in a turn
  const vy=dt<.5?(this.y-y0)/dt:0,jolt=clamp((vy-this.vy)*.55,-.6,.6);this.vy=vy;this.bobV+=(-this.bob*95-this.bobV*8)*Math.min(dt,.05)-jolt*.5;this.bob=clamp(this.bob+this.bobV*Math.min(dt,.05),-.09,.09);const q=Math.min(1,dt*6);this.dp+=(clamp(this.acc*.0065,-.05,.035)-this.dp)*q;this.dr+=(clamp(this.yr*this.v*.009,-.065,.065)-this.dr)*q;
  this.root.position.set(this.x,this.y,this.z);this.root.rotation.set(-this.roll,Math.PI/2-this.h,this.pitch);this.body.position.y=this.bob;this.body.rotation.set(-this.dr,0,this.dp);
  for(const w of this.wheels){w.s.rotation.y=w.front?-(this.delta||0):0;w.m.rotation.z=-this.spin}if(this.bars)this.bars.rotation.y=-(this.delta||0)*(this.kind==='utv'?1.6:1);if(K.ohv)[a,b,c,d].forEach((g,i)=>{const w=this.wheels[i],e=clamp(g-(this.y+Math.tan(this.pitch)*AX[i>>1]+Math.tan(this.roll)*(i%2?T:-T)),-.09,.09);w.s.position.y+=(w.at.y+e-w.s.position.y)*k});if(this.you){this.you.visible=!!this.on;this.you.userData.ride(dt,this.bars.rotation.y,this.seat)}this.mat.brake.value=this.brake>0&&this.v>-.2?1:0}
 dispose(){this.root.removeFromParent()}
}
