// the road map on the truck seat: pan, zoom, the red line that draws itself
import {$,clamp,lerp,damp,store,PHONE,hyp} from './util.js';
import {snd} from './sound.js';
const cv=$('map'),x=cv.getContext('2d'),IW=3240,IH=2160,k0=1.754386;
const at=(a,b)=>[IW/2+(a-80)*k0,IH/2+(b-410)*k0];// km on the ground -> dot on the picture
// every stop the pencil has circled. order is the order of the trip
export const STOPS=[
 {id:'tailypo',n:'Tailypo',s:'A cabin past the end of the road.',d:[30,40],open:1},
 {id:'lyric',n:'The Picture Show',s:'Back the way you came. A theatre downtown, and one at the mall.',d:[-20,62],al:'right',open:1},
 {id:'gurdon',n:'The light on the tracks',s:'Somebody is still walking the line.',d:[30,20],open:1},
 {id:'fouke',n:'Right of Way',s:'Three toes. Taller than the door.',d:[-20,60],al:'right',open:1},
 {id:'eureka',n:'Visiting Hours',s:'He was not a doctor.',d:[30,10],open:1},
 {id:'orpheum',n:'Admit One',s:'She always takes the same seat.',d:[-26,-30],al:'right',open:1},
 {id:'cross',n:'Somebody Showed Me',s:'Two gravel roads. One man paid, and another one signed.',d:[-24,-30],al:'right',open:1},
 {id:'rougarou',n:'One Day Short',s:'Do not say you saw it. Not for a year and a day.',open:1,d:[-30,-24],al:'right'},
 {id:'boohag',n:'Don\u2019t You Know Me',s:'Paint the door blue. Hold your breath.',d:[-30,-22],al:'right',open:1},
 {id:'brown',n:'Still Looking',open:1,s:'They come up off the ridge on clear nights.',d:[30,14]},
 {id:'tunnel',n:'Let Her Sleep',open:1,s:'Somebody is trying to sleep.',d:[-12,46]},
 {id:'knox',open:1,n:'Nobody Looks Up',s:'It was a hospital first.',d:[-30,-14],al:'right'},
 {id:'wampus',open:1,n:'Six Legs',s:'It cries outside the camp like somebody hurt.',d:[-24,52],al:'right'},
 {id:'ryman',open:1,n:'The Last Three Minutes',s:'The show was over an hour ago.',d:[-22,50],al:'right'},
 {id:'bell',n:'Burns Blue',s:'She knows every name in the house.',open:1,d:[-28,-14],al:'right'},
 {id:'hollow',n:'Sixteen',s:'Papaw went over this one with the pencil until the paper tore.',d:[34,40],end:1,open:1}];
// the end of the trip: which of Papaw's lines are still out there, whether the red is letting go, and what the pencil has to say about it
export const lost=()=>M.done.bell&&!M.done.hollow?STOPS.filter(s=>!s.end&&M.done[s.id]&&!store.get('pencil',{})[s.id]):[];
export const M={fade:0,cut:0,all:0,on:false,cx:IW*.5,cy:IH*.5,z:.4,to:null,done:{},run:null,free:false,sel:null,t:0,dim:0,dimTo:0,ready:false,dirty:1};
let img,R=null,W=1,H=1,D=1;const legs={};
export async function loadMap(){img=new Image();img.src='a/seat.webp';const f=[['pencil','pencil'],['red','red']].map(([n,u])=>new FontFace(n,`url(f/${u}.woff2)`).load().then(q=>document.fonts.add(q)).catch(()=>{}));[R]=await Promise.all([fetch('a/route.json').then(r=>r.json()),img.decode(),...f]);
 let side=0;for(const s of STOPS){const L=R.legs[s.id];let p=L.p.map(q=>at(...q));const o=[];for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[c,d]=p[i+1],l=hyp(c-a,d-b),n=Math.max(1,Math.round(l/9));for(let j=0;j<n;j++)o.push([a+(c-a)*j/n,b+(d-b)*j/n]);}o.push(p.at(-1));
  // a hand, not a ruler: a slow wander off the road, and a second trip runs beside the first
  const sd=s.id==='lyric'?6:0;let len=0;const q=o.map((v,i)=>{const a=o[Math.max(0,i-2)],b=o[Math.min(o.length-1,i+2)],dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy)||1,w=(Math.sin(i*.31+side)*1.6+Math.sin(i*.83+side*2)*1.1+Math.sin(i*2.1)*.5)+sd;return[v[0]-dy/l*w,v[1]+dx/l*w];});const c=[0];for(let i=1;i<q.length;i++){len+=hyp(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);c.push(len);}legs[s.id]={q,c,len,mi:L.mi};side+=3.7;s.p=at(...R.stops[s.id]);}
 M.home=at(...R.stops.home);M.ready=true;size();}
