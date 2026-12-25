// Fall trees, bushes and grass, grown from small folded leaves (no pictures).
import * as THREE from 'three';
import { rng, geo, patch } from './util.js';

export const fade={car:{value:new THREE.Vector3(.5,.5,50)},res:{value:new THREE.Vector2(1,1)},time:{value:0}};
// Leaves between the camera and your car thin out so the car never disappears.
function leafMaterial(sway,see=true){
  return patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,side:THREE.DoubleSide,envMapIntensity:.55}),s=>{
    Object.assign(s.uniforms,{uCar:fade.car,uRes:fade.res,uTime:fade.time});
    s.vertexShader='uniform float uTime;varying float vD;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      #ifdef USE_INSTANCING
      { vec3 o=instanceMatrix[3].xyz; float k=${sway.toFixed(3)}*max(0.,position.y); transformed.x+=sin(uTime*1.3+o.x*.13+o.z*.09+position.y*.35)*k; transformed.z+=sin(uTime*1.7+o.z*.11+position.x*.6)*k*.6; }
      #endif`).replace('#include <project_vertex>','#include <project_vertex>\nvD=-mvPosition.z;')
      // light leaves by the crown's shape, whichever face points at us
      ;
    s.fragmentShader='uniform vec3 uCar;uniform vec2 uRes;varying float vD;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',see?`#include <clipping_planes_fragment>
      { vec2 q=(gl_FragCoord.xy/uRes-uCar.xy)*vec2(uRes.x/uRes.y,1.); float r=length(q);
        if(vD<uCar.z-2.5&&r<.17){ float k=smoothstep(.17,.07,r)*.93; if(fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))<k)discard; } }`:'#include <clipping_planes_fragment>')
      .replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;')
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>').replace(/#include <normal_fragment_begin>/,THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'));
  });
}
class Builder{
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[];}
  leaf(x,y,z,dx,dy,dz,len,wid,nx,ny,nz,col,r){              // folded diamond pointing along d
    const L=Math.hypot(dx,dy,dz)||1;dx/=L;dy/=L;dz/=L; let ax=r()-.5,ay=r()-.5,az=r()-.5; let sx=dy*az-dz*ay,sy=dz*ax-dx*az,sz=dx*ay-dy*ax;const S=Math.hypot(sx,sy,sz)||1;sx/=S;sy/=S;sz/=S;
    const b=this.p.length/3,w=wid/2,m=.45*len; this.p.push(x,y,z, x+dx*m+sx*w,y+dy*m+sy*w,z+dz*m+sz*w, x+dx*len,y+dy*len,z+dz*len, x+dx*m-sx*w,y+dy*m-sy*w,z+dz*m-sz*w);
    const N=Math.hypot(nx,ny,nz)||1; for(let k=0;k<4;k++){const j=.35;let a=nx/N+(r()-.5)*j,e=ny/N+(r()-.5)*j,f=nz/N+(r()-.5)*j;const q=Math.hypot(a,e,f);this.n.push(a/q,e/q,f/q);const t=k===2?1.12:k===0?.8:1;this.c.push(col[0]*t,col[1]*t,col[2]*t);}
    this.i.push(b,b+1,b+2,b,b+2,b+3);
  }
  tube(pts,r0,r1,col,sides=6,marks=0,r=Math.random){
    const b=this.p.length/3;pts.forEach((q,k)=>{const t=k/(pts.length-1),rad=r0+(r1-r0)*t;for(let s=0;s<=sides;s++){const a=s/sides*6.2832,c=Math.cos(a),e=Math.sin(a);this.p.push(q[0]+c*rad,q[1],q[2]+e*rad);this.n.push(c,.1,e);const d=marks&&r()<marks?.18:1;this.c.push(col[0]*d,col[1]*d,col[2]*d);}});
    for(let k=0;k<pts.length-1;k++)for(let s=0;s<sides;s++){const a=b+k*(sides+1)+s,q=a+sides+1;this.i.push(a,q,a+1,a+1,q,q+1);}
  }
  done(){return geo(this.p,this.i,{color:[this.c,3]},this.n);}
}
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b];}, mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

