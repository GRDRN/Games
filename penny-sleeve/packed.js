// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"m/p_dex.json":"m/p_dex.json.gz?8b3f1559f2","m/p_gus.json":"m/p_gus.json.gz?f287b5036e","m/p_imani.json":"m/p_imani.json.gz?85bfcb19e3","m/p_june.json":"m/p_june.json.gz?7dfd20072d","m/p_marge.json":"m/p_marge.json.gz?a35407600d","m/p_nell.json":"m/p_nell.json.gz?b4d4a02be2","m/p_ollie.json":"m/p_ollie.json.gz?a32fe8e5d4","m/p_priya.json":"m/p_priya.json.gz?b25996baa1","m/p_ron.json":"m/p_ron.json.gz?c2b56ee21f","m/p_sid.json":"m/p_sid.json.gz?ee5cdb87f1","m/p_tank.json":"m/p_tank.json.gz?2f7fb514f5","m/p_walter.json":"m/p_walter.json.gz?4b55a275ed","prices.json":"/Games-files/m/2cfbaad15a.json.gz"};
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
