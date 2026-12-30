// Shared next-step pointer, version 1. After `wait` seconds on the same goal it points at the thing to go to or use.
// No libraries. See README.md beside this file in /mnt/project-files/scripts/hints/
const NS='http://www.w3.org/2000/svg',mk=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e;};
export function makeHint(o={}){
 const c={wait:10,unit:'ft',scale:1,color:'#fff4dc',lineColor:'#ff5a48',near:2.2,remember:true,z:4,mid:.42,root:document.body,...o};
 const H={on:true,shown:false,t:0,key:null,k:0,mode:''},seen=new Map();
 const s=mk('svg',{'aria-hidden':'true'});s.style.cssText=`position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:${c.z};display:none`;c.root.append(s);H.el=s;
 const id='hg'+Math.random().toString(36).slice(2,7),g0=mk('radialGradient',{id},mk('defs',{},s));mk('stop',{offset:0,'stop-color':c.color,'stop-opacity':.42},g0);mk('stop',{offset:1,'stop-color':c.color,'stop-opacity':0},g0);
 const dark={fill:'none',stroke:'#000','stroke-opacity':.5,'stroke-linecap':'round','stroke-linejoin':'round'},lit={fill:'none',stroke:c.color,'stroke-linecap':'round','stroke-linejoin':'round'};
 const way=mk('g',{},s),w1=mk('path',{...dark,'stroke-width':7,'stroke-opacity':.32},way),w2=mk('path',{...lit,stroke:c.lineColor,'stroke-width':3.4,'stroke-dasharray':'2 11'},way);
 const ring=mk('g',{},s);mk('circle',{r:44,fill:`url(#${id})`},ring);const pu=mk('g',{},ring);mk('circle',{r:23,...dark,'stroke-width':6},pu);mk('circle',{r:23,...lit,'stroke-width':2.6},pu);
 const bx=mk('g',{},ring);mk('rect',{...dark,'stroke-width':6},bx);mk('rect',{...lit,'stroke-width':2.8},bx);
 const dn=mk('g',{},ring);for(const a of[{...dark,'stroke-width':7},{...lit,'stroke-width':3.4}])mk('path',{d:'M-9-9L0 0L9-9',...a},dn);
 const ar=mk('g',{},s);mk('circle',{r:40,fill:`url(#${id})`},ar);const at=mk('g',{},ar);for(const a of[{...dark,'stroke-width':8},{...lit,'stroke-width':4}])mk('path',{d:'M-7-14L8 0L-7 14',...a},at);
 const tx=mk('text',{'text-anchor':'middle','font-size':13,'font-family':'system-ui,sans-serif','font-weight':600,fill:c.color,stroke:'#000','stroke-opacity':.6,'stroke-width':3,'paint-order':'stroke'},s);
 const T=(e,x,y,r=0,k=1)=>e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${k.toFixed(3)})`);
 let clock=0,pt=null;
 // m: view-projection matrix, 16 numbers, columns first (three.js .elements). R: where the canvas is on the page
 const proj=(m,p,R)=>{const[x,y,z]=p,w=m[3]*x+m[7]*y+m[11]*z+m[15],a=m[0]*x+m[4]*y+m[8]*z+m[12],b=m[1]*x+m[5]*y+m[9]*z+m[13];return{w,x:a,y:b,X:R.left+(a/w*.5+.5)*R.width,Y:R.top+(.5-b/w*.5)*R.height};};
 H.progress=()=>{H.t=0;seen.delete(H.key);};
 H.reset=()=>{H.t=0;H.key=null;seen.clear();H.k=0;s.style.display='none';H.shown=false;};
 H.now=()=>{H.t=c.wait;};
 // q: {key, target, pause, matrix, rect, from, way, dist}. target: [x,y,z] | {x,y} on the page | an element | a function | null
 H.tick=(dt,q)=>{clock+=dt;
  if(q.key!==H.key){if(c.remember&&H.key!=null)seen.set(H.key,H.t);H.key=q.key;H.t=c.remember&&seen.get(q.key)||0;pt=null;}
  if(!q.pause&&q.key)H.t+=dt;
  let t=null;if(H.on&&!q.pause&&q.key&&H.t>=c.wait){t=typeof q.target==='function'?q.target():q.target;}
  H.shown=!!t;H.k+=((t?1:0)-H.k)*(1-Math.exp(-dt*(t?4:12)));if(!t){if(H.k<.02){s.style.display='none';H.mode='';}else s.style.opacity=H.k;return;}
  s.style.display='';s.style.opacity=H.k;const R=q.rect||{left:0,top:0,width:innerWidth,height:innerHeight},b=Math.sin(clock*3.4),W=innerWidth,G=innerHeight;let wide=0,X,Y,m3=false,on=true,d=null,a=0,dx=0,dy=0;
  if(Array.isArray(t)){m3=true;const p=proj(q.matrix,t,R);if(q.from)d=Math.hypot(t[0]-q.from[0],t[1]-q.from[1],t[2]-q.from[2])*c.scale;on=p.w>.05&&p.X>R.left+16&&p.X<R.left+R.width-16&&p.Y>R.top+16&&p.Y<R.top+R.height-16;X=p.X;Y=p.Y;
   if(!on){const e=q.way&&q.way.length?q.way[0]:null,v=e?proj(q.matrix,e,R):p;const oe=e&&v.w>.05&&Math.abs(v.x/v.w)<.9;H.mode=oe?'line':'edge';dx=v.w>.05?v.x/v.w*R.width:v.x*(v.x*v.x>0?1e4:1)||1e4;dy=v.w>.05?-v.y/v.w*R.height:0;if(oe){dx=X-R.left-R.width/2;if(p.w<=0)dx=(p.x<0?-1:1)*1e4;dy=p.w>.05?dy:0;}}
  }else{if(t.getBoundingClientRect){let r=t.getBoundingClientRect();{const l=Math.max(r.left,0),q=Math.min(r.right,W),u=Math.max(r.top,0),v=Math.min(r.bottom,G);if(q-l>18&&v-u>18&&(q-l<r.width||v-u<r.height))r={left:l,top:u,width:q-l,height:v-u};}/* partly off the page: the part you can see */if(!r.width){H.shown=false;s.style.display='none';return;}X=r.left+r.width/2;Y=r.top+r.height/2;t=null;if(r.width>r.height*1.35)wide=r;on=X>8&&X<W-8&&Y>8&&Y<G-8;var big=Math.max(1,Math.min(4,Math.hypot(r.width,r.height)/62));}else{X=t.x;Y=t.y;on=X>8&&X<W-8&&Y>8&&Y<G-8;}if(!on){dx=X-W/2;dy=Y-G/2;}}
  if(on){H.mode='ring';const far=d!=null?Math.max(.62,Math.min(1.15,3.4/Math.max(d,.5)+.45)):big||1,k=far*(1+b*.07);ring.style.display='';ar.style.display='none';T(ring,X,Y);T(pu,0,0,0,k);pu.style.display=wide?'none':'';ring.firstChild.style.display=wide?'none':'';bx.style.display=wide?'':'none';let up=29*far+3;
   // a wide button gets a frame round it, so its words stay readable
   if(wide){const w=wide.width/2+6+b*2,h=wide.height/2+6+b*2;up=h+6;for(const e of bx.children){e.setAttribute('x',-w);e.setAttribute('y',-h);e.setAttribute('width',2*w);e.setAttribute('height',2*h);e.setAttribute('rx',Math.min(h,12));}}
   T(dn,0,Y-R.top<70?up+12-b*3:-up-b*3,Y-R.top<70?180:0);}
  else{ring.style.display='none';ar.style.display='';const L=R.left+34,Q=R.left+R.width-34,U=R.top+Math.max(70,R.height*.24),V=R.top+R.height*(c.mid+.14),cx=R.left+R.width/2,cy=R.top+R.height*c.mid,B=m3?V:R.top+R.height-46;const f=Math.max(Math.abs(dx)/((Q-L)/2),1e-6),h=dy<0?-dy/(cy-(m3?U:R.top+34)):dy/(B-cy);const K=1/Math.max(f,h,1e-6);X=cx+dx*K;Y=cy+dy*K;a=Math.atan2(dy,dx)*180/Math.PI;if(h>f&&dy>0&&Math.abs(X-cx)<R.width*.12)X=cx+R.width*.12*(X<cx?-1:1);T(ar,X,Y);T(at,b*3*Math.cos(a/57.3),b*3*Math.sin(a/57.3),a);}
  const show=d!=null&&d>c.near;tx.style.display=show?'':'none';if(show){const u=c.unit==='ft'?d>804?(d/1609.34).toFixed(1)+' mi':Math.round(d*3.28084)+' ft':Math.round(d)+' m';if(tx.textContent!==u)tx.textContent=u;const below=on&&Y-R.top<70?62:on?48:38;tx.setAttribute('x',Math.min(W-26,Math.max(26,X)).toFixed(1));tx.setAttribute('y',(Y+below>R.top+R.height-6?Y-44:Y+below).toFixed(1));}
  // the way there, drawn on the floor as far as the next corner
  let D='',n=0;if(m3&&q.floor&&q.floor.length){let pen=false;for(const f of q.floor){const p=proj(q.matrix,f,R);if(p.w<.35){pen=false;continue;}D+=(pen?'L':'M')+p.X.toFixed(1)+' '+p.Y.toFixed(1);pen=true;n++;}}
  way.style.display=n>1?'':'none';if(n>1){w1.setAttribute('d',D);w2.setAttribute('d',D);w2.setAttribute('stroke-dashoffset',(-clock*26%13).toFixed(1));}};
 return H;}
