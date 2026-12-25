// The circuit: a closed spline sampled about once a metre. No drawing here, so the
// physics and the balance bots can run it without a browser.
// Each control point: x, z, height, half width, kind ('' road, 'd' dirt)
export const TRACKS = {
  maple: { name:'Maple Hollow', start:[-36,-62], rollers:[-14,78], cp:[
  [-62,-60, 6.0,6.5,''],[-25,-63, 6.0,6.5,''],[15,-62, 5.8,6.5,''],[52,-58, 5.2,6.5,''],
  [79,-40, 4.4,6.8,''],[82,-13, 3.6,6.5,''],[66,7, 3.0,6.5,''],[46,-1, 2.7,6.5,''],
  [39,-22, 2.4,6.5,''],[20,-35, 2.0,6.5,''],[1,-26, 1.4,6.5,''],[2,-5, .6,6.5,''],
  [-9,15, 0,6.5,''],[-38,33, .2,6.5,''],[-66,42, .6,6.5,''],[-83,60, 1.0,6.5,''],
  [-72,82, 1.2,6.5,''],[-44,86, 1.3,6.5,''],[-14,78, 1.4,6.5,''],[18,82, 1.6,6.5,''],
  [48,94, 1.8,7.5,'d'],[80,98, 2.0,10,'d'],[105,83, 2.2,10.5,'d'],[98,61, 2.2,9.5,'d'],
  [72,59, 2.2,7,''],[45,53, 2.4,6.5,''],[18,35.5, 5.2,6.5,''],[-9,15, 7,6.5,''],
  [-36,-5.5, 5.6,6.5,''],[-60,-20, 5.6,6.5,''],[-86,-28, 5.8,6.8,''],[-91,-49, 6.0,6.5,''],
] },
  // the jump comes toward the camera; the lower road runs left to right underneath
  frost: { name:'Frost Pass', start:[22,106], rollers:[-34,102], cp:[
    [0,0, 1,6.5,''],[45,-2, 1.6,6.5,''],[77,-6, 2.6,6.5,''],[101,-24, 3.4,6.8,''],[99,-53, 4.0,6.5,''],[73,-62, 4.2,6.5,''],
    [50,-44, 4.1,6.5,''],[29,-58, 4.0,6.5,''],[26,-88, 4.0,6.5,''],[4,-99, 4.0,6.5,''],[-10,-78, 4.0,6.5,''],[0,-48, 5,6.5,''],
    [0,0, 7,6.5,''],[0,46, 6.0,6.5,''],[14,72, 5.4,6.5,''],[44,70, 5.0,6.5,''],[72,52, 4.6,7.5,'d'],[101,58, 4.2,10,'d'],[104,86, 3.8,10,'d'],[76,106, 3.4,8,'d'],
    [36,107, 3.2,6.5,''],[-8,104, 3.0,6.5,''],[-52,104, 2.8,6.5,''],[-84,94, 2.6,6.5,''],[-95,68, 2.3,6.5,''],[-77,46, 2.0,6.5,''],
    [-91,22, 1.8,6.5,''],[-110,0, 1.6,6.5,''],[-95,-24, 1.4,6.5,''],[-66,-16, 1.2,6.5,''],[-38,-1, 1.0,6.5,''] ] },
  lantern: { name:'Lantern Bay', start:[110,10], rollers:[-101,-22], cp:[
    [10,10, .4,6.5,''],[38,38, .8,6.5,''],[64,61, 1.4,6.5,''],[92,65, 2.0,6.5,''],[110,46, 2.4,6.8,''],[110,8, 2.8,6.8,''],[109,-32, 3.2,6.5,''],
    [96,-57, 3.4,6.5,''],[72,-58, 3.4,6.5,''],[56,-36, 3.4,6.5,''],[10,10, 7,6.5,''],[-22,42, 5.6,6.5,''],[-46,64, 5.0,6.5,''],[-72,76, 4.6,7.5,'d'],
    [-100,68, 4.2,10,'d'],[-106,42, 3.9,9.5,'d'],[-80,28, 3.6,7,''],[-55,8, 3.3,6.5,''],[-78,-14, 3.1,6.5,''],[-102,-26, 2.9,6.5,''],
    [-101,-54, 2.7,6.5,''],[-78,-72, 2.4,6.5,''],[-48,-66, 1.9,6.5,''],[-24,-28, 1.0,6.5,''] ] },
};
export const CURB = 1.15, WALL = .85;            // widths outside the road edge
const smooth = (a,b,x)=>{ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };
export { smooth };

