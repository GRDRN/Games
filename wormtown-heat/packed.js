// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"b/hands.json":"../shared/73a667050b.json.gz","b/people.json":"../shared/5f40954402.json.gz","c/copsuv-in.json":"../shared/4f6cfe79e5.json.gz","c/copsuv-m.json":"../shared/72360f863c.json.gz","c/copsuv.json":"../shared/79b8d4778c.json.gz","c/cruiser-in.json":"../shared/468e121db2.json.gz","c/cruiser-m.json":"../shared/b304ea2325.json.gz","c/cruiser.json":"../shared/110d979002.json.gz","c/hatch-in.json":"../shared/9640e6ac8a.json.gz","c/hatch-m.json":"../shared/9dc22e0cb0.json.gz","c/hatch.json":"../shared/2c04a24108.json.gz","c/heli.json":"../shared/1175e013b1.json.gz","c/muscle-in.json":"../shared/f58633ee00.json.gz","c/muscle-m.json":"../shared/098a668c04.json.gz","c/muscle.json":"../shared/d83bf1e267.json.gz","c/pickup-in.json":"../shared/3e3233fbce.json.gz","c/pickup-m.json":"../shared/687e5f5ab1.json.gz","c/pickup.json":"../shared/bf454004b8.json.gz","c/plane.json":"../shared/e484ccad91.json.gz","c/sedan-in.json":"../shared/e5074661ee.json.gz","c/sedan-m.json":"../shared/bac5d5ef56.json.gz","c/sedan.json":"../shared/7a88132d5a.json.gz","c/sport-in.json":"../shared/54347a989e.json.gz","c/sport-m.json":"../shared/1ea3a063f9.json.gz","c/sport.json":"../shared/88a87e9df1.json.gz","c/suv-in.json":"../shared/8de472926e.json.gz","c/suv-m.json":"../shared/93e41b9ba9.json.gz","c/suv.json":"../shared/79da9a9bb1.json.gz","c/van-in.json":"../shared/1c996e3483.json.gz","c/van-m.json":"../shared/f480bf330f.json.gz","c/van.json":"../shared/8966addac8.json.gz"};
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
