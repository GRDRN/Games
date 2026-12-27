// The club: people, dogs, guns, prices, and the herd that lives on Black Creek.
import {rnd} from './block.js?v=22';
import {growAntlers} from './deer.js?v=22';
export const GUNS=[
 {id:'pump',name:'Marshline pump',ga:'12 gauge',action:'Pump',mag:4,cycle:.95,k:1,spread:1,price:0,look:{stock:'wood',barrel:.58,fat:1},note:'Your granddaddy’s. Four in the tube, and you work every one.'},
 {id:'auto',name:'Redfork auto',ga:'12 gauge',action:'Pump',auto:1,mag:5,cycle:.36,k:1,spread:1.04,price:650,look:{stock:'synthetic',barrel:.60,fat:1},note:'Follow-up shots as fast as you can swing.'},
 {id:'ten',name:'Goliath ten',ga:'10 gauge',action:'Pump',mag:3,cycle:1.15,k:1.55,spread:.94,price:1100,look:{stock:'wood',barrel:.70,fat:1},note:'Half again as many pellets. Kicks like the truck.'},
 // rifles throw one bullet: v in metres a second, moa is the group they shoot
 {id:'r3030',name:'Saddler 30-30',ga:'.30-30',action:'Lever',rifle:{v:728,moa:2.4},mag:6,cycle:.8,k:.8,price:120,look:{stock:'wood',barrel:.52,lever:1},note:'Lever gun. Light, quick to the shoulder, six in the tube.'},
 {id:'r270',name:'Ridgeline 270',ga:'.270',action:'Bolt',rifle:{v:933,moa:1.1},mag:4,cycle:1.25,k:1,price:480,look:{stock:'wood',barrel:.60},note:'Bolt action. Flat and fast, so you need the least lead.'},
 {id:'r306p',name:'Marshline 30-06 pump',ga:'.30-06',action:'Pump',rifle:{v:850,moa:1.5},mag:5,cycle:.7,k:1.15,price:620,look:{stock:'wood',barrel:.56},note:'Pump action. Hits as hard as the auto, shoots tighter and costs less. You work every one.'},
 {id:'r306',name:'Redfork 30-06',ga:'.30-06',action:'Pump',auto:1,rifle:{v:850,moa:1.8},mag:5,cycle:.45,k:1.15,price:950,look:{stock:'synthetic',barrel:.56},note:'Semi-auto. The next shot is ready as fast as you can settle.'}];
export const SCOPES=[
 {id:'s14',name:'Thicket 1-4x24',min:1,max:4,start:1.5,price:0,light:1,note:'Comes on every rifle. Wide enough to find a running deer.'},
 {id:'s27',name:'Timberline 2-7x32',min:2,max:7,start:2.5,price:160,light:1.1,note:'Closer look down the long lanes. Narrower up close.'},
 {id:'s39',name:'Overlook 3-9x40',min:3,max:9,start:3,price:320,light:1.25,note:'Bright glass for the bean field and the gas line. Hard to use at forty yards.'}];
export const CHOKES=[
 {id:'ic',name:'Improved cylinder',s:.0092,price:0,note:'Wide open. Best inside 30 yards.'},
 {id:'mod',name:'Modified',s:.0074,price:90,note:'A little tighter. Good to 40.'},
 {id:'full',name:'Full',s:.0058,price:180,note:'Tight. Holds together past 45, unforgiving up close.'},
 {id:'xf',name:'Buckshot tube',s:.0046,price:380,note:'Made for one job. Reaches 55 yards if you can point it.'}];
export const LOADS=[
 {id:'oo',name:'Double-ought, 2¾ inch',n:9,pen:1,v:385,price:0,note:'Nine pellets. The standard.'},
 {id:'one',name:'Number 1 buck',n:16,pen:.82,v:380,price:80,note:'Sixteen smaller pellets. Fills the pattern, fades past 45 yards.'},
 {id:'mag',name:'Double-ought magnum, 3 inch',n:15,pen:1.08,v:390,price:220,note:'Fifteen pellets and a sore shoulder.'}];
export const GEAR=[
 {id:'tone',name:'Tone collars',price:260,note:'Beep them back from anywhere on the block. The horn only reaches so far, and only dogs that feel like listening.'},
 {id:'gps',name:'Better GPS antenna',price:180,note:'Collars report every second instead of every four.'},
 {id:'tires',name:'Mud tires',price:320,note:'More pull in the sand, and a third faster through woods, mud and cutover.'},
 {id:'box6',name:'Six-dog box',price:240,note:'Turn out six dogs instead of four.'},
 {id:'box8',name:'Eight-dog box',price:520,need:'box6',note:'Eight dogs. Now that is a race.'}];