function spline(p0,p1,p2,p3,t){                  // Catmull-Rom, centripetal
  const d=(a,b)=>Math.max(.01,Math.hypot(a[0]-b[0],a[1]-b[1]))**.5;
  const t1=d(p0,p1), t2=t1+d(p1,p2), t3=t2+d(p2,p3), u=t1+(t2-t1)*t, out=[];
  for(let k=0;k<4;k++){
    const A1=(t1-u)/t1*p0[k]+u/t1*p1[k], A2=(t2-u)/(t2-t1)*p1[k]+(u-t1)/(t2-t1)*p2[k], A3=(t3-u)/(t3-t2)*p2[k]+(u-t2)/(t3-t2)*p3[k];
    const B1=(t2-u)/t2*A1+u/t2*A2, B2=(t3-u)/(t3-t1)*A2+(u-t1)/(t3-t1)*A3;
    out.push((t2-u)/(t2-t1)*B1+(u-t1)/(t2-t1)*B2);
  }
  return out;
}

export function buildTrack(id='maple'){
  const def=TRACKS[id],CP=def.cp;
  const n0=CP.length, fine=[];
  for(let i=0;i<n0;i++) for(let j=0;j<40;j++){
    const q=spline(CP[(i+n0-1)%n0],CP[i],CP[(i+1)%n0],CP[(i+2)%n0],j/40);
    q.push(CP[(j<20?i:i+1)%n0][4]==='d'?1:0); fine.push(q);
  }
  // even spacing
  const L=[0]; for(let i=1;i<=fine.length;i++){const a=fine[i-1],b=fine[i%fine.length];L.push(L[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1]));}
  const len=L[fine.length], N=Math.round(len), ds=len/N;
  const mk=()=>new Float32Array(N);
  const T={N,len,ds,x:mk(),z:mk(),y:mk(),hw:mk(),dirt:mk(),tx:mk(),tz:mk(),k:mk(),land:mk(),line:mk(),v:mk(),gap:new Uint8Array(N)};
  for(let i=0,j=0;i<N;i++){
    const s=i*ds; while(L[j+1]<s) j++;
    const f=(s-L[j])/(L[j+1]-L[j]), a=fine[j], b=fine[(j+1)%fine.length], m=k=>a[k]+(b[k]-a[k])*f;
    T.x[i]=m(0);T.z[i]=m(1);T.y[i]=m(2);T.hw[i]=m(3);T.dirt[i]=m(4);
  }
  const blur=(A,r,k=1)=>{for(;k--;){const c=A.slice();for(let i=0;i<N;i++){let t=0;for(let j=-r;j<=r;j++)t+=c[(i+j+N)%N];A[i]=t/(2*r+1);}}};
  blur(T.x,3,2);blur(T.z,3,2);blur(T.y,6,2);blur(T.hw,8,2);blur(T.dirt,2,1);
  for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N,dx=T.x[b]-T.x[a],dz=T.z[b]-T.z[a],l=Math.hypot(dx,dz);T.tx[i]=dx/l;T.tz[i]=dz/l;}
  for(let i=0;i<N;i++){const a=(i+N-2)%N,b=(i+2)%N;T.k[i]=(T.tx[a]*T.tz[b]-T.tz[a]*T.tx[b])/(4*ds);}   // + turns right on screen
  blur(T.k,2,2);

  // find where the jump crosses the lower road
  let best=1e9,lo=0,hi=0;
  for(let i=0;i<N;i++)for(let j=i+60;j<N;j++){ if(N-j+i<60)continue; const d=Math.hypot(T.x[i]-T.x[j],T.z[i]-T.z[j])+(T.dirt[i]+T.dirt[j])*50; if(d<best){best=d;lo=i;hi=j;} }
  T.cross=[lo,hi];
  const lip=hi-Math.round(11/ds), landAt=hi+Math.round(10/ds);
  T.lip=lip;T.landAt=landAt;
  // ramp: gentle approach, then a kick upward; the far side sits lower
  const rs=lip-Math.round(46/ds), y0=T.y[rs], base=T.y[lo], yl=base+6.9, m=.19;
  for(let i=rs;i<=lip;i++){const u=(i-rs)/(lip-rs),H=(lip-rs)*ds;   // cubic from flat to slope m
    T.y[i]=y0+(yl-y0)*(3*u*u-2*u*u*u)+m*H*(u*u*u-u*u);}
  for(let i=lip+1;i<landAt;i++)T.gap[i]=1;
  const yTouch=base+5.9, le=landAt+Math.round(34/ds), ye=T.y[le];
  for(let i=landAt;i<=le;i++){const u=(i-landAt)/(le-landAt);T.y[i]=yTouch+(ye-yTouch)*smooth(0,1,u)-.9*Math.sin(Math.PI*u)*(1-u);}
  for(let i=lip+1;i<landAt;i++){const u=(i-lip)/(landAt-lip);T.y[i]=yl+(yTouch-yl)*u;}
  // rollers on the bottom straight
  const nearest=([x,z],ok=()=>1)=>{let b=0,bd=1e9;for(let i=0;i<N;i++){const d=Math.hypot(T.x[i]-x,T.z[i]-z);if(d<bd&&ok(i)){bd=d;b=i;}}return b;};
  const bs=nearest(def.rollers);
  T.rollers=[bs-24,bs+30];
  const roll0=T.y[bs-25]+.1;
  for(let i=bs-24;i<=bs+30;i++){const u=(i-bs+24)/54;T.y[i]+=1.0*(0.5-.5*Math.cos(u*Math.PI*2*3));}
  // ground height beside the road: the ramp and landing stand on walls instead of hills
  for(let i=0;i<N;i++)T.land[i]=T.y[i];
  for(let i=rs;i<=lip;i++)T.land[i]=Math.min(T.y[i],y0-.5*smooth(rs,lip,i));
  for(let i=lip+1;i<landAt;i++)T.land[i]=base;
  for(let i=landAt;i<=landAt+26;i++)T.land[i]=T.y[i]-3.6*(1-smooth(landAt,landAt+26,i));
  for(let i=bs-24;i<=bs+30;i++)T.land[i]=roll0-(roll0-T.y[bs+31])*((i-bs+24)/54);

  // start line a little into the top straight
  T.start=nearest(def.start);T.id=id;T.name=def.name;
  // where the road bends hardest, for signs and tire walls
  T.bends=[];for(let i=0;i<N;i++){const k=Math.abs(T.k[i]);if(k<.042||T.dirt[i]>.3||T.gap[i])continue;let top=1;for(let j=-16;j<=16;j++)if(Math.abs(T.k[(i+j+N)%N])>k)top=0;if(top)T.bends.push(i);}

  // racing line: slide each point sideways until the path is as straight as the road allows
  const off=new Float64Array(N);
  for(let it=0;it<900;it++)for(let i=0;i<N;i++){
    const st=5,a=(i+N-st)%N,b=(i+st)%N,P=j=>[T.x[j]-T.tz[j]*off[j],T.z[j]+T.tx[j]*off[j]],A=P(a),B=P(b);
    const mx=(A[0]+B[0])/2-T.x[i],mz=(A[1]+B[1])/2-T.z[i];
    const want=-mx*T.tz[i]+mz*T.tx[i],lim=T.hw[i]-2.2;
    off[i]+=(Math.max(-lim,Math.min(lim,want))-off[i])*.6;
  }
  for(let i=0;i<N;i++)T.line[i]=off[i];blur(T.line,3,1);
  return T;
}

