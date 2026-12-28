// The toys: joined parts, moved in code. Each rig has root (feet on the ground, facing +z) and tick(dt,state).
import {T,G,toy,toyMat,tint,merge,place,damp,cl,mix,ss,sin,cos,PI,abs,max,min,hypot,pow,angd} from './kit.js';
import {conv} from './plants.js';
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group;g.position.set(x,y,z);p?.add(g);return g};
const on=(p,n)=>{const m=toy(n);p.add(m);return m};
// cartoon eyes: ball, pupil that looks around, lid that blinks
let eyeG;
export function eye(p,x,y,z,r,lid,yaw=0,sq=1.22,pupil=.56){
  eyeG||={ball:conv(tint(new T.SphereGeometry(1,24,18),0xfffdf6,.12)),lid:h=>conv(tint(new T.SphereGeometry(1.07,24,10,0,2*PI,0,PI/2),h,.35)),
    pup:conv(merge([conv(tint(place(new T.SphereGeometry(1.035,20,10,0,2*PI,0,.56),0,0,0,0,PI/2),0x1a1210,.08)),conv(tint(place(new T.SphereGeometry(1.06,10,6,0,2*PI,0,.15),0,0,0,.3,PI/2-.32),0xffffff,.2))]))};
  const e=grp(p,x,y,z);e.rotation.y=yaw;e.scale.set(r,r*sq,r*.72);const b=new T.Mesh(eyeG.ball,toyMat);b.receiveShadow=true;const u=new T.Mesh(eyeG.pup,toyMat),l=new T.Mesh(eyeG.lid(lid),toyMat);l.castShadow=false;u.scale.setScalar(1);if(pupil!==.56){u.scale.set(pupil/.56,pupil/.56,1)}e.add(b,u,l);e.u=u;e.l=l;return e}
class Face{constructor(){this.eyes=[];this.t=2;this.b=0;this.lx=0;this.ly=0;this.tx=0;this.ty=0;this.shut=0;this.half=0;this.lt=1}
  tick(dt,look){this.t-=dt;if(this.t<0){this.b=1;this.t=1.6+Math.random()*3.4}this.b=max(0,this.b-dt*6.5);this.lt-=dt;if(this.lt<0){this.lt=.7+Math.random()*2.2;this.tx=(Math.random()-.5)*.7;this.ty=(Math.random()-.5)*.35}
    const k=look||[this.tx,this.ty];this.lx=damp(this.lx,cl(k[0],-.55,.55),14,dt);this.ly=damp(this.ly,cl(k[1],-.4,.4),14,dt);const c=max(this.shut,sin(this.b*PI),this.half);
    for(const e of this.eyes){e.u.rotation.set(-this.ly,this.lx,0);e.l.rotation.x=mix(-1.25,PI/2*.98,c)}}}
