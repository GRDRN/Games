// Everything that can be bought, built or unlocked, and every balance number. Money is in cents, sizes in metres.
export const TUNE={
  cash:60000,rent:3000,lotRent:2500,power:600,fee:500,            // start money, daily rent, extra rent per lot, power, delivery fee
  open:9,close:19,hour:36,                                       // shop hours, real seconds in one shop hour
  van:9,                                                         // seconds until the van comes
  rate:[1.7,.14,.12,.05],                                        // customers an hour: base, per level, per kind of product stocked, per point of charm
  most:13,patience:62,                                           // most customers inside, seconds they wait in the queue
  dear:[.96,3.1],                                                // above 96% of market every 10% loses about a third of buyers
  xp:[70,1.42],clerk:[5.5,.7],stock:.5,                          // level curve, clerk seconds per customer and per item, stocker seconds per item
  resale:.5,
};
// w,h,d one item; grid: columns, rows up, rows deep on one shelf space; box: how many come in a carton
export const PROD={
  ember:{n:'Goblin Market booster',s:'Goblin Market',cat:'Boosters',m:400,lv:1,fee:0,w:.088,h:.135,d:.012,grid:[6,1,4],gap:.082,box:24,shape:'pack',want:3,pack:'R'},
  sleeve:{n:'Card sleeves, 60',s:'Sleeves',cat:'Supplies',m:600,lv:1,fee:0,w:.078,h:.112,d:.05,grid:[6,2,2],box:24,shape:'box',want:1.7},
  soda:{n:'Cola',s:'Cola',cat:'Snacks',m:200,lv:2,fee:3000,w:.066,h:.122,d:.066,grid:[8,1,3],gap:.08,box:24,shape:'can',want:2.2,cold:1},
  chips:{n:'Salted crisps',s:'Crisps',cat:'Snacks',m:275,lv:2,fee:3000,w:.15,h:.20,d:.055,grid:[3,1,4],gap:.085,box:12,shape:'bag',want:1.8},
  starter:{n:'First Night starter deck',s:'Starter deck',cat:'Decks',m:1500,lv:2,fee:5000,w:.115,h:.15,d:.05,grid:[4,1,3],gap:.11,box:12,shape:'box',want:1.5},
  dice:{n:'Dice set',s:'Dice',cat:'Supplies',m:950,lv:3,fee:6000,w:.095,h:.095,d:.095,grid:[5,2,2],gap:.12,box:20,shape:'dice',want:1.4},
  tide:{n:'Drowned Library booster',s:'Drowned Library',cat:'Boosters',m:525,lv:3,fee:9000,w:.088,h:.135,d:.012,grid:[6,1,4],gap:.082,box:24,shape:'pack',want:2.8,pack:'UB'},
  emberb:{n:'Goblin Market display, 12 boosters',s:'Goblin display',cat:'Boosters',m:4500,lv:4,fee:12000,w:.17,h:.135,d:.24,grid:[3,2,1],box:6,shape:'box',want:.8,of:'ember'},
  deckbox:{n:'Deck box',s:'Deck box',cat:'Supplies',m:1300,lv:4,fee:9000,w:.088,h:.115,d:.075,grid:[5,1,3],gap:.105,box:15,shape:'deckbox',want:1.3},
  mat:{n:'Playmat',s:'Playmat',cat:'Supplies',m:2400,lv:5,fee:15000,w:.075,h:.31,d:.075,grid:[6,1,2],gap:.13,box:12,shape:'tube',want:1.1},
  sun:{n:'Sunlit Order booster',s:'Sunlit Order',cat:'Boosters',m:700,lv:6,fee:18000,w:.088,h:.135,d:.012,grid:[6,1,4],gap:.082,box:24,shape:'pack',want:2.6,pack:'WG'},
  dragon:{n:'Dragon figurine',s:'Dragon',cat:'Collectibles',m:2900,lv:7,fee:22000,w:.13,h:.16,d:.13,grid:[4,1,2],gap:.17,box:8,shape:'dragon',want:1},
  binder:{n:'Card binder',s:'Binder',cat:'Supplies',m:3200,lv:8,fee:24000,w:.052,h:.30,d:.26,grid:[10,1,1],box:10,shape:'binder',want:.9},
  game:{n:'Board game: Harbour Nine',s:'Board game',cat:'Games',m:4600,lv:9,fee:30000,w:.275,h:.072,d:.275,grid:[2,4,1],box:8,shape:'box',want:.8},
  relic:{n:'Relic Vault booster',s:'Relic Vault',cat:'Boosters',m:1300,lv:10,fee:45000,w:.088,h:.135,d:.012,grid:[6,1,4],gap:.082,box:24,shape:'pack',want:2.4,pack:'LA'},
  tideb:{n:'Drowned Library display, 12 boosters',s:'Library display',cat:'Boosters',m:5900,lv:11,fee:40000,w:.17,h:.135,d:.24,grid:[3,2,1],box:6,shape:'box',want:.8,of:'tide'},
  knight:{n:'Knight figurine',s:'Knight',cat:'Collectibles',m:4200,lv:12,fee:50000,w:.11,h:.17,d:.11,grid:[4,1,2],gap:.17,box:8,shape:'knight',want:1},
  relicb:{n:'Relic Vault display, 12 boosters',s:'Relic display',cat:'Boosters',m:14800,lv:14,fee:120000,w:.17,h:.135,d:.24,grid:[3,2,1],box:6,shape:'box',want:.8,of:'relic'},
  ink:{n:'Old Ink booster, sealed since 1994',s:'Old Ink',cat:'Boosters',m:9500,lv:17,fee:350000,w:.088,h:.135,d:.012,grid:[6,1,4],gap:.082,box:24,shape:'pack',want:1.6,pack:'OLD'},
};
export const COST=.58; // what the wholesaler asks, of market
const rows=(ys,side,n,w,z,cold)=>ys.flatMap(y=>Array.from({length:n},(_,i)=>({x:(i-(n-1)/2)*w/n,y,z:z*side,side,w:w/n-.02,cold})));
export const FIX={
  wall:{n:'Wall shelf',d_:'Eight spaces. Goes well against a wall.',w:1.2,d:.46,h:1.92,cost:14000,lv:1,slots:rows([1.42,1.02,.62,.20],1,2,1.16,.02),steps:5},
  isle:{n:'Double shelf',d_:'Twelve spaces, six on each side.',w:1.2,d:.84,h:1.46,cost:26000,lv:3,slots:[...rows([.98,.58,.18],1,2,1.16,.20),...rows([.98,.58,.18],-1,2,1.16,.20)],steps:6},
  cooler:{n:'Drinks fridge',d_:'Four cold spaces for drinks.',w:.8,d:.64,h:1.95,cost:26000,lv:2,slots:rows([1.42,1.06,.70,.34],1,1,.70,.05,1),steps:3},
  rack:{n:'Storage rack',d_:'Keeps six cartons off the floor. Your stocker works from it.',w:1.4,d:.56,h:1.9,cost:11000,lv:2,hold:6,steps:4},
  case:{n:'Glass card case',d_:'Shows eight single cards from your binder.',w:1.2,d:.52,h:1.04,cost:28000,lv:4,cards:8,steps:4},
  table:{n:'Play table',d_:'Two seats. Players stay, pay $3 each and buy snacks.',w:1.3,d:1.9,h:.75,cost:22000,lv:5,seats:2,steps:4},
  plant:{n:'Potted fig',d_:'A nicer shop draws a few more people.',w:.44,d:.44,h:1.4,cost:4500,lv:1,charm:3,steps:1},
  gum:{n:'Gumball machine',d_:'Charming, and it earns a few quarters a day.',w:.4,d:.4,h:1.2,cost:18000,lv:3,charm:4,steps:1,coins:450},
  arcade:{n:'Arcade cabinet',d_:'Very charming. It earns about $18 a day.',w:.72,d:.82,h:1.8,cost:95000,lv:9,charm:9,steps:2,coins:1800},
};
export const LOTS=[{cost:90000,lv:4},{cost:260000,lv:8},{cost:650000,lv:13}];
export const UP={
  store:{n:'Bigger stockroom',d:'Knock through at the back for three more racks.',cost:120000,lv:6},
  neon:{n:'Neon sign outside',d:'People see you from across the street.',cost:40000,lv:3,charm:10},
  van:{n:'Express van',d:'Deliveries in three seconds and no delivery fee.',cost:55000,lv:5},
  hands:{n:'Quick hands',d:'You stock shelves twice as fast.',cost:25000,lv:3},
  scan:{n:'Better scanner',d:'Scans everything on the counter with one tap.',cost:70000,lv:7},
  music:{n:'Record player',d:'Customers wait in the queue half as long again.',cost:35000,lv:4,charm:4},
};
export const STAFF={
  clerk:{n:'Nell',job:'Clerk',d:'Works the till while you do everything else.',lv:5,hire:20000,wage:7500},
  stocker:{n:'Gus',job:'Stocker',d:'Refills shelves from the storage racks.',lv:7,hire:20000,wage:6500},
};
export const PEOPLE={dex:'Dex',marge:'Marge',ron:'Big Ron',priya:'Priya',walter:'Walter',tank:'Tank',imani:'Imani',ollie:'Ollie',sid:'Sid',june:'June'};
