// Builds the yard you see. Positions come from map.js.
import {T,G,U,WX,WZ,dress,toyMat,toy,plank,place,merge,tint,TRI,rng,noise,cl,mix,ss,sin,cos,PI,abs,min,max,hypot,floor,sqrt,pow,atan2} from './kit.js';
import * as M from './map.js';
import {wild,plantMat,mdl,xf,conv,leaf,stem,grass} from './plants.js';
export const W={lamps:[],anim:[]};
const ld=new T.TextureLoader;
export const TEX=W.TEX={};
export async function loadTex(phone){
  await Promise.all(['soil','sand','turf','wood','bark','stone'].flatMap(n=>[n,n+'_n']).concat('hide_n').map(async n=>{const t=await ld.loadAsync('tex/'+n+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=phone?2:8;if(!n.endsWith('_n'))t.colorSpace=T.SRGBColorSpace;TEX[n]=t}));
}
// how much sky each spot sees, worked out once from the heights of everything solid
export function skyMap(){
  const c=.6,nx=WX*2/c|0,nz=WZ*2/c|0,g=new Float32Array(nx*nz),t=new Float32Array(nx*nz),out=new Uint16Array(nx*nz*4),gr=new Uint16Array(nx*nz*4),H=T.DataUtils.toHalfFloat;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=(i+.5)*c-WX,z=(j+.5)*c-WZ,k=j*nx+i,b=M.ground(x,z);let y=b,h=b;
    for(const s of M.SOLID){if(s.gus||s.r===2.1||s.r===1.9)continue;const inn=s.r?hypot(x-s.x,z-s.z)<s.r:abs(x-s.x)<s.hx&&abs(z-s.z)<s.hz;if(inn){h=max(h,s.y1);if(s.soil||s.sand||s.step)y=max(y,s.y1)}}
    if(z<-61.5)h=max(h,50);if(abs(x)>79.5||z>61.5)h=max(h,17);g[k]=y;t[k]=h}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,b=g[k];let sum=0;for(let a=0;a<14;a++){const dx=cos(a*PI/7+.1),dz=sin(a*PI/7+.1);let m=0;for(let s=1;s<=9;s++){const d=s*s*.33+.4,u=i+dx*d/c|0,v=j+dz*d/c|0;if(u<0||v<0||u>=nx||v>=nz)break;m=max(m,(t[v*nx+u]-b)/d)}sum+=1-m/sqrt(1+m*m)}
    let r=sum/14;if(t[k]-b>2&&b<3)r*=.4;out[k*4]=H(pow(r,.8));out[k*4+1]=H(b/16);const x=(i+.5)*c-WX,z=(j+.5)*c-WZ,[ga,ta]=M.grassAt(x,z);gr[k*4]=H(ga);gr[k*4+1]=H(ta);gr[k*4+2]=H(M.ground(x,z));gr[k*4+3]=H(noise(x*.09+4,z*.09))}
  const mk=d=>{const x=new T.DataTexture(d,nx,nz,T.RGBAFormat,T.HalfFloatType);x.magFilter=x.minFilter=T.LinearFilter;x.needsUpdate=true;return x};U.uSky.value=mk(out);W.grassTex=mk(gr);
}
const tm=(n,o={},d={})=>dress(new T.MeshStandardMaterial({map:TEX[n],normalMap:TEX[n+'_n'],roughness:1,envMapIntensity:.7,...o}),d);
const cast=(m,c=true,r=true)=>{m.castShadow=c;m.receiveShadow=r;return m};
export function buildWorld(scene,phone){
  const S=new T.Group;scene.add(S);const r=rng(77);
  // ---- ground
  {const g=new T.PlaneGeometry(WX*2,WZ*2,phone?150:220,phone?116:170).rotateX(-PI/2),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,M.ground(cl(P.getX(i),-80,80),cl(P.getZ(i),-62,62)));g.computeVertexNormals();
   const m=tm('turf',{},{u:{uGrass:{value:W.grassTex},tSoil:{value:TEX.soil},tSoilN:{value:TEX.soil_n}},fpre:'uniform sampler2D uGrass,tSoil,tSoilN;float gK;vec4 gGm;',
     frag:`gGm=texture2D(uGrass,vec2(vW.x/${(WX*2).toFixed(1)}+.5,vW.z/${(WZ*2).toFixed(1)}+.5));vec2 q=vW.xz/9.;vec3 a=texture2D(map,q).rgb*mix(1.,texture2D(map,q*.23).g*5.5,.45),b=texture2D(tSoil,q*.8).rgb*mix(1.,texture2D(tSoil,q*.17).g*9.,.4);float bh=dot(b,vec3(4.));gK=smoothstep(.25,.6,gGm.r+(a.g-.15)*.9-bh*.12);diffuseColor.rgb=mix(b*1.05,a*vec3(.8,.92,.62),gK);diffuseColor.rgb*=1.-uWet*.35;`,
     norm:`{vec3 n1=texture2D(normalMap,vW.xz/9.).xyz*2.-1.,n2=texture2D(tSoilN,vW.xz/11.25).xyz*2.-1.;vec3 n=mix(n2,n1,gK);n.xy*=.9;vec3 up=normalize((viewMatrix*vec4(vec3(n.x,1.3,-n.y),0.)).xyz);normal=normalize(up+(normal-(viewMatrix*vec4(0.,1.,0.,0.)).xyz)*.9);}`,rough:'roughnessFactor=mix(.95,.55,uWet*(1.-gK));',lift:5});
   S.add(cast(new T.Mesh(g,m),false))}
  // ---- wood: every board is its own softened box, merged by material
  const wood=[],white=[],paint=[],dark=[];
  const board=(L,w,h,d,x,y,z,ry=0,rx=0,rz=0,b=.14)=>{L.push(place(plank(w,h,d,b,1/9,r()*7),x,y,z,ry,rx,rz))};
  {const b=M.BED,j=()=> (r()-.5)*.05;for(let k=0;k<2;k++){const y=k*1.66+.55,h=1.6;
    for(const[x0,x1]of[[b.x0-1.1,b.x0+19.4],[b.x0+19.5,b.x1+1.1]]){board(wood,x1-x0,h,b.t-.1,(x0+x1)/2,y+j(),b.z0-b.t/2+j(),0,0,0,.2);board(wood,x1-x0,h,b.t-.1,(x0+x1)/2,y+j(),b.z1+b.t/2+j(),0,0,0,.2)}
    for(const x of[b.x0-b.t/2,b.x1+b.t/2])board(wood,b.t-.1,h,b.z1-b.z0-.1,x+j(),y+j(),(b.z0+b.z1)/2,0,0,0,.2)}
   for(const x of[b.x0-.2,b.x1+.2])for(const z of[b.z0-.2,b.z1+.2])board(wood,1.7,4.6,1.7,x,1.5,z,r()*.06,0,0,.22);
   board(wood,1.5,3.9,.7,b.x0+19.4,1.4,b.z1+b.t+.3);board(wood,1.5,3.9,.7,b.x0+19.4,1.4,b.z0-b.t-.3)}
  {const s=M.BOX;for(const z of[-1,1])board(wood,s.hx*2+2,2.4,1,s.x,.9,s.z+z*(s.hz+.5),0,0,0,.18);for(const x of[-1,1])board(wood,1,2.4,s.hz*2,s.x+x*(s.hx+.5),.9,s.z,0,0,0,.18);
   for(const x of[-1,1])for(const z of[-1,1])board(wood,4,.5,4,s.x+x*(s.hx-.6),2.2,s.z+z*(s.hz-.6),PI/4*0,0,0,.12)}
  {const p=M.PORCH;for(let x=p.x0;x<p.x1-.5;x+=2.62)board(paint,2.5,.7,p.z1-p.z0+.6,x+1.3,p.y-.35,(p.z0+p.z1)/2+.3,0,0,0,.12);
   board(paint,p.x1-p.x0,1.5,.6,(p.x0+p.x1)/2,p.y-1.45,p.z1-.3,0,0,0,.1);for(const x of[p.x0+1,-22.5,p.x1-1]){board(white,1.8,40,1.8,x,20,p.z1-1,0,0,0,.2);board(white,2.4,1,2.4,x,p.y+.5,p.z1-1)}
   for(let i=0;i<M.STEPS.n;i++){const q=M.STEPS,y=p.y*(1-(i+1)/(q.n+1));board(paint,q.x1-q.x0+.6,.6,q.d+.35,(q.x0+q.x1)/2,y-.3,q.z+(i+.5)*q.d+.1,0,0,0,.14);board(white,q.x1-q.x0-.4,1.1,.4,(q.x0+q.x1)/2,y-1.05,q.z+(i+1)*q.d-.3)}
   for(const x of[M.STEPS.x0-.3,M.STEPS.x1+.3])board(white,.7,2.2,15.5,x,2.7,M.STEPS.z+6.2,0,.475,0,.1);
   for(let x=p.x0+2;x<p.x1;x+=1.9){if(x>M.STEPS.x0-1&&x<M.STEPS.x1+1||x>-21.5&&x<-9.5)continue;board(white,.22,7.4,.55,x,3,p.z1-.2,0,0,.72,.05);board(white,.22,7.4,.55,x,3,p.z1-.5,0,0,-.72,.05)}
   for(let x=p.x0+3.2;x<p.x1-1;x+=2.3){if(x>M.STEPS.x0-.8&&x<M.STEPS.x1+.8)continue;board(white,.75,12.5,.75,x,p.y+7.6,p.z1-1,0,0,0,.1)}
   for(const[a,c]of[[p.x0+1,M.STEPS.x0-.6],[M.STEPS.x1+.6,p.x1-1]])for(const y of[p.y+1.5,p.y+14])board(white,c-a,.9,1.3,(a+c)/2,y,p.z1-1,0,0,0,.16);
   board(paint,p.x1-p.x0+4,1.4,21,(p.x0+p.x1)/2,41,-52,0,0,0,.2)}
  // house wall, lapped boards
  for(let y=1;y<62;y+=3.1)board(paint==0?0:dark,2*WX,3.3,.5,0,y+3,-62.6+0,0,.075,0,.06);
  board(white,12,30,1,-30,22,-62,0,0,0,.2);
  {const h=M.SHED;for(let x=h.x0;x<h.x1;x+=3.4){if(x+1.7>h.door[0]&&x+1.7<h.door[1])continue;board(wood,3.3,46,.7,x+1.7,23,h.z1-.5,0,0,0,.16)}for(let z=h.z0;z<h.z1-1;z+=3.4)board(wood,.7,46,3.3,h.x0+.5,23,z+1.7,0,0,0,.16);
   board(wood,h.x1-h.x0+3,1.2,29,(h.x0+h.x1)/2,46,-49,0,0,0,.2);board(wood,h.x1-h.x0,5,.6,(h.x0+h.x1)/2,20,h.z1-.0,0,0,0,.14);
   for(let z=-60;z<-50;z+=3.2)board(wood,3.1,.5,h.x1-h.x0,(h.x0+h.x1)/2,13,z,PI/2);for(const x of[53,76])board(wood,1.4,13,1.4,x,6.5,-51)}
  // fence
  const picket=(x,z,ry)=>{const h=17.5+r()*.5;white.push(place(plank(3.1,h,.7,.12,1/9,r()*7),x,h/2-.4,z,ry,(r()-.5)*.02,(r()-.5)*.015))};
  for(let x=-80;x<=80;x+=3.75)picket(x,62.4,0);for(let z=-60;z<=62;z+=3.75){picket(-80.4,z,PI/2);picket(80.4,z,PI/2)}
  for(const y of[4,13]){board(white,162,1.6,1,0,y,63.3);board(white,1,1.6,124,-81.3,y,0);board(white,1,1.6,124,81.3,y,0)}
  // ruler ramp and sticks
  {const g=new T.BoxGeometry(11.5,.16,2.6);const c=document.createElement('canvas');c.width=1024;c.height=230;const x=c.getContext('2d');x.fillStyle='#e9b13c';x.fillRect(0,0,1024,230);for(let i=0;i<26;i++){x.fillStyle=`rgba(120,70,10,${.04+.05*r()})`;x.fillRect(0,r()*230,1024,1+r()*4)}x.fillStyle='#3a2611';for(let i=0;i<=60;i++){const h=i%5?26:i%10?40:56;x.fillRect(12+i*16.6,0,2.5,h);x.fillRect(12+i*16.6,230-h,2.5,h)}x.font='bold 40px Grandstander,sans-serif';x.textAlign='center';for(let i=1;i<6;i++){x.fillText(i,12+i*166,92)}x.font='bold 26px Grandstander,sans-serif';x.fillText('PROPERTY OF POP',512,150);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
   const m=cast(new T.Mesh(g,dress(new T.MeshStandardMaterial({map:t,roughness:.45}))));m.position.set(-11.9,1.62,-3);m.rotation.z=Math.atan2(3.35,11);S.add(m)}
  for(const[x0,y0,x1,y1]of[[-9.7,0,-4.5,2.25],[-1.2,1.1,-4.6,2.3]])board(wood,hypot(x1-x0,y1-y0)+.2,.22,2.5,(x0+x1)/2,(y0+y1)/2-.05,37,0,0,Math.atan2(y1-y0,x1-x0)*(x1>x0?1:1),.08);
  const add=(L,m,c=true)=>{const K={};for(const g of L){g.computeBoundingBox();const b=g.boundingBox,w=b.max.x-b.min.x,d=b.max.z-b.min.z,k=max(w,d)>60?'big':floor((b.min.x+b.max.x)/2/55+.5)+','+floor((b.min.z+b.max.z)/2/50+.5);(K[k]||=[]).push(g)}for(const k in K)S.add(cast(new T.Mesh(merge(K[k]),m),c))};
  // boards: grain from the map, plus rings on sawn ends, pale worn corners, soil splashed up from the ground and fibres seen only close up
  const WD={vpre:'attribute vec2 ed;varying vec2 vEd;',vend:'vEd=ed;',fpre:'varying vec2 vEd;uniform vec3 uPc;float gSoil=0.,gBare=1.;',norm:'if(vEd.y>.5)normal=normalize(vNormal);'};
  const grain=`vec2 wu=vMapUv;float near=smoothstep(9.,2.5,length(vViewPosition));vec4 big=texture2D(map,vW.xz*.013+vec2(vW.y*.031,vW.y*.017));
if(vEd.y>.5){float q=length(wu)*7.+big.g*3.;float w=fwidth(q),f=fract(q);float l=mix(smoothstep(.25,.9,f)*smoothstep(1.,.92,f),.33,smoothstep(.25,.9,w));diffuseColor.rgb=mix(vec3(.5,.35,.2),vec3(.23,.13,.065),l);}
else{vec3 fi=texture2D(map,wu*vec2(2.3,5.1)+.37).rgb;diffuseColor.rgb*=mix(1.,clamp(dot(fi,vec3(1.05)),.55,1.45),near*.55);}`;
  const soil=`{float h=vW.y,n=big.r*1.3+texture2D(map,vec2(vW.x+vW.z,h*.35)*.19).r*.9;gSoil=smoothstep(1.5,.1,h+n*1.1-.35)*.72;${/* spill down from the top of the garden bed */''}if(vW.x>-7.6&&vW.x<35.6&&vW.z>-13.6&&vW.z<9.6)gSoil=max(gSoil,smoothstep(2.1,3.,h)*smoothstep(.62,.36,n)*.55);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.34,.27,.2)+vec3(.012,.008,.004),gSoil);diffuseColor.rgb*=1.-uWet*.35;}`;
  {const m=tm('wood',{color:0xffffff,normalScale:new T.Vector2(.8,.8)},{occ:1,...WD,frag:grain+`diffuseColor.rgb*=mix(vec3(.92,.86,.8),vec3(1.05),smoothstep(.15,.5,big.g));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.12+vec3(.05,.045,.036),smoothstep(.25,.95,vEd.x)*(1.-vEd.y)*.8);`+soil,rough:'roughnessFactor=mix(.86,.5,uWet);'});add(wood,m)};
  const worn=(hex,k)=>tm('wood',{color:0xffffff,normalScale:new T.Vector2(.45,.45)},{occ:1,u:{uPc:{value:new T.Color(hex)},tB:{value:TEX.stone}},...WD,fpre:WD.fpre+'uniform sampler2D tB;',frag:grain+`{float w=dot(diffuseColor.rgb,vec3(.45)),n=smoothstep(.20,.44,texture2D(tB,vW.xy*.05+vW.zz*.043).r)*.7+smoothstep(.2,.44,texture2D(tB,vW.xy*.31+vW.zz*.27).r)*.3;float k=smoothstep(${(.82+k).toFixed(2)},${(.9+k).toFixed(2)},n+(.42-w)*.5*(1.-vEd.x)+smoothstep(.45,1.,vEd.x)*.34);gBare=k;diffuseColor.rgb=mix(uPc*(.86+w*.32),diffuseColor.rgb*.85,k);}`+soil,rough:'roughnessFactor=mix(mix(.5,.86,gBare),.4,uWet);'});
  add(white,worn(0xf4efe2,.06));add(paint,worn(0x8fa8ab,.0));add(dark,worn(0xf0cf86,.1));
  // ---- bed soil and sand
  const patch=(x0,x1,z0,z1,y,step,m,f)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0,(x1-x0)/step|0,(z1-z0)/step|0).rotateX(-PI/2).translate((x0+x1)/2,y,(z0+z1)/2),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,y+f(P.getX(i),P.getZ(i)));g.computeVertexNormals();const o=cast(new T.Mesh(g,m),false);S.add(o);return o};
  const world=(k,rx='',end='')=>({frag:`{vec2 q=vW.xz/${k.toFixed(1)};diffuseColor.rgb=texture2D(map,q).rgb*mix(1.,texture2D(map,q*.21).r*${k>8?1.6:4.6.toFixed(1)},.4);${rx}}`,norm:`{vec3 n=texture2D(normalMap,vW.xz/${k.toFixed(1)}).xyz*2.-1.;vec3 up=(viewMatrix*vec4(n.x,0.,-n.y,0.)).xyz;normal=normalize(normal*${k>8?1.4:1.9}+up);}`,rough:end,lift:5});
  patch(M.BED.x0,M.BED.x1,M.BED.z0,M.BED.z1,M.BED.soil,phone?.3:.2,tm('soil',{},world(7,'diffuseColor.rgb*=1.-uWet*.4;','roughnessFactor=mix(.95,.5,uWet);')),(x,z)=>.2*noise(x*.9,z*.9)+.2*noise(x*2.1,z*2.1)**2+.1*noise(x*4.7,z*4.7)-.2);
  const bx=M.BOX;patch(bx.x-bx.hx,bx.x+bx.hx,bx.z-bx.hz,bx.z+bx.hz,bx.sand,.4,tm('sand',{},world(9)),(x,z)=>.5*noise(x*.22,z*.22)-.25+.16*noise(x*.8,z*.8));
  // ---- instanced scatter
  const inst=(g,m,L0,c=true,cell=36)=>{if(!L0.length)return;const K={};let q;for(const e of L0)(K[floor(e[0]/cell+.5)+','+floor(e[2]/cell+.5)]||=[]).push(e);for(const k in K){const L=K[k],o=new T.Object3D,col=new T.Color;q=new T.InstancedMesh(g,m,L.length);L.forEach((e,i)=>{o.position.set(e[0],e[1],e[2]);o.rotation.set(e[5]||0,e[3]||0,e[6]||0,'YXZ');o.scale.setScalar(e[4]||1);o.updateMatrix();q.setMatrixAt(i,o.matrix);if(e[7]!==undefined)q.setColorAt(i,col.set(e[7]))});q.computeBoundingSphere();S.add(cast(q,c))}return q};
  W.inst=inst;
  const clods=[],stones=[],leaves=[];
  for(let i=0;i<(phone?420:800);i++){const x=mix(M.BED.x0+.5,M.BED.x1-.5,r()),z=mix(M.BED.z0+.5,M.BED.z1-.5,r());clods.push([x,M.BED.soil+.02,z,r()*6,.09+.4*pow(r(),3),r()*6])}
  for(let i=0;i<170;i++){const a=r()*6.28,q=sqrt(r())*1.05;const x=M.PATCH.x+cos(a)*M.PATCH.rx*q,z=M.PATCH.z+sin(a)*M.PATCH.rz*q;clods.push([x,M.ground(x,z),z,r()*6,.2+.45*r()*r(),r()*6])}
  for(let i=0;i<500;i++){const x=mix(-76,76,r()),z=mix(-58,59,r()),[g]=M.grassAt(x,z);if(g>.4||M.floorAt(x,z)>M.ground(x,z)+.1)continue;(i%3?clods:stones).push([x,M.ground(x,z),z,r()*6,i%3?.15+.3*r():.12+.25*r(),r()*6])}
  for(const[x,z]of M.STONES){const s=2.1+r()*.6;stones.push([x,-.55,z,r()*6,s])}
  for(const s of M.SOLID)if(s.r&&s.y1===s.r/.95*.75)stones.push([s.x,-.1,s.z,r()*6,s.r]);
  for(let i=0;i<26;i++){const x=mix(M.SHED.x0-4,-2,r()*0)+r()*8-4,z=-37+r()*3;stones.push([x,M.ground(x,z),z,r()*6,.2+.3*r()])}
  const crumbs=[];
  // soil spilled over the rim of the bed, thicker near where you climb in, and crumbs at its foot
  {const b=M.BED,q=rng(41),n=phone?170:340,br=0xffffff;for(let i=0;i<n;i++){const side=floor(q()*4),t=q(),s=.05+.2*pow(q(),3),o=q();let x,z;if(side<2){x=side?b.x1+.15+o*.7:b.x0-.15-o*.7;z=side||q()<.5?mix(b.z0,b.z1,t):-3+(t-.5)*7}else{z=side>2?b.z1+.15+o*.7:b.z0-.15-o*.7;x=mix(b.x0,b.x1,t)}
    if(noise(x*.55+9,z*.55)<.58)continue;crumbs.push([x,3.0+s*.05,z,q()*6,s*.85,q()*6,0,br])}
   for(let i=0;i<n*.6;i++){const t=q(),s=.08+.22*q()*q(),d=1.3+q()*q()*1.6;let x,z;if(q()<.5){x=q()<.6?b.x0-d:b.x1+d;z=mix(b.z0,b.z1,t)}else{x=mix(b.x0,b.x1,t);z=q()<.5?b.z0-d:b.z1+d}crumbs.push([x,M.ground(x,z)+s*.3,z,q()*6,s,q()*6,0,br])}}
  // screws in the bed, nails in fence, shed and porch
  {const r=rng(99),scr=[],nl=[],b=M.BED,X=-PI/2,sc=(x,y,z,ry,rx=0,s=1)=>scr.push([x,y,z,ry,s,rx,scr.length*1.7]),na=(x,y,z,ry,c,rx=0,s=1)=>nl.push([x+(r()-.5)*.12,y+(r()-.5)*.1,z,ry,s,rx,0,c]),wh=0xcfc9bd,ir=0x6a6460;
   for(const y of[.95,2.35]){for(const z of[b.z0-.2,b.z1+.2]){sc(b.x0-1.06,y,z,-PI/2);sc(b.x1+1.06,y,z,PI/2)}
     for(const x of[b.x0-.2,b.x1+.2]){sc(x,y,b.z0-1.06,PI);sc(x,y,b.z1+1.06,0)}
     for(const d of[-.38,.38]){sc(b.x0+19.4+d,y-.1,b.z0-b.t-.66,PI);sc(b.x0+19.4+d,y-.1,b.z1+b.t+.66,0)}
     for(const x of[7,21]){sc(b.x0+x*.7+2,y-.2,b.z0-1.04,PI);sc(b.x0+x+4,y-.2,b.z1+1.04,0)}for(const z of[-5.6,1.2]){sc(b.x0-1.04,y-.2,z,-PI/2);sc(b.x1+1.04,y-.2,z,PI/2)}}
   {const s=M.BOX;for(const x of[-1,1])for(const z of[-1,1])for(const d of[-1,1])sc(s.x+x*(s.hx-.6)+d*1.3,2.46,s.z+z*(s.hz-.6)+d*1.1*x*z,0,X,1.3)}
   for(let x=-80;x<=80;x+=3.75)for(const y of[4,13])for(const d of[-.75,.75])na(x+d,y,62.04,PI,wh);
   for(let z=-60;z<=62;z+=3.75)for(const y of[4,13])for(const d of[-.75,.75]){na(-80.04,y,z+d,PI/2,wh);na(80.04,y,z+d,-PI/2,wh)}
   {const h=M.SHED;for(const y of[2.2,13,20]){for(let x=h.x0;x<h.x1;x+=3.4){if(x+1.7>h.door[0]&&x+1.7<h.door[1]||y>15)continue;for(const d of[-.8,.8])na(x+1.7+d,y,h.z1-.14,0,ir)}if(y<15)for(let z=h.z0;z<h.z1-1;z+=3.4)for(const d of[-.8,.8])na(h.x0+.14,y,z+1.7+d,-PI/2,ir)}}
   {const p=M.PORCH;for(let x=p.x0;x<p.x1-.5;x+=2.62)for(const d of[-.65,.65])na(x+1.3+d,p.y+.01,p.z1-.35,0,0x7f9799,X);
    for(let i=0;i<M.STEPS.n;i++){const q=M.STEPS,y=p.y*(1-(i+1)/(q.n+1));for(const x of[q.x0+.6,(q.x0+q.x1)/2,q.x1-.6])for(const d of[-.4,.4])na(x+d,y+.01,q.z+(i+.5)*q.d+.1,0,0x7f9799,X)}}
   const G1=conv(merge([conv(tint(place(new T.SphereGeometry(.34,14,4,0,2*PI,0,.5).rotateX(PI/2),0,0,-.27),0xb9b4a6,.38,1)),conv(tint(new T.CircleGeometry(.215,14),0x2b1c12,.95)),...[0,PI/2].map(a=>conv(tint(place(new T.BoxGeometry(.2,.05,.02),0,0,.064,0,0,a),0x1d1a18,.8)))]));
   const G2=conv(tint(place(new T.SphereGeometry(.2,phone?7:9,phone?2:3,0,2*PI,0,.85).rotateX(PI/2),0,0,-.125),0xffffff,.55,0));
   inst(G1,toyMat,scr,false,80);inst(G2,toyMat,nl,false,80)}
  const smooth=(g)=>g;
  inst(smooth(G.clod_lo),toyMat,clods);{const g=new T.IcosahedronGeometry(.8,0),P=g.attributes.position;for(let i=0;i<P.count;i++){const a=P.getX(i),b=P.getY(i),c=P.getZ(i),k=1+.28*sin(a*9.1+b*5.3+c*7.7);P.setXYZ(i,a*k,b*k*.8,c*k)}g.computeVertexNormals();inst(conv(tint(g,0x4a3122,.95)),toyMat,crumbs,false,60)}{const big=stones.filter(s=>s[4]>=1.4);inst(G.stone,toyMat,big);inst(G.stone_lo,toyMat,stones.filter(s=>s[4]<1.4))}
  for(let i=0;i<(phone?230:360);i++){const near=r()<.6,a=r()*6.28,q=8+r()*28;const x=near?M.OAK.x+cos(a)*q:mix(-77,77,r()),z=near?M.OAK.z+sin(a)*q:mix(-36,60,r());if(abs(x)>78||abs(z)>60||hypot(x-M.POOL.x,z-M.POOL.z)<15)continue;const y=M.floorAt(x,z);if(y>4)continue;const[g]=M.grassAt(x,z);leaves.push([x,y+.1+g*.5*r(),z,r()*6,.65+.5*r(),(r()-.5)*.5,(r()-.5)*.6,[0xffffff,0xffd9a0,0xe0a070,0xc8d890][floor(r()*4)]])}
  inst(wild.oakleaf(),plantMat,leaves);
  const ac=[];for(let i=0;i<26;i++){const a=r()*6.28,q=8+r()*13,x=M.OAK.x+cos(a)*q,z=M.OAK.z+sin(a)*q;if(x<-78)continue;ac.push([x,M.ground(x,z)+.25,z,r()*6,.9+.3*r(),1.3+r()*.5])}inst(G.acorn_lo,toyMat,ac);
  // flowers
  const D=[],C=[],K=[];for(let i=0;i<900;i++){const x=mix(-77,77,r()),z=mix(-34,59,r()),[g,t]=M.grassAt(x,z);if(g<.75||hypot(x+12,z-14)<8)continue;const n=noise(x*.1+20,z*.1),y=M.ground(x,z);if(n>.68)D.push([x,y,z,r()*6,.75+.4*r()]);else if(n<.3)C.push([x,y,z,r()*6,.9+.6*r()]);else if(i%11==0)K.push([x,y,z,r()*6,.8+.4*r()])}
  inst(wild.daisy(),plantMat,D.slice(0,phone?70:130));inst(wild.clover(),plantMat,C.slice(0,phone?120:230));inst(wild.dandelion(),plantMat,K);
  const H=[],L=[],Y=[];for(let x=-76;x<78;x+=6.6)if(abs(x-0)>4)(((x*7)|0)%3?H:L).push([x+r()*2,0,58.5+r()*1.5,r()*6,.7+.4*r()]);for(let x=-4;x<46;x+=5.2)if(abs(x-20)>5)H.push([x+r()*2,0,-57.5+r()*2.5,r()*6,.8+.4*r()]);for(let x=-2;x<48;x+=5)if(abs(x-20)>5)L.push([x+r()*2,0,-52+r()*2,r()*6,.55+.25*r()]);
  for(let z=-30;z<58;z+=6)if(abs(z-24)>3)Y.push([77.5,0,z+r()*3,r()*6,.8+.25*r()]);for(let x=-72;x<76;x+=9)Y.push([x+r()*4,0,60.6,r()*6,.8+.3*r()]);for(let x=2;x<44;x+=9)if(abs(x-20)>5)Y.push([x,0,-60.2,r()*6,.9]);
  for(const[x,z]of[[-52,-38],[-54,-32],[-6,-41],[-4,-35]])H.push([x,0,z,r()*6,.8]);
  for(const l of[H,L,Y])for(let i=l.length;i--;)if(l[i][2]>55&&abs(l[i][0]-18)<5.5)l.splice(i,1);
  inst(wild.hosta(),plantMat,H);inst(wild.lavender(),plantMat,L);inst(wild.holly(),plantMat,Y);
  // mushrooms round the stump
  const Q=[];for(let i=0;i<19;i++){const a=i/19*6.28,q=8.5+r()*1.4,x=M.STUMP.x+cos(a)*q,z=M.STUMP.z+sin(a)*q;if(z>60||a>5.2&&a<5.7)continue;Q.push([x,M.ground(x,z)-.05,z,r()*6,.6+r()*1.3,(r()-.5)*.2])}for(const[x,z,s]of[[-52,12,1.4],[-51.4,13.6,.9],[-63,-3,1.2],[-68,41,2.6],[-59.6,50,2.2]])Q.push([x,M.ground(x,z),z,r()*6,s]);inst(phone?G.shroom_lo:G.shroom,toyMat,Q);
  // ---- oak and stump
  {const o=M.OAK,g=new T.CylinderGeometry(1,1,70,64,60,true),P=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<P.count;i++){const y=P.getY(i)+33,a=atan2(P.getX(i),P.getZ(i)),flare=Math.exp(-max(0,y+1)*.22),q=o.r*(.93-.0045*y)+flare*(3.2+3.6*pow(.5+.5*sin(a*5+1),2))+.5*noise(a*3+9,y*.12)+.25*sin(a*7+y*.1);P.setXYZ(i,sin(a)*q,y,cos(a)*q);uv.setXY(i,uv.getX(i)*5,y/11)}g.computeVertexNormals();g.translate(o.x,0,o.z);S.add(cast(new T.Mesh(g,tm('bark',{normalScale:new T.Vector2(1.6,1.6)}))));
   const br=[];for(let i=0;i<9;i++){const a=i*.7+.3,y=38+i*3,l=26+r()*10;br.push(new T.TubeGeometry(new T.CatmullRomCurve3([[o.x,y,o.z],[o.x+cos(a)*l*.45,y+6,o.z+sin(a)*l*.45],[o.x+cos(a)*l,y+7+r()*6,o.z+sin(a)*l]].map(p=>new T.Vector3(...p))),8,1.4-.06*i,7))}const bg=merge(br.map(conv));S.add(cast(new T.Mesh(bg,tm('bark'))));
   const sp=[];for(let i=0;i<(phone?420:700);i++){const a=r()*6.28,u=r()*2-1,q=pow(r(),.35);const x=o.x+cos(a)*sqrt(1-u*u)*42*q,y=60+u*20*q,z=o.z+sin(a)*sqrt(1-u*u)*40*q;sp.push([x,y,z,r()*6,1.5+r()*.8,(r()-.5)*.8,(r()-.5)*.8])}inst(wild.spray(),plantMat,sp);
   const s=M.STUMP,g2=new T.CylinderGeometry(1,1,s.h+2,48,10,true),P2=g2.attributes.position,u2=g2.attributes.uv;for(let i=0;i<P2.count;i++){const y=P2.getY(i)+s.h/2-1,a=atan2(P2.getX(i),P2.getZ(i)),q=s.r+Math.exp(-max(0,y+1)*.6)*(1.6+1.6*sin(a*4)**2)+.3*sin(a*6);P2.setXYZ(i,sin(a)*q,y,cos(a)*q);u2.setXY(i,u2.getX(i)*3,y/11)}g2.computeVertexNormals();g2.translate(s.x,0,s.z);S.add(cast(new T.Mesh(g2,tm('bark'))));
   const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#c79a63';x.fillRect(0,0,512,512);for(let i=0;i<44;i++){x.beginPath();for(let a=0;a<=64;a++){const t=a/64*6.283,q=i*5.8+5*noise(cos(t)*2+3,sin(t)*2+i*.02);x.lineTo(256+cos(t)*q,256+sin(t)*q)}x.strokeStyle=`rgba(92,54,24,${.25+.4*r()})`;x.lineWidth=1+r()*2.4;x.stroke()}x.strokeStyle='#5a3418';x.lineWidth=3;for(let i=0;i<7;i++){const a=r()*6.28;x.beginPath();x.moveTo(256,256);x.lineTo(256+cos(a)*250,256+sin(a)*250);x.stroke()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
   const top=new T.Mesh(new T.CircleGeometry(s.r+.35,48).rotateX(-PI/2),dress(new T.MeshStandardMaterial({map:t,roughness:.9})));top.position.set(s.x,s.h-.0,s.z);S.add(cast(top,false))}
  // ---- pool: three soft rings and water
  {const p=M.POOL,cs=[0x4fb5e6,0xffffff,0xff8f5a],L=[];for(let i=0;i<3;i++)L.push(conv(tint(place(new T.TorusGeometry(p.r,.72,18,90).rotateX(PI/2),p.x,.6+i*1.15,p.z),cs[i],.22,0,(x,y)=>.5+.5*ss(-.2,.6,y))));S.add(cast(new T.Mesh(merge(L),dress(new T.MeshStandardMaterial({vertexColors:true}),{toy:1,frag:`{vec2 q=vW.xz-vec2(${p.x.toFixed(2)},${p.z.toFixed(2)});float a=atan(q.x,q.y),v=(vW.y-.6)/1.15,e=abs(fract(v)-.5)*2.,g=abs(fract(a*.9549+floor(v+.5)*.37)-.5);diffuseColor.rgb*=1.-.3*smoothstep(.0085,.004,g)-.12*smoothstep(.018,.01,g)*step(.012,g);}`, // welded seams, and puckers where the rings press together
     norm:`{vec2 q=vW.xz-vec2(${p.x.toFixed(2)},${p.z.toFixed(2)});float a=atan(q.x,q.y),v=(vW.y-.6)/1.15,e=1.-abs(fract(v)-.5)*2.;float k=smoothstep(.45,1.,e);float s=cos(a*150.+3.*sin(a*23.))*.5+cos(a*97.+2.*sin(a*31.))*.5;vec3 tn=normalize(vec3(q.y,0.,-q.x));float g=fract(a*.9549+floor(v+.5)*.37)-.5;float sm=smoothstep(.035,.0,abs(g))*sign(g)*-.5;normal=normalize(normal+(viewMatrix*vec4(tn*(s*k*.4+sm),0.)).xyz);}`,rough:'roughnessFactor*=.8;'}))));
   const w=new T.Mesh(new T.CircleGeometry(p.r-.3,48).rotateX(-PI/2),dress(new T.MeshStandardMaterial({color:0x2f9fd0,roughness:.05,metalness:0,envMapIntensity:1.6}),{lift:3,frag:`{vec2 q=vW.xz*.55;float a=sin(q.x*2.1+uTime*.9+sin(q.y*1.7+uTime*.6)*1.4),b=sin(q.y*2.4-uTime*.8+sin(q.x*1.9-uTime*.5)*1.5);float c=pow(1.-abs(a*b),6.);diffuseColor.rgb=mix(vec3(.02,.24,.42),vec3(.16,.62,.78),.35+.25*a*b)+c*vec3(.22,.3,.3);}`,norm:`{vec2 q=vW.xz;vec2 d=vec2(cos(q.x*1.6+uTime*1.3+q.y*.5),cos(q.y*1.9-uTime*1.1+q.x*.4))*.05;normal=normalize(normal+(viewMatrix*vec4(d.x,0.,d.y,0.)).xyz);}`}));w.position.set(p.x,p.water,p.z);S.add(cast(w,false))}
  // ---- props
  const put=(n,x,y,z,ry=0,s=1,rx=0,rz=0)=>{const m=toy(n);m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');m.scale.setScalar(s);S.add(m);return m};W.put=put;
  const skin=(m,d)=>{m.material=dress(new T.MeshStandardMaterial({vertexColors:true}),{toy:1,...d,vpre:'varying vec3 vL,vLn;',vend:'vL=position;vLn=normal;',fpre:'varying vec3 vL,vLn;'+TRI+(d.fpre||'')});return m};
  // the boot: grained leather, creases dark, scuffs pale, two rows of thread round the toe cap and one above the sole
  skin(put('boot',M.HOME.x,0,M.HOME.z,M.HOME.ry),{u:{tH:{value:TEX.hide_n}},fpre:'uniform mat3 normalMatrix;uniform sampler2D tH;float gCr=0.,gTh=0.;vec3 gD=vec3(0.);',
    frag:`float up=smoothstep(.75,.95,vL.y);if(up>0.){vec3 w=vLn*vLn;w*=w;w/=w.x+w.y+w.z;vec3 h1=texture2D(tH,vL.zy*.42).xyz,h2=texture2D(tH,vL.xz*.42).xyz,h3=texture2D(tH,vL.xy*.42).xyz;float c=h1.b*w.x+h2.b*w.y+h3.b*w.z;h1=h1*2.-1.;h2=h2*2.-1.;h3=h3*2.-1.;gD=vec3(0.,h1.y,h1.x)*w.x+vec3(h2.x,0.,-h2.y)*w.y+vec3(h3.x,h3.y,0.)*w.z;float c2=texture2D(tH,vec2(vW.x+vW.z,vW.y+vW.z*.4)*.11).b;gCr=c;vec3 k=diffuseColor.rgb*vec3(.86,.93,1.);k*=mix(1.,.5+c,.75)*mix(1.,.55+.9*c2,.5);float sc=smoothstep(.52,.72,texture2D(tH,vec2(vW.x+vW.z,vW.y-vW.z*.4)*.037).b*.6+.25*smoothstep(3.4,4.6,vL.z)+.1);k=mix(k,k*1.35+vec3(.05,.035,.02),sc*.55);
float s1=0.,s2=0.;if(abs(vL.z-2.86)<.36&&vL.y>1.05){float a=atan(vL.x,vL.y-.5),q=vL.z+.16*cos(a*2.),e=min(abs(q-2.75),abs(q-2.98));s1=smoothstep(.05,.03,e)*step(.3,fract(a*7.5));k*=1.-smoothstep(.085,.05,e)*.45;}
if(abs(vL.y-1.02)<.06)s2=smoothstep(.05,.03,abs(vL.y-1.02))*step(.3,fract(atan(vL.x/2.1,(vL.z-.7)/4.)*13.));gTh=max(s1,s2);k=mix(k,vec3(.72,.55,.3),gTh);diffuseColor.rgb=mix(diffuseColor.rgb,k,up);}`,
    norm:`normal=normalize(normal+normalMatrix*gD*.5*(1.-gTh));`,rough:'roughnessFactor=mix(roughnessFactor,mix(.72,.5,gCr),smoothstep(.75,.95,vL.y));'});W.lamps.push([M.HOME.x+2.4,2.6,M.HOME.z+3.2,1.0]);
  skin(put('castle',bx.x+6,bx.sand,bx.z-3,.5),{u:{tS:{value:TEX.sand},tSN:{value:TEX.sand_n}},fpre:'uniform sampler2D tS,tSN;',
    frag:`vec3 g=normalize(vLn),c=triC(tS,g,.29);float up=1.-g.y*g.y,wet=smoothstep(1.6,-.2,vL.y+c.r*.8);diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.9,.9,.95),c*1.02,.72);diffuseColor.rgb*=1.-up*.16*smoothstep(.35,.9,sin(vL.y*7.+c.g*5.)*.5+.5);diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.67,.62),wet*.8);`,norm:'normal=triN(tSN,normal,.29,.75);',rough:'roughnessFactor=.97;'});put('bucket',bx.x-11,bx.sand,bx.z+6,1);put('shovel',bx.x-4,bx.sand+.55,bx.z+7.5,1.9);
  put('can',36.5,M.BED.soil*0+.0,-6,-.0,1.05).visible=false;put('can',39,0,-5.5,2.3);
  put('tap',20,0,-60);put('pot',-13,0,20,0);put('pot',-17.5,1.9,24.5,.6,.75,PI/2-.0,0);
  const water=(x,z,rr,y)=>{const pl=conv(tint(place(new T.LatheGeometry([[0,0],[rr*.8,.05],[rr*1.02,.75],[rr*1.1,.8],[rr*1.06,.62],[rr*.86,-.1],[0,-.12]].map(p=>new T.Vector2(...p)),40),x,y,z),0xc4683d,.85));S.add(cast(new T.Mesh(pl,dress(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),{toy:1}))));
   const w=new T.Mesh(new T.CircleGeometry(rr*.98,32).rotateX(-PI/2),W.pud||=dress(new T.MeshStandardMaterial({color:0x27434a,roughness:.04,envMapIntensity:1.8}),{lift:2,norm:`{vec2 q=vW.xz*3.;float d=0.;normal=normalize(normal+(viewMatrix*vec4(cos(q.x+uTime*2.)*.03,0.,cos(q.y*1.2+uTime*1.7)*.03,0.)).xyz);}`}));w.position.set(x,y+.55,z);S.add(cast(w,false))};
  water(10.5,11.6,1.8,.05);water(20,-55,2.2,.1);water(44,-1.5,1.7,.1);
  // hose
  {const pts=[[21,8.6,-60],[24,3,-57],[30,.35,-52],[40,.35,-44],[43,.35,-30],[39.5,.35,-14],[42,.35,4],[36,.35,13],[24,.35,14.6],[15,.4,13.4],[12.6,1,12.2]];S.add(cast(new T.Mesh(conv(tint(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),160,.36,10),0x4f8f4a,.42)),toyMat)));const n=conv(tint(place(new T.CylinderGeometry(.42,.5,1.1,14),12.2,1.25,12,0,0,1.05),0xc9973e,.3,1));S.add(cast(new T.Mesh(n,toyMat)))}
  // toy blocks as steps to the pool
  {const r=rng(98),cols=['#d8452f','#2f7fc4','#4a9a48','#e9a92c'],wi=TEX.wood.image,face=(ch,c)=>{const N=phone?256:512,u=N/128,k=document.createElement('canvas');k.width=k.height=N;const x=k.getContext('2d');x.save();if(r()<.5){x.translate(N,0);x.rotate(PI/2)}x.drawImage(wi,r()*400,r()*400,420,560,0,0,N,N);x.restore();x.fillStyle='rgba(255,226,178,.42)';x.fillRect(0,0,N,N);
     const ink=document.createElement('canvas');ink.width=ink.height=N;const y=ink.getContext('2d');y.strokeStyle=y.fillStyle=c;y.lineWidth=9*u;y.lineJoin='round';y.strokeRect(12*u,12*u,104*u,104*u);y.lineWidth=1.6*u;y.strokeRect(20*u,20*u,88*u,88*u);y.font=84*u+'px Caprasimo,serif';y.textAlign='center';y.textBaseline='middle';y.fillText(ch,64*u,68*u);
     y.globalCompositeOperation='destination-out';for(let i=0;i<46;i++){y.globalAlpha=.25+.6*r();const e=r()<.7,q=()=>(r()<.5?r()*9+5:N/u-14+r()*9);y.beginPath();y.ellipse((e?q():r()*128)*u,r()*128*u,(.4+r()*1.7)*u,(.3+r()*.8)*u,r()*3,0,7);y.fill()}
     x.globalCompositeOperation='multiply';x.globalAlpha=.35;x.drawImage(ink,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=.86;x.drawImage(ink,0,0);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=phone?2:8;return dress(new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:1.2,roughness:.55}),{vpre:'attribute vec2 ed;varying vec2 vEd;',vend:'vEd=ed;',fpre:'varying vec2 vEd;',frag:'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.44,.26),smoothstep(.3,.9,vEd.x)*.75);'})};
   const blk=(x,y,z,s,ry,a)=>{const g=plank(s,s,s,.16),P=g.attributes.position,uv=g.attributes.uv,K=[[2,1,-1,1],[2,1,1,1],[0,2,1,-1],[0,2,1,1],[0,1,1,1],[0,1,-1,1]],n=P.count/6;for(let i=0;i<P.count;i++){const q=K[i/n|0];uv.setXY(i,.5+q[2]*P.getComponent(i,q[0])/s,.5+q[3]*P.getComponent(i,q[1])/s)}
     const m=cast(new T.Mesh(g,[...a].map((c,i)=>face(c,cols[(i+a.charCodeAt(0))%4]))));m.position.set(x,y+s/2,z);m.rotation.y=ry;S.add(m)};
   blk(42,-.9,34.6,2.8,0,'WINDUP');blk(39.6,0,32.4,2.8,.5,'ACRESB');blk(-24.5,.0,-36.5,2.4,.3,'POPNAN');blk(47.5,0,53,2.8,.9,'TULLYQ')}
  // laundry line
  {const L=[];for(const x of[33,75])L.push(place(new T.CylinderGeometry(.6,.6,36,12),x,18,18));L.push(new T.TubeGeometry(new T.CatmullRomCurve3([[33,35.6,18],[54,33.4,18],[75,35.6,18]].map(p=>new T.Vector3(...p))),30,.12,5));S.add(cast(new T.Mesh(merge(L.map(g=>conv(tint(g,0xd9d4c8,.6)))),toyMat)));
   const sheet=(x,w,h,c1,c2)=>{const g=new T.PlaneGeometry(w,h,24,16);const m=dress(new T.MeshStandardMaterial({color:c1,side:T.DoubleSide,roughness:.95}),{u:{uC2:{value:new T.Color(c2)}},fpre:'uniform vec3 uC2;',wind:`{float d=${(h/2).toFixed(1)}-position.y;transformed.z+=sin(position.x*.5+uTime*1.3)*d*.07*(.4+uWind)+d*d*.012*uWind*sin(uTime*.6);}`,frag:'gLeaf=.8;if(mod(vW.x,2.6)<1.)diffuseColor.rgb=mix(diffuseColor.rgb,uC2,.8);',norm:'if(!gl_FrontFacing)normal=-normal;'});const q=cast(new T.Mesh(g,m));q.position.set(x,34-h/2-.4,18);S.add(q)};
   sheet(43,14,17,0xf6f0e2,0x7fa6c9);sheet(58,10,12,0xf3d9a6,0xd9705a);
   // basket
   const g=new T.CylinderGeometry(5.2,4.3,4.4,48,14,true),P=g.attributes.position;for(let i=0;i<P.count;i++){const a=atan2(P.getX(i),P.getZ(i)),k=1+.02*sin(a*36+(floor((P.getY(i)+2.2)/.32)&1)*PI);P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k)}g.computeVertexNormals();S.add(cast(new T.Mesh(place(g,41,2.2,15),dress(new T.MeshStandardMaterial({color:0xc89a5c,roughness:.9,side:T.DoubleSide}),{frag:'float bk=step(.5,fract(vW.y*1.6));float an=atan(vW.x-41.,vW.z-15.);diffuseColor.rgb*=.62+.38*smoothstep(-1.,.4,sin(an*36.+bk*3.14159));'}))));
   const cl2=new T.SphereGeometry(4.4,28,14,0,6.3,0,1.5);const Pc=cl2.attributes.position;for(let i=0;i<Pc.count;i++)Pc.setY(i,Pc.getY(i)*.42+.6*noise(Pc.getX(i)*.7+5,Pc.getZ(i)*.7));cl2.computeVertexNormals();S.add(cast(new T.Mesh(place(cl2,41,3.3,15),dress(new T.MeshStandardMaterial({color:0xf2ece0,roughness:.95})))))}
  // market under the porch: shoebox counter, spool stools, thread racks, lights
  {const [cx,cz]=M.SPOT.calico;const L=[];const bxm=(w,h,d,x,y,z,c,ro=.8,ry=0)=>L.push(conv(tint(place(plank(w,h,d,.06),x,y,z,ry),c,ro,0,(a,b)=>.6+.4*ss(0,.8,b))));
   bxm(5.6,1.15,1.5,cx,.58,cz+1.15,0xd9774e);bxm(6,.2,1.9,cx,1.24,cz+1.15,0xf1dcb0);bxm(7.4,.25,3,cx,4.9,cz+.4,0x5a86a8);for(const x of[-3.4,3.4])bxm(.28,5,.28,cx+x,2.5,cz+1.7,0xe0b060);
   for(let i=0;i<8;i++)bxm(.92,.06,1.5,cx-3.25+i*.93,4.75-.18,cz+2.35,i&1?0xf6ecd8:0xc8432f,.95);
   bxm(7,3.2,.4,cx,1.6,cz-2.9,0xb98a5a);bxm(7,.16,1.4,cx,3.22,cz-2.6,0xe0b060);S.add(cast(new T.Mesh(merge(L),toyMat)));
   for(let i=0;i<5;i++)put('spool',cx-2.6+i*1.3,3.75,cz-2.6,0,.62);put('spool',cx-3.9,.5,cz+3.1,0,.95);put('spool',cx+4.3,.5,cz+2.6,0,.95);put('thimble',cx+2.2,1.34,cz+1.2,0,.6);put('v_radish',cx-2.1,1.62,cz+1.3,1,.6);put('v_tomato',cx-1.35,1.7,cz+1.05,1,.55);
   for(let i=0;i<9;i++){const x=cx-5.2+i*1.3,y=5.3-.55*sin(i/8*PI);const b=conv(tint(place(new T.SphereGeometry(.16,10,8),x,y,cz+1.9),0xffe2a0,.3));S.add(new T.Mesh(b,W.bulb||=new T.MeshBasicMaterial({color:new T.Color(2.4,1.7,.8)})))}W.lamps.push([cx,4.2,cz+1.6,1.3]);
   W.lamps.push([M.STUMP.x+6,3,M.STUMP.z-4,.9],[59,9,-50,.8],[M.BOX.x+2,3.4,M.BOX.z,.6],[-30,20,-56,2.6])}
  // window of the house, warm at night
  {const m=new T.MeshStandardMaterial({color:0x9fc0cc,roughness:.08,envMapIntensity:1.4,emissive:0xffb45a,emissiveIntensity:0});W.window=m;for(const x of[-43,-16]){const w=new T.Mesh(new T.PlaneGeometry(11,15),m);w.position.set(x,24,-61.8);S.add(w);const L=[];for(const a of[-5.9,0,5.9])L.push(place(plank(a?1.2:.5,16.5,.8,.1),x+a,24,-61.6));for(const b of[-8,0,8])L.push(place(plank(13,b?1.3:.5,.9,.1),x,24+b,-61.5));S.add(cast(new T.Mesh(merge(L),worn(0xf4efe2,.1))))}const g=new T.Mesh(new T.PlaneGeometry(8,12),m);g.position.set(-30,28,-61.4);S.add(g)}
  // porch basket for Nana
  {const[x,z]=M.SPOT.basket;const g=new T.CylinderGeometry(2.1,1.6,1.9,36,10,true),P=g.attributes.position;for(let i=0;i<P.count;i++){const a=atan2(P.getX(i),P.getZ(i)),k=1+.03*sin(a*24+(floor((P.getY(i)+1)/.2)&1)*PI);P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k)}g.computeVertexNormals();const mm=dress(new T.MeshStandardMaterial({color:0xd9a860,roughness:.85,side:T.DoubleSide}));S.add(cast(new T.Mesh(place(g,x,.95,z),mm)));S.add(cast(new T.Mesh(place(new T.CircleGeometry(1.7,24).rotateX(-PI/2),x,.15,z),mm)));S.add(cast(new T.Mesh(place(new T.TorusGeometry(2,.12,8,30,PI),x,1.9,z),mm)))}
  // junk in the shed
  put('pot',74,13.3,-57,0,1.1);put('pot',68,13.3,-56,1,.8);put('bucket',55,0,-56,1,1.2);put('pot',75,0,-45,1,1.2);
  // crayons, marbles and lost things that dress the yard
  {const cr=(x,z,ry,c,s=1)=>{const y=M.floorAt(x,z)+.36*s;const L=[conv(tint(new T.CylinderGeometry(.36,.36,4.2,18).rotateX(PI/2),c,.55)),conv(tint(place(new T.CylinderGeometry(.12,.33,.7,18).rotateX(PI/2),0,0,2.45),c,.4)),conv(tint(place(new T.CylinderGeometry(.375,.375,3.3,18,1,true).rotateX(PI/2),0,0,-.2),new T.Color(c).lerp(new T.Color(0xffffff),.25).getHex(),.85))];const m=cast(new T.Mesh(merge(L),toyMat));m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(s);S.add(m)};
   cr(-1,33,.6,0xd8452f);cr(-13,28,2,0x2f7fc4);cr(28,28,1.1,0x4a9a48);cr(-26,-6,.2,0xe9a92c);cr(48,20,2.6,0x8a5fc0);cr(-44,-12,1.2,0xe0709a)}
  // backdrop
  scene.add(sky());
  // grass
  W.grass=[grass(phone?11000:40000,phone?34:46,phone?1.45:1.1,1),grass(phone?6500:24000,150,phone?3.8:2.7,0)];for(const g of W.grass){g.userData.u.uGrass.value=W.grassTex;scene.add(g)}
  return S;
}
export const SKY={top:{value:new T.Color},hor:{value:new T.Color},sun:{value:new T.Vector3(0,1,0)},sunC:{value:new T.Color},trees:{value:new T.Color},stars:{value:0}};
function sky(){
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{...SKY,uTime:U.uTime},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
   fragmentShader:`varying vec3 d;uniform vec3 top,hor,sun,sunC,trees;uniform float stars,uTime;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*n(p);p=p*2.03+7.;w*=.5;}return a;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.55));float s=max(dot(v,sun),0.);
vec2 q=v.xz/(v.y+.18)*1.5+uTime*.004;float cl=smoothstep(.48,.78,fb(q));c=mix(c,mix(hor*1.05,sunC*1.1+hor*.5,.35+.4*s),cl*smoothstep(.02,.2,v.y)*.75);
c+=sunC*(pow(s,900.)*14.+pow(s,24.)*.35+pow(s,5.)*.12);
if(stars>0.){vec2 g=vec2(atan(v.z,v.x)*60.,v.y*90.);vec2 i=floor(g);float r=h(i);c+=stars*step(.985,r)*smoothstep(.35,.0,length(fract(g)-.5))*(.5+.5*sin(uTime*2.+r*90.))*vec3(1.,.95,.8);}
float a=atan(v.z,v.x);float t1=.2+.13*fb(vec2(a*5.+3.,1.))+.05*fb(vec2(a*22.,4.)),t2=.13+.1*fb(vec2(a*7.+11.,2.))+.035*fb(vec2(a*30.,9.));
float lf=fb(vec2(a*34.,v.y*40.));vec3 tc=trees*(.65+.75*lf);c=mix(c,mix(tc,hor,.45),smoothstep(.02,-.02,v.y-t1));c=mix(c,mix(tc*.8,hor,.18),smoothstep(.015,-.015,v.y-t2));
gl_FragColor=vec4(c,1.);}`});
  const k=new T.Mesh(new T.SphereGeometry(500,32,24),m);k.frustumCulled=false;k.renderOrder=-9;W.sky=k;return k;
}
