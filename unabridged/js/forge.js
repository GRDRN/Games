// Shapes made in code: gnarled tubes, trees with faces, and smooth figures grown from bones.
import {T,rng,paint} from './gfx.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
export {V};
export const mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
export class Build{
  constructor(){this.p=[];this.c=[];this.k=[];this.h=[];this.i=[];this.uv=[];this.m=null;this.X=null}
  at(m){this.X=m;return this}
  v(x,y,z,c,k=0,hu=0,hv=0,u=0,v=0){if(this.X){const q=V(x,y,z).applyMatrix4(this.X);x=q.x;y=q.y;z=q.z}this.p.push(x,y,z);this.c.push(c[0],c[1],c[2]);this.k.push(k);this.h.push(hu,hv);this.uv.push(u,v);if(this.m)this.m.push(0,0,0);return this.p.length/3-1}
  q(a,b,c,d){this.i.push(a,b,c,a,c,d)}
  // sweep a ring along points {p,r}; f(theta,t,r)->{r,k,c,o} can reshape it
  tube(pts,seg,c,o={}){const n=pts.length,rows=[],fr=[];let up=V(0,0,1),len=0;
    for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)].p,b=pts[Math.min(n-1,i+1)].p,t=b.clone().sub(a).normalize();if(!i&&Math.abs(t.z)>.9)up=V(1,0,0);const s=V().crossVectors(up,t).normalize();up=V().crossVectors(t,s).normalize();if(i)len+=pts[i].p.distanceTo(pts[i-1].p);const row=[];
      for(let j=0;j<=seg;j++){const th=o.warp?o.warp(j/seg):j/seg*6.28318;let r=pts[i].r,k=0,cc=c,off=null;if(o.f){const g=o.f(j===seg?0:th,i/(n-1),r,i);r=g.r;k=g.k||0;cc=g.c||c;off=g.o}
        const cx=Math.cos(th),sx=Math.sin(th);const x=pts[i].p.x+(s.x*cx+up.x*sx)*r,y=pts[i].p.y+(s.y*cx+up.y*sx)*r,z=pts[i].p.z+(s.z*cx+up.z*sx)*r;
        const id=this.v(x,y,z,cc,k,th*Math.max(pts[0].r,.02)*(o.hs||1),len*(o.hv||1));if(this.m&&off){this.m[id*3]=off.x;this.m[id*3+1]=off.y;this.m[id*3+2]=off.z}row.push(id)}rows.push(row)}
    for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++)this.q(rows[i][j],rows[i][j+1],rows[i+1][j+1],rows[i+1][j]);
    if(o.cap){const e=pts[n-1],id=this.v(e.p.x,e.p.y,e.p.z,c,0);for(let j=0;j<seg;j++)this.i.push(rows[n-1][j],rows[n-1][j+1],id)}return this}
  box(cx,cy,cz,sx,sy,sz,c,o={}){const r=o.r||(()=>.5),w=o.w||0,K=[];for(let i=0;i<8;i++)K.push([cx+(i&1?1:-1)*sx/2+(r()-.5)*w,cy+(i&2?1:-1)*sy/2+(r()-.5)*w,cz+(i&4?1:-1)*sz/2+(r()-.5)*w]);
    const F=[[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]],S=[sx,sy,sz];
    F.forEach((f,fi)=>{const A=fi<2?[sx,sy]:fi<4?[sz,sy]:[sx,sz],lx=o.along?(A[0]>A[1]):false;const g=[[0,0],[0,1],[1,1],[1,0]];const uvs=fi===0?[[0,0],[0,1],[1,1],[1,0]]:fi===1?[[0,0],[1,0],[1,1],[0,1]]:fi===2?[[0,0],[1,0],[1,1],[0,1]]:fi===3?[[0,0],[0,1],[1,1],[1,0]]:fi===4?[[0,0],[0,1],[1,1],[1,0]]:[[0,0],[1,0],[1,1],[0,1]];
      const id=f.map((a,j)=>{let u=uvs[j][0]*A[0],v=uvs[j][1]*A[1];if(lx)[u,v]=[v,u];return this.v(...K[a],c,o.k||0,u,v,uvs[j][0],uvs[j][1])});this.q(...id)});return this}
  grid(nu,nv,f){const id=[];for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){const g=f(j/nu,i/nv);id.push(this.v(g.p[0],g.p[1],g.p[2],g.c,g.k||0,g.h?g.h[0]:j/nu,g.h?g.h[1]:i/nv,j/nu,i/nv))}for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){const a=i*(nu+1)+j;this.q(id[a],id[a+1],id[a+nu+2],id[a+nu+1])}return this}
  blade(p,d,w,l,bend,c,k=0){ // one two-triangle blade
    const s=V(-d.z,0,d.x);if(s.lengthSq()<1e-6)s.set(1,0,0);s.normalize().multiplyScalar(w);const m=p.clone().addScaledVector(d,l*.55),e=p.clone().addScaledVector(d,l).add(bend);
    const a=this.v(p.x-s.x,p.y-s.y,p.z-s.z,c,k),b=this.v(p.x+s.x,p.y+s.y,p.z+s.z,c,k),x=this.v(m.x+s.x*.7,m.y+s.y*.7,m.z+s.z*.7,c,k,0,0,0,.55),y=this.v(m.x-s.x*.7,m.y-s.y*.7,m.z-s.z*.7,c,k,0,0,0,.55),t=this.v(e.x,e.y,e.z,c,k,0,0,0,1);this.i.push(a,b,x,a,x,y,y,x,t)}
  done(o={}){const g=new T.BufferGeometry(),F=(a,n)=>new T.BufferAttribute(new Float32Array(a),n);g.setAttribute('position',F(this.p,3));g.setAttribute('col',F(this.c,3));g.setAttribute('ink',F(this.k,1));g.setAttribute('huv',F(this.h,2));g.setAttribute('uv',F(this.uv,2));if(this.m)g.setAttribute('morph',F(this.m,3));
    g.setIndex(new T.BufferAttribute(this.p.length/3>65535?new Uint32Array(this.i):new Uint16Array(this.i),1));if(o.normal)g.setAttribute('normal',F(o.normal,3));else{g.computeVertexNormals();if(o.seam!==0)weld(g)}g.computeBoundingSphere();this.p=this.c=this.k=this.h=this.i=this.uv=null;return g}
}
function weld(g){const p=g.attributes.position.array,n=g.attributes.normal.array,m=new Map();for(let i=0;i<p.length;i+=3){const k=(p[i]*2e3|0)+','+(p[i+1]*2e3|0)+','+(p[i+2]*2e3|0);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(i)}
  for(const a of m.values())if(a.length>1){for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const x=a[i],y=a[j];if(n[x]*n[y]+n[x+1]*n[y+1]+n[x+2]*n[y+2]>.35){for(let q=0;q<3;q++){const s=n[x+q]+n[y+q];n[x+q]=n[y+q]=s}}}for(const x of a){const l=Math.hypot(n[x],n[x+1],n[x+2])||1;n[x]/=l;n[x+1]/=l;n[x+2]/=l}}}

