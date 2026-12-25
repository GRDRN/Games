// STAND-IN until the shared elk model lands
import {Deer} from './deer.js?v=4';
import {rnd} from './block.js?v=4';
export async function loadElk(){}
export function growElk(b){const R=rnd(b.seed),q=Math.min(1,.2+b.age*.11)*(.8+.25*b.gene),pts=b.age<=1?1:b.age===2?4:b.age===3?5:6,side=()=>{const j=()=>.94+R()*.12;return{beam:(16+34*q)*j(),t:[10,11,12,15,9].slice(0,Math.max(1,pts-1)).map(v=>v*(.4+.7*q)*j()),c:[8,6.5,6.2,5.8].map(v=>v*(.6+.45*q)*j())}};return{spread:14+26*q,l:side(),r:side(),ab:[]}}
export class Elk extends Deer{constructor(r){super({...r,weight:r.sex==='buck'?195:165,ant:r.ant});this.rec=r;this.scale*=1.45;this.body.scale.setScalar(this.scale)}}
