// Sets an animal into the scene. The sheets are drawn facing right with the sun up on the left, so an animal walking left was lit from the wrong side.
// Every frame gets one light from the upper left whichever way it faces, the colour of the ground and air around it, a cast shadow in its own shape and dark spots under its feet.
const cx=(w,h,o)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c.getContext('2d',o)};
// tint: the colour of the light on this ground. low: light bounced up off the ground. air: what distance fades to. grass: blades that stand in front of the feet
export const LOOK={
 valley:{tint:'#fff4e6',low:'#8a6838',air:'#b9b7a4',grass:['#74482a','#9c683a','#be8e54','#d8b47c']},
 river:{tint:'#e6efee',low:'#4c7a78',air:'#a9c0b4',grass:['#4a6a2a','#6d8a34','#93a848','#b9c065']},
 ridge:{tint:'#edf2e4',low:'#5c7434',air:'#9fb4a4',grass:['#34502a','#4c6c32','#6c8a3e','#96a653']},
 field:{tint:'#f8f4e2',low:'#7c7034',air:'#b2bca4',grass:['#5a6a2c','#74803a','#8f9448','#a9a456']},
 line:{tint:'#eef1e4',low:'#74682e',air:'#aab6a4',grass:['#54502a','#7a6e38','#a08e4c','#c4b06c']}};
const kept=new Map(),MAX=22;let spare=null;
const scratch=(w,h)=>{spare??=cx(w,h);const c=spare.canvas;if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}spare.globalCompositeOperation='source-over';spare.clearRect(0,0,c.width,c.height);return spare};
export const forget=()=>kept.clear();
// i: sheet, [ax,ay,w,h]: the frame in it, dir: which way it faces, m: pixels a metre, far: 0 near to 1 at 400 yards
export function lit(i,id,[ax,ay,w,h],dir,m,site,far){
 const key=id+ax+','+ay+dir+site+far;let q=kept.get(key);if(q){kept.delete(key);kept.set(key,q);return q}
 const K=LOOK[site],g=cx(w,h),flip=dir<0,put=(c,x=0,y=0)=>{if(flip){c.save();c.translate(w,0);c.scale(-1,1);c.drawImage(i,ax,ay,w,h,-x,y,w,h);c.restore()}else c.drawImage(i,ax,ay,w,h,x,y,w,h)};put(g);
 const wash=(op,a,fill)=>{g.globalCompositeOperation=op;g.globalAlpha=a;g.fillStyle=fill;g.fillRect(0,0,w,h)},grad=(x0,y0,x1,y1,...s)=>{const r=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([p,c])=>r.addColorStop(p,c));return r};
 wash('multiply',1,K.tint);
 wash('multiply',1,flip?grad(0,h*.1,w,h*.75,[0,'#fffaf0'],[.30,'#fff4e4'],[.62,'#c8c0c4'],[1,'#8c88a4']):grad(0,0,w,h*.95,[0,'#fffaf0'],[.6,'#f8f4f0'],[1,'#b8b2c6']));
 if(flip)wash('soft-light',.55,grad(0,0,w*.6,h*.5,[0,'#ffe6b0'],[1,'#ffe6b000']));
 wash('screen',.17,grad(0,h*.45,0,h,[0,K.low+'00'],[.5,K.low],[1,K.low+'60']));
 if(far>0)wash('source-over',far*.24,K.air);
 g.globalAlpha=1;g.globalCompositeOperation='destination-in';put(g);
 // a thin lit edge along the back and face, and a dark one on the side away from the sun
 const e=Math.max(1,Math.round(m*.010)),edge=(c,a,x,y)=>{const r=scratch(w,h);put(r);r.globalCompositeOperation='source-in';r.fillStyle=c;r.fillRect(0,0,r.canvas.width,r.canvas.height);r.globalCompositeOperation='destination-out';put(r,x,y);g.globalCompositeOperation='source-over';g.globalAlpha=a;g.drawImage(r.canvas,0,0,w,h,0,0,w,h)};
 edge('#ffe9bc',.46*(1-far*.5),e,e);edge('#2a2036',.42,-e,-Math.ceil(e/2));g.globalAlpha=1;
 // its shape in flat shadow colour, small and soft, and where it touches the ground
 const s=Math.min(1,110/w),sw=Math.ceil(w*s),sh=Math.ceil(h*s),c=cx(sw,sh,{willReadFrequently:true});c.imageSmoothingEnabled=true;c.drawImage(g.canvas,0,0,sw,sh);c.globalCompositeOperation='source-in';c.fillStyle='#120f1c';c.fillRect(0,0,sw,sh);
 const feet=[],D=c.getImageData(0,0,sw,sh).data,y0=Math.max(0,Math.floor(sh-m*s*.09));let a=-1;
 for(let x=0;x<=sw;x++){let on=false;if(x<sw)for(let y=y0;y<sh&&!on;y++)on=D[(y*sw+x)*4+3]>110;if(on&&a<0)a=x;if(!on&&a>=0){let y=sh-1;for(;y>y0;y--){let k=0;for(let u=a;u<x;u++)k|=D[(y*sw+u)*4+3]>110;if(k)break}feet.push([(a+x)/2/s,(y+1)/s,(x-a)/s]);a=-1}}
 q={c:g.canvas,s:c.canvas,feet};kept.set(key,q);if(kept.size>MAX)kept.delete(kept.keys().next().value);return q}
// a few blades of the stand's own grass in front of the feet, in the painting's own pixels (d screen pixels each). They belong to the ground, so they stay put as the animal walks through
export function blades(X,site,x0,x1,m,at,ry,y0,d){const G=LOOK[site].grass,st=.035,S=v=>Math.round(v/d)*d,f=q=>q-Math.floor(q);for(let i=Math.floor(x0/st);i<x1/st;i++){const r=f(Math.sin(i*127.1+ry*31.7)*43758.55),clump=f(Math.sin(Math.floor(i/5)*91.7+ry*17.3)*9631.7);if(r>.25+.65*clump*clump)continue;const r2=f(r*77.31),r3=f(r*31.7),n=Math.max(2,(.05+.17*clump*(.4+.6*r2))*m/d|0),x=at((i+r2)*st),lean=(r3-.5)*.5,y=S(y0+(r2-.3)*.05*m);for(let j=0;j<n;j++){X.fillStyle=G[Math.min(3,(r3*1.6+j/n*2.6)|0)];X.fillRect(S(x+lean*j*j/n*d),y-j*d,d,d)}}}
