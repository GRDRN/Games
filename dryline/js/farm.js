// The close-up farm: houses and barns with trim, porches, windows and worn paint. Drawn only near the camera; kit.js holds the far versions.
// Surface kinds added here: 9 painted barn boards (upright), 10 standing-seam or corrugated roof with rust, 11 painted trim, 12 stone or block base, 13 deck boards, 14 leaves
import{Kit}from'./kit.js?v=5';
const TR=[.66,.65,.61],GL=[.030,.040,.050],ST=[.50,.52,.53],DK=[.035,.033,.03];
// a face with its own shade at each corner
const qs=(k,a,b,c,d,col,kind,s)=>{const P=[a,b,c,d],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);for(const i of[0,1,2,0,2,3])k._v(...P[i],...n,col.map(q=>q*s[i]),kind)};
// four walls, darker at the foot and under the eaves
function walls(k,w,d,y0,h,col,kind,lo=.80,hi=.62){for(const[ry,W,D]of[[0,w,d],[Math.PI,w,d],[Math.PI/2,d,w],[-Math.PI/2,d,w]]){k.at(0,0,0,ry);const ys=[0,.5,h-.75,h],s=[lo,1,1,hi],n=Math.max(2,Math.round(W/2.6));for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=-W/2+W*i/n,b=a+W/n;qs(k,[a,y0+ys[j],D/2],[b,y0+ys[j],D/2],[b,y0+ys[j+1],D/2],[a,y0+ys[j+1],D/2],col,kind,[s[j],s[j],s[j+1],s[j+1]])}}k.at(0,0,0,0)}
// a roof along x: thick edge, fascia, soffit, ridge cap
function roof(k,w,d,y,h,o,col,kind,wall,wk,tr=TR,cx=0,cz=0,ry=0,only=0){const a=-w/2,b=w/2,s=h/(d/2),t=.11;k.at(cx,0,cz,ry);
 for(const[x,q]of[[b,1],[a,-1]]){if(only&&q!==only)continue;const g=q*d/2,A=[x,y,g],B=[x,y,-g],C=[x,y+h,0];qs(k,A,B,C,C,wall,wk,[.9,.9,.55,.55])}
 const X0=a-(only===1?0:o),X1=b+(only===-1?0:o);for(const q of[1,-1]){const e=q*(d/2+o),yb=y-o*s,P=(x,z,u=0)=>[x,(z===0?y+h:yb)+u,z],n=Math.max(2,Math.round(w/3));
  for(let i=0;i<n;i++){const u0=X0+(X1-X0)*i/n,u1=X0+(X1-X0)*(i+1)/n,A=P(u0,e,t),B=P(u1,e,t),C=P(u1,0,t),D=P(u0,0,t);q>0?qs(k,A,B,C,D,col,kind,[.92,.92,1,1]):qs(k,B,A,D,C,col,kind,[.92,.92,1,1])}
  const A=P(X0,e),B=P(X1,e),C=P(X1,0),D=P(X0,0);q>0?qs(k,D,C,B,A,tr,11,[.5,.5,.8,.8]):qs(k,C,D,A,B,tr,11,[.5,.5,.8,.8]);
  // fascia board and the drip line of the shingles
  const F=(A,B,h0,h1,c,kd)=>{const L=p=>[p[0],p[1]+h0,p[2]],U=p=>[p[0],p[1]+h1,p[2]];q>0?k.quad(L(A),L(B),U(B),U(A),c,kd):k.quad(L(B),L(A),U(A),U(B),c,kd)};F([X0,yb,e+q*.02],[X1,yb,e+q*.02],-.12,.075,tr,11);F([X0,yb,e+q*.03],[X1,yb,e+q*.03],.075,t,col.map(c=>c*.6),0);
  for(const[x,z]of[[X1,1],[X0,-1]]){if((only===1&&z<0)||(only===-1&&z>0))continue;const E=[x+z*.02,yb-.12,e],G=[x+z*.02,y+h-.12,0],H=[x+z*.02,y+h+t,0],I=[x+z*.02,yb+t,e];(q*z>0)?k.quad(E,G,H,I,tr,11):k.quad(G,E,I,H,tr,11)}}
 k.box((X0+X1)/2,y+h+t-.05,0,X1-X0,.09,.26,col.map(c=>c*.8),0);k.at(0,0,0,0)}
