// Final picture: soft contact shading, miniature lens blur, glow, light through the air, color.
import {T} from './kit.js';
const quad=new T.PlaneGeometry(2,2),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LIN=`uniform sampler2D tD;uniform vec2 nf;float dz(vec2 u){float z=texture2D(tD,u).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}`;
export function makePost(R,q){
  const mk=(u,fs)=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,depthTest:false,depthWrite:false,toneMapped:false}),v=x=>({value:x}),sc=new T.Scene,me=new T.Mesh(quad);me.frustumCulled=false;sc.add(me);
  let W=1,H=1,rt,ao,a1,a2,b1,b2,b3,b4,g1;const nf=v(new T.Vector2),tS=v(null),tD=v(null);
  const AO=mk({tD,nf,asp:v(1),fk:v(1),px:v(new T.Vector2)},LIN+`uniform float asp,fk;void main(){float z=dz(v);if(z>70.){gl_FragColor=vec4(1.);return;}
    float r0=.9*fk/z;float rot=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.;
    vec2 e=vec2(.0016,.0016*asp);float zx=min(abs(dz(v+vec2(e.x,0.))-z),abs(z-dz(v-vec2(e.x,0.)))),zy=min(abs(dz(v+vec2(0.,e.y))-z),abs(z-dz(v-vec2(0.,e.y))));float sl=(zx+zy)/.0016;
    for(int i=0;i<10;i++){float f=(float(i)+.5)/10.;float a=rot+float(i)*2.4;vec2 d=vec2(cos(a),sin(a)*asp)*sqrt(f)*min(r0,.09);float s=dz(v+d),s2=dz(v-d);float dd=z-(s+s2)*.5;o+=smoothstep(.02,.35,dd)*smoothstep(1.8,.7,abs(z-s))*smoothstep(1.8,.7,abs(z-s2));}
    gl_FragColor=vec4(vec3(1.-o/10.*.95),1.);}`);
  const BL=mk({t:v(null),d:v(new T.Vector2)},`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,v)*.227;c+=(texture2D(t,v+d*1.385)+texture2D(t,v-d*1.385))*.316;c+=(texture2D(t,v+d*3.23)+texture2D(t,v-d*3.23))*.0703;gl_FragColor=c;}`);
  // quarter size copy; alpha = how blurred this spot should be
  const DN=mk({tS,tD,nf,foc:v(new T.Vector4(6,4,40,1)),px:v(new T.Vector2)},LIN+`uniform sampler2D tS;uniform vec4 foc;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=(vec2(i&1,i>>1)-.5)*2.*px;c+=min(texture2D(tS,v+o).rgb,vec3(8.));}float z=dz(v);float k=max(smoothstep(foc.x+foc.y,foc.x+foc.y+foc.z,z),smoothstep(foc.x*.55,foc.x*.18,z));gl_FragColor=vec4(c*.25,k*foc.w);}`);
  const BK=mk({t:v(null),px:v(new T.Vector2),r:v(1)},`uniform sampler2D t;uniform vec2 px;uniform float r;void main(){vec4 m=texture2D(t,v);vec3 c=m.rgb;float w=1.,k=m.a;for(int i=0;i<22;i++){float f=sqrt((float(i)+.5)/22.),a=float(i)*2.39996;vec4 s=texture2D(t,v+vec2(cos(a),sin(a))*f*r*px*max(m.a,.25));float q=max(s.a,.02)*(1.+min(dot(s.rgb,vec3(.33)),4.)*.6);if(s.a<m.a*.5)q*=.15;c+=s.rgb*q;w+=q;k=max(k,s.a*smoothstep(1.,.2,f)*.9);}gl_FragColor=vec4(c/w,max(m.a,k*.0+m.a));}`);
  const BR=mk({t:v(null)},`uniform sampler2D t;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.9,2.,l),1.);}`);
  const GR=mk({tD,nf,sp:v(new T.Vector3)},LIN+`uniform vec3 sp;void main(){vec2 d=(sp.xy-v)/22.;float s=0.,w=1.;vec2 u=v+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);for(int i=0;i<22;i++){float z=dz(clamp(u,0.,1.));s+=smoothstep(60.,140.,z)*w;w*=.94;u+=d;}gl_FragColor=vec4(vec3(s/12.),1.);}`);
  const FN=mk({tS,tB:v(null),tG:v(null),tG2:v(null),tA:v(null),tR:v(null),ray:v(new T.Vector3),sat:v(1.04),expo:v(1),tintS:v(new T.Color(1,1,1)),vig:v(1),fade:v(0),aoOn:v(1),t:v(0)},`uniform sampler2D tS,tB,tG,tG2,tA,tR;uniform vec3 ray,tintS;uniform float sat,expo,vig,fade,aoOn,t;
    vec3 tm(vec3 x){x*=.82;vec3 a=x*(2.51*x+.03),b=x*(2.43*x+.59)+.14;return clamp(a/b,0.,1.);}
    void main(){vec3 c=texture2D(tS,v).rgb;c*=mix(1.,texture2D(tA,v).r,aoOn);vec4 b=texture2D(tB,v);c=mix(c,b.rgb,smoothstep(.04,.5,b.a));c+=texture2D(tG,v).rgb*.32+texture2D(tG2,v).rgb*.3;c+=ray*texture2D(tR,v).r;c*=expo;
    c=tm(c);float l=dot(c,vec3(.25,.63,.12));c=mix(vec3(l),c,sat);c=mix(c*tintS,c,smoothstep(.0,.55,l));c=mix(c,c*c*(3.-2.*c),.22);
    vec2 q=v-.5;c*=1.-vig*smoothstep(.25,.95,dot(q,q)*2.1)*.42;c=mix(c,vec3(.03,.02,.03),fade);c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.98,78.23)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`);
  const T2=(w,h,ty=T.HalfFloatType)=>new T.WebGLRenderTarget(max1(w),max1(h),{type:ty,depthBuffer:false}),max1=x=>Math.max(1,x|0);
  const go=(m,t)=>{me.material=m;R.setRenderTarget(t);R.render(sc,cam)};
  return{FN,DN,AO,GR,
    size(w,h){W=w;H=h;for(const t of[rt,ao,a1,a2,b1,b2,b3,b4,g1])t?.dispose();rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:q.msaa});rt.depthTexture=new T.DepthTexture(w,h);rt.depthTexture.type=T.UnsignedIntType;
      ao=T2(w/2,h/2,T.UnsignedByteType);g1=T2(w/2,h/2,T.UnsignedByteType);a1=T2(w/q.dof,h/q.dof);a2=T2(w/q.dof,h/q.dof);b1=T2(w/6,h/6);b2=T2(w/6,h/6);b3=T2(w/18,h/18);b4=T2(w/18,h/18)},
    get target(){return rt},get dbg(){return{ao,a1,a2,b1,b3,b4}},
    draw(scene,camera,o){
      R.setRenderTarget(rt);R.render(scene,camera);tS.value=rt.texture;tD.value=rt.depthTexture;nf.value.set(camera.near,camera.far);const asp=W/H;
      if(q.ao){AO.uniforms.asp.value=asp;AO.uniforms.fk.value=1/Math.tan(camera.fov*Math.PI/360)/asp/2;go(AO,ao);BL.uniforms.t.value=ao.texture;BL.uniforms.d.value.set(1.5/W,0);go(BL,g1);BL.uniforms.t.value=g1.texture;BL.uniforms.d.value.set(0,1.5/H);go(BL,ao)}
      DN.uniforms.px.value.set(1/W,1/H);go(DN,a1);BK.uniforms.t.value=a1.texture;BK.uniforms.px.value.set(1/asp,1);BK.uniforms.r.value=q.blur;go(BK,a2);
      BR.uniforms.t.value=a1.texture;go(BR,b1);const bl=(x,y,w,h)=>{BL.uniforms.t.value=x.texture;BL.uniforms.d.value.set(1.3/w,0);go(BL,y);BL.uniforms.t.value=y.texture;BL.uniforms.d.value.set(0,1.3/h);go(BL,x)};bl(b1,b2,W/6,H/6);BL.uniforms.t.value=b1.texture;BL.uniforms.d.value.set(0,0);go(BL,b3);bl(b3,b4,W/18,H/18);bl(b3,b4,W/18,H/18);
      const u=FN.uniforms;if(q.rays&&u.ray.value.lengthSq()>1e-5){go(GR,b2);BL.uniforms.t.value=b2.texture;BL.uniforms.d.value.set(1.5*6/W,0);go(BL,b4)}
      u.tB.value=a2.texture;u.tG.value=b1.texture;u.tG2.value=b3.texture;u.tA.value=ao.texture;u.tR.value=b4.texture;u.aoOn.value=q.ao?1:0;go(FN,null)}};
}
