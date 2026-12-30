// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"m/haymaker-lo.json":"/Games-files/m/788feef5c7.json.gz","m/haymaker.json":"/Games-files/m/ca6b56d834.json.gz","m/keeper-lo.json":"/Games-files/m/39881e54af.json.gz","m/keeper.json":"/Games-files/m/ddf86bcf3d.json.gz","m/latecomer-lo.json":"/Games-files/m/47064d23ca.json.gz","m/latecomer.json":"/Games-files/m/2f83698ada.json.gz","m/ringer-lo.json":"/Games-files/m/5477431bd4.json.gz","m/ringer.json":"/Games-files/m/c4a91755dc.json.gz","m/watchman-lo.json":"/Games-files/m/c0f1e8ba33.json.gz","m/watchman.json":"/Games-files/m/6ad388b3cf.json.gz","snd/sfx.json":"/Games-files/m/3ce0272a7a.json.gz","t/glade-b.json":"/Games-files/m/d6673a0196.json.gz"};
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
