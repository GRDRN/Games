// The camera, the light and the woods of one area, as the rest of the game knows them.
import * as THREE from '../lib/three.min.js?v=1';
import {rnd,ss,lerp,clamp} from './util.js?v=26';
import {Stage} from './stage.js?v=26';
import {Glade} from './glade.js?v=26';
import {ground as height} from './terrain.js?v=26';
import {cover} from './valley.js?v=26';
export {rnd,height,cover};
const V3=THREE.Vector3;
// sun, sky light, haze [thin air, low mist, wall at the back], haze color and its glow towards the sun
export const WX={
 clear:{lift:.62,name:'Clear and frosty',sky:'sky',snow:0,nose:.95,sun:[6.6,5.28,3.5],hemi:1.5,top:[.60,.74,.86],fog:[.0008,.0042,.0056],air:[.165,.215,.225],glow:[.56,.45,.31],tint:[1,1,1]},
 mist:{lift:.30,name:'Ground fog',sky:'sky',snow:0,nose:1.2,sun:[4.0,3.35,2.45],hemi:1.55,top:[.66,.75,.82],fog:[.0022,.0135,.0072],air:[.27,.315,.32],glow:[.60,.52,.41],tint:[.95,1,1.02]},
 grey:{lift:.10,name:'Overcast and damp',sky:'grey',snow:0,nose:1.1,sun:[1.0,.98,.95],hemi:2.5,top:[.78,.84,.90],fog:[.0014,.0050,.0062],air:[.27,.30,.31],glow:[.30,.32,.325],tint:[.85,.88,.92]},
 dry:{lift:.62,name:'Warm and dry',sky:'sky',snow:0,nose:.75,sun:[7.0,5.8,4.15],hemi:1.35,top:[.60,.74,.88],fog:[.0008,.0030,.0056],air:[.19,.235,.25],glow:[.60,.49,.35],tint:[1,1,1]}};
