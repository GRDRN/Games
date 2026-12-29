// The hounds: one sculpted body, painted per dog, with walk, trot and gallop worked out from where each foot has to land.
import * as THREE from '../lib/three.min.js?v=1';
import {rnd,ss,lerp,clamp,height} from './block.js?v=25';
let geo,rig,W;
export async function loadHound(world){W=world;rig=await fetch('assets/hound.json').then(r=>r.json());const b=Uint8Array.from(atob(rig.b64),c=>c.charCodeAt(0)).buffer,n=rig.n;let o=0;const take=(A,k)=>{const a=new A(b.slice(o,o+k*A.BYTES_PER_ELEMENT));o+=k*A.BYTES_PER_ELEMENT;return a};
 geo=new THREE.BufferGeometry();const B=(a,k,m)=>new THREE.BufferAttribute(a,k,m);geo.setAttribute('position',B(take(Float32Array,n*3),3));geo.setAttribute('normal',B(take(Int8Array,n*4),4,true));geo.setAttribute('skinIndex',B(take(Uint8Array,n*4),4));geo.setAttribute('skinWeight',B(take(Uint8Array,n*4),4,true));geo.setAttribute('aP',B(take(Uint8Array,n*4),4));geo.setIndex(B(take(Uint32Array,rig.t*3),1));geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.5,0),1);rig.b64=null}
export const COATS=['tricolor','lemon','bluetick','redbone','blacktan'];
const PAINT=`
 float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 vec3 coat(vec3 p,float ty,float sd){
  float az=abs(p.z);vec3 q=p*9.+sd*17.3;float n=n3(q)*.65+n3(q*2.7)*.35,e=(n-.5);float px=max(fwidth(p.x),max(fwidth(p.y),fwidth(p.z))),fine=smoothstep(.0045,.0012,px);float fur=mix(1.,.80+.40*n3(p*vec3(90.,300.,300.)),fine)*(.90+.20*n3(p*vec3(14.,34.,34.)+sd));
  vec3 wh=vec3(.76,.71,.63),bk=vec3(.022,.019,.018),tn=vec3(.40,.175,.062),c;
  float head=smoothstep(.405,.43,p.x)*step(.55,p.y),ear=head*smoothstep(.049,.058,az)*step(p.x,.53),muz=head*smoothstep(.560,.585,p.x+e*.03),blaze=head*smoothstep(.016,.009,az+e*.012-(p.x-.5)*.05)*smoothstep(.47,.50,p.x)*step(.70,p.y),low=smoothstep(.30,.24,p.y+e*.10),tip=smoothstep(-.535,-.56,p.x);
  float back=smoothstep(.485,.52,p.y+e*.17-.05*smoothstep(.12,.32,p.x)),belly=smoothstep(.455,.42,p.y+e*.10);
  if(ty<1.5){ // white ground with a black blanket edged in tan, or with lemon patches
   float th=smoothstep(.445,.475,p.y+e*.17);c=mix(wh,tn,th*(1.-smoothstep(.30,.36,p.x+e*.12)));c=mix(c,bk,back*(1.-smoothstep(.31,.37,p.x+e*.14)));
   if(ty>.5){float pt=smoothstep(.50,.56,n3(q*.55)*.8+n*.25+(p.y-.5)*.5);c=mix(wh*1.05,vec3(.56,.31,.115),pt*step(.33,p.y));}
   vec3 hd=mix(tn,mix(tn,bk,.35),ear*.6);if(ty>.5)hd=vec3(.52,.28,.10);hd=mix(hd,wh,max(muz,blaze));hd=mix(hd,wh,smoothstep(.665,.65,p.y)*(1.-ear)*.9);c=mix(c,hd,head);c=mix(c,wh,tip);
   float fk=smoothstep(.70,.78,n3(p*95.+sd));c=mix(c,mix(tn,bk,.5),fk*low*.35);
  }else if(ty<2.5){ // blue ticked: black flecks through white, black saddle and ears, tan points
   float tk=n3(p*vec3(150.)+sd)*.5+n3(p*vec3(330.))*.5,t1=smoothstep(.36,.70,tk);t1=mix(.14+.58*smoothstep(.25,.75,n3(p*vec3(70.)+sd)*.6+n3(p*vec3(31.)+sd)*.4),t1,smoothstep(.0055,.0015,px));c=mix(vec3(.045,.05,.062),vec3(.45,.455,.47),t1*.8);c=mix(c,bk,smoothstep(.56,.66,n3(q*.6)*.75+(p.y-.45)*1.1));c=mix(c,tn,smoothstep(.20,.13,p.y+e*.08)*.8);
   vec3 hd=mix(bk,tn,max(muz*.9,smoothstep(.672,.655,p.y)*(1.-ear)));hd=mix(hd,tn,smoothstep(.012,.008,length(vec2(p.x-.535,az-.022)))*step(.735,p.y));c=mix(c,hd,head);
  }else if(ty<3.5){c=mix(vec3(.265,.072,.026),vec3(.36,.12,.045),n)*mix(1.,.72,ear);c=mix(c,vec3(.17,.05,.022),muz*.5);}
  else{c=mix(bk,vec3(.36,.14,.045),max(smoothstep(.235,.18,p.y+e*.07),smoothstep(.36,.40,p.x)*belly));vec3 hd=mix(bk,vec3(.36,.14,.045),max(muz*.95,smoothstep(.672,.655,p.y)*(1.-ear)));hd=mix(hd,vec3(.36,.14,.045),smoothstep(.012,.008,length(vec2(p.x-.535,az-.022)))*step(.735,p.y));c=mix(c,hd,head);}
  c=mix(c,vec3(.016,.013,.012),smoothstep(.645,.650,p.x)*step(.685,p.y));c*=mix(1.,.10,head*smoothstep(.006,.003,abs(p.y-.673+.10*(p.x-.6)))*smoothstep(.55,.575,p.x)*smoothstep(.008,.014,az)); // nose leather and the line of the mouth
  c=mix(c,vec3(.02),head*smoothstep(.0145,.0115,length(p-vec3(.535,.7255,sign(p.z)*.0345))));return c*fur;}`;
