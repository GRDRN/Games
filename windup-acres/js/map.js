// The yard as numbers: heights, solid things, places. No drawing here, so tests can run it in Node.
// 1 unit is about 6 cm. x east, z south, the house is along the north side.
export const YX=79,YZ=61;
const {sin,cos,abs,min,max,hypot,floor,sqrt}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const h2=(x,y)=>{const n=sin(x*127.1+y*311.7)*43758.5453;return n-floor(n)},noise=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),L=(a,b,t)=>a+(b-a)*t;return L(L(h2(i,j),h2(i+1,j),u),L(h2(i,j+1),h2(i+1,j+1),u),v)};
export const BED={x0:-6,x1:34,z0:-12,z1:8,top:3.3,soil:2.75,t:1.1},CELL=2.75;
export const PATCH={x:56,z:-10,rx:13,rz:10};                 // pumpkin patch on the ground
export const BOX={x:12,z:43,hx:17,hz:13,top:2.1,sand:1.15};   // sandbox
export const POOL={x:58,z:36,r:14,top:3.4,water:2.5};
export const PORCH={x0:-50,x1:-8,z0:-62,z1:-43,y:6.9},STEPS={x0:-36,x1:-24,z:-43,d:3.4,n:4};
export const SHED={x0:50,x1:79,z0:-62,z1:-38,door:[60,68]};
export const OAK={x:-58,z:6,r:5.2},STUMP={x:-64,z:46,r:4.2,h:4.6};
export const HOME={x:-21,z:10,ry:.75};
export const STONES=[[-30,-25],[-28.5,-19.5],[-24,-15.5],[-18.5,-13.5],[-13,-14.5],[-7,-17],[0,-17.5],[7,-17],[14,-17.6],[21,-17],[28,-17.4],[35,-18],[41,-20.5],[46.5,-24.5],[52,-28.5],[58,-32],[64,-34.6]];
// plots: the first 6 rows are ready, the far half is weedy until Dozer clears it
export const PLOTS=[];
for(let j=0;j<6;j++)for(let i=0;i<13;i++)PLOTS.push({x:BED.x0+2.9+i*CELL,z:BED.z0+3.1+j*2.76,y:BED.soil,zone:i<6?0:1});
for(const[a,b]of[[-7,-3.6],[0,-5],[7,-3.2],[-6.5,3.6],[6.8,4]])PLOTS.push({x:PATCH.x+a,z:PATCH.z+b,y:0,zone:2,big:1});
export const FAIR={x:PATCH.x+.2,z:PATCH.z+1.2};               // where the giant pumpkin grows
for(const[i,p]of PLOTS.entries())p.id=i;
export const inBed=(x,z,m=0)=>x>BED.x0+m&&x<BED.x1-m&&z>BED.z0+m&&z<BED.z1-m;
const pathD=(x,z)=>{let d=99;for(let i=1;i<STONES.length;i++){const[a,b]=STONES[i-1],[c,e]=STONES[i],u=c-a,v=e-b,t=cl(((x-a)*u+(z-b)*v)/(u*u+v*v));d=min(d,hypot(x-a-u*t,z-b-v*t))}return d};
export function ground(x,z){
  let h=.55*noise(x*.07+3,z*.07)+.22*noise(x*.23,z*.23+7)-.35;
  const dt=hypot(x-OAK.x,z-OAK.z);h+=2.2*ss(17,4,dt)*(.7+.3*sin(Math.atan2(z-OAK.z,x-OAK.x)*5));
  h+=1.1*ss(13,3,hypot(x-STUMP.x,z-STUMP.z));
  const p=hypot((x-PATCH.x)/PATCH.rx,(z-PATCH.z)/PATCH.rz);if(p<1.25){h=h+(.12-h)*ss(1.25,.95,p);h+=.32*ss(1.05,.85,p);for(const q of PLOTS)if(q.big)h+=.5*ss(2.4,.8,hypot(x-q.x,z-q.z));h+=.6*ss(4.4,1.5,hypot(x-FAIR.x,z-FAIR.z))}
  const flat=max(ss(6,0,max(BED.x0-x,x-BED.x1,BED.z0-z,z-BED.z1)),ss(4,0,max(abs(x-BOX.x)-BOX.hx,abs(z-BOX.z)-BOX.hz)),ss(20,15,hypot(x-POOL.x,z-POOL.z)),ss(-36,-46,z)*.9);
  return h*(1-flat*.95);
}
// what covers the ground: grass amount 0..1, tall 0..1
export function grassAt(x,z){
  if(abs(x)>YX+1||abs(z)>YZ+1)return[0,0];
  const n=noise(x*.12,z*.12),m=noise(x*.4+9,z*.4);let g=1;
  g*=ss(0,1.2,max(BED.x0-x,x-BED.x1,BED.z0-z,z-BED.z1)-.5+m);
  g*=ss(0,1,max(abs(x-BOX.x)-BOX.hx,abs(z-BOX.z)-BOX.hz)-1.1+m*.5);
  g*=ss(0,1.4,hypot(x-POOL.x,z-POOL.z)-POOL.r-.3);
  g*=ss(1.0,1.25,hypot((x-PATCH.x)/PATCH.rx,(z-PATCH.z)/PATCH.rz)+m*.12);
  g*=ss(1.9,3.4,pathD(x,z)+m*1.2);
  g*=ss(5.5,11,hypot(x-OAK.x,z-OAK.z)+n*3);g*=ss(4,6,hypot(x-STUMP.x,z-STUMP.z));
  g*=ss(-41,-37.5,z+m*2);if(x>SHED.x0-2)g*=ss(-36,-33,z+m*2);
  g*=ss(3.2,5.5,hypot(x-HOME.x-1.5,z-HOME.z-1.5)+m*1.5);
  g*=ss(2.4,4,hypot(x-20,z+54)-2);g*=ss(1.1,2.1,hypot(x+9,z-14)+m*.6);
  // worn track from home to the ramp and to the porch
  const L=(a,b,c,d)=>{const u=c-a,v=d-b,t=cl(((x-a)*u+(z-b)*v)/(u*u+v*v));return hypot(x-a-u*t,z-b-v*t)};
  const tr=min(L(-20,9,-17,-3),L(-17,-3,-9,-3),L(-17,-3,-16,-38),L(-16,8,-8,24),L(-8,24,-7,36));g*=.12+.88*ss(1.1,2.6,tr+m*1.3);
  const wild=max(ss(-28,-46,x)*ss(16,34,z),ss(57,60.5,abs(z))*(z>0),ss(72,77,abs(x))*ss(-34,-28,z),ss(-34,-50,x)*ss(-30,-20,z)*ss(8,-6,z)*.7*ss(.35,.6,n));
  return[g,cl(wild+(n-.5)*.3*ss(.1,.5,wild))];
}
// solids: boxes {x,z,hx,hz,ry,y0,y1}, posts {x,z,r,y0,y1}, ramps
export const SOLID=[],RAMPS=[];
const bx=(x0,x1,z0,z1,y0,y1,o)=>SOLID.push({x:(x0+x1)/2,z:(z0+z1)/2,hx:abs(x1-x0)/2,hz:abs(z1-z0)/2,y0,y1,...o}),post=(x,z,r,y1,y0=-9,o)=>SOLID.push({x,z,r,y0,y1,...o});
{const b=BED,t=b.t;bx(b.x0-t,b.x1+t,b.z0-t,b.z0,-9,b.top);bx(b.x0-t,b.x1+t,b.z1,b.z1+t,-9,b.top);bx(b.x0-t,b.x0,b.z0,b.z1,-9,b.top);bx(b.x1,b.x1+t,b.z0,b.z1,-9,b.top);bx(b.x0,b.x1,b.z0,b.z1,-9,b.soil,{soil:1});
 const s=BOX;for(const[a,c,d,e]of[[s.x-s.hx-1,s.x+s.hx+1,s.z-s.hz-1,s.z-s.hz],[s.x-s.hx-1,s.x+s.hx+1,s.z+s.hz,s.z+s.hz+1],[s.x-s.hx-1,s.x-s.hx,s.z-s.hz,s.z+s.hz],[s.x+s.hx,s.x+s.hx+1,s.z-s.hz,s.z+s.hz]])bx(a,c,d,e,-9,s.top);
 bx(s.x-s.hx,s.x+s.hx,s.z-s.hz,s.z+s.hz,-9,s.sand,{sand:1});
 const p=PORCH;bx(p.x0,p.x1,p.z0,p.z1,p.y-.7,p.y,{deck:1});for(const x of[p.x0+1,-22.5,p.x1-1])post(x,p.z1-1,.9,40);
 for(let i=0;i<STEPS.n;i++){const y=p.y*(1-(i+1)/(STEPS.n+1));bx(STEPS.x0,STEPS.x1,STEPS.z+i*STEPS.d,STEPS.z+(i+1)*STEPS.d,-9,y,{step:1})}
 const h=SHED;bx(h.x0,h.door[0],h.z1-1,h.z1,-9,60);bx(h.door[1],h.x1,h.z1-1,h.z1,-9,60);bx(h.x0,h.x0+1,h.z0,h.z1,-9,60);SHED.gate={x:(h.door[0]+h.door[1])/2,z:h.z1-.5,hx:(h.door[1]-h.door[0])/2,hz:.5,y0:-9,y1:60};SOLID.push(SHED.gate);
 post(OAK.x,OAK.z,OAK.r,60);post(STUMP.x,STUMP.z,STUMP.r,STUMP.h);post(POOL.x,POOL.z,POOL.r+.7,POOL.top);
 post(HOME.x-.9,HOME.z-.9,2.1,7);post(HOME.x+1.4,HOME.z+1.4,1.9,2.4);post(-9.5,13.5,.8,2.9,-9,{gus:1});
 bx(-61,-60,-60,-59,-9,9);
 post(41,15,5.3,4.4);   // laundry basket
 post(36.5,-6,2.3,4.2,-9);// watering can
 post(-13,20,2.6,3.7);post(-17.5,23,2,2.6);  // clay pots
 post(BOX.x+6,BOX.z-3,3.9,3.4);post(BOX.x-11,BOX.z+6,2.2,3.4);
 for(const[x,z,s]of[[-38,28,2],[-47,38,2.6],[-72,24,3],[44,54,2.2],[72,-6,2.4],[-72,-30,3]])post(x,z,s*.95,s*.75);
 bx(40.6,43.4,33.2,36,-9,1.8);  // toy blocks by the pool
 RAMPS.push({x0:-17.4,z0:-3,x1:-6.4,z1:-3,w:1.35,y0:.05,y1:3.35});           // ruler up to the bed
 RAMPS.push({x0:-6.6,z0:-3,x1:-4.6,z1:-3,w:1.35,y0:3.3,y1:2.85});
 RAMPS.push({x0:-9.5,z0:37,x1:-4.6,z1:37,w:1.3,y0:.05,y1:2.15},{x0:-1.6,z0:37,x1:-4.8,z1:37,w:1.3,y0:1.2,y1:2.15});
 RAMPS.push({x0:42,z0:36,x1:42,z1:36.01,w:0,y0:0,y1:0});
}
export const STEP=.62;
const rampY=(r,x,z)=>{const u=r.x1-r.x0,v=r.z1-r.z0,l=hypot(u,v),t=((x-r.x0)*u+(z-r.z0)*v)/(l*l),s=abs((x-r.x0)*v-(z-r.z0)*u)/l;return t<0||t>1||s>r.w?-9:r.y0+(r.y1-r.y0)*t};
export function floorAt(x,z,y=99){
  let h=ground(x,z);
  for(const s of SOLID){if(s.y1>y+STEP||s.y1<h)continue;if(s.r?hypot(x-s.x,z-s.z)<s.r:abs(x-s.x)<s.hx&&abs(z-s.z)<s.hz)h=s.y1}
  for(const r of RAMPS){const q=rampY(r,x,z);if(q>h&&q<=y+STEP+.3)h=q}
  return h;
}
// push a body of radius r out of solids; returns [x,z,hit]
export function collide(x,z,y,r,tall=1.7){
  let hit=0;
  for(let k=0;k<2;k++)for(const s of SOLID){if(y>=s.y1-STEP||y+tall<s.y0||s.off)continue;
    if(s.r){const a=x-s.x,b=z-s.z,d=hypot(a,b),R=s.r+r;if(d<R){hit=1;const q=d||1;x=s.x+a/q*R;z=s.z+b/q*R}}
    else{const a=x-s.x,b=z-s.z,u=s.hx+r-abs(a),v=s.hz+r-abs(b);if(u>0&&v>0){let on=0;for(const q of RAMPS){const f=rampY(q,x,z);if(f>-1&&abs(f-y)<.9&&f>=s.y1-1.1)on=1}if(on)continue;hit=1;if(u<v)x+=a<0?-u:u;else z+=b<0?-v:v}}}
  return[cl(x,-YX+r,YX-r),cl(z,-YZ+r,YZ-r),hit];
}
export const WATER=[{x:10.5,z:11.6,r:2.2,n:'hose saucer'},{x:20,z:-55,r:2.6,n:'tap'},{x:42,z:34.6,r:2.2,n:'pool'},{x:44,z:-1.5,r:1.9,n:'saucer'}];
export const SPOT={calico:[-15.5,-41.6],dozer:[1.5,42],duchess:[POOL.x,POOL.z],gus:[-9.5,13.5],pip:[-58,42.5],market:[-15.5,-39.4],basket:[-21.8,-29.2],home:[-16.6,14.4],shelf:[-40,-47]};
export const MARBLES=[[-46,-40.5],[-70,-52],[-10,-58],[-30,-58],[-45,-50],[30,-50],[44,-56],[74,-56],[53,-58],[70,-20],[76,8],[76,56],[46,57],[29,33],[12,57.5],[-22,56],[-40,50],[-76,58],[-68,36],[-50,20],[-75,-5],[-52,-20],[-36,4],[33,-11],[-64,46],[24,20],[-28,40],[60,14]];
