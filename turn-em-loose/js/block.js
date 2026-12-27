// Which piece of ground is under the game. Black Creek and Peaceful Valley answer the same questions, and
// everything that has to know where things are (woods, deer, hounds, map) asks here. The land is picked once, when the page loads.
import * as creek from './blackcreek.js?v=16';
import * as valley from './valley.js?v=16';
export * from './util.js?v=16';
export const LANDKEY='turn-em-loose-land';
let pick=null;try{pick=localStorage.getItem(LANDKEY)}catch{}
export const LAND=(new URLSearchParams(location.search).get('land')||pick)==='creek'?'creek':'valley';
export const {LINE,creekX,roadZ,GAS,BREAK,RAIL,SPURS,inPines,cover,height,waterY,STANDS,COVERS,WILD,PINEBOX,hardwood,parkLine,GLROAD,GLLANES,RADIOS,POLES,TITLE}=LAND==='creek'?creek:valley;
export const standOf=id=>STANDS.find(s=>s.id===id);
