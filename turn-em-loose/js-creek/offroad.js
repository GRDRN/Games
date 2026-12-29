// The four-wheeler and the side by side, with you on them. The machines are Heavy Timber's, the rider is built with this game's people.
// They load when you pick one, so a truck hunt never waits for them.
import * as THREE from '../lib/three.min.js?v=1';
import {geom,paint} from './pickup.js?v=23';
import {loadSeat,seatParts,wheelHands} from './seat.js?v=23';
import {Person,loadRider,world} from './people.js?v=23';
const KIND={atv:{file:'atv',col:'.045,.085,.038',seat:0,at:[[.64,.318,.475],[-.64,.318,.465]]},sxs:{file:'utv',col:'.30,.24,.14',seat:-.35,at:[[1.05,.335,.675],[-1.05,.335,.665]]},dirt:{file:'bike',col:'.50,.27,.030',seat:0,two:[.378,.93,.4712],at:[[.74,.345,0],[-.74,.33,0]]}},B={value:0},K={};
const light=()=>matchMedia('(pointer:coarse)').matches||innerWidth<800;
export const loadOffroad=k=>KIND[k]?K[k]??=(async()=>{const s=light()?'-m':'',J=await fetch(`assets/${KIND[k].file}${s}.json`).then(r=>{if(!r.ok)throw r.status;return r.json()}),g={};loadRider(k).catch(()=>{});
 for(const n of['body','steer','wheelF','wheelR','bars'])if(J[n])g[n]=geom(J[n]);return{J,g,mat:paint(world(),false,KIND[k].col,1.4),hi:paint(world(),false,KIND[k].col,1.4,1.3)}})().catch(e=>{K[k]=null;throw e}):Promise.resolve();
export function offroadParts(k){const R=KIND[k],body=new THREE.Group(),bars=new THREE.Group(),post=new THREE.Group(),o={mat:{brake:B},body,wheels:R.at.flatMap(([x,y,z],i)=>(R.two?[1]:[-1,1]).map(s=>({at:new THREE.Vector3(x,y,z*s),mesh:new THREE.Group(),i,s}))),steer:a=>{bars.rotation.y=a}};
 // a bike's front wheel hangs in its fork, so it turns with the bars about the same leaning line
 if(R.two){const[x,y,t]=R.two,w=o.wheels[0],f=w.host=new THREE.Group();post.position.set(x,y,0);post.rotation.z=t;f.rotation.z=-t;w.at.sub(post.position).applyAxisAngle(new THREE.Vector3(0,0,1),-t);f.position.copy(w.at);w.at.set(0,0,0);bars.add(f);post.add(bars);body.add(post)}
 // from the seat you see your own hands on the bars instead of the whole rider
 const show=()=>{if(o.me)o.me.root.visible=!!(o.on&&!o.seat&&o.plain);const n=!!(o.on&&o.seat&&o.near);if(o.near)o.near.show(n);if(o.plain&&k!=='sxs')o.plain.visible=!n};
 // the close-up bars, your gloved hands and the gauge, drawn only from the seat
 const close=(n,J)=>loadSeat(world(),light()).then(()=>{if(o.gone)return;o.near=k==='sxs'?wheelHands(bars,J.pivot[3]):seatParts(k==='dirt'?'bike':'atv',bars,J.pivot);o.near.turn(0);show()}).catch(e=>{console.warn('seat',e);if(n&&!o.gone)setTimeout(close,2500,n-1,J)});
 o.gauge=q=>{if(o.near&&o.seat)o.near.gauge(q)};
 const go=n=>loadOffroad(k).then(({J,g,mat,hi})=>{if(o.gone)return;const M=n=>{const m=new THREE.Mesh(g[n],n==='steer'||n==='bars'?hi:mat);m.castShadow=m.receiveShadow=true;m.renderOrder=-.5;m.frustumCulled=false;return m};
  body.add(M('body'));post.position.set(...J.pivot.slice(0,3));post.rotation.z=J.pivot[3];const st=M('steer'),pl=g.bars?M('bars'):st;bars.add(st);if(pl!==st)st.add(pl);o.plain=pl;post.add(bars);body.add(post);close(20,J);
  for(const w of o.wheels){const m=M(w.i?'wheelR':'wheelF');if(w.s<0)m.rotation.y=Math.PI;w.mesh.add(m)}show()
  }).catch(e=>{console.warn('machine',e);if(n&&!o.gone)setTimeout(go,2500,n-1)});go(20);
 // the rider comes with his own pictures, so the machine doesn't wait for him
 const sit=n=>loadRider(k).then(()=>{if(o.gone)return;const me=o.me=new Person('rider-'+k);me.root.position.set(0,0,R.seat);me.root.frustumCulled=false;body.add(me.root);show()}).catch(e=>{console.warn('rider',e);if(n&&!o.gone)setTimeout(sit,2500,n-1)});sit(20);
 o.sit=(dt,a)=>{if(o.near&&o.seat)o.near.turn(a);if(o.me&&o.on)o.me.ride(dt,a)};o.mount=v=>{o.on=v;show()};o.view=v=>{if(o.seat!==v){o.seat=v;show()}};o.drop=()=>{o.gone=1;o.me?.drop()};return o}
