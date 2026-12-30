// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/parts.json":"/Games-files/m/876921291a.json.gz","a/r_line.json":"/Games-files/m/add504b87c.json.gz","a/r_lobby.json":"/Games-files/m/72c2f6434b.json.gz","a/r_packing.json":"/Games-files/m/72189f95d2.json.gz","a/r_power.json":"/Games-files/m/25ad7b7d5e.json.gz","a/r_sorting.json":"/Games-files/m/d617d68f2c.json.gz","a/r_vents.json":"/Games-files/m/3580bc3823.json.gz","a/r_ware.json":"/Games-files/m/b671adc8fa.json.gz"};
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