const arm=(b,x,y,s,up,lo,el)=>{const a=grp(b,x*s,y,0);on(a,up);const f=lo?grp(a,0,el,0):null;if(f)on(f,lo);return{a,f,s}};
export function tully(){
  const root=grp(),lean=grp(root),body=grp(lean,0,.48,0);on(body,'tu_body');const head=grp(body,0,.49,0);on(head,'tu_head');const face=new Face;for(const s of[-1,1])face.eyes.push(eye(head,s*.125,.36,.262,.098,0xe9b088,s*.2));
  const brow=[-1,1].map(s=>{const m=new T.Mesh(conv(tint(place(new T.CapsuleGeometry(.018,.1,4,8),0,0,0,0,0,PI/2),0x5f2f14,.6)),toyMat);m.position.set(s*.135,.515,.292);m.rotation.y=s*.35;head.add(m);return m});
  const key=grp(body,0,.24,-.31);on(key,'tu_key');const A=[-1,1].map(s=>arm(body,.325,.4,s,'tu_arm','tu_fore',-.21)),L=[-1,1].map(s=>{const t=grp(body,.135*s,0,0);on(t,'tu_thigh');const k=grp(t,0,-.17,0);on(k,'tu_shin');return{t,k,s}});
  const hold=grp(body,0,.62,.28),back=grp(body,0,.3,-.42);
  const r={root,body,head,key,face,hold,back,lean,A,L,ph:0,act:0,at:'',flop:0,sp:0,ex:0};
  // s: speed (units/s), air, act 'dig'|'plant'|'water'|'pull'|'wave'|'bop', carry, flop 0..1, drive, tired, wind
  r.tick=(dt,s)=>{
    const v=s.speed||0,run=ss(4,8,v),w=cl(v/3);r.ph+=v*dt*mix(2.5,1.75,run);const p=r.ph,t=r.tm=(r.tm||0)+dt;r.sp=damp(r.sp,w,12,dt);const m=r.sp;
    r.flop=damp(r.flop,s.flop?1:0,s.flop?9:7,dt);const f=r.flop;if(s.act&&s.act!==r.at)r.act=1;r.at=s.act||'';const ac=r.acT=s.actT||0;
    const idle=1-m,br=sin(t*2.2)*.012*idle,am=mix(.55,1.05,run)*m,sw=sin(p*1);
    // toy walk: stiff waddle side to side when slow, bouncy when running
    lean.rotation.set(mix(0,.22,run)*m+(s.air?-.12:0),0,sin(p)*mix(.10,.05,run)*m);let by=.48+abs(cos(p))*mix(.035,.1,run)*m+br;
    body.rotation.set(0,sin(p)*.12*m,0);let hx=-.05*m+sin(t*1.1)*.03*idle,hy=sin(t*.6)*.12*idle,hz=-lean.rotation.z*.6;
    const R=[[0,0],[0,0]],E=[.25,.25],Z=[.12,.12];for(let i=0;i<2;i++){const q=i?1:-1;R[i]=q*sw*am*.95;E[i]=mix(.2,1.25,run*m)+.15*idle;Z[i]=.13+.1*run}
    const Lx=[],Kx=[];for(let i=0;i<2;i++){const q=i?-1:1,u=sin(p)*q;Lx[i]=-u*am*.95;Kx[i]=max(0,cos(p)*q)*mix(.55,1.35,run)*m+.05}
    if(s.air){Lx[0]=-.7;Kx[0]=1;Lx[1]=.35;Kx[1]=.5;R[0]=-2.3;R[1]=-2.1;Z[0]=Z[1]=.5;E[0]=E[1]=.3}
    if(s.carry){R[0]=R[1]=-2.65;Z[0]=Z[1]=.12;E[0]=E[1]=.35}
    if(s.drive){Lx[0]=Lx[1]=-1.45;Kx[0]=Kx[1]=1.1;R[0]=R[1]=-1.05;E[0]=E[1]=.35;Z[0]=Z[1]=-.12;by=.48+sin(t*31)*.008;hy=-(s.steer||0)*.4;lean.rotation.set(0,0,(s.steer||0)*.08)}
    if(s.act){const u=s.actT,hit=pow(sin(min(1,u*1.1)*PI),1);
      if(s.act=='dig'){const c=u<.45?ss(0,.45,u):1-ss(.45,.62,u);R[0]=R[1]=mix(-.75,-2.7,c);E[0]=E[1]=mix(.2,.9,c);Z[0]=Z[1]=-.18;lean.rotation.x=mix(.55,-.18,c);by-=.05*(1-c)}
      if(s.act=='plant'||s.act=='feed'){const c=sin(u*PI);lean.rotation.x=.65*c;R[1]=-1.2*c;E[1]=.3;by-=.1*c;Lx[0]=-.6*c;Kx[0]=.9*c;Kx[1]=.5*c;hx=.2*c}
      if(s.act=='water'){const c=sin(min(1,u*1.3)*PI);R[0]=R[1]=-1.25;E[0]=E[1]=.25;Z[0]=Z[1]=-.2;lean.rotation.x=.12+.18*c;hx=.15}
      if(s.act=='pull'){const c=ss(0,.75,u),o=ss(.78,.95,u);R[0]=R[1]=mix(mix(-.7,-1.0,c),-2.7,o);E[0]=E[1]=.15;Z[0]=Z[1]=-.2;lean.rotation.x=mix(.5,-.4,c)*(1-o*.6);lean.rotation.z=sin(u*46)*.05*(1-o);by-=.08*(1-o);Lx[0]=-.35;Kx[0]=.4;Lx[1]=.35;Kx[1]=.15}
      if(s.act=='wave'){R[1]=-2.7+sin(u*22)*.25;Z[1]=.35;hz=.1}
      if(s.act=='bop'){const c=u<.35?ss(0,.35,u):1-ss(.35,.5,u);R[1]=mix(-1.2,-2.8,c);lean.rotation.x=mix(.35,-.1,c)}
      if(s.act=='cheer'){R[0]=R[1]=-2.8+sin(u*30)*.2;Z[0]=Z[1]=.4;by+=abs(sin(u*12))*.12}
      if(s.act=='wind'){hy=sin(u*40)*.06;by+=sin(u*40)*.01}}
    // play dead: topple backwards, limbs splayed like a dropped toy
    if(f>.01){lean.rotation.x=mix(lean.rotation.x,-PI/2+.06,f);by=mix(by,.3,f)+sin(f*PI)*.18;R[0]=mix(R[0],-.5,f);R[1]=mix(R[1],-1.9,f);Z[0]=mix(Z[0],.9,f);Z[1]=mix(Z[1],.75,f);E[0]=mix(E[0],.1,f);E[1]=mix(E[1],.2,f);Lx[0]=mix(Lx[0],-.15,f);Lx[1]=mix(Lx[1],-.45,f);Kx[0]=mix(Kx[0],.1,f);Kx[1]=mix(Kx[1],.6,f);hx=mix(hx,.1,f);hy=mix(hy,.35,f);hz=mix(hz,.12,f);lean.position.z=.35*f}else lean.position.z=0;
    body.position.y=by;head.rotation.set(hx,hy,hz);
    A.forEach((q,i)=>{q.a.rotation.set(R[i],0,q.s*Z[i]);q.f.rotation.x=-E[i]});L.forEach((q,i)=>{q.t.rotation.set(Lx[i],0,q.s*.03+(f*.22*q.s));q.k.rotation.x=Kx[i]});
    key.rotation.z-=dt*(s.act=='wind'?-14:s.flop?0:mix(.7,5.5,m)*(s.tired?.35:1));
    face.shut=0;face.half=s.tired&&!s.flop?.42:0;face.tick(dt,s.flop?[0,0]:s.look);if(s.flop){face.t=1;face.b=0;for(const e of face.eyes){e.u.rotation.set(0,0,0);e.l.rotation.x=-1.25}}
    const bw=s.act=='pull'||s.act=='dig'?-.1:s.act=='cheer'?.03:s.tired?-.01:0;brow.forEach((b,i)=>{b.position.y=damp(b.position.y,.515+(bw>0?.03:0),10,dt);b.rotation.z=(i?1:-1)*(bw<0?.35:s.tired?-.25:-.08)});
  };
  return r;
}
export function calico(){const root=grp(),b=grp(root,0,.58,0);on(b,'ca_body');const h=grp(b,0,.55,0);on(h,'ca_head');const face=new Face;for(const s of[-1,1])face.eyes.push(eye(h,s*.14,.4,.262,.088,0xeec9a6,s*.2,1.2));
  const A=[-1,1].map(s=>{const a=grp(b,.17*s,.45,0);on(a,'ca_arm');return a}),L=[-1,1].map(s=>{const a=grp(b,.12*s,-.1,0);on(a,'ca_leg');return a});const r={root,head:h,face,f:0,t:Math.random()*9};
  r.tick=(dt,s)=>{r.t+=dt;const t=r.t,k=r.f=damp(r.f,s.flop?1:0,7,dt),tk=s.talk?1:0;b.position.y=mix(.58+sin(t*2)*.012,.3,k);b.rotation.set(-1.45*k,0,sin(t*1.3)*.03*(1-k));h.rotation.set(sin(t*1.7)*.05+tk*sin(t*9)*.05,sin(t*.7)*.15*(1-k),sin(t*1.1)*.05+k*.4);A[0].rotation.set(-.2-tk*(.6+.5*sin(t*6)),0,-.35-k*.8);A[1].rotation.set(-.2-tk*(.8+.5*cos(t*5)),0,.35+k*.9);L[0].rotation.set(k*-.3,0,-.05-k*.3);L[1].rotation.set(k*-.1,0,.05+k*.25);face.tick(dt,s.flop?[0,0]:s.look)};return r}