function birch(seed,q,cols){                          // weeping yellow birch
  const g=q**-.42,r=rng(seed),B=new Builder(),H=8.6+r()*1.8,lean=(r()-.5)*1.2,lz=(r()-.5)*1.2,axis=t=>[lean*t*t,H*t,lz*t*t];
  B.tube([0,.1,.2,.32,.45,.6,.75,.92].map(axis),.2,.04,lin('#cfc9bb'),6,.2,r);
  const A=lin(cols[0]),C=lin(cols[1]),D=lin(cols[2]),boughs=17;
  for(let b=0;b<boughs;b++){
    const t=.34+.62*(b+.5)/boughs,o=axis(t),a=b*2.4+r()*.6,reach=(1.15-t*.72)*(2.2+r()*1.1),rise=.7+r()*.8,P=[];
    for(let k=0;k<=6;k++){const u=k/6;P.push([o[0]+Math.cos(a)*reach*u,o[1]+rise*Math.sin(u*2.2)-u*u*.9,o[2]+Math.sin(a)*reach*u]);}
    B.tube(P,.055,.012,lin('#8d8371'),3);
    const strands=Math.round(9*q);
    for(let s=0;s<strands;s++){
      const u=.28+.72*(s+r())/strands,k=Math.min(5,Math.floor(u*6)),f=u*6-k,p=P[k].map((v,i)=>v+(P[k+1][i]-v)*f);
      const sa=a+(r()-.5)*2.4,out=.25+r()*.5,drop=(1.0+r()*1.7)*(.75+u*.5),n=Math.round(drop*4.4);
      for(let j=0;j<n;j++){const v=j/n,rad=out*(1-(1-v)**2),x=p[0]+Math.cos(sa)*rad+(r()-.5)*.22,y=p[1]+.12-drop*v*v*.95-v*.1,z=p[2]+Math.sin(sa)*rad+(r()-.5)*.22;
        if(y<.9)break; const dist=Math.hypot(x-lean*.5,z-lz*.5),ao=Math.min(1,.42+dist*.24+v*.1)*(.7+.3*Math.min(1,y/H*1.3));
        const col=mix(mix(A,D,r()),C,r()*r()+(1-v)*.15).map(c=>c*ao);
        B.leaf(x,y,z,Math.cos(sa)*.55+(r()-.5)*.8,-1,Math.sin(sa)*.55+(r()-.5)*.8,.40*g+r()*.2,(.17+r()*.07)*g,x-lean*.4,.9+(y-H*.5)*.25,z-lz*.4,col,r);}
    }
  }
  return B.done();
}
function maple(seed,q,cols,H=8){                 // spreading crown made of leafy pads
  const g=q**-.42,r=rng(seed),B=new Builder(),bark=lin('#3b2a20'),A=lin(cols[0]),C=lin(cols[1]),D=lin(cols[2]),y0=H*.26;
  B.tube([[0,-.4,0],[.1,.5,.05],[.05,y0,-.05],[-.05,H*.5,.05]],.42,.24,bark,7);
  const pads=[];const n=15;
  for(let k=0;k<n;k++){const a=k*2.4+r()*.5,u=(k+.5)/n,rad=H*.56*Math.sqrt(1-(u*.92)**1.6)*(.72+r()*.36)*(k>n-3?.4:1),y=H*(.38+.52*u)+(r()-.5)*.5;pads.push([Math.cos(a)*rad,y,Math.sin(a)*rad,H*(.17+r()*.075)]);}
  pads.push([0,H*.93,0,H*.2],[0,H*.62,0,H*.24]);
  for(const p of pads){B.tube([[0,y0+r()*.8,0],[p[0]*.5,y0+(p[1]-y0)*.6,p[2]*.5],[p[0]*.92,p[1]-.1,p[2]*.92]],.13,.03,bark,4);
    const m=Math.round(118*q*(p[3]/(H*.2))**1.4);
    for(let j=0;j<m;j++){const a=r()*6.283,c=r()*2-1,s=Math.sqrt(1-c*c),d=Math.cbrt(.25+.75*r()),ex=Math.cos(a)*s,ez=Math.sin(a)*s,x=p[0]+ex*p[3]*1.25*d,y=p[1]+c*p[3]*.62*d,z=p[2]+ez*p[3]*1.25*d;
      const ao=(.36+.64*Math.max(0,c*.5+.5)**.8)*(.62+.38*Math.min(1,Math.hypot(x,z)/(H*.45)))*(.7+.3*(y/H)),col=mix(mix(A,C,r()),D,r()*r()*r()).map(v=>v*ao*1.12);
      B.leaf(x,y,z,ex+(r()-.5),-.25+(r()-.5)*.8,ez+(r()-.5),(.52+r()*.26)*g,(.34+r()*.14)*g,ex*1.0+x*.12,c*1.0+.75,ez*1.0+z*.12,col,r);}
  }
  return B.done();
}
function pine(seed,q,cols,snow){                  // layered evergreen, boughs drooping, snow on top where it lies
  const g=q**-.42,r=rng(seed),B=new Builder(),H=10.5+r()*2,A=lin(cols[0]),C=lin(cols[1]),D=lin(cols[2]),S=[.80,.86,.93];
  B.tube([[0,-.3,0],[.04,H*.5,.03],[0,H*.98,0]],.24,.03,lin('#4a3527'),6);
  const tiers=14;for(let t=0;t<tiers;t++){const u=t/(tiers-1),y=H*(.10+.87*u),R=(2.05*(1-u)**.9+.16)*(.86+r()*.28),n=Math.round(8-4*u);
    for(let b=0;b<n;b++){const a=b/n*6.283+t*.9+r()*.4,L=R*(.8+r()*.34),m=Math.max(4,Math.round(L*15*q)),load=snow?.55+r()*.45:0;   // each bough carries its own snow
      for(let j=0;j<m;j++){const v=(j+.6)/m,d=L*v,w=.62*(.3+.7*Math.sin(Math.PI*Math.min(1,v*.85+.12))),sx=(r()-.5)*2*w*.62,sag=-.42*d-.07*d*d,x=Math.cos(a)*d-Math.sin(a)*sx,z=Math.sin(a)*d+Math.cos(a)*sx,yy=y+sag-Math.abs(sx)*.25+(r()-.5)*.08,top=load&&v>.16&&Math.abs(sx)<w*.55*load&&r()<.9;
        const ao=(.30+.70*v)*(.74+.26*u),c=(top?S:mix(mix(A,C,r()),D,r()*.5)).map(k=>k*(top?.70+.30*ao:ao*1.2));
        B.leaf(x,yy+(top?.10:0),z,Math.cos(a)-Math.sin(a)*sx*1.1+(r()-.5)*.35,-.45,Math.sin(a)+Math.cos(a)*sx*1.1+(r()-.5)*.35,(top?.50:.56)*(.85+r()*.4)*g,(top?.30:.17)*(.85+r()*.3)*g,Math.cos(a)*.6,1,Math.sin(a)*.6,c,r);}}}
  return B.done();
}
function bush(seed,cols){const r=rng(seed),B=new Builder(),A=lin(cols[0]),C=lin(cols[1]);
  for(let j=0;j<230;j++){const a=r()*6.283,u=r(),s=Math.sqrt(1-u*u),d=.55+.45*r(),x=Math.cos(a)*s*.85*d,z=Math.sin(a)*s*.85*d,y=.1+u*1.15*d;B.leaf(x,y,z,x+(r()-.5),.7+(r()-.5),z+(r()-.5),.3+r()*.14,.12+r()*.06,x,.8+u,z,mix(A,C,r()).map(v=>v*(.4+.6*u*d+.12)),r);}
  return B.done();}
