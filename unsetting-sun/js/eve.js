// The light of the vale: a sky painted once per hour of the evening, a low sun, and mist.
import * as THREE from '../lib/three.min.js';
import {Stage,AIR} from './stage.js';
import {lerp} from './util.js';
const V3=THREE.Vector3;
// gold, red, blue: where the sun stands and what it does to everything
export const HOURS=[
 {disc:.030,el:.30,sun:[1.,.76,.48],pow:7.4,far:[.30,.315,.30],glow:[.92,.64,.36],top:[.17,.29,.42],mid:[.50,.53,.48],hor:[1.12,.82,.48],hemi:[.56,.68,.80],gnd:[.24,.18,.11],amb:1.35,ray:1,expo:1.5},
 {disc:-.012,el:.22,sun:[1.,.42,.17],pow:6.2,far:[.26,.155,.135],glow:[1.40,.46,.17],top:[.10,.12,.21],mid:[.42,.20,.18],hor:[1.20,.40,.14],hemi:[.50,.42,.52],gnd:[.20,.11,.08],amb:1.15,ray:1.1,expo:1.5},
 {disc:-.062,el:.17,sun:[1.,.42,.26],pow:2.9,far:[.075,.110,.170],glow:[.46,.22,.20],top:[.020,.050,.115],mid:[.065,.105,.19],hor:[.52,.25,.21],hemi:[.34,.50,.80],gnd:[.08,.09,.12],amb:1.15,ray:.8,expo:1.65},
 {disc:-.5,el:.75,sun:[.42,.55,.85],pow:1.9,far:[.030,.042,.075],glow:[.05,.07,.12],top:[.008,.014,.034],mid:[.02,.032,.07],hor:[.05,.065,.11],hemi:[.34,.44,.72],gnd:[.07,.08,.12],amb:.95,ray:.25,expo:1.9}];
// the sun never moves, but each part of the vale has its own air and its own shade. These replace the first hour's values where you
// stand and give way to the later hours. thin/low/wall: haze everywhere, haze near the ground, and how soon the far hills go. sh: tint of the shade
export const LOOKS={
 graves:{sun:[1.,.74,.46],pow:7.8,far:[.185,.255,.350],glow:[.98,.62,.33],top:[.105,.215,.42],mid:[.40,.51,.61],hor:[1.12,.80,.47],hemi:[.40,.60,.98],gnd:[.20,.17,.14],amb:1.50,ray:1,expo:1.5,thin:.0007,low:.0026,wall:.00125,sh:[.86,.98,1.14]},
 field:{sun:[1.,.75,.45],pow:7.9,far:[.205,.255,.310],glow:[1.00,.66,.36],top:[.105,.22,.43],mid:[.43,.51,.57],hor:[1.12,.80,.46],hemi:[.42,.60,.96],gnd:[.26,.20,.12],amb:1.45,ray:1.1,expo:1.42,thin:.0006,low:.0022,wall:.00115,sh:[.90,.98,1.10]},
 watch:{sun:[1.,.80,.58],pow:5.8,far:[.165,.225,.265],glow:[.60,.50,.37],top:[.12,.19,.29],mid:[.35,.43,.48],hor:[.84,.70,.50],hemi:[.40,.58,.84],gnd:[.17,.16,.14],amb:1.70,ray:.9,expo:1.5,thin:.0010,low:.0036,wall:.0014,sh:[.88,1.0,1.09]},
 chapel:{sun:[1.,.74,.52],pow:5.6,far:[.095,.155,.250],glow:[.36,.33,.34],top:[.075,.15,.30],mid:[.23,.33,.47],hor:[.70,.56,.44],hemi:[.37,.55,.92],gnd:[.15,.17,.21],amb:2.9,ray:.7,expo:1.62,thin:.0010,low:.0042,wall:.0014,sh:[.86,.98,1.14]},
 lake:{sun:[1.,.86,.70],pow:6.4,far:[.255,.365,.470],glow:[.90,.83,.70],top:[.13,.26,.43],mid:[.44,.58,.70],hor:[.98,.90,.75],hemi:[.44,.63,.95],gnd:[.17,.21,.24],amb:1.55,ray:1,expo:1.42,thin:.0009,low:.0052,wall:.00105,sh:[.85,.99,1.14]},
 court:{sun:[1.,.64,.36],pow:8.4,far:[.140,.175,.255],glow:[1.05,.53,.28],top:[.060,.115,.25],mid:[.31,.36,.47],hor:[1.16,.66,.35],hemi:[.35,.50,.95],gnd:[.15,.13,.13],amb:1.45,ray:1.15,expo:1.5,thin:.0006,low:.0024,wall:.0012,sh:[.87,.97,1.15]}};
