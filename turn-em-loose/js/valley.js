// Peaceful Valley: the club's own ground in southwest Itawamba County, Mississippi, at real size, from the club's own map.
// It is too big for one hunt, so it is split into areas of 1 km. x runs east, z runs south, metres from the middle of the drive.
// Hills are public elevation, woods are winter 2026 satellite pictures, and each hunting road follows the track you can see from the air.
import {noise,fbm,ss,lerp,clamp} from './util.js?v=26';
export const DRIVEKEY='turn-em-loose-drive';
// id, name, where its middle is on the club (metres), and what is there
export const DRIVES=[["slip", "Slip-N-Slide", -1770, 150, "Slip-N-Slide, 4-Wheeler, Christian and Frank roads, both sides of Deer Hill Road."], ["a01", "North J.I.", 1670, 280, "Trails: Spare Tire, Barrel, J.I. spur and Heavy Stand."], ["a02", "Rogers", -420, -800, "Trails: Pen spur, Mule short, Wheelbarrow and Rogers fork."], ["a03", "Deer Hill", -1280, -1790, "Trails: Hershey, Hershey east fork and Mule."], ["a04", "Cooley", 1500, -760, "Trails: Brick House spur."], ["a05", "Spider", -530, 3270, "Trails: Sandhill, Bumpity-Bump and Left Fork."], ["a06", "Carpenter Ridge", 1320, 2960, "Trails: Preachers Stand, 8-Ball and Buzzard."], ["a07", "Mt Dew", -120, 190, "Trails: 1st Foodplot, 2nd Foodplot and Ramage."], ["a08", "Austin north", -2260, -810, "Trails: Slip-N-Slide, Slide 2, Slide 3 and Slide 1."], ["a09", "Carpenter", -520, 5980, "Trails: Carpenter 3rd, Pole and Carpenter fork."], ["a10", "Mule right fork", 430, -1700, "Trails: Mule."], ["a11", "South J.I.", 1280, 1190, "Trails: Lester 3, Lester 2, Lester 1 and Devall."], ["a12", "Big Hill", 660, 5750, "Trails: Little Red Hill and Carpenter."], ["a13", "White Rock", -1130, 2000, "Trails: White Rock left and White Rock right."], ["a14", "99", 1290, 3970, "Trails: Burdine Express and Preachers Stand."], ["a15", "Overall", 400, 4080, "Trails: Burdine Express."], ["a16", "Treestand", -1350, -860, "Trails: Austin north, Austin, Wheelbarrow and 4-Wheeler."], ["a17", "Bladey", -1010, 190, "Trails: Ramage, 4-Wheeler, Jef and Frank."], ["a18", "Burdine Express", 1410, 4880, "Trails: Shingle, Bobcat, Shingle south and South Line."], ["a19", "Sandhill", -1330, 2910, "Trails: Bumpity-Bump, Herschel, White Rock and Spider."], ["a20", "Mule", -310, -1790, "Trails: Craper, Saltlick, Craper left and Lake."], ["a21", "Shoot Out", 370, 1120, "Trails: North J.I.."], ["a22", "Squirrel", 360, 3160, "Trails: 99 and Spider."], ["a23", "Bare", 760, 270, "Trails: North J.I., Mt Dew, Heavy Stand and Barrel."], ["a24", "Jef", -940, 990, "Trails: White Rock and Ramage."], ["a25", "Brick House", 2510, -260, "Trails: North J.I.."], ["a26", "Ticket", -170, 5150, "Trails: Carpenter, Carpenter 1st and Carpenter 2nd."], ["a27", "Hershey", -2240, -1850, "Trails: Hershey west fork, Rankin Extension, Rankin and Hershey middle fork."], ["a28", "P. Ground", 500, -770, "Trails: Rogers and Rogers fork."], ["a29", "Pole", -1070, 5390, "Trails: Ticket, Ticket fork, Carpenter 3rd and Carpenter fork."], ["a30", "TV", 410, 2140, "Trails: Carpenter Ridge, 1st Foodplot, 2nd Foodplot and TV fork."], ["a31", "Christian", -1630, 1080, "Trails: Frank, Frank fork, Frank left and Jef."]];
let pick=null;try{pick=localStorage.getItem(DRIVEKEY)}catch{}{const q=new URLSearchParams(location.search).get('area');if(q)pick=q}
export let DRIVE=DRIVES.some(d=>d[0]===pick)?pick:'slip';
// one area is laid out at a time. Everything below that hangs on it is worked out again by set(), so driving on needs no new page
const V=new URL(import.meta.url).search,got=new Map(),get=id=>got.get(id)||got.set(id,fetch(new URL(`../assets/pv-${id}.json${V}`,import.meta.url)).then(r=>{if(!r.ok)throw new Error(id);return r.json()}).catch(e=>{got.delete(id);throw e})).get(id);
export const LINE=500,HALF=580;
let D,S,K,GROUND,CLASS,ROADS,CREEKS,G,GR;export let DECKS;
const readG=()=>{const u=Uint8Array.from(atob(GROUND),c=>c.charCodeAt(0));return Float32Array.from(new Int16Array(u.buffer),v=>v/100)};
// the same hills with the bumps taken out, which is how a road grader leaves them
const smoothG=()=>{let a=G;for(let r=0;r<2;r++){const b=new Float32Array(K*K);for(let j=0;j<K;j++)for(let i=0;i<K;i++){let s=0,n=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const x=i+u,y=j+v;if(x<0||y<0||x>=K||y>=K)continue;s+=a[y*K+x];n++}b[j*K+i]=s/n}a=b}return a};
function quad(T,x,z){const c=(K-1)/2,u=clamp(x/S+c,1,K-2.01),v=clamp(z/S+c,1,K-2.01),i=Math.round(u),j=Math.round(v),a=u-i,b=v-j,x0=.5*(.5-a)**2,x1=.75-a*a,x2=.5*(.5+a)**2;let h=0;for(let q=0;q<3;q++){const k=(j+q-1)*K+i,w=q?q===1?.75-b*b:.5*(.5+b)**2:.5*(.5-b)**2;h+=w*(T[k-1]*x0+T[k]*x1+T[k+1]*x2)}return h}
// the lie of the land with nothing on it
export const ground=(x,z)=>quad(G,x,z);
// a smooth curve through traced points, one point every few metres
function curve(P,step=5){const o=[],n=P.length;for(let i=0;i<n-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)],m=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/step));for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-3*c[q]+d[q]-a[q])*t3)))}}o.push(P[n-1].slice());return o}
// short pieces of line, kept by 20 m square so the nearest one is quick to find
const CELL=20,NC=Math.ceil(HALF*2/CELL)+8,cellOf=(x,z)=>{const i=Math.floor((x+HALF)/CELL)+4,j=Math.floor((z+HALF)/CELL)+4;return i<0||j<0||i>=NC||j>=NC?-1:j*NC+i};
class Lines{constructor(reach){this.r=reach;this.c=new Map()}
 add(P,kind,at){for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],s={x:a[0],z:a[1],u:b[0]-a[0],v:b[1]-a[1],kind,p0:at?at[i]:0,p1:at?at[i+1]:0,i,P};s.q=s.u*s.u+s.v*s.v||1;const r=this.r;for(let x=Math.floor((Math.min(a[0],b[0])-r)/CELL);x<=Math.floor((Math.max(a[0],b[0])+r)/CELL);x++)for(let z=Math.floor((Math.min(a[1],b[1])-r)/CELL);z<=Math.floor((Math.max(a[1],b[1])+r)/CELL);z++){const k=cellOf(x*CELL+1,z*CELL+1);if(k<0)continue;let L=this.c.get(k);if(!L)this.c.set(k,L=[]);L.push(s)}}}
 // fills o with the nearest point of each kind that is asked for: distance, place, value carried along the line
 near(x,z,o,kind){o.d=99;const L=this.c.get(cellOf(x,z));if(L)for(const s of L){if(kind!==undefined&&s.kind!==kind)continue;const t=clamp(((x-s.x)*s.u+(z-s.z)*s.v)/s.q),px=s.x+s.u*t,pz=s.z+s.v*t,d=Math.hypot(x-px,z-pz);if(d<o.d){o.d=d;o.x=px;o.z=pz;o.at=s.p0+(s.p1-s.p0)*t;o.s=s;o.t=t}}return o}}
