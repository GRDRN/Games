// The ring: crowd, ropes, fighters, sparks, and the floor view for a knockdown.
import {G,R,text,pic,bar,panel} from './gfx.js';import {PUNCH} from './data.js';
export const SC=130,FLOOR=290,EYE=115; // screen row of the floor and of 1.35 m at the fighters' depth
const HALL={hall:{r:['#d8d0c0','#a83030','#d8d0c0','#a83030'],pad:['#6a2020','#c04848','#401010'],post:'#887868'},theatre:{r:['#d8b040','#e8e0d0','#d8b040','#a02038'],pad:['#7a5a10','#f0c850','#483000'],post:'#a08850'},arena:{r:['#4878f0','#f0f0f8','#e03848','#f0f0f8'],pad:['#8890b8','#f8f8ff','#404870'],post:'#5868b8'}};
const HZ=[1.52,1.20,.88,.56];
const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.max(0,Math.min(255,v*k|0));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
export const S={drop:0,shake:0,parts:[],pops:[],flash:[],yaw:0,cheer:0,rope:0,t:0,cap:null,capT:0,fxOn:true};
export function reset(){S.parts.length=S.pops.length=S.flash.length=0;S.shake=0;S.cap=null}
export function say(t,c='#f8f0c0',d=2.6){S.cap=t;S.capC=c;S.capT=d}
function crowdPic(hall,yaw,lat,y0){const W=1280,off=((yaw/(2*Math.PI)*5120+lat*52)%W+W)%W|0;const hot=S.cheer>.35&&(S.t*5|0)%2===0;const p=pic(hall+(hot?1:0));if(!p.naturalWidth)return;for(let x=-off;x<G.W;x+=W)G.g.drawImage(p,x,y0)}
export function ring(F,hall){
 const g=G.g,[a,b]=F.f,ax=F.axis(),yaw=Math.atan2(ax[1],ax[0]),mx=(a.p[0]+b.p[0])/2,my=(a.p[1]+b.p[1])/2,H=HALL[hall],cx=G.W/2;
 const lat=mx*ax[0]+my*ax[1];R(0,0,G.W,G.H,'#06060e');crowdPic(hall,-yaw,lat,4);
 if(hall==='arena'&&S.fxOn){if(Math.random()<.05+S.cheer*.35)S.flash.push([Math.random()*G.W|0,8+Math.random()*110|0,.12]);for(const f of S.flash){const k=f[2]>.06?1:0;R(f[0]-2-k,f[1],5+2*k,1,'#fff');R(f[0],f[1]-2-k,1,5+2*k,'#fff');R(f[0]-1,f[1]-1,3,3,'#e8f0ff')}}
 // camera space: right along the line between the fighters, depth away from the viewer
 const L=2.95,cs=[[-L,-L],[L,-L],[L,L],[-L,L]].map(p=>{const x=p[0]-mx,y=p[1]-my;return[x*ax[0]+y*ax[1],-x*ax[1]+y*ax[0]]});
 const pj=(X,D,z)=>{const p=1/(1+D*.16);return[cx+X*p*SC,EYE-(z-1.35)*p*SC,p]};
 const ed=[];for(let i=0;i<4;i++){let A=cs[i],B=cs[(i+1)%4];const nx=B[1]-A[1],nd=-(B[0]-A[0]); // outward normal, seen from above
  ed.push([A,B,nd,i])}
 const near=-1.1;const drawRope=(A,B)=>{let[x0,d0]=A,[x1,d1]=B;if(d0<near&&d1<near)return;if(d0<near){const t=(near-d0)/(d1-d0);x0+=(x1-x0)*t;d0=near}else if(d1<near){const t=(near-d1)/(d0-d1);x1+=(x0-x1)*t;d1=near}
  HZ.forEach((z,k)=>{const jig=S.rope*Math.sin(S.t*40+k)*2,p=pj(x0,d0,z),q=pj(x1,d1,z);let[u,v,pu]=p,[u2,v2,p2]=q;if(u>u2){[u,v,pu,u2,v2,p2]=[u2,v2,p2,u,v,pu]}const c=H.r[k],n=u2-u;if(n<1)return;const s=Math.max(0,u|0),e=Math.min(G.W,u2|0);
   for(let x=s;x<e;x+=2){const t=(x-u)/n,y=v+(v2-v)*t+Math.sin(Math.PI*t)*(1.5+jig)|0,w=Math.max(2,Math.round(4.4*(pu+(p2-pu)*t)));g.fillStyle=shade(c,.42);g.fillRect(x,y+w-1,2,2);g.fillStyle=c;g.fillRect(x,y,2,w-1);g.fillStyle=shade(c,1.35);g.fillRect(x,y,2,1)}})};
 // only the sides behind the fighters are drawn; the near side would cover them
 const cen=[cs.reduce((s,c)=>s+c[0],0)/4,cs.reduce((s,c)=>s+c[1],0)/4];
 for(const[A,B]of ed){const mxx=(A[0]+B[0])/2-cen[0],md=(A[1]+B[1])/2-cen[1];if(md>-1.0)drawRope(A,B)}
 for(const c of cs){if(c[1]<near)continue;const[t,y0,p]=pj(c[0],c[1],1.72),y1=pj(c[0],c[1],.3)[1],w=Math.round(11*p);if(t<-20||t>G.W+20)continue;const x=t-w/2|0;for(let i=0;i<w;i++){const s=.45+1.0*Math.exp(-((((i/w)-.35)/.25)**2));R(x+i,y0,1,y1-y0,shade(H.post,s))}
  R(x+1,y0-2,w-2,2,shade(H.post,.8));HZ.forEach(z=>{const y=pj(c[0],c[1],z)[1],h=Math.round(20*p),pw=w+6;for(let i=0;i<pw;i++){const s=i<2?H.pad[2]:i<pw*.5?H.pad[1]:i<pw-2?H.pad[0]:H.pad[2];R(x-3+i,y-h/2+(i<1||i>pw-2?1:0)+2,1,h-(i<1||i>pw-2?2:0),s)}})}
}
const seq=(n,t,d)=>Math.min(n-1,t/d*n|0);
export function frame(f,L){ // which picture a boxer shows now
 const t=f.t;switch(f.act){
 case'punch':{const P=PUNCH[f.pn];let k=f.fr|0;if(f.done&&k>P.hit&&f.fr<P.hit+1.4)k=P.hit;return[f.pn+f.pl,Math.min(P.f-1,k)]}
 case'guard':return['guard'+(f.gl==='b'?'l':'h'),t<.05?0:1];
 case'evade':{const a=f.en_==='duck'?'duck':'back',d=f.dur;return[a,t<.04?0:t<.08?1:t>d-.05?0:t>d-.10?1:2]}
 case'stun':return[f.sk,seq(L.n(f.sk),t,f.dur*1.06)];
 case'daze':return['daze',(t*9|0)%8];
 case'tell':{const n=f.tn;if(n==='shake')return[n,(t*11|0)%4];if(t<.16)return[n,t<.08?0:1];const q=n==='ribs'||n==='tap'?6:n==='nod'?3.4:n==='breath'?1/(f.dur*.5):2.4;const m=Math.floor((t-.16)*q)%2;return[n,n==='tap'?(m?4:3):n==='ribs'?(m?4:3):n==='nod'?(m?3:2):n==='breath'?(t<f.dur*.55?2:(t<f.dur*.75?3:4)):(m?4:2)]}
 case'down':return['fall',Math.min(9,t*11|0)];
 case'win':return['idle',(t*7|0)%8]}
 return['idle',(t*(f.move>.3?13:8)+(f.i?3:0)|0)%8]}
