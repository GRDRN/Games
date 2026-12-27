// Peaceful Valley: the ridges west of Cardsville in southwest Itawamba County, Mississippi, at real size.
// x runs east, z runs south, metres, from 34.1655 N, 88.4500 W. Hills, roads, logging trails, creeks, pines and cutover
// all lie where they do in the public maps and aerial photos. Stands and casts are our own picks on that ground.
import {noise,fbm,ss,lerp,clamp} from './util.js?v=10';
import {S,K,GROUND,ROADS,DECKS,CREEKS,LAND as PLOTS} from './valleydata.js?v=10';
export const LINE=800,HALF=880;
const G=(()=>{const u=Uint8Array.from(atob(GROUND),c=>c.charCodeAt(0));return Float32Array.from(new Int16Array(u.buffer),v=>v/100)})();
// the same hills with the bumps taken out, which is how a road grader leaves them
const GR=(()=>{let a=G;for(let r=0;r<2;r++){const b=new Float32Array(K*K);for(let j=0;j<K;j++)for(let i=0;i<K;i++){let s=0,n=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const x=i+u,y=j+v;if(x<0||y<0||x>=K||y>=K)continue;s+=a[y*K+x];n++}b[j*K+i]=s/n}a=b}return a})();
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
export const WAYS=ROADS.map(([name,t,P])=>({name,t,kind:t==='trail'?1:0,w:t==='road'?1:.8,P:curve(P)}));
const RD=new Lines(20),CK=new Lines(40);for(const w of WAYS)RD.add(w.P,w.kind);
export const CREEKLINES=CREEKS.map(([name,P])=>({name,L:P.map(([x,z,b])=>[x,z,b-1.15+.38])}));
for(const[,P]of CREEKS)CK.add(P,0,P.map(p=>p[2]));
const o0={},o1={},oc={};
export const creekD=(x,z)=>CK.near(x,z,oc).d;
// metres to the middle of the nearest road or trail a truck can use, 99 when there is none within 20 m
export const roadD=(x,z)=>RD.near(x,z,o0).d;
const deckAt=(x,z,p=0)=>{let k=99;for(const[a,b,r]of DECKS)k=Math.min(k,Math.hypot(x-a,z-b)-r-p);return k};
// how far inside (below 0) or outside a kind of ground, from the traced outlines, on an 8 m grid
const M=8,NM=HALF*2/M+1,plot=t=>{const F=new Float32Array(NM*NM).fill(40);for(const[k,q]of PLOTS){if(k!==t)continue;const n=q.length/2,X=i=>q[i%n*2],Z=i=>q[i%n*2+1];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,X(i));x1=Math.max(x1,X(i));z0=Math.min(z0,Z(i));z1=Math.max(z1,Z(i))}
  const c=(v,f)=>clamp(Math[f]((v+HALF)/M),0,NM-1);for(let j=c(z0-40,'floor');j<=c(z1+40,'ceil');j++)for(let i=c(x0-40,'floor');i<=c(x1+40,'ceil');i++){const x=i*M-HALF,z=j*M-HALF;let d=1e9,s=1;for(let a=0;a<n;a++){const ax=X(a),az=Z(a),u=X(a+1)-ax,v=Z(a+1)-az,t=clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v||1));d=Math.min(d,(x-ax-u*t)**2+(z-az-v*t)**2);if((az>z)!==(az+v>z)&&x<ax+(z-az)*u/v)s=-s}F[j*NM+i]=Math.min(F[j*NM+i],Math.sqrt(d)*s)}}
 return(x,z)=>{const u=clamp((x+HALF)/M,0,NM-1.001),v=clamp((z+HALF)/M,0,NM-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*NM+i;return(F[k]*(1-a)+F[k+1]*a)*(1-b)+(F[k+NM]*(1-a)+F[k+NM+1]*a)*b}};