function tuft(seed){const r=rng(seed),p=[],c=[],n=[],i=[];
  for(let k=0;k<9;k++){const a=r()*6.283,d=r()*.26,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.42+r()*.5,w=.045+r()*.03,la=r()*6.283,l=.12+r()*.32,b=p.length/3,fa=r()*3.1416,cx=Math.cos(fa)*w,cz=Math.sin(fa)*w;
    p.push(x-cx,-.05,z-cz,x+cx,-.05,z+cz,x+Math.cos(la)*l,h,z+Math.sin(la)*l);n.push(0,1,0,0,1,0,Math.cos(la)*.3,.95,Math.sin(la)*.3);c.push(.34,.34,.3,.34,.34,.3,1,1,1);i.push(b,b+1,b+2);}
  return geo(p,i,{color:[c,3]},n);}

// Instances grouped in square cells so off-screen ones are skipped.
function scatter(scene,g,mat,list,{cell=34,shadow=true,receive=true}={}){
  const cells=new Map();for(const q of list){const k=Math.floor(q.x/cell)+','+Math.floor(q.z/cell);(cells.get(k)||cells.set(k,[]).get(k)).push(q);}
  const m=new THREE.Matrix4(),e=new THREE.Euler(),Q=new THREE.Quaternion(),v=new THREE.Vector3(),s=new THREE.Vector3(),out=[];
  for(const L of cells.values()){const I=new THREE.InstancedMesh(g,mat,L.length);L.forEach((q,k)=>{e.set(q.rx||0,q.r,q.rz||0);Q.setFromEuler(e);v.set(q.x,q.y,q.z);s.set(q.s,q.sy||q.s,q.s);I.setMatrixAt(k,m.compose(v,Q,s));if(q.c)I.setColorAt(k,q.c);});I.castShadow=shadow;I.receiveShadow=receive;I.computeBoundingSphere();scene.add(I);out.push(I);}
  return out;
}
export { scatter };