// a hung window on a wall that faces +z after the turn
function win(k,x,y,z,ry,w,h,o={}){k.at(x,y,z,ry);const tr=o.tr||TR,c=.10,p=.055;
 qs(k,[-w/2,0,.02],[w/2,0,.02],[w/2,h,.02],[-w/2,h,.02],GL,4,[1.2,1.2,.6,.6]);
 if(!o.bare){const cu=o.cu||[.30,.29,.26];for(const s of[-1,1]){const a=s<0?-w/2:w/2-w*.24,b=s<0?-w/2+w*.24:w/2;qs(k,[a,0,.024],[b,0,.024],[b,h,.024],[a,h,.024],cu,4,[.8,.8,.35,.35])}k.quad([-w/2,h*.80,.026],[w/2,h*.80,.026],[w/2,h,.026],[-w/2,h,.026],cu.map(q=>q*.55),4)}
 for(const s of[-1,1])k.box(s*(w/2+c/2),-.02,p/2,c,h+.04,p,tr,11);k.box(0,h,p/2+.005,w+c*2+.06,.15,p+.02,tr,11);k.box(0,h+.15,.05,w+c*2+.14,.035,.13,tr,11);k.box(0,-.075,.06,w+c*2+.10,.075,.15,tr,11);k.box(0,-.17,p/2,w+c*2-.06,.10,.04,tr,11);
 k.box(0,h*.5-.03,.030,w,.055,.035,tr,11);for(const s of[-1,1])k.box(s*(w/2-.025),0,.027,.05,h,.03,tr,11);k.box(0,0,.027,w,.055,.03,tr,11).box(0,h-.045,.027,w,.045,.03,tr,11);if(o.mu)k.box(0,h*.5,.026,.028,h*.5,.025,tr,11);
 if(o.sh)for(const s of[-1,1]){const X=s*(w/2+c+.24);k.box(X,-.02,.025,.40,h+.06,.045,o.sh,11);for(let i=0;i<9;i++)k.box(X,.10+i*(h-.2)/9,.05,.30,(h-.2)/9*.55,.012,o.sh.map(q=>q*.72),11)}k.at(0,0,0,0)}
function door(k,x,y,z,ry,col,o={}){k.at(x,y,z,ry);const w=.95,h=2.08;k.box(0,0,.02,w,h,.04,col,11);for(const s of[-1,1]){k.box(s*.22,.18,.045,.32,.62,.012,col.map(q=>q*.7),11);k.box(s*(w/2+.06),0,.04,.12,h+.02,.075,TR,11)}k.quad([-.36,1.02,.047],[.36,1.02,.047],[.36,1.92,.047],[-.36,1.92,.047],[.05,.055,.06],4).box(0,1.45,.05,.72,.03,.012,col,11);k.box(0,h,.045,w+.30,.16,.09,TR,11).box(0,-.06,.09,w+.2,.06,.24,[.32,.31,.29],12);k.rod([w/2-.09,1.0,.045],[w/2-.09,1.0,.10],.03,[.45,.38,.2],0,6);
 if(o.lamp)k.box(w/2+.30,1.72,.06,.10,.20,.11,DK).box(w/2+.30,1.74,.075,.075,.14,.10,o.lamp?[.75,.70,.55]:DK,0);k.at(0,0,0,0)}
