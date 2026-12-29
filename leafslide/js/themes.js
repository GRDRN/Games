// The look of each track: ground, plants, weather and light.
// Shader colours are linear r,g,b strings; the rest are ordinary hex colours.
export const THEMES = {
  maple: {
    grassA:'.105,.105,.032', grassB:'.235,.19,.075', grassC:'.10,.15,.025', mud:'.13,.085,.05', rockA:'.12,.115,.11', rockB:'.36,.335,.30', moss:'.17,.24,.03',
    dirtA:'.115,.068,.038', dirtB:'.23,.145,.085', dirtRut:'.07,.042,.025', dirtEdge:'.10,.10,.035', snowRoad:0, wet:1,
    waterA:'.035,.23,.25', waterB:'.16,.50,.47', tufts:['#7f7b48','#a39465','#667a35'], tuftAmount:1,
    birch:['#f0cf30','#c48f12','#efe25a'], round:[['#d3121c','#a30a16','#ff4a2a'],['#c20f1b','#e22a20','#7e0a14'],['#e2611a','#b83c12','#f6a02a'],['#cf4a16','#ee8424','#97300f']],
    bushes:[['#5fae1e','#a4d63a'],['#d8b41c','#f2df4a'],['#a5521a','#d9822b']], main:'birch', mainShare:.9, grove:.56, trees:1, bushAmount:1,
    litter:{birch:['#d9ab22','#b98a1c','#e6cf4a'],round:['#a8141a','#c9301c','#c85a1a']}, litterAmount:1,
    sky:['#b9c6c9','#eef0ea','#2e2a16'], skyGlow:1, env:.62, fog:'#a9cfcd', fogRange:[150,420], sun:'#ffe2b4', sunPower:3.5, sunDir:[-.52,.70,-.42], exposure:.80, sat:1.06, glow:.55, lamp:1, beam:.34,
    leaves:['#e8c21c','#d2331a','#e0761d','#f1dc4a'], kick:[0xe8c21c,0xd2331a,0xe0761d,0xc9a313], rain:'rain',
    dust:[.36,.25,.16], dustA:.34, clods:[0x3a2415,0x54361f], rut:[.055,.03,.017], mirror:['#6f8fa8','#f2f1ea','#1c1a0c'], signs:['SIDEWAYS','SEND IT','LEAFSLIDE'],
  },
  frost: {
    grassA:'.60,.66,.75', grassB:'.80,.83,.88', grassC:'.54,.62,.73', mud:'.46,.50,.57', rockA:'.09,.10,.12', rockB:'.30,.32,.36', moss:'.72,.77,.84',
    dirtA:'.50,.58,.68', dirtB:'.72,.78,.85', dirtRut:'.36,.44,.55', dirtEdge:'.76,.80,.86', snowRoad:1, wet:.75,
    waterA:'.02,.12,.18', waterB:'.42,.60,.68', tufts:['#b9a878','#d6c79a','#97906e'], tuftAmount:.16,
    pine:['#1f4a33','#2f6343','#173a2b'], round:[['#b3341f','#8e2016','#d0562a'],['#c98a2a','#a4621a','#e2b04a']],
    bushes:[['#2c5a3c','#4a7d55'],['#a8322a','#cc4a3a'],['#8b7a55','#b5a274']], main:'pine', mainShare:1, grove:9, trees:1.5, bushAmount:.5,
    litter:{pine:['#dfe6ee','#c9d4e0','#eef2f6'],round:['#b3341f','#c98a2a','#8e2016']}, litterAmount:.2,
    sky:['#a9bdd2','#f3f1ee','#2a3440'], skyGlow:.8, env:.60, fog:'#c3d5e3', fogRange:[120,360], sun:'#ffe9cf', sunPower:2.7, sunDir:[-.60,.58,-.40], exposure:.80, sat:1.08, glow:.45, lamp:1, beam:.30,
    leaves:['#ffffff','#e8eef6','#ffffff','#dfe8f2'], kick:[0xffffff,0xe8eef6,0xdfe8f2], rain:'snow',
    dust:[.88,.92,.97], dustA:.36, clods:[0xf2f6fa,0xd5dfea], rut:[.20,.27,.37], mirror:['#7596b8','#ffffff','#1a2830'], signs:['COLD FEET','SEND IT','LEAFSLIDE'],
  },
  lantern: {
    grassA:'.055,.10,.045', grassB:'.10,.15,.06', grassC:'.05,.12,.05', mud:'.10,.08,.065', rockA:'.10,.10,.12', rockB:'.30,.29,.32', moss:'.08,.16,.06',
    dirtA:'.17,.155,.145', dirtB:'.31,.285,.265', dirtRut:'.10,.09,.085', dirtEdge:'.07,.11,.05', snowRoad:0, wet:1.5,
    waterA:'.010,.045,.085', waterB:'.05,.16,.20', tufts:['#4f6f42','#6c8a50','#3f5f45'], tuftAmount:.8,
    pine:['#2b5a42','#3a7053','#214838'], round:[['#ffbdc0','#ff94a0','#ffe9d8'],['#ffd8d0','#ffb0b4','#fff4e0'],['#ff9aa6','#ffbcbe','#f8707f'],['#ffe6dc','#ffc4c4','#fff8e4']],
    bushes:[['#3f7a45','#69a352'],['#e06a9e','#f7b7d2'],['#2f6a52','#4f9470']], main:'pine', mainShare:.45, grove:.40, trees:.95, bushAmount:1,
    litter:{pine:['#ffb6bc','#f78fa0','#ffd0cc'],round:['#ffb6bc','#ffd6d0','#f78fa0']}, litterAmount:1.25,
    sky:['#1c2748','#46568c','#0b0f1c'], skyGlow:.14, env:1.15, fog:'#182444', fogRange:[110,380], sun:'#c3ceff', sunPower:2.2, sunDir:[-.45,.74,-.46], exposure:1.25, sat:1.12, glow:.95, lamp:1.5, beam:.85, lanterns:1,
    leaves:['#f7b7d2','#ffd3e4','#ea84b0','#ffe6f0'], kick:[0xf7b7d2,0xffd3e4,0xea84b0], rain:null,
    dust:[.50,.47,.45], dustA:.30, clods:[0x8a8078,0x6d655f], rut:[.075,.068,.064], mirror:['#26345f','#6b7db8','#080c18'], signs:['NIGHT SHIFT','SEND IT','LEAFSLIDE'],
  },
};
