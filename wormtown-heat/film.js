// Tupelo Heat: the film kit. Needs three.js r128 and a depth picture of each frame; everything here scales with FILM.q.
//   soft shadows that sharpen where they touch, dark in the corners, sunlight and lamp glow hanging in the air, true reflections on water, wet
//   streets, glass and paint, blur that follows real movement, spray and dust off the tyres, cracked pavement, and a time-of-day colour grade.
// FILM.q: 3 computer, 2 phone, 1 phone that ran slow (no air light or motion blur), 0 off, the look before this kit.
'use strict';
const FILM = { q: LITE ? 2 : 3, top: LITE ? 2 : 3, shut: 1, ready: 0, sh: { value: 1 }, on: { value: 0 }, view: { value: new T3.Vector2() } };
Object.assign(LMU, { uFm: FILM.on, uFs: FILM.sh });
{
  const C = T3.ShaderChunk, swap = (k, a, b) => { if (!C[k].includes(a)) console.warn('film: missed ' + k + ' / ' + a.slice(0, 50)); C[k] = C[k].replace(a, b); };
  // ---- sun shadows. First look how far away the thing casting the shadow is, then spread the edge by that much.
  C.shadowmap_pars_fragment += `
#if defined( USE_SHADOWMAP ) && defined( STANDARD ) && NUM_DIR_LIGHT_SHADOWS > 0
float filmShadow( sampler2D m, vec2 sz, float bias, vec4 sc, vec2 gz ) {
  vec3 c = sc.xyz / sc.w; if ( c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1. ) return 1.;
  c.z += bias; float ph = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) * 6.2832, bs = 0., bn_ = 0.;
  for ( int i = 0; i < ${LITE ? 5 : 8}; i ++ ) { float f = sqrt( ( float( i ) + .5 ) / ${LITE ? '5.' : '8.'} ), a = ph + float( i ) * 2.39996; vec2 o = vec2( cos( a ), sin( a ) ) * f * ${LITE ? '.0040' : '.0060'}; float d = unpackRGBAToDepth( texture2D( m, c.xy + o ) ); float z = c.z + dot( o, gz ) - .00004; if ( d < z ) { bs += z - d; bn_ += 1.; } }
  if ( bn_ < .5 ) return 1.;
  float r = clamp( bs / bn_ * 1490. * .00030, .9 / sz.x, ${LITE ? '.0034' : '.0052'} ), s = 0.;
  for ( int i = 0; i < ${LITE ? 12 : 24}; i ++ ) { float f = sqrt( ( float( i ) + .5 ) / ${LITE ? '12.' : '24.'} ), a = ph + float( i ) * 2.39996; vec2 o = vec2( cos( a ), sin( a ) ) * f * r; s += step( c.z + dot( o, gz ) - .00003, unpackRGBAToDepth( texture2D( m, c.xy + o ) ) ); }
  return s / ${LITE ? '12.' : '24.'};
}
// share the answer between the four pixels of a block: four times the samples for free, so the soft edge is not grainy
float filmQuad( float s ) { vec2 h = .5 - mod( floor( gl_FragCoord.xy ), 2. ); s += dFdx( s ) * h.x; s += dFdy( s ) * h.y; return clamp( s, 0., 1. ); }
#endif`;
  swap('lights_fragment_begin', 'getShadow( directionalShadowMap[ 0 ], s0.shadowMapSize, s0.shadowBias, s0.shadowRadius, vDirectionalShadowCoord[ 0 ] )', '( uFs > .5 ? filmQuad( filmShadow( directionalShadowMap[ 0 ], s0.shadowMapSize, s0.shadowBias, vDirectionalShadowCoord[ 0 ], fGz ) ) : getShadow( directionalShadowMap[ 0 ], s0.shadowMapSize, s0.shadowBias, s0.shadowRadius, vDirectionalShadowCoord[ 0 ] ) )');
  // how the surface itself slopes away from the sun, so a wide search does not shade it with itself
  swap('lights_fragment_begin', 'if ( receiveShadow ) {', 'if ( receiveShadow ) { vec3 fX = dFdx( vDirectionalShadowCoord[ 0 ].xyz ), fY = dFdy( vDirectionalShadowCoord[ 0 ].xyz ); float fD = fX.x * fY.y - fX.y * fY.x; vec2 fGz = abs( fD ) < 1e-14 ? vec2( 0. ) : clamp( vec2( fY.y * fX.z - fX.y * fY.z, fX.x * fY.z - fY.x * fX.z ) / fD, vec2( -.62 ), vec2( .62 ) );');
  swap('lights_physical_pars_fragment', 'uniform vec3 uR0,uR1,uRc;', `uniform vec3 uR0,uR1,uRc; uniform float uFm,uFs;
// follow a mirror ray across the last frame until it goes behind something. rgb what it hit, a how sure
vec4 filmRay( vec3 p, vec3 r, float d0 ) {
  float t = .10 + d0 * .012 + d0 * d0 * .003, g = ${LITE ? '1.5' : '1.26'}, lt = 0.; 
  for ( int i = 0; i < ${LITE ? 13 : 27}; i ++ ) { vec4 q = uPV * vec4( p + r * t, 1. ); if ( q.w < .1 ) break; vec2 s = q.xy / q.w * .5 + .5; if ( s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1. ) break; float D = texture2D( tPv, s ).a;
    float bi = .03 + q.w * .008 + q.w * q.w * .0011; if ( D < q.w - bi && D > q.w - ( t - lt ) * 1.6 - .35 - bi ) { float a = lt, b = t; for ( int k = 0; k < ${LITE ? 3 : 5}; k ++ ) { float m = ( a + b ) * .5; vec4 z = uPV * vec4( p + r * m, 1. ); if ( texture2D( tPv, z.xy / z.w * .5 + .5 ).a < z.w - bi ) b = m; else a = m; } q = uPV * vec4( p + r * b, 1. ); s = q.xy / q.w * .5 + .5; vec2 e = smoothstep( vec2( 0. ), vec2( .09 ), s ) * smoothstep( vec2( 0. ), vec2( .09 ), 1. - s ); float w = .0016; vec4 h = texture2D( tPv, s ) * 2. + texture2D( tPv, s + vec2( w, 0. ) ) + texture2D( tPv, s - vec2( w, 0. ) ) + texture2D( tPv, s + vec2( 0., w * 2. ) ) + texture2D( tPv, s - vec2( 0., w * 2. ) ); return vec4( min( h.rgb / 6., vec3( 9. ) ), e.x * e.y * ( 1. - smoothstep( .75, 1., float( i ) / ${LITE ? '13.' : '27.'} ) * .5 ) ); }
    lt = t; t *= g; }
  return vec4( 0. ); }`);
  const a = C.lights_fragment_maps.indexOf('  if(wGr>.01){ vec3 rw='); if (a < 0) console.warn('film: missed the wet reflections');
  const b = C.lights_fragment_maps.lastIndexOf('#endif'), old = C.lights_fragment_maps.slice(a, b);
  C.lights_fragment_maps = C.lights_fragment_maps.slice(0, a) + `
  if ( uFm > .5 ) { float gl = max( wGr * smoothstep( .5, .2, material.specularRoughness ), ${LITE ? 'smoothstep( .11, .08, material.specularRoughness ) * step( .9, cN.y )' : 'smoothstep( .30, .10, material.specularRoughness )'} );
    if ( gl > .01 ) { vec3 rw = inverseTransformDirection( reflect( - geometry.viewDir, geometry.normal ), viewMatrix ); if ( cN.y > .9 ) rw.y = abs( rw.y ) + .004; vec4 h = filmRay( cP + cN * .03, normalize( rw ), length( vViewPosition ) ); radiance = mix( radiance, h.rgb, h.a * gl * .94 ); } }
  else ` + old.trimStart() + '\n' + C.lights_fragment_maps.slice(b);
}
FILM.build = ({ mk, HDR }) => {
  const N = v => ({ value: v }), V2 = () => N(new T3.Vector2()), nf = V2(), pj = V2(), LIN = 'uniform vec2 nf; float lin(float d){ return nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); } float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); } ', F = FILM;
  F.can = HDR; if (!HDR) { F.q = F.top = 0; F.sh.value = 0; }
  // dark where things meet: compares each spot with what stands within a metre of it
  const ao = mk({ z: N(null), nf, pj, px: V2() }, LIN + `uniform sampler2D z; uniform vec2 pj,px; vec3 P(vec2 q){ float d=lin(texture2D(z,q).r); return vec3((q*2.-1.)*pj*d,-d); }
  void main(){ vec3 p=P(u); float D=-p.z; if(D>90.){ gl_FragColor=vec4(1.,D,0.,1.); return; } vec3 a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,d=p-P(u-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    float R=mix(.35,1.1,smoothstep(1.,5.,D)), j=ign(gl_FragCoord.xy)*6.2832, o=0.; vec2 s=R/(pj*D)*.5; s*=min(1.,.13/max(s.y,1e-4));
    for(int i=0;i<${LITE ? 8 : 14};i++){ float f=(float(i)+.5)/${LITE ? '8.' : '14.'},t=j+float(i)*2.39996; vec2 e=u+vec2(cos(t),sin(t))*s*(.08+.92*f*f); if(e.x<0.||e.x>1.||e.y<0.||e.y>1.) continue; vec3 q=P(e)-p; float l=length(q); o+=max(0.,dot(q,n)/max(l,.001)-.14-(.05+.004*D)/max(l,.05))*smoothstep(R*1.7,R*.25,l); }
    gl_FragColor=vec4(mix(clamp(1.-o/${LITE ? '8.' : '14.'}*2.7,0.,1.),1.,smoothstep(55.,90.,D)),D,0.,1.); }`);
  const aoB = mk({ t: N(null), d: V2() }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec2 c=texture2D(t,u).rg; float s=c.r*1.5,w=1.5; for(int i=-3;i<4;i++){ if(i==0) continue; vec2 q=texture2D(t,u+d*float(i)).rg; float k=exp(-abs(q.g-c.g)/(c.g*.02+.02))*(1.-abs(float(i))*.16); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/w,c.g,0.,1.); }');
  // light in the air: step out from the eye and ask at each step whether the sun gets there. Near by the shadow picture knows, farther off the city's light sheet
  const vol = mk({ z: N(null), nf, pj, sm: N(null), smM: N(new T3.Matrix4()), cw: N(new T3.Matrix4()), cp: N(new T3.Vector3()), sd: LMU.cSun, sc: N(new T3.Color()), tLM: LMU.tLM, lmS: LMU.lmS, am: N(0), hz: N(0), lmp: LMU.lmp, lmC: LMU.lmC, nt: N(0), hdP: LMU.hdP, hdD: LMU.hdD, tm: N(0) }, LIN + `
  uniform sampler2D z,sm,tLM; uniform mat4 smM,cw; uniform vec2 pj; uniform vec3 cp,sd,sc,lmC,hdD; uniform vec4 lmp[${NLP}],hdP; uniform float lmS,am,hz,nt,tm;
  float un(vec4 v){ return dot(v,vec4(255./256./16777216.,255./256./65536.,255./256./256.,255./256.)); }
  void main(){ float d=lin(texture2D(z,u).r); vec3 vd=vec3((u*2.-1.)*pj,-1.); float k=length(vd); vec3 wd=(cw*vec4(vd/k,0.)).xyz; float L=min(d*k,110.), j=ign(gl_FragCoord.xy), s=0., hd=0., la=0.;
    for(int i=0;i<${LITE ? 12 : 22};i++){ float e=(float(i)+j)/${LITE ? '12.' : '22.'}, f=L*e*e, st=L*2.*e/${LITE ? '12.' : '22.'}; vec3 p=cp+wd*f; vec4 g=texture2D(tLM,p.xz*lmS); float h=max(0.,p.y-g.a), de=exp(-h*.055)*(.72+.56*sin(p.x*.17+p.z*.11+tm*.10)*sin(p.z*.13-p.x*.05+p.y*.2));
      if(am>.001){ vec4 q=smM*vec4(p,1.); float v; vec2 a=abs(q.xy-.5); if(max(a.x,a.y)<.49) v=step(q.z-.0004,un(texture2D(sm,q.xy))); else v=smoothstep(-.35,.45,p.y-g.r)*mix(.15,1.,smoothstep(-1.6,1.2,p.y-g.g)); s+=v*de*exp(-f*.010)*st; }
      if(hdP.w>.01&&nt>.01){ vec3 l=p-hdP.xyz; float r=length(l); hd+=smoothstep(.90,.992,dot(l/max(r,.01),hdD))/(1.+r*r*.018)*smoothstep(.2,1.5,r)*exp(-r*.03)*st; } }
    if(nt>.01) for(int i=0;i<${NLP};i++){ if(lmp[i].w<.01) continue; vec3 q=cp-lmp[i].xyz; float b=dot(q,wd), h=sqrt(max(dot(q,q)-b*b,.02)); la+=lmp[i].w*(atan((L+b)/h)-atan(b/h))/h; }     // the exact glow of a lamp along the line of sight
    float g=max(dot(wd,sd),0.); float ph=.055+.20*pow(g,3.)+.62*pow(g,12.)+.7*pow(g,60.); gl_FragColor=vec4(min(sc*s*ph*am+vec3(1.,.90,.74)*hd*nt*hz*14.+lmC*la*nt*hz,vec3(20.)),d); }`);
  const volB = mk({ t: N(null), d: V2() }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec4 c=texture2D(t,u); vec3 s=c.rgb; float w=1.; for(int i=-3;i<4;i++){ if(i==0) continue; vec4 q=texture2D(t,u+d*float(i)); float k=exp(-abs(q.a-c.a)/(c.a*.2+.6))*(1.-abs(float(i))*.18); s+=q.rgb*k; w+=k; } gl_FragColor=vec4(s/w,c.a); }');
  // a small copy of the frame with its distances, for the mirror rays of the next one
  const keep = mk({ t: N(null), z: N(null), nf, d: V2() }, LIN + 'uniform sampler2D t,z; uniform vec2 d; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++) c+=min(rd(t,u+vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*d),vec3(12.)); gl_FragColor=vec4(c*.25,min(lin(texture2D(z,u).r),9000.)); }');
  // the last pass: movement, corner shade, air light, glow, lens, film curve and grade
  const CARS = 5, fin = mk({ t: N(null), z: N(null), b: N(null), c: N(null), ao: N(null), vo: N(null), nf, pj, px: V2(), g: N(.5), n: N(0), bw: N(0), ex: N(1), tm: N(0), sh: N(.22), am: N(1), vm: N(1), mb: N(0), cw: N(new T3.Matrix4()), pv: N(new T3.Matrix4()), cA: N(Array.from({ length: CARS }, () => new T3.Vector4(0, -1e5, 0, 0))), cB: N(Array.from({ length: CARS }, () => new T3.Vector4())), cC: N(Array.from({ length: CARS }, () => new T3.Vector4())), gd: N(0), cl: N(0), nr: N(1.1) }, LIN + `
  uniform sampler2D t,z,b,c,ao,vo; uniform float g,n,bw,ex,tm,sh,am,vm,mb,gd,cl,nr; uniform vec2 px,pj; uniform mat4 cw,pv; uniform vec4 cA[${CARS}],cB[${CARS}],cC[${CARS}];
  vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537, q=v*(.983729*v+.4329510)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/q),0.,1.); }
  void main(){ vec3 k=rd(t,u); float d=lin(texture2D(z,u).r); float str=0.;
    if(mb>.01&&d>nr){ vec4 w=cw*vec4((u*2.-1.)*pj*d,-d,1.); vec3 o=w.xyz; // where was this spot a frame ago? Cars carry their own movement
      for(int i=0;i<${CARS};i++){ vec3 r=o-cA[i].xyz; float s=cB[i].x,q=cB[i].y; vec2 l=vec2(r.x*q-r.z*s,r.x*s+r.z*q); if(abs(l.x)<cB[i].z&&abs(l.y)<cB[i].w&&r.y>.06&&r.y<cA[i].w){ o-=cC[i].xyz; break; } }
      vec4 q=pv*vec4(o,1.); vec2 v=(u-(q.xy/q.w*.5+.5))*mb; float l=length(v); v*=min(1.,.030/max(l,1e-5)); l=min(l,.030); if(l>px.y*1.2){ float j=ign(gl_FragCoord.xy)-.5; vec3 s=min(k,vec3(8.)); float tw=1.; for(int i=0;i<${LITE ? 6 : 10};i++){ vec2 a=u-v*((float(i)+.5+j)/${LITE ? '6.' : '10.'}-.35); float e=lin(texture2D(z,a).r); float m=step(nr,e)*step(d*.55,e); s+=min(rd(t,a),vec3(8.))*m; tw+=m; } k=s/tw; str=smoothstep(0.,.006,l); } }
    if(str<1.){ vec3 nb=(min(rd(t,u+vec2(px.x,0.)),4.)+min(rd(t,u-vec2(px.x,0.)),4.)+min(rd(t,u+vec2(0.,px.y)),4.)+min(rd(t,u-vec2(0.,px.y)),4.))*.25; vec3 e=(min(k,4.)-nb)*sh*(1.-str); k=max(k+clamp(e,-k*.35,k*.35),0.); }
    if(am>.01){ vec2 p=px*2.; float a=0.,w=0.; for(int i=0;i<4;i++){ vec2 q=texture2D(ao,u+vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*p).rg; float m=1./(.02+abs(q.g-d)/d); a+=q.r*m; w+=m; } a=mix(1.,a/w,am); float l=dot(k,vec3(.3,.59,.11)); a=mix(a,mix(a,1.,.65),smoothstep(.5,2.2,l)); k*=mix(vec3(a),vec3(1.),vec3(.10,.03,0.)*(1.-a)); }
    k+=rd(vo,u)*vm; k+=(rd(b,u)*.6+rd(c,u)*.6*vec3(1.12,.98,.90))*g; vec2 q=u-.5; k*=1.-dot(q,q)*.62; k*=ex*1.65;
    k*=mix(vec3(1.),vec3(.955,1.,1.05),gd*.8); k=aces(k); k=mix(12.92*k,1.055*pow(max(k,1e-5),vec3(1./2.4))-.055,step(.0031308,k));
    float l=dot(k,vec3(.3,.59,.11)); k=mix(vec3(l),k,1.04-bw-cl*.12); vec3 s=k*k*(3.-2.*k); k=mix(k,s,.24*(1.-n*.5)-cl*.10); // film contrast, then cool shadows against warm lights
    vec3 sha=mix(vec3(.93,1.,1.07),vec3(.90,.98,1.10),n), hi=mix(vec3(1.035,1.005,.955),vec3(1.05,1.,.92),n); k*=mix(vec3(1.),mix(sha,hi,smoothstep(.08,.70,l)),1.-cl*.6); k+=vec3(.004,.007,.012)*(1.-l)*(1.-l);
    k+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453)-.5)*.016*(1.-l*.5); gl_FragColor=vec4(k,1.); }`);
  Object.assign(F, { M: { ao, aoB, vol, volB, keep, fin }, nf, pj, CARS, pv: new T3.Matrix4(), cam: new T3.Vector3(1e9, 0, 0) });
};
FILM.size = (rt, W, H) => {
  const F = FILM; for (const k of ['a1', 'a2', 'v1', 'v2', 'k1']) { F[k]?.dispose(); F[k] = null; } F.ready = 0; F.on.value = 0; F.use = !F.off && F.q > 0 && F.can && PX.level > 0; F.sh.value = F.use ? 1 : 0; if (!F.use) return;
  rt.depthTexture = new T3.DepthTexture(W, H, T3.UnsignedInt248Type, undefined, undefined, undefined, T3.NearestFilter, T3.NearestFilter, undefined, T3.DepthStencilFormat); const D = rt.dispose.bind(rt), dt = rt.depthTexture; rt.dispose = () => { dt.dispose(); D(); };
  const T = k => new T3.WebGLRenderTarget(Math.max(2, W / k | 0), Math.max(2, H / k | 0), { type: T3.HalfFloatType, depthBuffer: false, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter }); F.a1 = T(2); F.a2 = T(2); F.k1 = T(LITE ? 3 : 2); F.a1.texture.minFilter = F.a1.texture.magFilter = T3.NearestFilter; if (F.q > 1) { F.v1 = T(4); F.v2 = T(4); }
  F.M.fin.uniforms.px.value.set(1 / W, 1 / H); F.M.ao.uniforms.px.value.set(1 / W, 1 / H); F.M.keep.uniforms.d.value.set(.7 / W, .7 / H);
};
const _fm = new T3.Matrix4(), _fw = new T3.Color(1, .92, .80);
// runs after the scene is drawn into rt. bl: the glow pictures. Returns nothing; draws to the screen
FILM.draw = (rt, b1, c1, pass) => {
  const F = FILM, M = F.M, z = rt.depthTexture, ty = Math.tan(camera.fov * PI / 360), night = ENV.night; F.nf.value.set(camera.near, camera.far); F.pj.value.set(ty * camera.aspect, ty);
  const A = M.ao.uniforms, B = M.aoB.uniforms; A.z.value = z; pass(M.ao, F.a1); B.t.value = F.a1.texture; B.d.value.set(1 / F.a1.width, 0); pass(M.aoB, F.a2); B.t.value = F.a2.texture; B.d.value.set(0, 1 / F.a1.height); pass(M.aoB, F.a1);
  const U = M.fin.uniforms, air = !!F.v1; if (air) {
    const V = M.vol.uniforms, G = M.volB.uniforms, sm = sun.shadow.map; V.z.value = z; V.sm.value = sm ? sm.texture : null; V.smM.value.copy(sun.shadow.matrix); V.cw.value.copy(camera.matrixWorld); V.cp.value.copy(camera.position); V.sc.value.copy(sun.color).lerp(_fw, .28).multiplyScalar(sun.intensity); V.sd.value = LDIR;
    const inn = ENV.inside ? .25 : 1, low = 1 - clamp((LDIR.y - .2) / .55, 0, 1); V.am.value = sm && night < .6 ? inn * (FILM.air || 1) * (.0048 + .0092 * low) * (1 + SKW.wet * .8) * (1 - SKW.cloud * .9) * (AIR.alt > 60 ? .3 : 1) : 0; V.nt.value = LMU.cNt.value; V.hz.value = inn * (.00015 + .00034 * Math.max(SKW.wet * .7, SKW.rain)); V.tm.value = G_t(); pass(M.vol, F.v1);
    G.t.value = F.v1.texture; G.d.value.set(1 / F.v1.width, 0); pass(M.volB, F.v2); G.t.value = F.v2.texture; G.d.value.set(0, 1 / F.v1.height); pass(M.volB, F.v1); }
  const K = M.keep.uniforms; K.t.value = rt.texture; K.z.value = z; pass(M.keep, F.k1); LMU.tPv.value = F.k1.texture; LMU.uSq.value = 0; _fm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); LMU.uPV.value.copy(_fm); 
  // movement: only between two frames of the same shot
  const cut = !F.ready || F.cam.distanceTo(camera.position) > 6, dt = clamp(F.dt || .016, .004, .1); U.mb.value = air && !cut && !G.paused ? F.shut * .30 * (1 / 30) / dt * (P.car || P.air ? 1 : .35) : 0; U.pv.value.copy(F.pv); U.cw.value.copy(camera.matrixWorld); U.nr.value = FP.on || P.air ? 1.25 : .5;
  const near = vehicles.filter(v => v === P.car || hyp(v.vx, v.vz) > 1).map(v => [v === P.car ? -1 : dist(v, camera.position), v]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < F.CARS; i++) { const v = near[i]?.[1], a = U.cA.value[i]; if (!v) { a.set(0, -1e5, 0, 0); continue; } a.set(v.x, v.y, v.z, v.s.H + .5); U.cB.value[i].set(Math.sin(v.h), Math.cos(v.h), v.s.W * .5 + .22, v.s.L * .5 + .25); U.cC.value[i].set(v.vx * dt, 0, v.vz * dt); }
  F.pv.copy(_fm); F.cam.copy(camera.position); F.ready = 1; F.on.value = 1;
  U.t.value = rt.texture; U.z.value = z; U.b.value = b1.texture; U.c.value = c1.texture; U.ao.value = F.a1.texture; U.vo.value = air ? F.v1.texture : null; U.vm.value = air ? 1 : 0; U.n.value = night; U.ex.value = lerp(1, 1.5, night); U.tm.value = G_t() % 7; U.bw.value = lerp(U.bw.value, G.over ? .9 : 0, .06); U.cl.value = SKW.cloud; U.gd.value = clamp(1 - Math.abs(ENV.t - 17.6) / 1.6, 0, 1) * (1 - SKW.cloud); pass(M.fin, null);
};
const G_t = () => G.t % 600;
// ---- what the tyres throw: spray from wet streets, dust and grit from soft ground
FILM.tyres = dt => {
  const F = FILM; F.dt = dt; if (F.q < 1) return; const w = SKW.wet, lit = Math.max(.05, (1 - ENV.night) * (1 - SKW.cloud * .45)) * .55 + LMU.cNt.value * .05; F.ta = (F.ta || 0) + dt; if (F.ta < .033) return; F.ta = 0;
  for (const v of vehicles) { const s = hyp(v.vx, v.vz); if (s < 5 || v.dead || v.vy < -1 || dist(v, camera.position) > (v === P.car ? 1e9 : LITE ? 45 : 80)) continue; if (FP.on && v === P.car) continue; const soft = v.off, k = Math.min(1, (s - 5) / 20); if (w < .25 && !soft) continue;
    for (const sd of [-1, 1]) { if (Math.random() > .35 + k * .6) continue; const si = Math.sin(v.h), co = Math.cos(v.h), x = v.x - si * v.s.L * .36 - co * sd * v.s.W * .42, z = v.z - co * v.s.L * .36 + si * sd * v.s.W * .42, y = v.y + .12;
      if (w >= .25) { const a = lit * (.10 + .12 * k) * w; puff(x, y + .1, z, { vx: v.vx * .42 + rnd(-.8, .8), vy: rnd(.5, 1.7) * (.5 + k), vz: v.vz * .42 + rnd(-.8, .8), l: rnd(.35, .85), s0: .28, s1: 1.1 + 1.5 * k, r: a, g: a * 1.03, b: a * 1.07, a: .12 * w, gr: 1.5 }); if (Math.random() < k * .8) puff(x, y, z, { vx: v.vx * .55 + rnd(-1.5, 1.5), vy: rnd(1, 3), vz: v.vz * .55 + rnd(-1.5, 1.5), l: rnd(.25, .5), s0: .05, s1: .04, r: lit * .7, g: lit * .74, b: lit * .8, a: .5, gr: 9.8 }); }
      else { const a = lit * .20; if (Math.random() < .5) puff(x, y, z, { vx: v.vx * .25 + rnd(-.6, .6), vy: rnd(.3, 1.1), vz: v.vz * .25 + rnd(-.6, .6), l: rnd(.6, 1.4), s0: .3, s1: 1.1 + 1.2 * k, r: .52 * a, g: .43 * a, b: .31 * a, a: .13 }); if (Math.random() < k) puff(x, y, z, { vx: v.vx * .3 + rnd(-2, 2), vy: rnd(1.5, 4), vz: v.vz * .3 + rnd(-2, 2), l: rnd(.3, .7), s0: .06, s1: .05, r: .07 * lit, g: .085 * lit, b: .03 * lit, a: .9, gr: 9.8 }); } } }
};
// one step down when frames stay slow, before the picture itself is made smaller
FILM.slower = () => { if (!FILM.use || FILM.q < 2) return false; FILM.q = FILM.q > 2 ? 2 : 1; return true; };
