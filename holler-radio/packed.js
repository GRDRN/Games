// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/ferry.json":"/Games-files/m/2317ff5cbf.json.gz","a/flat.json":"/Games-files/m/b8af91c538.json.gz","a/fxbank.json":"/Games-files/m/35b701d41e.json.gz","a/fxbank_long.json":"/Games-files/m/34995e3348.json.gz","a/loose.json":"/Games-files/m/724441d650.json.gz","a/truck.json":"/Games-files/m/bdeec1a823.json.gz","a/vb_a.json":"/Games-files/m/68d9bc448a.json.gz","a/vb_d.json":"/Games-files/m/ca991570e2.json.gz","a/vb_e.json":"/Games-files/m/22e41c47f1.json.gz","a/vb_f.json":"/Games-files/m/eee28fdab6.json.gz","a/vb_o.json":"/Games-files/m/3c6d95436f.json.gz","a/vb_r.json":"/Games-files/m/89572e5db5.json.gz","a/vb_t.json":"/Games-files/m/cfaee378f2.json.gz"};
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