const pl=plot('pines'),cu=plot('cut'),yo=plot('young'),dr=plot('drain'),edge=(x,z)=>(noise(x*.045,z*.045)-.5)*7;
export const inPines=(x,z)=>Math.max(pl(x,z),2-dr(x,z)),inCut=(x,z)=>Math.max(Math.min(cu(x,z),yo(x,z)),2-dr(x,z)-edge(x,z));
export function cover(x,z){
 const r=RD.near(x,z,o0,0).d,s=RD.near(x,z,o1,1).d,dk=deckAt(x,z),c=CK.near(x,z,oc),A=Math.abs,
  // ragged edges only cost anything where there is an edge
  w=r<16||s<9||dk<9||c.d<22||A(yo(x,z))<8||A(cu(x,z))<16||A(dr(x,z))<16?(fbm(x*.035,z*.035)-.5)*16:0,wet=c.d<40?ss(8,60,(c.s.i+c.t)*8):0,cd=c.d;
  const young=1-ss(-3,3,yo(x,z)),cut=1-ss(-3,3,inCut(x,z)+w*.2),shoulder=1-ss(9.5,12.5,r+w*.10),spur=Math.max(1-ss(4.2,6.4,s+w*.06),1-ss(2,6,dk+w*.1)),creek=(1-ss(1.7,4.6,cd))*wet;
 const lane=Math.max(shoulder,spur),rut=(d,h=.42,g=.85)=>1-ss(h*.6,h*1.3,Math.abs(d-g)),
  road=Math.max((1-ss(2.6,3.9,r+w*.05))*(.62+.38*rut(r,.5,1.1)),rut(s,.4)*.62,(1-ss(-4,0,dk+w*.12))*.72);
 const open=Math.max(lane,cut),pines=(1-ss(-3,3,inPines(x,z)))*(1-lane),swamp=Math.max(1-ss(-3,5,dr(x,z)+w*.2),(1-ss(9,16,cd+w*.3))*wet)*(1-open);
 return{spur,field:0,cut:cut*(1-lane),young,lane,road,creek,pond:0,pines,swamp,meadow:0,timber:Math.max(0,1-Math.max(open,ss(.4,.9,creek)))}}
export function height(x,z,k){
 let h=ground(x,z)+(fbm(x*.028,z*.028)-.5)*.9;k=k||cover(x,z);const c=CK.near(x,z,oc);
 if(c.d<40){const t=ss(0,60,(c.s.i+c.t)*8);h=lerp(h,c.at+(h-c.at)*.4,.75*t*(1-ss(4,24,c.d)));h-=1.15*t*(1-ss(1,4.8,c.d))}
 const s=RD.near(x,z,o1,1);let q=s.d<9?quad(GR,s.x,s.z):0,a=1-ss(2.6,8.5,s.d);if(a>0)h=lerp(h,q,a);
 const r=RD.near(x,z,o0,0);if(r.d<14){q=quad(GR,r.x,r.z);h=lerp(h,q,1-ss(4,13.5,r.d))}
 h+=(noise(x*.4,z*.4)-.5)*.14-(k.road>.4?.07*k.road:0)+(k.cut>.5?(noise(x*.22+9,z*.22)-.5)*.5*k.cut*(1-k.young*.6):0);
 return h}
// where every road runs, for the ground shader: the way to the middle of it, what kind it is, and how bare the ground is
export function roadMap(N=1024){const D=new Uint8Array(N*N*4),P=2*HALF/N;for(let i=0;i<N*N;i++){D[i*4]=D[i*4+1]=255;D[i*4+2]=0}
 const F=new Float32Array(N*N).fill(8);for(const w of WAYS)for(let n=0;n<w.P.length-1;n++){const[a,b]=[w.P[n],w.P[n+1]],u=b[0]-a[0],v=b[1]-a[1],q=u*u+v*v||1,I=t=>clamp(Math.round((t+HALF)/P-.5),0,N-1);
  for(let j=I(Math.min(a[1],b[1])-8);j<=I(Math.max(a[1],b[1])+8);j++)for(let i=I(Math.min(a[0],b[0])-8);i<=I(Math.max(a[0],b[0])+8);i++){const x=(i+.5)*P-HALF,z=(j+.5)*P-HALF,t=clamp(((x-a[0])*u+(z-a[1])*v)/q),dx=x-a[0]-u*t,dz=z-a[1]-v*t,d=Math.hypot(dx,dz)+(w.kind?1.2:0),k=j*N+i;if(d<F[k]){F[k]=d;D[k*4]=127.5+dx/8*127;D[k*4+1]=127.5+dz/8*127;D[k*4+2]=w.kind?0:255}}}
 for(const[a,b,r]of DECKS)for(let j=((b-r-3+HALF)/P|0);j<=(b+r+3+HALF)/P;j++)for(let i=((a-r-3+HALF)/P|0);i<=(a+r+3+HALF)/P;i++)if(i>=0&&j>=0&&i<N&&j<N)D[(j*N+i)*4+3]=Math.max(D[(j*N+i)*4+3],255*(1-ss(r-4,r,Math.hypot((i+.5)*P-HALF-a,(j+.5)*P-HALF-b))));return{D,N}}
