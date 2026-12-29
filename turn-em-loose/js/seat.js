// What you see from the saddle: bars, levers, working gauge, hand guards, and your own gloved hands. Shared with Turn 'Em Loose.
// Drawn only in the seat view. The bars sit about the middle of their clamp and a hand about the middle of its grip, so one set fits any machine.
import * as THREE from '../lib/three.min.js?v=1';
import {geom} from './pickup.js?v=25';
const V3=THREE.Vector3,G={},MUD={value:.55};let J,W0,make;
// where the clamp goes on each machine, how the bars are coloured, and the elbow in the machine's own metres
export const FIT={atv:{clamp:[.432,1.09,0],paint:[.060,.115,.050],elbow:[.06,1.05,.52]},bike:{clamp:[.317,1.133,0],paint:[.50,.27,.030],elbow:[-.06,1.10,.50]}};
// the eye behind it: where it is, how far it looks down, and how wide it sees. On a narrow screen it sits back and sees wider, so your hands stay in the picture
const EYE={atv:{at:[-.07,1.47,0],down:.27},bike:{at:[-.19,1.52,0],down:.28}};
export const seatEye=(k,asp)=>{const e=EYE[k];if(!e)return;const n=Math.max(0,Math.min(1,(1.3-asp)/.85));return{at:[e.at[0]-.24*n,e.at[1]+.05*n,0],down:e.down+.03*n,fov:Math.max(60,Math.min(88,2*Math.atan(.64/asp)*57.2958))}};
const vh='attribute vec4 aCol,aM;varying vec4 vCo,vMa;varying vec3 vM;uniform mat3 uArm;uniform vec4 uWr;uniform vec3 uFo;',
 // past the wrist the sleeve swings toward the elbow, which stays with your body when the bars turn
 v='vCo=aCol;vMa=aM;vM=position;if(uWr.w>0.){vec3 q=position-uWr.xyz;float w=smoothstep(.0,.10,dot(q,uFo));transformed=uWr.xyz+mix(q,uArm*q,w);}',
 vn='if(uWr.w>0.)objectNormal=mix(objectNormal,uArm*objectNormal,smoothstep(.0,.10,dot(position-uWr.xyz,uFo)));',
 fh=`varying vec4 vCo,vMa;varying vec3 vM;uniform vec3 uPaint,uSat,uSx,uSy;uniform vec4 uWr;uniform vec3 uFo;uniform vec2 uSz;uniform sampler2D uScr;uniform float uMud;float kd,dirt,bmp,wear;
  float oh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float on(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(oh(i),oh(i+vec3(1,0,0)),f.x),mix(oh(i+vec3(0,1,0)),oh(i+vec3(1,1,0)),f.x),f.y),mix(mix(oh(i+vec3(0,0,1)),oh(i+vec3(1,0,1)),f.x),mix(oh(i+vec3(0,1,1)),oh(i+vec3(1,1,1)),f.x),f.y),f.z);}
  // scratches: long thin noise seen only where it peaks
  float scr(vec3 p){float a=on(p*vec3(60,900,90)+3.),b=on(p*vec3(700,70,120)+9.);return smoothstep(.80,.93,a)*step(.45,on(p*37.))+smoothstep(.84,.95,b)*step(.5,on(p*29.+5.));}`;
