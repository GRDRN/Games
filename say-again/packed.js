// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/caller.json":"a/caller.json.gz?67c523476f","a/glade.json":"../shared/0512c9da9c.json.gz","a/harrow.json":"a/harrow.json.gz?b305d39620","a/long.json":"a/long.json.gz?f89e8a2d80","a/odell.json":"a/odell.json.gz?25cfa90806","a/stilt.json":"a/stilt.json.gz?f02e37063a","a/tess.json":"a/tess.json.gz?8dc6e40f40","a/truck.json":"../shared/7395b10860.json.gz"};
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