export const miles=id=>legs[id]?.mi||0;
export function size(){D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;M.dirty=1;hold();}addEventListener('resize',()=>{size();if(M.on&&M.sel&&!M.run)focus(M.sel,.01);});
const zmin=()=>Math.max(W/IW,H/IH),zmax=()=>Math.max(1.35,zmin()*1.5);
function hold(){M.z=clamp(M.z,zmin(),zmax());M.cx=clamp(M.cx,W/2/M.z,IW-W/2/M.z);M.cy=clamp(M.cy,H/2/M.z,IH-H/2/M.z);}
const pad=()=>W>H?[W*.16,0]:[0,-H*.13];// keep the subject clear of the card
export function look(px,py,z,t=1.6){z=clamp(z,zmin(),zmax());const[a,b]=pad();M.to={x:px-a/z,y:py-b/z,z,t,k:0,f:[M.cx,M.cy,M.z]};}
export function focus(id,t=1.6){const s=STOPS.find(s=>s.id===id);if(s)look(...s.p,Math.max(.62,zmin()*1.25),t);}
export function whole(t){look(IW/2,IH/2,zmin(),t);}
export const drawLeg=(id,T,end)=>{M.run={id,k:0,T,end,c:0};snd.play('pencil',{loop:true,id:'pencil',v:.55});};
// what gets written beside a stop once it is done: Papaw's pencil, then the red one
export const NOTES={lyric:['Went in. Could not light it.',[44,40],'You did.',[52,92]]};
const RED='#9c1410',GR='#1d1b1a';let sd=1;const rr=()=>(sd=sd*16807%2147483647)/2147483647;
function stroke(q,n,f,col,w,a){// waxy pencil: three passes that do not quite agree
 x.strokeStyle=col;x.lineCap=x.lineJoin='round';for(let p=0;p<3;p++){x.globalAlpha=a*[.85,.45,.4][p];x.lineWidth=w*[1,.55,.4][p];if(p===2)x.setLineDash([w*2.2,w*.9,w*4,w*.6]);x.beginPath();const o=(p-1)*w*.22;for(let i=0;i<=n;i++)i?x.lineTo(q[i][0]+o,q[i][1]-o):x.moveTo(q[i][0]+o,q[i][1]-o);if(f)x.lineTo(f[0]+o,f[1]-o);x.stroke();}x.setLineDash([]);x.globalAlpha=1;}
