// Which side every Maybury character is on. [name, one line, picture]
const a=n=>n.toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
const L=(s)=>s.trim().split('\n').map(l=>{const[n,t,f]=l.split('|');return{n,t,p:f||a(n)}});
export const SIDES=[
{id:'hero',name:'The hero',c:'#ffc978',who:L(`Tolly, the Tin Sexton|The last lit lamp in Maybury.|tin-sexton`)},
{id:'king',name:'The villain',c:'#d8b56a',who:L(`The Scarecrow King|His field burned once. Never again.|scarecrow-king`)},
{id:'good',name:'Good: lamp keepers',c:'#9fd0ff',who:L(`Candle-Monger|Sells light, gives advice.
Bramble Child|Knows what grows from what.
Stray of the Hunt|Good dog. Points at things.
Brass Weathercock|Remembers how far you got.
The Patient Ferryman|Looks frightening. Is kind.
Angel of the Buried Bell|Waits for someone to ring it.
Lamplit Squire|Took a lamp and stood watch.
Gate Sister|Opens the gate to anyone lost.
Road Warden|Walks the roads after dark.
Low-Road Pilgrim|Follows any light.
Hearth-Mother|Keeps the first fire.
Tidewall Abbot|Holds back the water.
Brand-Bearer|Carries a torch for others.
Hare-Courser|Fast, and on your side.
Ploughwright|Wants the fields sown, not burned.
Tide-Reader|Sees it coming, says so.
Moss-Backed Elder|Slow to wake, worth it.
Patchwork Hound|Sewn from good dogs.
Thunder on the Moor|Runs with whoever is brave.
The Chandler|Made half the lamps in town.|face-candles
The Lock-Keeper|Lets nothing bad through.|face-still
Huntsman Pell|The Stray is his. Or was.|face-pack
Tansy Quickfoot|Dances at every fair.|face-fair
Goodwife Harrow|Kept the last coals warm.|face-furrow
Sister Vesper|Lights one candle for each of us.|face-wake`)},
{id:'bad',name:"Bad: the King's own",c:'#c79adf',who:L(`Nail Effigy|Snuffs lamps with a flat hand.
Barrow Wight|Prefers it dark.
Bristle Boar|Charges first.
Gutter Saint|Prays for the lights to go out.
Famished Squire|Will serve anyone who feeds him.
Queen Under the Hill|Liked the quiet. Next time.
Sin-Eater of the Fen|Eats what the King leaves.
Foundry Widow|Builds his soldiers.
Parish Executor|Signs his orders.
The Hanging Judge|Made darkness the law.
Drowned Ox|Pulls whatever it is hitched to.
The Thing Under the Bridge|Do not lean over.
Mulch-King|A rival king. Saved for later.
Old Matchstick|Burned a field once. That field.|face-cinder
Deacon Cogg|Runs the Iron Parish.|face-parish
Mother Tollund|Knows who is under the hill.|face-graves
Captain Threadgold|Collects the lamp tax.|face-levy
Judge Harrowgate|Hears no appeals.|face-assize`)},
{id:'wild',name:'Runaway fires: cold, not wicked',c:'#ff8a5c',who:L(`Soot Runner|Ran when the King came.
Kiln Rat|Warm belly, bad temper.
Hungry Crucible|Empty, and hates it.
Furnace Bull|The foundry's lost fire.
Comet Hound|Never landed.
Smolder-Wyrm|Asleep. Let it be.
Fair-Day Fire-Eater|Swallowed one to save it.
Pyre Dancer|Dances so it won't go out.
Lightning Fiddler|A spark that learned a tune.
Lantern Eel|Lights the deep end.`)},
{id:'none',name:'Neither: minding their own business',c:'#b9c0c4',who:L(`Iron Congregation|Sleepwalking since the bell stopped.
Bell-Throated Horror|Swallowed the bell. Regrets it.
Ashfletcher|Shoots for whoever pays.
Riot Captain|Against everyone in charge.
Reel Dancer|Only here for the music.
Squall Piper|Plays up the wind for fun.
Moor Lynx|A cat. No side.
Glass Heron|Too fragile to choose.
Sleeping Isle|Is an island. Is asleep.
Voice in the Fog|Won't say.
Furrow Beast|Just wants to dig.
World-Root Colossus|Has not noticed yet.
Listener at the Roots|Only listens.
Fen Widow|Waiting for someone else.
Kelp Stag|Keeps to the shallows.
The Stone That Walks|One step a year.
Menhir Giant|Guards a door nobody knows.
Dove-Keeper's Widow|Feeds both sides' birds.
The Sexton's Bride|Knew a sexton before Tolly.
Widow Marrow|Sings when the tide is out.|face-tide
Grandfather Cairn|Older than sides.|face-stones
The Green Uncle|Cheerful about rot.|face-growth`)}];