// a porch across the front: deck, skirt, posts, rails, steps, roof with a ceiling
function porch(k,x,w,z,dp,o){const y=.46,H=o.h||2.75,n=o.n||4,pc=o.pc||TR,rf=o.rf,x0=x-w/2,x1=x+w/2,z1=z+dp;
 k.box(x,y-.09,z+dp/2,w+.12,.09,dp+.10,[.33,.31,.28],13);k.box(x,0,z1-.06,w,y-.09,.05,[.20,.185,.165],5);for(const s of[x0+.04,x1-.04])k.box(s,0,z+dp/2,.05,y-.09,dp-.1,[.20,.185,.165],5);
 const st=o.st??x;for(let i=0;i<3;i++)k.box(st,0,z1+.05+.15+.28*(2-i),1.5,y*(i+1)/4-.02,.30,[.46,.45,.42],12);
 for(let i=0;i<n;i++){const X=x0+.10+(w-.20)*i/(n-1),r=o.fat?.15:.075;if(o.fat){k.box(X,y,z1-.12,.42,.85,.42,o.brick||[.32,.31,.29],o.brick?6:12).box(X,y+.85,z1-.12,.50,.07,.50,[.5,.49,.46],12).box(X,y+.92,z1-.12,.24,H-1.12,.24,pc,11)}else{k.box(X,y,z1-.10,r*2+.05,.14,r*2+.05,pc,11).box(X,y+.14,z1-.10,r*2,H-.52,r*2,pc,11).box(X,y+H-.40,z1-.10,r*2+.07,.10,r*2+.07,pc,11)}
  if(i<n-1&&!o.norail){const X2=x0+.10+(w-.20)*(i+1)/(n-1),m=(X+X2)/2;if(Math.abs(m-st)<.5*(w/(n-1)))continue;const L=X2-X-.16;k.box(m,y+.82,z1-.10,L,.06,.08,pc,11).box(m,y+.10,z1-.10,L,.05,.05,pc,11);const q=Math.round(L/.16);for(let j=1;j<q;j++)k.box(m-L/2+L*j/q,y+.15,z1-.10,.028,.67,.028,pc,11)}}
 for(const X of[x0+.10,x1-.10]){if(o.norail)break;const L=dp-.25;k.box(X,y+.82,z+dp/2-.05,.08,.06,L,pc,11).box(X,y+.10,z+dp/2-.05,.05,.05,L,pc,11);const q=Math.round(L/.16);for(let j=1;j<q;j++)k.box(X,y+.15,z+.08+L*j/q,.028,.67,.028,pc,11)}
 // beam, ceiling and a low roof
 k.box(x,y+H-.30,z1-.10,w,.22,.20,pc,11);for(const X of[x0+.08,x1-.08])k.box(X,y+H-.30,z+dp/2,.16,.22,dp,pc,11);const yc=y+H-.10,ov=.32,ri=o.ri||.85;qs(k,[x0,yc,z],[x1,yc,z],[x1,yc,z1],[x0,yc,z1],[.46,.52,.52],11,[.38,.38,.75,.75]);
 const A=[x0-ov,yc,z1+ov],B=[x1+ov,yc,z1+ov],C=[x1+ov-(o.hip?dp*.8:0),yc+ri,z],D=[x0-ov+(o.hip?dp*.8:0),yc+ri,z],up=p=>[p[0],p[1]+.09,p[2]];qs(k,up(A),up(B),up(C),up(D),rf,o.rk||3,[.95,.95,.72,.72]);k.quad(D,C,B,A,TR.map(q=>q*.6),11);k.quad([A[0],yc-.07,A[2]+.01],[B[0],yc-.07,B[2]+.01],[B[0],yc+.09,B[2]+.01],[A[0],yc+.09,A[2]+.01],pc,11);
 if(o.hip){const E=[x1+ov,yc,z],F=[x0-ov,yc,z];k.tri(up(B),up(E),up(C),rf,o.rk||3).tri(up(F),up(A),up(D),rf,o.rk||3)}else for(const[P,Q,s]of[[B,C,1],[A,D,-1]]){const E=[P[0],yc-.07,z],a=[P[0],yc-.07,P[2]];s>0?k.quad(a,E,up(Q),up(P),pc,11):k.quad(E,a,up(P),up(Q),pc,11)}}
