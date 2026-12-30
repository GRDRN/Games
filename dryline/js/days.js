// Every chase day: how the storm moves, what it drops and what the light is like. All balance numbers live in TUNE.
export const TUNE={
 core:38,                    // wind in the core (m/s) that picks up a truck with no spikes down
 roll:62,slide:36,           // wind (m/s) that lifts a stock truck / starts pushing it sideways
 shell:[0,82,114,170],       // wind an anchored storm shell shrugs off, by level
 spikes:26,armorRoll:7,      // extra wind the anchor spikes and each armor level can take
 film:6.5,                     // dollars a second for a perfect shot before bonuses
 probe:900,report:250,       // dollars for a clean probe hit, and for the first report of a touchdown
 hail:.36,debris:4.5,          // damage a second in big hail, damage per hit
 repair:7,                   // dollars per percent of damage
 keep:.4,                    // share of the footage money kept after a wreck
 radar:[5,3.5,2.2,1.2],      // seconds between radar sweeps by level
};
// light: sky colors are linear RGB. bright = the gap of clear sky under the storm, always near the sun
const LIGHT={
 gold:{zen:[.10,.17,.27],hor:[.80,.60,.36],glow:[1.75,.98,.42],cloud:[.105,.13,.155],lit:[1.15,.86,.60],sun:[4.6,3.1,1.75],amb:[.50,.56,.64],gnd:[.20,.17,.12],haze:[.52,.47,.40],exp:1.0,sunY:.20},
 white:{zen:[.12,.22,.36],hor:[.62,.68,.72],glow:[1.15,1.02,.80],cloud:[.13,.155,.18],lit:[1.1,1.02,.92],sun:[4.2,3.6,2.9],amb:[.58,.66,.76],gnd:[.20,.19,.15],haze:[.52,.56,.58],exp:1.0,sunY:.34},
 green:{zen:[.055,.085,.09],hor:[.52,.57,.46],glow:[.95,.92,.60],cloud:[.065,.092,.088],lit:[.62,.66,.50],sun:[1.5,1.3,.9],amb:[.38,.47,.45],gnd:[.13,.13,.09],haze:[.38,.42,.36],exp:1.12,sunY:.26},
 slate:{zen:[.075,.115,.15],hor:[.66,.70,.66],glow:[1.05,.98,.74],cloud:[.052,.066,.074],lit:[.66,.68,.62],sun:[2.0,1.75,1.35],amb:[.42,.49,.53],gnd:[.15,.14,.10],haze:[.42,.46,.46],exp:1.08,sunY:.24},
 night:{zen:[.004,.006,.012],hor:[.035,.040,.055],glow:[.075,.060,.055],cloud:[.010,.012,.018],lit:[.03,.035,.05],sun:[.10,.12,.18],amb:[.035,.045,.07],gnd:[.01,.01,.012],haze:[.022,.026,.036],exp:1.5,sunY:.3,night:1},
 red:{zen:[.07,.10,.17],hor:[.72,.38,.22],glow:[1.9,.72,.25],cloud:[.075,.080,.105],lit:[1.0,.52,.34],sun:[3.8,1.9,.95],amb:[.40,.40,.50],gnd:[.18,.11,.07],haze:[.44,.33,.29],exp:1.05,sunY:.12},
};
// tor: f5 the strongest class (scours the ground, nothing survives inside), fall how fast the wind drops off outside, sat circles the first tornado; t0 touchdown second, dur seconds on the ground, w core radius (m), v peak wind (m/s), rope bend, multi subvortices, cond how far the funnel shows, wrap rain around it, off from the storm's center
export const DAYS=[
 {id:'d1',name:'First of May',place:'Mercy Switch, Oklahoma',risk:'Slight risk',riskN:1,light:'white',seed:11,storm:{x:-4300,z:900,dir:72,v:8.5},start:{x:-2000,z:1600,yaw:180},len:330,
  brief:'A lone storm west of town. Skinny, slow and in full sun. A good one to learn on.',
  tor:[{t0:38,dur:225,w:16,v:52,bend:1.55,cond:1,dust:.55,off:[120,420]}],rain:.6,hail:.35,
  goals:[['film',30,'Film the tornado for 30 seconds'],['close',500,'Film it from inside 500 yards'],['dmg',30,'Get home under 30% damage']]},
 {id:'d2',name:'Red Dirt Stovepipe',place:'Old Perch, Oklahoma',risk:'Enhanced risk',riskN:3,light:'gold',seed:23,storm:{x:-5000,z:1500,dir:66,v:12},start:{x:-2400,z:1600,yaw:180},len:320,
  brief:'Classic setup at sundown. It will chew up red dirt and cross the highway.',
  tor:[{t0:34,dur:230,w:48,v:70,bend:.35,cond:1,dust:1,off:[80,450]}],rain:.8,hail:.6,
  goals:[['film',45,'Film the tornado for 45 seconds'],['probe',1,'Land a probe in the core'],['report',12,'Call in the touchdown within 12 seconds']]},
 {id:'d3',name:'Dancing Partners',place:'Harlan Flats, Kansas',risk:'Enhanced risk',riskN:3,light:'green',seed:37,storm:{x:-5200,z:300,dir:84,v:13},start:{x:-2400,z:800,yaw:180},len:320,
  brief:'Several small vortices circling one another. They jump sideways without warning.',
  tor:[{t0:30,dur:240,w:95,v:74,bend:.2,cond:.8,dust:.9,multi:1,off:[60,430]}],rain:.9,hail:1,
  goals:[['film',50,'Film the tornado for 50 seconds'],['close',350,'Film it from inside 350 yards'],['dmg',45,'Get home under 45% damage']]},
 {id:'d4',name:'The Curtain',place:'Tillerton, Oklahoma',risk:'Moderate risk',riskN:4,light:'green',seed:41,storm:{x:-5000,z:900,dir:70,v:11.5},start:{x:-2400,z:1600,yaw:180},len:330,
  brief:'Rain is wrapped around it. You will hear it before you see it. Trust the radar.',
  tor:[{t0:34,dur:245,w:85,v:78,bend:.15,cond:1,dust:.7,wrap:1,off:[40,430]}],rain:1.2,hail:1,
  goals:[['film',35,'Film the tornado for 35 seconds'],['probe',1,'Land a probe in the core'],['live',1,'Bring the truck home']]},
 {id:'d5',name:'Sisters',place:'Pilger Creek, Nebraska',risk:'Moderate risk',riskN:4,light:'red',seed:59,storm:{x:-5000,z:1000,dir:74,v:12},start:{x:-2400,z:1600,yaw:180},len:330,
  brief:'Two tornadoes on the ground at once. Never let the second one get behind you.',
  tor:[{t0:28,dur:250,w:55,v:72,bend:.3,cond:1,dust:1,off:[40,520]},{t0:75,dur:200,w:40,v:68,bend:.5,cond:1,dust:.9,off:[-950,1150]}],rain:.9,hail:.8,
  goals:[['both',1,'Film both tornadoes in one shot'],['film',60,'Film tornadoes for 60 seconds'],['probe',1,'Land a probe in a core']]},
 {id:'d6',name:'After Dark',place:'Caddo Bend, Oklahoma',risk:'Moderate risk',riskN:4,light:'night',seed:67,storm:{x:-5000,z:900,dir:70,v:12.5},start:{x:-2400,z:1600,yaw:180},len:320,
  brief:'Nothing but lightning to see by. Watch for blue flashes where it hits the power lines.',
  tor:[{t0:34,dur:235,w:60,v:75,bend:.3,cond:1,dust:.8,off:[60,440]}],rain:.9,hail:.7,bolts:3,
  goals:[['film',30,'Film the tornado for 30 seconds'],['report',15,'Call in the touchdown within 15 seconds'],['dmg',50,'Get home under 50% damage']]},
 {id:'d7',name:'High Risk',place:'Dunmore County, Oklahoma',risk:'High risk',riskN:5,light:'gold',seed:83,storm:{x:-5600,z:1300,dir:68,v:14.5},start:{x:-2400,z:1600,yaw:180},len:330,
  brief:'The one every chaser talks about. Half a mile wide. Do not get north of it.',
  tor:[{t0:30,dur:270,w:290,v:96,bend:0,cond:1,dust:1,off:[0,430],grow:45}],rain:1,hail:1,bolts:2,
  goals:[['film',70,'Film the wedge for 70 seconds'],['probe',1,'Land a probe in the core'],['inside',1,'Ride it out inside, anchored down']]},
 {id:'d8',name:'F5',f5:1,place:'Cutter Ridge, Oklahoma',risk:'High risk',riskN:6,light:'slate',seed:97,storm:{x:-6000,z:1600,dir:76,v:14},start:{x:-2400,z:2400,yaw:180},len:345,
  brief:'As strong as they come. Two thirds of a mile wide, winds near 300 mph. Only an F5 rated shell survives inside it. Get the probe down early, then run south.',
  tor:[{t0:26,dur:290,w:520,v:134,bend:0,cond:1,dust:.42,off:[0,430],grow:55,fall:2.8,f5:1},{t0:165,dur:75,w:20,v:58,bend:.7,cond:1,dust:.6,off:[0,0],grow:10,sat:{r:430,a:2.6,w:.021}}],rain:1.05,hail:.9,bolts:2.4,
  goals:[['film',75,'Film the F5 for 75 seconds'],['probe',1,'Land a probe in the core'],['live',1,'Bring the truck home']]},
];
export function wildDay(seed){let s=seed*9301+49297;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<5;i++)r();const pick=a=>a[r()*a.length|0],big=r();const w=big<.35?14+r()*20:big<.8?40+r()*70:150+r()*170,v=50+Math.min(46,w*.16+r()*22),two=w<90&&r()<.22;
 const L=pick(['white','gold','green','red','night','gold']),z=pick([900,1200,1500]);
 const T={t0:26+r()*22,dur:200+r()*60,w,v,bend:w<40?.6+r()*.6:r()*.35,cond:.75+r()*.25,dust:.5+r()*.5,multi:w>50&&w<150&&r()<.35?1:0,wrap:r()<.22?1:0,off:[r()*120,430]};
 const f5=big>.93;if(f5)Object.assign(T,{w:420+(w-150)*.5,v:122+r()*14,bend:0,cond:1,dust:.45,multi:0,wrap:0,grow:50,fall:2.8,f5:1});
 return{id:'wild',f5,seed,name:'Open Chase',place:pick(['Tillerton','Old Perch','Harlan Flats','Pilger Creek','Caddo Bend','Mercy Switch','Dunmore County']),risk:w>140?'High risk':w>60?'Moderate risk':'Enhanced risk',riskN:w>140?5:w>60?4:3,light:L,storm:{x:-5000,z,dir:64+r()*22,v:9+r()*6},start:{x:-2400,z:1600,yaw:180},len:320,brief:'A new storm every time. Nobody knows what it will do.',tor:two?[T,{...T,t0:T.t0+40,w:w*.7,off:[-950,1100]}]:[T],rain:.6+r()*.6,hail:.3+r()*.8,bolts:L==='night'?3:1,
  goals:[['film',50,'Film the tornado for 50 seconds'],['probe',1,'Land a probe in the core'],['dmg',40,'Get home under 40% damage']]}}
