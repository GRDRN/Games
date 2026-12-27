// Peaceful Valley: a real piece of southwest Itawamba County, Mississippi. x runs east, z runs south, metres.
// The hills, the creek and the grades are the real ground. Where the pines, cutover, field and lanes lie is ours.
import {noise,fbm,ss,lerp,clamp} from './util.js?v=17';
import {S,K,GROUND,CREEK,BED,ROADH,LOGH,RQ,LQ} from './valleydata.js?v=17';
const un=(b,k)=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));return Float32Array.from(new Int16Array(u.buffer),v=>v/k)},G=un(GROUND,100),CR=un(CREEK,20),BD=un(BED,100),RH=un(ROADH,100),LH=un(LOGH,100);
// smooth curve through a table with a step of 10 m
const tab=(T,o)=>v=>{const f=clamp((v-o)/10,.5,T.length-1.51),i=Math.round(f),a=f-i;return T[i-1]*.5*(.5-a)**2+T[i]*(.75-a*a)+T[i+1]*.5*(.5+a)**2};
export const LINE=520;
export const creekX=tab(CR,-740),bed=tab(BD,-740),roadZ=x=>RQ[0]+RQ[1]*x+RQ[2]*Math.sin(RQ[3]*x+RQ[4])+RQ[5]*Math.sin(RQ[6]*x+RQ[7]);
const roadH=tab(RH,-740),logH=tab(LH,-160),logX=z=>LQ[0]+LQ[1]*z+LQ[2]*Math.sin(LQ[3]*z+LQ[4]),botX=z=>-116+6*Math.sin(z*.03);
// the lie of the land with nothing on it
export function ground(x,z){const c=(K-1)/2,u=clamp(x/S+c,.5,K-1.51),v=clamp(z/S+c,.5,K-1.51),i=Math.round(u),j=Math.round(v),a=u-i,b=v-j,X=[.5*(.5-a)**2,.75-a*a,.5*(.5+a)**2],Z=[.5*(.5-b)**2,.75-b*b,.5*(.5+b)**2];let h=0;for(let q=0;q<3;q++){const k=(Math.min(K-1,Math.max(0,j+q-1)))*K+i;h+=Z[q]*(G[k-1]*X[0]+G[k]*X[1]+G[Math.min(k+1,K*K-1)]*X[2])}return h}
export const GAS=-235,BREAK=-52,RAIL=-440;
const jn=x=>roadZ(x),f=v=>{const s=v.toFixed(4);return v<0?`(${s})`:s},LGL=`(${f(LQ[0])}+${f(LQ[1])}*p.y+${f(LQ[2])}*sin(${f(LQ[3])}*p.y+${f(LQ[4])}))`;
export const SPURS=[
 {d:(x,z)=>z<-72||z>jn(x)+4?99:Math.abs(x-botX(z)),end:[botX(-72),-74],gl:'if(p.y>-70.&&p.y<258.)r=max(r,rut(p.x+116.-6.*sin(p.y*.03),.4,.85)*.8);'},
 {d:(x,z)=>z<-150||z>jn(x)+4?99:Math.abs(x-logX(z)),end:[logX(-150),-152],gl:`if(p.y>-148.&&p.y<262.)r=max(r,rut(p.x-${LGL},.4,.85)*.85);`}];