const NUM=['pow','amb','ray','expo','thin','low','wall'],VEC=['sun','far','glow','top','mid','hor','hemi','gnd','sh'],BASE={thin:.0007,low:.0030,wall:.00125,sh:[.90,1.,1.06]};
const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// how much of each look there is at a place: one after the other down the vale, and the chapel off to the side
export function lookAt(x,z){const g=ease(-26,-52,z),w=ease(-112,-138,z),l=ease(-178,-198,z),c=ease(-256,-274,z),h=ease(-17,-27,x)*ease(-158,-166,z)*ease(-194,-188,z),W={graves:1-g,field:g*(1-w),watch:w*(1-l),lake:l*(1-c),court:c};const o={};for(const k of NUM){o[k]=0;for(const n in W)o[k]+=W[n]*LOOKS[n][k];o[k]=lerp(o[k],LOOKS.chapel[k],h)}for(const k of VEC)o[k]=[0,1,2].map(i=>{let s=0;for(const n in W)s+=W[n]*LOOKS[n][k][i];return lerp(s,LOOKS.chapel[k][i],h)});return o}
const mix=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
export class Eve extends Stage{
 constructor(c,q){super(c,q);this.hour=0;this.place=null;this.uDisc={value:new V3()};this.cam.far=1500;this.cam.near=.3}
 bakeClouds(){const r=this.r,w=this.q.phone?1024:2048,rt=this.cl=new THREE.WebGLRenderTarget(w,w/4,{type:THREE.HalfFloatType,depthBuffer:false,wrapS:THREE.RepeatWrapping});this.fs.material=new THREE.ShaderMaterial({depthTest:false,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
   float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.07+vec3(3.1,1.7,5.3);a*=.5;}return s;}
   float dn(vec3 d){vec2 p=d.xz/(d.y+.13);float w=fb(vec3(p*.55,3.));float c=fb(vec3(p.x*.62+w*1.5,p.y*1.35+w*.6,1.));float st=fb(vec3(p.x*.35+4.,p.y*2.8,7.+w));return smoothstep(.44,.82,c)*.9+smoothstep(.50,.80,st)*.35*smoothstep(.0,.2,d.y);}
   void main(){float a=(v.x-.5)*6.2831853,e=pow(v.y,1.35)*1.5708;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));float c=dn(d);vec3 s=normalize(vec3(0.,.12,-1.));float t=0.;for(int i=1;i<5;i++)t+=dn(normalize(d+s*float(i)*.045));gl_FragColor=vec4(c,exp(-t*.95),fb(d*vec3(9.,22.,9.)),1.);}`});r.setRenderTarget(rt);r.render(this.fsS,this.fsC);r.setRenderTarget(null)}
 sky(){this.bakeClouds();const U=this.u,k=['uTop','uMid','uHor'];this.sk={uTop:{value:new V3()},uMid:{value:new V3()},uHor:{value:new V3()},uNight:{value:0}};
  const m=this.mSky=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,...this.sk,uDisc:this.uDisc,t:{value:this.cl.texture}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
   fragmentShader:'varying vec3 d;uniform sampler2D t;uniform vec3 uTop,uMid,uHor,uDisc;uniform float uNight,uTime;'+AIR+`float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.),g=max(dot(v,uDisc),0.),e=asin(clamp(y,0.,1.));float az=atan(v.x,-v.z);vec3 c=mix(uHor*mix(.42,1.,pow(g,3.)),uMid,smoothstep(0.,.20,y));c=mix(c,uTop,smoothstep(.10,.62,y));
     vec4 q=textureLod(t,vec2(az/6.2831853+.5+uTime*.00016,pow(e/1.5708,1./1.35)),0.);float near=pow(g,5.);vec3 lit=mix(uMid*.95,uHor*1.55,near*.75+.25*q.y),dk=mix(uTop*.75,uMid*.42,.5);vec3 cl=mix(dk,lit,q.y*(.55+.45*q.z))+uSunC*.05*near*q.y;c=mix(c,cl,clamp(q.x*1.05,0.,.94)*smoothstep(-.01,.07,v.y));
     float hz=exp(-y*13.);c=mix(c,mix(uFogC,uFogS,pow(g,7.)*.95),hz*.75);
     float s=dot(v,uDisc);float ds=smoothstep(.99945,.99962,s);c+=uSunC*(ds*3.2*(1.-q.x*.4)+pow(g,900.)*.55+pow(g,60.)*.050+pow(g,8.)*.018);
     if(uNight>0.){vec3 p=floor(v*210.);float r=hh(p),o=length(fract(v*210.)-.5);c+=vec3(.75,.85,1.)*step(.9955,r)*smoothstep(.42,.05,o)*(.3+1.6*fract(r*7919.))*uNight*(1.-q.x)*smoothstep(.02,.2,v.y)*.55;}
     if(v.y<0.)c=mix(c,uFogC,smoothstep(0.,-.06,v.y));gl_FragColor=vec4(c,1.);}`});
  this.dome=new THREE.Mesh(new THREE.SphereGeometry(900,40,20),m);this.dome.frustumCulled=false;this.dome.renderOrder=-9;this.dome.layers.enableAll();this.scene.add(this.dome);this.setHour(0)}
 // h may fall between two hours
 setHour(h){this.hour=h;this.light(h);this.shAt.set(1e9,0,0)}
 // where you stand, in the colours of that place; far moves (a new start, a walk between bells) take it at once
 stand(x,z,snap){const p=this.place;if(p&&!snap&&Math.hypot(p[0]-x,p[1]-z)<.35)return;this.place=[x,z];this.look=lookAt(x,z);this.light(this.hour)}
 light(h){const i=Math.min(HOURS.length-2,Math.floor(h)),w=h-i,A=HOURS[i],B=HOURS[i+1],U=this.u,L=this.look&&this.film!==false?this.look:null,kl=L?Math.max(0,1-h):0,l=k=>{const v=lerp(A[k]??BASE[k],B[k]??BASE[k],w);return L&&L[k]!==undefined?lerp(v,L[k],kl):v},m=k=>{const v=mix(A[k]??BASE[k],B[k]??BASE[k],w);return L&&L[k]?mix(v,L[k],kl):v};const yaw=-.20,el=l('el'),de=l('disc');U.uSun.value.set(Math.sin(yaw)*Math.cos(el),Math.sin(el),-Math.cos(yaw)*Math.cos(el));this.disc=de;
  const c=m('sun'),p=l('pow');U.uSunC.value.setRGB(c[0]*p,c[1]*p,c[2]*p);this.sun.color.copy(U.uSunC.value);U.uFogC.value.setRGB(...m('far'));U.uFogS.value.setRGB(...m('glow'));this.hemi.color.setRGB(...m('hemi'));this.hemi.groundColor.setRGB(...m('gnd'));this.hemi.intensity=l('amb');for(const[k,n]of[['uTop','top'],['uMid','mid'],['uHor','hor']])this.sk[k].value.set(...m(n));this.sk.uNight.value=Math.max(0,(h-1.4)/1.6);this.mFinal.uniforms.expo.value=l('expo');this.uRay.value=.0012*l('ray');const F=U.uFog.value;F.x=l('thin');F.y=l('low');F.w=l('wall');if(this.wide){F.x*=.5;F.y*=.4;F.w*=.6;this.mFinal.uniforms.expo.value*=.84;this.uRay.value*=.6}this.mFinal.uniforms.shc.value.set(...m('sh'))}
 // the sun hangs by the King's brow wherever you look from. K: his head
 aimKing(eye,K){const dx=K.x-eye.x,dz=K.z-eye.z,a=Math.atan2(K.top-eye.y,Math.hypot(dx,dz))+this.disc,l=Math.hypot(dx,dz);this.uDisc.value.set(dx/l*Math.cos(a),Math.sin(a),dz/l*Math.cos(a))}
}
