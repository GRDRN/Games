// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"a/bird.json":"/Games-files/m/189da2de83.json.gz","a/camera.json":"/Games-files/m/595309eb16.json.gz","a/globe.json":"/Games-files/m/cbc7866bd1.json.gz","a/keys.json":"/Games-files/m/bad5049729.json.gz","a/musicbox.json":"/Games-files/m/f43f317526.json.gz","a/room5.json":"/Games-files/m/60c3f983e9.json.gz","a/room6.json":"/Games-files/m/9695fd4fb8.json.gz","a/teacup.json":"/Games-files/m/2718b663d7.json.gz"};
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
