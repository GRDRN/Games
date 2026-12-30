'use strict';
// ---- The newer cartoon stadium look, all behind one switch (Office > Look > Stadium). View calls these only when this.fine is on.
const GM={ // one row per time of day: k light tint, s shade tint, e how dark the edges of the field get, h haze, c crowd light, w shade under the roof, sp extra shadow streaks from the lamp banks
 night:{k:[1.02,1.03,1.02],s:[.36,.42,.62],e:.42,h:[.10,.17,.33],hz:.20,c:[.98,.98,1.04],cs:[.44,.46,.60],sp:1,sky:['#050a1c','#0d1a3c','#21407a'],lamp:1,glow:.95,vg:.42,sat:1},
 dusk:{k:[1.34,1.02,.70],s:[.44,.38,.66],e:.20,h:[.70,.36,.32],hz:.17,c:[1.45,1.02,.72],cs:[.66,.52,.76],sp:.35,sky:['#2b2f6e','#a4547f','#ffb469'],lamp:1,glow:.6,vg:.30,sat:1},
 day:{k:[1.26,1.20,1.0],s:[.42,.52,.66],e:.04,h:[.60,.76,.90],hz:.10,c:[1.42,1.36,1.24],cs:[.80,.86,1.0],sp:0,sky:['#1f6fd0','#5aa9ec','#cfeafc'],lamp:.35,glow:0,vg:.14,sat:1}};
const gRnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
Object.assign(View.prototype,{
 // R big soft patches, G drawn grass blades in a few flat tones, B chips in the paint. Tiles on all sides.
 grassTex(){const n=this.mob?512:1024,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true}),r=gRnd(77),k=n/512;x.fillStyle='rgb(118,118,118)';x.fillRect(0,0,n,n);
  const tone=[86,102,118,134,156,182];for(let i=0;i<4200;i++){const a=r()*n,b=r()*n,l=(9+r()*15)*k,w=(1.5+r()*1.9)*k,d=(r()-.5)*9*k,v=tone[Math.floor(r()*6)];x.fillStyle=`rgb(${v},${v},${v})`;for(const ox of[-n,0,n])for(const oy of[-n,0,n]){if(a+ox<-20*k||a+ox>n+20*k||b+oy<-20*k||b+oy>n+30*k)continue;x.beginPath();x.moveTo(a+ox-w,b+oy);x.quadraticCurveTo(a+ox-w*.5+d*.3,b+oy-l*.6,a+ox+d,b+oy-l);x.quadraticCurveTo(a+ox+w*.6+d*.3,b+oy-l*.5,a+ox+w,b+oy);x.fill()}}
  const I=x.getImageData(0,0,n,n),D=I.data,R=gRnd(5),lat=(p)=>{const g=new Float32Array(p*p);for(let i=0;i<g.length;i++)g[i]=R();return(u,v)=>{u*=p;v*=p;const a=Math.floor(u),b=Math.floor(v);let f=u-a,h=v-b;f=f*f*(3-2*f);h=h*h*(3-2*h);const q=(i,j)=>g[((j%p)+p)%p*p+((i%p)+p)%p];return(q(a,b)*(1-f)+q(a+1,b)*f)*(1-h)+(q(a,b+1)*(1-f)+q(a+1,b+1)*f)*h}};
  const A=[lat(4),lat(8),lat(16),lat(32)],B=[lat(24),lat(56),lat(120)];for(let j=0,o=0;j<n;j++)for(let i=0;i<n;i++,o+=4){const u=i/n,v=j/n;D[o]=255*(A[0](u,v)*.42+A[1](u,v)*.30+A[2](u,v)*.18+A[3](u,v)*.10);D[o+2]=255*(B[0](u,v)*.42+B[1](u,v)*.34+B[2](u,v)*.24)}x.putImageData(I,0,0);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=this.mob?4:8;return t},
 // drop-in replacement for the flat cartoon grass colour; w is the paint mask worked out above it
 fieldGL(){return `{vec2 T1=wp/3.1;vec3 q1=texture2D(tG,T1).rgb,q2=texture2D(tG,wp.yx/47.+.21).rgb,q3=texture2D(tG,wp/17.3+.6).rgb;float D=length(vViewPosition),fine=1.-smoothstep(16.,60.,D);
    float bl=(q1.g-.47)*2.1;float big=(q2.r-.5)*.9+(q3.r-.5)*.6;
    float mb=smoothstep(.47,.53,abs(fract((y+50.)/10.)-.5)*2.);float mx=smoothstep(.46,.54,abs(fract((x+26.65)/10.66)-.5)*2.);
    vec3 ga=vec3(.050,.196,.050),gb=vec3(.098,.310,.070);c=mix(ga,gb,cl1(mb*.86+mx*.14));c*=1.+big*.42;c=mix(c,c*vec3(1.35,1.13,.72),clamp(big*1.3,0.,.55));
    c*=1.+bl*mix(.16,.46,fine);
    // worn turf between the hashes and in front of each goal, never more than a hint of tan
    float mid=(1.-smoothstep(2.,11.,abs(x)))*(1.-smoothstep(30.,47.,abs(y)))+.8*(1.-smoothstep(3.,13.,abs(x)))*smoothstep(36.,46.,abs(y))*step(abs(y),50.);float wr=smoothstep(.50,.70,q3.r*.62+q2.r*.22+q1.r*.16+mid*.10)*mid;c=mix(c,vec3(.200,.232,.078)*(1.+bl*.5),wr*.44);
    float sc=smoothstep(.60,.74,q3.b*.55+texture2D(tG,vec2(wp.x*.31,wp.y*.05)).b*.45)*mid*fine;c=mix(c,vec3(.13,.115,.05),sc*.32);
    float chip=smoothstep(.30,.52,q1.b*.6+q3.b*.4+(.10-mid*.10))*.5+.5;float gr=1.+bl*.20*fine;
    if(inF&&abs(y)>50.1){float s=y>0.?1.:-1.;vec2 e=vec2(x*s/53.3+.5,(abs(y)-50.)/10.);e.y=(s>0.?.5:0.)+e.y*.5;vec4 E=texture2D(tE,e);c=mix(c,E.rgb*(1.+bl*.26*fine+big*.18)+.012*mb,E.a*mix(.72,.97,chip));}
    {vec2 q=vec2(x,y)/13.+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 L=texture2D(tL,vec2((mod(lg,8.)+q.x)/8.,1.-(floor(lg/8.)+1.-q.y)/4.));c=mix(c,L.rgb*L.rgb*.80*(1.+bl*.26*fine),L.a*mix(.66,.95,chip));}}
    c=mix(c,vec3(.90,.92,.88)*gr,w*mix(.62,1.,chip));
    if(abs(x)>28.6||abs(y)>62.)c*=mix(vec3(.62,.70,.66),vec3(.72),step(.5,fract((x+y)/6.)));
    // pools of light: brightest down the middle, falling off to the stands
    float ex=smoothstep(12.,37.,abs(x)),ey=smoothstep(34.,68.,abs(y));float pool=1.-uE*max(ex,ey*.8);pool*=1.+uE*.20*cos(wp.y*.224)*(1.-ex*.5);c*=pool*1.06;}`},
 fieldPatch(s){Object.assign(s.uniforms,this.gU);
  // the plain-grass lookups above the new colour are not needed
  let F=s.fragmentShader;const cut=(a,b)=>{const i=F.indexOf(a),j=F.indexOf(b,i);if(i>0&&j>i)F=F.slice(0,i)+F.slice(j)};cut('float g=texture2D(tG,wp*.42)','float mow=');F=F.replace('float mow=','float g=.5;float mow=');cut('if(inF&&abs(y)>50.1){float s=y>0.?1.:-1.;vec2 e=','c=mix(c,vec3(.80,.83,.80)');s.fragmentShader=F;
  s.fragmentShader='uniform float uE;uniform float uHz;uniform vec3 uK;uniform vec3 uS;uniform vec3 uH;float cl1(float x){return clamp(x,0.,1.);}\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{float L=reflectedLight.directDiffuse.g/max(diffuseColor.g,.002);outgoingLight=diffuseColor.rgb*mix(uS,uK,smoothstep(.14,.52,L));outgoingLight=mix(outgoingLight,uH,uHz*smoothstep(26.,120.,length(vViewPosition)));}\n#include <opaque_fragment>`)},
 // ---- crowd: rows of small drawn people. Red = shirt, green = skin, blue = hair and hats, alpha = body
 fanTex(){const N=8,w=96,h=144,c=document.createElement('canvas');c.width=N*w;c.height=h*2;const x=c.getContext('2d'),el=(a,b,r,q,f,t=0)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,r,q,t,0,7);x.fill()};
  const S='#f00',Sd='#990000',K='#0f0',Kd='#00a800',H='#00f';
  for(let p=0;p<2;p++)for(let i=0;i<N;i++){x.save();x.beginPath();x.rect(i*w,p*h,w,h);x.clip();x.translate(i*w+w/2,p*h);const by=p?6:14,big=1+(i%3)*.05;
   // body
   x.fillStyle=S;x.beginPath();x.moveTo(-34*big,h);x.quadraticCurveTo(-38*big,by+62,-20,by+56);x.lineTo(20,by+56);x.quadraticCurveTo(38*big,by+62,34*big,h);x.fill();x.fillStyle=Sd;x.beginPath();x.moveTo(12,by+57);x.quadraticCurveTo(38*big,by+62,34*big,h);x.lineTo(16,h);x.quadraticCurveTo(26,by+90,12,by+57);x.fill();
   if(i%4==1){x.fillStyle='#fff';x.fillRect(-15,by+76,30,9)}if(i%4==2){x.fillStyle=Sd;x.fillRect(-30,by+80,60,8)}
   // arms
   x.lineCap='round';const arm=(sx,sy,ex,ey,hx,hy,ln=S)=>{x.lineWidth=15;x.strokeStyle=ln;x.beginPath();x.moveTo(sx,sy);x.lineTo(ex,ey);x.stroke();x.lineWidth=12;x.strokeStyle=K;x.beginPath();x.moveTo(ex,ey);x.lineTo(hx,hy);x.stroke();el(hx,hy,8,8,K)};
   if(p){if(i%4==3){arm(-26,by+66,-38,by+40,-33,by+12);arm(26,by+66,34,by+92,14,by+100,Sd)}else if(i%4==1){arm(-26,by+66,-36,by+36,-14,by+2);arm(26,by+66,36,by+36,14,by+2,Sd)}else{arm(-26,by+66,-39,by+38,-35,by+8);arm(26,by+66,39,by+38,35,by+8,Sd)}}
   else if(i%3==0){arm(-27,by+68,-32,by+100,-8,by+104);arm(27,by+68,32,by+100,8,by+104,Sd)}else if(i%3==1){x.lineWidth=14;x.strokeStyle=Sd;x.beginPath();x.moveTo(-28,by+70);x.lineTo(-18,by+102);x.lineTo(20,by+98);x.stroke()}
   // head
   x.fillStyle=Kd;x.fillRect(-9,by+44,18,16);el(0,by+30,20,23,K);x.fillStyle=Kd;x.beginPath();x.ellipse(0,by+30,20,23,0,-1.2,1.4);x.quadraticCurveTo(9,by+36,8,by+10);x.fill();
   x.fillStyle='#000';el(-8,by+31,2.6,3.6,'#000');el(7,by+31,2.6,3.6,'#000');if(p){el(0,by+42,6,5,'#000')}else x.fillRect(-5,by+41,10,2.5);
   if(i%4==0){x.fillStyle=H;x.beginPath();x.ellipse(0,by+24,22,20,0,Math.PI,0);x.fill()}else if(i%4==1){x.fillStyle=S;x.beginPath();x.ellipse(0,by+23,22,19,0,Math.PI,0);x.fill();x.fillStyle=Sd;x.fillRect(-26,by+21,40,6)}else if(i%4==2){el(0,by+18,23,17,H);x.fillStyle=H;x.fillRect(-23,by+16,8,40);x.fillRect(15,by+16,8,40);el(0,by+33,15,16,K);x.fillStyle='#000';el(-7,by+32,2.6,3.6,'#000');el(6,by+32,2.6,3.6,'#000');x.fillRect(-4,by+42,8,2.5)}else{x.fillStyle=S;x.beginPath();x.ellipse(0,by+26,22,24,0,Math.PI,0);x.fill();x.fillStyle='#fff';x.fillRect(-22,by+20,44,6);el(0,by-1,6,6,'#fff')}
   x.restore()}
  const t=new THREE.CanvasTexture(c);t.anisotropy=2;t.flipY=false;return t},
 crowdMat(){Object.assign(this.crU,{map:{value:this.fanTex()},cV:{value:new THREE.Color(1,1,1)},sunD:{value:new V3(0,1,0)},uC:{value:new V3(1,1,1)},uD:{value:new V3(.4,.4,.5)},fogC:{value:new THREE.Color()},uH:this.gU.uH,uHz:this.gU.uHz,nite:{value:1},dim:{value:1}});
  return new THREE.ShaderMaterial({uniforms:this.crU,side:2,vertexShader:`attribute vec4 aS;varying vec4 s;varying float sc;varying vec3 wP;varying float d;void main(){s=aS;sc=uv.x;vec4 w=modelMatrix*vec4(position,1.);wP=w.xyz;vec4 m=viewMatrix*w;d=length(m.xyz);gl_Position=projectionMatrix*m;}`,
   fragmentShader:`varying vec4 s;varying float sc;varying vec3 wP;varying float d;uniform sampler2D map;uniform float t;uniform float ex;uniform float nite;uniform float dim;uniform float uHz;uniform vec3 c1;uniform vec3 c2;uniform vec3 cV;uniform vec3 sunD;uniform vec3 uC;uniform vec3 uD;uniform vec3 uH;
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   void main(){float dk=s.w,row=floor(s.z+.5),S=sc/12.6,si=floor(S+.5),sf=abs(fract(S+.5)-.5)*12.6;float ais=6.3-sf;
    float sx=s.x/.60+row*.37;float px=fwidth(sx);vec2 gx=dFdx(vec2(sx/8.,s.y*.5)),gy=dFdy(vec2(sx/8.,s.y*.5));vec2 id=vec2(floor(sx),row+dk*40.);float fx=fract(sx),r=h(id),r2=h(id+71.3),r3=h(id+13.7),r4=h(id*1.7+5.1);
    // whole sections wear one colour
    float k=mod(si+dk,3.);vec3 a=k<1.5?c1:c2,b=k<1.5?c2:c1;if(si>8.5&&si<11.5&&dk<.5)a=cV;
    vec3 sh=r2<.76?a:r2<.87?b:r2<.94?vec3(.72,.73,.75):vec3(.10,.13,.22);sh*=.84+.32*r3;vec3 sk=mix(vec3(.60,.34,.21),vec3(.14,.062,.036),r4*r4),hr=r3<.55?vec3(.045,.028,.02):r3<.8?vec3(.16,.08,.035):vec3(.38,.25,.10);
    float amp=clamp(ex*1.15-.12,0.,1.),up=step(r,amp*.92),hop=abs(sin(t*(4.2+r3*2.6)+r4*6.28))*mix(.015,.13,amp)*step(.3,r);
    vec3 c=vec3(.018,.020,.030);
    if(s.y<-.5){c=vec3(.030,.033,.042);}
    else{float v=(1.-s.y)+hop;vec4 m=vec4(0.);if(h(id+3.3)>.035){m=textureGrad(map,vec2((floor(r2*7.99)+clamp(fx,.02,.98))/8.,(up+clamp(v,.01,.985))*.5),gx,gy);}
     vec3 p=sh*m.r*1.05+sk*m.g*1.05+hr*m.b;c=mix(c,p,m.a);
     vec3 av=sh*.55+sk*.10+vec3(.006);c=mix(c,av*(.80+.35*s.y),smoothstep(.30,.85,px));
     c*=mix(.42,1.,smoothstep(.02,.62,s.y));}
    // stairs between the sections
    float w=max(fwidth(sc),.02);float st=1.-smoothstep(.44-w,.44+w,ais);vec3 sc3=s.y<-.5?vec3(.085,.09,.105):vec3(.04,.044,.055);if(s.y>.86)sc3=vec3(.22,.215,.16);c=mix(c,sc3,st*.92);
    // field light spills on the front rows, the back rows sit in shade
    float dp=dk<.5?row/12.:row/16.;float side=smoothstep(-.35,.45,-dot(normalize(wP.xz),normalize(sunD.xz+1e-4)));side=mix(side,1.,nite);float li=side*(dk<.5?1.-smoothstep(.45,.95,dp)*.75:1.-smoothstep(.62,1.,dp)*.7);li*=mix(1.,mix(1.12,.72,dp),nite);
    c*=mix(uD,uC,li)*1.28;
    float fl=step(.9993,h(id+floor(t*7.)))*nite*smoothstep(.25,.7,ex);c+=fl*smoothstep(.5,.1,length(vec2(fx-.5,(s.y-.55)*1.5)))*2.;
    c=mix(c,uH,uHz*.7*smoothstep(45.,170.,d));gl_FragColor=vec4(c*dim,1.);
    #include <colorspace_fragment>
   }`})},
 // ---- a long bank of lamps round the roof, its glow, and a faint sheet of lit air under it
 lamps(sweep){const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return t};
  const a=cv(128,64,x=>{x.fillStyle='#2a3040';x.fillRect(0,0,128,64);for(let j=0;j<2;j++)for(let i=0;i<4;i++){x.fillStyle='#b9cbe8';x.beginPath();x.arc(16+i*32,16+j*32,14,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(16+i*32,16+j*32,11,0,7);x.fill()}});
  const g=cv(4,128,x=>{const G=x.createLinearGradient(0,0,0,128);G.addColorStop(0,'rgba(150,190,255,0)');G.addColorStop(.42,'rgba(190,215,255,.45)');G.addColorStop(.5,'rgba(255,255,255,.95)');G.addColorStop(.58,'rgba(190,215,255,.45)');G.addColorStop(1,'rgba(150,190,255,0)');x.fillStyle=G;x.fillRect(0,0,4,128)});
  const s=cv(4,128,x=>{const G=x.createLinearGradient(0,0,0,128);G.addColorStop(0,'rgba(200,220,255,.9)');G.addColorStop(.35,'rgba(170,200,255,.34)');G.addColorStop(1,'rgba(150,190,255,0)');x.fillStyle=G;x.fillRect(0,0,4,128)});
  const add=(geo,m,o)=>{const q=new THREE.Mesh(geo,m);q.renderOrder=o||0;this.world.add(q);return q},M=(map,o={})=>new THREE.MeshBasicMaterial({map,side:2,fog:false,...o}),A={transparent:true,blending:2,depthWrite:false};
  this.lampM=M(a);add(sweep(27.8,36.4,28.1,38.2,3.6,1),this.lampM);this.glowM=M(g,A);add(sweep(27.4,32.6,27.4,42,10,1),this.glowM,3);this.airM=M(s,A);add(sweep(15,13,27.9,37,10,1),this.airM,3)},
 skyCv(m){const M=GM[m],c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),r=gRnd(31),G=x.createLinearGradient(0,0,0,270);G.addColorStop(0,M.sky[0]);G.addColorStop(.55,M.sky[1]);G.addColorStop(1,M.sky[2]);x.fillStyle=G;x.fillRect(0,0,1024,512);
  if(m=='night')for(let i=0;i<230;i++){x.fillStyle=`rgba(220,232,255,${.25+r()*.65})`;const s=r()<.12?1.9:1.1;x.fillRect(r()*1024,r()*215,s,s)}
  else{const cl=(cx,cy,s,a,b)=>{for(const[col,dy]of[[b,4*s],[a,0]]){x.fillStyle=col;for(let i=0;i<6;i++){const u=(i-2.5)/2.5;x.beginPath();x.ellipse(cx+u*46*s,cy+dy+Math.abs(u)*5*s,(22-Math.abs(u)*9)*s,(13-Math.abs(u)*7)*s,0,0,7);x.fill()}}};for(let i=0;i<15;i++){const q=r();cl(i*68+r()*30,112+q*112,.55+r()*.7*(1.3-q*.6),m=='day'?'rgba(255,255,255,.92)':'rgba(255,196,150,.75)',m=='day'?'rgba(176,205,236,.9)':'rgba(150,84,130,.7)')}}
  return c},
 gfxMood(m){const M=GM[m],U=this.gU;U.uE.value=M.e;U.uHz.value=M.hz;U.uK.value.set(...M.k);U.uS.value.set(...M.s);U.uH.value.set(...M.h);const C=this.crU;C.uC.value.set(...M.c);C.uD.value.set(...M.cs);C.sunD.value.set(...this.sunD);C.nite.value=m=='night'?1:0;
  this.skyT.dispose();this.skyT=new THREE.CanvasTexture(this.skyCv(m));this.skyT.colorSpace=THREE.SRGBColorSpace;this.dome.material.map=this.skyT;this.dome.material.needsUpdate=true;
  this.lampM.color.setScalar(.45+.55*M.lamp);for(const[q,o]of[[this.glowM,M.glow],[this.airM,M.glow*.16]]){q.opacity=o;q.visible=o>0}for(const s of this.glares)s.material.opacity=M.glow*.38;
  for(const P of[this.pl,this.side]){P.U.kT.value.set(...M.k);P.U.sT.value.set(...M.s)}for(const q of[this.pl.con,this.side.con])q.material.uniforms.sp.value=M.sp;const v=document.getElementById('vg');if(v)v.style.opacity=M.vg},
 // ---- shade where players meet the grass, plus soft streaks from the lamp banks
 contact(P){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,-1,0,1,1,0,1],3));g.setIndex([0,2,1,2,3,1]);const a=new THREE.InstancedBufferAttribute(new Float32Array(64*4),4),b=new THREE.InstancedBufferAttribute(new Float32Array(64*2),2);a.setUsage(THREE.DynamicDrawUsage);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('a',a);g.setAttribute('b',b);g.instanceCount=0;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,uniforms:{sp:{value:1}},vertexShader:'attribute vec4 a;attribute vec2 b;varying vec2 p;varying vec4 q;varying float f;void main(){float R=2.1;p=position.xz*R;q=vec4(cos(a.w),sin(a.w),a.z,0.);f=b.x;gl_Position=projectionMatrix*viewMatrix*vec4(a.x+p.x,.012,a.y+p.y,1.);}',
   fragmentShader:`varying vec2 p;varying vec4 q;varying float f;uniform float sp;float st(vec2 d){float l=dot(p,d),w=dot(p,vec2(-d.y,d.x));float W=.20+l*.13;return smoothstep(-.10,.12,l)*(1.-smoothstep(.35,1.95,l))*(1.-smoothstep(W*.35,W,abs(w)));}
    void main(){vec2 e=vec2(dot(p,q.xy),dot(p,vec2(-q.y,q.x)));e.x/=q.z;e.y/=.40;float r=length(e);float A=.62*(1.-smoothstep(.15,1.,r))+.16*(1.-smoothstep(.4,2.,r));float S=(st(vec2(.86,.50))+st(vec2(-.90,.42))+st(vec2(.30,-.95)))*.24*sp;gl_FragColor=vec4(.010,.030,.045,(1.-(1.-A)*(1.-S))*f);}`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=1;P.con=o;this.S.add(o)}
});
// called for each player as it is posed
Players.prototype.ground=function(n,p){const A=this.con.geometry.attributes,h=p.hipP,k=p.head,x=k[0]-h[0],z=k[2]-h[2],l=Math.hypot(x,z),low=Math.max(0,Math.min(1,(1-h[1])/.6)),t=l*low;A.a.array.set([h[0]+x*.35*low,h[2]+z*.35*low,.46+t*.9,l>.05?Math.atan2(z,x):0],n*4);A.b.array[n*2]=Math.max(.12,1-Math.max(0,h[1]-1.15)*1.1)};
Players.TOON2=`{vec3 V=normalize(vViewPosition);float ndv=max(dot(normal,V),0.);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
  float L=dot(reflectedLight.directDiffuse,vec3(.333))/max(dot(diffuseColor.rgb,vec3(.333)),.002);float ao=mix(.22,1.,vK.y);float hemi=.5+.5*dot(normal,up);vec3 base=diffuseColor.rgb;base+=vec3(.012,.013,.017)*(1.-smoothstep(.0,.10,dot(base,vec3(.333))));
  // two clear steps with a soft edge: lit side and shade side
  float a1=smoothstep(.20,.46,L),a2=smoothstep(.62,1.05,L);vec3 sh=sT*mix(.62,1.12,hemi),li=kT*mix(.82,1.04,a2);
  vec3 lit=base*mix(sh,li,a1)*ao;float edge=1.-ndv;lit*=1.-.45*smoothstep(.50,1.,edge)*(1.-a1*.4);
  // a lamp-coloured edge along the top of arms, pads and helmets
  float rim=smoothstep(.56,.80,edge)*smoothstep(.42,.85,hemi)*ao;lit+=(base*.60+.085)*kT*rim*(.40+a1*.75);
  vec3 R=reflect(-V,normal),H=normalize((viewMatrix*vec4(.35,1.,.45,0.)).xyz),H2=normalize((viewMatrix*vec4(-.75,.8,.25,0.)).xyz);float sp=max(dot(R,H),0.),s2=max(dot(R,H2),0.),gl=1.-gRough;
  lit+=ao*kT*(gl*gl*.42*pow(sp,mix(8.,50.,gl*gl))+(.050+base*.18)*smoothstep(.30,.95,sp)*a1*gl*2.7);
  if(gRough<.3){float ry=dot(R,up);lit+=ao*(vec3(.050,.062,.088)*smoothstep(.0,.35,ry)*(1.+.9*smoothstep(.45,.5,ry))*(.35+a1*.65)+kT*(.62*smoothstep(.945,.965,sp)+.30*smoothstep(.965,.98,s2)));}
  outgoingLight=lit;}
  #include <opaque_fragment>`;