function ring(p,r,col,w,a,k=1,s=1){const q=[];sd=1+Math.round(p[0]*7+s*31);const o=rr()*6,e=.86+rr()*.2;for(let i=0;i<=44*k;i++){const t=i/44*7.1+o,g=r*(1+.05*Math.sin(t*2+s)+i*.0022);q.push([p[0]+Math.cos(t)*g,p[1]+Math.sin(t)*g*e]);}if(q.length>1)stroke(q,q.length-1,null,col,w,a);}
function word(t,px,py,f,z,col,al='left',a=1,rot=0,halo=0){x.save();x.translate(px,py);x.rotate(rot);x.font=`${z}px ${f}`;x.textAlign=al;x.textBaseline='middle';x.lineJoin='round';if(halo){x.globalCompositeOperation='source-over';x.strokeStyle='#e9d9a6';for(const[w,g]of[[.7,.10],[.45,.14],[.24,.20]]){x.lineWidth=z*w;x.globalAlpha=halo*g*1.6;x.strokeText(t,0,0);}x.globalCompositeOperation='multiply';}x.fillStyle=x.strokeStyle=col;x.globalAlpha=a;x.lineWidth=z*.035;x.strokeText(t,0,0);x.fillText(t,0,0);x.restore();}
// a little red house at the edge of the paper, and nothing under it
function house(lw,fs){const a=1090,b=1996;stroke([[a-26,b],[a-26,b-32],[a+26,b-32],[a+26,b],[a-26,b]],4,null,RED,4.4,.95);stroke([[a-34,b-28],[a,b-62],[a+34,b-28]],2,null,RED,4.4,.95);stroke([[a-6,b],[a-6,b-18],[a+7,b-18],[a+7,b]],3,null,RED,3.4,.9);word('You',a+48,b-20,'red',Math.max(46,fs*1.2),RED,'left',.95,-.04,1);const q=[];for(let i=0;i<=60;i++){const u=i/60;q.push([lerp(a,M.home[0],u)+Math.sin(u*7)*16*(1-u)+Math.sin(i*.9)*1.6,lerp(b-66,M.home[1]+22,u)+Math.sin(i*.7)*1.4]);}stroke(q,60,null,RED,lw,.9);}
// Papaw's pencil, once you carry it: it lies on the map, worn short
function pencilOn(){x.save();x.globalCompositeOperation='source-over';x.translate(1530,2088);x.rotate(-.16);x.globalAlpha=.42;x.fillStyle='#1a1208';x.beginPath();x.ellipse(6,13,122,9,0,0,7);x.fill();x.globalAlpha=1;const g=x.createLinearGradient(0,-10,0,10);g.addColorStop(0,'#c9553c');g.addColorStop(.35,'#a93222');g.addColorStop(.36,'#8c2418');g.addColorStop(.72,'#7a1d13');g.addColorStop(.73,'#571009');g.addColorStop(1,'#4a0e08');x.fillStyle=g;x.fillRect(-118,-10,176,20);const w=x.createLinearGradient(0,-10,0,10);w.addColorStop(0,'#e6c48e');w.addColorStop(.6,'#c89a60');w.addColorStop(1,'#8a6236');x.fillStyle=w;x.beginPath();x.moveTo(56,-10);x.lineTo(64,-5);x.lineTo(57,0);x.lineTo(66,5);x.lineTo(56,10);x.lineTo(110,2.6);x.lineTo(110,-2.6);x.fill();x.beginPath();x.moveTo(55,-10);x.lineTo(110,-2.6);x.lineTo(110,2.6);x.lineTo(55,10);x.fill();x.fillStyle='#23211f';x.beginPath();x.moveTo(104,-3.4);x.lineTo(119,.4);x.lineTo(104,3.4);x.fill();x.fillStyle='#c79a63';x.beginPath();x.ellipse(-118,0,3.2,10,0,0,7);x.fill();x.fillStyle='#23211f';x.beginPath();x.ellipse(-118,0,1.2,3,0,0,7);x.fill();x.restore();}
export function draw(){if(!M.ready||!M.on)return;const z=M.z*D;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.setTransform(z,0,0,z,W/2*D-M.cx*z,H/2*D-M.cy*z);x.drawImage(img,0,0,IW,IH);x.globalCompositeOperation='multiply';
 const lw=Math.max(5.2,2.6/M.z),fs=Math.max(24,12.5/M.z),done=M.done,next=STOPS.findIndex(s=>!done[s.id]);
 const Z=M.done.hollow,miss=lost();ring(M.home,20,GR,3,.75,1,3);if(M.house&&!Z)house(lw,fs);if(!(done.lyric||M.lyric))word("Papaw's",M.home[0]+28,M.home[1]+26,'red',fs*1.05,GR,'left',.95,-.05,1);
 STOPS.forEach((s,i)=>{const red=done[s.id]||M.named===s.id,o=s.d;if(s.end){ring(s.p,17,GR,3,.55,1,i);for(let j=0;j<5;j++)stroke([[s.p[0]-19,s.p[1]-14+j*7],[s.p[0]+19,s.p[1]-19+j*7.5]],1,null,GR,4,.75);if(red||done.bell)word(s.n,s.p[0]+o[0],s.p[1]+o[1],'red',fs*1.05,red?RED:GR,'left',.95,-.045,1);return;}ring(s.p,17,red?RED:GR,red?4.4:2.8,red?.95:.62,1,i);const f=Math.min(2.4,fs/24);word(s.n,s.p[0]+o[0],s.p[1]+o[1]*Math.min(1.5,f),'red',fs*1.05,GR,s.al||'left',red||i===next?1:.85,-.045,1);if(red)word(String(i+1),s.p[0]-(s.al==='right'?-26:26),s.p[1]-24,'red',fs*1.25,RED,'center',.95);if(miss.includes(s))word('?',s.p[0]+(s.al==='right'?34:-34),s.p[1]+20,'pencil',fs*2.1,GR,'center',1,.1,1);});
 STOPS.forEach((s,i)=>{const a=.9*(1-clamp(M.fade*17-i));if(done[s.id]&&a>.01)stroke(legs[s.id].q,legs[s.id].q.length-1,null,RED,lw,a);});
 if(M.run||M.held){const id=(M.run||M.held).id,L=legs[id],d=L.len*(M.run?ease(M.run.k):1);let i=0;while(i<L.c.length-1&&L.c[i+1]<d)i++;const a=L.q[i],b=L.q[Math.min(i+1,L.q.length-1)],u=L.c[i+1]>L.c[i]?clamp((d-L.c[i])/(L.c[i+1]-L.c[i])):0;M.tip=[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];stroke(L.q,i,M.tip,RED,lw,.9);if(M.run?.c>0||M.held)ring(STOPS.find(s=>s.id===id).p,28,RED,5.2,.95,M.held?1:Math.min(1,M.run.c),9);}
 for(const n of M.notes||[]){const q=STOPS.find(s=>s.id==='lyric').p,f=Math.max(30,15/M.z);word(n.s.slice(0,Math.ceil(n.s.length*n.k)),q[0]+n.p[0],q[1]+n.p[1]*f/30,'red',f*(n.c?1.35:1),n.c?RED:GR,'left',n.c?.95:.7,-.05,1);}
 if(M.sign>0){const t=M.name?M.name:'you',f='This map belongs to '+t;const n=Math.ceil(f.length*M.sign);if(!M.cut)word(f.slice(0,n),1395,1985,'red',56,RED,'left',.95,-.035);else{const h='This map belongs to ';x.font='56px red';const w=x.measureText(h).width,c=Math.cos(.035),g=Math.sin(.035);word(h,1395,1985,'red',56,RED,'left',.95-.62*M.cut,-.035);word(t,1395+w*c,1985-w*g,'red',56,RED,'left',.95,-.035);for(let j=0;j<4;j++){const k=clamp(M.cut*4-j),q=[];if(k<=0)break;for(let i=0;i<=24;i++){const u=i/24*k,v=(j%2?1-u:u)*(w-14);q.push([1392+v*c+g*0,1977+j*6-v*g+Math.sin(i*1.3+j*2)*4]);}stroke(q,24,null,GR,4.5,.8);}}}
 if(M.all>0){const f='That\u2019s all of them. P.';word(f.slice(0,Math.ceil(f.length*M.all)),1402,1926,'pencil',50,GR,'left',.95,-.03);}
 if(M.year&&!M.done.hollow)word('That\u2019s long enough. You can say it now.',520,1890,'pencil',38,GR,'left',.85,-.02);
 if(M.pen??=store.get('haspencil',0))pencilOn();
 x.globalCompositeOperation='source-over';x.setTransform(D,0,0,D,0,0);const g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,hyp(W,H)*.6);g.addColorStop(0,`rgba(6,4,3,${M.dim*.75})`);g.addColorStop(1,`rgba(4,3,3,${Math.min(1,.50+M.dim*.5)})`);x.fillStyle=g;x.fillRect(0,0,W,H);M.dirty=0;}
