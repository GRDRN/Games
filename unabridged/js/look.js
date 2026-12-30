// Other ways to paint the same world. 1 lit storybook film, 2 oil painting, 3 paper theatre
export const LOOK=+(globalThis.__look??new URLSearchParams(location.search).get('look')??1);
const HEAD=`
precision highp float; precision highp sampler2D;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform sampler2D uNoise,uShadow,map; uniform vec3 uSun; uniform float uSunAmt,uDecay,uTime,uShadowOn,uHatch,uGlow,uTone,uLampR,uGob; uniform vec4 uLamp; uniform vec2 uShPx;
varying vec3 vN,vW,vC; varying float vInk,vId,vZ; varying vec2 vH,vUv; varying vec4 vS;
`;
const PH_=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900;
export const GOB=`float gob(vec3 p){ vec2 q=p.xz-uSun.xz/max(uSun.y,.2)*p.y; float a=texture(uNoise,q*.030+.13).g*.55+texture(uNoise,q*.075+.5).b*.45; return mix(1.,smoothstep(.44,.60,a),uGob); }
`;
export const FS_LIT=HEAD+'#define NS '+(PH_?5:10)+'\n#define SUN0 '+(LOOK===2?'vec3(2.6,1.75,.95)\n':'vec3(3.1,2.35,1.5)\n')+GOB+`
float sh(){ vec3 s=vS.xyz/vS.w*.5+.5; if(uShadowOn<.5||s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>1.) return 1.;
 float a=texture(uNoise,gl_FragCoord.xy/61.).a*6.28; float t=0.; float z=s.z-.0015;
 for(int i=0;i<NS;i++){ float k=float(i); float r=sqrt((k+.5)/float(NS))*uShPx.x*3.2; float q=a+k*2.4; t+=step(z,texture(uShadow,s.xy+vec2(cos(q),sin(q))*r).r);} return t/float(NS); }
float Hh(vec2 h){ 
 #ifdef EARTH
  return texture(uNoise,h*.55).b*.45+texture(uNoise,h*2.1+.3).r*.35+texture(uNoise,h*.13).g*.20;
 #else
  return texture(uNoise,vec2(h.x*1.15,h.y*.14)).b*.55+texture(uNoise,vec2(h.x*3.7,h.y*.42)).r*.30+texture(uNoise,h*.9).r*.15;
 #endif
}
vec3 bump(vec3 n,vec2 q,float h,float k){ vec3 dx=dFdx(vW),dy=dFdy(vW); float hx=Hh(q+dFdx(q))-h,hy=Hh(q+dFdy(q))-h; vec3 r1=cross(dy,n),r2=cross(n,dx); float d=dot(dx,r1); vec3 gr=sign(d)*(hx*r1+hy*r2); return normalize(abs(d)*n-k*gr+n*1e-9); }
void main(){
 vec3 V=normalize(cameraPosition-vW); vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
 vec3 c=vC; vec4 m=vec4(1.); bool cut=false;
 #ifdef SWAY
  n=normalize(mix(n,vec3(0.,1.,0.),.72)); c*=mix(.42,1.12,smoothstep(0.,.7,vUv.y))*vec3(.82,.98,.80);
 #endif

 #ifdef MAP
  m=texture(map,vUv);
  #ifdef CUT
   if(m.a<.5) discard; cut=true; c=gl_FrontFacing?m.rgb:vec3(.93,.89,.78);
  #else
   c=mix(c*m.rgb,vec3(.10,.05,.04),(1.-m.a)*.9);
  #endif
 #endif
 c*=1.-.72*clamp(vInk,0.,1.);
 float red=smoothstep(.12,.35,c.r-max(c.g,c.b));
 vec3 al=pow(max(c,0.),vec3(2.1))*mix(1.,.95,uDecay);
 // surface: bumps from noise, so bark, cloth and earth catch the light
 float near=smoothstep(26.,4.,vZ);
 #if defined(HATCH)
  #ifndef CUT
  
  #ifdef EARTH
   vec2 hq=vW.xz;
  #else
   vec2 hq=vH;
  #endif
  float h0=vH.x<900.?Hh(hq):.5; float amt=.050*min(uHatch,1.2);
  #ifdef MAP
   amt*=.05; h0=.5;
  #endif
  if(vH.x<900.) n=bump(n,hq,h0,amt*near);
  #ifdef EARTH
   float mo=smoothstep(.42,.62,texture(uNoise,vW.xz*.21).b+(h0-.5)*.5); al=mix(al,al*vec3(.50,.62,.36),mo*.75); al=mix(al,vec3(.10,.055,.022),smoothstep(.60,.72,texture(uNoise,vW.xz*.9+.37).b)*.5*near);
  #endif
 al*=mix(1.,.35+1.3*h0,.8*near);
  #endif
 #endif
 al*=.72+.56*texture(uNoise,vW.xz*.07+vW.y*.05).g;
 float gy=dot(al,vec3(.3,.55,.15)); al=mix(al,vec3(gy)*vec3(.92,1.,1.10),uDecay*.72*(1.-red));
 float s=sh()*gob(vW), nl=dot(n,uSun); float wrap=cut?.4:.18;
 vec3 sunc=mix(SUN0,vec3(.95,1.2,1.6),smoothstep(.15,.7,uDecay));
 vec3 skyc=mix(vec3(.26,.38,.40),vec3(.14,.19,.27),uDecay), gnd=mix(vec3(.09,.085,.055),vec3(.05,.055,.06),uDecay);
 vec3 L=sunc*max(0.,(nl+wrap)/(1.+wrap))*s*uSunAmt;
 L+=mix(gnd,skyc,.5+.5*n.y)*mix(.75,1.,s)*(uTone>.2?1.5:1.)+vec3(1.25,1.12,.92)*max(uTone-.2,0.)*5.*(.62+.38*n.y+.25*n.x);
 #if defined(MAP)&&!defined(CUT)
  L=max(L,mix(vec3(.62,.56,.48),vec3(.42,.45,.52),uDecay));
 #endif
 // light through thin things
 float back=pow(max(dot(-V,uSun),0.),3.)*s*uSunAmt;
 #if defined(SWAY)||defined(LEAF)||defined(CLOTH)
  L+=sunc*back*.8;
 #endif
 vec3 ld=uLamp.xyz-vW; float la=length(ld); ld/=max(la,.01); float at=uLamp.w*pow(max(0.,1.-la/uLampR),1.6);
 L+=vec3(3.1,1.9,.95)*at*(.12+max(0.,dot(n,ld)));
 vec3 h=normalize(uSun+V); float gl=.10*uHatch; float sp=pow(max(dot(n,h),0.),24.)*s*uSunAmt*gl; float rim=pow(1.-max(dot(n,V),0.),3.5);
 vec3 a=al*L+sunc*sp*.35+rim*skyc*.16*(1.-.5*uDecay);
 vec3 h2=normalize(ld+V); a+=vec3(3.,1.5,.5)*at*pow(max(dot(n,h2),0.),40.)*.22;
 #ifdef GLOW
  a=mix(a,pow(vC,vec3(2.1))*(uGlow>.5?2.3:1.6),uGlow);
 #endif
 o0=vec4(a,red); vec3 vn=normalize((viewMatrix*vec4(n,0.)).xyz); o1=vec4(vn.xy,vId,vZ);
}`;
export const FS_PAPER=HEAD+`
void main(){ vec3 n=normalize(vN); vec3 c=vC; float hero=0.;
 #ifdef MAP
  vec4 m=texture(map,vUv);
  #ifdef CUT
   if(m.a<.5) discard; c=m.rgb; hero=.6;
  #else
   c=mix(c*m.rgb,vec3(.10,.05,.06),(1.-m.a)); hero=1.;
  #endif
 #endif
 #ifdef HERO
  hero=1.;
 #endif
 #ifdef GLOW
  hero=1.; c=vC*1.0;
 #endif
 #ifdef CLOTH
  hero=1.;
 #endif
 float red=smoothstep(.12,.35,c.r-max(c.g,c.b)); hero=max(hero,red);
 float l=step(.05,dot(n,uSun))*.5+step(.62,dot(n,uSun))*.5;
 vec3 ld=uLamp.xyz-vW; float at=uLamp.w*step(length(ld),uLampR*.62)*.5+uLamp.w*step(length(ld),uLampR*.33)*.5;
 o0=vec4(c*mix(.62,1.08,l)*(1.-.75*step(.45,vInk))+vec3(.35,.17,.03)*at,hero+.001+step(.45,vInk)*0.); o1=vec4(l,at,vId,vZ);
}`;
export const PV=`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const PH=`
precision highp float; precision highp sampler2D; varying vec2 v; out vec4 o;
uniform sampler2D c0,c1,uNoise,uShadow; uniform vec2 px,asp; uniform float uTime,uDecay,uFar,uBleed,uBlood,uFade,uDim,uTear,uInd,uGob; uniform vec4 uRect; uniform mat4 uIVP,uShadowM; uniform vec3 uCam,uSun; uniform vec2 uSunS;
float N(vec2 p){return texture(uNoise,p).b;} float G(vec2 p){return texture(uNoise,p).g;}
vec3 page(vec2 q,float ed){ vec3 p=mix(PAGE0,PAGE1,G(q*.43+.2))*(.93+.12*texture(uNoise,q*3.1).r); return p*mix(vec3(.60,.52,.42),vec3(1.),smoothstep(-.02,.25,ed+(N(q*1.1+.4)-.5)*.1)); }
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
`;
const TAIL=`
void main(){ vec2 q=(v-.5)*asp; vec2 d2=asp*.5-abs(q); float ed=min(d2.x,d2.y); vec2 pv=(v-uRect.xy)/(uRect.zw-uRect.xy); bool full=uRect.x<.002&&uRect.z>.998&&uRect.y<.002;
 vec3 col=page(q,ed); float b=min(min(pv.x,1.-pv.x)*asp.x,min(pv.y,1.-pv.y)*asp.y)*(uRect.z-uRect.x);
 if(b>0.){ vec3 w=scene(pv); float vein=abs(N(q*.95)-.5)*2.; float ten=ed*1.7+vein*.34; w*=1.-.9*smoothstep(uBleed*1.25+.10,uBleed*1.25-.1,ten)*step(.001,uBleed);
  w=mix(w,vec3(.30,.01,.01)*(.4+w),uBlood*smoothstep(.6,.0,ed)*.9); w*=1.-.95*uDim; col=full?w:mix(col,w,smoothstep(0.,.02,b+(N(q*1.4)-.5)*.02)); }
 col*=1.-uFade; o=vec4(col,1.);}`;
const SC_LIT=GOB+`
vec3 W(vec2 p,float z){ vec4 a=uIVP*vec4(p*2.-1.,1.,1.); vec3 d=a.xyz/a.w-uCam; vec4 c=uIVP*vec4(0.,0.,1.,1.); vec3 f=normalize(c.xyz/c.w-uCam); d=normalize(d); return d*(z/max(dot(d,f),.1)); }
vec3 scene(vec2 p){
 vec4 g=texture(c1,p); float z=g.a; float sky=step(uFar*.98,z); vec3 a=texture(c0,p).rgb; float red=texture(c0,p).a;
 // depth of field and antialiasing in one
 float coc=clamp((z-11.)/40.,0.,1.)*3.+clamp((1.6-z)*1.5,0.,2.5); 
 vec3 s=a*2.; float sw=2.; for(int i=0;i<8;i++){ float an=float(i)*.785+.3; vec2 o2=vec2(cos(an),sin(an))*px*(.55+coc*1.2*(mod(float(i),2.)+.6)); float zz=texture(c1,p+o2).a; float w=step(z*.86,zz)+.02; s+=texture(c0,p+o2).rgb*w; sw+=w; } a=s/sw;
 // contact shade
 vec3 n=vec3(g.xy,0.); n.z=sqrt(max(0.,1.-dot(g.xy,g.xy))); float ao=0.; float rr=texture(uNoise,gl_FragCoord.xy/64.).a*6.28; for(int i=0;i<NA;i++){ float k=float(i); float r=(k+1.)/float(NA); float an=rr+k*2.4; vec2 o2=vec2(cos(an),sin(an))*r*.55/z; o2.x/=asp.x; float zz=texture(c1,p+o2).a; float df=z-zz; vec3 dv=vec3(vec2(cos(an),sin(an))*r*.5,df); ao+=clamp(dot(n,dv)/(length(dv)+.02)-.12,0.,1.)*smoothstep(1.2,.2,abs(df)); }
 a*=mix(1.,clamp(1.-ao/float(NA)*2.6,0.,1.),1.-sky);
 // air: the light comes down in shafts
 vec3 rd=W(p,min(z,46.)); float L=length(rd); vec3 dir=rd/L; float st=0.; float j=texture(uNoise,gl_FragCoord.xy/64.).a; const int M=MM; for(int i=0;i<M;i++){ float t=(float(i)+j)/float(M); vec3 q=uCam+rd*t*t; vec4 sp=uShadowM*vec4(q,1.); vec3 u=sp.xyz*.5+.5; float vis=(u.x<.01||u.y<.01||u.x>.99||u.y>.99)?.55:step(u.z-.002,texture(uShadow,u.xy).r); vis*=.12+.88*gob(q); float hgt=exp(-max(q.y,0.)*.16); st+=vis*hgt*t*(.7+.6*G(q.xz*.05+uTime*.004)); } st/=float(M)*.5;
 float mu=max(dot(dir,uSun),0.); vec3 warm=mix(WARM,vec3(.34,.46,.64),smoothstep(.1,.65,uDecay)); vec3 cool=mix(COOL,vec3(.055,.078,.11),uDecay);
 vec3 skc=mix(cool*1.6,warm*1.1,pow(mu,2.)*.8+.35*smoothstep(.35,-.1,dir.y)); a=mix(a,skc*1.35*(1.-.97*uInd),sky);
 float fog=(1.-exp(-max(z-5.,0.)/26.))*(1.-uInd); vec3 fc=mix(cool,warm*.62,.25+.55*pow(mu,3.)); a=mix(a,fc,fog*.92);
 a+=warm*st*(.22+.8*pow(mu,3.))*(1.-exp(-L/15.))*(1.-uInd)*mix(1.,.8,uDecay);
 // glow from bright things
 vec3 bl=vec3(0.); for(int i=2;i<7;i++) bl+=max(textureLod(c0,p,float(i)).rgb-.55,0.)*.2; a+=bl*.55;
 vec3 c=aces(a*EXPO); float vg=1.-.55*pow(length((p-.5)*vec2(1.,.9))*1.25,2.4); c*=vg;
 c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,GRADE); c+=mix(vec3(-.012,.004,.022),vec3(.018,.006,-.016),smoothstep(.1,.8,l)); 
 c+=(texture(uNoise,gl_FragCoord.xy/256.+fract(uTime*.7)).a-.5)*.018; return c; }