export function plant(scene,W,quality){
  const r=rng(77),q=quality.leaf,mat=leafMaterial(.009),th=W.th,main=th.main,rounds=th.round;
  const kinds={[main]:[1,2,3].map(k=>main==='birch'?birch(k,q,th.birch):pine(k,q,th.pine,th.snowRoad)),round:rounds.map((c,i)=>maple(4+i,q,c,[8.6,7.4,8.2,7][i]))};
  const lists={};for(const k in kinds)lists[k]=kinds[k].map(()=>[]);
  const placed=[];const put=(kind,x,z,s)=>{const L=lists[kind],k=Math.floor(r()*L.length),t=.86+r()*.28;L[k].push({x,z,y:W.height(x,z)-.12,r:r()*6.283,s,sy:s*(.92+r()*.2),c:new THREE.Color(t,t*(.93+r()*.12),t)});placed.push([x,z,kind===main?2.6*s:4.2*s]);};
  // hand-placed colour near the best views, the rest scattered
  const free=(x,z,rad)=>{const d=W.edge(x,z);if(d<rad)return false;if(W.height(x,z)<-1.2||W.slope(x,z)>.55)return false;return placed.every(p=>Math.hypot(p[0]-x,p[1]-z)>(p[2]+rad)*(quality.pack||.56));};
  for(let k=0;k<5000&&placed.length<quality.trees*th.trees;k++){
    const x=W.x0+20+r()*(W.w-40),z=W.z0+20+r()*(W.d-40),grove=W.noise(x*.018+3,z*.018),kind=grove>th.grove?(r()<.72?'round':main):(r()<th.mainShare?main:'round');
    const s=kind===main?.95+r()*.6:.85+r()*.5, rad=(kind===main?(main==='pine'?1.75:2.1):4.0)*s;
    // keep tall crowns off the camera side of the road
    let need=rad+.7; const up=W.edge(x,z-7); if(up<4)need+=2.6;
    if(free(x,z,need))put(kind,x,z,s);
  }
  const trees=[];for(const k in kinds)kinds[k].forEach((g,i)=>trees.push(...scatter(scene,g,mat,lists[k][i],{cell:46})));
  const bl=[[],[],[]],bg=th.bushes.map((c,i)=>bush(11+i,c));
  for(let k=0;k<900&&bl[0].length+bl[1].length+bl[2].length<quality.bushes*th.bushAmount;k++){const x=W.x0+20+r()*(W.w-40),z=W.z0+20+r()*(W.d-40),e=W.edge(x,z);if(e<1.6||e>17||W.height(x,z)<-2||W.slope(x,z)>.7)continue;const s=.7+r()*.8;bl[r()<.3?0:r()<.6?1:2].push({x,z,y:W.height(x,z)-.05,r:r()*6.28,s});}
  bg.forEach((g,i)=>scatter(scene,g,mat,bl[i],{cell:60}));
  // fallen leaves under each crown and drifted against the road
  const lb=new Builder(),lr=rng(31);for(let j=0;j<7;j++){const a=lr()*6.283,d=lr()*.9;lb.leaf(Math.cos(a)*d,.10+lr()*.2,Math.sin(a)*d,lr()-.5,(lr()-.5)*.25,lr()-.5,.3+lr()*.12,.2+lr()*.08,0,1,0,[1,1,1],lr);}
  const fall=th.litter,ll=[];
  for(const k in lists)for(const L of lists[k])for(const t of L){const n=Math.round((k===main?16:30)*quality.litter*th.litterAmount);for(let j=0;j<n;j++){const a=r()*6.283,d=(k===main?3.4:5.6)*t.s*Math.sqrt(r())*1.15,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;if(W.edge(x,z)<.2||W.slope(x,z)>.8)continue;ll.push({x,z,y:W.height(x,z),r:r()*6.28,s:.8+r()*.5,c:new THREE.Color(fall[k][Math.floor(r()*3)])});}}
  const litter=scatter(scene,lb.done(),leafMaterial(0,false),ll,{cell:46,shadow:false});
  // grass
  const gm=leafMaterial(.06,false),tg=[tuft(1),tuft(2),tuft(3)],gl=[[],[],[]],[cA,cB,cC]=th.tufts.map(c=>new THREE.Color(c)),gmax=quality.grass*th.tuftAmount;let n=0;
  for(let k=0;k<quality.grass*7&&n<gmax;k++){
    const x=W.x0+12+r()*(W.w-24),z=W.z0+12+r()*(W.d-24),e=W.edge(x,z);if(e<.15)continue;const near=e<14?1:.33;if(r()>near)continue;
    const h=W.height(x,z);if(h<-3.4||W.slope(x,z)>.9)continue;const m=W.noise(x*.07,z*.07);if(m<.3&&e>3)continue;
    const c=cA.clone().lerp(cB,Math.min(1,Math.max(0,m*2.2-.7+r()*.3)));if(W.noise(x*.05+40,z*.05)>.6)c.lerp(cC,.6);c.multiplyScalar(.85+r()*.35);
    gl[n%3].push({x,z,y:h,r:r()*6.28,s:.8+r()*.75*(.6+m),c});n++;}
  const grass=[];tg.forEach((g,i)=>grass.push(...scatter(scene,g,gm,gl[i],{cell:24,shadow:false})));
  return {trees,grass,count:placed.length};
}