// walk along a road from the point nearest p. dir picks which way
const way=n=>WAYS.find(w=>w.name===n);
export function along(n,p,dir,dist){const P=way(n).P;let b=0,bd=1e9;P.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;b=i}});let i=b,L=0;while(i+dir>=0&&i+dir<P.length&&L<dist){L+=Math.hypot(P[i+dir][0]-P[i][0],P[i+dir][1]-P[i][1]);i+=dir}const e=P[Math.min(P.length-1,i+1)],f=P[Math.max(0,i-1)],l=Math.hypot(e[0]-f[0],e[1]-f[1])||1;return{x:P[i][0],z:P[i][1],fx:(e[0]-f[0])/l*dir,fz:(e[1]-f[1])/l*dir}}
// a stand beside a road, watching a crossing down it
const post=(id,name,road,p,dir,to,desc,{far=42,half=27,side=4.6,next=150,lab}={})=>{const a=along(road,p,dir,0),b=along(road,p,dir,far),c=next&&along(road,p,dir,next),x=a.x-a.fz*side,z=a.z+a.fx*side;return{id,name,lab,x,z,yaw:Math.atan2(b.x-x,-(b.z-z))*57.3,cross:[[b.x-b.fz*half,b.z+b.fx*half],[b.x+b.fz*half,b.z-b.fx*half]],next:c&&Math.abs(((Math.atan2(c.x-x,-(c.z-z))-Math.atan2(b.x-x,-(b.z-z)))*57.3+540)%360-180)>6?[c.x-c.fz*4,c.z+c.fx*4]:null,to,desc}};
export const STANDS=[
 post('hill','Deer Hill Road','Deer Hill Road',[-600,-352],1,'Deer Hill Road','Gravel road with planted pines on both sides. They cross it fast and low.'),
 post('green','Green Road','Green Road',[-150,-272],1,'Green Road','One lane through big timber above the Powell Road turnoff. Tight and quick.'),
 post('bend','Green Road bend','Green Road',[258,-640],1,'the Green Road bend','Where the big woods meet the pine rows. Everything headed north comes by here.',{side:-4.6}),
 post('bourland','Bourland deck','Bourland trail',[236,-272],-1,'the Bourland deck','End of the old logging trail, big woods on one side and cutover on the other, creek down below.',{side:-3.4}),
 {id:'deck',name:'Big log deck',x:676,z:-79,yaw:0,cross:[[652,-140],[722,-146]],next:null,to:'the log deck',desc:'High over the east cutover. You can see a deer a long way off, bounding the brush.',brush:1},
 post('forks','Powell forks','Powell Road',[103,318],-1,'the Powell forks','Where Enon Church Road splits off Powell Road. Big woods west, cutover east.',{side:-4.6}),
 post('powell','Powell bend','Powell Road',[24,500],1,'the Powell bend','Big woods on one side and knee-high pines on the other. A long look when they come out.',{lab:-1}),
 post('enon','Enon deck','Enon Church Road',[474,482],1,'the Enon deck','Wide loading deck on Enon Church Road. Young pines below you, cutover above.',{side:5.5}),
 post('ridge','Ridge trail','ridge trail',[-478,262],-1,'the ridge trail','Two-track down the spine of the ridge, big woods east and the west cutover falling away.',{side:3.4}),
 {id:'pad',name:'Old pad',x:-690,z:486,yaw:60,cross:[[-655,428],[-588,474]],next:null,to:'the old pad',desc:'Gravel pad out in the west cutover. Wide open on every side.',brush:1}];
