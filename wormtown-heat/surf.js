// surfaces and evening light for the whole city. Real-scale material sheets, walls with windows you can look into, and the sheet of
// shadows and sky light that is worked out for each 400 m square from the scanned buildings and trees.
'use strict';
// ---------------------------------------------------------------- material sheets (the rebuilt block uses the same ones)
const LAY = { brick: 0, stucco: 1, asphalt: 2, walk: 3, roof: 4, tar: 5, corr: 6, paver: 7, paint: 8, galv: 9, tile: 10, sign: 11, mark: 12, grass: 13, shingle: 14, siding: 15, seam: 16, conc: 17, bark: 18, stone: 19, dirt: 20, lit: 21, gloss: 22, metal: 23, cloth: 24, pbrick: 25, eifs: 26, block: 27, panel: 28, ashlar: 29, carved: 30 };
const SHEET = [2.03, 4, 5, 3, 6, 6, 1, 1.6, 2, 2, 1.2, 1, 3, 2.5, 1.8, 1.2, 1.6, 3, 1, 3.2, 3, 2, 2, 2, 2, 2.03, 5, 5, 5, 5, 5];
const SURF = (() => {
  const I = window.SHEETS, N = 21, sheet = (a, b) => {
    const s = a.width, na = Math.round(a.height / s), c = canv(s, s, () => { }), g = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(s * s * 4 * N);
    for (let i = 0; i < N; i++) { g.drawImage(i < na ? a : b, 0, -(i < na ? i : i - na) * s); d.set(g.getImageData(0, 0, s, s).data, i * s * s * 4); } if (a === I.tc) for (let y = 0, o = 15 * s * s * 4; y < s; y++, o += s * 4) for (let k = 0; k < 3; k++) { let m = 0; for (let x = k; x < s * 4; x += 4) m += d[o + x]; m /= s; for (let x = k; x < s * 4; x += 4) d[o + x] = m + 5 + (d[o + x] - m) * .22; } drop(c); a.src = b.src = '';
    const t = new T3.DataTexture2DArray(d, s, s, N); t.format = T3.RGBAFormat; t.type = T3.UnsignedByteType; t.wrapS = t.wrapT = T3.RepeatWrapping; t.minFilter = T3.LinearMipmapLinearFilter; t.magFilter = T3.LinearFilter; t.generateMipmaps = true; t.anisotropy = LITE ? 4 : 8; t.needsUpdate = true; if (LITE) t.onUpdate = () => { t.image.data = null; }; return t;
  };
  const r = { tC: { value: sheet(I.tc, I.tc2) }, tN: { value: sheet(I.tn, I.tn2) } }; window.SHEETS = null; return r;
})();
const SGL = `precision highp sampler2DArray; uniform sampler2DArray tC,tN;
float bh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*37.7); } float bn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+1.),f.x),f.y); }
vec3 sC(float l,vec2 u){ vec3 c=texture(tC,vec3(u.x,1.-u.y,l)).rgb; return c*c; } vec3 sN(float l,vec2 u){ return texture(tN,vec3(u.x,1.-u.y,l)).rgb; }
vec3 sCg(float l,vec2 u,vec2 a,vec2 b){ vec3 c=textureGrad(tC,vec3(u.x,1.-u.y,l),vec2(a.x,-a.y),vec2(b.x,-b.y)).rgb; return c*c; } vec3 sNg(float l,vec2 u,vec2 a,vec2 b){ return textureGrad(tN,vec3(u.x,1.-u.y,l),vec2(a.x,-a.y),vec2(b.x,-b.y)).rgb; }
vec3 wNm; float wRo,wMe; vec3 wEm;\n`;
// ---------------------------------------------------------------- solid surfaces: everything that isn't a window wall, in one mesh per square
// aC holds colour and sheet number, normal.w marks roofs that take their colour from the survey picture.
const PHOTO = { pm: { value: null }, pw: { value: 0 }, org: { value: new T3.Vector2() } };
function solidMat(pu = PHOTO, o = {}) {
  const m = std(Object.assign({ roughness: 1, metalness: 1 }, o)); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, SURF, pu);
    s.vertexShader = 'attribute vec4 aC; varying vec3 vC,vW; varying vec2 vS; varying float vL,vR;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vC=aC.rgb/255.; vC*=vC; vL=aC.w; vS=uv; vR=step(.5,laynum); vec4 cw=vec4(position,1.);
      #ifdef USE_INSTANCING
      cw=instanceMatrix*cw;
      #ifdef USE_INSTANCING_COLOR
      vC*=instanceColor;
      #endif
      #endif
      vW=(modelMatrix*cw).xyz;`).replace('#include <color_vertex>', '').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(normal);').replace('void main() {', 'attribute float aLn;\nvoid main() { float laynum=aLn;');
    s.fragmentShader = SGL + 'varying vec3 vC,vW; varying vec2 vS; varying float vL,vR; uniform sampler2D pm; uniform float pw; uniform vec2 org;\n' + s.fragmentShader.replace('#include <map_fragment>', `
      float ly=floor(vL+.5); bool pb=ly==25.; if(pb) ly=0.; float lz=min(ly,20.); vec3 tx=sC(lz,vS); wNm=sN(lz,vS); wRo=clamp(wNm.b,.05,1.); wMe=0.; wEm=vec3(0.); vec3 up=abs(normalize(cross(dFdx(vW),dFdy(vW)))); vec3 tn=vC;
      if(pb) tx=vec3(mix(.95,dot(tx,vec3(.547)),.62)); else if(ly==0.){ tx=mix(vec3(dot(tx,vec3(.333))),tx,.55); tx=mix(vec3(.6),tx,.72); } else if(ly==1.) tx=mix(vec3(.72),tx,.5);      // painted brick keeps the joints but not the brick colour
      if(ly<21.){
        if(ly==14.||ly==4.||ly==5.||ly==0.||ly==17.||ly==3.){ vec3 t2=sC(lz,vS*.21+.37); tx*=.62+.38*dot(t2,vec3(.33))/(ly==14.?.36:.52); }
        if(vR>.5&&pw>.5){ vec2 q=(vW.xz-org)/${(1280).toFixed(1)}; vec3 ph=texture2D(pm,vec2(q.x,1.-q.y)).rgb; ph*=ph; float on=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.); float pl=dot(ph,vec3(.33)); ph=mix(vec3(pl),ph,.75); tn=mix(tn,clamp(ph*(ly==14.?2.5:2.1),vec3(.035),vec3(1.25)),on*.88); }
        float a=bn(vW.xz*.23+vW.y*.19), b=bn(vW.xz*1.4+vW.y*1.1); tx*=tn*(.82+.36*mix(a,b,.35));
        if(ly==9.||ly==16.) wMe=ly==9.?.5:.25; if(ly==6.) wMe=.3;
        if(up.y<.5){ float sk=bn(vec2((vW.x+vW.z)*3.1,vW.y*.35)); tx*=1.-.16*smoothstep(.55,.95,sk); }
        if(ly==4.||ly==5.){ float wt=smoothstep(.62,.8,bn(vW.xz*.3+3.))*smoothstep(.35,.75,b); wRo=mix(wRo,.12,wt*.7); tx*=1.-.35*wt; }
      } else if(ly==21.){ tx=vC*.4; wEm=vC*1.6; wRo=.5; wNm=vec3(.5,.5,.5); } else if(ly==22.){ tx=vC*.5; wRo=.06; wNm=vec3(.5); } else if(ly==23.){ tx=vC*(.9+.2*bn(vW.xz*3.+vW.y)); wRo=.34; wMe=.75; wNm=vec3(.5); } else if(ly>28.5){ // cut limestone: courses with fine joints, or carved and smooth. vS is a fifth of a metre
        vec2 m=vS*5.; float fg=length(fwidth(vW)); float a=bn(vW.xz*.9+vW.y*.7), b=bn(vec2((vW.x+vW.z)*5.,vW.y*.6)); tx=vC*(.90+.14*a); float nr=1.-smoothstep(.004,.02,fg); vec3 gp=vW*90.; tx*=1.+(bn(gp.xz+gp.y)-.5)*.10*nr; wNm=vec3(.5); wRo=.82;
        if(ly<29.5){ vec2 cl=vec2(1.15,.46), q=m/cl; q.x+=.5*mod(floor(q.y),2.); vec2 fw=max(fwidth(m),vec2(1e-4)), d=(.5-abs(fract(q)-.5))*cl, jt=(1.-smoothstep(vec2(.006),.006+fw,d))*min(vec2(1.),.012/fw); float bl=1.-smoothstep(.3,1.2,max(fw.x/cl.x,fw.y/cl.y)); tx*=1.+(bh(floor(q)+5.)-.5)*.13*bl; tx*=1.-.42*max(jt.x*.7,jt.y); wNm.xy+=sign(fract(q)-.5)*jt*-.16*bl; }
        tx*=1.-.20*smoothstep(.5,.95,b)*step(up.y,.5); tx=mix(tx,tx*vec3(.80,.78,.72),smoothstep(.55,.9,a)*.35); }
      else if(ly>25.5){ // big-store walls, drawn here: smooth stucco with reveal joints, painted block, flat sign panel. vS is a fifth of a metre
        vec2 m=vS*5., fw=max(fwidth(m),vec2(1e-4)), cl=ly==27.?vec2(.406,.203):vec2(4.8,2.4), q=m/cl; if(ly==27.) q.x+=.5*mod(floor(q.y),2.); vec2 d=(.5-abs(fract(q)-.5))*cl; float jw=ly==27.?.006:.011; vec2 jt=(1.-smoothstep(vec2(jw),jw+fw,d))*min(vec2(1.),jw*2./fw); float j=ly==28.?0.:max(jt.x,jt.y);
        float nr=1.-smoothstep(.3,1.2,max(fw.x,fw.y)*70.), bl=1.-smoothstep(.25,1.,max(fw.x/cl.x,fw.y/cl.y)); tx=vC*(.97+.06*bn(vW.xz*.13+vW.y*.11));
        if(ly<28.) tx*=1.+(bn(m*70.)-.5)*.14*nr; if(ly==27.) tx*=1.+(bh(floor(q)+3.)-.5)*.07*bl; tx*=1.-(ly==27.?.20:.34)*j;
        wRo=ly==28.?.5:.92; wNm=vec3(.5); if(ly<28.) wNm.xy+=sign(fract(q)-.5)*jt*-.12*bl; }
      else { tx=vC*(.8+.3*bn(vS*vec2(60.,60.))); wRo=.95; wNm=vec3(.5); }
      diffuseColor.rgb=tx;`).replace('#include <color_fragment>', '').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=wRo;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=wMe;')
      .replace('#include <normal_fragment_maps>', `{ vec3 ng=normal; vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); vec2 s0=dFdx(vS),s1=dFdy(vS); vec3 T=q0*s1.y-q1*s0.y, B=q1*s0.x-q0*s1.x; float dt=s0.x*s1.y-s1.x*s0.y; T*=sign(dt); B*=sign(dt); float il=max(dot(T,T),dot(B,B)); if(il>0.){ il=inversesqrt(il); vec2 nx=wNm.xy*2.-1.; float far=1.-smoothstep(16.,80.,length(vViewPosition)); normal=normalize(ng*max(sqrt(1.-min(dot(nx,nx),.9)),.3)+(T*nx.x+B*nx.y)*il*far); } }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=wEm;');
  }; m.customProgramCacheKey = () => 'solid'; return m;
}
// Mesh builder that packs many materials into one mesh. SB(shared, sheet, scale u, scale v, takes roof colour)
const pack = () => ({ p: [], n: [], u: [], c: [], i: [], l: [] });
class SB extends GB {
  constructor(sh, k, su = 1, sv = su, ph = 0) { super(); this.p = sh.p; this.n = sh.n; this.u = sh.u; this.c = sh.c; this.i = sh.i; this.l = sh.l; this.k = LAY[k]; this.su = su; this.sv = sv; this.ph = ph; this.w = 1 / SHEET[this.k]; }
  v(x, y, z, nx, ny, nz, u, v, c) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u * this.su, v * this.sv); this.c.push(c[0], c[1], c[2]); this.l.push(this.k, this.ph); return this.p.length / 3 - 1; }
  tri(a, b, c, col) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = hyp(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const w = this.w / this.su, w2 = this.w / this.sv, f = q => Math.abs(ny) > .7 ? [q[0] * w, q[2] * w2] : Math.abs(nx) > Math.abs(nz) ? [q[2] * w, q[1] * w2] : [q[0] * w, q[1] * w2]; const k = [a, b, c].map(q => this.v(...q, nx, ny, nz, ...f(q), col)); this.t(...k);
  }
}
const q8 = v => Math.round(Math.sqrt(clamp(v, 0, 1)) * 255);
function packGeo(s) {
  if (!s.i.length) return null; const n = s.p.length / 3, g = new T3.BufferGeometry(), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), L = new Uint8Array(n);
  for (let i = 0; i < n; i++) { N[i * 4] = s.n[i * 3] * 127; N[i * 4 + 1] = s.n[i * 3 + 1] * 127; N[i * 4 + 2] = s.n[i * 3 + 2] * 127; C[i * 4] = q8(s.c[i * 3]); C[i * 4 + 1] = q8(s.c[i * 3 + 1]); C[i * 4 + 2] = q8(s.c[i * 3 + 2]); C[i * 4 + 3] = s.l[i * 2]; L[i] = s.l[i * 2 + 1]; }
  g.setAttribute('position', new T3.Float32BufferAttribute(s.p, 3)); g.setAttribute('normal', new T3.BufferAttribute(N, 4, true)); g.setAttribute('uv', new T3.Float32BufferAttribute(s.u, 2)); g.setAttribute('aC', new T3.BufferAttribute(C, 4)); g.setAttribute('aLn', new T3.BufferAttribute(L, 1)); g.setIndex(s.i); g.computeBoundingSphere(); for (const k in s) s[k].length = 0; return g;
}
const MATSB = {        // old material name -> sheet, and how its texture coordinates turn into sheet units
  brickp: ['brick', 14.4 / 2.03, 5.6 / 2.03], pbrick: ['pbrick', 14.4 / 2.03, 5.6 / 2.03], stone: ['stone', 4, 2.125], stuccoP: ['stucco', 1.25], sidep: ['siding', 2.5, 1.333], metalp: ['seam', 15, 6.25], trim: ['paint', 2.5], dark: ['paint', 2.5], cloth: ['cloth', 2.5], roof: ['shingle', 1.916, 1.916, 1], seam: ['seam', 1.136, 1.136, 1], awm: ['seam', 1.136], aws: ['shingle', 1.916], flat: ['roof', 2, 2, 1], dome: ['galv', 1], gloss: ['gloss', 1], lit: ['lit', 1], steel: ['metal', 1], galv: ['galv', 1], conc: ['conc', 4 / 3], eifs: ['eifs', 1], cblock: ['block', 1], spanel: ['panel', 1], ashlar: ['ashlar', 1], carved: ['carved', 1], kerb: ['walk', 1], corr: ['corr', 1], tar: ['tar', 1]
};
// ---------------------------------------------------------------- window walls
const WSTY = { siding: 0, sidingF: 0, ranch: 1, ranchF: 1, brick: 2, brickF: 2, stone: 4, stucco: 5, metal: 6, office: 8, glass: 9, front: 10, pane: 11, paneS: 12, apart: 13 }, WLAY = { siding: 'siding', ranch: 'brick', brick: 'brick', stone: 'stone', stucco: 'stucco', metal: 'seam', office: 'stucco' };
class WB {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.w = []; this.i = []; }
  // corners in order bottom-left, bottom-right, top-right, top-left as seen from outside, with metre coordinates
  quad(P, U, n, c, W, H, sty, seed, blank = 31) { const b = this.p.length / 3; P.forEach((q, k) => { this.p.push(q[0], q[1], q[2]); this.n.push(n[0], n[1], n[2]); this.u.push(U[k][0], U[k][1]); this.c.push(c[0], c[1], c[2], sty + 16 * 0); this.w.push(Math.min(65535, W * 100), Math.min(65535, H * 100), seed, Math.min(blank, 65535)); }); for (let k = 2; k < P.length; k++) this.i.push(b, b + k - 1, b + k); }
  geo() {
    if (!this.i.length) return null; const n = this.p.length / 3, g = new T3.BufferGeometry(), N = new Int8Array(n * 4), C = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { N[i * 4 + k] = this.n[i * 3 + k] * 127; C[i * 4 + k] = q8(this.c[i * 4 + k]); } C[i * 4 + 3] = this.c[i * 4 + 3]; }
    g.setAttribute('position', new T3.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T3.BufferAttribute(N, 4, true)); g.setAttribute('uv', new T3.Float32BufferAttribute(this.u, 2)); g.setAttribute('aC', new T3.BufferAttribute(C, 4)); g.setAttribute('aW', new T3.BufferAttribute(new Uint16Array(this.w), 4)); g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}