// kind 0 is a graded gravel road, 1 is a two-rut trail
export let WAYS,CREEKLINES;let RD,CK;
const lines=()=>{WAYS=ROADS.map(([name,t,P])=>({name,t,kind:t==='trail'?1:0,w:t==='road'?1:.8,P:curve(P)}));
 RD=new Lines(20);CK=new Lines(40);for(const w of WAYS)RD.add(w.P,w.kind);
 CREEKLINES=CREEKS.map(([name,P])=>({name,L:P.map(([x,z,b])=>[x,z,b-1.15+.38])}));
 for(const[,P]of CREEKS)CK.add(P,0,P.map(p=>p[2]))};
const o0={},o1={},oc={};

// metres to the middle of the nearest road or trail a truck can use, 99 when there is none within 20 m
export const roadD=(x,z)=>RD.near(x,z,o0).d;
// metres to the nearest creek. Where a road goes over, the creek is in a pipe and there is nothing to ford
export const creekD=(x,z)=>{const d=CK.near(x,z,oc).d;return d<12&&RD.near(x,z,o0).d<4?99:d};
const deckAt=(x,z,p=0)=>{let k=99;for(const[a,b,r]of DECKS)k=Math.min(k,Math.hypot(x-a,z-b)-r-p);return k};
// how far inside (below 0) or outside a kind of ground, from the 10 m cover picture
const M=10,NM=HALF*2/M,BIG=1e6;let CL;
function edt(f){const n=NM,d=new Float32Array(n),v=new Int32Array(n),z=new Float32Array(n+1),g=new Float32Array(n),line=(at,st)=>{for(let q=0;q<n;q++)g[q]=f[at+q*st];let k=0;v[0]=0;z[0]=-BIG;z[1]=BIG;for(let q=1;q<n;q++){let s;do{const r=v[k];s=(g[q]+q*q-g[r]-r*r)/(2*q-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=BIG}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;f[at+q*st]=(q-v[k])**2+g[v[k]]}};for(let x=0;x<n;x++)line(x,n);for(let y=0;y<n;y++)line(y*n,1);return f}
const plot=(...ks)=>{const a=new Float32Array(NM*NM),b=new Float32Array(NM*NM);let any=0;for(let i=0;i<a.length;i++){const y=ks.includes(CL[i]);any|=y;a[i]=y?0:BIG;b[i]=y?BIG:0}if(!any)return()=>40;edt(a);edt(b);const F=new Float32Array(NM*NM),Q=new Float32Array(NM*NM);for(let i=0;i<F.length;i++)Q[i]=clamp((Math.sqrt(a[i])-Math.sqrt(b[i]))*M,-60,60);
 // round the steps off the squares
 for(let j=0;j<NM;j++)for(let i=0;i<NM;i++){let s=0,w=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const x=i+u,y=j+v;if(x<0||y<0||x>=NM||y>=NM)continue;const k=u&&v?1:u||v?2:4;s+=Q[y*NM+x]*k;w+=k}F[j*NM+i]=s/w}
 return(x,z)=>{const u=clamp((x+HALF)/M-.5,0,NM-1.001),v=clamp((z+HALF)/M-.5,0,NM-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*NM+i;return(F[k]*(1-a)+F[k+1]*a)*(1-b)+(F[k+NM]*(1-a)+F[k+NM+1]*a)*b}};
let pl,sm,cu,yo,dr,gl;const edge=(x,z)=>(noise(x*.045,z*.045)-.5)*7;
export const inPines=(x,z)=>Math.max(pl(x,z),2-dr(x,z)),inCut=(x,z)=>cu(x,z);
// young plantation pines are half the size of the old ones
export const pineSize=(x,z)=>sm(x,z)<0?.62:1;
export function cover(x,z){
 const r=RD.near(x,z,o0,0).d,s=RD.near(x,z,o1,1).d,dk=deckAt(x,z),c=CK.near(x,z,oc),A=Math.abs,
  // ragged edges only cost anything where there is an edge
  w=r<16||s<9||dk<9||c.d<22||A(yo(x,z))<8||A(cu(x,z))<16||A(dr(x,z))<16?(fbm(x*.035,z*.035)-.5)*16:0,wet=c.d<40?ss(8,60,(c.s.i+c.t)*8):0,cd=c.d;
  const young=1-ss(-3,3,yo(x,z)),cut=1-ss(-3,3,inCut(x,z)+w*.2),shoulder=1-ss(9.5,12.5,r+w*.10),spur=Math.max(1-ss(4.2,6.4,s+w*.06),1-ss(2,6,dk+w*.1)),creek=(1-ss(1.7,4.6,cd))*wet*ss(3.5,6,Math.min(r,s)),gas=1-ss(-2,4,gl(x,z));
 const lane=Math.max(shoulder,spur),rut=(d,h=.42,g=.85)=>1-ss(h*.6,h*1.3,Math.abs(d-g)),
  road=Math.max((1-ss(2.6,3.9,r+w*.05))*(.62+.38*rut(r,.5,1.1)),rut(s,.4)*.62,(1-ss(-4,0,dk+w*.12))*.72);
 const open=Math.max(lane,cut,gas),pines=(1-ss(-3,3,inPines(x,z)))*(1-lane),swamp=Math.max(1-ss(-3,5,dr(x,z)+w*.2),(1-ss(9,16,cd+w*.3))*wet)*(1-open);
 return{spur,field:gas*(1-lane),cut:cut*(1-lane)*(1-gas),young,lane,road,creek,pond:0,pines,swamp,meadow:0,timber:Math.max(0,1-Math.max(open,ss(.4,.9,creek)))}}
export function height(x,z,k){
 let h=ground(x,z)+(fbm(x*.028,z*.028)-.5)*.9;k=k||cover(x,z);const c=CK.near(x,z,oc);
 if(c.d<40){const t=ss(0,60,(c.s.i+c.t)*8)*ss(4,9,Math.min(RD.near(x,z,o1,1).d,RD.near(x,z,o0,0).d));h=lerp(h,c.at+(h-c.at)*.4,.75*t*(1-ss(4,24,c.d)));h-=1.15*t*(1-ss(1,4.8,c.d))}
 // the pens stand on leveled ground
 for(const p of D.pens){const d=Math.hypot(x-p[1],z-p[2]);if(d<17)h=lerp(h,ground(p[1],p[2]),1-ss(8,17,d))}
 const s=RD.near(x,z,o1,1);let q=s.d<9?quad(GR,s.x,s.z):0,a=1-ss(2.6,8.5,s.d);if(a>0)h=lerp(h,q,a);
 const r=RD.near(x,z,o0,0);if(r.d<14){q=quad(GR,r.x,r.z);h=lerp(h,q,1-ss(4,13.5,r.d))}
 h+=(noise(x*.4,z*.4)-.5)*.14-(k.road>.4?.07*k.road:0)+(k.cut>.5?(noise(x*.22+9,z*.22)-.5)*.5*k.cut*(1-k.young*.6):0);
 return h}
// where every road runs, for the ground shader: the way to the middle of it, what kind it is, and how bare the ground is
export function roadMap(N=1280){const D=new Uint8Array(N*N*4),P=2*HALF/N;for(let i=0;i<N*N;i++){D[i*4]=D[i*4+1]=255;D[i*4+2]=0}
 const F=new Float32Array(N*N).fill(8);for(const w of WAYS)for(let n=0;n<w.P.length-1;n++){const[a,b]=[w.P[n],w.P[n+1]],u=b[0]-a[0],v=b[1]-a[1],q=u*u+v*v||1,I=t=>clamp(Math.round((t+HALF)/P-.5),0,N-1);
  for(let j=I(Math.min(a[1],b[1])-8);j<=I(Math.max(a[1],b[1])+8);j++)for(let i=I(Math.min(a[0],b[0])-8);i<=I(Math.max(a[0],b[0])+8);i++){const x=(i+.5)*P-HALF,z=(j+.5)*P-HALF,t=clamp(((x-a[0])*u+(z-a[1])*v)/q),dx=x-a[0]-u*t,dz=z-a[1]-v*t,d=Math.hypot(dx,dz)+(w.kind?1.2:0),k=j*N+i;if(d<F[k]){F[k]=d;D[k*4]=127.5+dx/8*127;D[k*4+1]=127.5+dz/8*127;D[k*4+2]=w.kind?0:255}}}
 for(const[a,b,r]of DECKS)for(let j=((b-r-3+HALF)/P|0);j<=(b+r+3+HALF)/P;j++)for(let i=((a-r-3+HALF)/P|0);i<=(a+r+3+HALF)/P;i++)if(i>=0&&j>=0&&i<N&&j<N)D[(j*N+i)*4+3]=Math.max(D[(j*N+i)*4+3],255*(1-ss(r-4,r,Math.hypot((i+.5)*P-HALF-a,(j+.5)*P-HALF-b))));return{D,N}}
// walk along a road from the point nearest p. dir picks which way
const way=n=>WAYS.find(w=>w.name===n);
export const along=(n,p,dir,dist)=>alongP(way(n).P,p,dir,dist);
function alongP(P,p,dir,dist){let b=0,bd=1e9;P.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;b=i}});let i=b,L=0;while(i+dir>=0&&i+dir<P.length&&L<dist){L+=Math.hypot(P[i+dir][0]-P[i][0],P[i+dir][1]-P[i][1]);i+=dir}const e=P[Math.min(P.length-1,i+1)],f=P[Math.max(0,i-1)],l=Math.hypot(e[0]-f[0],e[1]-f[1])||1;return{x:P[i][0],z:P[i][1],fx:(e[0]-f[0])/l*dir,fz:(e[1]-f[1])/l*dir}}
export let STANDS,COVERS,WILD,DRAWS,RADIOS,LABELS,TITLE,PENS,CLUB,HOLES,EXITS;
// is this somebody else's land? Public roads are open to everybody
const within=(P,x,z)=>{let s=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)s=!s}return s};
export const posted=(x,z)=>!(CLUB.some(p=>within(p,x,z))&&!HOLES.some(p=>within(p,x,z)))&&RD.near(x,z,o0,0).d>9&&RD.near(x,z,o1,1).d>6;
export const PINEBOX=[-HALF,HALF,-HALF,HALF],PINEROW=[5.4,4.3],hardwood=(x,z)=>.12*(1-ss(0,40,dr(x,z)))+.02;
// the truck waits on the road by the cast, pointed toward your stand
export function park(cv,st){let w=null,b=1e9;for(const q of WAYS){const a=alongP(q.P,cv.cast,1,0),d=Math.hypot(a.x-cv.cast[0],a.z-cv.cast[1]);if(d<b){b=d;w=a}}const s=w.fx*(st.x-w.x)+w.fz*(st.z-w.z)<0?-1:1;return{x:w.x,z:w.z,h:Math.atan2(w.fx*s,-w.fz*s)}}
export const GATES=[],BRIDGEAT=null,POLES=null,GAS=null,BREAK=null,RAIL=null,SPURS=[],GLROAD='',GLLANES='';
export const NOFORD='That branch will swallow a truck. Go around by the road.',ATLINE='That’s as far as this drive goes.';
// ---- lay out one area. The module that uses this one is told by its caller
const set=d=>{D=d;DRIVE=d.id;({S,K,G:GROUND,C:CLASS,ways:ROADS,decks:DECKS,creeks:CREEKS}=d);G=readG();GR=smoothG();lines();CL=Uint8Array.from(atob(CLASS),c=>c.charCodeAt(0));pl=plot(2,3);sm=plot(3);cu=plot(4,7);yo=plot(7);dr=plot(8);gl=plot(9);
 ({stands:STANDS,covers:COVERS,wild:WILD,draw:DRAWS,radios:RADIOS,labels:LABELS,title:TITLE,pens:PENS,club:CLUB,holes:HOLES}=d);EXITS=d.exits||{roads:[],edge:''}};
export const load=async id=>{const d=await get(id);set(d);got.clear()};
// fetch a neighbor before you reach it
export const peek=id=>get(id).then(()=>true,()=>false);
set(await get(DRIVE));got.clear();
