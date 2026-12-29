// Trees too far away to need leaves: each kind is drawn once into a sheet, then stood up as a card that turns to face you.
// This is what lets the haze be thin: there is always a next row of forest behind the last one.
import { THREE, R, Q, atm } from './gfx.js';
const CW = 8, CH = 4, PX = 256; let rt = null, mat = null, ready = false; const cell = {}, geo = {};
const kinds = { pine: 2, whiteoak: 2, redoak: 1, beech: 2, maple: 1, holly: 1, cedar: 1, dead: 3, tfern: 3 };
{ let i = 0; for (const k in kinds) for (let v = 0; v < kinds[k]; v++) cell[k + v] = i++; }
export const farOf = (k, v) => cell[k + v % (kinds[k] || 1)] === undefined ? null : k + v % kinds[k];
export function farGeo(G, k, v) { // a card the size of the tree
  const id = farOf(k, v); if (!id) return null; if (geo[id]) return geo[id]; const l = G[k][v % kinds[k]][1], b = new THREE.Box3(); for (const g of [l.b, l.c]) if (g) { g.computeBoundingBox(); b.union(g.boundingBox); }
  const w = Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z) * 1.02, y0 = Math.max(b.min.y, -.4), y1 = b.max.y * 1.01, n = cell[id], cx = n % CW, cy = n / CW | 0, e = .004, u = [(cx + e) / CW, (cx + 1 - e) / CW], t = [(cy + e) / CH, (cy + 1 - e) / CH], g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-w, y0, 0, w, y0, 0, w, y1, 0, -w, y1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([u[0], t[0], u[1], t[0], u[1], t[1], u[0], t[1]], 2)); g.setAttribute('q', new THREE.Float32BufferAttribute([-1, 0, 1, 0, 1, 1, -1, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.userData = { w, y0, y1 }; return geo[id] = g;
}
export function farMat() {
  rt ??= new THREE.WebGLRenderTarget(CW * PX, CH * PX * 2, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true }); rt.texture.anisotropy = 4;
  return mat ??= atm(new THREE.MeshLambertMaterial({ map: rt.texture, side: THREE.DoubleSide, alphaToCoverage: true }), { key: 'far', vh: 'attribute vec2 q;varying vec2 vQ;varying vec3 vR,vF;varying float vH;', v: '{vec2 d=normalize(cameraPosition.xz-instanceMatrix[3].xz);vR=vec3(d.y,0.,-d.x);vF=vec3(d.x,0.,d.y);transformed=vec3(transformed.x*d.y,transformed.y,-transformed.x*d.x);vQ=q;vH=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);}', fh: 'varying vec2 vQ;varying vec3 vR,vF;varying float vH;', 
    f: '{vec4 c=texture2D(map,vMapUv,-.4);float a=clamp((c.a-.40)/max(fwidth(c.a),.05)+.5,0.,1.);if(a<.1)discard;c.rgb/=max(c.a,.05);c.rgb*=c.rgb;diffuseColor=vec4(c.rgb*(.72+.5*vH)*mix(vec3(1.),vec3(1.06,1.,.84),vH),a);}',
    nm: '{vec3 n=normalize(vR*vQ.x*.95+vec3(0.,1.,0.)*(.15+.5*vQ.y)+vF*.55);normal=normalize(mat3(viewMatrix)*n);}', fl: 'reflectedLight.indirectDiffuse*=.45+.6*vQ.y;' });
}
export function bakeFar(G, T) { // once, when the leaf and bark pictures are in
  if (ready || !T.plants.image || !T.bark.image) return; ready = true; farMat(); const S = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, 0, -60, 60), vs = 'attribute vec4 aC;varying vec2 u;varying float k,ny;void main(){u=uv;k=aC.x;ny=normal.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const M = [new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: T.bark } }, vertexShader: vs, fragmentShader: 'varying vec2 u;varying float k,ny;uniform sampler2D t;void main(){vec3 c=texture2D(t,u).rgb;float l=dot(c,vec3(.33));c=mix(vec3(l),c,.6)*vec3(.72,.68,.62)*mix(.35,1.,k);gl_FragColor=vec4(sqrt(c),1.);}' }), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: T.plants } }, vertexShader: vs, fragmentShader: 'varying vec2 u;varying float k,ny;uniform sampler2D t;void main(){vec4 c=texture2D(t,u,-.5);if(c.a<.4)discard;float l=dot(c.rgb,vec3(.33));c.rgb=mix(vec3(l),c.rgb,.7)*vec3(.86,.92,.76)*mix(.34,1.,k)*(.80+.35*abs(ny));gl_FragColor=vec4(sqrt(c.rgb*.8),1.);}' })];
  const old = R.getRenderTarget(), cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), sh = R.shadowMap.enabled; R.shadowMap.enabled = false; R.setClearColor(0, 0); rt.scissorTest = true;
  for (const k in kinds) for (let v = 0; v < kinds[k]; v++) { if (!G[k]) continue; const n = cell[k + v], g = farGeo(G, k, v).userData, l = G[k][v % G[k].length][k === 'tfern' ? 0 : 1], x = n % CW * PX, y = (n / CW | 0) * PX * 2; c.left = -g.w; c.right = g.w; c.bottom = g.y0; c.top = g.y1; c.updateProjectionMatrix(); S.clear(); if (l.b) S.add(new THREE.Mesh(l.b, M[0])); if (l.c) S.add(new THREE.Mesh(l.c, M[1])); rt.viewport.set(x, y, PX, PX * 2); rt.scissor.set(x, y, PX, PX * 2); R.setRenderTarget(rt); R.render(S, c); }
  S.clear(); for (const m of M) m.dispose(); R.setRenderTarget(old); R.setClearColor(cc, ca); R.shadowMap.enabled = sh;
}