// ?lift=0 on the address shows the shade as it was before
const LIFT=!/[?&]lift=0/.test(location.search);
export const TRUNK=[.34,.30,.24,.42,.26,.27,.8,.3];
export const mesh=n=>fetch(`assets/${n}-mesh.json`).then(r=>r.json()).then(j=>Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0)).buffer);
export class World extends Stage{
 constructor(canvas,q){super(canvas,q);this.canvas=canvas;this.cam.rotation.order='YXZ';this.cam.fov=46;this.group=new THREE.Group();this.scene.add(this.group);this.glade=new Glade(this,q);this.lite=o=>this.glade.mirror(o);this.shadowAt=this.shAt;this.uEye={value:new V3()};this.wx=WX.clear;this.expoK=1;this.sfp=new V3();this.sfr=9;this.mv=null;this.photo=0;this.hz=0;
  const F=this.u.uFog.value;this.u.uMistY={get value(){return F.z},set value(v){F.z+=(v-F.z)*(Math.abs(v-F.z)>6?1:.04)}}}
 async load(tick){this.sky(null,0,.5);await this.glade.load(tick);const T=this.T=this.glade.T;[T.walnut,T.grey]=await Promise.all([this.tex('assets/walnut.webp',{rep:1}),this.tex('assets/skygrey.webp',{mir:1})]);tick();this.mSky.uniforms.t.value=T.sky;this.surround(this.q.cube);let t=performance.now();for(const _ of this.glade.build())if(performance.now()-t>40){await new Promise(r=>setTimeout(r));t=performance.now()}this.falling();tick()}
 // a still view: something set down in the woods with a clearing made for it
 setFocus(x,z,yaw,arc=110,clear=null){this.group.clear();this.group.visible=true;this.photo=1;this.glade.hole=clear?(t,small)=>{const d=Math.hypot(t.x-x,t.z-z);return small?d<8:clear(t,d,0)}:null;this.now=1;this.mv=null;this.extra?.(x,z,this.group,()=>{},1);this.u.uFog.value.z=height(x,z)-1}
 live(){this.photo=0;this.glade.hole=null;this.now=1}
 setWeather(key,yaw){const w=this.wx=WX[key]||WX.clear;this.wxKey=key;this.sunYaw=yaw;const m=this.mSky.uniforms;m.t.value=this.T[w.sky];m.uYaw.value=yaw;m.uTint.value.setRGB(...w.tint);this.u.uSnow.value=0;this.setTime(0,true)}
 setTime(t,force){const w=this.wx,U=this.u,el=this.lowSun?this.lowSun+.12:.44+.18*t,c=U.uSunC.value.setRGB(...w.sun);U.uSun.value.set(Math.sin(this.sunYaw)*Math.cos(el),Math.sin(el),-Math.cos(this.sunYaw)*Math.cos(el));if(this.lowSun)c.multiply(new THREE.Color(1.02,.90,.76));this.sun.color.copy(c);U.uFogC.value.setRGB(...w.air);U.uFogS.value.setRGB(...w.glow);this.hemi.color.setRGB(...w.top);this.hemi.groundColor.setRGB(.20,.155,.10);this.hemi.intensity=w.hemi;U.uLift.value=LIFT?w.lift:0;U.uSkyL.value.setRGB(...w.top).multiplyScalar(LIFT?w.hemi:0);this.haze(this.hz);if(force){this.shAt.set(1e9,0,0);this.now=1}}
 haze(k){this.hz=k;const f=this.wx.fog,F=this.u.uFog.value;F.x=f[0];F.y=f[1]*(1+k*.5);F.w=f[2]}
 // what the shadows are drawn around, and how big it is
 shadowFocus(p,r){this.sfp.copy(p);this.sfr=r}
 // who is standing close enough to need a soft dark under them: the nearest eight. L: things with x, z, h (heading) and a length
 feet(L){const c=this.cam.position,F=this.u.uFeet.value,A=this._ft??=[];A.length=0;if(LIFT)for(const o of L){const d=(o.x-c.x)**2+(o.z-c.z)**2;if(d<1600)A.push([d,o])}A.sort((a,b)=>a[0]-b[0]);const n=this.u.uFeetN.value=Math.min(8,A.length);for(let i=0;i<n;i++){const o=A[i][1],l=o.len;F[i].set(o.x,o.z,Math.sin(o.h)/l,-Math.cos(o.h)/l)}}
 // leaves coming down through the light
 falling(){const n=this.q.phone?34:60,h=new THREE.PlaneGeometry(1,1),I=this.fall=new THREE.InstancedMesh(h,this.atm(new THREE.MeshLambertMaterial({map:this.T.plants,alphaTest:.5,side:THREE.DoubleSide}),{key:'dr',vh:'attribute vec4 iR;',v:'vMapUv=iR.xy+uv*iR.zw;'}),n),r=new Float32Array(n*4);for(let i=0;i<n;i++)r.set(this.glade.AT['leaf'+i%8].r,i*4);h.setAttribute('iR',new THREE.InstancedBufferAttribute(r,4));I.frustumCulled=false;this.scene.add(I);this.fl=[...Array(n)].map(()=>({x:1e9,y:0,z:0,a:Math.random()*6,s:.05+Math.random()*.05,w:.6+Math.random()}))}
 drift(dt){const I=this.fall,O=this._o??=new THREE.Object3D(),c=this.cam.position;if(!I)return;I.visible=!this.photo&&this.cam.fov>30;if(!I.visible)return;this.fl.forEach((f,i)=>{if(f.y<(f.g??1e9)||Math.hypot(f.x-c.x,f.z-c.z)>26){const a=Math.random()*6.28,d=3+Math.random()*20;f.x=c.x+Math.cos(a)*d;f.z=c.z+Math.sin(a)*d;f.g=height(f.x,f.z);f.y=f.g+(f.b?9:0)+Math.random()*(f.b?5:12);f.b=1}f.a+=dt*2.2*f.w;f.y-=dt*(.75+.35*Math.sin(f.a*1.3));f.x+=dt*(.5+.9*Math.sin(f.a));f.z+=dt*(.2+.8*Math.cos(f.a*.8));O.position.set(f.x,f.y,f.z);O.rotation.set(f.a,f.a*.7,Math.sin(f.a)*1.2);O.scale.setScalar(f.s);O.updateMatrix();I.setMatrixAt(i,O.matrix)});I.instanceMatrix.needsUpdate=true}
 render(dt){const c=this.cam,p=c.position,G=this.glade,Q=this.q,d=c.getWorldDirection(this._d??=new V3()),l=Math.hypot(d.x,d.z)||1,fx=d.x/l,fz=d.z/l,now=this.now,scope=this.mFinal.uniforms.scope.value>.5;c.updateMatrixWorld(true);this.now=0;const k=clamp(.42/Math.tan(c.fov*Math.PI/360),1,Q.phone?2.6:3.4);
  G.around(p.x,p.z,now?1e9:Q.phone?3:5,fx,fz,k);G.pick(c,now);this.drift(dt);
  const far=Math.hypot(this.sfp.x-p.x,this.sfp.z-p.z),at=this.sfp,again=this.sunAt(at,now);G.sunOn=this.photo&&this.sfr<8;if(again)G.round(at,scope||far>50?at:p);
  const m=this.mv;if(m)this.aim(this.sun2,m.p,m.r,Q.shadow2,Math.max(30,m.r*2));else this.aim(this.sun2,at,this.photo?this.sfr:scope?14:20,Q.shadow2,40);
  // the picture paint and water reflect: kept fresh from a machine, taken now and then on foot
  const e=this._e??=new V3();if(m)e.set(m.p.x,m.p.y+1.4,m.p.z);else if(this.photo)e.set(at.x,at.y+1.3,at.z);else e.copy(p);
  if(now){this.fill(e,at);this.cubeAt=e.clone()}else if(m||this.face||this.mixT<1||this.cubeAt.distanceTo(e)>7){if(!this.face&&!m)this.cubeAt.copy(e);this.capture(e,dt,again,m?Q.phone?2:1:Q.phone?4:2)}else if(again)this.shadowOnly(e);
  const F=this.mFinal.uniforms;F.expo.value=1.95*(this.expoK||1);F.dof.value=this.photo?1:0;super.render(dt)}
 // a small picture of the view, for trophies and faces
 snap(w,h,night){const rt=new THREE.WebGLRenderTarget(w,h),F=this.mFinal.uniforms,a=this.cam.aspect,as=F.asp.value,sc=F.scope.value,ph=this.photo;this.cam.aspect=w/h;this.cam.updateProjectionMatrix();F.asp.value=w/h;F.scope.value=0;F.night.value=night?1:0;this.now=1;this.outRT=rt;this.render(0);this.outRT=null;F.night.value=0;F.scope.value=sc;F.asp.value=as;this.cam.aspect=a;this.cam.updateProjectionMatrix();this.now=1;
  const b=new Uint8Array(w*h*4);this.r.readRenderTargetPixels(rt,0,0,w,h,b);rt.dispose();const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(b.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);x.putImageData(im,0,0);return c.toDataURL('image/jpeg',.82)}
}
