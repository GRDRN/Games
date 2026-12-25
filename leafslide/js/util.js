import * as THREE from 'three';
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const P=new Float32Array(65536);{const r=rng(5);for(let i=0;i<65536;i++)P[i]=r();}
// value noise that repeats every `w` cells
export function vnoise(x,y,w=256){const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  const m=(a)=>((a%w)+w)%w,h=(a,b)=>P[m(b)*256+m(a)];return (h(xi,yi)*(1-fx)+h(xi+1,yi)*fx)*(1-fy)+(h(xi,yi+1)*(1-fx)+h(xi+1,yi+1)*fx)*fy;}
export function fbm(x,y,o=4,w=256){let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vnoise(x,y,w);t+=a;a*=.5;x=x*2+(w<256?0:17.3);y=y*2+(w<256?0:9.1);w=Math.min(256,w*2);}return s/t;}
// R broad blotches, G fine grain, B streaks, A cracks. Tiles.
export function noiseTexture(n=512){
  const d=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,i=(y*n+x)*4;
    d[i]=255*fbm(u*8,v*8,5,8); d[i+1]=255*(.6*fbm(u*64,v*64,2,64)+.4*P[(x*7+y*131)&65535]); d[i+2]=255*fbm(u*64,v*4,3,4);
    const c=Math.abs(fbm(u*8+.5*vnoise(u*32,v*32,32),v*8,4,8)-.5); d[i+3]=255*Math.min(1,c*9);}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;
}
export function geo(p,idx,extra={},n){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));for(const k in extra)g.setAttribute(k,new THREE.Float32BufferAttribute(extra[k][0],extra[k][1]));if(idx)g.setIndex(idx);if(n)g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));else g.computeVertexNormals();return g;}
export const patch=(m,f)=>{m.onBeforeCompile=f;return m;};
