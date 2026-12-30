// Small modelling kit: everything is put together from bevelled boxes, tubes and sheets, in metres.
import*as THREE from'../lib/three.module.js';
export const C=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b];};
export let ATL={};export const setAtlas=a=>{for(const k in a){const[x,y,w,h]=a[k];ATL[k]=[(x+1)/2048,1-(y+h-1)/2048,(x+w-1)/2048,1-(y+1)/2048];}};
// detail: 1,2,3 wood grain along x,y,z ; 4 cardboard ; 5 cloth ; 6 plaster ; 0 plain
export class Geo{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.a=[];this.i=[];this.m=new THREE.Matrix4();this.st=[];this.seed=1;}
  at(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){this.st.push(this.m.clone());this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(s,s,s)));return this;}
  up(){this.m=this.st.pop();return this;}
  v(x,y,z,nx,ny,nz,u,w,c,a){const e=this.m.elements,q=this.p;q.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);const X=e[0]*nx+e[4]*ny+e[8]*nz,Y=e[1]*nx+e[5]*ny+e[9]*nz,Z=e[2]*nx+e[6]*ny+e[10]*nz,l=Math.hypot(X,Y,Z)||1;this.n.push(X/l,Y/l,Z/l);this.u.push(u,w);this.c.push(...c);this.a.push(...a);return q.length/3-1;}
  aux(o){this.seed=(this.seed*7.13+.37)%1;return[o.r??.6,o.m??0,(o.t??0),o.uv?-1:this.seed];}
  box(w,h,d,x,y,z,o={}){ // o: c colour, r rough, m metal, t detail, b bevel, uv {f,s,t,k:*} atlas cells, no: faces to leave out
    const c=typeof o.c==='string'?C(o.c):o.c||[1,1,1],b=Math.min(o.b??.004,Math.min(w,h,d)*.45),H=[w/2,h/2,d/2],a=this.aux(o),a0=[a[0],a[1],o.t0??a[2],a[3]];if(o.ry||o.rx||o.rz)this.at(x,y,z,o.ry,o.rx,o.rz),x=y=z=0,o.pop=1;
    const F=[[0,1,'s'],[0,-1,'s'],[1,1,'t'],[1,-1,'b'],[2,1,'f'],[2,-1,'k']],P=(q)=>[x+q[0],y+q[1],z+q[2]];
    for(const[ax,s,k]of F){if(o.no&&o.no.includes(k+(s>0?'+':'-')))continue;const u=ax===0?2:0,v=ax===1?2:1,cell=o.uv&&(o.uv[k]||(k==='k'&&o.uv.f)||(k==='b'&&o.uv.t)||o.uv['*']),R=cell&&ATL[cell],aa=o.uv&&!R?[a[0],a[1],0,.5]:a,ids=[];
      for(const[su,sv]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[0,0,0];q[ax]=s*H[ax];q[u]=su*(H[u]-b);q[v]=sv*(H[v]-b);const n=[0,0,0];n[ax]=s;let U=(su+1)/2,V=(sv+1)/2;if(ax===0&&s>0)U=1-U;if(ax===2&&s<0)U=1-U;if(ax===1&&s>0)V=1-V;ids.push(this.v(...P(q),...n,R?R[0]+(R[2]-R[0])*U:0,R?R[1]+(R[3]-R[1])*V:0,R?[1,1,1]:c,aa));}
      const flip=(ax===0&&s>0)||(ax===1&&s>0)||(ax===2&&s<0);flip?this.i.push(ids[0],ids[2],ids[1],ids[0],ids[3],ids[2]):this.i.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);}
    if(b>.0008){const cc=o.uv?(typeof o.c==='string'?C(o.c):o.c||[.8,.78,.74]):c,ab=o.uv?[a[0],a[1],0,.5]:a;
      for(let ax=0;ax<3;ax++){const u=(ax+1)%3,v=(ax+2)%3;for(const su of[-1,1])for(const sv of[-1,1]){const n=[0,0,0];n[u]=su;n[v]=sv;const Q=[[-1,0],[1,0],[1,1],[-1,1]].map(([e,k])=>{const q=[0,0,0];q[ax]=e*(H[ax]-b);q[u]=su*(H[u]-(k?b:0));q[v]=sv*(H[v]-(k?0:b));return this.v(...P(q),...n,0,0,cc,ab);});su*sv<0?this.i.push(Q[0],Q[1],Q[2],Q[0],Q[2],Q[3]):this.i.push(Q[0],Q[2],Q[1],Q[0],Q[3],Q[2]);}}
      for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1]){const n=[sx,sy,sz],T=[[1,0,0],[0,1,0],[0,0,1]].map(t=>this.v(...P([sx*(H[0]-(t[0]?0:b)),sy*(H[1]-(t[1]?0:b)),sz*(H[2]-(t[2]?0:b))]),...n,0,0,cc,ab));sx*sy*sz>0?this.i.push(...T):this.i.push(T[0],T[2],T[1]);}}
    if(o.pop){this.up();delete o.pop;}return this;}
  lathe(pr,x,y,z,o={}){ // pr: [radius,height] pairs, turned round y
    const N=o.n||18,c=typeof o.c==='string'?C(o.c):o.c||[1,1,1],a=this.aux(o),R=o.uv&&ATL[o.uv];
    for(let k=0;k<pr.length-1;k++){const[r0,y0]=pr[k],[r1,y1]=pr[k+1],nr=y1-y0,ny=r0-r1,L=Math.hypot(nr,ny)||1,wrap=R&&Math.abs(y1-y0)>.02&&k===(o.k??1),I=[];for(let i=0;i<=N;i++){const t=i/N*2*Math.PI,s=Math.sin(t),q=Math.cos(t),aa=wrap?[a[0],a[1],0,-1]:o.uv?[a[0],a[1],0,.5]:a,cc=wrap?[1,1,1]:c,U=wrap?R[0]+(R[2]-R[0])*(i/N):0;I.push([this.v(x+s*r0,y+y0,z+q*r0,s*nr/L,ny/L,q*nr/L,U,wrap?R[1]:0,cc,aa),this.v(x+s*r1,y+y1,z+q*r1,s*nr/L,ny/L,q*nr/L,U,wrap?R[3]:0,cc,aa)]);}
      for(let i=0;i<N;i++){const[A,B]=I[i],[D,E]=I[i+1];this.i.push(A,D,E,A,E,B);}}return this;}
  tube(r,h,x,y,z,o={}){return this.lathe([[0,0],[r,0],[r,h],[0,h]],x,y,z,{...o,k:1});}
  pillow(w,h,d,cell,cellb,o={}){ // a foil packet: flat crimped ends, fat middle
    const R=ATL[cell],a=[o.r??.34,o.m??.10,0,-1],NX=4,NY=8;for(const s of[1,-1]){const I=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=i/NX,v=j/NY,e=.055,k=v<e||v>1-e?0:Math.pow(Math.sin((v-e)/(1-2*e)*Math.PI),.5),f=(x,y)=>{const kk=y<e||y>1-e?0:Math.pow(Math.max(0,Math.sin((y-e)/(1-2*e)*Math.PI)),.5);return kk*Math.pow(Math.max(0,Math.sin(x*Math.PI)),.55)*d/2;},z=f(u,v),dx=(f(Math.min(1,u+.05),v)-f(Math.max(0,u-.05),v))/.1/w,dy=(f(u,Math.min(1,v+.05))-f(u,Math.max(0,v-.05)))/.1/h,U=s>0?u:1-u;
        I.push(this.v((u-.5)*w,v*h,s*z,-dx*s*s*s*(s>0?1:-1)*s,-dy,s,R[0]+(R[2]-R[0])*U,R[1]+(R[3]-R[1])*v,[1,1,1],a));}
      for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const A=I[j*(NX+1)+i],B=A+1,D=A+NX+1,E=D+1;s>0?this.i.push(A,B,E,A,E,D):this.i.push(A,E,B,A,D,E);}}return this;}
  quad(w,h,x,y,z,o={}){return this.box(w,h,.002,x,y,z,{b:0,...o});}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('col',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('aux',new THREE.Float32BufferAttribute(this.a,4));g.setIndex(this.i);return g;}
}
