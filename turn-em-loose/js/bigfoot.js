// Bigfoot: one sculpted body under a coat of long hair cards. He walks with his knees bent and never bobs, and he looks back once.
import * as THREE from '../lib/three.min.js?v=1';
import {rnd,ss,lerp,clamp} from './block.js?v=16';
let geo,hair,tuft,rig,W;const V3=THREE.Vector3,W2=x=>Math.atan2(Math.sin(x),Math.cos(x));
export async function loadBigfoot(world){if(geo)return;W=world;rig=await fetch('assets/bigfoot.json').then(r=>r.json());const b=Uint8Array.from(atob(rig.b64),c=>c.charCodeAt(0)).buffer,n=rig.n;let o=0;const take=(A,k)=>{const a=new A(b.slice(o,o+k*A.BYTES_PER_ELEMENT));o+=k*A.BYTES_PER_ELEMENT;return a};
 const B=(a,k,m)=>new THREE.BufferAttribute(a,k,m),P=take(Float32Array,n*3),N=take(Int8Array,n*4),si=take(Uint8Array,n*4),sw=take(Uint8Array,n*4),A=take(Uint8Array,n*4),I=take(Uint32Array,rig.t*3),g=new THREE.BufferGeometry();
 g.setAttribute('position',B(P,3));g.setAttribute('normal',B(N,4,true));g.setAttribute('skinIndex',B(si,4));g.setAttribute('skinWeight',B(sw,4,true));g.setAttribute('aP',B(A,4));g.setIndex(B(I,1));g.boundingSphere=new THREE.Sphere(new V3(0,1.2,0),1.8);tuftTex();hair=cards(P,N,si,sw,A,I,innerWidth<800||matchMedia('(pointer:coarse)').matches?12000:20000);geo=g;rig.b64=null}
// matted locks, four to a sheet
function tuftTex(){const w=96,h=256,R=rnd(12),c=document.createElement('canvas');c.width=w*4;c.height=h;const x=c.getContext('2d');x.lineCap='round';
 for(let k=0;k<4;k++)for(let j=0;j<26;j++){const u=(R()+R()+R()-1.5)*.52,x0=k*w+w/2+u*w*.8,L=h*(.5+.5*R())*(1-.5*Math.abs(u)),s=120+R()*100,lw=2+R()*3;let px=x0,py=0;const tip=k*w+w/2+u*w*.45+(R()-.5)*w*.25;for(let i=1;i<=10;i++){const q=i/10,nx=lerp(x0,tip,q*q)+Math.sin(q*5+j)*2,ny=L*q,v=s*(.62+.45*q)|0;x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=Math.max(.6,lw*(1-q*.85));x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny}}
 tuft=new THREE.CanvasTexture(c);tuft.flipY=false;tuft.anisotropy=4}
