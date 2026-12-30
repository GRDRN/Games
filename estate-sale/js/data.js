// Every word and number of the story. No drawing here.
export const TUNE={creep:.36,turn:.0052,look:.0042,zoomMax:4.2,loupe:2.6,glintAfter:3.5,calmTurn:.62,tick:[3.4,2.6],hush:[2.6,3.4]};
export const DAYS=[null,
 {name:'Monday',sub:'Early sun',lots:['musicbox','teacup']},
 {name:'Tuesday',sub:'Snow by noon',lots:['camera','bird']},
 {name:'Wednesday',sub:'Late gold light',lots:['globe','cards']},
 {name:'Thursday',sub:'The storm comes in',lots:['keys']},
 {name:'Friday',sub:'The night before the sale',lots:['loupe']}];
// where things are in the room: x right, y up, z towards the back wall; you stand at 0, 1.47, -.30
export const SPOT={musicbox:[1.87,1.27,.50],teacup:[-1.72,.67,.88],camera:[-1.72,1.16,-1.42],bird:[-.36,.93,-2.02],globe:[-.30,.83,-1.70],cards:[.03,.775,-1.27],keys:[.42,1.25,2.07],
 sheet:[-.40,.775,-1.31],news:[.56,.775,-1.54],radio:[-.70,.87,-1.60],book:[.36,.84,-1.70],drawer:[0,.675,-1.10],cal:[.42,1.62,2.09],window:[0,1.62,-2.2],door:[1.18,1.42,2.1],fire:[2.0,.42,0],mug:[.33,.82,-1.27],latch:[0,1.52,-2.2]};
