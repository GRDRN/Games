// What the cars mirror, and the soft dark patch that sits them on the road.
// The mirrored sky is worked out in the paint and glass shaders: clouds, a ring of trees, the sun
// and (at night) lanterns. It shifts with the car's place on the track, so it slides over the car.
import * as THREE from 'three';
export const shine={ on:{value:1}, uN:{value:null}, skyA:{value:new THREE.Color()}, skyB:{value:new THREE.Color()}, woods:{value:new THREE.Color()}, sunC:{value:new THREE.Color()}, sunD:{value:new THREE.Vector3(0,1,0)}, lamps:{value:0} };
export function shineFor(th,noise){
  shine.uN.value=noise;shine.skyA.value.set(th.mirror[0]);shine.skyB.value.set(th.mirror[1]);shine.woods.value.set(th.mirror[2]);
  shine.sunC.value.set(th.sun).multiplyScalar(th.lanterns?.5:2.4);shine.sunD.value.set(...th.sunDir).normalize();shine.lamps.value=th.lanterns?1:0;
}
const HEAD=`uniform float on,lamps;uniform sampler2D uN;uniform vec3 skyA,skyB,woods,sunC,sunD;varying vec3 vCW,vCB;
  vec3 carSky(vec3 r,vec2 w,float glassy){
    float up=max(r.y,0.);vec2 p=r.xz/(up+.4)*1.5+w*.05;
    float n=texture2D(uN,p*.13).r*.75+texture2D(uN,p*.41).r*.25;
    vec3 c=mix(skyA,skyB,smoothstep(.46,.56,n))*(.8+.35*up);
    float t=texture2D(uN,vec2(atan(r.z,r.x)*.32+w.x*.004,w.y*.004+.3)).r*.65+texture2D(uN,vec2(atan(r.z,r.x)*1.3,.7)).r*.35;
    c=mix(woods,c,smoothstep(-.05,.06,r.y-(t-.18)*.9));
    c+=sunC*pow(max(0.,dot(r,sunD)),40.);
    if(lamps>.5){vec2 q=fract(p*.55)-.5;c+=vec3(1.2,.60,.24)*glassy*pow(max(0.,1.-length(q)*2.),2.);}
    return c;
  }
`;
// kind: 'paint' covers the whole surface, 'parts' only what is glass
export function reflect(s,kind){
  Object.assign(s.uniforms,shine);
  s.vertexShader='varying vec3 vCW,vCB;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvCW=(modelMatrix*vec4(transformed,1.)).xyz;vCB=mat3(modelMatrix)*vec3(position.x*.55,0.,position.z*.26);');
  s.fragmentShader=HEAD+s.fragmentShader
    // the raw sun glint turned whole cars white when driving toward it: keep a little, let the mirrored sky do the rest
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    if(on>.5){reflectedLight.directSpecular*=.16;reflectedLight.indirectSpecular*=.45;
    #ifdef USE_CLEARCOAT
      clearcoatSpecularDirect*=.10;clearcoatSpecularIndirect*=.35;
    #endif
    }`)
    .replace('#include <opaque_fragment>',`
    if(on>.5${kind==='parts'?'&&vRm.x<.08':''}){
      vec3 wn=normalize(inverseTransformDirection(normal,viewMatrix)+vCB),wv=normalize(cameraPosition-vCW);float nv=clamp(dot(wn,wv),0.,1.),fr=pow(1.-nv,4.);vec3 sk=carSky(reflect(-wv,wn),vCW.xz,${kind==='parts'?'1.':'.22'});
      ${kind==='parts'?'outgoingLight=vec3(.010,.016,.020)+sk*(.30+.7*fr)*vec3(.80,.95,1.05);':'float hi=smoothstep(.35,.95,max(sk.r,max(sk.g,sk.b)));outgoingLight=outgoingLight*(1.-.10*hi)+sk*(.035+.13*hi+.45*fr);'}
    }
    #include <opaque_fragment>`);
}
let geoS,texS;
export function contact(){                       // soft dark patch: body in the middle, darker at the wheels
  if(!texS){const w=96,h=160,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),W=3.5,H=5.8;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x/(w-1)-.5)*W,Z=(y/(h-1)-.5)*H,dx=Math.max(0,Math.abs(X)-.62),dz=Math.max(0,Math.abs(Z)-1.62),d=Math.hypot(dx,dz),b=Math.max(0,1-d/1.02)**1.45;
      let k=0;for(const a of[-.8,.8])for(const e of[-1.28,1.28])k=Math.max(k,Math.exp(-(((X-a)/.26)**2+((Z-e)/.42)**2)));im.data.set([0,0,0,255*Math.min(1,b*.92+k*.45)],(y*w+x)*4);}
    g.putImageData(im,0,0);texS=new THREE.CanvasTexture(c);geoS=new THREE.PlaneGeometry(W,H).rotateX(-Math.PI/2);}
  const m=new THREE.Mesh(geoS,new THREE.MeshBasicMaterial({map:texS,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.renderOrder=2.5;return m;
}