// nose finds and holds the track, speed pushes the deer, grit keeps going late, handle is whether they come when called
export const DOGS=[
 {id:'preacher',name:'Preacher',breed:'Walker',coat:'tricolor',seed:3,nose:.62,speed:7.3,grit:.60,handle:.45,price:0,note:'Long bawl. Opens before he is sure.'},
 {id:'belle',name:'Belle',breed:'Walker',coat:'lemon',seed:8,nose:.70,speed:7.0,grit:.62,handle:.70,price:0,note:'Honest. If she says it’s a deer, it’s a deer.'},
 {id:'tater',name:'Tater',breed:'Beagle',coat:'tricolor',seed:12,nose:.78,speed:5.2,grit:.70,handle:.60,price:0,note:'Slow, loud and never lost.'},
 {id:'dixie',name:'Dixie',breed:'Bluetick',coat:'bluetick',seed:21,nose:.68,speed:6.6,grit:.75,handle:.50,price:0,note:'Chops steady all day long.'},
 {id:'biscuit',name:'Biscuit',breed:'Beagle',coat:'lemon',seed:30,nose:.80,speed:5.1,grit:.62,handle:.78,price:120,note:'Comes running for the horn and for supper.'},
 {id:'hank',name:'Hank',breed:'Redbone',coat:'redbone',seed:17,nose:.72,speed:6.9,grit:.80,handle:.55,price:180,note:'Will swim anything.'},
 {id:'smoke',name:'Smoke',breed:'Black and Tan',coat:'blacktan',seed:26,nose:.86,speed:6.2,grit:.78,handle:.52,price:260,note:'Cold nose. Strikes tracks the others walk over.'},
 {id:'june',name:'June Bug',breed:'Beagle',coat:'tricolor',seed:41,nose:.88,speed:5.4,grit:.82,handle:.72,price:240,note:'Best rabbit dog in the county, and she runs deer better.'},
 {id:'whiskey',name:'Whiskey',breed:'Walker',coat:'tricolor',seed:35,nose:.72,speed:8.4,grit:.76,handle:.36,price:380,note:'Fast and hard-headed. Watch the line.'},
 {id:'sally',name:'Sally Ann',breed:'Walker',coat:'lemon',seed:44,nose:.82,speed:7.9,grit:.80,handle:.74,price:560,note:'Fast, honest and minds the horn. Three men have tried to buy her.'},
 {id:'moses',name:'Moses',breed:'Bluetick',coat:'bluetick',seed:52,nose:.92,speed:7.1,grit:.92,handle:.66,price:720,note:'Parts the creek. Loses almost nothing.'},
 {id:'rebound',name:'Thunder',breed:'Walker',coat:'tricolor',seed:63,nose:.84,speed:9.0,grit:.94,handle:.50,price:1100,note:'Field-trial blood. The deer has to move when he is behind it.'}];
export const WHO={royce:'Uncle Royce',earline:'Miss Earline',wade:'Big Wade',junior:'Junior'};
export const POSTS=[{id:'earline',name:'Miss Earline',skill:.50},{id:'wade',name:'Big Wade',skill:.32},{id:'junior',name:'Junior',skill:.10}];
// everything that comes over the radio: who, and the words on the recording
export const RADIO={loose1:['royce','Alright, turn ’em loose!'],loose2:['royce','Everybody’s posted. Turn them dogs loose!'],strike1:['royce','One of ’em’s opened up. Ain’t hot yet.'],strike2:['royce','They’ve struck a track. Listen.'],jump1:['royce','They got him jumped! Here he comes!'],jump2:['royce','He’s up and runnin’! Listen at ’em!'],jump3:['wade','Whoo! They done jumped him!'],
 gas:['royce','They’re headed for the gas line!'],beans:['wade','They’re comin’ to the bean field!'],bridge:['royce','They’re bendin’ down to the creek bridge!'],bend:['wade','They’re gettin’ close to the road bend!'],break:['royce','He’s fixin’ to cross the firebreak!'],deck:['wade','They’re comin’ by the log deck!'],north:['royce','North end of the gas line, watch out!'],rail:['earline','They’re headed for the old railroad!'],
 you1:['royce','He’s comin’ to you. Get ready.'],you2:['wade','Get your gun up. They’re comin’ right at you.'],lose1:['royce','They’ve lost him. Give ’em a minute.'],lose2:['wade','Dogs done hushed up.'],losewater:['royce','He took to the creek on ’em.'],found1:['royce','There they go! They got it straightened out!'],found2:['wade','They’re back on him!'],
 hit_junior:['junior','I got him! He’s down! I got him!'],hit_earline:['earline','He’s down, boys. Y’all come help me drag.'],hit_wade:['wade','Got him! Dead in the road.'],miss_junior:['junior','I missed him! I missed him clean!'],miss_earline:['earline','Well, shoot. I was behind him.'],miss_wade:['wade','Missed him. Still comin’.'],pass_junior:['junior','Just a doe. I let her walk.'],pass_wade:['wade','Doe come by me. Bucks only, so I let her go.'],
 over1:['royce','Dogs are goin’ over the line. Get ’em called back!'],gone1:['royce','He’s left out of here. Catch them dogs.'],foul:['wade','Hey! Watch where you’re shootin’! I’m down here!'],shirt1:['royce','You know the rule. Hand over that shirt tail.'],shirt2:['earline','That’s another shirt tail for the wall, honey.'],good1:['royce','That’s a good’un. Real good.'],good2:['wade','Lord, look at the horns on him!'],legend:['royce','That’s him. That’s Old Mossback. I’ve run that deer six years.'],doe:['royce','Bucks only today, son. That one’ll cost you.'],load:['royce','That’s a day. Load ’em up, dinner’s ready.'],bay:['royce','They’ve bayed up. He must be down.'],
 bf1:['royce','What in the world are them dogs runnin’? That ain’t no deer.'],bf2:['wade','That ain’t no deer. And that ain’t no bear, neither.'],bf3:['junior','Uh. Did anybody else see that?'],bf4:['earline','I seen it. And I ain’t sayin’ nothin’.'],bf5:['royce','Every dog I got is under the truck. Every one of ’em.'],bf6:['royce','Son, do not shoot at that thing. You’ll just make it mad.'],bf7:['wade','Somethin’ just walked across down here. On two legs.'],bf8:['royce','Ain’t nobody gonna believe you.'],
 elk1:['royce','That ain’t no deer! That’s elk! Get your gun up!'],elk2:['wade','Good Lord, it’s elk! A whole bunch of ’em!'],elkstand:['royce','He’s turned around on the dogs! He’s fightin’ ’em!'],elkgood:['royce','Lord have mercy. Look at the size of that bull.'],elkcow:['royce','Horns only today, son. That cow’s gonna cost you.'],elkpass:['wade','Cow elk come by me. Horns only, so I let her go.']};