export const SHORT={musicbox:'music',teacup:'cup',camera:'camera',bird:'bird',globe:'globe',cards:'cards',keys:'keys'};
const adj=(n,v)=>({n,v}),step=(n,v,max)=>({n,v,max});
export const LOTS={
 musicbox:{no:1,name:'Music box',act:['Open the lid','Close the lid'],
  clues:{plate:'The plate says “For Miss B., who taught us all to listen. Class of ’61.” A gift to a teacher.',label:'The paper label inside the lid: Lindauer & Sohn, Vienna. The same firm also had a cheaper shop in Geneva.',comb:'Two teeth in the steel comb are brighter than the rest. They have been replaced.'},
  need:{label:1,comb:1},
  guide:{title:'Musical boxes',base:[['Lindauer & Sohn, Vienna',900],['Lindauer, Geneva',600],['No maker’s label',250]],adj:[adj('Dedication plate',100),adj('Case repainted',-150)],step:[step('Replaced comb teeth',-75,6)]},
  ans:{base:0,adj:[1,0],step:[2]},price:850,tips:['Read the paper label inside the lid. The city matters.','A dedication plate adds value here.','Count the bright teeth in the comb.'],
  uv:'“No. 1. 8 November 1983. She played it for me twice. I closed the lid for her.”',day:'8 November 1983'},
 teacup:{no:2,name:'Cup and saucer',act:['Lift the cup','Set it down'],
  clues:{mark:'Harrowby, hand painted. But pattern 209 is their coffee set. This saucer came from another service.',mend:'Two hairlines of old glue. The handle broke off once and was stuck back.',note:'Under the cup: “Handle glued, 1971. Harold did his best. Still pours. M.O.”'},
  need:{mark:1,note:1},
  guide:{title:'Cups and saucers',base:[['Harrowby, hand painted',160],['Harrowby, printed',45],['Unmarked',10]],adj:[adj('Saucer from another set',-40),adj('Gilt rim',30)],half:'Mended handle: half the total'},
  ans:{base:0,adj:[1,0],half:1},price:60,tips:['Turn it over. The mark says how it was decorated.','Does the saucer belong to the cup?','Look closely at the handle.'],
  uv:'“No. 2. 17 January 1987. She made me tea first. She always did.”',day:'17 January 1987'},
 camera:{no:3,name:'View camera',
  clues:{mark:'A small brass plate: Kestrel View Camera No. 3, Rochester.',label:'On the back: “E.W. Mill Pond, 6 a.m. Heron, if she comes. Plates 1 to 7 used, 1 left.”',tape:'Black tape on the bellows, and a pinhole of daylight through it.'},need:{},
  guide:{title:'Cameras',base:[['Kestrel No. 3',450],['Kestrel No. 1',280],['Box camera, any maker',40]],adj:[adj('Owner’s label',50),adj('Pinhole in the bellows',-100),adj('Lens cracked',-200)]},
  ans:{base:0,adj:[1,1,0]},price:400,tips:['The plate on the side gives the number.','Someone labelled it. Collectors like that.','Check the bellows for light.'],
  uv:'“No. 3. 3 April 1990. One plate left. I let him have his heron.”',day:'3 April 1990'},
 bird:{no:4,name:'Tin bird',act:['Wind the key'],
  clues:{mark:'Stamped under the belly: Pfeil, made in Bavaria.',pl:'Under the tail, in white paint: “P.L. Third time lucky.” Whoever mended it signed it.',tail:'The tail is a different blue, with brush marks. It has been repainted.',key:'The key has the same stamp as the bird. It is the original.'},need:{},
  guide:{title:'Clockwork toys',base:[['Pfeil, Bavaria',200],['Pfeil, later copy',60],['Unmarked tin',25]],adj:[adj('Original key',60),adj('Repainted',-100),adj('Still runs',20)]},
  ans:{base:0,adj:[1,1,1]},price:180,tips:['Look under the belly for the maker.','Compare the blue of the tail with the wings.','Wind it. Does it still run?'],
  uv:'“No. 4. 26 September 1994. He wound it so I could hear. It ran on after he stopped.”',day:'26 September 1994'},
 globe:{no:5,name:'Snow globe',act:['Shake it'],
  clues:{mark:'Blickman Glass Co., hand set, and signed M.B. underneath.',ded:'Engraved on the band: “Merry Christmas from all at 22.”',door:'The water has gone a little cloudy. Inside is a house, number 22. A woman stands at the gate.',caller:'There is a second figure out in the snow. A man in a flat cap. You are fairly sure he was further off before.'},need:{},
  guide:{title:'Snow globes',base:[['Blickman, hand set',90],['Blickman, molded',35],['Souvenir',5]],adj:[adj('Signed',30),adj('Cloudy water',-20),adj('Cracked glass',-60)]},
  ans:{base:0,adj:[1,1,0]},price:100,tips:['Turn it over and read the base.','Is it signed?','How clear is the water?'],
  uv:'“No. 5. 12 December 1998. She never locked the side door. I put her light out.”',day:'12 December 1998'},
 cards:{no:6,name:'Page of cards',act:['Turn it over','Turn it back'],
  clues:{corner:'The Patient Ferryman, the card everybody wants, and its corners are still sharp.',bell:'A real Maybury card has the printer’s tiny bell in the bottom corner. Every one of them should.',card5:'Church Key. No bell, the color is too warm, and up close it is made of dots. This one is a copy.',pen:'Written on a back in white pen: “D.V. Not for trade.”'},need:{pen:1},
  other:'The bell is there. This one is real.',
  guide:{title:'Trading cards: Maybury',base:[['The Patient Ferryman, sharp corners',400],['The Patient Ferryman, worn',180]],adj:[adj('Pen on a card back',-50)],step:[step('Other genuine cards',25,8),step('Copies',0,8)]},
  ans:{base:0,adj:[1],step:[7,1]},price:525,tips:['Look at the Ferryman’s corners.','One of the nine is a copy. Look for the printer’s bell.','Turn the page over and read the backs.'],
  uv:'“No. 6. 7 March 2003. I asked him four Fridays. Four times he laughed. Not the fifth.”',day:'7 March 2003'},
 keys:{no:7,name:'Ring of keys',
  clues:{check:'A brass check: Ellery Post Office, Carrier 8, A. Tull.',key1:'Eight door keys, each with a brass number, 1 to 8. None of them says which door.',key8:'Number 8 is bright. It was cut this winter, and it has hardly been used.',drawer:'A small old key that fits no door. It looks right for the desk drawer.'},need:{},
  guide:{title:'Keys and sundries',base:[['Post office check, named',35],['Post office check, plain',12]],step:[step('Loose keys',1,12)]},
  ans:{base:0,step:[8]},price:43,tips:['The brass check has a name on it.','Count only the keys with numbers.','The little desk key stays with the desk.'],
  uv:'“No. 7, Ruth. She wouldn’t sell. No. 8, the daughter. Ask nicely.”'},
 loupe:{no:8,name:'Your loupe',act:['Open the cover','Close the cover'],clues:{ra:'“R.A.” Ruth Arden. Your mother’s. She was a valuer too. It has been in your pocket since you were a girl.'},need:{},uv:'“Lot 8. Asked Ruth, 21 October 2009. It wasn’t in the house. It was in the girl’s pocket.”'}};