function chimney(k,x,y,z,h,w=.75){walls1(k,x,y,z,w,h,w*.85,[.30,.125,.085],6);k.box(x,y+h,z,w+.16,.12,w*.85+.16,[.40,.38,.35],12).box(x,y+h+.12,z,.30,.28,.30,[.28,.14,.09],0)}
const walls1=(k,x,y,z,w,h,d,c,kd)=>k.box(x,y,z,w,h,d,c,kd);
const down=(k,x,z,y,s)=>{k.rod([x,.25,z],[x,y,z],.042,TR,11,6).rod([x,.25,z],[x+s*.25,.12,z+.18],.042,TR,11,6)};
const corner=(k,w,d,y,h)=>{for(const a of[-1,1])for(const b of[-1,1])k.box(a*(w/2),y,b*(d/2),.17,h,.17,TR,11)};
const extras=(k,x,z)=>{// air conditioner, meter and mast, tap, dish
 k.box(x,.02,z,1.0,.10,1.0,[.42,.41,.39],12).box(x,.12,z,.78,.72,.78,[.50,.50,.47],0);for(let i=0;i<6;i++)k.box(x,.20+i*.10,z,.80,.03,.80,[.20,.20,.19],0);k.cyl(x,.84,z,.30,.30,.03,12,DK,0,.01)};