const BARK=[[.50,.42,.31],[.44,.40,.31],[.55,.45,.31],[.40,.38,.33]];
// A Rackham sort of tree: buttress roots, a twisting trunk, elbows in every branch.
export function tree(seed,o={}){const r=rng(seed),B=new Build(),H=o.h||9,R=o.r||.55,c=BARK[seed%4],lod=o.lod||0,tips=[];if(o.face)B.m=[];
  const seg=lod?9:o.face?66:18,n=lod?7:o.face?64:16,pts=[];let x=0,z=0,ax=(r()-.5)*.25,az=(r()-.5)*.25;
  const tw=(r()-.5)*2.4,lob=3+(r()*3|0),ph=r()*6.3,hf=o.hf||1.75;
  for(let i=0;i<=n;i++){const t=i/n;const y=H*.62*(o.face?(t<.72?t/.72*(hf+1.3)/(H*.62):mix((hf+1.3)/(H*.62),1,(t-.72)/.28)):t);pts.push({p:V(x,y-.25*(1-t),z),r:R*mix(1,.42,t)*(1+.12*Math.sin(t*9+ph))});if(y>(o.face?hf+1:.8)){ax+=(r()-.5)*.55;az+=(r()-.5)*.55;ax*=.8;az*=.8;x+=ax*H*.62/n;z+=az*H*.62/n}}
  const F=o.face?faceField(R,o.hollow,r):null;
  B.tube(pts,seg,c,{f:(th,t,rr,i)=>{const y=pts[i].p.y,fl=Math.exp(-Math.max(0,y+.2)*(o.face?2.3:1.5)/Math.max(.5,R*1.6));let q=rr*(1+fl*.95*Math.pow(.5+.5*Math.cos(th*lob+ph+tw*t*2),2)+fl*.25);const rg=Math.sin(th*7+tw*t*6+ph)*.5+Math.sin(th*13-tw*t*4)*.35;q*=1+rg*(lod?.05:.075);let k=clamp(-rg*.5-.18)*.8;
    if(F){let a=th-Math.PI/2;if(a>Math.PI)a-=6.2832;if(a<-Math.PI)a+=6.2832;if(Math.abs(a)<1.5){const g=F(Math.sin(a)*rr,y-hf);const w=sm(1.5,1.05,Math.abs(a));
        const base=rr*(1+fl*.35);q=mix(q,base*(1+rg*.02),g.m*w);
        return{r:q+g.d*w*.72,k:Math.max(k*(1-g.m*w),g.k*w),o:V(-Math.cos(th),0,Math.sin(th)).multiplyScalar(g.d*w*.5),c}}
      return{r:q,k,o:V()}}
    return{r:q,k}},hs:1.6,warp:o.face?u=>{const a=u*2-1;return Math.PI/2+Math.sign(a)*(Math.abs(a)<.72?Math.abs(a)/.72*1.15:mix(1.15,Math.PI,(Math.abs(a)-.72)/.28))}:null});
  // branches
  const grow=(p,d,rad,len,lv)=>{const st=lod?4:lv?6:8,q=[];let P=p.clone(),D=d.clone();for(let i=0;i<=st;i++){const t=i/st;q.push({p:P.clone(),r:Math.max(.008,rad*(1-t*.82)*(1+.16*Math.sin(i*2.3+seed)))});D.x+=(r()-.5)*.95;D.y+=(r()-.5)*.8+(lv?.03:.02);D.z+=(r()-.5)*.95;D.normalize();P.addScaledVector(D,len/st);
      if(i>1&&lv<(lod?1:2)&&r()<(lv?.5:.62)){const e=D.clone().add(V((r()-.5)*2,(r()-.2)*1.1,(r()-.5)*2)).normalize();grow(P,e,rad*(1-t*.7)*.55,len*(.35+r()*.3),lv+1)}}
    B.tube(q,lod?4:lv>1?4:lv?6:9,c,{hs:1.6});tips.push(P.clone());if(lv>0)tips.push(q[st>>1].p.clone())};
  const nb=lod?4:6+(r()*3|0);for(let i=0;i<nb;i++){const t=clamp(.52+.5*(i+.5)/nb,0,1),j=Math.min(n,Math.round(t*n)),a=i*2.4+ph;if(o.face&&pts[j].p.y<hf+1.1)continue;grow(pts[j].p,V(Math.cos(a),.35+r()*.6,Math.sin(a)).normalize(),pts[j].r*.62,H*(.24+r()*.2),0)}
  if(!lod){for(let i=0;i<lob+1;i++){const a=i*6.283/(lob+1)+ph*.5+r()*.4;if(o.face&&Math.abs(((a-Math.PI/2+9.42)%6.283)-3.14)<.6)continue;const q=[];let P=V(Math.cos(a)*R*.9,.16,Math.sin(a)*R*.9),D=V(Math.cos(a),-.02,Math.sin(a));for(let k=0;k<8;k++){q.push({p:P.clone(),r:R*.27*(1-k/8)+.02});D.x+=(r()-.5)*.8;D.z+=(r()-.5)*.8;D.normalize();P.addScaledVector(D,R*.55);P.y=.1*Math.sin(k*1.7+a)-k*.02}B.tube(q,7,c,{hs:1.6})}}
  const g=B.done();g.userData.tips=tips;return g}
