// Everything that grows: leaves, crops by stage, grass, flowers.
import {T,G,U,dress,merge,place,tint,rng,cl,mix,ss,sin,cos,PI,abs,max,min,hypot,pow,sqrt,floor,WX,WZ} from './kit.js';
const lin=c=>c<=.04045?c/12.92:pow((c+.055)/1.055,2.4),enc=h=>[h>>16&255,h>>8&255,h&255].map(v=>sqrt(lin(v/255)));
const V=(x,y,z)=>new T.Vector3(x,y,z);
// a leaf blade: grows along +z from the origin, folded at the middle and curling down
export function leaf({l=1,w=.4,curl=.6,lift=.6,fold=.35,shape=t=>sin(PI*pow(t,.8)),wave=0,serr=0,nt=8,nx=2,a=0x4f8a34,b=0x86b84a,vein=.5,thin=1,rough=.5}={}){
  const g=new T.BufferGeometry,P=[],C=[],M=[],I=[],ca=enc(a),cb=enc(b);let y=0,z=0,an=lift;const dl=l/nt;
  for(let i=0;i<=nt;i++){const t=i/nt,hw=w*max(.012,shape(t))*(1+serr*((i&1)?.5:-.5));
    for(let j=-nx;j<=nx;j++){const u=j/nx,e=abs(u);const up=fold*e*hw+wave*sin(t*11+(u>0?0:1.6))*e*e;
      P.push(u*hw,y+up*cos(an),z-up*sin(an));const k=cl(.25+.6*t+(e<.01?vein:0)+(.5-e)*.25);for(let c=0;c<3;c++)C.push(mix(ca[c],cb[c],k)*255);C.push(255*(.55+.45*ss(0,.35,t)));M.push(rough*255,thin*255)}
    y+=sin(an)*dl;z+=cos(an)*dl;an-=curl*2.2/nt}
  const n=nx*2+1;for(let i=0;i<nt;i++)for(let j=0;j<nx*2;j++){const q=i*n+j;I.push(q,q+n,q+1,q+1,q+n,q+n+1)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal,s=new Int16Array(N.count*3);for(let i=0;i<s.length;i++)s[i]=N.array[i]*32767;g.setAttribute('normal',new T.BufferAttribute(s,3,true));
  g.setAttribute('color',new T.BufferAttribute(new Uint8Array(C),4,true));g.setAttribute('mat',new T.BufferAttribute(new Uint8Array(M),2,true));g.setIndex(new T.BufferAttribute(new Uint32Array(g.index.array),1));return g;
}
export function stem(pts,r0,r1,hex=0x5f8f3c,n=6,rough=.6){
  const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),k=max(4,pts.length*3),g=new T.TubeGeometry(c,k,1,n,false),P=g.attributes.position;
  for(let i=0;i<=k;i++){const q=c.getPointAt(i/k),r=mix(r0,r1,i/k);for(let j=0;j<=n;j++){const o=i*(n+1)+j;P.setXYZ(o,q.x+(P.getX(o)-q.x)*r,q.y+(P.getY(o)-q.y)*r,q.z+(P.getZ(o)-q.z)*r)}}
  return conv(tint(g,hex,rough,.15));
}
export function conv(g){const N=g.attributes.normal;if(!(N.array instanceof Int16Array)){const s=new Int16Array(N.count*3);for(let i=0;i<s.length;i++)s[i]=cl(N.array[i],-1,1)*32767;g.setAttribute('normal',new T.BufferAttribute(s,3,true))}if(!(g.index?.array instanceof Uint32Array)){const n=g.index?g.index.array:Array.from({length:g.attributes.position.count},(_,i)=>i);g.setIndex(new T.BufferAttribute(new Uint32Array(n),1))}return g}
export const mdl=(n,x=0,y=0,z=0,s=1,ry=0,rx=0,rz=0)=>{const g=G[n].clone();const m=g.attributes.mat;g.setAttribute('mat',new T.BufferAttribute(m.array.slice(),2,true));for(let i=0;i<m.count;i++)g.attributes.mat.array[i*2+1]=0;g.setIndex(new T.BufferAttribute(new Uint32Array(g.index.array),1));return xf(g,x,y,z,ry,rx,rz,s)};
export function xf(g,x,y,z,ry=0,rx=0,rz=0,s=1){const N=g.attributes.normal,e=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),v=V();const P=g.attributes.position;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).multiplyScalar(s).applyQuaternion(e);P.setXYZ(i,v.x+x,v.y+y,v.z+z);v.set(N.getX(i),N.getY(i),N.getZ(i)).applyQuaternion(e);N.setXYZ(i,v.x,v.y,v.z)}return g}
// sway: more with height above the plant's own root
const SWAY=`float pr=length(vec2(transformed.x,transformed.z));vec3 ro=wp.xyz;
#ifdef USE_INSTANCING
ro=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
#endif
float hy=max(0.,wp.y-ro.y);float gu=.5+.5*sin(uTime*.7+ro.x*.05+ro.z*.07);
vec2 sw=vec2(sin(uTime*1.7+ro.x*.6+wp.y*.35),cos(uTime*1.3+ro.z*.7+wp.x*.4))*uWind*gu*(.012*hy+.0016*hy*hy)+vec2(sin(uTime*5.+wp.x*4.),cos(uTime*4.3+wp.z*4.))*uWind*.012*min(pr,1.);
vec2 aw=wp.xz-uYou.xz;float ad=length(aw);float ps=(1.-smoothstep(.2,1.3,ad))*step(abs(wp.y-uYou.y-.8),1.6)*uYou.w;sw+=aw/max(ad,.05)*ps*.42*smoothstep(.1,1.,hy);
float ss1=1.;
#ifdef USE_INSTANCING
ss1=length(instanceMatrix[0].xyz);mat3 im=mat3(instanceMatrix);transformed+=transpose(im)*vec3(sw.x,-ps*.12*hy,sw.y)/(ss1*ss1);
#else
transformed+=vec3(sw.x,0.,sw.y);
#endif
`;
export const plantMat=dress(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,envMapIntensity:.6}),{toy:1,plant:1,wind:SWAY,frag:'gLeaf=vMat.y;',end:'reflectedLight.directSpecular*=.3;'});
export const plantDepth=(()=>{const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});return m})();