export function dozer(){const root=grp(),b=grp(root);on(b,'dz_body');const h=grp(b,0,.86,.55);on(h,'dz_head');const face=new Face;for(const s of[-1,1])face.eyes.push(eye(h,s*.225,.15,.52,.085,0x4f9a40,s*.75,1.15));const L=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([x,z])=>{const a=grp(root,.27*x,.49,z>0?.38:-.42);on(a,'dz_leg');return a});const r={root,head:h,face,f:0,t:0};
  root.scale.setScalar(1.5);r.tick=(dt,s)=>{r.t+=dt;const t=r.t,k=r.f=damp(r.f,s.flop?1:0,7,dt),tk=s.talk?1:0;root.rotation.z=k*1.45;b.position.y=sin(t*1.8)*.012*(1-k);h.rotation.set(-.08+sin(t*1.2)*.05+tk*sin(t*8)*.09,sin(t*.5)*.25*(1-k),tk*sin(t*4)*.05);const v=s.speed||0;r.p=(r.p||0)+v*dt*1.7;L.forEach((l,i)=>l.rotation.x=sin(r.p+(i==0||i==3?0:PI))*.5*cl(v));face.tick(dt,s.flop?[0,0]:s.look)};return r}
export function duchess(){const root=grp(),b=grp(root);on(b,'du_body');const h=grp(b,0,.86,.3);on(h,'du_head');const face=new Face;for(const s of[-1,1])face.eyes.push(eye(h,s*.17,.47,.33,.085,0xc58bd6,s*.4,1.25));const r={root,head:h,face,f:0,t:0};root.scale.setScalar(1.9);
  r.tick=(dt,s)=>{r.t+=dt;const t=r.t,k=r.f=damp(r.f,s.flop?1:0,5,dt);b.position.y=-.14+sin(t*1.3)*.05;b.rotation.set(sin(t*1.1)*.04,0,sin(t*.9)*.05+k*.5);h.rotation.set(-.06+(s.talk?sin(t*8)*.08:0),sin(t*.4)*.3*(1-k),0);face.half=s.flop?0:.32;face.tick(dt,s.flop?[0,0]:s.look)};return r}
