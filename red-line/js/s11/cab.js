// Papaw's truck from the inside: where you sit, the glass, and what fog brings up on it
import {THREE,scene,cam,U,LOOSE,COMMONX,cage} from './gfx.js';import {TR} from './yard.js';import {PHONE} from '../util.js';
export const CAB={on:0,fog:{value:0},look:0},SEAT=[.40,1.405,-.335],KEYP=[.262,1.045,.21],HORN=[.40,1.072,.03],PRNT=[-.86,1.36,-.33],DOORP=[.83,1.12,-.28];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);let GL;
export const inTruck=(p,o)=>o.set(...p).applyMatrix4(TR.g.matrixWorld);
export function loadCab(){const quad=(a,b,c,d)=>[a,b,c,a,c,d],P=[],K=[],add=(q,k)=>{for(const p of q){P.push(...p);K.push(k);}};
 for(const s of[-1,1])add(quad([s*.862,1.262,.40],[s*.862,1.262,-.71],[s*.838,1.755,-.71],[s*.838,1.755,-.26]),s<0?2:1);
 add(quad([-.80,1.19,.42],[.80,1.19,.42],[.795,1.735,-.275],[-.795,1.735,-.275]),0);add(quad([-.62,1.29,-.765],[.62,1.29,-.765],[.62,1.66,-.765],[-.62,1.66,-.765]),1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('kd',new THREE.Float32BufferAttribute(K,1));g.computeVertexNormals();
 GL=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...U,cage,fog:CAB.fog},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in float kd;out vec3 vP,vN,vO;out float k;void main(){vO=position;k=kd;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:COMMONX+`uniform float fog;in vec3 vP,vN,vO;in float k;out vec4 o;
 float cp(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r;}
 // a small hand, pressed flat: x toward the thumb
 float hnd(vec2 p){float d=length(p*vec2(1.,.92))-.0265;d=min(d,length(p-vec2(-.004,-.020))-.020);d=min(d,cp(p,vec2(-.021,.027),vec2(-.033,.056),.0066));d=min(d,cp(p,vec2(-.008,.033),vec2(-.012,.070),.0072));d=min(d,cp(p,vec2(.006,.034),vec2(.009,.073),.0073));d=min(d,cp(p,vec2(.019,.029),vec2(.028,.062),.0070));d=min(d,cp(p,vec2(.027,-.004),vec2(.054,.020),.0076));return d;}
 mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
 void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)n=-n;vec2 q=k<.5||k>.5&&k<1.5&&abs(vO.z+.765)<.01?vO.xy:vec2(vO.z,vO.y);vec4 g=texture(grunge,q*.9+k*.3),g2=texture(grunge,q*5.),g3=texture(grunge,q*17.);
  float du=.05+.10*smoothstep(.45,.75,g.r*.6+g2.r*.4);vec3 df=vec3(0.),sp=vec3(0.);torch(vP,n,n,v,.3,vec3(.04),1.,df,sp);
  // fog comes up from the bottom and the corners first
  float edge=k<.5?(vO.y-1.19)/.54:(vO.y-1.26)/.49;float f=smoothstep(0.,1.,fog*2.1-edge*.75-(g.g-.5)*.8);if(k<.5)f*=smoothstep(.16,.42,length((vec2(vO.x-.40,vO.y-1.40))*vec2(1.,1.5)));f*=.93+.07*g2.r;
  float pr=0.;if(k>1.5){vec2 p=vec2(vO.z,vO.y)-vec2(-.335,1.352);float a=hnd(rt(.16)*(p-vec2(-.098,-.004))),b=hnd(rt(.10)*((p-vec2(.094,.006))*vec2(-1.,1.)));float h=(length((p-vec2(.004,.098))*vec2(1.,1.16))-.040);float d=min(min(a,b),h);pr=1.-smoothstep(-.0035,.0030,d+(g2.g-.5)*.004);float rn=0.;{vec2 w=p-vec2(-.086,-.045);rn=max(rn,(1.-smoothstep(.0012,.0030,abs(w.x+.004*sin(w.y*60.))))*step(w.y,0.)*smoothstep(-.055,-.04,w.y));w=p-vec2(.10,-.035);rn=max(rn,(1.-smoothstep(.0012,.0028,abs(w.x+.003*sin(w.y*70.))))*step(w.y,0.)*smoothstep(-.050,-.035,w.y));}pr=max(pr*(.86+.14*g3.b),rn*.8);}
  f*=1.-pr;float dr=smoothstep(.0,.10,abs(fract(q.x*4.+.12*sin(q.y*23.)+.3*sin(q.y*7.))-.5)+smoothstep(.42,.5,g.r)*.3);f*=mix(.88,1.,dr);vec3 fc=vec3(.150,.166,.175)*(.75+.35*g.g)*(.55+.75*smoothstep(1.75,1.25,vO.y))*(k>1.5?1.35:1.)*(kM*1.6*opn(cameraPosition+vec3(0.))+kX*.25+tI*tC*.0012+hC*.5+vec3(.022,.024,.028));
  vec3 c=vec3(.10,.095,.08)*df*du+sp*.3+opn(vP)*refl(n,v,.10,vec3(.04),1.)*.5;o=vec4(mix(c,fc,f),clamp(du*.5+f*.86,0.,.93));}`}));GL.frustumCulled=false;GL.userData={nosh:1};GL.renderOrder=6;scene.add(GL);}
export function cabTick(){const c=LOOSE.cab;c.visible=GL.visible=CAB.on>0;U.inc.value=CAB.on;TR.g.updateMatrixWorld();for(const o of[c,GL]){o.position.copy(TR.g.position);o.quaternion.copy(TR.g.quaternion);}}
