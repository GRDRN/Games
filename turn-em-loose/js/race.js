// The race: where the deer beds, which way it runs, and how the pack works the line behind it. No drawing in here.
import {rnd,noise,clamp,lerp,ss,cover,creekD,STANDS,COVERS,WILD,standOf,LINE,DRAWS} from './block.js?v=25';
const C=15,O=-LINE-50,N=Math.ceil(-O*2/C)+1,E=LINE+40,idx=(i,j)=>j*N+i,cell=v=>clamp(Math.round((v-O)/C),0,N-1),pos=i=>O+i*C;
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),bearing=(ax,az,bx,bz)=>Math.atan2(bx-ax,-(bz-az));
// Where deer cross the openings. The ones in front of a stand, and the ones nobody is watching.
// How much each opening draws deer when the sign is even, so no one stand is always the right one
export let DRAW,CROSS;const EVEN={gas:1.7,beans:1.8,bridge:1.05,bend:1.7,break:1.4,deck:1.3,north:.75,rail:.6,hill:1.4,green:1.5,bourland:1.6,forks:1.6,powell:1.5,enon:1.6,ridge:1.6,pad:1};
let base;export function regroup(){DRAW={...EVEN,...DRAWS};CROSS=[...STANDS.map(s=>({id:s.id,a:s.cross[0],b:s.cross[1]})),...WILD];base=null}
regroup();
function baseCost(){if(base)return base;base=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const c=cover(pos(i),pos(j));base[idx(i,j)]=c.field>.4?26:c.spur>.3?3:c.lane>.35?20:c.swamp>.5?1:c.cut>.5?1.15:c.pines>.5?1.1:c.pond>.4?6:creekD(pos(i),pos(j))<9?2.6:1.7}return base}
export function pathTo(cost,x0,z0,x1,z1){ // cheapest way through the woods
 const D=new Float32Array(N*N).fill(1e9),P=new Int32Array(N*N).fill(-1),s=idx(cell(x0),cell(z0)),e=idx(cell(x1),cell(z1)),H=[[0,s]];D[s]=0;
 const push=q=>{let i=H.push(q)-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let a=i*2+1;if(a>=H.length)break;if(a+1<H.length&&H[a+1][0]<H[a][0])a++;if(H[a][0]>=H[i][0])break;[H[a],H[i]]=[H[i],H[a]];i=a}}return t};
 while(H.length){const[d,k]=pop();if(k===e)break;if(d>D[k])continue;const i=k%N,j=k/N|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;const u=i+a,v=j+b;if(u<0||v<0||u>=N||v>=N)continue;const m=idx(u,v),q=d+(a&&b?1.414:1)*(cost[k]+cost[m])*.5;if(q<D[m]){D[m]=q;P[m]=k;push([q,m])}}}
 const L=[];for(let k=e;k>=0;k=P[k])L.push([pos(k%N),pos(k/N|0)]);L.reverse();L[0]=[x0,z0];L[L.length-1]=[x1,z1];return L}
const round=(L,n=3)=>{for(let r=0;r<n;r++){const o=[L[0]];for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(L.at(-1));L=o}return L};
const resample=(L,s=2)=>{const o=[L[0].slice()];let left=s;for(let i=1;i<L.length;i++){let[ax,az]=L[i-1];const[bx,bz]=L[i];let d=Math.hypot(bx-ax,bz-az);while(d>=left){const k=left/d;ax+=(bx-ax)*k;az+=(bz-az)*k;o.push([ax,az]);d-=left;left=s}left-=d}return o};
const at=(L,s)=>{const f=clamp(s/2,0,L.length-1.001),i=f|0,k=f-i,a=L[i],b=L[i+1]||a;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]};

