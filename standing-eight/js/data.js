// Standing Eight: every number and every line of story in one place.
export const TUNE={roundSecs:45,clock:180,ring:2.55,min:.74,walk:1.25,side:.95,energy:100,
 regen:2.6,regenWait:1.6,capHurt:.40,restEnergy:.34,restCap:7,wind:100,windBack:11,
 dmg:.50,
 diff:[{n:'EASY',dmg:.66,react:.55,gap:1.45,load:1.35,tell:1.35},{n:'NORMAL',dmg:1.05,react:.9,gap:1.12,load:1.12,tell:1.12},{n:'HARD',dmg:1.18,react:1.05,gap:.88,load:.9,tell:.9}]};
export const PUNCH={ // f frames, hit = frame that lands, dt seconds a frame, reach in metres
 jab:{f:8,hit:3,dt:.031,dmg:2.7,reach:1.40,cost:4,stun:.20,push:.05,n:'JAB'},
 cross:{f:10,hit:4,dt:.032,dmg:6.2,reach:1.42,cost:8.5,stun:.36,push:.12,n:'STRAIGHT'},
 hook:{f:11,hit:5,dt:.032,dmg:7.4,reach:1.17,cost:10,stun:.42,push:.10,n:'HOOK'},
 upper:{f:12,hit:5,dt:.034,dmg:8.8,reach:1.10,cost:12,stun:.5,push:.09,n:'UPPERCUT'}};
export const FOES=[
 {id:'tackett',name:'LONNIE TACKETT',nick:'The Night Shift',home:'Hazard, Kentucky',w:4,l:9,purse:300,st:[3,4,3,2],hall:'hall',rounds:3,habit:'yawn',
  tip:'He yawns before every big right hand.',punish:'Step in with a straight punch during the yawn.',
  pre:"I came straight from work. Let's not make this long.",win:'Well. I can still make the late shift.',lose:"Tell the foreman I'll be in Monday."},
 {id:'bellweather',name:'CURTIS BELLWEATHER',nick:'Pretty Good',home:'Meridian, Mississippi',w:9,l:7,purse:600,st:[4,4,5,3],hall:'hall',rounds:3,habit:'admire',
  tip:'He lands two jabs, then stops to admire them.',punish:"Block two jabs and hit him while he's looking.",
  pre:"I'm pretty good. Ask anybody. Ask me.",win:'See? Pretty good.',lose:"You're all right. I'd say pretty good."},
 {id:'sorley',name:'ARVID SORLEY',nick:'Snow Day',home:'Duluth, Minnesota',w:12,l:8,purse:1000,st:[5,6,3,5],hall:'hall',rounds:4,habit:'dropl',
  tip:'He drops his left glove before he shoves and swings.',punish:'Go over the top as the glove falls.',
  pre:"No hurry. I've got all winter.",win:"That's how you wait out a storm.",lose:'Huh. Spring came early.'},
 {id:'marchetti',name:'TEO MARCHETTI',nick:'The Landlord',home:'Youngstown, Ohio',w:15,l:7,purse:1800,st:[5,6,5,5],hall:'hall',rounds:4,habit:'ribs',
  tip:'He taps his own ribs before he digs to yours.',punish:'Drop your guard to the body, then uppercut.',
  pre:"Rent's due. I collect downstairs.",win:"I'll expect the same next month.",lose:'Fine. Keep the deposit.'},
 {id:'okafor',name:'RAYMOND OKAFOR',nick:'Professor',home:'Gary, Indiana',w:16,l:5,purse:3000,st:[5,6,6,7],hall:'theatre',rounds:5,habit:'nod',
  tip:"He nods when he's worked out your last punch.",punish:'After the nod, throw anything but your last punch.',
  pre:'I teach math all week. Tonight I subtract.',win:'Show your work next time.',lose:"I stand corrected. I'd like to sit corrected."},
 {id:'strouse',name:'WENDELL STROUSE',nick:'Rain Delay',home:'Allentown, Pennsylvania',w:21,l:10,purse:4500,st:[6,8,4,6],hall:'theatre',rounds:6,habit:'shake',
  tip:"He shakes out his arms when he's about to start.",punish:'Build your lead early, and jab when he shakes.',
  pre:"I'm a slow starter. You'll see. Around the fifth.",win:'Told you. Gets nice later on.',lose:'Ran out of rounds. Story of my life.'},
 {id:'quintana',name:'HECTOR QUINTANA',nick:'Tick Tock',home:'Corpus Christi, Texas',w:22,l:4,purse:7000,st:[6,7,8,6],hall:'theatre',rounds:6,habit:'breath',
  tip:'One, two, three, breath. Always the breath.',punish:'Slip three, and hit him on the breath.',
  pre:"You hear that? That's you, running late.",win:'Right on time.',lose:'You put me off my beat. Nobody does that.'},
 {id:'tarpley',name:'MOSES TARPLEY',nick:'Big Quiet',home:'Macon, Georgia',w:25,l:3,purse:11000,st:[9,6,3,6],hall:'theatre',rounds:6,habit:'plant',
  tip:'He sits down on his back foot before the big one.',punish:'See him plant, get out of the way, and counter twice.',
  pre:'...',win:'Sorry.',lose:'That was a good one. Thank you.'},
 {id:'wojick',name:'STAN WOJICK',nick:'Overtime',home:'Buffalo, New York',w:30,l:6,purse:16000,st:[7,9,5,7],hall:'arena',rounds:8,habit:'bull',
  tip:'He lowers his head when he comes off the ropes.',punish:'Uppercut him as he comes off the ropes.',
  pre:"I've got nowhere to be till Thursday.",win:'Good shift. Same time tomorrow?',lose:"That's quitting time. First one in years."},
 {id:'fairchild',name:'DESMOND FAIRCHILD',nick:'Curtain Call',home:'Memphis, Tennessee',w:28,l:2,purse:25000,st:[7,6,9,7],hall:'arena',rounds:8,habit:'tap',
  tip:'He taps his gloves together when the next punch is a fake.',punish:'Ignore the tap punch, and answer the one after it.',
  pre:'They bought tickets to see me. You can watch too.',win:'Thank you, thank you. Tip your cornerman.',lose:'All right. You take the bow.'},
 {id:'crane',name:'ISAIAH CRANE',nick:'Second Wind',home:'Detroit, Michigan',w:33,l:1,purse:40000,st:[8,10,7,7],hall:'arena',rounds:10,habit:'corner',
  tip:'He looks to his corner just before each comeback.',punish:'Hold back when he looks, block the flurry, then finish.',
  pre:"I've been down before. I know the way back up.",win:'I told you. I know the way.',lose:"I kept looking for it. It wasn't there tonight."},
 {id:'reddick',name:'SOLOMON REDDICK',nick:'The Verdict',home:'Philadelphia, Pennsylvania',w:41,l:0,purse:100000,st:[9,8,8,9],hall:'arena',rounds:12,habit:'belt',champ:1,
  tip:'He touches his belt line before he changes style.',punish:'Hit him at the touch. After it, use what beat that man.',
  pre:'I watched all your fights. I liked them.',win:"It wasn't close, but it was good.",lose:"Forty-one of them. You're the one I'll remember."}];
