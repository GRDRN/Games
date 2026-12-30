// The hollow: where the loose things sit, the porch lamp, the headlights, the paint, the rings a sound makes, dust when a train goes over
import {THREE,scene,cam,U,LOOSE,FX,SHADE} from './gfx.js';
import {NAIL,SHELF,CPL,TBL,FRAMES,HF,HOU,PZ,BELL,MBOX,CRAD,STAND,FAR,TRUCKS,TRUCKL,BR,TL,off,cen,roomAt,wet,sl,LAMP} from './place.js';import {ground} from '../nav.js';import {damp,lerp,clamp,rnd,PHONE} from '../util.js';import {TN} from './yard.js';
const H=Math.PI/2,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const DOOR={};
// lamp the porch bulb; hl the headlights; pf how much paint is left; seen photographs up on the wall
export const W={lamp:1,lampV:1,hl:0,hlV:0,pf:1,pfV:1,fog:0,fogV:0,ph:0,lid:0,lidV:0,str:0,qt:0,qtV:0};
const at=(s,l,y)=>{const p=off(s,l);return[p[0],y,p[1]];},hd=s=>{const c=cen(s);return Math.atan2(c[2],c[3]);};
const kg=Math.atan2(FAR[0]-STAND[0],FAR[1]-STAND[1]);
export const REEL=off(MBOX[0],1.62),BNAIL=at(BELL[0],-2.20,1.52),KEG=[STAND[0],.66,STAND[1]];
export const NOTEP=(()=>{const h=hd(TRUCKS),t=off(TRUCKS,TRUCKL),q=[.30,1.225,.475];return[t[0]+Math.cos(h)*q[0]+Math.sin(h)*q[2],q[1],t[1]-Math.sin(h)*q[0]+Math.cos(h)*q[2]];})();
// where each thing is while it is lost, and where it belongs
export const LOST={bell:[BNAIL,hd(BELL[0])],mbox:[[REEL[0],.47,REEL[1]],hd(MBOX[0])-H*.8],cradle:[[CRAD[0],.0,CRAD[1]],.35]},HOMEP={bell:[[NAIL[0],HF+1.70,NAIL[1]+.075],0],mbox:[[SHELF[0]-.22,HF+1.137,SHELF[1]],H],cradle:[[CPL[0],HF+.012,CPL[1]],H]};
export const SPOT={note:[NOTEP,hd(TRUCKS),-H*.62],letter:[[TBL[0]+.10,HF+.745,TBL[1]+.02],.25,-H],rag:[[TBL[0]-.28,HF+.93,TBL[1]-.05],.4],keg:[KEG,kg],hold:[[KEG[0]+Math.sin(kg)*.25,KEG[1],KEG[2]+Math.cos(kg)*.25],kg],hat:[[STAND[0]+Math.cos(kg)*.85-Math.sin(kg)*.45,.49,STAND[1]-Math.sin(kg)*.85-Math.cos(kg)*.45],.6]};
export function put(k,a,ry=0,rx=0,rz=0){const o=LOOSE[k];if(!o)throw new Error('no '+k);o.position.set(...a);o.rotation.set(rx,ry,rz,'YXZ');o.visible=true;return o;}
const shade=(k,v)=>LOOSE[k].traverse(q=>{const u=q.material?.uniforms?.shade;if(u)u.value=v;});export {shade};
// the bell and its clapper go together, so do the music box and its lid
export function putThing(k,p,ry,sh=.5){put(k,p,ry);shade(k,sh);if(k==='bell'){put('clapper',p,ry);shade('clapper',sh);}if(k==='mbox'){put('mlid',p,ry);shade('mlid',sh);lid();}}
function lid(){const b=LOOSE.mbox,l=LOOSE.mlid;l.position.set(0,.086,-.088).applyEuler(b.rotation).add(b.position);l.rotation.set(b.rotation.x-W.lidV*1.25,b.rotation.y,b.rotation.z,'YXZ');}
export const hideThing=k=>{LOOSE[k].visible=false;if(k==='bell')LOOSE.clapper.visible=LOOSE.rag.visible=false;if(k==='mbox')LOOSE.mlid.visible=false;};
export const lidTick=lid;
// ---- dust off the roof when a train goes over, and off everything when it all leaves
const ND=PHONE?420:900,DS={k:0};let dust;
function dusts(){const g=new THREE.BufferGeometry(),p=new Float32Array(ND*3),s=new Float32Array(ND*2),q=[];for(let i=0;i<ND;i++){const t=rnd(TL),l=rnd(-2,2);off(t,l,q);p[i*3]=q[0];p[i*3+1]=Math.abs(l)<2.25?1.75+2.4*Math.sqrt(Math.max(0,1-(l/2.3)**2)):1.8;p[i*3+2]=q[1];s[i*2]=rnd();s[i*2+1]=rnd();}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,2));
 dust=new THREE.Points(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:U.time,k:{value:0},px:{value:400},tP:U.tP,tD:U.tD,tI:U.tI,tC:U.tC,kX:U.kX},vertexShader:'precision highp float;uniform mat4 viewMatrix,projectionMatrix;in vec3 position;in vec2 s;uniform float time,k,px,tI;uniform vec3 tP,tD,tC;out vec3 c;void main(){float T=1.6+s.y*2.2,t=fract(time/T+s.x);vec3 p=position;float f=t*T;p.y=max(position.y-(.35*f+1.1*f*f*(.25+.6*s.y)),.01);p.x+=sin(s.x*90.+time)*.05*f;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;vec3 l=p-tP;float d=length(l);float b=(smoothstep(.86,.985,dot(l/d,tD))/(.8+d*d*.35)*tI*.12+.0035);c=tC*min(b,.9)*step(s.x,k)*smoothstep(0.,.05,t);gl_PointSize=clamp((.004+.012*s.y*s.y)*px/max(-v.z,.2),1.,9.);if(k<=0.)gl_Position=vec4(9.);}',fragmentShader:'precision highp float;in vec3 c;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;o=vec4(c*(1.-r),1.);}'}));dust.frustumCulled=false;dust.userData={nosh:1};scene.add(dust);}