export const DAYS=['November 21','November 28','December 5','December 12','December 19','December 26','January 2','January 9'],EITHER=[1,4,6],RACES=3;
const LB=[0,104,136,158,176,188,194,190,182,174],COL=['Split Brow','Longshanks','Crab Claw','Swamp Eight','The Drifter','High Rack','Kicker','Two-Step','Briar Patch','Chocolate','Slipper','Hook','Wide Load','Sticker','Tall Boy','The Deacon'];
export const LEGEND={id:-1,seed:4217,age:8,gene:1.6,legend:true,name:'Old Mossback'};
export function buck(b){const w=LB[Math.min(9,b.age)]*(.88+.2*Math.min(1.2,b.gene)+.1*rnd(b.seed+3)());return{...b,sex:'buck',weight:b.legend?286:Math.round(w),ant:growAntlers({...b,legend:false})}}
const young=(id,seed,R,age)=>({id,seed:(seed*31+id*977)|0,age,gene:.15+R()*R()*1.05+R()*.18,name:COL[id%COL.length]});
export function newHerd(seed){const R=rnd(seed),a=[1,1,1,1,2,2,2,2,3,3,3,4,4,5,6,7];return{next:a.length,legend:1,bucks:a.map((g,i)=>young(i,seed,R,g))}}
export function ageHerd(h,seed){const R=rnd(seed);h.bucks=h.bucks.map(b=>({...b,age:b.age+1})).filter(b=>b.age<10&&R()>(b.age>7?.35:.12));while(h.bucks.length<16)h.bucks.push(young(h.next++,seed,R,R()<.7?1:2+(R()*2|0)))}
// elk pass through: never the same bulls twice, and only ever in one cover on a given morning
export function elkHerd(seed,either,first){const R=rnd(seed+77),L=[],bull=R()<(first?1:either?.6:.8);
 if(bull){const age=2+(R()*R()*8|0),gene=.3+R()*.9;L.push({sp:'elk',sex:'buck',seed:R()*1e6|0,age,gene,name:'Bull elk',weight:Math.round((430+Math.min(age,8)*42)*(.92+R()*.16))});L[0].ant=growAntlers(L[0])}
 const n=bull?1+(R()*2|0):2+(R()*2|0);for(let i=0;i<n;i++){const age=i&&R()<.35?0:1+(R()*8|0);L.push({sp:'elk',sex:'doe',age,name:age?'Cow elk':'Elk calf',weight:age?Math.round(430+Math.min(age,5)*18+R()*40):230,seed:R()*1e6|0})}return L}
// what is laid up in this cover this morning; the first one is the one the dogs will run. elk is false, true, or 'bull' where a bull is certain
export function bedded(sv,cv,seed,either,elk){if(elk)return elkHerd(seed,either,elk==='bull');const R=rnd(seed),L=[],n=1+(R()<.55?1:0)+(R()<.22?1:0),pb=(either?.52:.74)*Math.min(1.25,cv.buck);
 const leg=cv.id==='bay'&&sv.herd.legend&&(sv.season>1||sv.sat>=2)&&R()<.10+.05*(sv.legMiss||0);if(leg)return[buck(LEGEND)];
 if(R()<pb){const P=[...sv.herd.bucks].sort((a,b)=>a.id-b.id),w=P.map(b=>cv.id==='bay'?.5+b.age*.45:cv.id==='pines'?Math.max(.2,3-b.age*.5):1);let t=R()*w.reduce((a,b)=>a+b,0),i=0;while((t-=w[i])>0&&i<P.length-1)i++;L.push(buck(P[i]))}
 while(L.length<n){const age=R()<.25?0:1+(R()*5|0);L.push({sex:'doe',age,weight:age?Math.round(92+age*4+R()*14):58,seed:R()*1e6|0})}return L}

// elk in the hunt, on or off
export const ELKS=true;
