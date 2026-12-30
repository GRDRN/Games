// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/cabin.json":"a/cabin.json.gz?da6298a764","a/hand.json":"../shared/b319147593.json.gz","a/tail.json":"a/tail.json.gz?e53dcdcd5d","a/things.json":"a/things.json.gz?ec569f06e1","a/truck.json":"a/truck.json.gz?3941fa0ee1","a/wood.json":"a/wood.json.gz?a00cf1b977","s2/pic.json":"s2/pic.json.gz?17105d504e","s3/grid.json":"s3/grid.json.gz?a003e5ebd9","s3/line.json":"s3/line.json.gz?07dbc4dfdf","s4/beast.json":"s4/beast.json.gz?60ca1a8957","s4/grid.json":"s4/grid.json.gz?c585693fd6","s4/place.json":"s4/place.json.gz?3bb7f03b93","s4/things.json":"s4/things.json.gz?b5751c298d"};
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
