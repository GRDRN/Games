// The great lens: eight flat panels, a bull's-eye in the middle of each and stacked prisms above and below, in a brass frame that turns.
import {THREE,scene,U,dynMat,envU,LPOS} from './gfx.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const FOC=4.45;
export const LENS={g:null,mat:null};
const N=8,AP=.5*Math.cos(Math.PI/8);// distance from the axis to the flat of a panel
export function buildLens(){const g=LENS.g=new THREE.Group();g.position.y=FOC;scene.add(g);
 // prisms: triangle section swept round the eight sides. aP: which panel; normals are per face
 const pos=[],nor=[],kind=[];const tri=(a,b,c,k)=>{const n=V().subVectors(b,a).cross(V().subVectors(c,a)).normalize();for(const p of[a,b,c]){pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);kind.push(k);}};
 const quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k);};
 const at=(ap,y,i,e)=>{const r=ap/Math.cos(Math.PI/N),a=(i+e)*Math.PI*2/N+Math.PI/N*0-Math.PI/N;return V(Math.cos(a)*r,y,Math.sin(a)*r);};
 // section points [apothem,y] counter-clockwise seen from outside
 const sweep=(P,k)=>{for(let i=0;i<N;i++)for(let j=0;j<P.length;j++){const p=P[j],q=P[(j+1)%P.length];quad(at(p[0],p[1],i,0),at(q[0],q[1],i,0),at(q[0],q[1],i,1),at(p[0],p[1],i,1),k);}};
 // the beehive: seven rings leaning in above, five below
 for(const s of[1,-1]){const m=s>0?8:7;for(let i=0;i<m;i++){const y=.405+i*.066,t=i/m,ap=(s>0?AP-.155*t*t-.012:AP-.055*t*t-.012),h=.057,d=.062;const P=[[ap,s*y],[ap-.012-.02*t,s*(y+h)],[ap-d,s*(y+h*.62)]];if(s<0)P.reverse();sweep(P,1);}}
 // the belt: a flat slab per panel, its rings worked out in the shader
 for(let i=0;i<N;i++){const a=at(AP,-.385,i,.02),b=at(AP,-.385,i,.98),c=at(AP,.385,i,.98),d=at(AP,.385,i,.02);const nu=14,nv=24,P=(u,v)=>V().lerpVectors(a,b,u).lerp(V().lerpVectors(d,c,u),v);for(let j=0;j<nv;j++)for(let l=0;l<nu;l++)quad(P(l/nu,j/nv),P(l/nu,(j+1)/nv),P((l+1)/nu,(j+1)/nv),P((l+1)/nu,j/nv),2);}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('kind',new THREE.Float32BufferAttribute(kind,1));
 const gl=side=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{...U,...envU('lantern'),AP:{value:AP},in_:{value:side===THREE.BackSide?1:0},cameraPosition:{value:V()}},
  vertexShader:`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in float kind;out vec3 vP,vN,vL;flat out float vK;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vL=position;vK=kind;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`precision highp float;uniform samplerCube env;uniform vec3 b0,b1,bc,cameraPosition,K[5],tP,tD,tC;uniform float phi,envK,AP,in_,tI,time;uniform mat4 modelMatrix;uniform vec4 gA;uniform sampler2D grunge;in vec3 vP,vN,vL;flat in float vK;out vec4 o;
  vec3 look(vec3 p,vec3 d,float l){vec3 i=1./(abs(d)+1e-4)*sign(d),m=max((b0-p)*i,(b1-p)*i);float t=max(min(min(m.x,m.y),m.z),0.);vec3 q=p+d*t-bc;q.x=-q.x;return textureLod(env,q,l).rgb*envK;}
  // how near a bent ray passes the flame
  float hit(vec3 p,vec3 d,float w){vec3 c=vec3(0.,4.45,0.)-p;float t=dot(c,d);if(t<0.)return 0.;vec3 q=p+d*t-vec3(0.,4.45,0.);q.y*=.55;return exp(-dot(q,q)/(w*w));}
  void main(){float edge=0.;vec3 v=normalize(cameraPosition-vP),n=normalize(vN);float c=cos(phi),s=sin(phi);
   if(vK>1.5){// bull's-eye: a lens in the middle and stepped rings round it
    float a=(floor(atan(vL.z,vL.x)*1.27324+.5))*.785398;vec3 f=vec3(cos(a),0.,sin(a)),sd=vec3(-f.z,0.,f.x);vec2 q=vec2(dot(vL,sd),vL.y);float r=length(q)+1e-4;float st=r<.092?r/.092*.60:.30+.62*fract((r-.092)/.0345)*.0+min(r*1.55,.95);float e=r<.092?0.:fract((r-.092)/.0345);vec3 rd=(sd*q.x+vec3(0.,1.,0.)*q.y)/r;float tl=r<.092?st*.8:min(.25+r*1.75,.95);n=normalize(f+rd*tl);
    edge=r>.092?smoothstep(.70,.84,e)*smoothstep(1.,.9,e):smoothstep(.080,.092,r);if(r>.092&&e>.80)n=normalize(f*.35-rd);n=vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);}
   if(dot(n,v)<0.)n=-n;float nv=max(dot(n,v),0.);float fr=.04+.96*pow(1.-nv,5.);
   vec3 col=vec3(0.);for(int i=0;i<3;i++){float io=1.49+.045*float(i);vec3 d=refract(-v,n,1./io);vec3 ax=vec3(vP.x,0.,vP.z);vec3 n2=normalize(-ax*sign(dot(ax,v)));vec3 d2=refract(d,dot(n2,d)<0.?n2:-n2,io);if(dot(d2,d2)<.01)d2=reflect(d,n2);float g=hit(vP,d2,.085)*5.+hit(vP,d2,.30)*.42+hit(vP,-v,.16)*.6;vec3 t=look(vP,d2,.6)*.72;col[i]=t[i]+K[0][i]*g;}
   // stacked prisms: each one bends the flame level, so it glows along one edge and throws colour at the other
   if(vK<1.5){float a=(floor((atan(vL.z,vL.x))*1.27324+.5))*.785398+phi;vec3 f=vec3(cos(a),0.,sin(a));vec3 vh=normalize(vec3(v.x,0.,v.z));float fc=max(dot(f,vh),0.);float yy=abs(vL.y)-.405,q=fract(yy/.066);float e=smoothstep(.0,.35,q)*smoothstep(1.,.55,q);vec3 rb=clamp(abs(fract(vec3(q*1.1+.05,q*1.1+.38,q*1.1+.72))*2.-1.)*1.6-.3,0.,1.);col=col*.62+K[0]*(e*(.05+.85*pow(fc,14.)+.16*fc*fc)+rb*(.05*fc+.35*pow(fc,40.))*smoothstep(.55,.95,q));}
   else col=col*(1.-.55*edge)+K[0]*(.035+.12*edge);
   col*=vec3(.90,1.,.95);vec3 R=reflect(-v,n);col=col*(1.-fr)+look(vP,R,.4)*fr*1.6;vec3 Lt=normalize(tP-vP);float hh=max(dot(n,normalize(Lt+v)),0.);col+=tC*tI*smoothstep(.86,.98,dot(-Lt,tD))*(pow(hh,240.)*3.+pow(hh,24.)*.05)/(1.+dot(tP-vP,tP-vP));
   float al=vK>1.5?.55:.62;al=mix(al,.35,in_);float lum=max(col.r,max(col.g,col.b));o=vec4(col*mix(1.,.55,in_),al);}`});
 for(const[s,r]of[[THREE.BackSide,3],[THREE.FrontSide,4]]){const m=new THREE.Mesh(G,gl(s));m.renderOrder=r;m.frustumCulled=false;m.userData={nosh:1,noenv:1};g.add(m);LENS.mat=m.material;}
 // brass: corner posts following the beehive, rings, a cap
 const bm=dynMat('plain','lantern',{metal:1,wear:.25}),W=(q,c=[.70,.50,.21],r=.26)=>{const n=q.attributes.position.count,a=new Uint8Array(n*4);for(let i=0;i<n;i++){a[i*4]=Math.sqrt(c[0])*255;a[i*4+1]=Math.sqrt(c[1])*255;a[i*4+2]=Math.sqrt(c[2])*255;a[i*4+3]=r*255;}q.setAttribute('color',new THREE.BufferAttribute(a,4,true));if(!q.attributes.uv)q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));const m=new THREE.Mesh(q,bm);m.frustumCulled=false;g.add(m);return m;};bm.uniforms.uvR.value.set(0,0,1,1);
 const ap=y=>y>.4?AP-.155*((y-.405)/.53)**2-.006:y<-.4?AP-.055*((-y-.405)/.46)**2-.006:AP+.004;
 for(let i=0;i<N;i++){const a=i*Math.PI*2/N-Math.PI/N;const pts=[];for(let y=-.88;y<=.95;y+=.06){const r=ap(y)/Math.cos(Math.PI/N)+.004;pts.push(V(Math.cos(a)*r,y,Math.sin(a)*r));}const c=new THREE.CatmullRomCurve3(pts);W(new THREE.TubeGeometry(c,34,.0115,6));}
 const poly=(y,t)=>{const p=[],r=ap(y)/Math.cos(Math.PI/N)+.003;for(let i=0;i<=N;i++){const a=i*Math.PI*2/N-Math.PI/N;p.push(V(Math.cos(a)*r,y,Math.sin(a)*r));}for(let i=0;i<N;i++){W(new THREE.TubeGeometry(new THREE.LineCurve3(p[i],p[i+1]),1,t,6));}};
 poly(.394,.011);poly(-.394,.011);poly(-.875,.016);poly(.945,.014);W(new THREE.CylinderGeometry(.27,.36,.03,8,1).rotateY(Math.PI/8).translate(0,.965,0),[.62,.44,.19],.3);W(new THREE.CylinderGeometry(.05,.09,.07,16).translate(0,1.01,0));
 W(new THREE.CylinderGeometry(.50,.50,.025,8).rotateY(Math.PI/8).translate(0,-.905,0),[.55,.39,.17],.32);
 g.traverse(o=>{if(o.isMesh&&!o.userData.nosh)o.userData.noenv=1;});return g;}
