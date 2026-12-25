// Everything that can be tuned: crew, tools, soldiers, missions, prices, words.
export const HEROES = {
  alpo: { name: 'Alpo', full: 'Al “Alpo” Pomeroy', role: 'Gulf Coast barber', col: '#e8463c', hp: 125, spd: 1.05, str: 1, start: 'razor', scalpK: .78, jump: 1, bio: 'Best barber in Biloxi. Ate a can of dog food on a bet once and has never lived it down.', perk: 'Scalps faster than anyone.', fury: 'Close Shave', furyD: 'Slashes through everyone on screen.' },
  badger: { name: 'The Badger', full: 'Moe Adler', role: 'Wisconsin gravedigger', col: '#f0c45a', hp: 170, spd: .9, str: 1.22, start: 'spade', armor: 1, jump: .94, bio: 'Six foot five, proudly Jewish, and here on personal business. Digs the holes first.', perk: 'Light hits don’t stop him.', fury: 'Grave Shift', furyD: 'One spade, one earthquake.' },
  stitches: { name: 'Stitches', full: 'Dr. Greta Stich', role: 'Army surgeon, switched sides', col: '#5cc8b8', hp: 105, spd: 1.1, str: .95, start: 'scalpels', heal: 1.7, jump: 1.05, bio: 'Walked out of a German field hospital with the good scalpels and a long list of names.', perk: 'Finishing a dazed foe heals her more.', fury: 'Emergency Surgery', furyD: 'A storm of scalpels, and she patches herself up.' },
  dinah: { name: 'Dinah Mite', full: 'Dinah Mite', role: 'French railway saboteur', col: '#6aa0ff', hp: 115, spd: 1.08, str: 1.02, start: 'wrench', bombs: 2, jump: 1.08, bio: 'Has derailed eleven trains. Would like it to be an even dozen.', perk: 'Carries extra dynamite. Bigger blasts.', fury: 'Big Finish', furyD: 'Dynamite for the whole room.' },
};
// kind: blades keep scalps clean, blunt tools pop heads. cut = chance a killing blow takes something off.
export const WEAPONS = {
  razor: { n: 'Straight razor', dmg: 11, spd: 1.18, reach: 90, kind: 'blade', cut: .30, cost: 12, d: 'Quick and tidy.' },
  scalpels: { n: 'Scalpels', dmg: 9.4, spd: 1.42, reach: 82, kind: 'blade', cut: .24, cost: 14, d: 'Fastest hands in the shop.' },
  wrench: { n: 'Track wrench', dmg: 15, spd: 1, reach: 104, kind: 'blunt', cut: .34, cost: 14, d: 'Pops heads. Ruins hair.' },
  spade: { n: 'Trench spade', dmg: 16.5, spd: .92, reach: 124, kind: 'blade', cut: .38, cost: 20, d: 'Long reach, clean necks.' },
  cleaver: { n: 'Wurst’s cleaver', dmg: 18.5, spd: 1.06, reach: 98, kind: 'blade', cut: .5, cost: 26, d: 'Takes off arms, heads and more.' },
  bat: { n: 'Ash bat', dmg: 20, spd: .98, reach: 126, kind: 'blunt', cut: .5, cost: 28, knock: 1.6, d: 'Sends them over the fence.' },
  saber: { n: 'Officer’s saber', dmg: 21, spd: 1.12, reach: 134, kind: 'blade', cut: .55, cost: 42, d: 'Fast, long and very sharp.' },
  axe: { n: 'Fire axe', dmg: 28, spd: .84, reach: 120, kind: 'blade', cut: .8, big: 1, cost: 48, d: 'Slow. Cuts people in half.' },
  saw: { n: 'Chainsaw', dmg: 31, spd: 1, reach: 132, kind: 'blade', cut: 1, big: 1, saw: 1, cost: 85, d: 'Nobody walks away in one piece.' },
};
export const GUNS = {
  pistol: { n: '.45 pistol', dmg: 20, rate: .32, ammo: 1, cost: 0, d: 'Always on your hip.', start: 1 },
  shotgun: { n: 'Pump shotgun', dmg: 17, pellets: 6, rate: .74, ammo: 2, cost: 36, d: 'Up close, heads vanish.' },
  tommy: { n: 'Tommy gun', dmg: 11, rate: .095, ammo: .5, auto: 1, cost: 58, d: 'Hold the button.' },
};
export const UPS = {
  edge: { n: 'Sharpen up', max: 5, cost: [8, 14, 22, 32, 44], d: 'Every hand weapon hits 14% harder.', ic: 'razor' },
  hide: { n: 'Leather apron', max: 4, cost: [10, 16, 26, 38], d: '+25 health and a full patch-up.', ic: 'medkit' },
  hands: { n: 'Quick hands', max: 3, cost: [8, 14, 22], d: 'Scalp 20% faster.', ic: 'scalp0' },
  daze: { n: 'Butcher’s eye', max: 3, cost: [12, 20, 30], d: 'More foes end up dazed, ready to finish.', ic: 'eye' },
  pouch: { n: 'Bandolier', max: 3, cost: [8, 14, 20], d: '+1 dynamite and +6 rounds, always refilled.', ic: 'tnt' },
  fury: { n: 'Hot lather', max: 3, cost: [12, 18, 28], d: 'Fury fills 25% faster.', ic: 'ammo' },
};
// ai: brawl walks in, shoot keeps its distance, spray and burn are the big slow ones
export const FOES = {
  grunt: { n: 'Grunt', hp: 44, dmg: 7, spd: .74, ai: 'brawl', reach: 96, w: 26, tall: 200, scalp: 1, hair: 'scalp1', masher: .16 },
  rifle: { n: 'Rifleman', hp: 38, dmg: 11, spd: .62, ai: 'shoot', reach: 128, w: 26, tall: 200, gap: 440, burst: 1, scalp: 1, hair: 'scalp0' },
  stormer: { n: 'Stormtrooper', hp: 60, dmg: 5, spd: .86, ai: 'shoot', reach: 92, w: 28, tall: 205, gap: 330, burst: 5, scalp: 2, hair: 'scalp0' },
  officer: { n: 'Officer', hp: 48, dmg: 10, spd: .8, ai: 'shoot', reach: 88, w: 25, tall: 212, gap: 480, burst: 2, scalp: 5, hair: 'scalp1', cap: 1, order: 1 },
  heavy: { n: 'Heavy gunner', hp: 150, dmg: 5, spd: .48, ai: 'spray', reach: 122, w: 42, tall: 220, gap: 400, burst: 14, poise: 60, scalp: 3, hair: 'scalp0', big: 1 },
  burner: { n: 'Burner', hp: 95, dmg: 9, spd: .56, ai: 'burn', reach: 230, w: 32, tall: 205, poise: 26, scalp: 3, hair: 'scalp0', tank: 1 },
  wurst: { n: 'Sergeant Wurst', hp: 560, dmg: 16, spd: .62, ai: 'boss', reach: 185, w: 58, tall: 275, poise: 150, scalp: 12, hair: 'scalp1', big: 1, boss: 1, song: 1 },
  burns: { n: 'Major Hans Burns', hp: 640, dmg: 12, spd: .6, ai: 'boss', reach: 150, w: 46, tall: 250, poise: 130, scalp: 14, hair: 'scalp0', big: 1, boss: 1 },
  glatz: { n: 'Colonel Baldur von Glatz', hp: 430, dmg: 13, spd: 1.12, ai: 'boss', reach: 150, w: 32, tall: 240, poise: 80, scalp: 8, hair: 'wig', boss: 1 },
  glatzb: { n: 'Colonel Baldur von Glatz, unwigged', hp: 480, dmg: 16, spd: 1.35, ai: 'boss', reach: 150, w: 32, tall: 235, poise: 90, scalp: 10, hair: 'scalp1', boss: 1 },
  hairless: { n: 'Adolf Hairless', hp: 380, dmg: 11, spd: 1.05, ai: 'boss', reach: 90, w: 27, tall: 195, poise: 60, scalp: 0, hair: 'dohair', boss: 1 },
  hulk: { n: 'Adolf Hairless, on vitamins', hp: 980, dmg: 19, spd: .86, ai: 'boss', reach: 170, w: 60, tall: 270, poise: 170, scalp: 40, hair: 'dohair', big: 1, boss: 1 },
};
export const DIFF = [{ n: 'Trim', hp: .82, dmg: .62, tok: 2 }, { n: 'Close shave', hp: 1, dmg: 1, tok: 3 }, { n: 'To the bone', hp: 1.22, dmg: 1.45, tok: 4 }];
const g = 'grunt', r = 'rifle', s = 'stormer', o = 'officer', h = 'heavy', b = 'burner';
export const STAGES = {
  village: { n: 'Saint-Moustache', sub: 'Occupied France, 1944', w: 3700, song: 'm_fight', air: 'ash', mid: 210, waves: [
    { x: 420, g: [[g, g], [g, g, g]] }, { x: 1080, g: [[g, r, g], [r, g, g]] }, { x: 1750, g: [[g, g, r, g], [o, g, g]] }, { x: 2450, g: [[s, g, g], [g, r, r, g], [o, g, g]] }, { x: 3150, boss: 1, g: [['wurst', g, g]] }],
    objs: [['crate', 760, 520], ['drum', 1300, 530], ['crate', 1530, 640], ['crate', 2140, 520], ['drum', 2240, 600], ['crate', 2900, 530], ['drum', 3420, 520]] },
  forest: { n: 'Camp Kaputt', sub: 'The Ardennes, under a foot of snow', w: 3700, song: 'm_fight', air: 'snow', mid: 110, waves: [
    { x: 420, g: [[g, g, r], [r, g, g]] }, { x: 1080, g: [[s, g, g], [s, s, g]] }, { x: 1750, g: [[b, g, g], [r, r, g, o]] }, { x: 2450, g: [[h, g, g], [s, s, r], [b, g, o]] }, { x: 3150, boss: 1, g: [['burns', g, g]] }],
    objs: [['drum', 700, 540], ['crate', 900, 520], ['drum', 1420, 620], ['crate', 1600, 520], ['drum', 2050, 530], ['drum', 2110, 560], ['crate', 2700, 640], ['crate', 3000, 520], ['drum', 3500, 530]] },
  train: { n: 'The Midnight Loot Express', sub: 'A train full of stolen paintings and one stolen hairpiece', w: 3700, song: 'm_fight', air: 'smoke', mid: 260, waves: [
    { x: 420, g: [[s, s, g], [r, g, g, g]] }, { x: 1080, g: [[h, g, g], [s, r, r, g]] }, { x: 1750, g: [[b, s, g, g], [o, s, s, r]] }, { x: 2450, g: [[h, b, g], [s, s, s, o], [r, r, g, g]] }, { x: 3150, boss: 1, g: [['glatz', s]] }],
    objs: [['crate', 640, 520], ['crate', 1000, 650], ['drum', 1360, 530], ['drum', 1960, 620], ['crate', 2200, 520], ['crate', 2640, 640], ['drum', 2720, 520], ['crate', 3460, 530]] },
  bunker: { n: 'The Bunker', sub: 'Berlin, forty feet down', w: 3300, song: 'm_fight', air: 'dust', waves: [
    { x: 380, g: [[s, s, g, g], [h, s, s]] }, { x: 980, g: [[b, r, r, g], [o, s, s, g]] }, { x: 1580, g: [[h, h, g], [b, s, s, r]] }, { x: 2150, g: [[o, o, s, s], [h, b, s, g]] }, { x: 2700, boss: 1, g: [['hairless', s, s]] }],
    objs: [['crate', 700, 520], ['drum', 860, 640], ['crate', 1300, 520], ['drum', 1480, 530], ['crate', 1900, 640], ['crate', 2400, 520], ['drum', 2480, 620], ['crate', 3100, 530]] },
};
export const ORDER = ['village', 'forest', 'train', 'bunker'];
export const STORY = {
  village: 'Nobody in Saint-Moustache has had a decent haircut since 1940. The garrison took the scissors, the clippers and the barber. Tonight a new shop opens. Four chairs, no appointments, and payment in hair.',
  forest: 'Sergeant Wurst’s kitchen is closed. His recipe book lists a supply camp in the Ardennes, run by a Major Hans Burns, who likes his enemies well done. Snow is falling. It will not stay white.',
  train: 'Burns has gone out. His orders point to a train loaded with stolen paintings, bound for Berlin under Colonel Baldur von Glatz, the best-groomed man in the Reich. Something about that hair isn’t right.',
  bunker: 'One wig richer, the crew follows the rails to their end. Forty feet under Berlin sits Adolf Hairless, with a comb, a mirror and a cupboard full of vitamins. He has asked not to be disturbed.',
  end: 'The war in Europe ended the way it should have: badly for them. The scalp of Adolf Hairless hangs in the window of a small shop in Biloxi, next to the price list. Shave, ten cents. Haircut, two bits. Nazis, on the house.',
};
export const LINES = { wurst: ['Sergeant Wurst', 'You haf come to ze wrong kitchen, little sausages!', 'wurst_in'], burns: ['Major Hans Burns', 'Ach! I love ze smell of barbers in ze morning!', 'burns_in'], glatz: ['Colonel Baldur von Glatz', 'Admire ze hair. It is one hundred percent real, ja?', 'glatz_in'], glatzb: ['Von Glatz, unwigged', 'Mein vig! You barbarian, zat vas imported!', 'glatz_mid'], hairless: ['Adolf Hairless', 'Achtung! Zere is a barber in mein bunker!', 'hairless_in'], hulk: ['Hairless, on vitamins', 'Mein vitamins! Now you vill see ze master race... car!', 'hairless_mid'] };
