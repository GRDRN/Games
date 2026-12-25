// Final picture: soft miniature blur at the top and bottom, glow, colour and vignette.
import * as THREE from 'three';
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post{
  constructor(r,q){this.r=r;this.on=true;const mk=s=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:s>=0&&s!==-1});
    this.main=mk(q.msaa);const f=()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false});this.h=[f(),f()];this.b=[f(),f()];
    this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.sc=new THREE.Scene();this.sc.add(this.quad);this.quad.frustumCulled=false;
    const sh=(f,u)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
    this.blur=sh('varying vec2 u;uniform sampler2D t;uniform vec2 d;uniform float cut;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)/11.);vec3 s=min(texture2D(t,u+d*float(i)).rgb,vec3(12.));s=max(s-cut,0.);c+=s*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',{t:{value:null},d:{value:new THREE.Vector2()},cut:{value:0}});
    this.out=sh(`varying vec2 u;uniform sampler2D t,h,b;uniform float focus,range,flash,sat,expo,glow;uniform vec2 px;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec3 c=texture2D(t,u).rgb;float k=smoothstep(range,range+.34,abs(u.y-focus));c=mix(c,texture2D(h,u).rgb,k);c+=texture2D(b,u).rgb*glow;
      c=aces(c*expo);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.22);c*=mix(vec3(1.),vec3(1.03,1.0,.955),l);
      vec2 q=u-.5;c*=1.-.62*dot(q,q);c+=flash;gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);gl_FragColor.rgb+=(fract(sin(dot(u,vec2(12.9,78.2)))*43758.5)-.5)/255.;}`,{t:{value:null},h:{value:null},b:{value:null},focus:{value:.48},range:{value:.2},flash:{value:0},sat:{value:1.06},expo:{value:.8},glow:{value:.55},px:{value:new THREE.Vector2()}});
  }
  size(w,h){this.w=w;this.hh=h;this.main.setSize(w,h);const a=Math.max(2,w>>1),b=Math.max(2,h>>1);this.h.forEach(x=>x.setSize(a,b));this.b.forEach(x=>x.setSize(Math.max(2,w>>3),Math.max(2,h>>3)));}
  pass(m,to){this.quad.material=m;this.r.setRenderTarget(to);this.r.render(this.sc,this.cam);}
  bl(src,to,x,y,cut){const u=this.blur.uniforms;u.t.value=src.texture;u.d.value.set(x,y);u.cut.value=cut;this.pass(this.blur,to);}
  render(scene,cam){const r=this.r;r.setRenderTarget(this.main);r.render(scene,cam);const sa=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;
    const s=this.hh/720,w=this.w,h=this.hh;this.bl(this.main,this.h[0],1.1*s/w,0,0);this.bl(this.h[0],this.h[1],0,1.1*s/h,0);
    this.bl(this.main,this.b[0],7*s/w,0,1.15);this.bl(this.b[0],this.b[1],0,7*s/h,0);
    const u=this.out.uniforms;u.t.value=this.main.texture;u.h.value=this.h[1].texture;u.b.value=this.b[1].texture;this.pass(this.out,null);r.shadowMap.autoUpdate=sa;}
}
