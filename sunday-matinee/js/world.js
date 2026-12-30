// Everything in the booth that moves: two machines, cans, switches, notes, the door, the hat.
import {THREE,BOOTH,HOUSE,LOOSE,EM,UB,UH,U,scene,cam,envU,setRoom,captureEnv,FX} from './gfx.js';
import {SC,beam,real} from './film.js';import {F9} from './crowd.js';import {clamp,lerp,damp,PHONE} from './util.js';
export const D={},W2=2.3,D3=3.4;const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const cl=(n,p=BOOTH)=>{const o=LOOSE[n].clone();p.add(o);return o;},put=(o,x,y,z,ry=0,rx=0,rz=0)=>{o.rotation.order='YXZ';o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o;};
export const M=[1,2].map(i=>({i,x:i===1?-1.3:1.3,s:i===1?-1:1,m:i===1?1:-1,load:0,thread:0,arc:0,run:0,dir:1,spd:0,dow:0,dowV:0,carb:1,pos:0,ang:0,reel:0}));
export const LV={bench:1,ceil:1,house:1,arc:[0,0],scr:0,fl:1};   // lamps, as wanted by the story
export function build(){
 for(const m of M){const s=m.s,x=m.x;m.o={};const r=n=>{const o=cl('reel');o.rotation.order='YXZ';o.rotation.y=Math.PI/2;o.position.set(x,n?.585:1.60,n?.44:.50);const f=cl('film');f.rotation.order='YXZ';f.rotation.y=Math.PI/2;f.position.copy(o.position);return[o,f];};m.o.up=r(0);m.o.lo=r(1);m.o.th=put(cl('thread'),x,0,0);m.o.dow=put(cl('dow'),x+m.m*.105,1.24,.735,s>0?Math.PI:0);m.o.rev=put(cl('rev'),x+m.m*.17,.98,.98,m.m*Math.PI/2);m.o.revk=put(cl('revk'),x+m.m*.186,.99,.98,m.m*Math.PI/2);m.o.revk.rotation.x=Math.PI/2;}
 D.knife=[-.19,-.065,.06,.185].map(z=>put(cl('knife'),W2-.112,1.18,2.35+z,-Math.PI/2));D.dim=put(cl('dim'),W2-.115,1.50,2.33,-Math.PI/2);
 D.door=put(cl('door'),1.223,.01,3.42);D.hat=put(cl('hat'),W2-.10,1.72,3.02,-1.57,0,1.2);D.tag=put(cl('tag'),W2-.06,1.60,2.93,-1.57,0,.15);
 D.cans=[1,2,3,4,5,6].map(k=>put(cl('can'+k),-W2+.23,k<6?1.328+.047*(5-k):1.795,2.30,Math.PI/2+(k%2?.06:-.05)));
 D.note=[put(cl('note1'),.70,1.60,.004,0,0,.03),put(cl('note2'),.70,1.42,.004,0,0,-.03),put(cl('note3'),.70,1.24,.004,0,0,.02)];D.news=put(cl('news'),.40,.807,3.07,Math.PI+.3,-Math.PI/2);D.news.rotation.set(-Math.PI/2,0,-2.9);
 D.fuse=put(cl('fuse'),.62,.76,2.86,.4);D.fuse.visible=false;D.can6=D.cans[5];
 // what you carry
 for(const m of M)for(const o of[...m.o.up,...m.o.lo])o.traverse(q=>{if(q.material?.uniforms){const c=q.material;q.material=new THREE.RawShaderMaterial({glslVersion:c.glslVersion,vertexShader:c.vertexShader,fragmentShader:c.fragmentShader,defines:c.defines,side:c.side,uniforms:{...c.uniforms,K:RK}});}});
 D.hold=new THREE.Group();scene.add(D.hold);D.hr=cl('reel',D.hold);D.hf=cl('film',D.hold);D.hf.scale.setScalar(.158);D.hold.visible=false;D.hold.userData.noenv=1;
 D.hat9=cl('hat',HOUSE);D.hat9.position.set(F9.x,F9.y+.86,F9.z+.30);D.hat9.rotation.y=.4;D.hat9.visible=false;setRoom(D.hat9,'house');
 // the ladder of light on the landing
}
const RK={value:[0,1,2,3,4].map(()=>V())};const col=(v,k,r,g,b)=>v.set(k*r,k*g,k*b);let fk=1,ft=0,envT=0;
export function lamps(dt,t){ft-=dt;if(ft<0){ft=.03+Math.random()*.08;fk=.96+Math.random()*.06;}const K=UB.K.value,H=UH.K.value;const b=LV.bench*LV.fl,c=LV.ceil*LV.fl;
 col(K[0],b*1.05,1,.68,.38);col(K[1],c*1.5,1,.78,.52);for(const m of M){const a=m.arc*(.90+.10*fk+.05*Math.sin(t*31+m.i))*(m.carb<.35?.55+.45*Math.random():1);const y=1-m.carb;col(K[1+m.i],a*2.6,1,lerp(1,.80,y),lerp(1,.45,y));}
 const s=SC.k.value*LV.scr;const T=SC.tint.value;col(K[4],s*.95,T.x,T.y,T.z);col(H[0],LV.house*3.2,1,.70,.42);col(H[1],1,1,1,1);col(H[4],s*1.15,T.x,T.y,T.z);
 K.forEach((q,i)=>RK.value[i].copy(q).multiplyScalar(i===2||i===3?.05:1));
 EM.gB.value.setRGB?.(1,1,1);EM.gB.value.set(b*9,b*6,b*3.2);EM.gC.value.set(c*9,c*7,c*4.5);EM.gH.value.set(LV.house*2.4+.01,LV.house*1.5+.005,LV.house*.75);const a=Math.max(M[0].arc,M[1].arc);EM.gP.value.setScalar(M[0].arc*5+.02);EM.gQ.value.setScalar(M[1].arc*5+.02);EM.gX.value.set(b*1.1+.01,b*1.0+.01,b*.8);EM.glow.value.setScalar(.5);}
