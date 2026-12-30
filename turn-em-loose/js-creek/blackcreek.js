// The hunting ground: 1,100 metres of pine country on Black Creek. x runs east, z runs south, metres.
import {hash,noise,fbm,ss,lerp,clamp} from './util.js?v=24';
export const LINE=520,HALF=640; // past this in any direction is somebody else's land
export const creekX=z=>230+42*Math.sin(z*.0115)+.10*z;
export const roadZ=x=>345+22*Math.sin(x*.0085+.4);
export const GAS=-40,BREAK=-112,RAIL=-486;
// two-track spurs that let a truck reach the bay, the bean field and the log deck. gl is the same line for the ground shader
const spz=x=>-60+6*Math.sin(x*.05);
export const SPURS=[
 {d:(x,z)=>x<-40||x>110?99:Math.abs(z-spz(x)),end:[106,-65],gl:'if(p.x>-34.&&p.x<107.)r=max(r,rut(p.y+60.-6.*sin(p.x*.05),.4,.85)*.8);'},
 {d:(x,z)=>z<294||z>362?99:Math.abs(x-44),gl:'if(p.y>296.&&p.y<358.)r=max(r,rut(p.x-44.,.4,.85)*.8);'},
 {d:(x,z)=>z<-170||z>-108?99:Math.abs(x+104),end:[-104,-164],gl:'if(p.y>-166.&&p.y<-114.)r=max(r,rut(p.x+104.,.4,.85)*.8);'}];
const spurAt=(x,z)=>{let k=0;for(const s of SPURS){k=Math.max(k,1-ss(3,4.6,s.d(x,z)));if(s.end)k=Math.max(k,1-ss(6.5,8.5,Math.hypot(x-s.end[0],z-s.end[1])))}return k};
// signed distance to a rounded rectangle, with a ragged edge
const rect=(x,z,x0,x1,z0,z1,r=22)=>{const dx=Math.max(x0-x,x-x1),dz=Math.max(z0-z,z-z1);return Math.hypot(Math.max(dx+r,0),Math.max(dz+r,0))+Math.min(Math.max(dx+r,dz+r),0)-r};
export const inCut=(x,z)=>rect(x,z,-500,-92,-440,-150),inPines=(x,z)=>rect(x,z,-520,-72,-84,308),inBeans=(x,z)=>rect(x,z,26,176,128,302,14),bay=(x,z)=>Math.abs(x-creekX(z))-(58+26*Math.sin(z*.017+1))*ss(230,60,z)*ss(-500,-380,z)-10;
export function cover(x,z){
 const w=(fbm(x*.035,z*.035)-.5)*16,
  beans=1-ss(-2,2,inBeans(x,z)+w*.25),cut=1-ss(-3,3,inCut(x,z)+w),
  gas=1-ss(14,17.5,Math.abs(x-GAS)+w*.12),gasOn=1-ss(330,345,z),
  brk=(1-ss(10,13,Math.abs(z-BREAK)+w*.12))*(1-ss(GAS-4,GAS,x)),
  rail=1-ss(12,15.5,Math.abs(z-RAIL)+w*.12),
  rz=Math.abs(z-roadZ(x)),shoulder=1-ss(10.5,13.5,rz+w*.10),
  c=Math.abs(x-creekX(z)),creek=1-ss(2.2,6,c),
  // the beaver opening above the bridge, and the log deck on the corner of the cutover
  pond=1-ss(.86,1.05,Math.hypot((x-creekX(318))/34,(z-318)/30)+w*.01);
 const spur=spurAt(x,z),lane=Math.max(gas*gasOn,brk,rail,shoulder,spur);
 // bare wheel tracks: the club road, two ruts down the gas line, the old rail bed
 const rut=(d,h=.42,g=.85)=>1-ss(h*.6,h*1.3,Math.abs(Math.abs(d)-g)),road=Math.max((1-ss(2.6,3.9,rz+w*.05))*(.62+.38*rut(rz,.5,1.1)),rut(x-GAS-5,.4)*gasOn*.75,rut(z-RAIL+3,.4)*.6,rut(z-BREAK-3,.4)*.55*(x<GAS),spur>0?rut(Math.min(...SPURS.map(s=>s.d(x,z))),.4)*.6:0);
 const open=Math.max(lane,beans,pond,cut);
 const pines=(1-ss(-3,3,inPines(x,z)))*(1-lane),swamp=(1-ss(-6,6,bay(x,z)+w*.6))*(1-lane);
 return{spur,field:beans,cut:cut*(1-lane),lane,road,creek,pond,pines,swamp,meadow:pond,timber:Math.max(0,1-Math.max(open,ss(.4,.9,creek)))}}
