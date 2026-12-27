// The slow-motion kill shot. When a scoped shot is going to land in the vitals, the camera leaves the rifle, rides behind
// the bullet and swings out beside the animal as it lands. Nothing is decided here: the bullet and the deer keep their own
// time, only slower, so the shot ends exactly as it would have at full speed.
import * as THREE from '../lib/three.min.js?v=2';
const V3=THREE.Vector3,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},UP=new V3(0,1,0);
export const VITAL=['lungL','lungR','heart','brain','neckbone','spine'];
export const TUNE={
 near:14,gain:1.55,   // metres a second of screen time at the animal, and how much faster for each metre still to go
 lift:.35,            // seconds to come up to speed off the muzzle
 back:.36,side:.105,up:.052, // where the camera sits behind the bullet, metres
 swing:13,            // metres from the animal where the camera starts to leave the bullet
 stand:4.3,           // how far from the animal it comes to rest, times the animal's size
 hold:1.7,fall:2.7,   // seconds of screen time after the hit, and after one that drops it on the spot
 slow:[.05,.42]};     // speed of time at the hit and at the end
// a spitzer in a copper jacket with a lead tip, or a slug, true to size and pointing down -z
function bulletMesh(W,g){const fat=!!g.look.fat,r=fat?.0063:g.id==='g243'?.0031:g.id==='g65'?.0034:g.id==='g270'?.0035:.0039,L=fat?.021:r*8.2,P=[];
 for(let i=0;i<=22;i++){const t=i/22;P.push(new THREE.Vector2(Math.max(.00001,r*(fat?t<.42?Math.sqrt(t/.42)*.98+.02:1:t<.56?Math.pow(Math.sin(t/.56*Math.PI/2),.82):t>.88?1-(t-.88)*1.4:1)),t*L))}
 P.push(new THREE.Vector2(r*(fat?.7:.62),L),new THREE.Vector2(.00001,L));const geo=new THREE.LatheGeometry(P,28);geo.rotateX(Math.PI/2);
 const n=geo.attributes.position,col=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){const z=n.getZ(i)/L,ring=Math.abs(z-.70)<.022&&!fat,c=fat?[.42,.42,.44]:z<.13?[.34,.34,.36]:ring?[.30,.17,.10]:[.74,.45,.30];col.set(c,i*3)}geo.setAttribute('color',new THREE.BufferAttribute(col,3));
 const m=new THREE.Mesh(geo,W.atm(new THREE.MeshStandardMaterial({vertexColors:true,metalness:.8,roughness:.24,envMapIntensity:1.6}),{key:'slug',vh:'varying vec3 vB;',v:`vB=vec3(atan(position.y,position.x),position.z/${L.toFixed(4)},0.);`,fh:'varying vec3 vB;',
  // grooves cut by the rifling, sky on top and dark ground below
  fe:'{float gr=smoothstep(.36,.44,abs(fract(vB.x/6.2832*6.+vB.y*.9)-.5))*smoothstep(.50,.62,vB.y)*smoothstep(.93,.84,vB.y)*step(fwidth(vB.x),1.);float b=normal.y*.5+.5;diffuseColor.rgb*=mix(.16,1.05,smoothstep(.12,.85,b))*(1.-.5*gr);totalEmissiveRadiance+=diffuseColor.rgb*pow(max(0.,normal.y*.9+normal.x*-.25),9.)*.7;}'}));m.userData.L=L;return m}
// pressed air: a cone off the nose and the churned wake behind, both barely there
function airMesh(L,r){const g=new THREE.Group(),mk=(geo,frag)=>{const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0},k:{value:1}},vertexShader:'varying vec2 u;varying vec3 n,p;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);p=m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec2 u;varying vec3 n,p;uniform float t,k;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float e=1.-abs(dot(normalize(p),normalize(n)));'+frag+'}'}));m.frustumCulled=false;g.add(m);return m};
 const c=new THREE.CylinderGeometry(.0008,.075,.17,40,1,true);c.rotateX(-Math.PI/2);c.translate(0,0,.085-.002);mk(c,'float a=pow(e,7.)*u.y*u.y*step(e,.995);gl_FragColor=vec4(vec3(1.),a*.16*k);'); // rim of the shock wave
 const w=new THREE.CylinderGeometry(r*.75,r*3.4,.34,18,20,true);w.rotateX(-Math.PI/2);w.translate(0,0,L+.17);mk(w,'float s=1.-u.y,q=vn(vec2(u.x*9.,s*26.-t*34.))*.6+vn(vec2(u.x*17.,s*58.-t*61.))*.4;float a=(1.-e*.85)*smoothstep(.30,.72,q)*pow(1.-s,1.6)*smoothstep(0.,.03,s);gl_FragColor=vec4(vec3(.93,.96,1.),a*.17*k);');
 return g}