export class Race{
 constructor(o){ // {seed,cover:'bay',dogs:[{id,nose,speed,grit,handle}],nose,bucksOnly,deer:[records],crossW:{id:weight},posts:{standId:{name,skill}},wary}
  Object.assign(this,o);const R=this.R=rnd(o.seed);this.t=0;this.st='cast';this.ev=[];this.log=[];const cv=this.cv=o.cv||COVERS.find(c=>c.id===o.cover);
  const cost=this.cost=baseCost().slice(),sx=R()*99;for(let j=0;j<N;j++)for(let i=0;i<N;i++)cost[idx(i,j)]*=.55+1.1*noise(i*.21+sx,j*.21);
  for(const c of CROSS){const w=this.crossW[c.id]??1,n=Math.ceil(Math.hypot(c.b[0]-c.a[0],c.b[1]-c.a[1])/6);for(let k=0;k<=n;k++){const m=idx(cell(lerp(c.a[0],c.b[0],k/n)),cell(lerp(c.a[1],c.b[1],k/n)));cost[m]=Math.min(cost[m],2.2+7/w)}}
  // the bed, and a run from cover to cover before it quits the block
  let bx,bz;for(let i=0;i<200;i++){const a=R()*6.28,r=Math.sqrt(R())*cv.r;bx=cv.x+Math.cos(a)*r;bz=cv.z+Math.sin(a)*r;if(cover(bx,bz).lane<.1&&creekD(bx,bz)>8&&(d=>d>90&&d<165)(Math.hypot(bx-cv.cast[0],bz-cv.cast[1])))break}
  this.bed=[bx,bz];
  // next opening it will cross: near, roughly away from the dogs, and by this morning's sign
  let pts=[[bx,bz]],[lx,lz]=pts[0],dir=bearing(...cv.cast,lx,lz);const used=new Set(),elk=this.elk=o.deer[0].sp==='elk',big=this.big=o.deer[0].sp==='bigfoot',legs=(o.wary?3:elk||big?3:2)+(R()<.35?1:0);
  for(let k=0;k<legs;k++){const P=CROSS.filter(c=>!used.has(c.id)).map(c=>{const mx=(c.a[0]+c.b[0])/2,mz=(c.a[1]+c.b[1])/2,d=Math.hypot(mx-lx,mz-lz);if(d<(k?130:70)||d>620)return[c,-1];return[c,(this.crossW[c.id]??1)*(1.15+Math.cos(wrap(bearing(lx,lz,mx,mz)-dir)))*Math.exp(-d/240)*(.35+R())]}).sort((a,b)=>b[1]-a[1]);if(!P.length||P[0][1]<=0)break;
   const c=P[0][0];used.add(c.id);const[u,v]=Math.hypot(c.a[0]-lx,c.a[1]-lz)<Math.hypot(c.b[0]-lx,c.b[1]-lz)?[c.a,c.b]:[c.b,c.a],j=(R()-.5)*9,ux=v[0]-u[0],uz=v[1]-u[1],ul=Math.hypot(ux,uz),jx=-uz/ul*j,jz=ux/ul*j,e=8/ul;
   pts=pts.concat(pathTo(cost,lx,lz,u[0]-ux*e*2+jx,u[1]-uz*e*2+jz).slice(1),[[u[0]+jx,u[1]+jz],[(u[0]+v[0])/2+jx,(u[1]+v[1])/2+jz],[v[0]+jx,v[1]+jz],[v[0]+ux*e*2+jx,v[1]+uz*e*2+jz]]);[lx,lz]=pts.at(-1);dir=bearing(...u,...v)}
  const outs=[[-E,-E+R()*E*.55],[R()*E*.7-E*.35,-E],[E,R()*E*1.25-E*.7],[R()*E*1.25-E*.62,E],[-E,E*.78],[R()*E*.9-E*.45,E]].map(p=>[p,Math.hypot(p[0]-lx,p[1]-lz)*(.7+R()*.6)*(1.6-.6*Math.cos(wrap(bearing(lx,lz,...p)-dir)))]).sort((a,b)=>a[1]-b[1]);
  pts=pts.concat(pathTo(cost,lx,lz,...outs[0][0]).slice(1));const e=pts.at(-1),ex=Math.abs(e[0])>Math.abs(e[1]);pts.push([e[0]+(ex?Math.sign(e[0])*260:0),e[1]+(ex?0:Math.sign(e[1])*260)]);
  this.path=resample(round(pts));this.len=(this.path.length-1)*2;this.scan();
  // deer: the leader runs the line, the rest string out behind
  this.deer=o.deer.map((rec,i)=>({rec,i,lag:i*(elk?4+R()*4:5+R()*6),off:i?(R()-.5)*(elk?9:5):0,s:0,x:bx+i*2,z:bz-i*1.5,h:R()*6,v:0,st:'bed',pause:0,seen:0}));this.lead=this.deer[0];
  // a bull will only run so far before he turns around, in the creek if there is one, and makes the dogs respect him
  if(elk&&o.deer[0].ant){const c=this.creeks.find(s=>s>160&&s<this.len*.8);this.standAt=[c?c-1:this.len*(.35+R()*.25)];if(R()<.4)this.standAt.push(this.standAt[0]+260+R()*160)}
  // Bigfoot puts up with the dogs for a while, then turns around once, and that settles it
  if(big){const o=this.open.filter(o=>o.stand&&o.s0>this.len*.4),k=o[R()*o.length|0];this.standAt=[k?(k.s0+k.s1)/2:this.len*(.62+R()*.14)]}
  // the pack
  this.castPath=resample(round(pathTo(cost,...cv.cast,bx,bz)));if(this.castPath.length*2>1.35*Math.hypot(bx-cv.cast[0],bz-cv.cast[1]))this.castPath=resample([cv.cast,[bx,bz]]);const cl=(this.castPath.length-1)*2;
  this.dogs=o.dogs.map((d,i)=>({d,i,x:cv.cast[0]+(R()-.5)*3,z:cv.cast[1]+(R()-.5)*3,s:-i*1.2-R()*3,h:0,v:0,off:(R()-.5)*(3+i),ph:R()*9,bk:R()*3,st:'cast',tired:0}));
  this.castLen=cl;this.strikeAt=clamp(cl-(70+120*this.packNose()*this.nose),20,cl-45);this.check=0;this.nextCheck=240+R()*260;this.trouble=0}
 packNose(){const n=this.o_nose??=[...this.dogs.map(d=>d.d.nose)].sort((a,b)=>b-a);return n.length?n[0]*.7+(n[1]??n[0]*.7)*.3:.5}
 scan(from=0){
  // openings along the way, creek crossings, and which stand each opening is in front of
  this.open=this.open?.filter(o=>o.s1<from)||[];let on=null;this.creeks=this.creeks?.filter(c=>c<from)||[];let side=null;this.path.forEach(([x,z],i)=>{if(i*2<from)return;const c=cover(x,z),op=c.timber<.42&&c.cut<.5&&c.creek<.4;if(op&&!on)on={s0:i*2};if(!op&&on){on.s1=i*2;if(on.s1-on.s0>9){const[mx,mz]=at(this.path,(on.s0+on.s1)/2);const st=STANDS.map(s=>[s,Math.hypot((s.cross[0][0]+s.cross[1][0])/2-mx,(s.cross[0][1]+s.cross[1][1])/2-mz)]).sort((a,b)=>a[1]-b[1])[0];on.stand=st[1]<48?st[0].id:null;on.x=mx;on.z=mz;this.open.push(on)}on=null}
   const cd=creekD(x,z)<4;if(cd&&!side&&i*2-(this.creeks.at(-1)??-99)>20)this.creeks.push(i*2);side=cd});
  for(const d of STANDS)if(d.brush){const m=[(d.cross[0][0]+d.cross[1][0])/2,(d.cross[0][1]+d.cross[1][1])/2];let b=1e9,bi=0;this.path.forEach((p,i)=>{const r=Math.hypot(p[0]-m[0],p[1]-m[1]);if(r<b){b=r;bi=i}});if(b<45&&bi*2>=from&&!this.open.some(o=>Math.abs(o.s0-bi*2)<50))this.open.push({s0:bi*2-25,s1:bi*2+25,x:this.path[bi][0],z:this.path[bi][1],stand:d.id,brush:1})}
  this.open.sort((a,b)=>a.s0-b.s0);}
 // a motor in the woods at (x,z). A bedded deer lets it get close; a running one hears it ahead and goes around
 engine(x,z){const L=this.lead;if(this.big||this.off||this.ended)return;
  if(this.st==='cast'){if(!this.hold&&Math.hypot(this.bed[0]-x,this.bed[1]-z)<42)this.bump=1;return}
  if(L.st!=='run'||L.stand>0)return;const d=Math.hypot(L.x-x,L.z-z);if(d<38)this.scare=Math.max(this.scare||0,1.5);
  if(this.t<(this.turnT||0)||(this.turns||0)>3)return;const P=this.path,n=L.s/2|0;let hit=0;for(let i=n+8;i<Math.min(P.length,n+75);i++)if(Math.hypot(P[i][0]-x,P[i][1]-z)<42){hit=i;break}if(!hit)return;
  // come back to the line where it is well clear, and stay wide of the noise until then
  let e=hit;while(e<P.length-1&&Math.hypot(P[e][0]-x,P[e][1]-z)<120)e++;const a=n+6,cost=this.cost.slice();if(e>=P.length-1||e-a<8)return;
  for(let j=cell(z-105);j<=cell(z+105);j++)for(let i=cell(x-105);i<=cell(x+105);i++){const q=Math.hypot(pos(i)-x,pos(j)-z);if(q<105)cost[idx(i,j)]+=26*(1-q/105)}
  const N2=resample(round(pathTo(cost,...P[a],...P[e])));if(N2.length<4)return;const was=this.len,Q=P.slice(0,a).concat(N2,P.slice(e+1));this.path=Q;this.len=(Q.length-1)*2;const by=this.len-was;this.scan(a*2);
  if(this.standAt)this.standAt=this.standAt.map(s=>s>a*2?Math.max(a*2+20,s+by):s);this.turns=(this.turns||0)+1;this.turnT=this.t+22;this.scare=Math.max(this.scare||0,2.5);this.emit('turned',{x,z})}
 emit(k,o={}){this.ev.push({k,t:this.t,...o})}
 leadDog(){let b=null;for(const d of this.dogs)if((d.st==='run'||d.st==='cast')&&(!b||d.s>b.s))b=d;return b}
 // how hard a deer is being pushed: metres back to the first dog
 gap(){const l=this.leadDog();return l&&this.st!=='cast'?this.lead.s-l.s:999}
 step(dt){this.t+=dt;const R=this.R,P=this.path;
  if(this.st==='cast'){const l=this.leadDog();if(!l){this.st='over';return}
   if(!this.struck&&l.s>this.strikeAt){this.struck=1;this.emit('strike',{x:l.x,z:l.z,dog:l.d})}
   if(!this.hold&&(this.bump||l.s>this.castLen-26||Math.hypot(l.x-this.bed[0],l.z-this.bed[1])<24)){this.st='run';this.jumpT=this.t;this.emit('jump',{x:this.bed[0],z:this.bed[1],dog:l.d});if(this.bump)this.emit('bumped');for(const d of this.dogs)if(d.st==='cast'){d.st='run';d.s=-(this.castLen-d.s)}for(const d of this.deer)d.st='run'}}
  // ---- deer
  if(this.st!=='cast'&&this.st!=='over'){const L=this.lead,l0=this.leadDog(),g=this.gap(),jump=this.t-this.jumpT<5+(this.rush||0);this.rush=Math.max(0,(this.rush||0)-dt);
   for(const d of this.deer){if(d.st==='down'||d.st==='gone')continue;if(d.st==='hit'){this.runHit(d,dt);continue}
    const fast=this.fast||1;let want=jump||this.scare>0?13:g<45?12.5:g<100?lerp(12.5,8.5,(g-45)/55):g<200?lerp(8.5,5.5,(g-100)/100):g<380?4.6:2.6;if(this.elk)want=jump||this.scare>0?12:g<45?11.6:g<100?lerp(11.6,8.4,(g-45)/55):g<200?lerp(8.4,6.4,(g-100)/100):g<380?5.6:3.4; // not as quick off the mark, but an elk can trot all day
    if(!l0&&!this.big)want=Math.max(want,7.5); // the dogs have quit him for another one: he leaves
    if(this.big)want=d.done?3.2:jump||this.scare>0?9.5:g<40?8.6:g<85?lerp(8.6,4.6,(g-40)/45):g<170?lerp(4.6,2.6,(g-85)/85):2;
    const op=this.open.find(o=>d.s>o.s0-7&&d.s<o.s1+2);
    if(op){if(d.s<op.s0-1&&!op['p'+d.i]&&g>75&&!jump&&!(this.scare>0)){op['p'+d.i]=1;if(d.i===0||R()<.3)d.pause=(this.elk?1.1:.7)+R()*(this.elk?2.2:1.5)*clamp((g-60)/120,.2,1)}want=this.big?g<34?7.5:2.1:op.brush?Math.max(want,7.5):clamp(want*1.15,6.2,12.8)} // stop at the edge, look, then go
    if(d.i){const lead=this.deer.find(q=>q.i<d.i&&q.st==='run');if(lead&&lead.s-d.s<d.lag*.5)want*=.7;else if(lead&&lead.s-d.s>d.lag*2)want*=1.2}
    if(this.standAt&&d===L&&(d.rec.ant||this.big)&&d.s>this.standAt[0]&&!(this.scare>0)){this.standAt.shift();d.stand=48;d.met=0}
    if(d.stand>0){d.stand-=dt;want=0;if(g<32&&!d.met){d.met=1;d.stand=9+R()*7;if(this.big)d.stand=5;this.emit('stand',{deer:d})}if(this.scare>0||d.stand<=0){d.stand=0;if(this.big)d.done=this.t;else this.rush=4}}else if(d.i&&L.stand>0&&L.s-d.s<d.lag+4)want=0;
    if(d.pause>0){d.pause-=dt;want=0}d.v+=clamp(want-d.v,-22*dt,14*dt);d.s+=d.v*dt;
    const[x,z]=at(P,d.s),[x2,z2]=at(P,d.s+3),h=bearing(x,z,x2,z2);d.x=x+Math.cos(h)*d.off;d.z=z+Math.sin(h)*d.off;if(d.stand>0)d.h+=wrap(h+Math.PI-d.h)*Math.min(1,dt*2.5);else if(d.v>.3)d.h+=wrap(h-d.h)*Math.min(1,dt*6);
    if(op&&!op.told&&d.i===0){op.told=1;this.emit('cross',{x:op.x,z:op.z,stand:op.stand,v:d.v})}
    const post=op&&op.stand&&this.posts[op.stand];if(post&&!op['n'+d.i]&&d.s>op.s0+4&&d.v>1){op['n'+d.i]=1;this.npc(d,post,op)}
    if(Math.abs(d.x)>LINE+40||Math.abs(d.z)>LINE+40||d.s>this.len-6||d.done&&this.t-d.done>22){d.st='gone';if(!this.off&&d===L)this.runOff(d);this.emit('gone',{deer:d})}}
   this.scare=Math.max(0,(this.scare||0)-dt);if(this.lead.st!=='run'){const n=this.deer.find(q=>q.st==='run');if(n)this.lead=n}
   if(!this.deer.some(d=>d.st==='run'||d.st==='hit')&&!this.ended){this.ended=this.t;this.emit('end')}}
  // ---- hounds
  const nose=this.packNose()*this.nose,ld=this.leadDog();
  if(this.st==='run'&&ld&&this.lead.st!=='down'){if(this.check>0){this.check-=dt;if(this.check<=0)this.emit('found',{x:ld.x,z:ld.z,dog:ld.d})}
   else if(ld.s>this.nextCheck||this.creeks.some(c=>ld.s>c&&ld.s<c+6&&!this['c'+c]&&(this['c'+c]=1))){this.nextCheck=ld.s+260+R()*320;const hard=1.25-nose;if(R()<.35+hard*.6){this.check=(3+R()*10)*clamp(hard*1.5,.35,1.8);this.emit('lose',{x:ld.x,z:ld.z,dog:ld.d,creek:this.creeks.some(c=>Math.abs(ld.s-c)<8)})}}}
  const down=this.deer.find(d=>d.st==='down');
  for(const d of this.dogs){if(d.st==='in')continue;let tx,tz,v;const q=d.d;d.bk-=dt;
   if(d.st==='home'){tx=this.px;tz=this.pz;v=6.2;if(Math.hypot(tx-d.x,tz-d.z)<9){d.st='in';this.emit('in',{dog:q});d.v=0;continue}}
   else if(d.st==='bay'){v=0;if(Math.hypot(this.bayAt[0]-d.x,this.bayAt[1]-d.z)>2.6){tx=this.bayAt[0];tz=this.bayAt[1];v=6}}
   else if(d.st==='cast'){const w=3.4+q.speed*.32;if(!this.hold||d.s<Math.min(this.strikeAt+20,this.castLen-55))d.s+=w*dt*(d.s<this.strikeAt?1:.8);const[x,z]=at(this.castPath,Math.max(0,d.s+4)),wob=(d.s<this.strikeAt?9:4)*Math.sin(this.t*.55+d.ph)+(d.i-this.dogs.length/2)*(d.s<this.strikeAt?3.5:1.2);const[x2,z2]=at(this.castPath,Math.max(0,d.s+8)),h=bearing(x,z,x2+.01,z2);tx=x+Math.cos(h)*wob*clamp(d.s/25);tz=z+Math.sin(h)*wob*clamp(d.s/25);v=w*1.25}
   else{ // on the line
    if(this.check>0){const a=this.t*.9+d.ph*3;tx=ld.x0??ld.x;tz=ld.z0??ld.z;if(d===ld&&ld.x0===undefined){ld.x0=d.x;ld.z0=d.z}tx=(this.dogs.find(e=>e.x0!==undefined)?.x0??d.x)+Math.cos(a)*(8+d.i*2.2);tz=(this.dogs.find(e=>e.x0!==undefined)?.z0??d.z)+Math.sin(a*1.3)*(8+d.i*2);v=3.4}
    else{delete d.x0;delete d.z0;const room=this.lead.s-d.s,far=clamp((this.t-this.jumpT-60)/240)*(1-q.grit)*.3;let w=q.speed*(.86+.24*nose)*(1-far);if(d!==ld)w*=ld.s-d.s>26?1.22:ld.s-d.s<4+d.i*1.8?.93:1.03;if(this.scare>0)w*=1.05;if(room<14&&this.lead.st==='run')w=Math.min(w,this.lead.v);
     d.s+=w*dt;const max=(down?down.s:this.lead.st==='gone'?this.len:this.lead.s)-2;if(d.s>max){d.s=max;if(down){d.st='bay';this.bayAt=[down.x,down.z];if(!this.bayed){this.bayed=1;this.emit('bay',{dog:q,x:down.x,z:down.z})}}}
     const s=d.s;let x,z,h;if(s<0){const cs=this.castLen+s;[x,z]=at(this.castPath,Math.max(0,cs));const e=at(this.castPath,Math.max(0,cs)+4);h=bearing(x,z,e[0]+.001,e[1])}else{[x,z]=at(P,s);const e=at(P,s+4);h=bearing(x,z,e[0]+.001,e[1])}
     const wob=d.off+Math.sin(this.t*1.1+d.ph)*1.1;tx=x+Math.cos(h)*wob+Math.sin(h)*1.5;tz=z+Math.sin(h)*wob-Math.cos(h)*1.5;v=w*1.3}
    if((Math.abs(d.x)>LINE||Math.abs(d.z)>LINE)&&!d.over){d.over=1;this.emit('over',{dog:q})}
    if(Math.abs(d.x)>LINE+150||Math.abs(d.z)>LINE+150){d.st='in';d.lost=1;this.emit('lost',{dog:q});continue}}
   if(v){const dx=tx-d.x,dz=tz-d.z,l=Math.hypot(dx,dz);if(l>.05){const h=bearing(d.x,d.z,tx,tz),m=Math.min(l,v*dt);d.h+=wrap(h-d.h)*Math.min(1,dt*7);d.x+=dx/l*m;d.z+=dz/l*m;d.v+=(m/dt-d.v)*Math.min(1,dt*5)}else d.v*=.9}else d.v*=.85;
   // voice: silent on the cast, a chop now and then on a cold line, wide open on a jumped deer
   const m=d.st==='bay'?.75:d.st==='home'?99:this.st==='cast'?(d.s>this.strikeAt?2.4:99):this.check>0?6:this.gap()<130?.55:.85;if(m<50&&d.bk<=0){d.bk=m*(.55+R()*1.1);d.bark=1;this.emit('bark',{dog:q,o:d,hot:m<1})}}
  if(this.st==='run'&&this.ended&&!this.dogs.some(d=>d.st==='run'||d.st==='home')){this.st='done';this.emit('done')}}
 // past the line the deer lines out, and the pack goes with it until somebody calls or the highway stops them
 runOff(d){this.off=1;const x=Math.abs(d.x)>Math.abs(d.z),n=Math.min(this.path.length-1,Math.max(2,d.s/2|0)),P=this.path.slice(0,n),[a,b]=P.at(-1);for(let i=1;i<=170;i++)P.push(x?[a+Math.sign(d.x)*i*2,b]:[a,b+Math.sign(d.z)*i*2]);this.path=P;this.len=(P.length-1)*2}
 npc(d,post,op){if(this.big){this.emit('bfpass',{post,deer:d,op});return}const R=this.R,ok=!this.bucksOnly||d.rec.sex==='buck';if(!ok){this.emit('pass',{post,deer:d,op});return}
  const n=1+(R()*2.4|0);this.emit('npcshot',{post,deer:d,op,n});const p=post.skill*(this.elk?.75:1)*clamp(1.35-d.v/16,.35,1)*(d.rec.legend?0:1);
  if(R()<p){d.st='hit';d.run=6+R()*45;d.by=post;d.hitS=d.s}else{this.scare=4;this.emit('npcmiss',{post,deer:d,op})}}
 // the player's shot did its work: how far it goes from here
 wound(d,run){d.st='hit';d.run=run;d.by='you';d.hitS=d.s;this.scare=3}
 runHit(d,dt){if(d.by==='you'&&(Math.abs(d.x)>LINE-14||Math.abs(d.z)>LINE-14))d.run=0;const left=d.run-(d.s-d.hitS),want=left<4?3:11;d.v+=clamp(want-d.v,-20*dt,14*dt);d.s=Math.min(d.s+d.v*dt,this.len-8);const[x,z]=at(this.path,d.s),[x2,z2]=at(this.path,d.s+3),h=bearing(x,z,x2,z2);d.x=x+Math.cos(h)*d.off;d.z=z+Math.sin(h)*d.off;d.h+=wrap(h-d.h)*Math.min(1,dt*6);if(left<=0||d.s>=this.len-9){d.st='down';d.v=0;this.emit('down',{deer:d,by:d.by})}}
 // tone or horn: dogs that will handle turn round and come to the truck
 call(p,x,z){this.px=x;this.pz=z;let n=0,no=0;for(const d of this.dogs){if(!['run','cast','bay'].includes(d.st))continue;if(this.R()<p(d)){d.st='home';delete d.x0;n++}else no++}if(n&&!this.dogs.some(d=>['run','cast','bay'].includes(d.st))&&this.st==='cast'){this.ended=this.t;this.st='run';this.jumpT=this.t}return[n,no]}
 out(){return this.dogs.filter(d=>d.st!=='in').length}
}