// kinds: 1 paint, 2 leather, 6 cloth, 7 camouflage, 10 rubber, 11 screen, 12 plastic, 13 metal, 14 ribbed cuff
const body=`{kd=floor(vMa.z*16.+.5);vec3 p=vM,c=kd==1.?uPaint:pow(vCo.rgb,vec3(2.2));float n1=on(p*23.),n2=on(p*90.),n3=on(p*420.),oc=vCo.a;bmp=0.;wear=0.;
 if(kd==1.||kd==12.){float s=scr(p);wear=s*(kd==1.?.8:.5);c=mix(c,kd==1.?c*1.5+.10:vec3(.10),wear*.6);c*=.90+.2*n2;bmp=n3*(kd==12.?.00016:.00003)-s*.00012;}
 if(kd==2.){float g=on(p*900.)*.6+on(p*430.+7.)*.4;bmp=g*.00034+on(p*vec3(120,160,120))*.0007;wear=smoothstep(.45,.85,oc)*smoothstep(.45,.75,n1*.5+n2*.5);c*=.72+.42*n1;c=mix(c,c*1.55+.012,wear*.55);c*=mix(.55,1.,smoothstep(.25,.8,oc));}
 if(kd==6.){vec2 q=vec2(p.x+p.y*.6,p.z+p.y*.5)*1500.;bmp=(sin(q.x)*sin(q.y))*.00013+n2*.0004;c*=.75+.5*n2;}
 if(kd==14.){float t=dot(p-uWr.xyz,uFo);bmp=sin(t*2100.)*.00075+n3*.0002;c*=.55+.9*smoothstep(-.6,.8,sin(t*2100.));}
 if(kd==7.){vec3 q=p*vec3(1.,1.,1.);float a=on(q*vec3(17,17,24)),b=on(q*vec3(34,34,58)+11.),d=on(vec3(q.x*30.+on(q*40.)*2.,q.y*30.,q.z*150.)+31.),e=on(q*vec3(75,60,110)+4.);
  c=mix(vec3(.150,.125,.078),vec3(.070,.074,.040),smoothstep(.42,.56,a));c=mix(c,vec3(.245,.205,.135),smoothstep(.58,.66,b));c=mix(c,vec3(.035,.030,.021),smoothstep(.62,.70,d));c=mix(c,vec3(.090,.052,.028),smoothstep(.70,.76,e));
  vec2 t=vec2(p.x-p.y*.4,p.z+p.y*.4)*1050.;bmp=sin(t.x+t.y)*.00011+on(p*55.)*.0012;c*=.86+.28*n2;}
 if(kd==10.){bmp=n3*.0002;wear=smoothstep(.6,.95,oc)*smoothstep(.55,.8,n1);c+=.02*wear;}
 if(kd==13.){float br=on(p*vec3(260,1400,260));bmp=br*.00004;c*=.86+.25*br;float s=scr(p*.8);c=mix(c,c*.5+.12,s*.5);}
 // dust in the corners, dried splashes on top
 float sp=on(p*46.+2.)*.55+on(p*130.+8.)*.45,lo=kd==11.?0.:1.;dirt=smoothstep(.62,.70,sp)*step(.42,n1)*.85+smoothstep(.75,.25,oc)*.35*n2+.10*n1;dirt=clamp(dirt*uMud*lo*(kd==2.||kd==6.||kd>=13.||kd==7.?.7:1.),0.,.9);bmp+=smoothstep(.62,.74,sp)*step(.42,n1)*uMud*lo*.0009;
 diffuseColor.rgb=1.3*mix(c,mix(vec3(.150,.100,.060),vec3(.27,.20,.13),n2*n1*1.6),dirt)*mix(.30,1.,smoothstep(0.,.85,oc));}`;