// Nearest point on the road, searched only near where the car already was, so that the
// jump and the road underneath it never get mixed up.
export function locate(T,x,z,hint,out,range=14){
  let bi=hint,bd=1e9;
  for(let j=-range;j<=range;j++){const i=(hint+j+T.N*2)%T.N,d=(T.x[i]-x)**2+(T.z[i]-z)**2;if(d<bd){bd=d;bi=i;}}
  const tx=T.tx[bi],tz=T.tz[bi],dx=x-T.x[bi],dz=z-T.z[bi],along=dx*tx+dz*tz;
  let i=bi,f=along/T.ds; if(f<0){i=(bi+T.N-1)%T.N;f+=1;} f=Math.min(1,Math.max(0,f));
  const j=(i+1)%T.N,m=A=>A[i]+(A[j]-A[i])*f;
  out.i=bi;out.s=((i+f)%T.N)*T.ds;out.tx=m(T.tx);out.tz=m(T.tz);
  const l=Math.hypot(out.tx,out.tz);out.tx/=l;out.tz/=l;
  out.lat=-(x-m(T.x))*out.tz+(z-m(T.z))*out.tx;            // + is the right-hand side
  out.y=m(T.y);out.hw=m(T.hw);out.dirt=m(T.dirt);out.gap=T.gap[bi];
  out.slope=(T.y[j]-T.y[i])/T.ds;
  return out;
}
