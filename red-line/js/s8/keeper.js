// Shells on the boards, and what comes to count them
import {THREE,scene,LOOSE,U} from './gfx.js';import {C,HA} from './body.js';import {deck,WK,GAP,inShed,roomAt,inBoat} from './place.js';import {ground,path,sees,dist,push} from '../nav.js';import {clamp,damp,lerp,rnd,hyp,ss} from '../util.js';import {ring} from './yard.js';import {snd} from '../sound.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),MX=260;
export const TU={count:.80,full:13,hold:36,wade:1.45,walk:1.5,near:2.05,see:6.5,catch:.82,trail:1.55};
// ---- shells
export const PL=[];const SH=[];let im,hd=0;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s1=V(1,1,1),p1=V();
export function loadShells(){const o=LOOSE.shell.children[0],m=o.material.clone();for(const k in o.material.uniforms)m.uniforms[k]=o.material.uniforms[k];m.vertexShader=m.vertexShader.replace('in vec3 position','in mat4 instanceMatrix;in vec3 position').replace('modelMatrix*vec4(position,1.)','modelMatrix*instanceMatrix*vec4(position,1.)').replace('mat3(modelMatrix)*normal','mat3(modelMatrix)*mat3(instanceMatrix)*normal');m.fragmentShader=m.fragmentShader.replace('o=vec4(air(da*df','df*=.52/(1.+.60*max(df.r,max(df.g,df.b)));sp=min(sp,vec3(.04));o=vec4(air(da*df');im=new THREE.InstancedMesh(o.geometry,m,MX);im.scale.copy(o.scale);im.position.set(0,0,0);im.frustumCulled=false;im.userData={nosh:1,m:o.userData.m,o:o.position.clone(),s:o.scale.x};im.scale.setScalar(1);scene.add(im);for(let i=0;i<MX;i++)SH.push({on:0,p:V(),a:V(),b:V(),t:9,ry:0,rx:0,rz:0,up:0});flush(0);}
function flush(dt){const S=im.userData.s,o=im.userData.o;for(let i=0;i<MX;i++){const h=SH[i];if(h.on){h.t+=dt;const k=h.drop?clamp(h.t/.24):ss(0,.42,h.t);h.p.lerpVectors(h.a,h.b,h.drop?k*k:k);if(!h.drop)h.p.y+=.075*Math.sin(k*Math.PI);q.setFromEuler(e.set(h.rx+(h.drop?(1-k)*4:0),h.ry,h.rz+(h.drop?(1-k)*3:0)));s1.setScalar(S);p1.copy(h.p);}else{s1.setScalar(0);p1.set(0,-50,0);}m4.compose(p1,q,s1);im.setMatrixAt(i,m4);}im.instanceMatrix.needsUpdate=true;}
const live=()=>PL.filter(p=>!p.spent&&p.n>0);export const pilesIn=(x,z,r)=>live().filter(p=>hyp(p.x-x,p.z-z)<r);
// one more shell on the boards; the pile it falls on, or a new one
export function lay(x,z,from,now,last){let P=null;for(const p of PL)if(!p.spent&&!p.busy&&hyp(p.x-x,p.z-z)<.62&&p.n<18)P=p;if(!P){const y=deck(x,z)??Math.max(ground(x,z),.01);P={x,z,y,n:0,s:[],spent:0,busy:0,a:rnd(6.28)};PL.push(P);if(PL.length>26){const o=PL.find(p=>!p.busy);if(o)drop(o);}}
 const i=hd++%MX,h=SH[i];const a=P.a+P.s.length*2.4,r=.052*Math.sqrt(P.s.length+.2);h.on=1;h.drop=1;h.t=0;h.a.copy(from);h.b.set(P.x+Math.cos(a)*r,P.y+.014+.010*(P.s.length%3===2?1:0),P.z+Math.sin(a)*r);h.ry=rnd(6.28);h.rx=rnd(-.2,.2);h.rz=rnd(-.2,.2)+(Math.random()<.3?Math.PI:0);P.s.push(i);P.n++;P.t=now;return P;}
