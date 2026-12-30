// The ridge top: where the loose things sit, the doors, the floodlights, how much your eyes have opened, and the morning
import {THREE,scene,cam,U,LOOSE,FX,SHADE,LN8} from './gfx.js';
import {GEN,GF,SHOP,SHF,SCOPES,NOTE,KEPT,KNIFE,PANEL,PANEL2,LAMPW,DESK,GATE,FF,TX,TZ,TF,ST,STL,stairAt,deck,roomAt} from './place.js';import {ground} from '../nav.js';import {damp,lerp,ss,clamp,store} from '../util.js';
const H=Math.PI/2;
// each door: hinge, closed turn, which way it swings, the opening for the walk map
export const DOOR={g:[[GEN[1],GF,5.41],-H,-1.7,[GEN[1]-.2,5.4,GEN[1]+.2,6.35]],p:[[9.01,SHF,SHOP[3]],0,1.6,[9.0,SHOP[3]-.2,9.92,SHOP[3]+.2]]};
// ab the lot and the rail, c the slope; ad how far your eyes have opened (0 blind, 1 all the way)
export const W={d:Object.fromEntries(Object.keys(DOOR).map(k=>[k,{v:0,to:0,k:3}])),ab:1,c:1,abV:1,cV:1,ad:0,lift:store.get('lift',0),day:0,dayV:0,gate:0,gateV:0,lev:0,levV:0,kn:0,knV:0,lamp:0,lampV:0,scy:.15,scx:-.12,ff:0};
export const flat=[-H,0,0];
export const SPOT={note:[[NOTE[0],1.46,11.215],0],roll:[[KEPT[0]+.20,KEPT[1]+.004,KEPT[2]+.02],.22,-H],oil:[[KEPT[0]-.25,KEPT[1],KEPT[2]-.02],.3],birdie:[[KEPT[0]-.24,KEPT[1]+.004,KEPT[2]+.13],-.35,-H],doll:[[KEPT[0]+.85,0,KEPT[2]+.12],.9],bisc:[[KEPT[0]+1.12,0,KEPT[2]+.20],.2],shoe:[[KEPT[0]+1.28,0,KEPT[2]-.02],1.9],log1:[[DESK[0]-.12,DESK[1]+.006,DESK[2]+.02],.12,-H],log2:[[DESK[0]+.14,DESK[1]+.003,DESK[2]-.02],-.08,-H],lampb:[[...LAMPW],.5],lever:[[PANEL[0],PANEL[1]+.02,PANEL[2]],0],stub:[[PANEL2[0],PANEL2[1]+.02,PANEL2[2]],0],knife:[[KNIFE[0],KNIFE[1]-.08,KNIFE[2]],0],gate:[[GATE[0],GATE[1],GATE[2]],-H],alid:[[FF[0],FF[1]+.049,FF[2]],0],scope:[[SCOPES[2][0],1.07,SCOPES[2][1]],0],pcard:[[11.95,SHF+1.012,5.42],.3,-H],pback:[[11.95,SHF+1.012,5.42],.3,-H]};
export function put(k,a,ry=0,rx=0,rz=0){const o=LOOSE[k];if(!o)throw new Error('no '+k);o.position.set(...a);o.rotation.set(rx,ry,rz,'YXZ');o.visible=true;return o;}
// the lamp in the window: its chimney and the flame in it
let chim,flame;const FLK={value:0};
function lampParts(){const pr=[[.030,0],[.033,.02],[.042,.05],[.044,.075],[.034,.11],[.026,.15],[.025,.20],[.027,.205]].map(q=>new THREE.Vector2(...q));
 const vs='precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;out vec3 n,v;out float y;void main(){vec4 w=modelMatrix*vec4(position,1.);n=mat3(modelMatrix)*normal;v=w.xyz;y=position.y;gl_Position=projectionMatrix*viewMatrix*w;}';
 chim=new THREE.Mesh(new THREE.LatheGeometry(pr,24),new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{cameraPosition:{value:cam.position},k:FLK},vertexShader:vs,fragmentShader:'precision highp float;uniform vec3 cameraPosition;uniform float k;in vec3 n,v;in float y;out vec4 o;void main(){float e=1.-abs(dot(normalize(n),normalize(cameraPosition-v)));o=vec4(vec3(1.,.72,.40)*k*(.10+.55*e*e)*(1.-y*2.2)+vec3(.012,.014,.018)*e*e,1.);}'}));
 flame=new THREE.Mesh(new THREE.PlaneGeometry(.05,.085).translate(0,.040,0),new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:FLK,time:U.time},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec3 cameraPosition;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;vec4 c=modelMatrix*vec4(0.,0.,0.,1.);vec2 d=normalize(cameraPosition.xz-c.xz);gl_Position=projectionMatrix*viewMatrix*vec4(c.xyz+vec3(d.y,0.,-d.x)*position.x+vec3(0.,position.y,0.),1.);}',fragmentShader:'precision highp float;uniform float k,time;in vec2 u;out vec4 o;void main(){vec2 p=vec2((u.x-.5)*2.,u.y);p.x+=sin(time*9.+u.y*5.)*.05*u.y;float w=.62*sqrt(max(p.y*1.02,0.))*(1.-p.y);float f=smoothstep(w,w*.35,abs(p.x));o=vec4(vec3(1.,.70,.32)*9.*f*k*smoothstep(0.,.25,p.y+.1),1.);}'}));
 for(const o of[chim,flame]){o.position.set(LAMPW[0],LAMPW[1]+(o===flame?.215:.205),LAMPW[2]);o.userData={nosh:1};o.renderOrder=6;scene.add(o);}}