export function height(x,z,k){
 let h=(fbm(x*.0052+3,z*.0052)-.5)*15+(fbm(x*.028,z*.028)-.5)*1.5;
 const c=k||cover(x,z),low=ss(150,20,Math.abs(x-creekX(z)));h=lerp(h,-3.2+(h*.12),low*.9);
 const flat=Math.max(c.field*.9,c.lane*.55,c.pond*.95);h=lerp(h,flatH(x,z),flat);
 h-=1.15*(1-ss(1.4,5.4,Math.abs(x-creekX(z)))); // the creek bed
 h+=(noise(x*.4,z*.4)-.5)*.14*(1-c.field*.5)-(c.road>.4?.07*c.road:0)+(c.cut>.5?(noise(x*.22+9,z*.22)-.5)*.5*c.cut:0);
 if(c.field>.4)h+=Math.sin(x*6.9)*.035*c.field; // bean rows
 return h}
const flatH=(x,z)=>{const low=ss(150,20,Math.abs(x-creekX(z)));return lerp((fbm(x*.0052+3,z*.0052)-.5)*13,-3.2,low*.9)};
export const waterY=z=>height(creekX(z),z)+.52;

// Where you can stand. yaw: 0 north, 90 east. x: the deer crossing in front of it, from one side of the opening to the other.
export const STANDS=[
 {id:'gas',name:'Gas line',x:-46,z:268,yaw:0,cross:[[-70,229],[-10,232]],next:[-38,96],to:'the gas line',desc:'Straight cut through the pines, thirty yards wide. Deer cross it quick, plantation to bean field.'},
 {id:'beans',name:'Bean field',x:34,z:290,yaw:35,cross:[[8,246],[112,314]],next:[168,140],to:'the bean field',desc:'Corner of a cut bean field. The longest look you will get at a running deer.'},
 {id:'bridge',name:'Creek bridge',x:0,z:0,yaw:0,cross:[[214,316],[300,322]],next:null,to:'the bridge',desc:'On the road where it crosses Black Creek. They hit the water in front of you and the dogs lose time there.'},
 {id:'bend',name:'Road bend',x:-268,z:0,yaw:270,cross:[[-304,312],[-306,378]],next:[-430,0],to:'the road bend',desc:'Club road between the plantation and the south woods. Tight and fast. Easy for the truck to reach.'},
 {id:'break',name:'Firebreak',x:-236,z:BREAK+2,yaw:270,cross:[[-272,-86],[-274,-140]],next:[-420,BREAK+3],to:'the firebreak',desc:'Plowed strip between the plantation and the cutover. Everything using that corner crosses it.'},
 {id:'deck',name:'Log deck',x:-104,z:-166,yaw:318,cross:[[-60,-206],[-186,-196]],next:null,to:'the log deck',desc:'Old loading deck over the cutover. Deer show as they bound the brush, then vanish, then show again.',brush:1},
 {id:'north',name:'North gas line',x:-34,z:-408,yaw:180,cross:[[-10,-366],[-74,-370]],next:[-42,-236],to:'the north gas line',desc:'Top end of the gas line, between the cutover and the oak hill.'},
 {id:'rail',name:'Old railroad',x:92,z:RAIL+2,yaw:90,cross:[[130,-508],[128,-462]],next:[282,RAIL-3],to:'the old railroad',desc:'Grown-up rail bed by the highway. Last chance to turn a race before the dogs hit the pavement.'}];
