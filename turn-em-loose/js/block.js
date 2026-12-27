// Which piece of ground is under the game. Black Creek and Peaceful Valley answer the same questions, and
// everything that has to know where things are (woods, deer, hounds, map) asks here. The land is picked once, when the page loads.
import * as creek from './blackcreek.js?v=20';
import * as valley from './valley.js?v=20';
export * from './util.js?v=20';
export {DRIVE,DRIVES,DRIVEKEY} from './valley.js?v=20';
export const LANDKEY='turn-em-loose-land';
let pick=null;try{pick=localStorage.getItem(LANDKEY)}catch{}
export const LAND=(new URLSearchParams(location.search).get('land')||pick)==='creek'?'creek':'valley';
export const {LINE,HALF,SPURS,inPines,cover,height,creekD,roadD,CREEKLINES,roadMap,STANDS,COVERS,WILD,PINEBOX,PINEROW,hardwood,park,GATES,BRIDGEAT,NOFORD,LABELS,GLROAD,GLLANES,RADIOS,POLES,TITLE,DRAWS={},PENS=[],CLUB=[],HOLES=[],posted=()=>false,pineSize=()=>1,ATLINE='That’s the line. Posted land past here.'}=LAND==='creek'?creek:valley;
// the creek as a strip of water: position and depth at every point, for the lines that come near (x,z)
export function waterStrip(x=0,z=0,r=1e9,w=5.5,n=8,sub=1){const P=[],A=[],I=[];for(const{L}of CREEKLINES){let was=false;for(let i=0;i<L.length;i++){const p=L[i],a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(Math.hypot(p[0]-x,p[1]-z)>r||Math.abs(p[0])>HALF||Math.abs(p[1])>HALF){was=false;continue}
 for(let k=0;k<=n;k++){const o=(k/n*2-1)*w,X=p[0]+nx*o,Z=p[1]+nz*o;P.push(X,p[2],Z);A.push(p[2]-height(X,Z),0);if(was&&k){const c=P.length/3-1,d=c-n-1;I.push(d-1,c-1,d,d,c-1,c)}}was=true}}return{P,A,I}}
export const standOf=id=>STANDS.find(s=>s.id===id);
