// The film look: shadows that are crisp where they touch and soften with height, blur from real movement, trees mirrored in puddles and
// creeks, and what the wheels throw up. Everything here can be switched off, and then the picture is exactly the old one.
import * as THREE from '../lib/three.min.js?v=1';
import {rnd} from './block.js?v=25';
// ---- shadows. A light whose shadow radius is negative asks for these: the number is how wide the softest edge may get, in shadow-map dots.
{const C=THREE.ShaderChunk,at='float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {';
 if(!C.shadowmap_pars_fragment.includes(at))console.warn('film shadow patch missed');
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace(at,`
		#ifndef FILM_TAPS
		#define FILM_TAPS 8
		#endif
		// is anything well above this spot in the way? ask at two heights, then spread the samples to match
		float filmShadow(sampler2DShadow sm,vec2 px,float W,vec3 c){
			vec2 r=px*W*.8;float hi=0.,lo=0.;
			for(int i=0;i<4;i++){float a=float(i)*1.5708+.6;vec2 o=c.xy+vec2(cos(a),sin(a))*r*(i<2?1.:.5);hi+=texture(sm,vec3(o,c.z-.0200));lo+=texture(sm,vec3(o,c.z-.0036));}
			float w=1.1+W*clamp((4.-hi)*.25*.7+(4.-lo)*.25*.3,0.,1.),s=0.;
			for(int i=0;i<FILM_TAPS;i++)s+=texture(sm,vec3(c.xy+vogelDiskSample(i,FILM_TAPS,.8)*px*w,c.z));
			return s/float(FILM_TAPS);
		}
		${at}
			if(shadowRadius<0.){vec3 c=shadowCoord.xyz/shadowCoord.w;c.z+=shadowBias;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;return mix(1.,filmShadow(shadowMap,1./shadowMapSize,-shadowRadius,c),shadowIntensity);}`)}
// ---- pieces of the last pass
export const FILM_PARS=`uniform mat4 reP,boxM;uniform vec4 boxH;uniform vec3 upV;uniform vec2 pjF;uniform float mb,mir;uniform mat4 cwF;uniform vec3 eyeF;
 vec3 vpos(vec2 u,float d){return vec3((u*2.-1.)*pjF*d,-d);}
 // the machine you ride moves with the camera, so it stays sharp
 float ride(vec3 p){if(boxH.w<.5)return 0.;vec3 q=abs((boxM*vec4(p,1.)).xyz-vec3(0.,boxH.y,0.));return step(q.x,boxH.x)*step(q.y,boxH.y-.1)*step(q.z,boxH.z);}`;
