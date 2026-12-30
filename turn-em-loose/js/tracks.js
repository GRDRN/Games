// Marks in the snow: hooves, paws, boots, big bare feet and tires. Each one is a small flat patch that darkens the snow under it.
import * as THREE from '../lib/three.min.js?v=1';
import {rnd} from './block.js?v=26';
const KIND={drag:[.5,.09,1,1],deer:[.21,.16,0,.78],elk:[.30,.24,0,1.05],dog:[.15,.14,1,.55],boot:[.40,.17,2,.78],foot:[.54,.25,1,1.25],tire:[.62,.27,3,.56]};
export class Tracks{
 constructor(W,C,max){this.C=C;this.max=max;this.n=0;this.i=0;this.keep=0;this.last=new Map();const pq=new THREE.PlaneGeometry(1,1),g=this.geo=new THREE.InstancedBufferGeometry();g.index=pq.index;g.setAttribute('position',pq.attributes.position);
  this.P=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.Q=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.K=new THREE.InstancedBufferAttribute(new Float32Array(max*2),2);g.setAttribute('iP',this.P);g.setAttribute('iQ',this.Q);g.setAttribute('iK',this.K);g.instanceCount=0;
  // iP: place and heading. iQ: length, width, slope along, slope across. iK: shape, depth
  this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:THREE.DoubleSide,
   vertexShader:'attribute vec4 iP,iQ;attribute vec2 iK;varying vec2 v;varying vec3 k;void main(){v=position.xy*2.;vec2 f=vec2(sin(iP.w),-cos(iP.w)),r=vec2(-f.y,f.x);float a=position.y*iQ.x,b=position.x*iQ.y;vec4 m=viewMatrix*vec4(iP.x+f.x*a+r.x*b,iP.y+iQ.z*a+iQ.w*b,iP.z+f.y*a+r.y*b,1.);k=vec3(iK,smoothstep(120.,60.,-m.z));gl_Position=projectionMatrix*m;}',
   fragmentShader:'varying vec2 v;varying vec3 k;void main(){float a;if(k.x<.5){vec2 q=vec2(abs(v.x)-.46,v.y);a=1.-smoothstep(.55,1.,length(vec2(q.x/.46,q.y*(1.+.25*v.y))));}else if(k.x<1.5)a=1.-smoothstep(.62,1.,length(v*vec2(1.+.18*v.y,1.)));else if(k.x<2.5){float s=v.y>-.28?length(vec2(v.x,(v.y-.34)/.66)):length(vec2(v.x*1.25,(v.y+.70)/.32));a=1.-smoothstep(.70,1.,s);a*=.82+.18*step(0.,sin(v.y*24.));}else a=(1.-smoothstep(.72,1.,abs(v.x)))*(.80+.20*step(0.,sin(v.y*15.+abs(v.x)*3.)));a*=k.y*k.z;gl_FragColor=vec4(mix(vec3(1.),vec3(.38,.405,.455),a),1.);}'}));
  this.m.frustumCulled=false;this.m.renderOrder=.55;this.m.visible=false;W.scene.add(this.m)}
 clear(){this.n=this.i=this.keep=0;this.last.clear();this.geo.instanceCount=0}
 put(kind,x,z,h,depth=1){const C=this.C,[l,w,s]=KIND[kind],f=[Math.sin(h),-Math.cos(h)],e=.35,i=this.i,y=C.y(x,z),sa=(C.y(x+f[0]*e,z+f[1]*e)-C.y(x-f[0]*e,z-f[1]*e))/(2*e),sb=(C.y(x-f[1]*e,z+f[0]*e)-C.y(x+f[1]*e,z-f[0]*e))/(2*e);
  this.P.setXYZW(i,x,y+.015,z,h);this.Q.setXYZW(i,l,w,sa,sb);this.K.setXY(i,s,depth);this.i=i+1>=this.max?this.keep:i+1;this.n=Math.max(this.n,i+1);this.geo.instanceCount=this.n;this.dirty=true}
 // something moving: drop a mark every stride, left and right
 go(id,kind,x,z,h,v=1,gauge=.82){const [, ,s,st]=KIND[kind];let q=this.last.get(id);if(!q||Math.hypot(x-q.x,z-q.z)>12){this.last.set(id,{x,z,s:1});return}const L=Math.hypot(x-q.x,z-q.z),run=s===0&&v>5,step=run?Math.min(5,v*.36):kind==='dog'&&v>4?1.5:kind==='foot'&&v>4?2.4:st;if(L<step)return;
  const f=[(x-q.x)/L,(z-q.z)/L],a=Math.atan2(f[0],-f[1]);
  if(kind==='tire')for(const e of[-gauge,gauge])this.put(kind,x-f[1]*e,z+f[0]*e,a,.8);
  else if(run||kind==='dog'&&v>4)for(const[o,b]of[[0,-.10],[.32,.12],[.75,-.16],[.95,.15]])this.put(kind,x-f[0]*o-f[1]*b,z-f[1]*o+f[0]*b,a);
  else{const b=q.s*(kind==='boot'?.12:kind==='foot'?.16:.09);this.put(kind,x-f[1]*b,z+f[0]*b,a)}q.x=x;q.z=z;q.s*=-1}
 // where they have been crossing before daylight
 old(stands,sign,elk,seed){const R=rnd(seed);for(const s of stands)for(let n=[0,2,6][sign[s.id]];n>0;n--){const[[ax,az],[bx,bz]]=s.cross,L=Math.hypot(bx-ax,bz-az),fx=(bx-ax)/L,fz=(bz-az)/L,o=(R()-.5)*26,w=R()*9,back=R()<.3?Math.PI:0;for(let d=-22,k=1;d<L+22;d+=elk?.95:.7,k=-k){const b=o+Math.sin(d*.06+w)*2.2+k*.09,x=ax+fx*d-fz*b,z=az+fz*d+fx*b;{const h=Math.atan2(fx,-fz)+back+Math.cos(d*.06+w)*.13;this.put(elk?'elk':'deer',x,z,h,1);if(k>0||elk)this.put('drag',x-Math.sin(h)*.3,z+Math.cos(h)*.3,h,.5)}}}this.keep=Math.min(this.i,this.max*.6|0)}
 show(v){this.m.visible=v;if(v&&this.dirty){this.dirty=false;this.P.needsUpdate=this.Q.needsUpdate=this.K.needsUpdate=true}}
}
