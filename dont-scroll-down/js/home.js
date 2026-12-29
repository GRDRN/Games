// The rest of the house: hall, living room, kitchen, bathroom and sewing room, modelled in Blender. Light from the
// windows (moon), the bedroom door (spill), the dawn and the soft corner shade are worked out ahead in one sheet.
import * as THREE from 'three';import{PHONE,R,P,cam}from'./core.js';import{lit,geo,sheet,unpack,image,settled,wrap,beads,LOOK}from'./room.js';
const U={lm:{value:null},mx:{value:new THREE.Vector4(1,1,1,1)},kL:{value:new THREE.Color()},kC:{value:new THREE.Color()},kM:{value:new THREE.Color()},kW:{value:new THREE.Color()},kB:{value:new THREE.Color()},kS:{value:6},kE:{value:0},pL:{value:new THREE.Vector3(2.4,.87,.33)},pC:{value:new THREE.Vector3(1.6,4.2,17)},eP:{value:new THREE.Vector3()}};
export const TONE={moon:new THREE.Color(.34,.50,.84).multiplyScalar(1.05),dawn:new THREE.Color(1,.60,.34).multiplyScalar(3.2),glass:new THREE.Color(.30,.46,.80).multiplyScalar(.55),spill:1,env:.10,bounce:new THREE.Color(1,.90,.70).multiplyScalar(.036)};
const V=k=>new THREE.Vector2(k,k),D=THREE.DoubleSide,BUMP='+(1.-dot(texture2D(map,vMapUv).rgb,vec3(.8)))*.25-.1',TILE='+(1.-smoothstep(.25,.55,texture2D(map,vMapUv).r))*.55';
const M={paper:['t_paper','t_paper_n',{normalScale:V(.6)}],flor:['h_flor','h_wall_n',{normalScale:V(.55)}],sprig:['h_sprig','h_wall_n',{normalScale:V(.55)}],bead:['h_bead','h_bead_n',{}],paint:['h_paint','h_paint_n',{normalScale:V(.8),side:D}],plaster:['r_plaster','r_plaster_n',{normalScale:V(.5)}],
 subw:['h_subw','h_subw_n',{normalScale:V(.8)},TILE],hexf:['h_hexf','h_hexf_n',{normalScale:V(.8)}],lino:['h_lino','h_lino_n',{normalScale:V(.8)}],floor:['t_wood','t_wood_n',{},BUMP],wood:['r_wood','r_wood_n',{normalScale:V(.7),side:D}],rugp:['h_rugp','h_rugp_n',{normalScale:V(1.1),side:D}],rug:['r_rug','r_rug_n',{normalScale:V(1.2),side:D}],
 cloth:['t_cloth','t_cloth_n',{normalScale:V(.9),side:D,color:new THREE.Color(1.9,1.9,1.9)}],print:['h_print',null,{side:D}],plain:[null,null,{side:D}],metal:[null,null,{side:D,metalness:.9}]};
const mats={},G={hall:[],liv:[],kit:[],bath:[],sew:[]},SHELL=/^(paper|flor|sprig|bead|plaster|subw|hexf|lino|floor|rugp|rug)$/;let lm=null,env=null;const got={};
const material=(m,l)=>mats[m+l]??=(()=>{const[a,b,x,bump]=M[m];return lit(new THREE.MeshStandardMaterial({vertexColors:true,...(a?{map:wrap(a,true)}:{}),...(b?{normalMap:wrap(b,false)}:{}),shadowSide:/plain|paint|wood|metal|print/.test(m)?THREE.BackSide:null,...x}),l,bump,U,1);})();
const part=n=>got[n]??=(async()=>{const[o]=await Promise.all([fetch('a/'+n+'.json').then(r=>{if(!r.ok)throw Error(n);return r.json();}),lm??=Promise.all(['spill','dawn','moon','ao'].map(k=>image('h_l_'+k))).then(L=>{U.lm.value=sheet(L);})]);
  U.mx.value.set(...o.max);const d=unpack(o),ms=new Set();for(const p of d.o.parts){const m=material(p.m,p.l);ms.add(m);G[p.r].push([m,geo(d,p),p.l,!SHELL.test(p.m)&&!(p.m==='print'&&!p.l)&&!(PHONE&&!p.l&&p.m==='paint')]);}await settled([...ms]);})().catch(e=>{delete got[n];lm=null;throw e;});
// ---- which rooms can be seen from here: look through each doorway in turn, narrowing the view as it goes
const RECT={bed:[0,0,4.2,4],bath:[4.2,0,6.6,4],sew:[6.6,0,12,4],hall:[0,4,12,5.6],liv:[0,5.6,6.8,10.6],kit:[6.8,5.6,12,10.6]};
const DOOR=[['bed','hall',3,4,3.9,4],['bath','hall',5,4,5.85,4],['sew','hall',8.2,4,9.1,4],['hall','liv',2.2,5.6,3.7,5.6],['hall','kit',9.4,5.6,10.35,5.6],['liv','kit',6.8,7.6,6.8,8.8]];
const at=(x,z)=>{for(const r in RECT){const q=RECT[r];if(x>=q[0]&&x<=q[2]&&z>=q[1]&&z<=q[3])return r;}return null;};
export function seen(x,z,out=new Set()){const r0=at(x,z);if(!r0){for(const r in RECT)out.add(r);return out;}
 const go=(r,mid,half,came)=>{out.add(r);for(const d of DOOR){if(d===came||(d[0]!==r&&d[1]!==r))continue;const to=d[0]===r?d[1]:d[0],near=Math.abs(d[2]===d[4]?x-d[2]:z-d[3])<.35;if(near&&r===r0){const a=Math.atan2((d[3]+d[5])/2-z,(d[2]+d[4])/2-x),l=Math.hypot((d[2]+d[4])/2-x,(d[3]+d[5])/2-z);if(l<1.1){go2(to,null,0,d);continue;}}
   let a=Math.atan2(d[3]-z,d[2]-x),b=Math.atan2(d[5]-z,d[4]-x),w=b-a;w=Math.atan2(Math.sin(w),Math.cos(w));let m=a+w/2,h=Math.abs(w)/2+.02;
   if(mid!==null){let k=Math.atan2(Math.sin(m-mid),Math.cos(m-mid));const lo=Math.max(-half,k-h),hi=Math.min(half,k+h);if(hi<=lo)continue;m=mid+(lo+hi)/2;h=(hi-lo)/2;}
   go2(to,m,h,d);}};let n=0;const go2=(...a)=>{if(n++<40)go(...a);};go(r0,null,0,null);return out;}