export function drop(P){for(const i of P.s)SH[i].on=0;const k=PL.indexOf(P);if(k>=0)PL.splice(k,1);}
export function clearShells(){while(PL.length)drop(PL[0]);}
const row=(P,i,g)=>{const c=Math.cos(P.a),s=Math.sin(P.a),u=((i%5)-2)*.082,w=(g?.30:0)+Math.floor(i/5)*.088;return [P.x+c*u-s*w,P.z+s*u+c*w];};
export const shellAt=(P,i)=>SH[P.s[i]].p;
function turnShell(P,i,g){const h=SH[P.s[i]],[x,z]=row(P,i,g);h.a.copy(h.p);h.b.set(x,P.y+.014,z);if(deck(x,z)===null&&deck(P.x,P.z)!==null){h.b.x=P.x+(x-P.x)*.3;h.b.z=P.z+(z-P.z)*.3;}h.drop=0;h.t=0;h.rz=0;h.rx=0;}
// ---- the one who counts
export const B={m:'off',t:0,rest:0,near:99,P:null,i:0,g:0,round:0,held:0,on:{},slow:0,seen:0,w:null,pt:0,safeT:0,vis:0};
const FR=['un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze'];
const bed=(x,z)=>Math.max(ground(x,z),-.66);
export const FAR=[[-9,8],[9,8],[-9,-12],[8,-12],[24,-12],[10,-28],[-9,-28],[-24,-14],[24,-24],[-8,2.5],[26,-34]];
export function place(m,x,z,yaw){B.m=m;B.t=0;B.P=null;B.w=null;B.safeT=0;for(const p of PL)p.busy=0;if(x!==undefined){C.x=x;C.z=z;const d=deck(x,z);C.y=d??bed(x,z);C.wade=d===null?1:0;}if(yaw!==undefined)C.yaw=yaw;Object.assign(C,{sp:0,cr:0,up:0,sit:0,man:0,shine:0,look:null});C.rr.k=C.rl.k=0;C.rr.flat=0;C.vis=m!=='off'&&m!=='rest';if(m==='rest')C.vis=false;}
export function rest(t){B.m='rest';B.rest=t;C.vis=false;C.sp=0;B.P=null;}
// back over the side and off into the grass
export function leave(t){B.lt=t;B.P=null;C.rr.k=C.rl.k=0;C.cr=0;C.look=null;B.m='leave';B.t=0;B.w=null;B.pt=0;const wet=deck(C.x,C.z)===null&&ground(C.x,C.z)<.45;B.c=wet?null:climbSpot(C.x,C.z,1);B.dn=wet?2:0;if(!wet&&!B.c)rest(t);}
function turn(a,k,dt){C.yaw+=clamp(Math.atan2(Math.sin(a-C.yaw),Math.cos(a-C.yaw)),-k*dt,k*dt);}
function go(tx,tz,sp,dt){const dx=tx-C.x,dz=tz-C.z,d=hyp(dx,dz);if(d<.04){C.sp=damp(C.sp,0,6,dt);return d;}const a=Math.atan2(-dz,dx);turn(a,2.6,dt);const al=Math.cos(a-C.yaw),lim=.86+.24*Math.sin(C.ph*2);C.sp=damp(C.sp,Math.min(sp,d*3+.2)*clamp(al*.8+.3,.15,1)*lim,4,dt);C.x+=dx/d*C.sp*dt;C.z+=dz/d*C.sp*dt;return d;}
// where it can come up out of the water: the edge of a walk, a few steps from you
function climbSpot(px,pz,off){let b=null,bs=1e9;for(const w of WK){const long=w[3]-w[2]>w[1]-w[0],a=long?w[2]:w[0],z=long?w[3]:w[1];for(let t=a+.5;t<z-.4;t+=.6)for(const s of[0,1]){const e=long?w[s]:w[2+s],sg=s?1:-1,x=long?e:t,zz=long?t:e,ix=long?x-sg*.55:x,iz=long?zz:zz-sg*.55,ox=long?x+sg*.45:x,oz=long?zz:zz+sg*.45;if(deck(ox,oz)!==null||dist(ix,iz)<.2||ground(ox,oz)>.45)continue;const dp=hyp(ix-px,iz-pz),dc=hyp(ox-C.x,oz-C.z);if(off){if(dc<bs&&sees(C.x,C.z,ix,iz,.05)){bs=dc;b={ox,oz,ix,iz};}continue;}if(dp<3.4)continue;const c=Math.abs(dp-4.6)*1.6+dc*.55;if(c<bs){bs=c;b={ox,oz,ix,iz};}}}return b;}
function steps(dt,wet){if(C.sp<.15)return;if((B.st=(B.st||0)-C.sp*dt)<0){B.st=.60;const p=[C.x,C.y+.1,C.z];if(wet){ring(C.x,C.z,U.time.value,.9);snd.play('slosh8'+(1+Math.floor(rnd(2.99))),{v:.55,at:p,ref:3,r:rnd(.85,1.05)});}else snd.play('wet8'+(1+Math.floor(rnd(2.99))),{v:.6,at:p,ref:2.6,r:rnd(.88,1.05)});}}
function toPile(p){B.lost=0;B.lostT=0;B.m='topile';B.P=p;B.t=0;B.pt=0;B.w=null;}
function startCount(P){B.m='count';B.P=P;B.t=0;B.i=0;B.g=1;B.round=0;P.busy=1;B.ct=.9;B.on.count?.(P);}
function walkTo(x,z,sp,dt){// round the corners if it can't see the way
 if((B.pt-=dt)<0){B.pt=.7;B.w=sees(C.x,C.z,x,z,.12)?null:path(C.x,C.z,x,z,.2);}let tx=x,tz=z;if(B.w&&B.w.length){while(B.w.length>1&&hyp(B.w[0][0]-C.x,B.w[0][1]-C.z)<.32)B.w.shift();[tx,tz]=B.w[0];}const d=go(tx,tz,sp,dt);const o={x:C.x,z:C.z};if(dist(C.x,C.z)<.17){push(o,.17);C.x=o.x;C.z=o.z;}return hyp(x-C.x,z-C.z);}
