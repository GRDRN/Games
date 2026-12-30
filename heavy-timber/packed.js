// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"assets/atv-m.json":"/Games-files/m/8df15695b3.json.gz","assets/atv.json":"/Games-files/m/59dce0e567.json.gz","assets/bike-m.json":"/Games-files/m/673f3a7c67.json.gz","assets/bike.json":"/Games-files/m/b8f31b588d.json.gz","assets/deer-mesh.json":"/Games-files/m/2fba0b0e57.json.gz","assets/elk-mesh.json":"/Games-files/m/63e006452f.json.gz","assets/hog-mesh.json":"/Games-files/m/00ad952dfa.json.gz","assets/oak-mesh.json":"/Games-files/m/4f0edb2760.json.gz","assets/pickup.json":"/Games-files/m/9f7f91bf7a.json.gz","assets/pv-burdine.json":"/Games-files/m/743df56567.json.gz","assets/pv-hershey.json":"/Games-files/m/87d9272cbf.json.gz","assets/pv-ji.json":"/Games-files/m/2f608ee9fe.json.gz","assets/pv-mule.json":"/Games-files/m/3ecd7d0556.json.gz","assets/pv-pen.json":"/Games-files/m/2af28f4ce7.json.gz","assets/pv-ridge.json":"/Games-files/m/72dce388ed.json.gz","assets/pv-rock.json":"/Games-files/m/f6bcaae14c.json.gz","assets/pv-slide.json":"/Games-files/m/21fff7ed45.json.gz","assets/rider-atv.json":"/Games-files/m/c1a35c0eb4.json.gz","assets/rider-dirt.json":"/Games-files/m/1a2a62b695.json.gz","assets/rider-sxs.json":"/Games-files/m/e6f146e06f.json.gz","assets/seat-m.json":"/Games-files/m/d94697b426.json.gz","assets/seat.json":"/Games-files/m/bb6e24c079.json.gz","assets/turkey-mesh.json":"/Games-files/m/4eafc4e094.json.gz","assets/utv-m.json":"/Games-files/m/8f226ed500.json.gz","assets/utv.json":"/Games-files/m/306ff980b6.json.gz"};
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