export function boxers(F,Lk){const cx=G.W/2,d=F.dist()*SC/2,order=F.f.slice().sort((p,q)=>(p.act==='punch'?1:0)-(q.act==='punch'?1:0));
 for(const f of order){const L=Lk[f.i],[a,k]=frame(f,L);let x=cx+(f.i?d:-d),y=FLOOR+S.drop;if(f.jolt>0){f.jolt-=1/60;x+=(f.i?1:-1)*3}
  if(f.act==='down')y+=Math.max(0,f.t-.35)*150;if(f.act==='tell'&&f.tn==='plant'&&f.t<.3)y+=2;
  if(f.act==='daze')x+=Math.sin(f.t*5)*2;if(f.near&&f.act==='stun')x+=(f.i?-1:1)*2;f.sx=x;L.draw(a,k,x,y,{cut:204})}}
export function hitFx(F,e){const f=F.f[e.i],s=f.i?1:-1,x=G.W/2+s*(F.dist()*SC/2)-s*(e.l==='h'?16:26),y=(e.l==='h'?77:133)+(S.drop>>1),big=e.heavy;
 S.parts.push({k:'star',x,y,t:0,d:big?.22:.13,s:big?17:e.p==='jab'?8:11});
 if(e.l==='h'){const n=big?14:e.p==='jab'?4:8;for(let i=0;i<n;i++)S.parts.push({k:'dot',x:x+s*6,y:y-6,vx:s*(30+Math.random()*120),vy:-40-Math.random()*110,t:0,d:.35+Math.random()*.35})}
 S.shake=Math.max(S.shake,big?5:e.p==='jab'?1:2.4);if(big){S.cheer=Math.min(1,S.cheer+.6)}else S.cheer=Math.min(1,S.cheer+.10);if(f.near)S.rope=1}