const mixc=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
// a face pressed out of the bark; x across, y up from the bridge of the nose, scaled to trunk size
function faceField(R,hollow,r){const s=R*.98,as=(r()-.5)*.25,old=.8+r()*.5,nl=.34+r()*.14,ey=.31+r()*.05;const g=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
  return(X,Y)=>{const x=X/s,y=Y/s+as*X/s,ax=Math.abs(x);let d=0,k=0;
    d+=.26*g(ax,y,.33,.33-.18*ax,.30,.09)*old;                       // heavy brow
    d+=.40*g(x,y,.02*Math.sin(y*9),-.10-nl*.4,.10+.09*clamp(-y*2),nl)+.12*g(ax,y,.15,-nl-.08,.075,.07); // long nose
    k=Math.max(k,.9*sm(.5,.8,g(ax,y,.11,-nl-.18,.05,.035)));
    const eye=g(ax,y,ey,.10,.19,.12);d-=.34*eye;const ball=g(ax,y,ey,.075,.085,.06);d+=.17*ball;
    k=Math.max(k,sm(.30,.62,eye)*(1-.95*sm(.45,.7,ball)));k=Math.max(k,sm(.55,.75,g(ax,y,ey-.01,.07,.035,.035)));
    d+=.10*g(ax,y,ey,-.05,.17,.045);k=Math.max(k,.7*sm(.6,.85,g(ax,y,ey+.02,-.115+.12*Math.abs(ax-ey),.17,.022))); // bags
    d+=.17*g(ax,y,.44,-.28,.17,.15);                                    // cheeks
    const fx=ax-.17-.34*clamp(-y-.30);d-=.07*g(fx,y,0,-.52,.035,.22);k=Math.max(k,.8*sm(.5,.85,g(fx,y,0,-.52,.028,.24)));
    if(hollow){const e=1-(x/.46)**2-((y+1.32)/.74)**2;d-=1.0*sm(0,.3,e);k=Math.max(k,sm(.0,.16,e));d+=.20*sm(-.5,0,e)*(1-sm(0,.2,e))}
    else{const my=-.80-.35*ax*ax+.03*Math.sin(x*14);d-=.20*g(x,y,0,my,.34,.05);k=Math.max(k,sm(.3,.6,g(x,y,0,my,.33,.034)));d+=.13*g(x,y,0,-.70,.26,.06)+.16*g(x,y,0,-.94,.24,.08)+.2*g(x,y,0,-1.2,.2,.16)}
    k=Math.max(k,.7*sm(.55,.9,Math.abs(Math.sin((y-.4-.3*ax*ax)*24)))*g(x,y,0,.62,.36,.14));
    return{d:d*s,k,m:clamp(1.25*g(x,y,0,-.25,.66,.95))}}}

