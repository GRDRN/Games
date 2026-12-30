// The case. Everything anyone says, every clue, every string. All of it is invented.
// Lines: [who, text, face]. who: 'me', 'w' (the witness) or '*' (what you see).
export const TITLE = "Nobody Locks Their Doors";
export const ITEMS = { // place on the board (metres from its middle), width, and what I think when I look at it
  clipping: { n: 'Newspaper, Nov. 14', x: -.735, y: .335, w: .235, r: -.03, src: 'box' },
  report: { n: 'Police report', x: -.445, y: .33, w: .235, r: .02, src: 'box' },
  poster: { n: 'Missing poster', x: -.165, y: .365, w: .205, r: -.015, src: 'box' },
  car: { n: "Tess's car", x: -.70, y: -.035, w: .25, r: .035, src: 'box' },
  letter: { n: 'Letter to the show', x: -.435, y: -.075, w: .165, r: -.05, src: 'box' },
  tess: { n: 'Tess, summer 1988', x: -.035, y: .035, w: .185, r: .03, src: 'start' },
  ricky: { n: 'Ricky Dunleavy', x: -.265, y: -.335, w: .125, r: .05, src: 'ricky' },
  emmett: { n: 'Emmett Thorsby', x: .165, y: .27, w: .125, r: -.04, src: 'emmett' },
  joanne: { n: 'Joanne Pruitt', x: .20, y: -.35, w: .125, r: .03, src: 'joanne' },
  stub: { n: 'Ferry ticket', x: .085, y: .475, w: .195, r: -.04, src: 'ricky' },
  logl: { n: 'Ferry log, Friday', x: .44, y: .35, w: .215, r: .012, src: 'emmett' },
  logr: { n: 'Ferry log, Saturday', x: .665, y: .345, w: .215, r: -.012, src: 'emmett' },
  card: { n: 'Birthday card', x: .40, y: -.005, w: .245, r: .035, src: 'joanne' },
  call: { n: 'My note: the phone call', x: .70, y: -.08, w: .20, r: -.03, src: 'joanne' },
  t1: { n: 'Theory', x: -.62, y: -.38, w: .20, r: -.03, text: 'Someone TALL sat in her car.' },
  t2: { n: 'Theory', x: -.035, y: -.245, w: .20, r: .02, text: 'There was no 11:00 boat.' },
  t3: { n: 'Theory', x: .50, y: -.31, w: .20, r: -.02, text: 'The captain lied. Tess wrote it down.' },
};
export const SPOTS = { // lines you can mark on each paper: the thought, and whether it is a real clue
  clipping: { rode: ['"Same as always." On the eleven o\'clock boat. That is the last anyone saw of her.', 1], ricky: ['A boat mechanic, 26. They had their man in two days.', 0] },
  report: {
    seat: ["The driver's seat was all the way back. How tall was Tess?", 1], snow: ['Snow on the car, dry ground under it. It was parked before the snow, and it stayed put.', 0],
    seen: ['She boarded at 10:50. Only one person says so: the captain.', 1], alibi: ['He could not account for two hours. Or nobody wrote down his answer.', 1], log: ['Lost overboard. The one book that would prove it.', 1] },
  poster: { height: ['Five foot one. She would have needed that seat pulled right up to the wheel.', 1], face: ['Twenty-four. Somebody made her laugh right before this was taken.', 0] },
  stub: { void: ['No sail. The eleven o\'clock never left.', 1], time: ['November 11, eleven at night. The boat she was "last seen" on.', 0] },
  logl: { nosail: ['"No sail. Emmett sent home 10:40." In her own hand, that same night.', 1] },
  logr: { first: ['', 1] },
  card: { h1: ['A bar through the seven. She did that every time.', 0], h2: ['An open four. Little rings over the letter i.', 0], h3: ['"Blame Emmett." They were friends, then.', 0] },
  letter: { tarp: ['No name on it, of course. I should ask about the tarp.', 1] },
  call: { phone: ['Six-forty in the morning. Water, and a motor.', 1] },
  car: { snowy: ['The landing on the Skerry Point side. She left it there every morning and rode the first boat over to work.', 0] },
  tess: {},
};
export const STRINGS = [ // the three that hold up the episode, and the one that brings it down
  { id: 's1', a: 'report', b: 'poster', need: [['report', 'seat'], ['poster', 'height']], gives: 't1', say: ['Five foot one, with the seat all the way back.', 'Tess was not the last one in that seat. Somebody taller was.'] },
  { id: 's2', a: 'stub', b: 'clipping', need: [['stub', 'void'], ['clipping', 'rode']], gives: 't2', say: ['He told the paper she rode the eleven o\'clock.', 'This ticket says the eleven o\'clock never left the dock.'] },
  { id: 's3', a: 'logl', b: 'report', need: [['logl', 'nosail'], ['report', 'seen']], gives: 't3', say: ['The report has her boarding at 10:50 with the captain.', 'Her log has the captain sent home at 10:40. One of them is lying, and one of them was counting the drawer twice.'] },
  { id: 's4', a: 'logr', b: 'call', need: [['logr', 'first'], ['call', 'phone']], gives: null, say: [] },
];
export const WRONG = {
  'clipping|report': 'Same story, same captain, told twice. That is not two witnesses.', 'car|report': "Yes, that's the car. The report says something odd about the inside of it.",
  'letter|ricky': "That's what the whole town did. I need more than a string between them.", 'letter|report': 'Gossip and a police report. In this town they read about the same.',
  'car|poster': "Her car, her face. The part that matters is in the report.", 'poster|tess': 'Same person. Two very different days.', 'card|logl': 'Same hand. She wrote both. That much is not in doubt.',
  'stub|logl': 'They agree. No boat. Now, who said there was one?', 'stub|report': "Close. The report repeats what he told them. The paper has him saying it out loud.", 'clipping|logl': "He told the paper one thing. What did he tell the deputy?",
  'emmett|clipping': "He said it. I need something that says he's wrong.", 'emmett|logl': 'His boat, her book. What did he swear to?', 'ricky|stub': "It's his ticket. What does it prove, though?", 'card|joanne': 'A birthday card. She kept it thirty-four years.',
  '*': ["I can make a string reach anywhere. That doesn't make it true.", 'No. That is just two things on a wall.', "If I said that out loud on the show, I'd have to cut it.", 'Nice color. No meaning.', "I want that to be something. It isn't."],
};
export const STEPS = { // what to do next, in my own words
  box: "Open the county's box of records", read: 'Read it all. Mark what looks wrong', s1: 'Who sat in her car last?', ricky: 'Talk to Ricky, the one they blamed', s2: "Somebody is wrong about the last boat",
  emmett: 'Ask the captain about that boat', s3: 'What did Tess write that night?', joanne: "See her sister before this goes on air", rec: 'Record episode one', log: 'Read the log again. Both pages',
  hand: 'Whose writing is it?', s4: 'First boat left at 6:10. Then what?', done: 'The board says something else now' };