const spurAt=(x,z)=>{let k=0;for(const s of SPURS){k=Math.max(k,1-ss(3,4.6,s.d(x,z)));k=Math.max(k,1-ss(6.5,9,Math.hypot(x-s.end[0],z-s.end[1])))}return k};
const rect=(x,z,x0,x1,z0,z1,r=22)=>{const dx=Math.max(x0-x,x-x1),dz=Math.max(z0-z,z-z1);return Math.hypot(Math.max(dx+r,0),Math.max(dz+r,0))+Math.min(Math.max(dx+r,dz+r),0)-r};
// loggers and farmers follow the ground, so no edge is straight
const bend=(x,z,k,s)=>[(noise(x*k+s,z*k)-.5)*2,(noise(x*k,z*k+s+5)-.5)*2];
export const inCut=(x,z)=>{const[a,b]=bend(x,z,.0105,3);return rect(x+a*46+(z+210)*.10,z+b*50-(x-260)*.10,78,440,-392,-24,60)},inPines=(x,z)=>{const[a,b]=bend(x,z,.012,1);return rect(x+a*16,z+b*14,-640,-262,-34,222,30)},inBeans=(x,z)=>{const[a,b]=bend(x,z,.02,8);return rect(x+a*13,z+b*10,-32,134,72,222,34)};
const PZ=roadZ(-73)-36;
export function cover(x,z){
 const w=(fbm(x*.035,z*.035)-.5)*16,cx=creekX(z),c=Math.abs(x-cx),rd=z-roadZ(x),rz=Math.abs(rd),
  beans=1-ss(-2,2,Math.max(inBeans(x,z),18-c)+w*.25),cut=1-ss(-3,3,inCut(x,z)+w),
  gas=1-ss(14,17.5,Math.abs(x-GAS)+w*.12),gasOn=1-ss(-8,6,rd),
  brk=(1-ss(10,13,Math.abs(z-BREAK)+w*.12))*(1-ss(GAS-4,GAS,x)),
  rail=1-ss(13,16.5,Math.abs(z-RAIL)+w*.12),shoulder=1-ss(10.5,13.5,rz+w*.10),
  creek=1-ss(2.2,6,c),pond=1-ss(.86,1.05,Math.hypot((x-creekX(PZ))/36,(z-PZ)/28)+w*.01);
 const spur=spurAt(x,z),lane=Math.max(gas*gasOn,brk,rail,shoulder,spur);
 const rut=(d,h=.42,g=.85)=>1-ss(h*.6,h*1.3,Math.abs(Math.abs(d)-g)),road=Math.max((1-ss(2.6,3.9,rz+w*.05))*(.62+.38*rut(rz,.5,1.1)),rut(x-GAS-5,.4)*gasOn*.75,rut(z-BREAK-3,.4)*.55*(x<GAS),spur>0?rut(Math.min(...SPURS.map(s=>s.d(x,z))),.4)*.6:0);
 const open=Math.max(lane,beans,pond,cut);
 // the bottom: flat ground hardly higher than the creek, grown up in cane and hardwoods
 const low=c<230?1-ss(1.5,2.9,ground(x,z)-bed(z)+w*.05):0;
 const pines=(1-ss(-3,3,inPines(x,z)))*(1-lane),swamp=low*(1-open);
 return{spur,field:beans*(1-lane),cut:cut*(1-lane),lane,road,creek,pond,pines,swamp,meadow:pond,timber:Math.max(0,1-Math.max(open,ss(.4,.9,creek)))}}
export function height(x,z){
 let h=ground(x,z)+(fbm(x*.028,z*.028)-.5)*.9;const c=cover(x,z),d=Math.abs(x-creekX(z)),B=bed(z),s=SPURS[1].d(x,z);
 h=lerp(h,B+(h-B)*.35,.8*(1-ss(6,26,d)));if(c.field>0||c.pond>0)h=lerp(h,ground(x,z),Math.max(c.field,c.pond)*.8);
 h=lerp(h,roadH(x),1-ss(4,13,Math.abs(z-roadZ(x))));if(s<9)h=lerp(h,logH(z),(1-ss(2.6,8,s))*(1-ss(roadZ(x)-16,roadZ(x)-4,z)));
 h-=1.75*(1-ss(1.5,6.4,d)); // the creek bed
 h+=(noise(x*.4,z*.4)-.5)*.14*(1-c.field*.5)-(c.road>.4?.07*c.road:0)+(c.cut>.5?(noise(x*.22+9,z*.22)-.5)*.5*c.cut:0);
 if(c.field>.4)h+=Math.sin(x*6.9)*.035*c.field; // bean rows
 return h}