// ---- smooth figures: rounded cones joined softly, then skinned to bones
export function figure(def){ // def {bones:{name:[parent,x,y,z]}, prims:[{b,a:[xyz],e:[xyz],r,r2,c,k,hole,sq}], cell, fur}
  const names=Object.keys(def.bones),idx={};names.forEach((n,i)=>idx[n]=i);const W=names.map(n=>{const b=def.bones[n];return V(b[1],b[2],b[3])});
  const P=def.prims.map(q=>{const o=W[idx[q.b]],a=V(...q.a),e=q.e?V(...q.e):a.clone();return{...q,bi:idx[q.b],A:a,E:e,D:e.clone().sub(a),L2:Math.max(1e-9,e.distanceToSquared(a)),r2:q.r2??q.r,k:q.k??def.k??.05,s:q.s||[1,1,1]}});
  const lo=V(9,9,9),hi=V(-9,-9,-9);for(const q of P)if(!q.hole)for(const w of[[q.A,q.r],[q.E,q.r2]]){const m=w[1]*Math.max(...q.s)+.06;lo.min(w[0].clone().addScalar(-m));hi.max(w[0].clone().addScalar(m))}
  const h=def.cell||.03,nx=Math.ceil((hi.x-lo.x)/h)+1,ny=Math.ceil((hi.y-lo.y)/h)+1,nz=Math.ceil((hi.z-lo.z)/h)+1;const one=(q,x,y,z)=>{let px=(x-q.A.x)/q.s[0],py=(y-q.A.y)/q.s[1],pz=(z-q.A.z)/q.s[2];const dx=q.D.x/q.s[0],dy=q.D.y/q.s[1],dz=q.D.z/q.s[2],l=dx*dx+dy*dy+dz*dz;const t=l<1e-9?0:clamp((px*dx+py*dy+pz*dz)/l);px-=dx*t;py-=dy*t;pz-=dz*t;return(Math.sqrt(px*px+py*py+pz*pz)-mix(q.r,q.r2,t))*Math.min(q.s[0],q.s[1],q.s[2])};
  const sdf=(x,y,z)=>{let d=9;for(const q of P){const e=one(q,x,y,z);if(q.hole){const k=q.k,u=clamp(.5-.5*(d+e)/k);d=mix(d,-e,u)+k*u*(1-u)}else{const k=q.k,u=clamp(.5+.5*(d-e)/k);d=mix(d,e,u)-k*u*(1-u)}}return d};
  const f=new Float32Array(nx*ny*nz);for(let k=0,o=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,o++)f[o]=sdf(lo.x+i*h,lo.y+j*h,lo.z+k*h);
  const vi=new Int32Array(nx*ny*nz).fill(-1),pos=[],tri=[];const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];const cr=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=(k*ny+j)*nx+i;let m=0;for(let c=0;c<8;c++)if(f[o+cr[c]]<0)m|=1<<c;if(!m||m===255)continue;let x=0,y=0,z=0,n=0;for(const[a,b]of E){const A=m>>a&1,Bb=m>>b&1;if(A===Bb)continue;const fa=f[o+cr[a]],fb=f[o+cr[b]],t=fa/(fa-fb);x+=mix(a&1,b&1,t);y+=mix(a>>1&1,b>>1&1,t);z+=mix(a>>2&1,b>>2&1,t);n++}vi[o]=pos.length/3;pos.push(lo.x+(i+x/n)*h,lo.y+(j+y/n)*h,lo.z+(k+z/n)*h)}
  const Qd=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?tri.push(a,b,c,a,c,d):tri.push(a,c,b,a,d,c)};const X=1,Y=nx,Z=nx*ny;
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=(k*ny+j)*nx+i,s=f[o]<0;if(s!==f[o+X]<0)Qd(vi[o-Y-Z],vi[o-Z],vi[o],vi[o-Y],s);if(s!==f[o+Y]<0)Qd(vi[o-X-Z],vi[o-X],vi[o],vi[o-Z],s);if(s!==f[o+Z]<0)Qd(vi[o-X-Y],vi[o-Y],vi[o],vi[o-X],s)}
  const nv=pos.length/3,nor=[],col=[],ink=[],huv=[],si=[],sw=[],uv=[];const R=rng(def.seed||3);
  const attr=(x,y,z)=>{const best=[];let c=[0,0,0],cw=0,kk=0;for(const q of P){if(q.hole){const e=one(q,x,y,z);if(e<.012&&q.ink)kk=Math.max(kk,q.ink);if(e<.012&&q.c){c=[c[0]+q.c[0]*50,c[1]+q.c[1]*50,c[2]+q.c[2]*50];cw+=50}continue}const e=Math.max(0,one(q,x,y,z));const w=Math.exp(-e/(q.soft||.022));best.push([w,q.bi]);const w2=Math.exp(-e/.006);if(q.c){c[0]+=q.c[0]*w2;c[1]+=q.c[1]*w2;c[2]+=q.c[2]*w2;cw+=w2}if(q.ink)kk=Math.max(kk,q.ink*w2)}
    const acc=new Map();for(const[w,b]of best)acc.set(b,Math.max(acc.get(b)||0,w));const a=[...acc].sort((p,q)=>q[1]-p[1]).slice(0,4);let s=a.reduce((p,q)=>p+q[1],0)||1;while(a.length<4)a.push([0,0]);return{c:c.map(v=>v/(cw||1)),b:a.map(q=>q[0]),w:a.map(q=>q[1]/s),k:kk}};
  const push=(x,y,z,n,A,k,u,v)=>{nor.push(n.x,n.y,n.z);col.push(...A.c);ink.push(k);huv.push(u,v);uv.push(def.uv?(x-def.uv[0])/def.uv[2]+.5:0,def.uv?(y-def.uv[1])/def.uv[2]+.5:0);si.push(...A.b);sw.push(...A.w)};
  const At=[],Nn=[];for(let i=0;i<nv;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],e=h*.6,n=V(sdf(x+e,y,z)-sdf(x-e,y,z),sdf(x,y+e,z)-sdf(x,y-e,z),sdf(x,y,z+e)-sdf(x,y,z-e)).normalize(),A=attr(x,y,z);At.push(A);Nn.push(n);const hd=def.hd||[.75,.2,.62];push(x,y,z,n,A,A.k,x*hd[0]+y*hd[1]+z*hd[2],y*.9-z*.4+x*.2)}
  if(def.fur){const F=def.fur;for(let i=0;i<F.n;i++){const j=R()*nv|0,A=At[j],n=Nn[j],x=pos[j*3],y=pos[j*3+1],z=pos[j*3+2];const L=F.len(x,y,z)*(.6+R()*.8);if(L<.004)continue;const d=F.dir(x,y,z,n).addScaledVector(n,F.lift||.35).normalize();const s=V().crossVectors(n,d).normalize().multiplyScalar(F.w*(.6+R()*.8)),b=pos.length/3,m=V(x,y,z).addScaledVector(d,L*.5).addScaledVector(n,L*.10),e=V(x,y,z).addScaledVector(d,L);const dk=R()<.16?.6:0,sh=.65+R()*.75,A2={...A,c:A.c.map(v=>v*sh)};
      for(const p of[[x-s.x-n.x*.01,y-s.y-n.y*.01,z-s.z-n.z*.01],[x+s.x-n.x*.01,y+s.y-n.y*.01,z+s.z-n.z*.01],[m.x+s.x*.6,m.y+s.y*.6,m.z+s.z*.6],[m.x-s.x*.6,m.y-s.y*.6,m.z-s.z*.6],[e.x,e.y,e.z]]){pos.push(...p);push(...p,n,A2,dk,999,0)}tri.push(b,b+1,b+2,b,b+2,b+3,b+3,b+2,b+4)}}
  const g=new T.BufferGeometry(),A=(n,a,k,C=Float32Array)=>g.setAttribute(n,new T.BufferAttribute(new C(a),k));A('position',pos,3);A('normal',nor,3);A('col',col,3);A('ink',ink,1);A('huv',huv,2);A('uv',uv,2);A('skinIndex',si,4,Uint8Array);A('skinWeight',sw,4);g.setIndex(new T.BufferAttribute(pos.length/3>65535?new Uint32Array(tri):new Uint16Array(tri),1));g.computeBoundingSphere();return{g,names,bones:def.bones}}
