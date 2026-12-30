// Which piece of ground is under the game: one area of Peaceful Valley. Everything that has to know where things are asks here.
import {load} from './valley.js?v=26';
import {relay} from './terrain.js?v=26';
import {STANDS} from './valley.js?v=26';
export * from './util.js?v=26';
export {DRIVE,DRIVES,DRIVEKEY,EXITS,peek} from './valley.js?v=26';
// what you stand on is the hills with the banks, ruts and puddles cut in
export {ground as height,waterStrip} from './terrain.js?v=26';
export const LAND='valley';
export {LINE,HALF,SPURS,inPines,cover,creekD,roadD,CREEKLINES,roadMap,STANDS,COVERS,WILD,PINEBOX,PINEROW,hardwood,park,GATES,BRIDGEAT,NOFORD,LABELS,GLROAD,GLLANES,RADIOS,POLES,TITLE,DRAWS,PENS,CLUB,HOLES,posted,pineSize,ATLINE} from './valley.js?v=26';
// put another area under the game. The woods and the race are told by whoever asked for it
export const moveTo=async id=>{await load(id);relay()};
export const standOf=id=>STANDS.find(s=>s.id===id);