// the old Fujita scale, from peak wind in m/s
export const fscale=v=>{const m=v*2.237;return m<73?0:m<113?1:m<158?2:m<207?3:m<261?4:5};
export {LIGHT};
export const SHOP=[
 {k:'engine',n:'Engine',d:['Stock V8','Tuned','Supercharged','Built for the run'],c:[400,1100,2600],e:'More speed and pull'},
 {k:'tires',n:'Tires',d:['Highway','All terrain','Mud','Paddle mud'],c:[350,900,2000],e:'Faster in dirt and wet fields'},
 {k:'armor',n:'Armor',d:['None','Hail cage','Steel skirts','Full plate'],c:[600,1700,3800],e:'Less damage, harder to lift'},
 {k:'lens',n:'Camera',d:['Handheld','Stabilized','Long lens','Broadcast'],c:[450,1200,2800],e:'More zoom and better pay'},
 {k:'radar',n:'Radar',d:['Phone app','Laptop','Mobile dish','Doppler truck feed'],c:[300,900,2200],e:'Faster sweeps and a longer forecast track'},
 {k:'probes',n:'Probes',d:['1 on board','2 on board','3 on board','5 on board'],c:[500,1000,1900],e:'More chances at the core'},
 {k:'shell',n:'Storm shell',d:['None','F3 rated','F4 rated','F5 rated'],c:[2200,6000,13000],e:'Stop, tap Anchor, and sit inside a tornado unhurt'},
 {k:'spikes',n:'Anchor spikes',d:['None','Fitted'],c:[1200],e:'Hold on in strong wind. The truck still takes damage'},
];
