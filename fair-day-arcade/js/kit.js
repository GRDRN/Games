// helpers shared by the cabinets
export const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
const sm=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
export const same=sm,rev=d=>[-d[0],-d[1]];
// something that walks from square to square: {x,y,d,f}. turn(e) runs at each square and may change e.d or set it to null
export function walk(e,sp,turn,want){if(want&&e.d&&sm(want,rev(e.d))&&e.f>0){e.x+=e.d[0];e.y+=e.d[1];e.f=1-e.f;e.d=want;}
 if(!e.d||e.f===0){turn(e);if(!e.d){e.f=0;return;}}e.f+=sp;if(e.f>=1){e.f-=1;e.x+=e.d[0];e.y+=e.d[1];const k=e.f;e.f=0;turn(e);e.f=e.d?k:0;}}
export const ex=e=>e.x+(e.d?e.d[0]*e.f:0),ey=e=>e.y+(e.d?e.d[1]*e.f:0);
// shortest way over squares: returns the first step toward a square where goal() is true
export function bfs(sx,sy,goal,pass,w,h,wrap){const seen=new Uint8Array(w*h),q=[[sx,sy,null,0]];seen[sy*w+sx]=1;for(let i=0;i<q.length;i++){const[x,y,f,n]=q[i];if(i&&goal(x,y))return{d:f,n,x,y};for(const d of DIRS){let a=x+d[0],b=y+d[1];if(wrap)a=(a+w)%w;if(a<0||b<0||a>=w||b>=h||seen[b*w+a])continue;if(!pass(a,b,d,n+1))continue;seen[b*w+a]=1;q.push([a,b,f||d,n+1]);}}return null;}
export const near=(l,x,y)=>{let b=null,m=1e9;for(const o of l){const k=(o.x-x)**2+(o.y-y)**2;if(k<m){m=k;b=o;}}return b;};
export const stars=(E,n=40,sp=.4)=>{const a=Array.from({length:n},()=>({x:E.rnd(E.W),y:18+E.rnd(E.H-18),z:.3+Math.random(),c:E.pick(['w','b','r','y','e'])}));return{up(k=1){for(const s of a){s.y+=s.z*sp*k;if(s.y>E.H){s.y=18;s.x=E.rnd(E.W);}}},draw(){for(const s of a)if((E.t+s.x*9|0)%60>12)E.box(s.x,s.y,1,1,s.c);}};};
