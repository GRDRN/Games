// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/caller.json":"/Games-files/m/67c523476f.json.gz","a/glade.json":"/Games-files/m/0512c9da9c.json.gz","a/harrow.json":"/Games-files/m/b305d39620.json.gz","a/long.json":"/Games-files/m/f89e8a2d80.json.gz","a/odell.json":"/Games-files/m/25cfa90806.json.gz","a/stilt.json":"/Games-files/m/f02e37063a.json.gz","a/tess.json":"/Games-files/m/8dc6e40f40.json.gz","a/truck.json":"/Games-files/m/7395b10860.json.gz"};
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
