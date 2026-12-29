// The land as numbers: height, section-line roads, fields and what stands where. No drawing here.
export const CELL=800,N=22,HALF=N*CELL/2,GR=40,GN=N*CELL/GR+1,Q=N*2;
export const PAV=2,HWY=3,DIRT=1;// road kinds
export class Land{
 constructor(seed,opt={}){let s=seed*7919+13;const R=this.R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<9;i++)R();this.seed=seed;
  const P=[];for(let i=0;i<9;i++){const l=i<4?2600+R()*2600:760+R()*700,a=R()*6.283,A=i<4?6.5:1.5;P.push([Math.cos(a)*6.283/l,Math.sin(a)*6.283/l,R()*6.283,A*(.6+R()*.6)])}
  const h=this.h=new Float32Array(GN*GN);for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const x=i*GR-HALF,z=j*GR-HALF;let v=0;for(const[a,b,c,d]of P)v+=Math.sin(a*x+b*z+c)*d;h[j*GN+i]=v}
  // roads: node (i,j) sits at (i-N/2)*CELL. ew[j][i] runs east from it, ns[j][i] runs south
  const M=N+1;this.M=M;this.ew=new Uint8Array(M*M);this.ns=new Uint8Array(M*M);const hr=N/2+2,hc=N/2-1;this.hr=hr;
  for(let j=0;j<M;j++)for(let i=0;i<M;i++){const k=j*M+i;this.ew[k]=j===hr?HWY:j%4===(hr%4)?PAV:R()<.9?DIRT:0;this.ns[k]=i===hc?PAV:(i-hc)%5===0?PAV:R()<.88?DIRT:0}
  // quarter-section fields: 0 pasture, 1 ripe wheat, 2 green wheat, 3 plowed red dirt, 4 row crop, 5 hay
  this.f=new Uint8Array(Q*Q);this.fv=new Uint8Array(Q*Q);for(let k=0;k<Q*Q;k++){const r=R();this.f[k]=r<.27?0:r<.52?1:r<.68?2:r<.80?3:r<.92?4:5;this.fv[k]=R()*255}
  this.objs=[];this.lines=[];this.yd=new Float32Array(N*N*8);{let q=seed*3571+29;this.R2=()=>(q=(q*16807)%2147483647)/2147483647}this.place(R)}
 height(x,z){const u=(x+HALF)/GR,v=(z+HALF)/GR,i=Math.max(0,Math.min(GN-2,u|0)),j=Math.max(0,Math.min(GN-2,v|0)),a=u-i,b=v-j,h=this.h,k=j*GN+i;// same diagonal as the drawn ground
  return a+b<1?h[k]+(h[k+1]-h[k])*a+(h[k+GN]-h[k])*b:h[k+GN+1]+(h[k+GN]-h[k+GN+1])*(1-a)+(h[k+1]-h[k+GN+1])*(1-b)}
 field(x,z){const i=Math.max(0,Math.min(Q-1,(x+HALF)/400|0)),j=Math.max(0,Math.min(Q-1,(z+HALF)/400|0));return this.f[j*Q+i]}
 // nearest road: its kind and how far from its middle line
 road(x,z,o={}){const i=Math.round((x+HALF)/CELL),j=Math.round((z+HALF)/CELL),dx=Math.abs(x+HALF-i*CELL),dz=Math.abs(z+HALF-j*CELL),M=this.M;let k=0,d=1e9,ax=0,q=0;const a=Math.min(M-1,Math.max(0,Math.floor((x+HALF)/CELL))),b=Math.min(M-1,Math.max(0,Math.floor((z+HALF)/CELL)));
  if(j>=0&&j<M&&this.ew[j*M+a]){k=this.ew[j*M+a];d=dz;ax=0}if(i>=0&&i<M&&this.ns[b*M+i]&&(q=this.ns[b*M+i],(d<WID[k]&&dx<WID[q]&&q!==k)?q>k:dx-WID[q]<d-(k?WID[k]:0))){k=this.ns[b*M+i];d=dx;ax=1}o.k=k;o.d=d;o.ax=ax;o.on=k>0&&d<WID[k];return o}
 place(R){const O=this.objs,M=this.M,add=(t,x,z,r=0,s=1)=>{O.push({t,x,z,r,s,y:this.height(x,z),up:1})},pos=i=>(i-N/2)*CELL,rnd=(a,b)=>a+R()*(b-a);
  // the town: along the highway, east of the middle
  const tj=this.hr,ti=N/2-4;this.town={x:pos(ti)+400,z:pos(tj),r:520};const tx=this.town.x,tz=this.town.z;
  for(const s of[-1,1])for(let k=0;k<15;k++){const x=tx-370+k*52;if(k%5===4){for(let q=1;q<4;q++)add('house'+(q%3),x+rnd(-4,4),tz+s*(60+q*58),R()*4|0?0:1.57,rnd(.9,1.1));continue}add(k>4&&k<11?'shop'+((k+(s>0))%2):'house'+(R()*3|0),x+rnd(-3,3),tz+s*rnd(24,30),s>0?Math.PI:0);if(R()<.7)add('tree'+(R()*2|0),x+rnd(12,24),tz+s*rnd(38,60),R()*6,rnd(.7,1.1));add('house'+(R()*3|0),x+rnd(-4,4),tz+s*rnd(78,90),s>0?0:Math.PI)}
  add('water',tx+60,tz-150);add('elev',tx-330,tz+120,0);add('church',tx+300,tz-60,0);
  const inTown=(x,z)=>Math.abs(x-tx)<460&&Math.abs(z-tz)<270;this.inTown=inTown;
  // farms, trees and field furniture, section by section
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x0=pos(i),z0=pos(j);
   if(R()<.42){const s=R()<.5?1:-1,k=this.ew[j*M+i],fx=x0+rnd(120,680),fz=z0+rnd(62,84);if(k&&!inTown(fx,fz)){// the drive leaves the road beside the house and bends to the barn
     const xd=fx+s*13.5,hv=R()*3|0;add('house'+hv,fx,fz,Math.PI);const bv=R()*2|0,bx=fx+s*rnd(38,50),bz=fz+rnd(22,40),br=R()<.5?0:1.57;add('barn'+bv,bx,bz,br);this.yd.set([fx,fz,s,hv+1,bx,bz,br,bv],(j*N+i)*8);
     if(R()<.6)add('bin',fx+s*rnd(58,66),fz+rnd(0,12));if(R()<.45)add('bin',fx+s*rnd(66,72),fz+rnd(14,22));if(R()<.35)add('silo',fx+s*rnd(36,42),fz+58);if(R()<.4)add('mill',fx-s*rnd(26,36),fz+rnd(8,30));for(let q=0;q<9;q++){let x=fx+rnd(-46,46);const v=(R()*2|0),z=fz+(R()<.4?rnd(-22,-14):rnd(26,72));if(Math.abs(x-xd)<5)x-=s*11;add('tree'+v,x,z,R()*6,rnd(.6,1.15))}if(R()<.6)add('shed',fx-s*rnd(20,30),fz+rnd(26,44),R()*3);
     const W=WID[k],R2=this.R2;add('mbox',xd+s*3.4,z0+W+1.3,Math.PI);add('tank',fx-s*(15+R2()*3),fz+6+R2()*8,R2()<.5?0:1.57);
     for(const e of[-1,1])for(let q=0;q<2+R2()*2;q++)add('bush',fx+e*(2.6+q*1.35+R2()*.5),fz-(hv===1?6.9:hv===0?(e>0?7.4:4.9):4.9)-R2()*.3,R2()*6,.55+R2()*.32)}}
   // shelter belts along quarter lines
   if(R()<.30){const v=R()<.5,n=16+R()*24|0,a=rnd(40,140),t=R()<.45?'cedar':'tree';for(let q=0;q<n;q++){const u=a+q*rnd(12.5,14.5),w=392+rnd(-4,4),x=x0+(v?w:u),z=z0+(v?u:w);if(u<760&&!inTown(x,z))add(t==='cedar'?t:t+(R()*2|0),x,z,R()*6,rnd(.65,1.15))}}
   // a wooded draw
   if(R()<.13){let x=x0+rnd(60,300),z=z0+rnd(60,300),a=rnd(.2,1.3);for(let q=0;q<46;q++){x+=Math.cos(a)*9;z+=Math.sin(a)*9;a+=rnd(-.35,.35);const px=x+rnd(-14,14),pz=z+rnd(-14,14);if(this.road(px,pz).d>22&&!inTown(px,pz))add('tree'+(R()*2|0),px,pz,R()*6,rnd(.5,1.2))}}
   for(let q=0;q<4;q++){const qx=x0+(q&1?600:200),qz=z0+(q&2?600:200),f=this.field(qx,qz);if(inTown(qx,qz))continue;
    if(f===0){if(R()<.35)add('jack',qx+rnd(-110,110),qz+rnd(-110,110),R()*6);for(let e=0,n=R()*4|0;e<n;e++)add('tree'+(R()*2|0),qx+rnd(-150,150),qz+rnd(-150,150),R()*6,rnd(.5,1.1))}
    if(f===5||f===1&&R()<.25)for(let e=0;e<13;e++)add('bale',qx+rnd(-160,160),qz+rnd(-160,160),R()*6);
    if((f===2||f===4)&&R()<.4)add('pivot',qx,qz,R()*6)}
   if(i>3&&i<9&&j<8&&j>4)add('turb',x0+400+rnd(-60,60),z0+400+rnd(-60,60),-2.2);
   // power poles along some roads
   for(const v of[0,1]){const k=(v?this.ns:this.ew)[j*M+i];if(k&&(k>=PAV||((i*7+j*13+v)%3===0))){const L=[];for(let q=0;q<16;q++){const u=25+q*50,x=x0+(v?13.5:u),z=z0+(v?u:-13.5);const o={t:'pole',x,z,r:v?1.5708:0,s:1,y:this.height(x,z),up:1};O.push(o);L.push(o)}this.lines.push(L)}
    // fences around pasture
    if(k)for(const s of[-1,1]){const w=12.5,x=v?x0+s*w:x0+200,z=v?z0+200:z0+s*w,x2=v?x0+s*w:x0+600,z2=v?z0+600:z0+s*w;for(const[a,b,e]of[[x,z,0],[x2,z2,400]])if(this.field(a+(v?s*20:0),b+(v?0:s*20))===0&&!inTown(a,b))for(let q=0;q<8;q++){const u=e+25+q*50,Y=(j*N+i)*8,xd=!v&&s>0&&this.yd[Y+3]?this.yd[Y]+this.yd[Y+2]*13.5-x0:-999;if(Math.abs(xd-u)<30){for(let m=0;m<12;m++){const h=u-22.9+m*4.17;if(Math.abs(h-xd)>5.2)add('fbay',x0+h,z0+s*w,0)}continue}add('fence',x0+(v?s*w:u),z0+(v?u:s*w),v?1.5708:0)}}}
   // stop signs on dirt roads meeting pavement
   if(this.ns[j*M+i]===DIRT&&this.ew[j*M+i]>=PAV)add('stop',x0+6.5,z0+11,0);
   if(i===N/2-3&&j===this.hr)add('shield',x0+90,z0+8.6,1.57)}
  // one mile markers, signs of town
  add('sign',tx-560,tz+9.5,1.57)}
}
export const WID=[0,4.0,4.6,6.4];
