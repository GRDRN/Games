// Everything you would tune: heroes, weapons, arts, foes, stages, boons.
export const HEROES = {
  brannoc: { name: 'Brannoc', role: 'Knight', hp: 130, spd: 1, str: 1, shield: 1, jump: 1, types: ['sword', 'mace', 'axe'], start: 'sword', arts: ['rush', 'rally', 'judge'],
    blurb: 'Shield and sword. His guard stops anything from the front.', col: '#5b8cff' },
  orrik: { name: 'Orrik', role: 'Dwarf', hp: 145, spd: .88, str: 1.15, jump: .92, armor: 1, types: ['axe', 'mace'], start: 'greataxe', arts: ['quake', 'hurl', 'blood'],
    blurb: 'Two hands, one axe. Light blows never make him flinch.', col: '#ff9a4a' },
  sylwen: { name: 'Sylwen', role: 'Elf', hp: 100, spd: 1.12, str: .95, jump: 1.12, types: ['sword', 'dagger'], start: 'sword', arts: ['volley', 'storm', 'gale'],
    blurb: 'Quick blade, a bow for the arts, and a little lightning.', col: '#4fe0a0' },
  ansa: { name: 'Ansa', role: 'Cleric', hp: 120, spd: .95, str: .95, shield: 1, jump: .98, types: ['mace'], start: 'mace', arts: ['mend', 'sun', 'aegis'],
    blurb: 'Heals the party. Her mace shatters shields and bones.', col: '#ffe08a' },
  vesper: { name: 'Vesper', role: 'Rogue', hp: 95, spd: 1.2, str: .92, jump: 1.08, dbl: 1, crit: .16, back: 1.7, types: ['dagger', 'sword'], start: 'dagger', arts: ['fan', 'smoke', 'step'],
    blurb: 'Double jump, cruel from behind, and finds the most gold.', col: '#ff5a6e', luck: 1.3 },
  ismere: { name: 'Ismere', role: 'Sorceress', hp: 85, spd: 1, str: .82, jump: 1, types: ['staff', 'dagger'], start: 'staff', arts: ['fireball', 'frostring', 'thunder'],
    blurb: 'Fragile. Her arts end fights before that matters.', col: '#c08aff' },
};
// el: element. blunt breaks shields and bones, axes break shields.
export const WEAPONS = {
  sword: { n: 'Militia Sword', t: 'sword', dmg: 11, spd: 1, reach: 122, cost: 0 },
  axe: { n: 'Hand Axe', t: 'axe', dmg: 13, spd: .95, reach: 104, brk: 1, cost: 60 },
  mace: { n: 'Flanged Mace', t: 'mace', dmg: 12, spd: .96, reach: 102, blunt: 1, brk: 1, cost: 70 },
  dagger: { n: 'Twin Daggers', t: 'dagger', dmg: 8.2, spd: 1.32, reach: 92, cost: 60 },
  staff: { n: 'Hedge Staff', t: 'staff', dmg: 8, spd: 1, reach: 128, bolt: 'arcane', cost: 0 },
  greataxe: { n: 'Clan Greataxe', t: 'axe', dmg: 15, spd: .88, reach: 132, brk: 1, cost: 0 },
  flame: { n: 'Cinderbrand', t: 'sword', dmg: 13, spd: 1, reach: 122, el: 'fire', cost: 165 },
  frostsword: { n: 'Rimefang', t: 'sword', dmg: 13, spd: 1.04, reach: 122, el: 'frost', cost: 165 },
  venom: { n: 'Adderfangs', t: 'dagger', dmg: 9.5, spd: 1.36, reach: 92, el: 'venom', cost: 160 },
  hammer: { n: 'Stonebreaker', t: 'mace', dmg: 19, spd: .76, reach: 112, blunt: 1, brk: 1, cost: 180 },
  frostaxe: { n: 'Winterbite', t: 'axe', dmg: 18, spd: .86, reach: 132, el: 'frost', brk: 1, cost: 195 },
  firestaff: { n: 'Emberstaff', t: 'staff', dmg: 10, spd: 1, reach: 128, el: 'fire', bolt: 'fire', cost: 170 },
  icestaff: { n: 'Frostwillow', t: 'staff', dmg: 10, spd: 1.02, reach: 128, el: 'frost', bolt: 'frost', cost: 170 },
  great: { n: 'Gravewarden', t: 'sword', dmg: 20, spd: .74, reach: 156, brk: 1, cost: 200 },
  holy: { n: 'Dawnblade', t: 'sword', dmg: 15, spd: 1.04, reach: 124, el: 'holy', cost: 225 },
  holymace: { n: 'Sunhead', t: 'mace', dmg: 15, spd: .98, reach: 104, el: 'holy', blunt: 1, brk: 1, cost: 220 },
};
export const EL = { fire: { c: '#ff8a2a', n: 'Fire' }, frost: { c: '#8fe6ff', n: 'Frost' }, venom: { c: '#a8f05a', n: 'Venom' }, holy: { c: '#ffe9a0', n: 'Holy' }, storm: { c: '#a8c8ff', n: 'Storm' }, arcane: { c: '#d58bff', n: 'Arcane' } };
export const ARTS = {
  rush: { n: 'Shield Rush', d: 'Charge through the line', c: 4 }, rally: { n: 'Rallying Cry', d: 'Party hits harder, heals a little', c: 2 }, judge: { n: 'Judgement', d: 'Pillars of light march forward', c: 2 },
  quake: { n: 'Stonequake', d: 'Knock everyone near you down', c: 3 }, hurl: { n: 'Hurled Axe', d: 'Flies out and comes back', c: 4 }, blood: { n: 'Iron Blood', d: 'Shrug off blows and mend', c: 2 },
  volley: { n: 'Arrow Volley', d: 'Five arrows, full screen', c: 4 }, storm: { n: 'Storm Lash', d: 'Lightning jumps between foes', c: 3 }, gale: { n: 'Gale Step', d: 'Move and strike faster', c: 2 },
  mend: { n: 'Mend', d: 'Heal the whole party', c: 3 }, sun: { n: 'Sunburst', d: 'Holy ring, ruin for the dead', c: 3 }, aegis: { n: 'Aegis', d: 'A shell that takes the hits', c: 2 },
  fan: { n: 'Fan of Knives', d: 'Seven blades, wide spread', c: 4 }, smoke: { n: 'Smoke Veil', d: 'Unseen, and every hit is cruel', c: 2 }, step: { n: 'Shadow Step', d: 'Appear behind a foe and strike', c: 3 },
  fireball: { n: 'Fireball', d: 'Bursts and burns', c: 5 }, frostring: { n: 'Frost Ring', d: 'Freeze everything close', c: 3 }, thunder: { n: 'Thunderfall', d: 'A bolt for every foe in sight', c: 2 },
};
export const ITEMS = { potion: { n: 'Red Potion', d: 'Restore half your health', cost: 30 }, oil: { n: 'Oil Flask', d: 'Burning ground', cost: 20 }, ether: { n: 'Blue Ether', d: 'Refill every art', cost: 55 } };
export const FOES = {
  gob: { n: 'Goblin', hp: 44, dmg: 8, spd: 1.05, xp: 9, gold: 4, reach: 84, cool: 1500, w: 26, tall: 125, acts: ['a1', 'a2'] },
  gobbow: { n: 'Goblin Bowman', hp: 34, dmg: 9, spd: .95, xp: 10, gold: 5, reach: 70, cool: 2300, w: 26, tall: 120, ranged: 'arrow', acts: ['shoot'] },
  hound: { n: 'Barrow Hound', hp: 40, dmg: 10, spd: 2.0, xp: 10, gold: 2, reach: 150, cool: 1900, w: 40, tall: 90, acts: ['a1'], leap: 1 },
  skel: { n: 'Skeleton', hp: 58, dmg: 10, spd: .85, xp: 13, gold: 5, reach: 122, cool: 1500, w: 26, tall: 215, acts: ['a1', 'a2', 'a3'], undead: 1, bone: 1 },
  skelsh: { n: 'Barrow Guard', hp: 68, dmg: 12, spd: .8, xp: 17, gold: 7, reach: 122, cool: 1700, w: 28, tall: 215, acts: ['a1', 'a3'], undead: 1, bone: 1, shield: 1 },
  acolyte: { n: 'Toller', hp: 52, dmg: 12, spd: .8, xp: 16, gold: 9, reach: 80, cool: 2700, w: 28, tall: 215, ranged: 'toll', acts: ['cast'] },
  ogre: { n: 'Ogre', hp: 220, dmg: 20, spd: .7, xp: 42, gold: 24, reach: 168, cool: 1700, w: 56, tall: 300, acts: ['a1', 'a3'], poise: 46, big: 1 },
  bossogre: { art: 'ogre', n: 'Grubb the Toll-Taker', hp: 988, dmg: 20, spd: .85, xp: 90, gold: 70, reach: 172, cool: 1300, w: 58, tall: 310, acts: ['a1', 'a2', 'a3'], poise: 90, big: 1, boss: 1, say: 'Toll is one gold. Or one head.' },
  troll: { n: 'Old Mossback', hp: 1596, dmg: 22, spd: .9, xp: 150, gold: 110, reach: 205, cool: 1250, w: 64, tall: 350, acts: ['a1', 'a2', 'a3'], poise: 120, big: 1, boss: 1, regen: 9, weak: 'fire', say: 'Cut me. I grow back.' },
  caul: { n: 'Sir Caul the Unburied', hp: 1470, dmg: 23, spd: 1, xp: 150, gold: 110, reach: 205, cool: 1050, w: 40, tall: 310, acts: ['a1', 'a2', 'a3'], poise: 100, boss: 1, undead: 1, weak: 'holy', big: 1, summon: 'skel', say: 'The bell called. I rose. So will you.' },
  bellwright: { n: 'The Bellwright', hp: 1722, dmg: 24, spd: .85, xp: 170, gold: 130, reach: 200, cool: 1250, w: 48, tall: 330, acts: ['a1', 'a3', 'cast'], poise: 120, boss: 1, big: 1, summon: 'acolyte', say: 'One more toll, and she wakes.' },
};
// waves: x where the screen locks, then groups that enter one after another
export const STAGES = {
  road: { n: 'The Harrow Road', sub: 'Harrowmere burns', main: 'road_main', mid: ['road_mid', .45, 90], sky: 'road_sky', w: 4200, amb: 'ember', music: 'march',
    waves: [{ x: 700, g: [['gob', 'gob'], ['gob', 'gob', 'gob']] }, { x: 1450, g: [['gob', 'gobbow', 'gob'], ['hound', 'hound'], ['gob', 'gob', 'gobbow']] }, { x: 2350, g: [['gob', 'gob', 'gobbow'], ['hound', 'gob', 'hound'], ['gobbow', 'gob', 'gobbow']] }, { x: 3050, g: [['ogre', 'gob', 'gob'], ['gob', 'gobbow', 'gob']] }, { x: 3700, boss: 1, g: [['bossogre', 'gob', 'gobbow']] }],
    objs: [['barrel', 420, 540], ['barrel', 980, 560], ['crate', 1080, 530], ['chest', 1760, 540, 'w'], ['barrel', 2500, 550], ['crate', 2600, 530], ['chest', 3240, 545, 'g'], ['barrel', 3400, 560]],
    secret: { x: 2030, y: 505, hp: 5, tip: 'The well has a bell in it. Someone hung it there.' } },
  wood: { n: 'Thornwood', sub: 'Lights between the trees', main: 'wood_main', mid: ['wood_mid', .4, 0], sky: 'wood_sky', w: 4000, amb: 'fly', music: 'wood',
    waves: [{ x: 700, g: [['hound', 'hound'], ['gob', 'hound', 'gobbow'], ['gob', 'gob', 'acolyte']] }, { x: 1500, g: [['acolyte', 'gob', 'gob'], ['gobbow', 'gobbow', 'hound']] }, { x: 2450, g: [['ogre', 'hound'], ['acolyte', 'gob', 'gob', 'gobbow'], ['ogre', 'gobbow']] }, { x: 3000, g: [['hound', 'hound', 'hound'], ['ogre', 'acolyte']] }, { x: 3480, boss: 1, g: [['troll']] }],
    objs: [['crate', 420, 540], ['chest', 1240, 540, 'w'], ['barrel', 1700, 560], ['barrel', 2600, 540], ['crate', 2700, 560], ['chest', 3180, 540, 'g']],
    secret: { x: 2100, y: 505, hp: 5, tip: 'The shrine bell hums when you stand near it.' } },
  crypt: { n: 'The Drowned Crypt', sub: 'Where the first bell was buried', main: 'crypt_main', w: 4000, amb: 'dust', music: 'crypt',
    waves: [{ x: 700, g: [['skel', 'skel'], ['skel', 'skelsh'], ['skel', 'skel', 'acolyte']] }, { x: 1450, g: [['skelsh', 'skelsh'], ['acolyte', 'skel', 'skel']] }, { x: 2300, g: [['skel', 'skel', 'skel'], ['skelsh', 'acolyte', 'skelsh'], ['skel', 'skelsh', 'skel']] }, { x: 3050, g: [['skel', 'acolyte', 'skelsh'], ['skel', 'skelsh', 'skel', 'acolyte']] }, { x: 3480, boss: 1, g: [['caul']] }],
    objs: [['crate', 450, 540], ['barrel', 1050, 550], ['chest', 1660, 540, 'w'], ['barrel', 2100, 560], ['crate', 2520, 540], ['chest', 3250, 540, 'g']],
    secret: { x: 2800, y: 505, hp: 6, tip: 'One of the iron gates is only rust.' } },
  forge: { n: "The Wyrm's Throat", sub: 'A hundred bells, one sleeper', main: 'forge_main', back: '#2a0d12', w: 3400, amb: 'ember', music: 'forge',
    waves: [{ x: 650, g: [['acolyte', 'skel', 'skel'], ['skelsh', 'skelsh', 'acolyte']] }, { x: 1350, g: [['ogre', 'acolyte', 'gob', 'gob'], ['hound', 'hound', 'skelsh'], ['ogre', 'ogre']] }, { x: 2050, boss: 1, g: [['bellwright', 'acolyte']] }, { x: 2760, dragon: 1, g: [] }],
    objs: [['crate', 420, 540], ['barrel', 1000, 550], ['chest', 1600, 540, 'w'], ['barrel', 2300, 550], ['chest', 2420, 540, 'p'], ['barrel', 2500, 565]] },
  vault: { n: 'Hidden Vault', sub: 'It was here before the town', main: 'vault_main', w: 1700, amb: 'dust', music: 'camp', vault: 1, waves: [{ x: 640, g: [['skelsh', 'skelsh']] }], objs: [['chest', 480, 540, 'w'], ['chest', 900, 540, 'g'], ['shard', 1300, 590]] },
};
export const BOONS = [
  { id: 'edge', n: 'Keen Edge', d: '+14% damage' }, { id: 'ox', n: 'Oxblood', d: '+28 health' }, { id: 'hands', n: 'Swift Hands', d: 'Strike 10% faster' }, { id: 'reach', n: 'Long Reach', d: 'Hit from 14% further away' },
  { id: 'leech', n: 'Bloodprice', d: 'Heal 4 with each kill' }, { id: 'ember', n: 'Ember Oil', d: '1 hit in 5 sets foes alight' }, { id: 'well', n: 'Deep Well', d: '+1 use of every art' }, { id: 'hide', n: 'Thick Hide', d: 'Take 13% less damage' },
  { id: 'fleet', n: 'Fleet Foot', d: 'Move 10% faster' }, { id: 'gold', n: 'Magpie', d: '+40% gold' }, { id: 'wind', n: 'Second Wind', d: 'Rise once from death, each stage' }, { id: 'riposte', n: 'Riposte', d: 'A timed guard hits back hard' },
];
export const XP = [0, 90, 210, 370, 570, 820, 1120, 1480, 1900, 2400];
export const DIFF = [{ n: 'Tale', hp: .75, dmg: .6, d: 'Relaxed' }, { n: 'Adventure', hp: 1, dmg: 1, d: 'The way it was meant' }, { n: 'Legend', hp: 1.5, dmg: 1.85, d: 'No mercy' }];
export const STORY = {
  start: 'For ninety years the drowned bell of Harrowmere lay silent. Last night it rang. Something under the mountain rolled over in its sleep.',
  fork: 'Grubb is down, and the road splits. East, Thornwood swallowed the townsfolk who ran. North, the old crypt where the first bell was buried is standing open.',
  wood: 'Mossback falls and the wood goes quiet. The townsfolk come out from the roots, and an old woman points at the mountain. "She breathes when it tolls."',
  crypt: 'Caul lies down at last. Under his slab are the casting notes for a hundred bells, all of them hung in one place. The mountain.',
  end: 'Vharoth sinks back into the fire and the bells stop. Harrowmere will wake to ash, and to morning.',
  true: 'You set the shards together and strike them once. The note is small and clean. Vharoth lowers her head, closes her eyes, and the mountain goes still for good. No bell in Harrowmere will ever need to ring again.',
};