const bump='{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 a=cross(dy,normal),b=cross(normal,dx);float det=dot(dx,a);vec3 g=sign(det)*(dFdx(bmp)*a+dFdy(bmp)*b);normal=normalize(abs(det)*normal-g*1.15);}';
let wait;export const loadSeat=(W,light)=>wait??=load(W,light).catch(e=>{wait=null;throw e});
async function load(W,light){const j=await fetch(`assets/seat${light?'-m':''}.json`).then(r=>r.json());for(const k of['bars','thumb','hand'])G[k]=geom(j[k]);
 W0=new V3(-.086,.031,.003);const s=j.screen;
 make=(u,o={})=>{const m=W.atm(new THREE.MeshStandardMaterial({roughness:1,metalness:1,...o}),{key:'seat',uniforms:{uMud:MUD,uSat:{value:new V3(...s.at)},uSx:{value:new V3(...s.x)},uSy:{value:new V3(...s.y)},uSz:{value:new THREE.Vector2(s.w,s.h)},uArm:{value:new THREE.Matrix3()},uWr:{value:new THREE.Vector4()},uFo:{value:new V3()},uScr:{value:null},uPaint:{value:new THREE.Color()},...u},vh,v,vn,fh,f:body,fn:bump,
  fr:'roughnessFactor=kd==11.?.10:kd==1.?mix(.36,.62,wear):clamp(vMa.x-wear*.18,.05,1.);roughnessFactor=mix(roughnessFactor,.96,clamp(dirt*1.3,0.,1.));',
  fe:'if(kd==11.){vec3 q=vM-uSat;vec2 e=vec2(dot(q,uSx),dot(q,uSy))/uSz+.5;diffuseColor.rgb=vec3(.004);if(all(greaterThan(e,vec2(0)))&&all(lessThan(e,vec2(1))))totalEmissiveRadiance+=pow(texture2D(uScr,e).rgb,vec3(2.2))*.85;}'});
  const b=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{b(s,r);s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','float metalnessFactor=(kd==1.||kd==11.?0.:vMa.y)*(1.-clamp(dirt*1.4,0.,1.));').replace('#include <aomap_fragment>','{float oc=vCo.a;reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=smoothstep(0.,.7,oc);}')};return m};J=j}
// the little screen: speed, gear, engine speed, fuel, engine heat and the clock. Drawn again only when a number changes
function dial(){const c=document.createElement('canvas');c.width=512;c.height=274;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.anisotropy=4;let was='';const T=(s,X,Y,z,a='left',col='#e9efe6',w=700)=>{x.font=`${w} ${z}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`;x.textAlign=a;x.fillStyle=col;x.fillText(s,X,Y)};
 const set=({mph=0,gear='D',rpm=0,fuel=.7,temp=.5,clock='',drive=''}={})=>{const n=Math.round(Math.abs(mph)),R=Math.round(Math.max(0,Math.min(1,rpm))*24),k=[n,gear,R,Math.round(fuel*8),Math.round(temp*8),clock,drive]+'';if(k===was)return;was=k;x.fillStyle='#070a0a';x.fillRect(0,0,512,274);
  for(let i=0;i<24;i++){const h=20+i*.9;x.fillStyle=i<R?i>19?'#ff4a26':i>15?'#ffb23c':'#dfe8dc':'#1b2221';x.fillRect(18+i*20,52-h,14,h)}
  T(n,300,206,168,'right','#f6faf2',800);T('MPH',314,204,34,'left','#9fb0a4');x.strokeStyle='#ffb23c';x.lineWidth=5;x.strokeRect(24,86,84,104);T(gear,66,166,88,'center','#ffb23c',800);if(drive)T(drive,314,120,36,'left','#7fd08a');
  const bar=(X,l,f,c)=>{T(l,X,254,28,'left','#9fb0a4');for(let i=0;i<8;i++){x.fillStyle=i<Math.round(f*8)?c:'#1b2221';x.fillRect(X+26+i*15,234,11,20)}};bar(24,'F',fuel,'#dfe8dc');bar(190,'T',temp,'#7fb8d0');T(clock,494,256,32,'right','#dfe8dc');t.needsUpdate=true};set();return{t,set}}
const Q=new THREE.Matrix4(),q3=new THREE.Matrix3(),d=new V3(),e=new V3(),fo=new V3(),qt=new THREE.Quaternion();
// put it on a machine. steer: the part that turns about its own y; pivot: its place and tilt. Returns show(on), turn(angle) and gauge({mph,gear,...})
export function seatParts(k,steer,pivot){const F=FIT[k],T=pivot[3],g=new THREE.Group(),K=new V3(...F.clamp),scr=dial(),pt={uScr:{value:scr.t},uPaint:{value:new THREE.Color(...F.paint)}},Zt=new V3(0,0,1);
 g.position.copy(K).sub(d.set(...pivot)).applyAxisAngle(Zt,-T);g.rotation.z=-T;const add=(geo,m,p=g)=>{const o=new THREE.Mesh(geo,m);o.receiveShadow=true;o.castShadow=false;o.frustumCulled=false;o.renderOrder=-.4;p.add(o);return o},bm=make(pt);add(G.bars,bm);if(k==='atv')add(G.thumb,bm);
 const L=J.grip,at=new V3(...L.at).sub(d.set(...J.clamp)),el=new V3(...F.elbow).sub(K),rest=new V3(...J.elbow).sub(W0).normalize();
 const arms=[1,-1].map(s=>{const u={uArm:{value:new THREE.Matrix3()},uWr:{value:new THREE.Vector4(W0.x,W0.y,W0.z,1)},uFo:{value:rest}},o=add(G.hand,make({...pt,...u}));o.matrixAutoUpdate=false;o.matrix.makeBasis(d.set(...L.x),e.set(...L.y),fo.set(...L.z)).setPosition(at);if(s<0)o.matrix.premultiply(Q.makeScale(1,1,-1));return{s,u,inv:new THREE.Matrix4().copy(o.matrix).invert()}});
 const ax=new V3(0,1,0).applyAxisAngle(Zt,T),O=new V3(...pivot).sub(K);g.visible=false;steer.add(g);
 return{group:g,gauge:scr.set,show(on){g.visible=on},turn(a){for(const r of arms){d.copy(el);d.z*=r.s;d.sub(O).applyAxisAngle(ax,-a).add(O).applyMatrix4(r.inv).sub(W0).normalize();qt.setFromUnitVectors(rest,d);r.u.uArm.value.setFromMatrix4(Q.makeRotationFromQuaternion(qt))}}}}
// the same hands on a steering wheel of radius R whose shaft is the part's y: at a quarter to three, a little above. elbow: in the machine's metres, from the middle of the wheel
export function wheelHands(steer,tilt,R=.18,elbow=[-.36,-.20,.24]){const g=new THREE.Group(),rest=new V3(...J.elbow).sub(W0).normalize(),Y=new V3(0,1,0),el=new V3(...elbow).applyAxisAngle(new V3(0,0,1),-tilt),up=.22,q=new THREE.Matrix4();
 const arms=[1,-1].map(s=>{const u={uArm:{value:new THREE.Matrix3()},uWr:{value:new THREE.Vector4(W0.x,W0.y,W0.z,1)},uFo:{value:rest}},o=new THREE.Mesh(G.hand,make(u)),m=o.matrix;o.matrixAutoUpdate=false;o.receiveShadow=true;o.frustumCulled=false;o.renderOrder=-.4;
  m.makeBasis(d.set(0,-1,0),e.set(0,0,1),fo.set(-1,0,0)).multiply(q.makeRotationZ(.55)).setPosition(0,0,R).premultiply(q.makeRotationY(up));if(s<0)m.premultiply(q.makeScale(1,1,-1));g.add(o);return{s,u,inv:new THREE.Matrix4().copy(m).invert()}});g.visible=false;steer.add(g);
 return{group:g,gauge(){},show(on){g.visible=on},turn(a){for(const r of arms){d.copy(el);d.z*=r.s;d.applyAxisAngle(Y,-a).applyMatrix4(r.inv).sub(W0).normalize();qt.setFromUnitVectors(rest,d);r.u.uArm.value.setFromMatrix4(Q.makeRotationFromQuaternion(qt))}}}}
export const seatMud=v=>MUD.value=v;