// ---------- crops ----------
export const CROPS=['radish','carrot','strawberry','tomato','corn','sunflower','pumpkin'];
const ring=(n,f,r)=>Array.from({length:n},(_,i)=>f(i/n*2*PI+r()*.5,i,r));
function sprout(){const r=rng(1);return merge([stem([[0,-.1,0],[.03,.25,0],[0,.5,0]],.045,.035,0x8fbf5a),...[0,PI].map(a=>xf(leaf({l:.5,w:.2,lift:.5,curl:.35,shape:t=>pow(sin(PI*pow(t,.6)),.7),a:0x6fae3e,b:0xa9d864,nt:6}),0,.48,0,a))])}
const parts={
 radish(s){const r=rng(3),k=[.55,.85,1][s-1],o=ring(s==1?5:9,(a,i)=>xf(leaf({l:(1.1+r()*.6)*k*1.15,w:.36*k,lift:1.15-(i%3)*.22,curl:.55+r()*.3,wave:.05,serr:.22,nt:10,a:0x3f7f30,b:0x8cc152,shape:t=>pow(t,.9)*sin(PI*pow(t,.55))*1.1+.06}),0,.05,0,a),r);if(s==3)o.push(mdl('v_radish_lo',0,.1,0,1.05));return o},
 carrot(s){const r=rng(5),k=[.5,.8,1][s-1],o=[];ring(s==1?5:8,(a,i)=>{const l=(1.8+r()*.9)*k,t=.55+r()*.35,x=cos(a),z=sin(a),p=u=>[x*l*u*t*(.4+.6*u),l*u*(1-.28*u*u),z*l*u*t*(.4+.6*u)];o.push(stem([p(0),p(.5),p(1)],.05*k,.02,0x7fb04a,5));
   for(let j=0;j<6;j++){const u=.42+j*.115,q=p(min(u,1));for(const sd of[-1,1])o.push(xf(leaf({l:(.62-j*.06)*k,w:.13*k,lift:.35,curl:.25,serr:.75,nt:7,nx:1,a:0x4d8f36,b:0x93c95a,fold:.2}),...q,PI/2-a+sd*1.05))}o.push(xf(leaf({l:.5*k,w:.14*k,lift:.4,curl:.2,serr:.7,nt:6,nx:1,a:0x4d8f36,b:0x93c95a}),...p(1),PI/2-a))},r);if(s==3)o.push(mdl('v_carrot_lo',0,.16,0,1));return o},
 strawberry(s){const r=rng(9),k=[.55,.9,1][s-1],o=[];ring(s==1?4:9,(a,i)=>{const h=(.75+r()*.7)*k,R=(.35+r()*.6)*k*(i<3?.4:1.15),x=cos(a)*R,z=sin(a)*R;o.push(stem([[0,0,0],[x*.35,h*.6,z*.35],[x,h,z]],.04,.03,0x86a94c,5));for(const q of[-1.25,0,1.25])o.push(xf(leaf({l:.72*k,w:.31*k,lift:.35,curl:.45,fold:.3,serr:.24,nt:9,a:0x2f7a33,b:0x6fb04a,shape:t=>pow(sin(PI*pow(t,.75)),.75)}),x,h,z,PI/2-a+q))},r);
   if(s>=2)for(let i=0;i<5;i++){const a=i*1.26+.4,R=1.05,x=cos(a)*R,z=sin(a)*R;if(s==2){const h=.95;o.push(stem([[0,0,0],[x*.5,h*.9,z*.5],[x,h,z]],.03,.025,0x9ab85c,5),flower(x,h,z,.24,5,0xffffff,0xf4cf4b))}else if(i<4){o.push(stem([[0,0,0],[x*.6,1.15,z*.6],[x*1.05,.92,z*1.05]],.03,.028,0x9ab85c,5),mdl('v_strawberry_lo',x*1.07,.5,z*1.07,.72,a))}}return o},
 tomato(s){const r=rng(12),H=[2,4.6,5.6][s-1],o=[];const wob=y=>[.14*sin(y*1.4),y,.14*cos(y*1.7)-.1];
   o.push(conv(tint(place(new T.CylinderGeometry(.1,.12,H+1.1,8),.28,(H+1.1)/2-.2,-.15),0xc9a46c,.85,0)));o.push(stem([0,.25,.5,.75,1].map(t=>wob(H*t)),.12,.05,0x5f8f3c,7));
   const n=[5,11,13][s-1];for(let i=0;i<n;i++){const y=H*(.18+.8*i/n),a=i*2.4,q=wob(y),L=(1.25-.45*i/n);const d=[cos(a),sin(a)];o.push(stem([q,[q[0]+d[0]*L*.5,y+.28,q[2]+d[1]*L*.5],[q[0]+d[0]*L,y+.1,q[2]+d[1]*L]],.045,.025,0x6f9b44,5));
     for(let j=0;j<5;j++){const u=j==4?1:.45+(j>>1)*.3,sd=j==4?0:(j&1?1:-1);o.push(xf(leaf({l:.66,w:.23,lift:.15,curl:.6,fold:.3,serr:.45,nt:8,nx:1,a:0x3a7430,b:0x7fb04c}),q[0]+d[0]*L*u,y+.18+.1*(1-u),q[2]+d[1]*L*u,PI/2-a+sd*1.1))}}
   if(s==2)for(let i=0;i<5;i++){const y=H*(.35+.13*i),a=i*2.4+1.2;o.push(flower(cos(a)*.6,y,sin(a)*.6,.2,5,0xffd83a,0xe8a91e))}
   if(s==3)for(let i=0;i<5;i++){const y=1.5+i*.82,a=i*2.4+1.1,q=wob(y);o.push(stem([q,[q[0]+cos(a)*.4,y+.15,q[2]+sin(a)*.4],[q[0]+cos(a)*.62,y-.05,q[2]+sin(a)*.62]],.045,.04,0x6f9b44,5),mdl('v_tomato_lo',q[0]+cos(a)*.62,y-.62,q[2]+sin(a)*.62,.86,a))}return o},
 corn(s){const H=[3,7.4,9.6][s-1],o=[stem([[0,-.1,0],[.05,H*.5,0],[0,H,.05]],.2,.07,0x86a84a,8)],n=[5,8,10][s-1];for(let i=0;i<n;i++){const y=H*(.06+.82*i/n);o.push(xf(leaf({l:min(3.4,H*.55)*(1-.35*i/n),w:.27,lift:1.05,curl:1.05,fold:.55,wave:.07,nt:12,a:0x4f8f34,b:0x9cc65a,shape:t=>pow(1-t,.55)*min(1,t*7+.45)}),0,y,0,i*PI+.25*sin(i*5)))}
   if(s>=2)for(let i=0;i<7;i++)o.push(stem([[0,H-.05,0],[cos(i*.9)*.2,H+.7,sin(i*.9)*.2],[cos(i*.9)*.55,H+1.25,sin(i*.9)*.55]],.05,.03,0xd9c06a,4));
   if(s==3)for(const[y,a]of[[3.6,.6],[5.1,3.6]]){const x=sin(a),z=cos(a);o.push(mdl('v_corn_lo',x*.5,y+1.15,z*.5,.95,a,.3));for(const q of[-1.5,1.5,PI])o.push(xf(leaf({l:1.9,w:.36,lift:1.35,curl:q==PI?.15:.45,fold:-.6,nt:7,a:0x7fae48,b:0xb9d67c,shape:t=>pow(sin(PI*pow(t,.6)),.6)}),x*.42,y-.05,z*.42,a+q))}return o},
 sunflower(s){const H=[2.6,8,10.8][s-1],o=[stem([[0,-.1,0],[.1,H*.5,-.06],[0,H*.93,0],[0,H,s>1?.5:.05]],.2,.13,0x6f9b3e,8)],n=[4,8,10][s-1],r=rng(4);for(let i=0;i<n;i++){const y=H*(.1+.76*i/n);o.push(xf(leaf({l:1.75-.6*i/n,w:.68-.2*i/n,lift:.6,curl:.75,fold:.25,serr:.14,nt:9,a:0x3f7d2e,b:0x86b84c,shape:t=>pow(sin(PI*pow(t,.55)),.8)}),0,y,0,i*2.4))}
   if(s==2)o.push(xf(ball(.55,0x6f9b3e),0,H+.1,.6),...ring(9,a=>xf(leaf({l:.85,w:.2,lift:1.2,curl:-.25,nt:5,nx:1,a:0x5f8f36,b:0xd9c04a}),sin(a)*.32,H+.3+cos(a)*.0,.6+cos(a)*.32,a),r));
   if(s==3){const g=[mdl('v_sunflower_lo',0,0,0,1)];for(let k=0;k<2;k++)for(let i=0;i<17;i++){const a=(i+k*.5)/17*2*PI;const l=leaf({l:1.15-.12*k+r()*.14,w:.24,lift:0,curl:k?.1:-.12,fold:.35,nt:6,nx:1,a:0xf0a010,b:0xffd62e,vein:.1,thin:.9,shape:t=>pow(sin(PI*pow(t*.96+.04,.7)),.8)});xf(l,0,0,0,0,0,0);xf(l,0,0,.8,0,0,0);xf(l,0,0,0,PI/2,0,0);g.push(xf(l,0,0,-.1*k,0,0,a))}
     for(let i=0;i<12;i++){const a=i/12*2*PI+.1,l=leaf({l:.9,w:.22,lift:0,curl:.35,nt:5,nx:1,a:0x4c8a32,b:0x79ad46});xf(l,0,0,.75);xf(l,0,0,0,PI/2);g.push(xf(l,0,0,-.22,0,0,a))}
     for(const q of g)o.push(xf(q,0,H+.05,.75,0,.18,0,1.05))}return o},
 pumpkin(s){const r=rng(21),o=[],k=[.45,1,1][s-1],n=s==1?4:13;const arm=[0,2.2,4.1];for(const[ai,a]of arm.entries()){const L=3.6*k,p=t=>[cos(a+t*.9)*L*t,.16+.12*sin(t*9),sin(a+t*.9)*L*t];o.push(stem([0,.25,.5,.75,1].map(p),.13*k+.03,.05,0x7f9f48,6));
     for(let i=0;i<n/3;i++){const t=.18+.8*i/(n/3),q=p(t),h=(1.15+r()*1.1)*k,b=r()*6;o.push(stem([q,[q[0]+cos(b)*.15,h*.6,q[2]+sin(b)*.15],[q[0]+cos(b)*.3,h,q[2]+sin(b)*.3]],.07,.05,0x8fae58,5));const c=[q[0]+cos(b)*.3,h,q[2]+sin(b)*.3];for(let j=0;j<5;j++)o.push(xf(leaf({l:1.15*k*(j?1-.12*abs(j-2.5):1),w:.5*k,lift:.28,curl:.4,fold:.25,serr:.12,nt:7,a:0x35702f,b:0x76a848,shape:t=>pow(sin(PI*pow(t,.65)),.6)}),...c,b+j*1.2566))}}
   if(s==2)o.push(flower(1.2,1.1,.8,.62,5,0xffa81e,0xe88410),flower(-1.4,.9,-.7,.55,5,0xffa81e,0xe88410));
   if(s==3)o.push(mdl('v_pumpkin_lo',.2,1.12,.2,1.65,.4));return o}};