export const FILM_BODY=`
    // what stands on the far bank, upside down in the water
    float wm=0.;if(mir>0.){wm=smoothstep(.04,.55,-texture2D(t,u).a);if(wm>0.&&d<60.){vec3 P=vpos(u,d),V=normalize(P),W=eyeF+mat3(cwF)*P;
     vec3 n=upV;float rp=.006*(sin(W.x*3.1+time*1.1+sin(W.z*2.3))+sin(W.z*4.7-time*.9+W.x));vec3 N=normalize(n+vec3(rp,0.,rp*.6));
     vec3 R=reflect(V,N);float fr=.05+.95*pow(1.-max(dot(-V,N),0.),4.);
     // walk to where the bounced line of sight meets the picture: guess far, then correct from the depth found there
     float s=30.,ok=1.;vec2 k=u;for(int i=0;i<MIR;i++){vec3 q=P+R*s;if(q.z>-.3){ok=0.;break;}k=q.xy/(-q.z*pjF)*.5+.5;float e=min(lin(texture2D(z,clamp(k,0.,1.)).r),400.);s=clamp((e+P.z)/max(-R.z,.05),1.,400.);}
     // past the edge of the picture the last trees stretch a little and fade into the old reflection
     float o=length(max(abs(k-.5)-.48,0.));k=clamp(k,.02,.98);float a=texture2D(t,k).a,dk=lin(texture2D(z,k).r);ok*=smoothstep(d+.6,d+3.,dk)*step(-.04,a);
     float e=smoothstep(.07,0.,o);vec3 h=min(texture2D(t,k).rgb,vec3(4.));c=mix(c,h*mix(.50,.98,fr)+vec3(.010,.008,.006),.85*wm*ok*e*mir);}}
    // blur from movement: where was this spot a moment ago?
    if(mb>0.){vec3 vp=vpos(u,d);if(d>1.&&wm<.9&&ride(vp)<.5){vec4 q=reP*vec4(u*2.-1.,texture2D(z,u).r*2.-1.,1.);vec2 ve=(u-(q.xy/q.w*.5+.5))*mb;float l=length(ve*vec2(asp,1.));ve*=min(1.,.020/max(l,1e-5))*mix(1.,.45,smoothstep(12.,45.,d));
     if(l*res.y>1.2){vec3 s=min(c,vec3(5.));float w=1.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<MBT;i++){vec2 o=u+ve*((float(i)+j)/float(MBT)-.5);float e=lin(texture2D(z,o).r),k=step(1.,e)*(1.-ride(vpos(o,e)))*step(d*.55,e);s+=min(texture2D(t,o).rgb,vec3(5.))*k;w+=k;}c=mix(s/w,c,wm);}}}
`;
export const filmUniforms=()=>({reP:{value:new THREE.Matrix4()},boxM:{value:new THREE.Matrix4()},boxH:{value:new THREE.Vector4()},upV:{value:new THREE.Vector3(0,1,0)},pjF:{value:new THREE.Vector2()},mb:{value:0},mir:{value:0},cwF:{value:new THREE.Matrix4()},eyeF:{value:new THREE.Vector3()}});
// water marks itself in the picture's spare channel with a number below zero, which nothing else can write
export const markWater=m=>{m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.SrcAlphaFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendEquationAlpha=THREE.ReverseSubtractEquation;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.ZeroFactor;return m};
const VP=new THREE.Matrix4(),IV=new THREE.Matrix4(),UP=new THREE.Vector3();
// once a frame, before the last pass. steady: 0 still holding a scope, 1 riding, less on foot
export function filmFrame(S,dt){const F=S.mFinal.uniforms,c=S.cam,on=S.filmOn;F.pjF.value.copy(S.pj.value);F.cwF.value.copy(c.matrixWorld);F.eyeF.value.copy(c.position);F.upV.value.copy(UP.set(0,1,0)).transformDirection(c.matrixWorldInverse);F.mir.value=on?1:0;
 VP.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);IV.copy(VP).invert();const P=S._pvp,far=S._pp&&S._pp.distanceTo(c.position)>3.5;
 F.mb.value=on&&P&&!far&&dt>.002&&!S.photo&&F.scope.value<.5&&!S.outRT?Math.min(2,(S.ride?1/125:1/190)/dt):0;if(P)F.reP.value.multiplyMatrices(P,IV);(S._pvp??=new THREE.Matrix4()).copy(VP);(S._pp??=new THREE.Vector3()).copy(c.position);
 const R=S.ride;if(R){F.boxM.value.copy(R.root.matrixWorld).invert().multiply(c.matrixWorld);F.boxH.value.set(R.x,R.y,R.z,1)}else F.boxH.value.w=0}