export function gus(){const root=grp();on(root,'gus');const face=new Face;for(const s of[-1,1])face.eyes.push(eye(root,s*.16,1.66,.4,.085,0xd9a27f,s*.25,1.1));const r={root,head:root,face,t:0};r.tick=(dt,s)=>{r.t+=dt;face.half=.25;face.tick(dt,s.flop?[0,0]:s.look);root.position.y=(root.userData.y||0)+(s.talk?abs(sin(r.t*9))*.03:0)};return r}
export function pip(){const root=grp(),b=grp(root);on(b,'pi_body');const h=grp(b,0,.55,.02);on(h,'pi_head');const face=new Face;const A=[-1,1].map(s=>{const a=grp(b,.24*s,.42,.06);on(a,'pi_arm');return a});const r={root,head:h,face,f:0,t:4};root.scale.setScalar(1.12);
  r.tick=(dt,s)=>{r.t+=dt;const t=r.t,k=r.f=damp(r.f,s.flop?1:0,8,dt);b.rotation.set(-1.35*k,0,sin(t*1.6)*.04*(1-k));b.position.y=.16*k+abs(sin(t*3))*.01;h.rotation.set((s.talk?sin(t*9)*.07:0)+.05*sin(t*2.3),sin(t*.8)*.22*(1-k),sin(t*1.3)*.07);A[0].rotation.set(-.6+sin(t*2)*.1,0,.35-k*1.5);A[1].rotation.set(-.6+cos(t*2.1)*.1,0,-.35+k*1.5)};return r}
export function tractor(){const root=grp(),b=grp(root);on(b,'tr_body');const B=[-1,1].map(s=>{const g=grp(root,.84*s,.78,-.55);on(g,'tr_big');return g}),F=[-1,1].map(s=>{const p=grp(root,.58*s,.44,1.25),g=grp(p);on(g,'tr_small');return{p,g}}),seat=grp(b,0,.62,-.58);
  const w=grp(root,0,0,-2.6),wb=grp(w,0,.62,0);{const L=[[2.0,.12,2.5,0,0,0],[.12,.7,2.5,-1,.35,0],[.12,.7,2.5,1,.35,0],[2.1,.7,.12,0,.35,-1.25],[2.1,.55,.12,0,.28,1.25]].map(([a,c,d,x,y,z],i)=>conv(tint(place(new T.BoxGeometry(a,c,d),x,y,z),i?0x3f7fb5:0xcfa36c,.5)));L.push(conv(tint(place(new T.CylinderGeometry(.05,.05,1.2,8).rotateX(PI/2),0,0,1.7),0xc9ced6,.3,.8)));const m=new T.Mesh(merge(L),toyMat);m.castShadow=m.receiveShadow=true;wb.add(m)}
  const ww=[-1,1].map(s=>{const g=grp(w,1.12*s,.44,-.1);on(g,'tr_small');g.scale.set(.7,1,1);return g});
  const r={root,b,B,F,seat,wagon:w,wb,roll:0};r.tick=(dt,v,st)=>{r.roll+=v*dt;B.forEach(g=>g.rotation.x=r.roll/.78);F.forEach(o=>{o.p.rotation.y=st*.5;o.g.rotation.x=r.roll/.44});ww.forEach(g=>g.rotation.x=r.roll/.44);const t=performance.now()/1e3;b.position.y=sin(t*38)*.006*(abs(v)>.1?2:0);b.rotation.x=damp(b.rotation.x,-cl(r.ac||0,-1,1)*.05,6,dt)};return r}
