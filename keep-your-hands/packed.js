// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/c_boar.json":"a/c_boar.json.gz?71da0ab912","a/c_bull.json":"a/c_bull.json.gz?3ebe9a6e54","a/c_cock.json":"a/c_cock.json.gz?7c66833b2d","a/c_furrow.json":"a/c_furrow.json.gz?3aebba65d3","a/c_hound.json":"a/c_hound.json.gz?4c44b30bc3","a/c_lynx.json":"a/c_lynx.json.gz?039ac7bced","a/c_rat.json":"a/c_rat.json.gz?15aa76490a","a/c_stag.json":"a/c_stag.json.gz?c764316fc1","a/c_wyrm.json":"a/c_wyrm.json.gz?4566939027","a/w_boat.json":"a/w_boat.json.gz?4595419a8d","a/w_dark.json":"a/w_dark.json.gz?1320c6daca","a/w_night.json":"a/w_night.json.gz?0fc04e175d","a/w_sea.json":"a/w_sea.json.gz?72e102f11e","a/w_st.json":"a/w_st.json.gz?763611a00e","a/w_tea.json":"a/w_tea.json.gz?6e550ddbb3","a/w_town.json":"a/w_town.json.gz?9e9b4a5edf"};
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
