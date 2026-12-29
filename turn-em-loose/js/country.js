// What stands on the ground besides the woods, and the questions the rest of the game asks about it: how high, what is solid, what just got run over.
import * as THREE from '../lib/three.min.js?v=1';
import {rnd,PENS} from './block.js?v=25';
import {boxes} from './props.js?v=25';
export const BRIDGE=null,onBridge=()=>null;
export class Country{
 constructor(W,q){this.W=W;this.G=W.glade;this.g=new THREE.Group();this.g.visible=false;W.scene.add(this.g);this.pens=new THREE.Group();W.scene.add(this.pens);this.cells=this.G.solid;this.ready=true;const u=W.u;this.uTr=u.uTruck;this.uTs=u.uTs;this.uMe={value:new THREE.Vector4()};for(const p of PENS)this.pen(p)}
 // a different area has its own pens
 move(){this.pens.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map){o.material.map.dispose();o.material.dispose()}}});this.pens.clear();for(const p of PENS)this.pen(p)}
 work(){return true}
 show(v){this.g.visible=v;this.W.group.visible=!v;if(v)this.W.live()}
 around(x,z,all){if(all)this.W.now=1}
 sod(){}
 y(x,z){return this.G.y(x,z)}
 close(x,z,r){return this.G.close(x,z,r)}
 flatten(t){this.G.flatten(t)}
 set(o){o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.layers.enable(1)}});this.pens.add(o)}
 // where the club keeps its dogs: a row of wire runs under a tin roof with a barrel house in each, or the old dog wagon
 pen([name,x,z,a]){const L=[],R=rnd(x*7+z|0),wood=[.20,.155,.11,.92,0,0],pipe=[.40,.42,.43,.45,.7,0],tin=[.44,.45,.45,.42,.55,0],rust=[.30,.16,.09,.8,.2,0],blue=[.10,.21,.38,.6,0,0],dark=[.03,.03,.03,.9,0,0],y=this.y(x,z),A=Math.sin(-a),B=Math.cos(-a),solid=[],put=(u,v,r)=>solid.push([x+u*B+v*A,z-u*A+v*B,r]);
  if(/wagon/.test(name)){for(const s of[-1,1]){L.push([[0,.62,s*.95],[4.9,.16,.12],rust]);for(const u of[-.7,.45])for(let k=0;k<6;k++){const t=k*Math.PI/12,q=.40;L.push([[u,.42,s*1.12],[q*2*Math.cos(t-.785)*.98,q*2*Math.abs(Math.sin(t-.785))+.16,.2],dark])}}
   L.push([[0,.72,0],[5,.07,2.1],wood],[[3.2,.6,0],[1.6,.12,.12],rust],[[3.9,.33,0],[.1,.62,.1],rust]);
   for(let i=0;i<4;i++)for(const s of[-1,1]){const u=-1.8+i*1.2;L.push([[u,1.16,s*.5],[1.12,.8,.96],[.50,.50,.48,.5,.5,0]],[[u,1.16,s*.985],[.62,.56,.03],[.16,.17,.17,.6,.3,0]]);for(let k=-2;k<3;k++)L.push([[u+k*.11,1.16,s*1.01],[.02,.5,.02],pipe])}
   L.push([[0,1.62,0],[5.1,.05,2.3],tin]);for(const u of[-1.6,0,1.6])put(u,0,1.25)}
  else{const n=5,w=2.5,d=4.2,W2=n*w/2;for(let i=0;i<=n;i++){const u=-W2+i*w;for(const v of[-d/2,0,d/2])L.push([[u,1,v],[.06,2.1,.06],pipe]);for(const h of[.08,1,1.98])L.push([[u,h,0],[.04,.04,d],pipe]);for(let k=1;k<14;k++)L.push([[u,1,-d/2+k*d/14],[.012,1.9,.012],pipe])}
   for(const v of[-d/2,d/2]){for(const h of[.08,.7,1.35,1.98])L.push([[0,h,v],[n*w,.035,.035],pipe]);for(let k=1;k<n*8;k++)L.push([[-W2+k*w/8,1,v],[.012,1.9,.012],pipe])}
   for(let i=0;i<n;i++){const u=-W2+(i+.5)*w;L.push([[u,.42,1.1],[.92,.62,.62],blue],[[u,.42,1.1],[.72,.82,.64],blue],[[u,.42,1.1],[.94,.36,.84],blue],[[u,.42,.67],[.34,.38,.02],dark],[[u-.7,.14,-1.4],[.34,.2,.34],[.36,.37,.37,.4,.6,0]])}
   for(let k=0;k<n*w/.4;k++)L.push([[-W2-.2+k*.4,2.42+(k%2)*.025,.7],[.4,.03,3.2],R()<.12?rust:tin]);for(const u of[-W2,0,W2])for(const v of[-.7,2.1])L.push([[u,1.2,v],[.1,2.4,.1],wood]);for(let u=-W2+.6;u<W2;u+=1.2)for(const v of[-1.6,-.6,.4,1.4])put(u,v,.6)
   // the sign out front
   }
  const g=boxes(L);g.position.set(x,y,z);g.rotation.y=-a;this.set(g);
  const cv=document.createElement('canvas');cv.width=512;cv.height=160;const q=cv.getContext('2d');q.fillStyle='#d9cda8';q.fillRect(0,0,512,160);for(let i=0;i<60;i++){q.fillStyle=`rgba(90,70,40,${R()*.12})`;q.fillRect(0,R()*160,512,1+R()*2)}q.fillStyle='#2b3a24';q.font='700 58px "Zilla Slab",serif';q.textAlign='center';q.fillText(name,256,72);q.font='600 34px "Barlow Condensed",sans-serif';q.fillText('Peaceful Valley Hunting Club',256,126);
  const T=new THREE.CanvasTexture(cv);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;const s=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.69),new THREE.MeshStandardMaterial({map:T,roughness:.9,fog:false})),sg=boxes([[[0,1.5,.05],[2.3,.78,.05],wood],[[-1,.9,.09],[.1,1.9,.1],wood],[[1,.9,.09],[.1,1.9,.1],wood]]);s.position.set(0,1.5,.02);s.rotation.y=Math.PI;const m=new THREE.Group();m.add(sg,s);const X=x+7.6*B-4.6*A,Z=z-7.6*A-4.6*B;m.position.set(X,this.y(X,Z),Z);m.rotation.y=-a;this.set(m);put(7.6,-4.6,.5);
  for(const[X,Z,r]of solid){const k=Math.floor(X/8)+','+Math.floor(Z/8);(this.cells.get(k)||this.cells.set(k,[]).get(k)).push({x:X,z:Z,r,small:false,pole:1})}}
}