export const PEOPLE={
 brandt:{lot:'musicbox',name:'Ida Brandt',age:71,head:'Piano teacher found at home',body:'Miss Ida Brandt, 71, who taught piano to three generations of Ellery children, was found at the foot of her cellar stairs. She is thought to have missed a step in the dark. Her pupils will play at the service.',fold:'Found on Thursday the 10th by a pupil. The doctor puts it two days earlier.',day:'8 November 1983'},
 oakes:{lot:'teacup',name:'Margaret Oakes',age:80,head:'Widow, 80, lost to heater fumes',body:'Mrs. Margaret Oakes, widow of Harold, who mended half the crockery in Ellery, died at home. A gas heater was at fault. Neighbors say she never let a caller leave without tea.',fold:'Found on Sunday the 18th by the milkman. She had died the evening before.',day:'17 January 1987'},
 wills:{lot:'camera',name:'Edwin Wills',age:66,head:'Birdwatcher drowns at Mill Pond',body:'Mr. Edwin Wills, 66, known for his patient photographs of water birds, was found in the shallows of Mill Pond. The bank is slippery in spring. His camera was not recovered.',fold:'Found on Thursday the 5th. Nobody had seen him since he set out before dawn on Tuesday.',day:'3 April 1990'},
 lund:{lot:'bird',name:'Pete Lund',age:59,head:'Toy Hospital closes its doors',body:'Pete Lund, 59, of Lund’s Toy Hospital on Mill Street, has died after a fall from a ladder in his shop. He signed every toy he saved, and he never turned one away.',fold:'Found on Wednesday the 28th. The shop had not opened since Monday.',day:'26 September 1994'},
 pell:{lot:'globe',name:'Agnes Pell',age:77,head:'First snow claims a neighbor',body:'Mrs. Agnes Pell, 77, was found in her garden on Alder Street, where the lodgers at number 22 called her Mother. It appears she stepped out at night and could not get back in.',fold:'Found on Sunday the 13th. Her light had gone out at nine the night before.',day:'12 December 1998'},
 voss:{lot:'cards',name:'Daniel Voss',age:34,head:'Card table host dies suddenly',body:'Daniel Voss, 34, who ran the Friday card table at the library, was found at home. He had turned down good offers for his collection. A page of it is missing.',fold:'Found on Saturday the 8th. The table had met as usual the night before.',day:'7 March 2003'}};
