// Things people brought to the woods: the dog truck and the climbing stands and gates made of boards.
import * as THREE from '../lib/three.min.js?v=1';
import {height} from './block.js?v=19';
import {loadPickup,pickupParts,parked} from './pickup.js?v=19';
const uBrake={value:0};let mat,W;
export async function loadProps(world){W=world;await loadPickup(world);
 mat=W.atm(new THREE.MeshStandardMaterial({roughness:1,metalness:1}),{key:'prop',uniforms:{uBrake},vh:'attribute vec4 aCol,aM;varying vec4 vCo,vMa;varying vec3 vM;',v:'vCo=aCol;vMa=aM;vM=position;',fh:'varying vec4 vCo,vMa;varying vec3 vM;float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}float dirt;uniform float uBrake;',
  // road mud thrown up the sides, thickest low down and behind the wheels; none of it on people
  f:`{vec3 c=pow(vCo.rgb,vec3(2.2));dirt=0.;if(vMa.z<.1||vMa.z>.9){float n=nn(vM*7.)*.6+nn(vM*31.)*.4;dirt=smoothstep(1.15,.35,vM.y+(n-.5)*.9)*.8*step(.05,abs(vM.z)-.3)+smoothstep(.55,.85,n)*.10;dirt*=vMa.z>.9?.6:1.;}else c*=.8+.4*nn(vM*60.);diffuseColor.rgb=mix(c,vec3(.23,.155,.09),clamp(dirt,0.,.9));}`,
  fr:'roughnessFactor=mix(vMa.x,1.,clamp(dirt*1.2,0.,1.));',fe:'if(uBrake>0.&&vMa.x>.2&&vMa.x<.3&&vCo.r>.5&&vCo.g<.2)totalEmissiveRadiance+=vec3(1.5,.05,.03)*uBrake;if(vMa.z>.1&&vMa.z<.9)totalEmissiveRadiance+=diffuseColor.rgb*.55*(uFogC+uSunC*.06);'});
 const b=mat.onBeforeCompile;mat.onBeforeCompile=(s,r)=>{b(s,r);s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','float metalnessFactor=vMa.y*(1.-clamp(dirt*1.3,0.,1.));')}}
export function put(kind,x,z,h,g,spot){const m=parked();m.castShadow=m.receiveShadow=true;const s=kind==='truck'?1.7:0,a=Math.sin(h),b=-Math.cos(h),y0=height(x+a*s,z+b*s),y1=height(x-a*s,z-b*s);m.position.set(x,(y0+y1)/2,z);m.rotation.set(0,Math.PI/2-h,s?Math.atan2(y0-y1,2*s):0,'YXZ');g.add(m);
 if(spot)if(s)for(const t of[-1.8,-.6,.6,1.8])for(const e of[-.5,.5])spot(x+a*t-b*e,z+b*t+a*e,1.25,.55);else spot(x,z,.6,.5);return m}

// the driven truck: wheels cut loose from the body so they can roll and steer
export const truckParts=pickupParts;
// plain carpentry: [centre, size, [r,g,b,rough,metal,glow]] for each board
export function boxes(L){const P=[],N=[],C=[],M=[],I=[],UP=5;for(const[c,s,m]of L)for(let ax=0;ax<3;ax++)for(const d of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,o=P.length/3;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],n=[0,0,0];p[ax]=c[ax]+d*s[ax]/2;p[u]=c[u]+a*s[u]/2;p[v]=c[v]+b*s[v]/2;n[ax]=d;P.push(p[0],p[1]+UP,p[2]);N.push(...n);C.push(...m.slice(0,3).map(x=>Math.pow(x,1/2.2)),0);M.push(m[3],m[4],m[5],0)}d>0?I.push(o,o+1,o+2,o,o+2,o+3):I.push(o,o+2,o+1,o,o+3,o+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aCol',new THREE.Float32BufferAttribute(C,4));g.setAttribute('aM',new THREE.Float32BufferAttribute(M,4));g.setIndex(I);g.translate(0,0,0);const m=new THREE.Mesh(g,mat),w=new THREE.Group();m.position.y=-UP;m.castShadow=m.receiveShadow=true;w.add(m);return w}