const m = (t, f) => ['me', t, f], w = (t, f) => ['w', t, f], n = t => ['*', t];
export const PEOPLE = {
  ricky: {
    name: 'Ricky Dunleavy', loc: 'shop', place: "Dunleavy Boat Repair", when: 'Tuesday, after five', card: 'They were sure it was him. For thirty-four years.',
    open: [w("You're the podcast.", 'hard'), m("I'm the podcast."), w('Last one who came by with a recorder wanted me to say I was sorry. On tape.', 'hard'), m("I'd rather hear what you remember.")],
    topics: [
      { id: 'tess', q: 'What was she like?', a: [w('Loud.', 'warm'), w('Five foot nothing, and you could hear her clear across the lake.', 'warm'), w("Honest, too. To where it was a pain. She'd count the cash drawer twice and then make me count it.", 'calm')] },
      { id: 'night', q: 'Tell me about that Friday.', a: [w('I was on the Tern Landing side. I had a ticket for the eleven o\'clock, so I could ride home with her.', 'away'), w("That's all I'm saying about it. I said the rest once.", 'hard')] },
      { id: 'deputy', need: 'night', q: 'What did you tell the deputy?', a: [w('Everything.', 'calm'), w('He had a pad on his knee the whole time I talked. Pen never moved.', 'sad'), n('He looks at the recorder. The red light. Then at you.'), w("Yours moves, at least.", 'calm')] },
      { id: 'tarp', spot: ['letter', 'tarp'], q: 'Somebody wrote me about a tarp.', a: [w('Ha.', 'warm'), w("That's Dot Hanley. She's been mailing that letter since before you were born.", 'warm'), w('It snowed. I had a boat in the yard. I bought a tarp. It is still on the boat. Go look at it.', 'calm')] },
      { id: 'accuse', q: 'Did you hurt her, Ricky?', shut: 1, a: [n('It gets very quiet. The heater ticks.'), w('Turn that off.', 'hard')], back: { q: 'I had to ask. I should have asked it better.', a: [w('...', 'sad'), w("Nobody else ever did ask. They just decided.", 'sad'), w('Go on, then.', 'calm')] } },
    ],
    show: {
      clipping: { need: ['clipping', 'rode'], main: 1, a: [n('You read it to him. "She rode over with me on the eleven o\'clock, same as always."'), w("That's Emmett's line. Thirty-four years he's been telling it.", 'hard'), m("You don't think she was on that boat."), w("There wasn't any boat.", 'hard'), w('The ramp iced up. Emmett called it off. She stamped my ticket void herself, and she thought it was funny. "Go home the long way, Ricky."', 'sad'), n('He opens the cash box and takes out a square of card gone soft as cloth.'), w("I told Carl Ostrander I had it. He said a ticket doesn't prove a ride.", 'calm'), m('No. It proves there wasn\'t one.'), w('...Huh.', 'warm'), w('Take it. Bring it back.', 'calm')], give: ['stub', 'ricky'], done: 1 },
      report: { a: [w('"Cannot account for his whereabouts, eleven to one."', 'hard'), w("It's two hours around the lake with the road like that. I told him so. I watched him not write it.", 'hard')] },
      poster: { a: [w('I put up forty of those.', 'sad'), w("People took them down. Not to be mean. So I'd quit standing there looking at them.", 'sad')] },
      t1: { a: [w("Somebody tall. And you came to look at me.", 'hard'), w("I'm five foot six. There's a tape on the wall behind you.", 'calm'), w('She had that seat jammed so far up I used to have to fold myself in half.', 'warm')] },
      car: { a: [w('She loved that ugly thing.', 'warm'), w('Couldn\'t reach the pedals unless the seat was jammed all the way up. I never fit in it once.', 'warm')] },
      tess: { a: [w('I took that one. On the dock, in July.', 'sad'), w("I said something dumb. I wish I could tell you what.", 'sad')] },
      letter: { a: [w("Dot Hanley. Ask me about the tarp, if you want. I'll walk you out to it.", 'warm')] }, '*': [w("I don't know what you want me to say about that.", 'calm')],
    }, hint: "He won't tell it again for nothing. Show him something that proves you did the reading.",
  },
  emmett: {
    name: 'Emmett Thorsby', loc: 'ferry', place: 'Corrigan Lake Ferry, Tern Landing', when: 'Wednesday morning, fog', card: 'He ran the boat for forty-one years. He was the last to see her.',
    open: [w('Come in, come in. Mind the stove.', 'warm'), w("You'll be wanting the story. Everybody wants the story.", 'warm'), m('Whatever you remember.'), w('Every word. That comes with the job.', 'calm')],
    topics: [
      { id: 'boat', q: 'Forty-one years on one boat?', a: [w("The Alma Jean. Half an hour over, half an hour back. I never missed a crossing I could make.", 'warm'), w('Coming up on ice, now, the lake decides. Not me.', 'calm')] },
      { id: 'tess', q: 'What was Tess like to work with?', a: [w('Best hand on the lake. She kept the tickets and she kept the log.', 'warm'), w('If Tess wrote it down, it happened. You could take it to a judge.', 'warm'), n('He seems to hear himself say it.'), w('...Coffee?', 'away')] },
      { id: 'night', q: 'Tell me about that night.', a: [w("She locked up the office, came aboard, and rode over with me on the eleven o'clock, same as always.", 'calm'), w('Waved from the ramp. That\'s the last I saw of her.', 'sad'), n('Word for word what he told the paper in 1988.')] },
      { id: 'log', spot: ['report', 'log'], q: 'What happened to the 1988 log?', a: [w('Went over the side that winter. Slipped right out of my hands.', 'away'), n('He looks at the shelf when he says it. Then he looks at you, to see if you did.')] },
      { id: 'gap', flag: 'gap', q: "There's a gap on your shelf, Emmett.", early: [w('Water damage. I threw some out.', 'away'), w("You ask a lot about shelves, for a radio person.", 'calm')], after: 'stub', main: 1, a: [n('He is quiet long enough that you check the tape is turning.'), w('I told Carl it went over the side.', 'sad'), m('Is that what happened?'), w('No.', 'sad'), n('He reaches under the counter. He does not have to feel around for it.'), ['do', 'book'], w('She wrote it plain. She always wrote it plain.', 'sad')], set: 'book' },
      { id: 'why', need: 'openbook', q: 'You were home by eleven. Why say she was aboard?', main: 1, a: [w('I said what I was asked to say.', 'sad'), m('Who asked you?'), w("I've got a stove that needs wood.", 'hard'), n('He gets up. He stops with one hand on the book.'), w('You photograph both of those pages?', 'calm'), m('Both.'), w('People only ever read the one side.', 'away')], give: ['logl', 'logr', 'emmett'], done: 1 },
    ],
    show: {
      stub: { set: 'stub', a: [w('Where did you get that?', 'hard'), m('Is that your stamp?'), w("It's hers. She did the stamping.", 'sad'), w('Could be we ran late that night. Could be I mixed up my Fridays. A ticket is only a ticket.', 'away'), m('It says no sail.'), n('The stove pops. He does not look at it.')] },
      clipping: { a: [w('That\'s me. I had more hair and less sense.', 'warm'), w('Same as I just told you. Same as always.', 'calm')] },
      report: { a: [w("Carl was thorough. He asked me what I saw and I told him what I saw.", 'calm'), n('Not quite the same as what happened.')] },
      t2: { set: 'stub', a: [w('Who told you that? Ricky?', 'hard'), m('Tess did. She stamped his ticket.'), w('...', 'sad'), w("She would, wouldn't she.", 'sad')] },
      t1: { a: [w("I'm not a tall man, and I never sat in that car.", 'calm'), w('But I know who she was scared to see parked beside it.', 'away'), n("He won't say any more about that.")] },
      car: { a: [w('Sat at Skerry Point till the spring. Nobody wanted to be the one to move it.', 'sad')] }, poster: { a: [w("Took me a year to take that down off my own window.", 'sad')] }, tess: { a: [w("There she is.", 'warm'), w("...", 'sad')] }, letter: { a: [w("That's Dot. Dot thinks the moon landing was Ricky, too.", 'warm')] },
      '*': [w("I don't see what that has to do with boats.", 'hard')],
    }, hint: 'He has told it so often he believes it. Show him something he has not seen in thirty-four years, then look around the office.',
  },
  joanne: {
    name: 'Joanne Pruitt', loc: 'kitchen', place: "Joanne's kitchen, Skerry Point", when: 'Thursday, ten in the morning', card: "Her sister. She has kept the same phone number since 1988.",
    open: [w('You found parking. Sit, sit. I made pie.', 'warm'), w('Before you start.', 'calm'), w("Are you going to say it was Ricky?", 'hard'), ['ask', [["I don't think it was.", [w('No. I never did either.', 'sad'), w('I let people think I did, though. That was easier. You can put that in.', 'sad')]], ["I don't know yet.", [w('Well. That is the first honest thing anybody with a microphone has said to me.', 'warm')]], ['Should I?', [w("Thirty-four years I've been asked to cook for that question.", 'hard'), w('No. Eat your pie.', 'calm')]]]]],
    topics: [
      { id: 'tess', q: 'What do you miss?', a: [w('The noise.', 'warm'), w("She rode the first boat over every morning, and she'd slam that door at half past five like the house was on fire.", 'warm'), w('I complained about it every single day.', 'sad')] },
      { id: 'sat', q: 'When did you know something was wrong?', a: [w('Lunch, Saturday. She was supposed to bring bread.', 'sad'), n('She looks at the phone on the wall. It is the third time.')], set: 'sat' },
      { id: 'ostr', q: 'Was the deputy kind to you?', a: [w('Carl? Carl was very kind.', 'calm'), w('He came by every week to ask if I had heard from her. For two years.', 'away'), m("That's a long time to be kind."), w('...I used to think that too.', 'hard')] },
      { id: 'book', q: 'Could I see the scrapbook?', main: 1, a: [w("That's her last birthday card to me. September.", 'warm'), ['do', 'card'], w('She put those little rings over her i\'s. She thought it was French.', 'warm'), w('Take a picture of it. I like people to see her writing.', 'calm')], give: ['card', 'joanne'], set: 'card' },
      { id: 'phone', flag: 'sat', q: 'You keep looking at the phone.', main: 1, a: [n('Her cup stops halfway.'), w('Is that thing on?', 'away'), ['ask', [['It has to stay on.', [w("Then it's nothing. It's an old phone.", 'hard')], 'no'], ['I can turn it off.', [n('Click. The red light goes out.'), ['do', 'off'], w('That Saturday it rang. Twenty to seven in the morning. I was up.', 'sad'), w('Nobody spoke. Just water. And an engine, like a boat makes.', 'sad'), w('I said, "Tess?" And it hung up.', 'sad'), w('I never told anyone. I thought if I said it out loud, somebody would explain it to me.', 'sad'), m('Can I use it?'), w('You found out there was no boat. Nobody else even looked.', 'calm'), w('Yes. Use it.', 'warm')], 'yes']]]], give: ['call'], set: 'call' },
    ],
    need: ['card', 'call'], bye: [w("Take some pie. And say her name right. It's Tess. Nobody ever called her Teresa but the police.", 'warm')],
    show: {
      logl: { a: [n('She puts on her glasses. She reads it twice.'), w("That's her seven. She always put the bar through it.", 'warm'), w('Emmett had this? All this time?', 'hard'), w("...So that's the last thing she ever wrote.", 'sad')] },
      logr: { a: [w("That's just Emmett's printing. He writes like he's painting a fence.", 'calm'), n('She hands it back without her glasses on.')] }, t2: { a: [w('No boat.', 'sad'), w("Then she was over there all night. In that office, with the stove.", 'sad')] }, t3: { a: [w("He sang at our mother's funeral.", 'hard')] },
      stub: { a: [w("Ricky kept that?", 'sad'), w('I crossed the street on that man for ten years.', 'sad')] }, tess: { a: [w("I have that one too. It's on the fridge.", 'warm')] }, poster: { a: [w('That\'s still my number. In case.', 'sad')] }, clipping: { a: [w('"Nobody here even locks their doors." I said that. I lock mine.', 'hard')] },
      t1: { a: [w('She was five foot one and she lied about the one.', 'warm')] }, car: { a: [w("I couldn't look at it. Carl had the keys sent round.", 'away'), m('Carl had the keys?'), w('...I suppose he found them.', 'hard')] }, letter: { a: [w('Oh, Dot.', 'warm')] },
      '*': [w("I don't know what I'm looking at, honey.", 'calm')],
    }, hint: 'Ask about the scrapbook. And watch what she keeps looking at.',
  },
};
export const EPISODE = [ // the recording: pick what you can stand behind. ok 2 = supported, 1 = soft, 0 = more than I can prove
  { lead: "This is Nobody Locks Their Doors. I'm in a shed, it's raining, and I want to tell you about", picks: [["a woman named Tess Maddock, and the last boat off Tern Landing.", 2, ''], ["the man who got away with murder in Skerry Point.", 0, 'murder'], ["a woman who was last seen waving from a ferry.", 1, 'flat']] },
  { lead: "Her car was found the next day. The police wrote down where the driver's seat was, and then never mentioned it again. I think", picks: [["somebody taller than Tess sat in that car after she parked it.", 2, ''], ['Ricky Dunleavy drove it there and walked home.', 0, 'ricky'], ["maybe Tess liked to stretch her legs.", 1, 'flat']] },
  { lead: "The whole case rests on one man saying she rode the eleven o'clock boat. Here is what I found.", picks: [["There was no eleven o'clock boat. I have the ticket, and I have her log.", 2, ''], ['The captain got his Fridays mixed up. It happens.', 1, 'flat'], ['The captain killed her and hid the book.', 0, 'emmett']] },
  { lead: 'For thirty-four years this town has crossed the street to get away from Ricky Dunleavy.', picks: [["He told them about the ticket in 1988. Nobody wrote it down.", 2, ''], ["I can't say he did it. I can't say he didn't.", 1, 'flat'], ["Maybe they had their reasons. You decide.", 0, 'ricky']] },
];
export const CLOSE = ["So here is what I can prove. On Friday, November 11, 1988, the last boat never sailed.", 'Tess Maddock wrote that down herself, at eleven o\'clock that night, in blue ink.', "And that is the last thing she ever"];
export const REVIEWS = {
  good: [['birdlaw_erin', 5, "I had to pull over. I'm still in the parking lot. I missed my dentist."], ['no more boats', 5, 'Only says what can be proved. Do you know how rare that is.'], ['RickysNiece', 5, "He listened in the truck. He didn't come in for a while. Thank you."]],
  mid: [['tern landing local', 4, "Good work on the log. Go a little easier on people you can't prove anything on."], ['birdlaw_erin', 4, 'That ending. THAT ENDING. I forgive the middle.'], ['DadOnTheLawnmower', 4, 'I guessed the seat thing. I did not guess the rest.']],
  bad: [['skerrypointmom', 2, "You said a man's name like it was a verdict. He fixes our boat."], ['birdlaw_erin', 3, 'The ending floored me, but you called somebody a killer in minute two.'], ['no more boats', 3, 'You had the ticket right there. Why guess?']],
};
export const VOICEMAIL = ["Tip line. One new message. Tonight, 11:52 PM.", "...You've got the wrong night.", 'You read the line. One car on that first boat. Nobody on foot.', 'So ask yourself who drove it off.'];
