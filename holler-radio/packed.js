// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/ferry.json":"a/ferry.json.gz?2317ff5cbf","a/flat.json":"a/flat.json.gz?b8af91c538","a/fxbank.json":"a/fxbank.json.gz?35b701d41e","a/fxbank_long.json":"a/fxbank_long.json.gz?34995e3348","a/loose.json":"a/loose.json.gz?724441d650","a/truck.json":"a/truck.json.gz?bdeec1a823","a/vb_a.json":"a/vb_a.json.gz?68d9bc448a","a/vb_d.json":"a/vb_d.json.gz?ca991570e2","a/vb_e.json":"a/vb_e.json.gz?22e41c47f1","a/vb_f.json":"a/vb_f.json.gz?eee28fdab6","a/vb_o.json":"a/vb_o.json.gz?3c6d95436f","a/vb_r.json":"a/vb_r.json.gz?89572e5db5","a/vb_t.json":"a/vb_t.json.gz?cfaee378f2"};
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
