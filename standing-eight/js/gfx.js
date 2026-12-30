// The low-resolution screen, the pixel type and the fighters' pictures.
export const G={W:320,H:240,c:null,g:null};
const SKIN=1,HAIR=2,GLOVE=3,TAPE=4,TRUNK=5,TRIM=6,BOOT=7,SOLE=8,WHITE=9,DARK=10,LIPS=11,BEYE=12,BCHK=13,BEARD=14,SHIRT=15,RIBS=16,GRAY=17,BROW=18;
let PAL,FONT;const B='art/';
const get=(u,n=0)=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()}).catch(e=>{if(n<2)return new Promise(r=>setTimeout(r,500*(n+1))).then(()=>get(u,n+1));throw e});
export async function boot(){[PAL,FONT]=await Promise.all([get(B+'pal.json'),get(B+'font.json')])}
export const palNames=()=>PAL;
const img={};export function pic(n){if(!img[n]){img[n]=new Image();img[n].src=B+n+'.png'}return img[n]}
export const ready=n=>pic(n).complete&&pic(n).naturalWidth>0;
// ---- type
const fc={};
function fontOf(col){if(fc[col])return fc[col];const c=document.createElement('canvas');c.width=95*8;c.height=8;const g=c.getContext('2d');g.fillStyle=col;FONT.forEach((h,i)=>{for(let y=0;y<8;y++){const b=parseInt(h.substr(y*2,2),16);for(let x=0;x<8;x++)if(b>>(7-x)&1)g.fillRect(i*8+x,y,1,1)}});return fc[col]=c}
export function text(s,x,y,col='#fff',o={}){const g=G.g,k=o.k||1,sh=o.sh===undefined?'#0a0812':o.sh;s=String(s);const w=s.length*8*k;if(o.a==='c')x-=w/2;if(o.a==='r')x-=w;x|=0;y|=0;
 const put=(c,dx,dy)=>{const f=fontOf(c);for(let i=0;i<s.length;i++){const n=s.charCodeAt(i)-32;if(n>0&&n<95)g.drawImage(f,n*8,0,8,8,x+i*8*k+dx,y+dy,8*k,8*k)}};
 if(o.line){for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,-1],[1,-1],[-1,1],[0,2],[1,2]])put(o.line,a*(k>1?k/2:1)|0,b*(k>1?k/2:1)|0)}else if(sh)put(sh,k>1?k/2|0||1:1,k>1?k/2|0||1:1);
 put(col,0,0);if(o.hi){g.save();g.beginPath();g.rect(x,y,w,4*k);g.clip();put(o.hi,0,0);g.restore()}return w}
export function wrap(s,n){const out=[];let l='';for(const w of s.split(' ')){if((l+' '+w).trim().length>n){out.push(l);l=w}else l=(l+' '+w).trim()}if(l)out.push(l);return out}
// ---- shapes
export const R=(x,y,w,h,c)=>{G.g.fillStyle=c;G.g.fillRect(x|0,y|0,w|0,h|0)};
export function panel(x,y,w,h,o={}){x|=0;y|=0;w|=0;h|=0;const c=o.c||'#2c2a50',hi=o.hi||'#6a68a8',lo=o.lo||'#12102a';R(x-1,y-1,w+2,h+2,'#05040c');R(x,y,w,h,c);R(x,y,w,1,hi);R(x,y,1,h,hi);R(x,y+h-1,w,1,lo);R(x+w-1,y,1,h,lo);
 if(o.studs){for(let j=6;j<h-4;j+=12)for(let i=6;i<w-4;i+=12){R(x+i,y+j,3,3,lo);R(x+i,y+j,2,2,hi)}}}
