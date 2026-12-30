// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"m/haymaker-lo.json":"m/haymaker-lo.json.gz?788feef5c7","m/haymaker.json":"m/haymaker.json.gz?ca6b56d834","m/keeper-lo.json":"m/keeper-lo.json.gz?39881e54af","m/keeper.json":"m/keeper.json.gz?ddf86bcf3d","m/latecomer-lo.json":"m/latecomer-lo.json.gz?47064d23ca","m/latecomer.json":"m/latecomer.json.gz?2f83698ada","m/ringer-lo.json":"m/ringer-lo.json.gz?5477431bd4","m/ringer.json":"m/ringer.json.gz?c4a91755dc","m/watchman-lo.json":"m/watchman-lo.json.gz?c0f1e8ba33","m/watchman.json":"m/watchman.json.gz?6ad388b3cf","snd/sfx.json":"snd/sfx.json.gz?3ce0272a7a","t/glade-b.json":"t/glade-b.json.gz?d6673a0196"};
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