function paint(d){const m=new THREE.MeshStandardMaterial({roughness:.72,envMapIntensity:.8});
 return W.atm(m,{spec:'.35',key:'hound4',uniforms:{uTy:{value:COATS.indexOf(d.coat)},uSd:{value:(d.seed||1)%97},uCol:{value:new THREE.Color(d.collar||0xff5a10)}},vh:'attribute vec4 aP;varying vec4 vP;varying vec3 vM;',v:'vP=aP;vM=position;',fh:'varying vec4 vP;varying vec3 vM;uniform float uTy,uSd;uniform vec3 uCol,uSkyL;uniform float uLift;'+PAINT,
  f:`if(vP.x<.5)diffuseColor.rgb=coat(vM,uTy,uSd);else if(vP.x<1.5)diffuseColor.rgb=vec3(.055,.022,.008);else if(vP.x<2.5)diffuseColor.rgb=uCol;else diffuseColor.rgb=vec3(.02);`,
  fr:'if(vP.x>.5&&vP.x<1.5)roughnessFactor=.06;if(vP.x<.5&&vM.x>.647)roughnessFactor=.3;',fe:`{float ao=vP.y/255.;diffuseColor.rgb*=mix(1.,ao,.75);float fr=pow(1.-abs(dot(normalize(vFV),normal)),3.);float bk=pow(max(dot(normalize(vFV)*mat3(viewMatrix),uSun),0.),4.);totalEmissiveRadiance+=diffuseColor.rgb*(uSunC*(bk*fr*.25)+vec3(.08)*fr);}`,
  // softly lit from the sun's side of the sky, darker on the other. In the shade the sky also puts a cool sheen along the top and
  // edges, so black coats and dark legs keep their outline
  fl:`{vec3 wn=normalize(normal*mat3(viewMatrix));reflectedLight.indirectDiffuse*=1.+min(uLift*4.,1.)*(.34*dot(wn,normalize(vec3(uSun.x,.25,uSun.z)))-.04);
   float ed=pow(1.-abs(dot(normalize(vFV),normal)),2.2);totalEmissiveRadiance+=(1.-.75*gSun)*uSkyL*((diffuseColor.rgb*.18+.020)*ed*(.45+.55*wn.y)+.010*max(wn.y,0.)*step(vP.x,.5)+diffuseColor.rgb*(1.-diffuseColor.g)*.12*smoothstep(.45,.1,vM.y));}`})}