export function rig(fig,mat){const bs={},list=fig.names.map(n=>{const b=new T.Bone();b.name=n;bs[n]=b;return b});let root=null;fig.names.forEach((n,i)=>{const[p,x,y,z]=fig.bones[n];if(p){const q=fig.bones[p];list[i].position.set(x-q[1],y-q[2],z-q[3]);bs[p].add(list[i])}else{list[i].position.set(x,y,z);root=list[i]}});
  mat.defines.HERO=1;const m=new T.SkinnedMesh(fig.g,mat);m.add(root);root.updateMatrixWorld(true);const G=new T.Group();G.add(m);G.updateMatrixWorld(true);m.bind(new T.Skeleton(list));m.frustumCulled=false;for(const b of list)b.userData.p0=b.position.clone();G.userData={bones:bs,mesh:m};return G}
export function conv(geom,c,k=0){const n=geom.attributes.position.count,a=new Float32Array(n*3),i=new Float32Array(n).fill(k),h=new Float32Array(n*2),p=geom.attributes.position.array;for(let j=0;j<n;j++){a.set(c,j*3);h[j*2]=p[j*3]+p[j*3+2]*.7;h[j*2+1]=p[j*3+1]}g2(geom,'col',a,3);g2(geom,'ink',i,1);g2(geom,'huv',h,2);return geom}
const g2=(g,n,a,k)=>g.setAttribute(n,new T.BufferAttribute(a,k));
export function mesh(g,m,p){const q=new T.Mesh(g,m);if(p)q.position.set(...p);return q}
export const LODS=[];
// list of {x,y,z,ry,s,sy,c,ph,rx,rz}; split by place, so far ones are swapped for a light version or skipped
export function scatter(g,mat,list,size=26,o={}){const cells=new Map(),out=new T.Group();for(const o of list){const k=Math.floor(o.x/size)+','+Math.floor(o.z/size);let a=cells.get(k);if(!a)cells.set(k,a=[]);a.push(o)}
  const D=new T.Object3D(),one=(geo,mt,a)=>{const q=geo.clone(),m=new T.InstancedMesh(q,mt,a.length),c=new Float32Array(a.length*4);q.boundingSphere=geo.boundingSphere;a.forEach((o,i)=>{D.position.set(o.x,o.y,o.z);D.rotation.set(o.rx||0,o.ry||0,o.rz||0);D.scale.set(o.s||1,(o.sy||1)*(o.s||1),o.s||1);D.updateMatrix();m.setMatrixAt(i,D.matrix);c.set([...(o.c||[1,1,1]),o.ph??((i*.618)%1)],i*4)});q.setAttribute('icol',new T.InstancedBufferAttribute(c,4));m.computeBoundingSphere();if(mt.userData.noShadow)m.userData.noShadow=1;out.add(m);return m};
  for(const a of cells.values()){const m=one(g,mat,a),L={m,c:m.boundingSphere.center,r:m.boundingSphere.radius,near:o.near||1e9,max:o.max||1e9};if(o.far){L.f=one(o.far,o.farMat||mat,a);L.f.visible=false}LODS.push(L)}return out}
export function lod(p){for(const l of LODS){const d=Math.max(0,l.c.distanceTo(p)-l.r*.6);l.m.visible=d<l.near&&d<l.max;if(l.f)l.f.visible=d>=l.near&&d<l.max}}
