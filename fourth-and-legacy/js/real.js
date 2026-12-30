'use strict';
// ---- The realistic look: simulated cloth folds, skin and helmets that take light properly, real turf, a photographed crowd, stadium light and sky.
const RM={ // one row per time of day. sun: colour, strength. hem: sky, ground, strength. t: turf strength, cr: crowd light
 night:{sun:[0xf3f7ff,3.5],hem:[0xb4c6e6,0x3c4c30,1.15],rim:[0xdbe8ff,2.1],fog:0x101828,fr:[60,300],env:.62,crowd:.60,exp:1.06,glare:1,sky:['#04070f','#0b1424','#1a2740'],lamp:1,glow:.8,sp:1,turf:.92,vg:.42},
 dusk:{sun:[0xffd6a6,3.8],hem:[0xa3a8d0,0x4c5236,1.25],rim:[0xffa36b,1.5],fog:0x5b4b58,fr:[70,360],env:.62,crowd:1.25,exp:1.12,glare:.7,sky:['#24345f','#8a6478','#f2ab6c'],lamp:1,glow:.55,sp:.4,turf:.94,vg:.30},
 day:{sun:[0xfff1da,4.9],hem:[0xb4cdf0,0x6b7a50,1.75],rim:[0xdfeaff,.5],fog:0xa9bfd2,fr:[130,760],env:.85,crowd:1.45,exp:.98,glare:0,sky:['#2b62ac','#6e9fd3','#c6d9e8'],lamp:.12,glow:0,sp:0,turf:1.05,vg:.14}};
