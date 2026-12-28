// Worcester data written by hand: downtown fronts and wall styles. Numbers are building ids in the survey file.
'use strict';
window.WFR = {}; window.WRF = {}; window.WSTYLE = {}; window.WLAMPS = [];

// The airport on the hill, measured from the state's aerial photo: runway 15/33, and as much of 11/29 as the survey covers. w is half the width.
window.WAIR = { run: [{ a: [-6790, -481.8], b: [-5164.5, -372.5], w: 23.4, n: ['11', '29'], ends: [1] }, { a: [-6287, -1125], b: [-5269.5, -2], w: 15.4, n: ['15', '33'], ends: [0, 1] }],
  taxi: [[-6107, -1121, -5798, -773, -5511, -463], [-5794, -728, -6284, -486]],
  spots: [{ k: 'plane', x: -5887, z: -1092, h: 0, c: '#b3231d', n: 'Airport' }, { k: 'plane', x: -5887, z: -1046, h: 0, c: '#1d5c8f' }, { k: 'heli', x: -5765, z: -978, h: -2.2, c: '#d9641c' }, { k: 'heli', x: 3288, z: -1663, h: .4, c: '#c22a24', n: 'Hospital helipad', pad: 1 }, { k: 'heli', x: 258, z: -74, h: 3.1, c: '#1c4f9c', n: 'Arena helipad', pad: 1 }] };
