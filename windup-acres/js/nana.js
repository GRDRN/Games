// Nana's visits: she comes out, looks over the bed, checks her basket and goes back in.
import {T,cl,mix,ss,sin,cos,PI,hypot,atan2,damp,angd,max,min,abs} from './kit.js';
import * as M from './map.js';import * as Y from './toys.js';
const PATH=[[-30,-59],[-30,-45],[-30,-31],[-22,-22],[-10,-19.5],[6,-18.8,'look'],[21,-18.6,'pour'],[8,-19.2],[-10,-21],[-18.5,-24.5,'basket'],[-28.500,-29],[-30,-45],[-30,-59]];
export class Nana{
  constructor(sc,on){this.r=Y.nana();this.r.root.visible=false;sc.add(this.r.root);this.on=on;this.st='in';this.warn=0;this.sus=0;this.y=0}
  get out(){return this.st=='walk'}
  call(w){if(this.st!='in')return;this.st='warn';this.warn=w;this.W=w;this.on('warn')}
  start(){this.st='walk';this.i=1;this.x=PATH[0][0];this.z=PATH[0][1];this.y=M.PORCH.y;this.yaw=0;this.r.root.visible=true;this.sus=0;this.wait=0}
  sees(P,hid){ // 0..1 how clearly she can see the player
    if(this.st!='walk'||hid)return 0;const dx=P.x-this.x,dz=P.z-this.z,d=hypot(dx,dz);if(d>58)return 0;const a=abs(angd(this.yaw+(this.turn||0),atan2(dx,dz)));return a<1.15||d<7?ss(58,20,d)*.7+.3:0}
  tick(dt,P,hid,pour){
    if(this.st=='warn'){this.warn-=dt;if(this.warn<=0)this.start();return}
    if(this.st!='walk')return;const q=PATH[this.i];let v=0;this.bend=0;let po=0;
    if(this.wait>0){this.wait-=dt;const k=q0(this.at);const ta=k=='basket'?-2.3:0;this.yaw+=angd(this.yaw,ta)*min(1,dt*3);this.turn=k=='basket'?0:sin(this.wait*1.1)*.6;this.bend=ss(0,.8,this.wait)*ss(this.w0,this.w0-1,this.wait)*(k=='pour'?.35:.85);po=k=='pour'&&this.wait<this.w0-.9&&this.wait>.8;if(po)pour(dt,this)}
    else{const dx=q[0]-this.x,dz=q[1]-this.z,d=hypot(dx,dz);v=8.4;if(d<.5){if(q[2]){this.at=q;this.w0=this.wait=q[2]=='look'?5.5:q[2]=='pour'?5:3.6;this.on(q[2])}this.i++;if(this.i>=PATH.length){this.st='in';this.r.root.visible=false;this.on('gone');return}}else{const s=min(d,v*dt);this.x+=dx/d*s;this.z+=dz/d*s;this.yaw+=angd(this.yaw,atan2(dx,dz))*min(1,dt*3.2);this.turn=damp(this.turn||0,sin(performance.now()/1400)*.5,2,dt)}}
    const gy=max(0,M.floorAt(this.x,this.z));this.y=damp(this.y,gy>7.5?0:gy,6,dt);
    const R=this.r.root;R.position.set(this.x,this.y,this.z);R.rotation.y=this.yaw;this.r.tick(dt,{speed:v,bend:this.bend,turn:this.turn,can:1,pour:po,talk:this.wait>0,onStep:()=>this.on('step')});
    const see=this.sees(P,hid);if(see>0&&!P.flop)this.sus=min(1,this.sus+dt*see*(P.speed>.5||P.act||P.drive?1.15:.55));else this.sus=max(0,this.sus-dt*.45);if(this.sus>=1){this.sus=0;this.on('caught')}}
}
const q0=a=>a?a[2]:'';
