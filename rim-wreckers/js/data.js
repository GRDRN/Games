// Players, teams, arenas and every balance number.
// body: parts-sheet pixels. neck/shoulder/hip points are fractions of the torso picture, pivots are fractions of each head picture.
export const CH = {
  gumbo: { name: 'Gumbo', kind: 'Swamp gator', ht: 9.4, w: 2.4, st: { spd: 5, three: 4, dunk: 9, def: 7, pow: 8 }, gag: 'reach', gagName: 'Tongue Lasso', col: '#7fb43c', arm: 118, aw: 44, leg: 74, lw: 46, ts: 1, hs: .92, ss: .46, hd: .5, neck: [.52, .07], head: [.33, .9], shN: [.2, .27], shF: [.86, .24], hpN: [.27, .9], hpF: [.72, .9], tail: [.12, .72, .97, .5, .8], strip: '#ef7f8d' },
  skeeter: { name: 'Skeeter', kind: 'Mosquito', ht: 8, w: 1.7, st: { spd: 10, three: 7, dunk: 6, def: 6, pow: 2 }, gag: 'rocket', gagName: 'Skeeter Blaster', col: '#7389a3', arm: 120, aw: 22, leg: 96, lw: 24, ts: .78, hs: .92, ss: .42, hd: .44, neck: [.52, .06], head: [.2, .93], shN: [.27, .2], shF: [.76, .2], hpN: [.25, .92], hpF: [.72, .9], tail: [.3, .3, .97, .93, .8] },
  sirloin: { name: 'Sir Loin', kind: 'Prime bull', ht: 9.6, w: 2.5, st: { spd: 6, three: 3, dunk: 10, def: 6, pow: 9 }, gag: 'stampede', gagName: 'Stampede', col: '#8c4a24', arm: 118, aw: 46, leg: 78, lw: 40, ts: 1.05, hs: .86, ss: .46, hd: .52, neck: [.56, .1], head: [.4, .88], shN: [.09, .24], shF: [.93, .2], hpN: [.36, .95], hpF: [.68, .95], tail: [.3, .8, .62, .97, .55] },
  eggatha: { name: 'Eggatha', kind: 'Granny hen', ht: 7.7, w: 2.1, st: { spd: 7, three: 10, dunk: 5, def: 7, pow: 5 }, gag: 'drop', gagName: 'Egg Bomb', col: '#f3efe6', arm: 104, aw: 34, leg: 66, lw: 22, legCol: '#f0a02c', ts: .86, hs: .84, ss: .42, hd: .46, neck: [.56, .08], head: [.45, .92], shN: [.3, .3], shF: [.86, .28], hpN: [.3, .93], hpF: [.7, .93] },
  slice: { name: 'Slice', kind: 'Pepperoni pizza', ht: 8.2, w: 1.9, food: 1, st: { spd: 9, three: 9, dunk: 6, def: 6, pow: 5 }, gag: 'reach', gagName: 'Cheese Stretch', col: '#f3b23a', arm: 122, aw: 24, leg: 86, lw: 26, ts: .62, hs: 1.02, ss: .42, hd: .44, neck: [.5, .28], head: [.5, .9], shN: [.28, .56], shF: [.76, .5], hpN: [.27, .85], hpF: [.72, .85], strip: '#ffc845' },
  dill: { name: 'Big Dill', kind: 'Sour pickle', ht: 9.2, w: 1.8, food: 1, st: { spd: 7, three: 7, dunk: 8, def: 9, pow: 7 }, gag: 'drop', gagName: 'Anvil Express', col: '#3f8a2a', arm: 122, aw: 26, leg: 80, lw: 28, ts: .64, hs: 1.08, ss: .4, hd: .44, neck: [.5, .3], head: [.5, .97], shN: [.2, .62], shF: [.92, .6], hpN: [.27, .85], hpF: [.72, .85] },
  jawsh: { name: 'Jawsh', kind: 'Great white', ht: 9.2, w: 2.2, st: { spd: 6, three: 5, dunk: 8, def: 7, pow: 8 }, gag: 'stampede', gagName: 'Feeding Frenzy', col: '#53658c', arm: 118, aw: 40, leg: 80, lw: 38, ts: .96, hs: .84, ss: .44, hd: .48, neck: [.56, .1], head: [.36, .92], shN: [.1, .26], shF: [.93, .2], hpN: [.34, .94], hpF: [.68, .94], tail: [.24, .74, .98, .45, .75] },
  puff: { name: 'Puff', kind: 'Pufferfish', ht: 6.9, w: 2.1, food: 1, st: { spd: 8, three: 9, dunk: 4, def: 6, pow: 3 }, gag: 'giant', gagName: 'Big Puff', col: '#f7c22c', arm: 100, aw: 24, leg: 72, lw: 26, ts: .5, hs: .84, ss: .38, hd: .42, neck: [.5, .25], head: [.52, .93], shN: [.24, .7], shF: [.86, .72], hpN: [.27, .85], hpF: [.72, .85] },
  bonesy: { name: 'Bonesy', kind: 'Skeleton', ht: 9.2, w: 1.7, st: { spd: 9, three: 9, dunk: 7, def: 7, pow: 4 }, gag: 'reach', gagName: 'Long Arm Bones', col: '#ece2c4', arm: 132, aw: 22, leg: 100, lw: 24, ts: .88, hs: .8, ss: .44, hd: .46, neck: [.4, .06], head: [.55, .95], shN: [.18, .17], shF: [.74, .14], hpN: [.24, .93], hpF: [.68, .92], strip: '#f4ecd2' },
  toot: { name: 'Toot', kind: 'Know-it-all mummy', ht: 7.8, w: 2.2, st: { spd: 7, three: 8, dunk: 6, def: 8, pow: 7 }, gag: 'reach', gagName: 'Wrap Snap', col: '#cdb386', arm: 106, aw: 38, leg: 66, lw: 38, ts: .92, hs: .82, ss: .42, hd: .44, neck: [.57, .08], head: [.6, .93], shN: [.16, .22], shF: [.9, .2], hpN: [.3, .93], hpF: [.74, .93], tail: [.1, .45, .98, .75, .6], strip: '#d9c298' },
  dumptruck: { name: 'Dumptruck', kind: 'Garbage robot', ht: 10.4, w: 2.8, st: { spd: 4, three: 3, dunk: 8, def: 7, pow: 10 }, gag: 'giant', gagName: 'Heavy Load', col: '#85828a', arm: 122, aw: 46, leg: 76, lw: 48, ts: 1.08, hs: .86, ss: .48, hd: .54, neck: [.54, .08], head: [.6, .84], shN: [.09, .24], shF: [.94, .22], hpN: [.27, .92], hpF: [.76, .92] },
  sparkplug: { name: 'Sparkplug', kind: 'Mad toaster', ht: 7.4, w: 1.8, st: { spd: 9, three: 8, dunk: 7, def: 6, pow: 5 }, gag: 'rocket', gagName: 'Jet Toast', col: '#c67a30', arm: 110, aw: 26, leg: 78, lw: 28, ts: .84, hs: .86, ss: .42, hd: .46, neck: [.52, .06], head: [.55, .95], shN: [.14, .24], shF: [.88, .22], hpN: [.25, .92], hpF: [.76, .92] },
};
export const TEAMS = [
  { id: 'bayou', name: 'Bayou Bigmouths', short: 'BAYOU', a: '#6a2fb0', b: '#f6b52c', p: ['gumbo', 'skeeter'], bg: 'bayou' },
  { id: 'barn', name: 'Barnyard Brawlers', short: 'BARN', a: '#cf2a2a', b: '#f7e8cc', p: ['sirloin', 'eggatha'], bg: 'barn' },
  { id: 'diner', name: 'Midnight Snacks', short: 'SNACKS', a: '#12a5ae', b: '#ff3f8e', p: ['slice', 'dill'], bg: 'diner' },
  { id: 'deep', name: 'Deep Enders', short: 'DEEP', a: '#ff7a1a', b: '#1d2d5c', p: ['jawsh', 'puff'], bg: 'deep' },
  { id: 'grave', name: 'Graveyard Shift', short: 'GRAVE', a: '#26262e', b: '#8fe01f', p: ['bonesy', 'toot'], bg: 'grave' },
  { id: 'junk', name: 'Scrap Metal', short: 'SCRAP', a: '#3b3841', b: '#f0208c', p: ['dumptruck', 'sparkplug'], bg: 'junk', boss: 1 },
];
// wall = where the courtside wall starts and ends in each backdrop (fraction of its height); floor colours; trim
export const ARENA = {
  bayou: { name: 'Bayou Bowl', wall: [.725, .935], crowd: .38, wood: ['#b9783c', '#a86a33', '#c58647'], key: '#6a2fb0', line: '#ffe9b0', apron: '#3d1d6b', light: '#ffcf8a' },
  barn: { name: 'The Big Barn', wall: [.75, .97], crowd: .33, wood: ['#d39a55', '#c48b48', '#dda763'], key: '#b32424', line: '#fff3dc', apron: '#7a1717', light: '#ffd58a' },
  diner: { name: 'The Greasy Spoon', wall: [.745, .935], crowd: .42, wood: ['#e4c48e', '#d9b67d', '#ecd09f'], key: '#e2327c', line: '#ffffff', apron: '#0d6f78', light: '#ff9fd0' },
  deep: { name: 'Sunken Gardens', wall: [.755, .95], crowd: .4, wood: ['#8fa9a6', '#81a09f', '#9cb7b2'], key: '#ff7a1a', line: '#f4fbff', apron: '#15316b', light: '#8fe0ff' },
  grave: { name: 'Boo Garden', wall: [.755, .96], crowd: .42, wood: ['#7d7a86', '#72707c', '#898592'], key: '#33333f', line: '#b8ff4a', apron: '#1b2a1c', light: '#c8ff8a' },
  junk: { name: 'The Crusher', wall: [.775, .97], crowd: .36, wood: ['#6d6873', '#625d69', '#77717d'], key: '#f0208c', line: '#ffd9ec', apron: '#2a2530', light: '#ff8ac6' },
};
export const GAGS = {
  reach: 'With the ball: a stretchy dunk from anywhere past half court. Without it: snatches the ball from across the floor.',
  rocket: 'With the ball: blasts off and dunks. Without it: rockets into whoever has the ball.',
  stampede: 'Charges at double speed and flattens everybody in the way.',
  giant: 'Grows huge for a few seconds. Big dunks, big blocks, big shoves.',
  drop: 'Something very heavy falls on both opponents.',
};
// aim = help on a person's own shots, pick = chance that a defender in the lane takes a person's pass
export const DIFF = [
  { name: 'Rookie', acc: -.2, spd: .82, react: .65, steal: .2, shove: .16, block: .22, turbo: .3, aim: .2, pick: .03 },
  { name: 'Pro', acc: -.06, spd: .93, react: .38, steal: .52, shove: .5, block: .52, turbo: .62, aim: .08, pick: .1 },
  { name: 'Legend', acc: .03, spd: 1, react: .2, steal: .95, shove: .95, block: .92, turbo: .95, aim: 0, pick: .2 },
];
// your computer teammate plays the same at every difficulty
export const MATE = { react: .28, steal: .8, shove: .8, block: .8, turbo: .8 };