for(const s of STANDS){if(s.id==='bridge'){s.x=creekX(352)+7;s.z=roadZ(s.x)-6.5;s.yaw=352}if(s.id==='bend'){s.z=roadZ(s.x)+5;s.next[1]=roadZ(-430)+7}}
// Places thick enough to hold deer, and where the truck lets the dogs out for each
export const COVERS=[
 {id:'bay',name:'Big Bay',x:creekX(-140),z:-140,r:95,cast:[106,-65],desc:'Creek swamp. Wet, slow and thick. Old bucks lay up here.',buck:1.5},
 {id:'pines',name:'Pine plantation',x:-300,z:130,r:120,cast:[-160,322],desc:'Eight-year-old planted pines. Does and young bucks, short races.',buck:.8},
 {id:'cut',name:'Cutover',x:-320,z:-300,r:120,cast:[-420,-124],desc:'Four-year-old clear-cut, all briars and broom straw. Good mix.',buck:1.05},
 {id:'south',name:'South woods',x:60,z:440,r:85,cast:[-60,356],desc:'Hardwood strip below the road. Close to the south line, so watch your dogs.',buck:1.0}];

// openings nobody is watching
export const WILD=[
 {id:'w1',a:[GAS-26,96],b:[GAS+26,92]},{id:'w2',a:[GAS-26,-52],b:[GAS+26,-60]},{id:'w3',a:[-430,BREAK-26],b:[-428,BREAK+26]},{id:'w4',a:[-120,roadZ(-120)-24],b:[-124,roadZ(-124)+24]},
 {id:'w5',a:[120,roadZ(120)-24],b:[118,roadZ(118)+24]},{id:'w6',a:[400,roadZ(400)-24],b:[404,roadZ(404)+24]},{id:'w7',a:[-250,RAIL-26],b:[-246,RAIL+26]},{id:'w8',a:[330,RAIL-26],b:[332,RAIL+26]},{id:'w9',a:[-450,roadZ(-450)-24],b:[-452,roadZ(-452)+24]}];
export const PINEBOX=[-522,-66,-90,312],hardwood=(x,z)=>x>-20&&x<170&&z<60?.16:0;
// the lane a cast is reached by: z for an x
export const parkLine=(id,x)=>id==='bay'?spz(x):id==='cut'?BREAK-3:roadZ(x);
// the club road and the lanes, for the ground shader
export const GLROAD='345.+22.*sin(p.x*.0085+.4)',GLLANES='r=max(r,rut(p.x+35.,.4,.85)*step(p.y,340.)*.78);r=max(r,rut(p.y+483.,.4,.85)*.62);r=max(r,rut(p.y+115.,.4,.85)*step(p.x,-36.)*.58);';
export const RADIOS={},POLES=null,TITLE=[-46,277,0],PINEROW=[4.4,3.1],LABELS=[];
export const creekD=(x,z)=>Math.abs(x-creekX(z));
// the creek as a line of [x, z, water height]
export const CREEKLINES=[{name:'Black Creek',L:Array.from({length:321},(_,i)=>{const z=i*4-HALF;return[creekX(z),z,waterY(z)]})}];
// metres to the middle of the nearest road or two-track
export const roadD=(x,z)=>Math.min(Math.abs(z-roadZ(x)),...SPURS.map(s=>s.d(x,z)));
export const roadMap=null,GATES=[1,-1].map(s=>[s*(LINE-4),roadZ(s*(LINE-4)),Math.PI/2,s]);
// the truck waits on the nearest road, pointed the way you need to go
export function park(cv,st){const x=cv.cast[0],w=cv.id==='bay'||cv.id!=='cut'&&st.id==='bend',f=x=>parkLine(cv.id,x),e=x+(w?-3:3);return{x,z:f(x),h:Math.atan2(e-x,-(f(e)-f(x)))}}
export const BRIDGEAT=(()=>{let x=creekX(roadZ(0));for(let i=0;i<30;i++)x=creekX(roadZ(x));const z=roadZ(x),s=(roadZ(x+1)-roadZ(x-1))/2,l=Math.hypot(1,s);return{x,z,fx:1/l,fz:s/l,len:9,half:2.7}})();
export const NOFORD='Too deep to ford. The club road has the bridge.';