export function build(){for(const k in LOOSE)scene.add(LOOSE[k]);dusts();reset();}
export function reset(){for(const k in LOOSE)LOOSE[k].visible=false;for(const k in SPOT)put(k,...SPOT[k]);for(const k in LOST)putThing(k,...LOST[k],k==='cradle'?.8:.05);LOOSE.cradle.position.y=ground(CRAD[0],CRAD[1])+.02;LOOSE.rag.rotation.z=0;for(const k of['letter','rag'])shade(k,.06);shade('note',.03);for(let i=0;i<4;i++){put('ph'+i,[FRAMES[i][0],HF+FRAMES[i][1],HOU[2]+.085],0,.03);shade('ph'+i,.08);LOOSE['ph'+i].visible=false;}Object.assign(W,{lamp:1,lampV:1,hl:0,hlV:0,pf:1,pfV:1,fog:0,fogV:0,ph:0,lid:0,lidV:0,str:0,qt:0,qtV:0});for(const r of U.RG.value)r.z=99;}
export const hgt=(x,z)=>{const r=roomAt(x,z);if(r===1||r===2)return HF;if(r===4)return HF-.06;if(x>9.7&&x<11.2&&z>=PZ&&z<PZ+.95)return HF-.06-.14-.17*clamp((z-PZ)/.29,0,2.4);if(Math.abs(x-BR[0])<.62&&z<BR[1]-.05&&z>BR[2]+.05)return .145;if(r===3){const l=sl(x,z)[1];return l<-.9?-.13:0;}return ground(x,z);};
export const surf=(x,z)=>{const r=roomAt(x,z);if(r===1||r===2||r===4||Math.abs(x-BR[0])<.62&&z<BR[1]&&z>BR[2])return 'wood';if(wet(x,z))return 'wet';return r===3?'stone':z>-26&&z<-19.5&&x>7&&x<20?'leaf':'grav';};
// a sound goes out over the water
let rn=0;export function ring(x,z,R){const q=U.RG.value[rn=(rn+1)%8];q.set(x,z,0,R);}
const c3=(u,r,g,b)=>u.value.set(r,g,b);
export function tick(dt,t){for(const r of U.RG.value)if(r.z<9)r.z+=dt;
 W.lampV=damp(W.lampV,W.lamp,W.lamp?4:3,dt);if(W.lampV<.002)W.lampV=0;const f=W.lampV*(.96+.04*Math.sin(t*7.1)*Math.sin(t*2.3));U.LK.value[0]=f;c3(U.kL,1.25,.82,.43);c3(SHADE.p,16*f,10.5*f,5.2*f);
 W.hlV=damp(W.hlV,W.hl,W.hl?6:1.6,dt);if(W.hlV<.003)W.hlV=0;c3(U.kX,W.hlV*1.0,W.hlV*.80,W.hlV*.54);
 W.pfV=damp(W.pfV,W.pf,.5,dt);U.PF.value=W.pfV;W.lidV=damp(W.lidV,W.lid,7,dt);W.fogV=damp(W.fogV,W.fog,.35,dt);W.qtV=damp(W.qtV,W.qt,.6,dt);
 const m=.30;c3(U.kM,m*.80,m*.95,m*1.20);U.fogK.value=.0068;
 const d=clamp(TN.near*1.1+DS.k);dust.material.uniforms.k.value=d*.9;dust.material.uniforms.px.value=innerHeight;dust.visible=d>.01;}
export {DS};
