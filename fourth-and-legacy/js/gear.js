'use strict';
// ---- Second round of the newer cartoon look: calmer cloth folds, muscles, towels that swing, round dust and turf, and a dressed sideline. Used only when this.fine is on.
Players.FOLD=`
  float hh(float n){return fract(sin(n*127.1)*43758.5);}
  // tapered folds: u runs across them, v from the root (0) to the tip (1)
  float wed(float u,float v,float n){float i=floor(u),f=abs(fract(u)-.5+(hh(i*3.7+n)-.5)*.3),L=mix(.35,1.,hh(i+n)),w=.27*(1.-v/L),e=max(fwidth(u)*.8,.03);return v<0.||v>L||e>.45?0.:(1.-smoothstep(w-e,w+e,f));}
  float g1(float x,float s){x/=s;return exp(-x*x);}
`;
// painted shade for jersey, pants, arms and face; goes at the end of the colour block
Players.PAINT=`{float sd=num+vA.y*31.;
  if(k==0&&!ref){float an=atan(vR.x,vR.z+.01);float f1=wed(an*3.6+vR.y*(sx*3.)+sd,(vR.y-.030)/.15,sd);vec2 q=vec2(ax-.215,vR.y-.375);float f2=wed(atan(q.y,-q.x)*2.1+sd,(length(q)-.02)/.13,sd+7.)*step(q.x,.02);shade*=1.-.26*max(f1,f2*.6);}
  else if(k==1&&!ref&&vR.y<-.02){vec2 q=vec2(lo+.075,lt-.02);float f1=wed(atan(q.y,q.x)*2.6+sd,(length(q)-.04)/.13,sd)*step(.35,abs(vRn.z));float a=atan(lp.z,lo);float f2=wed(a*2.6+sd,(.462-lt)/.055,sd+3.);float f3=wed(a*2.2+sd*.7,(lt-.33)/.05,sd+5.)*step(vRn.z,-.1);shade*=1.-.20*max(max(f1*.8,f2),f3);}
  else if(k==2&&!ref){float sp=mod(num,4.);if(sp<1.5&&lt<.515){c=skn;gRough=.42;shade*=1.-.25*bnd(lt,.505,.515);}else if(yk[int(vA.y+.5)]>.5||sp>2.5){vec3 s2=C(5);if(dot(s2-C(6),s2-C(6))<.05)s2=C(2);if(dot(s2-C(6),s2-C(6))<.05)s2=vec3(.93);c=mix(c,s2,max(bnd(lt,.555,.578),bnd(lt,.598,.621)));}
    if(vRn.z<-.1)shade*=1.-.13*g1(lo,.012)*smoothstep(.5,.56,lt)*smoothstep(.72,.62,lt);}
  else if(k==4&&!ref){float py=vR.y-.395,pz=vR.z+.036,a=atan(py,pz);
    float gv=g1(a-1.45-(ax-.42)*2.,.16)*smoothstep(.36,.385,ax)*smoothstep(.475,.44,ax);float dl=g1(ax-.352-.012*cos(a),.0065)*smoothstep(.0,.6,abs(cos(a)));
    float el=g1(ax-.497,.007)*smoothstep(.1,.8,cos(a));float fa=g1(a-1.0-(ax-.52)*5.,.15)*smoothstep(.515,.54,ax)*smoothstep(.67,.60,ax);
    float lk=g1(ax-.405,.032)*smoothstep(.1,.9,cos(a))+g1(ax-.558,.034)*smoothstep(.1,.9,sin(a)+.2)*.8;shade*=(1.-.42*max(max(gv,dl*.9),max(el,fa*.9)))*(1.+.30*lk);}
  else if(k==8){c*=1.45;shade=mix(shade,1.,.35);}
}`;
// arms swell at the muscles and narrow at the elbow and wrist, so their outline stops being a tube
Players.MUSCLE=`if(kd==4.){float ax=abs(position.x),zf=normal.z;float b=.018*exp(-pow((ax-.412)/.044,2.))*(.7+.5*zf)+.011*exp(-pow((ax-.572)/.045,2.))-.010*exp(-pow((ax-.497)/.022,2.))-.009*exp(-pow((ax-.685)/.04,2.))*step(ax,.735);ps+=normal*b;}`;
Players.foldFine=function(){const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),r=gRnd(41),H=new Float32Array(N*N);
  for(let i=0;i<20;i++){const x=r()*N,y=r()*N,a=.9+(r()-.5)*1.5,l=50+r()*70,w=7+r()*8,h=.5+r()*.5,cv=(r()-.5)*.012,ca=Math.cos(a),sa=Math.sin(a);for(let j=-l|0;j<l*2;j++)for(let k=-l|0;k<l*2;k++){const u=(k-l/2)*ca+(j-l/2)*sa,v=-(k-l/2)*sa+(j-l/2)*ca+cv*u*u,t=1-Math.abs(u)/(l*.62);if(t<=0)continue;const e=v/(w*(.4+.6*t));if(e*e>7)continue;H[((y+j|0)%N+N)%N*N+((x+k|0)%N+N)%N]+=h*t*Math.exp(-e*e)}}
  const d=g.createImageData(N,N),h=(a,b)=>H[((b+N)%N)*N+(a+N)%N];for(let y=0,o=0;y<N;y++)for(let x=0;x<N;x++,o+=4){const f=v=>128+127*Math.max(-1,Math.min(1,v*5));d.data.set([f(h(x-2,y)-h(x+2,y)),f(h(x,y-2)-h(x,y+2)),0,255],o)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
// ---- called for each player as it is posed: feet that dig in, and the towel
Players.prototype.gear=function(p){const X=this.X,dt=this.dt||0;
  if(p.fy&&dt&&this.foot)for(let s=0;s<2;s++){const i=s?51:42,y=X[i+1];if(y<.085&&p.fy[s]>=.085&&p.spd>3.4)this.foot(X[i],X[i+2],p);p.fy[s]=y}else if(p.fy===undefined)p.fy=[1,1];
  const T=this.tw;if(!T||!p.tow||T.n>=MAXP)return;const sc=p.scale||1,s=p.tow<0?-1:1,o=Players.rot(this.G,0,[s*.080,.01,-.160]),d0=Players.rot(this.G,0,[s*.35,0,-1]),dl=Math.hypot(d0[0],d0[2])||1,d=[d0[0]/dl,0,d0[2]/dl],A=[X[0]+o[0]*sc,X[1]+o[1]*sc,X[2]+o[2]*sc],L=.33*sc;let t=p.tt;
  if(!t||Math.hypot(t[0]-A[0],t[2]-A[2])>1.4)t=p.tt=[A[0],A[1]-L,A[2],0,0,0];
  // a light weight on a string: gravity, drag against the air, and the hip pushing it out
  for(let k=dt>0?2:0;k--;){const h=Math.min(dt,.04)/2;for(let j=0;j<3;j++){t[j+3]+=((j==1?-17:0)-t[j+3]*1.45)*h;t[j]+=t[j+3]*h}
   let x=t[0]-A[0],y=t[1]-A[1],z=t[2]-A[2];const od=x*d[0]+y*d[1]+z*d[2],m=.07*sc;if(od<m){x+=d[0]*(m-od);y+=d[1]*(m-od);z+=d[2]*(m-od)}const l=Math.hypot(x,y,z)||1,f=L/l,n=[A[0]+x*f,Math.max(.03,A[1]+y*f),A[2]+z*f];for(let j=0;j<3;j++){t[j+3]+=(n[j]-t[j])/h*.9;t[j]=n[j]}
   const v=Math.hypot(t[3],t[4],t[5]);if(v>12)for(let j=3;j<6;j++)t[j]*=12/v}
  const S=Players.rot(this.G,0,[-1,0,s*.35*-1]),i=T.n++*4;T.a.array.set([A[0],A[1],A[2],p.num],i);T.b.array.set([t[0],t[1],t[2],(p.spd||0)],i);T.c.array.set([S[0],S[1],S[2],sc],i)};
Object.assign(View.prototype,{
 towels(P){const g=new THREE.InstancedBufferGeometry(),pos=[],ix=[];for(let j=0;j<=6;j++)for(let i=0;i<=2;i++){pos.push(i/2-.5,j/6,0);if(j<6&&i<2){const k=j*3+i;ix.push(k,k+3,k+1,k+1,k+3,k+4)}}g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);const at=()=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(MAXP*4),4);a.setUsage(THREE.DynamicDrawUsage);return a};const T=P.tw={n:0,a:at(),b:at(),c:at()};g.setAttribute('a',T.a);g.setAttribute('b',T.b);g.setAttribute('c',T.c);g.instanceCount=0;
  const m=new THREE.ShaderMaterial({side:2,uniforms:{t:{value:0},sk:{value:this.sk=new V3(1,1,1)},kT:P.U.kT,sT:P.U.sT},vertexShader:`attribute vec4 a;attribute vec4 b;attribute vec4 c;uniform float t;varying vec2 u;varying float r;void main(){u=position.xy;float v=position.y;vec3 d=b.xyz-a.xyz;float L=length(d);vec3 bow=vec3(0.,L*.30,0.)*(1.-abs(d.y)/L);vec3 n=normalize(cross(c.xyz,d)+1e-4);float w=mix(.075,.135,smoothstep(0.,.35,v))*c.w;r=sin(v*6.5-t*(7.+b.w)+a.w)*v*(.25+min(b.w,8.)*.10)+position.x*sin(v*4.+a.w)*.5;
    vec3 p=a.xyz+d*v+bow*v*(1.-v)*4.*.6+c.xyz*w*position.x+n*r*.030;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec2 u;varying float r;uniform vec3 kT;uniform vec3 sT;uniform vec3 sk;void main(){vec2 e=vec2(.5-abs(u.x),min(u.y,1.-u.y)*2.2),w=fwidth(u)*1.3+.02;float k=min(smoothstep(w.x*.5,w.x,e.x),smoothstep(w.y,w.y*2.,e.y));vec3 c=vec3(.86,.87,.88)*mix(mix(sT,vec3(1.),.25),kT,smoothstep(-.10,.06,r+.12));gl_FragColor=vec4(${this.real?'c*(.55+.35*smoothstep(-.7,.8,r))*(.88+.12*step(.08,min(e.x,e.y)))*sk':'mix(vec3(.004,.005,.008),c,k)'},1.);
    #include <colorspace_fragment>
   }`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;T.m=o;this.S.add(o)},
 // ---- round cartoon dust, lumps of turf, sparks and confetti, all in one draw
 partsFine(){const n=240,g=new THREE.BufferGeometry();this.pa=Array.from({length:n},()=>({l:0,x:0,y:-9,z:0,vx:0,vy:0,vz:0,k:0,L:1,s:.1}));this.pp=new Float32Array(n*3).fill(-9);this.pc=new Float32Array(n*3);this.pk=new Float32Array(n*4);g.setAttribute('position',new THREE.BufferAttribute(this.pp,3));g.setAttribute('color',new THREE.BufferAttribute(this.pc,3));g.setAttribute('k',new THREE.BufferAttribute(this.pk,4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{H:{value:400},kT:this.gU.uK},vertexShader:`attribute vec3 color;attribute vec4 k;varying vec3 c;varying vec4 q;uniform float H;void main(){c=color;q=k;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float u=1.-k.y;float s=k.x*(k.z<.5?.45+.85*sqrt(u):k.z>1.5&&k.z<2.5?.25+.75*k.y:1.);gl_PointSize=min(180.,s*H*projectionMatrix[1][1]/max(.5,-m.z));if(k.y<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
   fragmentShader:`varying vec3 c;varying vec4 q;uniform vec3 kT;float cr(vec2 p,vec2 o,float r){return r-length(p-o);}void main(){vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;float a=q.w,w;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;vec3 o=c;float al=1.;
    if(q.z<.5)${this.real?View.DUST:`{w=fwidth(p.x)*1.2;float u=1.-q.y,h=u*u*.26;float d=max(max(cr(p,vec2(0.,.05),.62),cr(p,vec2(-.42,-.12),.44)),max(cr(p,vec2(.44,-.08),.42),cr(p,vec2(.10,.42),.40)));float bite=max(cr(p,vec2(.3,-.35),h),cr(p,vec2(-.35,.25),h*.9));d=min(d,-bite);al=smoothstep(0.,w,d);vec2 r=gl_PointCoord*2.-1.;o*=mix(.70,1.,smoothstep(-.12,.02,-r.y-r.x*.3+.12));o=mix(o*.66,o,smoothstep(w*.8,w*2.+.05,d));al*=.62*smoothstep(0.,.45,q.y);}`}
    else if(q.z<1.5){w=fwidth(p.x)*1.5;float d=.86-max(abs(p.x)*1.25+abs(p.y)*.35,abs(p.y)*1.1+abs(p.x)*.25);al=smoothstep(0.,w,d);o*=mix(.55,1.1,step(0.,p.y+p.x*.3));${this.real?'o*=.8;':'o=mix(o*.25,o,smoothstep(.08,.08+w,d));'}}
    else if(q.z<2.5){float d=1.-length(p);al=smoothstep(0.,.25,d)*smoothstep(0.,.3,q.y);o=mix(o,vec3(1.),smoothstep(.45,.85,d)*.8);}
    else{float s=abs(cos(q.w*1.7))*.8+.12;al=step(abs(p.x),.8)*step(abs(p.y),.55*s);o*=.65+.45*s;}
    if(al<.02)discard;gl_FragColor=vec4(o*mix(vec3(1.),kT,.6),al);
    #include <colorspace_fragment>
   }`});this.pts=new THREE.Points(g,m);this.pts.frustumCulled=false;this.pts.renderOrder=4;this.S.add(this.pts);this.pi=0},
 bit(x,y,z,vx,vy,vz,l,s,k,c,g){const i=this.pi=(this.pi+1)%this.pa.length,p=this.pa[i];p.l=p.L=l;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.s=s;p.k=k;p.g=g;p.a=rnd()*6.3;p.w=(rnd()-.5)*(k==0?1.2:14);const C=(this.cc||(this.cc=new THREE.Color())).set(c);this.pc[i*3]=C.r;this.pc[i*3+1]=C.g;this.pc[i*3+2]=C.b;this.pts.geometry.attributes.color.needsUpdate=true},
 dust(x,z,n,s,sp,c='#cfc9a2'){for(let i=0;i<n;i++){const a=rnd()*6.3,r=sp*(.4+rnd()*.6);this.bit(x+Math.cos(a)*.15,.10+rnd()*.12,z+Math.sin(a)*.15,Math.cos(a)*r,.25+rnd()*.6,Math.sin(a)*r,.38+rnd()*.32,s*(.7+rnd()*.6),0,c,.4)}},
 clods(x,z,n,sp,up,vx=0,vz=0){if(this.real)n=n*2+1;const C=['#2f6a22','#3f7d2a','#24521c','#5a4426'];for(let i=0;i<n;i++)this.bit(x,.05,z,vx+(rnd()-.5)*sp,up*(.45+rnd()*.7),vz+(rnd()-.5)*sp,.5+rnd()*.35,(.055+rnd()*.06)*(this.real?.55:1),1,C[rnd()*4|0],10)},
 puffFine(x,y,z,n,cols,sp,up,life){if(typeof cols[0]=='number'){this.clods(x,z,Math.min(26,n),sp*1.15,up*1.5);this.dust(x,z,Math.min(9,3+n/4|0),(.42+sp*.05)*(this.real?1.7:1),sp*.45);return}
  if(cols[1]=='#cfe6ff'){if(rnd()<.4)this.dust(x,z,1,.18,.35,'#d3dcb4');return}
  for(let i=0;i<n;i++)this.bit(x,y,z,(rnd()-.5)*sp,rnd()*up,(rnd()-.5)*sp,life*(.6+rnd()*.8),life>2?.15:.13+rnd()*.09,life>2?3:2,pickR(cols),life>2?1.4:8)},
 partStep(dt){let on=false;const K=this.pk;this.pa.forEach((p,i)=>{if(p.l>0){on=true;p.l-=dt;p.vy-=p.g*dt;if(p.k==0){const f=Math.exp(-dt*4.5);p.vx*=f;p.vz*=f}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=p.w*dt;if(p.y<.03){p.y=.03;if(p.k==1){p.vy=Math.abs(p.vy)*.3;p.vx*=.5;p.vz*=.5;p.w*=.4}}if(p.l<=0)p.y=-9;this.pp[i*3]=p.x;this.pp[i*3+1]=p.y;this.pp[i*3+2]=p.z;K[i*4]=p.s;K[i*4+1]=Math.max(0,p.l/p.L);K[i*4+2]=p.k;K[i*4+3]=p.a}});if(on||this.pon){const A=this.pts.geometry.attributes;A.position.needsUpdate=A.k.needsUpdate=true}this.pon=on;this.pts.visible=on;const r=this.R.getDrawingBufferSize(this.v2||(this.v2=new THREE.Vector2()));this.pts.material.uniforms.H.value=r.y/2;this.pl.tw.m.material.uniforms.t.value=this.t},
 // one shoe coming down at speed
 step(x,z,p){const[cx,cz]=[this.cam.position.x-x,this.cam.position.z-z];if(cx*cx+cz*cz>900||this.hero)return;const h=p.spd>6.2||Math.abs(p.roll)>.13;if(rnd()<(h?.75:.3))this.clods(x,z,h?2:1,1.1,h?1.9:1.2,-(p.vx||0)*.12,-(p.vz||0)*.12);if(h&&rnd()<(Math.abs(p.roll)>.13?.8:.3))this.dust(x,z,1,.24,.3)},
 // ---- the sideline: benches, water tables, equipment trunks, and the down and distance markers
 sideline(){const G=[],C=new THREE.Color(),box=(w,h,d,x,y,z,c,ry=0,r)=>{const g=(r?new THREE.CylinderGeometry(r,r*1.0,h,10):new THREE.BoxGeometry(w,h,d)).toNonIndexed();if(ry)g.rotateY(ry);g.translate(x,y,z);C.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');G.push(g)};
  for(const s of[-1,1]){const x=s*28.75;for(const z of[-11,-4,4,11]){box(.42,.07,4.6,x,.46,z,'#dfe4ea');box(.07,.34,4.6,x+s*.24,.78,z,'#dfe4ea');for(const q of[-1.9,0,1.9])box(.36,.46,.09,x,.23,z+q,'#59616d')}
   for(const z of[-7.6,7.4]){box(.7,.06,1.7,x-s*.2,.78,z,'#f3f5f7');for(const q of[-.7,.7])box(.6,.76,.06,x-s*.2,.39,z+q,'#7a828e');for(const q of[-.45,.15]){box(0,.46,0,x-s*.2,1.04,z+q,'#2f7fd0',0,.17);box(0,.08,0,x-s*.2,1.31,z+q,'#f3f5f7',0,.18)}for(let i=0;i<6;i++)box(0,.12,0,x-s*(.02+.13*(i%2)),.87,z+.45+(i>>1)*.13,'#e9f3ee',0,.04)}
   for(const[z,ry]of[[-14.6,.2],[.2,-.15],[14.4,.1]]){box(.62,.6,1.05,x+s*.1,.32,z,'#2b3340',ry);box(.64,.05,1.07,x+s*.1,.46,z,'#aeb7c2',ry)}}
  const P=[],N=[],K=[];for(const g of G){P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);K.push(...g.attributes.color.array)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));
  const cel=new THREE.ShaderMaterial({uniforms:{kT:this.gU.uK,sT:this.gU.uS},vertexColors:true,vertexShader:'varying vec3 n;varying vec3 c;void main(){n=normal;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 n;varying vec3 c;uniform vec3 kT;uniform vec3 sT;void main(){float l=dot(normalize(n),normalize(vec3(.35,1.,.5)));gl_FragColor=vec4(c*.82*mix(sT,kT,smoothstep(.25,.42,l)),1.);
    #include <colorspace_fragment>
   }`});this.S.add(new THREE.Mesh(g,cel));
  // two chain poles and the down box, on the side the camera sees best
  const mk=(txt)=>{const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const o=new THREE.Group(),pole=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.9,6),new THREE.MeshBasicMaterial({color:0xe07a1c})),hd=new THREE.Mesh(new THREE.BoxGeometry(txt?.12:.40,.42,txt?.40:.40),new THREE.MeshBasicMaterial({map:t}));pole.position.y=.95;hd.position.y=2.0;o.add(pole,hd);const draw=s=>{if(o.s==s)return;o.s=s;x.fillStyle='#e8842a';x.fillRect(0,0,64,64);x.lineWidth=7;x.strokeStyle='#14161c';x.strokeRect(0,0,64,64);x.fillStyle='#14161c';x.font='700 54px "Saira Extra Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s,32,36);t.needsUpdate=true};draw('');o.draw=draw;this.S.add(o);return o};this.chn=[mk(),mk(),mk()]},
 chains(g){const[a,b,d]=this.chn;const show=!g.kick&&!this.hero;for(const o of this.chn)o.visible=show;if(!show)return;const x=-27.35*YD,z=y=>W2(0,y)[1];d.position.set(x,0,z(g.los));d.draw(String(g.dn||(this.g&&this.g.G&&this.g.G.dn)||1));a.position.set(x-.35,0,z(g.fd-10));b.position.set(x-.35,0,z(g.fd));a.visible=b.visible=g.fd<100&&g.fd>0}
});
