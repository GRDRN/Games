// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/hand.json":"../shared/b319147593.json.gz","a/home1.json":"a/home1.json.gz?99472f19b5","a/home2.json":"a/home2.json.gz?e9eb9067fe","a/listen.json":"a/listen.json.gz?f0fcd9eebf","a/night.json":"a/night.json.gz?63dc4b9c9d","a/room.json":"a/room.json.gz?2bf39ba03d","a/tree.json":"a/tree.json.gz?7c6b9040ae","a/truck.json":"a/truck.json.gz?3941fa0ee1","a/wind.json":"a/wind.json.gz?34d06bf9d0","a/wood.json":"a/wood.json.gz?a00cf1b977"};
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
