// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/c_boar.json":"/Games-files/m/71da0ab912.json.gz","a/c_bull.json":"/Games-files/m/3ebe9a6e54.json.gz","a/c_cock.json":"/Games-files/m/7c66833b2d.json.gz","a/c_furrow.json":"/Games-files/m/3aebba65d3.json.gz","a/c_hound.json":"/Games-files/m/4c44b30bc3.json.gz","a/c_lynx.json":"/Games-files/m/039ac7bced.json.gz","a/c_rat.json":"/Games-files/m/15aa76490a.json.gz","a/c_stag.json":"/Games-files/m/c764316fc1.json.gz","a/c_wyrm.json":"/Games-files/m/4566939027.json.gz","a/w_boat.json":"/Games-files/m/4595419a8d.json.gz","a/w_dark.json":"/Games-files/m/1320c6daca.json.gz","a/w_night.json":"/Games-files/m/0fc04e175d.json.gz","a/w_sea.json":"/Games-files/m/72e102f11e.json.gz","a/w_st.json":"/Games-files/m/763611a00e.json.gz","a/w_tea.json":"/Games-files/m/6e550ddbb3.json.gz","a/w_town.json":"/Games-files/m/9e9b4a5edf.json.gz"};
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