function cards(P,N,si,sw,A,I,count){const R=rnd(4),nT=I.length/3,cum=new Float32Array(nT),e=new V3,f=new V3,a=new V3,b=new V3,c=new V3;let tot=0;
 for(let t=0;t<nT;t++){const[i,j,k]=[I[t*3],I[t*3+1],I[t*3+2]],L=(A[i*4+2]+A[j*4+2]+A[k*4+2])/765;if(A[i*4]<1&&L>.05){a.fromArray(P,i*3);b.fromArray(P,j*3);c.fromArray(P,k*3);tot+=e.subVectors(b,a).cross(f.subVectors(c,a)).length()*(a.y>2.12?7:a.y>1.93?4:1)}cum[t]=tot}
 const nv=count*6,p=new Float32Array(nv*3),n=new Int8Array(nv*4),tv=new Float32Array(nv*2),xi=new Uint8Array(nv*4),xw=new Uint8Array(nv*4),ax=new Uint8Array(nv*4),ix=new Uint32Array(count*12),nm=new V3,d=new V3,s=new V3,o=new V3,q=new V3;
 for(let m=0;m<count;m++){const z=R()*tot;let lo=0,hi=nT-1;while(lo<hi){const h=lo+hi>>1;cum[h]<z?lo=h+1:hi=h}let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}const w=[1-u-v,u,v],id=[I[lo*3],I[lo*3+1],I[lo*3+2]],mix=(B,S,k)=>B[id[0]*S+k]*w[0]+B[id[1]*S+k]*w[1]+B[id[2]*S+k]*w[2],best=id[w.indexOf(Math.max(...w))];
  o.set(mix(P,3,0),mix(P,3,1),mix(P,3,2));nm.set(mix(N,4,0),mix(N,4,1),mix(N,4,2)).normalize();const L=mix(A,4,2)/255,head=ss(1.96,2.08,o.y);
  d.set(-.12,-1,0).lerp(q.set(-.9,-.25,Math.sign(o.z)*.25),head*.8);d.x+=(R()-.5)*.5;d.y+=(R()-.5)*.2;d.z+=(R()-.5)*.5;d.addScaledVector(nm,-d.dot(nm)).normalize();
  const ln=(.05+.125*L)*(1-.5*head)*(.7+R()*.6),wd=ln*(.27+R()*.14)*Math.sqrt(16000/count)*(1+.25*head),lift=ln*(.10+R()*.16)*(1+1.6*head),k=R()*4|0;s.crossVectors(nm,d);
  [[0,-.05],[.5,.75],[1,.80]].forEach(([t,up],r)=>{for(let e=0;e<2;e++){const j=m*6+r*2+e,sd=e?1:-1;q.copy(o).addScaledVector(d,ln*t).addScaledVector(nm,lift*up-.004).addScaledVector(s,wd*.5*sd);q.y-=ln*.18*t*t;q.toArray(p,j*3);n[j*4]=nm.x*127;n[j*4+1]=nm.y*127;n[j*4+2]=nm.z*127;tv[j*2]=(k+.5+.49*sd)/4;tv[j*2+1]=t;for(let h=0;h<4;h++){xi[j*4+h]=si[best*4+h];xw[j*4+h]=sw[best*4+h];ax[j*4+h]=A[best*4+h]}ax[j*4]=R()*0+(m*37)%255}});ix.set([0,1,3,0,3,2,2,3,5,2,5,4].map(e=>e+m*6),m*12)}
 const g=new THREE.BufferGeometry(),B=(a,k,f)=>new THREE.BufferAttribute(a,k,f);g.setAttribute('position',B(p,3));g.setAttribute('normal',B(n,4,true));g.setAttribute('aT',B(tv,2));g.setAttribute('skinIndex',B(xi,4));g.setAttribute('skinWeight',B(xw,4,true));g.setAttribute('aP',B(ax,4));g.setIndex(B(ix,1));g.boundingSphere=new THREE.Sphere(new V3(0,1.2,0),1.8);return g}
