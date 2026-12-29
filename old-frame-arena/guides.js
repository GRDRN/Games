// The words on each deck's page. A matchup is written once and shown on both decks' pages, so the two always agree.
(function (root) {
  const PM = root.PM;
  // Where a statement comes from. Anything without a source is Claude's own reading of our two lists.
  PM.SOURCES = {
    control: ['The best control decks in Premodern (Ultimate Guard)', 'https://ultimateguard.com/en/blog/the-best-control-decks-in-premodern'],
    combo: ['The best combo decks in Premodern (Ultimate Guard)', 'https://ultimateguard.com/en/blog/the-best-combo-decks-in-premodern'],
    events: ['Preparing for Big Premodern Events in 2025 (MTG Banding)', 'https://mtgbanding.substack.com/p/preparing-for-big-premodern-events'],
    draftsim: ["Draftsim's Premodern deck list (Draftsim)", 'https://draftsim.com/mtg-premodern-decks/'],
    archetypes: ['Deck Archetypes and Strategies, Old School (Orkerhulen)', 'https://www.orkerhulen.dk/onewebmedia/Deck%20Archetypes%20and%20Strategies.pdf'],
    clock: ['In Praise of Underworld Dreams (Brothers of Fire)', 'https://brothersoffirelondon.blogspot.com/2018/01/in-praise-of-part-4-underworld-dreams.html'],
    oldlist: ["Draftsim's Old School guide (Draftsim)", 'https://draftsim.com/old-school-mtg/'],
    ice: ['Old School in the Time of Ice (Music City Old School)', 'https://musiccityos.com/articles/old-school-in-the-time-of-ice-alpha-through-alliances/'],
    ball: ["2022 Bootlegger's Ball report (Music City Old School)", 'https://musiccityos.com/articles/tournament-report-middle-school-meltdown-1st-and-2022-bootleggers-ball-1st/'],
    lg50: ['Your Complete Guide to Legacy, January 2010 (Star City Games)', 'https://articles.starcitygames.com/articles/so-many-insane-plays-your-complete-guide-to-legacy-the-50-decks-of-legacy/'],
    lgzoo: ['Zoo versus Counterbalance, July 2010 (Star City Games)', 'https://articles.starcitygames.com/articles/ideas-unbound-legacy-zoo-versus-counterbalance/'],
    lgtes: ['Legacy Storm, September 2010 (Star City Games)', 'https://articles.starcitygames.com/articles/the-long-winding-road-legacy-storm-dont-call-it-a-comeback/'],
    lglands: ['Lands primer, March 2011 (Star City Games)', 'https://articles.starcitygames.com/articles/enlightened-tutor-lands-a-complete-primer/'],
    lgmay: ['As Legacy Turns, May 2010 (Star City Games)', 'https://articles.starcitygames.com/articles/the-long-winding-road-as-legacy-turns/'],
    nfbrawl: ['Fall Brawl 2.5 report (Lords of the Pit)', 'https://lordsofthepit.com/2020/11/07/the-brawlening/'],
    nfxmas: ['A Bootleggers Christmas report (Music City Old School)', 'https://musiccityoldschoolmtg.wordpress.com/2018/12/04/a-bootleggers-christmas-0s95-tournament-report/'],
    nffall: ['The Fall Brawl report, 2018 (Lords of the Pit)', 'https://lordsofthepit.com/2018/10/23/step-into-1995-the-fall-brawl-report/'],
    moqs: ['Beating the Pro Tour Fate Reforged Modern Metagame, 2015 (Quiet Speculation)', 'https://www.quietspeculation.com/2015/02/insider-beating-the-pro-tour-fate-reforged-modern-metagame/'],
    mojund: ['The Jund Primer, 2015 (Star City Games)', 'https://articles.starcitygames.com/2015/06/04/the-jund-primer/'], moburn: ['The Modern Burn Primer, Part 2 (Star City Games)', 'https://articles.starcitygames.com/articles/the-modern-burn-primer-part-2/'],
    moscape: ['A Primer on RUG Scapeshift, 2015 (TappedOut)', 'https://tappedout.net/mtg-articles/2015/apr/1/primer-rug-scapeshift'], moinf: ['The Pro Tour Infect Primer, 2015 (Star City Games)', 'https://articles.starcitygames.com/articles/the-pro-tour-infect-primer/'],
    modelver: ['The Rise of Grixis Delver (Modern Nexus)', 'https://modernnexus.com/the-rise-of-grixis-delver-history-and-matchup-analysis/'], modelvsb: ['Grixis Delver Sideboard Guide (Modern Nexus)', 'https://modernnexus.com/grixis-delver-sideboard-guide/'],
    mococo: ['The Complete Guide to Abzan Company, 2016 (Star City Games)', 'https://articles.starcitygames.com/articles/the-complete-guide-to-abzan-company/'], moaggro: ['The Shifting Face of Modern Aggro, 2016 (Star City Games)', 'https://articles.starcitygames.com/articles/the-shifting-face-of-modern-aggro/'],
    mojesk: ['Jeskai Will Never Die, 2015 (Star City Games)', 'https://articles.starcitygames.com/articles/jeskai-will-never-die/'], motron: ['Beating RG Tron, 2016 (Face to Face Games)', 'https://magic.facetofacegames.com/beating-rg-tron/'], motronsb: ['Building a Sideboard: RG Tron, 2016 (Face to Face Games)', 'https://magic.facetofacegames.com/building-sideboard-rg-tron/'],
    moaff: ['Affinity Matchup Encyclopedia, 2014 (Star City Games)', 'https://articles.starcitygames.com/articles/affinity-matchup-encyclopedia/'], moenemy: ['Know Your Enemy: Defeating Each Modern Deck, 2015 (Star City Games)', 'https://articles.starcitygames.com/articles/know-your-enemy-defeating-each-modern-deck/'],
    pfmc: ['Mythic Championship London by the Numbers, 2019 (Star City Games)', 'https://articles.starcitygames.com/articles/mythic-championship-london-by-the-numbers/'], pfspirits: ['The Complete Guide to Bant Spirits, 2018 (Star City Games)', 'https://articles.starcitygames.com/articles/the-complete-guide-to-bant-spirits/'],
    pfscales: ['Hardened Scales Affinity: A Primer and Evaluation (Star City Games)', 'https://articles.starcitygames.com/articles/hardened-scales-affinity-a-primer-and-evaluation/'], pfphx: ['The Izzet Phoenix Sideboard Guide (Star City Games)', 'https://articles.starcitygames.com/articles/the-izzet-phoenix-sideboard-guide/'],
    pfpod: ['Melira Pod Primer, 2012 (Star City Games)', 'https://articles.starcitygames.com/articles/melira-pod-primer/'], pfpod14: ['Melira Pod in Valencia and Richmond, 2014 (Star City Games)', 'https://articles.starcitygames.com/articles/melira-pod-in-valencia-richmond/'],
    pfshadow: ["An Updated Guide to Death's Shadow (Star City Games)", 'https://articles.starcitygames.com/articles/an-updated-guide-to-deaths-shadow/'], pfhumans: ['Humans primer with sideboard discussion (TappedOut)', 'https://tappedout.net/mtg-decks/humans-primer-with-sideboard-discussion'],
    pftop: ["The Guide to Modern's Top Matchups, 2018 (Star City Games)", 'https://articles.starcitygames.com/articles/the-guide-to-moderns-top-matchups/'], pftitan: ['Titan Shift by Thien Nguyen, 2016 (Face to Face Games)', 'https://magic.facetofacegames.com/?p=33053'], pftitan17: ['The Cards That Can Beat TitanShift, 2017 (Star City Games)', 'https://articles.starcitygames.com/articles/the-cards-that-can-beat-titanshift/'],
    pfburn: ['A Detailed Guide to Playing Modern Burn, 2018 (Star City Games)', 'https://articles.starcitygames.com/articles/a-detailed-guide-to-playing-modern-burn/'], pfdredge: ['Playing and Sideboarding with Modern Dredge, 2019 (Star City Games)', 'https://articles.starcitygames.com/articles/playing-and-sideboarding-with-modern-dredge/'],
    vt26: ['Old Frame Vintage World Championship 2026 (MTG Old Frame)', 'https://mtgoldframe.com/old-frame-vintage-world-championship-2026/'],
    vt24: ['2024 Old Frame Vintage World Championship (MTG Old Frame)', 'https://mtgoldframe.com/2024ofvworlds/'],
    vt23: ['Old Frame 2023 World Championship (MTG Old Frame)', 'https://mtgoldframe.com/old-frame-2023-world-championship/'],
    vtstorm: ['The Perfect Storm strategy guide (MTG Old Frame)', 'https://mtgoldframe.com/the-perfect-storm-strategy-guide/'],
    vtstax: ['Stax (MTG Old Frame)', 'https://mtgoldframe.com/stax/'], vtstifle: ['Stiflenought (MTG Old Frame)', 'https://mtgoldframe.com/stiflenought/'], vtfish: ['Fish (MTG Old Frame)', 'https://mtgoldframe.com/fish/'], vttnt: ["Tools and Tubbies (MTG Old Frame)", 'https://mtgoldframe.com/tnt/'],
    vtsligh: ['Sligh (MTG Old Frame)', 'https://mtgoldframe.com/sligh/'], vtgob: ['Goblins (MTG Old Frame)', 'https://mtgoldframe.com/goblins/'], vtmad: ['Madness (MTG Old Frame)', 'https://mtgoldframe.com/madness/'],
    msprimer: ['Middle School deck primer (Stones)', 'https://www.stonesmtg.com/article/ms-primer-webb/'],
    weenie: ['White Weenie primer (Google Doc)', 'https://docs.google.com/document/d/e/2PACX-1vSNVwxCSMrs4F9901dKvLJj2c9Peyn2NKG5cnakR3riAWYdp-anBXvAcaIeurfSt684OAg7oYcl4R-e/pub'],
    ...Object.fromEntries(Object.entries({
      stifle: ['Mono Blue Stiflenought', '1-premodern-mono-blue-stiflenought-deck-tech-e-guia-de-sideboard'], burn: ['Mono Red Sligh', 'premodern-mono-red-sligh-deck-tech-sideboard-guide'], gob: ['Gruul Goblins', 'premodern-gruul-goblins-deck-tech-sideboard-guide'],
      black: ['Mono Black Midrange', 'premodern-mono-black-midrange-deck-tech-sideboard-guide'], rack: ['Pit Rack', 'premodern-pit-rack-deck-tech-sideboard-guide'], geddon: ['Selesnya Terrageddon', 'premodern-selesnya-terragedon-deck-tech-sideboard-guide'],
      mad: ['Selesnya Madness', 'premodern-selesnya-madness-deck-tech-sideboard-guide'], recsur: ['Golgari Recsur', 'premodern-golgari-recsur-deck-tech-and-sideboard-guide'], rock: ['The Rock', 'premodern-the-rock-deck-tech-sideboard-guide'], gruul: ['Gruul Midrange', 'premodern-gruul-midrange-deck-tech-sideboard-guide'],
      tog: ['Dimir Psychatog', 'premodern-dimir-psychatog-2026-deck-tech-sideboard-guide'], ponza: ['Mono Red Ponza', 'premodern-mono-red-ponza-deck-tech-sideboard-guide'], rean: ['Mono Black Reanimator', 'premodern-mono-black-reanimator-deck-tech-sideboard-guide'], esper: ['Esper Tempo', 'premodern-esper-tempo-deck-tech-sideboard-guide'], jeskai: ['The Solution, Jeskai Tempo', 'premodern-the-solution-jeskai-tempo-deck-tech-sideboard-guide'],
    }).map(([k, [t, u]]) => [k, [`${t} guide (Cards Realm)`, `https://mtg.cardsrealm.com/en-us/articles/${u}`]])),
  };

  // better deck > worse deck | sources | why.   A = sign: close, or writers disagree.
  const M = `
sligh > stiflenought | burn draftsim | Overload answers Phyrexian Dreadnought for one mana, and Goblin Vandal is already in the main deck. Cheap burn also punishes a slow draw from the blue deck.
landstill > stiflenought | stifle | Swords to Plowshares, Disenchant and a full set of counterspells make one Dreadnought hard to protect. The blue deck does better as a slow deck here, bluffing the combo.
enchantress > stiflenought | stifle | Wild Growth and Serra's Sanctum outrun Daze, and Swords to Plowshares and Seal of Cleansing both remove Dreadnought. The blue deck has to win fast.
psychatog > stiflenought | stifle | Duress, Smother, Diabolic Edict and as many counterspells as the other side. Every way of forcing Dreadnought through is risky.
elves = stiflenought | events | Elves is said to have real game here, no more than that. A flood of cheap creatures is hard to counter one for one, and Survival of the Fittest finds an answer to Dreadnought. Powder Keg is the card to respect.
whiteweenie > stiflenought | weenie | The white deck is the beatdown with Swords to Plowshares and five main deck answers to an artifact. It loses to a fast Dreadnought backed by Daze.
rock > stiflenought | rock | Smother, the Edicts, Pernicious Deed and Duress all deal with a single large artifact creature.
rgaggro = stiflenought | stifle gruul | Close. Naturalize is in the main deck and Pyroblast comes in, while Mongrels and burn keep up the pressure. One Dreadnought may not be enough.
stiflenought > bluestorm | | Stifle can stop the storm copies, and the rest of the deck is counterspells with a two turn clock behind them.
stiflenought > breakfast | combo | Counterspells are this combo deck's weak spot, and Stifle can also stop Hermit Druid's ability.
stiflenought > madness | mad | If Dreadnought sticks it is the faster clock, and the green deck has few clean answers before sideboarding.
stiflenought > illgotten | combo | The graveyard combo needs several spells to resolve in a row, into Counterspell, Foil, Daze and Stifle.
stiflenought > survival | | Survival of the Fittest and Opposition can be countered, and a 12/12 does not wait for the lock to come together.
stiflenought > tinkerfling | | Counterspells stop Tinker, Fling and the Devourer, and Defense Grid is the only card that clears the way.
stiflenought > angryghoul | | Both decks play Stifle and Dreadnought, but only the blue one has a full wall of counterspells.
landstill > goblins | control | Wrath of God, Humility and Decree of Justice go over the top of a deck full of small creatures, as long as Goblin Lackey does not connect early.
landstill > rock | control | Slow, grinding creature decks are what this deck is built to beat. Counter the few cards that matter and win with Decree of Justice.
landstill > bwcontrol | control | Counterspells and Standstill win the long game against a deck with no way to stop them.
landstill = sligh | control burn | Writers disagree. The Landstill side calls burn a bad matchup, and the Sligh side calls Landstill difficult because Mana Leak and Swords to Plowshares are so efficient. Playing first and early pressure decide it.
landstill = replenish | combo events | Writers disagree. Replenish has more must-counter spells than most control decks can stop, yet blue white control is also named as one of the decks with real tools against it.
bluestorm > landstill | control | Combo decks that win in one turn are named as a weak spot for Landstill, whose slow cards do nothing while the other side sets up.
illgotten > landstill | control | Same story as Mono Blue Storm: removal and Wrath of God are dead cards, so only the counterspells matter.
whiteweenie > landstill | weenie | Land a few threats, keep Wrath of God and Humility off the table with Rishadan Port, and never overcommit.
madness > landstill | mad | Basking Rootwalla and Arrogant Wurm arrive around counterspells, so the green deck stays the beatdown.
stasis > landstill | control | Black Vise under a Stasis lock is excellent against slow decks that keep a full hand.
terrageddon > landstill | | Resolving Armageddon with a Terravore or Mongrel on the table usually ends it, and Treetop Village dodges Wrath of God.
sligh > breakfast | combo | Burn kills Birds of Paradise and Hermit Druid, and the painful lands do some of the work.
sligh > illgotten | combo | A fast clock is one of the best ways to beat this combo deck, which does very little in the first turns.
sligh > solution | control | Very aggressive decks are the weakness here. The lands hurt, and three and four mana spells are slow against burn.
sligh > psychatog | burn | Winnable for red as long as the game stays short. Permanent creatures on the table matter more than any one burn spell.
sligh > oath | burn | Cheap spells work under Sphere of Resistance, and Overload hits both the Sphere and Mox Diamond.
sligh > elves | events | Red decks are a known problem for Elves. Every bolt kills something important.
sligh > survival | | Birds, elves and Walls die to burn before Opposition can turn them into a lock.
sligh > angryghoul | burn | A race. Kill Hermit Druid on sight and keep burn for the player, because creature fights go badly.
sligh > welder | | Goblin Welder dies to anything, Goblin Vandal is in the main deck, and Ancient Tomb deals damage for free.
sligh = replenish | combo burn | A race. Win before the combo is ready. Pyroblast buys a turn, while Swords to Plowshares and Hydroblast buy one back.
aluren > sligh | combo | Soul Warden with Cavern Harpy can gain any amount of life, and cheap blockers hold on until then.
rock > sligh | rock | Ravenous Baloth, Blastoderm and cheap removal hold burn off well. Sulfuric Vortex is the card to fear.
enchantress > sligh | | Solitary Confinement stops all damage, and there are few creatures for burn to kill. Red has to win before it lands.
whiteweenie > sligh | weenie | Silver Knight and Soltari Priest have protection from red, and Exalted Angel gains the life back. The burn deck still has enough reach to steal games.
bwcontrol > sligh | | Exalted Angel, Swords to Plowshares and a lot of removal, with Gerrard's Verdict sometimes gaining life. The early turns are the danger.
goblins > whiteweenie | weenie | Survive Goblin Lackey first. Goblin Ringleader and Siege-Gang Commander then win any long fight between small creatures.
goblins > illgotten | combo | Fast creature decks do not give this combo the time it needs.
goblins > madness | mad | The goblin clock is faster, and Goblin Sharpshooter picks off the small creatures.
goblins > solution | control | Very aggressive creature decks are the bad matchup. Matron and Ringleader keep refilling after each piece of removal.
goblins > blackaggro | black | Going wide is a problem for one-for-one discard decks in the first game. It gets much closer after sideboarding.
goblins > blackcontrol | rack | The Rack is slow against a deck that empties its own hand on purpose. Engineered Plague is the card that changes the matchup.
aluren > goblins | combo | Man-o'-War and other cheap bodies slow the attack down, and three Naturalize are the only main deck answers to Aluren itself.
rock > goblins | rock | Pernicious Deed clears the whole team, and Engineered Plague comes in on top of that.
reanimator > goblins | rean | Phantom Nishoba is close to unbeatable for a red creature deck, and it can arrive on turn two.
gamekeeper > goblins | | Pernicious Deed and cheap removal stop the rush, and Phantom Nishoba finishes the game with life to spare.
replenish > enchantress | events | Enchantress wants to dodge this one. Both decks do little to each other early, and Replenish is a turn or two faster.
aluren > enchantress | combo | The green white deck has few ways to interrupt a creature combo.
psychatog > enchantress | draftsim | Counterspells and Duress stop the engine cards, and Psychatog only needs one or two attacks.
madness > enchantress | mad | Stay the aggressor and do not play for value. Survival of the Fittest keeps the pressure coming.
enchantress > blackaggro | draftsim | Black has almost no way to remove an enchantment once it is on the table, so every one that lands stays.
enchantress > blackcontrol | draftsim | Drawing a card for each enchantment beats one-for-one discard, and black cannot remove what resolves.
illgotten > enchantress | | A combo deck gets plenty of time against a deck whose only main deck disruption is a single Abeyance.
angryghoul > enchantress | | Swords to Plowshares on Hermit Druid is the main thing to fear. Otherwise the combo is several turns faster.
tinkerfling > enchantress | | The combo sacrifices its own creature, so Swords to Plowshares is not a safe answer, and it is much faster.
blackaggro > breakfast | combo | Named as one of this combo deck's worst matchups: discard, a fast clock and Withered Wretch on the graveyard.
blackaggro > aluren | combo | Discard takes Aluren itself. Cabal Therapy naming it is the best play in the matchup.
blackaggro > illgotten | combo | Duress and Withered Wretch are the exact two cards this combo deck does not want to see.
blackaggro > madness | mad | The creatures trade evenly and black draws more cards in the long game.
blackaggro > grow | | Edicts are at their best against a deck with only six creatures, and discard strips the protection first.
blackaggro > angryghoul | | Duress, Cabal Therapy, Diabolic Edict and Withered Wretch attack every part of the combo.
blackaggro > tinkerfling | | Discard takes Tinker or the sacrifice outlet, and the artifact deck has no way to rebuild its hand.
replenish > blackaggro | events | Any copy of Replenish drawn off the top wins the game, which makes discard unreliable.
bwcontrol > blackaggro | | Exalted Angel, Eternal Dragon and Skeletal Scrying win the long game, and Swords to Plowshares handles Hypnotic Specter.
survival > terrageddon | events | Terrageddon beats a lot of fair decks, but struggles with Survival. Mana creatures shrug off Armageddon.
terrageddon > bwcontrol | | Armageddon and Wasteland are brutal against a deck of four and five mana spells with no counterspells.
terrageddon > solution | | A three color deck hates Wasteland, Rishadan Port and Armageddon.
terrageddon > redcontrol | | Every land destroyed makes Terravore bigger, and red has a hard time killing a large one.
tinkerfling > terrageddon | | Swords to Plowshares and land destruction are too slow against a combo that can win on turn two or three.
breakfast > terrageddon | | One Hermit Druid that untaps wins the game. The green white deck has only spot removal to stop it.
bluestorm > terrageddon | | No counterspells and no discard on the other side, so the race is with Armageddon alone.
goblins > terrageddon | | Goblin Lackey and Mogg Fanatic get under Armageddon, and sideboarded Pyroclasm is what turns it around.
oath > rock | events | Black green decks are slower, and an early Oath of Druids finds Terravore every turn.
oath > gamekeeper | events | A slow black green deck against early mana denial and Terravore. Pernicious Deed under Sphere of Resistance is often too late.
oath > bluestorm | | Sphere of Resistance makes every spell in a storm turn cost more, and the lands keep dying.
oath > illgotten | | Sphere of Resistance and land destruction stop a deck that needs to chain spells.
oath > aluren | | Sphere of Resistance taxes the loop, since a free spell under Aluren still costs one.
whiteweenie > oath | weenie | White has a small edge with cheap creatures and plenty of enchantment removal. Mishra's Factory and Treetop Village are the danger in the middle turns.
stasis > oath | | Most of this deck taps mana for sorcery speed plays, and with few creatures around Oath of Druids does little.
replenish > whiteweenie | weenie | Very difficult for white. The combo removes creatures and blockers for good and usually comes down before it can be stopped.
replenish > elves | events | A known problem for Elves, which has little to interrupt the combo in the first game.
replenish > bwcontrol | combo | Slow decks cannot answer Attunement, Intuition and four Replenish at once.
replenish > rock | rock | The Rock struggles with combo decks that go over the top. Naturalize and Tranquil Domain help after the first game.
replenish > survival | | Parallax Wave clears the creatures, and Survival has little to do on the turn Replenish resolves.
replenish > gamekeeper | | The same problem as The Rock: Pernicious Deed is a turn too slow against Opalescence.
solution > replenish | control esper | Meddling Mage names Replenish, Duress takes another piece, and the clock does the rest.
grow > replenish | | A cheap creature backed by Counterspell, Foil and Daze is a hard thing for a four mana combo to beat.
psychatog > madness | mad | Not easy for the green deck. Sickening Dreams clears its team, and attacking into Psychatog is dangerous.
madness > blackcontrol | | Discard does the green deck's work: Basking Rootwalla and Arrogant Wurm come into play when black makes it discard.
madness > redcontrol | | Rootwalla for no mana makes land destruction look slow, and Wild Mongrel is hard to burn out.
madness > gamekeeper | | Fast, sticky creatures and Survival against a deck that takes a few turns to set up. Wonder and Anger get past blockers.
survival > rock | | Opposition locks up slow creature decks, and Tradewind Rider returns whatever Pernicious Deed misses.
survival > whiteweenie | | Walls hold the ground, then Opposition taps the team down each turn.
survival > blackcontrol | | Squee and Genesis give Survival endless cards, so discard never quite finishes the job.
rock > rgaggro | rock | Baloth, Blastoderm and Deed line up well against fast creatures and burn.
rock > elves | rock | Pernicious Deed for one or two clears the table, and Engineered Plague naming Elf is close to a win by itself.
rock > grow | | Six creatures are not many against Smother, two kinds of Edict and Pernicious Deed.
rock > blackcontrol | | Call of the Herd, Graveborn Muse and Yavimaya Elder are strong against one-for-one discard.
rock = whiteweenie | rock weenie | Writers disagree. The Rock side counts on Engineered Plague naming Soldier or Rebel, and the white side likes its evasive creatures and Exalted Angel if it attacks early.
bluestorm > rock | rock | Named as the kind of deck The Rock loses to, because removal has no targets.
tinkerfling > rock | rock | Another combo that goes over the top. Duress and Cabal Therapy are the only early defense.
breakfast > whiteweenie | weenie | Fast, consistent and hard for white to interrupt. Naming Hermit Druid or Volrath's Shapeshifter with a hate card matters most.
breakfast > aluren | combo | A turn one Hermit Druid is simply faster.
breakfast > gamekeeper | | The combo wins several turns before Pernicious Deed or Phantom Nishoba matter.
angryghoul > whiteweenie | weenie | The white primer calls Hermit Druid combo very difficult: fast, consistent and hard to interrupt. Swords to Plowshares on the Druid is the main hope.
angryghoul > terrageddon | | Armageddon comes too late against a combo that needs one creature and one activation.
solution > breakfast | control | Meddling Mage, Duress and Swords to Plowshares stop Hermit Druid while Exalted Angel attacks.
blackcontrol > breakfast | combo | Mono black discard is named as a bad matchup, and cheap removal kills Hermit Druid.
elves > stasis | control | Permanents that land early beat Stasis, and Quirion Ranger, which untaps a Forest again and again, is the worst of all.
whiteweenie > stasis | control | One mana creatures come down before the lock, and Aura of Silence and Seal of Cleansing remove it.
goblins > stasis | control | Goblin Lackey and a main deck Naturalize are what this lock hates to see.
rgaggro > stasis | control | Three Naturalize in the main deck, and Rootwalla and Mongrel land before Stasis does.
stasis > psychatog | control | Black Vise wins the control fights, and Upheaval or Boomerang resets a Psychatog.
stasis > bwcontrol | control | An expensive deck with no counterspells rarely gets out from under the lock.
elves > whiteweenie | weenie | The white primer calls the first game close to unwinnable. Elves makes too much mana for Port to matter and builds the bigger table.
elves > blackcontrol | rack | Too many cheap creatures for spot removal. Perish and Engineered Plague are the reply.
elves > bwcontrol | | Tangle Wire and Deranged Hermit keep the control deck off balance, although Wrath of God always swings it.
elves > gamekeeper | | Fast mana and Tangle Wire stop Pernicious Deed from arriving on time.
redcontrol > elves | ponza events | Mogg Fanatic and burn kill the mana creatures, and Pyroclasm or Nevinyrral's Disk comes in for the rest.
aluren > elves | combo | Neither side interacts much, and the Aluren loop is the stronger finish.
whiteweenie > rgaggro | | Silver Knight, Soltari Priest and Whipcorder line up well, and Swords to Plowshares trades up with everything.
reanimator > rgaggro | rean | Phantom Nishoba and Akroma both beat this whole deck alone.
gamekeeper > rgaggro | | Pernicious Deed answers the board, and burn cannot race Phantom Nishoba.
rgaggro > welder | | Naturalize in the main deck and burn for Goblin Welder.
rgaggro > solution | jeskai | Cheap creatures and burn against painful lands. Exalted Angel is the best way back for the control side.
redcontrol > psychatog | ponza | Land destruction backed by Pyroblast after sideboarding. Psychatog needs its lands and its graveyard.
redcontrol > solution | | Three colors against sixteen cards that destroy a land, plus Rishadan Port.
redcontrol > grow | | A deck with nineteen lands and three Mox Diamond does not want to face Stone Rain, Pillage and Wasteland.
whiteweenie > redcontrol | | Creatures with protection from red ignore most of the deck, and a one drop does not mind losing a land.
blackcontrol > reanimator | rack | Edicts and discard, then Tormod's Crypt and Withered Wretch after sideboarding.
blackcontrol > aluren | combo | Mono black discard is named as the bad matchup, with Cabal Therapy naming Aluren.
blackcontrol > tinkerfling | | Discard hits a deck that needs two or three exact cards together.
bwcontrol > rgaggro | | Exalted Angel, four Swords to Plowshares and two Wrath of God against a small creature deck.
grow > bluestorm | | Eight counterspells and a fast clock is the classic way to beat a slow combo.
grow > aluren | | One enchantment to counter, and a Quirion Dryad that grows with every spell.
solution > reanimator | control | Duress first, Meddling Mage on the reanimation spell, and Swords to Plowshares for whatever gets through.
landstill > reanimator | rean | Swords to Plowshares answers every big creature in the main deck, and Phyrexian Furnace is in the main deck.
solution > illgotten | control | The disruption lines up well with combo: Duress, Meddling Mage and Dromar's Charm.
solution > bluestorm | control | Meddling Mage on Brain Freeze or a cost reducer, with a real clock behind it.
solution > psychatog | control | Good against slower blue decks. Shadowmage Infiltrator draws cards every turn and cannot be blocked by much.
illgotten > aluren | combo | The faster and more consistent combo of the two.
welder > bluestorm | | Sphere of Resistance, Tangle Wire and Winter Orb attack a deck that needs many cheap spells in one turn.
welder > illgotten | | Sphere of Resistance makes a chain of rituals cost far more than it gives.
welder > aluren | | Sphere of Resistance taxes every creature in the loop.
welder > psychatog | | Winter Orb and Tangle Wire keep a deck of counterspells tapped out.
rock > welder | | Pernicious Deed destroys the whole table at once.
bluestorm > gamekeeper | | No clock and few counterspells. Discard is the only thing that slows the combo down.
thedeck > dreams | archetypes | Control beats combo as a rule, and here the counterspells only have to stop a handful of cards. Disenchant removes both Underworld Dreams and Howling Mine.
thedeck > oldblack | | Swords to Plowshares answers every threat for one mana, and The Abyss keeps the board empty. Hypnotic Specter on turn one is the danger.
oldbw > thedeck | | Sinkhole and Strip Mine attack the mana, Underworld Dreams punishes all that card drawing, and Juzám Djinn needs an answer at once.
counterburn > thedeck | archetypes | A few early points from Serendib Efreet and Mishra's Factory, then burn that has to be countered one spell at a time. Tempo decks are said to beat control for this reason.
thedeck = robots | | Four Disenchants and Swords to Plowshares are good, but The Abyss does nothing to artifact creatures. A fast Workshop draw wins, and a slow one doesn't.
thedeck = erhnamgeddon | | The Abyss and Swords to Plowshares handle the creatures. Armageddon with a creature on the table beats almost any hand The Deck can hold.
counterburn > dreams | | Counterspell stops the enchantment, and burn races the player who keeps giving both sides extra cards.
counterburn > oldblack | | Serendib Efreet flies over the ground and burn finishes. Hypnotic Specter dies to every burn spell in the deck.
robots > counterburn | | Lightning Bolt and Chain Lightning do three damage, and Su-Chi, Tetravus and Triskelion have four toughness. Triskelion shoots back.
oldww > counterburn | archetypes | Cheap creatures come down faster than burn can remove them, and every burn spell aimed at a White Knight is one less for you.
oldrg > counterburn | archetypes | One mana creatures get under the counterspells, and both sides hold about the same amount of burn.
counterburn = erhnamgeddon | | Erhnam Djinn and Serra Angel outgrow the burn. Counterspell and Control Magic turn that around.
robots > oldww | archetypes | A four power artifact creature on turn two stops the whole ground, and Triskelion kills three small creatures by itself. Disenchant keeps it from being hopeless.
erhnamgeddon > oldww | archetypes | Bigger creatures behind a wall of mana. Armageddon after a Djinn or an Angel is named as one of the best plans against aggressive decks.
erhnamgeddon > oldrg | archetypes | Erhnam Djinn stops every ground creature, Serra Angel attacks and still blocks, and Armageddon ends the burn plan.
erhnamgeddon > oldbw | | Four Swords to Plowshares for the Juzám Djinns, and Birds of Paradise and Moxes shrug off Sinkhole.
oldrg > robots | | Scavenger Folk and Shatter trade one or two mana for four or six, and Argothian Pixies walks past every artifact creature.
oldbw > oldrg | archetypes | Juzám Djinn is out of reach of one burn spell, and Swords to Plowshares deals with Erhnam Djinn.
oldww > oldblack | | White Knight and Order of Leitbur have protection from black, so most of the removal can't touch them and most of the blockers can't stop them.
oldww > dreams | | A fast clock. The deck gives you extra cards from Howling Mine, and Disenchant takes Underworld Dreams off the table.
oldbw > oldblack | | Nearly the same creatures, but with Swords to Plowshares and Disenchant beside them.
oldbw = oldww | | Black Knight has protection from white and White Knight has protection from black, so the ground is a strange race. Hypnotic Specter and Serra Angel decide it.
oldblack > erhnamgeddon | | Paralyze and Oubliette answer the big creatures cheaply, and Nevinyrral's Disk sweeps away the Moxes with everything else.
oldblack > robots | | Nevinyrral's Disk destroys their whole table, and Hypnotic Specter flies past most of it.
dreams > robots | archetypes | Chaos Orb is their only way to remove an enchantment, so one Underworld Dreams keeps counting down.
dreams > erhnamgeddon | archetypes | Combo beats midrange as a rule. They tap out for creatures while you set up, though four Disenchants are waiting.
dreams > oldbw | archetypes | They are slower than the small creature decks, and Howling Mine under your Underworld Dreams hurts them every turn.
aaazoo > aaanecro | ball ice | Strip Mine and Gorilla Shaman squeeze the mana while burn piles up. Every card Necropotence draws costs a life that burn would otherwise have to take. An early Ivory Tower is the way back.
aaaburn > aaanecro | ice | Burn and Black Vise are named as what holds Necropotence down: the life it spends is life they can't spare, and a full hand feeds the Vise.
aaasligh > aaanecro | ice | Fast creatures and sixteen burn spells against a deck that pays life for cards.
aaanecro > aaapox | | Pox and Hymn to Tourach empty a hand, and Necropotence fills it again the same turn.
aaanecro > aaaeureka | | Hymn to Tourach, Mind Twist and Hypnotic Specter take apart a hand that has to hold Eureka and the monsters together.
aaanecro > aaashops | | Gorilla Shaman eats the Moxes and discard strips the rest. Contagion shrinks Triskelion, and the Disk comes in after the first game.
aaazoo > aaashops | ball | Long and close, but Gorilla Shaman hurts a deck of Moxes, and an early Juggernaut can be answered before Copy Artifact doubles it.
aaazoo > aaaplane | ball | Another grind. Serendib Efreet and Erhnam Djinn are too big for one burn spell, and holding creatures back beats Pyrokinesis.
aaaburn > aaazoo | | Four Gorilla Shamans against five Moxes and a Black Lotus, and Force of Will for whatever slips through.
aaapox > aaazoo | | Nevinyrral's Disk takes the Moxes along with the creatures, and Sinkhole and Strip Mine keep a five color deck short of colors.
aaarug = aaazoo | | Nearly the same creatures and burn. Stormbind in the main deck helps the blue-red-green side in a long game, Black Vise helps the other in a short one.
aaazoo = aaasligh | | Sligh is steadier, Zoo is stronger. It turns on whether Gorilla Shaman finds a Mox to eat.
aaarug > aaashops | | Three Gorilla Shamans, twelve cheap burn spells for Juggernaut and Serendib Efreet, and Shatter waiting in the sideboard.
aaarug > aaapox | ice | Stormbind turns every spare card into two damage before it can be discarded, and Gorilla Tactics from the sideboard punishes discard.
aaarug > aaareanimator | ice | Strip Mine for Bazaar of Baghdad and a fast clock, then Tormod's Crypt after the first game. Those are the two cards recommended against this deck.
aaarug > aaaplane | | Serendib Efreet and Erhnam Djinn survive one Pyrokinesis better than Kird Ape does, and both sides have Stormbind.
aaarug > aaazombies | | Serendib Efreet flies over the ground, and burn kills nearly every creature here except Juzám Djinn.
aaaburn > aaarug | | Eight counterspells for the cards that matter, basic lands that laugh at Strip Mine, and Gorilla Shaman for the Moxes.
aaasligh > aaarug | | Fifteen Mountains don't mind Strip Mine, Orcish Artillery shoots down small creatures every turn, and Blood Moon comes in.
aaaplane > aaazombies | | Pyrokinesis and Earthquake clear small creatures, and Living Plane turns their Swamps into targets as well.
aaaplane > aaasligh | | Pyrokinesis for no mana kills two or three Orcs at once, and Stormbind wins the race that follows.
aaaplane > aaapox | ice | Stormbind makes use of cards before discard reaches them, and Living Plane with any sweeper destroys their lands.
aaaburn > aaaplane | | Living Plane and Stormbind both cost enough to be countered, and Serendib Efreet finishes over a table of Apes.
aaaeureka > aaaplane | | Four damage kills none of the monsters, and Force of Will protects the one spell that matters.
aaareanimator > aaaplane | | Deep Spawn is a 6/6 that can't be targeted when it counts. Pyrokinesis looks foolish against it.
aaashops > aaazombies | | Terror and most black removal can't touch artifact creatures, and Triskelion shoots three small Zombies.
aaashops > aaasligh | | Juggernaut on turn one or two is bigger than anything they have, and Triskelion clears the Orcs. Gorilla Shaman on a Mox is their best start.
aaashops > aaaeureka | | Force of Will for Eureka, and Jester's Cap can remove three of the four copies before it is found.
aaapox = aaashops | | The Disk destroys their whole table, but a turn one Juggernaut gives no time to reach it.
aaaburn > aaaeureka | | Eight counterspells for one spell, with Black Vise punishing the hand that waits for it.
aaaburn > aaareanimator | | Arcane Denial and Force of Will for the reanimation spells and Strip Mine for Bazaar. The Horrors and Ghouls still come back for free.
aaazombies > aaaburn | | Hymn to Tourach and Sinkhole get ahead of counterspells on turn two, and Juzám Djinn is out of reach of one burn spell.
aaapox > aaaburn | | Counterspells need cards in hand and lands on the table. Pox, Hymn and Sinkhole take both.
aaasligh > aaaburn | | One and two mana creatures come down under the counterspells, and both decks hold about the same burn.
aaazombies > aaasligh | | Withering Wisps deals a damage to everything again and again, and Cuombajj Witches pick off the Orcs one by one.
aaasligh > aaapox | | Pox costs its own player a third of their life. Burn takes the rest.
aaapox > aaaeureka | | Discard and land destruction against a deck that needs four mana and a full hand.
aaareanimator > aaapox | | Making this deck discard helps it. Deep Spawn in the graveyard is where it wanted to be, and Krovikan Horror comes back by itself.
aaareanimator > aaazombies | | Terror finds few targets, and nothing on the ground holds back a 6/6 on turn two.
aaareanimator > aaashops | | A 6/6 stops Juggernaut cold. Force of Will on the first reanimation spell is what they hope for.
aaaeureka > aaazombies | | Few answers to a table full of 6/6 creatures, and Force of Will for the discard that comes before.
aaaeureka = aaareanimator | | Whoever lands a monster first is usually ahead. Clone and Eureka can both turn that around, and both sides have Force of Will.
clzoo > clmerfolk | lg50 lgmay | Named again and again as Zoo's best matchup. Nearly every burn spell kills a Merfolk lord, and Wild Nacatl is bigger than what they start with. Counterspells are slow against one mana cards.
clzoo > clgoblins | lg50 lgmay | Bigger creatures for the same mana, with sixteen cheap removal spells behind them. Goblin Lackey rarely connects.
clzoo > clburn | lg50 | Both decks throw the same burn, but this one also has creatures that burn alone doesn't beat, and Lightning Helix gains life.
clzoo = clbant | lg50 lgzoo | Close. The creature deck is ahead when it starts on turn one, and the blue deck is ahead once Counterbalance and Sensei's Divining Top are both down with the table near even.
clthopter > clzoo | | Ensnaring Bridge stops the attack, and Thopter Foundry with Sword of the Meek gains more life than burn takes. Qasali Pridemage is the card to find.
clzoo = cldredge | lg50 | A close race. Fast damage and Grim Lavamancer on Narcomoeba against a table full of Zombies on turn three.
clzoo = clthreshold | lg50 | An even split in reported games. Tarmogoyf is on both sides, and it turns on whether Wasteland and Stifle catch a three color hand.
cllands > clzoo | lg50 lglands lgmay | Maze of Ith, Glacial Chasm and The Tabernacle at Pendrell Vale are built to stop attackers. The best way out is burn at the player, and Price of Progress above all.
cltes > clzoo | lgtes lg50 | No discard and no counterspells on the other side, so it is a race, and the combo usually finishes by turn three.
clzoo > clrock | | Dark Confidant and Thoughtseize cost life against twelve burn spells, and Path to Exile takes the one big creature that would hold the ground.
clzoo = clmonoblue | | Chalice of the Void with one counter stops most of the deck and Propaganda taxes the rest. On the play, one mana creatures come down before either.
clbant > clthreshold | lg50 | Very one-sided in reported games. Nearly everything the tempo deck plays costs one or two, exactly where Counterbalance looks.
clbant > clburn | lg50 | Counterbalance with a one mana card on top shuts off most burn, and Rhox War Monk gains three life with each hit.
clbant > cltes | lg50 lgtes | Force of Will, Daze and Counterbalance against a chain of cheap spells. The storm player says it is playable as long as the Counterbalance lock stays off the table.
clmerfolk > clbant | lg50 lgmay | Lord of Atlantis makes the whole team walk past an opponent with an Island, Aether Vial ignores counterspells, and Wasteland attacks a hungry mana base.
clgoblins > clbant | lg50 lgmay | Aether Vial and Goblin Lackey put creatures into play that can't be countered, and Goblin Ringleader refills the hand.
clbant = cllands | lglands lg50 | Written up as very good for some Lands lists and an even split for others. Ours has no Engineered Explosives for Counterbalance, but Life from the Loam is hard to stop.
clbant = clthopter | | The same core on both sides. One has bigger creatures and equipment, the other wins the long game with Thopters. The first Jace that stays usually decides.
clbant = clrock | | Discard and Vindicate against Counterbalance and Jace. Knight of the Reliquary fights itself on both sides.
cldredge > clbant | | Counterbalance and Swords to Plowshares miss almost everything here, because the best cards are never cast. It changes when Tormod's Crypt comes in.
clbant = clmonoblue | | Basic lands and Back to Basics against Noble Hierarch and faster threats. Both can win the counterspell war.
clmerfolk > cltes | lgtes lg50 | Called the worst matchup by the storm player who wrote about it. Force of Will, Daze, Cursecatcher and Spell Pierce come with a fast clock and Wasteland.
cltes > cllands | lgtes lglands | Lands has no counterspell and no fast clock. Both sides write that this one is not close.
cltes > clgoblins | lgtes lgmay | Goblins has hardly a card that interacts with the combo, so it must win by turn four or miss the race.
cltes > clburn | lgtes lg50 | Burn needs about four turns and the combo about three. Keep an eye on your life before you cast Ad Nauseam.
cltes = cldredge | lg50 | An even split between a storm deck and Dredge in reported games. Whoever goes first is ahead, and Cabal Therapy is the card that breaks up the storm hand.
clthreshold > cltes | lg50 | Eleven or more cheap counterspells, Stifle for the storm copies and a two turn clock.
clrock > cltes | | Thoughtseize, Hymn to Tourach and Gerrard's Verdict pull the hand apart, and Gaddock Teeg stops Ad Nauseam and Empty the Warrens completely.
clthopter > cltes | | Force of Will and Counterbalance in every game, then Ethersworn Canonist and Spell Pierce. It has time, because the combo has only one plan.
clmonoblue > cltes | | Chalice of the Void with zero counters stops Lotus Petal, Lion's Eye Diamond and Chrome Mox. Eight counterspells wait for the rest.
clthopter > cllands | lglands | The Lands primer calls Counterbalance decks with Thopter Foundry very bad for it. The flying army ignores Maze of Ith.
clthopter > clburn | | One activation of Thopter Foundry undoes a third of a burn spell, and with Sword of the Meek there is no limit but mana.
clthopter > clgoblins | | Ensnaring Bridge holds the ground, and a flying token for each mana goes over it. An early Goblin Lackey is the danger.
clmerfolk > clthopter | lgmay | Merfolk was the natural enemy of Counterbalance decks. Islandwalk goes past blockers, but an Ensnaring Bridge stops it cold.
clthopter > clthreshold | lg50 | Counterbalance is as painful for the tempo deck here as it is from Bant, and Thopters block Nimble Mongoose all day.
clrock > clthopter | | Qasali Pridemage, Vindicate and Krosan Grip for the pieces, discard for the hand, and Wasteland for Academy Ruins.
clthopter = clmonoblue | | A slow match. Chalice of the Void with one counter stops the Top, and Powder Keg answers tokens. Thopter Foundry wins if it stays.
clthopter = cldredge | | Ensnaring Bridge and Swords to Plowshares slow the Zombies, and the Thopters can block forever. Cabal Therapy often gets there first.
clmonoblue > clthreshold | | Chalice of the Void with one counter turns off about half the deck, and Back to Basics locks a mana base with no basic lands to spare.
clmonoblue > cllands | lg50 lgmay | Back to Basics is named as one of the cards that can end the game on the spot against a deck made of special lands.
clmonoblue = clburn | | Chalice of the Void with one counter hurts badly and Price of Progress does nothing. Sulfuric Vortex and Fireblast still win many games.
clmonoblue > clrock | | Back to Basics and Force of Will against three colors with three basic lands. An early Dark Confidant is the way to beat it.
clmerfolk > clmonoblue | | Aether Vial and Mutavault can't be stopped by counterspells, and Lord of Atlantis walks past every blocker.
clgoblins > clmonoblue | | Goblin Lackey and Aether Vial come down on turn one, before Counterspell is possible. Propaganda buys time, not the game.
cldredge > clmonoblue | | The graveyard fills whether or not spells are countered. Force of Will on the first draw spell and Tormod's Crypt are the hopes.
clburn > clrock | | Three colors, Dark Confidant, Thoughtseize and fetch lands do half the work, and there is little life gain to undo it.
clburn > cllands | lgmay | Price of Progress is named as one of the strongest cards against Lands. It often deals ten or more, and Maze of Ith stops no burn spell.
clmerfolk > clburn | lg50 | Counterspells for the big spells and a clock at least as fast. Reported games lean clearly this way.
clgoblins > clburn | lg50 | More creatures than burn can remove, and Goblin Ringleader finds more. Reported games lean this way.
clburn = clthreshold | | Cheap counterspells trade evenly with cheap burn. Tarmogoyf grows out of range quickly, but fetch lands and Force of Will cost life.
clburn = cldredge | | A race with little contact. Burn is one turn slower, but Relic of Progenitus comes in after the first game.
msoath > mselves | msprimer | Pyroclasm, Earthquake and an early Oath of Druids against a deck of small creatures. Sphere of Resistance slows the chain of one mana Elves.
msgoblins = mselves | | A race. Goblin Sharpshooter and Gempalm Incinerator pick off Elves one by one, while Tangle Wire and Deranged Hermit take over if the game lasts.
mssligh > mselves | msprimer | Red removal on the first Elves is what this deck fears most. Seal of Fire, Mogg Fanatic and Grim Lavamancer each take one, and Cursed Scroll never stops.
mselves > mslandstill | | Survival of the Fittest finds a new threat every turn, and Gaea's Cradle pays for it. One Wrath of God is rarely enough.
mselves > mscounterburn | | Too many threats for one for one trades. Nevinyrral's Disk and Rolling Earthquake are the ways back.
mselves > msreplenish | | The kill comes about a turn sooner, and Tangle Wire takes the turn that Replenish needs.
mselves = msstifle | | Elves can block a 12/12 with trample only for so long, and white removal comes slowly on the other side. Whoever lands the first big thing wins.
msnecro > mselves | msprimer | Four Pernicious Deeds, and four Engineered Plagues naming Elf after the first game.
msrock > mselves | msprimer | Pernicious Deed for one or two clears the table, and three Engineered Plagues follow.
mselves > msenchantress | | Both decks build an engine, but this one attacks while it does so. Solitary Confinement has to come early.
mssligh > msgoblins | msprimer | Cheap burn on every early Goblin, then Cursed Scroll. The primer names picking off Goblins as one of its strengths.
mssligh > mslandstill | | Quick damage before the counterspells are ready, and Rishadan Port on the lands that attack. Wrath of God catches one or two small creatures at best.
mssligh > mscounterburn | | The burn on the other side trades with one mana creatures. Cursed Scroll and Urza's Rage get past counterspells.
mssligh > msnecro | msprimer | Necropotence costs life, and this deck gains almost none back. The primer names that weakness.
msrock > mssligh | | Four Ravenous Baloths and Wall of Blossoms. Each Baloth is worth two burn spells.
mssligh > msdrake | | The lands enter late or hurt, the creatures die to burn, and Land Tax gains no life.
mssligh = msgators | | Phyrexian Negator is a disaster against burn, but Call of the Herd is hard to burn away.
mssligh > msenchantress | | Often too fast. Solitary Confinement with the engine running stops every burn spell, so the race is about that card.
msreplenish > mssligh | | Parallax Tide holds the lands and Opalescence outgrows burn. Sulfuric Vortex and speed are the way through.
mssligh = msstifle | | Burn doesn't kill a 12/12. Ensnaring Bridge does the job after the first game, and quick damage punishes every free spell that costs life.
msgoblins > mslandstill | | Goblin Lackey on turn one, and Goblin Ringleader when Standstill breaks. Wrath of God and Humility are the cards to fear.
msgoblins > mscounterburn | | Goblin Ringleader refills the hand after every trade. Pyroclasm comes in on the other side.
msgoblins > msreplenish | | Usually a full turn faster, and Cabal Therapy takes Replenish.
msgoblins > msenchantress | | It has to find Solitary Confinement quickly. Goblin Piledriver ends the game before the engine pays off.
msnecro = msgoblins | msprimer | Engineered Plague is the card Goblins fears. Without it, Goblin Lackey and Goblin Ringleader are hard to keep up with.
msrock > msgoblins | msprimer | Wall of Blossoms and Ravenous Baloth hold the ground, Pernicious Deed clears it, and Engineered Plague comes in.
msgoblins > msdrake | msprimer | Swords to Plowshares can't answer everything. Three Engineered Plagues change the picture after the first game.
msstifle > msgoblins | | A 12/12 on turn two or three stops the attack and wins in two hits. One Goblin Tinkerer in the deck can destroy it.
msoath > mscounterburn | | Land destruction and Rishadan Port against counterspells that cost two. Terravore grows past burn quickly.
msoath > mslandstill | | Winter's Grasp, Thermokarst and Wasteland against a deck that wins with lands.
msoath > msreplenish | | Sphere of Resistance and land destruction are poison for a deck of four mana spells.
msoath > msstifle | | One free turn is all it takes for a 12/12, but Sphere of Resistance taxes every cheap trick and Naturalize destroys the Dreadnought.
msdrake = msoath | | Sea Drake and Swords to Plowshares are cheap enough to work under land destruction, and Land Tax is glad to be behind on lands.
msnecro = msoath | | Pernicious Deed answers Oath of Druids and Terravore. Land destruction keeps it from being cast.
msnecro > mslandstill | | Eight discard spells before the counterspells matter, and Nether Spirit returns every turn.
msnecro > mscounterburn | | Discard, Necropotence and a creature that keeps coming back. Counterspells run out first.
msrock = mscounterburn | | Duress and Hymn to Tourach strip the hand, and Spiritmonger is too big to burn.
mslandstill > msrock | | A long game. Swords to Plowshares and Humility answer every creature, Pernicious Deed doesn't touch lands.
mslandstill > msstifle | | Swords to Plowshares, Seal of Cleansing and counterspells all answer the one creature that matters.
mslandstill > msreplenish | msprimer | Counterspells are the weakness the primer names first, and Seal of Cleansing breaks up the enchantments.
mslandstill > msdrake | | Trades one for one and wins the long game with Decree of Justice.
mscounterburn > msreplenish | msprimer | Ten counterspells against a deck that needs one big spell.
mscounterburn > msgators | | Every creature dies to one cheap burn spell, and Phyrexian Negator takes its owner's table along.
mscounterburn = msstifle | | A burn spell doesn't kill a 12/12, but counterspells for Stifle or Vision Charm do.
msstifle > msnecro | | Smother can't hit a one mana 12/12 with counterspells behind it for long, though Diabolic Edict always works.
msstifle > msreplenish | | Faster, with Force of Will and Meddling Mage naming Replenish.
msrock > msstifle | | Discard before the trick, Chainer's Edict after it, and Pernicious Deed for one.
msstifle > msenchantress | msprimer | Enchantress can't touch the hand or the stack, so the trick always works. It needs Solitary Confinement at once.
msenchantress > mslandstill | | Every enchantment draws a card, so counterspells don't keep up. City of Solitude ends the discussion.
msenchantress > mscounterburn | | Sterling Grove protects the engine and burn has few good targets.
msreplenish > msenchantress | | Parallax Tide removes the lands with all the enchantments on them, for good with the right timing.
msdrake > msreplenish | msprimer | Force of Will, Daze and Meddling Mage, with a quick clock in the air.
msdrake > msenchantress | msprimer | Fast flying damage, and Meddling Mage names the way out.
msrock > msdrake | | Cheap discard and removal against few threats. Ravenous Baloth holds back Psychatog for a while.
msnecro = msdrake | | Discard against counterspells. Pernicious Deed for zero destroys every Mox Diamond.
msgators > msnecro | | Fast threats, and Call of the Herd is two creatures in one card.
msrock > msgators | | Pernicious Deed takes the Birds, the Elves and the Winter Orb at once.
msgators > msdrake | | Lightning Bolt and Fire // Ice kill every creature it plays, and Winter Orb hurts more on the other side.
msgators > msoath | | Birds and Elves shrug off land destruction, and Naturalize stops Oath of Druids.
mssligh > msoath | | One mana spells hardly notice land destruction, and burn wins without a table full of creatures for Oath of Druids. Zuran Orb is the card to fear.
msoath > msrock | | Its best cards cost three and more, and land destruction keeps it below that. Veteran Explorer's basics are the best way out.
msrock = msnecro | | Discard and Pernicious Deed on both sides. Ravenous Baloth and Volrath's Stronghold face a new hand from Necropotence every turn.
msgators > msenchantress | | Early pressure with Winter Orb is hard to build an engine under.
clthreshold > clmerfolk | lg50 | Lightning Bolt for the lords, Stifle and Wasteland for the lands, and Tarmogoyf bigger than all of them. Reported games lean this way.
clthreshold = clgoblins | lg50 | An even split. Counter or burn Goblin Lackey and Aether Vial and you are ahead. Miss one and the Goblins run over you.
cllands > clthreshold | lglands lg50 | A slight edge. Wasteland every turn with Life from the Loam starves a deck that lives on few lands, but Stifle and Tarmogoyf can win early.
clrock > clthreshold | | Swords to Plowshares and Vindicate answer the few creatures, and Knight of the Reliquary outgrows Tarmogoyf.
cldredge > clthreshold | | Daze and Spell Snare find few targets, since the deck barely casts anything. Tormod's Crypt is needed.
cllands > clmerfolk | lglands lg50 | Maze of Ith and Tabernacle stop a small creature deck that has little to say after its counterspells. Lands also has Manabond for a very fast table.
cllands > cldredge | lglands | The primer calls it very favorable: Wasteland against few lands, Tabernacle against a table of tokens and Maze of Ith for the big one. Others reported an even split.
cllands > clgoblins | lglands | A small edge. Glacial Chasm or Tabernacle has to arrive before the first ten damage does.
cllands = clrock | | Wasteland on both sides. Knight of the Reliquary is hard to race, Maze of Ith holds it, and Tormod's Crypt for Life from the Loam matters most.
clgoblins > cldredge | lg50 lgmay | A small edge. Sacrificing a Goblin removes Bridge from Below, and four Relics of Progenitus make later games hard for the graveyard.
clgoblins = clmerfolk | lg50 | About even in reported games. Goblin Piledriver can't be blocked by blue creatures, and Umezawa's Jitte comes in on the other side.
clgoblins = clrock | | Every creature needs an answer, and this deck has many of them. Engineered Plague naming Goblin can end it after sideboarding.
clrock > clmerfolk | | Seven removal spells and big green creatures. Engineered Plague naming Merfolk leaves almost nothing alive.
clmerfolk = cldredge | lg50 | Writers count it anywhere from even to good for the graveyard deck. Cursecatcher and Force of Will for the first draw spell, then three Tormod's Crypts.
clrock = cldredge | | The first game belongs to the graveyard, since Swords to Plowshares and discard do little. With four Tormod's Crypts and four Engineered Plagues, the next ones don't.
nfatog > nfuwr | | Ankh of Mishra and Black Vise on the first turns do more than a 2/1, and every one of them later feeds Atog.
nfuwr > nfburn | | Order of the White Shield and Serra Angel are hard to burn, and both decks shoot equally well.
nfuwr > nfblack | | Order of the White Shield has protection from black, so neither Drain Life nor black creatures stop it. Every Necropotence brings them closer to burn range.
nfuwr > nfmill | | Lions on turn one are far faster than Millstone, and four Disenchants wait for it.
nfuwr > nfhaups | | A quick start and four Disenchants for Stormbind. Swords to Plowshares and Zuran Orb only slow it down.
nfuwr > nfedge | | Cheap creatures attack before Ivory Tower and Land Tax have done anything.
nfmirror > nfuwr | | Swords, Balance, Drain Life and Nevinyrral's Disk clear small creatures, if they come in time.
nfburn > nfatog | | Serendib Efreet blocks Atog all day, and Hurkyl's Recall empties a table full of artifacts.
nfburn > nfblack | | Necropotence costs life, and this deck takes the rest.
nfburn > nfmirror | | Their engine runs on life. Twelve cheap burn spells and four Black Vise punish every card drawn.
nfburn > nfmill | | Black Vise loves a hand full of counterspells, and burn doesn't care about The Abyss.
nfburn > nfhaups | | Stormbind is slow, and Jokulhaups doesn't stop burn from the hand.
nfburn > nflich | | Lich turns each point of damage into a lost permanent. Burn on the turn after it lands ends the game.
nfedge > nfburn | | Four Ivory Towers and two Zuran Orbs gain more life than burn takes, once Land Tax keeps the hand full.
nfedge > nflich | | One Disenchant on Lich wins the game on the spot.
nfatog > nfmirror | | Life lost to Ankh, Vise and burn is life that Necropotence can't spend.
nfatog > nfmill | | Eight artifacts that hurt from turn one, against a deck that wants to sit still.
nfatog > nflich | | Each land costs two under Ankh of Mishra, and Fastbond makes it worse.
nfatog > nfhaups | | Strip Mine and Ankh of Mishra hit a deck that lives on lands. Land Tax and Zuran Orb are the way back.
nfatog > nfedge | | Fast damage beats a slow lock. If Ivory Tower and Land Tax land early, it turns around.
nfblack > nfatog | | Hymn to Tourach and Sinkhole take the hand and the mana, Black Vise does nothing to an empty hand, and Drain Life wins the race.
nfblack > nfmirror | | The same engine with a real attack. Hypnotic Specter on turn one is often enough.
nfblack > nfmill | | Hymn, Specter and Sinkhole hit before the counterspells are ready.
nfblack > nfhaups | | Knights with protection from white laugh at Swords to Plowshares, and Hymn takes Jokulhaups.
nfblack > nflich | | Discard breaks up the pieces, and creatures finish quickly.
nfblack > nfedge | | Discard and quick Knights. Only The Abyss or an early Balance slows them.
nfmirror > nfhaups | | Necropotence draws more than Land Tax, and Nevinyrral's Disk removes Stormbind.
nfmirror > nflich | | Hymn to Tourach takes the pieces, and Disenchant on Lich ends the game.
nfmirror = nfedge | | Two slow decks. Whoever keeps an engine on the table, Necropotence or Land Tax, wins.
nfmill > nfmirror | | Necropotence empties their own library, and Millstone does the rest. Counter the Necropotence if you can.
nfmill > nfedge | | Millstone beats a deck that wins slowly. Save Disenchant for Land's Edge and Zur's Weirding.
nfhaups > nfmill | | Land Tax feeds Stormbind for two damage a card, and Jokulhaups takes every Millstone.
nfhaups > nfedge | | Both decks have Land Tax, but Stormbind and Mishra's Factory end the game.
nflich > nfmill | | Their clock is slow, and there are too many threats to counter: Necropotence, Lich, Mirror Universe and Fastbond.
nflich > nfhaups | | Jokulhaups costs six and comes late. Lich and Mirror Universe can win before it.
vremora > vdrain | vt26 | The final of the 2026 World Championship. Every spell the storm deck casts under Mystic Remora costs four more mana or gives you a card.
vremora > vhulk | | Both sides have eight big counterspells, but Remora draws more cards, and Chain of Vapor undoes a turn spent feeding Psychatog.
vremora > vstifle | | Chain of Vapor sends Phyrexian Dreadnought back to hand for one mana, and then they need a second Stifle. Swords to Plowshares comes in too.
vgoblins > vremora | | Creatures don't feed Mystic Remora, and Goblin Ringleader refills a hand that counterspells emptied. Moat is the card to fear.
vmadness > vremora | | Basking Rootwalla and Arrogant Wurm come into play off Bazaar of Baghdad, and creatures never trigger Remora.
vstax > vremora | | Sphere of Resistance taxes a deck full of cheap spells, and Smokestack eats what little it has on the table.
vdrain > vstax | vt23 vt24 | Drain Storm won their 2023 semifinal and the 2024 final. Rebuild and Hurkyl's Recall pick up the whole lock in one spell.
vdrain > vhulk | vt24 | Drain Storm won their 2024 semifinal. The blue cards are nearly the same, but it can win from an empty table in one turn.
vstifle > vdrain | vt23 | Stiflenought won the 2023 final in two games. Stifle can also stop the copies that Brain Freeze makes.
vsligh > vdrain | vtstorm | The storm guide says fighting two kinds of attack at once is the hard part. Null Rod and Pyrostatic Pillar slow the deck while burn ends the game.
vfish > vdrain | vtstorm | Null Rod on the mana, counterspells on the stack and small attackers all at once, which the storm guide calls the way to beat such decks.
vrobots > vdrain | vtstorm | Sphere of Resistance and Pyrostatic Pillar make a long turn too expensive, and Juggernaut hits for five meanwhile.
vhulk = vstax | vt23 vt24 | One win each. Stax won their 2023 quarterfinal and Hulk Smash won the one in 2024. A first turn Sphere of Resistance decides a lot.
vhulk > vphid | | Psychatog stops Ophidian from ever getting through, and Duress sees which counterspells are waiting.
vhulk > vmadness | | Psychatog blocks everything on the ground, and Accumulated Knowledge finds the answers before the Wurms get through.
vfish > vhulk | | Null Rod turns off six or more mana artifacts, and Meddling Mage can name Psychatog, the only creature they have.
vlands > vhulk | | Horn of Greed draws a card for every land. No counterspell deck keeps up with that once it is in play.
vrobots > vhulk | | Four or five power on turn one or two, under a Sphere of Resistance, is more than three Psychatogs can hold back.
vrobots > vphid | | Juggernaut and Su-Chi are bigger than anything the blue deck has, and Goblin Welder brings back what was countered.
vrobots > vgoblins | | Pyrostatic Pillar and Ankh of Mishra punish a deck of cheap spells and lands, and Triskelion shoots down the small ones.
vmadness > vrobots | | Roar of the Wurm makes 6/6 bodies for four mana, and Artifact Mutation turns a robot into an army after sideboarding.
vtnt > vrobots | | The same large artifacts, with Survival of the Fittest to find the right one every turn.
vstifle > vtnt | vt23 | Stiflenought won their 2023 quarterfinal. A 12/12 on turn two or three is bigger than any Juggernaut.
vsligh > vtnt | | Price of Progress hurts a deck with so many special lands, and Gorilla Shaman eats its Moxen.
vtnt > vfish | | Juggernaut and Su-Chi ignore Null Rod and are far too big for Fish to block.
vlands > vstax | | Exploration puts lands into play faster than Smokestack can take them, and Horn of Greed replaces each one.
vphid > vlands | | Back to Basics locks up most of their lands while fourteen basic Islands untap as usual.
vsligh > vlands | | Price of Progress and early burn arrive before the slow engine is ready.
vphid > vstax | | Basic Islands make Strip Mine and Wasteland weak, and Back to Basics leaves Mishra's Workshop tapped.
vphid > vfish | | Serendib Efreet blocks every creature Fish has, and Ophidian draws more than Curiosity.
vphid > vsligh | | Serendib Efreet survives most of the burn, and basic Islands make Price of Progress a dead card. Four Blue Elemental Blasts come in.
vstifle > vphid | | A slow draw engine loses to a 12/12 with Force of Will and Mana Drain behind it.
vstax > vstifle | | Sphere of Resistance makes a trick that needs two spells cost two more mana, and Tangle Wire taps the Dreadnought.
vstax > vmadness | | Tangle Wire holds the attackers down while Smokestack takes them, and Wasteland or Strip Mine removes Bazaar of Baghdad.
vgoblins > vfish | | Goblin Lackey and Goblin Matron make more threats than Fish has answers, and its creatures are too small to block.
vmadness > vgoblins | | Arrogant Wurm and Roar of the Wurm outsize every Goblin, and free Rootwallas hold the early turns.
vsligh > vfish | | Every burn spell kills a creature, and Grim Lavamancer does it again each turn.
vmadness > vsligh | | Four toughness and free creatures blunt the burn, and Hydroblast comes in.
mjund > mtwin | moqs | Discard takes the combo out of the hand, and the removal takes it off the table. The article puts every black and green deck ahead of Twin.
mjund > minfect | moqs | Cheap removal for every creature that matters, and Liliana of the Veil when there is only one.
mjund > mmerfolk | moenemy | Removal followed by an attacker is the recipe against Merfolk. Save Terminate for Master of Waves, which red spells can't touch.
mjund > mzoo | | Every one of your cheap spells kills something, and Tarmogoyf is the biggest creature on the table.
mjund > mscape | moenemy | Discard and a slow bleeding are what Scapeshift hates. Take the Scapeshift itself, not the ramp.
mburn > mjund | mojund moqs | The Jund primer calls Jund a huge underdog here. Shock lands, Thoughtseize and Dark Confidant all help the burn player.
mtron > mjund | mojund | The primer's word is horrendous. One for one trades mean nothing to Karn Liberated on turn three.
maffinity > mjund | mojund | The primer lists it among the decks that beat Jund. The artifacts arrive faster than you can trade with them.
mabzan > mjund | mojund | Nearly the same deck, and Lingering Souls gives Abzan the edge. Night of Souls' Betrayal is your answer.
mjeskai > mjund | mojesk | The writer wants this deck against Jund. Snapcaster Mage and Electrolyze win a long trading game.
mjund = mdelver | mojund modelvsb | Each deck's guide claims the win. Graveyard hate starves Snapcaster Mage and Tasigur, but a Delver that flies ends games quickly.
mjund = mcompany | mococo | Your disruption can stop the combo, so the other side turns into a slow creature deck. Kitchen Finks makes that fair.
mtwin > mburn | moqs moburn | Turn four is fast enough, and Deceiver Exarch survives a Lightning Bolt.
mtwin > maffinity | moqs moaff moaggro | The combo ignores their table. Affinity is behind but not by much, thanks to Galvanic Blast and Spellskite.
mtwin > mtron | | Tron has few ways to stop a turn four kill, and Remand on an early Karn is a whole turn won.
mabzan > mtwin | moqs | Discard, then Abrupt Decay, which can't be countered. The hand based plan falls apart.
mscape > mtwin | moscape | More mana, more Cryptic Commands and more card draw. The creature plan is too slow to punish it.
mdelver > mtwin | modelver | Eleven wins in thirteen recorded matches. A quick threat with counterspells and removal behind it is the worst thing Twin can face.
mjeskai > mtwin | moqs | Path to Exile, Lightning Helix and counterspells at instant speed. Twin never finds a safe turn.
mtwin = mzoo | moqs moaggro | The articles disagree. One favors Zoo's speed, the other the Lightning Bolts and Snapcaster Mages.
mtwin = minfect | moinf | It depends on how many counterspells and burn spells show up. Spellskite takes a Splinter Twin for itself.
mburn > mabzan | moqs moburn | Black and green decks have trouble with burn spells, though the burn primer calls it closer than advertised. Save Skullcrack for Siege Rhino.
mburn > mscape | moscape | Scapeshift's own primer calls it abysmal. You win before seven lands.
mburn > mdelver | modelver | Seven wins in twelve recorded matches. Their fetch lands, shock lands and Gitaxian Probes do some of your work.
mburn > mtron | moburn | Race. Pyroclasm is slow and only Wurmcoil Engine gains life, and Skullcrack or Deflecting Palm answers that.
mcompany > mburn | mococo | The guide calls it an incredibly good matchup. Kitchen Finks, again and again, or endless life.
minfect > mburn | moburn | The burn primer says you usually won't win the race. Keep Lightning Bolt for a creature with no mana behind it.
maffinity > mburn | moburn | Very hard to keep up with in the first game. Vault Skirge with Cranial Plating undoes several burn spells.
mjeskai > mburn | mojesk moqs | Four Lightning Helix and cheap answers. Timely Reinforcements makes it better still.
maffinity > mabzan | moqs | A wide table of small artifacts laughs at one for one removal, and Etched Champion can't be blocked or hit.
mjeskai > maffinity | moqs | Cheap pinpoint removal at instant speed, then Stony Silence after sideboarding.
mdelver > maffinity | modelver modelvsb | Eight wins in thirteen recorded matches. Kolaghan's Command is two cards for one. Watch for Etched Champion.
maffinity = mtron | moqs motron | One article gives it to Tron's Pyroclasm and Oblivion Stone, the other to Affinity's speed. The creature lands decide it.
maffinity = minfect | moaff moinf | Both guides like their own side. Blighted Agent can't be blocked, and Affinity's own Inkmoth Nexus poisons too.
maffinity = mcompany | mococo | A race between the combo and Cranial Plating. The Company guide expects most of its wins from the combo.
maffinity = mmerfolk | moaff | A plain race. Merfolk has little removal, and Etched Champion walks past it.
mscape > mabzan | moscape | Slightly better than even. When most of your spells draw cards, discard hurts less.
mscape > mjeskai | mojesk moscape | Named as a problem matchup by the Jeskai writer. You play more lands and need only one spell.
mscape > mzoo | moscape | The primer's author calls Zoo very beatable. Anger of the Gods does most of the work.
mscape > mtron | motron | Counter the first big spell, then win in one turn. Tron does almost nothing to stop you.
minfect > mscape | moinf | A perfect matchup, says the Infect primer. Scapeshift is slow and has few ways to interact.
mcompany > mscape | mococo | Endless life can't be beaten with Valakut, and the creatures attack while you look for it.
mmerfolk > mscape | | Cursecatcher and a fast clock, and Spreading Seas can turn off Valakut, the Molten Pinnacle.
mtron > mcompany | mococo | The Company guide calls it the worst matchup. Karn, Oblivion Stone and Ugin undo a table of creatures.
mdelver > mcompany | modelvsb | Counter Collected Company and burn the small creatures. The guide calls it another great matchup.
mcompany > mzoo | moaggro | Kitchen Finks gains four life and trades with two creatures. Zoo needs its Path to Exile for it.
mmerfolk > mtron | motronsb | Spreading Seas breaks up the three Urza lands, and Pyroclasm stops working once two lords are out.
mdelver > mmerfolk | modelvsb | A small edge. Cheap removal keeps the lords off the table, but mind Relic of Progenitus.
mmerfolk > mjeskai | | Aether Vial and Cavern of Souls get around the counterspells, and Kira protects from the removal.
mabzan > mmerfolk | moenemy | Removal plus large attackers, and black removal answers Master of Waves.
mabzan > mdelver | modelver modelvsb | One win in nine for Delver in the recorded matches. Lingering Souls and Path to Exile are the reasons.
mtron > mabzan | moqs | It goes over the top. A deck that trades one for one has no plan for Karn, Wurmcoil Engine and Ugin.
minfect > mabzan | moinf | Positive in the primer author's testing. Their removal is good, but you are faster than their threats.
mabzan > mzoo | | Siege Rhino outsizes nearly everything they have, and each one gains three life.
mjeskai = mdelver | modelvsb | The Delver guide gives Jeskai the first game and Delver the two after it. Land drops and counterspell wars decide it.
mjeskai = mtron | motron | Early Snapcaster Mages and Geist of Saint Traft can win before the big spells. If they don't, nothing will.
minfect > mtron | motron | All pressure, and poison on turn two or three, even through Pyroclasm.
mzoo > minfect | moinf moqs | The Infect primer calls it likely its worst matchup. Lightning Bolt and quick creatures force it to defend.
mzoo > mtron | motronsb | Tron's own sideboard guide takes Pyroclasm out: too many creatures live through it.
mjeskai > minfect | moqs | A dozen cheap removal spells at instant speed. Fire them when Infect is out of mana.
phumans > pdredge | pfmc | 22 wins to 11 in London. A fast clock with flying creatures races well, although the Humans primer calls it even.
phumans > pscales | pfmc | 14 to 8 in London. Reflector Mage undoes a creature full of counters. The Scales primer sees it the other way around.
phumans > ptwin | | Meddling Mage names Splinter Twin, Kitesail Freebooter takes it, and the creatures keep attacking meanwhile.
phumans > ptitan | | Titanshift has few early blockers, and Meddling Mage can name Scapeshift or Primeval Titan.
puw > phumans | pfmc pftop | 21 to 16 in London. Supreme Verdict sweeps the table, and the planeswalkers finish it.
pshadow > phumans | pfmc pfshadow | 13 to 10 in London. Death's Shadow plays as a control deck here, with cheap removal for everything.
pjund > phumans | pfhumans | The Humans primer calls Jund a tough one. Every card in Jund kills a creature or takes a card.
pspirits > phumans | pfspirits | More lords and more flying creatures. Hold the ground and win in the air.
phumans = ptron | pfmc pftop pfhumans | 32 to 31 in London. If Humans doesn't win early, Oblivion Stone or Ugin ends it.
phumans = pphoenix | pfmc pfphx | 24 to 21 in London. Thing in the Ice returns the whole Humans table to hand if it gets to turn over.
pphoenix > pjund | pfmc pfphx | 6 to 3 in London. Removal and discard don't stop a bird that keeps coming back.
pphoenix > pspirits | pfspirits | The Spirits guide calls it the worst matchup for that deck. Cheap burn kills every early creature.
pdredge > pphoenix | pfmc pfdredge | 20 to 15 in London. Dredge brings back more creatures than Phoenix can burn.
puw > pphoenix | pfmc | 22 to 13 in London. Path to Exile takes a Phoenix for good, and Teferi puts Thing in the Ice away.
pshadow > pphoenix | pfmc pfphx | 17 to 13 in London. Big creatures early, with Stubborn Denial behind them.
pburn > pphoenix | pfphx pfburn | Both writers agree. Phoenix spends its first turns drawing cards, and Burn spends them on damage.
pscales > pphoenix | pfmc | 13 to 9 in London, though the Phoenix guide likes its side thanks to Thing in the Ice.
pphoenix = ptron | pfmc pfphx | 25 to 24 in London. Phoenix has to win before the first big spell stays in play.
pshadow > ptron | pfmc | 16 to 12 in London. Discard, a fast clock and Stubborn Denial for Karn.
pshadow > puw | pfmc | 13 to 9 in London. One large creature behind Stubborn Denial is hard to answer in time.
pshadow > pburn | pfshadow pfburn | Both writers say so. Burn does the work of shrinking your life, then a huge Shadow blocks and ends it.
pshadow > pjund | pfshadow | One threat that stays usually wins. Snapcaster Mage and Kolaghan's Command win the long game.
pshadow > pscales | pfmc | 7 to 5 in London. Fatal Push kills nearly everything, as long as it comes before the counters do.
ptitan > pshadow | pfshadow pftitan17 | The Shadow guide calls it tough. A low life total and Valakut don't go together.
pdredge > pshadow | pfmc | 5 to 3 in London, a small sample. Spot removal does little to creatures that return.
pshadow = pspirits | pfspirits | The Spirits guide calls it shaky. It depends on who keeps creatures on the table.
pdredge > pburn | pfdredge pfburn | Both writers agree. The free creatures block, and Conflagrate clears the way. Rest in Peace changes it.
pdredge > pjund | | One for one removal is a losing trade against creatures that come back for nothing.
ptron > pdredge | pfmc pfdredge | 14 to 9 in London. Relic of Progenitus is in the main deck, and Dredge is a turn slow.
puw > pdredge | pfmc | 9 to 5 in London. Exile effects and Rest in Peace leave nothing to bring back.
ptitan > pdredge | pftitan | Dredge has little to stop the combo with, and the Titan deck gets better every turn.
pdredge = pscales | pfmc pfdredge | 7 to 8 in London, and the Dredge writer calls it a middle matchup.
pdredge = pspirits | pfspirits | The Spirits guide calls it extremely close. Two Drogskol Captains win the race.
ptron > pscales | pfmc pfscales | 14 to 10 in London. Oblivion Stone and Ugin clear the table, so Scales has to be very fast.
ptron > pspirits | pfspirits | The Spirits guide calls it not great. A turn three Karn on the play often decides it.
ptron > puw | pfmc pftop | 22 to 19 in London. The threats are bigger than the answers.
ptron > ppod | pfpod | The Pod primer calls it a nightmare. Relic of Progenitus and Wurmcoil Engine undo the whole plan.
ptitan > ptron | pftitan | Tron can hardly stop the combo in the first game. Only a turn three Karn is a problem.
ptwin > ptron | | Tron has few ways to stop a turn four kill, and Remand on an early Karn is a whole turn won.
pburn > ptron | | Tron doesn't affect the table before turn three, and Burn is halfway there by then.
ptitan > puw | pftitan | Control puts little pressure on. Make land drops, then force one spell through Mana Leak.
ptitan > pjund | pftitan | Good inevitability in a long game. Only discard followed by an early Tarmogoyf is dangerous.
ptitan > ppod | pftitan pfpod | Creature decks have little to say against the combo, and the Pod primer calls it hard too.
ptitan > pscales | pfmc | The one Scapeshift deck in London was 3 to 0. Each Valakut trigger removes a creature.
pburn > ptitan | pftitan | Slightly. The Titan deck struggles to steady itself against early creatures and burn.
ptwin > ptitan | | Twin is as fast, and it has Remand and Dispel for the turn that matters.
pscales > ppod | | Walking Ballista shoots the mana creatures and Melira, and Hangarback Walker doesn't mind trading.
puw = pscales | pfmc pfscales | 5 to 6 in London. The Scales primer fears the sweepers, so Evolutionary Leap comes in.
pburn = pscales | pfburn | The Burn guide calls it close. Kill Steel Overseer and Arcbound Ravager while they are small.
pburn > puw | pfburn | The Burn guide likes it. Control has few ways to gain life and slow threats.
pspirits > puw | pfspirits | Another good one for Spirits. Aether Vial and flash creatures get past the counterspells.
ppod > puw | pfpod14 | Creatures that leave something behind win a war of attrition, and Birthing Pod makes one every turn.
puw = pjund | pfmc | 3 to 2 in London, too few to say much. Whoever keeps a planeswalker wins.
pburn = pspirits | pfspirits pfburn | Both guides call it close. Kill the early creatures, or the lords take over.
pburn = phumans | pfburn | The Burn guide calls it close. Auriok Champion after sideboarding is a wall.
ptwin > pburn | moqs moburn | Turn four is fast enough, and Deceiver Exarch survives a Lightning Bolt. These articles are from 2015.
pjund > ptwin | moqs | Discard takes the combo out of the hand, and the removal takes it off the table. The article is from 2015.
ppod > pjund | pfpod | Slightly, if played well. Kitchen Finks and Voice of Resurgence make bad targets.
ptron > pjund | | Jund kills creatures, and Tron's threats aren't creatures that die to its removal.
ptwin = ppod | pfpod14 pfpod | Twin has the first game. After sideboarding Pod has discard, Path to Exile and Slaughter Pact.
pspirits = pscales | pfspirits | The first game is miserable for Spirits. Stony Silence makes it a slight favorite after.`;
  PM.MATCHES = M.trim().split('\n').map(l => { const [h, src, ...t] = l.split('|').map(s => s.trim()), [, a, s, b] = h.match(/^(\w+) ([>=]) (\w+)$/); return { a, b, even: s === '=', src: src ? src.split(' ') : [], text: t.join('|') }; });
  PM.matchups = (k, among) => { const r = { good: [], bad: [], close: [] }; for (const m of PM.MATCHES) if ((m.a === k || m.b === k) && (!among || among.includes(m.a === k ? m.b : m.a))) r[m.even ? 'close' : m.a === k ? 'good' : 'bad'].push({ foe: m.a === k ? m.b : m.a, text: m.text, src: m.src }); return r; };

  // Per deck: short name of the style, how it plays, tips, extra sources, and plans written as "deck | out | in | why".
  PM.GUIDES = {};
  const G = (k, style, how, tips, src, plans) => { PM.GUIDES[k] = { style, how, tips, src: src ? src.split(' ') : [], plans: plans.trim().split('\n').map(l => { const [foe, out, inn, why] = l.split('|').map(s => s.trim()), list = s => Object.fromEntries(s.split(/, (?=\d)/).map(x => { const m = x.match(/^(\d+) (.+)$/); return [m[2], +m[1]]; })); return { foe, out: list(out), in: list(inn), why }; }) }; };

  G('stiflenought', 'Combo with a wall of counterspells', ['Phyrexian Dreadnought is a 12/12 for one mana that wants to be sacrificed when it arrives. Stifle counters that trigger and Vision Charm phases the Dreadnought out until the trigger has passed, so either one leaves you with a creature that wins in two attacks.', 'The rest of the deck draws cards and protects the plan. Foil, Daze, Gush, Thwart and Misdirection all cost no mana, so you can go for it early and still say no.'],
    ['Against decks with little removal, go fast. Against removal and counterspells, wait until you can protect the Dreadnought.', 'Vision Charm is also an answer to Swords to Plowshares: phase the Dreadnought out in response.', 'Stifle is strong on its own. Use it on fetch lands, Wasteland, storm and big arrival triggers when you hold extra copies.'], 'stifle events draftsim', `
sligh | 2 Flash of Insight, 1 Thwart, 1 Boomerang | 2 Hydroblast, 1 Blue Elemental Blast, 1 Powder Keg | Close the game out fast. Save a blast for Overload, not for the first Lightning Bolt.
goblins | 2 Flash of Insight, 1 Thwart, 1 Boomerang, 2 Impulse | 2 Hydroblast, 1 Blue Elemental Blast, 1 Powder Keg, 2 Essence Flare | Goblin Lackey must not connect. Powder Keg on one or two clears most of the table.
landstill | 2 Daze, 1 Powder Keg, 1 Boomerang | 2 Brain Freeze, 2 Back to Basics | Play the slow game. Brain Freeze wins without a Dreadnought, and Back to Basics punishes all the special lands.
enchantress | 2 Daze, 1 Misdirection, 1 Powder Keg | 3 Annul, 1 Chain of Vapor | Daze is poor against Wild Growth. Annul the first Argothian engine piece or the Seal of Cleansing in your way.
psychatog | 1 Powder Keg, 1 Boomerang | 2 Brain Freeze | Both decks see their whole library in a long game, and Brain Freeze is then a real way to win.
elves | 1 Misdirection, 1 Thwart, 2 Flash of Insight | 1 Powder Keg, 3 Essence Flare | Kill Priest of Titania and counter Survival of the Fittest, which finds answers to the Dreadnought.`);

  G('sligh', 'Burn with cheap creatures', ['Every card is worth about three damage, and the job is to add up to 20 before the other deck gets going. Jackal Pup, Mogg Fanatic and Grim Lavamancer do the early damage, and Ball Lightning and Fireblast finish.', 'Cursed Scroll and Barbarian Ring keep dealing damage when the hand is empty, so the deck is better in long games than it looks.'],
    ['Count the damage in your hand each turn. Fireblast can be paid for by sacrificing two Mountains, so four extra damage is almost always there.', 'Burn creatures only when they are mana, a combo piece or a faster clock than yours. Otherwise aim at the player.', 'Goblin Vandal is in the main deck for Phyrexian Dreadnought and artifact decks. It has to attack without being blocked.'], 'burn draftsim', `
stiflenought | 3 Cursed Scroll, 3 Ball Lightning, 1 Sulfuric Vortex | 3 Overload, 4 Red Elemental Blast | Hold a one mana answer at all times. Red Elemental Blast stops Stifle and Vision Charm as well as counterspells.
landstill | 4 Mogg Fanatic, 1 Goblin Vandal | 2 Sulfuric Vortex, 3 Red Elemental Blast | Vortex keeps dealing damage through any number of counterspells and stops Exalted Angel's life.
replenish | 3 Goblin Vandal, 2 Cursed Scroll, 1 Mogg Fanatic, 1 Sulfuric Vortex | 4 Red Elemental Blast, 3 Pyrostatic Pillar | It is a race. A blast on Attunement, Intuition or Hydroblast buys the turn you need.
goblins | 3 Goblin Vandal | 1 Cursed Scroll, 2 Earthquake | Kill Lackey, Piledriver and Warchief on sight.
elves | 3 Goblin Vandal | 2 Earthquake, 1 Cursed Scroll | Earthquake for one or two is the best card in the matchup. Kill every mana creature.
bluestorm | 3 Goblin Vandal, 3 Cursed Scroll, 1 Mogg Fanatic | 4 Red Elemental Blast, 3 Pyrostatic Pillar | Pillar deals two damage for nearly every spell they play, which makes a storm turn deadly for them.`);

  G('goblins', 'Creature rush that never runs out', ['Goblin Lackey, Warchief and Piledriver can end a game by turn four. If they do not, Matron and Ringleader refill the hand and Siege-Gang Commander finishes.', 'This list plays green for Naturalize, which gives it a main deck answer to Phyrexian Dreadnought and to enchantments that would otherwise end the game.'],
    ['Lead with Goblin Lackey whenever you can. One hit often puts Siege-Gang Commander into play on turn two.', 'Matron usually finds Ringleader. Find Sharpshooter against small creatures and Gempalm Incinerator when you need removal.', 'Rishadan Port in their upkeep is worth more than a small creature once you are ahead.'], 'gob draftsim', `
stiflenought | 3 Gempalm Incinerator, 1 Goblin Goon | 2 Pyroblast, 1 Red Elemental Blast, 1 Goblin Tinkerer | Keep Naturalize or a Pyroblast ready for the turn Dreadnought arrives.
enchantress | 3 Gempalm Incinerator, 1 Goblin Goon, 1 Goblin Sharpshooter | 2 Tranquil Domain, 3 Anarchy | Tranquil Domain destroys everything at once. Wait until Solitary Confinement or two engine cards are down.
replenish | 3 Gempalm Incinerator, 1 Goblin Goon, 1 Goblin Sharpshooter, 2 Mogg Fanatic | 3 Tormod's Crypt, 2 Pyroblast, 2 Tranquil Domain | Attack fast and hold the Crypt until Replenish is on its way.
elves | 3 Naturalize | 3 Pyrokinesis | Pyrokinesis costs no mana and kills up to four elves. Goblin Sharpshooter wins the game alone.
whiteweenie | 3 Naturalize | 3 Anarchy | Anarchy destroys all white permanents, which here means the whole table.
reanimator | 3 Naturalize | 3 Tormod's Crypt | Go fast and keep the Crypt untapped from turn one.`);

  G('enchantress', 'Engine that locks you out', ['Argothian Enchantress and Enchantress\'s Presence draw a card for every enchantment you play. Serra\'s Sanctum then makes so much mana that you play most of your deck in a turn or two.', 'Solitary Confinement stops all attacks and damage, and the extra cards pay for it. Opalescence turns the enchantments into creatures to win, and Parallax Wave holds everything else off.'],
    ['Mirri\'s Guile on turn one is the best start. Find a draw engine first and everything else later.', 'Sterling Grove protects your other enchantments and can be traded in for the one card you need.', 'Keep one Replenish for after a Tranquil Domain or a similar sweep. It brings the whole table back.'], 'events draftsim', `
stiflenought | 1 Solitary Confinement, 2 Replenish, 1 Exploration | 3 Xantid Swarm, 1 Swords to Plowshares | Swarm lets you resolve the key turn. Keep a Swords or a Seal for the Dreadnought.
replenish | 3 Swords to Plowshares, 1 Exploration, 1 Solitary Confinement | 2 Tormod's Crypt, 1 Krosan Reclamation, 1 Ray of Revelation, 1 Aura of Silence | Your worst popular matchup. Aura of Silence and a Crypt are how you win it.
sligh | 1 Abeyance, 2 Seal of Cleansing, 1 Aura of Silence | 1 Solitary Confinement, 1 Swords to Plowshares, 1 Karmic Justice, 1 Replenish | Everything points at Solitary Confinement. Keep one Seal for Sulfuric Vortex or Cursed Scroll.
goblins | 1 Abeyance, 3 Seal of Cleansing | 1 Solitary Confinement, 1 Swords to Plowshares, 1 Replenish, 1 Karmic Justice | Expect Tranquil Domain and Anarchy. The third Replenish is for the turn after.
terrageddon | 1 Abeyance, 1 Solitary Confinement | 2 Sacred Ground | Sacred Ground returns the lands that Armageddon and Wasteland take from you.
psychatog | 3 Swords to Plowshares, 1 Exploration | 3 Xantid Swarm, 1 Karmic Justice | Swarm attacks first, then you play your turn in peace.`);

  G('blackaggro', 'Discard, then a fast clock', ['Dark Ritual into Hypnotic Specter on turn one is still one of the best openings in the format. Duress, Cabal Therapy and Ravenous Rats take the hand apart while Withered Wretch and Nantuko Shade attack.', 'It is a deck of fair trades that gets ahead through Graveborn Muse and Bane of the Living, and it is at its best against combo.'],
    ['Play Duress first and use what you saw to name the right card with Cabal Therapy.', 'Ravenous Rats is the ideal creature to sacrifice for the second Therapy.', 'Withered Wretch is graveyard hate in the main deck. Keep two mana open against Replenish, Reanimator and Ill-Gotten Gains.'], 'black draftsim', `
goblins | 4 Duress, 1 Diabolic Edict | 3 Engineered Plague, 2 Plague Spitter | Engineered Plague naming Goblin turns the matchup around. Edict is weak against a crowd.
elves | 4 Duress, 2 Diabolic Edict, 1 Graveborn Muse | 3 Engineered Plague, 2 Perish, 2 Plague Spitter | Plague on Elf, then Perish for whatever is left.
enchantress | 2 Smother, 1 Snuff Out, 2 Bane of the Living, 1 Cursed Scroll | 3 Gloom, 3 Dystopia | Diabolic Edict stays, because Argothian Enchantress cannot be targeted. Black cannot remove an enchantment any other way, so protect Dystopia and keep attacking.
replenish | 2 Smother, 2 Diabolic Edict, 1 Snuff Out, 1 Bane of the Living | 3 Gloom, 3 Dystopia | Gloom makes Replenish, Wave and Swords to Plowshares cost three more. Keep Wretch active.
whiteweenie | 4 Duress, 2 Graveborn Muse, 2 Withered Wretch | 3 Dystopia, 3 Engineered Plague, 2 Plague Spitter | Plague names Soldier here, and Plague Spitter clears the one toughness creatures.
rgaggro | 4 Duress | 2 Perish, 2 Plague Spitter | Kill the Mongrel and trade off the rest. Perish also takes Call of the Herd tokens.`);

  G('landstill', 'Classic blue white control', ['Answer everything, draw more cards, and win at leisure. Standstill punishes the other player for doing anything, and Mishra\'s Factory and Faerie Conclave attack without breaking it.', 'Decree of Justice is the main way to win and can be cycled at the end of their turn. Fact or Fiction and Impulse keep the answers coming.'],
    ['Play Standstill when you are even or ahead on the table, never when a creature is already hitting you.', 'Save Counterspell for the cards you cannot remove later. Swords, Disenchant and Wrath handle the rest.', 'Against combo your Wrath of God and Swords are dead cards, so keep hands with counterspells and pressure from a Factory.'], 'control esper', `
stiflenought | 2 Wrath of God, 1 Humility, 1 Decree of Justice, 1 Standstill | 2 Annul, 3 Meddling Mage | Annul stops the Dreadnought for one mana, and Meddling Mage names it.
sligh | 3 Standstill, 2 Fact or Fiction, 1 Powder Keg, 2 Phyrexian Furnace | 2 Exalted Angel, 2 Blue Elemental Blast, 1 Hydroblast, 1 Circle of Protection: Red, 1 Wrath of God, 1 Annul | Survive first. Exalted Angel is the best card in the matchup, and Annul covers Vortex and Cursed Scroll.
goblins | 3 Standstill, 2 Phyrexian Furnace | 1 Wrath of God, 2 Blue Elemental Blast, 1 Hydroblast, 1 Circle of Protection: Red | A blast for Goblin Lackey, then Wrath of God.
replenish | 2 Wrath of God, 1 Humility, 1 Powder Keg, 2 Decree of Justice | 4 Meddling Mage, 2 Annul | Meddling Mage names Replenish. Expect them to become a creature deck with Exalted Angel, so keep Swords.
elves | 3 Standstill, 2 Disenchant | 1 Wrath of God, 2 Exalted Angel, 2 Annul | Annul is for Survival of the Fittest and Tangle Wire.
terrageddon | 1 Humility, 2 Fact or Fiction | 2 Teferi's Response, 1 Exalted Angel | Teferi's Response counters Wasteland and Port and draws two cards. Never tap low into Armageddon.`);

  G('terrageddon', 'Creatures plus Armageddon', ['Mox Diamond and cheap green creatures put you ahead on the table, and Armageddon then freezes the game. Terravore gets bigger for every land in either graveyard, so your own sweep makes it lethal.', 'Weathered Wayfarer finds lands while you are behind on them, Sylvan Library finds everything else, and Treetop Village is a creature that is also a land.'],
    ['Play a threat first and Armageddon second. A Terravore that arrives after Armageddon is often 8/8 or bigger.', 'Hold back an extra land before you cast Armageddon.', 'Wayfarer works best when you play second. Keep one land fewer than the other player and it finds Wasteland every turn.'], 'geddon events', `
stiflenought | 1 Pyroclasm, 1 Earthquake, 1 Weathered Wayfarer, 1 Call of the Herd | 2 Pyroblast, 1 Red Elemental Blast, 1 Reprisal | Swords, Naturalize and Reprisal all answer the Dreadnought. Do not walk into Daze.
sligh | 3 Armageddon, 2 Naturalize, 1 Sylvan Library | 3 Pyroclasm, 1 Circle of Protection: Red, 1 Zuran Orb, 1 Enlightened Tutor | Library costs life here. The Orb turns spare lands into life and feeds Terravore.
goblins | 2 Naturalize, 1 Seal of Cleansing, 2 Armageddon | 3 Pyroclasm, 1 Circle of Protection: Red, 1 Enlightened Tutor | Pyroclasm clears nearly everything they play while your creatures survive.
replenish | 1 Pyroclasm, 1 Earthquake, 1 Weathered Wayfarer, 3 Swords to Plowshares, 1 Call of the Herd | 2 Ray of Revelation, 1 Aura of Silence, 1 Tormod's Crypt, 2 Pyroblast, 1 Red Elemental Blast | Hold one Swords for Exalted Angel. Ray of Revelation can be used twice.
enchantress | 1 Pyroclasm, 1 Earthquake, 3 Swords to Plowshares | 2 Ray of Revelation, 1 Aura of Silence, 1 Enlightened Tutor, 1 Tormod's Crypt | Armageddon is your best card once Aura of Silence is down.
elves | 3 Armageddon, 2 Naturalize | 3 Pyroclasm, 1 Cursed Totem, 1 Enlightened Tutor | Cursed Totem stops every mana elf, Symbiote and Ranger.`);

  G('oath', 'Mana denial with Terravore', ['Often called Oath Ponza or TerraOath. Sphere of Resistance, Winter\'s Grasp, Thermokarst, Wasteland and Rishadan Port keep the other side from playing real turns.', 'Oath of Druids then puts Terravore into play for free, already huge from all the dead lands. Mishra\'s Factory and Treetop Village attack without counting as creatures on their upkeep, so Oath keeps working for you.'],
    ['On the first turns, a Sphere or a destroyed land is usually better than a creature.', 'Oath only works when they control more creatures than you. Attack with lands and leave the real creatures in hand.', 'The deck has just four real creatures. Protect Terravore from graveyard hate by winning quickly once it is large.'], 'geddon events weenie', `
stiflenought | 4 Oath of Druids | 2 Naturalize, 2 Glowrider | They play one creature, so Oath does little. Tax their spells and keep an answer for Dreadnought.
sligh | 3 Thermokarst, 2 Naturalize | 3 Hail Storm, 1 Circle of Protection: Red, 1 Warmth | Hail Storm clears attackers. Keep Sphere of Resistance, which hurts a deck of one mana spells.
goblins | 3 Thermokarst, 2 Naturalize | 3 Hail Storm, 1 Circle of Protection: Red, 1 Warmth | Oath plus Hail Storm holds the ground until Terravore takes over.
elves | 4 Winter's Grasp, 1 Thermokarst | 3 Hail Storm, 2 Cursed Totem | Totem stops the mana elves, and Hail Storm sweeps an attack.
replenish | 4 Oath of Druids, 2 Swords to Plowshares | 2 Naturalize, 4 Glowrider | Sphere plus Glowrider makes Replenish cost six mana.
whiteweenie | 2 Sphere of Resistance, 2 Thermokarst | 2 Naturalize, 2 Call of the Herd | Naturalize for Aura of Silence. Factory and Treetop Village carry the middle turns.`);

  G('replenish', 'Graveyard combo in one big turn', ['Attunement, Frantic Search and Intuition put Parallax Wave, Opalescence and Decree of Silence into the graveyard. Replenish then returns all of them at once, and Opalescence turns the enchantments into creatures.', 'With Opalescence and two Parallax Wave you can exile every creature on the other side for good. Seal of Cleansing, Swords and Mana Leak keep you alive until then.'],
    ['Attunement goes back to your hand, so it can be used again each turn you can pay for it.', 'You do not need the full set. Opalescence and one large enchantment is often enough against a slow draw.', 'Decree of Silence in play counters the next three spells. It is the card you want against other combo and control decks.'], 'combo events', `
stiflenought | 1 Decree of Silence, 2 Frantic Search | 1 Aura of Silence, 2 Abeyance | Seal and Aura answer the Dreadnought, and Abeyance clears the way for your big turn.
sligh | 2 Decree of Silence, 3 Seal of Cleansing | 2 Hydroblast, 3 Exalted Angel | Exalted Angel wins alone if they spend their burn on you.
goblins | 1 Decree of Silence, 2 Mana Leak, 2 Seal of Cleansing | 2 Hydroblast, 3 Exalted Angel | Swords for Lackey, then a fast combo or an Angel.
landstill | 4 Swords to Plowshares, 1 Seal of Cleansing, 1 Decree of Silence | 2 Abeyance, 4 Meddling Mage | Meddling Mage names Counterspell, and Abeyance forces the combo through.
enchantress | 4 Swords to Plowshares, 1 Decree of Silence | 4 Meddling Mage, 1 Aura of Silence | You are faster. Name Tormod's Crypt or Swords to Plowshares, whichever they need most.
blackaggro | 3 Seal of Cleansing, 2 Mana Leak, 1 Opalescence | 3 Exalted Angel, 3 Tsabo's Web | They will attack your graveyard, so become a creature deck. Tsabo's Web draws a card and shuts off their Factory and Wasteland.`);

  G('madness', 'Free creatures and Survival', ['Careful Study, Wild Mongrel, Frantic Search and Waterfront Bouncer discard cards that want to be discarded. Basking Rootwalla costs nothing, Arrogant Wurm costs three and Roar of the Wurm comes back from the graveyard.', 'Survival of the Fittest and Squee turn that into a steady stream of creatures. Wonder gives the team flying and Anger gives it haste, just by being in the graveyard.'],
    ['Madness only works when a card makes you discard, or at the end of turn with more than seven cards in hand.', 'Discard Rootwalla or Arrogant Wurm in response to something on their turn to play around Counterspell and Wrath of God.', 'With Survival, the usual order is Squee, then Wonder, then whatever attacker you need.'], 'mad', `
stiflenought | 3 Lightning Bolt, 1 Anger, 1 Intuition | 4 Naturalize, 1 Mystic Snake | Pressure first, with Naturalize held for the Dreadnought.
sligh | 2 Daze, 2 Frantic Search | 1 Blue Elemental Blast, 1 Hydroblast, 2 Naturalize | Rootwallas and Wurms block well. Naturalize is for Vortex and Cursed Scroll.
goblins | 2 Daze, 2 Mana Leak, 1 Intuition, 1 Gilded Drake | 2 Pyroclasm, 1 Volcanic Spray, 1 Blue Elemental Blast, 1 Hydroblast, 1 Cave-In | A sweeper on turn two usually wins the game for you, because your creatures come back faster.
elves | 2 Daze, 2 Mana Leak, 1 Intuition | 2 Pyroclasm, 1 Volcanic Spray, 2 Cave-In | Sweep the mana elves and keep attacking in the air with Wonder.
enchantress | 3 Lightning Bolt, 1 Gilded Drake, 1 Waterfront Bouncer, 1 Anger | 4 Naturalize, 2 Reverent Silence | Reverent Silence costs no mana if you control a Forest. Take your own Survival into account.
blackaggro | 2 Daze, 1 Intuition | 2 Pyroclasm, 1 Volcanic Spray | Survival with Squee beats discard. Keep the creature count high.`);

  G('survival', 'Toolbox with the Opposition lock', ['Mana elves and Birds lead to a second turn Survival of the Fittest or a third turn Opposition. Survival turns every creature into the one you need, and Opposition taps the other side\'s lands or creatures each turn.', 'Deranged Hermit makes five creatures at once for Opposition. Natural Order can fetch Phantom Nishoba, Tradewind Rider returns permanents to hand, and Masticore controls small creatures.'],
    ['Use Opposition in their upkeep to tap lands, or before attacks to tap creatures.', 'Squee and Genesis make Survival free over a long game, so find one of them early.', 'Do not run into a sweeper. Three or four creatures are enough for Opposition to do its job.'], 'recsur events', `
stiflenought | 1 Phantom Nishoba, 2 Natural Order, 1 Winter Orb, 1 Masticore, 1 Wall of Roots | 4 Xantid Swarm, 1 Nantuko Vigilante, 1 Naturalize | Swarm forces Survival through. Vigilante turned face up cannot be countered, only Stifled.
sligh | 2 Tradewind Rider, 1 Winter Orb, 1 Waterfront Bouncer | 1 Triskelion, 3 Naturalize | Phantom Nishoba wins the game. Naturalize covers Cursed Scroll and Vortex.
goblins | 1 Winter Orb, 1 Gilded Drake | 1 Triskelion, 1 Naturalize | Masticore and Triskelion shoot down the team. Walls buy the time.
replenish | 3 Wall of Roots, 1 Masticore, 1 Phantom Nishoba, 1 Gilded Drake, 1 Waterfront Bouncer | 4 Naturalize, 1 Nantuko Vigilante, 2 Tormod's Crypt | Hold the Crypt until Replenish is cast.
landstill | 3 Wall of Roots, 1 Phantom Nishoba, 1 Gilded Drake | 4 Xantid Swarm, 1 Nantuko Vigilante | Swarm attacks, then Opposition or Survival resolves.
enchantress | 3 Wall of Roots, 1 Masticore, 1 Gilded Drake | 4 Naturalize, 1 Nantuko Vigilante | Opposition on Serra's Sanctum in their upkeep takes the whole engine off line.`);

  G('rock', 'Black green trades', ['Take a card with Duress or Cabal Therapy, kill what lands, then win with Blastoderm, Ravenous Baloth and Call of the Herd. Pernicious Deed is the card that holds the deck together, because it answers almost anything.', 'Birds and Llanowar Elves speed all of that up by a turn. Treetop Village and Recurring Nightmare keep the pressure on in long games.'],
    ['It beats creature decks and struggles with combo, so keep hands with discard against unknown opponents.', 'Set Pernicious Deed for two or three and leave your Blastoderm out of reach. Your own mana creatures are a fair price.', 'Spare Birds and Elves are the best cards to sacrifice for the second Cabal Therapy.'], 'rock', `
stiflenought | 3 Ravenous Baloth, 1 Deranged Hermit, 1 Krosan Tusker | 2 Naturalize, 1 Smother, 1 Duress, 1 Withered Wretch | Every removal spell in the deck kills the Dreadnought. Take their protection first.
sligh | 3 Duress, 1 Graveborn Muse | 1 Ravenous Baloth, 1 Smother, 2 Naturalize | Muse costs life, so one can go. Naturalize is for Vortex and Cursed Scroll.
goblins | 3 Duress, 2 Graveborn Muse | 3 Engineered Plague, 1 Smother, 1 Ravenous Baloth | Plague naming Goblin on turn two or three nearly ends it.
replenish | 2 Smother, 1 Diabolic Edict, 1 Chainer's Edict, 1 Deranged Hermit, 1 Krosan Tusker, 2 Ravenous Baloth, 1 Yavimaya Elder | 2 Naturalize, 2 Tranquil Domain, 2 Tormod's Crypt, 2 Withered Wretch, 1 Duress | Your hardest popular matchup. Discard plus one piece of graveyard hate, then attack fast.
enchantress | 2 Smother, 1 Krosan Tusker, 1 Yavimaya Elder, 1 Ravenous Baloth | 2 Naturalize, 2 Tranquil Domain, 1 Duress | Pernicious Deed is already excellent. Domain destroys everything that is left.
elves | 3 Duress, 1 Krosan Tusker | 3 Engineered Plague, 1 Smother | Plague naming Elf, and Deed for one.`);

  G('breakfast', 'Hermit Druid combo', ['Activate Hermit Druid with no basic land in the deck and your whole library goes to the graveyard. Shallow Grave, Unearth, Animate Dead and Krosan Reclamation then turn that into a win, sometimes on turn two.', 'Survival of the Fittest with Volrath\'s Shapeshifter is the second combo. The Shapeshifter copies whatever creature is on top of your graveyard, so Survival can make it Phyrexian Devourer, Triskelion or Akroma.'],
    ['Cabal Therapy is protection. Check their hand before you commit.', 'Worked example: Shapeshifter becomes Phyrexian Devourer, gathers counters, then becomes Triskelion and shoots them away.', 'Hermit Druid has to wait a turn. If you expect removal, Survival is the safer way in.'], 'combo weenie', `
stiflenought | 3 Wall of Roots, 1 Battlefield Scrounger, 1 Coffin Purge | 2 Xantid Swarm, 2 Duress, 1 Uktabi Orangutan | Clear the way before you commit. Orangutan is a Survival target for the Dreadnought.
sligh | 1 Coffin Purge, 1 Krosan Reclamation, 1 Battlefield Scrounger, 1 Cabal Therapy | 3 Pyroclasm, 1 Ghitu Slinger | You are usually a turn faster, but your lands hurt you. Mulligan slow hands.
goblins | 1 Coffin Purge, 1 Battlefield Scrounger, 2 Cabal Therapy | 3 Pyroclasm, 1 Ghitu Slinger | Pyroclasm buys the turn you need.
blackaggro | 1 Coffin Purge, 1 Battlefield Scrounger, 1 Palinchron | 1 Ghitu Slinger, 2 Duress | One of the hardest matchups. Lead with Survival, not Hermit Druid.
landstill | 3 Wall of Roots, 1 Battlefield Scrounger | 2 Xantid Swarm, 2 Duress | Swarm and discard, then go for it when they tap mana.
enchantress | 3 Wall of Roots, 1 Battlefield Scrounger | 2 Naturalize, 1 Ray of Revelation, 1 Monk Realist | They have little to stop you except Swords to Plowshares and Solitary Confinement.`);

  G('stasis', 'The lock', ['Stasis stops both players from untapping. Forsaken City untaps anyway if you exile a card from your hand each turn, and Gush returns Islands to replay, so you can keep paying for it when they cannot do anything.', 'Black Vise is the main way to win, because a locked player keeps a full hand. Chain of Vapor returns your own Stasis at the end of their turn so that you untap normally and play it again.'],
    ['Get Black Vise down on turn one when you can. It deals the most damage in the first turns.', 'Play Stasis when their lands are tapped, ideally on your own turn after they spent their mana.', 'Root Maze makes their new lands enter tapped, which closes the last way out of the lock.'], 'control', `
sligh | 2 Root Maze, 1 Mana Short, 1 Upheaval, 1 Cephalid Coliseum, 2 Daze | 3 Blue Elemental Blast, 3 Chill, 1 Powder Keg | Chill followed by Stasis is close to unbeatable for a red deck.
goblins | 1 Mana Short, 1 Upheaval, 1 Cephalid Coliseum, 3 Black Vise | 3 Blue Elemental Blast, 3 Chill | They play their hand out fast, so Black Vise does little. Counter Lackey at any cost.
stiflenought | 2 Root Maze, 1 Mana Short | 3 Annul | Annul is a one mana answer to the Dreadnought. Stasis also stops it from attacking twice.
elves | 1 Mana Short, 1 Flash of Insight, 1 Cephalid Coliseum | 2 Cursed Totem, 1 Powder Keg | Cursed Totem stops Quirion Ranger, the card that breaks your lock.
psychatog | 2 Root Maze, 1 Cephalid Coliseum | 2 Gaea's Blessing, 1 Brain Freeze | A long counterspell fight. Black Vise early, Brain Freeze late.
enchantress | 1 Mana Short, 1 Cephalid Coliseum, 1 Daze | 3 Annul | Annul the draw engine and Seal of Cleansing.`);

  G('elves', 'Mana flood into Hermits', ['Every elf makes mana or draws a card, and Priest of Titania and Gaea\'s Cradle turn five small creatures into ten mana. Deranged Hermit then makes an army, and Tangle Wire keeps the other side from answering.', 'Survival of the Fittest finds the missing piece in every game: Hermit to win, Masticore against small creatures, Nantuko Vigilante for artifacts and enchantments, and Anger for a surprise attack.'],
    ['Quirion Ranger and Wirewood Symbiote both untap a mana creature. With Priest of Titania each is worth three or more mana.', 'Return Multani\'s Acolyte with Symbiote to draw another card and avoid its echo cost.', 'Play around sweepers with Survival. Keep two creature cards in hand once the table is good enough.'], 'events', `
stiflenought | 1 Masticore, 1 Anger, 1 Yavimaya Granger | 1 Uktabi Orangutan, 2 Naturalize | Orangutan with Survival is a common answer to the Dreadnought.
replenish | 1 Masticore, 2 Wall of Roots, 1 Nantuko Vigilante | 2 Tormod's Crypt, 2 Naturalize | Your hardest popular matchup. Tangle Wire on turn two or three, with a Crypt behind it.
sligh | 4 Tangle Wire | 1 Genesis, 1 Goblin Sharpshooter, 1 Thornscape Battlemage, 1 Skyshroud Poacher | Genesis outlasts the burn. Play around Earthquake.
landstill | 2 Wall of Roots, 1 Masticore | 2 Rishadan Port, 1 Genesis | Attack their mana and never play more than you need into Wrath of God.
enchantress | 2 Wall of Roots, 1 Masticore, 1 Yavimaya Granger | 2 Naturalize, 1 Tranquil Domain, 1 Nantuko Vigilante | Tangle Wire buys the turns that Deranged Hermit needs.
rock | 4 Tangle Wire | 1 Genesis, 1 Uktabi Orangutan, 1 Nantuko Vigilante, 1 Skyshroud Poacher | Everything is about beating Pernicious Deed. Vigilante destroys it, and Genesis rebuilds.`);

  G('rgaggro', 'Efficient creatures and burn', ['Basking Rootwalla, Mogg Fanatic, Grim Lavamancer and Wild Mongrel start the attack, Lightning Bolt and Incinerate clear the way, and Call of the Herd gives two creatures for one card.', 'Three Naturalize in the main deck are what set it apart from other red decks: Phyrexian Dreadnought, Stasis, Survival and Oath of Druids can all be answered in the first game.'],
    ['Wild Mongrel lets you discard Rootwalla to put it into play for free, and Call of the Herd to use from the graveyard.', 'Sylvan Library is worth paying life for only when you are ahead.', 'Grim Lavamancer runs on fetch lands, Wasteland and used burn. Leave two cards in the graveyard for it.'], 'gruul stifle', `
stiflenought | 4 Mogg Fanatic, 2 Seal of Fire | 4 Pyroblast, 1 Red Elemental Blast, 1 Naturalize | Pyroblast stops Stifle, Vision Charm and every counterspell.
goblins | 2 Naturalize | 2 Simoon | Simoon hits only their side. Keep a Lightning Bolt for Goblin Lackey.
enchantress | 4 Mogg Fanatic, 1 Seal of Fire | 4 Tranquil Domain, 1 Naturalize | Attack, make them build, then clear all of it with one Domain.
replenish | 4 Mogg Fanatic, 2 Seal of Fire, 4 Call of the Herd | 3 Tormod's Crypt, 4 Pyroblast, 3 Tranquil Domain | Fast attackers, a Crypt and a Pyroblast. Call of the Herd is too slow here.
psychatog | 4 Mogg Fanatic, 2 Seal of Fire, 1 Naturalize | 4 Pyroblast, 3 Tormod's Crypt | A Crypt in response to Psychatog growing often wins the fight on the table.
elves | 2 Naturalize | 2 Simoon | Simoon clears the mana elves. The third Naturalize stays for Survival of the Fittest and Tangle Wire.`);

  G('psychatog', 'Blue black control with a one hit finish', ['Counter what matters, remove what lands, and draw cards with Accumulated Knowledge, Impulse and Gush. Psychatog then eats your hand and graveyard and often wins in a single attack.', 'Gush is the key card. It costs nothing, draws two and puts cards into the graveyard, and the returned Islands feed Foil or Psychatog itself.'],
    ['Count before you attack: each card in hand is worth one, and each two cards in the graveyard are worth one.', 'There is no hurry. Psychatog is best with ten or more cards in the graveyard and a counterspell in hand.', 'Sickening Dreams clears a wide table and fills the graveyard at the same moment.'], 'tog draftsim', `
stiflenought | 2 Sickening Dreams, 1 Ghastly Demise, 1 Powder Keg | 3 Annul, 1 Duress | Annul the Dreadnought. You can afford the long game.
sligh | 1 Circular Logic, 2 Accumulated Knowledge, 1 Fact or Fiction | 3 Blue Elemental Blast, 1 Hydroblast | Stay above ten life and win quickly once Psychatog lands.
goblins | 3 Duress, 1 Circular Logic, 1 Fact or Fiction, 1 Chain of Vapor | 2 Engineered Plague, 3 Blue Elemental Blast, 1 Hydroblast | Plague naming Goblin and Sickening Dreams do most of the work.
enchantress | 2 Sickening Dreams, 2 Smother, 1 Ghastly Demise | 3 Annul, 1 Duress, 1 Haunting Echoes | Your removal is dead. Counter the draw engine.
landstill | 2 Sickening Dreams, 1 Ghastly Demise, 1 Smother | 2 Tsabo's Web, 1 Duress, 1 Haunting Echoes | Tsabo's Web shuts off Mishra's Factory, Conclave and Dust Bowl. Echoes ends a long game.
replenish | 2 Sickening Dreams, 2 Smother, 1 Ghastly Demise | 3 Annul, 1 Duress, 1 Haunting Echoes | Haunting Echoes with the combo in their graveyard is game over.`);

  G('blackcontrol', 'Discard with The Rack', ['Empty the other player\'s hand with Duress, Funeral Charm, Chain of Smog and Hypnotic Specter, and then make them pay for it. The Rack deals up to three damage every turn to a player with no cards, and Bottomless Pit makes sure it stays that way.', 'Emptying a hand does not win by itself. You need a Rack, a Specter, a Cursed Scroll or Mishra\'s Factory to end the game before they draw out of it.'],
    ['Dark Ritual is for the first two turns: Specter, Bottomless Pit or two discard spells at once.', 'Funeral Charm can make them discard in their draw step, once their hand is empty.', 'Cursed Scroll is at its best when your own hand is down to one card.'], 'rack black', `
goblins | 4 The Rack, 2 Chain of Smog | 3 Engineered Plague, 2 Black Knight, 1 Drain Life | They empty their own hand anyway. Plague naming Goblin is the plan.
elves | 4 The Rack, 1 Stupor | 3 Engineered Plague, 1 Ensnaring Bridge, 1 Drain Life | Plague naming Elf and an Ensnaring Bridge with your hand empty.
enchantress | 2 Smother, 1 Funeral Charm, 1 Chain of Smog, 1 Cursed Scroll | 2 Gloom, 3 Dystopia | The Edicts stay, because Argothian Enchantress cannot be targeted. Dystopia is your only way to remove an enchantment, so play it early and protect it with discard.
replenish | 2 Smother, 1 Diabolic Edict, 1 Chainer's Edict, 1 Cursed Scroll, 1 Phyrexian Arena, 1 Funeral Charm | 2 Gloom, 2 Tormod's Crypt, 1 Withered Wretch, 2 Dystopia | Discard fills their graveyard for them, so a Crypt is a must.
reanimator | 2 Cursed Scroll, 1 Phyrexian Arena, 1 Funeral Charm | 2 Tormod's Crypt, 1 Withered Wretch, 1 Ensnaring Bridge | Take the reanimation spell, not the creature. Edicts answer what gets through.
whiteweenie | 4 The Rack, 1 Stupor, 1 Bottomless Pit | 3 Dystopia, 3 Engineered Plague | Plague names Soldier, and Dystopia eats a creature each turn.`);

  G('bwcontrol', 'Trade everything, then win late', ['Duress, Gerrard\'s Verdict, Vindicate, Swords to Plowshares and Wrath of God trade one for one or better with almost anything. Skeletal Scrying refills your hand from the graveyard.', 'Exalted Angel, Eternal Dragon and Decree of Justice are all hard to answer and all useful on turn three or turn ten. Eternal Dragon also finds Plains early on.'],
    ['Exalted Angel face down on turn three and face up on turn four is the best plan in most matchups.', 'Without counterspells you have to be proactive. Use Duress before the big turn, not after it.', 'Decree of Justice can be cycled at the end of their turn for soldiers and a card.'], 'control events', `
sligh | 4 Duress, 1 Phyrexian Furnace, 1 Skeletal Scrying | 2 Circle of Protection: Red, 1 Warmth, 1 Enlightened Tutor, 1 Infest, 1 Seal of Cleansing | Scrying costs life, so go easy on it. The Seal is for Vortex and Cursed Scroll.
goblins | 4 Duress, 1 Phyrexian Furnace | 2 Engineered Plague, 1 Infest, 2 Circle of Protection: Red | Plague naming Goblin, then Wrath of God.
stiflenought | 2 Wrath of God, 1 Phyrexian Furnace | 1 Disenchant, 1 Seal of Cleansing, 1 Enlightened Tutor | Eleven cards already remove a Dreadnought. Take Stifle and counterspells with Duress.
replenish | 2 Wrath of God, 1 Smother, 2 Decree of Justice, 1 Eternal Dragon | 1 Tormod's Crypt, 1 Haunting Echoes, 1 Scour, 1 Disenchant, 1 Seal of Cleansing, 1 Enlightened Tutor | Scour takes every copy of an enchantment out of the deck.
landstill | 2 Wrath of God, 1 Smother | 1 Phyrexian Arena, 1 Sacred Ground, 1 Haunting Echoes | Arena draws more than they can counter. Swords still answers Factory and Angel.
enchantress | 2 Wrath of God, 1 Smother, 3 Swords to Plowshares | 1 Scour, 1 Disenchant, 1 Seal of Cleansing, 1 Enlightened Tutor, 1 Haunting Echoes, 1 Phyrexian Arena | Swords cannot target Argothian Enchantress, so one is enough, for a creature made by Opalescence.`);

  G('whiteweenie', 'Fast white creatures and mana denial', ['Savannah Lions and Mother of Runes start on turn one, Silver Knight, Soltari Priest and Whipcorder follow, and Rishadan Port slows everything the other side wants to do.', 'Exalted Angel is the late game. Swords to Plowshares, Aura of Silence, Seal of Cleansing and Parallax Wave mean the deck has main deck answers to most strategies in the format.'],
    ['You are the beatdown against blue decks and control, and the control deck against burn.', 'Keep Mother of Runes home and protect the creature that wins the game.', 'Parallax Wave can take all blockers away for one lethal attack, or save your team from Wrath of God.'], 'weenie', `
sligh | 3 Aura of Silence, 2 Parallax Wave, 2 Seal of Cleansing | 2 Mystic Crusader, 3 True Believer, 2 Worship | True Believer stops burn aimed at you. Worship with a creature that has protection from red is very hard for them to beat.
goblins | 3 Aura of Silence, 2 Seal of Cleansing | 2 Mystic Crusader, 2 Worship, 1 Armageddon | Swords is for Lackey. Armageddon when you are ahead ends the game.
stiflenought | 2 Parallax Wave, 2 Soltari Champion | 3 Abolish, 1 True Believer | Abolish costs no mana if you discard a Plains. Time your answers around Daze and Vision Charm.
replenish | 4 Exalted Angel, 4 Swords to Plowshares | 3 Tormod's Crypt, 2 Armageddon, 3 Abolish | Mana denial, a Crypt and a fast clock. Bring some Swords back in if they switch to their own Exalted Angel.
elves | 4 Rishadan Port | 2 Worship, 2 Armageddon | The primer advises against bending the deck for this one. Kill Priest of Titania and race.
landstill | 2 Seal of Cleansing, 2 Parallax Wave | 2 Armageddon, 2 Mystic Crusader | Two or three threats, then Armageddon. Do not add a fourth creature into Wrath of God.`);

  G('grow', 'One small creature that grows', ['Quirion Dryad gets a counter for every blue, white, red or black spell you play. With Gush, Opt, Portent and free counterspells, a two mana 1/1 is often 5/5 or bigger two turns later.', 'The deck runs on few lands and Mox Diamond because the spells are so cheap. Armageddon when a large Dryad is on the table is close to a won game, and Psychatog is the second threat.'],
    ['Wait to play the Dryad until you can protect it or play two more spells the same turn.', 'Gush with Islands you have already tapped, and replay one of them.', 'Against removal, hold the Dryad back and win with card draw and Psychatog first.'], '', `
stiflenought | 2 Armageddon, 2 Fire // Ice | 1 Seal of Cleansing, 3 Meddling Mage | Swords to Plowshares answers a Dreadnought, and Mage names Stifle or the Dreadnought itself.
sligh | 2 Armageddon, 2 Foil, 1 Mox Diamond | 2 Hydroblast, 1 Warmth, 2 Call of the Herd | Race with a large Dryad. City of Brass costs you more than usual here.
goblins | 2 Armageddon, 2 Foil, 2 Daze | 2 Pyroclasm, 2 Hydroblast, 1 Warmth, 1 Call of the Herd | Pyroclasm before the Dryad, not after.
replenish | 2 Fire // Ice, 4 Swords to Plowshares | 3 Meddling Mage, 1 Phyrexian Furnace, 1 Ray of Revelation, 1 Tranquil Domain | Mage naming Replenish, then attack. Put a Swords or two back if you see Exalted Angel.
enchantress | 2 Fire // Ice, 4 Swords to Plowshares | 1 Seal of Cleansing, 1 Ray of Revelation, 1 Tranquil Domain, 3 Meddling Mage | Counter the first draw engine. Armageddon wins the game from there.
rock | 2 Daze, 2 Armageddon | 2 Call of the Herd, 1 Phyrexian Furnace, 1 Tranquil Domain | Six creatures is too few against all that removal. Call of the Herd adds four more bodies.`);

  G('redcontrol', 'Land destruction with burn', ['Stone Rain, Pillage, Avalanche Riders, Wasteland and Rishadan Port take the lands away while Mishra\'s Factory and small creatures attack. Burn finishes.', 'Veteran Brawlers is a 4/4 for two mana that attacks only when the other player has no untapped land, which this deck arranges very well.'],
    ['Going first matters more here than for any other red deck. A second turn Stone Rain on the play can decide the game.', 'Hold Wasteland until it costs them a color, not just a land.', 'Use Rishadan Port in their upkeep, and in your own turn before Veteran Brawlers attacks.'], 'ponza', `
stiflenought | 1 Earthquake, 1 Phyrexian Furnace, 2 Grim Lavamancer, 2 Veteran Brawlers | 2 Overload, 2 Pyroblast, 2 Red Elemental Blast | Overload kills the Dreadnought for one mana. Destroy lands around Daze and Gush.
goblins | 4 Veteran Brawlers | 3 Pyroclasm, 1 Nevinyrral's Disk | Kill Lackey and slow them down until Pyroclasm.
elves | 4 Veteran Brawlers, 1 Phyrexian Furnace, 1 Stone Rain | 3 Pyroclasm, 1 Cursed Totem, 2 Nevinyrral's Disk | Mana creatures make land destruction weaker, so clear the creatures first.
enchantress | 1 Earthquake, 2 Grim Lavamancer, 1 Phyrexian Furnace | 2 Anarchy, 2 Nevinyrral's Disk | Disk is the perfect answer. Hit Serra's Sanctum with every land destruction spell you have.
psychatog | 1 Earthquake, 1 Cursed Scroll, 2 Mogg Fanatic | 2 Pyroblast, 2 Red Elemental Blast | Keep them short on lands and they cannot hold enough cards to win a fight.
whiteweenie | 1 Phyrexian Furnace, 2 Grim Lavamancer, 4 Veteran Brawlers | 2 Anarchy, 2 Nevinyrral's Disk, 3 Pyroclasm | Creatures with protection from red ignore burn and Pyroclasm, so Anarchy and Disk are the real answers.`);

  G('reanimator', 'Giant creatures on turn two', ['Put Akroma, Phantom Nishoba or Verdant Force into the graveyard with Putrid Imp, Careful Study or your own Cabal Therapy, and bring it back with Reanimate, Exhume, Animate Dead or Life // Death.', 'Dark Ritual and Lotus Petal make that possible on turn one or two. Therapy and Unmask double as protection.'],
    ['Pick the creature for the matchup: Nishoba against red, Akroma for a fast clock through black and red removal, Verdant Force when chump blockers matter.', 'Reanimate costs you life equal to the creature\'s mana value. Against red, use Exhume or Animate Dead.', 'Exhume returns a creature for both players. Check their graveyard first.'], 'rean', `
sligh | 2 Unmask, 2 Life // Death | 2 Ihsan's Shade, 2 Powder Keg | Nishoba, and nothing else matters. Life // Death costs too much life here.
goblins | 2 Unmask, 2 Life // Death | 4 Oath of Druids | They always have more creatures, so Oath of Druids puts Nishoba or Akroma into play every turn.
whiteweenie | 2 Life // Death, 2 Unmask, 2 Sickening Dreams | 4 Oath of Druids, 2 Ihsan's Shade | Ihsan's Shade has protection from white, so Swords to Plowshares cannot touch it.
landstill | 2 Sickening Dreams, 2 Verdant Force, 1 Phantom Nishoba | 2 Multani, Maro-Sorcerer, 3 Iridescent Angel | Neither of the new creatures can be targeted by Swords to Plowshares. Discard before you go for it.
blackcontrol | 2 Sickening Dreams, 2 Phantom Nishoba, 2 Life // Death | 4 Oath of Druids, 2 Naturalize | Oath needs no graveyard, which gets around Withered Wretch and Tormod's Crypt.
stiflenought | 2 Sickening Dreams, 1 Verdant Force, 1 Life // Death | 2 Naturalize, 2 Powder Keg | Discard first, and hold a Naturalize for the Dreadnought.`);

  G('tinkerfling', 'Artifact combo', ['Find Phyrexian Devourer with Tinker, exile cards from your library to give it counters equal to their mana values, and then sacrifice it. Fling deals its power as damage, and Altar of Dementia puts that many cards from the other library into the graveyard.', 'Ancient Tomb, Crystal Vein and City of Traitors make this possible on turn two or three. Defense Grid makes counterspells cost three more on your turn.'],
    ['The Devourer is sacrificed by its own trigger at seven power. Keep exiling cards in response, then use Fling or the Altar before the trigger resolves.', 'Defense Grid first against blue decks, even if it costs you a turn.', 'Chromatic Sphere and Mind Stone are never dead: both draw a card and both can be sacrificed to Tinker.'], '', `
stiflenought | 1 Tsabo's Web, 4 Mind Stone, 1 Intuition | 2 Red Elemental Blast, 2 Pyroblast, 2 Rushing River | Defense Grid, then a blast to back up Tinker.
sligh | 4 Defense Grid, 1 Tsabo's Web | 2 Hydroblast, 3 Pyroclasm | Your own lands hurt. Win on turn three or hold them off with Pyroclasm.
goblins | 4 Defense Grid, 1 Tsabo's Web | 3 Pyroclasm, 2 Hydroblast | You are a turn faster when Goblin Lackey does not connect.
landstill | 1 Tsabo's Web, 3 Mind Stone | 2 Red Elemental Blast, 2 Pyroblast | Defense Grid is the best card in the matchup.
enchantress | 4 Defense Grid | 4 Rushing River | River returns Solitary Confinement or a Seal of Cleansing at the end of their turn.
replenish | 1 Tsabo's Web, 3 Defense Grid | 2 Tormod's Crypt, 2 Pyroblast | A race between two fast combos. The Crypt costs no mana and slows them more than it slows you.`);

  G('solution', 'Disruption with evasive creatures', ['Mother of Runes, Meddling Mage, Shadowmage Infiltrator and Exalted Angel attack while Duress, Swords to Plowshares, Vindicate and Dromar\'s Charm take the other plan apart.', 'It is a tempo deck. Each creature is also a problem for the other side, and Fact or Fiction restocks. The price is a three color mana base with painful lands.'],
    ['Duress before Meddling Mage, so that you know what to name.', 'Protect the Mage with Mother of Runes. The named card stays locked only while the Mage is in play.', 'Dromar\'s Charm does three jobs: counter a spell, kill a small creature, or gain five life against burn.'], 'control esper jeskai', `
stiflenought | 3 Fact or Fiction, 1 Vindicate | 1 Seal of Cleansing, 2 Lobotomy, 1 Cursed Totem | Mage names Phyrexian Dreadnought. Cut the slow cards.
sligh | 4 Duress, 2 Fact or Fiction | 3 Hydroblast, 1 Circle of Protection: Red, 1 Sphere of Law, 1 Seal of Cleansing | Exalted Angel wins the game. The Seal is for Sulfuric Vortex and Cursed Scroll.
goblins | 4 Duress, 1 Fact or Fiction | 3 Hydroblast, 1 Circle of Protection: Red, 1 Sphere of Law | Swords and Hydroblast for Lackey, and save the Charm for Piledriver.
replenish | 4 Swords to Plowshares, 1 Vindicate | 1 Tormod's Crypt, 2 Lobotomy, 1 Cleansing Meditation, 1 Presence of the Master | Mage names Replenish, and Lobotomy takes every copy. Bring Swords back if they show Exalted Angel.
enchantress | 4 Swords to Plowshares, 1 Dromar's Charm | 1 Presence of the Master, 1 Cleansing Meditation, 1 Seal of Cleansing, 2 Lobotomy | Presence of the Master counters every enchantment they play. Be aggressive behind it.
psychatog | 3 Vindicate, 1 Dromar's Charm | 1 Tormod's Crypt, 2 Lobotomy, 1 Cursed Totem | Cursed Totem means Psychatog can never grow.`);

  G('illgotten', 'Storm through the graveyard', ['Also known as Iggy Pop. Lion\'s Eye Diamond, Lotus Petal, Dark Ritual and Cabal Ritual make the mana, and Ill-Gotten Gains returns three of them to your hand to do it again.', 'After two rounds the storm count is high enough for Brain Freeze to empty the other library. Intuition finds any set of three cards you need.'],
    ['Crack Lion\'s Eye Diamond with Ill-Gotten Gains or Intuition already on the stack, so that the discarded hand comes back.', 'Ill-Gotten Gains also gives the other player three cards. Check their graveyard, and use Tormod\'s Crypt on it first.', 'Arcane Denial and Chain of Vapor protect the turn. Go off when they are tapped low.'], 'combo', `
stiflenought | 2 Infernal Contract, 1 Tormod's Crypt | 2 Chain of Vapor, 1 Mana Short | Mana Short at the end of their turn takes away everything but the free counterspells.
sligh | 2 Deep Analysis, 2 Infernal Contract | 3 Hydroblast, 1 Snuff Out | Life is your clock, so the cards that cost it go out. Blast their first creature.
goblins | 2 Deep Analysis, 2 Arcane Denial | 1 Snuff Out, 1 Smother, 2 Thrashing Wumpus | Kill Goblin Lackey, then race.
blackaggro | 1 Infernal Contract, 1 Arcane Denial, 1 Chain of Vapor | 1 Smother, 2 Thrashing Wumpus | Kill Withered Wretch before you go off. Wumpus also gives you a second plan.
landstill | 1 Infernal Contract, 1 Lotus Petal | 1 Mana Short, 1 Hunting Pack | Take your time. Mana Short on their turn is the way in.
enchantress | 1 Arcane Denial, 2 Deep Analysis | 2 Chain of Vapor, 1 Hunting Pack | Solitary Confinement gives them shroud, so Brain Freeze cannot be aimed at them. Return it with Chain of Vapor first.`);

  G('angryghoul', 'Hermit Druid with a Dreadnought backup', ['With no basic lands in the deck, one Hermit Druid activation puts your whole library into the graveyard. Shallow Grave or Reanimate then returns Sutured Ghoul, which exiles the Dreadnoughts there and becomes enormous, and Dragon Breath gives it haste.', 'The same Phyrexian Dreadnoughts are a second plan with Stifle or Vision Charm. Duress and Cabal Therapy clear the way for either one.'],
    ['Worldly Tutor for Hermit Druid is the usual opening. Find a Dreadnought instead if you already hold Stifle.', 'Hermit Druid has to survive a turn. Duress first when you can.', 'Nearly every land hurts you or runs out, so be quick against red.'], 'weenie burn', `
stiflenought | 1 Krosan Reclamation, 1 Shallow Grave | 1 Stifle, 1 Pyroblast | A mirror of Stifles. Pyroblast and Duress win the fight over the first Dreadnought.
sligh | 1 Cabal Therapy, 3 Duress | 4 Sylvan Safekeeper | Safekeeper protects Hermit Druid from burn by sacrificing a land you do not need.
whiteweenie | 1 Cabal Therapy, 1 Krosan Reclamation, 2 Duress | 4 Sylvan Safekeeper | Swords to Plowshares is what stops you, and Safekeeper stops Swords.
blackaggro | 3 Stifle, 1 Vision Charm | 4 Sylvan Safekeeper | Withered Wretch breaks up the graveyard, so win before it has mana, or ride a Dreadnought.
landstill | 1 Vision Charm, 2 Worldly Tutor | 2 Red Elemental Blast, 1 Pyroblast | The blasts beat counterspells for one mana.
enchantress | 1 Cabal Therapy, 3 Stifle | 3 Chain of Vapor, 1 Ray of Revelation | Chain of Vapor returns Solitary Confinement at the end of their turn.`);

  G('welder', 'Artifact prison', ['Ancient Tomb, City of Traitors and Thran Dynamo put Sphere of Resistance, Tangle Wire and Winter Orb on the table before the other deck can do anything. Your artifacts make mana, so the lock hurts them far more.', 'Goblin Welder swaps artifacts between the table and the graveyard, and Tinker finds the one you need: Karn, Masticore, Triskelion, or Phyrexian Devourer with Altar of Dementia.'],
    ['A turn one Sphere of Resistance is the best opening against almost everything.', 'Tap Winter Orb with Icy Manipulator at the end of their turn so that you untap everything and they do not.', 'Welder can also trade one of their artifacts for a worse one in their graveyard.'], '', `
stiflenought | 1 Mishra's Helix, 1 Icy Manipulator, 1 Phyrexian Furnace | 1 Pyroblast, 1 Red Elemental Blast, 1 Powder Keg | Sphere of Resistance hurts them most. Welder can turn a Dreadnought into any artifact in their graveyard.
sligh | 3 Winter Orb, 1 Mishra's Helix, 1 Tsabo's Web, 1 Altar of Dementia | 2 Chill, 2 Rejuvenation Chamber, 1 Crumbling Sanctuary, 1 Ensnaring Bridge | Chill and any life gain. Your own Ancient Tomb is part of their clock.
goblins | 1 Altar of Dementia, 1 Mishra's Helix, 1 Tsabo's Web, 1 Phyrexian Furnace, 2 Winter Orb | 2 Pyroclasm, 2 Chill, 1 Ensnaring Bridge, 1 Powder Keg | Ensnaring Bridge ends most games once your hand is empty.
rock | 1 Tsabo's Web, 1 Phyrexian Furnace | 1 Phyrexian Processor, 1 Jester's Cap | Do not put everything on the table before Pernicious Deed is gone.
elves | 1 Tsabo's Web, 1 Phyrexian Furnace, 1 Altar of Dementia, 1 Mishra's Helix | 2 Pyroclasm, 1 Powder Keg, 1 Ensnaring Bridge | Kill the mana elves first. The lock only holds when they rely on lands.
bluestorm | 2 Fire // Ice, 1 Masticore | 1 Jester's Cap, 1 Pyroblast, 1 Red Elemental Blast | Any two lock pieces are enough. Jester's Cap takes both Brain Freezes.`);

  G('aluren', 'Four mana, then infinite creatures', ['Aluren lets both players put creatures that cost three or less into play for free, at any time. Cavern Harpy returns itself and another creature, so Raven Familiar digs through the deck, Soul Warden gains life and Rishadan Cutpurse takes every permanent the other side has.', 'Until then Man-o\'-War, small creatures and Chain of Vapor keep you alive, and Impulse and Intuition find Aluren.'],
    ['Aluren works for the other player too. Try to win in the turn it arrives.', 'The basic loop is Cavern Harpy and Raven Familiar: each round looks at three cards, for one life.', 'Find Soul Warden early in the loop. It pays the life for everything after it.'], 'combo', `
sligh | 1 Sylvan Library, 1 Intuition, 1 Chain of Vapor | 3 Masticore | Man-o'-War and Masticore hold the ground, and Soul Warden pays the bills.
goblins | 1 Sylvan Library, 1 Intuition, 1 Flash of Insight | 3 Masticore | One of your best matchups. Expect Naturalize, so win on the turn Aluren lands.
stiflenought | 3 Soul Warden, 2 Flash of Insight, 2 Man-o'-War | 4 Xantid Swarm, 3 Show and Tell | Swarm first. Show and Tell puts Aluren into play for three mana. Keep in mind that they may show you a Dreadnought.
landstill | 2 Man-o'-War, 3 Soul Warden, 2 Flash of Insight | 4 Xantid Swarm, 3 Show and Tell | They have to counter every important spell while you need only one.
blackaggro | 1 Intuition, 2 Flash of Insight, 3 Cloud of Faeries | 3 Compost, 3 Masticore | Your worst matchup. Compost draws a card for nearly every card of theirs, and Masticore can win without the combo.
enchantress | 1 Soul Warden | 1 Chain of Vapor | Almost nothing changes. Chain of Vapor covers Solitary Confinement and Aura of Silence.`);

  G('bluestorm', 'Storm with cost reducers', ['Helm of Awakening and Sapphire Medallion make every blue spell cheaper. Frantic Search, Snap and Cloud of Faeries then untap more lands than they cost, so you gain mana while you draw cards.', 'Meditate draws four for almost nothing, Merchant Scroll finds the missing card and Brain Freeze ends the game.'],
    ['One cost reducer is needed and two make the turn easy. Do not start without one.', 'Meditate costs you your next turn, so cast it when you expect to win in this one.', 'Helm of Awakening helps both players. Play it on the turn you go off when you can.'], '', `
stiflenought | 1 Words of Wisdom, 1 Snap, 1 Lotus Petal | 1 Mana Short, 1 Arcane Denial, 1 Brain Freeze | Stifle answers storm, so split the kill over two Brain Freezes.
sligh | 1 Words of Wisdom, 2 Accumulated Knowledge | 1 Hydroblast, 1 Blue Elemental Blast, 1 Snap | A pure race. Snap on Ball Lightning is worth a turn.
goblins | 1 Words of Wisdom, 2 Arcane Denial | 1 Hydroblast, 1 Blue Elemental Blast, 1 Snap | Blast Goblin Lackey and win by turn four or five.
landstill | 1 Snap, 1 Lotus Petal | 1 Mana Short, 1 Arcane Denial | Make your land drops and go off late with backup.
elves | 2 Arcane Denial | 1 Hibernation, 1 Snap | Hibernation returns their whole table to hand and buys two turns.
psychatog | 2 Snap, 1 Lotus Petal | 1 Mana Short, 1 Arcane Denial, 1 Stroke of Genius | Stroke of Genius gives you a second way to win that Brain Freeze hate does not stop.`);

  G('gamekeeper', 'The Rock with a surprise', ['The only creature cards in the main deck are Gamekeeper and Phantom Nishoba. When Gamekeeper dies, it finds the next creature in the library, and that is usually Phantom Nishoba.', 'High Market, Innocent Blood and the second Cabal Therapy make sure Gamekeeper dies when you want it to. Around that it is a normal black green deck with Pernicious Deed, discard and Call of the Herd, and Living Wish for the sideboard.'],
    ['Therapy with flashback is the best sacrifice, because it takes their answer at the same moment.', 'The cards Gamekeeper turns over go to the graveyard, so Therapy and Call of the Herd become free value.', 'A Nishoba in your hand is hard to cast. That is what the green mana from Rampant Growth is for, and Therapy can discard it if all else fails.'], 'rock', `
sligh | 1 Duress | 1 Gamekeeper | Phantom Nishoba wins almost alone. Leave the other creatures in the sideboard, because every extra one makes Gamekeeper less certain to find it.
goblins | 3 Duress | 2 Engineered Plague, 1 Gamekeeper | Plague naming Goblin, Deed, then Nishoba.
elves | 3 Duress | 2 Engineered Plague, 1 Gamekeeper | Plague naming Elf, and Deed for one.
stiflenought | 1 Innocent Blood, 1 Rampant Growth | 1 Naturalize, 1 Duress | Deed for one, the Edict effects and Naturalize all remove a Dreadnought.
replenish | 2 Innocent Blood, 2 Vendetta | 1 Naturalize, 1 Duress, 2 Tormod's Crypt | Discard and a Crypt. Living Wish can find Monk Realist.
landstill | 2 Vendetta, 1 Innocent Blood | 1 Duress, 1 Naturalize, 1 Dust Bowl | Swords to Plowshares is the card to strip before Nishoba arrives.`);

  // ---------- Old School ----------
  G('thedeck', 'Control', ['The first great control deck. Counterspell, Swords to Plowshares and Disenchant trade one for one, The Abyss eats a creature every turn, and Jayemdae Tome and Disrupting Scepter slowly win the war of cards.', "It has no creature cards at all. The game ends with Mishra's Factory once the other side has nothing left."],
    ['Do not rush. Survive first, draw cards second, and attack last.', 'The Abyss never touches your own Factories unless they are creatures in your upkeep, and they are not.', 'Hold Mind Twist and Balance for the turn they win on, not the first turn you can cast them.', 'With seven cards in hand, Library of Alexandria draws one every turn. Keep the hand full early.'], 'archetypes oldlist', `
robots | 3 The Abyss | 2 Divine Offering, 1 Red Elemental Blast | The Abyss does nothing to artifact creatures. Every Disenchant effect does.
counterburn | 2 Disenchant, 2 Disrupting Scepter, 2 The Abyss, 1 Jayemdae Tome | 4 Blue Elemental Blast, 2 Red Elemental Blast, 1 Circle of Protection: Red | The slow cards leave. One mana answers and the Circle carry the game.
oldww | 1 Red Elemental Blast | 1 The Abyss | Stay alive until The Abyss and Balance arrive.
dreams | 3 The Abyss, 2 Swords to Plowshares | 3 Red Elemental Blast, 2 Amnesia | They have no creatures. Amnesia takes the whole hand.`);

  G('oldbw', 'Aggressive midrange', ['Dark Ritual into Hypnotic Specter or Juzám Djinn, with Swords to Plowshares and Disenchant as the best answers white has. Sinkhole and Strip Mine slow the other side while a threat is in play.', 'Underworld Dreams does one damage for each card they draw, every turn, for the rest of the game.'],
    ['A first turn Hypnotic Specter wins many games alone. Protect it before you add a second threat.', 'Juzám Djinn also hurts you every turn. Keep attacking.', 'Sinkhole is strongest on turn two, against a hand that kept two lands.'], 'archetypes clock', `
thedeck | 4 Swords to Plowshares | 1 Disenchant, 1 Black Vise, 1 Disrupting Scepter, 1 Greed | They have no creatures, so every new card fights their hand and their enchantments.
oldww | 3 Disenchant, 1 Serra Angel, 1 Sinkhole | 3 Gloom, 2 Terror | Gloom makes every white spell cost three more. It taxes your own Swords to Plowshares too, so cast those first.
counterburn | 2 Disenchant, 2 Sinkhole | 2 Circle of Protection: Red, 2 Terror | Terror for Serendib Efreet, and the Circle for everything red.
robots | 3 Black Knight | 1 Disenchant, 2 Nevinyrral's Disk | The knights are too small here. The Disk clears a table full of artifacts.`);

  G('erhnamgeddon', 'Midrange with Armageddon', ['Moxes, Birds of Paradise and Llanowar Elves put Erhnam Djinn, Serendib Efreet or Serra Angel into play a turn or two early. Swords to Plowshares clears the way.', 'Then Armageddon destroys every land. You still have creatures and mana, and they have nothing.'],
    ['Cast Armageddon when you are ahead on the table, not when you are behind.', "Erhnam Djinn gives one of their creatures forestwalk each turn. You play Savannah and Tropical Island, so pick the smallest one.", 'Hold one land back when you plan to cast Armageddon.'], 'archetypes', `
robots | 2 Armageddon, 1 Timetwister | 2 Energy Flux, 1 Dust to Dust | Energy Flux makes each artifact cost two mana every turn. Yours too, so spend the Moxes first.
thedeck | 3 Swords to Plowshares | 1 Amnesia, 1 Black Vise, 1 Psionic Blast | Leave one Swords for Mishra's Factory. Black Vise punishes a full hand.
oldblack | 1 Timetwister, 1 Braingeyser, 1 Armageddon | 1 Karma, 1 Spirit Link, 1 Preacher | Karma does damage for every Swamp they own.
dreams | 4 Swords to Plowshares | 2 Tranquility, 1 Amnesia, 1 Blue Elemental Blast | Tranquility for every Underworld Dreams at once.`);

  G('robots', 'Artifact midrange', ["Mishra's Workshop makes three mana for artifacts, so Su-Chi, Triskelion and Tetravus arrive on turn two. Copy Artifact makes a second one for two mana.", 'Sage of Lat-Nam and Atog turn spare Moxes, or anything about to be destroyed, into cards or damage.'],
    ["Workshop mana pays for artifacts only. Keep a City of Brass or Volcanic Island for the blue and red cards.", 'When Su-Chi dies you get four mana. Spend it in that phase, or it burns you.', "Sacrifice an artifact to Sage of Lat-Nam in response to Shatter or Disenchant.", 'Mana Vault stays tapped and costs you one life a turn until you pay four.'], '', `
thedeck | 2 Lightning Bolt, 1 Atog, 1 Triskelion | 4 Red Elemental Blast | They have nothing to shoot. Red Elemental Blast wins the fight over your big artifacts.
counterburn | 1 Atog, 2 Sage of Lat-Nam, 1 Wheel of Fortune | 4 Red Elemental Blast | Destroys Serendib Efreet and Control Magic, and counters Energy Flux.
erhnamgeddon | 1 Atog, 2 Sage of Lat-Nam | 3 City in a Bottle | The Bottle removes Erhnam Djinn and Serendib Efreet. It also takes your own City of Brass, so use those for mana first.
oldww | 2 Sage of Lat-Nam | 2 Lightning Bolt | Cheap removal buys the turns you need for Triskelion.`);

  G('counterburn', 'Tempo with burn', ["Serendib Efreet is the best three mana creature of the format, and Mishra's Factory attacks beside it. Bolt, Chain Lightning, Psionic Blast and Fireball clear blockers early and finish the game later.", 'A few counterspells protect the lead. You do not need to stop everything, only what would turn the game around.'],
    ['Count the burn in your hand every turn. At about ten life, start aiming at the player.', 'Psionic Blast costs you two life and the Efreet one each turn. Watch your own total against other burn decks.', 'Two mana left open looks like Counterspell, even when it is not.'], 'archetypes oldlist', `
robots | 4 Chain Lightning, 1 Earthquake, 1 Black Vise | 4 Shatter, 2 Energy Flux | Three damage kills nothing here. Artifact removal does.
thedeck | 2 Boomerang, 1 Control Magic | 3 Red Elemental Blast | Win the counterspell fight for one mana.
oldww | 3 Counterspell | 2 Control Magic, 1 Earthquake | Their spells are too cheap to counter. Earthquake kills most of the ground and misses your Efreet.
dreams | 1 Control Magic, 1 Earthquake, 1 Maze of Ith | 3 Red Elemental Blast | It stops the big blue draw spells. Keep Counterspell for Underworld Dreams.`);

  G('oldrg', 'Fast creatures and burn', ['Kird Ape is a 2/3 for one mana with a Forest, and Scryb Sprites and Argothian Pixies are hard to block. Lightning Bolt and Chain Lightning remove what stands in the way.', 'Erhnam Djinn tops the curve, and Fireball takes the last points. Channel and Fireball together can end a game out of nowhere.'],
    ["Get a Forest beside the first Mountain, or Kird Ape stays a 1/1.", 'Pendelhaven gives a 1/1 creature +1/+2 every turn. Used in response, it also saves a 1/1 from two damage.', 'Channel only when the Fireball that follows wins. It costs one life for each mana.'], 'archetypes', `
robots | 1 Channel, 1 Fork, 1 Sylvan Library | 2 Shatter, 1 Shatterstorm | With Scavenger Folk that makes nine answers to artifacts.
thedeck | 4 Giant Growth, 1 Channel, 1 Fork | 4 Red Elemental Blast, 2 Tranquility | Tranquility removes The Abyss, and the Blasts win the counterspell fight.
oldww | 2 Shatter, 1 Fork | 2 Flashfires, 1 Tranquility | Flashfires destroys every Plains.
oldblack | 2 Shatter | 2 Whirling Dervish | Protection from black, and it grows each time it connects.
dreams | 4 Giant Growth, 1 Black Vise, 1 Channel | 3 Tranquility, 3 Red Elemental Blast | Attack fast and clear away the enchantments.`);

  G('oldww', 'Small creatures', ['Sixteen creatures for one or two mana, then Crusade makes all of them bigger. Thunder Spirit flies with first strike for three.', "Strip Mine and Mishra's Factory use the lands as weapons too. White also has the best cheap answers, Swords to Plowshares and Disenchant."],
    ['Play two creatures before the first Crusade when you can.', 'Do not put everything on the table against decks with The Abyss, Balance or a Disk.', "Icatian Javelineers can throw its javelin after blocks to win a fight."], 'archetypes', `
erhnamgeddon | 3 Disenchant, 1 Tundra Wolves | 3 City in a Bottle, 1 King Suleiman | The Bottle removes both Djinn and Efreet. King Suleiman destroys one each turn.
robots | 4 Icatian Javelineers | 2 Divine Offering, 2 Dust to Dust | Dust to Dust exiles two artifacts at once.
counterburn | 4 Disenchant | 2 Circle of Protection: Red, 2 City in a Bottle | The Bottle stops Serendib Efreet, and the Circle stops the burn.
oldblack | 2 Disenchant | 2 Circle of Protection: Black | Your knights already have protection from black. The Circle handles Drain Life and Juzám Djinn.
thedeck | 2 Swords to Plowshares | 2 Armageddon | Armageddon with three creatures on the table is the best turn you can have.`);

  G('oldblack', 'Black midrange', ['Dark Ritual into Hypnotic Specter, then Juzám Djinn and Sengir Vampire. Paralyze, Oubliette and Royal Assassin handle what gets in the way.', "Drain Life finishes the game with a hand full of Swamps, and Nevinyrral's Disk resets the table when you are behind."],
    ["Black Knight and Order of the Ebon Hand have protection from white, so Swords to Plowshares can't touch them.", 'Save Drain Life for the end unless it kills something that matters.', "Hold your own creatures back on the turn before the Disk."], 'oldlist', `
thedeck | 3 Paralyze, 3 Oubliette, 1 Royal Assassin | 4 Sinkhole, 3 Hymn to Tourach | Creature removal leaves. Attack their hand and their lands.
dreams | 3 Paralyze, 3 Oubliette, 1 Royal Assassin | 4 Sinkhole, 3 Hymn to Tourach | The same plan, for the same reason.
oldww | 1 Mind Twist, 1 Greed, 2 Drain Life | 3 Gloom, 1 Terror | Gloom makes every white spell cost three more.
erhnamgeddon | 2 Order of the Ebon Hand, 1 Greed | 3 Terror | Terror for every Djinn, Efreet and Angel.`);

  G('dreams', 'Combo with a clock', ['Underworld Dreams does one damage for each card they draw. Howling Mine makes them draw two a turn, and Timetwister, Wheel of Fortune and Winds of Change make them draw whole hands.', 'Everything else buys time: Lightning Bolt for creatures, Boomerang for big threats, and a few counterspells.'],
    ['Find Underworld Dreams before you play Howling Mine. Without it, the Mine helps them as much as you.', 'A second Underworld Dreams doubles the damage.', 'Braingeyser can be aimed at them. With Dreams in play, X cards is X damage.', "Feldon's Cane puts your graveyard back when the library runs low."], 'archetypes clock', `
thedeck | 3 Lightning Bolt | 3 Red Elemental Blast | They have no creatures. Fight over Underworld Dreams, and let their own card drawing hurt them.
counterburn | 1 Feldon's Cane, 1 Fork, 1 Recall, 1 Boomerang | 3 Red Elemental Blast, 1 Blue Elemental Blast | Cheap answers on both sides of the fight.
oldww | 2 Flash Counter, 1 Power Sink | 2 The Abyss, 1 Ivory Tower | You need to survive the first five turns.
robots | 3 Winds of Change | 3 Energy Flux | It costs them their whole table. It taxes your Howling Mines too, so let those go.
erhnamgeddon | 2 Flash Counter | 2 The Abyss | The Abyss takes one creature every turn.`);

  // The written plan for a pairing, when there is one.
  PM.written = (k, foe) => PM.GUIDES[k] && PM.GUIDES[k].plans.find(p => p.foe === foe);

  // ---------- AAA: Alpha to Alliances ----------
  G("aaanecro", "Black cards for life", ["Necropotence turns life into cards, and nothing else in the format refills a hand like it. Dark Ritual can put it into play on turn one. Ivory Tower and Zuran Orb pay the life back.", "The cards it finds are the best black has: Hymn to Tourach, Hypnotic Specter and Juzám Djinn. Red adds Lightning Bolt and Gorilla Shaman."],
    ["Pay life in your second main phase, after you have played what you can. The cards arrive at the end of the turn, and you still discard down to seven.", "Against burn, stay above about eight life. A smaller refill every turn beats one big one.", "Contagion can be free: pay one life and exile a black card. Two counters kill most early creatures.", "Name Necropotence with Demonic Consultation when you don't have one yet. The six cards you lose first rarely matter."], "ice", `
aaazoo | 2 Hymn to Tourach, 1 Demonic Consultation | 2 Contagion, 1 Pyroclasm | Stay alive first. Kill the early creatures and let Ivory Tower work.
aaasligh | 3 Gorilla Shaman, 1 Mind Twist | 2 Contagion, 1 Pyroclasm, 1 Mirror Universe | They have no Moxes to eat. Mirror Universe swaps a low life total for a high one.
aaaburn | 2 Contagion, 1 Gorilla Shaman | 3 Pyroblast | Pyroblast wins the fight over Necropotence and kills Serendib Efreet.
aaashops | 2 Contagion, 1 Zuran Orb | 3 Nevinyrral's Disk | The Disk destroys everything they own. It takes Necropotence too, so refill first.
aaaeureka | 3 Lightning Bolt, 2 Contagion | 4 Pyroblast, 1 Nether Void | Keep a Pyroblast ready from turn two, and strip the hand.`);

  G("aaarug", "Big creatures and burn", ["Serendib Efreet and Erhnam Djinn are the best cheap creatures in the format, and twelve burn spells at three damage each clear the way. Moxes and Mana Crypt put it all a turn ahead.", "Stormbind makes every late land and spare Mox worth two damage, so the deck never really runs out."],
    ["Gorilla Shaman destroys a Mox for one mana. Early on that is often better than attacking.", "Erhnam Djinn gives one of their creatures forestwalk each turn, and you play Taiga and Tropical Island. Pick the smallest one.", "Stormbind discards at random. Play the cards you want to keep first."], "ice ball", `
aaashops | 3 Chain Lightning | 2 Shatter, 1 Hurkyl's Recall | Shatter answers Juggernaut and Triskelion at instant speed. Hurkyl's Recall buys a whole turn.
aaapox | 1 Earthquake, 2 Chain Lightning | 3 Gorilla Tactics | Discarded to Hymn or Pox, Gorilla Tactics makes two 2/2 Gorillas.
aaareanimator | 3 Chain Lightning, 1 Earthquake | 2 Tormod's Crypt, 2 Pyroblast | Strip Mine goes to Bazaar of Baghdad. Hold the Crypt until a reanimation spell is cast.
aaasligh | 3 Gorilla Shaman, 1 Regrowth, 1 Mana Crypt | 3 Hydroblast, 2 Pyroclasm | Mana Crypt hurts too much against burn. Pyroclasm clears the Orcs.
aaaburn | 2 Stormbind | 2 Pyroblast | Counters a counterspell or destroys Serendib Efreet for one mana.`);

  G("aaazoo", "Five color aggression", ["The strongest cheap card of every color, on Moxes and original dual lands. Four Black Vises punish slow hands from turn one, and eight burn spells finish.", "Balance, Mind Twist, Time Walk and Ancestral Recall are all here too, so many games end before the other deck gets started."],
    ["Black Vise is best on turn one and weak later. Keep hands that play it early.", "Play out your hand before Balance. It is then a one-sided sweep.", "Strip Mine is part of the plan. Use it early against decks with special lands.", "A long game is still fine: the 2022 champion's similar deck won those by staying patient."], "ball", `
aaanecro | 1 Pyroblast, 1 Balance | 2 Disenchant | Disenchant removes Necropotence as well as Ivory Tower.
aaashops | 4 Black Vise | 2 Disenchant, 2 Control Magic | They empty their hand too fast for the Vise. Control Magic takes a Juggernaut or a Triskelion.
aaaburn | 2 Disenchant, 1 Balance | 3 Pyroblast | Fight over Serendib Efreet for one mana.
aaasligh | 1 Pyroblast, 1 Mind Twist, 1 Gorilla Shaman | 1 Blue Elemental Blast, 2 Hydroblast | Six cheap answers would be better, three have to do.
aaapox | 1 Pyroblast, 1 Balance | 2 Disenchant | For Nevinyrral's Disk, which is their best card against you.`);

  G("aaaplane", "Red-green control with a twist", ["Living Plane turns every land into a 1/1 creature. With Earthquake, Pyrokinesis, Serrated Arrows or Stormbind beside it, your burn destroys lands, and the other player can't rebuild.", "Until then it is a solid red-green deck: Kird Ape, Gorilla Shaman, Lightning Bolt and four Stormbind that turn spare cards into damage."],
    ["Under Living Plane a land played this turn can't tap for mana yet. Lay your lands before you cast it.", "Your own lands are creatures as well. Earthquake for one destroys them too, so do that when you are ahead on the table.", "Pyrokinesis is free if you exile a red card. With Living Plane out it can destroy four lands.", "Tinder Wall gives back two red mana, which makes a turn two Stormbind possible."], "ice ball", `
aaazoo | 2 Tinder Wall, 1 Jokulhaups, 1 Regrowth | 1 Earthquake, 1 Hurricane, 1 Serrated Arrows, 1 Pyroblast | Hurricane and the Arrows deal with Serendib Efreet.
aaaburn | 4 Pyrokinesis | 3 Pyroblast, 1 Serrated Arrows | Few creatures to burn. Force one Stormbind through the counterspells.
aaaeureka | 3 Pyrokinesis | 3 Pyroblast | Four damage kills nothing here. Pyroblast counters Eureka.
aaareanimator | 2 Earthquake, 2 Pyrokinesis | 2 Tormod's Crypt, 2 Pyroblast | Empty the graveyard in answer to the reanimation spell.
aaanecro | 2 Pyrokinesis, 2 Tinder Wall | 2 Whirling Dervish, 2 Tranquility | Dervish has protection from black, and Tranquility removes Necropotence.`);

  G("aaashops", "Fast artifacts with counterspells", ["Mishra's Workshop makes three mana for artifacts, so Juggernaut can attack for five on turn two and Triskelion follows a turn later. Copy Artifact makes a second one for two mana.", "Blue adds Force of Will, Serendib Efreet and the strongest card drawing. Jester's Cap and Helm of Obedience win games the creatures can't."],
    ["Workshop mana pays for artifacts only. Keep an Island for the blue cards.", "Juggernaut has to attack every turn if it can. Walls can't block it.", "Triskelion can shoot itself away in answer to removal, so you always get three damage out of it.", "Force of Will costs a blue card and one life when you cast it for free. Save it for what beats you."], "ball", `
aaazoo | 2 Jester's Cap, 1 Helm of Obedience, 4 Serendib Efreet | 2 City in a Bottle, 2 The Abyss, 3 Blue Elemental Blast | The Bottle would destroy your own Efreets, so they leave. The Abyss never touches artifact creatures.
aaasligh | 2 Jester's Cap, 2 Psionic Blast, 1 Helm of Obedience, 1 Timetwister | 4 Blue Elemental Blast, 2 The Abyss | One mana answers to a one mana deck.
aaaburn | 2 Icy Manipulator, 2 Jester's Cap | 4 Blue Elemental Blast | It counters burn and destroys Gorilla Shaman.
aaanecro | 2 Icy Manipulator, 1 Timetwister | 3 Black Vise | Necropotence keeps their hand at seven, which is where the Vise hurts most.`);

  G("aaaburn", "Burn with counterspells", ["Black Vise and Gorilla Shaman start early, Serendib Efreet takes over, and ten burn spells end it. Force of Will and Arcane Denial protect the lead.", "It runs more basic lands than most decks here, so Strip Mine does little against it."],
    ["You don't have to counter everything. Save Force of Will for the card that would turn the game around.", "Arcane Denial gives them two cards, so use it on something worth more than that.", "Psionic Blast costs you two life, Force of Will one, and the Efreet one each turn. Count them against other burn decks.", "At about ten life, stop burning creatures and aim at the player."], "ice", `
aaapox | 2 Force of Will, 1 Arcane Denial | 3 Psychic Purge | If their discard takes Psychic Purge, they lose five life.
aaazombies | 1 Force of Will, 2 Arcane Denial | 3 Psychic Purge | The same trap for Hymn to Tourach. It also kills a small creature for one mana.
aaashops | 4 Black Vise | 2 Shatter, 2 Nevinyrral's Disk | Their hand empties too fast for the Vise. The Disk clears the table.
aaasligh | 4 Force of Will | 2 Blue Elemental Blast, 2 Falling Star | Trading two cards for one mana spells is a losing deal here.
aaarug | 2 Black Vise | 2 Red Elemental Blast | For Serendib Efreet and the big blue spells.`);

  G("aaazombies", "Black creatures and denial", ["Dark Ritual, Hymn to Tourach and Sinkhole break up the other deck's first turns. Zombie Master and Juzám Djinn attack while it recovers.", "Withering Wisps is the heart of the deck. With snow-covered Swamps it deals damage to every creature and player as often as you can pay, and Khabál Ghoul grows with each death."],
    ["Withering Wisps can be used once each turn for every snow-covered Swamp you control. Leave black mana open.", "The Wisps hurt you too. Count both life totals before you start.", "Gangrenous Zombies deals two damage to everything when you control a snow-covered Swamp.", "Zombie Master lets other Zombies regenerate for one black mana, so they survive your own sweeps."], "", `
aaashops | 3 Withering Wisps | 2 Evil Presence, 1 Disrupting Scepter | One damage does little here. Evil Presence turns Mishra's Workshop into a plain Swamp.
aaasligh | 1 Mind Twist, 2 Hymn to Tourach | 2 Zuran Orb, 1 Drain Life | Life total matters more than cards. The Orb turns spare lands into life.
aaarug | 2 Zombie Master, 1 Dread Wight | 2 Terror, 1 Drain Life | Kill the Efreets and Djinns one by one.
aaaburn | 3 Withering Wisps | 3 Order of the Ebon Hand | Cheap pressure on a deck that wants time.
aaareanimator | 3 Withering Wisps | 2 Evil Presence, 1 Drain Life | Evil Presence shuts off Bazaar of Baghdad.`);

  G("aaasligh", "Burn and small creatures", ["Sixteen burn spells counting Ball Lightning, and cheap creatures that have to be dealt with. Orcish Artillery shoots two damage every turn.", "It plays fifteen Mountains and hardly a special land. While other decks trip over Strip Mine and Blood Moon, this one keeps casting spells."],
    ["Orcish Artillery deals three damage to you each time. Use it to clear blockers, and at the player only when you are ahead.", "Orcish Librarian exiles four of your top eight cards and lets you order the rest. Use it at the end of their turn.", "Thawing Glaciers finds a Mountain and comes back to your hand, so you never miss a land.", "Gorilla Shaman does nothing against decks without artifacts except attack, and that is fine."], "ice", `
aaashops | 3 Orcish Librarian, 1 Wheel of Fortune | 1 Detonate, 3 Pillage | Pillage destroys a Workshop or a Triskelion.
aaanecro | 1 Dragon Whelp, 1 Wheel of Fortune | 2 Black Vise | Black Vise and fast burn are what this deck fears.
aaarug | 1 Wheel of Fortune, 1 Fireball | 2 Blood Moon | Blood Moon turns almost all their lands into Mountains.
aaaeureka | 4 Gorilla Shaman | 2 Meekstone, 2 Black Vise | Under Meekstone their monsters attack once and stay tapped.
aaareanimator | 2 Orcish Librarian | 2 Meekstone | Deep Spawn and Mahamoti Djinn attack once and never untap.`);

  G("aaapox", "Denial from every side", ["Pox takes a third of each player's life, hand, creatures and lands. You build your deck for that and they don't. Hymn to Tourach, Sinkhole and Strip Mine keep up the squeeze.", "Hypnotic Specter, Triskelion or something raised with Dance of the Dead then wins against an empty table."],
    ["Cast Pox with few cards in hand and few creatures, so the losses fall on the other side.", "Everything is rounded up. With one creature each, both players lose it.", "Dance of the Dead can take a creature from either graveyard. Pox often puts one there.", "Triskelion can shoot its last counter before you sacrifice it, then come back with Dance of the Dead."], "ice", `
aaasligh | 1 Mind Twist, 2 Hymn to Tourach, 1 Demonic Consultation | 3 Zuran Orb, 1 Contagion | The Orb turns lands you would lose to Pox into life.
aaaburn | 3 Nevinyrral's Disk | 3 The Rack | Empty their hand, and The Rack ends it.
aaashops | 1 Contagion | 1 Nevinyrral's Disk | All four Disks for a deck made of artifacts.
aaareanimator | 2 Hymn to Tourach | 2 Tormod's Crypt | Your discard fills their graveyard. Let the Crypt empty it.
aaazoo | 1 Demonic Consultation, 1 Mind Twist | 1 Nevinyrral's Disk, 1 Terror | One Disk can take six permanents.`);

  G("aaareanimator", "Graveyard with Bazaar", ["Bazaar of Baghdad draws two cards and discards three each turn. Deep Spawn or Mahamoti Djinn lands in the graveyard, and Animate Dead or Dance of the Dead brings it back as early as turn one or two.", "Ashen Ghoul and Krovikan Horror come back by themselves, so the discarded cards are not lost. Force of Will protects the key turn."],
    ["The order of the graveyard counts. Ashen Ghoul needs three creature cards above it, and Krovikan Horror needs one directly above it.", "When Bazaar makes you discard, put the Ghouls down first and other creatures after them.", "Deep Spawn can't be targeted for a turn for one blue mana, but it taps and stays tapped through your next untap step.", "Dance of the Dead brings the creature back tapped. It costs {1}{B} in your upkeep to untap it."], "ice", `
aaasligh | 2 Serendib Efreet, 1 Rasputin Dreamweaver | 2 Hydroblast, 1 Triskelion | The Efreet costs you life against burn. Triskelion doesn't.
aaaburn | 2 Serendib Efreet, 1 Lim-Dûl's Vault, 1 Rasputin Dreamweaver | 4 Hymn to Tourach | Take the counterspells out of their hand first.
aaarug | 1 Lim-Dûl's Vault, 1 Mind Twist | 2 Contagion | A free answer to Gorilla Shaman or a Djinn. Expect Tormod's Crypt.
aaashops | 1 Rasputin Dreamweaver | 1 Magus of the Unseen | The Magus borrows a Juggernaut each turn.
aaaeureka | 2 Serendib Efreet, 2 Triskelion | 4 Hymn to Tourach | Break up the hand before Eureka is cast.`);

  G("aaaeureka", "One spell, a table of monsters", ["Eureka lets both players put permanents from their hand into play in turns until nobody wants to. Your hand holds Polar Kraken, Deep Spawn, Mahamoti Djinn and Triskelion. Theirs usually doesn't.", "Tinder Wall, Moxes and Mana Crypt reach four mana on turn two, and Force of Will makes sure the spell resolves."],
    ["Wait for at least two big permanents. Eureka with one is often a bad trade.", "They may put cards down as well. Look at what their deck could do with a free turn before you cast it.", "Clone goes last, when the best creature is already on the table.", "Polar Kraken asks for one more land each turn. Plan to win in two attacks.", "Mahamoti Djinn and Triskelion can be cast the normal way when Eureka stays away."], "", `
aaanecro | 4 Clone | 4 Psychic Purge | If their discard takes it, they lose five life, right where Necropotence hurts.
aaapox | 4 Clone | 4 Psychic Purge | The same trap for Hymn to Tourach and Pox.
aaareanimator | 2 Polar Kraken, 2 Clone | 4 Tormod's Crypt | It costs nothing and goes off in answer to the reanimation spell.
aaasligh | 1 Mind Twist, 2 Polar Kraken | 1 Blue Elemental Blast, 2 Hydroblast | Survive the first turns. Almost any monster holds the ground.
aaazoo | 2 Polar Kraken, 2 Clone | 4 Control Magic | Takes a Djinn or an Efreet without needing Eureka.`);
  // Classic Legacy, Alpha to Rise of the Eldrazi.
  G("clrock", "Discard and the best cheap creatures", ["Thoughtseize and Hymn to Tourach take the plan out of the other hand, Swords to Plowshares and Vindicate answer what gets through, and Tarmogoyf or Knight of the Reliquary ends it.", "Dark Confidant draws an extra card each turn. Sensei's Divining Top lets you put a land or a cheap card on top first, so it costs little life."],
    ["Take the card you can't answer with Thoughtseize, not the most expensive one.", "Knight of the Reliquary can fetch Wasteland, Maze of Ith or Karakas, and it grows each time.", "Sensei's Divining Top can go back on top of the library to save itself from removal.", "Dark Confidant is a poor friend at low life. Attack with it or trade it off."], "lg50", `
cltes | 4 Swords to Plowshares, 2 Vindicate | 2 Gaddock Teeg, 4 Tormod's Crypt | Teeg stops Ad Nauseam and Empty the Warrens. The Crypt takes care of Ill-Gotten Gains.
cldredge | 4 Thoughtseize, 2 Gerrard's Verdict, 2 Hymn to Tourach | 4 Tormod's Crypt, 4 Engineered Plague | Your discard fills their graveyard. Name Zombie or Horror with the Plague.
clmerfolk | 4 Hymn to Tourach, 1 Gerrard's Verdict | 4 Engineered Plague, 1 Pernicious Deed | The Plague naming Merfolk wins games alone.
clgoblins | 4 Thoughtseize, 1 Gerrard's Verdict | 4 Engineered Plague, 1 Pernicious Deed | Keep your life high and name Goblin.
clthopter | 4 Swords to Plowshares | 4 Krosan Grip | Nobody can answer the Grip, so wait for Thopter Foundry or Counterbalance.`);

  G("clbant", "Counterbalance with creatures", ["Sensei's Divining Top looks at the top three cards at any time. With Counterbalance down, every spell the other side casts can be answered by putting a card of the same cost on top.", "Noble Hierarch speeds everything up, Stoneforge Mystic finds the equipment, and Knight of the Reliquary, Rhox War Monk or Jace, the Mind Sculptor wins."],
    ["Learn what the other deck costs. Against burn keep a one on top, against Tarmogoyf decks a two.", "Don't shuffle with a fetch land when the top three cards are what you need. Do shuffle when they are not.", "Stoneforge Mystic puts equipment into play for two mana, and that can't be countered.", "Jace draws three and puts two back every turn. Shuffle the two away with a fetch land.", "Force of Will is best on the card that beats you, not on the first card you see."], "lg50 lgzoo", `
clzoo | 4 Force of Will, 1 Vendilion Clique | 3 Submerge, 2 Blue Elemental Blast | Two cards for one is a poor trade here. Submerge is free against a Forest.
clgoblins | 2 Daze, 1 Vendilion Clique, 1 Sylvan Library | 2 Blue Elemental Blast, 1 Sword of Light and Shadow, 1 Qasali Pridemage | Goblin Lackey must not connect.
clthreshold | 2 Daze, 1 Sylvan Library | 3 Submerge | Submerge puts Tarmogoyf back on top of the library, so they draw it again instead of a new card.
cltes | 4 Swords to Plowshares, 1 Umezawa's Jitte, 1 Sword of Fire and Ice | 2 Vendilion Clique, 2 Spell Pierce, 2 Tormod's Crypt | Every counterspell helps. Clique looks at the hand before they start.
cldredge | 2 Daze, 1 Sword of Fire and Ice | 3 Tormod's Crypt | Use the Crypt in answer to Dread Return or when Bridge from Below is in the graveyard.`);

  G("clzoo", "The best small creatures and burn", ["Wild Nacatl and Kird Ape are 3/3 and 2/3 for one mana with the right lands. Tarmogoyf and Knight of the Reliquary grow past everything, and sixteen cheap burn and removal spells clear the way.", "Fetch lands find all three colors on the first two turns. After that, every burn spell goes to the face when the count is right."],
    ["Fetch a dual land first. Nacatl wants a Mountain and a Plains, Kird Ape a Forest.", "Qasali Pridemage makes a lone attacker bigger and destroys an artifact or enchantment when you sacrifice it.", "Fireblast costs two Mountains instead of mana. Taiga and Plateau count as Mountains.", "Grim Lavamancer exiles two cards from your graveyard for two damage, which also makes Tarmogoyf and the Knight smaller."], "lg50 lgzoo", `
clbant | 1 Gaddock Teeg, 2 Lightning Helix | 3 Krosan Grip | Nobody can answer Krosan Grip, not even with Counterbalance.
clthopter | 4 Path to Exile | 3 Krosan Grip, 1 Ancient Grudge | Path has almost no targets. Save the Grip for Thopter Foundry or Ensnaring Bridge.
clmerfolk | 1 Gaddock Teeg, 2 Fireblast | 3 Red Elemental Blast | It destroys any lord for one mana.
cldredge | 1 Gaddock Teeg, 2 Qasali Pridemage, 2 Path to Exile | 2 Tormod's Crypt, 3 Pyroclasm | Pyroclasm sweeps the Zombies and Narcomoebas.
cllands | 4 Path to Exile, 1 Grim Lavamancer | 1 Price of Progress, 3 Krosan Grip, 1 Tormod's Crypt | Price of Progress is the best card in either deck.`);

  G("cltes", "Storm on turn two or three", ["Rituals, Lotus Petals and Lion's Eye Diamonds make a burst of mana. Infernal Tutor or Burning Wish then finds the finish, and Tendrils of Agony copies itself for each spell cast that turn.", "Ad Nauseam draws cards for as long as your life holds, and Empty the Warrens makes a table of Goblins when Tendrils isn't in reach. Silence and Orim's Chant stop the other side for the turn that matters."],
    ["Tendrils of Agony needs nine spells before it to take twenty life.", "Crack Lion's Eye Diamond in answer to your own Infernal Tutor. The hand is then empty, so the Tutor finds any card, and the mana is waiting.", "Burning Wish takes a sorcery from the sideboard. Leave Tendrils there.", "Cast Ad Nauseam at high life with mana floating. Every card costs life equal to its mana value.", "Ten or more Goblins on turn one or two often win against decks without a sweeper."], "lgtes lg50", `
clmerfolk | 1 Ad Nauseam, 2 Ponder | 2 Pyroblast, 1 Deathmark | Pyroblast clears a counterspell or a lord.
clbant | 2 Ponder, 2 Rite of Flame | 2 Krosan Grip, 2 Pyroblast | The Grip is for Counterbalance, at the end of their turn.
clthopter | 2 Rite of Flame, 1 Ponder, 1 Ad Nauseam | 2 Krosan Grip, 2 Echoing Truth | Ethersworn Canonist and Counterbalance both have to leave the table.
clthreshold | 2 Ponder | 2 Pyroblast | Bait with a Duress, then go when they are tapped low.
clrock | 2 Silence | 2 Echoing Truth | Gaddock Teeg turns off Ad Nauseam. Send Teeg back to their hand and win the same turn.`);

  G("clthopter", "Counterbalance with a Thopter engine", ["Thopter Foundry turns an artifact into a 1/1 flying Thopter and a life. Sword of the Meek comes back to play each time a 1/1 arrives, so every mana makes another Thopter.", "Until then the deck plays control: Counterbalance with Sensei's Divining Top, Force of Will, Swords to Plowshares and Jace, the Mind Sculptor. Ensnaring Bridge holds the ground."],
    ["Stoneforge Mystic finds Sword of the Meek, which is equipment.", "Make Thopters at the end of their turn, and leave mana for counterspells during it.", "Ensnaring Bridge looks at your own hand. With one card in hand, your Thopters attack and their creatures don't.", "Academy Ruins puts an artifact from your graveyard back on top of your library, so the engine always returns.", "Tormod's Crypt can remove Sword of the Meek. Keep the second one back."], "lglands lgmay", `
clzoo | 3 Jace, the Mind Sculptor | 1 Umezawa's Jitte, 1 Sword of Light and Shadow, 1 Krosan Grip | Jace is too slow. Life and equipment win here.
clmerfolk | 1 Trygon Predator, 2 Jace, the Mind Sculptor | 1 Umezawa's Jitte, 2 Ethersworn Canonist | Bridge with an empty hand stops islandwalk too.
cltes | 4 Swords to Plowshares, 2 Ensnaring Bridge | 2 Ethersworn Canonist, 3 Spell Pierce, 1 Vendilion Clique | One nonartifact spell a turn is not enough for storm.
cldredge | 1 Trygon Predator, 2 Jace, the Mind Sculptor | 3 Tormod's Crypt | Stoneforge can't fetch the Crypt, so keep a hand that has it.
clrock | 2 Ensnaring Bridge, 1 Force of Will | 3 Krosan Grip | Trade one for one and win with the last Jace or Foundry. The Grip is for Engineered Plague and Pernicious Deed.`);

  G("clmonoblue", "Counterspells and locks", ["Force of Will and Counterspell stop the cards that matter. Chalice of the Void shuts off a whole mana cost, and Back to Basics keeps special lands tapped while your Islands untap.", "Fact or Fiction and Impulse keep the hand full. Sower of Temptation, Vedalken Shackles or Meloku the Clouded Mirror wins whenever it is safe."],
    ["Put one counter on Chalice of the Void against cheap decks, zero against storm. Your own cards are held to it as well.", "Back to Basics is strongest right after they tap their lands.", "Vedalken Shackles takes any creature with power up to the number of Islands you control.", "Propaganda charges two mana for each attacker. Together with Back to Basics it is almost a wall.", "Powder Keg with zero counters destroys tokens and Moxes at once."], "", `
clthreshold | 1 Stroke of Genius, 1 Merchant Scroll | 1 Back to Basics, 1 Propaganda | They run hardly any basic lands.
cllands | 3 Propaganda, 2 Sower of Temptation, 2 Powder Keg | 1 Back to Basics, 3 Tormod's Crypt, 1 Annul, 1 Hurkyl's Recall, 1 Razormane Masticore | Back to Basics ends it. Protect it.
clgoblins | 1 Stroke of Genius, 1 Cryptic Command, 1 Merchant Scroll, 2 Fact or Fiction | 1 Blue Elemental Blast, 2 Hydroblast, 1 Propaganda, 1 Vedalken Shackles | Stop Goblin Lackey, then hide behind Propaganda.
cldredge | 3 Back to Basics, 1 Stroke of Genius | 3 Tormod's Crypt, 1 The Tabernacle at Pendrell Vale | The Tabernacle makes them pay for every Zombie, and they have few lands.
clburn | 3 Propaganda | 2 Hydroblast, 1 Blue Elemental Blast | Chalice with one counter comes first.`);

  G("clburn", "Every card is damage", ["Goblin Guide, Hellspark Elemental and Keldon Marauders deal damage early, and more than twenty burn spells finish. Most cost one mana and deal three.", "Price of Progress punishes special lands, and Sulfuric Vortex stops all life gain while it deals two a turn."],
    ["Count to twenty. Seven spells that deal three are enough.", "Suspend Rift Bolt for one mana, and it goes off next turn for free.", "Hold Price of Progress until it deals at least six. You take it as well if you have special lands.", "Hellspark Elemental can come back once from the graveyard for the same three trample damage.", "Fireblast for two Mountains is the last card you cast, not the first."], "lg50", `
clbant | 2 Lava Spike, 2 Magma Jet | 2 Pyroblast, 2 Red Elemental Blast | Counterbalance must not stay on the table.
clmerfolk | 2 Flame Rift, 2 Lava Spike | 2 Pyroblast, 2 Red Elemental Blast | Four more one mana answers to the lords.
clthopter | 2 Keldon Marauders, 2 Flame Rift | 2 Smash to Smithereens, 2 Red Elemental Blast | Smash to Smithereens destroys Thopter Foundry and deals three.
cldredge | 3 Price of Progress, 1 Sulfuric Vortex | 2 Relic of Progenitus, 2 Ensnaring Bridge | Your hand empties fast, so the Bridge locks the Zombies out.
clmonoblue | 3 Price of Progress, 1 Flame Rift | 2 Pyroblast, 2 Scald | Islands don't care about Price of Progress. They do about Scald.`);

  G("clthreshold", "Tempo: one creature and free counterspells", ["Nimble Mongoose or Tarmogoyf comes down early. Stifle on a fetch land, Wasteland, Daze and Spell Pierce then keep the other side a turn behind until the creature has won.", "Most cards cost one mana, so the deck works on two lands. Brainstorm and Ponder find the next piece."],
    ["Nimble Mongoose can't be targeted and is a 3/3 with seven cards in your graveyard.", "Stifle answers fetch lands, storm copies and big arrival abilities. Early on, a fetch land is a fine target.", "Return the land for Daze after you have tapped it for mana.", "Force of Will plus Daze protects a turn two Tarmogoyf from almost everything.", "The plan fails in long games. Keep attacking."], "lg50", `
clbant | 2 Spell Snare, 1 Dispel, 1 Sylvan Library | 3 Submerge, 1 Pithing Needle | Name Sensei's Divining Top with Pithing Needle.
clmerfolk | 1 Sylvan Library, 1 Dispel, 1 Spell Pierce | 1 Pyroblast, 1 Red Elemental Blast, 1 Engineered Explosives | Kill the lords and win with Tarmogoyf.
cldredge | 3 Spell Snare, 1 Dispel | 3 Tormod's Crypt, 1 Engineered Explosives | Explosives with no counters destroy the tokens.
clzoo | 1 Dispel, 3 Spell Pierce | 3 Submerge, 1 Threads of Disloyalty | Threads takes a Tarmogoyf or a Wild Nacatl.
clthopter | 4 Lightning Bolt | 1 Ancient Grudge, 1 Null Rod, 1 Pithing Needle, 1 Jace, the Mind Sculptor | Null Rod turns off Thopter Foundry and Sensei's Divining Top at once.`);

  G("cllands", "Forty lands and one engine", ["Life from the Loam returns three lands every turn. With Exploration or Manabond, those lands come back into play at once: Wasteland again and again, Rishadan Port, Maze of Ith and Barbarian Ring.", "The Tabernacle at Pendrell Vale makes creatures cost mana to keep, and Glacial Chasm stops all damage. Mishra's Factory or Treetop Village wins when nothing is left."],
    ["Dredge Life from the Loam instead of drawing. The three cards it puts in the graveyard are usually lands too.", "Manabond puts all lands from your hand into play at the end of your turn and discards the rest, which is where the Loam wants to be.", "Glacial Chasm costs more life each turn. Let it go and return it with the Loam.", "Maze of Ith untaps an attacker. Use it on your own Factory after it dealt damage, too.", "Wasteland each turn locks most three color decks out of the game."], "lglands", `
cltes | 4 Maze of Ith | 2 Chalice of the Void, 1 Zuran Orb, 1 Barbarian Ring | Chalice with zero counters on turn one or two is the best hope.
clburn | 1 Crucible of Worlds, 1 Gamble | 1 Zuran Orb, 1 Chalice of the Void | The Orb with Life from the Loam gains a lot of life.
clthopter | 4 Maze of Ith | 2 Krosan Grip, 2 Ancient Grudge | Destroy Thopter Foundry, and dredge the Grudge for its flashback.
clmonoblue | 4 Maze of Ith | 2 Krosan Grip, 1 Ray of Revelation, 1 Crucible of Worlds | Back to Basics has to go at once.
clgoblins | 1 Crucible of Worlds, 1 Intuition | 1 The Tabernacle at Pendrell Vale, 1 Zuran Orb | A Tabernacle early is worth more than anything else.`);

  G("clgoblins", "Goblins with Aether Vial", ["Goblin Lackey on turn one puts a Goblin from your hand into play each time it connects, and Aether Vial does it every turn at no cost. Goblin Warchief makes them cheaper and lets them attack at once.", "Goblin Matron finds what you need, Goblin Ringleader refills the hand, and Goblin Piledriver or Siege-Gang Commander finishes. Rishadan Port and Wasteland slow the other side."],
    ["Aether Vial works at any time, even in the middle of combat or at the end of their turn.", "Cycle Gempalm Incinerator to deal damage equal to the number of Goblins in play. It can't be countered like a spell.", "Goblin Piledriver gets +2/+0 for each other attacking Goblin and can't be blocked by blue creatures.", "Leave the Vial on three or four counters. Ringleader costs four."], "lg50 lgmay", `
clzoo | 4 Rishadan Port | 3 Pyrokinesis, 1 Warren Weirding | Pyrokinesis for no mana can kill two or three attackers.
clmerfolk | 1 Skirk Prospector, 2 Rishadan Port | 3 Pyrokinesis | Without their lords they are 2/2 creatures.
cldredge | 4 Rishadan Port | 4 Relic of Progenitus | Exile the whole graveyard when it matters, not before.
clthopter | 1 Skirk Prospector, 1 Goblin Sharpshooter, 2 Gempalm Incinerator | 4 Krosan Grip | For Ensnaring Bridge and Thopter Foundry.
clbant | 1 Skirk Prospector, 2 Goblin Warchief | 2 Krosan Grip, 1 Tin Street Hooligan | Umezawa's Jitte is the card that beats you.`);

  G("clmerfolk", "Merfolk lords and free counterspells", ["Lord of Atlantis, Merrow Reejerey and Coralhelm Commander make every Merfolk bigger. Lord of Atlantis also gives islandwalk, so blue decks can't block at all.", "Aether Vial puts creatures into play at instant speed, and Force of Will, Daze and Cursecatcher stop the answers. Standstill draws three when the other side has to act first."],
    ["Cast Standstill when you are ahead on the table or have a Vial or Mutavault. Those don't break it.", "Merrow Reejerey taps or untaps something each time you cast a Merfolk. Untap your Vial, or tap a blocker.", "Level up Coralhelm Commander to four counters and it is a 4/4 flying lord.", "Two lords protect each other from most small sweepers.", "Mutavault is a Merfolk too when it is a creature."], "lg50 lgmay", `
clzoo | 3 Spell Pierce, 4 Standstill | 3 Submerge, 4 Engineered Plague | Name Cat or Ape with the Plague, and never cast Standstill when behind.
clgoblins | 3 Spell Pierce, 1 Standstill | 4 Engineered Plague | The Plague needs black mana from a dual land. Fetch for it early.
cldredge | 4 Standstill | 3 Tormod's Crypt, 1 Engineered Plague | Counter the first draw spell and keep the Crypt for the big turn.
clbant | 2 Daze | 2 Umezawa's Jitte | They have one too. Whoever connects first with it usually wins the fight on the table.
clthreshold | 2 Standstill, 3 Spell Pierce | 2 Umezawa's Jitte, 3 Submerge | Tarmogoyf back on top of the library costs them a whole turn.`);

  G("cldredge", "The graveyard is the hand", ["Careful Study, Breakthrough, Putrid Imp and Tireless Tribe put Golgari Grave-Troll and Stinkweed Imp into the graveyard. Every draw after that puts five or six more cards there.", "Narcomoeba and Ichorid come into play for free. Cabal Therapy and Dread Return use them up, Bridge from Below makes a Zombie for each, and the attack comes on turn three or four."],
    ["You may dredge instead of any draw, so two draws a turn turn over a dozen cards.", "Ichorid needs a black creature in your graveyard to exile. Stinkweed Imp is a good one, a Bridge is not.", "Cabal Therapy costs a creature the second time. Do it with Bridge from Below in the graveyard and you get a Zombie back.", "Bridge from Below is exiled when a creature of theirs dies. Attack with that in mind.", "Keep hands with a way to discard and a dredge card. Lands matter less."], "lg50 lglands", `
clgoblins | 4 Breakthrough | 3 Firestorm, 1 Chain of Vapor | Firestorm clears the table and fills your graveyard.
clmerfolk | 1 Breakthrough, 1 Darkblast, 1 Sphinx of Lost Truths | 2 Tireless Tribe, 1 Ancestor's Chosen | More ways to discard that can't all be countered.
clrock | 2 Careful Study, 1 Breakthrough, 1 Darkblast | 4 Chain of Vapor | Chain of Vapor returns Engineered Plague and Tormod's Crypt.
clthopter | 1 Darkblast, 2 Breakthrough | 3 Ancient Grudge | The Grudge is just as good from the graveyard, against the Bridge or the Crypt.
cltes | 1 Darkblast, 1 Sphinx of Lost Truths | 1 Iona, Shield of Emeria, 1 Tireless Tribe | Dread Return on Iona naming black ends it.`);
  // ---------- Middle School ----------
  G("mslandstill", "Lands that attack while nobody acts", ["Standstill draws three cards for you when the other side casts a spell first. Until somebody does, Mishra's Factory and Faerie Conclave attack every turn, because lands aren't spells.", "Eleven counterspells, Swords to Plowshares and Wrath of God keep the table empty. Decree of Justice makes a crowd of Soldiers at the end of a turn."],
    ["Cast Standstill when the table is empty or when you are ahead.", "Cycle Decree of Justice for its Soldiers. It can't be countered like a spell and doesn't break Standstill.", "Block with one Mishra's Factory and tap another to make it bigger.", "Combat damage waits on the stack here. A Factory that has dealt its damage can still tap to make another one bigger.", "Enlightened Tutor finds Humility or Standstill."], "msprimer", `
mselves | 1 Enlightened Tutor, 1 Fact or Fiction | 1 Wrath of God, 1 Ivory Tower | Save Wrath of God for at least three creatures.
mssligh | 2 Standstill, 2 Fact or Fiction, 1 Humility | 2 Hydroblast, 1 Warmth, 1 Circle of Protection: Red, 1 Ivory Tower | Life first. Everything else can wait.
msgoblins | 2 Fact or Fiction, 1 Seal of Cleansing, 1 Powder Keg | 1 Wrath of God, 2 Hydroblast, 1 Warmth | Goblin Lackey must not connect.
msreplenish | 2 Wrath of God, 2 Swords to Plowshares | 2 Phyrexian Furnace, 2 Annul | Counter Replenish and nothing else, if you have to choose.
msoath | 1 Humility, 1 Standstill | 1 Teferi's Response, 1 Disenchant | Teferi's Response answers Rishadan Port and Wasteland, and draws two cards.`);

  G("mselves", "Elves that become a flood", ["One mana Elves lead to Priest of Titania and Gaea's Cradle, and soon there is mana for everything. Survival of the Fittest turns any creature card into the one you need.", "Tangle Wire holds the other side still for a few turns, and Deranged Hermit, Kamahl or a hasty army finishes."],
    ["Discard Squee, Goblin Nabob to Survival of the Fittest. It comes back every turn.", "Anger in the graveyard gives all your creatures haste while you have a Mountain.", "Quirion Ranger returns a Forest to untap Priest of Titania.", "Wirewood Symbiote returns an Elf to your hand to untap a creature, and saves that Elf from removal.", "Mana you don't use costs life here, so count before you tap Gaea's Cradle."], "msprimer", `
mssligh | 4 Tangle Wire | 1 Spike Feeder, 1 Ravenous Baloth, 1 Goblin Sharpshooter, 1 Caller of the Claw | Life gain, and more creatures than they have burn.
msgoblins | 2 Tangle Wire, 1 Kamahl, Fist of Krosa | 1 Goblin Sharpshooter, 1 Spike Feeder, 1 Ravenous Baloth | Goblin Sharpshooter wins the game alone.
msreplenish | 1 Masticore, 1 Nantuko Vigilante, 1 Caller of the Claw | 3 Tormod's Crypt | Keep the Crypt for Replenish.
mslandstill | 1 Masticore, 1 Yavimaya Granger | 1 Caller of the Claw, 1 Genesis | Caller of the Claw turns Wrath of God into an army.
msstifle | 1 Kamahl, Fist of Krosa, 2 Multani's Acolyte, 1 Yavimaya Granger | 3 Naturalize, 1 Uktabi Orangutan | They all destroy Phyrexian Dreadnought.`);

  G("mssligh", "Red damage and broken lands", ["Jackal Pup, Mogg Fanatic and Grim Lavamancer start the count, and twenty burn spells finish it. Wasteland and Rishadan Port keep the other side short of mana.", "Against creatures it can turn into a control deck. Cursed Scroll and Lavamancer shoot something every turn."],
    ["Let combat damage go on the stack, then sacrifice Mogg Fanatic. Its damage still counts, and it deals one more.", "Play out your hand and Cursed Scroll hits almost every time.", "Pay for Urza's Rage in full in a long game. Ten damage can't be prevented or countered.", "Fireblast costs two Mountains instead of mana, so cast it last.", "Use Rishadan Port in their upkeep."], "msprimer", `
mselves | 2 Rishadan Port, 2 Fireblast | 1 Pyroclasm, 2 Overload, 1 Phyrexian Furnace | Kill every mana creature. The Furnace takes Anger and Squee.
mslandstill | 4 Seal of Fire | 2 Pyroblast, 2 Sulfuric Vortex | Sulfuric Vortex wins alone if it stays.
msstifle | 4 Seal of Fire, 2 Volcanic Hammer, 1 Orcish Librarian | 4 Pyroblast, 3 Ensnaring Bridge | A 12/12 can't attack through Ensnaring Bridge.
msreplenish | 4 Seal of Fire, 1 Orcish Librarian | 2 Sulfuric Vortex, 1 Phyrexian Furnace, 2 Anarchy | Race, and break their special lands.
msenchantress | 4 Seal of Fire | 2 Sulfuric Vortex, 2 Anarchy | Anarchy destroys Solitary Confinement and Sacred Mesa together.`);

  G("msgoblins", "Goblins with black tricks", ["Goblin Lackey on turn one puts a Goblin from your hand into play when it connects. Goblin Warchief, Piledriver and Ringleader do the rest.", "Black adds Cabal Therapy, which a Goblin token or Matron can pay for the second time, and Living Death, which brings back everything that died."],
    ["Goblin Matron finds the Goblin you need. Usually that is Goblin Warchief.", "Goblin Pyromancer gives +3/+0 to all your Goblins and destroys them at the end of the turn. Cast it only to win.", "Burning Wish takes a sorcery from the sideboard, or a card of yours that is in exile.", "With combat damage on the stack, sacrifice blocked Goblins to Siege-Gang Commander.", "Cycle Gempalm Incinerator. It can't be countered like a spell."], "msprimer", `
mselves | 1 Burning Wish, 1 Living Death | 1 Goblin King, 1 Pyrokinesis | Goblin Sharpshooter is the best card here.
mssligh | 1 Goblin Tinkerer, 1 Living Death | 1 Goblin King, 1 Chainer's Edict | A Goblin King puts the whole team out of reach of small burn.
mslandstill | 1 Goblin Tinkerer, 1 Skirk Prospector | 2 Pyroblast | Take Wrath of God with Cabal Therapy.
msreplenish | 3 Gempalm Incinerator, 1 Goblin Sharpshooter | 2 Tormod's Crypt, 2 Duress | Be fast, and keep the Crypt ready.
msnecro | 1 Goblin Tinkerer, 2 Skirk Prospector | 2 Dralnu's Crusade, 1 Goblin King | Each of these undoes one Engineered Plague.`);

  G("msoath", "Break their lands, then attack", ["Winter's Grasp, Thermokarst, Wasteland and Rishadan Port keep the other side from playing, and Sphere of Resistance makes every spell cost more.", "Lands in every graveyard feed Terravore. Oath of Druids finds one for free whenever the other side has more creatures, and Treetop Village and Mishra's Factory attack without counting against it."],
    ["Mox Diamond puts a land into the graveyard, which already helps Terravore.", "Oath of Druids counts creatures in play. Your lands are creatures only until the end of the turn.", "Destroy their second land rather than their fourth.", "Sylvan Library may give extra cards for four life each. Against slow decks take them.", "Earthquake for a little clears small creatures and leaves Terravore standing."], "", `
mselves | 4 Winter's Grasp | 2 Pyroclasm, 1 Cursed Totem, 1 Call of the Herd | Cursed Totem turns off their mana Elves.
mssligh | 4 Sylvan Library | 2 Zuran Orb, 1 Call of the Herd, 1 Pyroclasm | Zuran Orb turns lands into life and makes Terravore bigger.
mslandstill | 1 Earthquake, 1 Pyroclasm, 2 Naturalize | 4 Black Vise | A full hand that can't be cast takes damage each turn.
msreplenish | 1 Earthquake, 1 Pyroclasm, 2 Oath of Druids | 2 Pyroblast, 1 Red Elemental Blast, 1 Phyrexian Furnace | Keep mana for a Pyroblast on Attunement or Parallax Tide.
msgoblins | 4 Sphere of Resistance | 2 Pyroclasm, 1 Cursed Totem, 1 Call of the Herd | On the draw the Sphere is too late.`);

  G("mscounterburn", "Counterspells and burn", ["Lightning Bolt and Fire // Ice handle what comes early, and Counterspell, Prohibit and Exclude stop what comes later. Accumulated Knowledge and Fact or Fiction keep the hand full.", "Faerie Conclave, Mishra's Factory or Morphling wins once the other side has nothing left. Urza's Rage finishes."],
    ["Morphling with combat damage on the stack: make its power high before damage, and its toughness high after it.", "Cast Fact or Fiction and Accumulated Knowledge at the end of their turn.", "Prophetic Bolt deals four and gives you the best of four cards.", "Rolling Earthquake hits flyers too, and both players.", "Nevinyrral's Disk destroys your own creatures, but not your lands."], "", `
mselves | 2 Prohibit, 1 Fact or Fiction, 1 Exclude | 2 Pyroclasm, 2 Hibernation | Hibernation returns the whole team, and its mana, to their hand.
mssligh | 2 Fact or Fiction, 2 Repulse | 2 Hydroblast, 2 Pyroclasm | Counter Cursed Scroll at all costs.
msgoblins | 2 Fact or Fiction, 2 Exclude | 2 Pyroclasm, 2 Hydroblast | Kill Goblin Lackey at once.
msreplenish | 4 Fire // Ice, 2 Repulse | 2 Tormod's Crypt, 2 Pyroblast, 2 Annul | Burn is weak here, so every counterspell counts.
msstifle | 2 Repulse, 2 Grim Lavamancer, 1 Rolling Earthquake | 2 Pyroblast, 2 Annul, 1 Shattering Pulse | Annul stops Phyrexian Dreadnought for one mana.`);

  G("msstifle", "A 12/12 for two mana", ["Phyrexian Dreadnought costs one, but wants twelve power of creatures sacrificed as it arrives. Stifle or Vision Charm deals with that demand, and a 12/12 with trample stays.", "Force of Will, Daze and Meddling Mage protect it. Two attacks usually win."],
    ["Cast the Dreadnought, let its ability go on the stack, then answer with Stifle.", "Vision Charm makes it phase out. It comes back next turn, and nothing triggers.", "Enlightened Tutor finds the Dreadnought at the end of their turn.", "Stifle also stops a fetch land or Wasteland when there is nothing better to do.", "Wait a turn if you can have a counterspell ready."], "msprimer", `
mslandstill | 2 Vision Charm, 1 Lotus Petal | 1 Winter Orb, 2 Annul | They have an answer, so don't run into it without a counterspell.
mssligh | 3 Gush, 1 Force of Will | 3 Hydroblast, 1 Seal of Cleansing | Seal of Cleansing is for Ensnaring Bridge.
msgoblins | 3 Gush, 2 Counterspell | 3 Hydroblast, 2 Swords to Plowshares | Get to turn three, and the 12/12 wins.
mselves | 3 Daze, 1 Counterspell | 2 Swords to Plowshares, 2 Cursed Totem | Cursed Totem turns off every Elf that makes mana.
msreplenish | 2 Swords to Plowshares, 2 Vision Charm | 2 Annul, 1 Phyrexian Furnace, 1 Tormod's Crypt | Name Replenish with Meddling Mage.`);

  G("msenchantress", "Draw a card for every enchantment", ["Argothian Enchantress and Enchantress's Presence draw a card each time you cast an enchantment, and almost every spell here is one. Serra's Sanctum pays for long chains.", "Earthcraft ends the game. With Squirrel Nest on a basic land, each Squirrel untaps the land that made it. With Fertile Ground on the land, Sacred Mesa does the same with flying Pegasi."],
    ["Put every land enchantment on the same basic land. Earthcraft untaps it again and again.", "Goblin Bombardment throws the whole crowd at the other player at once.", "Solitary Confinement stops all damage. Draw from Enchantress to pay for it, since you skip your draw.", "Sterling Grove protects your other enchantments, and finds one when you sacrifice it.", "A creature that just arrived can still be tapped for Earthcraft."], "msprimer", `
mssligh | 1 Abundance, 1 Goblin Bombardment, 1 Earthcraft | 3 Elephant Grass | Survive first. Confinement wins the game.
msgoblins | 1 Abundance, 1 Squirrel Nest, 2 Exploration, 1 Earthcraft | 3 Elephant Grass, 2 Swords to Plowshares | Goblins can't pay for Elephant Grass and cast spells as well.
mslandstill | 3 Solitary Confinement | 2 City of Solitude, 1 Sylvan Library | With City of Solitude they can't cast counterspells in your turn.
mscounterburn | 3 Solitary Confinement | 2 City of Solitude, 1 Sylvan Library | Bait with a small enchantment first.
msstifle | 1 Abundance, 2 Exploration, 1 Squirrel Nest | 2 Swords to Plowshares, 2 Seal of Cleansing | Each of these stops the 12/12 for one card.`);

  G("msnecro", "Necropotence and Pernicious Deed", ["Discard takes the best cards, Pernicious Deed sweeps away what got through, and Necropotence pays life for a new hand every turn.", "Entomb puts Nether Spirit into the graveyard, and it comes back every upkeep as long as it is the only creature there. Call of the Herd and Treetop Village finish."],
    ["Keep Nether Spirit the only creature card in your graveyard.", "Entomb also finds Roar of the Wurm, which can be cast from the graveyard.", "You gain little life here, so stop paying for Necropotence in time against red.", "Necropotence has you skip your draw step. The new cards come at the end of your turn.", "Cabal Therapy can sacrifice Nether Spirit, which returns next turn."], "msprimer", `
mselves | 4 Duress | 4 Engineered Plague | Name Elf.
mssligh | 3 Necropotence, 1 Entomb | 1 Gigapede, 2 Engineered Plague, 1 Powder Keg | Necropotence costs too much life here.
msgoblins | 4 Duress, 1 Necropotence | 4 Engineered Plague, 1 Powder Keg | Name Goblin. Two of them end the game.
msreplenish | 3 Smother, 1 Spinning Darkness, 1 Diabolic Edict | 3 Tormod's Crypt, 1 Coffin Purge, 1 Naturalize | Discard first, then the Crypt.
mslandstill | 3 Smother, 1 Spinning Darkness | 2 Haunting Echoes, 2 Wasteland | Wasteland for the lands that attack.`);

  G("msrock", "Discard, walls and big creatures", ["Duress, Cabal Therapy and Hymn to Tourach empty the other hand, and Pernicious Deed clears the table when it is needed.", "Ravenous Baloth, Spiritmonger and Deranged Hermit win the fight on the ground, and Recurring Nightmare trades a small creature for a big one from the graveyard."],
    ["Veteran Explorer gives both players two basic lands when it dies. You have thirteen basics, many decks have few.", "Sacrifice Veteran Explorer or Yavimaya Elder to Cabal Therapy.", "Phyrexian Plaguelord can sacrifice a creature that has already put its combat damage on the stack.", "Volrath's Stronghold puts a creature back on top of the library every turn.", "Gigapede can return from the graveyard in your upkeep if you discard a card."], "msprimer", `
mselves | 3 Hymn to Tourach, 1 Skeletal Scrying | 3 Engineered Plague, 1 Smother | Plague on Elf, Deed for one.
mssligh | 1 Skeletal Scrying, 2 Cabal Therapy | 2 Smother, 1 Withered Wretch | Find Ravenous Baloth and keep a second Beast to sacrifice.
msgoblins | 3 Hymn to Tourach, 1 Gigapede, 1 Skeletal Scrying | 3 Engineered Plague, 2 Smother | Kill Goblin Lackey, then name Goblin.
msreplenish | 2 Chainer's Edict, 1 Phyrexian Plaguelord, 1 Veteran Explorer | 2 Phyrexian Furnace, 1 Withered Wretch, 1 Naturalize | Take Replenish and keep the graveyard small.
msenchantress | 2 Chainer's Edict, 2 Wall of Blossoms, 1 Phyrexian Plaguelord | 4 Naturalize, 1 Haunting Echoes | Pernicious Deed for three is the whole plan.`);

  G("msdrake", "Land Tax with a fast clock", ["Land Tax finds three basic lands a turn while the other side has more lands. Scroll Rack trades them for fresh cards, and Mox Diamond turns them into mana.", "Sea Drake is a 4/3 flyer for three mana and returns two of your lands to your hand, which only helps Land Tax. Psychatog eats the extra cards and hits very hard."],
    ["Stay one land behind and Land Tax works every turn.", "Shuffle with Land Tax or a fetch land after Scroll Rack puts bad cards on top.", "Gush returns two Islands instead of costing mana, which also keeps you behind on lands.", "Voidmage Prodigy counters a spell if you sacrifice a Wizard. Meddling Mage is one too.", "Make Psychatog bigger before combat damage goes on the stack. After that it only gets harder to kill."], "msprimer", `
mselves | 3 Daze, 1 Voidmage Prodigy | 3 Engineered Plague, 1 Powder Keg | Name Elf, then race in the air.
mssligh | 2 Gush, 1 Winter Orb, 1 Voidmage Prodigy | 3 Chill, 1 Hydroblast | Chill makes every burn spell cost two more.
msgoblins | 2 Gush, 3 Daze, 1 Winter Orb | 3 Chill, 3 Engineered Plague | Either one alone slows them a lot.
msreplenish | 3 Swords to Plowshares | 2 Annul, 1 Tormod's Crypt | Name Replenish with Meddling Mage.
msoath | 2 Gush, 1 Voidmage Prodigy | 1 Back to Basics, 1 Seal of Cleansing, 1 Annul | Back to Basics locks most of their lands.`);

  G("msreplenish", "Fill the graveyard, bring it all back", ["Attunement, Frantic Search and Strategic Planning put enchantments into the graveyard. Replenish returns all of them at once.", "Opalescence turns the others into creatures as big as their cost. Parallax Wave takes blockers away, and Parallax Tide takes lands."],
    ["Return Attunement to your hand to draw three and discard four, then cast it again.", "Parallax Tide: use every counter in answer to the last one leaving, and the lands never come back.", "With Opalescence down, Parallax Wave can exile itself and return with new counters.", "You can cast the enchantments from your hand as well, so a graveyard answer isn't the end.", "Discard Decree of Silence and it returns with Replenish to counter three spells."], "msprimer", `
mslandstill | 4 Seal of Cleansing | 3 Defense Grid, 1 Illumination | Defense Grid makes their counterspells cost three more in your turn.
mscounterburn | 4 Seal of Cleansing | 3 Defense Grid, 1 Aura of Silence | Play the Grid first, Replenish later.
mssligh | 2 Decree of Silence, 2 Deep Analysis | 2 Sphere of Law, 2 Seal of Removal | Sphere of Law takes two off every red source.
msstifle | 2 Decree of Silence, 2 Deep Analysis | 2 Seal of Removal, 2 Null Rod | Seal of Removal sends the 12/12 back to the hand.
mselves | 2 Deep Analysis, 1 Decree of Silence | 2 Seal of Removal, 1 Aura of Silence | Parallax Wave buys the turns you need.`);

  G("msgators", "The best cheap cards of every color", ["Birds of Paradise and lands that make any color pay for cheap threats: Phyrexian Negator is a 5/5 for three, and Call of the Herd makes two 3/3 Elephants.", "Swords to Plowshares, Fire // Ice and Lightning Bolt clear the way, and Winter Orb holds the other side down while your creatures make mana."],
    ["Each damage dealt to Phyrexian Negator costs you a permanent. Keep it away from burn and big blockers.", "Winter Orb lets each player untap one land a turn. Birds and Elves don't care.", "Rancor returns to your hand when it goes to the graveyard.", "Thornscape Apprentice taps a blocker for one white mana.", "City of Brass and Gemstone Mine cost life or run out, so use the basic Forests first."], "", `
mselves | 3 Winter Orb, 2 Mana Leak | 3 Engineered Plague, 2 Lightning Bolt | Bolt the first mana Elf, always.
mssligh | 4 Phyrexian Negator, 2 Winter Orb | 2 Anurid Brushhopper, 2 Hydroblast, 2 Lightning Bolt | Phyrexian Negator loses the game against burn.
msgoblins | 3 Mana Leak, 1 Winter Orb, 1 Phyrexian Negator | 3 Engineered Plague, 2 Lightning Bolt | Kill Goblin Lackey, then name Goblin.
mslandstill | 4 Swords to Plowshares | 2 Armageddon, 2 Meddling Mage | Armageddon takes their lands and their attackers.
msreplenish | 4 Swords to Plowshares | 2 Meddling Mage, 2 Naturalize | Name Replenish.`);

  // ---------- Old School 95 ----------
  G("nflich", "Trade zero life for the win", ["Lich sets your life to zero and turns every life you would gain into a card. Then Mirror Universe swaps life totals: they get your zero and lose at once.", "Until then Necropotence, Fastbond and Zuran Orb turn life into cards and lands into life. It won the 2020 Fall Brawl without losing a match in this format."],
    ["Mirror Universe works only in your upkeep. Cast it a turn before Lich if you can.", "With Lich in play, Zuran Orb draws two cards for each land you sacrifice.", "Damage to a Lich costs a permanent for each point. Never sacrifice Lich itself, or you lose.", "With Fastbond and Zuran Orb, each extra land gains one life more than it costs.", "Low on life without Lich? Mirror Universe still swaps your two for their twenty."], "nfbrawl", `
nfuwr | 1 Mana Short, 1 Hurkyl's Recall, 1 Braingeyser, 2 Avoid Fate | 2 Gloom, 3 Paralyze | Gloom makes their white cards cost three more.
nfatog | 1 Mana Short, 1 Mind Twist, 1 Braingeyser | 3 Erhnam Djinn | A 4/5 body stops Atog and Mishra's Factory.
nfblack | 1 Mana Short, 1 Hurkyl's Recall, 1 Glacial Chasm | 3 Paralyze | Paralyze Hypnotic Specter first.
nfmirror | 2 Lich, 1 Dark Heart of the Wood, 1 Hurkyl's Recall | 4 Serendib Efreet | They have Disenchant, so leave Lich out and attack.
nfmill | 2 Lich, 2 Glacial Chasm, 1 Dark Heart of the Wood, 2 Avoid Fate | 4 Serendib Efreet, 3 Erhnam Djinn | They take out their removal, and big creatures walk in.`);

  G("nfedge", "Lands as ammunition", ["Land Tax fills your hand with basic lands, and Land's Edge throws them for two damage each. Ivory Tower gains life for the full hand while you wait.", "Zur's Weirding is the other way to win. With enough life, you pay two whenever they would draw something good, and they never see it."],
    ["Stay behind on lands. Land Tax only works while they have more than you.", "Zuran Orb sacrifices lands to get you there, and saves your life.", "Land's Edge can be used by either player, so count the lands in their hand too.", "Land's Edge can throw any card, but only a land does damage.", "Watch your library: Sylvan Library and Land Tax empty it quickly. Save Timetwister for that."], "nfbrawl", `
nfuwr | 1 Zur's Weirding, 1 Mind Twist, 1 Armageddon, 1 Recall, 1 Blood Moon, 1 Timetwister | 2 Swords to Plowshares, 3 Pyroclasm, 1 The Abyss | Pyroclasm kills Lions and Orders. Serendib Efreet needs Swords.
nfblack | 1 Zur's Weirding, 1 Armageddon, 1 Blood Moon, 1 Recall | 3 Pyroclasm, 1 The Abyss | Their Knights have protection from white, so sweep them.
nfatog | 1 Zur's Weirding, 1 Armageddon, 1 Mind Twist | 2 Disenchant, 1 Swords to Plowshares | Take Ankh of Mishra off the table before you use Land Tax.
nfmill | 2 Swords to Plowshares, 1 The Abyss, 1 Zuran Orb | 2 Disenchant, 2 Serra Angel | Disenchant is for Millstone.
nflich | 2 Swords to Plowshares, 1 The Abyss | 2 Disenchant, 1 Blood Moon | Hold Disenchant for Lich. It wins the game.`);

  G("nfuwr", "Small creatures, big spells", ["Savannah Lions and Order of the White Shield start attacking on turn one or two. Serendib Efreet and Serra Angel follow in the air.", "Seven burn spells clear blockers or finish the game, four Disenchants deal with everything that isn't a creature, and four Strip Mines keep the other side short on mana."],
    ["Order of the White Shield has protection from black. Black decks can hardly touch it.", "Pay one white for first strike or two for +1/+0 once blocks are known.", "Clairvoyance shows their hand, and replaces itself next turn.", "Serendib Efreet costs you one life each turn. Keep attacking with it.", "Count your burn. Seven life is often two turns, not four."], "nfbrawl", `
nfblack | 3 Clairvoyance, 1 Timetwister | 1 Karma, 1 Circle of Protection: Black, 2 Swords to Plowshares | Swords is for Hypnotic Specter. It can't touch the Knights.
nfatog | 3 Clairvoyance, 2 Savannah Lions | 2 Divine Offering, 3 Swords to Plowshares | Destroy Ankh of Mishra and Black Vise on sight.
nfburn | 3 Clairvoyance, 1 Timetwister | 2 Blue Elemental Blast, 1 Circle of Protection: Red, 1 Red Elemental Blast | Protect Serra Angel, and she wins alone.
nfmirror | 3 Clairvoyance | 1 Karma, 2 Red Elemental Blast | Don't put everything on the table while they have Nevinyrral's Disk.
nfmill | 3 Clairvoyance, 1 Balance | 2 Divine Offering, 2 Red Elemental Blast | Any artifact removal buys several turns.`);

  G("nfburn", "Burn with four Black Vise", ["Sixteen burn spells, four Black Vise and four Serendib Efreet end games quickly. Mishra's Factory attacks without costing a card.", "A few counterspells and the powerful blue cards keep it going, and four Strip Mines leave the other player with a full hand for Black Vise."],
    ["Black Vise is best on turn one. Strip Mine right after keeps their hand full.", "Burn small creatures early, and the player late.", "Mana Drain gives mana on your next main phase. Plan a big Fireball for it.", "Psionic Blast costs you two life. Watch out in a race.", "Psychic Purge is great when they make you discard it: they lose five."], "nfbrawl", `
nfuwr | 1 Hurkyl's Recall, 1 Psychic Purge, 1 Power Sink, 1 Copy Artifact | 1 Earthquake, 1 Pyrotechnics, 2 Control Magic | Pyrotechnics can kill two creatures at once.
nfatog | 1 Power Sink, 1 Psychic Purge, 1 Timetwister, 1 Copy Artifact | 1 Blue Elemental Blast, 2 Hydroblast, 1 Artifact Blast | Your Hurkyl's Recall stays in: it returns all their artifacts.
nfblack | 1 Hurkyl's Recall, 1 Copy Artifact, 1 Power Sink | 1 Earthquake, 1 Pyrotechnics, 1 Control Magic | Psychic Purge stays in against Hymn to Tourach.
nfmirror | 1 Hurkyl's Recall, 1 Copy Artifact, 1 Power Sink | 2 Pyroblast, 1 Deflection | Deflection turns Hymn to Tourach or Mind Twist around.
nfedge | 1 Psychic Purge, 1 Power Sink | 1 Hurkyl's Recall, 1 Artifact Blast | Get Ivory Tower off the table.`);

  G("nfmirror", "Spend your life, then trade it", ["Necropotence turns life into cards. When little is left, Mirror Universe takes the other player's life total and gives them yours.", "Hymn to Tourach, Swords to Plowshares, Balance and Nevinyrral's Disk hold the table, and one Drain Life finishes a player who suddenly has three life."],
    ["Dark Ritual on turn one means Necropotence on turn one.", "Mirror Universe works only in your upkeep, so it has to survive a turn.", "Take from Necropotence only up to seven cards. The rest would be discarded.", "Nevinyrral's Disk destroys your own Necropotence too. Use it when you no longer need the cards.", "Drain Life takes black mana for X, so keep your Swamps."], "nfbrawl", `
nfuwr | 1 Braingeyser, 1 Merchant Scroll, 1 Mana Drain, 2 Mirror Universe | 2 Swords to Plowshares, 1 Drain Life, 2 The Abyss | The Abyss can't take Order of the White Shield, so keep Swords for it.
nfblack | 1 Braingeyser, 1 Merchant Scroll, 1 Mana Drain | 2 The Abyss, 1 Drain Life | Swords to Plowshares is only for Hypnotic Specter here.
nfburn | 1 Braingeyser, 1 Merchant Scroll, 1 Brainstorm | 2 Hydroblast, 1 Zuran Orb | Pay less life to Necropotence than you would like.
nfatog | 1 Braingeyser, 1 Merchant Scroll, 1 Mana Drain, 1 Brainstorm, 1 Necropotence | 2 Disenchant, 2 Hydroblast, 1 Zuran Orb | Black Vise and Necropotence in the same game cost too much life.
nfmill | 2 Swords to Plowshares, 2 Drain Life | 2 Disenchant, 1 Hurkyl's Recall, 1 Black Vise | Your library is a resource here. Take only the cards you need.`);

  G("nfmill", "Two cards a turn, forever", ["Four Millstones put the other library into the graveyard, two cards at a time. Copy Artifact makes more of them, and Transmute Artifact finds the first.", "Counterspells, Swords to Plowshares, Disenchant and The Abyss answer what matters. There isn't a single creature, so their removal does nothing."],
    ["Use Millstone at the end of their turn, after you know you don't need a counterspell.", "Ray of Erasure takes one card and draws you one next turn.", "Transmute Artifact turns a spare Mox into a Millstone for the difference in cost.", "City in a Bottle shuts off Serendib Efreet, Juzám Djinn, City of Brass and Library of Alexandria. Yours too.", "Tormod's Crypt stops them from getting milled cards back with Recall or Regrowth."], "nfbrawl", `
nfuwr | 2 Tormod's Crypt, 2 Ray of Erasure | 1 Moat, 1 Wrath of God, 1 Swords to Plowshares, 1 Maze of Ith | Moat stops everything but Serendib Efreet and Serra Angel.
nfburn | 2 Tormod's Crypt, 2 Ray of Erasure | 2 Blue Elemental Blast, 1 Circle of Protection: Red, 1 Zuran Orb | Empty your hand quickly against Black Vise.
nfatog | 2 Tormod's Crypt, 3 Ray of Erasure | 2 Blue Elemental Blast, 1 Circle of Protection: Red, 1 Divine Offering, 1 Zuran Orb | Circle of Protection: Red stops Atog and burn, but not Ankh or Vise.
nfblack | 2 Tormod's Crypt, 2 Ray of Erasure | 1 Circle of Protection: Black, 1 Moat, 1 Wrath of God, 1 Maze of Ith | Swords to Plowshares can't touch their Knights.
nflich | 2 Swords to Plowshares | 1 Divine Offering, 1 Tormod's Crypt | Disenchant on Lich wins at once.`);

  G("nfatog", "Artifacts that hurt, then get eaten", ["Ankh of Mishra deals two damage for every land, and Black Vise punishes a full hand. Both come down on the first turns.", "Fourteen burn spells do the rest. Atog eats artifacts that are no longer useful for +2/+2 each, and often deals the last ten points alone."],
    ["Play your own lands before Ankh of Mishra. Afterwards each one costs you two life.", "Strip Mine their land under Ankh: replacing it costs two life.", "Feed Atog only after blocks are known, or in answer to removal on an artifact.", "Three lands are enough for this deck.", "City in a Bottle removes Serendib Efreet and Library of Alexandria. It takes your City of Brass too."], "nfbrawl", `
nfburn | 4 Ankh of Mishra | 2 Blue Elemental Blast, 1 Zuran Orb, 1 Red Elemental Blast | They need as few lands as you do.
nfuwr | 2 Psionic Blast, 1 City in a Bottle, 1 Timetwister | 2 Swords to Plowshares, 2 Pyroclasm | Pyroclasm kills Atog too, so choose one plan.
nfblack | 1 City in a Bottle, 2 Ankh of Mishra | 2 Pyroclasm, 1 Disenchant | Disenchant Necropotence as soon as it lands.
nfedge | 2 Psionic Blast | 2 Disenchant | Ivory Tower and Land Tax are the only cards that matter.
nfmill | 1 Balance, 1 Atog | 2 Red Elemental Blast | Red Elemental Blast for one mana fights their counterspells.`);

  G("nfhaups", "Destroy everything, keep the storm", ["Stormbind turns any card in hand into two damage, and Land Tax fills the hand with lands to throw. Swords, Disenchant and burn deal with the early game.", "Jokulhaups destroys every artifact, creature and land. Your enchantments stay, so afterwards Land Tax and Stormbind win against an empty table. It won the 2018 Bootleggers Christmas tournament."],
    ["Stormbind discards at random. Use it with a hand of only lands when you can.", "Return Blinking Spirit to your hand for free before anything kills it, also after it blocked.", "Hold a few lands back before Jokulhaups. With Fastbond you put them all down at once.", "Zuran Orb turns lands into life in answer to your own Jokulhaups.", "Stay behind on lands to keep Land Tax going."], "nfxmas", `
nfuwr | 2 Disenchant, 1 Feldon's Cane | 1 Wrath of God, 1 Pyroclasm, 1 Maze of Ith | Hold Swords to Plowshares for Serra Angel and Serendib Efreet.
nfatog | 1 Feldon's Cane, 1 Blinking Spirit, 1 Jokulhaups | 1 Crumble, 1 Shatter, 1 Circle of Protection: Red | Ankh of Mishra turns your Land Tax against you. Destroy it first.
nfburn | 1 Feldon's Cane, 1 Jokulhaups | 1 Circle of Protection: Red, 1 Crumble | Circle of Protection: Red wins if it stays on the table.
nfblack | 1 Feldon's Cane, 2 Swords to Plowshares | 1 Wrath of God, 1 Pyroclasm, 1 Maze of Ith | Their Knights have protection from white. Sweep them instead.
nfmill | 4 Swords to Plowshares | 4 Disrupting Scepter | They have no creatures at all.
nfedge | 4 Swords to Plowshares | 3 Black Vise, 1 Crumble | A Land Tax hand is exactly what Black Vise wants.`);

  G("nfblack", "Knights, Hymns and Necropotence", ["Dark Ritual brings out Hypnotic Specter or a Knight on turn one. Hymn to Tourach and Sinkhole attack hand and mana at the same time.", "Necropotence refills your hand for as long as your life lasts, and Drain Life wins some of it back."],
    ["Dark Ritual into Hypnotic Specter on turn one wins many games alone.", "Order of the Ebon Hand and Knight of Stromgald have protection from white, so Swords to Plowshares can't touch them.", "Pay for first strike or extra power once blocks are known.", "Cast your spells first, then use Necropotence. The cards come at the end of your turn.", "Save Drain Life for the last points, or for when you need life for Necropotence."], "nfxmas nffall", `
nfuwr | 4 Sinkhole, 1 Ivory Tower | 2 Gloom, 3 Terror | Terror can't touch Order of the White Shield. Gloom slows it down.
nfatog | 3 Sinkhole | 3 Terror | Kill Atog in answer to the first sacrifice.
nfburn | 2 Sinkhole | 2 Terror | Terror is for Serendib Efreet.
nfmirror | 1 Zuran Orb, 1 Ivory Tower | 1 Mind Twist, 1 Nevinyrral's Disk | Whoever sticks Necropotence is ahead.
nfhaups | 2 Sinkhole | 2 Gloom | Gloom makes Land Tax, Swords and Disenchant cost three more.
nfmill | 1 Zuran Orb, 1 Ivory Tower, 1 Drain Life | 2 Gloom, 1 Mind Twist | Hit the hand first, then the player.`);

  // ---------- Old Frame Vintage ----------
  G("vremora", "Tax every spell, then win late", ["Mystic Remora asks for four mana each time the other player casts a noncreature spell, or you draw a card. In a format of Moxen and tutors that is a flood of cards.", "Force of Will, Mana Drain and Misdirection protect it. Morphling or a big Decree of Justice ends the game, often many turns later. Elías Úbeda won the 2026 World Championship with this list."],
    ["Cast Mystic Remora on turn one and keep paying for it two or three times.", "Meditate costs you a turn, so cast it when the table is quiet.", "Chain of Vapor answers a big creature now. Mana Drain answers it when it comes back.", "Mana from Mana Drain on their turn pays for Morphling on yours.", "Cycle Decree of Justice at the end of their turn when you have nothing to counter."], "vt26", `
vdrain | 1 Moat, 1 Balance, 1 Seal of Cleansing, 2 Chain of Vapor | 3 Meddling Mage, 1 Arcane Laboratory, 1 Tormod's Crypt | One spell a turn and no graveyard is the end of a storm deck.
vrobots | 3 Misdirection, 2 Meditate | 1 Hurkyl's Recall, 1 Energy Flux, 3 Swords to Plowshares | Energy Flux makes every robot cost two each turn.
vgoblins | 3 Misdirection, 1 Rebuild, 1 Seal of Cleansing, 1 Mystic Remora | 4 Swords to Plowshares, 1 Propaganda, 1 Circle of Protection: Red | Survive until Moat or Morphling.
vmadness | 3 Misdirection, 1 Rebuild, 1 Seal of Cleansing, 1 Mystic Remora | 4 Swords to Plowshares, 2 Tormod's Crypt | Crypt the graveyard before Roar of the Wurm is cast from it.
vsligh | 1 Rebuild, 2 Chain of Vapor | 1 Circle of Protection: Red, 2 Swords to Plowshares | The Circle wins the game if it lands and you keep mana for it.`);
  G("vdrain", "Counter, draw, then empty their library", ["A counterspell deck that wins in one turn. Mana Drain and Accumulated Knowledge build a lead, then cheap spells pile up and Brain Freeze mills a whole library.", "Yawgmoth's Will plays every spell from the graveyard a second time, which is usually enough. Drain Storm won the 2024 World Championship and finished second in 2026."],
    ["Brain Freeze mills three cards for each spell cast that turn, itself included. Seventeen or eighteen spells empty a fresh library.", "Two Brain Freezes, or one cast again with Yawgmoth's Will, need far fewer spells.", "They lose when they next draw, so you must survive until then.", "Use Intuition for three copies of Accumulated Knowledge.", "Don't pay for Force of Will with Brain Freeze unless you must."], "vt26 vt24 vtstorm", `
vremora | 1 Hurkyl's Recall, 1 Rebuild, 1 Tormod's Crypt, 1 Timetwister, 1 Frantic Search | 3 Duress, 2 Annul | Annul stops Mystic Remora for one mana.
vstax | 2 Disrupt, 1 Tormod's Crypt, 1 Gush, 1 Frantic Search | 2 Annul, 2 Hurkyl's Recall, 1 Rebuild | Pick up their table at the end of their turn, then go off.
vrobots | 2 Disrupt, 1 Gush, 1 Tormod's Crypt, 1 Merchant Scroll | 2 Hurkyl's Recall, 1 Rebuild, 2 Annul | The same plan, but you have less time.
vsligh | 1 Hurkyl's Recall, 1 Rebuild | 2 Hydroblast | Save counterspells for Pyrostatic Pillar and Null Rod.
vmadness | 1 Hurkyl's Recall, 1 Rebuild | 2 Tormod's Crypt | Slow them by one or two turns and win first.`);
  G("vhulk", "One Psychatog, one big swing", ["Psychatog eats your hand and graveyard and grows with every card. Accumulated Knowledge and Intuition fill both, so one attack can kill from twenty.", "Everything else keeps the way clear: Duress, Force of Will and Mana Drain. Cunning Wish finds Berserk or whatever answer the game needs. This list finished third in 2026."],
    ["Discard cards and exile graveyard cards only after blockers are declared.", "Berserk doubles Psychatog's power. Get it with Cunning Wish for a faster kill.", "Yawgmoth's Will needs a full graveyard, so cast it before Psychatog eats yours.", "Hold Psychatog back as a blocker until you can protect it."], "vt26 vt24", `
vdrain | 1 Swords to Plowshares, 1 Deep Analysis | 1 Mind Twist, 1 Disrupt | Mind Twist off a Mana Drain can end it.
vstax | 1 Swords to Plowshares, 2 Duress | 1 Naturalize, 1 Disenchant, 1 Hurkyl's Recall | Answer the first Sphere of Resistance.
vsligh | 2 Duress | 2 Blue Elemental Blast | Keep your life above eight and Psychatog on the table.
vmadness | 2 Duress | 1 Swords to Plowshares, 1 Snuff Out | Remove Wild Mongrel and block the rest.
vfish | 1 Regrowth, 1 Duress | 1 Diabolic Edict, 1 Snuff Out | Kill Meddling Mage if it names Psychatog.`);
  G("vrobots", "Big artifacts, ahead of schedule", ["Mishra's Workshop pays for Juggernaut or Su-Chi on the first turns. Goblin Welder swaps a spare Mox for whatever was destroyed or countered.", "Sphere of Resistance, Tangle Wire, Ankh of Mishra and Pyrostatic Pillar make every answer slow and painful. It took fourth place at the 2026 World Championship."],
    ["Lead with Sphere of Resistance if you can: your Workshops barely notice it.", "Goblin Welder can answer a removal spell by welding away its target.", "Play your own lands before Ankh of Mishra when you can.", "Tangle Wire works best with spare artifacts of yours to tap."], "vt26", `
vdrain | 1 Triskelion, 2 Ankh of Mishra, 2 Tangle Wire | 3 Red Elemental Blast, 1 Pyrostatic Pillar, 1 Jester's Cap | Jester's Cap can take both copies of Brain Freeze.
vstax | 3 Pyrostatic Pillar, 1 Ankh of Mishra | 2 Rack and Ruin, 2 Shattering Pulse | They have more artifacts than you do.
vtnt | 3 Pyrostatic Pillar, 2 Ankh of Mishra | 2 Rack and Ruin, 2 Shattering Pulse, 1 Tormod's Crypt | Whoever's Goblin Welder lives wins.
vmadness | 2 Ankh of Mishra, 1 Jester's Cap | 3 Tormod's Crypt | Take away Roar of the Wurm and Squee.
vhulk | 1 Triskelion, 3 Ankh of Mishra, 1 Tangle Wire | 3 Red Elemental Blast, 2 Blood Moon | Blood Moon leaves them with two Islands.`);
  G("vlands", "Draw a card for every land", ["Exploration and Fastbond allow extra land drops, and Horn of Greed draws a card for each. Trade Routes picks lands up so they can be played again.", "Time Warp and Time Walk turn that into turns the other player never gets, while Treetop Village attacks. Gaea's Blessing puts used cards back. It led the 2026 World Championship after the Swiss rounds."],
    ["Horn of Greed draws for both players, so play it when you can use it first.", "With Trade Routes, tap a land for mana, return it, and play it again.", "Zuran Orb pays back the life that Fastbond costs.", "Constant Mists with buyback stops an attack every turn for one land.", "This real list has 62 cards in the main deck."], "vt26", `
vgoblins | 3 Daze, 3 Mana Drain, 1 Gush | 4 Oath of Druids, 1 Triskelion, 1 Spike Weaver, 1 Ancestor's Chosen | Oath of Druids brings a big creature every turn.
vsligh | 3 Daze, 1 Gush, 1 Timetwister | 4 Oath of Druids, 1 Ancestor's Chosen | Fetch basic lands to blunt Price of Progress.
vmadness | 3 Daze, 2 Mana Drain, 1 Gush | 4 Oath of Druids, 1 Spike Weaver, 1 Triskelion | Spike Weaver stops three attacks.
vrobots | 3 Daze, 1 Gush, 1 Timetwister, 1 Regrowth | 4 Oath of Druids, 1 Spike Weaver, 1 Naturalize | Keep Force of Will for Sphere of Resistance.
vdrain | 1 Zuran Orb, 1 Scroll Rack | 1 Stifle, 1 Krosan Reclamation | Stifle stops the copies of Brain Freeze.`);
  G("vstax", "Nobody gets to play", ["Sphere of Resistance, Tangle Wire and Smokestack leave the other player with nothing, while Mishra's Workshop keeps you moving. The format's own site also calls it Prison Control.", "Transmute Artifact and Tinker find the missing piece. Voltaic Key with Time Vault is a turn after every turn, and Karn, Silver Golem finishes."],
    ["Put a soot counter on Smokestack only while you have more to give up than they do.", "Time Vault stays tapped, so untap it with Voltaic Key: each time is one extra turn.", "Copy Artifact on Smokestack or Karn is as good as another one.", "Welcome a slow game. Time is on your side."], "vt26 vtstax", `
vgoblins | 1 Reconstruction, 1 Timetwister, 1 Grafted Skullcap, 1 Memory Jar, 1 Icy Manipulator | 4 Propaganda, 1 Ensnaring Bridge | They can't pay for attacks and spells at once.
vmadness | 1 Reconstruction, 1 Timetwister, 1 Grafted Skullcap, 1 Memory Jar, 1 Icy Manipulator | 4 Propaganda, 1 Tormod's Crypt | Strip Mine goes on Bazaar of Baghdad.
vdrain | 1 Phyrexian Processor, 1 Icy Manipulator, 1 Reconstruction, 1 Grafted Skullcap | 1 Arcane Laboratory, 1 Jester's Cap, 2 Winter Orb | One spell a turn stops storm.
vrobots | 4 Sphere of Resistance | 2 Hurkyl's Recall, 2 Propaganda | Their Workshops pay for Sphere as well as yours do.
vfish | 1 Voltaic Key, 1 Time Vault, 1 Memory Jar, 1 Grafted Skullcap | 4 Propaganda | Null Rod shuts those four off anyway.`);
  G("vphid", "A snake that draws cards", ["Ophidian attacks, deals no damage and draws a card instead. Behind it stand thirteen counterspells, so each extra card makes the next turn safer.", "Serendib Efreet and Sea Drake end the game in the air. Fourteen basic Islands mean Back to Basics hurts almost only the other player."],
    ["Mox, Island, Ophidian on turn two is the best start.", "Sea Drake returns two of your lands: tap them for mana first.", "Attack with Ophidian whenever they have no good blocker. The card is worth more than one damage.", "Serendib Efreet costs you a life every turn. Don't play a second one while low."], "vt26", `
vsligh | 2 Back to Basics, 1 Misdirection, 1 Timetwister | 4 Blue Elemental Blast | Blast Grim Lavamancer and Pyrostatic Pillar.
vstax | 1 Misdirection, 1 Timetwister, 2 Impulse | 1 Back to Basics, 2 Energy Flux, 1 Hurkyl's Recall | Energy Flux takes the whole table apart.
vrobots | 1 Misdirection, 1 Timetwister, 2 Impulse | 2 Energy Flux, 1 Hurkyl's Recall, 1 Rushing River | Trade early and land Energy Flux.
vdrain | 2 Back to Basics, 1 Misdirection, 1 Timetwister | 2 Arcane Laboratory, 2 Tormod's Crypt | Crypt answers Yawgmoth's Will.
vmadness | 2 Back to Basics, 1 Misdirection, 1 Timetwister | 2 Tormod's Crypt, 2 Phyrexian Furnace | Efreet holds the ground if the graveyard stays empty.`);
  G("vstifle", "A 12/12 for one mana", ["Phyrexian Dreadnought costs one mana but asks for twelve power of creatures. Stifle counters that question, and Vision Charm phases the Dreadnought out until it has passed.", "Mana Drain and Force of Will guard the trick, and two attacks finish. Javier Sánchez won the 2023 World Championship with an earlier version."],
    ["You need one blue mana for the Dreadnought's helper on the same turn, so wait for a spare counterspell if you can.", "Stifle also stops a fetch land, a Wasteland or storm copies.", "Tinker can fetch a Dreadnought, but it still needs its Stifle.", "Bounce spells are the real danger. Keep Force of Will for them."], "vt26 vt23 vtstifle", `
vremora | 1 Hurkyl's Recall, 1 Timetwister, 1 Chain of Vapor, 1 Impulse | 4 Trickster Mage | Creatures don't feed Mystic Remora.
vstax | 1 Duress, 1 Misdirection | 1 Chain of Vapor, 1 Hurkyl's Recall | Counter the first Sphere of Resistance at any price.
vmadness | 1 Hurkyl's Recall, 1 Misdirection, 1 Duress, 1 Timetwister | 4 Tormod's Crypt | Their Wurms can't race a Dreadnought.
vtnt | 1 Duress | 1 Hurkyl's Recall | Goblin Welder can swap your Dreadnought away, so counter it.
vgoblins | 1 Hurkyl's Recall | 1 Engineered Plague | Name Goblin and most of the deck dies.`);
  G("vgoblins", "A pile of Goblins, all at once", ["Goblin Lackey and Goblin Warchief are fast enough alone. Goblin Recruiter stacks the library, and each Goblin Ringleader picks up four more.", "Food Chain exiles a used Goblin for mana to cast the next one, so one Ringleader can turn into a whole army in a turn. Moxen and Elvish Spirit Guide bring it all forward."],
    ["With Goblin Recruiter, put a Ringleader on top and the four best Goblins under it.", "Food Chain gives one mana more than the creature cost, and only for creature spells.", "Attack with Goblin Lackey early: most decks here have few creatures to block it.", "Goblin Matron shuffles, so don't cast it over a stacked library."], "vtgob", `
vremora | 1 Goblin King, 2 Goblin Tinkerer, 1 Goblin Sharpshooter | 4 Red Elemental Blast | Blast Moat or Morphling.
vdrain | 1 Goblin King, 1 Goblin Sharpshooter, 2 Siege-Gang Commander | 4 Red Elemental Blast | Speed first, with a Blast for Mana Drain.
vrobots | 1 Goblin King, 1 Goblin Sharpshooter | 2 Goblin Tinkerer | Goblin Tinkerer trades with a whole Juggernaut.
vmadness | 2 Goblin Tinkerer, 1 Goblin King | 3 Gempalm Incinerator | Shoot Wild Mongrel and draw a card.
vtnt | 1 Goblin King, 1 Goblin Sharpshooter, 2 Skirk Prospector, 2 Siege-Gang Commander | 4 Blood Moon, 2 Goblin Tinkerer | Blood Moon turns Mishra's Workshop into a Mountain.
vfish | 2 Goblin Tinkerer, 1 Goblin King, 1 Skirk Prospector | 4 Gempalm Incinerator | Every creature they have dies to it.`);
  G("vfish", "Small creatures, free counterspells", ["Cheap creatures attack while Null Rod, Wasteland, Daze and Force of Will keep the powerful decks off balance. The site describes it as a tempo deck that beats you while your spells are taken care of.", "Curiosity and Standstill supply the cards. This version adds Meddling Mage from white and Grim Lavamancer from red."],
    ["Standstill after a creature or Mishra's Factory: they must break it, and you draw three.", "Curiosity on Grim Lavamancer draws a card for each shot.", "Spiketail Hatchling is strongest when they tap out.", "Name the card that beats you with Meddling Mage, not the one you hope they have."], "vtfish vtstorm", `
vdrain | 2 Swords to Plowshares, 1 Misdirection, 2 Curiosity | 3 Red Elemental Blast, 2 Arcane Laboratory | Null Rod and Laboratory together are very hard to beat.
vstax | 1 Misdirection, 3 Daze | 2 Disenchant, 1 Viashino Heretic, 1 Rack and Ruin | Daze is weak against a deck full of mana.
vtnt | 1 Misdirection, 3 Daze | 2 Disenchant, 1 Viashino Heretic, 1 Rack and Ruin | Heretic hits for four or five each time.
vgoblins | 1 Misdirection, 2 Null Rod | 1 Fire // Ice, 2 Maze of Ith | Maze of Ith holds off Goblin Piledriver.
vsligh | 1 Misdirection | 1 Fire // Ice | Kill Grim Lavamancer before yours dies.
vstifle | 1 Misdirection, 4 Curiosity | 2 Disenchant, 3 Red Elemental Blast | Blast the Stifle and the Dreadnought dies.`);
  G("vtnt", "Any robot, any turn", ["Tools 'n' Tubbies joins Mishra's Workshop and its large artifacts to Survival of the Fittest. Survival turns each spare creature into the one you need.", "Squee, Goblin Nabob comes back every turn to pay for it, and Goblin Welder puts discarded robots straight into play. The site's words: aggro style or some sort of combo, their choice."],
    ["Discard a robot to Survival, find Goblin Welder, then weld the robot in.", "Squee in the graveyard with Survival in play is a new creature every turn.", "Anger in the graveyard gives everything haste while you control a Mountain.", "Mishra's Workshop can't pay for Survival, so keep a green land."], "vttnt vt23", `
vstifle | 1 Masticore, 1 Quirion Ranger, 1 Memory Jar, 1 Jester's Cap | 2 Red Elemental Blast, 1 Pyroblast, 1 Crumble | Blast the Stifle, not the Dreadnought.
vdrain | 1 Masticore, 1 Triskelion, 1 Quirion Ranger, 1 Anger | 2 Red Elemental Blast, 1 Pyroblast, 1 Pyrostatic Pillar | Sphere of Resistance and a fast robot do the rest.
vrobots | 4 Sphere of Resistance | 2 Viashino Heretic, 2 Rack and Ruin | Survival finds Viashino Heretic whenever you want it.
vgoblins | 1 Jester's Cap | 1 Triskelion | Triskelion kills three Goblins and Welder brings it back.
vmadness | 1 Jester's Cap, 1 Gorilla Shaman | 2 Tormod's Crypt | Keep your own graveyard and empty theirs.`);
  G("vsligh", "Burn that punishes greed", ["Cheap red creatures and all the burn spells you can afford, as the format's site puts it. In this format the other player's own mana does half of the work.", "Price of Progress hits special lands, Null Rod turns off Moxen, Gorilla Shaman eats them, and Pyrostatic Pillar costs two life for every cheap spell."],
    ["Pyrostatic Pillar hurts you too. Play it when you are ahead on life.", "Count nonbasic lands: each is two damage from Price of Progress.", "Keep Fireblast for the last four damage.", "Grim Lavamancer needs a filled graveyard, so cast spells and crack fetch lands freely."], "vtsligh vt24", `
vdrain | 2 Blood Moon, 2 Mogg Fanatic | 2 Red Elemental Blast, 2 Pyroblast | A Pillar backed by a Blast wins most games.
vrobots | 4 Mogg Fanatic, 1 Wheel of Fortune | 2 Ancient Runes, 2 Overload, 1 Null Rod | Ancient Runes burns them for every artifact.
vstax | 4 Mogg Fanatic, 1 Wheel of Fortune | 2 Ancient Runes, 2 Overload, 1 Null Rod | Finish before Smokestack takes over.
vphid | 4 Price of Progress | 2 Red Elemental Blast, 2 Pyroblast | They play basic Islands, so Price does nothing.
vmadness | 3 Null Rod, 1 Wheel of Fortune | 4 Tormod's Crypt | Point the burn at them, not at the Wurms.`);
  G("vmadness", "Discard is the best way to cast", ["Bazaar of Baghdad draws two cards and discards three. Basking Rootwalla and Arrogant Wurm come into play when discarded, and Roar of the Wurm is cast from the graveyard.", "Squee, Goblin Nabob pays for Bazaar every turn, and Wild Mongrel does the same work without it. Raúl Torres won two league days with the deck in spring 2026."],
    ["Mulligan toward Bazaar of Baghdad or Wild Mongrel. The deck is slow without either.", "Use Bazaar in your upkeep if you hold Squee, so he is back at once.", "Wonder in the graveyard gives flying if you control an Island. Anger gives haste with a Mountain.", "Circular Logic costs one blue mana when it is discarded."], "vtmad", `
vdrain | 1 Wonder, 1 Anger, 2 Deep Analysis, 2 Roar of the Wurm | 4 Pyrostatic Pillar, 2 Red Elemental Blast | Free creatures under a Pillar are a fast clock.
vrobots | 2 Deep Analysis, 2 Circular Logic | 2 Naturalize, 2 Artifact Mutation | Mutation on Juggernaut makes four creatures.
vstax | 2 Careful Study, 2 Circular Logic | 2 Naturalize, 2 Artifact Mutation | More creatures than Smokestack can eat.
vsligh | 2 Deep Analysis | 2 Hydroblast | Life matters more than cards here.
vstifle | 1 Anger, 1 Careful Study, 2 Roar of the Wurm | 2 Naturalize, 2 Waterfront Bouncer | Waterfront Bouncer returns a Dreadnought every turn.`);
  // ---------- 2015 Modern ----------
  G("mjund", "Trade every card, keep the best one", ["Jund strips the hand with Inquisition of Kozilek and Thoughtseize, kills what gets through, and lets Tarmogoyf or Dark Confidant win. Every card is good alone, so it never needs a second one.", "Liliana of the Veil is the center. She empties both hands, and yours is already empty. Brad Nelson finished 10th of 1491 with this list."],
    ["Discard on turn one, a creature on turn two, Liliana on turn three.", "Raging Ravine is a threat no sorcery can touch. Attack with it when both hands are empty.", "Kolaghan's Command at the end of their turn: two damage and a creature back.", "Fetch basic lands against burn. Your own lands cost too much life."], "mojund moenemy", `
mburn | 4 Dark Confidant, 2 Thoughtseize | 2 Kitchen Finks, 2 Huntmaster of the Fells, 1 Duress, 1 Abrupt Decay | Dark Confidant would do their work for them.
mtron | 3 Terminate, 2 Abrupt Decay | 2 Shatterstorm, 1 Thoughtseize, 1 Duress, 1 Sword of Light and Shadow | Take their first big spell and hurry.
maffinity | 2 Thoughtseize, 1 Tasigur, the Golden Fang, 1 Liliana of the Veil | 2 Shatterstorm, 1 Abrupt Decay, 1 Night of Souls' Betrayal | Trade early, then clear the table with Shatterstorm on turn four.
mabzan | 4 Lightning Bolt | 2 Night of Souls' Betrayal, 2 Huntmaster of the Fells | Night of Souls' Betrayal kills every Spirit for good. It kills your own Dark Confidant too, so hold him back.
mdelver | 2 Thoughtseize | 2 Nihil Spellbomb | An empty graveyard leaves them with a pile of small cards.
mtwin | 2 Maelstrom Pulse, 1 Olivia Voldaren | 1 Slaughter Pact, 1 Thoughtseize, 1 Abrupt Decay | Always keep mana for a removal spell from turn three on.
mscape | 3 Terminate, 2 Abrupt Decay | 1 Thoughtseize, 1 Duress, 2 Huntmaster of the Fells, 1 Sword of Light and Shadow | Attack hard and take Scapeshift when you see it.`);
  G("mtwin", "Control until one turn wins", ["Splinter Twin on Deceiver Exarch or Pestermite makes a copy that untaps the first one. Do it as often as you like and attack with an army on turn four.", "The threat of it is half of the deck. While the other player keeps mana up, you win with Snapcaster Mage, Lightning Bolt and small flying creatures. Brian Braun-Duin was second of 1491 with this list."],
    ["Cast Deceiver Exarch at the end of their turn and tap one of their lands.", "Remand their best spell on turn two. It costs them the turn and draws you a card.", "Dispel protects the combo for one mana.", "If they fear the combo, don't show it. Attack with what you have."], "moenemy moqs", `
mjund | 4 Splinter Twin, 1 Twisted Image, 2 Dispel | 2 Keranos, God of Storms, 2 Jace, Architect of Thought, 2 Blood Moon, 1 Roast | Go slow. The combo dies to every removal spell they have.
mabzan | 4 Splinter Twin, 1 Twisted Image, 2 Dispel | 2 Keranos, God of Storms, 2 Jace, Architect of Thought, 2 Blood Moon, 1 Roast | Blood Moon stops a three color deck, but fetch your basic Islands first.
maffinity | 2 Dispel, 2 Cryptic Command, 1 Vendilion Clique | 2 Ancient Grudge, 2 Pyroclasm, 1 Roast | Pyroclasm on turn two or three clears nearly everything.
mburn | 1 Twisted Image, 2 Cryptic Command | 1 Negate, 2 Pyroclasm | Dispel stays in: two thirds of their burn spells are instants.
mtron | 3 Dispel, 1 Roast, 1 Twisted Image | 2 Blood Moon, 2 Ancient Grudge, 1 Negate | Blood Moon turns the Urza lands into Mountains.
mdelver | 1 Twisted Image, 1 Dispel, 2 Remand | 2 Keranos, God of Storms, 1 Roast, 1 Grim Lavamancer | Keranos can't be killed and draws or burns every turn.
mscape | 2 Electrolyze, 1 Roast, 1 Twisted Image | 2 Blood Moon, 1 Negate, 1 Teferi, Mage of Zhalfir | With Teferi in play they can't answer the combo on your turn.`);
  G("mburn", "Twenty damage, seven cards", ["Almost every spell is three damage for one or two mana, so seven of them end the game. Goblin Guide and Monastery Swiftspear make it fewer.", "Eidolon of the Great Revel costs them two life for each cheap spell, and in this format nearly all spells are cheap. This list made the top 8 of a 1491 player Grand Prix."],
    ["Creatures first, burn later. A Goblin Guide on turn one is worth three burn spells.", "Suspend Rift Bolt on turn one if you have no creature.", "Searing Blaze needs a land played this turn. Keep a fetch land to crack on theirs.", "Hold Skullcrack for the moment they gain life.", "Eidolon hurts you as well. Don't play it when you are behind."], "moburn", `
mcompany | 4 Eidolon of the Great Revel, 1 Vexing Devil | 2 Searing Blaze, 1 Skullcrack, 1 Path to Exile, 1 Grafdigger's Cage | Grafdigger's Cage stops Collected Company, Chord and creatures that come back.
maffinity | 4 Eidolon of the Great Revel, 1 Vexing Devil, 1 Shard Volley | 3 Destructive Revelry, 2 Searing Blaze, 1 Path to Exile | Kill Vault Skirge on sight.
mtwin | 2 Skullcrack, 1 Shard Volley | 2 Rending Volley, 1 Path to Exile | Rending Volley can't be countered. Keep one mana for it from turn three.
minfect | 2 Skullcrack, 1 Shard Volley | 2 Searing Blaze, 1 Path to Exile | Shoot their creatures while they are tapped out.
mjeskai | 2 Searing Blaze, 1 Vexing Devil | 1 Skullcrack, 1 Deflecting Palm, 1 Destructive Revelry | Skullcrack in answer to Lightning Helix.
mzoo | 4 Eidolon of the Great Revel | 3 Kor Firewalker, 1 Path to Exile | Kor Firewalker blocks for the whole game.
mtron | 2 Searing Blaze, 2 Grim Lavamancer | 1 Skullcrack, 1 Deflecting Palm, 2 Destructive Revelry | Deflecting Palm on Wurmcoil Engine deals six to them, and they gain no life.`);
  G("maffinity", "Empty the hand by turn two", ["Free artifacts, Mox Opal and Springleaf Drum put four or five cards on the table at once. Then Cranial Plating or Arcbound Ravager makes one of them deadly.", "Eight creature lands keep attacking after a sweeper, and Inkmoth Nexus can win with poison instead. Owen Turtenwald took it to the 2015 World Championship final."],
    ["Cranial Plating can move at instant speed for two black mana, after blockers are chosen.", "Eat artifacts with Arcbound Ravager, then let it die: its counters move to an Inkmoth Nexus.", "Etched Champion needs three artifacts, and then nothing colored can touch it.", "Steel Overseer first if they have no removal showing.", "Don't lay out more than you need against a deck with sweepers."], "moaff moenemy", `
mtwin | 4 Signal Pest, 1 Memnite | 3 Spell Pierce, 1 Dismember, 1 Thoughtseize | Spellskite takes the Splinter Twin. Keep it untapped.
mjeskai | 2 Memnite, 3 Steel Overseer | 3 Spell Pierce, 2 Thoughtseize | Stony Silence is the card that beats you. Take it or counter it.
mdelver | 2 Memnite | 2 Blood Moon | Blood Moon costs you the creature lands, but it costs them two of their three colors.
mscape | 3 Steel Overseer, 2 Memnite | 3 Spell Pierce, 2 Thoughtseize | Speed, with one counterspell for Anger of the Gods or Scapeshift.
mburn | 1 Memnite, 2 Signal Pest | 1 Dismember, 2 Spell Pierce | Get Cranial Plating onto Vault Skirge.
mcompany | 2 Memnite, 1 Signal Pest | 2 Whipflare, 1 Grafdigger's Cage | Whipflare hurts none of your own creatures.
mtron | 4 Signal Pest | 4 Ancient Grudge | Grudge hits Oblivion Stone, Wurmcoil Engine and the map. The creature lands do the rest.`);
  G("mscape", "Seven lands, eighteen damage", ["Ramp with Sakura-Tribe Elder and Search for Tomorrow, hold the game with Remand and Cryptic Command, then cast Scapeshift. With seven lands it finds Valakut, the Molten Pinnacle and six Mountains.", "Each Mountain sees five others and deals three damage, eighteen in all. With eight lands you can find both Valakuts for even more."],
    ["Count the Mountains still in your library. Steam Vents and Stomping Ground count as Mountains.", "Search for Tomorrow on turn one, suspended, is the best start.", "Eighteen damage is enough once they have paid two life for their own lands.", "Eight or nine lands let you hold Remand or Cryptic Command to protect the spell."], "moscape moenemy", `
mburn | 2 Compulsive Research, 2 Repeal, 1 Cryptic Command | 3 Obstinate Baloth, 2 Dispel | Obstinate Baloth gains four and blocks. You need more than one.
minfect | 2 Compulsive Research, 2 Peer Through Depths | 2 Combust, 1 Firespout, 1 Dispel | Combust hits only their blue Blighted Agent. Save Lightning Bolt for the rest.
mcompany | 2 Repeal, 1 Compulsive Research | 1 Firespout, 2 Dispel | Anger of the Gods exiles creatures that would come back. Dispel stops Company and Chord.
maffinity | 2 Compulsive Research, 2 Remand | 2 Ancient Grudge, 1 Creeping Corrosion, 1 Fracturing Gust | Creeping Corrosion ends their game for four mana.
mtwin | 2 Anger of the Gods, 1 Repeal | 2 Combust, 1 Teferi, Mage of Zhalfir | Combust can't be countered and kills either creature of the combo.
mjund | 2 Repeal, 2 Anger of the Gods, 1 Lightning Bolt | 3 Obstinate Baloth, 2 Dispel | Discard Obstinate Baloth to Liliana and it comes into play.
mmerfolk | 2 Compulsive Research, 1 Repeal, 1 Peer Through Depths | 2 Combust, 1 Firespout, 1 Teferi, Mage of Zhalfir | They have few answers to a sweeper on turn three.`);
  G("mcompany", "A creature deck with a hidden kill", ["Kitchen Finks comes back smaller after it dies. With Melira, Sylvok Outcast or Anafenza, Kin-Tree Spirit it comes back whole, so Cartel Aristocrat can sacrifice it forever for endless life. Murderous Redcap does the same with damage.", "Collected Company and Chord of Calling find the pieces at instant speed. When the combo doesn't come, Gavony Township makes the small creatures large."],
    ["Three pieces: a creature with persist, Melira or Anafenza, and a creature that sacrifices.", "Cast Collected Company at the end of their turn, or in answer to removal.", "Eternal Witness returns Collected Company, and Company can find Eternal Witness.", "A mana creature on turn one is the start you want. Don't keep a slow hand."], "mococo", `
mtron | 1 Fiend Hunter, 2 Wall of Roots, 1 Qasali Pridemage, 1 Murderous Redcap | 4 Fulminator Mage, 1 Reveillark | Destroy one Urza land and win while they look for another.
mdelver | 2 Spellskite, 1 Qasali Pridemage | 2 Abrupt Decay, 1 Scavenging Ooze | Ooze eats the graveyard they need.
mjund | 4 Birds of Paradise, 1 Fiend Hunter | 2 Abrupt Decay, 1 Scavenging Ooze, 1 Reveillark, 1 Orzhov Pontiff | Play it as a slow creature deck. Mana creatures only die.
mburn | 1 Fiend Hunter, 1 Eternal Witness | 2 Kor Firewalker | Kitchen Finks comes first, the combo after it.
maffinity | 3 Eternal Witness, 1 Fiend Hunter | 2 Abrupt Decay, 1 Linvala, Keeper of Silence, 1 Orzhov Pontiff | Linvala turns off Arcbound Ravager and Steel Overseer.
mtwin | 2 Wall of Roots, 1 Murderous Redcap | 2 Abrupt Decay, 1 Linvala, Keeper of Silence | Linvala stops the copies outright. Keep Spellskite home.
mzoo | 3 Eternal Witness | 2 Kor Firewalker, 1 Burrenton Forge-Tender | Block well and let Kitchen Finks trade twice.`);
  G("mmerfolk", "Lords, islands and no blockers", ["Lord of Atlantis and Master of the Pearl Trident make every Merfolk larger, and islandwalk makes them unblockable. Spreading Seas supplies the Island and draws a card.", "Aether Vial puts creatures in play without casting them. Master of Waves brings a crowd that red spells can't answer. Ondrej Strasky played this list at the 2015 World Championship."],
    ["Set Aether Vial to two and leave it there most of the time.", "Spreading Seas on their only source of a color can win alone.", "Cursecatcher attacks early and is a counterspell when it matters.", "Two lords mean even Silvergill Adept hits for four."], "moenemy moaff", `
mjund | 4 Cursecatcher, 1 Vapor Snag | 4 Tectonic Edge, 1 Relic of Progenitus | Relic shrinks Tarmogoyf, and Tectonic Edge attacks a greedy set of lands.
mabzan | 4 Cursecatcher, 1 Vapor Snag | 4 Tectonic Edge, 1 Relic of Progenitus | Kira makes them spend two removal spells on each creature.
mdelver | 1 Vapor Snag, 1 Merrow Reejerey | 1 Dismember, 1 Relic of Progenitus | An empty graveyard keeps Tasigur and Gurmag Angler in the hand.
mtwin | 2 Relic of Progenitus, 2 Merrow Reejerey | 2 Dispel, 2 Spell Pierce | Hold one counterspell from turn three and keep attacking.
mscape | 3 Dismember, 1 Vapor Snag, 2 Relic of Progenitus | 2 Spell Pierce, 2 Unified Will, 2 Dispel | You always have more creatures, so Unified Will always works.
mzoo | 2 Relic of Progenitus, 2 Kira, Great Glass-Spinner | 2 Tidebinder Mage, 1 Dismember, 1 Remand | Tidebinder Mage locks down a red or green creature.
mtron | 3 Dismember, 1 Vapor Snag | 4 Tectonic Edge | Edge needs them to have four lands. Spreading Seas works at once.`);
  G("mabzan", "The solid middle, with Rhinos", ["The same core as Jund, discard and Tarmogoyf and Liliana of the Veil, but white adds Path to Exile, Lingering Souls and Siege Rhino.", "Lingering Souls is four flying creatures from one card, and Siege Rhino is a six point swing with a large body. Thiago Saporito played this list at the 2015 World Championship."],
    ["Discard Lingering Souls to Liliana and cast it from the graveyard.", "Gavony Township turns Spirits into real threats.", "Noble Hierarch on turn one means Liliana on turn two.", "Path to Exile gives them a land, so wait for a target that matters."], "moqs mojund", `
mtron | 3 Path to Exile, 1 Dismember | 2 Pithing Needle, 1 Thoughtseize, 1 Maelstrom Pulse | Name Karn Liberated or Oblivion Stone with Pithing Needle.
mburn | 3 Thoughtseize, 1 Dismember | 1 Leyline of Sanctity, 2 Sigarda, Host of Herons, 1 Dromoka's Command | Your own cards must stop costing life. Siege Rhino wins the game.
maffinity | 3 Thoughtseize, 1 Tasigur, the Golden Fang | 1 Damnation, 1 Engineered Explosives, 1 Lingering Souls, 1 Abrupt Decay | Spirits block the flying artifacts all day.
minfect | 3 Siege Rhino | 1 Lingering Souls, 1 Abrupt Decay, 1 Engineered Explosives | Keep a removal spell and the mana for it on every turn.
mdelver | 3 Thoughtseize | 3 Leyline of the Void | Snapcaster Mage, Tasigur and Gurmag Angler all need a graveyard.
mscape | 3 Path to Exile, 1 Dismember | 1 Leyline of Sanctity, 1 Thoughtseize, 2 Sigarda, Host of Herons | Valakut can't target you under Leyline of Sanctity.
mjund | 3 Thoughtseize | 1 Lingering Souls, 2 Sigarda, Host of Herons | Liliana can't make you sacrifice anything while Sigarda is there.`);
  G("mdelver", "One mana threats, one mana answers", ["Delver of Secrets turns into a 3/2 flying creature when the top card is an instant or sorcery. Thought Scour and Gitaxian Probe fill the graveyard, so Gurmag Angler and Tasigur cost only a mana or two.", "Lightning Bolt, Terminate and Remand clear the way, and Snapcaster Mage uses them twice. This list made the top 8 of a 148 player event in Toronto."],
    ["Delver on turn one, then keep mana for Spell Snare or Remand.", "Don't exile your best instants to delve. Snapcaster Mage wants them.", "Kolaghan's Command returns a Snapcaster Mage, which returns the Command.", "Gitaxian Probe is free for two life and shows whether the way is clear."], "modelver modelvsb", `
mabzan | 2 Spell Snare, 2 Remand | 2 Blood Moon, 1 Engineered Explosives, 1 Izzet Staticaster | Izzet Staticaster kills all the Spirits at once.
mburn | 4 Gitaxian Probe | 1 Dragon's Claw, 2 Dispel, 1 Flashfreeze | You can't afford to pay life for cards.
maffinity | 3 Thought Scour, 1 Remand | 2 Shattering Spree, 1 Engineered Explosives, 1 Izzet Staticaster | Pay for extra copies of Shattering Spree with red mana.
mtwin | 2 Young Pyromancer, 1 Thought Scour | 2 Rending Volley, 1 Dispel | Rending Volley kills either creature and can't be countered.
mcompany | 2 Spell Snare, 1 Gitaxian Probe | 1 Flashfreeze, 1 Izzet Staticaster, 1 Engineered Explosives | Counter Collected Company and Chord of Calling. The rest is burnable.
mtron | 2 Terminate, 2 Lightning Bolt | 2 Blood Moon, 1 Negate, 1 Flashfreeze | Blood Moon on turn three wins most games.
minfect | 2 Gurmag Angler, 1 Remand | 1 Izzet Staticaster, 2 Spellskite | Kill the creature on your own turn, while they are tapped out.`);
  G("mtron", "Seven mana on turn three", ["Urza's Mine, Urza's Power Plant and Urza's Tower together make seven mana. Expedition Map, Sylvan Scrying and Ancient Stirrings find the missing one.", "Then come Karn Liberated, Wurmcoil Engine, Ugin and Oblivion Stone, each stronger than anything the others cast. Emrakul waits at the end, found with Eye of Ugin."],
    ["Keep hands with two different Urza lands, or one and two ways to search.", "Karn exiles a land on turn three. That is often better than a creature.", "Pyroclasm on turn two buys the time you need.", "Use Chromatic Star and Sphere to turn colorless mana into green.", "Oblivion Stone clears the table at instant speed."], "motron motronsb", `
minfect | 1 Emrakul, the Aeons Torn, 1 Eye of Ugin, 1 Ugin, the Spirit Dragon, 1 Wurmcoil Engine | 3 Rending Volley, 1 Pithing Needle | Name Inkmoth Nexus with Pithing Needle. Rending Volley kills Blighted Agent.
mburn | 1 Emrakul, the Aeons Torn, 1 Eye of Ugin, 3 Oblivion Stone | 4 Nature's Claim, 1 Feed the Clan | Destroy your own Chromatic Star with Nature's Claim and gain four life.
maffinity | 1 Emrakul, the Aeons Torn, 1 Eye of Ugin, 2 Karn Liberated | 4 Nature's Claim | Pyroclasm early, Oblivion Stone late.
mmerfolk | 3 Spellskite, 1 Emrakul, the Aeons Torn | 4 Nature's Claim | Claim removes Spreading Seas from your land.
mtwin | 4 Pyroclasm, 2 Oblivion Stone | 3 Rending Volley, 2 Boil, 1 Nature's Claim | Leave Spellskite untapped. Boil on turn four ends the counterspells.
mscape | 4 Pyroclasm, 1 Wurmcoil Engine | 4 Nature's Claim, 1 Feed the Clan | They count to eighteen exactly, so four extra life breaks the count.
mzoo | 1 Emrakul, the Aeons Torn, 1 Eye of Ugin | 1 Feed the Clan, 1 Nature's Claim | Wurmcoil Engine is the card they can't race.`);
  G("minfect", "Ten poison instead of twenty damage", ["Creatures with infect deal poison counters, and ten of those win. One creature and two or three pump spells can do that on turn three.", "Blighted Agent can't be blocked, Glistener Elf comes on turn one, and Inkmoth Nexus is a flying land. Vines of Vastwood and Apostle's Blessing protect them. Tom Ross reached the top 4 of a 509 player Open with this list."],
    ["Wait for them to tap out if you can. One removal spell in answer to a pump costs you two cards.", "Play a land before casting Groundswell: landfall makes it +4/+4.", "Gitaxian Probe tells you whether this is the turn.", "Become Immense needs a full graveyard, so use fetch lands and Probes first.", "Pendelhaven saves a 1/1 from one damage."], "moinf", `
mzoo | 1 Dryad Arbor, 2 Gitaxian Probe | 1 Spellskite, 1 Dismember, 1 Piracy Charm | You must defend first. Spellskite is the best blocker.
mjund | 2 Might of Old Krosa, 1 Dryad Arbor | 1 Spellskite, 1 Carrion Call, 1 Necropede | Carrion Call gives two creatures at the end of their turn.
mjeskai | 1 Dryad Arbor, 1 Mutagenic Growth, 2 Might of Old Krosa | 2 Dispel, 1 Carrion Call, 1 Spellskite | Dispel stops nearly everything they do.
maffinity | 1 Dryad Arbor, 2 Gitaxian Probe, 1 Mutagenic Growth, 3 Serum Visions | 3 Nature's Claim, 3 Twisted Image, 1 Viridian Corrupter | Twisted Image kills Ornithopter and Signal Pest and draws a card.
mtwin | 1 Mutagenic Growth, 2 Might of Old Krosa, 1 Dryad Arbor | 2 Dispel, 1 Spellskite, 1 Twisted Image | Spellskite can take the Splinter Twin. Dispel is for their Lightning Bolts.
mscape | 1 Dryad Arbor | 1 Dispel | Change as little as possible. You are already much faster.
mburn | 3 Gitaxian Probe | 1 Spellskite, 2 Dispel | Life matters here, so pay mana and not life.`);
  G("mzoo", "The fastest honest creatures", ["Wild Nacatl, Kird Ape, Experiment One and Goblin Guide are the best one mana attackers. Burning-Tree Emissary gives its mana back, so turn two can bring three creatures.", "Atarka's Command and Ghor-Clan Rampager finish a game that looked safe. Doug Hendrickson was 9th of 1491 with this list."],
    ["Fetch Stomping Ground first, then Temple Garden or Sacred Foundry for Wild Nacatl.", "Play Experiment One before the bigger creatures so it grows.", "Bloodrush Ghor-Clan Rampager when they block or tap out. It can't be countered like a spell.", "Atarka's Command gives +1/+1 and three damage at once. Count it.", "Don't add more creatures than a sweeper deserves."], "moaggro moenemy", `
mscape | 2 Path to Exile, 2 Mutagenic Growth | 1 Lightning Helix, 2 Vines of Vastwood, 1 Destructive Revelry | Win before their fourth land. Hold back one creature for after Anger of the Gods.
mcompany | 2 Mutagenic Growth, 2 Flinthoof Boar | 2 Chained to the Rocks, 1 Lightning Helix, 1 Destructive Revelry | Exile Kitchen Finks. Killing it once is not enough.
mjund | 2 Mutagenic Growth, 1 Flinthoof Boar | 2 Chained to the Rocks, 1 Lightning Helix | Chained to the Rocks takes a Tarmogoyf for one mana.
mabzan | 2 Mutagenic Growth, 1 Flinthoof Boar | 2 Chained to the Rocks, 1 Lightning Helix | Keep Path to Exile or the chain for Siege Rhino.
maffinity | 2 Flinthoof Boar, 2 Mutagenic Growth | 1 Kataki, War's Wage, 1 Ancient Grudge, 2 Destructive Revelry | Kataki makes them pay for every artifact, each turn.
mtwin | 2 Flinthoof Boar | 2 Rending Volley | Keep one red mana up from their fourth land on.
mburn | 2 Flinthoof Boar, 2 Mutagenic Growth, 1 Goblin Guide | 4 Kor Firewalker, 1 Lightning Helix | Kor Firewalker is the best card in the match for either side.`);
  G("mjeskai", "Burn, bodies and Geist of Saint Traft", ["Lightning Bolt, Lightning Helix, Path to Exile and Remand slow the other player down, all at instant speed. Snapcaster Mage uses the best one again.", "Geist of Saint Traft attacks with a 4/4 Angel each time and can't be targeted. Restoration Angel, Vendilion Clique and Celestial Colonnade finish the job. This list won a 293 player event in Japan."],
    ["Clear the blockers, then attack with Geist on turn three or four.", "Do as much as you can on their turn.", "Restoration Angel can reset Snapcaster Mage for a second spell.", "Count your burn. From ten life down, every Bolt and Helix may go to the face."], "mojesk moqs", `
mscape | 4 Path to Exile, 1 Engineered Explosives | 2 Blood Moon, 1 Counterflux, 1 Aven Mindcensor, 1 Dispel | Under Blood Moon, Valakut is only a Mountain and does nothing.
mmerfolk | 4 Remand | 1 Wrath of God, 1 Engineered Explosives, 2 Timely Reinforcements | Remand is poor against Aether Vial.
mjund | 4 Remand, 1 Spell Snare | 2 Timely Reinforcements, 1 Keranos, God of Storms, 2 Blood Moon | Keranos wins every slow game.
maffinity | 4 Remand, 1 Cryptic Command | 2 Stony Silence, 2 Wear // Tear, 1 Wrath of God | Stony Silence stops Arcbound Ravager, Mox Opal, Springleaf Drum and the moving of Cranial Plating.
mburn | 2 Cryptic Command, 1 Engineered Explosives, 1 Electrolyze | 2 Timely Reinforcements, 2 Dispel | Geist races well if the way is clear.
mtron | 4 Lightning Helix, 2 Electrolyze | 2 Blood Moon, 2 Stony Silence, 1 Aven Mindcensor, 1 Counterflux | Stony Silence turns off Expedition Map, Chromatic Star and Oblivion Stone.
mtwin | 1 Engineered Explosives, 1 Electrolyze | 2 Dispel | Never tap out on your own turn after their third land.`);
  G("phumans", "Every creature disrupts, every creature is Human", ["Champion of the Parish and Thalia's Lieutenant grow with every Human you play, and every other creature takes something away from the opponent. Five color lands that only help creatures make it all castable.", "Eli Loveman won the Mythic Championship in London with this list, against 514 other players."],
    ["Aether Vial on turn one is the best start. Leave it on two for a while.", "Look at the hand with Kitesail Freebooter first, then name a card with Meddling Mage.", "Save Reflector Mage for the creature that blocks the way.", "Phantasmal Image is best as Thalia's Lieutenant, Mantis Rider or whatever big creature they have.", "Ancient Ziggurat can't pay for Aether Vial or Dismember."], "pfhumans pfmc", `
ptron | 4 Reflector Mage, 1 Deputy of Detention | 3 Damping Sphere, 1 Gaddock Teeg, 1 Sin Collector | Reflector Mage has nothing to return. Name Oblivion Stone or Ugin with Meddling Mage.
pphoenix | 1 Militia Bugler, 3 Phantasmal Image | 3 Damping Sphere, 1 Deputy of Detention | Damping Sphere makes the third spell of a turn too expensive.
puw | 4 Reflector Mage | 1 Gaddock Teeg, 1 Militia Bugler, 1 Sin Collector, 1 Whirler Rogue | Name Supreme Verdict. Don't play every creature at once.
pjund | 4 Meddling Mage, 2 Phantasmal Image | 4 Auriok Champion, 1 Militia Bugler, 1 Whirler Rogue | Black and red removal can't touch Auriok Champion.
pshadow | 3 Kitesail Freebooter, 1 Meddling Mage, 2 Thalia, Guardian of Thraben | 4 Auriok Champion, 2 Dismember | Auriok Champion blocks Death's Shadow all day.
pburn | 4 Phantasmal Image | 4 Auriok Champion | Every creature you play then gains life.
pdredge | 4 Meddling Mage, 2 Thalia, Guardian of Thraben | 4 Auriok Champion, 1 Deputy of Detention, 1 Whirler Rogue | Win the race in the air. Deputy takes every Prized Amalgam at once.
pspirits | 3 Thalia, Guardian of Thraben, 2 Meddling Mage | 2 Dismember, 1 Izzet Staticaster, 1 Whirler Rogue, 1 Deputy of Detention | Kill the lords before they are two.
pscales | 3 Thalia, Guardian of Thraben, 1 Meddling Mage | 2 Dismember, 1 Izzet Staticaster, 1 Deputy of Detention | Dismember on Steel Overseer at once.
ptwin | 4 Phantasmal Image | 2 Dismember, 1 Sin Collector, 1 Izzet Staticaster | Meddling Mage names Splinter Twin.`);
  G("pphoenix", "Three spells, and the birds come back", ["Cast three instants or sorceries in one turn and every Arclight Phoenix in your graveyard comes back at your combat. Faithless Looting puts them there, and nearly every spell costs one mana.", "Thing in the Ice turns into a 7/8 after four spells and returns every other creature to hand. Guillaume Matignon won a Grand Prix of 1614 players with this list."],
    ["Count to three before you cast the first spell.", "Manamorphose costs nothing in the end and counts as a spell. Keep it for the big turn.", "Gut Shot and Surgical Extraction can be paid with life when you need one more spell.", "Play Thing in the Ice on turn two and protect it with removal."], "pfphx pfdredge pfmc", `
phumans | 2 Surgical Extraction, 1 Echoing Truth | 1 Anger of the Gods, 1 Flame Slash, 1 Abrade | Kill the first creatures. Thing in the Ice does the rest.
pspirits | 2 Surgical Extraction, 1 Echoing Truth | 1 Anger of the Gods, 1 Flame Slash, 1 Abrade | Burn the lords in answer to the second creature.
pburn | 1 Gut Shot, 2 Surgical Extraction, 1 Echoing Truth | 2 Dragon's Claw, 2 Dispel | Dragon's Claw gains life for both players' red spells.
ptron | 1 Gut Shot, 1 Lightning Axe, 3 Lightning Bolt | 2 Blood Moon, 1 Ceremonious Rejection, 1 Spell Pierce, 1 Hurkyl's Recall | Blood Moon on turn three, then win in two attacks.
ptitan | 1 Gut Shot, 1 Lightning Axe, 1 Izzet Charm | 2 Blood Moon, 1 Spell Pierce | Under Blood Moon, Valakut is only a Mountain.
pdredge | 1 Gut Shot, 1 Izzet Charm, 1 Echoing Truth | 1 Anger of the Gods, 1 Ravenous Trap, 1 Flame Slash | Anger of the Gods exiles what it kills.
puw | 1 Lightning Axe, 1 Gut Shot, 2 Thing in the Ice | 2 Dispel, 1 Spell Pierce, 1 Jace, the Mind Sculptor | Put the birds in the graveyard and make them answer each one.
pjund | 1 Gut Shot, 1 Izzet Charm | 1 Jace, the Mind Sculptor, 1 Flame Slash | Kill Scavenging Ooze before it eats the birds.
pscales | 2 Surgical Extraction, 1 Echoing Truth, 1 Gut Shot | 1 Shatterstorm, 1 Hurkyl's Recall, 1 Abrade, 1 Ceremonious Rejection | Shatterstorm alone wins the game.
pshadow | 1 Gut Shot, 1 Lightning Axe | 1 Dispel, 1 Jace, the Mind Sculptor | Thing in the Ice returns a delved Gurmag Angler to hand.`);
  G("pshadow", "The lower your life, the bigger your creature", ["Death's Shadow gets smaller with your life, so you pay life for everything: fetch lands, shock lands, Street Wraith, Thoughtseize and Dismember. At seven life it is a 6/6 for one mana.", "Discard and Fatal Push clear the way, and Stubborn Denial protects what you play. Michael Rapp won a Grand Prix of 1317 players with this list."],
    ["Bring your life under thirteen on your own turn, with a plan for the attack back.", "Street Wraith costs no mana, only two life.", "Temur Battle Rage on a creature with power four or more wins games from nowhere.", "Against burn, stay high and let them lower your life for you.", "Stubborn Denial counters anything once a creature has power four."], "pfshadow pfmc", `
phumans | 4 Stubborn Denial, 2 Temur Battle Rage | 2 Collective Brutality, 1 Lightning Bolt, 1 Grim Lavamancer, 1 Liliana, the Last Hope, 1 Kolaghan's Command | Play control. Kill everything, then win with one creature.
pspirits | 3 Stubborn Denial, 2 Temur Battle Rage | 2 Collective Brutality, 1 Lightning Bolt, 1 Grim Lavamancer, 1 Liliana, the Last Hope | Kill the lords. Their creatures alone are small.
ptron | 4 Fatal Push, 1 Dismember | 2 Disdainful Stroke, 1 Ceremonious Rejection, 1 Shattering Blow, 1 Surgical Extraction | Discard, then a creature on turn two, then counterspells.
ptitan | 3 Fatal Push | 2 Disdainful Stroke, 1 Surgical Extraction | Stay above the reach of two Valakut triggers if you can.
pphoenix | 2 Temur Battle Rage, 1 Faithless Looting | 3 Surgical Extraction | Surgical Extraction on the first Phoenix takes all of them.
pdredge | 3 Fatal Push, 1 Dismember | 3 Surgical Extraction, 1 Lightning Bolt | Keep Stubborn Denial for Cathartic Reunion. Look for a Battle Rage kill.
pburn | 2 Mishra's Bauble, 1 Faithless Looting | 2 Collective Brutality, 1 Lightning Bolt | Don't pay life for lands here. Fetch basics.
puw | 3 Fatal Push, 1 Dismember | 1 Jace, Vryn's Prodigy, 1 Liliana of the Veil, 1 Liliana, the Last Hope, 1 Disdainful Stroke | One threat at a time, always with Stubborn Denial.
pjund | 2 Stubborn Denial, 1 Faithless Looting, 1 Temur Battle Rage | 1 Liliana of the Veil, 1 Jace, Vryn's Prodigy, 1 Kolaghan's Command, 1 Lightning Bolt | Faithless Looting is bad against discard.
pscales | 3 Stubborn Denial, 1 Inquisition of Kozilek | 1 Ceremonious Rejection, 1 Shattering Blow, 1 Kolaghan's Command, 1 Lightning Bolt | Kill Steel Overseer before it untaps.`);
  G("pdredge", "The graveyard is the hand", ["Dredge returns a card to hand instead of a draw and turns over cards from the library. Every draw spell then becomes ten or more cards in the graveyard, where Narcomoeba, Bloodghast and Prized Amalgam come into play for nothing.", "Life from the Loam fills the hand with lands, and Conflagrate throws them at creatures or the opponent. Matti Kuisma won a Grand Prix of 1547 players with this list."],
    ["You need a dredge card in the graveyard before you cast Cathartic Reunion.", "Play your land after the draw spells, so Bloodghast can come back.", "Prized Amalgam comes back whenever another creature came from the graveyard.", "Keep cards in hand for Conflagrate. Each one is a point of damage."], "pfdredge pfmc", `
pburn | 2 Shriekhorn, 1 Darkblast | 2 Collective Brutality, 1 Nature's Claim | Expect Rest in Peace. Nature's Claim answers it.
pspirits | 2 Shriekhorn, 1 Life from the Loam, 1 Tormenting Voice | 3 Nature's Claim, 1 Lightning Axe | Nature's Claim is for Rest in Peace and Stony Silence.
puw | 1 Darkblast, 2 Shriekhorn | 3 Nature's Claim | They have two copies of Rest in Peace. Keep a Claim in hand.
pphoenix | 1 Darkblast, 2 Shriekhorn | 3 Lightning Axe | Lightning Axe kills Thing in the Ice and discards what you want discarded.
ptron | 1 Darkblast, 2 Shriekhorn, 2 Conflagrate | 3 Ancient Grudge, 1 Ghost Quarter, 1 Tectonic Edge | Ancient Grudge works from the graveyard on Relic and Expedition Map.
pscales | 2 Shriekhorn, 2 Bloodghast, 1 Tormenting Voice | 3 Ancient Grudge, 2 Nature's Claim | Be the control deck for once. Grafdigger's Cage has to go.
phumans | 2 Shriekhorn, 1 Life from the Loam | 3 Lightning Axe | Conflagrate clears a whole table.
pjund | 1 Darkblast, 2 Shriekhorn | 2 Nature's Claim, 1 Lightning Axe | Be fast before Nihil Spellbomb is down.
pshadow | 1 Darkblast, 1 Conflagrate | 2 Abrupt Decay | A small creature each turn holds off a large one.
ptitan | 1 Darkblast | 1 Tectonic Edge | Just be fast.
ppod | 2 Shriekhorn, 1 Life from the Loam | 3 Lightning Axe | Kill Scavenging Ooze whatever it costs.`);
  G("ptron", "Seven mana on turn three", ["Urza's Mine, Power Plant and Tower make seven mana together. Everything else either finds them or uses that mana: Karn Liberated, Wurmcoil Engine, Ugin and at the end Ulamog, who can't be stopped even by a counterspell.", "Alexander Hayne reached the top 4 in London with this list."],
    ["Expedition Map on turn one finds the third land by turn three.", "Karn on turn three takes a land. That is often enough.", "Sanctum of Ugin finds Ulamog when you cast something big and colorless.", "Oblivion Stone needs eight mana to play and use in one turn.", "Keep Relic of Progenitus unused against graveyard decks. It exiles everything when it goes."], "pftop pfmc", `
pdredge | 3 Oblivion Stone | 3 Surgical Extraction | Relic of Progenitus first, before anything else.
pphoenix | 3 Oblivion Stone, 1 Ulamog, the Ceaseless Hunger | 3 Surgical Extraction, 1 Dismember | Use Relic when the birds are down there.
phumans | 3 Relic of Progenitus, 1 Ulamog, the Ceaseless Hunger | 2 Spatial Contortion, 2 Dismember | Live until Oblivion Stone or Ugin.
pspirits | 3 Relic of Progenitus, 1 Ulamog, the Ceaseless Hunger | 2 Spatial Contortion, 2 Dismember | Spell Queller can't hold a spell of five or more mana.
pscales | 3 Relic of Progenitus, 1 Karn Liberated, 1 Ulamog, the Ceaseless Hunger | 2 Nature's Claim, 2 Dismember, 1 Unravel the Aether | Unravel the Aether shuffles Hangarback Walker away for good.
pburn | 3 Relic of Progenitus, 3 Oblivion Stone | 3 Thragtusk, 2 Spatial Contortion, 1 Dismember | Wurmcoil Engine and Thragtusk win. Get there.
pjund | 2 Oblivion Stone, 1 Relic of Progenitus | 3 Thragtusk | Liliana of the Veil may take Thragtusk and be sorry.
pshadow | 2 Relic of Progenitus, 1 Ulamog, the Ceaseless Hunger | 2 Dismember, 1 Spatial Contortion | Walking Ballista and Wurmcoil Engine hold the ground.
ptwin | 3 Relic of Progenitus, 2 Oblivion Stone | 2 Dismember, 2 Spatial Contortion, 1 Nature's Claim | Always keep one of these ready from their fourth land on.
ppod | 1 Ulamog, the Ceaseless Hunger, 1 Karn Liberated | 2 Dismember | Relic of Progenitus stops persist. Leave it in.`);
  G("pscales", "One counter more, every time", ["Hardened Scales adds one to every bunch of +1/+1 counters. Arcbound Worker, Hangarback Walker, Walking Ballista and Arcbound Ravager are made of counters, so all of them come out twice as good.", "Arcbound Ravager turns any artifact into a counter and hands them all on when it leaves. Luis Scott-Vargas had 24 points in London with this list."],
    ["Hardened Scales first, then everything else.", "Remove a counter from Walking Ballista at any time, also in answer to removal.", "With Ravager, wait for the blocks before you sacrifice anything.", "An Inkmoth Nexus with a few counters wins alone. Ten poison is enough.", "Welding Jar saves an artifact from Lightning Bolt and Fatal Push, but not from exile."], "pfscales pfmc", `
ptron | 4 Welding Jar, 2 Animation Module | 3 Damping Sphere, 3 Pithing Needle | Pithing Needle names Oblivion Stone. Attack at once.
pdredge | 4 Welding Jar | 4 Grafdigger's Cage | Nothing comes back while Grafdigger's Cage is there.
pphoenix | 3 Welding Jar, 1 Throne of Geth, 1 Animation Module, 1 Dismember | 4 Grafdigger's Cage, 2 Nature's Claim | Kill Thing in the Ice with Walking Ballista while it is small, or go wide.
puw | 3 Welding Jar, 1 Dismember | 1 Evolutionary Leap, 3 Pithing Needle | Welding Jar does nothing against exile and Supreme Verdict is best met with Evolutionary Leap.
ppod | 4 Welding Jar, 1 Animation Module | 4 Grafdigger's Cage, 1 Dismember | Grafdigger's Cage stops Birthing Pod, Chord and persist.
pspirits | 3 Welding Jar, 2 Animation Module | 2 Grafdigger's Cage, 2 Dismember, 1 Nature's Claim | Cage stops Collected Company. Save Nature's Claim for Stony Silence.
phumans | 2 Welding Jar | 2 Dismember | Your creatures outgrow theirs. Don't fall behind early.
pjund | 1 Welding Jar, 1 Throne of Geth, 1 Animation Module | 2 Dismember, 1 Evolutionary Leap | Dismember is for Tarmogoyf.
pburn | 1 Animation Module, 1 Throne of Geth | 2 Nature's Claim | Nature's Claim on your own artifact gains four life.`);
  G("pburn", "Twenty damage, seven cards", ["Nearly every spell is three damage for one mana. Skewer the Critics joins Lightning Bolt, Lava Spike and Rift Bolt, and costs one as soon as the opponent has lost life that turn.", "Goblin Guide, Monastery Swiftspear and Eidolon of the Great Revel make the other spells fewer. Takuma Morofuji had 24 points in London with this list."],
    ["Creatures first, burn later.", "Attack or burn before Skewer the Critics, so it costs one mana.", "Searing Blaze needs a land played this turn. Crack a fetch land on theirs.", "Hold Skullcrack for the moment they gain life.", "Eidolon hurts you as well. Don't play it when you are behind."], "pfburn pfmc", `
pdredge | 4 Searing Blaze, 1 Grim Lavamancer | 4 Rest in Peace, 1 Ensnaring Bridge | Rest in Peace on turn two wins most of these.
pphoenix | 2 Skullcrack | 2 Rest in Peace | One is enough. Don't spend the whole game on it.
ptron | 4 Searing Blaze | 2 Wear // Tear, 2 Path to Exile | Path is for Wurmcoil Engine. Skullcrack stops its life gain too.
pscales | 1 Eidolon of the Great Revel, 2 Skullcrack | 2 Wear // Tear, 1 Path to Exile | Kill everything before it grows.
phumans | 2 Skullcrack, 3 Eidolon of the Great Revel | 3 Searing Blood, 2 Path to Exile | Path to Exile for Auriok Champion.
pspirits | 2 Skullcrack, 3 Eidolon of the Great Revel | 3 Searing Blood, 2 Path to Exile | Kill the lords. Worship has to be raced.
pshadow | 4 Searing Blaze, 1 Grim Lavamancer | 3 Path to Exile, 1 Ensnaring Bridge, 1 Rest in Peace | Don't lower their life early. Save the burn for one last turn.
pjund | 2 Eidolon of the Great Revel | 2 Path to Exile | Path is for Tarmogoyf and Scavenging Ooze.
ptwin | 2 Skullcrack, 1 Searing Blaze | 3 Path to Exile | Keep one white mana ready from their fourth land on.
ppod | 2 Eidolon of the Great Revel, 1 Grim Lavamancer | 3 Path to Exile | Skullcrack stays in for Kitchen Finks.`);
  G("pjund", "One card for one card, until you are ahead", ["Thoughtseize and Inquisition of Kozilek see the plan, the removal breaks it up, and Tarmogoyf and Liliana of the Veil end the game. Dark Confidant and Bloodbraid Elf make sure you have more cards at the end.", "Logan Nettles had 24 points in London with this list."],
    ["Discard on turn one, a creature on turn two, Liliana on turn three.", "Bloodbraid Elf always brings a cheaper spell for free. Cast it when any of them would help.", "Let Scavenging Ooze eat the cards that matter first.", "Raging Ravine is a threat that sorceries can't touch."], "pfhumans pfphx mojund", `
ptron | 2 Fatal Push, 4 Lightning Bolt | 3 Fulminator Mage, 2 Ancient Grudge, 1 Maelstrom Pulse | Destroy an Urza land, then attack fast.
ptitan | 2 Fatal Push, 2 Lightning Bolt | 3 Fulminator Mage, 1 Collective Brutality | Discard first. Fulminator Mage on Valakut.
pdredge | 4 Inquisition of Kozilek, 3 Thoughtseize | 4 Nihil Spellbomb, 1 Leyline of the Void, 2 Engineered Explosives | Use Nihil Spellbomb in answer to the first big dredge.
pphoenix | 2 Fatal Push, 2 Inquisition of Kozilek, 1 Kolaghan's Command | 4 Nihil Spellbomb, 1 Leyline of the Void | Scavenging Ooze is your best card.
phumans | 3 Thoughtseize, 1 Inquisition of Kozilek | 2 Engineered Explosives, 1 Liliana, the Last Hope, 1 Maelstrom Pulse | Kill every creature. There is nothing else in the deck.
pspirits | 3 Thoughtseize, 1 Inquisition of Kozilek | 2 Engineered Explosives, 1 Liliana, the Last Hope, 1 Maelstrom Pulse | Explosives on two takes every Supreme Phantom and Selfless Spirit.
pscales | 3 Thoughtseize, 2 Liliana of the Veil | 2 Ancient Grudge, 2 Engineered Explosives, 1 Maelstrom Pulse | Ancient Grudge twice from one card.
pburn | 3 Thoughtseize | 1 Collective Brutality, 1 Liliana, the Last Hope, 1 Maelstrom Pulse | Scavenging Ooze gains the life back.
pshadow | 2 Kolaghan's Command | 1 Maelstrom Pulse, 1 Liliana, the Last Hope | Don't attack their life total. It only makes the Shadow bigger.
puw | 2 Fatal Push, 1 Abrupt Decay | 1 Liliana, the Last Hope, 1 Maelstrom Pulse, 1 Collective Brutality | Liliana of either kind wins if she stays.`);
  G("puw", "Say no, then stay ahead", ["Path to Exile, Detention Sphere and Supreme Verdict handle the table, and Mana Leak and Cryptic Command handle the rest. Then Teferi, Hero of Dominaria draws a card every turn and untaps two lands to protect himself.", "Jace, the Mind Sculptor and Celestial Colonnade are the other ways to win. Luis Salvatto had 24 points in London with this list."],
    ["Make a land drop every turn. That is the whole plan until turn four.", "Play Teferi on turn five with two lands to untap for Mana Leak or Path.", "Supreme Verdict can't be countered.", "Field of Ruin answers Urza lands and creature lands.", "Attack with Celestial Colonnade only when you can still answer something."], "pftop pfmc", `
phumans | 2 Surgical Extraction, 1 Negate, 1 Spell Pierce | 1 Wrath of God, 1 Day of Judgment, 1 Timely Reinforcements, 1 Celestial Purge | One more sweeper than they expect.
pspirits | 2 Surgical Extraction, 1 Negate, 1 Spell Pierce | 1 Wrath of God, 1 Day of Judgment, 1 Timely Reinforcements, 1 Dispel | Dispel is for Collected Company.
pdredge | 2 Mana Leak, 1 Spell Pierce, 1 Negate | 2 Rest in Peace, 1 Relic of Progenitus, 1 Surgical Extraction | Look for Rest in Peace in the opening hand.
pphoenix | 2 Supreme Verdict, 1 Vendilion Clique, 1 Oust | 2 Rest in Peace, 1 Relic of Progenitus, 1 Surgical Extraction | Rest in Peace, then answer Thing in the Ice.
ptron | 2 Supreme Verdict, 1 Condemn, 1 Oust, 2 Path to Exile | 2 Ceremonious Rejection, 1 Disdainful Stroke, 1 Negate, 1 Stony Silence, 1 Surgical Extraction | Field of Ruin on an Urza land, then Surgical Extraction.
ptitan | 2 Supreme Verdict, 1 Condemn, 1 Oust | 1 Negate, 1 Disdainful Stroke, 1 Dispel, 1 Surgical Extraction | Counter Scapeshift, whatever else happens.
pburn | 2 Surgical Extraction, 2 Supreme Verdict, 1 Detention Sphere | 1 Timely Reinforcements, 2 Celestial Purge, 1 Dispel, 1 Negate | Counter the burn, and end the game quickly once you are steady.
pscales | 2 Surgical Extraction, 1 Spell Pierce, 1 Negate | 2 Ceremonious Rejection, 1 Stony Silence, 1 Wrath of God | Stony Silence stops Ravager, Ballista, Overseer and Mox Opal.
pshadow | 1 Supreme Verdict, 1 Opt | 2 Celestial Purge | Path to Exile their only creature and the rest of the deck does little.
pjund | 2 Surgical Extraction | 2 Celestial Purge | Purge takes Liliana, Bloodbraid Elf and Dark Confidant.
ptwin | 1 Condemn, 1 Oust, 2 Supreme Verdict | 1 Negate, 1 Dispel, 1 Disdainful Stroke, 1 Celestial Purge | Never tap out after their third land.`);
  G("pspirits", "Flying lords at instant speed", ["Supreme Phantom and Drogskol Captain make every Spirit bigger, and two Captains make all of them impossible to target. Spell Queller takes a spell away and keeps it for as long as it lives.", "Aether Vial and Collected Company put it all into play on the opponent's turn. Oscar Christensen reached the top 16 of a Grand Prix of 1322 players with this list."],
    ["Aim for two Drogskol Captains.", "Mausoleum Wanderer stops a spell when its power is more than their spare mana.", "Collected Company at the end of their turn, then untap and attack.", "Selfless Spirit saves the table from Supreme Verdict.", "Phantasmal Image as a third lord is usually right."], "pfspirits", `
ptron | 3 Phantasmal Image, 3 Path to Exile, 1 Rattlechains | 3 Stony Silence, 3 Unified Will, 1 Geist of Saint Traft | Stony Silence stops Expedition Map, Relic and Oblivion Stone.
pdredge | 2 Geist of Saint Traft, 1 Path to Exile | 3 Rest in Peace | Race in the air behind Rest in Peace.
puw | 3 Phantasmal Image, 2 Path to Exile | 3 Unified Will, 1 Geist of Saint Traft, 1 Thalia, Guardian of Thraben | Keep two mana for Unified Will. You nearly always have more creatures.
pphoenix | 3 Phantasmal Image, 1 Drogskol Captain, 2 Geist of Saint Traft | 3 Thalia, Guardian of Thraben, 3 Rest in Peace | Thalia makes every trick cost double.
pburn | 2 Phantasmal Image, 2 Geist of Saint Traft, 1 Path to Exile | 3 Thalia, Guardian of Thraben, 2 Worship | With a creature on the table, Worship can't be burned through.
pscales | 2 Geist of Saint Traft, 1 Selfless Spirit | 3 Stony Silence | Stony Silence is worth a mulligan.
pshadow | 3 Aether Vial | 1 Geist of Saint Traft, 2 Thalia, Guardian of Thraben | Card for card you win with Collected Company.
pjund | 2 Selfless Spirit, 1 Aether Vial | 1 Geist of Saint Traft, 2 Thalia, Guardian of Thraben | Liliana is nearly the only card that kills Geist.
phumans | 2 Geist of Saint Traft | 2 Worship | They have no way to remove Worship except Deputy of Detention.
ptitan | 3 Path to Exile, 1 Phantasmal Image | 3 Unified Will, 1 Geist of Saint Traft | Spell Queller takes Scapeshift.
ptwin | 1 Aether Vial, 1 Phantasmal Image, 1 Selfless Spirit | 3 Unified Will | Spell Queller holds Splinter Twin. Keep three lands untapped.`);
  G("ptitan", "Lands that shoot", ["Valakut, the Molten Pinnacle deals three damage for each Mountain that comes into play once you have five others. With seven lands, one Scapeshift is eighteen damage. With eight it is more than enough.", "Primeval Titan does the same more slowly and wins alone. Thien Nguyen reached the top 8 in London with this list."],
    ["Play Farseek or Sakura-Tribe Elder on turn two, always.", "Seven lands with a Scapeshift: find six Mountains and one Valakut, for eighteen.", "With Primeval Titan, find Valakut and a Mountain. Each attack brings two more.", "Summoner's Pact has to be paid next turn: four mana.", "Point extra Valakut triggers at creatures when you can't win yet."], "pftitan pftitan17", `
ptron | 3 Relic of Progenitus, 1 Engineered Explosives | 2 Damping Sphere, 1 Ancient Grudge, 1 Reclamation Sage | Mwonvuli Acid-Moss takes an Urza land.
pburn | 3 Relic of Progenitus, 1 Chandra, Torch of Defiance | 2 Obstinate Baloth, 1 Lightning Bolt, 1 Engineered Explosives | Live until turn four or five.
phumans | 3 Relic of Progenitus, 1 Mwonvuli Acid-Moss | 2 Anger of the Gods, 1 Engineered Explosives, 1 Lightning Bolt | They name Scapeshift. Win with Primeval Titan then.
pspirits | 3 Relic of Progenitus, 1 Mwonvuli Acid-Moss | 2 Anger of the Gods, 1 Engineered Explosives, 1 Lightning Bolt | Play around Spell Queller: Primeval Titan costs too much for it.
pdredge | 2 Lightning Bolt, 1 Chandra, Torch of Defiance | 2 Anger of the Gods, 1 Relic of Progenitus | Anger of the Gods exiles what it kills.
pscales | 3 Relic of Progenitus, 1 Mwonvuli Acid-Moss | 1 Shatterstorm, 1 Ancient Grudge, 1 Reclamation Sage, 1 Engineered Explosives | Shatterstorm on turn three or four ends it.
puw | 2 Relic of Progenitus, 1 Engineered Explosives, 1 Lightning Bolt | 1 Tireless Tracker, 1 Chandra, Torch of Defiance, 1 Dragonlord Atarka, 1 Reclamation Sage | Every threat has to be answered. Play one each turn.
pjund | 3 Relic of Progenitus, 1 Engineered Explosives | 2 Obstinate Baloth, 1 Tireless Tracker, 1 Chandra, Torch of Defiance | Obstinate Baloth comes into play when Liliana makes you discard it.
pshadow | 1 Engineered Explosives | 1 Chandra, Torch of Defiance | They bring their own life down to where one trigger is enough.
pphoenix | 1 Engineered Explosives, 1 Chandra, Torch of Defiance | 2 Damping Sphere | Leave Relic of Progenitus in play as a threat.`);
  G("ppod", "A ladder of creatures", ["Birthing Pod trades a creature for one that costs one more, straight from the library. Every step gives something: life, a card, a dead creature, and Linvala or Reveillark at the top.", "Melira, Viscera Seer and Kitchen Finks together gain any amount of life. With Murderous Redcap they deal any amount of damage. Jacob Wilson was second at a Pro Tour of 393 players with this list."],
    ["A mana creature on turn one and Birthing Pod on turn two or three.", "Kitchen Finks is the best thing to sacrifice. It comes back.", "You don't need the combo. Gavony Township wins many games.", "Chord of Calling can use untapped creatures as mana.", "Keep one of each combo piece in the library so that Pod can find it."], "pfpod14 pfpod", `
ptwin | 1 Voice of Resurgence, 1 Kitchen Finks, 1 Murderous Redcap, 1 Orzhov Pontiff, 1 Shriekmaw, 3 Chord of Calling, 2 Birthing Pod | 4 Thoughtseize, 2 Path to Exile, 2 Slaughter Pact, 1 Entomber Exarch, 1 Sin Collector | Josh McClain's plan for this same sideboard. Attack while discard keeps them off the combo.
puw | 1 Melira, Sylvok Outcast, 1 Orzhov Pontiff, 1 Shriekmaw, 2 Abrupt Decay, 1 Linvala, Keeper of Silence, 2 Chord of Calling | 4 Thoughtseize, 1 Entomber Exarch, 1 Sin Collector, 1 Voice of Resurgence, 1 Scavenging Ooze | Adapted from McClain's plan for blue and white control. Forget the combo and trade.
pscales | 2 Voice of Resurgence, 1 Scavenging Ooze, 1 Ranger of Eos, 1 Spellskite, 1 Eternal Witness | 1 Harmonic Sliver, 1 Kataki, War's Wage, 2 Path to Exile, 2 Slaughter Pact | Kataki makes every artifact cost one mana each turn.
ptron | 1 Orzhov Pontiff, 1 Shriekmaw, 1 Linvala, Keeper of Silence, 2 Abrupt Decay, 1 Spellskite | 4 Thoughtseize, 1 Sin Collector, 1 Kataki, War's Wage | Win by attacking. Relic of Progenitus breaks the combo.
ptitan | 1 Orzhov Pontiff, 1 Shriekmaw, 1 Linvala, Keeper of Silence, 2 Abrupt Decay | 4 Thoughtseize, 1 Sin Collector | Any amount of life beats a Scapeshift.
pburn | 1 Orzhov Pontiff, 1 Spellskite, 1 Linvala, Keeper of Silence | 1 Obstinate Baloth, 2 Path to Exile | Kitchen Finks again and again.
pjund | 1 Spellskite, 1 Melira, Sylvok Outcast, 1 Qasali Pridemage | 1 Voice of Resurgence, 1 Obstinate Baloth, 1 Scavenging Ooze | Lead with creatures that leave something behind.
phumans | 1 Spellskite, 1 Qasali Pridemage, 2 Voice of Resurgence | 2 Path to Exile, 2 Slaughter Pact | Murderous Redcap and Orzhov Pontiff clear the small ones.
pspirits | 1 Spellskite, 1 Qasali Pridemage, 2 Voice of Resurgence | 2 Path to Exile, 2 Slaughter Pact | Shoot the lords before the second one.
pdredge | 1 Spellskite, 1 Orzhov Pontiff, 1 Linvala, Keeper of Silence | 1 Scavenging Ooze, 2 Path to Exile | The combo wins. They can hardly stop it.
pshadow | 1 Spellskite, 1 Qasali Pridemage, 1 Orzhov Pontiff, 1 Linvala, Keeper of Silence | 2 Path to Exile, 1 Scavenging Ooze, 1 Entomber Exarch | Slaughter Pact can't kill their black creatures. Leave it out.`);
  G("ptwin", "Control until one turn wins", ["Splinter Twin on Deceiver Exarch or Pestermite makes a copy that untaps the first one. Do it as often as you like and attack with an army on turn four.", "It was banned from Modern in January 2016 and is allowed here. Brian Braun-Duin was second of 1491 with this list in 2015."],
    ["Cast Deceiver Exarch at the end of their turn and tap one of their lands.", "Fatal Push reaches your creatures only when something of theirs has left play that turn, such as a fetch land.", "Remand their best spell on turn two. It costs them the turn and draws you a card.", "If they fear the combo, attack with what you have."], "moenemy moqs pfpod14", `
pjund | 4 Splinter Twin, 1 Twisted Image, 2 Dispel | 2 Keranos, God of Storms, 2 Jace, Architect of Thought, 2 Blood Moon, 1 Roast | Go slow. The combo dies to every removal spell they have.
phumans | 3 Remand, 1 Twisted Image, 2 Dispel | 2 Pyroclasm, 1 Roast, 1 Grim Lavamancer, 2 Jace, Architect of Thought | Kill Meddling Mage, then combo.
pspirits | 3 Remand, 1 Twisted Image | 2 Pyroclasm, 1 Roast, 1 Grim Lavamancer | Pyroclasm before the first lord.
ptron | 3 Dispel, 1 Roast, 1 Twisted Image | 2 Blood Moon, 2 Ancient Grudge, 1 Negate | Blood Moon turns the Urza lands into Mountains.
ptitan | 2 Electrolyze, 1 Roast, 1 Twisted Image | 2 Blood Moon, 1 Negate, 1 Teferi, Mage of Zhalfir | Blood Moon takes away Valakut.
pburn | 1 Twisted Image, 2 Cryptic Command | 1 Negate, 2 Pyroclasm | Dispel stays in for the instants.
pscales | 3 Dispel, 1 Cryptic Command | 2 Ancient Grudge, 1 Roast, 1 Grim Lavamancer | Walking Ballista can break up the combo with two counters or more on it.
pshadow | 1 Twisted Image, 2 Electrolyze, 1 Remand | 2 Blood Moon, 1 Roast, 1 Jace, Architect of Thought | Blood Moon leaves them with two basic lands.
pdredge | 3 Dispel, 1 Twisted Image | 2 Pyroclasm, 2 Blood Moon | Race them. They have few ways to break the combo.
puw | 1 Roast, 2 Electrolyze, 1 Twisted Image | 1 Negate, 1 Teferi, Mage of Zhalfir, 2 Keranos, God of Storms | With Teferi in play they can't answer the combo on your turn.`);
})(typeof window !== 'undefined' ? window : globalThis);