const ball=(r,hex,a=10,b=8)=>conv(tint(new T.SphereGeometry(r,a,b),hex,.7,.2));
export function flower(x,y,z,r,n,petal,eye,tilt=.3){const o=[];for(let i=0;i<n;i++)o.push(xf(leaf({l:r,w:r*(n>8?.17:.36),lift:.25,curl:.2,nt:n>8?8:6,nx:1,a:petal,b:petal,vein:0,thin:.85,shape:t=>.12+.88*pow(sin(PI*pow(t*.985+.015,.95)),.42)*(.55+.45*t)}),0,0,0,i/n*2*PI));o.push(conv(tint(place(new T.SphereGeometry(r*(n>8?.3:.24),8,5),0,.02,0,0,0,0),eye,.8,.2)));return xf(merge(o),x,y,z,x*7,tilt)}
export function cropGeos(){const o={sprout:sprout()};for(const c of CROPS)for(let s=1;s<4;s++)o[c+s]=merge(parts[c](s));return o}
export const giantVine=()=>{const o=[],r=rng(31);for(let a=0;a<7;a++){const b=a*.9,L=6.5+r()*2,p=t=>[cos(b+t*.7)*L*t,.25+.2*sin(t*8),sin(b+t*.7)*L*t];o.push(stem([0,.25,.5,.75,1].map(p),.24,.09,0x7f9f48,7));for(let i=0;i<6;i++){const t=.25+i*.14,q=p(t),h=1.6+r()*1.8,c=[q[0]+r()-.5,h,q[2]+r()-.5];o.push(stem([q,[q[0],h*.6,q[2]],c],.1,.07,0x8fae58,5));for(let j=0;j<5;j++)o.push(xf(leaf({l:1.7,w:.75,lift:.28,curl:.45,serr:.12,nt:7,a:0x35702f,b:0x76a848,shape:t=>pow(sin(PI*pow(t,.65)),.6)}),...c,b+j*1.2566))}}return merge(o)};
// ---------- wild plants ----------
export const wild={
 daisy(){return merge([stem([[0,-.1,0],[.1,1.6,.05],[0,3.1,.1]],.06,.045,0x6f9b44,5),flower(0,3.1,.1,.78,15,0xffffff,0xf6c22e,.35),...[0,2,4.2].map(a=>xf(leaf({l:1.1,w:.2,lift:.8,curl:.6,serr:.3}),0,.05,0,a))])},
 clover(){const o=[];for(let i=0;i<5;i++){const a=i*1.3,x=cos(a)*.5,z=sin(a)*.5,h=.7+(i%3)*.3;o.push(stem([[0,0,0],[x*.7,h*.7,z*.7],[x,h,z]],.03,.025,0x86a94c,4));for(let j=0;j<3;j++)o.push(xf(leaf({l:.5,w:.26,lift:.2,curl:.2,nt:6,a:0x3f8a35,b:0x8cc860,shape:t=>pow(t,.5)*pow(max(0,1-pow(t,7)),.5)}),x,h,z,a+j*2.094))}return merge(o)},
 dandelion(){const o=[stem([[0,-.1,0],[.1,1.4,0],[0,2.7,.05]],.07,.06,0xa9b86a,6)];for(let i=0;i<7;i++)o.push(xf(leaf({l:1.7,w:.3,lift:.5,curl:.55,serr:.7,nt:10}),0,.02,0,i*.9));for(let k=0;k<3;k++)for(let i=0;i<14;i++)o.push(xf(leaf({l:.62-.1*k,w:.075,lift:.25+k*.45,curl:.1,nt:3,nx:1,a:0xf5b912,b:0xffdd33,thin:.8}),0,2.7,.05,i/14*2*PI+k*.2));return merge(o)},
 hosta(){const r=rng(6),o=[];for(let i=0;i<22;i++)o.push(xf(leaf({l:4+r()*2.5,w:.95+r()*.3,lift:1.25-.045*i,curl:.85,fold:.4,nt:10,a:0x2f6b34,b:i%3?0x7fae52:0xb9cf7a,shape:t=>pow(sin(PI*pow(t,1.15)),.8)*ss(.12,.4,t)+.06}),0,0,0,i*2.4));return merge(o)},
 lavender(){const r=rng(8),o=[];for(let i=0;i<14;i++){const a=i*2.4,R=.5+r()*1.6,h=6+r()*3,x=cos(a)*R,z=sin(a)*R;o.push(stem([[x*.2,0,z*.2],[x*.6,h*.55,z*.6],[x,h,z]],.06,.05,0x8a9f78,4));for(let k=0;k<6;k++)o.push(xf(ball(.24-.02*k,k&1?0x8a6fd0:0x7458bd,6,4),x*(1+k*.03),h-.9+k*.36,z*(1+k*.03),0,0,0,1));for(let k=0;k<3;k++)o.push(xf(leaf({l:1.6,w:.09,lift:1.1,curl:.3,nt:4,nx:1,a:0x7d9a78,b:0xa9bf98}),x*.3,h*.1*k,z*.3,a+k*2))}return merge(o)},
 holly(){const r=rng(14),o=[stem([[0,0,0],[.3,9,0],[0,18,.3]],.34,.14,0x7f9f58,6)];const cs=[0xe8567e,0xf28fb0,0xc93a5c];for(let i=0;i<11;i++){const y=6+i*1.05,a=i*2.4;o.push(xf(flower(0,0,0,1.25-.07*i,5,cs[i%3],0xf7e08a,0),cos(a)*.55,y,sin(a)*.55,PI/2-a,1.15))}for(let i=0;i<14;i++)o.push(xf(leaf({l:2.6-.1*i,w:1.05,lift:.5,curl:.6,serr:.15,nt:7,shape:t=>pow(sin(PI*pow(t,.6)),.6)}),0,.4+i*.6,0,i*2.4+1));return merge(o)},
 oakleaf(){return leaf({l:2.3,w:.72,lift:.12,curl:.28,fold:.3,wave:.06,nt:18,nx:2,a:0x8a4f22,b:0xc98a3a,vein:.35,thin:.7,rough:.6,shape:t=>(.45+.55*abs(sin(t*PI*4)))*pow(sin(PI*pow(t*.97+.03,.85)),.6)*(t<.1?.12:1)})},
 spray(){const r=rng(17),o=[];for(let i=0;i<9;i++)o.push(xf(leaf({l:3.4,w:1.1,lift:.1+r()*.5,curl:.3,nt:4,nx:1,a:0x3f7a2e,b:0x86b54a,shape:t=>pow(sin(PI*pow(t,.8)),.7)}),(r()-.5)*3,(r()-.5)*2,(r()-.5)*3,r()*6.3,(r()-.5)*.8));return merge(o)},
 weed(){const r=rng(19),o=[];for(let i=0;i<11;i++)o.push(xf(leaf({l:1.5+r()*1.4,w:.15+r()*.1,lift:1.3-r()*.5,curl:.6,serr:i%3?0:.6,nt:7,nx:1,a:0x4f7d34,b:0xa3b65a}),(r()-.5)*.5,-.05,(r()-.5)*.5,r()*6.3));return merge(o)}};