export const COVERS=[
 {id:'bay',name:'Bourland Creek',x:468,z:-352,r:88,cast:[438,-190],desc:'Thick hardwood bottom between the pine rows and the cutover. Old bucks lay up here.',buck:1.5},
 {id:'pines',name:'Deer Hill pines',x:-640,z:-560,r:100,cast:[-748,-462],desc:'Planted pines off Deer Hill Road, so thick you hunt them by ear. Does and young bucks.',buck:.8},
 {id:'cut',name:'East cutover',x:592,z:318,r:105,cast:[466,420],desc:'Fresh cutover off Enon Church Road, all briars and broom straw. Good mix.',buck:1.05},
 {id:'south',name:'Big woods',x:-268,z:330,r:105,cast:[-170,214],desc:'The big timber between the ridge trail and Powell Road. Acorns and quiet.',buck:1.0}];
const X=(id,n,p)=>{const a=along(n,p,1,0);return{id,a:[a.x-a.fz*26,a.z+a.fx*26],b:[a.x+a.fz*26,a.z-a.fx*26]}};
export const WILD=[X('w1','Enon Church Road',[250,255]),X('w2','Powell Road',[215,760]),X('w3','Deer Hill Road',[-790,-600]),X('w4','Green Road',[480,-820]),X('w5','Green Road',[730,-785]),X('w6','ridge trail',[-540,620]),X('w7','log road',[392,160]),X('w8','log road',[800,-160]),X('w9','Bourland trail',[90,-140]),X('w10','big woods trail',[-60,110]),X('w11','Deer Hill Road',[-540,-100]),X('w12','Powell Road',[-80,-60]),X('w13','Green Road',[-330,-210]),X('w14','Enon Church Road',[640,660]),X('w15','Green Road',[120,-560]),X('w16','creek trail',[380,-80])];
export const PINEBOX=[-HALF,HALF,-HALF,HALF],PINEROW=[5.4,4.3],hardwood=(x,z)=>.12*(1-ss(0,40,dr(x,z)))+.02;
// the truck waits on the road by the cast, pointed toward your stand
export function park(cv,st){let w=null,b=1e9;for(const q of WAYS){const a=along(q.name,cv.cast,1,0),d=Math.hypot(a.x-cv.cast[0],a.z-cv.cast[1]);if(d<b){b=d;w=a}}const s=w.fx*(st.x-w.x)+w.fz*(st.z-w.z)<0?-1:1;return{x:w.x,z:w.z,h:Math.atan2(w.fx*s,-w.fz*s)}}
// where the gravel roads leave the block
export const GATES=WAYS.filter(w=>!w.kind).flatMap(w=>{const E=LINE-4,o=[];for(let i=1;i<w.P.length;i++){const a=w.P[i-1],b=w.P[i],m=p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))-E;if(m(a)*m(b)<0){const t=m(a)/(m(a)-m(b));o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],-(b[1]-a[1])),Math.abs(a[0])>Math.abs(a[1])?Math.sign(a[0])*Math.sign(b[0]-a[0]):Math.sign(a[1])*Math.sign(b[1]-a[1])])}}return o});
export const RADIOS={hill:['royce','They’re fixin’ to cross Deer Hill Road!'],green:['wade','They’re comin’ to Green Road!'],bend:['earline','They’re headed for the Green Road bend!'],bourland:['junior','They’re comin’ up to the Bourland deck!'],forks:['royce','They’re bendin’ to the Powell forks!'],powell:['wade','They’re comin’ out at the Powell bend!'],enon:['earline','They’re headed for the Enon deck!'],ridge:['royce','They’re comin’ up on the ridge trail!'],pad:['junior','They’re out in the west cutover, by the old pad!']};
export const LABELS=[['Deer Hill Rd',-560,-78,-.72],['Green Rd',630,-752,-.08],['Powell Rd',178,712,.86],['Enon Church Rd',590,630,.8]];
export const BRIDGEAT=null,POLES=null,GAS=null,BREAK=null,RAIL=null,SPURS=[],GLROAD='',GLLANES='';
export const NOFORD='That branch will swallow a truck. Go around by the road.';
// where the title picture and the hunt's end are taken
export const TITLE=[606,-28,-.5];