const NOISE=`float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 vec3 pelt(vec3 p){float n=n3(p*5.)*.6+n3(p*14.)*.4;vec3 c=mix(vec3(.026,.018,.013),vec3(.064,.043,.029),n);return mix(c,vec3(.100,.071,.048),smoothstep(1.55,2.0,p.y)*smoothstep(.02,-.14,p.x)*.55);}`;
function skin(cards){const m=new THREE.MeshStandardMaterial({roughness:.8,envMapIntensity:.8});if(cards){m.side=THREE.DoubleSide;m.alphaTest=.38;m.alphaToCoverage=true}
 return W.atm(m,{key:cards?'bfh2':'bfs2',uniforms:{uTuft:{value:tuft}},vh:(cards?'attribute vec2 aT;varying vec2 vT;':'')+'attribute vec4 aP;varying vec4 vP;varying vec3 vM;',v:'vP=aP;vM=position;'+(cards?'vT=aT;':''),fh:(cards?'#undef DOUBLE_SIDED\nvarying vec2 vT;uniform sampler2D uTuft;':'')+'varying vec4 vP;varying vec3 vM;'+NOISE,
  f:cards?`{vec4 h=texture2D(uTuft,vT);vec2 g=fwidth(vT)*vec2(384.,256.);diffuseColor.a=min(1.,h.a*(1.+.14*max(0.,log2(max(g.x,g.y)))));diffuseColor.rgb=pelt(vM)*(.80+.42*fract(vP.x*.0173))*clamp(h.r/max(h.a,.05),.3,1.)*(.55+.85*vT.y)*1.75;}`
   :`if(vP.x>.5){vec3 e=normalize(vM-vec3(.1625,2.1025,vM.z>0.?.043:-.043));float q=dot(e,normalize(vec3(1.,-.02,vM.z>0.?.10:-.10)));diffuseColor.rgb=mix(vec3(.050,.036,.028),mix(vec3(.052,.024,.010),vec3(.004),smoothstep(.90,.93,q)),smoothstep(.70,.76,q));}else{float b=vP.w/255.,n=n3(vM*60.)*.5+n3(vM*150.)*.5;vec3 sk=mix(vec3(.060,.040,.031),vec3(.128,.086,.066),n)*(.80+.30*n3(vM*vec3(28.,40.,28.)));{float hz=abs(vM.z),fr=smoothstep(.13,.17,vM.x);
    float my=vM.y-2.002+hz*hz*1.4-.0012*sin(hz*170.);sk*=1.-fr*smoothstep(.056,.030,hz)*(.62*smoothstep(.0030,.0006,abs(my))+.26*smoothstep(.013,.0,abs(my+.002)));sk*=1.-.85*fr*smoothstep(.0085,.004,length(vec2(hz-.0125,(vM.y-2.0495)*1.5)));
    sk*=1.-.45*smoothstep(.030,.014,length(vec2(hz-.043,(vM.y-2.102)*1.35)))*fr;sk*=1.-.22*smoothstep(.5,.85,sin(vM.y*520.+hz*60.)*.5+.5)*smoothstep(2.112,2.125,vM.y);}diffuseColor.rgb=mix(pelt(vM)*.8,sk,b);}`,
  fr:cards?'':'if(vP.x>.5)roughnessFactor=.05;else roughnessFactor=mix(.95,.55,vP.w/255.);',
  fe:'{float ao=vP.y/255.;diffuseColor.rgb*=mix(1.,ao,.8);float fr=pow(1.-abs(dot(normalize(vFV),normal)),3.);float bk=pow(max(dot(normalize(vFV)*mat3(viewMatrix),uSun),0.),4.);totalEmissiveRadiance+=diffuseColor.rgb*(uSunC*(bk*fr*1.6)+vec3(.10,.11,.13)*fr);}'})}