// ---- puts the rooms in a house scene; full: every room (stories), otherwise only the hall that shows through the bedroom door
export function rooms(s,o,bed,full){const g={bed};for(const r in G){g[r]=new THREE.Group();s.add(g[r]);}
 const wetT=beads(),pane=(r,x,z,w,y0,y1,back)=>{const q=new THREE.Group();q.position.set(x,(y0+y1)/2,z);if(back)q.rotation.y=Math.PI;const a=new THREE.PlaneGeometry(w,y1-y0),b=new THREE.Mesh(a,o.glass),c=new THREE.Mesh(a,new THREE.MeshBasicMaterial({map:wetT,transparent:true,depthWrite:false}));c.position.z=.003;q.add(b,c);g[r].add(q);return c;};
 const wet=[pane('sew',10.15,-.055,1.34,.93,2.07,0),pane('liv',3.3,10.655,1.84,.93,2.07,1),pane('kit',8.3,10.655,1.44,1.13,2.07,1)];
 for(const c of wet)c.parent.visible=!!full;
 if(!full)for(const[x,w,h]of[[2.95,1.5,2.2],[9.875,.95,2.08]]){const d=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0x010203,fog:false}));d.position.set(x,h/2,5.58);d.rotation.y=Math.PI;g.hall.add(d);} // the rooms beyond are only loaded for the stories set here
 const fine=[];let here0=null;const fill=()=>{for(const r in G)if(!g[r].userData.full&&G[r].length){g[r].userData.full=1;for(const[m,q,l,c]of G[r]){const e=new THREE.Mesh(q,m);e.userData.keep=1;e.receiveShadow=true;e.castShadow=c;if(c&&!l)fine.push([r,e]);g[r].add(e);}}};
 const was=s.onBeforeRender,S=new Set();o.see=null;
 s.onBeforeRender=(...a)=>{was(...a);const q=o.glass.color,l=o.lamp.intensity/1.9,c=o.crt.intensity/1.45,k=o.dawn||0,f=TONE;
  U.kL.value.copy(LOOK.lamp).multiplyScalar(l*f.spill);U.kL.value.r+=LOOK.crt.r*c*.10;U.kL.value.g+=LOOK.crt.g*c*.10;U.kL.value.b+=LOOK.crt.b*c*.10;U.kC.value.copy(f.dawn).multiplyScalar(k);
  const m=k?0:1;U.kM.value.copy(f.moon);U.kM.value.r*=q.r/.55*m;U.kM.value.g*=q.g/.55*m;U.kM.value.b*=q.b/.55*m;if(k)U.kW.value.copy(q);else{U.kW.value.copy(f.glass);U.kW.value.r*=q.r/.55;U.kW.value.g*=q.g/.55;U.kW.value.b*=q.b/.55;}
  for(const w of wet)w.material.color.copy(q).multiplyScalar(1.1);U.kB.value.copy(f.bounce).multiplyScalar(P.light);U.kE.value=f.env*(.12+P.light*.9+k*3);
  const C=a[2]&&a[2].isCamera?a[2]:cam;if(o.all)for(const r in g)g[r].visible=true;else{S.clear();const e=C.matrixWorld.elements;seen(e[12],e[14],S);for(const r in g)g[r].visible=S.has(r);const h=at(e[12],e[14]);if(h!==here0&&full){here0=h;for(const[r,m]of fine)m.castShadow=r===h||h===null;for(const m of bed.children)if(m.geometry.attributes.bkd){m.userData.cast0??=m.castShadow;m.castShadow=h==='bed'&&m.userData.cast0;}}}};
 const need=full?['home1','home2']:['home1'];
 return Promise.all(need.map(part)).then(()=>{fill();if(full){if(!env){const Q=new THREE.PMREMGenerator(R),t=new THREE.WebGLCubeRenderTarget(96,{type:THREE.HalfFloatType}),c=new THREE.CubeCamera(.05,14,t);c.position.set(3.6,1.4,7.6);o.all=1;const L=P.light,q=o.glass.color.clone(),z=TONE.moon.clone();TONE.moon.set(1.6,1.6,1.6);o.glass.color.setScalar(.55);const sa=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;c.update(R,s);R.shadowMap.autoUpdate=sa;TONE.moon.copy(z);o.glass.color.copy(q);o.all=0;env=Q.fromCubemap(t.texture).texture;t.dispose();}
   for(const k of['metal0','metal1','plain0','plain1'])if(mats[k]&&mats[k].envMap!==env){mats[k].envMap=env;mats[k].needsUpdate=true;}}});}
// give the picture memory back while another story is told; it is sent to the graphics chip again when next needed
export const rest=()=>{for(const r in G)if(r!=='hall')for(const[,q]of G[r])q.dispose();for(const n of['flor','sprig','subw','hexf','lino'])for(const t of[mats[n+1]?.map,mats[n+1]?.normalMap])t?.dispose();};