const WALLGL = `varying vec3 vC,vW,vN; varying vec2 vU; varying vec4 vK; varying float vY;
// sheet, bay width, floor height, chance of a window
const vec4 A0[14]=vec4[14](vec4(15.,3.5,2.8,.80),vec4(0.,3.5,2.8,.80),vec4(0.,3.9,3.6,.82),vec4(0.,4.,3.,0.),vec4(19.,3.2,3.6,1.),vec4(1.,5.,5.,0.),vec4(16.,6.,5.,.75),vec4(16.,6.,5.,0.),vec4(1.,3.5,3.5,1.),vec4(1.,1.55,3.7,1.),vec4(10.,3.,9.,1.),vec4(8.,99.,99.,1.),vec4(8.,99.,99.,1.),vec4(0.,3.4,2.9,.92));
// opening width, height, sill height, kind: 0 house 1 commercial 2 ribbon 3 curtain 4 shop front 5 works
const vec4 A1[14]=vec4[14](vec4(.95,1.40,.85,0.),vec4(1.05,1.35,.85,0.),vec4(1.25,1.75,.95,1.),vec4(0.),vec4(1.2,1.9,.95,1.),vec4(0.),vec4(3.3,3.4,0.,5.),vec4(0.),vec4(3.05,1.65,.85,2.),vec4(1.49,3.45,.12,3.),vec4(2.86,2.55,.42,4.),vec4(99.,99.,0.,6.),vec4(99.,99.,0.,7.),vec4(1.5,1.35,.85,0.));
vec3 room(vec2 p,vec2 S,vec3 r,float id,float shop,out float cov){
  float h1=bh(vec2(id,1.7)),h2=bh(vec2(id,2.3)),h3=bh(vec2(id,3.1)),h4=bh(vec2(id,4.9)); float D=shop>.5?6.5:3.4; vec2 lw=shop>.5?vec2(-1.5,-.5):vec2(-1.2,-.9), hw=S+(shop>.5?vec2(1.5,.7):vec2(1.2,.75)); vec3 d=vec3(r.xy,max(r.z,.02)); cov=0.;
  vec2 tb=max((hw-p)/d.xy,(lw-p)/d.xy); float tz=D/d.z,k=min(tz,min(tb.x,tb.y)); vec3 q=vec3(p,0.)+d*k; vec3 wl=mix(vec3(.42,.36,.27),vec3(.30,.33,.31),h1); float lit=shop>.5?1.:step(.66,h4);
  vec3 rm=k==tz?wl:(k==tb.y?(d.y>0.?vec3(.52):mix(vec3(.20,.12,.07),vec3(.26,.24,.21),shop)):wl*.8); vec3 em=vec3(0.);
  if(shop>.5){
    if(k<tb.y||k==tz){ vec2 g=k==tz?q.xy:q.zy; g.x+=h3*7.; float kind=floor(h2*4.99), ed=max(fwidth(g.x),fwidth(g.y));
      vec3 pal=mix(vec3(.30,.25,.20),vec3(.13,.17,.22),step(.5,h4));
      if(kind<1.){ float rh=1.9; vec2 c=vec2(floor(g.x*5.+floor(g.y*rh)*.37),floor(g.y*rh)); float sh=fract(g.y*rh),hb=bh(c+7.+id); vec3 pa=mix(vec3(.34,.27,.19),vec3(.15,.16,.18),step(.5,hb)); pa=mix(pa,vec3(.46,.43,.37),step(.8,hb)); vec3 gd=mix(vec3(.17,.135,.10),pa,.5)*(.7+.45*bh(c+1.)); float gx=step(.10,fract(g.x*5.+c.y*.37))*step(sh,.22+.5*bh(c+3.))*step(.18,bh(c+11.)); rm=mix(rm,mix(vec3(.12,.09,.065),gd,gx),step(-.1,g.y)*step(g.y,1.9)); }
      else if(kind<2.){ // clothes on rails, a mirror now and then
        float bay=floor(g.x/1.7), u=fract(g.x/1.7)*1.7; float n=floor(u*13.); float hb=bh(vec2(n+bay*19.,id)); float len=.55+.35*bh(vec2(bay,id+2.)); float in_=step(.12,u)*step(u,1.58); vec3 cl=mix(mix(vec3(.10,.11,.14),vec3(.42,.38,.32),step(.45,hb)),vec3(.30,.12,.10),step(.88,hb)); cl=mix(cl,vec3(.22,.20,.18),smoothstep(.05,.2,ed)); cl*=.65+.5*sin(fract(u*13.)*3.14); float top=1.5; rm=mix(rm,cl,in_*step(g.y,top)*step(top-len,g.y)*step(.2,bh(vec2(bay,id)))); rm=mix(rm,vec3(.25,.24,.22),in_*step(abs(g.y-top-.03),.018)); rm*=1.-.35*step(g.y,.12); }
      else if(kind<3.){ // a counter, pictures and a panelled lower wall
        rm=mix(rm,pal*.75,step(g.y,.95)); rm*=1.-.3*step(abs(g.y-.95),.03); float bay=floor(g.x/1.5); vec2 f=vec2(fract(g.x/1.5)*1.5-.75,g.y-1.55); vec2 hs=vec2(.18+.25*bh(vec2(bay,id)),.2+.14*bh(vec2(bay,id+1.))); float fr=max(abs(f.x)-hs.x,abs(f.y)-hs.y); vec3 art=mix(vec3(.36,.30,.22),vec3(.16,.22,.25),bh(vec2(bay,id+3.)))*(.7+.6*bn(g*5.+id)); rm=mix(rm,mix(art,vec3(.07,.05,.04),step(-.035,fr)),step(fr,0.)*step(.25,bh(vec2(bay,id+4.)))); }
      else if(kind<4.){ // low tables with goods, a banded wall
        rm=mix(rm,rm*.72+pal*.22,step(1.2,g.y)); float bay=floor(g.x/1.9), u=fract(g.x/1.9)*1.9-.95; float tb2=step(abs(u),.72); rm=mix(rm,vec3(.20,.13,.08),tb2*step(abs(g.y-.72),.04)); rm=mix(rm,rm*.45,tb2*step(g.y,.68)); float m=floor((u+.95)*4.), hb=bh(vec2(m+bay*7.,id+5.)); float gh=.08+.36*hb; rm=mix(rm,mix(vec3(.42,.38,.31),pal,step(.5,fract(hb*7.)))*(.75+.4*fract(hb*13.)),tb2*step(.76,g.y)*step(g.y,.76+gh)*step(.12,fract((u+.95)*4.))); }
      else { rm=mix(rm,vec3(.34,.33,.30),.5); float bay=floor(g.x/2.4), u=fract(g.x/2.4)*2.4; float dr=max(abs(u-1.2)-.45,abs(g.y-1.0)-1.05); rm=mix(rm,vec3(.16,.10,.06)*(1.-.4*step(-.05,dr)),step(dr,0.)*step(.55,bh(vec2(bay,id)))); rm*=1.-.35*step(g.y,.1); } }
    if(k==tb.y&&d.y>0.){ vec2 g=vec2(q.x*.5,q.z*.45); em=vec3(1.,.86,.62)*2.6*smoothstep(.16,.10,abs(fract(g.x)-.5))*smoothstep(.36,.30,abs(fract(g.y)-.5)); }
  } else if(k==tz){ vec2 g=q.xy; float pc=step(abs(g.x-S.x*(.2+.6*h2)),.36)*step(abs(g.y-S.y*.62),.28); rm=mix(rm,mix(vec3(.28,.12,.08),vec3(.10,.18,.24),h3),pc); rm=mix(rm,vec3(.09,.06,.045),step(g.y,.15)*step(abs(g.x-S.x*h3),.8)); }
  vec3 lg=mix(vec3(.13,.145,.17)*exp(-q.z*.42),(shop>.5?vec3(1.15,.86,.52):vec3(1.7,1.12,.56))*(1.05-(shop>.5?.09:.2)*abs(q.z-1.6)),lit); vec3 col=rm*lg+em;
  if(shop>.5){ col*=k==tz||k!=tb.y?mix(1.,.42,smoothstep(1.7,4.2,q.y)):1.; vec2 e=p+d.xy*(.75/d.z);               // the things on show stand just behind the glass
    if(tz>.75/d.z&&k>.75/d.z){ vec2 g=vec2(e.x+h3*11.,e.y); float n=floor(g.x/.92), u=fract(g.x/.92)*.92-.46, a=bh(vec2(n,id+21.)), b=bh(vec2(n+3.,id+22.)), aw2=fwidth(g.x)*1.2+.002; vec3 gc=mix(mix(vec3(.30,.27,.22),vec3(.10,.12,.17),step(.4,b)),vec3(.32,.11,.08),step(.82,b)); float m=0.; vec3 dc=gc;
      if(a<.24){ float y=g.y-.10; float w=y<.02?.20:y<.88?.05+.045*smoothstep(0.,.8,y):y<1.02?.125:y<1.14?mix(.125,.10,(y-1.02)/.12):y<1.40?mix(.10,.165,smoothstep(1.14,1.36,y)):y<1.46?mix(.165,.04,smoothstep(1.40,1.455,y)):.034; bool lg2=y>.02&&y<.82; float cx=lg2?abs(u)-.068:u; float sh=clamp(cx/w,-1.,1.); m=(1.-smoothstep(0.,aw2,abs(cx)-w))*step(y,1.54); float ax=abs(u)-.185-.03*smoothstep(1.3,.8,y), ar=(1.-smoothstep(0.,aw2,abs(ax)-.033))*step(.78,y)*step(y,1.37); if(ar>m){ m=ar; sh=clamp(ax/.033,-1.,1.); } vec2 hq2=vec2(u,(y-1.60)*.78); float hd=length(hq2)-.078, hm=1.-smoothstep(0.,aw2,hd); if(hm>m){ m=hm; sh=u/.078; } float sk=y>1.43||y<.06||ar>.5&&y<.88?1.:0.; dc=mix(y<.95?gc*.5:gc*1.15,vec3(.40,.37,.33),sk)*(1.05-.62*sh*sh)*(1.-.12*bn(g*23.)); }
      else if(a<.62){ float hh=.28+.55*bh(vec2(n,id+23.)); m=(1.-smoothstep(0.,aw2,abs(u)-.30))*step(g.y,hh); dc=vec3(.30,.275,.235)*(g.y>hh-.025?1.5:.8+.25*smoothstep(-.3,.3,u)); float w=.08+.13*b, h=.10+.26*fract(b*7.); float it=(1.-smoothstep(0.,aw2,abs(u+(fract(b*5.)-.5)*.2)-w))*step(hh,g.y)*step(g.y,hh+h); dc=mix(dc,gc*(.75+.7*smoothstep(hh,hh+h,g.y)),it); m=max(m,it); }
      col=mix(col,dc*vec3(.62,.55,.46)*(.55+.45*smoothstep(0.,1.6,g.y)),m*step(0.,g.y)); } }
  if(shop<.5){ float cw=h2<.5?.16+.12*h3:0., cy=h2>.62?.25+.55*h3:0.; vec2 u=p/S; float cx=min(u.x,1.-u.x), fw=fwidth(p.x*46.); float fold=.72+.28*sin(p.x*46.+sin(u.y*5.))*(1.-smoothstep(.6,2.2,fw)); vec3 cc=mix(vec3(.62,.57,.47),mix(vec3(.42,.20,.16),vec3(.25,.31,.36),h4),step(.78,h1)); float cu=max(smoothstep(cw+.015,cw,cx)*step(.01,cw),step(1.-cy,u.y)*step(.01,cy)); if(cy>.01){ float b=fwidth(p.y*22.); fold=mix(.84+.16*smoothstep(.15,.35,fract(p.y*22.)),.96,smoothstep(.15,.45,b)); } col=mix(col,cc*fold*(lit>.5?vec3(.62,.40,.20):vec3(.13,.115,.10)),cu); cov=cu; }
  return col;
}
float cv(float d,float w){ return clamp(.5-d/max(w,1e-4),0.,1.); }\n`;
const wallMat = std({ roughness: 1, metalness: 1 }); wallMat.onBeforeCompile = s => {
  Object.assign(s.uniforms, SURF);
  s.vertexShader = 'attribute vec4 aC,aW; varying vec3 vC,vW,vN; varying vec2 vU; varying vec4 vK; varying float vY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vC=aC.rgb/255.; vC*=vC; vY=aC.w; vU=uv; vK=vec4(aW.xy*.01,aW.zw); vW=position; vN=objectNormal;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(normal);');
  s.fragmentShader = SGL + WALLGL + s.fragmentShader.replace('#include <map_fragment>', `
    int st=int(vY+.5); vec4 a0=A0[st],a1=A1[st]; float ly=a0.x, kd=floor(a1.w+.5), sd=floor(vK.z+.5), blk=floor(vK.w+.5); vec2 S=vK.xy, dU=dFdx(vU), dV=dFdy(vU), aw=abs(dU)+abs(dV); vec3 Ng=normalize(vN), T=vec3(-Ng.z,0.,Ng.x); vec3 V=normalize(vW-cameraPosition), r=vec3(dot(V,T),V.y,max(-dot(V,Ng),.03));
    float tl=st==0?1.2:st==4?3.2:st==5||st==8||st==9?4.:st==6||st==7?1.6:st==10?1.2:st==11||st==12?2.:2.03; vec2 u=vU/tl+vec2(bh(vec2(sd,3.)),0.); wNm=sNg(ly,u,dU/tl,dV/tl); vec3 tx=sCg(ly,u,dU/tl,dV/tl); if(ly==1.) tx=mix(vec3(.72),tx,.5); { vec3 t2=sC(ly,u*.19+.3); tx*=.7+.3*dot(t2,vec3(.33))/(ly==0.?.60:.72); }
    wRo=clamp(wNm.b,.05,1.); wMe=ly==16.?.2:0.; wEm=vec3(0.); vec3 tint=vC; if(ly==0.){ float gr=dot(tx,vec3(.33)); tx=mix(tx,vec3(gr),.2); }
    float a=bn(vW.xz*.31+vW.y*.21), b=bn(vec2(vU.x*2.6,vU.y*.45)+sd); tx*=tint*(.84+.3*a)*(1.-.16*smoothstep(.55,.95,b)); vec2 nx=wNm.xy*2.-1.; float gls=0.;
    float hs=vU.y; if(kd<5.5&&hs>-3.){ tx*=mix(.66,1.,smoothstep(-.05,.5,hs+.22*b)); if((st==0||st==1)&&hs<.28){ float c=cv(hs-.26,aw.y); vec3 bf=sC(0.,vU/2.03)*vec3(.34,.20,.15); if(st==1) bf*=1.; tx=mix(tx,bf,c); } }
    if(a0.w>0.&&(kd>5.5||S.x>1.5&&S.y>1.7)){
      float n=max(1.,floor(S.x/a0.y+.5)); if(kd>5.5) n=1.; float cw=S.x/n, ci=clamp(floor(vU.x/cw),0.,n-1.), nf=kd>5.5||kd==4.||kd==5.?1.:max(1.,floor(S.y/a0.z+.5)), ch=S.y/nf, fl=clamp(floor(vU.y/ch),0.,nf-1.); float id=ci*7.+fl*131.+sd*17., hz=bh(vec2(id,9.1));
      vec2 op=min(a1.xy,vec2(cw-(kd==4.?.10:kd>5.5?0.:.34),ch-(kd>5.5?0.:.3))); float sill=a1.z; if(kd==0.){ if(bh(vec2(id,5.))<.22&&blk>90.) op.x*=.62; if(bh(vec2(id,6.))<.16) { sill+=op.y*.35; op.y*=.62; } } if(kd==3.) op.y=ch-.42; if(kd==4.) op.y=min(op.y,S.y-.9);
      bool has=hz<a0.w&&abs(ci-blk)>.5&&vU.y>-.2; bool shop=kd==4.||kd==7.; if(kd==0.&&op.y<.8) has=false;
      if(has&&kd==5.){                                   // works: roll-up doors and a high strip of glass
        vec2 q=vec2(vU.x-(ci+.5)*cw,vU.y); float dr=max(abs(q.x)-op.x*.5,q.y-min(op.y,S.y-.5)); if(hz<.42){ float c=cv(dr,aw.x); float rb=abs(fract(q.y*2.2)-.5); vec3 dc=mix(vec3(.55,.56,.55),mix(vec3(.45,.10,.07),vec3(.14,.24,.32),step(.5,bh(vec2(id,8.)))),step(.6,bh(vec2(id,2.))))*(.72+.4*smoothstep(0.,.12,rb))*(.8+.3*a); tx=mix(tx,dc,c); nx=mix(nx,vec2(0.,(fract(q.y*2.2)-.5)*.3),c); wRo=mix(wRo,.5,c); wMe=0.; tx*=1.-.5*cv(abs(dr)-.03,aw.x); }
        else if(hz<.60&&S.y>4.){ vec2 g=vec2(q.x,q.y-S.y*.72); vec2 hw=vec2(op.x*.5,.38); float d=max(abs(g.x)-hw.x,abs(g.y)-hw.y); float c=cv(d,aw.x); float bar=max(cv(abs(d)-.035,aw.x),cv(abs(fract(g.x*1.2)-.5)/1.2-.02,aw.x)*step(d,0.)); tx=mix(tx,vec3(.025,.03,.034),c); wRo=mix(wRo,.08,c*(1.-bar)); tx=mix(tx,vec3(.33),bar); wMe*=1.-c; }
      } else if(has){
        vec2 hw=op*.5, c0=vec2((ci+.5)*cw,fl*ch+sill+hw.y), q=vU-c0; float d=max(abs(q.x)-hw.x,abs(q.y)-hw.y), open=cv(d,max(aw.x,aw.y)); float se=bh(vec2(sd,11.)); vec3 fr=kd==0.?vec3(.78,.77,.73):kd==1.?mix(vec3(.62,.58,.50),vec3(.07,.075,.08),step(.55,se)):kd==2.?vec3(.10,.095,.09):kd==3.?vec3(.32,.34,.35):kd==4.?mix(vec3(.05,.05,.052),vec3(.42,.43,.43),step(.6,se)):vec3(.1); 
        if(kd==0.){                                      // casing, sill, shutters
          float cs=cv(d-.085,aw.x); vec3 cc=vec3(.80,.79,.75)*(.9+.12*a); if(st!=1) { tx=mix(tx,cc,cs); nx=mix(nx,q.x*sign(d)*vec2(.0),cs); tx*=1.-.45*cv(abs(d-.10)-.018,aw.x); } float sl=cv(max(abs(q.x)-hw.x-.11,abs(q.y+hw.y+.05)-.045),aw.y); tx=mix(tx,st==1?vec3(.40,.25,.19):cc,sl); tx*=1.-.5*cv(max(abs(q.x)-hw.x-.10,abs(q.y+hw.y+.125)-.03),aw.y);
          if(se<.55&&op.x>.7&&cw>2.3){ vec2 sq=vec2(abs(q.x)-hw.x-.30,q.y); float sdv=max(abs(sq.x)-.19,abs(sq.y)-hw.y-.03), sv=cv(sdv,aw.x); vec3 sc=se<.2?vec3(.022,.026,.03):se<.35?vec3(.03,.055,.04):se<.45?vec3(.10,.02,.018):vec3(.045,.06,.085); float lv=fract(q.y*17.), lf=1.-smoothstep(.25,.6,aw.y*17.); float rail=max(cv(-(abs(sdv)-.0)-.0,1.)*0.,step(-.035,sdv)); sc*=mix(1.,.55+.8*lv,lf*(1.-rail)); tx=mix(tx,sc*1.6,sv); nx=mix(nx,vec2(0.,(lv-.5)*.7*lf*(1.-rail)),sv); wRo=mix(wRo,.6,sv); tx*=1.-.35*cv(abs(sdv-.02)-.015,aw.x); }
        } else if(kd==1.){ float li=cv(max(abs(q.x)-hw.x-.12,abs(q.y-hw.y-.12)-.115),aw.y), sl=cv(max(abs(q.x)-hw.x-.12,abs(q.y+hw.y+.07)-.065),aw.y); vec3 cc=(se>.35?vec3(.55,.51,.43):tint*.62)*(.88+.2*a); tx=mix(tx,cc,max(li,sl)); nx*=1.-max(li,sl); tx*=1.-.45*cv(max(abs(q.x)-hw.x-.10,abs(q.y+hw.y+.16)-.03),aw.y); }
        else if(kd==4.){ float pn=cv(max(abs(q.x)-hw.x,abs(q.y+hw.y+a1.z*.5)-a1.z*.5+.03),aw.y); tx=mix(tx,fr*1.4,pn); float fa=cv(abs(q.y-hw.y-.34)-.30,aw.y); tx=mix(tx,mix(vec3(.55,.50,.42),vec3(.10,.17,.15),step(.6,se)),fa); }
        if(open>0.){
          float dep=kd==3.?.03:kd>5.5?.0:kd==4.?.07:.11; vec2 g=q+r.xy/max(r.z,.12)*dep; vec2 e2=hw-abs(g); float e=min(e2.x,e2.y); vec3 cc;
          if(e<0.&&kd<5.5){ cc=tx*(e2.y<e2.x&&g.y>0.?.30:.62); wRo=mix(wRo,.9,open); }                                // the side of the opening
          else {
            float fw=kd==0.?.05:kd==4.?.045:kd>5.5?.0:.06, f=1.-smoothstep(fw-aw.x*.5,fw+aw.x*.5,e); 
            if(kd==0.||kd==1.){ f=max(f,cv(abs(g.y)-.028,aw.y)); if(st==0&&se>.5||st==1&&se>.4){ vec2 m=abs(fract((g/op+.5)*vec2(3.,4.))-.5); vec2 mw=op/vec2(3.,4.); f=max(f,.9*max(cv((.5-m.x)*mw.x-.010,aw.x),cv((.5-m.y)*mw.y-.010,aw.y))*(1.-smoothstep(.02,.07,aw.x))); } }
            else if(kd==2.){ f=max(f,cv(abs(abs(g.x)-hw.x*.36)-.025,aw.x)); } else if(kd==4.){ f=max(f,cv(abs(g.y-hw.y+.62)-.025,aw.y)); if(ci==floor(n*.5)){ f=max(f,cv(abs(abs(g.x)-.52)-.03,aw.x)*step(g.y,hw.y-.6)); f=max(f,cv(abs(g.y+hw.y-.62)-.05,aw.y)*step(abs(g.x),.5)); } else f=max(f,cv(abs(g.x)-.022,aw.x)); }
            float cu; vec3 rm=room(g+hw,op,r,id,shop?1.:0.,cu); if(kd==3.) rm*=vec3(.55,.68,.72); float sh=.45+.55*smoothstep(0.,.18,hw.y-g.y); cc=mix(vec3(.006,.008,.009),fr*sh,f); wEm=rm*(1.-f)*open*.95; wRo=mix(wRo,mix(.045,.5,f),open); gls=open*(1.-f); wMe=0.; 
          }
          tx=mix(tx,cc,open); nx*=1.-open; if(gls>.5) nx=(vec2(bn(vW.xy*1.1+id),bn(vW.zy*1.3+id*3.))-.5)*.035;
        }
      }
    }
    if(st==5){ vec2 j=abs(fract(vU/vec2(5.,3.4))-.5)*vec2(5.,3.4); float w=max(cv(2.5-j.x-.014,aw.x),cv(1.7-j.y-.014,aw.y))*(1.-smoothstep(.05,.2,aw.x)); tx*=1.-.35*w; }
    if(st==13&&fl_(vU.y,S.y)){ tx*=1.; }
    diffuseColor.rgb=tx;`).replace('void main() {', 'bool fl_(float a,float b){ return false; }\nvoid main() {').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=wRo;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=wMe;')
    .replace('#include <normal_fragment_maps>', '{ float far=gls>.5?1.:1.-smoothstep(16.,80.,length(vViewPosition)); vec3 wn=normalize(Ng*max(sqrt(1.-min(dot(nx,nx),.9)),.3)+(T*nx.x+vec3(0.,1.,0.)*nx.y)*far); normal=normalize((viewMatrix*vec4(wn,0.)).xyz); }').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=wEm;');
}; wallMat.customProgramCacheKey = () => 'wall';
// ---------------------------------------------------------------- flat things on the ground: streets with worn paint, sidewalks, drives, yards
const flatS = (k, o = {}, us = 1) => { const m = solidMat(PHOTO, { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, ...o }); return m; };
MAT.solid = solidMat(); MAT.walk = MAT.conc = flatS(); MAT.steel = std({ color: 0xa9adb0, roughness: .3, metalness: .8 }); MAT.trim = std({ vertexColors: true, roughness: .72 });
function roadMat(deck) {                 // markings come from distance across, distance along and distance to each junction
  const m = std({ roughness: 1 }); if (!deck) Object.assign(m, { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, SURF); s.vertexShader = 'attribute vec4 aR; attribute vec3 aT; varying vec4 vR; varying vec3 vT,vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=aR; vT=aT; vW=position;');
    s.fragmentShader = SGL + `varying vec4 vR; varying vec3 vT,vW;
      float ln(float d,float w){ float a=fwidth(d)+.001; return (1.-smoothstep(w,w+a,abs(d)))*min(1.,2.*w/a+.15); }\n` + s.fragmentShader.replace('#include <map_fragment>', `
      vec2 q=vW.xz; float u=vR.x, hw=vR.y, j=min(vR.z,vR.w), ty=floor(vT.y+.5), v=vT.x, fz0=floor(vT.z), pkL=step(32.,fz0), fz1=fz0-32.*pkL, pkR=step(16.,fz1), fz2=fz1-16.*pkR, dtn=step(8.,fz2), fz=fz2-8.*dtn, age=fract(vT.z)*2.5, au=abs(u); bool cn=ty>2.5&&ty<3.5, ml=ty>9.5, five=ty>3.5&&ty<4.5||ty>6.5&&ty<8.5, kerb=fz>3.5&&hw<50.; float zb=mod(fz,4.);
      float ly=cn?17.:2.; vec2 su=q/(cn?4.5:3.1); vec3 t1=sC(ly,su), mn=texture(tC,vec3(.5,.5,ly),12.).rgb; mn*=mn; wNm=sN(ly,su); float gr=dot(t1,vec3(.33))/max(dot(mn,vec3(.33)),.01); float a=bn(q*.045+3.), b=bn(q*1.3);
      vec3 c=mix(vec3(.066,.067,.070),vec3(.185,.178,.166),cn?1.15:age); c*=mix(1.,clamp(gr,.45,1.7),cn?.30:.34)*(.93+.14*a);                  // even pavement with fine grain, a little lighter and darker from place to place
      float lw=five?3.35:ty>1.5?hw*.5:hw; float lc=five?(au<1.8?0.:au<5.15?3.47:6.82):cn?(u<-.7?-2.5:1.15):ty>1.5&&ty<2.5?(au<hw*.5?hw*.25:hw*.75):hw*.5; float ld=cn?abs(u-lc):abs(au-lc); float nl=ty-10., sl=hw>5.5?1.1:.45, lp=ml?clamp((2.*hw-sl*2.4)/nl,2.7,3.7):1., lu=(u+hw-sl)/lp; if(ml) ld=abs(fract(lu)-.5)*lp;
      if(hw<50.){ float tr=exp(-pow((ld-.82)/.30,2.)); c*=1.+.07*tr*step(.5,ty)*(1.-.5*age); c*=1.-.13*exp(-pow(ld/.42,2.))*step(.5,ty)*(.6+.6*bn(vec2(u*.8,v*.07))); }   // tyres polish two tracks, oil darkens the middle
      if(!cn){ float pc=step(.86,bh(floor(vec2(u*.27+40.,v*.045))))*step(.35,age)*step(hw,50.); c*=1.-.20*pc; }   // square patches on old streets
      else { float jn=abs(fract(v/5.)-.5)*5.; c*=1.-.4*(1.-smoothstep(.012,.02+fwidth(v),2.5-jn)); }
      wRo=clamp(.80+.2*wNm.b,.05,1.); float wet=0.; vec2 crN=vec2(0.);
      { float dv_=length(vViewPosition); if(dv_<46.){ float fd=1.-smoothstep(16.,46.,dv_); // cracks: thin where the wandering field crosses its middle, pressed into the surface, filled with grit
        vec2 w=q+vec2(bn(q*.9),bn(q*.9+31.))*1.7+vec2(bn(q*4.1),bn(q*4.1+9.))*.28; float e1=bn(w*.31+5.)-.5, e2=bn(w*.83+17.)-.5, wd=.0035+fwidth(e1)*.6, w2=.005+fwidth(e2)*.6; float where=smoothstep(.45,.75,bn(q*.055+11.))*(cn?.25:.35+.65*age), wh2=smoothstep(.60,.80,bn(q*.17+23.))*where;
        float k1=(1.-smoothstep(wd*.4,wd,abs(e1)))*min(1.,.007/wd), k2=(1.-smoothstep(w2*.4,w2,abs(e2)))*min(1.,.010/w2); float cr=max(k1*where,k2*wh2)*fd; c*=1.-.62*cr; wRo=min(1.,wRo+.2*cr);
        crN=vec2(cr);
        float seal=smoothstep(.72,.80,bn(q*.05+51.))*step(.3,age); float e3=bn(q*.42+vec2(bn(q*1.6)*.5)+70.)-.5, w3=.018+fwidth(e3)*.5; float tar=(1.-smoothstep(w3*.75,w3,abs(e3)))*seal*fd*min(1.,.03/w3); c=mix(c,vec3(.022),tar*.75); wRo=mix(wRo,.34,tar*.8); } }
      float sdE=floor(fract(vT.z)*256.+.5); float iron=0.; vec2 irN=vec2(0.);
      if(hw<50.&&!cn&&kerb&&length(vViewPosition)<75.){ float dv_=length(vViewPosition), fd=1.-smoothstep(45.,75.,dv_);
        { float ce=19.+6.*bh(vec2(sdE,floor(hw*10.+.5))), k=floor(v/ce), h1=bh(vec2(k,sdE)), h2=bh(vec2(k+9.,sdE)); // covers: gas and water small, sewer large, in a collar of newer asphalt
          vec2 p=vec2(u-(h1-.5)*hw*1.1,v-(k+.3+.4*h2)*ce); float big=step(.35,h2), rr=big>.5?.36:.13; float d=length(p), a=fwidth(d)+.002; float on=step(5.5,j)*fd*step(h1,.86); float col=(1.-smoothstep(rr+.16,rr+.17+a,max(abs(p.x),abs(p.y))*.95))*big; c=mix(c,c*vec3(.62),col*on*.8); float di=1.-smoothstep(rr,rr+a,d); vec2 g=fract(p*13.)-.5; float kn=smoothstep(.32,.20,max(abs(g.x),abs(g.y)))*(1.-smoothstep(.02,.10,a)); float rim=smoothstep(rr-.055-a,rr-.05,d); vec3 ic=mix(vec3(.052,.050,.048),vec3(.115,.108,.10),max(kn*.8,rim)); c=mix(c,ic,di*on); c*=1.-.6*on*(1.-smoothstep(.0,.012+a,abs(d-rr))); iron=max(iron,di*on); }
        { float ce=47., k=floor(v/ce+.5*step(0.,u)), h1=bh(vec2(k+3.,sdE+7.)); vec2 p=vec2(au-hw+.62,v-(k-.5*step(0.,u)+.5)*ce); vec2 b2=vec2(.30,.38); float d=max(abs(p.x)-b2.x,abs(p.y)-b2.y), a=fwidth(d)+.002, on=step(h1,.75)*step(4.,j)*fd; float di=1.-smoothstep(0.,a,d); float sl=smoothstep(.30,.42,abs(fract(p.y*9.)-.5))*0.+step(abs(fract(p.y*8.5)-.5),.27)*step(abs(p.x),.24); vec3 ic=mix(vec3(.085,.08,.074),vec3(.006),sl*(1.-smoothstep(.03,.12,a))+.45*smoothstep(.03,.12,a)); c=mix(c,ic,di*on); iron=max(iron,di*on); }   // drains at the kerb
        { float ce=23., k=floor(v/ce), h1=bh(vec2(k+31.,sdE+2.)), h2=bh(vec2(k+5.,sdE+4.)), h3=bh(vec2(k+8.,sdE+6.)); vec2 b2=h3<.5?vec2(.45+.3*h2,2.2+4.*h1):vec2(hw*.46,.5+.35*h2), p=vec2(u-(h2-.5)*hw*.9,v-(k+.5)*ce); if(h3>=.5) p.x=u-sign(h2-.5)*hw*.45; float w0=(bn(q*2.3)-.5)*.07, d=max(abs(p.x)-b2.x,abs(p.y)-b2.y)+w0, a=fwidth(d)+.004, on=step(h1,.30+.45*age)*step(5.,j)*fd; float di=1.-smoothstep(0.,a,d); c=mix(c,c*mix(vec3(.60),vec3(1.22,1.2,1.15),step(.7,h2)),di*on); c=mix(c,vec3(.020),on*(1.-smoothstep(.02,.032+a,abs(d)))*.75); }   // trenches dug and filled again, sealed with tar
      }
      if(kerb&&ty!=3.){ float g=smoothstep(hw-.47,hw-.45+fwidth(u),au)*step(.0,j); vec3 gc=sC(17.,q/3.)*vec3(.62,.60,.56)*(.85+.2*b); gc*=1.-.4*(1.-smoothstep(.01,.02+fwidth(v),abs(fract(v/3.)-.5)*3.)); c=mix(c,gc,g); c*=1.-.35*exp(-pow((au-hw+.46)/.02,2.)); }                                   // concrete gutter
      else if(hw<50.) c=mix(c,c*vec3(.80,.75,.66),smoothstep(hw-.55,hw-.05,au+.3*b-.15)*.7);
      vec3 mk=sC(12.,q/3.); float wear=smoothstep(.06,.30,mk.r+.12*(1.-age)); float open=smoothstep(.2,.6,j); vec3 yel=vec3(.56,.33,.045)*(.7+.4*mk.r), wh=vec3(.60)*(.7+.4*mk.r); float mm=0.; vec3 mc=wh; float da=fwidth(v)+.03, dv=fract(v/12.)*12., dash=smoothstep(0.,da,dv)*(1.-smoothstep(3.,3.+da,dv)); float edge=kerb?0.:1.;
      if(ty>.5&&ty<2.5){ mm=open*max(ln(u-.16,.055),ln(u+.16,.055)); mc=yel; }
      if(ty>1.5&&ty<2.5){ float w=max(open*ln(au-hw*.5,.055)*dash,open*edge*ln(au-hw+.3,.055)); if(w>mm){ mm=w; mc=wh; } }
      if(ty>.5&&ty<1.5){ float w=open*edge*ln(au-hw+.45,.055); if(w>mm){ mm=w; mc=wh; } }
      if(ty>5.5&&ty<6.5){ float w=max(open*ln(u,.055)*dash,edge*ln(u-hw+.45,.055)), y=edge*ln(u+hw-.45,.055); mm=max(w,y); mc=y>w?yel:wh; }
      if(ty>4.5&&ty<5.5){ float w=ln(u-hw+.5,.055), y=ln(u+hw-.5,.055); mm=max(w,y); mc=y>w?yel:wh; }
      if(ml){ float w=0.; for(float k=1.;k<nl;k+=1.) w=max(w,ln(u+hw-sl-k*lp,.06)); w*=open*dash; w=max(w,edge*ln(u+hw-sl-nl*lp,.06)); float y=edge*ln(u+hw-sl,.06); mm=max(w,y); mc=y>w?yel:wh; }
      if(cn){ float w=max(open*ln(u+.65,.06)*dash,ln(u-3.,.06)), y=ln(u+4.35,.06); mm=max(w,y); mc=y>w?yel:wh; }
      float sd=vR.w<vR.z?1.:-1.;
      if(five){ float bay=step(j,34.)*step(6.,j), ap=step(0.,u*sd); float y=max(ln(au-1.86,.055),ln(au-1.60,.055)*dash)*(1.-bay*ap); float w=max(hw>7.?ln(au-5.15,.055)*dash:edge*ln(au-hw+.45,.055),ln(au-1.8,.055)*bay*ap); y*=open; w*=open; mm=max(w,y); mc=y>w?yel:wh;
        float s1=j-15., x1=u*sd; float ar=0.; if(j<40.){ float st=step(abs(x1-.25),.09)*step(-1.4,s1)*step(s1,.55); st=max(st,step(abs(s1+1.05-.0),.0)); float el=step(abs(s1+1.35),.10)*step(-.45,x1)*step(x1,.34); float hd=step(-1.0,x1)*step(x1,-.42)*step(abs(s1+1.35),(x1+1.0)*.62); ar=max(st,max(el,hd)); } if(ar>mm){ mm=ar; mc=wh; } }
      if(zb>.5&&ty>.5&&hw<50.){ bool ea=vR.z<vR.w; bool on=ea?mod(zb,2.)>.5:zb>1.5; if(on){ if(ty<8.5||ty>9.5) mm*=step(5.2,j); float lim=step(au,hw-.6); float z=step(1.2,j)*step(j,3.8); float st=smoothstep(.0,.06,abs(fract(u/1.1)-.5)-.24); float w=max(z*st*lim,step(4.7,j)*step(j,5.2)*lim*(ty==6.||ty==3.?1.:step(.2,u*sd))); if(w>mm){ mm=w; mc=wh; } } }
      if(ty>7.5&&ty<8.5&&hw<7.){ float w=ln(au-hw+1.62,.055)*step(1.5,j); if(w>mm){ mm=w; mc=wh; } }                                            // cycle lane
      { float ps=u>0.?pkR:pkL; if(ps>.5&&dtn>.5){ float s1=mod(v,6.7), e1=au-(hw-2.18); float w=max(ln(e1,.05)*step(abs(s1-3.35),.34),ln(s1-3.35,.05)*step(0.,e1)*step(e1,.55)); w*=step(9.,j); if(w>mm){ mm=w; mc=wh; } } }          // parking spaces
      if(dtn>.5&&zb>.5&&hw<50.){ bool ea=vR.z<vR.w; bool on=ea?mod(zb,2.)>.5:zb>1.5; if(on&&j>1.05&&j<3.95&&au<hw-.5){ vec3 br=sC(7.,vec2(u,j)/1.6); br*=vec3(.42,.20,.145)*1.1; float bz=smoothstep(.0,.03,min(j-1.05,3.95-j)); c=mix(c,br*(.8+.3*b),bz*.92); } }   // crossings: brick pattern between the bars
      { float dv_=length(vViewPosition); if(kerb&&hw<50.&&dv_<26.){ vec2 lc=q*5.5, li=floor(lc); float lh=bh(li+3.1); vec2 lp=fract(lc)-.5-(vec2(bh(li+7.),bh(li+11.))-.5)*.5; float an=lh*6.28; lp=mat2(cos(an),-sin(an),sin(an),cos(an))*lp; float lf=1.-smoothstep(.20,.26,length(lp*vec2(1.,1.9))); float den=.42*smoothstep(hw-1.0,hw-.12,au)*bn(q*.5+4.)+.012; float on=lf*step(lh,den)*(1.-smoothstep(16.,26.,dv_)); vec3 lcM=mix(vec3(.30,.12,.03),vec3(.36,.24,.05),bh(li+19.)); lcM=mix(lcM,vec3(.12,.06,.03),step(.6,bh(li+23.))); c=mix(c,lcM,on*.9); mm*=1.-on; } }      // fallen leaves gather in the gutter
      mm*=1.-iron; wRo=mix(wRo,.46,iron); mm*=wear; c=mix(c,mc,mm*.92); wRo=mix(wRo,.7,mm); diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=wRo;')
      .replace('#include <normal_fragment_maps>', '{ vec2 nx=(wNm.xy*2.-1.)*(1.-smoothstep(10.,40.,length(vViewPosition)))*(.38-.2*min(1.,crN.x)); normal=normalize(normal+(viewMatrix*vec4(nx.x,0.,-nx.y,0.)).xyz); }');
  };
  m.customProgramCacheKey = () => 'road' + deck; return m;
}
MAT.road = roadMat(0); MAT.deck = roadMat(1);
// ---------------------------------------------------------------- the light sheet
const CL = { S: 1, N: 0, on: 1 };
function lightInit() {
  const S = CL.S = LITE ? 2 : 1, n = LITE ? 4 : 7, N = CL.N = n * CH / S, d = new Uint16Array(N * N * 4), one = T3.DataUtils.toHalfFloat(1), lo = T3.DataUtils.toHalfFloat(-99); for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = lo; d[i + 2] = one; d[i + 3] = 0; }
  const t = CL.t = new T3.DataTexture(d, N, N, T3.RGBAFormat, T3.HalfFloatType); t.wrapS = t.wrapT = T3.RepeatWrapping; t.minFilter = t.magFilter = T3.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; }; LMU.tLM.value = t; LMU.lmS.value = 1 / (N * S); LMU.cSun.value = LDIR;
}
if (!T3.DataUtils) T3.DataUtils = {}; if (!T3.DataUtils.toHalfFloat) { const f = new Float32Array(1), i = new Int32Array(f.buffer); T3.DataUtils.toHalfFloat = v => { f[0] = v; const x = i[0], s = x >> 16 & 0x8000, e = (x >> 23 & 0xff) - 112, m = x >> 12 & 0x7ff; return e < 1 ? s : e > 30 ? s | 0x7c00 : s | e << 10 | (m >> 1) + (m & 1); }; }
const LJOBS = [];
function lightChunk(cx, cz, kept) {            // evening shadow heights by one sweep away from the sun, sky light by looking eight ways
  const S = CL.S, M = 96 / S, n = CH / S, W = n + 2 * M, x0 = X0 + cx * CH - 96, z0 = Z0 + cz * CH - 96, B = new Float32Array(W * W), T = new Float32Array(W * W), g = new Float32Array(W * W);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) g[j * W + i] = terra(x0 + (i + .5) * S, z0 + (j + .5) * S); B.set(g); T.set(g); const seen = new Set();
  for (let a = Math.floor((x0 - X0) / GC); a <= Math.floor((x0 + W * S - X0) / GC); a++) for (let b = Math.floor((z0 - Z0) / GC); b <= Math.floor((z0 + W * S - Z0) / GC); b++) for (const i of (a < 0 || b < 0 || a >= GW || b >= GH ? EMPTY : bGrid.c[a + b * GW] || EMPTY)) {
    if (seen.has(i)) continue; seen.add(i); const k = D.bk[i]; if (k === 8) continue; const ref = BG(i), lv = []; if (D.bt[i] === 1) lv.push([VV.subarray(BO[i] * 2, BO[i + 1] * 2), ref + EMIN(i) + (bH(i) - ref - EMIN(i)) * .55]); else { const a0 = BO[i] * 2; lv.push([VV.subarray(a0, BO[i + 1] * 2), ref + D.pph[PO[i] * 2 + 1] / 5]); for (let p = PO[i] + 1; p < PO[i + 1]; p++) { const m = D.ppk[p], q = new Float32Array(m * 2); for (let v = 0; v < m * 2; v++) q[v] = D.ppv[PVO[p] + v] / 4 + VV[a0 + v % 2]; lv.push([q, ref + D.pph[p * 2 + 1] / 5]); } }
    for (const [p, h] of lv) { let z1 = 1e9, z2 = -1e9; const m = p.length / 2; for (let v = 0; v < m; v++) { z1 = Math.min(z1, p[v * 2 + 1]); z2 = Math.max(z2, p[v * 2 + 1]); } for (let j = Math.max(0, Math.ceil((z1 - z0) / S - .5)); j <= Math.min(W - 1, (z2 - z0) / S - .5); j++) { const z = z0 + (j + .5) * S, X = []; for (let v = 0, w = m - 1; v < m; w = v++) { const az = p[v * 2 + 1], bz = p[w * 2 + 1]; if ((az > z) !== (bz > z)) X.push((p[w * 2] - p[v * 2]) * (z - az) / (bz - az) + p[v * 2]); } X.sort((q, r) => q - r); for (let q = 0; q + 1 < X.length; q += 2) for (let c = Math.max(0, Math.ceil((X[q] - x0) / S - .5)); c <= Math.min(W - 1, (X[q + 1] - x0) / S - .5); c++) { const o = j * W + c; if (h > B[o]) B[o] = h; } } }
  }
  for (let c = cx - 1; c <= cx + 1; c++) for (let e = cz - 1; e <= cz + 1; e++) { if (c < 0 || e < 0 || c >= TCW || e * TCW + c >= D.tcn.length) continue; const ci = c + e * TCW; let tz = 0; for (let k = TCO[ci]; k < TCO[ci + 1]; k++) { tz += D.tz[k]; const x = X0 + c * CH + D.tx[k] * 2 + .7 - x0, z = Z0 + e * CH + tz + .4 - z0; if (x < 0 || z < 0 || x >= W * S || z >= W * S) continue; const r = (1.2 + (D.tcr[k] >> 1) * .35) * .8, h = D.thh[k] / 4 * .86, i0 = x / S | 0, j0 = z / S | 0, y = g[j0 * W + i0], R = Math.ceil(r / S); for (let j = Math.max(0, j0 - R); j <= Math.min(W - 1, j0 + R); j++) for (let i = Math.max(0, i0 - R); i <= Math.min(W - 1, i0 + R); i++) { const dx = (i + .5) * S - x, dz = (j + .5) * S - z, d = (dx * dx + dz * dz) / (r * r + S * S * .2); if (d < 1) { const t = y + h * (.62 + .38 * Math.sqrt(1 - d)), o = j * W + i; if (t > T[o]) T[o] = t; } } } }
  // sky seen from the ground
  const q = 4 / S, V = Math.ceil(W / q), top = new Float32Array(V * V), low = new Float32Array(V * V), ins = new Uint8Array(V * V), sk = new Float32Array(V * V); for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { let a = 0, t = 0, c = 0; for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const o = Math.min(W - 1, j * q + y) * W + Math.min(W - 1, i * q + x); a += B[o] - g[o]; t += T[o] - g[o]; c += B[o] > g[o] + 1.5; } const o = j * V + i, G = g[Math.min(W - 1, j * q + (q >> 1)) * W + Math.min(W - 1, i * q + (q >> 1))]; low[o] = G; top[o] = G + Math.max(a, t * .75) / (q * q); ins[o] = c > q * q * .6; }
  const DR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], ST = [1, 2, 3, 5, 8, 12]; for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { const o = j * V + i; let s = 0; for (const [a, b] of DR) { const L = (a && b ? 1.414 : 1) * 4; let m = 0; for (const k of ST) { const x = i + a * k, y = j + b * k; if (x < 0 || y < 0 || x >= V || y >= V) break; const t = (top[y * V + x] - low[o] - .6) / (L * k); if (t > m) m = t; } s += 1 / (1 + m * m); } const own = clamp((top[o] - low[o]) / 9, 0, .55); sk[o] = s / 8 * (1 - own * .8); }
  for (let r = 0; r < 2; r++) for (let j = 1; j < V - 1; j++) for (let i = 1; i < V - 1; i++) { const o = j * V + i; if (!ins[o]) continue; let s = 0, c = 0; for (const [a, b] of DR) { const k = o + a + b * V; if (!ins[k]) { s += sk[k]; c++; } } if (c) { sk[o] = s / c; if (r) ins[o] = 0; } }
  // the sweep: a point is lit above max(own top, neighbour towards the sun minus the sun's drop over one step)
  let sv = null; if (chunks.has(cx + cz * 100)) { const q16 = F => { const o = new Int16Array(F.length); for (let i = 0; i < o.length; i++) o[i] = F[i] * 32; return o; }; sv = chunks.get(cx + cz * 100).userData.lh = { B: q16(B), T: q16(T), g: q16(g) }; }
  lightSweep(B, T, W, S);
  const out = new Uint16Array(n * n * 4), H = T3.DataUtils.toHalfFloat; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j + M) * W + i + M, k = (j * n + i) * 4, u = (i + M + .5) / q - .5, v = (j + M + .5) / q - .5, a = u | 0, b = v | 0, s = u - a, t = v - b, w = b * V + a; out[k] = H(B[o] - (B[o] - g[o] < .05 ? .3 : 0)); out[k + 1] = H(T[o] - (T[o] - g[o] < .05 ? 1.6 : 0)); out[k + 2] = H((sk[w] * (1 - s) + sk[w + 1] * s) * (1 - t) + (sk[w + V] * (1 - s) + sk[w + V + 1] * s) * t); out[k + 3] = H(g[o]); }
  if (sv) { sv.ba = new Uint16Array(n * n * 2); for (let i = 0; i < n * n; i++) { sv.ba[i * 2] = out[i * 4 + 2]; sv.ba[i * 2 + 1] = out[i * 4 + 3]; } }
  return out;
}
function lightAgain(lh) {                   // the sun has moved: same roofs and trees, new shadows
  const S = CL.S, M = 96 / S, n = CH / S, W = n + 2 * M, f = q => { const o = new Float32Array(q.length); for (let i = 0; i < o.length; i++) o[i] = q[i] / 32; return o; }, B = f(lh.B), T = f(lh.T), g = lh.g, H = T3.DataUtils.toHalfFloat, out = new Uint16Array(n * n * 4); lightSweep(B, T, W, S);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j + M) * W + i + M, k = j * n + i, y = g[o] / 32; out[k * 4] = H(B[o] - (B[o] - y < .08 ? .3 : 0)); out[k * 4 + 1] = H(T[o] - (T[o] - y < .08 ? 1.6 : 0)); out[k * 4 + 2] = lh.ba[k * 2]; out[k * 4 + 3] = lh.ba[k * 2 + 1]; } return out;
}
function lightSweep(B, T, W, S) {
  const d = LDIR, ax = Math.abs(d.x) > Math.abs(d.z), mj = ax ? d.x : d.z, mn = ax ? d.z : d.x, sg = Math.sign(mj), sl = mn / Math.abs(mj), dr = S * d.y / Math.abs(mj), L = (F) => { for (let k = 1; k < W; k++) { const c = sg > 0 ? W - 1 - k : k, p = c + sg; for (let i = 0; i < W; i++) { let f = i + sl; f = f < 0 ? 0 : f > W - 1.001 ? W - 1.001 : f; const a = f | 0, w = f - a, v = ax ? F[a * W + p] * (1 - w) + F[(a + 1 < W ? a + 1 : a) * W + p] * w : F[p * W + a] * (1 - w) + F[p * W + a + 1] * w, o = ax ? i * W + c : c * W + i, h = v - dr; if (h > F[o]) F[o] = h; } } }; L(B); L(T);
}
const _lp = new T3.Vector2();
function lightPut(cx, cz, r, lh) {
  const n = CH / CL.S, k = CL.N / n, bx = Math.floor((X0 + cx * CH) / CL.S), bz = Math.floor((Z0 + cz * CH) / CL.S), px = (bx % CL.N + CL.N) % CL.N, pz = (bz % CL.N + CL.N) % CL.N, a = lh ? lightAgain(lh) : lightChunk(cx, cz), put = (i, j, w, h) => { if (w < 1 || h < 1) return; let d = a; if (w < n || h < n) { d = new Uint16Array(w * h * 4); for (let y = 0; y < h; y++) d.set(a.subarray(((j + y) * n + i) * 4, ((j + y) * n + i + w) * 4), y * w * 4); } const t = new T3.DataTexture(d, w, h, T3.RGBAFormat, T3.HalfFloatType); r.copyTextureToTexture(_lp.set((px + i) % CL.N, (pz + j) % CL.N), t, CL.t); };
  const w1 = Math.min(n, CL.N - px), h1 = Math.min(n, CL.N - pz); put(0, 0, w1, h1); put(w1, 0, n - w1, h1); put(0, h1, w1, n - h1); put(w1, h1, n - w1, n - h1);
}
class PaneB {                            // glass set into modelled fronts: same rooms, no frame
  constructor(w) { this.w = w; }
  face(P, U, col, hx, hy, hz) {
    const [a, b, c] = P, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = hyp(nx, ny, nz); if (l < 1e-6) return; const s = nx * hx + ny * hy + nz * hz < 0 ? -1 : 1; nx *= s / l; nz *= s / l; ny *= s / l;
    const S = P.map(p => p[0] * -nz + p[2] * nx), Y = P.map(p => p[1]), fan = P.length < 4, s0 = fan ? S[0] - 1.5 : Math.min(...S), y0 = fan ? Y[0] : Math.min(...Y), W = fan ? 3 : Math.max(...S) - s0, H = fan ? 2 : Math.max(...Y) - y0, sh = U.reduce((m, q) => m + q[1], 0) / U.length < .5; let Q = P, V = S.map((v, k) => [v - s0, Y[k] - y0]); if (s < 0) { Q = P.slice().reverse(); V = V.reverse(); }
    this.w.quad(Q, V, [nx, ny, nz], col, W, H, sh ? 12 : 11, (Math.abs(P[0][0] * 7.1 + P[0][2] * 13.3 + y0 * 5) | 0) % 997);
  }
}
