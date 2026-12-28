// The pickup in Turn 'Em Loose colours, detailed for close views: green over tan, dog box in the bed, real tread, lamps you can look into.
// Three files: pickup-hd.json (computer), pickup-hd-phone.json, pickup-far.json (parked trucks and distance).
import * as THREE from '../lib/three.min.js';
let J,H,mat,gls,mhd,ghd,phone,C={};
const uBrake={value:0},uRun={value:1};// brake lamps 0..1, running lamps 0..1
export function geom(j){const b=Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0)).buffer,n=j.n,g=new THREE.BufferGeometry(),p=new Int16Array(b,0,n*3),P=new Float32Array(n*3);let o=n*6;for(let i=0;i<n*3;i++)P[i]=p[i]/1e4;const at=(T,k)=>{const a=new THREE.BufferAttribute(new T(b,o,n*k),k,true);o+=n*k*T.BYTES_PER_ELEMENT;return a};
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',at(Int16Array,3));g.setAttribute('aCol',at(Uint8Array,4));g.setAttribute('aM',at(Uint8Array,4));o+=(n*2)%4;g.setIndex(new THREE.BufferAttribute(j.big?new Uint32Array(b,o,j.t*3):new Uint16Array(b,o,j.t*3),1));return g}
const get=k=>C[k]||(C[k]=geom(k.startsWith('hd:')?H[k.slice(3)]:J[k]));
export async function loadPickup(W){phone=matchMedia('(pointer:coarse)').matches||innerWidth<800;[J,H]=await Promise.all(['pickup-far',phone?'pickup-hd-phone':'pickup-hd'].map(f=>fetch('assets/'+f+'.json').then(r=>r.json())));mat=paint(W,false);gls=paint(W,true);mhd=paintHD(W,false);ghd=paintHD(W,true)}
// painted metal, plastic and rubber with road mud on it. col: the paint, mud: how far up it is thrown (a low machine wears it higher), lift: for a part measured from its own middle
export function paint(W,glass,col='.030,.066,.036',mud=1,lift=0){
 const noise='float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}';
 const m=W.atm(new THREE.MeshPhysicalMaterial({roughness:1,metalness:1,clearcoat:glass?0:1,clearcoatRoughness:.05,transparent:glass,depthWrite:!glass}),{key:'pickup'+(glass?1:0)+col+mud+lift,uniforms:{uBrake},vh:'attribute vec4 aCol,aM;varying vec4 vCo,vMa;varying vec3 vM;',v:'vCo=aCol;vMa=aM;vM=position;',fh:'varying vec4 vCo,vMa;varying vec3 vM;uniform float uBrake;float dirt,kd,pt;'+noise,
  f:`{kd=floor(vMa.z*16.+.5);pt=kd==1.||kd==12.?1.:0.;vec3 c=pow(vCo.rgb,vec3(2.2));if(kd==1.)c=vec3(${col});if(kd==12.)c=vec3(.34,.275,.165);if(kd==4.||kd==5.){vec2 q=fract(vec2(vM.y,abs(vM.z)*.9+vM.x)*80.);c*=.55+.9*smoothstep(0.,.5,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));}
   float n=nn(vM*7.)*.6+nn(vM*31.)*.4;dirt=(smoothstep(1.02,.35,vM.y*${mud.toFixed(2)}+${lift.toFixed(2)}+(n-.5)*.75)*.72*smoothstep(.3,.5,abs(vM.z)+.25*step(2.4,abs(vM.x)))+smoothstep(.62,.88,n)*.07)*(kd==2.||kd==7.||kd==8.?.25:1.);if(vMa.y>.8&&vM.y<.8)dirt*=.7;float ao=vCo.a;diffuseColor.rgb=mix(c,vec3(.23,.155,.09),clamp(dirt,0.,.9))*mix(.35,1.,smoothstep(.0,.8,ao));${glass?'diffuseColor.a=kd==8.?.16:kd==7.?.68:.52;':''}}`,
  fr:'roughnessFactor=mix(pt>.5?.40:max(vMa.x,.04),1.,clamp(dirt*1.2,0.,1.));',fe:'if(kd==4.)totalEmissiveRadiance+=vec3(1.5,.05,.03)*uBrake+diffuseColor.rgb*.06;'});
  const b=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{b(s,r);s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','float metalnessFactor=(pt>.5?.15:vMa.y)*(1.-clamp(dirt*1.3,0.,1.));').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat=pt*(1.-clamp(dirt*1.4,0.,1.))*smoothstep(.05,.5,vCo.a);\n#endif').replace('#include <aomap_fragment>','{float oc=vCo.a;reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=smoothstep(0.,.6,oc);}');if(glass)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{vec3 sp=reflectedLight.directSpecular+reflectedLight.indirectSpecular;diffuseColor.a=clamp(diffuseColor.a+max(sp.r,max(sp.g,sp.b))*.8,0.,1.);}\n#include <opaque_fragment>')};return m}
// The close-up material. Kinds (aM.z*16): 1 paint, 2 windscreen, 4 red lens, 6 white lens, 7 dark glass, 8 clear lens, 9 mirror, 10 plate, 11 lamp insides, 12 lower paint, 13 tread plate, 14 tyre, 15 brushed aluminium.
export function paintHD(W,glass,col='.026,.092,.046',low='.36,.285,.165'){
 const fh=`varying vec4 vCo,vMa;varying vec3 vM,vMn;uniform float uBrake,uRun;float dirt,kd,pt,dust;
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float drop(vec3 p,float k){vec3 i=floor(p),f=fract(p)-.5;float r=h3(i),s=.10+.34*h3(i+7.3);vec3 o=(vec3(h3(i+1.7),h3(i+3.1),h3(i+5.9))-.5)*(1.-2.*s);return step(1.-k,r)*smoothstep(s,s*.72,length(f-o));}
const mat3 RT=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
float plate(vec2 p){p/=.0245;vec2 i=floor(p),f=fract(p)-.5;float s=mod(i.x+i.y,2.)<.5?1.:-1.;vec2 q=vec2(f.x*s+f.y,f.y*s-f.x)*.7071;if(s<0.)q=vec2(f.y-f.x,f.x+f.y)*.7071;return 1.-smoothstep(.55,1.,length(q*vec2(2.1,6.4)));}`;
 const f=`{kd=floor(vMa.z*16.+.5);pt=kd==1.||kd==12.?1.:0.;vec3 c=pow(vCo.rgb,vec3(2.2));if(kd==1.)c=vec3(${col});if(kd==12.)c=vec3(${low});
 vec3 q=vM*9.;float a=n3(q);q=RT*q*2.7;float b=n3(q);q=RT*q*3.1;float d=(n3(q)+n3(RT*q.zxy*1.37+5.))*.5;float n=a*.5+b*.3+d*.2;
 float rf=length(vec2(vM.x-1.72,vM.y-.42)),rr=length(vec2(vM.x+1.62,vM.y-.42)),r=min(rf,rr);
 // thrown mud: low on the sides, thick at the back edge of each arch and on the valance; a thin dust film above it
 float aft=max(smoothstep(.55,.0,abs(vM.x-1.72+.72))*step(vM.x,1.3),smoothstep(.55,.0,abs(vM.x+1.62+.72))*step(vM.x,-2.));
 float out_=smoothstep(.45,.75,abs(vM.z))+smoothstep(2.3,2.5,abs(vM.x));out_=min(out_,1.);
 float tail=smoothstep(-2.5,-2.62,vM.x),hgt=.56+.15*aft-.03*tail;
 // a soft film that thickens downward, then flung drops: small, sharper, denser near the tires
 float film=smoothstep(hgt+.16,hgt-.26,vM.y+(a*.6+b*.4-.5)*.34);
 float reach=smoothstep(1.0,.52,vM.y)*(.55+.45*aft)*(1.-.35*tail);
 vec3 s1=RT*vM*46.,s2=RT*vM.zxy*95.;float d1=drop(s1,reach*.62*smoothstep(.2,.7,b)),d2=drop(s2,reach*.75*smoothstep(.25,.75,a));
 dirt=clamp(film*(.62+.38*smoothstep(.25,.75,d))+max(d1,d2)*.8,0.,1.)*out_;if(vMa.y>.8&&pt<.5)dirt*=.72;
 dust=(.05+.20*smoothstep(1.0,.45,vM.y)+.10*max(vMn.y,0.)*n)*(.5+a);
 float cl=kd==2.||kd==7.?.0:kd==8.||kd==4.||kd==6.||kd==9.?.12:1.;if(cl<.5){dirt*=cl;dust*=cl;}
 if(kd==13.||kd==15.){dirt*=.25;dust*=.3;}
 if(kd==14.){dirt=0.;dust=.0;}
 float ao=vCo.a;vec3 mud=mix(vec3(.105,.066,.038),vec3(.235,.160,.098),smoothstep(.25,.75,n));
 if(kd==14.){float rad=length(vM.xy);dirt=clamp(smoothstep(.35,.72,b*.5+d*.5)*.4+smoothstep(.75,.2,ao)*.75*smoothstep(.36,.385,rad)+.22,0.,.85);}
 if(kd==15.)c*=.86+.28*n3(vM*vec3(28.,420.,28.));
 diffuseColor.rgb=mix(mix(c,vec3(.27,.215,.15),dust*.55),mud,dirt)*mix(.30,1.,smoothstep(.0,.75,ao));
 ${glass?'diffuseColor.a=kd==8.?.14:kd==4.?.60:kd==7.?.72:.50;if(kd==4.)diffuseColor.rgb=vec3(.13,.002,.002);':''}}`;
 const m=W.atm(new THREE.MeshPhysicalMaterial({roughness:1,metalness:1,clearcoat:glass?0:1,clearcoatRoughness:.035,transparent:glass,depthWrite:!glass}),{key:'pickhd'+(glass?1:0)+col+low,uniforms:{uBrake,uRun},vh:'attribute vec4 aCol,aM;varying vec4 vCo,vMa;varying vec3 vM,vMn;',v:'vCo=aCol;vMa=aM;vM=position;vMn=normal;',fh,f,
  fr:'roughnessFactor=mix(pt>.5?.30:clamp(vMa.x+dust*.5,.03,1.),.97,clamp(dirt*1.15,0.,1.));',
  fn:glass?'':`if(kd==13.){vec3 an=abs(vMn);vec2 p=an.y>.7?vM.xz:an.x>.7?vM.zy:vM.xy;float w=max(length(dFdx(p)),length(dFdy(p))),k=smoothstep(.0085,.0025,w);if(k>0.){float H=plate(p)*.0016;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 g=sign(dt)*(dFdx(H)*R1+dFdy(H)*R2);normal=normalize(mix(normal,normalize(abs(dt)*normal-g),k));}}`,
  fe:`if(kd==3.)totalEmissiveRadiance+=vec3(.30,.29,.26)*uRun;if(kd==11.)totalEmissiveRadiance+=pow(vCo.rgb,vec3(2.2))*vec3(1.,.03,.012)*(uRun*.75+uBrake*3.2);if(kd==4.)totalEmissiveRadiance+=vec3(1.,.012,.006)*(uRun*.09+uBrake*.42);`});
 const b=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{b(s,r);let F=s.fragmentShader;
  F=F.replace('#include <metalnessmap_fragment>','float metalnessFactor=(pt>.5?.38:vMa.y)*(1.-clamp(dirt*1.3,0.,1.))*(1.-dust*.5);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat=pt*(1.-clamp(dirt*1.5,0.,1.))*(1.-dust*.7)*smoothstep(.05,.45,vCo.a);material.clearcoatRoughness+=dust*.12;\n#endif')
   .replace('#include <aomap_fragment>','{float oc=vCo.a;reflectedLight.indirectDiffuse*=oc;float so=smoothstep(0.,.65,oc);reflectedLight.indirectSpecular*=so;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect*=so;\n#endif\n}');
  if(glass)F=F.replace('#include <opaque_fragment>','{vec3 sp=reflectedLight.directSpecular+reflectedLight.indirectSpecular;diffuseColor.a=clamp(diffuseColor.a+max(sp.r,max(sp.g,sp.b))*.8,0.,1.);}\n#include <opaque_fragment>');s.fragmentShader=F};return m}
const M=(k,m=mat)=>{const o=new THREE.Mesh(get(k),m);o.castShadow=m===mat||m===mhd;o.receiveShadow=true;return o};
export function shell(low){const g=new THREE.Group();g.add(M(low?'body1':'body'),M(low?'cabin1':'cabin1'),M('dogbox'));const q=M(low?'glass1':'glass',gls);q.renderOrder=3;g.add(q);return g}
// the truck you drive: one mesh for everything solid, one for glass and lenses, four wheels
export function hero(){const g=new THREE.Group(),q=M('hd:glass',ghd);q.renderOrder=3;g.add(M('hd:body',mhd),q);return g}
export function pickupParts(){const at=J.at.flatMap(([u,y,x])=>[[u,y,x],[u,y,-x]]);return{mat:{brake:uBrake,run:uRun},body:hero(),wheels:at.map(a=>{const w=M('hd:wheel',mhd);if(a[2]<0){const h=new THREE.Group(),f=new THREE.Group();f.rotation.y=Math.PI;f.add(w);h.add(f);return{at:new THREE.Vector3(...a),mesh:h}}return{at:new THREE.Vector3(...a),mesh:w}})}}
export function parked(){const g=shell(true);for(const w of pickupParts2())g.add(w);return g}
function pickupParts2(){return J.at.flatMap(([u,y,x])=>[1,-1].map(s=>{const w=M('wheel1');w.position.set(u,y,x*s);if(s<0)w.rotation.y=Math.PI;return w}))}
// the steering wheel by itself, at the driver's seat
export function steer(){const o=M('hd:steer',mhd);o.userData.at=H.steerAt;return o}
export const seat=()=>({eye:H.eye,dial:H.dial,radio:H.radio});
