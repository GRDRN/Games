// Papaw's fifteen, as they stand on the sheet; the red hand's side of the argument; and who gets thanked. Words by Quill
import {store} from '../util.js';
export const IDS=['tailypo','lyric','gurdon','fouke','eureka','orpheum','cross','rougarou','boohag','brown','tunnel','knox','wampus','ryman','bell'];
export const LINE={tailypo:'Could not lift the stone.',lyric:'It is all things that got took.',gurdon:'They are not all bad.',fouke:'Stood in its road an hour thinking it was in mine.',eureka:'This one has a name.',orpheum:'They sold it to me too. I stood.',cross:'Leaving you this. You will need it more than me.',rougarou:'I know who. Not saying.',boohag:'She said dont answer it.',brown:'They never quit. I wouldnt either.',tunnel:'Carried my shoes.',knox:'Nobody looks up.',wampus:'It isnt the same.',ryman:'Never got to hear it.',bell:'She said Id get there. Burned yellow.'};
export const have=()=>{const f=store.get('pencil',{});return IDS.filter(k=>f[k]);},NEED=10;
export const TURNS=[
 {r:['Sit down. You have done good work.','Fifteen things were taken. Fifteen have gone back.'],a:{lyric:['Yes. So far we agree.'],tailypo:['No. He tried to do it all for you. He was not able.']}},
 {r:['You were on my shelf three nights.','On the fourth, somebody took you down.'],a:{brown:['I heard calling. I did not know that it was for you.'],tunnel:['So that is why I did not hear him go.']}},
 {r:['I do not steal.','A thing is lost. I pick it up. I keep it dry.'],a:{gurdon:['Thank you.','I do try.']}},
 {r:['I gave you a number. It is in the book.'],a:{eureka:['There was a name in the coat.','I did not think to read it.'],rougarou:['He knew the name. I asked him twice.']}},
 {sig:1,a:{cross:['That is a pencil.','Yes. It goes over red.']}},
 {r:['I wrote to ask for you. He came instead.','I did not make him sit.'],a:{orpheum:['One seat, and two of you.','He is in the habit of it, I see.'],bell:['She tells the truth about half the time.','That was the half.']}},
 {r:['He had years to tell you.','I would have told you.'],a:{knox:['It was on the glass beside you, the whole way here.','You had only to breathe on it.'],ryman:['Then he knew what that was like.','And still he did not say.'],boohag:['And here you are, answering.']}},
 {r:['You took hers back up the hill.','It had cried for its own. You see how it is.'],a:{wampus:['Say how.'],fouke:['You think that I have it the wrong way round.']}},
 {r:['A thing was taken. It goes back.','That is all I have ever asked.','What is wrong with it?'],last:1,a:{}}];
export const signature=()=>{const n=store.get('name',''),t=store.get('told',null);return[['s','This map belongs to '+(n||'you')+'.'],...(n?['You gave me that yourself. I only wrote it down.']:['You did not give me a name. I noticed.']),...(t?.v?t.at==='bell'?['I let your number go, as I said.','He is sitting in it.']:['You have been a help.']:[])];};
export const NUM=['no','one','two','three','four','five','six','seven','eight','nine','ten'];
export const CRED=[['FOLLOW THE RED LINE',''],
 ['','These stories were told out loud long before anybody wrote them down, and they\u2019re told differently at every kitchen table. We told them our way. If yours is different, yours is right.'],
 ['Tailypo','told all over the South'],['Closed picture houses','and who is said to be in them'],['The Gurdon Light','Arkansas'],['The Fouke Monster','Arkansas'],['The hotel at Eureka Springs','Arkansas'],['The girl in the balcony','Memphis, Tennessee'],['The crossroads','Mississippi'],['The Rougarou','south Louisiana'],['The Boo Hag','from the Gullah Geechee people of the Sea Islands'],['The Brown Mountain Lights','North Carolina'],['The Sensabaugh Tunnel','Tennessee'],['The Bijou','Knoxville, Tennessee'],['The Wampus Cat','Tennessee and the mountains round it'],['The Ryman','Nashville, Tennessee'],['The Bell Witch','Adams, Tennessee'],
 ['','Every person, house, business and show in this game is made up. Where a legend grew out of something that happened to real people, we\u2019ve tried to leave them in peace.'],
 ['','Please don\u2019t go looking for the places at night. People live there.'],
 ['','Drawn with three.js and Blender. The people began as MakeHuman figures. The map is drawn from Natural Earth data. The voices and the players of \u201cCarry Me Easy\u201d are made by a computer.'],
 ['','Sixteen isn\u2019t on any map. We made that one up.']];
