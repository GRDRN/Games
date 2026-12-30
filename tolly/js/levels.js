// Stages, written as a walk from left to right. g = ground, gap = a hole, r = a pitched roof, w = still water with the ferry.
// Items sit at x (from the start of that piece) and an optional height above its ground.
// Heights are kept inside what one jump can do: up 2, or 3 with a planted card; gaps up to 4.
export const MAT={soil:0,stone:1,brick:2,roof:3,wood:4,iron:5};
const N=0,ONE=2;
export function build(def){
  const H=26,cols=[],items=[],decor=[];let x=0;
  const col=()=>{const c={s:new Uint8Array(H),m:new Uint8Array(H)};cols.push(c);return c};
  const top={};
  for(const p of def.path){
    const [k,w]=p,x0=x;let h=p[2]??0;const o=p[3]||{};const m=MAT[o.m||def.mat];
    for(let i=0;i<w;i++){const c=col();let t=h;
      if(k==='g'){for(let y=0;y<h;y++){c.s[y]=1;c.m[y]=m}}
      else if(k==='r'){const pk=o.pk,f=i<pk?i:i>=w-pk?w-1-i:pk;for(let y=0;y<h+f;y++){c.s[y]=1;c.m[y]=y<h-1?MAT.brick:MAT.roof}
        if(i<pk){c.s[h+f]=3;c.m[h+f]=MAT.roof}else if(i>=w-pk){c.s[h+f]=4;c.m[h+f]=MAT.roof}}
      if(o.roof){for(let y=h+o.roof;y<H;y++){c.s[y]=1;c.m[y]=m}}
      x++}
    top[x0]=h;
    if(k==='w')items.push({t:'water',x:x0,w,y:h});
    if(k==='gap'&&o.fill)items.push({t:o.fill,x:x0,w,y:h});
    for(const it of p[4]||[]){ // 'kind x [h] [arg]'
      const q=it.split(' '),t=q[0],ix=x0+(+q[1]),iy=h+(q[2]!==undefined?+q[2]:0),a=q.slice(3).join(' ');
      if(t==='pl'){const [n,mm]=(q[3]||'3').split(',');for(let i=0;i<+n;i++)items.push({t:'_tile',x:ix+i,y:iy-1,s:ONE,m:MAT[mm||'wood']})}
      else if(t==='bl'){const [n,hh,mm]=(q[3]||'1,1').split(',');for(let i=0;i<+n;i++)for(let j=0;j<+hh;j++)items.push({t:'_tile',x:ix+i,y:iy+j,s:1,m:mm?MAT[mm]:m})}
      else if(t==='emb'){const [n,arc]=(q[3]||'3').split(',');for(let i=0;i<+n;i++){const u=(+n>1)?i/(+n-1)*2-1:0;items.push({t:'ember',x:ix+i+.5,y:iy+.6+(+arc||0)*(1-u*u)})}}
      else if(t[0]==='p'&&t[1]==='_')decor.push({n:t,x:ix+.5,y:iy,s:+(q[3]||1),z:+(q[4]||0),f:q[5]==='f'});
      else items.push({t,x:ix+.5,y:iy,a});
    }
  }
  const W=cols.length,S=new Uint8Array(W*H),M=new Uint8Array(W*H);
  cols.forEach((c,i)=>{for(let y=0;y<H;y++){S[i+y*W]=c.s[y];M[i+y*W]=c.m[y]}});
  const ents=[];for(const i of items){if(i.t==='_tile'){const q=i.x+i.y*W;if(!S[q]||i.s===1){S[q]=i.s;M[q]=i.m}}else ents.push(i)}
  return {W,H,S,M,ents,decor,def};
}
// Lines are Quill's, from scripts/story-notes/cobb-platformer.md
export const LINES={
 jump:['q','Up you go! Mind the gap, it minds nobody.','jump'],throw:['q','Throw your head at it, dear. It comes back.','throw'],lamps:['q',"Light every lamp you pass. I'll count."],
 plant:['x','Beat it, take its card, plant it in soft ground.','plant'],grown:['x','See? Everything wants to be something else.'],secret:['x',"Something's growing behind the big crooked stone."],
 woof:['g','Woof.'],dig:['g','Woof! Woof!'],ferry:['y',"Don't be afraid. It's only my face."],ride:['y',"Step on. I've never once been in a hurry."],evening:['m','Good evening, Sexton.'],bell:['q','Ring that bell, dear. They only want waking.','throw'],
};
export const STAGES=[
{id:'yard',name:'Churchyard',card:"Home. It's usually quieter.",taunt:'One left? Who left one?',mat:'soil',rib:'grass',bg:[1,1],
 amb:[.30,.40,.52],moon:[.34,.44,.58],fog:[.30,.42,.50],boss:'wight',bossName:'The Barrow Wight',back:'The gate lamps are lit',
 path:[
 ['g',5,9,{}],
 ['g',15,5,{},['sign 7 0 jump','p_grave 4 0 .8 -1','p_cross 11 0 .85 -1','lamp 13 0','emb 8 0 3']],
 ['g',4,6,{},['emb 0 1 3,.5']],
 ['g',9,4,{},['p_men2 2 0 .9 -1','p_grave 6 0 .75 -1','emb 3 0 3']],
 ['gap',3,0,{},['emb 0 5 3,1']],
 ['g',13,4,{},['lamp 2 0','sign 4 0 throw','nail 10 0','p_cross 8 0 .7 -1 f']],
 ['g',6,6,{},['emb 1 0 4','p_grave 4 0 .7 -1']],
 ['g',12,4,{},['nail 4 0','nail 9 0','p_menhir 6 0 .9 -1','pl 3 3 5','emb 3 3 5']],
 ['g',7,4,{},['sign 1 0 plant','nail 3 0','soil 5 0','p_tower 1 0 1 -2']],
 ['g',10,10,{m:'stone'},['lamp 2 0','emb 4 0 4','cp 7 0','sign 9 0 grown']],
 ['g',4,8,{m:'stone'}],
 ['g',11,5,{},['wight 4 0','p_grave 2 0 .8 -1','p_cross 7 0 .8 -1','emb 6 0 3','key 0 0']],
 ['gap',4,0,{},['emb 0 6 4,1']],
 ['g',9,5,{},['wight 5 0','lamp 1 0','p_men3 7 0 1 -1']],
 ['g',3,7,{m:'stone'}],
 ['g',12,4,{},['nail 3 0','nail 7 0','pl 2 2 3','pl 6 4 3','key 7 5','emb 2 2 3','p_shroom 10 0 .6 -1','p_grave 4 0 .8 -1 f']],
 ['g',7,4,{},['lamp 1 0','sign 4 0 ferry','cp 2 0']],
 ['w',17,3,{},['emb 3 3 4','emb 10 3 4']],
 ['g',9,4,{},['wight 5 0','lamp 1 0','p_cross 7 0 .9 -1']],
 ['g',5,6,{m:'stone'},['emb 1 0 3']],
 ['g',9,4,{},['nail 3 0','soil 7 0','sign 1 0 secret','p_cairn 5 0 1.1 -1']],
 ['g',8,10,{m:'stone'},['lamp 1 0','key 6 0','emb 3 0 3','p_men2 6 0 .7 -1']],
 ['g',10,6,{},['wight 3 0','nail 7 0','p_grave 5 0 .7 -1']],
 ['gap',3,0,{}],
 ['g',8,5,{},['cp 3 0','lamp 5 0','candle 6 0']],
 ['g',20,4,{},['boss 10 0','p_grave 2 0 .9 -1','p_cross 17 0 1 -1','p_tower 9 0 1.25 -2']],
 ['g',4,12,{m:'stone'}]]},
{id:'roofs',name:'Burning Rooftops',card:'The runaway fires went up. So must you.',taunt:'Put that out. Somebody will get hurt.',mat:'brick',rib:'roof',bg:[2,2],
 amb:[.42,.36,.50],moon:[.46,.38,.50],fog:[.50,.34,.36],boss:'bell',bossName:'The Bell-Throated Horror',back:'The bell is back',
 path:[
 ['g',3,14,{}],
 ['g',9,6,{},['lamp 5 0','sign 7 0 lamps','p_barn 3 0 .9 -2']],
 ['gap',2,0,{}],
 ['r',10,5,{pk:3},['emb 3 3 4','soot 5 3']],
 ['gap',3,0,{},['emb 0 6 3,1']],
 ['r',12,5,{pk:4},['soot 5 4','lamp 6 4']],
 ['gap',3,0,{}],
 ['g',8,6,{},['rat 3 0','rat 6 0','bl 4 0 1,1,brick']],
 ['g',4,8,{},['cp 1 0','emb 1 0 3']],
 ['gap',4,0,{},['pl 1 7 2','emb 1 7 2']],
 ['r',12,6,{pk:3},['bird 6 6','lamp 5 3','emb 4 3 4']],
 ['gap',3,0,{},['bird 1 9']],
 ['g',9,6,{},['rat 3 0','soil 6 0','sign 1 0 dig']],
 ['g',7,12,{},['lamp 1 0','emb 2 0 4','key 6 0']],
 ['gap',4,0,{},['emb 0 10 4,1']],
 ['r',10,6,{pk:3},['soot 4 3','soot 6 3']],
 ['gap',4,0,{},['pl 1 6 2']],
 ['r',10,7,{pk:4},['bird 5 7','lamp 4 4']],
 ['gap',3,0,{}],
 ['g',10,7,{},['cp 1 0','rat 4 0','rat 7 0','candle 9 0','pl 4 3 3','key 5 3']],
 ['gap',3,0,{},['bird 1 11']],
 ['g',5,7,{},['soot 2 0']],
 ['gap',3,0,{}],
 ['r',14,5,{pk:5},['soot 6 5','lamp 7 5','rat 5 5']],
 ['gap',4,0,{},['pl 1 6 2','emb 1 6 2']],
 ['g',8,6,{},['rat 2 0','soil 5 0']],
 ['g',8,12,{},['lamp 2 0','emb 3 0 3','key 7 3','pl 6 3 2']],
 ['g',4,9,{}],
 ['gap',3,0,{}],
 ['r',10,6,{pk:3},['soot 5 3','bird 4 7']],
 ['gap',3,0,{}],
 ['g',7,7,{},['cp 2 0','lamp 4 0','candle 5 0']],
 ['g',20,6,{},['boss 10 0','p_tower 10 0 1.4 -2']],
 ['g',4,15,{}]]},
{id:'parish',name:'Iron Parish',card:"Everything here is hungry, and you're made of tin.",taunt:"I'm not scared of you. I'm standing back here on purpose.",mat:'iron',rib:'iron',bg:[3,3],
 amb:[.34,.31,.36],moon:[.30,.34,.44],fog:[.30,.20,.16],boss:'bull',bossName:'The Furnace Bull',back:"The foundry's fire is home",
 path:[
 ['g',3,14,{m:'brick'}],
 ['g',11,5,{m:'brick'},['lamp 5 0','crucible 9 0']],
 ['gap',4,2,{fill:'molten'},['pl 1 3 2,iron','emb 1 3 2']],
 ['g',9,5,{},['rat 4 0','rat 7 0','lamp 1 0']],
 ['g',4,7,{}],
 ['gap',9,2,{fill:'molten'},['lift 2 5 h,5']],
 ['g',9,7,{},['cp 1 0','crucible 6 0']],
 ['g',12,5,{m:'brick'},['sign 1 0 bell','bellrope 4 4','monk 7 0','monk 10 0','lamp 2 0','gate 11 0']],
 ['g',6,5,{m:'brick'},['sign 3 0 evening','emb 1 0 4']],
 ['gap',3,2,{fill:'molten'}],
 ['g',10,5,{},['crusher 3 0','crusher 7 0','emb 1 0 7']],
 ['g',7,7,{},['lamp 1 0','rat 5 0']],
 ['gap',12,2,{fill:'molten'},['lift 1 6 v,3','lift 6 6 v,3,1','key 5 10','emb 5 8 3']],
 ['g',9,7,{},['cp 1 0','crucible 7 0','lamp 4 0']],
 ['g',8,5,{m:'brick'},['soil 5 0','rat 2 0']],
 ['g',9,11,{},['lamp 1 0','emb 3 0 4','bird 6 3','key 7 3','pl 6 2 2,iron']],
 ['gap',4,2,{fill:'molten'},['pl 1 8 2,iron']],
 ['g',10,8,{},['crusher 4 0','rat 7 0']],
 ['gap',10,2,{fill:'molten'},['lift 2 6 h,6','bird 5 9']],
 ['g',10,7,{},['cp 1 0','crucible 5 0','crucible 8 0','lamp 3 0']],
 ['g',7,5,{m:'brick'},['soil 4 0','rat 5 0']],
 ['g',7,11,{},['key 5 0','lamp 2 0','emb 3 0 2']],
 ['g',4,8,{}],
 ['g',8,6,{m:'brick'},['cp 3 0','candle 5 0','lamp 6 0']],
 ['g',22,5,{m:'brick'},['boss 11 0']],
 ['g',4,14,{m:'brick'}]]},
{id:'corn',name:'Cornfield',card:"Bring the light. He's waiting.",taunt:'Not one step closer with that face.',mat:'soil',rib:'corn',bg:[4,4],
 amb:[.46,.42,.44],moon:[.52,.44,.34],fog:[.60,.50,.38],boss:'king',bossName:'The Scarecrow King',back:'Everything else',
 path:[
 ['g',3,13,{}],
 ['g',14,5,{},['lamp 5 0','boar 11 0','emb 7 0 3']],
 ['g',5,7,{},['crow 3 4']],
 ['gap',3,0,{},['emb 0 7 3,1']],
 ['g',14,5,{},['crow 5 4','nail 7 0','nail 10 0','lamp 2 0','pl 5 3 4']],
 ['g',7,4,{},['boar 5 0']],
 ['g',6,6,{},['cp 2 0','sign 4 0 ride']],
 ['w',18,4,{},['crow 5 5','crow 12 5','emb 4 3 4','emb 11 3 4']],
 ['g',12,5,{},['lamp 1 0','boar 8 0','key 11 3','pl 8 3 4']],
 ['g',7,5,{},['soil 5 0','nail 2 0']],
 ['g',10,11,{},['lamp 2 0','crow 5 4','crow 8 4','emb 4 0 4']],
 ['g',4,8,{}],
 ['gap',4,0,{},['emb 0 8 4,1']],
 ['g',16,5,{},['cp 1 0','boar 7 0','wight 10 0','boar 14 0','pl 5 3 3','pl 9 5 3','key 10 6']],
 ['gap',4,0,{},['pl 1 5 2']],
 ['g',13,6,{},['nail 3 0','wight 6 0','nail 9 0','lamp 11 0','crow 6 5']],
 ['g',6,4,{},['soil 4 0','boar 3 0']],
 ['g',8,10,{},['key 1 3','pl 0 3 3','lamp 4 0','sign 6 0 woof']],
 ['g',12,7,{},['cp 1 0','wight 4 0','boar 9 0','crow 6 5']],
 ['gap',4,0,{},['crow 2 9']],
 ['g',10,6,{},['nail 3 0','nail 5 0','nail 7 0','lamp 8 0']],
 ['g',9,5,{},['cp 3 0','candle 5 0','lamp 7 0']],
 ['g',22,4,{},['boss 13 0']],
 ['g',4,13,{}]]},
];
