// The four-wheeler and the side by side, with you on them. The machines are Heavy Timber's, the rider is built with this game's people.
// They load when you pick one, so a truck hunt never waits for them.
import * as THREE from '../lib/three.min.js?v=1';
import {geom,paint} from './pickup.js?v=22';
import {Person,loadRider,world} from './people.js?v=22';
const KIND={atv:{file:'atv',col:'.045,.085,.038',seat:0,at:[[.64,.318,.475],[-.64,.318,.465]]},sxs:{file:'utv',col:'.30,.24,.14',seat:-.35,at:[[1.05,.335,.675],[-1.05,.335,.665]]}},B={value:0},K={};
export const loadOffroad=k=>KIND[k]?K[k]??=(async()=>{const s=matchMedia('(pointer:coarse)').matches||innerWidth<800?'-m':'',J=await fetch(`assets/${KIND[k].file}${s}.json`).then(r=>{if(!r.ok)throw r.status;return r.json()}),g={};loadRider(k).catch(()=>{});
 for(const n of['body','steer','wheelF','wheelR'])g[n]=geom(J[n]);return{J,g,mat:paint(world(),false,KIND[k].col,1.4),hi:paint(world(),false,KIND[k].col,1.4,1.3)}})().catch(e=>{K[k]=null;throw e}):Promise.resolve();
export function offroadParts(k){const R=KIND[k],body=new THREE.Group(),bars=new THREE.Group(),post=new THREE.Group(),o={mat:{brake:B},body,wheels:R.at.flatMap(([x,y,z],i)=>[-1,1].map(s=>({at:new THREE.Vector3(x,y,z*s),mesh:new THREE.Group(),i,s}))),steer:a=>{bars.rotation.y=a}};
 const go=n=>loadOffroad(k).then(({J,g,mat,hi})=>{if(o.gone)return;const M=n=>{const m=new THREE.Mesh(g[n],n==='steer'?hi:mat);m.castShadow=m.receiveShadow=true;m.renderOrder=-.5;m.frustumCulled=false;return m};
  body.add(M('body'));post.position.set(...J.pivot.slice(0,3));post.rotation.z=J.pivot[3];bars.add(M('steer'));post.add(bars);body.add(post);
  for(const w of o.wheels){const m=M(w.i?'wheelR':'wheelF');if(w.s<0)m.rotation.y=Math.PI;w.mesh.add(m)}
  }).catch(e=>{console.warn('machine',e);if(n&&!o.gone)setTimeout(go,2500,n-1)});go(20);
 // the rider comes with his own pictures, so the machine doesn't wait for him
 const sit=n=>loadRider(k).then(()=>{if(o.gone)return;const me=o.me=new Person('rider-'+k);me.root.position.set(0,0,R.seat);me.root.frustumCulled=false;me.root.visible=!!o.on;body.add(me.root)}).catch(e=>{console.warn('rider',e);if(n&&!o.gone)setTimeout(sit,2500,n-1)});sit(20);
 o.sit=(dt,a)=>{if(o.me&&o.on)o.me.ride(dt,a)};o.mount=v=>{o.on=v;if(o.me)o.me.root.visible=!!v};o.drop=()=>{o.gone=1;o.me?.drop()};return o}