export function build(){for(const k in LOOSE)scene.add(LOOSE[k]);lampParts();reset();}
export function reset(){for(const k in LOOSE)LOOSE[k].visible=false;for(const k in SPOT)put(k,...SPOT[k]);for(const k of['doll','bisc','shoe']){const p=LOOSE[k].position;p.y=ground(p.x,p.z)+.03;}LOOSE.pback.visible=false;for(const k in DOOR){W.d[k].v=W.d[k].to=0;W.d[k].k=3;put('door'+k,DOOR[k][0],DOOR[k][1]);}W.gate=W.gateV=W.lev=W.levV=W.kn=W.knV=W.lamp=W.lampV=0;W.ab=W.abV=W.c=W.cV=1;W.ad=0;W.day=W.dayV=0;}
export const hgt=(x,z)=>deck(x,z)??ground(x,z);
export const surf=(x,z)=>{const r=roomAt(x,z);return r===1?'wood':r===2?'stone':x>-14.3&&x<13.5&&z>-7.8&&z<26?'grav':'leaf';};
// how flooded a place is: 1 under a burning bank, 0 in the dark
export const flood=(x,z)=>z>-11&&x<17.5?W.abV*(roomAt(x,z)===2?.6:1):z>-35.5&&z<=-11&&x<17?W.cV*ss(-35.5,-32.5,z)*ss(-11,-14.5,z)*ss(19,14,x):0;
const c3=(u,r,g,b)=>u.value.set(r,g,b);
export function tick(dt,t){for(const k in DOOR){const d=W.d[k];d.v=damp(d.v,d.to,d.k,dt);LOOSE['door'+k].rotation.y=DOOR[k][1]+DOOR[k][2]*d.v;}
 W.gateV+=clamp(W.gate-W.gateV,-dt*2,dt*(.6+2.6*W.gateV));{const g=LOOSE.gate,v=W.gateV;g.rotation.set(0,-H+.35*v,-1.50*v*v,'YZX');g.position.set(GATE[0]-.05*v,GATE[1]-.34*v*v,GATE[2]-.25*v);if(v>0){g.rotation.set(1.46*v*v,-H,0,'YXZ');}}
 W.levV=damp(W.levV,W.lev,9,dt);LOOSE.lever.rotation.x=lerp(.35,2.65,W.levV);LOOSE.stub.rotation.x=.35;W.knV=damp(W.knV,W.kn,8,dt);LOOSE.knife.rotation.x=-2.3*W.knV;
 LOOSE.scope.rotation.set(W.scx,W.scy,0,'YXZ');LOOSE.alid.rotation.y=W.ff;
 // a bank goes out in one clunk, and its lamps cool from white to brown
 W.abV=damp(W.abV,W.ab,W.ab?3:7,dt);W.cV=damp(W.cV,W.c,W.c?3:7,dt);if(W.abV<.002)W.abV=0;if(W.cV<.002)W.cV=0;for(let i=0;i<6;i++)U.LK.value[i]=i<4?W.abV:W.cV;
 for(const k of LN8){const l=k==='fc'?W.cV:W.abV;c3(SHADE[k],22*l+.5*Math.sqrt(l),21*l+.12*Math.sqrt(l),19*l);}
 c3(U.kL,2.25,2.33,2.18);{const z=cam.position.z,y=cam.position.y,s=ss(-9,-15,z)*ss(-44,-34,z)*ss(9,3,y);U.kF.value=W.abV*(y>9?.35:1)+W.cV*(.05+.55*s)*(1-W.abV*.5);}
 W.dayV=damp(W.dayV,W.day,.35,dt);const D=W.dayV,a=W.ad,m=(.018+.235*a*a*(1+1.5*W.lift*1)+.05*W.lift)*(1-ss(0,.7,D));c3(U.kM,m*.80,m*.95,m*1.22);const b=.62*ss(0,1,D),s=ss(.35,1,D);c3(U.kD,b*.80,b*.86,b*.94);c3(U.kDs,2.3*s,1.62*s,1.02*s);U.fogK.value=lerp(.0032,.0058,Math.max(D,Math.min(1,U.kF.value)));
 W.lampV=damp(W.lampV,W.lamp,2.2,dt);const f=W.lampV*(1+.05*Math.sin(t*9.1)*Math.sin(t*3.3));FLK.value=f*(1-.4*D);chim.visible=LOOSE.lampb.visible;flame.visible=f>.01;const p=lerp(1,.35,D)*f*.95;U.hP.value.set(LAMPW[0],LAMPW[1]+.27,LAMPW[2]);c3(U.hC,p*1.5,p*1.0,p*.55);}