const ease=k=>k<.5?2*k*k:1-(1-k)*(1-k)*2;
export function tick(dt){if(!M.on)return;M.t+=dt;if(Math.abs(M.dim-M.dimTo)>.004){M.dim=damp(M.dim,M.dimTo,2.2,dt);M.dirty=1;}
 if(M.signTo&&M.sign<1){M.sign=Math.min(1,(M.sign||0)+dt/3);M.dirty=1;}
 for(const[k,g,T]of[['fade','fadeTo',7.5],['cut','cutTo',2.6],['all','allTo',2.2]])if(M[g]&&M[k]<1){M[k]=Math.min(1,M[k]+dt/T);M.dirty=1;}
 for(const n of M.notes||[])if(n.k<1){n.k=Math.min(1,n.k+dt/(n.c?1.1:2.2));M.dirty=1;}
 const r=M.run;if(r){M.dirty=1;if(r.k<1){r.k=Math.min(1,r.k+dt/r.T);if(M.tip&&!M.free){const[a,b]=pad(),z=Math.max(.72,zmin()*1.3);M.z=damp(M.z,clamp(z,zmin(),zmax()),1.4,dt);M.cx=damp(M.cx,M.tip[0]-a/M.z,2.6,dt);M.cy=damp(M.cy,M.tip[1]-b/M.z,2.6,dt);M.to=null;hold();}}else{r.c+=dt/.7;if(r.c>=1){M.run=null;M.held={id:r.id};M.named=r.id;snd.stop('pencil',.1);r.end?.();}}}
 if(M.to){const o=M.to;o.k=Math.min(1,o.k+dt/o.t);const e=ease(o.k);M.z=lerp(o.f[2],o.z,e);M.cx=lerp(o.f[0],o.x,e);M.cy=lerp(o.f[1],o.y,e);hold();M.dirty=1;if(o.k>=1)M.to=null;}
 if(M.dirty)draw();}
