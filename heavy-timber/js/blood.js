// Blood on the ground: drops, splashes and pools, each one a small flat patch with its own spatter drawn in the shader.
import * as THREE from '../lib/three.min.js?v=2';
// what each kind of hit leaves: first metres without any, metres between drops, metres between signs you can follow, size, colour
export const HIT={
 lung:{dry:2.5,drop:.42,sign:5.5,k:1.15,c:[.25,.007,.009]},
 liver:{dry:7,drop:.85,sign:8,k:.95,c:[.15,.004,.006]},
 edge:{dry:8,drop:1.3,sign:10,k:.72,c:[.21,.008,.008]},
 gut:{dry:12,drop:1.5,sign:12,k:.70,c:[.13,.016,.006]}};
export class Blood{
 constructor(W,C,max=1100){this.C=C;this.max=max;const pq=new THREE.PlaneGeometry(1,1),g=this.geo=new THREE.InstancedBufferGeometry(),B=(n,k)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(max*k),k);g.setAttribute(n,a);return a};g.index=pq.index;g.setAttribute('position',pq.attributes.position);
  this.P=B('iP',4);this.Q=B('iQ',4);this.K=B('iK',4);this.u={uL:{value:1}};
  // iP: place and heading. iQ: length, width, slopes. iK: colour, and shape (0 drops, 1 splash, 2 pool) plus a seed
  this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:THREE.DoubleSide,
   vertexShader:'attribute vec4 iP,iQ,iK;varying vec2 v;varying vec4 k;varying float fz;void main(){v=position.xy*2.;vec2 f=vec2(sin(iP.w),-cos(iP.w)),r=vec2(-f.y,f.x);float a=position.y*iQ.x,b=position.x*iQ.y;vec4 m=viewMatrix*vec4(iP.x+f.x*a+r.x*b,iP.y+iQ.z*a+iQ.w*b,iP.z+f.y*a+r.y*b,1.);k=iK;fz=smoothstep(110.,60.,-m.z);gl_Position=projectionMatrix*m;}',
   fragmentShader:`varying vec2 v;varying vec4 k;varying float fz;uniform float uL;vec2 h(float n){return fract(sin(vec2(n*127.1+3.7,n*311.7+1.3))*43758.5453);}
    float blob(vec2 p,vec2 c,float r,float s){vec2 d=p-c;float a=atan(d.y,d.x);return smoothstep(r,r*.72,length(d)*(1.+.13*sin(a*3.+s*6.3)+.08*sin(a*7.+s*17.)));}
    void main(){float s=floor(fract(k.w)*256.+.5)/256.,t=floor(k.w),a=0.;
     if(t>1.5)a=blob(v,vec2(0.),.80,s);else if(t>.5)a=blob(v*vec2(1.25,1.),vec2(0.,-.22),.40,s);
     int n=t>1.5?5:t>.5?11:6;for(int i=0;i<11;i++){if(i>=n)break;float f=float(i);vec2 q=h(f+s*91.),z=h(f*1.7+s*37.+9.);vec2 c=t>.5?vec2((q.x-.5)*(t>1.5?1.7:.9+q.y*.6),-.1+q.y*.95):(q-.5)*1.6;float r=t>.5?.045+.10*z.x*z.x:.09+.17*z.x*z.x;a=max(a,blob(v*vec2(1.,t>.5?.72:1.),c*vec2(1.,t>.5?.72:1.),r,z.y));}
     if(a<.02)discard;float e=1.-smoothstep(.55,1.,a);gl_FragColor=vec4(k.rgb*uL*(t>1.5?mix(.80,.42,smoothstep(.75,.1,length(v))):1.+.3*e),a*.95*fz);}`}));
  this.m.frustumCulled=false;this.m.renderOrder=.56;this.m.visible=false;W.scene.add(this.m);this.clear()}
 clear(){this.i=this.n=0;this.geo.instanceCount=0;this.m.visible=false}
 put(shape,x,z,h,l,w,c){const C=this.C,f=[Math.sin(h),-Math.cos(h)],e=.35,i=this.i,sa=(C.y(x+f[0]*e,z+f[1]*e)-C.y(x-f[0]*e,z-f[1]*e))/(2*e),sb=(C.y(x-f[1]*e,z+f[0]*e)-C.y(x+f[1]*e,z-f[0]*e))/(2*e),q=.86+Math.random()*.3;
  this.P.setXYZW(i,x,C.y(x,z)+.02,z,h);this.Q.setXYZW(i,l,w,sa,sb);this.K.setXYZW(i,c[0]*q,c[1]*q,c[2]*q,shape+.05+Math.random()*.9);this.i=(i+1)%this.max;this.n=Math.max(this.n,i+1);this.geo.instanceCount=this.n;this.m.visible=true;for(const a of[this.P,this.Q,this.K])a.needsUpdate=true}
}
