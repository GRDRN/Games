// Every creature, drawn dot by dot. Half sprites are mirrored. Letters are colors in PAL (core.js).
import {S} from './core.js';
S('life',`..yy.... .y..y... .nnnn... .yooy... .oyyo... .yooy... .nnnn... ........`);
// ---- spirits that chase: a hood, two eyes, a ragged hem ----
S('wisp1',`......rr ....rrrr ...rrrrr ..rrrkkk ..rrkkkk .rrkkwwk .rrkkwwk .rrkkkkk .rrrkkkk .rrrrkkk rrrrrrrr rrrRrrrr rrrRrrRr rr.RrrRr r..rr.rr ...r...r`,1);
S('wisp2',`......rr ....rrrr ...rrrrr ..rrrkkk ..rrkkkk .rrkkwwk .rrkkwwk .rrkkkkk .rrrkkkk .rrrrkkk .rrrrrrr rrrRrrrr rrRrrrRr .rr.rrrr .r...rr. ......r.`,1);
S('scared',`......cc ....cccc ...ccccc ..ccckkk ..cckkkk .cckkkwk .cckkwkk .cckkkwk .ccckkkk .cccckkw cccccckk cccCcccc cccCcccC cc.CccCc c..cc.cc ...c...c`,1);
S('eyes',`........ ........ ........ ........ ........ ...www.. ..wwwww. ..wbbww. ..wbbww. ...www.. ........ ........`,1);
// ---- marching dead ----
S('dead1a',`....wwww ..wwwwww .wwwwwww .wwkkwww .wwkkwwk ..wwwwww ...wkwkw ....wwww ..ww...w .w..w... w....ww.`,1);
S('dead1b',`....wwww ..wwwwww .wwwwwww .wwkkwww .wwkkwwk ..wwwwww ...wkwkw ....wwww ...ww..w ..w.w... ..w...w.`,1);
S('dead2a',`t......t tt..tttt .ttttttt ..tkkttt ..tkkttt ...ttttt ....tktt ....tttt ..t..... .t...... `,1);
S('dead2b',`t......t tt..tttt .ttttttt ..tkkttt ..tkkttt ...ttttt ....tktt ....tttt ....t... ...t.... `,1);
S('dead3a',`......mm ....mmmm ...mmkkk ...mkkwk ...mmkkk ..mmmmmm .mmmmmmm .mm.mm.m`,1);
S('dead3b',`......mm ....mmmm ...mmkkk ...mkkwk ...mmkkk ...mmmmm ..mmmmmm ..m.mm.m`,1);
S('coach',`........yyyyyy.. .......nrrrrrrn. ee..e..nrwwrwwrn eeeeeennrrrrrrrn .eeeee..nnnnnnnn .e...e..nwn..nwn .e...e...n....n.`);
// ---- lantern ship (yours, looking up) ----
S('ship',`.......w .......w ......ww ......wy .....rwy ..r..rwy ..w.wwyy ..w.wwyo r.wwwwyo w.wwwwwy w.wrwwww wwwrrwww ww.rr.ww w......w`,1);
S('shipR',`nn.............. nnn..yy......... nnnnnnnnnn...... nNNNNNNNNNNNNww. nnnnnnyyynnnnnww .nnnnnnnnnnnn... ..rr..rr........`);
// ---- the brass flock (front view, wings open and shut) ----
S('cock1',`.......r ......rr y.....yy yy...ykw yyy..yyo .yyYyyyo ..yYYyyy ...yYYyy ....yyYy .....yyy ......y. .....y..`,1);
S('cock2',`.......r ......rr ......yy .....ykw .....yyo ...yyyyo ..yyYyyy .yyYYYyy .yy.yyYy .y...yyy ......y. .....y..`,1);
S('heron1',`........ .......l b.....ll bb...lkl bbb..llo .bbclllo ..bcclll ...bccll ....bbll .....bbl ......b. ......b.`,1);
S('heron2',`........ .......l ......ll .....lkl .....llo ...bcllo ..bbclll .bbcccll .bb.bcll .b...bbl ......b. ......b.`,1);
S('horror1',`.......y .....yyy ....yyYY ...yyYYY ...yYYYY ..yyYrrY ..yYYrwY P.yYYYYY PPyYkwkw pPPYkkkk .pPYYwkw .pyyYYYY ..yyyyyy ....p..p ...p...p`,1);
S('horror2',`.......y .....yyy ....yyYY ...yyYYY ...yYYYY ..yyYrrY ..yYYrwY ..yYYYYY .PyYkwkw PPPYkkkk ppPYYwkw pPyyYYYY pp.yyyyy .....p.p ....p..p`,1);
S('hound1',`..............o. .o.........yooo. ..oy......yyyokw ...oyyyyyyyyyyyy ....oyyyyyyyyoo. ....oyyyyyyyo... ...oy.o...oyy... ..oo...o....oy.. .o......o.....o.`);
S('hound2',`..............o. o..........yooo. .oy.......yyyokw ..yoyyyyyyyyyyyy ....oyyyyyyyyoo. ....oyyyyyyyo... .....oyo.oyo.... ......oo.oo..... ......o...o.....`);
// ---- people, seen from the side. H hat, J coat, L legs are recolored per game ----
S('man1',`................ ....eeee........ ...eeeeee....... ...eeessss...... ...nnsksk....... ...nssssss...... ....sssss....... ...rrrr......... ..rrrrrr........ ..rrrrrrs....... ..srrrrr........ ...rRRRr........ ...RR.RR........ ...RR..RR....... ...nn..nn....... ...nnn.nnn......`);
S('man2',`................ ....eeee........ ...eeeeee....... ...eeessss...... ...nnsksk....... ...nssssss...... ....sssss....... ...rrrr......... ...rrrrr........ ...rrsrr........ ...rrrrr........ ...rRRRr........ ....RRR......... ....RRR......... ....nnn......... ....nnnn........`);
S('man3',`................ ....eeee........ ...eeeeee....... ...eeessss...... ...nnsksk....... ...nssssss...... ....sssss....... ..srrrrr........ .srrrrrrss...... ...rrrrr........ ...rrrrr........ ..RRRRRRR....... .RR....RRnn..... .nn.....nnn..... .n.............. ................`);
S('manup',`........ ....eeee ...eeeee ...eeeee ...nnnnn ....nnnn .....sss ..rrrrrr .rrrrrrr .srrrrrr ...rrrrr ...RRRRR ...RR..R ...RR... ...nn... ........`,1);
S('mandn',`........ ....eeee ...eeeee ..eeeeee ...ssskk ...sskss ....ssss ..rrrrrr .rrrrrrr .srrryrr ...rrrrr ...RRRRR ...RR..R ...RR... ...nn... ........`,1);
S('climb1',`................ .....eeee..s.... ....eeeeee.r.... ....eeeeee.r.... ....nnnnnn.r.... .....nnnn.rr.... ..rrrrrrrrr..... ..rrrrrrrr...... ..s.rrrrrr...... ....rrrrrr...... ....RRRRRR...... ....RR..RR...... ....RR..nn...... ....RR.......... ....nn.......... ................`);
S('mandead',`................ ................ ................ ................ ................ ................ ................ .....k..k....... ..ee.sskss...... .eeeesssss.rrr.. .eeensksk.rrrrRR .eeensssssrrrRRR ..ee.ssss.rrr.nn ................`);
S('hammer',`..eeeeee ..eleeeE ..eeeeeE ....nn.. ....nn.. ....nn.. ....nn.. ....nn..`);
// ---- the giant of standing stones ----
S('giant1',`..........eeeeee ........eeeeeeee .......eeleeeeee .......eleeeeeee .......eeEEEeeE .......eEyyEeeE .......eeEEeeee ........eeeeeee ........eeEEEEE ....gee..eeeeeee ...geeeeeeeeeeee ..gelleeeeeeeEee .gelleeeEeeeeEee .eeleeeEeeeeEeee .eeeeeE.eeeeEeee eeeeeE..eeeeeeee eeeeE...eeeeeeee eeeeE...EeeeeeEE eeeeE...eEEEEEee .eeeee..eeeeeeee .eeeeee.geeeeeee ..eeEeeegeeeeeee ...e.e.eegeeeeEE ........eeeeeeE. ........eeeeeE.. .......eeeeeE... .......eeleeE... .......eeleeE... .......eeeeeE... ......geeeeeE... .....ggeeeeee... .....gggeeeeee..`,1);
S('giant2',`...eeee...eeeeee ..eelee.eeeeeeee .eeleeEeeleeeeee .eeeeEEeleeeeeee .eeeeE.eeEEEeeE. ..eeeE.eErrEeeE. ..eeeE.eeEEeeee. ..eeeee.eeeeeee. ..geeee.eeEwwww. ..geeeeeeEwkwkw. ...eeeeeeeEwwww. ...eeleeeeeeeeee ....eeleeEeeeEee .....eeeEeeeeEee ......eeeeeeEeee ........eeeeEeee ........eeeeeeee ........eeeeeeee ........EeeeeeEE ........eEEEEEee ........eeeeeeee ........geeeeeee ........geeeeeee ........egeeeeEE ........eeeeeeE. ........eeeeeE.. .......eeeeeE... .......eeleeE... .......eeleeE... .......eeeeeE... ......geeeeeE... .....gggeeeeee..`,1);
S('barrel1',`...nooon.... ..oNNNNNo... .oNnnnnnNo.. oNnNnnnnnNo. oNnnNnnnnNo. oNnnnNnnnNo. oNnnnnNnnNo. oNnnnnnNnNo. .oNnnnnnNo.. ..oNNNNNo... ...nooon....`);
S('barrelF',`.onnnnnnnno. eeeeeeeeeeee onNnnNnnNnno nnNnnNnnNnnn nnNnnNnnNnnn onNnnNnnNnno eeeeeeeeeeee .onnnnnnnno.`);
S('bell',`.......y ......yy .....yyw ....yyyw ....yyyw ....yyyy ...yyyyy ...yyyyy ..yyyyyy ..YYYYYY .yyyyyyy .......Y .......Y`,1);
S('flame1',`.......r .....r.r ....rrro ...rrooo ..rrooyo ..rooyyy ..rooyyy ...rooyy`,1);
S('flame2',`........ ......r. ....r.rr ...rrrro ..rroooo ..rrooyy ..rooyyy ...rooyy`,1);
// ---- rats, robots, birds ----
S('rat1',`..n...... ....oo.n nnn.onn .nnNnnnn ..nnnnkn ..nnnnnn .rsnnnnm .oosnnns .oossnns .ooossss ..oossss ..nosssn ..nn..nn .mmm.mmm`.replace(/ /g,' '),0);
S('rat',`..nn.... .nmmn..n .nmmnnnn .nnnnnnn ..nnkwnn ..nnkknn ..nnnnnn ...nnnnm ..nnnnss .nnnnsss .nnnosss .nnnosss ..nnnsss ..nnn.nn .mmm....`,1);
S('ratb',`..nn.... .nnnn..n .nnnnnnn .nnnnnnn ..nnnnnn ..nnnnnn ..nnnnnn ...nnnnn ..nnnnnn .nnnnnnn .nnnnnnm .nnnnnnm ..nnnnnm ..nnn.nm .mmm...m`,1);
S('imp',`..P....P .pp..ppp .ppppppp ..ppyypp ..ppykpp ...ppppp ....pwkw ...ppppp ..pppppp .pp.pppp .p..ppp. ...pp.p. ..pp..pp`,1);
S('snake1',`....gg..gg.... ...gwwggwwg... ...gwkggkwg... ...gggggggg... ....gGggGg.... .....grrg..... .....gr.gg.... ....ggg..gg... ...gGg....gg.. ...gGgggggGg.. ....gGGGGGg... .....ggggg....`);
S('bot1',`.....eee ....eooo ....eoyy ....eoyy ....eooo .....eee ..eeEeee .e.eeEee .e..eeee .o..eEee ....eeee ....e..e ....e... ...ee...`,1);
S('bot2',`.....eee ....eooo ....eoyy ....eoyy ....eooo .....eee ..eeEeee .e.eeEee .o..eeee ....eEee ....eeee ....eee. ....ee.. ....ee..`,1);
S('cogg',`..y..... ..yy.yyy .yyyyyyy ..yYYYYy .yYkkYYY yyYkrYYY yyYYYYYY .yYYYYYk ..YYYYkk yyYYkkYY yyyYkYYY ..yyyyyy .yyy.yyy .y....yy`,1);
S('birdA',`....rr.......... ...rrkr......... ..oorryy........ .ooo.yyy........ ......yyy....... ...yyyyyyyy...yy ..YYYYyyyyyyyyy. .YY.YYYyyyyyyy.. YY...YYYyyyyy... Y.....YYyyy..... ......Y..o...... ........oo......`);
S('birdB',`.YY.rr.......... YYYrrkr......... YYYorryy........ .YYYo.yy........ ..YYYYyyy....... ...YYYyyyyy...yy ....YYyyyyyyyyy. .....yyyyyyyyy.. .....yyyyyyyy... ......yyyyy..... .......o.o...... .......o.oo.....`);
S('rider',`..www... .wwwww.. .wkkww.. ..ssl... .bbbb... .bbbssll lbbb.... .bb.....`);
S('egg',`..www.. .wwwww. wwwwwww wwwwwwl wwwwwwl .wwwll. ..lll..`);
S('hen1',`.......l ......ll l....lkl ll...llo .lllllll ..llclll ...lllll .....lll ......o. .....oo.`,1);
S('hen2',`.......l ......ll .....lkl .....llo ..llllll .lllclll .ll.llll .l...lll ......o. .....oo.`,1);
S('hendn',`l......l ll..kllk lll.llll .llllooo ..llllll ...lclcl ....llll .....ll. `,1);
// ---- creatures from the side ----
S('boar1',`................ .....NN.N....... ...NNNNNNNN..... ..NnnnnnnnNNN... .NnnnnnnnnnknN.. .nnnnnnnnnnnnnn. .nnnnnnnnnnnnmmm N.nnnnnnnnnnwmm. ..nnnnnnnnnnw... ..nn.nn..nn.nn.. ..n...n..n...n.. ..k...k..k...k..`);
S('boar2',`................ .....NN.N....... ...NNNNNNNN..... ..NnnnnnnnNNN... .NnnnnnnnnnknN.. .nnnnnnnnnnnnnn. .nnnnnnnnnnnnmmm N.nnnnnnnnnnwmm. ..nnnnnnnnnnw... ...nnn....nnn... ....nn.....nn... ....kk.....kk...`);
S('toad',`...ww..... ..gwkg.... .gggggggg. gggggGggGg ggGgggggggg gggggggGgg .GgggggggG gg.gg..gg.`);
S('lynx1',`..o........o.o.. .o.........ooo.. .o..oooooooowko. .oooOooOooooooom ..ooooooooooooo. ..oOooooOooo.... ..oo.oo..oo.oo.. .oo...o.oo...o.. .o....o.o.....o.`);
S('lynx2',`.o.........o.o.. ..o........ooo.. ..o.oooooooowko. ..ooOooOooooooom ..ooooooooooooo. ...oOoooOooo.... ....ooo..ooo.... ....oo....oo.... ....o.o...o.o...`);
S('eelhead',`..cccc.. .cccccc. cwwccwwc cwkcckwc cccccccc ccCCCCcc .cCyyCc. ..cccc..`);
S('eelseg',`..CCCC.. .CccccC. CcccyccC CccyyycC CcccyccC CccccccC .CccccC. ..CCCC..`);
S('shroom',`..mmmm.. .mwmmmm. mmmmmwmm mwmmmmmm mmmmwmmm ..ssss.. ..ssSs.. ..ssSs..`);
S('shroom3',`..mmmm.. .mwmmm.. mmmmm... mwmm.... mmmmw... ..ssss.. ..ssSs.. ..ssSs..`);
S('shroom2',`........ ........ ........ mwm..... mmmmw... ..ssss.. ..ssSs.. ..ssSs..`);
S('shroom1',`........ ........ ........ ........ ........ ..s.s... ..ssSs.. ..ssSs..`);
S('spider',`r..r.....r..r r..rr...rr..r .r..rrrrr..r. ..rrrwrwrrr.. ....rrrrr.... ..rrrrrrrrr.. .r..rrrrr..r. r..r.....r..r r..r.....r..r`);
S('imp2',`......r. ....rrr. ....rrrr r..rrywr rr.rrrrr .rrrrrkk ..rrrrrr ...rrrrr ....rrrr ....r..r ...rr..r`,1);
S('drake1',`.........gg..... .......ggggg.... ......ggwkggg... ......ggggggggo. G.....gggggwwoo. GG...ggggg...... .GG.gggggg...... ..GGggyygg...... ...gggyygg...... ...ggyyygg...... ....ggggg....... ....gg.gg....... ....gg..gg...... ...ooo.ooo......`);
S('drake2',`.........gg..... .......ggggg.... ......ggwkggg... ......ggggggggo. ......gggggwwoo. G....ggggg...... GG..gggggg...... .GGgggyygg...... ..GgggyyggG..... ...ggyyygg...... ....ggggg....... .....gggg....... .....ggg........ .....oooo.......`);
S('puff1',`......nnnnn..... ..N.nnnnnnnn.... .NNnnnnnnnnnn... NNNnnnnnnnnnnn.. NNnnnnnnnkknnnn. NNnnnnnnnkwnnnn. .Nnnnnnnnnnnnnmm NNnnnnnnnnnnnnmm .Nnnnnnnnnnsswn. ..nnnnnnnnsssw.. ..nnnnnnnnnnn... ...ss.nn..ss.... ..sss....sss....`);
// ---- seen from above ----
S('wyrmtop',`.......o .......o ......oy ......oo ......ok .......o r......o rr....oo rrr..ooy rorrrooy roorrroy .rooorry ..rooooy ...r.rro ......ro .......o .......o .......r .......r`,1);
S('raven1',`k..EEE.. EE.EEEE. .EEEEEE. `.replace(/k/g,'E')+`...EEEEE .....EkE ......EE .......o`,1);
S('foe1',`.......e e.....ee ee...eee eee..eeE .eeeeeeE ..eeEeeE ....eeee .....rer ......ee ......yy .......y`,1);
S('foe2',`........ p......p pp....pp ppp..ppP .pppppPP ..ppPppP ....pppp ......pp .....pwp ......pp .......y`,1);
S('bigfoe',`............eeee e..........eeEEE ee........eeEEEE eee......eeeEyyE eeee....eeeeEyyE eeeeeeeeeeeeEEEE .eeeeEeeeeeeeEEE ..eeeEEeeEeeeeEE ...eeeeeeEEeeeee .....eeeeeeeerre ........eeeeeree ..........eeeeee ...........eeEee ............eeee .............yyy ..............yy`,1);
S('boat',`.......E .....EEE ....EeeE ....Eeww nnnnnnnnnnn nNNNNNNNNNn .nnnnnnnnn. ..nnnnnnn..`,0);
S('boatS',`..........w..... ..........ww.... ..........www... ....nn....w..... nnnnnnnnnnnnnnnn nNNyNNyNNyNNyNNn .nnnnnnnnnnnnnn. ..nnnnnnnnnnnn..`);
S('fuel',`rrrrrrrrrr rwwwwwwwwr rwyyyyyywr rwyrrrrywr rwyryyyywr rwyrrryywr rwyryyyywr rwyyyyyywr rwwwwwwwwr rrrrrrrrrr rrrrrrrrrr`);
S('rocket',`...ww... ..wrrw.. ..wrrw.. ..wwww.. ..weew.. ..weew.. ..weew.. .wweeww. wwweewww ww.oo.ww ...yy... ...o....`);
S('hut',`.......rr....... .....rrrrrr..... ...rrrRRRRrrr... ..rrRRRRRRRRrr.. .rrRRRRRRRRRRrr. ...tttttttttt... ...tyytnntyyt... ...tyytnntyyt... ...ttttnntttt...`);
S('pilgrim',`..tt.. .tttt. .tsst. ..ss.. .tttt. tttttt .tttt. .t..t.`);
S('angel1',`.......yyy...... ................ w......nss...... ww.....sssy..... www...wwww...... .wwwwwwwwwssslll ..wwwwwwww...... ...wwwwwwww..... ....wwwwwwww.... ......wwwwwww... ..........www...`);
S('angel2',`.......yyy...... ................ .......nss...... .......sssy..... ......wwww...... ...wwwwwwwssslll .wwwwwwwww...... wwwwwwwwwww..... www.wwwwwwww.... ww....wwwwwww... w.........www...`);
S('snatch1',`...ppp..... ..ppppp.... .ppwpwpp... pppkpkppp.. p.ppppp.p.. p.ppkpp.p.. ..ppppp.... ..p.p.p.... .p..p..p...`);
S('snatch2',`...rrr..... ..rrrrr.... .rrwrwrr... rrrkrkrrr.. rrrrrrrrr.. ..rrkrr.... ..rrrrr.... .r..r..r... ...........`);
// ---- food, coins, bits ----
S('ember',`.oo. oyyo oyyo .oo.`);
S('gold',`....yy.... ..yyyyyy.. .yyywyyyy. yyyyyyyyyY yYyyyyyyYY .YYYYYYYY.`);
S('coin',`..yyyy.. .yYYYYy. yYywwyYy yYywyyYy yYyyyyYy yYyyyyYy .yYYYYy. ..yyyy..`);
S('pepper',`..kk.. .wwww. .wwww. .weew. .weew. .wwww.`);
S('apple',`.....n.. ....n.g. ..rrrrr. .rrwrrrr .rrrrrrr .rrrrrrR ..rrrRR. ...R.R..`);
S('plum',`....g... ...g.... ..pppp.. .ppwppp. .pppppp. .ppppPp. ..pPPP.. ........`);
S('pear',`....n... ....gg.. ...gg... ..gwgg.. ..gggg.. .gggggg. .ggggGg. ..gGGg..`);
S('bun',`........ ..nnnn.. .noooon. nowoowon noooooon nttttttn .nnnnnn. ........`);
S('mug',`.wwwwww... wwwwwwww.. .oyyyyo... .oyyyyoee. .oyyyyo.e. .oyyyyo.e. .oyyyyoee. .oyyyyo... .oooooo...`);
S('mugE',`.eeeeee... .e....e... .e....e... .e....eee. .e....e.e. .e....e.e. .e....eee. .e....e... .eeeeee...`);
S('bomb',`.......yo. ......n... ....nn.... ..kEEEk... .kEeEEEk.. kEeEEEEEk. kEEEEEEEk. kEEEEEEEk. .kEEEEEk.. ..kkkkk...`.replace(/k/g,'E').replace(/E/g,'E'));
S('key',`.yyy...... y...y..... y...yyyyyy y...y..y.y .yyy...y.y`);
S('turtle',`..gggggg.... .gGgGgGgg.gg ggGgGgGggggw gGgGgGgGgggg gGgGgGgGgggg ggGgGgGggggw .gGgGgGgg.gg ..gggggg....`);
S('cart1',`..nnnnnnnnnnnn.. nnNnnNnnNnnNnnnn nttttttttttttnee ntyttyttyttytnee ntyttyttyttytnee nttttttttttttnee nnNnnNnnNnnNnnnn ..nnnnnnnnnnnn..`);
S('ox1',`....eeeeee...... ..eeeeeeeeeeew.. .eeleeeleeeeeew. eeeeeeeeeeeeeees eeeeeeeeeeeeeees .eeleeeleeeeeew. ..eeeeeeeeeeew.. ....eeeeee......`);
S('hopup',`g......g gg....gg .gg.wggw ..ggwggw ..gggggg ..gggggg .ggGggGg gg.gggg. g......g`.replace(/ /g,' '),0);
S('bullA',`.w.......... ww.......... www......rrr .www..rrrrrr ..wwrrrrrrrr ...rrrrrrrrr ....rrRRRrrr ....rkkRrrrr ....rwyrrrrr .....rrrrrrr .....rrrrrnn ......rrnnnn ......rnkkny ......rnnnny .......nnnyy ........nnn.`,1);
S('coachR',`........eeeeeeee ......eeeeeeeeee .....rrrrrrrrrrr ....rrrrrrrrrrrr ....rrBBBBBBBBBr ....rrBccccccBBr ....rrBcccccBBBr ....rrBBBBBBBBBr y...rrrrrrrrrrrr yy..RRRRRRRRRRRR yo..rrrrrryyyyyy .nn.rrrrrryrrrrr knnkrrrrrryyyyyy knnkRRRRRRRRRRRR knnk.EEEEEEEEEEE knnk....E....... knnk.....E...... .kk.............`,1);
S('tree',`.......G ......GG ......Gg .....GGg ....GGgg .....Ggg ....GGgg ...GGggg ..GGgggg ....Gggg ...GGggg ..GGgggg .GGggggg GGgggggg .......n .......n .......n`,1);
S('wightpop',`....gggg ..gggggg .ggggggg .gGGgggg gGkkGggg gGkwGggg gGGGGggG gggggggg ggkwkwkw .gkkkkkk .ggwkwkw ..gggggg ..GggGGg .GGGGGGG GGGGGGGG GGGGGGGG`,1);
S('wightbop',`........ ........ ..gggggg .ggggggg ggkggkgg gggkkggg ggkggkgg gggggggg ggkkkkkk ggkrrrrr .gggrrrr ..gggggg .GGGGGGG GGGGGGGG GGGGGGGG GGGGGGGG`,1);
S('queen',`..y..y.y ..yy.yyy ..yryyyr ..yyyyyy ..ssssss .nsskwss .nssssss nnssssmm nn.sssss n.ppyppp .ppppppp .ppppppp ..pppppp .PpppppP PPPPPPPP PPPPPPPP`,1);