// one bullet per gun, made ready before the hunt so the first ride doesn't stop to build it
let kit=null;export function ready(W,cam,gun){if(kit?.id===gun.id)return kit;const old=kit,b=bulletMesh(W,gun),air=airMesh(b.userData.L,.0036),root=new THREE.Group();root.add(b,air);kit={id:gun.id,b,air,root};W.scene.add(root);W.r.compile(root,cam,W.scene);root.removeFromParent();old?.root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return kit}
export class KillShot{
 // path: {from,at,dir,deer,kill}. clear(a,b,tx,ty,tz) says whether a camera at a,b can see the animal
 constructor(W,cam,gun,path,clear,ground){Object.assign(this,{W,cam,...path});this.t=0;this.rate=1;this.hitT=null;this.L=path.from.distanceTo(path.at);this.was={p:cam.position.clone(),fov:cam.fov};
  Object.assign(this,ready(W,cam,gun));this.root.visible=true;W.scene.add(this.root);this.pos=path.from.clone();this.spin=0;
  const d=path.dir,flat=new V3(d.x,0,d.z).normalize(),right=new V3(-flat.z,0,flat.x),D=path.deer,face=new V3(Math.sin(D.h),0,-Math.cos(D.h)),lead=Math.sign(face.dot(right))||1,far=TUNE.stand*D.scale*(cam.aspect<1?1.95:cam.aspect<1.4?1.4:1),y=D.y+.80*D.scale;
  // the first clear seat, best one first: ahead of the shoulder on the side it faces, looking back along the shot
  this.right=right;let best=null;for(const[s,a]of[[lead,.62],[lead,.38],[-lead,.5],[lead,.95],[-lead,.85],[lead,.12],[-lead,.2]])for(const f of[1,.8,1.25]){if(best)break;const x=path.at.x-flat.x*Math.cos(a)*far*f+right.x*Math.sin(a)*s*far*f,z=path.at.z-flat.z*Math.cos(a)*far*f+right.z*Math.sin(a)*s*far*f,h=Math.max(ground(x,z)+.62,y+.12);if(clear(x,h,z,D.x,y,D.z))best=new V3(x,h,z)}
  this.seat=best;this.look=new V3(D.x*.75+path.at.x*.25,y,D.z*.75+path.at.z*.25);this.q0=new THREE.Quaternion();this.q1=new THREE.Quaternion()}
 get ok(){return!!this.seat}
 // how fast time runs, given the metres left and the bullet's real speed
 pace(dt,left,speed){this.t+=dt;if(this.hitT===null){const v=(TUNE.near+Math.max(0,left)*TUNE.gain)*ss(-.12,TUNE.lift,this.t);return this.rate=clamp(v/speed,.004,1)}
  this.hitT+=dt;const u=this.hitT/this.last;return this.rate=TUNE.slow[0]+(TUNE.slow[1]-TUNE.slow[0])*u*u}
 landed(drops){if(this.hitT!==null)return;this.hitT=0;this.last=drops?TUNE.fall:TUNE.hold;this.root.visible=false}
 get done(){return this.hitT!==null&&this.hitT>=this.last}
 // p: the bullet, or null once it is in. v: its direction
 frame(dt,p,v){const c=this.cam,W=this.W,F=W.mFinal.uniforms;if(p){this.pos.copy(p);this.root.position.copy(p);this.root.quaternion.setFromUnitVectors(new V3(0,0,-1),v);this.spin+=dt*16;this.b.rotation.z=this.spin;this.root.scale.setScalar(clamp(c.position.distanceTo(p)*2.2,1.8,3.2));for(const a of this.air.children){a.material.uniforms.t.value=this.t;a.material.uniforms.k.value=ss(0,.25,this.t)}}
  const left=p?p.distanceTo(this.at):0,k=this.hitT===null?ss(TUNE.swing,1.2,left):1,narrow=c.aspect<1,ride=this.pos.clone().addScaledVector(this.dir,-TUNE.back).addScaledVector(this.right,-TUNE.side*(narrow?.22:c.aspect<1.4?.42:1)).addScaledVector(UP,TUNE.up);
  c.position.lerpVectors(ride,this.seat,k);if(this.hitT!==null)c.position.addScaledVector(this.right,Math.sin(this.hitT*.5)*.12);
  const D=this.deer,at=this.look.clone();if(this.hitT!==null){const u=ss(0,this.last,this.hitT)*.8;at.x+=(D.x-this.look.x)*u;at.z+=(D.z-this.look.z)*u}
  const M=new THREE.Matrix4();this.q0.setFromRotationMatrix(M.lookAt(ride,this.look,UP));this.q1.setFromRotationMatrix(M.lookAt(c.position,at,UP));c.quaternion.slerpQuaternions(this.q0,this.q1,k);
  const f0=narrow?40:25,f1=narrow?42:27;c.fov=f0+(f1-f0)*k;c.updateProjectionMatrix();c.updateMatrixWorld();
  const near=TUNE.back,foc=c.position.distanceTo(this.look);F.scope.value=0;F.flash.value=.5*Math.exp(-this.t*14);F.focus.value=near+(foc-near)*ss(.35,.95,k);F.coc.value=.075*(1-ss(.2,.7,k))+(k>.7?1.1*ss(.7,1,k):0);F.sway.value.set(0,0)}
 end(){this.root.removeFromParent();this.cam.position.copy(this.was.p);this.W.mFinal.uniforms.coc.value=0}
}
