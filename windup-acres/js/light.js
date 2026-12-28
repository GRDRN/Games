// Time of day: sun, sky, lamps. t runs 0..1, sunrise at .25, noon .5, sunset .77.
import {T,U,cl,mix,ss,sin,cos,PI,max} from './kit.js';
import {SKY,W} from './world.js';
const K=[ // t, sun color, sun power, sky top, horizon, ambient sky, ambient ground, ambient power, env, tint of the shadows
 [0.00,0x9db8ff,.95,0x0c1638,0x27365f,0x6f8edc,0x2a3350,1.4,.3,0xc4d2ff],
 [0.20,0x9db8ff,.8,0x14204a,0x4a4a78,0x7c93d6,0x303650,1.35,.3,0xc4d2ff],
 [0.26,0xffa368,2.4,0x4f74b8,0xffc39a,0xa9b6e0,0x5a4a3c,1.1,.5,0xe0dcff],
 [0.33,0xffd09a,4.3,0x3f86d6,0xffe6c4,0xbccfe6,0x75624a,1.2,.75,0xeef0ff],
 [0.50,0xfff0d2,4.9,0x2f7fdc,0xd5ecfa,0xc3d6ea,0x7d6c4e,1.3,.85,0xeef2ff],
 [0.64,0xffdca6,4.6,0x3a80d2,0xffeac6,0xbacde6,0x7a6648,1.2,.78,0xecefff],
 [0.73,0xffab5e,4.2,0x4a6fb8,0xffc184,0xa7add8,0x6b4f36,1.05,.6,0xd9d4ff],
 [0.79,0xff7f4a,1.7,0x2b3f86,0xff9a78,0x8791cf,0x46384a,1.0,.4,0xd0ccff],
 [0.84,0x9db8ff,.8,0x121d48,0x4d4a7c,0x7c93d6,0x303650,1.35,.3,0xc4d2ff],
 [1.00,0x9db8ff,.95,0x0c1638,0x27365f,0x6f8edc,0x2a3350,1.4,.3,0xc4d2ff]];
const c1=new T.Color,c2=new T.Color;
export function makeLight(scene,R,phone){
  const sun=new T.DirectionalLight(0xffffff,4);sun.castShadow=true;sun.shadow.mapSize.set(phone?1536:2560,phone?1536:2560);const S=phone?21:27;Object.assign(sun.shadow.camera,{left:-S,right:S,top:S,bottom:-S,near:10,far:260});sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=1.4;scene.add(sun,sun.target);
  const hemi=new T.HemisphereLight(0xffffff,0x664422,1);scene.add(hemi);scene.fog=new T.Fog(0xffffff,60,330);
  const L={sun,hemi,t:.36,rain:0,dir:new T.Vector3(0,1,0),night:0,tint:new T.Color,envs:null};
  const pm=new T.PMREMGenerator(R);L.bakeEnv=()=>{const sc=new T.Scene,sk=W.sky,g=new T.Mesh(new T.CircleGeometry(300,24).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x5a6a34}));g.position.y=-3;const pa=sk.parent;sc.add(sk,g);L.set(.62);const e=pm.fromScene(sc,.01);pa.add(sk);scene.environment=e.texture};
  L.set=t=>{L.t=t;let i=1;while(K[i][0]<t&&i<K.length-1)i++;const a=K[i-1],b=K[i],k=cl((t-a[0])/(b[0]-a[0])),m=(j,o)=>o.set(a[j]).lerp(c2.set(b[j]),k),n=j=>mix(a[j],b[j],k),rn=L.rain;
    const day=t>.225&&t<.815;const u=day?(t-.225)/.59:((t<.5?t+1:t)-.815)/.41;const az=mix(-1.25,1.2,u),el=day?.16+.78*sin(u*PI):.75;L.dir.set(sin(az)*cos(el)*(1),sin(el),.62*cos(el)).normalize();
    m(1,sun.color);sun.intensity=n(2)*(1-.72*rn)*(day?ss(.225,.27,t)*ss(.815,.79,t):.0+ss(0,.1,u)*ss(1,.9,u));m(3,SKY.top.value);m(4,SKY.hor.value);if(rn){c1.set(0x8d99a6).multiplyScalar(day?1:.2);SKY.top.value.lerp(c1,rn*.85);SKY.hor.value.lerp(c1,rn*.7)}m(5,hemi.color);m(6,hemi.groundColor);hemi.intensity=n(7)*1.55;scene.environmentIntensity=n(8)*.8;m(9,L.tint);
    SKY.sun.value.copy(L.dir);SKY.sunC.value.copy(sun.color).multiplyScalar(day?1:.35);SKY.trees.value.copy(hemi.color).multiply(c1.set(0x4c6b2c)).multiplyScalar(day?.55:.16);SKY.stars.value=day?0:1-rn;scene.fog.color.copy(SKY.hor.value).multiplyScalar(day?.85:.6);
    L.night=1-ss(.2,.28,t)*ss(.83,.76,t);W.window.emissiveIntensity=L.night*1.6;U.uWarm.value.copy(sun.color)};
  const o=new T.Vector3,right=new T.Vector3,up2=new T.Vector3;
  L.follow=(p,view)=>{ // snap to whole shadow pixels so edges don't crawl
    const px=2*S/sun.shadow.mapSize.x;right.set(L.dir.z,0,-L.dir.x).normalize();up2.crossVectors(L.dir,right);o.copy(p).addScaledVector(view,S*.55);const a=Math.round(o.dot(right)/px)*px,b=Math.round(o.dot(up2)/px)*px,c=o.dot(L.dir);o.set(0,0,0).addScaledVector(right,a).addScaledVector(up2,b).addScaledVector(L.dir,c);sun.target.position.copy(o);sun.position.copy(o).addScaledVector(L.dir,130);
    const ls=W.lamps.map((l,i)=>[l,(l[0]-p.x)**2+(l[2]-p.z)**2]).sort((a,b)=>a[1]-b[1]);for(let i=0;i<4;i++){const l=ls[i][0];U.uLampPos.value[i].set(l[0],l[1],l[2]);const f=l[4]||1;U.uLampCol.value[i].setRGB(3.2,1.75,.7).multiplyScalar(l[3]*.75*max(L.night,i==0&&l[2]<-38&&l[2]>-45?.35:0))}
    W.lampsOn=L.night};
  return L;
}
