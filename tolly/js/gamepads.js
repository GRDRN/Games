// Controllers in one shape, whatever the browser: standard button order, triggers 0 to 1. The same code is in the site's pad.js.
// Firefox on Linux needs it. Steam's virtual controller (28de-11ff, what a Steam Deck hands to every browser started from Steam)
// comes through with Square and Triangle swapped, before Firefox 151 the triggers are extra axes, and very old versions report
// the raw Linux order. One controller can also show up twice there, as itself and as Steam's copy.
const raw=navigator.getGamepads?navigator.getGamepads.bind(navigator):()=>[],Z={pressed:false,touched:false,value:0},live=new Set(),rank=new Map(),copy=new Set();let last=-1,lastAt=0;
const bt=v=>({pressed:v,touched:v,value:v?1:0});
// a trigger axis rests at -1 but reads 0 until it first moves
const trig=(g,i,b)=>{const v=g.axes[i],k=g.index+g.id+i;if(v)live.add(k);if(!live.has(k))return b||Z;const n=Math.max(0,Math.min(1,(v+1)/2));return{pressed:n>.3,touched:n>0,value:n}};
export function tidy(g){
 if(!g)return g;const b=[...g.buttons],a=g.axes,out=(axes,buttons)=>({id:g.id,index:g.index,connected:g.connected,mapping:'standard',timestamp:g.timestamp,vibrationActuator:g.vibrationActuator,axes,buttons});
 if(g.mapping==='standard'){const ff=/^[0-9a-f]{4}-[0-9a-f]{4}-/.test(g.id),steam=/^28de-11ff-/.test(g.id),extra=ff&&a.length===6;if(!steam&&!extra)return g;if(steam)[b[2],b[3]]=[b[3],b[2]];if(extra){b[6]=trig(g,4,b[6]);b[7]=trig(g,5,b[7])}return out([...a].slice(0,4),b)}
 const sony=/054c|dualsense|dualshock|wireless controller/i.test(g.id)&&b.length>12;if(!sony&&!/28de|045e|x-?box|xinput/i.test(g.id)||a.length<8||b.length<11)return g;
 const o=sony?[0,1,3,2,4,5,8,9,11,12,10]:[0,1,2,3,4,5,6,7,9,10,8],p=o.map(i=>b[i]||Z);
 return out([a[0],a[1],a[3],a[4]],[...p.slice(0,6),trig(g,2),trig(g,5),...p.slice(6,10),bt(a[7]<-.5),bt(a[7]>.5),bt(a[6]<-.5),bt(a[6]>.5),p[10]])}
const busy=g=>g.buttons.some(b=>b.pressed||b.value>.3)||g.axes.slice(0,4).some(v=>Math.abs(v)>.5);
const steam=g=>/28de/i.test(g.id),same=(p,q)=>steam(p)!==steam(q)&&(p.buttons.some((b,i)=>i<17&&b.pressed&&q.buttons[i]?.pressed)||[0,1,2,3].some(i=>Math.abs(p.axes[i])>.5&&Math.abs(p.axes[i]-q.axes[i])<.35));
// two: every controller, the first one touched first, without copies. Otherwise: only the one in use.
export function gamepads(two){
 let l=[];try{l=[...raw()].filter(g=>g&&g.connected).map(tidy)}catch(e){}const t=performance.now(),act=l.filter(busy);
 for(const g of act)if(!rank.has(g.index)&&!copy.has(g.index)){if(act.some(q=>rank.has(q.index)&&same(g,q)))copy.add(g.index);else rank.set(g.index,rank.size)}
 for(const s of[rank,copy])for(const i of[...s.keys()])if(!l.some(g=>g.index===i))s.delete(i);
 const use=two?act.filter(g=>!copy.has(g.index)):act,has=(two?l.filter(g=>!copy.has(g.index)):l).some(g=>g.index===last);
 if(use.some(g=>g.index===last))lastAt=t;else if(use.length&&(t-lastAt>250||!has)){last=use[0].index;lastAt=t}
 if(two)return l.filter(g=>!copy.has(g.index)).sort((a,b)=>(rank.get(a.index)??99)-(rank.get(b.index)??99));
 const g=l.find(q=>q.index===last)||l[0];return g?[g]:[]}
