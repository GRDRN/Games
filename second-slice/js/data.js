// Words and rules for chapter one. No drawing in here.
export const NODES = {
  P: { at: [.35, -1.25, 1.5], yaw: 180, name: 'Front porch' },
  S: { at: [.75, 1.55, 1.5], yaw: 0, name: 'The shop' },
  C: { at: [-.6, 4.2, 1.55], yaw: 180, name: 'Behind the counter' },
  K: { at: [1.15, 6.9, 1.5], yaw: 0, name: 'The kitchen' },
};
export const WHO = {
  verlene: { name: 'Miss Verlene Tutwiler', short: 'Miss Verlene', sub: 'Lives across the road. Misses nothing.', pitch: 392, wave: 'triangle' },
  amos: { name: 'Deacon Amos Teague', short: 'Deacon Amos', sub: 'Mends clocks. Rings the church bell.', pitch: 147, wave: 'triangle' },
  crane: { name: 'Mayor Hollis Crane', short: 'Mayor Crane', sub: 'Has shaken every hand in Dewberry twice.', pitch: 196, wave: 'sawtooth' },
  cricket: { name: 'Cricket Tutwiler', short: 'Cricket', sub: 'Ten and three quarters. Verlene’s grandbaby.', pitch: 523, wave: 'triangle' },
};
// Picture-book opening
export const INTRO = [
  ['', 'Aunt Dessa used to say a pie shop needs three things: a hot oven, a cold pitcher, and a front door that sticks, so you can hear folks coming.'],
  ['', 'She ran The Second Slice for forty-one years. In March, her heart gave out. The whole town of Dewberry, Mississippi, closed up for the day and stood in the rain.'],
  ['', 'In June, a lawyer mailed me a key. It was taped to an index card, in her handwriting.'],
  ['card', 'Shop’s yours, sugar.\nKettle’s where it always was.\n— D.'],
];
export const CARD_FRONT = `<h3>No. 1 &nbsp;Sunday Pie</h3><p>Buttermilk, cold<br>Three eggs<br>Sugar, more than you think<br>Butter, soft as a hound’s ear<br>Blackberries, picked that morning</p><p class="r">Bake it gold, not brown.</p>`;
export const PAPERS = {
  inventory: { cls: 'typed', html: `<h3>Biggs &amp; Lyle, Attorneys</h3><p><b>Contents of The Second Slice</b><br>Counted Friday, June 5, at ten in the morning, with Mayor H. Crane as witness.</p><p>4 stools, red<br>1 cash register, sticks<br>1 radio<br>1 cat, orange, not on the deed<br><b>1 recipe box, 52 cards, numbered</b><br>1 wall clock, stopped</p><p>All present and correct.</p>` },
  crane: { cls: 'letterhead', html: `<h3>Golden Crust Foods</h3><small>Memphis, Tennessee</small><p>Dear Mayor Crane,</p><p>We will pay <b>$5,000</b> for the recipe known as “Sunday Pie.” We picture it frozen, in a box, with a cartoon chicken on the front.</p><p>Kindly send the card.</p><p>Yours in crust,<br>D. Pell, Buyer</p><i class="jam j1"></i><i class="jam j2"></i><i class="jam j3"></i>` },
  log: { cls: 'spiral', html: `<h3>Comings &amp; Goings</h3><p><b>Fri.</b> 10:00 Lawyer and the mayor in by the front. Out 10:50. Mayor had a biscuit in his pocket.</p><p><b>Sat.</b> 9:15 Amos watered the ferns. Stood at the door a good while. Did not go in.<br>11:40 Blue jay.<br>2:20 Mayor on the shop porch, hollering into his telephone. Slid a paper under the door. Did not go in.</p><p><b>Sun.</b> 1:30 Rain started.<br><span class="scr">2:00 to 3:00 &nbsp;Nothing to report.</span></p>` },
  form: { cls: 'form', html: `<h3>Dewberry Days</h3><p><b>Junior Pie Contest</b></p><p>Name: <i>Cricket Tutwiler</i><br>Age: <i>10 ¾</i><br>Entry: <i>Blackberry cobbler. My OWN. I made it up.</i></p><p>Entered and paid, May 30.</p>` },
  card: { cls: 'recipe', html: CARD_FRONT + `<p class="r"><b>And the secret?</b><br>You’ll hear it. Ask the bell.</p>` },
};
// Clues: what the notebook keeps. w = words it teaches for the solution page.
export const CLUES = {
  inventory: { t: 'The lawyer’s list', d: 'On Friday morning there were 52 recipe cards in the box.', w: ['when:fri'] },
  box: { t: 'The gap in the box', d: 'Card No. 1, the Sunday Pie, is gone. There’s a smear of blackberry on the lid.', w: [] },
  letter: { t: 'A letter to the mayor', d: 'Golden Crust Foods will pay $5,000 for the recipe. Three small, sticky fingerprints on it.', w: ['why:sell', 'why:keep'] },
  sill: { t: 'The kitchen window', d: 'Open a hand’s width. A muddy footprint on the sill, and a teal hair ribbon caught on the latch.', w: ['how:window'] },
  flour: { t: 'Prints in the flour', d: 'One hand and one bare foot. Both smaller than mine.', w: [] },
  log: { t: 'Miss Verlene’s log', d: 'She wrote down a blue jay. But for Sunday, two to three, only “Nothing to report.”', w: ['when:sat', 'when:sun', 'how:front'] },
  rain: { t: 'Sunday’s rain', d: 'Amos says it hadn’t rained in nine days, until Sunday afternoon.', w: ['when:sun'] },
  form: { t: 'The contest form', d: 'Cricket already entered the pie contest, with her own cobbler.', w: ['why:contest'] },
  bow: { t: 'One ribbon', d: 'Cricket has two braids and only one bow. It’s teal.', w: ['who:cricket'] },
  call: { t: 'The mayor’s phone call', d: 'He read the Golden Crust letter out loud on the porch on Saturday. Anybody could have heard. Then he slid it under the door. So who carried it to the back counter?', w: ['who:crane'] },
};
export const WORDS = {
  when: { fri: 'Friday morning', sat: 'Saturday morning', sun: 'Sunday afternoon' },
  who: { verlene: 'Miss Verlene', amos: 'Deacon Amos', crane: 'Mayor Crane', cricket: 'Cricket' },
  how: { front: 'the front door', back: 'the back door', window: 'the kitchen window' },
  why: { sell: 'to sell it to Golden Crust', contest: 'to win the pie contest', keep: 'to keep it from being sold' },
};
export const ANSWER = { when: 'sun', who: 'cricket', how: 'window', why: 'keep' };
export const START_WORDS = ['who:verlene', 'how:back'];
export const NUDGE = [
  'Not one of those sits right. Pour some tea and look again.',
  'One of those is true. The rest is just talk.',
  'Two are right. You’re halfway across the creek.',
  'Three are right! Only one is out of place.',
];
// Aunt Dessa's hints, first one that applies. s = game state.
export const HINTS = [
  [s => s.step < 2 && s.at === 'P' && !s.clue.inventory, 'Always check the mailbox, sugar. Then use your key.'],
  [s => s.step < 2, 'A shop likes to be woken up gently. The sign, the radio, the kettle.'],
  [s => s.step === 2, 'The recipe box lives behind the counter, on the low shelf. It’s coral. You can’t miss it.'],
  [s => s.step === 3 && !s.clue.inventory, 'When did that card go? There’s a list in the mailbox that might say.'],
  [s => s.step === 3 && !s.clue.sill, 'Both doors were locked. Look for another way into my kitchen.'],
  [s => s.step === 3 && !s.clue.flour, 'I left flour on the kitchen table. Flour remembers.'],
  [s => s.step === 3 && !s.clue.letter, 'Somebody left a letter on my back counter. Read it, and look at the paper as well as the words.'],
  [s => s.step === 3 && !s.clue.log, 'Verlene writes everything down. Sit with her on the porch.'],
  [s => s.step === 3 && !s.clue.rain, 'Mud needs rain. Ask Amos about the weather.'],
  [s => s.step === 3 && !s.clue.bow, 'There’s a child on my swing who is being very quiet. That’s not like her.'],
  [s => s.step === 3 && !s.clue.form, 'Don’t jump to why. Ask Cricket about that pie contest.'],
  [s => s.step === 3, 'You’ve got it all, sugar. Open the page and put it in a sentence.'],
  [s => s.step === 4, 'That child’s still on the porch swing. Be kind.'],
  [s => s.step === 5, 'Card’s in your hand and there’s a bowl on the kitchen table. Go on, then.'],
  [s => s.step === 6, 'Folks at the counter are hungry. Listen to what they ask for. They mostly tell you.'],
  [s => s.step === 7, 'It’s your place now. Hang what you like.'],
  [s => s.step >= 8, 'Everybody’s on the porch. Go sit. That’s the whole point of a porch.'],
];
export const STEPS = [
  'Let yourself in',
  'Wake up the shop',
  'Find the Sunday Pie recipe in the recipe box',
  'Find out what happened to card No. 1',
  'Talk to Cricket on the porch swing',
  'Bake the Sunday Pie in the kitchen',
  'Serve your first customers',
  'Make the place your own',
  'Sit on the porch at sunset',
  'Chapter one is done. Stay as long as you like',
];
// Talks. Each topic: id, ask (your line), say: [[mood, line], ...], opt: need, clue, once
const T = (id, ask, say, o = {}) => ({ id, ask, say, ...o });
export const TALK = {
  verlene: {
    hi: [['happy', 'There you are! I saw your car at 8:52. I said to myself, Verlene, give that child four minutes, and then take over some tea.'], ['base', 'You have got Dessa’s chin. Sit down before it gets warm.']],
    again: [['base', 'Tea’s still cold. What is it, sugar?']],
    top: [
      T('aunt', 'You knew my aunt well.', [['base', 'Forty-one years, I sat in that other rocker. We never once agreed on a thing.'], ['worry', 'I still bring two glasses over. I don’t know what else to do with my hands.']]),
      T('card', 'A recipe card is missing.', [['worry', 'The Sunday Pie? Lord. That’s not a recipe, that’s the town.'], ['sly', 'Now, I am not nosy. I am observant. I write down who comes and goes, in case it’s ever needed.'], ['base', 'Here. The last three days. You can keep the pages.']], { clue: 'log', paper: 'log' }),
      T('sunday', 'You wrote down a blue jay. But Sunday, “nothing to report”?', [['blink', '...'], ['worry', 'It was raining. My glasses were wet.'], ['sly', 'Have some more tea.']], { need: 'log' }),
      T('ribbon', 'Have you seen this ribbon before?', [['worry', 'Teal. Well. That’s a common color.'], ['base', 'I bought a yard of it at the dime store. For, ah. For a project.']], { need: 'sill' }),
      T('mayor', 'What do you make of the mayor?', [['sly', 'Hollis Crane has wanted one thing or another off this corner since 1987.'], ['base', 'He cried at her funeral, though. Hard. I wrote that down too.']]),
    ],
    after: [['happy', 'In forty-one years, that is the only lie in that book. I’d write it again.']],
  },
  amos: {
    hi: [['base', 'Morning. Don’t get up. I mean, you’re up. I’m the one sitting.'], ['happy', 'Amos Teague. I had coffee on this stool every day your aunt was open. Thought I’d see if it still held me.']],
    again: [['base', 'I’m not in any hurry. Clocks taught me that.']],
    top: [
      T('ferns', 'Was it you watering the ferns?', [['base', 'Saturdays, a quarter past nine. She’d have been mad to see them brown.'], ['worry', 'I’ve got a key. I just haven’t been able to use it.']]),
      T('rain', 'Has it been dry here?', [['base', 'Nine days without a drop. I was about ready to pray on it.'], ['happy', 'Then Sunday, half past one, the sky fell in. Right in the middle of the potluck. I never saw deviled eggs move so fast.']], { clue: 'rain' }),
      T('clock', 'The wall clock has stopped.', [['blink', 'Ten thirty-one.'], ['worry', 'I could fix it in five minutes. I’d rather you asked me some other day.']]),
      T('card', 'Do you know who’d want the Sunday Pie card?', [['base', 'Everybody who ever ate it. But want’s not the same as take.'], ['base', 'You find out who was scared of losing it. That’s who I’d look for.']], { need: 'box' }),
      T('prints', 'There are little footprints in the kitchen flour.', [['happy', 'Little? Then it wasn’t me. I wear a thirteen.'], ['sly', 'And the mayor hasn’t seen his own feet since Easter.']], { need: 'flour' }),
    ],
    after: [['happy', 'You were gentle with that child. Dessa would’ve been proud, and then she’d have put you to work.']],
  },
  crane: {
    hi: [['happy', 'Well, hey there! Hollis Crane, mayor, notary, and third-place chili cook. Welcome home!'], ['base', 'I’m sorry about your aunt. I truly am. She was the best of us.']],
    again: [['base', 'My door’s always open. Right now it’s your door, but you see what I mean.']],
    top: [
      T('friday', 'You were here on Friday?', [['base', 'With the lawyer, yes. We counted every spoon. All fifty-two cards were in that box, I’d swear to it.'], ['base', 'Front door was locked behind us. Back door’s been on the hook since March.']]),
      T('letter', 'Were you going to sell Dessa’s recipe?', [['worry', 'Ah. You found the letter. I slid it under the door for you on Saturday. I thought you ought to decide.'], ['base', 'Five thousand dollars would fix this roof. I didn’t send them a thing. I can’t even find the card.']], { need: 'letter' }),
      T('call', 'Who else knew about the offer?', [['base', 'Not a soul! I only read it to my wife, over the telephone. On the porch there. Saturday.'], ['blink', '...'], ['worry', 'I may have read it loud. The connection was poor.']], { need: 'letter', clue: 'call' }),
      T('jam', 'There are sticky fingerprints on your letter.', [['happy', 'Not mine! I’m a mustard man.'], ['base', 'Those are blackberry. And they’re mighty small, aren’t they?']], { need: 'letter' }),
      T('fair', 'What is Dewberry Days?', [['happy', 'Only the finest fair in three counties! This Saturday. Pie contest, tractor parade, and I get in the dunk tank.'], ['worry', 'It won’t be right without a Sunday Pie on the judges’ table.']]),
    ],
    after: [['happy', 'I wrote to Memphis. I told them the chicken was off.']],
  },
  cricket: {
    hi: [['base', 'I’m not doing anything. I’m swinging.'], ['sly', 'Are you the one that gets the shop? You’re taller than your picture.']],
    again: [['base', 'I’m still swinging.']],
    top: [
      T('who', 'Do you come here a lot?', [['happy', 'Every day after school! Miss Dessa let me crack the eggs. I only drop some.'], ['worry', 'I mean, I did. Before.']]),
      T('bow', 'You’ve lost a ribbon.', [['worry', 'No I didn’t. I only wear one. It’s a style.']], { clue: 'bow' }),
      T('contest', 'Are you in the pie contest?', [['happy', 'I sure am! Blackberry cobbler. I made it up myself. I’ve been picking all week. Look at my hands!'], ['base', 'I don’t need anybody’s recipe. Here’s my form. It’s already paid.']], { clue: 'form', paper: 'form' }),
      T('pie', 'What if somebody sold the Sunday Pie?', [['worry', 'They can’t! It’d be in a box! With a CHICKEN on it!'], ['blink', '...'], ['base', 'Is what I bet it would be like.']], { need: 'letter' }),
      T('cat', 'Is that your cat in the shop?', [['base', 'Biscuit’s nobody’s cat. He goes in and out the kitchen window. It doesn’t shut all the way. It never did.'], ['worry', 'Cats know that. People wouldn’t know that.']]),
    ],
    after: [['happy', 'Can I crack the eggs next time?']],
  },
};
export const CONFESS = [
  ['cricket', 'worry', 'You found my ribbon.'],
  ['you', '', 'It was on the window latch. I’m not mad.'],
  ['cricket', 'worry', 'Mr. Crane was on the porch, saying it out loud. Five thousand dollars. And they’d freeze it, and put a chicken on it.'],
  ['cricket', 'worry', 'Miss Dessa said that pie’s not for sale. She said it’s for Sundays. So on Sunday I went in Biscuit’s window, and I got it, and I kept it dry.'],
  ['cricket', 'base', 'I was always going to give it back. I just wanted to see who you were first.'],
  ['verlene', 'worry', 'And I saw her climb out of that window in the rain, and I wrote “nothing to report.”'],
  ['verlene', 'sly', 'Well? Are you going to sell it?'],
  ['you', '', 'No, ma’am. It’s for Sundays.'],
  ['cricket', 'happy', 'Here. It’s a little bit sticky.'],
];
export const CONFESS_END = [
  ['cricket', 'base', 'I tried to find the secret, but it only says to ask the bell. I asked it. It didn’t say anything.'],
  ['verlene', 'happy', 'Then you’d better get baking, sugar. There’s a line forming, and I started it.'],
];
// Baking: ten things on the table; first five are right, in the card's order
export const ING = [
  ['Buttermilk', 'Cold, and a little sour. Good.'], ['Three eggs', 'One, two, three. No shell. Almost no shell.'], ['Sugar', 'More than you think. Then a bit more.'], ['Butter', 'Soft as a hound’s ear.'], ['Blackberries', 'Picked this morning. Somebody ate three.'],
  ['Coffee', 'That’s for Amos, not for pie.'], ['Pickles', 'Bless your heart. No.'], ['Hot sauce', 'Not that kind of pie.'], ['Lemons', 'Those are for the tea.'], ['Pecans', 'A fine idea for a different pie.'],
];
export const ING_XY = [[-.72, .42], [-.36, .47], [0, .5], [.36, .47], [.72, .42], [-.72, -.4], [-.38, -.47], [0, -.5], [.38, -.47], [.72, -.4]];
export const PIES = [['Sunday Pie', 'slice'], ['Peach', 'slicep'], ['Pecan', 'slicec']];
export const DRINKS = [['Sweet tea', 'dtea'], ['Black coffee', 'dcof'], ['Cold milk', 'dmilk']];
export const ORDERS = [
  { who: 'amos', ask: 'I’ll have it the way I’ve had it for forty years. Hot and black. And whichever pie crunches.', pie: 2, drink: 1, yes: 'There it is. Now it’s morning.', no: 'Well now. That’s real nice. It isn’t what I asked for, but it’s real nice. Would you try again?' },
  { who: 'crane', ask: 'My doctor says no coffee and my wife says no tea. Something fuzzy on the outside, before it was a pie. And whatever’s left to drink.', pie: 1, drink: 2, yes: 'Oh, that’s summer. That is summer on a plate.', no: 'Ha! Close! Not very, but close! Fuzzy on the outside, remember. And no coffee, no tea.' },
  { who: 'verlene', ask: 'Sugar, I’ll have what I came over for. And I’ll drink what I always drink, and you’d better know what that is.', pie: 0, drink: 0, yes: '...Oh. Oh, that’s hers. That’s exactly hers.', no: 'No, sugar. Think about what you just baked. And what I’ve been pouring all day.' },
];
export const DECOR = [
  { slot: 'cur', node: 'S', yaw: -123, name: 'Curtains', items: ['Peach gingham', 'Sage gingham', 'Little flowers'], line: 'New curtains for the front windows' },
  { slot: 'flo', node: 'S', yaw: -3, name: 'Counter flowers', items: ['Black-eyed Susans', 'Magnolias in the good pitcher', 'Zinnias in a jar'], line: 'Something fresh for the counter' },
  { slot: 'por', node: 'P', yaw: 180, name: 'The porch', items: ['String lights', 'A wind chime', 'Bunting for the fair'], line: 'One nice thing for the porch' },
];
export const SUNSET = [
  ['verlene', 'happy', 'Look at that sky. She used to say the Lord was showing off.'],
  ['crane', 'happy', 'That’s the best Monday this town’s had since March.'],
  ['cricket', 'happy', 'Can I have a second slice?'],
  ['amos', 'happy', 'It’s on the board, child. Second slice is on the house.'],
  ['bell', '', ''],
  ['cricket', 'base', 'Eleven... twelve... thirteen? There’s no thirteen.'],
  ['verlene', 'worry', 'Amos. It’s not even eight o’clock. And that church is locked.'],
  ['amos', 'blink', '...'],
  ['amos', 'worry', 'That’s Dessa’s bell. Nobody’s rung thirteen since the night she passed.'],
  ['you', '', 'Then who’s ringing it now?'],
];
// Things to look at. at = world point. need/until use step numbers.
const L = (node, at, name, o) => ({ node, at, name, ...o });
export const SPOTS = [
  L('P', [.82, .1, 1.2], 'Go inside', { go: 'S' }), L('S', [.82, -.2, 1.15], 'Front porch', { go: 'P' }), L('S', [1.05, 4.2, .9], 'Behind the counter', { go: 'C' }), L('S', [1.95, 5.3, 1.3], 'Kitchen', { go: 'K' }), L('C', [1.35, 3.0, .9], 'Out front', { go: 'S' }), L('C', [1.75, 5.2, 1.25], 'Kitchen', { go: 'K' }), L('K', [1.95, 5.3, 1.2], 'Back to the shop', { go: 'S' }),
  L('P', [1.52, -.25, 1.48], 'Mailbox', { paper: 'inventory', clue: 'inventory', say: 'A list of everything in the shop. Dated Friday.' }),
  L('P', [-.7, -2.6, 1.95], 'Fern', { say: 'The shop’s been shut since March, and these ferns are greener than I am. Somebody’s been watering them.' }),
  L('P', [-2.45, -1.45, .8], 'Rocking chair', { until: 3, say: 'Two rockers and a table between them. One cushion is worn flat. That would be hers.' }),
  L('P', [9.6, -31, 9], 'Church bell', { say: 'Dewberry Baptist. You can hear that bell clear out to the highway.', final: 'Quiet now. The church door is chained. I checked.' }),
  L('P', [-3.3, -15.6, 1.6], 'House across the road', { say: 'The pink house has a perfect view of this porch. The yellow rocker is pointed right at me.', from: 0 }),
  L('S', [.12, .3, 1.38], 'Door sign', { chore: 'sign', until: 2, say: '“Come On In.” I turn it to face the road, and the bell on the door gives one little ring.' }),
  L('S', [2.9, 4.4, 1.0], 'Radio', { chore: 'radio', say: 'It hums, thinks about it, and finds a song.', off: 'I turn it down, just for a minute.' }),
  L('S', [3.15, 2.72, 1.72], 'Menu board', { say: '“Second slice is on the house.” So that’s where the name comes from.' }),
  L('S', [-3.19, 3.3, 2.0], 'Wall clock', { say: 'Stopped at 10:31. It isn’t broken, it just isn’t going.' }),
  L('S', [-2.05, 1.2, 1.24], 'Biscuit the cat', { from: 3, until: 8, pic: 'cat', sfx: 'purr', say: 'Orange, round, and asleep on a clean tablecloth. There’s blackberry on his whiskers. The collar says BISCUIT.' }),
  L('C', [-1.28, 5.02, 1.5], 'Recipe box', { pic: 'box', box: 1, clue: 'box', from: 2, say: 'Fifty-one cards. I count twice. No. 1 is the Sunday Pie, and there’s only a gap where it should be.' }),
  L('C', [-3.19, 4.1, 1.75], 'Photograph', { pic: 'photo', say: 'Aunt Dessa, opening day. She’s laughing at whoever held the camera.' }),
  L('C', [-.1, 4.98, 1.0], 'Letter', { paper: 'crane', clue: 'letter', from: 3, say: 'Five thousand dollars. And somebody with sticky fingers has read this before me.' }),
  L('K', [-.6, 9.15, 1.32], 'Kitchen window', { pic: 'sill', clue: 'sill', from: 3, say: 'It’s open a hand’s width. A muddy little footprint, and a teal ribbon caught on the latch.' }),
  L('K', [-1.02, 7.22, .9], 'Flour on the table', { pic: 'flour', clue: 'flour', from: 3, until: 5, say: 'Somebody climbed over this table. One hand, one bare foot. My hand covers both.' }),
  L('K', [-2.9, 7.2, 1.15], 'Kettle', { chore: 'kettle', until: 2, say: 'Right where it always was. I fill it and light the front burner.' }),
  L('K', [1.95, 9.2, 1.3], 'Back door', { say: 'Hooked shut from the inside. The dust on the hook says it’s been that way since March.' }),
  L('K', [.78, 9.19, 1.62], 'Cross-stitch', { say: '“Sit down, shug.” She stitched it crooked, and she hung it crooked, too.' }),
  L('K', [-2.5, 5.85, .95], 'Calendar', { say: 'June. She circled Saturday the 13th before she ever got to it. Dewberry Days.' }),
  L('K', [2.8, 7.15, 1.5], 'Pantry', { say: 'Peaches, okra, sorghum, more peaches. Every jar has a name on it, and it isn’t the fruit. “For Hollis.” “For the Teagues.”' }),
  L('K', [-.4, 7.3, 1.0], 'Start baking', { act: 'bake', from: 5, until: 6 }),
  L('S', [-.15, 3.26, 1.4], 'Serve the customers', { act: 'serve', from: 6, until: 7 }),
  L('S', [-2.0, .5, 1.55], 'Decorate', { act: 'decor', from: 7 }),
  L('P', [-1.05, -1.5, 1.44], 'Miss Verlene', { talk: 'verlene', from: 3 }), L('P', [2.52, -1.35, 1.36], 'Cricket', { talk: 'cricket', from: 3 }),
  L('S', [-.85, 2.52, 1.83], 'Deacon Amos', { talk: 'amos', from: 3, until: 8 }), L('S', [2.45, 2.95, 1.93], 'Mayor Crane', { talk: 'crane', from: 3, until: 8 }),
  L('P', [-1.85, -2.12, 1.98], 'Deacon Amos', { talk: 'amos', from: 8 }), L('P', [1.62, -2.25, 1.85], 'Mayor Crane', { talk: 'crane', from: 8 }),
  L('P', [.98, -.52, .3], 'Biscuit the cat', { from: 8, sfx: 'purr', say: 'He’s decided the doormat is his. I’m not going to argue.' }),
  L('P', [-2.45, -1.3, 1.0], 'Sit a while', { act: 'sunset', from: 8, until: 9 }),
];
