// Made by tools/pack.py: these files are stored compressed; fetch() hands the game the plain text.
(()=>{const P={"assets/atv-m.json":"../shared/8df15695b3.json.gz","assets/atv.json":"../shared/59dce0e567.json.gz","assets/bike-m.json":"../shared/673f3a7c67.json.gz","assets/bike.json":"../shared/b8f31b588d.json.gz","assets/deer-mesh.json":"../shared/2fba0b0e57.json.gz","assets/elk-mesh.json":"../shared/63e006452f.json.gz","assets/hog-mesh.json":"../shared/00ad952dfa.json.gz","assets/oak-mesh.json":"assets/oak-mesh.json.gz?4f0edb2760","assets/pickup.json":"../shared/9f7f91bf7a.json.gz","assets/pv-burdine.json":"assets/pv-burdine.json.gz?743df56567","assets/pv-hershey.json":"assets/pv-hershey.json.gz?87d9272cbf","assets/pv-ji.json":"assets/pv-ji.json.gz?2f608ee9fe","assets/pv-mule.json":"assets/pv-mule.json.gz?3ecd7d0556","assets/pv-pen.json":"../shared/2af28f4ce7.json.gz","assets/pv-ridge.json":"assets/pv-ridge.json.gz?72dce388ed","assets/pv-rock.json":"assets/pv-rock.json.gz?f6bcaae14c","assets/pv-slide.json":"assets/pv-slide.json.gz?21fff7ed45","assets/rider-atv.json":"assets/rider-atv.json.gz?c1a35c0eb4","assets/rider-dirt.json":"assets/rider-dirt.json.gz?1a2a62b695","assets/rider-sxs.json":"../shared/e6f146e06f.json.gz","assets/seat-m.json":"../shared/d94697b426.json.gz","assets/seat.json":"../shared/bb6e24c079.json.gz","assets/turkey-mesh.json":"../shared/4eafc4e094.json.gz","assets/utv-m.json":"../shared/8f226ed500.json.gz","assets/utv.json":"../shared/306ff980b6.json.gz"};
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