export function houseHi(v){const k=new Kit(),PI=Math.PI;
 if(v===1){// two floors, a gable in the middle of the front, a full porch
  const w=11,d=8,h=5.7,y=.5,c=[.60,.595,.56],rf=[.105,.095,.088];walls(k,w+.12,d+.12,0,y,[.30,.285,.26],12,.55,.9);walls(k,w,d,y,h,c,1);corner(k,w,d,y,h);for(const s of[1,-1]){k.box(0,y+h-.30,s*(d/2+.02),w,.30,.05,TR,11).box(0,y-.03,s*(d/2+.03),w+.1,.14,.06,TR,11);k.box(s*(w/2+.02),y+h-.30,0,.05,.30,d,TR,11).box(s*(w/2+.03),y-.03,0,.06,.14,d+.1,TR,11)}
  roof(k,w,d,y+h,2.75,.48,rf,3,c,1);roof(k,3.6,3.4,y+h,1.95,.36,rf,3,c,1,TR,0,d/2-1.75,-PI/2,1);
  win(k,0,y+h+.42,d/2+.05,0,.62,.85,{bare:1});for(const x of[-3.7,0,3.7])win(k,x,3.75,d/2,0,x?.98:.86,1.55,{sh:[.045,.075,.06]});for(const x of[-3.7,3.7])win(k,x,1.05,d/2,0,1.0,1.65,{});door(k,0,.52,d/2,0,[.17,.045,.035],{lamp:1});porch(k,0,9.6,d/2,2.35,{rf,n:5,st:0,hip:1,h:2.72,ri:.78});
  for(const x of[-3.6,-1.2,1.6,3.9])win(k,x,3.75,-d/2,PI,.92,1.45);for(const x of[-3.6,1.6,3.9])win(k,x,1.15,-d/2,PI,.95,1.45);door(k,-1.2,.52,-d/2,PI,[.42,.42,.39]);k.box(-1.2,0,-d/2-.75,1.7,.42,1.4,[.42,.41,.38],12).box(-1.2,0,-d/2-1.6,1.4,.2,.35,[.42,.41,.38],12);
  for(const s of[1,-1]){for(const z of[-2.1,2.0]){win(k,s*w/2,1.15,z,s*PI/2,.92,1.5);win(k,s*w/2,3.75,z,s*PI/2,.92,1.45)}win(k,s*w/2,y+h+.75,0,s*PI/2,.6,.95,{bare:1})}
  chimney(k,-3.1,y+h+.9,-.9,2.75);chimney(k,3.4,y+h+1.2,.3,2.2,.62);for(const s of[1,-1]){down(k,s*(w/2+.05),d/2+.10,y+h-.2,s);down(k,s*(w/2+.05),-d/2-.10,y+h-.2,s)}k.box(w/2+.10,1.5,-3.3,.14,.42,.30,ST,0).rod([w/2+.09,1.9,-3.3],[w/2+.09,y+h+1.2,-3.3],.03,ST,0,5);extras(k,-w/2-.85,-2.9)}
 else if(v===0){// one floor, long, with a gabled porch at the front
  const w=13,d=8.4,h=3.1,y=.5,c=[.60,.585,.54],rf=[.155,.125,.105];walls(k,w+.12,d+.12,0,y,[.33,.32,.30],12,.55,.9);walls(k,w,d,y,h,c,1);corner(k,w,d,y,h);for(const s of[1,-1]){k.box(0,y+h-.24,s*(d/2+.02),w,.24,.05,TR,11).box(0,y-.03,s*(d/2+.03),w+.1,.12,.06,TR,11);k.box(s*(w/2+.03),y-.03,0,.06,.12,d+.1,TR,11)}
  roof(k,w,d,y+h,2.6,.55,rf,3,c,1);
  // porch gable
  const px=-1.56,pw=6.4,pd=2.6;porch(k,px,pw,d/2,pd,{rf,n:4,st:px+1.0,h:2.62,ri:.05,fat:1,norail:0});roof(k,pd+1.75,pw+.2,3.02,1.75,.30,rf,3,c,1,TR,px,d/2+pd/2-.85,-PI/2,1);win(k,px,3.35,d/2+pd+.03,0,.7,.55,{bare:1});
  win(k,-3.4,1.25,d/2,0,1.5,1.5);door(k,px+1.0,.52,d/2,0,[.10,.13,.12],{lamp:1});win(k,3.0,1.25,d/2,0,1.7,1.45,{});win(k,5.3,1.55,d/2,0,.8,1.1);
  for(const x of[-5,-2.4,2.2,4.9])win(k,x,1.4,-d/2,PI,1.05,1.3);door(k,-.1,.52,-d/2,PI,[.42,.42,.39]);k.box(-.1,0,-d/2-.75,1.8,.42,1.4,[.42,.41,.38],12).box(-.1,0,-d/2-1.6,1.5,.2,.35,[.42,.41,.38],12);
  for(const s of[1,-1]){for(const z of[-2.1,2.0])win(k,s*w/2,1.3,z,s*PI/2,1.0,1.35);k.at(s*w/2,y+h+.95,0,s*PI/2);k.box(0,0,.03,.9,.75,.05,TR,11);for(let i=0;i<6;i++)k.box(0,.06+i*.115,.06,.74,.05,.03,[.34,.33,.31],11);k.at(0,0,0,0)}
  chimney(k,3.6,y+h+.7,-.9,2.75);for(const s of[1,-1]){down(k,s*(w/2+.05),d/2+.10,y+h-.2,s);down(k,s*(w/2+.05),-d/2-.10,y+h-.2,s)}k.box(w/2+.10,1.5,-3.3,.14,.42,.30,ST,0).rod([w/2+.09,1.9,-3.3],[w/2+.09,y+h+1.4,-3.3],.03,ST,0,5);k.cyl(-3.4,y+h+1.0,-1.9,.05,.05,1.1,6,[.4,.4,.39],0,.01);extras(k,-w/2-.85,-1.5);
  // the old television mast
  k.rod([w/2+.3,0,-1],[w/2+.3,9.2,-1],.028,ST,0,5);for(let i=0;i<6;i++)k.rod([w/2-.45+i*.30,9.15,-1.9+i*.13],[w/2-.45+i*.30,9.15,-.1-i*.13],.012,ST,0,3);k.rod([w/2-.5,9.15,-1],[w/2+1.15,9.15,-1],.016,ST,0,4)}
 else{// brick ranch house with a carport bay
  const w=15,d=8,h=2.9,y=.35,c=[.30,.135,.095],rf=[.12,.105,.095];walls(k,w+.06,d+.06,0,y,[.35,.34,.32],12,.55,.9);walls(k,w,d,y,h,c,6);roof(k,w,d,y+h,1.95,.65,rf,3,[.58,.57,.53],1);for(const s of[1,-1])k.box(0,y+h-.2,s*(d/2+.02),w,.2,.05,TR,11);
  win(k,-1.6,.95,d/2,0,2.3,1.6,{});win(k,-5.4,1.35,d/2,0,1.3,1.2,{sh:[.06,.055,.05]});door(k,.95,.37,d/2,0,[.15,.05,.04],{lamp:1});porch(k,.4,5.6,d/2,1.7,{rf,n:3,st:.95,h:2.52,ri:.18,norail:1});
  k.at(4.9,.05,d/2,0).box(0,0,.03,4.4,2.35,.06,[.56,.55,.52],11);for(let i=0;i<4;i++)for(let j=0;j<4;j++)k.box(-1.62+j*1.08,.10+i*.57,.07,.86,.38,.015,[.46,.455,.43],11);k.box(0,2.35,.05,4.75,.18,.10,TR,11);for(const s of[-1,1])k.box(s*2.3,0,.05,.16,2.4,.10,TR,11);k.at(0,0,0,0);
  for(const x of[-5.4,-2.2,2.2,5.4])win(k,x,1.35,-d/2,PI,1.2,1.15);door(k,0,.37,-d/2,PI,[.42,.42,.39]);k.box(0,0,-d/2-.9,2.6,.24,1.8,[.44,.43,.40],12);for(const s of[1,-1]){for(const z of[-1.9,1.9])win(k,s*w/2,1.35,z,s*PI/2,1.0,1.15);k.at(s*w/2,y+h+.65,0,s*PI/2);k.box(0,0,.03,.9,.55,.05,TR,11);for(let i=0;i<4;i++)k.box(0,.06+i*.115,.06,.74,.05,.03,[.34,.33,.31],11);k.at(0,0,0,0)}
  chimney(k,-3.6,y+h+.6,-.6,2.0,1.0);for(const s of[1,-1])down(k,s*(w/2+.05),d/2+.10,y+h-.2,s);k.box(w/2+.10,1.4,-3.0,.14,.42,.30,ST,0);k.cyl(2.4,y+h+.8,-1.9,.05,.05,.9,6,[.4,.4,.39],0,.01);extras(k,-w/2-.85,-1.5)}
 return k.done()}