// ---- what the wheels throw: 0 dust, 1 mud, 2 leaf, 3 water
export class Spray{
 constructor(W,n){this.W=W;this.n=n;this.i=0;this.live=0;this.R=rnd(77);const g=new THREE.BufferGeometry(),A=(k,s)=>{const a=new THREE.BufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a};this.P=A('position',3);this.K=A('k',4);this.V=new Float32Array(n*3);
  this.m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...W.u,uPx:{value:400}},
   // k: kind, life 1 to 0, size, spin
   vertexShader:'attribute vec4 k;varying vec4 vk;uniform float uPx;void main(){vk=k;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float s=k.x<.5?k.z*(1.+3.*(1.-k.y)):k.x>2.5?k.z*(1.+1.2*(1.-k.y)):k.z;gl_PointSize=k.y>0.&&-m.z>.6?max(1.5,s*uPx*projectionMatrix[1][1]/-m.z):0.;if(k.y<=0.)gl_Position=vec4(2.,2.,2.,1.);}',
   fragmentShader:`varying vec4 vk;uniform vec3 uFogC,uSunC;void main(){vec2 p=gl_PointCoord*2.-1.;float c=cos(vk.w),s=sin(vk.w);p=mat2(c,s,-s,c)*p;float r=length(p);vec3 L=uFogC*1.5+uSunC*.16;vec4 o;
    if(vk.x<.5)o=vec4(vec3(.44,.35,.25)*(uFogC*1.1+uSunC*.12),.17*vk.y*smoothstep(1.,.1,r));
    else if(vk.x<1.5)o=vec4(vec3(.17,.115,.07)*L*(1.-.35*p.y),smoothstep(1.,.65,length(p*vec2(1.,1.5)))*min(1.,vk.y*4.));
    else if(vk.x<2.5){float e=abs(p.x)-(1.-p.y*p.y)*.52*abs(cos(vk.w*1.7)*.75+.25);o=vec4(mix(vec3(.36,.20,.07),vec3(.44,.31,.09),fract(vk.z*97.))*L,smoothstep(.08,-.05,e)*min(1.,vk.y*4.));}
    else o=vec4(vec3(.40,.43,.42)*L,.36*vk.y*smoothstep(1.,.2,r));
    if(o.a<.01)discard;gl_FragColor=o;}`}));this.m.frustumCulled=false;this.m.renderOrder=3;W.scene.add(this.m)}
 put(kind,x,y,z,vx,vy,vz,size){const i=this.i++%this.n,R=this.R;this.P.setXYZ(i,x,y,z);this.K.setXYZW(i,kind,1,size,R()*6.28);this.V[i*3]=vx;this.V[i*3+1]=vy;this.V[i*3+2]=vz;this.live=1.6}
 // q: the machine; dt; surface under a wheel: how wet and how leafy it is there
 wheels(q,dt,ground){const v=Math.abs(q.v),K=q.K;if(v<2.5||q.air>0)return;const R=this.R,[fx,fz]=q.fwd(),ax=K.ax[1];this.acc=(this.acc||0)+dt*Math.min(1,(v-2)/11);if(this.acc<.035)return;const k=Math.min(3,this.acc/.035|0);this.acc=0;
  for(const e of K.two?[0]:[-1,1]){const x=q.x+fx*ax-fz*e*K.tr,z=q.z+fz*ax+fx*e*K.tr,G=ground(x,z),y=q.y+.06;if(!G)continue;const back=s=>-Math.sign(q.v)*v*s;
   for(let n=0;n<k;n++){const r=R(),sx=(R()-.5)*1.1+e*.35,b=back(.05+.16*R()),X=fx*b-fz*sx,Z=fz*b+fx*sx;
    if(G.water){this.put(3,x,y,z,X*1.6+(-fz*e)*v*.10,1.2+v*.13*R(),Z*1.6+fx*e*v*.10,.05+.07*R());if(r<.9)this.put(3,x,y,z,X-fz*(R()-.5)*3,.8+v*.11,Z+fx*(R()-.5)*3,.025+.03*R())}
    else{if(r<G.mud)this.put(1,x,y,z,X*1.5,.9+v*.13*R(),Z*1.5,.028+.04*R()*R()*1.6);if(R()<G.leaf)this.put(2,x+(R()-.5)*.4,y,z+(R()-.5)*.4,X,.7+v*.09*R(),Z,.05+.035*R());if(R()<G.dust)this.put(0,x,y+.1,z,X*.5,.35+.5*R(),Z*.5,.45)}}}}
 step(dt,h){if(this.live<=0){this.m.visible=false;return}this.live-=dt;this.m.visible=true;const p=this.P,k=this.K,V=this.V,f=[.8,1.1,.75,1.9];for(let i=0;i<this.n;i++){const l=k.getY(i);if(l<=0)continue;const K=k.getX(i),d=K<.5?1.5:K===2?2.2:K>2.5?1.2:.3,g=K<.5?0:K===2?3.2:8.5,e=Math.max(0,1-d*dt);V[i*3]*=e;V[i*3+2]*=e;V[i*3+1]=V[i*3+1]*(K===2?e:1)-g*dt;let y=p.getY(i)+V[i*3+1]*dt,q=l-dt*f[K];const x=p.getX(i)+V[i*3]*dt,z=p.getZ(i)+V[i*3+2]*dt;if(K>.5&&V[i*3+1]<0&&y<h(x,z))q=0;p.setXYZ(i,x,y,z);k.setY(i,q);if(K===2)k.setW(i,k.getW(i)+dt*7)}p.needsUpdate=k.needsUpdate=true;this.m.material.uniforms.uPx.value=this.W.H*.5}
}
