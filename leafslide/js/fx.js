// Smoke, dirt, sparks, leaves, rain, skid marks and light on the road.
import * as THREE from 'three';
import { rng, fbm, patch } from './util.js';
import { fade } from './plants.js';
import { shine } from './shine.js';
const R=rng(99);
class Puffs{                                     // soft round billboards
  constructor(scene,n,add){this.n=n;this.k=0;this.L=Array.from({length:n},()=>({a:0,life:0}));
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
    this.A=new Float32Array(n*4);this.B=new Float32Array(n*4);this.C=new Float32Array(n*3);const I=(a,s)=>{const b=new THREE.InstancedBufferAttribute(a,s);b.setUsage(THREE.DynamicDrawUsage);return b;};
    g.setAttribute('a',I(this.A,4));g.setAttribute('b',I(this.B,4));g.setAttribute('c',I(this.C,3));this.g=g;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{n:{value:add?null:Puffs.tex()},uCar:fade.car,uRes:fade.res,on:shine.on},
      vertexShader:'attribute vec4 a,b;attribute vec3 c;varying vec2 u,w;varying vec4 k;void main(){u=position.xy;vec4 p=viewMatrix*vec4(a.xyz,1.);float s=sin(b.y),o=cos(b.y);p.xy+=mat2(o,s,-s,o)*position.xy*a.w;p.z+=a.w*.35;k=vec4(c,b.x);w=b.zw;gl_Position=projectionMatrix*p;}',
      fragmentShader:add?'varying vec2 u,w;varying vec4 k;void main(){float r=length(u);gl_FragColor=vec4(k.rgb*pow(max(0.,1.-r),2.2)*k.a,1.);}'
        :'uniform sampler2D n;uniform vec3 uCar;uniform vec2 uRes;uniform float on;varying vec2 u,w;varying vec4 k;void main(){float r=length(u);if(r>1.)discard;float t=texture2D(n,u*.16+w).r;float d=smoothstep(1.,.15,r+(t-.5)*1.25);vec3 c=k.rgb*(.72+.5*t+.12*u.y);gl_FragColor=vec4(c,d*k.a*(1.-r*r)*1.25);if(on>.5){vec2 q=gl_FragCoord.xy/uRes-uCar.xy;q.x*=uRes.x/uRes.y;gl_FragColor.a*=mix(.22,1.,smoothstep(1.4,4.6,length(q)*uCar.z*.5735));}}'});
    this.mesh=new THREE.Mesh(g,m);this.mesh.frustumCulled=false;this.mesh.renderOrder=add?9:8;scene.add(this.mesh);}
  static tex(){return this.T||(this.T=(()=>{const n=128,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=255*Math.min(1,Math.max(0,fbm(x/n*6,y/n*6,4,6)*1.5-.25));d.set([v,v,v,255],(y*n+x)*4);}const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;})());}
  add(o){this.L[this.k]=Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,s:1,g:0,a:1,t:0,life:1,r:R()*6,vr:(R()-.5)*.9,c:[1,1,1],u:R(),v:R(),drag:1.4},o);this.k=(this.k+1)%this.n;}
  step(dt){let n=0;for(const p of this.L){if(p.life<=0)continue;p.t+=dt;const q=p.t/p.life;if(q>=1){p.life=0;continue;}const e=Math.exp(-p.drag*dt);p.vx*=e;p.vy*=e;p.vz*=e;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.vr*dt;p.s+=p.g*dt*(1-q*.6);
      const a=p.a*Math.min(1,p.t*14)*(1-q)**1.35;this.A.set([p.x,p.y,p.z,p.s],n*4);this.B.set([a,p.r,p.u,p.v],n*4);this.C.set(p.c,n*3);n++;}
    this.g.instanceCount=n;for(const k of['a','b','c'])this.g.attributes[k].needsUpdate=true;}
}
class Bits{                                      // small tumbling pieces: clods, leaves, sparks
  constructor(scene,n){this.n=n;this.k=0;this.L=Array.from({length:n},()=>({life:0}));const g=new THREE.TetrahedronGeometry(.5);g.scale(1,.35,.7);
    this.m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({roughness:.8,flatShading:true}),n);this.m.frustumCulled=false;this.m.castShadow=false;this.m.setColorAt(0,new THREE.Color(1,1,1));scene.add(this.m);this.O=new THREE.Object3D();this.col=new THREE.Color();}
  add(o){this.L[this.k]=Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,s:.2,t:0,life:1.2,rx:R()*6,ry:R()*6,w:(R()-.5)*18,g:16,drag:.2,c:0x442a18,floor:-99},o);this.k=(this.k+1)%this.n;}
  step(dt){let n=0;const O=this.O;for(const p of this.L){if(p.life<=0)continue;p.t+=dt;if(p.t>p.life){p.life=0;continue;}p.vy-=p.g*dt;const e=Math.exp(-p.drag*dt);p.vx*=e;p.vz*=e;if(p.drag>1)p.vy*=e;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<p.floor){p.y=p.floor;p.vy*=-.25;p.vx*=.5;p.vz*=.5;p.w*=.3;}p.rx+=p.w*dt;p.ry+=p.w*.7*dt;
      O.position.set(p.x,p.y,p.z);O.rotation.set(p.rx,p.ry,0);O.scale.setScalar(p.s*Math.min(1,(p.life-p.t)*4));O.updateMatrix();this.m.setMatrixAt(n,O.matrix);this.m.setColorAt(n,this.col.set(p.c));n++;}
    this.m.count=n;this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true;}
}
class Skids{                                     // ribbons of rubber, oldest overwritten first
  constructor(scene,n,op){this.n=n;this.k=0;this.used=0;const g=this.g=new THREE.BufferGeometry();this.P=new Float32Array(n*12);this.C=new Float32Array(n*16);this.U=new Float32Array(n*8);const I=new Uint32Array(n*6);for(let i=0;i<n;i++)I.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);
    const A=(a,s)=>{const b=new THREE.BufferAttribute(a,s);b.setUsage(THREE.DynamicDrawUsage);return b;};g.setAttribute('position',A(this.P,3));g.setAttribute('col',A(this.C,4));g.setAttribute('uv',A(this.U,2));g.setIndex(new THREE.BufferAttribute(I,1));
    this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:THREE.DoubleSide,uniforms:{n:{value:Puffs.tex()}},vertexShader:'attribute vec4 col;varying vec4 c;varying vec2 u;void main(){c=col;u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D n;varying vec4 c;varying vec2 u;void main(){float e=smoothstep(0.,.25,u.x)*smoothstep(1.,.75,u.x);float t=texture2D(n,vec2(u.x*.12,u.y*.07)).r;gl_FragColor=vec4(c.rgb,c.a*e*(.55+.6*t));}'}));
    this.m.frustumCulled=false;this.m.renderOrder=2;scene.add(this.m);}
  quad(a,b,w,al0,al1,c){const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2,i=this.k,A=a.n||[nx,nz];b.n=[nx,nz];this.k=(this.k+1)%this.n;this.used=Math.max(this.used,i+1);
    this.P.set([a[0]+A[0],a[1],a[2]+A[1],a[0]-A[0],a[1],a[2]-A[1],b[0]+nx,b[1],b[2]+nz,b[0]-nx,b[1],b[2]-nz],i*12);this.C.set([...c,al0,...c,al0,...c,al1,...c,al1],i*16);const v=a.v||0;b.v=v+l;this.U.set([0,v,1,v,0,b.v,1,b.v],i*8);
    this.lo=Math.min(this.lo??i,i);this.hi=Math.max(this.hi??i,i);}
  flush(){if(this.lo===undefined)return;const g=this.g;for(const[k,s]of[['position',12],['col',16],['uv',8]]){const a=g.attributes[k];a.clearUpdateRanges();a.addUpdateRange(this.lo*s,(this.hi-this.lo+1)*s);a.needsUpdate=true;}g.setDrawRange(0,this.used*6);this.lo=this.hi=undefined;}
}
export class FX{
  constructor(scene,W,q){this.W=W;this.q=q;const th=this.th=W.th;this.smoke=new Puffs(scene,q.smoke);this.glow=new Puffs(scene,160,true);this.bits=new Bits(scene,260);
    this.old=new Skids(scene,3200);this.skid=new Skids(scene,q.skids);this.trail=new Map();
    for(const s of W.oldSkids)for(const o of[-.78,.78]){let p=null;for(let k=0;k<=s.len;k+=1.2){const l=s.l0+o+s.drift*k*(1+k*.02);const c=W.at(s.i+k,Math.max(-5.6,Math.min(5.6,l)),.025);if(p)this.old.quad(p,c,.34,s.a*Math.sin(Math.PI*Math.max(0,k-1.2)/s.len),s.a*Math.sin(Math.PI*k/s.len),[.012,.012,.014]);p=c;}}
    this.old.flush();this.ambient(scene);
    // pool of headlight glow on the wet road
    this.beam=[];const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d'),im=g.createImageData(128,256);for(let y=0;y<256;y++)for(let x=0;x<128;x++){const v=1-y/255,h=Math.abs(x-63.5)/63.5,w=.28+.7*v,a=Math.max(0,1-(h/w)**2)**1.5*Math.min(1,v*9)*(1-v)**1.5;im.data.set([255,226,170,255*a],(y*128+x)*4);}g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);
    this.beamMat=new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:th.beam,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});this.beamGeo=new THREE.PlaneGeometry(5,9).rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,.06,6.2);
  }
  addBeam(root){const b=new THREE.Mesh(this.beamGeo,this.beamMat);b.renderOrder=3;root.add(b);root.userData.beam=b;}
  ambient(scene){                                // drifting leaves and light rain that follow the camera
    const n=this.q.leaves,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,.45,.12,.28,1,0,0,.45,.12,-.28],3));g.setIndex([0,1,2,0,2,3]);const s=[],c=[],C=this.th.leaves.map(x=>new THREE.Color(x));for(let i=0;i<n;i++){s.push(R(),R(),R(),R());const k=C[Math.floor(R()*4)];c.push(k.r,k.g,k.b);}
    g.setAttribute('s',new THREE.InstancedBufferAttribute(new Float32Array(s),4));g.setAttribute('c',new THREE.InstancedBufferAttribute(new Float32Array(c),3));g.instanceCount=n;
    this.au={t:{value:0},o:{value:new THREE.Vector3()},rain:{value:1}};
    const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:this.au,vertexShader:`attribute vec4 s;attribute vec3 c;uniform float t;uniform vec3 o;varying vec3 k;void main(){vec3 B=vec3(90.,16.,80.);vec3 p=s.xyz*B+vec3(t*(2.+s.w*3.),-t*(.9+s.w*.9),t*(1.+s.x*1.5));p.x+=sin(t*1.4+s.w*40.)*1.2;p=mod(p-o+B*.5,B)+o-B*.5;p.y+=3.;float a=t*(1.5+s.w*3.)+s.x*20.,b=t*2.1+s.y*20.;vec3 q=position*(.24+.2*s.w);q.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.yz;q.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.xz;k=c*(.55+.35*sin(a));vec4 v=viewMatrix*vec4(p+q,1.);if(v.z>-7.)v.xyz=vec3(0.,0.,9.);gl_Position=projectionMatrix*v;}`,fragmentShader:'varying vec3 k;void main(){gl_FragColor=vec4(k,1.);}'});
    const L=new THREE.Mesh(g,m);L.frustumCulled=false;scene.add(L);
    const fall=this.th.rain,snow=fall==='snow',rn=fall?this.q.rain*(snow?3:1):0,rg=new THREE.InstancedBufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));rg.setIndex([0,1,2,0,2,3]);rg.setAttribute('s',new THREE.InstancedBufferAttribute(new Float32Array(rn*3).map(()=>R()),3));rg.instanceCount=rn;
    this.rain=new THREE.Mesh(rg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:this.au,vertexShader:`attribute vec3 s;uniform float t;uniform vec3 o;varying float a;varying vec2 f;void main(){f=position.xy*2.-vec2(0.,1.);vec3 B=vec3(80.,34.,70.);vec3 p=s*B;p.y-=t*${snow?'4.2':'38.'};p.x-=t*3.;${snow?'p.x+=sin(t*1.1+s.x*50.)*1.1;':''}p=mod(p-o+B*.5,B)+o-B*.5;p.y+=9.;vec4 v=viewMatrix*vec4(p${snow?'':'+vec3(.13,1.5,0.)*position.y'},1.);v.xy+=${snow?'(position.xy-vec2(0.,.5))*(.10+.13*s.z)':'vec2(position.x*.035,0.)'};a=position.y;gl_Position=projectionMatrix*v;}`,fragmentShader:'varying float a;varying vec2 f;void main(){gl_FragColor=vec4(.85,.9,.92,.20*a);}'.replace(snow?'vec4(.85,.9,.92,.20*a)':'~','vec4(1.,1.,1.,.85*smoothstep(1.,.2,length(f)))')}));this.rain.frustumCulled=false;this.rain.renderOrder=10;scene.add(this.rain);
  }
  car(c,root,dt,mine){                           // everything one car throws off this frame
    const u=root.userData,sp=u.spec,sh=Math.sin(c.h),ch=Math.cos(c.h),dirt=c.p.dirt>.5,ground=c.air===0,sl=Math.abs(c.beta);
    const slip=ground?Math.min(1,Math.max(0,(sl-.1)*2.6))*Math.min(1,c.speed/11):0,launch=ground&&c.in.gas>.5&&c.speed<9&&c.speed>.4?.5:0,lock=ground&&c.in.brake>.5&&c.speed>9?.4:0,amt=Math.max(slip,launch,lock);
    let t=this.trail.get(c);if(!t)this.trail.set(c,t={w:[null,null,null,null],acc:0});
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([x,z],k)=>{const lx=x*sp.track,lz=z>0?sp.wf:sp.wr,wx=c.x+ch*lx+sh*lz,wz=c.z-sh*lx+ch*lz,a=ground?(dirt?Math.min(.75,.28+amt*.6)*(c.speed>3?1:0):(z<0?amt:amt*.5)*.85):0,p=t.w[k];
      if(a<.05){t.w[k]=null;return;}const y=c.y+.03+(c.p.slope||0)*lz*(sh*c.p.tx+ch*c.p.tz),q=[wx,y,wz];q.a=a;if(!p){t.w[k]=q;return;}const d=Math.hypot(q[0]-p[0],q[2]-p[2]);if(d>3){t.w[k]=q;return;}if(d>.45){this.skid.quad(p,q,dirt?.36:.3,p.a,a,dirt?this.th.rut:[.010,.010,.012]);t.w[k]=q;}});
    // tire smoke, or brown dust on the dirt
    t.acc+=dt*(amt>.12?(dirt?26:42)*amt*(mine?1:.6):dirt&&c.speed>8&&ground?9:0)*this.q.smokeRate;
    while(t.acc>1){t.acc--;const x=R()<.5?-1:1,b=sp.wr,ox=c.x+ch*x*sp.track+sh*b-c.vx*R()*dt,oz=c.z-sh*x*sp.track+ch*b-c.vz*R()*dt,k=.8+.4*R();
      if(dirt){this.smoke.add({x:ox,y:c.y+.35,z:oz,vx:c.vx*.12+(R()-.5)*2,vy:.8+R(),vz:c.vz*.12+(R()-.5)*2,s:.5,g:1.9,a:this.th.dustA,life:1+R()*.7,c:this.th.dust.map(v=>v*k)});
        if(R()<.75)this.bits.add({x:ox,y:c.y+.2,z:oz,vx:-c.vx*.16+(R()-.5)*7,vy:3+R()*5,vz:-c.vz*.16+(R()-.5)*7,s:.12+R()*.3,c:this.th.clods[R()<.5?0:1],floor:c.y+.06,life:1.6+R()});}
      else this.smoke.add({x:ox,y:c.y+.34,z:oz,vx:c.vx*.10+(R()-.5)*1.3,vy:.5+R()*.7,vz:c.vz*.10+(R()-.5)*1.3,s:.42+.2*R(),g:1.35+amt*.75,a:(.30+.26*amt)*(mine?1:.75),life:1.5+R()*1.3,c:[.80*k,.81*k,.83*k]});}
    // spray and leaves lifted by speed on the wet road
    if(ground&&!dirt&&c.speed>17&&R()<dt*16*this.q.smokeRate){const x=R()<.5?-1:1;this.smoke.add({x:c.x+ch*x*.7-sh*1.7,y:c.y+.2,z:c.z-sh*x*.7-ch*1.7,vx:c.vx*.35,vy:1.1,vz:c.vz*.35,s:.3,g:1.6,a:.13,life:.6,c:[.78,.82,.84]});}
    if(ground&&!dirt&&c.speed>13&&R()<dt*(mine?7:3)){const C=this.th.kick;this.bits.add({x:c.x-sh*2+(R()-.5)*1.6,y:c.y+.15,z:c.z-ch*2+(R()-.5)*1.6,vx:c.vx*.35+(R()-.5)*5,vy:2.5+R()*3,vz:c.vz*.35+(R()-.5)*5,g:4,drag:1.6,s:.2+R()*.14,c:C[Math.floor(R()*C.length)],life:2+R(),floor:c.y+.03});}
    if(c.boosting)for(const x of[-.36,.36]){const px=c.x+ch*x-sh*2.15,pz=c.z-sh*x-ch*2.15;this.glow.add({x:px,y:c.y+.32,z:pz,vx:c.vx*.72,vy:.2,vz:c.vz*.72,s:.55,g:-.9,a:1,life:.13,drag:0,c:R()<.5?[1.2,2.4,5]:[3.4,2.2,1.4]});}
    if(c.hit>2.5&&!dirt){const n=Math.min(16,c.hit*1.6),s=c.wall||1,wx=c.x-c.p.tz*s*1.05,wz=c.z+c.p.tx*s*1.05;for(let k=0;k<n;k++)this.glow.add({x:wx,y:c.y+.4,z:wz,vx:c.vx*(.3+R()*.6)+(R()-.5)*7,vy:1+R()*5,vz:c.vz*(.3+R()*.6)+(R()-.5)*7,s:.16,g:0,a:1,life:.25+R()*.3,drag:.6,c:[5,2.6,.7]});}
    if(c.landed>2)for(let k=0;k<14;k++){const a=k/14*6.28+R()*.6,e=2.5+R()*4;this.smoke.add({x:c.x+Math.cos(a),y:c.y+.2,z:c.z+Math.sin(a),vx:Math.cos(a)*e+c.vx*.25,vy:.7,vz:Math.sin(a)*e+c.vz*.25,s:.5,g:1.8,a:.28,life:.8,c:dirt?this.th.dust:[.7,.71,.72]});}
  }
  step(dt,t,cam){this.smoke.step(dt);this.glow.step(dt);this.bits.step(dt);this.skid.flush();this.au.t.value=t;this.au.o.value.copy(cam);}
  clear(){this.trail.clear();for(const p of[this.smoke,this.glow,this.bits])for(const q of p.L)q.life=0;}
}