// bone-space shaping: a slightly smaller helmet and head, muscles that show, hands kept
Players.SHAPE=`if(kd>5.5&&kd!=6.)ps=mix(vec3(0.,.585,.004),ps,.94);if(kd==4.){float ax=abs(position.x),zf=normal.z;float b=.010*exp(-pow((ax-.412)/.044,2.))*(.7+.6*zf)+.007*exp(-pow((ax-.572)/.045,2.))-.009*exp(-pow((ax-.497)/.024,2.))-.009*exp(-pow((ax-.685)/.045,2.))*step(ax,.735)-.007-.004*smoothstep(.33,.37,ax);ps+=normal*b;}`;
Players.REALF=`uniform sampler2D tCl;float gCav;vec3 gG;float gH;float gSkin;float gCloth;
  float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float g1(float x,float s){x/=s;return exp(-x*x);}
`;
// goes at the end of the colour block: folds, dirt, muscle, seams. gG is the slope of the cloth in the resting pose, gH a small extra height
Players.REALP=`{float sl=ref?0.:floor(vB.z+.5);bool one=vR.x>0.;gG=vec3(0.);gH=0.;gCav=1.;gSkin=0.;gCloth=0.;float det=1.-smoothstep(.0004,.0011,gPx);
  if(k==0){gCloth=1.;float a=atan(vR.x,vR.z+.005)/6.28318;vec2 u=vec2(fract(a+num*.37),(vR.y+.02)/.52);vec4 q=textureGrad(tCl,vec2(u.x*.5,u.y),vec2(gPx*.5,0.),vec2(0.,gPx*1.9));float m=smoothstep(.27,.20,ax)*step(u.y,.99);
    vec3 U=normalize(vec3(vR.z+.005,0.,-vR.x));gG=(U*(q.r-.5)+vec3(0.,1.,0.)*(q.g-.5))*2.*m*3.0;gCav=mix(1.,clamp(.12+q.b*1.76,.22,1.12),m);
    if(!ref){gH+=.00022*det*(sin(vR.x*1900.)*sin(vR.y*1900.));shade*=1.-.10*smoothstep(.02,.0,abs(abs(vR.x)-.168))*step(.05,vR.y)*step(vR.y,.36)*det;
     float d=vn(vR.xy*19.+num)*vn(vR.zy*41.+num*3.);c=mix(c,vec3(.36,.38,.24),smoothstep(.40,.72,d)*.30*step(.35,fract(num*.137)));}gRough=.74;}
  else if(k==1){gCloth=.6;float an=atan(lo,vR.z+.004)/6.28318;vec2 u=vec2(fract(an+num*.21),1.-(lt+.02)/.49);vec4 q=textureGrad(tCl,vec2(.5+u.x*.5,u.y),vec2(gPx,0.),vec2(0.,gPx*2.));float m=step(.005,u.y)*step(u.y,.995)*smoothstep(-.02,.03,lt);
    vec3 U=normalize(vec3((vR.z+.004)*sx,0.,-lo));gG=(U*(q.r-.5)+vec3(0.,1.,0.)*(q.g-.5))*2.*m*1.5;gCav=mix(1.,clamp(.62+q.b*.76,.45,1.1),m);
    float bk=smoothstep(.0,-.05,vR.z);float cr=0.;for(int i=0;i<4;i++){float f=float(i);float y=lt-.335-f*.026-.012*sin(lo*30.+f*2.+num);cr+=g1(y,.0055)*(.6+.4*sin(f*2.3+num));}gH-=.0035*cr*bk;
    vec2 qh=vec2(lo+.07,lt-.015);float an2=atan(qh.y,qh.x);gH-=.0030*smoothstep(.25,.95,sin(an2*13.+num))*smoothstep(.20,.05,length(qh))*smoothstep(.02,.05,length(qh));
    if(!ref){float d=vn(vec2(lo,lt)*24.+num)*.6+vn(vec2(lo+vR.z,lt)*61.+num)*.4;float kn=g1(lt-.41,.075)*smoothstep(-.02,.05,vR.z);float r=fract(num*.317);c=mix(c,vec3(.33,.37,.20),smoothstep(.42,.74,d*(.55+.6*kn))*(.20+.55*kn)*step(.3,r));}gRough=.56;}
  else if(k==2&&!ref){gCloth=.8;float sp=mod(num,4.);if(sp<2.5&&lt<.525){c=skn;gRough=.45;gSkin=1.;gCloth=0.;shade*=1.-.35*bnd(lt,.512,.525);}else{vec3 s2=C(5);if(dot(s2-C(6),s2-C(6))<.05)s2=C(2);if(yk[int(vA.y+.5)]>.5&&dot(s2-C(6),s2-C(6))>.05)c=mix(c,s2,bnd(lt,.562,.590));gH+=.0005*det*sin(atan(lo,vR.z)*60.);gRough=.9;}
    gH+=.004*g1(lo,.028)*smoothstep(.50,.57,lt)*smoothstep(.72,.62,lt)*step(vRn.z,0.);}
  else if(k==4){float bare=1.;if(sl>1.5||sl>.5&&ax>.405)bare=0.;if(sl>1.5&&one&&ax<.402)bare=1.;gSkin=bare;gCloth=(1.-bare)*.5;float py=vR.y-.395,pz=vR.z+.036,a=atan(py,pz);
    gH-=.0065*g1(a-1.45-(ax-.42)*2.,.20)*smoothstep(.36,.385,ax)*smoothstep(.478,.44,ax)+.004*g1(a-1.0-(ax-.52)*5.,.17)*smoothstep(.51,.54,ax)*smoothstep(.69,.60,ax)+.003*g1(a+1.4,.25)*smoothstep(.52,.56,ax)*smoothstep(.70,.62,ax);
    if(bare<.5)gH-=.003*(g1(ax-.490-.006*sin(a*2.),.005)+g1(ax-.508,.005))*smoothstep(-.2,.6,cos(a));
    if(bare>.5&&!ref){float m=vn(vec2(ax*60.,a*6.)+num);c*=.93+.14*m;float el=g1(ax-.5,.03)*smoothstep(.2,-.6,cos(a));c*=1.-.18*el;gRough=mix(.50,.38,vn(vec2(ax*23.,a*3.)+num*2.));}else if(!ref)gRough=.62;}
  else if(k==5){gRough=vB.w>.5?.5:.45;gSkin=vB.w>.5?0.:1.;}
  else if(k==6||k==8){gSkin=1.;if(k==8){c*=1.5;shade=mix(shade,1.,.5);}}
  else if(k==7&&!ref){vec3 q=(vR-vec3(0.,.642,.014));float sc=vn(q.xy*vec2(90.,420.)+num)*vn(q.zy*120.+num);gRough=mix(.17,.42,smoothstep(.45,.75,sc)*step(.4,fract(num*.219)));shade*=1.-.55*g1(length(vec2(ax-.070,q.y-.098))-.0,.0062)-.5*g1(length(vec2(ax-.040,q.y-.128)),.0055);}
  else if(k==3){gRough=.38;}
  if(gCloth>.2){float y=dot(c,vec3(.3,.6,.1));c=mix(vec3(y),c,.88);c=c*.86+.055;c*=.94+.12*vn(vR.xy*7.+num);}else if(k==3)c=c*.90+.03;else if(k==7&&!ref){float y=dot(c,vec3(.3,.6,.1));c=mix(vec3(y),c,.92)*.95;}
}`;
Players.REALN=`{vec3 Rx=dFdx(vR),Ry=dFdy(vR),Sx=dFdx(-vViewPosition),Sy=dFdy(-vViewPosition);vec2 dH=vec2(dot(gG,Rx)+dFdx(gH),dot(gG,Ry)+dFdy(gH));dH*=1.-smoothstep(.010,.035,gPx);vec3 r1=cross(Sy,normal),r2=cross(normal,Sx);float dt=dot(Sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dH.x*r1+dH.y*r2)+1e-9*normal);}`;
// after the lights: light that bleeds through skin, soft sheen on cloth, shade in the creases
Players.REALO=`{vec3 V=normalize(vViewPosition);float nv=clamp(dot(normal,V),0.,1.),L=dot(reflectedLight.directDiffuse,vec3(.333))/max(dot(diffuseColor.rgb,vec3(.333)),.003);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float ao=mix(.30,1.,vK.y);
  outgoingLight=(reflectedLight.directDiffuse*mix(.55,1.,ao)+reflectedLight.indirectDiffuse*ao)*mix(1.,gCav,.85)+(reflectedLight.directSpecular*mix(1.,.45,gCloth)+reflectedLight.indirectSpecular*mix(1.,.25,gCloth))*mix(.35,1.,ao);
  if(gSkin>.5){outgoingLight+=diffuseColor.rgb*vec3(.95,.26,.12)*(.34*smoothstep(0.,.35,L)*(1.-smoothstep(.35,1.1,L)))*ao;outgoingLight+=vec3(.55,.60,.70)*pow(1.-nv,4.)*.10*(.4+L)*ao;}
  outgoingLight+=diffuseColor.rgb*gCloth*pow(1.-nv,3.)*(.20+.35*L)*ao;outgoingLight*=mix(.62,1.,smoothstep(-.10,1.0,vWy));}
  #include <opaque_fragment>`;