export function pop(t,i,c,F){const s=i?1:-1;S.pops=S.pops.filter(p=>p.i!==i);S.pops.push({i,t:0,s:t,x:G.W/2+s*(F.dist()*SC/2),y:66,c})}
export function puff(F,i){const s=i?1:-1;for(let k=0;k<5;k++)S.parts.push({k:'puff',x:G.W/2+s*(F.dist()*65)-s*20,y:80+S.drop,vx:-s*(14+k*7),vy:-8+Math.random()*8,t:-k*.05,d:.6})}
export function tick(dt){S.t+=dt;S.shake=Math.max(0,S.shake-dt*22);S.rope=Math.max(0,S.rope-dt*3);S.cheer=Math.max(0,S.cheer-dt*.45);S.capT-=dt;for(const p of S.parts){p.t+=dt;if(p.vx!==undefined&&p.t>0){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='dot')p.vy+=420*dt}}S.parts=S.parts.filter(p=>p.t<p.d);for(const p of S.pops){p.t+=dt;p.y-=dt*16}S.pops=S.pops.filter(p=>p.t<.9);for(const f of S.flash)f[2]-=dt;S.flash=S.flash.filter(f=>f[2]>0)}
export function fx(){for(const p of S.parts){if(p.t<0)continue;const q=p.t/p.d;if(p.k==='star'){const r=p.s*(.55+.45*Math.min(1,q*3)),n=8;const g=G.g;for(const[c,m]of[['#f04818',1],['#ffd030',.74],['#fff',.45]]){g.fillStyle=c;const rr=r*m*(1-q*.4);for(let y=-rr|0;y<=rr;y++)for(let x=-rr|0;x<=rr;x++){const a=Math.atan2(y,x),l=Math.hypot(x,y);if(l<rr*(.52+.48*Math.abs(Math.cos(a*n/2))**3))g.fillRect(p.x+x|0,p.y+y|0,1,1)}}}
  else if(p.k==='dot')R(p.x,p.y,2,2,q<.6?'#f0f8ff':'#90a8c8');else if(p.k==='puff'){const r=2+q*4|0;R(p.x-r,p.y-r/2,r*2,r,q<.5?'#d8dce8':'#8890a8');R(p.x-r/2,p.y-r,r,r*2,q<.5?'#d8dce8':'#8890a8')}}
 for(const p of S.pops)text(p.s,Math.max(4,Math.min(G.W-4-p.s.length*8,p.x-p.s.length*4)),p.y,p.c,{line:'#180818'})}
// ---- the floor
export function floor(F,hall,Lk,Ref,shown){
 const g=G.g,W=G.W,cx=W/2,H=HALL[hall],o=F.f[F.who],L=Lk[o.i];R(0,0,W,G.H,'#06060e');crowdPic(hall,.6,0,-62);
 // apron and mat, lighter to the front
 const my=112;for(let y=my;y<G.H;y++){const t=(y-my)/(G.H-my),q=(t*7+((y&1)?.5:0)|0)/7;const c={hall:[116,108,96],theatre:[128,112,104],arena:[96,120,176]}[hall];R(0,y,W,1,`rgb(${c.map(v=>v*(.55+.55*q)|0)})`)}
 R(0,my-6,W,6,'#181828');R(0,my,W,2,'#d8d8e8');
 g.globalAlpha=.10;for(let i=-6;i<=6;i++)for(let y=my;y<G.H;y+=1)g.fillStyle='#000',g.fillRect(cx+i*34*(1+(y-my)/70)|0,y,1,1);g.globalAlpha=1;
 HZ.forEach((z,k)=>{const y=my-14-(3-k)*22+Math.round(Math.sin(S.t*2+k)*.5);R(0,y,W,4,H.r[k]);R(0,y,W,1,shade(H.r[k],1.35));R(0,y+3,W,2,shade(H.r[k],.42))});
 const x=cx+(o.i?26:-26)*0+(o.i?18:-18),fy=196;let a='lie',k=(S.t*1.6|0)%2;
 if(o.o.cpu){const left=o.rise-F.count;if(F.up){a=F.pt-F.upAt<.5?'kneel':'rise';k=a==='rise'?(F.pt-F.upAt>.8?1:0):1}else if(left<=1&&F.count>1){a='kneel';k=0}else if(left<=3&&F.count>0){a='sit';k=left<=2?3:1}else if(o.rise>20&&F.count>=3&&F.count<=7){a='sit';k=F.count<5?0:F.count<6?1:0}}
 else if(F.up){a=F.pt-F.upAt<.5?'kneel':'rise';k=a==='rise'?(F.pt-F.upAt>.8?1:0):1}else{const m=o.meter;if(m>.72){a='kneel';k=(S.t*3|0)%2}else if(m>.22){a='sit';k=Math.min(3,(m-.22)/.5*4|0)}}
 g.fillStyle='rgba(8,8,24,.42)';const sw=a==='lie'?86:a==='sit'?56:34;for(let j=-5;j<=5;j++){const w=sw*Math.sqrt(1-(j/5.5)**2)|0;g.fillRect(x-w+(a==='lie'?(o.i?20:-20):0),fy+j,w*2,1)}
 const rx=cx+(o.i?-92:92);for(let j=-4;j<=4;j++){const w=26*Math.sqrt(1-(j/4.5)**2)|0;g.fillRect(rx-w,fy-18+j,w*2,1)}
 const b=F.pt%1;if(F.over&&F.over.how!=='DECISION')Ref.draw('wave',(S.t*4|0)%2,rx,fy-18,{flip:!o.i});else Ref.draw('count',b<.35?0:1,rx,fy-18,{flip:!o.i});
 L.draw(a,k,x,fy,{});
}