export function keeperTick(dt,p,o){flush(dt);B.t+=dt;const pd=hyp(p.x-C.x,p.z-C.z);B.near=C.vis?pd:99;const head=()=>C.look=(C.look||V()).set(p.x,1.0+(p.y||0)*.8,p.z);const m=B.m;C.up=damp(C.up,0,3,dt);
 if(m==='off'||m==='free')return;
 if(m==='rest'){C.vis=false;if(o.safe||o.hush){B.rest=Math.max(B.rest,1.2);return;}if((B.rest-=dt)<0){// somewhere out in the grass, never in front of you
   let b=null,bs=-1e9;for(const[x,z]of FAR){const d=hyp(x-p.x,z-p.z);if(d<13||d>34||deck(x,z)!==null)continue;const a=Math.atan2(-(x-p.x),-(z-p.z))-p.yaw,s=-Math.abs(d-19)*.5-(Math.cos(a)>.35?5:0)+rnd(3);if(s>bs){bs=s;b=[x,z];}}if(!b){B.rest=3;return;}place('come',b[0],b[1],Math.atan2(-(p.z-b[1]),p.x-b[0]));B.on.come?.();}return;}
 const y0=deck(C.x,C.z),wet=y0===null&&ground(C.x,C.z)<.5||m==='come'||m==='under';
 if(m!=='climb'&&m!=='show'&&m!=='leave')C.y=damp(C.y,wet?bed(C.x,C.z):(y0??ground(C.x,C.z)),wet?6:10,dt);C.wade=wet?1:0;C.shine=damp(C.shine,o.lit&&m!=='count'&&m!=='held'?clamp(Math.cos(Math.atan2(-(p.z-C.z),p.x-C.x)-C.yaw-C.hy)*1.4-.5)*.8:0,5,dt);
 if(m==='show'){head();return;}
 if(m==='leave'){const c=B.c;C.shine=0;if(B.dn===0){steps(dt,0);if(walkTo(c.ix,c.iz,TU.near,dt)<.3||B.t>12){B.dn=1;B.t=0;B.y0=C.y;B.x0=C.x;B.z0=C.z;C.sp=0;}}else if(B.dn===1){const k=clamp(B.t/1.6);C.cr=.6;C.y=lerp(B.y0,bed(c.ox,c.oz),ss(.35,1,k));const u=ss(0,.7,k);C.x=lerp(B.x0,c.ox+(c.ox-c.ix)*.3,u);C.z=lerp(B.z0,c.oz+(c.oz-c.iz)*.3,u);turn(Math.atan2(-(c.oz-c.iz),c.ox-c.ix),4,dt);if(k>.6&&!B.sp){B.sp=1;ring(c.ox,c.oz,U.time.value,1.6);snd.play('climb8',{v:.7,r:.9,at:[C.x,.4,C.z],ref:3});}if(k>=1){B.sp=0;B.dn=2;B.t=0;}}
  else{C.wade=1;C.cr=damp(C.cr,.2,2,dt);C.y=damp(C.y,bed(C.x,C.z)-ss(4,9,B.t)*.9,5,dt);const dx=C.x-p.x,dz=C.z-p.z,d=hyp(dx,dz)||1;go(C.x+dx/d*3,C.z+dz/d*3,TU.wade,dt);steps(dt,1);if(B.t>9||pd>24)rest(B.lt);}return;}
 if(m==='count'||m==='held'){countTick(dt,p,o);return;}
 // every shell it can see comes before you do
 if(m!=='come'&&m!=='climb'&&m!=='topile'&&m!=='leave'){let b=null,bd=o.trail?10.5:TU.see;for(const q of live()){if(q.busy||(deck(q.x,q.z)===null)!==(y0===null))continue;const d=hyp(q.x-C.x,q.z-C.z);if(d<bd){bd=d;b=q;}}if(b)toPile(b);else if(o.trail&&(m==='hunt')){// it only comes as far as the shells do
   if(pd>6.5||o.safe){B.lostT=(B.lostT||0)+dt;C.sp=damp(C.sp,0,4,dt);C.look=null;C.cr=damp(C.cr,.35,2,dt);C.yaw+=.5*Math.sin(B.t*.9)*dt;B.lost=B.lostT>3&&!o.safe?1:0;return;}}else B.lost=0;}else B.lost=0;
 if(m==='topile'){const P=B.P;if(!PL.includes(P)||P.spent){B.m='hunt';return;}C.look=null;const d=walkTo(P.x,P.z,o.trail?(pd<8?TU.trail:2.2):TU.near,dt);steps(dt,0);if(d<.78){startCount(P);}else if(B.t>14)B.m='hunt';return;}
 if(m==='come'){head();C.cr=damp(C.cr,y0!==null?.72:.12,3,dt);if(y0!==null&&!B.un&&pd<1.6){B.un=1;B.on.under?.();}if(o.safe){B.safeT+=dt;if(B.safeT>11){leave(rnd(6,12));return;}}else B.safeT=0;
  if((B.pt-=dt)<0||!B.c){B.pt=1.6;B.c=climbSpot(p.x,p.z);}const c=B.c;if(!c){rest(6);return;}const hold=o.safe||hyp(c.ix-p.x,c.iz-p.z)>9.5&&pd>16;const d=go(c.ox,c.oz,hold?.0001:TU.wade-B.slow*.5,dt);steps(dt,1);if(d<.22&&!o.safe){B.m='climb';B.t=0;C.sp=0;B.y0=C.y;snd.play('climb8',{v:.9,at:[C.x,.6,C.z],ref:3});B.on.climb?.();}return;}
 if(m==='climb'){const c=B.c,k=clamp(B.t/1.9),y=deck(c.ix,c.iz)??.95;C.cr=k<.8?.55:.2;C.up=Math.sin(Math.min(1,k*1.15)*Math.PI);C.y=lerp(B.y0,y,ss(.10,.80,k));const u=ss(.25,.95,k);C.x=lerp(c.ox,c.ix,u);C.z=lerp(c.oz,c.iz,u);turn(Math.atan2(-(c.iz-c.oz),c.ix-c.ox),5,dt);head();if(k>=1){C.cr=0;B.m='hunt';B.t=0;B.pt=0;}return;}
 if(m==='hunt'){head();C.cr=damp(C.cr,0,3,dt);if(o.safe){B.safeT+=dt;const d=walkTo(C.hx??C.x,C.hz??C.z,0,dt);C.sp=0;turn(Math.atan2(-(p.z-C.z),p.x-C.x),1,dt);if(B.safeT>9&&!o.trail)leave(rnd(9,14));return;}B.safeT=0;
  if(pd>21&&!o.trail){leave(rnd(2,6));return;}const sp=(pd<5.5?TU.near:TU.walk)-B.slow;walkTo(p.x,p.z,o.trail?Math.min(1.45,sp):sp,dt);steps(dt,0);}}