export function nana(){const root=grp(),hip=grp(root,0,11,0),up=grp(hip),bd=grp(up,0,-3.2,0);on(bd,'na_body');const h=grp(up,0,10.6,.2);on(h,'na_head');h.scale.setScalar(1.08);const A=[-1,1].map(s=>{const a=grp(up,2.65*s,9.2,0);on(a,'na_arm');a.scale.x=s;return a});
  const L=[-1,1].map(s=>{const t=grp(hip,1.35*s,-1.6,0);on(t,'na_leg');const c=grp(root,1.35*s,0,0);on(c,'clog');return{t,c,s}});
  const can=toy('can');can.scale.setScalar(.85);A[1].add(can);can.position.set(.2,-12.6,2.2);can.visible=false;
  const r={root,head:h,ph:0,can,step:0};r.tick=(dt,s)=>{const v=s.speed||0;r.ph+=v*dt*.36;const p=r.ph;let mn=9;L.forEach((l,i)=>{const a=p+(i?PI:0),z=sin(a)*3.1*cl(v/3),y=max(0,cos(a))*1.5*cl(v/3);l.c.position.set(1.35*l.s,y,z);l.c.rotation.x=max(0,cos(a+.9))*.35*cl(v/3);const dy=y+1.5-(11-1.6),dz=z-.7;const len=hypot(dy,dz);l.t.rotation.x=-Math.atan2(dz,-dy);l.t.scale.y=len/7.5;});
    const st=Math.floor(p/PI);if(st!==r.step){r.step=st;s.onStep?.()}
    hip.position.y=11+abs(cos(p))*.35*cl(v/3);r.b=damp(r.b||0,s.bend||0,2.5,dt);up.rotation.x=r.b*.75;hip.position.y-=r.b*1.5;h.rotation.set(.12+r.b*.25+(s.talk?sin(p+performance.now()/130)*.04:0),damp(h.rotation.y,s.turn||0,3,dt),0);
    A[0].rotation.x=-sin(p)*.35*cl(v/3)-(s.pour?.0:0)-r.b*.7;A[1].rotation.x=sin(p)*.35*cl(v/3)-(s.pour?.9:0)-r.b*1.1;can.visible=!!s.can;can.rotation.x=damp(can.rotation.x,s.pour?.95:.1,3,dt)};return r}
export function snail(){const root=grp(),b=grp(root);on(b,'snail_body');const s=grp(root);on(s,'snail_shell');root.scale.setScalar(.85);const r={root,b,s,t:0,hid:0};r.tick=(dt,v,hide)=>{r.t+=dt;r.hid=damp(r.hid,hide?1:0,9,dt);const q=sin(r.t*3)*.06*(v?1:.2);b.scale.set(1-r.hid*.8,1-r.hid*.8,max(.05,(1+q)*(1-r.hid)));s.position.y=.03+r.hid*-.05;s.rotation.x=q*.3};return r}
export function crow(){const root=grp(),b=grp(root);on(b,'crow_body');const w=[-1,1].map(s=>{const g=grp(b,.42*s,1.75,.1);const m=on(g,'crow_wing');if(s<0)g.scale.x=-1;return g});root.scale.setScalar(1.25);const r={root,b,w,t:0};r.tick=(dt,fly,peck)=>{r.t+=dt;const f=fly?sin(r.t*17)*.85:0;w.forEach((g,i)=>{g.rotation.set(fly?0:.5,fly?0:(i?1:-1)*-1.25*-1,(i?1:-1)*(fly?f:-.95))});b.rotation.x=fly?.35:peck?max(0,sin(r.t*7))*.75:sin(r.t*1.5)*.05};return r}
