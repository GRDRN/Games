// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/cabin.json":"/Games-files/m/da6298a764.json.gz","a/hand.json":"/Games-files/m/b319147593.json.gz","a/tail.json":"/Games-files/m/e53dcdcd5d.json.gz","a/things.json":"/Games-files/m/ec569f06e1.json.gz","a/truck.json":"/Games-files/m/3941fa0ee1.json.gz","a/wood.json":"/Games-files/m/a00cf1b977.json.gz","s2/pic.json":"/Games-files/m/17105d504e.json.gz","s3/grid.json":"/Games-files/m/a003e5ebd9.json.gz","s3/line.json":"/Games-files/m/07dbc4dfdf.json.gz","s4/beast.json":"/Games-files/m/60ca1a8957.json.gz","s4/grid.json":"/Games-files/m/c585693fd6.json.gz","s4/place.json":"/Games-files/m/3bb7f03b93.json.gz","s4/things.json":"/Games-files/m/b5751c298d.json.gz","s5/fenn.json":"/Games-files/m/74fdf2af00.json.gz","s5/nurse.json":"/Games-files/m/71c8913615.json.gz","s5/pic.json":"/Games-files/m/74d0cab9e6.json.gz","s5/things.json":"/Games-files/m/672624ce30.json.gz","s6/aud.json":"/Games-files/m/fa20155eb1.json.gz","s6/girl.json":"/Games-files/m/eac28a622f.json.gz","s6/grid.json":"/Games-files/m/387d9a04bc.json.gz","s6/pic.json":"/Games-files/m/76c6fe80a0.json.gz","s6/things.json":"/Games-files/m/48458070d6.json.gz","s6/usher.json":"/Games-files/m/1a5871cc87.json.gz","s7/grid.json":"/Games-files/m/c9ccfc677b.json.gz","s7/hound.json":"/Games-files/m/9ed613e3b0.json.gz","s7/place.json":"/Games-files/m/6da619c3a2.json.gz","s7/things.json":"/Games-files/m/e64d48c52d.json.gz"};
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
