// Call Him In: the cabin's loose things, doors, lamps, the fire, window glass, the bedroom mirror.
import {THREE,scene,U,EM,LOOSE,mirror,setRoom,dynMat,envU,cam,COMMONX} from './gfx.js';
import {O,skyName} from './woods.js';
import {clamp,lerp,damp,rnd,ss,PHONE} from './util.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
export const DOORS={front:{o:'front',p:[1.006,0,4.640],a:0,b:1.72,room:'main',gate:[1.0,4.5,1.9,4.7]},back:{o:'back',p:[1.194,0,-.045],a:PI,b:PI*1.47,room:'main',gate:[.35,-.1,1.2,.1]},bed:{o:'bdoor',p:[-.050,0,3.246],a:PI/2,b:PI*.95,room:'main',gate:[-.1,2.4,.1,3.25]}};
export const W={doors:{},L:{F:1,L:1,B:0,M:1,P:1},base:{F:V(1,.47,.17).multiplyScalar(3.9),L:V(1,.66,.35).multiplyScalar(2.0),B:V(1,.66,.35).multiplyScalar(1.5),P:V(1,.63,.32).multiplyScalar(2.6)},frost:0,fire:1};
export function place(k,a,ry=0,rx=0){const o=LOOSE[k];o.position.set(...a);o.rotation.set(rx,ry,0,'YXZ');}
const FLV='precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec2 uv;out vec2 u;out vec3 wp;void main(){u=uv;vec4 c=modelMatrix*vec4(0.,0.,0.,1.);vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));wp=c.xyz+r*position.x+vec3(0.,position.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}';
const NO='float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
const add=(vs,fs,u)=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:vs,fragmentShader:'precision highp float;in vec2 u;out vec4 o;uniform float time,k,s;'+NO+fs,uniforms:{time:U.time,...u}});
const FLAME=`void main(){vec2 p=vec2((u.x-.5)*2.,u.y);p.x+=sin(time*5.+s+p.y*3.)*.10*p.y+sin(time*13.+s*2.)*.03*p.y;float w=.62*pow(max(p.y,0.),.45)*pow(max(1.-p.y,0.),.75)*1.7;float d=abs(p.x)/max(w,.001);float a=smoothstep(1.,.35,d)*smoothstep(0.,.06,p.y);vec3 c=mix(vec3(4.5,1.3,.2),vec3(7.,4.2,1.5),smoothstep(1.,.0,d))*smoothstep(.0,.28,p.y)+vec3(.05,.18,.9)*smoothstep(.25,.0,p.y);o=vec4(c*a*k,a*k);}`;
// a wood fire: tongues torn off as they rise, dark at the root where the logs are
const FIRE=`void main(){vec2 p=vec2((u.x-.5)*2.,u.y);float t=time*1.5+s*7.;float n=n2(vec2(p.x*2.6+s*3.,p.y*2.1-t*1.25))*.55+n2(vec2(p.x*5.8-s,p.y*4.4-t*2.1))*.30+n2(vec2(p.x*12.,p.y*8.-t*3.3))*.15;float tong=.50+.50*n2(vec2(p.x*3.1+s*5.,t*.45));float hgt=tong*(1.-pow(abs(p.x),2.2)*.9)*mix(.35,1.,k);float y=p.y/max(hgt,.05);float f=n*1.25+.42-y*1.02-pow(abs(p.x),3.)*.55;float a=smoothstep(.16,.46,f);float core=smoothstep(.40,.95,f);vec3 c=mix(vec3(1.5,.22,.025),vec3(4.2,1.55,.28),core)+vec3(3.2,2.0,.75)*smoothstep(.75,1.15,f);a*=smoothstep(0.,.10,p.y)*step(.02,k);o=vec4(c*a*min(1.,k*1.4)*.62,a);}`;
const EMB=`void main(){vec2 p=u*vec2(9.,4.);float n=n2(p*1.7)*.6+n2(p*4.3)*.4;float pu=.65+.35*sin(time*1.3+n2(p)*18.);float e=smoothstep(.42,.80,n)*pu*smoothstep(.0,.25,u.x)*smoothstep(1.,.75,u.x)*smoothstep(.0,.3,u.y)*smoothstep(1.,.7,u.y);o=vec4(vec3(2.6,.42,.05)*e*k,1.);}`;
const pane=[];
function glass(w,h,room){const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in vec2 uv;out vec2 vUv;out vec3 vP,vN;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:COMMONX+NO+`uniform vec3 cameraPosition,aC_;uniform float frost,out1;in vec2 vUv;in vec3 vP,vN;out vec4 o;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;vec2 q=vP.xy+vP.zy;n=normalize(n+vec3(n2(q*7.)-.5,n2(q*7.+9.)-.5,n2(q*7.+4.)-.5)*.035);vec3 r=refl(vP,n,v,.06,vec3(.045),1.)*1.15;vec4 g=texture(grunge,vP.xy*.9+vP.zy*.9);
  vec2 e=min(vUv,1.-vUv)*vec2(${w.toFixed(2)},${h.toFixed(2)});float ed=min(e.x,e.y);float n1=n2(q*26.)*.5+n2(q*63.)*.3+n2(q*130.)*.2;float fr=frost*smoothstep(.11,.0,ed+(n1-.5)*.14);float dirt=.035+.10*smoothstep(.10,.0,ed)*g.r+.05*g.a;vec3 df=vec3(0.),sp=vec3(0.);torch(vP,n,n,v,.25,vec3(.045),1.,df,sp);
  for(int i=0;i<5;i++){if(i==3)continue;vec3 L=LP[i]-vP;float d2=dot(L,L);df+=K[i]*dot(room(vP+n*.12),RF[i])*.25/(d2+.3);vec3 l=normalize(L);float hv;sp+=K[i]*step(.001,dot(room(vP+n*.12),RF[i]))*min(specB(n,v,l,.10,hv),30.)*.03/(d2+.3)*max(dot(n,l),0.);}
  sp=min(sp*.05,vec3(.25));df*=.30*(1.-.5*fr);df/=1.+dot(df,vec3(.25));df+=aC_*.8;float a=clamp(dirt+fr*.80,0.,1.);o=vec4(r+sp*.7+df*mix(vec3(.30,.27,.22),vec3(.62,.68,.76),fr)*a,a*.9);}`,uniforms:{...U,...envU(room),frost:{value:0},aC_:O.aC_,out1:{value:0}}});
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.userData={nosh:1,noenv:1,room};pane.push(o);return o;}
export function build(){
 for(const k in DOORS){const d=DOORS[k],o=LOOSE[d.o];o.position.set(...d.p);W.doors[k]={...d,o,v:0,to:0,sp:2.2};setRoom(o,d.room);scene.add(o);}
 for(const k of['bar','rocker','dish','food'])scene.add(LOOSE[k]);place('rocker',[3.62,0,3.40],PI*.80);place('dish',[3.35,0,.80]);place('food',[3.35,0,.80]);place('bar',[1.45,1.02,4.575]);LOOSE.food.visible=false;
 // window glass
 for(const[w,h,x,y,z,ry,r]of[[1.2,1.1,3.5,1.40,4.66,0,'main'],[.9,.8,2.80,1.55,-.06,0,'main'],[.60,.85,5.66,1.425,.72,PI/2,'main'],[.54,.85,5.66,1.425,4.01,PI/2,'main'],[1.0,1.0,-3.46,1.40,1.8,PI/2,'bed']]){const g=glass(w,h,r);g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);}
 {const g=glass(.62,.64,'main');g.position.set(.417,1.445,.0);W.doors.back.o.add(g);}
 const v=mirror(new THREE.PlaneGeometry(.60,.78),'bed',{fog:.04});v.position.set(-.1515,1.33,1.02);v.rotation.y=-PI/2;scene.add(v);W.mir=v;
 // lamp flames
 W.fl={};for(const[k,x,y,z,h]of[['L',2.30,.985,1.93,.050],['B',-2.85,.745,.33,.050],['P',2.42,2.135,5.55,.046]]){const g=new THREE.PlaneGeometry(h*.46,h);g.translate(0,h/2-.012,0);const m=new THREE.Mesh(g,add(FLV,FLAME,{k:{value:0},s:{value:x*9}}));m.position.set(x,y,z);m.userData={noenv:1,nosh:1};scene.add(m);W.fl[k]=m;}
 // the fire: sheets of flame at three depths, embers under them, sparks
 W.fr=[];for(const[x,z,w,h,s]of[[5.13,2.33,.62,.52,1],[5.20,2.24,.44,.60,2.3],[5.20,2.50,.42,.50,3.7],[5.29,2.36,.60,.44,5.1]]){const g=new THREE.PlaneGeometry(w,h);g.translate(0,h/2,0);const m=new THREE.Mesh(g,add(FLV,FIRE,{k:{value:1},s:{value:s}}));m.position.set(x,.13,z);m.userData={noenv:1,nosh:1,x};m.renderOrder=3;scene.add(m);W.fr.push(m);}
 {const g=new THREE.PlaneGeometry(.62,.34).rotateX(-PI/2).rotateY(PI/2);const m=new THREE.Mesh(g,add('precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',EMB,{k:{value:1},s:{value:0}}));m.position.set(5.20,.062,2.35);m.userData={noenv:1,nosh:1};scene.add(m);W.emb=m;}
 {const n=26,g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:U.time,k:{value:1},hs:{value:700}},vertexShader:'precision highp float;uniform mat4 viewMatrix,projectionMatrix;uniform float time,k,hs;in vec3 position;out float a;void main(){float t=fract(time*(.18+.30*position.x)+position.y),b=floor(time*(.18+.30*position.x)+position.y);float r=fract(sin(b*12.9+position.z*78.)*43758.5);vec3 p=vec3(5.18+.06*sin(t*9.+r*40.),.16+t*t*.75+.12*t,2.35+(r-.5)*.5+.05*sin(t*13.+r*20.));a=(1.-t)*step(.45,r)*k;vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;gl_PointSize=clamp(hs*.0032/-e.z,1.,5.);}',fragmentShader:'precision highp float;in float a;out vec4 o;void main(){float r=length(gl_PointCoord-.5);o=vec4(vec3(5.,1.6,.3)*a*smoothstep(.5,.1,r),1.);}'}));m.frustumCulled=false;m.userData={noenv:1,nosh:1};scene.add(m);W.spk=m;}
}
export function setDoor(k,v,sp=2.2){const d=W.doors[k];d.to=v;d.sp=sp;}
export const FLK={L:0,B:0,P:0};const lv={F:1,L:1,B:0,P:1};
export const dark=()=>lv;export const jump=()=>{for(const k in lv)lv[k]=W.L[k];};
const c3=V(0,0,0);let fk=1,ft=0,fg=1;
export function tick(dt,t){
 for(const k in W.doors){const d=W.doors[k];if(d.v!==d.to){const s=Math.sign(d.to-d.v),e=Math.min(1,.25+4*Math.min(Math.abs(d.to-d.v),1));d.v+=s*d.sp*e*dt;if((d.to-d.v)*s<=0)d.v=d.to;}d.o.rotation.y=lerp(d.a,d.b,d.v)+(d.rat?Math.sin(t*47)*.008*d.rat:0);}
 for(const k in lv)lv[k]=damp(lv[k],W.L[k],k==='F'?1.2:5,dt);
 ft-=dt;if(ft<=0){ft=rnd(.04,.16);fg=rnd(.78,1.12);}fk=damp(fk,fg,14,dt);const g=(k)=>{const f=FLK[k];return f>0?1-f*(.5+.5*Math.sin(t*31+Math.sin(t*7)*3))*.8:.965+.035*Math.sin(t*9.1+Math.sin(t*3.3)*2);};
 const K=U.K.value;K[0].copy(W.base.F).multiplyScalar(lv.F*fk);K[1].copy(W.base.L).multiplyScalar(lv.L*g('L'));K[2].copy(W.base.B).multiplyScalar(lv.B*g('B'));K[4].copy(W.base.P).multiplyScalar(lv.P*g('P'));
 // whatever the sky gives comes in through the windows
 const a=O.aC_.value,s=O.sC.value;K[3].set(a.x*8.+s.x*1.5,a.y*8.+s.y*1.5,a.z*8.+s.z*1.5).multiplyScalar(W.L.M);
 EM.gL.value.copy(K[1]).multiplyScalar(2.2);EM.gB.value.copy(K[2]).multiplyScalar(2.4);EM.gP.value.copy(K[4]).multiplyScalar(1.9);for(const k in W.fl){W.fl[k].material.uniforms.k.value=lv[k]*g(k);W.fl[k].visible=lv[k]>.02;}
 const f=lv.F*(.9+.1*fk);for(const m of W.fr){m.material.uniforms.k.value=clamp(f,0,1);m.visible=lv.F>.03;}W.emb.material.uniforms.k.value=.12+.95*clamp(lv.F*1.3,0,1);W.spk.material.uniforms.k.value=lv.F*fk;
 // doors hold the light back
 const b=ss(.02,.55,W.doors.bed.v),fr=ss(.02,.6,W.doors.front.v),R=U.RF.value;R[0].set(1,.10+.9*fr,b);R[1].set(1,.10+.9*fr,b);R[2].set(b,b*fr,1);R[3].set(1,1,1);R[4].set(.14+.86*fr,1,b*fr);
 O.glow.value.copy(K[0]).multiplyScalar(.14).addScaledVector(K[1],.22).multiplyScalar(.55+.45*fr);
 for(const g of pane){g.material.uniforms.frost.value=W.frost*(g.parent===W.doors.back.o?.45:1);const out=cam.position.z>4.65;const e=envU(out?'porch':g.userData.room);g.material.uniforms.env=e.env;g.material.uniforms.b0=e.b0;g.material.uniforms.b1=e.b1;g.material.uniforms.bc=e.bc;}
}
