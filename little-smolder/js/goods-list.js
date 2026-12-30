// Everything the shop sells, and its price in embers.
export const SNACKS = [
  { id: 'marsh', name: 'Marshmallow', price: 8, say: 'Toasted on the inside. Perfect.', hue: 0, lv: 0, color: '#fff3e6' },
  { id: 'pepper', name: 'Ghost pepper', price: 15, say: 'I can see through time.', hue: 0, lv: 10, color: '#e5322d' },
  { id: 'pickle', name: 'Fried pickle', price: 12, say: 'Green fire. You are welcome.', hue: .28, lv: 6, color: '#6aa83a' },
  { id: 'soda', name: 'Grape soda', price: 12, say: 'Hic. Purple.', hue: .72, lv: 6, color: '#8a4fc4' },
  { id: 'coal', name: 'Lump of coal', price: 5, say: 'Mm. Vintage.', hue: 0, lv: 3, color: '#4a4356' },
];
export const WEAR = [
  { id: 'party', slot: 'hat', name: 'Party hat', price: 40 }, { id: 'bow', slot: 'neck', name: 'Bow tie', price: 50 }, { id: 'specs', slot: 'eyes', name: 'Smart glasses', price: 70 }, { id: 'flowers', slot: 'hat', name: 'Flower crown', price: 80 },
  { id: 'scarf', slot: 'neck', name: 'Long scarf', price: 90 }, { id: 'shades', slot: 'eyes', name: 'Cool shades', price: 110 }, { id: 'cowboy', slot: 'hat', name: 'Cowboy hat', price: 140 }, { id: 'phones', slot: 'hat', name: 'Headphones', price: 160 },
  { id: 'medal', slot: 'neck', name: 'Gold medal', price: 180 }, { id: 'cape', slot: 'back', name: 'Hero cape', price: 220 }, { id: 'wizard', slot: 'hat', name: 'Wizard hat', price: 260 }, { id: 'crown', slot: 'hat', name: 'Crown', price: 400 },
];
export const DECOR = [
  { id: 'rug', name: 'Round rug', price: 60 }, { id: 'fern', name: 'Potted fern', price: 80 }, { id: 'nest', name: 'Cushion nest', price: 110 }, { id: 'lantern', name: 'Lantern', price: 130 },
  { id: 'portrait', name: 'Portrait of Grandma', price: 160 }, { id: 'bunting', name: 'Party flags', price: 180 }, { id: 'books', name: 'Bookshelf', price: 220 }, { id: 'gold', name: 'A small hoard', price: 500 },
];
export const COLORS = [{ id: 'ember', price: 0 }, { id: 'moss', price: 120 }, { id: 'tide', price: 120 }, { id: 'plum', price: 150 }, { id: 'soot', price: 200 }, { id: 'gold', price: 450 }];
export const price = id => [...SNACKS, ...WEAR, ...DECOR].find(x => x.id == id)?.price ?? COLORS.find(x => 'c-' + x.id == id)?.price ?? 0;

