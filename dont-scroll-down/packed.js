// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/hand.json":"/Games-files/m/b319147593.json.gz","a/home1.json":"/Games-files/m/99472f19b5.json.gz","a/home2.json":"/Games-files/m/e9eb9067fe.json.gz","a/listen.json":"/Games-files/m/f0fcd9eebf.json.gz","a/night.json":"/Games-files/m/63dc4b9c9d.json.gz","a/room.json":"/Games-files/m/2bf39ba03d.json.gz","a/tree.json":"/Games-files/m/7c6b9040ae.json.gz","a/truck.json":"/Games-files/m/3941fa0ee1.json.gz","a/wind.json":"/Games-files/m/34d06bf9d0.json.gz","a/wood.json":"/Games-files/m/a00cf1b977.json.gz"};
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
