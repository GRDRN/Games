// Turns assets/cars.json (built in Blender) into cars with painted liveries.
import * as THREE from 'three';
import { reflect } from './shine.js';

export const GARAGE = [
  { id:'ember',  name:'Ember',   body:'hatch', driver:'Max Perrin',  no:'27', base:'#c3141c', two:'#16161a', hi:'#f4efe4', style:'band',  rim:'#e9e6dc' },
  { id:'glacier',name:'Glacier', body:'hatch', driver:'Nils Farrow',  no:'8',  base:'#eef0ee', two:'#1c4fa8', hi:'#e5252c', style:'sweep', rim:'#d8b04a' },
  { id:'wasp',   name:'Wasp',    body:'coupe', driver:'Dee Marlow',   no:'71', base:'#f3b90c', two:'#17171b', hi:'#ffffff', style:'twin',  rim:'#2a2a2e' },
  { id:'lagoon', name:'Lagoon',  body:'coupe', driver:'Tomo Reyes',   no:'16', base:'#0f8f9c', two:'#f27a1d', hi:'#fff3da', style:'sweep', rim:'#f0eee6' },
  { id:'violet', name:'Violet',  body:'hatch', driver:'Casey Holt',   no:'43', base:'#5b2a9a', two:'#f04f9a', hi:'#ffffff', style:'band',  rim:'#f3f3f3' },
  { id:'clover', name:'Clover',  body:'coupe', driver:'Ruth Okafor',  no:'5',  base:'#136b3a', two:'#e8e2cf', hi:'#e8b52a', style:'twin',  rim:'#d9b355' },
];
const dec=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const COL={ trim:[.022,.6,.0],glass:[.012,.05,.2],metal:[.55,.25,.95],head:[1,.15,0],tail:[.5,.2,0],amber:[.8,.25,0],white:[.8,.35,.1],dark:[.012,.85,0] };
const PART=['paint','trim','glass','metal','head','tail','amber','white','dark'];

