// The island: ground, road, curbs, walls, tires, rocks, water and light.
import * as THREE from 'three';
import { buildTrack, CURB, WALL, smooth } from './track.js';
import { shine } from './shine.js';
import { THEMES } from './themes.js';
import { rng, fbm, noiseTexture, geo, patch } from './util.js';
import { plant, scatter } from './plants.js';

export class World{
  constructor(scene,quality,id='maple'){
    this.scene=scene;this.q=quality;const T=this.T=buildTrack(id),th=this.th=THEMES[id],pad=[59,59,64,70];
    this.x0=Math.floor(Math.min(...T.x)-pad[0]);this.z0=Math.floor(Math.min(...T.z)-pad[1]);this.w=Math.ceil(Math.max(...T.x)+pad[2]-this.x0);this.d=Math.ceil(Math.max(...T.z)+pad[3]-this.z0);this.low=Math.max(...T.z);this.cell=1.25;this.nx=Math.round(this.w/this.cell)+1;this.nz=Math.round(this.d/this.cell)+1;
    this.noiseTex=noiseTexture(512);this.noise=(x,z)=>fbm(x+100,z+100,3);
    this.shape();this.ground();this.road();this.walls();this.barriers();this.decals();this.rocks();this.water();
    this.plants=plant(scene,this,quality);if(th.lanterns)this.lanterns();
  }
  shape(){
    const T=this.T,{nx,nz,cell}=this,H=this.H=new Float32Array(nx*nz),E=this.E=new Float32Array(nx*nz);
    for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){
      const x=this.x0+a*cell,z=this.z0+b*cell;let sw=0,sh=0,ed=1e9,cap=1e9;
      for(let i=0;i<T.N;i++){const dx=T.x[i]-x,dz=T.z[i]-z,d2=dx*dx+dz*dz;if(d2>2500&&ed<30)continue;const d=Math.sqrt(d2),e=d-T.hw[i]-(T.dirt[i]>.5?1.6:CURB+WALL);
        if(!T.gap[i]){if(e<ed)ed=e;if(e<1.5)cap=Math.min(cap,T.land[i]-.32);}
        const w=1/(1+Math.max(0,e))**4;sw+=w;sh+=w*(T.land[i]-.12);}
      const roll=(fbm(x*.028+9,z*.028+4,4)-.5),near=smooth(0,16,ed);let h=sh/sw+roll*near*7+near*.6;
      // island edge
      const south=smooth(this.low-38,this.low-3,z)*smooth(-120,-40,-Math.abs(x-60)),rim=(26-13*south)+(fbm(x*.03,z*.03+50,3)-.5)*22;
      const f=smooth(rim,rim+7+5*fbm(x*.1,z*.1,2),ed);h=h*(1-f)+(-9+roll*4)*f;
      if(cap<1e8&&h>cap)h=cap; else if(ed>1.2&&ed<4&&h>0)h+=(fbm(x*.4,z*.4,2)-.5)*.35;
      H[b*nx+a]=h;E[b*nx+a]=ed;
    }
  }
  bi(A,x,z){const u=Math.min(this.nx-1.001,Math.max(0,(x-this.x0)/this.cell)),v=Math.min(this.nz-1.001,Math.max(0,(z-this.z0)/this.cell)),a=u|0,b=v|0,f=u-a,g=v-b,i=b*this.nx+a,n=this.nx;return (A[i]*(1-f)+A[i+1]*f)*(1-g)+(A[i+n]*(1-f)+A[i+n+1]*f)*g;}
  height(x,z){return this.bi(this.H,x,z);} edge(x,z){return this.bi(this.E,x,z);}
  slope(x,z){const e=1.3;return Math.hypot(this.height(x+e,z)-this.height(x-e,z),this.height(x,z+e)-this.height(x,z-e))/(2*e);}
  ground(){
    const {nx,nz,cell,th}=this,p=[],e=[],I=[];
    for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){const i=b*nx+a,cl=smooth(1.2,4,Math.abs(this.H[i]-this.H[Math.min(nx*nz-1,i+nx)])+Math.abs(this.H[i]-this.H[Math.min(nx*nz-1,i+1)]));
      p.push(this.x0+a*cell+cl*(fbm(a*.5,b*.5,2)-.5)*1.4,this.H[i],this.z0+b*cell+cl*(fbm(a*.5+30,b*.5,2)-.5)*1.4);e.push(this.E[i]);}
    for(let b=0;b<nz-1;b++)for(let a=0;a<nx-1;a++){const i=b*nx+a;if(this.H[i]<-8.6&&this.H[i+1]<-8.6&&this.H[i+nx]<-8.6&&this.H[i+nx+1]<-8.6)continue;I.push(i,i+nx,i+1,i+1,i+nx,i+nx+1);}
    const m=patch(new THREE.MeshStandardMaterial({roughness:.95,envMapIntensity:.6}),s=>{s.uniforms.uN={value:this.noiseTex};
      s.vertexShader='attribute float edge;varying float vE;varying vec3 vW,vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=edge;vW=position;vG=normal;');
      s.fragmentShader='uniform sampler2D uN;varying float vE;varying vec3 vW,vG;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        vec4 a=texture2D(uN,vW.xz/37.),b=texture2D(uN,vW.xz/7.3),c=texture2D(uN,vW.xz/2.1); vec3 g=normalize(vG);
        vec4 rk=mix(texture2D(uN,vW.xy*vec2(.11,.06)),texture2D(uN,vW.zy*vec2(.11,.06)),step(abs(g.z),abs(g.x)));
        vec3 grass=mix(vec3(${th.grassA}),vec3(${th.grassB}),smoothstep(.35,.65,a.r+(b.r-.5)*.5)); grass=mix(grass,vec3(${th.grassC}),smoothstep(.55,.7,texture2D(uN,vW.zx/51.).r)*.8);
        grass*=${th.snowRoad?'.93+.14*c.g*b.r*2.':'.55+.75*c.g*b.r*2.'};
        vec3 mud=vec3(${th.mud})*(.6+.8*b.g);
        float e=vE+(b.r-.5)*2.4; vec3 col=mix(mud,grass,smoothstep(.0,1.5,e));
        vec3 rock=mix(vec3(${th.rockA}),vec3(${th.rockB}),rk.r*.75+rk.b*.45-.1)*(.55+.45*smoothstep(.0,.35,rk.a));
        float st=1.-g.y; float k=smoothstep(.24,.42,st+(b.r-.5)*.22); vec3 moss=vec3(${th.moss});
        rock=mix(rock,moss*(.5+${th.snowRoad?'rk.g':'c.g'}),smoothstep(${th.snowRoad?'.52,.40':'.62,.5'},st)*smoothstep(.42,.6,a.r+b.r*.3)*.85);
        col=mix(col,rock,k); col=mix(col,vec3(.05,.06,.05),smoothstep(-3.6,-5.1,vW.y)*.8);
        diffuseColor.rgb=col;`)
      .replace('#include <normal_fragment_maps>',`{ float s0=st>.3?rk.r*1.6+rk.b:(b.g*.9+c.r*.4)*${th.snowRoad?'.35':'1.'}; vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition); vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float dt=dot(dpx,r1); vec3 gr=sign(dt)*(dFdx(s0)*r1+dFdy(s0)*r2); normal=normalize(abs(dt)*normal-gr*.35${th.snowRoad?'*(1.-smoothstep(.10,.26,st))':''}); }`);});
    const g=geo(p,I,{edge:[e,1]}),mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;this.scene.add(mesh);
  }
  // point on the road: metre index, sideways offset, height above the surface
  at(i,lat,up=0,o=[]){const T=this.T,N=T.N;i=((i%N)+N)%N;const a=Math.floor(i),b=(a+1)%N,f=i-a,m=A=>A[a]+(A[b]-A[a])*f,tx=m(T.tx),tz=m(T.tz);o[0]=m(T.x)-tz*lat;o[1]=m(T.y)+up;o[2]=m(T.z)+tx*lat;return o;}
  strip(prof,test,extra){          // sweep a cross-section (functions of i) along the road
    const T=this.T,p=[],s=[],l=[],I=[];let prev=-1;const n=prof(0).length;
    for(let k=0;k<=T.N;k++){const i=k%T.N;if(!test(i)){prev=-1;continue;}const base=p.length/3;prof(i).forEach(q=>{const P=this.at(i,q[0],q[1]);if(q[3]!==undefined)P[1]=q[3];p.push(...P);s.push(k*T.ds);l.push(q[2]!==undefined?q[2]:q[0]);});
      if(prev>=0)for(let j=0;j<n-1;j++){const a=prev+j,b=base+j;I.push(a,a+1,b,b,a+1,b+1);}prev=base;}
    return geo(p,I,{along:[s,1],lat:[l,1]});
  }
  road(){
    const T=this.T,th=this.th,N=this.noiseTex,cols=9,hwA=[],lineA=[],dirtA=[];
    const ok=i=>!T.gap[i], g=this.strip(i=>Array.from({length:cols},(_,k)=>[(k/(cols-1)*2-1)*(T.hw[i]+(T.dirt[i]>.5?2.2:.05)),T.dirt[i]>.5&&(k===0||k===cols-1)?-.45:0]),ok);
    const A=g.attributes.along;for(let k=0;k<A.count;k++){const i=Math.round(A.getX(k)/T.ds)%T.N;hwA.push(T.hw[i]);lineA.push(T.line[i]);dirtA.push(T.dirt[i]);}
    g.setAttribute('hw',new THREE.Float32BufferAttribute(hwA,1));g.setAttribute('rl',new THREE.Float32BufferAttribute(lineA,1));g.setAttribute('dirt',new THREE.Float32BufferAttribute(dirtA,1));
    const lipS=T.lip*T.ds,landS=T.landAt*T.ds,startS=T.start*T.ds;
    const m=patch(new THREE.MeshStandardMaterial({roughness:.6,metalness:0,envMapIntensity:1.0}),s=>{s.uniforms.uN={value:N};
      s.vertexShader='attribute float along,lat,hw,rl,dirt;varying float vS,vL,vH,vR,vT;varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=along;vL=lat;vH=hw;vR=rl;vT=dirt;vW=position;');
      s.fragmentShader='uniform sampler2D uN;varying float vS,vL,vH,vR,vT;varying vec3 vW;float pud,isD;\n#define BAND(x,a,b) (smoothstep(a-fwidth(x),a+fwidth(x),x)*(1.-smoothstep(b-fwidth(x),b+fwidth(x),x)))\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        vec4 a=texture2D(uN,vW.xz/29.),b=texture2D(uN,vW.xz/5.1),c=texture2D(uN,vW.xz/1.3),st=texture2D(uN,vec2(vL/9.,vS/70.));
        vec3 tar=vec3(.034,.034,.038)*(.72+.5*c.g+.35*(b.r-.5)); 
        float rub=exp(-pow((vL-vR)/2.1,2.)); tar*=1.-.42*rub*(.5+st.b); tar*=.8+.35*a.r;
        tar=mix(tar,vec3(.055,.05,.045),smoothstep(.55,.75,b.r)*smoothstep(vH-2.2,vH,abs(vL))*.8);
        float al=abs(vL); vec3 paint=vec3(.62,.61,.57)*(.55+.6*b.r)*(.75+.3*c.g); float wear=smoothstep(.28,.42,b.r+c.g*.25);
        tar=mix(tar,paint,BAND(al,vH-.42,vH-.16)*wear);
        vec3 yel=vec3(.86,.42,.035)*(.7+.5*b.r);
        tar=mix(tar,yel,max(BAND(vS,${(lipS-1.0).toFixed(2)},${(lipS+3).toFixed(2)}),max(BAND(vS,${(landS-1).toFixed(2)},${(landS+2.4).toFixed(2)}),BAND(vS,${(landS+5).toFixed(2)},${(landS+7.4).toFixed(2)})))*smoothstep(.2,.35,b.r+.12));
        float inS=BAND(vS,${(startS-.1).toFixed(2)},${(startS+4.1).toFixed(2)}); vec2 ck=floor(vec2((vS-${startS.toFixed(2)})/1.02,(vL+20.)/1.02)); tar=mix(tar,mix(vec3(.02),vec3(.7),mod(ck.x+ck.y,2.))*(.6+.5*b.r),inS*step(al,vH-.45));
        isD=smoothstep(.45,.55,vT+(b.r-.5)*.7+(c.g-.5)*.2);
        vec3 dirt=mix(vec3(${th.dirtA}),vec3(${th.dirtB}),b.r*.6+c.g*.35+a.r*.25); dirt*=.88+.2*st.b; dirt=mix(dirt,vec3(${th.dirtRut}),.55*rub*st.b);
        dirt=mix(dirt,vec3(${th.dirtEdge}),smoothstep(vH-.6,vH+1.2,al+(b.r-.5)*3.));
        ${th.snowRoad?'float sn=smoothstep(vH-1.9,vH+.3,al+(b.r-.5)*3.2+(a.r-.5)*3.)*.92;sn=max(sn,smoothstep(.60,.72,a.r+(b.r-.5)*.3)*smoothstep(1.4,3.4,abs(vL-vR))*.6);tar=mix(tar,vec3(.70,.75,.82)*(.8+.3*c.g),sn);':''}
        pud=float(${th.wet})*smoothstep(.54,.66,texture2D(uN,vW.xz/41.+.37).r+(b.r-.5)*.16)*(1.-isD*.75);
        pud=min(pud,1.);diffuseColor.rgb=mix(tar,dirt,isD)*(1.-.35*pud);`)
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.2;reflectedLight.indirectSpecular*=.55;')   // keeps the road dark when driving toward the sun
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.50,.92,isD)+(c.g-.5)*.22,.07,pud);')
      .replace('#include <normal_fragment_maps>',`{ // small bumps, taken from the noise picture itself so they stay smooth at every distance
        vec2 q=vW.xz/2.3;float e=.022;vec4 h0=texture2D(uN,q),h1=texture2D(uN,q+vec2(e,0.)),h2=texture2D(uN,q+vec2(0.,e));vec2 g=vec2(h1.r-h0.r,h2.r-h0.r)*mix(.25,1.9,isD)+vec2(h1.g-h0.g,h2.g-h0.g)*mix(.10,.22,isD);
        normal=normalize(normal-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*(1.-pud)); }`);});
    const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;this.scene.add(mesh);this.roadMat=m;
  }
  walls(){
    const T=this.T,paved=i=>!T.gap[i]&&T.dirt[i]<.5,N=this.noiseTex;this.paved=paved;
    const curbM=patch(new THREE.MeshStandardMaterial({roughness:.5,side:THREE.DoubleSide}),s=>{s.uniforms.uN={value:N};s.uniforms.on=shine.on;s.vertexShader='attribute float along;varying float vS;varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=along;vW=position;');
      s.fragmentShader='uniform float on;uniform sampler2D uN;varying float vS;varying vec3 vW;\n'+s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(on>.5){reflectedLight.directSpecular*=.22;reflectedLight.indirectSpecular*=.55;}').replace('#include <color_fragment>',`vec4 b=texture2D(uN,vW.xz/4.3),c=texture2D(uN,vW.xz/1.1);float w=abs(fract(vS/${(T.len/Math.round(T.len/4.6)).toFixed(4)})-.5)*2.;float k=smoothstep(.5-fwidth(w),.5+fwidth(w),w);
        diffuseColor.rgb=mix(vec3(.60,.018,.035),vec3(.78,.76,.72),k)*(.62+.42*smoothstep(.2,.6,b.r+c.g*.3));`);});
    const wallM=patch(new THREE.MeshStandardMaterial({roughness:.72,side:THREE.DoubleSide,envMapIntensity:.8}),s=>{s.uniforms.uN={value:N};s.vertexShader='attribute float along,lat;varying float vS,vL;varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=along;vL=lat;vW=position;');
      s.fragmentShader='uniform sampler2D uN;varying float vS,vL;varying vec3 vW;\n'+s.fragmentShader.replace('#include <color_fragment>',`vec4 a=texture2D(uN,vec2(vS/11.,vW.y/7.)),b=texture2D(uN,vec2(vS/2.7,vW.y/2.)+vW.xz*.05);
        vec3 col=vec3(.215,.213,.222)*(.55+.55*a.b+.3*b.g); float j=abs(fract(vS/6.)-.5)*2.; col*=1.-.5*smoothstep(.985,.995,j); col=mix(col,vec3(.10,.12,.03),smoothstep(.62,.5,vL)*0.);
        diffuseColor.rgb=col;`);});
    for(const sd of[-1,1]){
      const c=this.strip(i=>{const h=T.hw[i];return[[sd*h,-.05],[sd*h,.05],[sd*(h+.55),.13],[sd*(h+CURB),.17]];},paved);
      const cm=new THREE.Mesh(c,curbM);cm.receiveShadow=true;this.scene.add(cm);
      const w=this.strip(i=>{const h=T.hw[i]+CURB,o=this.at(i,sd*(h+WALL)),lo=Math.min(this.height(o[0],o[2]),this.height(...((q)=>[q[0],q[2]])(this.at(i,sd*(h+WALL+1.2)))))-.8;return[[sd*h,.1],[sd*h,.5],[sd*(h+.1),.66],[sd*(h+.28),.74],[sd*(h+WALL-.28),.74],[sd*(h+WALL-.1),.66],[sd*(h+WALL),.5],[sd*(h+WALL),-.35],[sd*(h+WALL),0,undefined,Math.min(lo,T.y[i]-.4)]];},paved);
      const wm=new THREE.Mesh(w,wallM);wm.castShadow=wm.receiveShadow=true;this.scene.add(wm);
    }
    // concrete faces at both sides of the jump
    for(const i of[T.lip,T.landAt]){const h=T.hw[i]+CURB+WALL,p=[],I=[];for(let k=0;k<=8;k++){const l=(k/8*2-1)*h,q=this.at(i,l,Math.abs(l)>h-WALL?.74:-.01);p.push(...q,q[0],-1,q[2]);if(k){const b=k*2;I.push(b-2,b-1,b,b,b-1,b+1);}}
      const g=geo(p,I,{along:[p.filter((_,k)=>k%3===0),1],lat:[p.filter((_,k)=>k%3===0).map(()=>1),1]}),m=new THREE.Mesh(g,wallM);m.castShadow=m.receiveShadow=true;this.scene.add(m);}
    // wall ends beside the dirt
    const box=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),wallM);for(let i=0;i<T.N;i++){const a=T.dirt[i]<.5,b=T.dirt[(i+1)%T.N]<.5;if(a===b)continue;for(const sd of[-1,1]){const g=new THREE.CylinderGeometry(.62,.68,1.5,14);const n=g.attributes.position.count;g.setAttribute('along',new THREE.Float32BufferAttribute(new Array(n).fill(1),1));g.setAttribute('lat',new THREE.Float32BufferAttribute(new Array(n).fill(1),1));const c=new THREE.Mesh(g,wallM),q=this.at(i+.5,sd*(T.hw[i]+CURB+.4),.1);c.position.set(...q);c.castShadow=c.receiveShadow=true;this.scene.add(c);}}
  }
  barriers(){
    const T=this.T,r=rng(3),g=new THREE.TorusGeometry(.42,.2,8,16);g.rotateX(Math.PI/2);this.tireGeo=g;
    const m=this.tireMat=new THREE.MeshStandardMaterial({color:'#141416',roughness:.72,envMapIntensity:.7}),L=[];let acc=0;
    for(const sd of[-1,1])for(let i=0;i<T.N;i++){if(T.dirt[i]<.4)continue;const k=1-sd*T.k[i]*(T.hw[i]+1);acc+=T.ds*Math.max(.1,k);if(acc<1.22)continue;acc=0;const o=this.at(i,sd*(T.hw[i]+1.15+(r()-.5)*.2)),n=2;
      for(let h=0;h<n;h++)L.push({x:o[0]+(r()-.5)*.12,y:o[1]+.12+h*.38,z:o[2]+(r()-.5)*.12,r:r()*6,s:1,rx:(r()-.5)*.12,rz:(r()-.5)*.12});}
    // along the ramp shoulders and on the outside of two fast corners
    for(let i=T.lip-26;i<T.lip-2;i+=3)for(const sd of[-1,1]){const o=this.at(i,sd*(T.hw[i]+CURB+.42),.86);L.push({x:o[0],y:o[1],z:o[2],r:r()*6,s:.92});}
    for(const c of T.bends.filter((_,k)=>k%2===0)){const sd=T.k[c]>0?-1:1,a=c-13,b=c+13;if(Math.min(...[a,b,c].map(q=>1-T.dirt[(q+T.N)%T.N]))<.5)continue;for(let i=a;i<b;i+=1.15){const near=T.N+Math.floor(i);if(T.gap[near%T.N]||(T.lip-near%T.N+T.N)%T.N<34)continue;const o=this.at(i,sd*(T.hw[((Math.floor(i)%T.N)+T.N)%T.N]+CURB+WALL+.75)),y=this.height(o[0],o[2]);if(this.edge(o[0],o[2])<.4||Math.abs(y-T.y[near%T.N])>1.6)continue;for(let h=0;h<2;h++)L.push({x:o[0],y:y+.2+h*.38,z:o[2],r:r()*6,s:1,rx:(r()-.5)*.1});}}
    scatter(this.scene,g,m,L,{cell:50});
    this.loose=[];for(let k=0;k<13;k++){const i=T.lip-150+k*8.2;if(T.dirt[Math.floor(i)]<.8)continue;const lat=(r()-.5)*2*(T.hw[Math.floor(i)]-2)+T.line[Math.floor(i)]*-.4,o=this.at(i,lat);const t=new THREE.Mesh(g,m);t.castShadow=t.receiveShadow=true;t.position.set(o[0],o[1]+.2,o[2]);t.userData={i:Math.floor(i),vx:0,vy:0,vz:0,sp:0,flip:0};this.scene.add(t);this.loose.push(t);}
  }
  text(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
  drape(i0,len,l0,l1,tex,up=.02){const p=[],uv=[],I=[],n=Math.ceil(len),q=6;for(let a=0;a<=n;a++)for(let b=0;b<=q;b++){p.push(...this.at(i0+a/n*len,l0+(l1-l0)*b/q,up));uv.push(b/q,a/n);}for(let a=0;a<n;a++)for(let b=0;b<q;b++){const k=a*(q+1)+b;I.push(k,k+1,k+q+1,k+1,k+q+2,k+q+1);}
    const m=new THREE.Mesh(geo(p,I,{uv:[uv,2]}),new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}));m.receiveShadow=true;m.renderOrder=1;this.scene.add(m);return m;}
  decals(){
    const T=this.T,F='"Barlow Condensed",Impact,sans-serif',r=rng(8);
    const grime=(g,w,h,n)=>{g.globalCompositeOperation='destination-out';for(let k=0;k<n;k++){g.globalAlpha=.15+r()*.5;g.fillRect(r()*w,r()*h,1+r()*7,1+r()*5);}g.globalAlpha=1;g.globalCompositeOperation='source-over';};
    const arrow=this.text(256,512,(g,w,h)=>{g.fillStyle='#ece9e0';g.beginPath();g.moveTo(128,20);g.lineTo(246,220);g.lineTo(172,220);g.lineTo(172,492);g.lineTo(84,492);g.lineTo(84,220);g.lineTo(10,220);g.closePath();g.fill();grime(g,w,h,900);});
    for(const [s,l] of[[T.lip-17,9],[T.lip-34,8],[T.start+40,7],[T.landAt+34,7]])this.drape(s,l,2.3,-2.3,arrow);
    const chev=this.text(256,256,(g,w,h)=>{g.fillStyle='#e9b50f';for(let k=0;k<3;k++){g.beginPath();g.moveTo(128,20+k*80);g.lineTo(230,80+k*80);g.lineTo(230,116+k*80);g.lineTo(128,56+k*80);g.lineTo(26,116+k*80);g.lineTo(26,80+k*80);g.fill();}grime(g,w,h,500);});
    let last=-99;for(const c of T.bends){const s=c-24;if(c-last<48||s<0||T.dirt[s]>.1||T.gap[s]||Math.abs(s-T.lip)<40||Math.abs(s-T.landAt)<44||Math.abs(s-T.start)<16){continue;}last=c;this.drape(s,7,2.6,-2.6,chev);}
    for(let k=0;k<6;k++){const row=Math.floor(k/2),i=T.start-6-row*8-(k%2)*4,l=k%2?2.7:-2.7;this.drape(i-2.4,5.4,l+1.5,l-1.5,this.grid||(this.grid=this.text(128,256,(g)=>{g.strokeStyle='#d9d6cc';g.lineWidth=11;g.beginPath();g.moveTo(8,120);g.lineTo(8,8);g.lineTo(120,8);g.lineTo(120,120);g.stroke();})));}
    // paint on the ramp's wall
    const tag=(i0,len,sd,drop,h,tex)=>{const p=[],uv=[],I=[],n=Math.ceil(len/2);for(let a=0;a<=n;a++){const i=i0+a/n*len,l=sd*(T.hw[Math.floor(i)%T.N]+CURB+WALL+.03),q=this.at(i,l,-drop),b=this.at(i,l,-drop-h);p.push(...q,...b);const u=sd<0?1-a/n:a/n;uv.push(u,1,u,0);if(a){const k=a*2;I.push(k-2,k-1,k,k,k-1,k+1);}}
      const m=new THREE.Mesh(geo(p,I,{uv:[uv,2]}),new THREE.MeshStandardMaterial({map:tex,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.28,transparent:true,roughness:.8,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;this.scene.add(m);};
    const graf=(txt,a,b,o)=>this.text(1024,256,(g,w,h)=>{g.font=`italic 900 190px ${F}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.save();g.translate(w/2,h/2);g.transform(1,-.03,-.08,1,0,0);let x=-g.measureText(txt).width/2;for(const c of txt){const cw=g.measureText(c).width;g.save();g.translate(x+cw/2,(r()-.5)*20);g.rotate((r()-.5)*.13);g.lineWidth=34;g.strokeStyle=o;g.strokeText(c,0,0);const G=g.createLinearGradient(0,-90,0,90);G.addColorStop(0,a);G.addColorStop(1,b);g.fillStyle=G;g.fillText(c,0,0);g.restore();x+=cw;}g.restore();grime(g,w,h,1500);});
    tag(T.lip-16,13,-1,.62,2.3,graf(this.th.signs[0],'#ffd21f','#f08a12','#17130f'));
    tag(T.landAt+2,12,-1,.62,2.1,graf(this.th.signs[1],'#ff6f8e','#d31b4b','#160b10'));
    tag(T.landAt+2,12,1,.62,2.1,graf('LEAFSLIDE','#c8f05a','#4fa52b','#10140c'));
    // start gantry
    const gi=T.start+2,h=T.hw[gi]+CURB+.42,A=this.at(gi,-h),B=this.at(gi,h),steel=new THREE.MeshStandardMaterial({color:'#2b2c30',roughness:.45,metalness:.6}),G=new THREE.Group();
    const post=(p)=>{for(const o of[-.35,.35]){const m=new THREE.Mesh(new THREE.BoxGeometry(.14,6.6,.14),steel);m.position.set(p[0]+T.tx[gi]*o,p[1]+3.4,p[2]+T.tz[gi]*o);m.castShadow=true;G.add(m);}};post(A);post(B);
    const banner=this.text(1024,128,(g,w,h)=>{g.fillStyle='#b3121d';g.fillRect(0,0,w,h);g.fillStyle='#f5efe0';g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9);for(let a=0;a<4;a++)for(let b=0;b<5;b++){g.fillStyle=(a+b)%2?'#111':'#f5efe0';g.fillRect(a*26,9+b*22,26,22);g.fillRect(w-104+a*26,9+b*22,26,22);}g.fillStyle='#f5efe0';g.font=`italic 900 104px ${F}`;g.textAlign='center';g.textBaseline='middle';g.fillText('LEAFSLIDE',w/2,h/2+7);});
    const bm=new THREE.Mesh(new THREE.BoxGeometry(h*2+.6,1.5,.22),[steel,steel,steel,steel,0,0].map(m=>m||new THREE.MeshStandardMaterial({map:banner,roughness:.6})));bm.position.set((A[0]+B[0])/2,(A[1]+B[1])/2+6.2,(A[2]+B[2])/2);bm.rotation.y=Math.atan2(-T.tx[gi],-T.tz[gi]);bm.castShadow=true;G.add(bm);this.scene.add(G);
    // rubber already laid down in the corners, kept for fx to draw
    this.oldSkids=[];for(let i=0;i<T.N;i+=1){if(Math.abs(T.k[i])<.02||T.dirt[i]>.3||r()>.17)continue;const sg=Math.sign(T.k[i]),len=14+r()*26,l0=T.line[i]+(r()-.5)*3,drift=(r()*.5+.1)*-sg*.12;this.oldSkids.push({i,len,l0,drift,sg,a:.25+r()*.4});}
  }
  rocks(){
    const r=rng(21),gs=[0,1,2].map(k=>{const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let f=1+(fbm(x*1.3+k*9+5,y*1.3+z*1.7+5,3)-.5)*.9;const s=2.2;f*=1-.0*s;p.setXYZ(i,Math.max(-.72,Math.min(.74,x*f))*1.25,Math.max(-.6,Math.min(.62,y*f)),Math.max(-.7,Math.min(.7,z*f)));}g.computeVertexNormals();return g;});
    const m=patch(new THREE.MeshStandardMaterial({roughness:.9}),s=>{s.uniforms.uN={value:this.noiseTex};s.vertexShader='varying vec3 vP,vNn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(instanceMatrix*vec4(position,1.)).xyz;vNn=normalize(mat3(instanceMatrix)*normal);');s.fragmentShader='uniform sampler2D uN;varying vec3 vP,vNn;\n'+s.fragmentShader.replace('#include <color_fragment>','vec4 q=texture2D(uN,vP.xy*.13+vP.z*.07),w=texture2D(uN,vP.xz*.3);vec3 c=mix(vec3('+this.th.rockA+'),vec3('+this.th.rockB+'),q.r*.8+q.b*.3);c=mix(c,vec3('+this.th.moss+')*(.5+w.g),smoothstep(.75,1.05,vNn.y+(w.r-.5)*.8)*.7);diffuseColor.rgb=c*(.6+.5*w.g);');});
    const L=[[],[],[]];for(let k=0;k<700&&L[0].length+L[1].length+L[2].length<170;k++){const x=this.x0+16+r()*(this.w-32),z=this.z0+16+r()*(this.d-32),e=this.edge(x,z);if(e<2.8)continue;const sl=this.slope(x,z);if(sl<.45&&r()>.3)continue;const s=(sl>.45?1.2+r()*2.6:.4+r()*r()*2);if(e<s*1.4+1)continue;L[k%3].push({x,z,y:this.height(x,z)+s*.12,r:r()*6.28,s,sy:s*(.8+r()*.7),rx:(r()-.5)*.5,rz:(r()-.5)*.5});}
    gs.forEach((g,i)=>scatter(this.scene,g,m,L[i],{cell:70}));
  }
  // paper lanterns on posts, each with a halo and a pool of light on the road
  lanterns(){
    const T=this.T,r=rng(12),posts=[],glow=[],pools=[],C=['#ff9a4a','#ffb866','#ff8248','#ffcf86'];let n=0;
    for(let i=4;i<T.N;i+=17){const sd=n++%2?1:-1;if(T.gap[i])continue;const up=T.dirt[i]<.5,l=sd*(T.hw[i]+(up?CURB+WALL+.55:2.3)),o=this.at(i,l),y=this.height(o[0],o[2]);if(this.edge(o[0],o[2])<.1&&up)continue;
      const top=Math.max(y+4.2,T.y[i]+3.7),c=new THREE.Color(C[Math.floor(r()*4)]);posts.push({o,y,top,sd,i});const q=this.at(i,l-sd*1.25);glow.push([q[0],top-.75,q[2],c]);pools.push([i,l-sd*3.6,c]);}
    // strings of small lights over the start and the landing
    for(const [i,h] of[[T.start-14,5.4],[T.start+16,5.4],[T.landAt+22,5]]){const w=[];for(let k=0;k<=9;k++){const u=k/9,q=this.at(i,(u*2-1)*(T.hw[Math.floor(i)]+1.5),h-1.5*Math.sin(Math.PI*u));glow.push([q[0],q[1],q[2],new THREE.Color(C[k%4]),.42]);w.push(new THREE.Vector3(q[0],q[1]+.5,q[2]));}const curve=new THREE.CatmullRomCurve3(w);this.scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve,36,.035,4),new THREE.MeshBasicMaterial({color:'#0c0a10'})));}
    const m=new THREE.Matrix4(),wood=new THREE.MeshStandardMaterial({color:'#3a231b',roughness:.7}),P=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),wood,posts.length*2);
    posts.forEach((p,k)=>{const a=Math.atan2(T.tx[p.i],T.tz[p.i]),R=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a),mid=this.at(p.i,p.sd*(T.hw[p.i]+(T.dirt[p.i]<.5?CURB+WALL+.55:2.3))-p.sd*.65);
      P.setMatrixAt(k*2,m.compose(new THREE.Vector3(p.o[0],(p.y-.3+p.top)/2,p.o[2]),R,new THREE.Vector3(.2,p.top-p.y+.3,.2)));P.setMatrixAt(k*2+1,m.compose(new THREE.Vector3(mid[0],p.top-.1,mid[2]),R,new THREE.Vector3(1.6,.14,.14)));});P.castShadow=true;this.scene.add(P);
    const g=new THREE.SphereGeometry(.44,14,10),pg=g.attributes.position;for(let i=0;i<pg.count;i++){const y=pg.getY(i),f=1-.10*Math.abs(Math.sin(y*22));pg.setXYZ(i,pg.getX(i)*f,y*1.25,pg.getZ(i)*f);}
    const L=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,2.6,2.6)}),glow.length),H=new THREE.BufferGeometry(),hp=[],hc=[],hs=[];
    glow.forEach((q,k)=>{const s=q[4]||1;L.setMatrixAt(k,m.makeScale(s,s,s).setPosition(q[0],q[1],q[2]));L.setColorAt(k,q[3]);hp.push(q[0],q[1],q[2]);hc.push(.5+q[3].r*.5,.22+q[3].g*.5,.07+q[3].b*.5);hs.push(s);});this.scene.add(L);
    const cv=this.text(64,64,(g)=>{const G=g.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,'rgba(255,255,255,1)');G.addColorStop(.35,'rgba(255,255,255,.32)');G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G;g.fillRect(0,0,64,64);});
    // pools of light: soft discs draped over the road
    const pp=[],pu=[],pc=[],pi=[];for(const [i,l,c] of pools){const n=6,b=pp.length/3;for(let a=0;a<=n;a++)for(let d=0;d<=n;d++){const la=l+(d/n-.5)*13,q=this.at(i+(a/n-.5)*13,Math.max(-T.hw[i]-1,Math.min(T.hw[i]+1,la)),.05);pp.push(...q);pu.push(d/n,a/n);pc.push(.55+c.r*.45,.30+c.g*.45,.12+c.b*.45);}for(let a=0;a<n;a++)for(let d=0;d<n;d++){const k=b+a*(n+1)+d;pi.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);}}
    const add={map:cv,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,vertexColors:true},pm=new THREE.Mesh(geo(pp,pi,{uv:[pu,2],color:[pc,3]}),new THREE.MeshBasicMaterial({...add,opacity:.30,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));pm.renderOrder=3;this.scene.add(pm);
    H.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));H.setAttribute('color',new THREE.Float32BufferAttribute(hc,3));const pts=new THREE.Points(H,new THREE.PointsMaterial({...add,size:7,opacity:.5,sizeAttenuation:true}));pts.renderOrder=7;this.scene.add(pts);
  }
  water(){
    const u=this.waterU={value:0},m=patch(new THREE.MeshStandardMaterial({roughness:.12,metalness:0,envMapIntensity:.9}),s=>{s.uniforms.uN={value:this.noiseTex};s.uniforms.uT=u;s.uniforms.uH={value:this.depthTex()};
      s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader='uniform sampler2D uN,uH;uniform float uT;varying vec3 vW;\n'+s.fragmentShader.replace('#include <color_fragment>',`vec2 q=(vW.xz-vec2(${this.x0}.,${this.z0}.))/vec2(${this.w}.,${this.d}.);float e=texture2D(uH,clamp(q,0.,1.)).r;vec4 a=texture2D(uN,vW.xz/33.+uT*.006),b=texture2D(uN,vW.zx/19.-uT*.009);
        float sh=e; vec3 col=mix(vec3(${this.th.waterA}),vec3(${this.th.waterB}),sh); float foam=smoothstep(.62,.72,sh+(a.r-.5)*.5+(b.r-.5)*.4)*step(sh,.995); diffuseColor.rgb=mix(col,vec3(${this.th.waterB})*1.7,foam*.6);`)
        .replace('#include <normal_fragment_maps>','normal=normalize(normal+(viewMatrix*vec4((a.r-.5)*.35+(a.g-.5)*.1,0.,(b.r-.5)*.35+(b.g-.5)*.1,0.)).xyz);');});
    const w=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),m);w.rotation.x=-Math.PI/2;w.position.y=-5;w.receiveShadow=true;this.scene.add(w);
  }
  depthTex(){const n=this.nx*this.nz,d=new Uint8Array(n);for(let i=0;i<n;i++)d[i]=255*smooth(-9,-4.6,this.H[i]);const t=this.scene.userData.depth=new THREE.DataTexture(d,this.nx,this.nz,THREE.RedFormat);t.unpackAlignment=1;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;}
}
export function light(scene,renderer,q,th){
  // sky for reflections: bright overcast with a warm break, dark woods round the horizon
  const env=new THREE.Scene(),g=new THREE.SphereGeometry(50,48,24),c=[],p=g.attributes.position,A=new THREE.Color(th.sky[0]),B=new THREE.Color(th.sky[1]),W=new THREE.Color(th.sky[2]),S=new THREE.Vector3(...th.sunDir).normalize(),v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const n=fbm(v.x*3+5,v.z*3+5,4),k=new THREE.Color().copy(A).lerp(B,Math.min(1,Math.max(0,n*2-.5)));k.multiplyScalar(.75+.4*v.y);const s=Math.max(0,v.dot(S));const q=th.skyGlow;k.r+=s**24*7*q;k.g+=s**24*5.6*q;k.b+=s**24*3.8*q;if(v.y<.1)k.lerp(W,smooth(.1,-.02,v.y+(n-.5)*.12));c.push(k.r,k.g,k.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));env.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const pm=new THREE.PMREMGenerator(renderer),rt=pm.fromScene(env,.01);pm.dispose();env.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});scene.environment=rt.texture;scene.userData.env=rt;scene.environmentIntensity=th.env;
  scene.background=new THREE.Color(th.fog);scene.fog=new THREE.Fog(th.fog,...th.fogRange);
  const sun=new THREE.DirectionalLight(th.sun,th.sunPower);sun.castShadow=true;sun.shadow.mapSize.set(q.shadow,q.shadow);const s=sun.shadow.camera;s.left=s.bottom=-62;s.right=s.top=62;s.near=10;s.far=230;sun.shadow.bias=-.0006;sun.shadow.normalBias=.09;sun.shadow.radius=2.2;
  scene.add(sun,sun.target);sun.userData.dir=new THREE.Vector3(...th.sunDir).normalize();return sun;
}