export const waterY=z=>bed(z)-1.75+.55;
const BX=(()=>{let x=-73;for(let i=0;i<30;i++)x=creekX(roadZ(x));return x})(),BZ=roadZ(BX);
export const STANDS=[
 {id:'gas',name:'Gas line',x:GAS-6,z:204,yaw:0,cross:[[GAS-30,164],[GAS+30,166]],next:[GAS+4,30],to:'the gas line',desc:'Straight cut up and over the hills, thirty yards wide. Deer cross it quick, out of the pines and down to the creek.'},
 {id:'beans',name:'Bottom field',x:122,z:206,yaw:315,cross:[[-34,150],[118,138]],next:[-20,84],to:'the bottom field',desc:'Cut beans on the creek bottom, hills on both sides. The longest look you will get at a running deer.'},
 {id:'bridge',name:'Creek bridge',x:BX+7,z:BZ-6.5,yaw:352,cross:[[BX-44,BZ-37],[BX+44,BZ-35]],next:null,to:'the bridge',desc:'Where the club road crosses the creek. They hit the water in front of you and the dogs lose time there.'},
 {id:'bend',name:'Ridge road',x:-396,z:roadZ(-396)+5,yaw:270,cross:[[-434,roadZ(-434)-33],[-436,roadZ(-436)+33]],next:[-318,roadZ(-318)+7],to:'the ridge road',desc:'Club road on top of the west ridge, pines on one side and big timber on the other. Tight and fast.'},
 {id:'break',name:'Firebreak',x:-300,z:BREAK+2,yaw:270,cross:[[-338,BREAK+26],[-340,BREAK-28]],next:[-440,BREAK+3],to:'the firebreak',desc:'Plowed strip along the top of the pines. Everything going north crosses it.'},
 {id:'deck',name:'Log deck',x:logX(-150),z:-156,yaw:0,cross:[[150,-205],[290,-208]],next:null,to:'the log deck',desc:'End of the logging road, high over the cutover. Deer show as they bound the brush, then vanish, then show again.'},
 {id:'north',name:'North gas line',x:GAS+6,z:-392,yaw:180,cross:[[GAS+30,-348],[GAS-30,-350]],next:[GAS-2,-220],to:'the north gas line',desc:'Up on the hill at the top end. You look down the line into the hollow.'},
 {id:'rail',name:'Power line',x:70,z:RAIL+2,yaw:90,cross:[[108,RAIL-26],[110,RAIL+28]],next:[262,RAIL-3],to:'the power line',desc:'Runs up the side hollow under the wires. Last chance to turn a race before it leaves the club.'}];
export const COVERS=[
 {id:'bay',name:'Creek bottom',x:creekX(-190),z:-190,r:95,cast:[botX(-72),-74],desc:'Cane, mud and big hardwoods. Slow and thick. Old bucks lay up here.',buck:1.5},
 {id:'pines',name:'Pine thicket',x:-385,z:110,r:105,cast:[-330,roadZ(-330)],desc:'Planted pines on the west ridge, so thick you hunt them by ear. Does and young bucks.',buck:.8},
 {id:'cut',name:'Cutover',x:285,z:-215,r:115,cast:[logX(-70),-70],desc:'Four-year-old clear-cut over the east hills, all briars and broom straw. Good mix.',buck:1.05},
 {id:'south',name:'South hardwoods',x:235,z:392,r:90,cast:[185,roadZ(185)],desc:'Big white oaks below the road, full of acorns. Close to the south line, so watch your dogs.',buck:1.0}];
const X=(id,x,z,dx,dz)=>({id,a:[x-dx,z-dz],b:[x+dx,z+dz]});
export const WILD=[X('w1',GAS,60,26,2),X('w2',GAS,-130,26,4),X('w3',-450,BREAK,2,26),X('w4',-150,roadZ(-150),2,24),X('w5',60,roadZ(60),1,24),X('w6',400,roadZ(400),2,24),X('w7',-130,RAIL,2,26),X('w8',360,RAIL,1,26),X('w9',GAS,-280,26,3)];
export const PINEBOX=[-640,-256,-40,228],hardwood=(x,z)=>.14*(1-ss(4,16,ground(x,z)-bed(z)))+(z>roadZ(x)&&x>60?.14:0)-.05;
export const parkLine=(id,x)=>roadZ(x);
export const GLROAD=`${f(RQ[0])}+${f(RQ[1])}*p.x+${f(RQ[2])}*sin(${f(RQ[3])}*p.x+${f(RQ[4])})+${f(RQ[5])}*sin(${f(RQ[6])}*p.x+${f(RQ[7])})`,
 GLLANES=`r=max(r,rut(p.x+230.,.4,.85)*step(p.y,250.)*.78);r=max(r,rut(p.y+49.,.4,.85)*step(p.x,-231.)*.58);`;
// words the radio needs that Black Creek does not have
export const RADIOS={bend:['wade','They’re comin’ up on the ridge road!'],rail:['earline','They’re headed for the power line!']};
export const POLES={z:RAIL-5,step:78,x0:-585};
// where the title picture and the hunt's end are taken
export const TITLE=[GAS+2,232,0];