export function machines(dt){for(const m of M){m.dowV=damp(m.dowV,m.dow,16,dt);m.o.dow.rotation.x=0;m.o.dow.rotation.z=(m.s>0?1:-1)*lerp(-1.05,.35,m.dowV);m.o.dow.rotation.set(lerp(.0,1.35,1-m.dowV)*(1),m.s>0?Math.PI:0,0);
  m.spd=damp(m.spd,m.run*m.dir,3,dt);m.ang+=m.spd*dt*2.6;const p=clamp(m.pos),L=m.load?1:0;m.o.up[0].visible=L>0;m.o.lo[0].visible=true;const ru=lerp(.168,.05,p),rl=lerp(.05,.168,p);m.o.up[1].visible=L>0;m.o.lo[1].visible=L>0&&m.thread>0;m.o.up[1].scale.set(ru,ru,1);m.o.lo[1].scale.set(rl,rl,1);m.o.up[0].rotation.z=-m.ang*.1/Math.max(ru,.06);m.o.lo[0].rotation.z=-m.ang*.1/Math.max(rl,.06);m.o.th.visible=m.thread>.5;
  m.o.revk.rotation.z=damp(m.o.revk.rotation.z,m.dir<0?.8:m.run?-.8:0,14,dt);}
 D.knife[1].rotation.x=damp(D.knife[1].rotation.x,M[0].arc?0:.9,12,dt);D.knife[2].rotation.x=damp(D.knife[2].rotation.x,M[1].arc?0:.9,12,dt);D.knife[3].rotation.x=damp(D.knife[3].rotation.x,LV.ceil>.2?0:.9,12,dt);D.dim.rotation.x=damp(D.dim.rotation.x,LV.houseUp?-.5:.5,10,dt);D.door.rotation.y=damp(D.door.rotation.y,D.open||0,D.openK||4,dt);}
export function env(){const k=UB.K.value;captureEnv('booth');captureEnv('house');captureEnv('stair');}