// drag, pinch, wheel, tap a circle
const F=new Map();let mv=0,pd=0;export const on={pick(){}};
cv.addEventListener('pointerdown',e=>{if(!M.free)return;try{cv.setPointerCapture(e.pointerId);}catch{}F.set(e.pointerId,[e.clientX,e.clientY]);mv=0;M.to=null;pd=0;});
cv.addEventListener('pointermove',e=>{const o=F.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];mv+=hyp(dx,dy);F.set(e.pointerId,[e.clientX,e.clientY]);if(F.size===1){M.cx-=dx/M.z;M.cy-=dy/M.z;}else{const[a,b]=[...F.values()],d=hyp(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(pd)zoom(d/pd,mx,my);pd=d;M.cx-=dx/2/M.z;M.cy-=dy/2/M.z;mv=99;}hold();M.dirty=1;});
const up=e=>{const o=F.get(e.pointerId);if(!o)return;F.delete(e.pointerId);pd=0;if(e.type==='pointerup'&&mv<9){const px=M.cx+(o[0]-W/2)/M.z,py=M.cy+(o[1]-H/2)/M.z;let b=null,bd=Math.max(34,30/M.z);for(const s of STOPS){const d=hyp(s.p[0]-px,s.p[1]-py);if(d<bd){bd=d;b=s;}}if(b)on.pick(b.id);}};for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,up);
function zoom(f,mx,my){const a=M.cx+(mx-W/2)/M.z,b=M.cy+(my-H/2)/M.z;M.z=clamp(M.z*f,zmin(),zmax());M.cx=a-(mx-W/2)/M.z;M.cy=b-(my-H/2)/M.z;}
cv.addEventListener('wheel',e=>{if(!M.free)return;e.preventDefault();M.to=null;zoom(Math.exp(-e.deltaY*.0014),e.clientX,e.clientY);hold();M.dirty=1;},{passive:false});