// ---------- grass that follows the camera ----------
export function grass(n,S,wide,near){ // n tufts scattered over an S by S square that wraps around the player
  const r=rng(n),B=near?4:3,P=[],K=[],I=[];let v=0;
  for(let b=0;b<B;b++){const a=b*2.3+.4,ox=cos(a*3)*.16*wide,oz=sin(a*3)*.16*wide,h=.62+.38*((b*7)%4)/3,seg=near?3:2;for(let i=0;i<=seg;i++){const t=i/seg;for(const sd of i<seg?[-1,1]:[0]){P.push(sd,t*h,b);K.push(a,ox,oz)}}
    for(let i=0;i<seg;i++){const q=v+i*2;if(i<seg-1)I.push(q,q+1,q+2,q+1,q+3,q+2);else I.push(q,q+1,q+2)}v+=seg*2+1}
  const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setAttribute('kk',new T.Float32BufferAttribute(K,3));g.setIndex(I);
  const o=new Float32Array(n*4);for(let i=0;i<n*4;i++)o[i]=r();g.setAttribute('off',new T.InstancedBufferAttribute(o,4));g.instanceCount=n;
  const u={uC:{value:new T.Vector3},uGrass:{value:null}};
  const m=dress(new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.62,envMapIntensity:.35}),{u,vpre:`attribute vec4 off;attribute vec3 kk;uniform vec3 uC;uniform sampler2D uGrass;varying vec4 vG;`,
    wind:`float S=${S.toFixed(1)};vec2 c0=mod(off.xy*S-uC.xz+S*.5,S)-S*.5+uC.xz;vec4 gm=texture2D(uGrass,vec2(c0.x/${(WX*2).toFixed(1)}+.5,c0.y/${(WZ*2).toFixed(1)}+.5));
float dc=length(c0-uC.xz);float keep=step(off.z*.92+.04,gm.r)*${near?'smoothstep(S*.5,S*.36,dc+off.w*4.)':'smoothstep(S*.5,S*.42,dc)*smoothstep(UNEAR*.30,UNEAR*.40,dc+off.w*4.)'.replaceAll('UNEAR','46.')};
float tall=mix(.5+.42*off.w,2.3+2.1*off.w*off.w,gm.g)*(.55+.45*gm.r);float t=position.y;float H=tall*keep;
float an=kk.x+off.w*6.283;vec2 fd=vec2(cos(an),sin(an)),sd=vec2(-fd.y,fd.x);float wd=${(.066*wide).toFixed(3)}*(1.-t*.75)*(.8+.6*gm.g)*step(.01,keep);
float bend=(.22+.3*off.w)*t*t*(1.+gm.g*.6);vec2 rt=c0+kk.yz;
float gu=.5+.5*sin(uTime*.8+rt.x*.06+rt.y*.09);vec2 wd2=vec2(sin(uTime*1.6+rt.x*.35+rt.y*.2),cos(uTime*1.2+rt.y*.4))*uWind*gu*.16*t*t+vec2(.1,.04)*uWind*gu*t*t;
vec2 aw=rt-uYou.xz;float ad=length(aw);float ps=(1.-smoothstep(.25,1.25,ad))*uYou.w*step(abs(gm.b-uYou.y),1.2);
vec2 xy=rt+sd*position.x*wd+(fd*bend+wd2)*H+aw/max(ad,.06)*ps*.75*t*H;
transformed=vec3(xy.x,gm.b-.05+t*H*(1.-ps*.55),xy.y);vG=vec4(t,off.w,gm.g,gm.a);wp=vec4(transformed,1.);`,
    vnorm:`vec3 objectNormal=normalize(vec3(cos(kk.x+off.w*6.283)*.45+position.x*sin(kk.x+off.w*6.283)*-.35,1.,sin(kk.x+off.w*6.283)*.45+position.x*cos(kk.x+off.w*6.283)*.35));`,
    fpre:'varying vec4 vG;',frag:`vec3 lo=mix(vec3(.028,.062,.012),vec3(.05,.07,.018),vG.z),hi=mix(vec3(.17,.33,.045),vec3(.33,.38,.09),vG.w*.8+vG.z*.25);hi=mix(hi,vec3(.42,.36,.15),step(.93,vG.y)*.8);diffuseColor.rgb=mix(lo,hi,pow(vG.x,.85))*(.8+.4*vG.y);gLeaf=.9;gAO=mix(.28,1.,smoothstep(0.,.75,vG.x));`,
    norm:'if(!gl_FrontFacing)normal=-normal;',lift:9,plant:1,end:'reflectedLight.directSpecular*=.1;'});
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.userData.u=u;return mesh;
}