export function barnHi(v){const k=new Kit(),PI=Math.PI;
 if(v===0){const c=[.235,.045,.032],w=16,d=11,R=[.40,.385,.37],X=[.58,.565,.52];walls(k,w+.25,d+.25,0,.55,[.33,.31,.28],12,.55,.85);walls(k,w,d,.55,4.05,c,9,.70,.55);
  const P=[[5.95,4.42],[4.15,8.02],[0,9.95]],o=.55,x0=-w/2-o,x1=w/2+o;for(const s of[1,-1])for(let i=0;i<2;i++){const[a,b]=P[i],[e,f]=P[i+1],n=6;for(let j=0;j<n;j++){const u=x0+(x1-x0)*j/n,q=x0+(x1-x0)*(j+1)/n,A=[u,b+.08,s*a],B=[q,b+.08,s*a],C=[q,f+.08,s*e],D=[u,f+.08,s*e];s>0?qs(k,A,B,C,D,R,10,[.93,.93,1,1]):qs(k,B,A,D,C,R,10,[.93,.93,1,1])}const A=[x0,b,s*a],B=[x1,b,s*a],C=[x1,f,s*e],D=[x0,f,s*e];s>0?qs(k,D,C,B,A,c,9,[.45,.45,.45,.45]):qs(k,C,D,A,B,c,9,[.45,.45,.45,.45]);
   for(const[x,z]of[[x1,1],[x0,-1]]){const E=[x,b-.16,s*a],G=[x,f-.16,s*e],H=[x,f+.09,s*e],I=[x,b+.09,s*a];z*s>0?k.quad(E,G,H,I,X,11):k.quad(G,E,I,H,X,11)}if(!i)s>0?k.quad([x0,b-.12,s*a],[x1,b-.12,s*a],[x1,b+.09,s*a],[x0,b+.09,s*a],X,11):k.quad([x1,b-.12,s*a],[x0,b-.12,s*a],[x0,b+.09,s*a],[x1,b+.09,s*a],X,11)}
  k.box(0,10.0,0,x1-x0,.10,.5,[.34,.33,.32],0);
  for(const s of[1,-1]){k.at(s*w/2,0,0,s*PI/2);const G=[[-5.5,4.6],[5.5,4.6],[4.12,7.95],[0,9.88],[-4.12,7.95]].map(([a,b])=>[a,b,0]),cc=[0,6.6,0];for(let i=0;i<5;i++){const a=G[i],b=G[(i+1)%5];qs(k,cc,a,b,b,c,9,[1,i<1?1:.6,i>3||i<1?.75:.6,.6])}
   // sliding doors with X bracing, hay door, loft windows
   k.box(0,3.95,.13,8.6,.16,.10,ST,0);for(const q of[-1,1]){const x=q*1.32;k.box(x,.12,.10,2.56,3.80,.08,c.map(z=>z*1.05),9);for(const[X0,Y0,W0,H0]of[[x,.12,2.56,.20],[x,3.72,2.56,.20],[x-1.18,.12,.20,3.8],[x+1.18,.12,.20,3.8],[x,1.86,2.56,.18]])k.box(X0,Y0,.155,W0,H0,.035,X,11);for(const[a,b]of[[.30,1.86],[2.02,3.72]]){k.rod([x-1.08,a,.16],[x+1.08,b,.16],.075,X,11,4)}}
   k.box(0,5.55,.05,2.3,2.1,.06,c.map(z=>z*.9),9);for(const[X0,Y0,W0,H0]of[[0,5.45,2.5,.16],[0,7.6,2.5,.16],[-1.17,5.5,.16,2.1],[1.17,5.5,.16,2.1],[0,5.5,.10,2.1]])k.box(X0,Y0,.095,W0,H0,.035,X,11);k.rod([-1.05,5.62,.10],[1.05,7.58,.10],.06,X,11,4);
   k.at(0,0,0,0);win(k,s*w/2,1.75,-4.2,s*PI/2,.8,.95,{bare:1,mu:1,tr:X});win(k,s*w/2,1.75,4.2,s*PI/2,.8,.95,{bare:1,mu:1,tr:X});for(const z of[-2.55,2.55])win(k,s*w/2,5.7,z,s*PI/2,.65,.8,{bare:1,tr:X});
   k.rod([s*w/2,9.55,0],[s*(w/2+1.4),9.75,0],.09,[.22,.17,.12],5,5)}
  for(const s of[0,PI])for(const x of[-5.4,-1.8,1.8,5.4])win(k,x,2.0,(s?-1:1)*d/2,s,.75,.85,{bare:1,mu:1,tr:X});for(const a of[-1,1])for(const b of[-1,1])k.box(a*w/2,.55,b*d/2,.22,4.0,.22,X,11);
  // roof vents
  for(const x of[-4,4]){k.box(x,9.7,0,1.1,1.15,1.1,X,11);for(const s of[1,-1])for(let i=0;i<4;i++)k.box(x,10.05+i*.17,s*.56,.8,.06,.04,DK,0);k.cyl(x,10.85,0,.95,.02,.75,4,R,10);k.rod([x,11.5,0],[x,12.3,0],.02,DK,0,4).rod([x-.35,12.05,0],[x+.35,12.05,0],.015,DK,0,3)}
  // a lean-to down one side
  const z0=d/2,zl=z0+3.6;k.at(0,0,0,0);for(let i=0;i<5;i++)k.box(-7.2+i*2.2,0,zl-.15,.18,2.45,.18,[.22,.18,.14],5);k.box(-2.8,2.4,zl-.15,9.2,.2,.14,[.22,.18,.14],5);k.quad([-7.5,2.62,zl+.25],[1.9,2.62,zl+.25],[1.9,3.95,z0],[-7.5,3.95,z0],R,10).quad([-7.5,3.88,z0],[1.9,3.88,z0],[1.9,2.55,zl+.25],[-7.5,2.55,zl+.25],R.map(q=>q*.4),2)}
 else{const c=[.52,.52,.475],T=[.17,.205,.19],R=[.30,.345,.33],w=24,d=13,h=4.8;walls(k,w+.1,d+.1,0,.35,[.40,.39,.37],12,.6,.95);walls(k,w,d,.35,h-.35,c,2,.74,.60);roof(k,w,d,h,2.45,.32,R,10,c,2,T);for(const a of[-1,1])for(const b of[-1,1])k.box(a*w/2,.2,b*d/2,.20,h-.2,.20,T,11);
  for(const x of[-6,4]){k.at(x,0,d/2,0).box(0,0,.06,4.7,4.15,.09,[.58,.58,.54],2).box(0,4.15,.10,9.6,.16,.14,T,11);for(const s of[-1,1])k.box(s*2.35,0,.10,.12,4.15,.06,T,11);k.box(0,2.0,.115,4.6,.10,.03,T,11).box(0,0,.115,4.6,.12,.03,T,11);k.at(0,0,0,0)}
  door(k,-1,.05,d/2,0,[.42,.42,.39],{lamp:1});for(const x of[8.8,11])win(k,x-.6,1.6,d/2,0,1.0,.8,{bare:1,tr:T});for(const x of[-9,-3,3,9])win(k,x,2.9,-d/2,PI,1.3,.6,{bare:1,tr:T});
  k.at(w/2,0,0,PI/2).box(0,0,.02,5.1,4.25,.04,[.012,.012,.012],0);for(const s of[-1,1])k.box(s*2.65,0,.06,.20,4.35,.12,T,11);k.box(0,4.25,.06,5.5,.20,.12,T,11);k.box(3.9,0,.10,2.4,4.2,.07,[.55,.55,.51],2);k.box(0,0,1.2,5.6,.08,2.5,[.44,.43,.41],12);k.at(0,0,0,0);
  for(const x of[-6,0,6]){k.cyl(x,h+2.4,0,.33,.33,.35,12,ST,0).cyl(x,h+2.75,0,.52,.12,.3,12,ST,0,.05)}for(const s of[1,-1])down(k,s*(w/2+.05),d/2+.14,h-.1,s)}
 return k.done()}
