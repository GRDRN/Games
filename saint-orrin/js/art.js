// The painted pictures. The two lists are written by build/art.py; everything below them is written by hand.
const ART = {
  // horizon, where a watcher stands, outdoors
  scenes: {street: [0.57, 0.55, 1], alley: [0.62, 0.36, 1], tram: [0.5, 0.5, 0], cathedral: [0.58, 0.5, 0], hospital: [0.42, 0.5, 0], canteen: [0.42, 0.74, 0], diner: [0.4, 0.5, 0], bar: [0.4, 0.53, 0], bridge: [0.5, 0.52, 1], docks: [0.52, 0.72, 1], terminal: [0.56, 0.5, 0], rooftop: [0.52, 0.52, 1], cistern: [0.53, 0.48, 0], tunnel: [0.5, 0.42, 0], crypt: [0.5, 0.62, 0], cemetery: [0.5, 0.55, 1], market: [0.5, 0.52, 1], woods: [0.56, 0.53, 1], highway: [0.57, 0.5, 1], car: [0.48, 0.62, 1], apartment: [0.42, 0.76, 0], stairwell: [0.5, 0.56, 0], motel: [0.42, 0.64, 0], cellar: [0.45, 0.5, 0], mansion: [0.55, 0.5, 1], parlour: [0.42, 0.74, 0], archive: [0.5, 0.5, 0], office: [0.42, 0.8, 0], foundry: [0.55, 0.6, 0], pawnshop: [0.45, 0.68, 0], interview: [0.42, 0.82, 0], morgue: [0.42, 0.6, 0], dawn: [0.5, 0.46, 1], kitchen: [0.42, 0.66, 0], cabin: [0.42, 0.52, 0], theatre: [0.5, 0.5, 0]},
  // sex, age, roots, words, what they are
  people: [
    ["m", 46, "white", "tow driver square broken nose short brown beard beanie olive work jacket", ""],
    ["f", 31, "black", "nurse afro coat scrubs", ""],
    ["f", 38, "east", "lawyer straight black shoulder-length hair suit exhausted scar", ""],
    ["m", 70, "white", "gaunt swept-back slicked white hair black suit tie pale cold", ""],
    ["m", 28, "south", "courier lean wavy black hair stubble hoodie rain jacket", ""],
    ["f", 55, "latin", "tram driver round greying dark hair bun uniform jacket", ""],
    ["f", 24, "white", "freckles messy red copper ginger hair army coat bruise", ""],
    ["m", 62, "black", "priest bald full grey beard glasses clerical collar", ""],
    ["m", 24, "white", "student thin messy brown hair glasses hoodie", ""],
    ["m", 33, "white", "detective blond side part suit loose tie coat", ""],
    ["m", 35, "white", "shaved bald buzzed tattoo neck leather jacket", ""],
    ["m", 40, "white", "musician long black dark hair full beard denim jacket", ""],
    ["m", 52, "white", "soldier grey crew cut buzzed hard black jacket", ""],
    ["m", 58, "white", "landlord heavy grey moustache flannel shirt", ""],
    ["m", 78, "white", "old flat cap cardigan sweater hearing aid white hair", ""],
    ["m", 29, "white", "handsome slicked black hair suit tie vain", ""],
    ["f", 22, "white", "goth black bob eyeliner makeup nose ring tee", ""],
    ["f", 30, "white", "paramedic blonde ponytail uniform jacket", ""],
    ["f", 35, "white", "investigator long brown hair trench coat", ""],
    ["f", 42, "white", "mechanic short dark black hair leather jacket tough", ""],
    ["f", 50, "white", "elegant blonde updo bun pearls black dress", ""],
    ["f", 60, "white", "professor short silver grey hair glasses cardigan sweater", ""],
    ["f", 80, "white", "tiny white hair bun shawl", ""],
    ["f", 27, "white", "heavy brown curly hair sweater coat kind warm", ""],
    ["m", 23, "black", "twists locs hoodie jacket", ""],
    ["m", 30, "black", "fade short black hair beard suit tie", ""],
    ["m", 38, "black", "long locs short beard leather jacket", ""],
    ["m", 45, "black", "doorman heavy burly bald coat", ""],
    ["m", 52, "black", "doctor grey salt-and-pepper beard shirt tie raincoat stethoscope", ""],
    ["m", 28, "black", "slim thin glasses moustache buttoned shirt bookish", ""],
    ["m", 75, "black", "trumpet musician fedora hat grey beard suit", ""],
    ["m", 35, "black", "boxer burly muscular short beard buzzed scar bruise hoodie", ""],
    ["f", 22, "black", "box braids denim jacket hoodie", ""],
    ["f", 28, "black", "shaved bald earrings coat sweater", ""],
    ["f", 36, "black", "long locs leather jacket", ""],
    ["f", 42, "black", "executive straight black bob suit", ""],
    ["f", 48, "black", "detective tied back ponytail trench coat tie tired", ""],
    ["f", 58, "black", "heavy headwrap earrings wool coat commanding", ""],
    ["f", 70, "black", "short white grey hair cardigan sweater gentle warm", ""],
    ["f", 33, "black", "mechanic hair puff bun tied overalls grease work", ""],
    ["m", 23, "east", "bleached blond hair hoodie leather jacket", ""],
    ["m", 34, "east", "cook short black hair stubble chef apron", ""],
    ["m", 48, "east", "side part black hair suit tie", ""],
    ["m", 68, "east", "white grey hair white beard goatee padded coat wise", ""],
    ["f", 24, "east", "short choppy black hair leather jacket", ""],
    ["f", 31, "east", "nurse long black hair scrubs", ""],
    ["f", 50, "east", "market trader grey bob raincoat apron", ""],
    ["f", 72, "east", "short grey curly hair quilted vest stern", ""],
    ["m", 45, "south", "taxi driver turban full black beard jacket shirt", ""],
    ["m", 60, "south", "doctor grey hair moustache glasses tweed suit tie", ""],
    ["f", 26, "south", "long black braid hoodie jacket", ""],
    ["f", 41, "south", "long sleek dark black hair suit sharp", ""],
    ["m", 32, "mideast", "short black hair short beard leather jacket", ""],
    ["m", 56, "mideast", "bald grey stubble beard heavy coat", ""],
    ["f", 29, "mideast", "headscarf hijab wool coat determined", ""],
    ["f", 48, "mideast", "curly dark black grey hair long coat", ""],
    ["m", 25, "latin", "curly black hair hoodie leather jacket scared afraid", ""],
    ["m", 38, "latin", "moustache cap work jacket short black hair", ""],
    ["m", 50, "latin", "slicked grey black hair suit tie coat", ""],
    ["m", 66, "latin", "weathered white hair white beard coat", ""],
    ["f", 21, "latin", "long wavy black hair earrings leather jacket", ""],
    ["f", 33, "latin", "ponytail dark hair leather jacket scar tough", ""],
    ["f", 43, "latin", "shoulder-length dark brown hair blouse coat warm smile", ""],
    ["f", 69, "latin", "grey braid long shawl fierce", ""],
    ["m", 44, "native", "long black hair work canvas jacket", ""],
    ["f", 37, "native", "long black hair sheepskin coat earrings", ""],
    ["m", 30, "poly", "heavy burly big curly bun black hair beard hoodie", ""],
    ["f", 26, "mixed", "curly light brown red hair freckles raincoat", ""],
    ["m", 36, "mixed", "short curly black hair stubble beard peacoat coat", ""],
    ["n", 25, "white", "bleached blond buzzed piercings earring coat", ""],
    ["n", 32, "black", "short afro high-top fade turtleneck sweater coat", ""],
    ["n", 28, "east", "chin-length bob black hair suit", ""],
    ["f", 30, "white", "black hair updo high collar black dress lace", "dead"],
    ["m", 40, "black", "bald buzzed fine suit", "dead"],
    ["f", 35, "east", "black hair pinned updo bun silk dress", "dead"],
    ["m", 25, "white", "beautiful hollow dark curly black hair coat", "dead"],
    ["f", 50, "latin", "black lace veil earrings dress", "dead"],
    ["m", 60, "south", "grey silver hair beard coat", "dead"],
    ["m", 45, "white", "dark black hair full beard fur coat", "dead"],
    ["f", 65, "white", "white hair updo furs jewels coat", "dead"],
    ["m", 35, "white", "brown hair beard stitched seam jaw amber shirt", "hide"],
    ["f", 33, "black", "locs stitched seam cheek amber coat", "hide"],
    ["f", 45, "white", "wild red brown hair smoke ember soot burned", "wick"],
    ["m", 55, "black", "bald grey beard candle soot coat", "wick"],
    ["m", 30, "white", "brown hair smile black eyes shirt coat", "tenant"],
    ["f", 28, "east", "wet long black hair black eyes sweater", "tenant"],
    ["f", 40, "white", "ghost pale translucent coat bun", "ghost"],
    ["m", 60, "white", "ghost pale translucent bald beard overalls work", "ghost"],
    ["m", 47, "white", "civil servant clerk bald thinning brown hair glasses beige trench coat tie", ""],
    ["m", 39, "white", "police officer uniform cap", ""],
    ["f", 35, "black", "police officer uniform dark curly tied hair", ""],
    ["m", 55, "white", "homeless wild grey beard long hair beanie layers coat", ""],
    ["f", 66, "white", "nun habit veil shrewd", ""],
    ["m", 63, "white", "undertaker gaunt black fedora hat coat tie", ""],
    ["f", 52, "white", "fishmonger heavy red cheeks headscarf apron", ""],
    ["m", 36, "south", "surgeon doctor cap stubble scrubs exhausted tired", ""],
    ["m", 38, "white", "big burly full red ginger beard red hair sweater", ""],
    ["m", 62, "white", "detective fedora hat trench coat tie grey stubble tired", ""],
    ["m", 48, "white", "priest dark black greying hair clerical collar haunted", ""],
    ["m", 27, "white", "blond shoulder-length long hair stubble leather jacket hoodie", ""],
    ["m", 44, "white", "dark black brown hair short beard suit scar", ""],
    ["f", 29, "white", "dark black hair tight braid leather jacket athletic muscular", ""],
    ["f", 45, "white", "long red hair coat", ""],
    ["f", 38, "white", "nurse short brown bob hair scrubs cardigan tired", ""],
  ],
};
// ---- choosing
// Finds the painting that best fits a description, so the same words always give the same face.
const Art = (() => {
  const url = id => `art/p${id}.webp`, w = v => String(Array.isArray(v) ? v.join(' ') : v ?? '').toLowerCase();
  const ROOTS = [['mixed', /mixed|biracial|mestiz/], ['south', /south asia|india(?!n (?:american|reserv))|pakis|bangla|tamil|sikh|punjab|nepal|sri lank/], ['east', /east asia|chin(a|ese)|japan|korea|viet|filip|thai|mongol|taiwan|\basian/], ['native', /native|indigen|first nation|navajo|lakota|cherokee|choctaw|chickasaw|ojibw/], ['poly', /polynes|samoa|maori|hawai|tonga|pacific island/], ['mideast', /middle east|arab|persia|iran|iraq|turk|leban|syria|egypt|morocc|kurd|north afric/], ['latin', /latin|mexic|hispan|brazil|colomb|puerto|cuba|chile|peru|guatem/], ['black', /\bblack(?=\s*(?:,|;|\.|$|man\b|woman|person|american))|afric|carib|niger|ethio|ghan|somal|jamaic|haiti/], ['white', /europe|white(?! hair| beard)|irish|english|scot|german|polish|russian|italian|french|slav|greek|nordic|jewish|welsh|dutch|ukrain/]];
  const NIGHT = [['dead', /debtor|walking dead|bloodless|undead|corpse/], ['hide', /hidebound|stitch|animal eye|amber eye|wolf/], ['wick', /\bwick\b|ember|smoke|candle|burn(ing|t)/], ['tenant', /tenant|black(?:ened)? eyes|eyes (?:are |all |entirely |completely )*black|possess/], ['ghost', /remainder|ghost|translucent|see-through|spect/]];
  // words worth matching; each row is one idea said several ways
  const WORD = [[/glasses|spectacle/, 13], [/hat\b|fedora|trilby|brim/, 11], [/beanie|knit cap|wool cap/, 11], [/(?<!knit |wool )\bcap\b/, 9], [/hijab|headscarf|headwrap|veil|turban/, 16], [/long hair|long (?:\w+ ){1,3}hair|long black|long red|braid/, 8], [/bob|shoulder|chin-length/, 7], [/bun\b|updo|tied|ponytail|pinned/, 7], [/curl|afro|puff|coil|wild/, 6], [/locs|dread|twists|box braid/, 11], [/slick/, 7], [/messy|choppy|shag/, 5], [/blond|bleach/, 13], [/\bred\b|ginger|copper|auburn/, 13], [/grey|gray|silver|salt/, 8], [/white hair|hair white/, 8], [/brown/, 4], [/black hair|dark hair|dark black/, 4], [/moustache|mustache/, 9], [/goatee/, 6], [/stubble|unshaven/, 5], [/full (?:\w+ )*beard/, 5], [/heavy|fat\b|stout|plump|heavyset/, 10], [/burly|big\b|huge|broad/, 7], [/thin\b|lean|gaunt|wiry|skinny|slim/, 7], [/muscul|athlet/, 5], [/scar/, 8], [/tattoo/, 9], [/freckl/, 8], [/bruis/, 5], [/pierc|nose ring|earring/, 4], [/makeup|eyeliner|goth/, 5], [/leather/, 6], [/hood/, 6], [/suit|tie\b/, 6], [/coat|trench/, 3], [/scrubs|nurse|surgeon|paramedic/, 14], [/police|officer|cop\b/, 16], [/priest|clerical|collar|vicar|father\b/, 14], [/nun\b|sister\b/, 14], [/flannel|plaid/, 6], [/denim/, 5], [/sweater|cardigan|knit/, 4], [/work\b|mechanic|overall|grease/, 5], [/dress|gown|elegant|pearl/, 5], [/apron|cook|chef|butcher/, 9], [/doctor|stethoscope/, 7], [/detective|investigator/, 5], [/driver/, 4], [/soldier|veteran|crew cut/, 6], [/homeless|vagrant|tramp/, 9], [/undertaker|mortician/, 9], [/clerk|civil servant|bureaucrat/, 7], [/student|bookish|professor|librarian/, 4], [/tired|exhaust|weary|worn/, 3], [/warm|kind|gentle|smile/, 4], [/hard|stern|tough|fierce|grim/, 3], [/handsome|beautiful|vain/, 4], [/hollow/, 3], [/robe|fur|jewel/, 4]];
  const SHAVED = /bald|shav(?:ed|en) head|shaved bald|hairless/, BEARD = /beard|goatee/;
  function want(sex, age, roots, text, night) {
    const t = w(text), s = w(sex), n = NIGHT.find(x => x[1].test(w(night))), r = ROOTS.find(x => x[1].test(w(roots) || t)) || (/black/.test(w(roots)) ? ['black'] : null);
    return { s: /wom|fem|girl|lady/.test(s) ? 'f' : /\bman|\bmale|boy|gentle/.test(s) ? 'm' : s ? 'n' : '', age: +age || 0, r: r && r[0], t, night: n ? n[0] : '' };
  }
  function match(q, not = [], used = []) {
    let best = null, top = -1e9;
    ART.people.forEach(([s, age, r, words, u], i) => {
      if (not.includes(i)) return; let k = (i * 7919 % 97) / 97;
      if (q.s && s !== q.s) k -= q.s === 'n' || s === 'n' ? 34 : 120; if (q.age) { const d = Math.abs(age - q.age); k -= d * .9 + Math.max(0, d - 14) * 1.6; }
      if (q.r) k += r === q.r ? 0 : q.r === 'mixed' || r === 'mixed' ? -26 : -48;
      if (q.night) k += u === q.night ? 45 : u ? -70 : 0; else if (u) k -= 85;
      for (const [x, v] of WORD) { const a = x.test(q.t), b = x.test(words); if (a && b) k += v; else if (b && v > 8) k -= v * .55; else if (a) k -= v * .25; }
      if (q.t) { const a = SHAVED.test(q.t), b = SHAVED.test(words); if (a !== b) k -= a ? 16 : 14; else if (a) k += 10; if (s !== 'f') { const c = BEARD.test(q.t), d = BEARD.test(words); if (c !== d) k -= c ? 9 : 8; } }
      if (used.includes(i)) k -= 40; if (k > top) { top = k; best = i; }
    }); return best;
  }
  // the player's own sheet
  const player = y => { const l = y.look, h = l.hair || {}, hs = w(h.style), beard = /none|clean|no\b/.test(w(l.beard)) ? '' : /moust|must|stubb|goat/.test(w(l.beard)) ? l.beard : l.beard ? l.beard + ' beard' : ''; return want(l.sex, l.age, l.roots, [l.build, l.face, `${hs} ${w(h.color)} hair`, `${w(h.color)} hair`, beard, l.marks, l.wear, /none/.test(w(l.hat)) ? '' : l.hat, l.mood, y.what].map(w).join(', '), l.uncanny ? `${l.uncanny} ${y.kind}` : ''); };
  // somebody met: the DM's few words about their face, helped by how their voice was cast
  const other = (face, who, as) => { const t = w(face), a = w(as), all = t + ' ' + a, n = t.match(/\b([2-9]\d)\b/), age = n ? +n[1] : /\bold|elder|aged|grand/.test(all) ? 70 : /young|teen|twent/.test(all) ? 25 : /middle|fift/.test(t) ? 52 : /grown/.test(a) ? 42 : 0; return want(/wom[ae]n|female|girl|lady|\bshe\b|\bnun\b/.test(all) ? 'woman' : /\bm[ae]n\b|male|\bboy|\bhe\b|gentleman|priest/.test(all) ? 'man' : '', age, '', `${t}, ${w(who)}`, t); };
  return { url, match, player, other, about: i => { const p = ART.people[i]; return p ? `${{ m: 'man', f: 'woman', n: 'androgynous person' }[p[0]]}, about ${p[1]}: ${p[3]}` : ''; } };
})();