`;
const D=(o)=>Object.entries(o).map(([k,v])=>`#define ${k} ${v}\n`).join('');
export const PF_LIT=D({MM:PH_?10:20,NA:PH_?7:12,PAGE0:'vec3(.86,.77,.61)',PAGE1:'vec3(.97,.90,.75)',EXPO:'1.10',GRADE:'1.02',WARM:'vec3(.95,.80,.56)',COOL:'vec3(.13,.21,.215)'})+PH+SC_LIT+TAIL;
export const PF_OIL0=D({MM:16,NA:10,PAGE0:'vec3(.23,.16,.10)',PAGE1:'vec3(.33,.24,.15)',EXPO:'.82',GRADE:'1.18',WARM:'vec3(1.0,.66,.30)',COOL:'vec3(.055,.105,.115)'})+PH+SC_LIT+TAIL;
// second pass for oil: strokes that follow the forms, then ridges of paint
export const PF_OIL=`precision highp float; precision highp sampler2D; varying vec2 v; out vec4 o; uniform sampler2D cc,uNoise,c1; uniform vec2 px,asp; uniform vec4 uRect;
vec3 S(vec2 p){return clamp(texture(cc,p).rgb,0.,1.);} float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
void main(){ float z=texture(c1,clamp((v-uRect.xy)/(uRect.zw-uRect.xy),0.,1.)).a; vec2 q=(v-.5)*asp;
 vec2 e=px*2.5; float gx=lum(S(v+vec2(e.x,0.)))-lum(S(v-vec2(e.x,0.))), gy=lum(S(v+vec2(0.,e.y)))-lum(S(v-vec2(0.,e.y)));
 e*=2.6; gx+=lum(S(v+vec2(e.x,0.)))-lum(S(v-vec2(e.x,0.))); gy+=lum(S(v+vec2(0.,e.y)))-lum(S(v-vec2(0.,e.y)));
 float sw=texture(uNoise,q*.42).g*6.28; vec2 fl=normalize(vec2(cos(sw),sin(sw))*.035+vec2(-gy,gx)); vec2 fn=vec2(-fl.y,fl.x);
 float R=mix(17.,9.,smoothstep(3.,.0,abs(z-3.)-.5))*(1./px.y)/900.;
 vec3 best=vec3(0.); float bw=0.; vec4 M[8]; vec3 Q[8]; for(int k=0;k<8;k++){M[k]=vec4(0.);Q[k]=vec3(0.);}
 for(int k=0;k<8;k++){ float a0=float(k)*.785; for(int i=0;i<3;i++)for(int j=0;j<3;j++){ float a=a0+(float(j)-1.)*.26, r=(float(i)+.4)/2.6*R; vec2 d=(fl*cos(a)*2.1+fn*sin(a)*.75)*r*px; vec3 c=S(v+d); M[k]+=vec4(c,1.); Q[k]+=c*c; } }
 for(int k=0;k<8;k++){ vec3 m=M[k].rgb/9.; vec3 s=abs(Q[k]/9.-m*m); float w=1./(1.+pow(900.*(s.r+s.g+s.b),3.5)); best+=m*w; bw+=w; }
 vec3 c=best/bw;
 vec2 uvs=vec2(dot(q,fl),dot(q,fn)); float r1=texture(uNoise,vec2(uvs.x*.9,uvs.y*9.)+sw*.1).b, r2=texture(uNoise,vec2(uvs.x*.9,(uvs.y+.0016)*9.)+sw*.1).b; float ridge=(r1-r2);
 c*=1.+ridge*2.6; c+=max(ridge,0.)*.5*lum(c); vec2 w2=v/px*.42; float weave=sin(w2.x*3.14)*sin(w2.y*3.14); c*=1.+weave*.018; c=mix(c,c*c*(3.-2.*c),.35); o=vec4(c,1.); }`;