export const PREMISE=["You've got one pair of gloves and a gym with a leaking roof.",'Eleven names and a champion stand between you and the belt.','Nobody has asked for your autograph. Good. You need the hand.'];
export const DOT={first:"Hands up, chin down, and don't fall in love with him.",start:['Same as the gym. Only he hits back.','Jab first. Think later. Then jab again.'],
 ahead:"You're ahead. Don't get cute. I've seen you get cute.",behind:"You're behind. I counted twice, hoping.",even:"It's even. Go and make up their minds for them.",
 tired:"You're blowing hard. Let your hands rest, not your feet.",body:"He's living in your ribs. Bring those elbows home.",head:"You're stopping them with your face. We talked about that.",
 hurt:"He's hurt! Don't wave at him, go get him!",hurt2:"He's worse off than you. Pick one punch and mean it.",ko:"You need a knockout. I'm not being colorful. You need one.",
 down:"You got up. That's the hard part. Now stay there.",habit:'Watch him before he throws. He tells you every time.',won:"That's it. That's the whole thing. Go shake his hand.",lost:'You lost one. So did everybody. Six o\'clock tomorrow.'};
export const DRILLS=[{id:0,n:'HEAVY BAG',s:'POWER',t:'Hit it like it owes you rent.'},{id:1,n:'ROADWORK',s:'STAMINA',t:'Three miles. The dog will know if you walk.'},{id:2,n:'SPEED BAG',s:'SPEED',t:"Don't look at it. It can tell."},{id:3,n:'SLIP ROPE',s:'DEFENSE',t:"Under, and under. Mind the rope, it's new."}];
export const CALLS={bell:"And there's the bell!",clean:'Oh, that one landed clean!',walk:'{He} walked right into it!',down:'Down {he} goes!',up:"{He's} up at eight, and {he} wants more!",cheap:'They felt that one in the cheap seats!',hurt:"{He's} hurt! {He's} holding on!",round:'What a round, folks. What a round.',quiet:'Not much in it so far. The crowd wants more.',bodyw:"{He's} working the body, and it's starting to show.",over:"This one is over! It's all over!",cards:'We go to the cards, ladies and gentlemen.',ko:'And the winner, by knockout!',tko:'And the winner, by knockout!',dec:'And the winner, by decision!'};
export const BELT=['Solomon Reddick puts the belt on you himself.','"It\'s heavier than it looks," he says. "You\'ll see."','Dot has to take her glasses off, and clean them, and clean them.','"Well," she says. "Six o\'clock tomorrow."'];
export const KEEP=['Still yours.','A kid waits by the back door, with one pair of old gloves.','"I\'m coming for that belt," the kid says.','You hold it out. "Feel how heavy it is."'];
export const KEEP2=["Still yours. Dot says don't get cute.",'Another one. The shelf is starting to bend.',"They've put your picture up in the gym. It's crooked."];
export const LOOKS=[{id:'p1',sk:'tan',hair:'black',trunk:'blue'},{id:'p2',sk:'dark',hair:'black',trunk:'red'},{id:'p3',sk:'fair',hair:'brown',trunk:'green'},{id:'p4',sk:'brown',hair:'black',trunk:'purple',she:1}];