export function bar(x,y,w,h,v,col){R(x-1,y-1,w+2,h+2,'#05040c');R(x,y,w,h,'#1a0a14');const n=Math.max(0,Math.min(w,Math.round(w*v)));const c={red:['#ff6a50','#e02828','#900c18'],gold:['#fff0a0','#f0b020','#a05c08'],blue:['#a0d8ff','#3080f0','#103880'],green:['#b0ffa0','#30c040','#0c6020'],gray:['#b0b0c0','#707088','#383848']}[col];R(x,y,n,h,c[1]);R(x,y,n,1,c[0]);R(x,y+h-1,n,1,c[2])}
// ---- fighters
const mixA=(a,b,t)=>a.map((c,i)=>c.map((v,k)=>v*(1-t)+b[i][k]*t));
const lin=(rgb,a,b)=>[...Array(8)].map((_,i)=>rgb.map(v=>v*(a+(b-a)*i/7)));
const ramp=h=>{const c=h.split(' ').map(x=>[0,2,4].map(i=>parseInt(x.substr(i,2),16)));return[...Array(8)].map((_,i)=>{const t=i/7*(c.length-1),k=Math.min(t|0,c.length-2);return c[k].map((v,j)=>v*(1-t+k)+c[k+1][j]*(t-k))})};
export function palette(p,hurt=[0,0,0]){const s=PAL.SK[p.sk],h=PAL.HR[p.hair],C=PAL.CL,P=[...Array(32)].map(()=>s);
 P[HAIR]=h;P[BROW]=mixA(s.map(c=>c.map(v=>v*.35)),h,.7);P[GRAY]=PAL.HR.gray.map(c=>c.map(v=>v*.8));P[BEARD]=mixA(s,h,p.beard||.5).map(c=>c.map(v=>v*.95));P[GLOVE]=C[p.glove||'red'];P[TAPE]=C.white;P[TRUNK]=C[p.trunk];P[TRIM]=C[p.trim||'white'];P[BOOT]=C[p.boot||'black'];P[SOLE]=C.white;
 P[WHITE]=ramp('50404a 90808a d0c8cc ffffff');P[DARK]=ramp('080406 100608 200c0c 301414');P[LIPS]=mixA(s.map(c=>c.map(v=>v*.8)),lin([150,60,55],.3,1.3),.35);P[SHIRT]=C[p.shirt||'white'];
 const rd=lin([205,40,45],.2,1.2),pu=lin([120,40,95],.2,1.3);P[BEYE]=mixA(s,pu,hurt[0]);P[BCHK]=mixA(s,rd,hurt[1]);P[RIBS]=mixA(s,rd,hurt[2]);
 const o=new Uint32Array(256);for(let m=1;m<32;m++)for(let l=0;l<8;l++){const c=P[m][l].map(v=>Math.max(0,Math.min(255,Math.round(v))));o[m*8+l]=(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0}return o}
async function inflate(b64,n){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const r=new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')));return new Uint8Array(await r.arrayBuffer())}
const raw={};
export function load(id){return raw[id]||(raw[id]=get(B+id+'.json').then(async j=>{j.b=await inflate(j.d,j.n);j.d=null;return j}).catch(e=>{delete raw[id];throw e}))}
export function forget(keep){for(const k in raw)if(!keep.includes(k)&&k!=='dot'&&k!=='ref')delete raw[k]}
export class Look{ // one fighter in one set of colours, packed on one picture
 constructor(j,pal){this.j=j;this.p=pal;this.a=j.a;this.hurt='';this.lay();this.paint([0,0,0])}
 lay(){const f=this.j.f,W=1024;let x=0,y=0,rh=0;this.at=[];for(const q of f){if(x+q[0]>W){x=0;y+=rh+1;rh=0}this.at.push([x,y]);x+=q[0]+1;rh=Math.max(rh,q[1])}this.c=document.createElement('canvas');this.c.width=W;this.c.height=y+rh+1}
 paint(h){const k=h.join();if(k===this.hurt)return;this.hurt=k;const P=palette(this.p,h),g=this.c.getContext('2d'),W=this.c.width,im=g.createImageData(W,this.c.height),d=new Uint32Array(im.data.buffer),b=this.j.b;
  this.j.f.forEach((q,i)=>{const[ax,ay]=this.at[i];let o=q[4];for(let y=0;y<q[1];y++){let t=(ay+y)*W+ax;for(let x=0;x<q[0];x++,o++,t++)if(b[o])d[t]=P[b[o]]}});g.putImageData(im,0,0)}
 n(a){return this.a[a]?this.a[a][1]:0}
 draw(a,i,x,y,o={}){const A=this.a[a];if(!A)return;const k=A[0]+Math.max(0,Math.min(A[1]-1,i|0)),q=this.j.f[k],[sx,sy]=this.at[k],g=o.g||G.g;let h=q[1];if(o.cut!==undefined)h=Math.min(h,o.cut-(Math.round(y)+q[3]));if(h<=0)return;
  if(o.flip){g.save();g.translate(Math.round(x),0);g.scale(-1,1);g.drawImage(this.c,sx,sy,q[0],h,q[2],Math.round(y)+q[3],q[0],h);g.restore()}else g.drawImage(this.c,sx,sy,q[0],h,Math.round(x)+q[2],Math.round(y)+q[3],q[0],h)}
 small(a,i,P,crop){const k=this.a[a][0]+i,q=this.j.f[k],c=document.createElement('canvas'),[cx,cy,cw,ch]=crop||[0,0,q[0],q[1]];c.width=cw;c.height=ch;const g=c.getContext('2d'),im=g.createImageData(cw,ch),d=new Uint32Array(im.data.buffer);for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const X=x+cx,Y=y+cy;if(X>=0&&Y>=0&&X<q[0]&&Y<q[1]){const v=this.j.b[q[4]+Y*q[0]+X];if(v)d[y*cw+x]=P[v]}}g.putImageData(im,0,0);return c}
}
export function hurtOf(f){const q=v=>Math.round(Math.max(0,Math.min(1,v))*4)/4;return[q((f.head-22)/75)*.8,q((f.head-10)/60)*.7,q((f.body-6)/60)*.45]}
