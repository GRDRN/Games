// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"assets/atv-m.json":"/Games-files/m/8df15695b3.json.gz","assets/atv.json":"/Games-files/m/59dce0e567.json.gz","assets/bigfoot.json":"/Games-files/m/369575a2c4.json.gz","assets/bike-m.json":"/Games-files/m/673f3a7c67.json.gz","assets/bike.json":"/Games-files/m/b8f31b588d.json.gz","assets/deer-mesh.json":"/Games-files/m/2fba0b0e57.json.gz","assets/earline.json":"/Games-files/m/b7f6503598.json.gz","assets/elk-mesh.json":"/Games-files/m/63e006452f.json.gz","assets/hog-mesh.json":"/Games-files/m/00ad952dfa.json.gz","assets/hound.json":"/Games-files/m/91f13cb56e.json.gz","assets/junior.json":"/Games-files/m/a2efc5723e.json.gz","assets/pickup-far.json":"/Games-files/m/2ff56b282f.json.gz","assets/pickup-hd-phone.json":"/Games-files/m/93c4073910.json.gz","assets/pickup-hd.json":"/Games-files/m/9531689e02.json.gz","assets/pickup.json":"/Games-files/m/9f7f91bf7a.json.gz","assets/pv-pen.json":"/Games-files/m/2af28f4ce7.json.gz","assets/rider-atv.json":"/Games-files/m/af32ba4550.json.gz","assets/rider-dirt.json":"/Games-files/m/346f7ce729.json.gz","assets/rider-sxs.json":"/Games-files/m/e6f146e06f.json.gz","assets/royce.json":"/Games-files/m/9b91c9f612.json.gz","assets/seat-m.json":"/Games-files/m/d94697b426.json.gz","assets/seat.json":"/Games-files/m/bb6e24c079.json.gz","assets/turkey-mesh.json":"/Games-files/m/4eafc4e094.json.gz","assets/utv-m.json":"/Games-files/m/8f226ed500.json.gz","assets/utv.json":"/Games-files/m/306ff980b6.json.gz","assets/wade.json":"/Games-files/m/b4a0156e9c.json.gz"};
const real=window.fetch.bind(window),here=new URL('.',document.currentScript.src).href;
const old=()=>window.gunzipOld?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL('../gunzip-old.js',here);s.onload=()=>ok();s.onerror=()=>no(new Error('gunzip-old.js'));document.head.append(s);});
window.fetch=async(q,o)=>{
  let u;try{u=new URL(typeof q==='string'||q instanceof URL?q:q.url,document.baseURI);}catch(e){return real(q,o);}
  const k=u.origin+u.pathname,p=k.startsWith(here)&&P[k.slice(here.length)];
  if(!p)return real(q,o);
  const r=await real(new URL(p,here),o);if(!r.ok)return r;
  const h={headers:{'content-type':'application/json'}};
  if(typeof DecompressionStream==='function'&&r.body)return new Response(r.body.pipeThrough(new DecompressionStream('gzip')),h);
  const b=new Uint8Array(await r.arrayBuffer());await old();return new Response(window.gunzipOld(b),h);
};})();