export const PF_PAPER=D({PAGE0:'vec3(.10,.10,.17)',PAGE1:'vec3(.13,.13,.21)'})+PH+`
float LY(float z){ if(uInd>.5) return z>uFar*.98?9.:floor(clamp(z*1.9-1.,0.,8.)); return z>uFar*.98?9.:floor(clamp(log2(max(z,1.)/2.2)*1.75,0.,8.)); }
vec3 ramp(float k){ float t=clamp(k/8.,0.,1.); vec3 a=mix(vec3(.10,.13,.22),vec3(.09,.09,.115),uDecay), b=mix(vec3(.20,.37,.42),vec3(.25,.25,.29),uDecay), c=mix(vec3(.95,.73,.47),vec3(.60,.56,.55),uDecay); return t<.5?mix(a,b,t*2.):mix(b,c,pow(t*2.-1.,1.25)); }
vec3 one(vec2 p,out float zz,out float hh){ vec4 g=texture(c1,p), a=texture(c0,p); float z=g.a,k=LY(z); zz=z; hh=a.a; vec2 q=(p-.5)*asp; float sky=step(8.5,k);
 vec3 c=ramp(k)*(1.+.60*(g.x-.35)*(1.-sky)); float l=dot(a.rgb,vec3(.33)); c*=mix(1.,.55+l*1.0,.5*(1.-sky)); c=mix(c,c*1.7+vec3(.26,.15,.055),g.y*.85*(1.-sky)); c*=1.+uInd*.35;
 if(sky>.5){ float d=length((p-vec2(uSunS.x,.62))*asp); c=mix(vec3(1.,.80,.50),vec3(.96,.67,.38),smoothstep(.10,.45,d)); if(d<.17)c=vec3(1.,.93,.74); c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.62,.60,.62),uDecay*.9); }
 float hero=smoothstep(.3,.7,a.a)*(1.-sky); float red=smoothstep(.12,.3,a.r-max(a.g,a.b)); vec3 hc=mix(a.rgb,vec3(l)*vec3(.95,.95,1.),uDecay*.75*(1.-red)); hc=mix(hc,hc*vec3(1.25,.62,.55),red*.7); hc=floor(hc*7.+.5)/7.; c=mix(c,hc*(.80+.35*g.y),hero*smoothstep(26.,12.,z)); return c; }
vec3 scene(vec2 p){ float z,h; vec3 c=one(p,z,h); float k=LY(z)+(h>.5?-.6:0.); vec2 q=(p-.5)*asp;
 // each sheet throws a soft shadow on the one behind it
 float s=0.; for(int i=1;i<=10;i++){ float t=float(i)/10.; vec2 o2=normalize(vec2(-.55,.8))*t*.026/asp; float j=texture(uNoise,gl_FragCoord.xy/64.).a; o2+=vec2(cos(j*6.28),sin(j*6.28))*.0045*t/asp; float z2=texture(c1,p+o2).a,h2=texture(c0,p+o2).a; float k2=LY(z2)+(h2>.5?-.6:0.); s+=step(.35,k-k2)*step(z2*1.05,z)*(1.-t*.75); }
 c*=1.-min(.62,s*.105);
 // the cut edge of the sheet catches light
 vec2 e=normalize(vec2(-.55,.8))/asp*.0028; float ze=texture(c1,p+e).a, he=texture(c0,p+e).a; float ke=LY(ze)+(he>.5?-.6:0.); c+=step(.35,ke-k)*(.10+.30*c);
 float f1=texture(uNoise,q*2.7+k*.31).r, f2=texture(uNoise,q*2.7+k*.31+.004).r; c*=1.+(f1-.5)*.12+(f1-f2)*.75; c*=1.-.45*pow(length(p-.5)*1.25,2.5); return c; }
`+TAIL;
