// the first theaters and the hotel keep their pictures together in a few files
const SURF={"s2":"carp carp_n ceil ceil_n dam dam_n gal gal_n print sil","s5":"ash ash_n crug crug_n deck deck_n fenn_c flake flake_n hex hex_n linen linen_n nurse_c nurse_n wbrk wbrk_n","s6":"crug crug_n dask dask_n gilt gilt_n girl_c girl_n terz terz_n usher_c usher_n"};
const got={},left={};
export async function src(f){const m=/^(s[256])\/(.+)\.webp$/.exec(f);if(!m)return f;const[,s,b]=m,l=/^([lm])[io]_[A-Z]$/.exec(b),k=l?'light_'+l[1]:SURF[s].split(' ').includes(b)?'surf':'';if(!k)return f;
 const u=s+'/'+k+'.json',j=await(got[u]??=fetch(u).then(r=>{if(!r.ok)throw new Error('missing '+u);return r.json();}));const d='data:image/webp;base64,'+j[b];j[b]=null;return d;}
