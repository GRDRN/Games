// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"assets/atv-m.json":"../shared/8df15695b3.json.gz","assets/atv.json":"../shared/59dce0e567.json.gz","assets/bigfoot.json":"assets/bigfoot.json.gz?369575a2c4","assets/bike-m.json":"../shared/673f3a7c67.json.gz","assets/bike.json":"../shared/b8f31b588d.json.gz","assets/deer-mesh.json":"../shared/2fba0b0e57.json.gz","assets/earline.json":"assets/earline.json.gz?b7f6503598","assets/elk-mesh.json":"../shared/63e006452f.json.gz","assets/hog-mesh.json":"../shared/00ad952dfa.json.gz","assets/hound.json":"assets/hound.json.gz?91f13cb56e","assets/junior.json":"assets/junior.json.gz?a2efc5723e","assets/pickup-far.json":"assets/pickup-far.json.gz?2ff56b282f","assets/pickup-hd-phone.json":"assets/pickup-hd-phone.json.gz?93c4073910","assets/pickup-hd.json":"assets/pickup-hd.json.gz?9531689e02","assets/pickup.json":"../shared/9f7f91bf7a.json.gz","assets/pv-pen.json":"../shared/2af28f4ce7.json.gz","assets/rider-atv.json":"assets/rider-atv.json.gz?af32ba4550","assets/rider-dirt.json":"assets/rider-dirt.json.gz?346f7ce729","assets/rider-sxs.json":"../shared/e6f146e06f.json.gz","assets/royce.json":"assets/royce.json.gz?9b91c9f612","assets/seat-m.json":"../shared/d94697b426.json.gz","assets/seat.json":"../shared/bb6e24c079.json.gz","assets/turkey-mesh.json":"../shared/4eafc4e094.json.gz","assets/utv-m.json":"../shared/8f226ed500.json.gz","assets/utv.json":"../shared/306ff980b6.json.gz","assets/wade.json":"assets/wade.json.gz?b4a0156e9c"};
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
