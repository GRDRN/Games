// What you ride: the dog truck, a four-wheeler, a side by side or a dirt bike. How each one drives, and the shape it is drawn with.
// Every machine sits on the ground midway between its axles: x forward, y up, z to the right, in metres.
import {truckParts} from './props.js?v=26';
import {offroadParts} from './offroad.js?v=26';
// top speeds by ground, metres a second. ford: can wade a creek. hit: circles down the length that trees push on
export const RIGS={
 truck:{name:'Truck',slip:1.15,lead:'the truck',wb:3.34,ax:[1.72,-1.62],tr:.82,wheel:.4,half:[3.15,1.4],hit:[1,[1.75,0,-1.75]],nose:2.3,gas:7.8,lat:[9.8,7.6],lock:.74,rock:1,turn:4.2,top:{bridge:20,road:28,lane:22,field:18,cut:9,woods:8.5,swamp:5,pond:4.5},ford:0,hill:0,cam:[8.2,3.3,9.4,3.9,.95],pitch:1,puff:2},
 sxs:{name:'Side by side',slip:1.5,lead:'the side by side',wb:2.1,ax:[1.05,-1.05],tr:.675,wheel:.335,half:[2,1.25],hit:[.74,[.95,0,-.95]],nose:1.5,gas:8.6,lat:[9.4,8.4],lock:.72,rock:1.25,turn:5,top:{bridge:17,road:22.5,lane:20,field:18,cut:14.5,woods:12.5,swamp:7.5,pond:5},ford:4.6,hill:.45,eye:[-.2,1.45,-.35,.1,.03],cam:[6.6,2.7,7.6,3.2,1],pitch:1.32,puff:1.4},
 atv:{name:'Four-wheeler',slip:1.8,lead:'the four-wheeler',wb:1.28,ax:[.64,-.64],tr:.475,wheel:.318,half:[1.5,1],hit:[.55,[.58,-.52]],nose:1.05,gas:9.2,lat:[9,8.6],lock:.72,rock:1.5,turn:6,top:{bridge:16,road:20.5,lane:19,field:18,cut:15.5,woods:13.5,swamp:8,pond:5},ford:4.2,hill:.5,eye:[-.12,1.62,0,.2,.3],cam:[5.3,2.3,6.2,2.7,.95],pitch:1.55,puff:.9},
 // two: rides on two wheels, so it leans into a turn, and over a sharp rise it leaves the ground
 dirt:{name:'Dirt bike',slip:2,lead:'the dirt bike',wb:1.48,ax:[.74,-.74],tr:.12,wheel:.34,half:[1.5,.85],hit:[.42,[.62,-.5]],nose:1.1,gas:10.5,lat:[10.2,9.6],lock:.7,rock:1.5,turn:7,top:{bridge:17,road:24,lane:22,field:20,cut:17,woods:15,swamp:7,pond:4.5},ford:3.8,hill:.45,eye:[.02,1.64,0,.2,.3],cam:[4.9,2.1,5.9,2.6,.95],pitch:1.85,puff:.8,two:1}};
// everything you straddle, with no door to slam
export const OPEN={atv:1,dirt:1};
export const rigParts=k=>k==='truck'?truckParts():offroadParts(k);