// small things for the yard and the roadside
export function bits(n){const k=new Kit();switch(n){
 case'tank':{const c=[.60,.60,.575];k.rod([-1.25,1.0,0],[1.25,1.0,0],.48,c,0,16);for(const s of[1,-1])for(let i=0;i<3;i++){const r=[.48,.40,.24,0],x=[1.25,1.42,1.52,1.56];for(let j=0;j<16;j++){const a=j/16*6.2832,b=(j+1)/16*6.2832,P=(q,w)=>[s*x[q],1+Math.sin(w)*r[q],Math.cos(w)*r[q]*s];const n0=[s*(i+.5)/3,0,0];for(const[q,w]of[[i,a],[i+1,a],[i+1,b],[i,a],[i+1,b],[i,b]]){const p=P(q,w),f=q/3;k._v(...p,s*(.2+f*.8),(p[1]-1)*1.6,p[2]*1.6,c,0)}}}k.box(0,1.45,0,.42,.20,.30,[.42,.42,.40],0);for(const s of[1,-1])k.box(s*.85,0,0,.22,.62,.85,[.42,.41,.39],12);return k.done()}
 case'mbox':{const p=[.30,.25,.19],c=[.42,.44,.45];k.box(0,-.1,0,.10,1.12,.10,p,5).box(0,.86,.12,.09,.09,.55,p,5).rod([0,.55,.02],[0,.88,.30],.03,p,5,4);const L=.27,q=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI;q.push([Math.cos(a)*.10,1.10+Math.sin(a)*.10])}const S=[[.10,.96],...q,[-.10,.96]];for(let i=0;i<S.length;i++){const[a,b]=S[i],[e,f]=S[(i+1)%S.length],o=.15;k.quad([a,b,o+L],[a,b,o-L],[e,f,o-L],[e,f,o+L],c,0)}for(const s of[1,-1])for(let i=1;i<S.length-1;i++){const P=j=>[S[j][0],S[j][1],.15+s*L];s>0?k.tri(P(0),P(i),P(i+1),c.map(q=>q*.9),0):k.tri(P(0),P(i+1),P(i),c.map(q=>q*.9),0)}k.box(.115,1.06,.20,.012,.17,.03,[.50,.03,.02],0).box(.115,1.17,.24,.012,.06,.11,[.50,.03,.02],0);return k.done()}
 case'gate':{const c=[.40,.42,.42];for(const x of[-2.4,2.4])k.rod([x,0,0],[x,1.6,0],.09,[.24,.19,.14],5,7);for(const y of[.25,.48,.71,.94,1.2])k.rod([-2.2,y,0],[2.2,y,0],.024,c,0,5);for(const x of[-2.2,-.7,.7,2.2])k.rod([x,.25,.01],[x,1.2,.01],.024,c,0,5);return k.done()}
 }throw Error(n)}