const HIP=[-.02,1.08],TH=.506,SH=.468,AN=.115;
export class Bigfoot{
 constructor(seed=1){this.scale=1;this.root=new THREE.Group();this.body=new THREE.Group();this.root.add(this.body);this.B={};
  const bones=rig.names.map((n,i)=>{const b=new THREE.Bone();b.rotation.order='YZX';const h=rig.heads[i],p=rig.par[i];b.position.fromArray(p<0?h:h.map((v,k)=>v-rig.heads[p][k]));this.B[n]=b;return b});rig.par.forEach((p,i)=>p<0?this.body.add(bones[i]):bones[p].add(bones[i]));this.body.updateMatrixWorld(true);
  this.skel=new THREE.Skeleton(bones,rig.heads.map(h=>new THREE.Matrix4().makeTranslation(-h[0],-h[1],-h[2])));this.meshes=[[geo,0],[hair,1]].map(([g,c])=>{const m=new THREE.SkinnedMesh(g,skin(c));m.bind(this.skel,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;this.body.add(m);return m});
  Object.assign(this,{x:0,y:0,z:0,h:0,v:0,ph:0,t:seed*3.1,look:0,lookP:0,crouch:0,arm:0,run:0,dead:0,prop:0,jolt:0,bugle:0,flag:0,alert:0,wounds:[]})}
 dispose(){this.root.removeFromParent();for(const m of this.meshes)m.material.dispose();this.skel.dispose()}
 get vital(){return new V3(this.x,this.y+1.6-this.crouch*.35,this.z)}
 trace(){return[]}
 pose(dt){const B=this.B,t=this.t+=dt,v=this.v;this.jolt*=Math.exp(-dt*3.2);this.run+=(ss(3.6,6,v)-this.run)*Math.min(1,dt*4);const r=this.run,mv=ss(.03,.5,v),L=lerp(1.25+.32*clamp(v/2,0,1.6),4.3,r),du=lerp(.60,.36,r);if(v>.03)this.ph+=dt*v/L;const ph=this.ph,fr=x=>x-Math.floor(x),S=du*L*mv,sw=Math.sin(ph*6.2832),br=Math.sin(t*1.5)*.006;
  // hips ride low and level when he walks, and rise between strides when he runs
  const low=lerp(.012,.075,mv)+this.crouch*.42+r*.02,y=-low+r*mv*.045*Math.cos((ph-.18)*12.566),lean=lerp(.03,.13,mv)+r*.16+this.crouch*.55+this.jolt*.5,twist=.13*sw*mv*(1+r*.4);
  B.hips.position.set(HIP[0],1.10+y,0);B.hips.rotation.set(0,-twist*.7,-lean*.35);B.spine.rotation.set(0,twist*.8,-lean*.35-br);B.chest.rotation.set(0,twist*.9-this.look*.42,-lean*.30+br);B.head.rotation.set(0,-this.look*.58,lean*.8+this.lookP);
  const hp=-lean*.35,ca=Math.cos(hp),sa=Math.sin(hp);
  for(const[s,o]of[['L',0],['R',.5]]){const p=fr(ph+o);let fx,fy=0,tilt=0;if(p<du){fx=S*(.5-p/du);const l=ss(.62,1,p/du);fy=l*.09*mv;tilt=-l*.75*mv}else{const q=(p-du)/(1-du),e=q*q*(3-2*q);fx=S*(e-.5);fy=(Math.sin(q**.8*3.1416)*lerp(.16,.36,r)+.09*(1-q)**2)*mv;tilt=(-.75*(1-ss(0,.7,q))+.22*ss(.6,1,q))*mv}
   if(mv<1)fx=lerp(s==='L'?.09:-.09,fx,mv);const X=HIP[0]+.02*sa,Y=1.10+y-.02,tx=fx-.03-X+r*.05,ty=AN+fy-Y,d=clamp(Math.hypot(tx,ty),.2,(TH+SH)*.998),a=Math.atan2(ty,tx),k=Math.acos(clamp((TH*TH+d*d-SH*SH)/(2*TH*d),-1,1)),a1=a+k,kx=Math.cos(a1)*TH,ky=Math.sin(a1)*TH,a2=Math.atan2(Math.sin(a)*d-ky,Math.cos(a)*d-kx),r1=W2(a1-Math.atan2(-.50,.05))-hp,r2=W2(a2-Math.atan2(-.46,-.08));
   B['lA'+s].rotation.set(0,twist*.7,r1);B['lB'+s].rotation.z=r2-hp-r1;B['lC'+s].rotation.z=-r2+tilt}
  // long arms swing from the shoulder, straight at a walk, bent at a run
  for(const[s,g]of[['L',1],['R',-1]]){const w=Math.sin(ph*6.2832+(s==='L'?-1.35:1.8)+0)*mv,up=this.arm*(s==='R'?1:0);B['uA'+s].rotation.set(g*(-.27-.05*r),0,lerp(w*lerp(.40,.68,r)+lean*.55-r*.05,2.35,up));B['uB'+s].rotation.z=lerp(.16+.18*mv*(1+w)*.8+r*(.85+.25*w),.5,up);B['uC'+s].rotation.z=.12+.1*w*(1-r)}
  if(this.dead>0)this.fallen(this.dead);
  this.root.position.set(this.x,this.y,this.z);this.root.rotation.set(0,Math.PI/2-this.h,0);this.root.updateMatrixWorld(true)}
 // flat on his back, or for the picture (prop) half sat up with his chin on his chest
 fallen(k){const B=this.B,e=k*k*(3-2*k),p=this.prop,m=(b,x,y,z)=>{const r=b.rotation;r.set(lerp(r.x,x,e),lerp(r.y,y,e),lerp(r.z,z,e))},H=lerp(1.50,1.02,p);
  B.hips.position.y=lerp(B.hips.position.y,lerp(.24,.27,p),e);B.hips.position.x=lerp(B.hips.position.x,lerp(-.3,-.25,p),e);m(B.hips,0,0,H);m(B.spine,0,.05,lerp(.02,-.10,p));m(B.chest,0,-.08,lerp(.02,-.16,p));m(B.head,0,lerp(.5,-.18,p),lerp(-.12,-.62,p));
  for(const[q,g,a,b]of[['L',1,1.62,1.30],['R',-1,1.88,.95]]){m(B['lA'+q],g*.16,0,a-H);m(B['lB'+q],0,0,b-a-.12);m(B['lC'+q],0,g*.3,-.25);m(B['uA'+q],g*lerp(-.95,-.55,p),0,lerp(-.1,-.62,p));m(B['uB'+q],0,0,lerp(.35,.55,p));m(B['uC'+q],0,0,.2)}}
}