const JF={a:[.27,.50],b:[.195,.355],c:[.232,.150],d:[.228,.045],o:[.14,.555]},JR={a:[-.27,.52],b:[-.185,.345],c:[-.368,.180],d:[-.345,.045],o:[-.27,.555]},W2=x=>Math.atan2(Math.sin(x),Math.cos(x));
export class Hound{
 constructor(d){this.d=d;const beagle=d.breed==='Beagle';this.scale=(beagle?.63:d.breed==='Bluetick'||d.breed==='Black and Tan'?1.04:1)*(1+((d.seed*7)%9-4)*.008);const R=this.R=rnd(d.seed+3);
  this.root=new THREE.Group();this.body=new THREE.Group();this.root.add(this.body);const s=this.scale;this.body.scale.set(s*(beagle?1.08:1),s,s*(beagle?1.14:1));this.B={};
  const bones=rig.names.map((n,i)=>{const b=new THREE.Bone();b.rotation.order='YZX';const h=rig.heads[i],p=rig.par[i];b.position.fromArray(p<0?h:h.map((v,k)=>v-rig.heads[p][k]));this.B[n]=b;return b});rig.par.forEach((p,i)=>p<0?this.body.add(bones[i]):bones[p].add(bones[i]));this.body.updateMatrixWorld(true);
  this.skel=new THREE.Skeleton(bones,rig.heads.map(h=>new THREE.Matrix4().makeTranslation(-h[0],-h[1],-h[2])));const m=this.mesh=new THREE.SkinnedMesh(geo,paint(d));m.bind(this.skel,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;this.body.add(m);
  Object.assign(this,{x:0,z:0,y:0,h:0,v:0,ph:R()*6,t:R()*50,w:[1,0,0],bark:0,sniff:0,sit:0,lookY:0,wag:.5,ear:0,earV:0,off:{FL:0,FR:.5,RL:.75,RR:.25}})}
 dispose(){this.root.removeFromParent();this.mesh.material.dispose();this.skel.dispose()}
 leg(f,s,tx,ty,curl,cp,px,py){const J=f?JF:JR,k=f?'f':'r',B=this.B,c=Math.cos(cp),n=Math.sin(cp),dx=tx-px,dy=ty-py,T=[dx*c+dy*n+J.o[0],-dx*n+dy*c+J.o[1]],off=T[0]-J.d[0],up=T[1]-J.d[1];
  const ra=clamp(f?off*1.05+up*.9:off*1.35-up*.4,-1.1,1.1),r2=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)],e=r2([J.b[0]-J.a[0],J.b[1]-J.a[1]],ra),E=[J.a[0]+e[0],J.a[1]+e[1]],u=[J.c[0]-J.b[0],J.c[1]-J.b[1]],w=[J.d[0]-J.c[0],J.d[1]-J.c[1]],l1=Math.hypot(...u),l2=Math.hypot(...w),gx=T[0]-E[0],gy=T[1]-E[1],d=clamp(Math.hypot(gx,gy),.05,(l1+l2)*.9995),ang=Math.atan2(gy,gx),q=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),a1=ang+(f?1:-1)*q,r1=a1-Math.atan2(u[1],u[0]),kx=E[0]+Math.cos(a1)*l1,ky=E[1]+Math.sin(a1)*l1,a2=Math.atan2(T[1]-ky,T[0]-kx)-Math.atan2(w[1],w[0]);
  B[k+'A'+s].rotation.z=ra;B[k+'B'+s].rotation.z=W2(r1-ra);B[k+'C'+s].rotation.z=W2(a2-r1);B[k+'D'+s].rotation.z=W2(-cp-a2)*(1-Math.min(1,curl*1.4))-curl*1.3}
 pose(dt){const B=this.B,t=this.t+=dt,v=this.v/this.scale,wt=[1-ss(1.3,1.9,v),ss(1.3,1.9,v)*(1-ss(3.6,4.6,v)),ss(3.6,4.6,v)],mv=ss(.02,.3,v);for(let i=0;i<3;i++)this.w[i]+=(wt[i]-this.w[i])*Math.min(1,dt*7);const[ww,tw,bw]=this.w,sm=ww+tw+bw||1;
  const L=(.26*ww+.40*tw+.62*bw)/sm,du=(.62*ww+.44*tw+.23*bw)/sm;if(v>.03)this.ph+=dt/(L/(du*Math.max(v,.05)));const ph=this.ph,fr=x=>x-Math.floor(x),bph=fr(ph),air=bw/sm*mv,trot=tw/sm*mv;
  const off={FL:[0,0,.50],FR:[.5,.5,.38],RL:[.75,.5,.0],RR:[.25,0,.88]},pk=bw>.5?2:tw>.5?1:0;for(const k in off){let d=off[k][pk]-this.off[k];d-=Math.round(d);this.off[k]+=d*Math.min(1,dt*6)}
  const cy=(k,o)=>Math.cos((bph-o)*6.2832*k),sit=this.sit,sn=this.sniff*(1-air*.7),bk=this.bark=Math.max(0,this.bark-dt*2.4),bay=Math.sin(Math.min(1,bk)*3.14159);
  let y=air*(.012+.022*cy(2,.33))+trot*.014*Math.cos((ph-.2)*12.566)-mv*.012-sit*.305,pit=air*(.12*cy(1,.16)-.03)+sit*.80;y-=air*pit*.2;
  const H=B.hips;H.position.set(-.27,.555+y,0);H.rotation.z=pit;const flex=air*.42*cy(1,.86);B.spine.rotation.z=-flex*.5-sit*.05;B.chest.rotation.z=-flex*.5+Math.sin(t*7)*.004-sit*.02;
  const a2=pit+B.spine.rotation.z,cp=a2+B.chest.rotation.z,hx=-.27+.24*Math.cos(pit)-.01*Math.sin(pit),hy=.555+y+.24*Math.sin(pit)+.01*Math.cos(pit),cx=hx+.17*Math.cos(a2)+.01*Math.sin(a2),cyy=hy+.17*Math.sin(a2)-.01*Math.cos(a2);
  for(const[k,f,s]of[['FL',1,'L'],['FR',1,'R'],['RL',0,'L'],['RR',0,'R']]){const p=fr(ph+this.off[k]),S=L*mv;let fx,fy=0,curl=0;
   if(p<du){fx=S*(.5-p/du);const lt=ss(.65,1,p/du);fy=lt*.03*mv;curl=-lt*.25*mv}else{const q=(p-du)/(1-du),e=lerp(q,f?q**1.1:q**1.35,air),k2=e*e*(3-2*e);fx=S*(k2-.5);fy=Math.sin(q**lerp(1,.75,air)*3.14)*lerp(.055,f?.17:.15,air)*mv;curl=Math.sin(Math.min(1,q*1.2)*3.14)*mv*.8}
   fx+=air*(f?.05:.04);let tx=(f?.228:-.345)+fx,ty=.045+fy;if(sit&&!f){tx=lerp(tx,-.03,sit);ty=lerp(ty,.045,sit)}if(sit&&f)tx=lerp(tx,.085,sit);f?this.leg(1,s,tx,ty,curl,cp,cx,cyy):this.leg(0,s,tx,ty,curl,pit,-.27,.555+y)}
  // neck out and low on a line, thrown up to bawl
  let nk=lerp(.10,-.42,air),hd=lerp(-.02,.34,air)-pit*.6;nk=lerp(nk,-1.30,sn);hd=lerp(hd,.35+.10*Math.sin(t*5),sn);nk+=bay*.55;hd+=bay*.62;nk-=cp*.5;hd-=sit*.15;
  const ly=this.lookY;B.neck.rotation.set(0,ly*.5+sn*.25*Math.sin(t*2.7),nk);B.head.rotation.set(0,ly*.5+sn*.2*Math.sin(t*3.9+1),hd);
  // ears swing late behind the head
  const want=-(air*.55*cy(1,.05)+air*.5)-bay*.35+sn*.3;this.earV+=((want-this.ear)*160-this.earV*11)*Math.min(dt,.03);this.ear+=this.earV*Math.min(dt,.03);for(const[s,g]of[['L',1],['R',-1]])B['ear'+s].rotation.set(g*(-.10*air+this.ear*.35),0,this.ear*.9);
  const wg=Math.sin(t*(9+this.wag*6))*this.wag*(1-air*.7);B.tail1.rotation.set(0,wg*.5,-.12*air+.18*trot-sit*.5);B.tail2.rotation.set(0,wg*.45,-.25*air);B.tail3.rotation.set(0,wg*.4,-.30*air);
  const r=this.root;r.position.set(this.x,this.y,this.z);r.rotation.set(0,Math.PI/2-this.h,0);const s=.3,ca=Math.sin(this.h),sa=-Math.cos(this.h),sl=Math.atan2(height(this.x+ca*s,this.z+sa*s)-height(this.x-ca*s,this.z-sa*s),2*s);this.body.rotation.z+=(sl-this.body.rotation.z)*Math.min(1,dt*8);r.updateMatrixWorld(true)}
}