function countTick(dt,p,o){const P=B.P;if(!P||!P.s.length){B.m='hunt';C.rr.k=C.rl.k=0;return;}const n=P.s.length,full=n>=TU.full;C.sp=damp(C.sp,0,8,dt);C.cr=damp(C.cr,1,3,dt);const wx=P.x-C.x,wz=P.z-C.z,wd=hyp(wx,wz);turn(Math.atan2(-wz,wx),2,dt);if(wd>.62||wd<.50){const k=(wd-.56)*(1-Math.exp(-3*dt));C.x+=wx/(wd||1)*k;C.z+=wz/(wd||1)*k;}
 const lim=Math.min(n,12),s=shellAt(P,Math.min(B.i,n-1));C.look=(C.look||V()).copy(s);if(B.m==='held'){return;}
 C.rr.k=1;C.rr.p.lerp(p1.set(s.x,s.y+.10,s.z),1-Math.exp(-9*dt));C.rl.k=1;C.rl.p.set(C.x+Math.cos(C.yaw)*.34-Math.sin(C.yaw)*.34,P.y+.05,C.z-Math.sin(C.yaw)*.34-Math.cos(C.yaw)*.34);
 if(B.t<.8){C.rr.p.lerp(HA.r,.5);return;}if((B.ct-=dt)>0)return;const sp=o.trail?.52:TU.count;
 if(B.i<lim){turnShell(P,B.i,B.g);snd.play('tap8'+(1+B.i%3),{v:.75,at:[s.x,s.y,s.z],ref:1.8,r:rnd(.95,1.05)});B.on.word?.(FR[B.i],B.i,P);B.i++;B.ct=sp;return;}
 // short of thirteen it is done with them. Thirteen it can't get to the end of
 if(!full){P.spent=1;P.busy=0;C.rr.k=C.rl.k=0;C.cr=0;B.m='hunt';B.t=0;B.pt=0;B.on.done?.(P);return;}
 B.round++;if(o.last)B.wait=1;if(B.t>(o.trail?1:TU.hold)&&!o.last){P.spent=1;P.busy=0;C.rr.k=C.rl.k=0;C.cr=0;drop(P);B.on.pocket?.(P);if(o.trail){B.m='hunt';B.pt=0;}else leave(rnd(9,14));return;}
 B.i=0;B.g=B.g?0:1;B.ct=1.5;B.on.again?.(B.round);}