export const ORDER=['pell','brandt','voss','oakes','lund','wills'];
export const CARDS_NOTE='The nine cards on the page are from Maybury, our own card game.';
// D = a text from Dot, J = what June thinks, T = the old man
export const SAY={
 d1:[['D','Morning June. Key under the mat, kettle’s on the right. Tull estate, sale on Saturday.'],['D','He was 81. Carried the mail here for 41 years. No family. Tidy man.'],['J','Start with the sale sheet. It’s on the desk.']],
 sheet:[['J','“Contents of the study. Eight lots.” Dot has pencilled in seven. The eighth line is blank.'],['J','Lot 1 is on the mantel. Lot 2 is on the little table.']],
 priced1:[['D','Lovely. That’s two. Did you find the eighth? His list says eight.']],
 man1:[['J','There’s a man across the street, by the mailbox. He isn’t posting anything.'],['D','Early birds! Always one who wants a look before the sale. Ignore him. Go home.']],
 d2:[['D','Camera and the bird today please. And buyers love a history. See if he kept receipts.']],
 book0:[['J','Not receipts. It’s a scrapbook. Clippings from the Courier, every one of them a death notice.'],['J','No names of the things he collected. But the things have names on them.']],
 book2:[['J','These weren’t bought. Every lot belonged to somebody in this book.'],['D','A collector who reads the obituaries! Smart. Widows sell cheap. Bit grim, but it’s how it’s done.']],
 man2:[['J','He’s at the gate now. Same coat. Same cap.'],['D','Has he got a list in his hand? They always have a list. Lock up behind you.']],
 d3:[['D','Snow globe and the cards. Then finish that history, the auction house wants it.']],
 book3:[['J','Six lots. Six neighbors. All of them on one mail route.'],['J','The paper calls every one an accident.']],
 man3:[['J','He’s on the path. He hasn’t moved in an hour, and there’s snow on his shoulders.'],['D','June, who are you talking about? I drove past at three. There was nobody there.']],
 d4:[['D','Storm’s coming. Keys by the side door, then get home before the road shuts.'],['J','The desk drawer is still locked.']],
 drawer:[['J','A blacklight, the kind they use to check stamps. And a card in his handwriting: “Numbers are on the pieces.”'],['J','What did he write that he didn’t want seen? Take the light to each lot.']],
 uv3:[['J','He was there. He was in the room with them.']],
 uv6:[['J','Six numbers, six dates. He wrote down the day, every time.'],['D','June the line is awf— can’t he— get out of th—'],['J','The phone is dead.']],
 man4:[['J','He’s at the window.'],['J','He isn’t looking at the house. He’s looking at my hands.']],
 d5:[['J','The road is shut. One night by the fire, and then the sale, and then I never come back.'],['J','The edges of the clippings are folded under. He folded the dates away. Check them against what he wrote.']],
 dates:[['J','Every date is right. But the paper didn’t know the days when it was printed. He did.'],['J','There are two more pages. They’re stuck together.']],
 page7:[['J','That’s Mom.']],
 page8:[['J','His own notice. Cut out and pasted in like the others.'],['J','The paste is still wet.'],['J','Eight lots. Seven on the sheet. What have I got that he wants?']],
 loupe:[['J','It was never on the sheet, because it was never in the house. I carried it in.'],],
 knock:[['T','Miss Arden? I know the sale’s tomorrow. I’m what you’d call an early bird.'],['T','I’ve come about the glass.']]};
export const RUTH={head:'Local valuer dies in fall',name:'Ruth Arden',age:58,body:'Mrs. Ruth Arden, 58, valuer of antiques, was found at the foot of the stairs at her home on Wednesday, 21 October 2009. She leaves a daughter, June. Nothing was taken from the house.',pen:'7. She wouldn’t sell.'};
export const TULL={head:'Retired mail carrier, 81',name:'Ambrose Tull',age:81,body:'Ambrose Tull, 81, who carried the mail on Route 8 for forty-one years, has died at home. There is no family. A sale of his effects will be held on Saturday.',pen:'Everyone comes to a sale.'};
export const FACTS=[['Who was the first?',['Margaret Oakes','Ida Brandt','Edwin Wills'],1],['Which of them gave him tea?',['Margaret Oakes','Agnes Pell','Ruth Arden'],0],['And who is number 7?',['Daniel Voss','Pete Lund','Ruth Arden'],2]];
export const ENDS={
 sold:{name:'Sold',text:['He pays the exact amount, in old notes, and counts them twice.','He holds the glass up to the lamp and finds your mother’s initials. “She said no,” he tells you. “You were always the polite one.”','On Saturday the sale goes ahead. There are eight lots. Yours is the only tag nobody remembers writing.']},
 route:{name:'Route 8',text:['“Stay on the line,” the sheriff says. “We’re at the end of your street.”','When the blue lights reach the porch, there is nobody on it. One set of footprints comes to the side door. None lead away.','They dig up the plot at St. Anne’s in the new year. The coffin holds forty-one years of undelivered mail. Key number 8 is gone from the ring.']},
 quiet:{name:'Early Bird',text:['You drop into the snow under the window and you do not run until you reach the gate.','Behind you the lamp comes on. Through the glass you watch him go along the shelves, straightening the tags.','You keep the loupe. Every December a card comes to your new address, wherever that is. It never has a stamp.']},
 caught:{name:'',text:['The floorboard under you gives a small dry crack.','“There you are,” he says, quite kindly.']}};
export const HINT={sheet:'Read the sale sheet on the desk',price:n=>'Inspect and price '+n,book:'See if Tull kept any records. Try the books on the desk',match:'Match the scrapbook to the lots',window:'Someone is outside. Look out of the window',close:'Close up for the night',drawer:'Try the locked desk drawer with the small key',uv:n=>'Take the blacklight to the lots: '+n+' of 6',dates:'Match his dates to the clippings',pages:'Peel open the last pages',loupe:'Look at what you brought in: your own loupe',knock:'Someone is at the side door'};