function livery(d,L,W){
  // Three columns: one side (nose to the right), from above, and the other side (nose to the left).
  const c=document.createElement('canvas'); c.width=1536;c.height=512; const g=c.getContext('2d');
  g.fillStyle=d.base; g.fillRect(0,0,1536,512);
  const X=z=>(z/L/2+.5)*512, Y=y=>512-(y/1.6)*512;                       // side sheet
  const TX=x=>512+(.5-x/W/2)*512, TY=z=>512-(z/L/2+.5)*512;              // top sheet
  const poly=(col,p)=>{g.fillStyle=col;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill();};
  const S=(col,p)=>poly(col,p.map(q=>[X(q[0]),Y(q[1])])), TP=(col,p)=>poly(col,p.map(q=>[TX(q[0]),TY(q[1])]));
  if(d.style==='band'){
    S(d.two,[[-2.3,0],[2.3,0],[2.3,.44],[-2.3,.44]]); S(d.hi,[[-2.3,.44],[2.3,.44],[2.3,.485],[-2.3,.485]]);
    S(d.two,[[-2.3,.44],[-.95,.44],[-1.45,1.6],[-2.3,1.6]]); S(d.hi,[[-.93,.44],[-.84,.44],[-1.34,1.6],[-1.43,1.6]]);
    TP(d.two,[[-.38,2.3],[-.12,2.3],[-.12,-2.3],[-.38,-2.3]]); TP(d.hi,[[-.09,2.3],[-.04,2.3],[-.04,-2.3],[-.09,-2.3]]);
  } else if(d.style==='sweep'){
    S(d.two,[[-2.3,0],[2.3,0],[2.3,.30],[.2,.40],[-1.2,1.6],[-2.3,1.6]]); S(d.hi,[[2.3,.30],[.2,.40],[-1.2,1.6],[-1.02,1.6],[.27,.47],[2.3,.37]]);
    TP(d.two,[[-1,-2.3],[1,-2.3],[1,-1.35],[-1,-.7]]); TP(d.hi,[[-1,-.7],[1,-1.35],[1,-1.2],[-1,-.55]]); TP(d.two,[[-1,2.3],[-1,.9],[.5,2.3]]);TP(d.hi,[[-1,.9],[.5,2.3],[.65,2.3],[-1,.75]]);
  } else {
    for(const s of[-1,1])TP(d.two,[[s*.10,2.3],[s*.30,2.3],[s*.30,-2.3],[s*.10,-2.3]]);
    S(d.two,[[-2.3,.0],[2.3,.0],[2.3,.36],[-2.3,.36]]); S(d.two,[[-2.3,.42],[2.3,.42],[2.3,.46],[-2.3,.46]]);
  }
  // the far side is a mirror image, except for the number
  g.save();g.translate(1536,0);g.scale(-1,1);g.drawImage(c,0,0,512,512,0,0,512,512);g.restore();
  const round=(x,y,r)=>{g.fillStyle='#fbfaf5';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.lineWidth=4;g.strokeStyle='#141416';g.stroke();g.fillStyle='#141416';g.font=`800 ${r*1.35}px "Barlow Condensed",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(d.no,x,y+r*.08);};
  for(const x of[X(.12),1536-X(.12)]){g.save();g.translate(x,Y(.64));g.scale(.72,1);round(0,0,50);g.restore();}
  g.save();g.translate(TX(0),TY(-.62));g.scale(1.6,1);round(0,0,46);g.restore();
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; t.userData={canvas:c}; return t;
}

function split(d,d0){                       // separate the painted shell from everything else
  const p=dec(d.p,Int16Array),n=dec(d.n,Int8Array),m=dec(d.m,Uint8Array),a=dec(d.a,Uint8Array),I=dec(d.i,Uint16Array),L=2.2,W=1.0;
  const make=test=>{const map=new Map(),P=[],N=[],C=[],U=[],R=[],E=[],J=[];
    for(let t=0;t<I.length;t+=3){ if(!test(m[I[t]]))continue;
      const fx=[0,1,2].reduce((s,k)=>s+n[I[t+k]*3],0)/381, side=fx>.62?1:fx<-.62?2:0;
      for(let k=0;k<3;k++){const v=I[t+k],key=v*3+side;let q=map.get(key);
        if(q===undefined){q=P.length/3;map.set(key,q);const x=p[v*3]/8000,y=p[v*3+1]/8000,z=p[v*3+2]/8000;P.push(x,y,z);N.push(n[v*3]/127,n[v*3+1]/127,n[v*3+2]/127);
          const ao=a[v]/255,part=PART[m[v]],c=COL[part]; 
          if(part==='paint'){C.push(ao,ao,ao);R.push(0,0);} else {const col=part==='tail'?[.6,.01,.01]:part==='amber'?[.9,.28,.02]:part==='head'?[1,.93,.75]:d0&&part==='white'?[1,1,1]:[c[0],c[0],c[0]*1.05];C.push(...col.map(q=>q*ao));R.push(c[1],c[2]);}
          E.push(part==='head'?1:part==='tail'?2:0);
          const u=side===1?1-(z/L/2+.5)/3:side===2?(z/L/2+.5)/3:(1.5-x/W/2)/3, w=side?y/1.6:z/L/2+.5; U.push(u,w);}
        J.push(q);} }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('rm',new THREE.Float32BufferAttribute(R,2));g.setAttribute('glow',new THREE.Float32BufferAttribute(E,1));g.setIndex(J);return g;};
  return {shell:make(x=>x===0),parts:make(x=>x!==0),spec:d};
}

export class Cars {
  constructor(data){ this.kit={hatch:split(data.hatch),coupe:split(data.coupe),wheel:split(data.wheel,1)}; }
  parts(){                                   // one material for all the unpainted bits
    const u={brake:{value:0},lamp:{value:1}};
    const m=new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:1});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);reflect(s,'parts');
      s.vertexShader='attribute vec2 rm;attribute float glow;varying vec2 vRm;varying float vGlow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRm=rm;vGlow=glow;');
      s.fragmentShader='varying vec2 vRm;varying float vGlow;uniform float brake,lamp;\n'+s.fragmentShader
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=vRm.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRm.y;')
        .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vGlow>1.5?vec3(1.,.03,.02)*(.5+brake*5.):vGlow>.5?vec3(1.,.82,.5)*2.6*lamp:vec3(0.);');};
    m.userData=u; return m;
  }
  build(def,opts={}){
    const k=this.kit[def.body], root=new THREE.Group(), body=new THREE.Group(); root.add(body);
    const map=def.map||(def.map=livery(def,2.2,1.0));   // painted once, shared by every race
    const paint=opts.simple? new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.32,metalness:.15,envMapIntensity:1.1})
      : new THREE.MeshPhysicalMaterial({map,vertexColors:true,roughness:.42,metalness:.12,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.15});
    paint.onBeforeCompile=s=>reflect(s,'paint');
    const pm=this.parts(), a=new THREE.Mesh(k.shell,paint), b=new THREE.Mesh(k.parts,pm); a.castShadow=b.castShadow=true; a.receiveShadow=true; body.add(a,b);
    const wm=this.parts(); wm.color=new THREE.Color(1,1,1); const wheels=[], sp=k.spec, rim=new THREE.Color(def.rim);
    const wg=this.kit.wheel.parts.clone(), c=wg.attributes.color, rm=wg.attributes.rm, cc=new Float32Array(c.array);
    for(let i=0;i<c.count;i++) if(Math.abs(rm.getX(i)-COL.white[1])<.001){cc[i*3]*=rim.r;cc[i*3+1]*=rim.g;cc[i*3+2]*=rim.b;}
    wg.setAttribute('color',new THREE.BufferAttribute(cc,3));
    for(const [x,z] of [[1,1],[-1,1],[1,-1],[-1,-1]]){ const h=new THREE.Group(), w=new THREE.Mesh(wg,wm); w.castShadow=!opts.simple; h.position.set(x*sp.track,sp.r,z>0?sp.wf:sp.wr); if(x>0)w.rotation.y=Math.PI; h.add(w); h.userData={w,front:z>0,side:x}; root.add(h); wheels.push(h); }
    root.userData={body,wheels,brake:pm.userData.brake,lamp:pm.userData.lamp,spec:sp,roll:0,pitch:0,spin:0};
    return root;
  }
}