// soft dust instead of drawn puffs; grass and rubber bits that catch the light
View.DUST=`{vec2 r=gl_PointCoord*2.-1.;float l=length(r),n1=sin(p.x*3.1+q.w*5.)*sin(p.y*3.7+q.w*3.)*.5+sin(p.x*6.3-q.w*4.)*sin(p.y*5.9+q.w*7.)*.3;al=smoothstep(1.,.05,l+n1*.35)*.26*smoothstep(0.,.55,q.y)*smoothstep(1.,.86,q.y);o*=.62+.30*smoothstep(.6,-.6,r.y);}`;
Object.assign(View.prototype,{
 // ---- light, sky and reflections
 realMood(m){const M=RM[m],r=gRnd(31);this.sun.color.set(M.sun[0]);this.sun.intensity=M.sun[1];this.hem.color.set(M.hem[0]);this.hem.groundColor.set(M.hem[1]);this.hem.intensity=M.hem[2];this.rim.color.set(M.rim[0]);this.rim.intensity=M.rim[1];this.S.fog=new THREE.Fog(M.fog,...M.fr);this.crU.lit.value=M.crowd;this.R.toneMappingExposure=M.exp;this.crU.nite.value=m=='night'?1:m=='dusk'?.6:0;this.crU.sunD.value.set(...this.sunD);this.fU.tf.value=M.turf;
  const c=this.realSky(m);if(this.skyT)this.skyT.dispose();this.skyT=new THREE.CanvasTexture(c);this.skyT.colorSpace=THREE.SRGBColorSpace;this.dome.material.map=this.skyT;this.dome.material.needsUpdate=true;
  this.lampM.color.setScalar(.15+3.6*M.lamp);for(const[q,o]of[[this.glowM,M.glow],[this.airM,M.glow*.13]]){q.opacity=o;q.visible=o>0}for(const s of this.glares){s.material.opacity=M.glare*.5;s.visible=M.glare>0}for(const q of[this.pl.con,this.side.con])q.material.uniforms.sp.value=M.sp;const v=document.getElementById('vg');if(v)v.style.opacity=M.vg;this.gU.uK.value.set(1,1,1);if(this.sk)this.sk.set(...(m=='dusk'?[1,.88,.74]:m=='night'?[.9,.93,1]:[1,.99,.96]));this.gU.uS.value.set(.42,.46,.56);
  // what the helmets and visors mirror: the bowl of people, the ring of lamps, the turf and the sky
  const e=new THREE.Scene(),q=document.createElement('canvas');q.width=512;q.height=256;const x=q.getContext('2d'),G=x.createLinearGradient(0,0,0,128);G.addColorStop(0,M.sky[0]);G.addColorStop(1,M.sky[2]);x.fillStyle=G;x.fillRect(0,0,512,128);const cr=Math.min(1,M.crowd);for(let i=0;i<5200;i++){const v=(20+r()*95)*cr;x.fillStyle=`rgb(${v*1.05|0},${v|0},${v|0})`;x.fillRect(r()*512,84+r()*40,3,3)}x.fillStyle='#1d3315';x.fillRect(0,126,512,130);const bg=new THREE.CanvasTexture(q);bg.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.MeshBasicMaterial({map:bg,side:1}));e.add(sp);
  if(M.lamp>.3){const lm=new THREE.MeshBasicMaterial({color:new THREE.Color(16,16.5,17.5)});for(let i=0;i<14;i++){const a=i/14*6.283,b=new THREE.Mesh(new THREE.BoxGeometry(3.4,.55,.1),lm);b.position.set(Math.sin(a)*15,8.2,Math.cos(a)*15);b.lookAt(0,0,0);e.add(b)}}if(m!='night'){const D=this.sunD,b=new THREE.Mesh(new THREE.SphereGeometry(1.1,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(...(m=='day'?[60,55,46]:[60,36,18]))}));b.position.set(D[0],D[1],D[2]).normalize().multiplyScalar(17);e.add(b)}
  const P=new THREE.PMREMGenerator(this.R);if(this.env)this.env.dispose();this.env=P.fromScene(e,.012);P.dispose();bg.dispose();this.S.environment=this.env.texture;this.S.environmentIntensity=M.env},
 realSky(m){const M=RM[m],W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),G=x.createLinearGradient(0,0,0,262);G.addColorStop(0,M.sky[0]);G.addColorStop(.55,M.sky[1]);G.addColorStop(1,M.sky[2]);x.fillStyle=G;x.fillRect(0,0,W,H);const r=gRnd(17);
  if(m=='night'){for(let i=0;i<90;i++){x.fillStyle=`rgba(220,230,255,${.12+r()*.3})`;x.fillRect(r()*W,r()*170,1,1)}return c}
  const p=64,g=Float32Array.from({length:p*p},()=>r()),n=(u,v)=>{const a=Math.floor(u),b=Math.floor(v);let f=u-a,h=v-b;f=f*f*(3-2*f);h=h*h*(3-2*h);const q=(i,j)=>g[((j%p)+p)%p*p+((i%p)+p)%p];return(q(a,b)*(1-f)+q(a+1,b)*f)*(1-h)+(q(a,b+1)*(1-f)+q(a+1,b+1)*f)*h},I=x.getImageData(0,0,W,262),D=I.data,cl=m=='day'?[250,251,253]:[255,190,150],sh=m=='day'?[178,194,214]:[134,96,120];
  for(let j=0;j<262;j++)for(let i=0;i<W;i++){const el=Math.max(.05,1-j/256),u=i/W*64,v=5/el*(j/256)*2.2;let f=0,a=.5,s=1;for(let o=0;o<5;o++){f+=a*n(u*s*.25*(o?1:1),v*s*.8+o*7);a*=.5;s*=2}const d=Math.max(0,Math.min(1,(f-.50)*4.2))*Math.min(1,j/40)*(m=='day'?.82:.7),t=Math.max(0,Math.min(1,(f-.55)*5)),o=(j*W+i)*4;for(let k=0;k<3;k++)D[o+k]=D[o+k]*(1-d)+(cl[k]*(1-t*.55)+sh[k]*t*.55)*d}x.putImageData(I,0,0);return c},
 // ---- turf: thin blades with a grain, trodden patches, paint that sits on the blades. R patches, G blades, B paint wear
 turfTex(){const n=this.mob?512:1024,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true}),r=gRnd(77),k=n/512;x.fillStyle='rgb(92,92,92)';x.fillRect(0,0,n,n);
  for(let i=0;i<15000;i++){const a=r()*n,b=r()*n,l=(5+r()*12)*k,w=(.7+r()*.8)*k,d=(r()-.5)*11*k,v=52+r()*r()*190|0;x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=w;const ox=a<20*k?n:a>n-20*k?-n:0,oy=b<20*k?n:0;for(const X of ox?[0,ox]:[0])for(const Y of oy?[0,oy]:[0]){x.beginPath();x.moveTo(a+X,b+Y);x.quadraticCurveTo(a+X+d*.2,b+Y-l*.6,a+X+d,b+Y-l);x.stroke()}}
  const I=x.getImageData(0,0,n,n),D=I.data,R=gRnd(5),lat=p=>{const g=new Float32Array(p*p);for(let i=0;i<g.length;i++)g[i]=R();return(u,v)=>{u*=p;v*=p;const a=Math.floor(u),b=Math.floor(v);let f=u-a,h=v-b;f=f*f*(3-2*f);h=h*h*(3-2*h);const q=(i,j)=>g[((j%p)+p)%p*p+((i%p)+p)%p];return(q(a,b)*(1-f)+q(a+1,b)*f)*(1-h)+(q(a,b+1)*(1-f)+q(a+1,b+1)*f)*h}},A=[4,9,19,41].map(lat),B=[24,56,120].map(lat);
  for(let j=0,o=0;j<n;j++)for(let i=0;i<n;i++,o+=4){const u=i/n,v=j/n;D[o]=255*(A[0](u,v)*.36+A[1](u,v)*.28+A[2](u,v)*.2+A[3](u,v)*.16);D[o+2]=255*(B[0](u,v)*.42+B[1](u,v)*.34+B[2](u,v)*.24)}x.putImageData(I,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=this.mob?4:12;return t},
 turfGL(){return `{float D=length(vViewPosition),fine=1.-smoothstep(16.,75.,D);vec3 q1=texture2D(tG,wp/1.9).rgb,q0=texture2D(tG,wp.yx/.93+.4).rgb,q2=texture2D(tG,wp.yx/47.+.21).rgb,q3=texture2D(tG,wp/13.3+.6).rgb;
    float bl=(q1.g*.55+q0.g*.45-.37)*2.6;float big=(q2.r-.5)*1.1+(q3.r-.5)*.8;float mb=smoothstep(.46,.54,abs(fract((y+50.)/10.)-.5)*2.);
    vec3 gA=vec3(.038,.078,.018),gB=vec3(.055,.104,.026);c=mix(gA,gB,mb)*tf;c*=1.+big*.34;c=mix(c,c*vec3(1.55,1.12,.80),clamp(.18+big*1.1,0.,.6));
    float mid=(1.-smoothstep(2.,12.,abs(x)))*(1.-smoothstep(30.,47.,abs(y)))+.8*(1.-smoothstep(3.,13.,abs(x)))*smoothstep(36.,46.,abs(y))*step(abs(y),50.);float wr=smoothstep(.46,.68,q3.r*.55+q2.r*.2+q3.b*.25+mid*.10)*mid;c=mix(c,vec3(.105,.098,.044),wr*.42);
    float scf=smoothstep(.56,.70,q3.b*.5+texture2D(tG,vec2(wp.x*.33,wp.y*.045)).b*.5)*mid;c=mix(c,vec3(.050,.042,.022),scf*.40*fine);
    vec3 T=c;float gr=1.+bl*mix(.10,.85,fine);T*=max(.25,gr);T+=vec3(.05,.075,.02)*smoothstep(.55,1.2,bl)*fine;
    // paint coats the blades, the gaps between them stay green
    float ch=smoothstep(.34,.62,q3.b*.55+q0.b*.45);float cov=mix(1.,smoothstep(-.75,.05,bl+ch*.55-.10),mix(.25,.75,fine))*mix(.72,1.,ch);float pg=clamp(1.+bl*.34*fine,.4,1.4);
    if(inF&&abs(y)>50.1){float s=y>0.?1.:-1.;vec2 e=vec2(x*s/53.3+.5,(abs(y)-50.)/10.);e.y=(s>0.?.5:0.)+e.y*.5;vec4 E=texture2D(tE,e);T=mix(T,E.rgb*.62*pg,E.a*cov*.94);}
    {vec2 q=vec2(x,y)/13.+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 L=texture2D(tL,vec2((mod(lg,8.)+q.x)/8.,1.-(floor(lg/8.)+1.-q.y)/4.));vec3 l=L.rgb*L.rgb;l=mix(vec3(dot(l,vec3(.3,.6,.1))),l,.74);T=mix(T,l*.46*pg,L.a*cov*.84);}}
    T=mix(T,vec3(.64,.66,.63)*pg,w*cov);if(abs(x)>28.6||abs(y)>62.)T*=.78;c=T;}`},
 turfPatch(s){s.fragmentShader='uniform float tf;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 V=normalize(vViewPosition);float g=1.-abs(V.y*viewMatrix[1][1]+V.z*viewMatrix[1][2]);outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse*.9+diffuseColor.rgb*pow(g,3.)*.5*reflectedLight.directDiffuse.g/max(diffuseColor.g,.01);}\n#include <opaque_fragment>`)},
 // ---- crowd: a photograph of people, in blocks of team colour, a touch out of focus behind the play
 realCrowd(ct){Object.assign(this.crU,{map:{value:ct},cV:{value:new THREE.Color(1,1,1)},fogC:{value:new THREE.Color()},nite:{value:1},sunD:{value:new V3()},dim:{value:1}});return new THREE.ShaderMaterial({uniforms:this.crU,side:2,vertexShader:'attribute vec4 aS;varying vec4 s;varying vec2 u;varying float d;varying vec3 wP;void main(){u=uv;s=aS;vec4 w=modelMatrix*vec4(position,1.);wP=w.xyz;vec4 m=viewMatrix*w;d=length(m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:`varying vec4 s;varying vec2 u;varying float d;varying vec3 wP;uniform sampler2D map;uniform float t;uniform float ex;uniform float lit;uniform float nite;uniform float dim;uniform vec3 c1;uniform vec3 c2;uniform vec3 cV;uniform vec3 fogC;uniform vec3 sunD;
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   void main(){vec2 g=vec2(u.x*26.,u.y*10.);g.x+=(texture2D(map,u*vec2(1.7,2.3)+.31,1.).g-.3)*1.1;vec2 id=floor(g);float r=h(id),r2=h(id+7.3),r3=h(id+31.);vec2 q=u;q.y-=abs(sin(t*(4.+r*4.)+r*40.))*.010*smoothstep(.2,.9,ex)*step(.3,r2);vec3 c=texture2D(map,q,.55).rgb;float l=dot(c,vec3(.3,.6,.1));
    float S=s.x/12.6,si=floor(S+.5),sf=6.3-abs(fract(S+.5)-.5)*12.6;float k=mod(si+s.w,3.);vec3 a=k<1.5?c1:c2,b=k<1.5?c2:c1;if(si>8.5&&si<11.5&&s.w<.5)a=cV;vec3 sh=r<.62?a:r<.76?b:r<.90?vec3(.5):vec3(.05,.07,.12);
    float sk=smoothstep(.025,.10,c.r-c.b);vec3 tn=sh*(l*1.45+mix(.17,.06,nite));c+=vec3(.05,.045,.04)*(1.-nite)*smoothstep(.0,.05,l);c=mix(tn,c*1.1,clamp(sk*1.1,0.,1.));
    float rw=fract(u.y*10.);c*=.30+.70*smoothstep(0.,.5,rw);if(u.y<-.5)c=vec3(.010,.012,.016);float ai=1.-smoothstep(.40,.40+max(fwidth(s.x),.06),sf);c=mix(c,u.y<-.5?vec3(.07,.075,.08):vec3(.035,.037,.042),ai);
    float row=s.w<.5?s.z/12.:s.z/16.;float side=smoothstep(-.4,.5,-dot(normalize(wP.xz),normalize(sunD.xz+1e-4)));c*=lit*mix(mix(.42,1.,side),mix(1.15,.60,row),nite)*(s.w>.5?1.-.55*smoothstep(.55,1.,row):1.-.5*smoothstep(.6,1.,row));
    float av=dot(c,vec3(.333));c=mix(c,vec3(av),.12);float fl=step(.9990,h(id+floor(t*7.)))*smoothstep(.3,.8,ex);c+=fl*smoothstep(.4,.05,length(fract(g)-.5))*4.;c=mix(c,fogC,smoothstep(40.,260.,d)*.55);gl_FragColor=vec4(c*dim,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`})}
});
