// A new route for every run: where the truck starts, where the tornado touches down and which way it goes.
import {Storm} from './storm.js?v=6';
import {CELL,N,DIRT} from './land.js?v=6';
const RAD=Math.PI/180;
// day: one of DAYS or a wildDay. seed 0 keeps the day exactly as written
export function route(day,land,seed){const base=day.base||day;if(!seed)return base;let s=(seed*48271+11)%2147483647||7;const r=()=>(s=(s*16807)%2147483647)/2147483647,rr=(a,b)=>a+r()*(b-a);for(let i=0;i<6;i++)r();
 const M=land.M,town=land.town,q0=base.tor[0],easy=base.id==='d1';let best=null,bs=-1e9;
 for(let n=0;n<160;n++){// park on a paved road, facing any of four ways
  const ew=r()<.5,li=[];for(let k=0;k<M;k++)if((ew?land.ew[k*M+8]:land.ns[8*M+k])>DIRT)li.push((k-N/2)*CELL);const line=li[r()*li.length|0],u=rr(-4600,4600);if(Math.abs(line)>4900)continue;
  const x=ew?u:line,z=ew?line:u,f=r()<.5?1:-1,fx=ew?f:0,fz=ew?0:f;if(land.inTown(x,z))continue;
  // touchdown: somewhere ahead. turn: 0 comes straight at the truck, 90 crosses in front. The clear side of the track always faces the truck
  const b=Math.atan2(fz,fx)+rr(-48,48)*RAD,D=rr(easy?1700:1550,easy?2100:2400)+q0.w*2.3,px=x+Math.cos(b)*D,pz=z+Math.sin(b)*D,turn=rr(easy?22:-6,easy?62:88)*RAD,h=b+Math.PI-turn,v=base.storm.v*rr(.88,1.14),t0=q0.t0+rr(-6,10);
  const hx=Math.cos(h),hz=Math.sin(h),dir=(Math.atan2(hx,-hz)/RAD+360)%360,rot=(dir-base.storm.dir)*RAD,c=Math.cos(rot),q=Math.sin(rot),o=q0.off;
  const d={...base,base,seed:base.seed,ph:r()*6.283,rot,storm:{x:px-hx*v*t0-(o[0]*c-o[1]*q),z:pz-hz*v*t0-(o[0]*q+o[1]*c),dir,v},start:{x,z,yaw:Math.atan2(-fz,fx)/RAD},tor:base.tor.map(T=>({...T,t0:T.t0+t0-q0.t0,bend:T.bend*rr(.7,1.25)})),len:base.len+Math.max(0,t0-q0.t0)};
  // keep the whole track on the map, never start in hail, and like a track that meets the town
  const st=new Storm(d);let far=0,near=1e9;for(const T of st.tors)for(let k=0;k<=T.q.dur;k+=12){const[a,e]=st.foot(T.q,T.ph,T.q.t0+k);far=Math.max(far,Math.abs(a),Math.abs(e));near=Math.min(near,Math.hypot(a-town.x,e-town.z))}
  let bad=0;for(let k=0;k<base.tor[0].t0+45;k+=5){st.t=k;[st.mx,st.mz]=st.meso();bad+=st.hail(x,z)>.1||st.rain(x,z)>.5}
  const sc=-Math.max(0,far-7700)*.01-bad*3-(day.f5?Math.max(0,near-450)*.002:Math.max(0,near-500)*.0004)+r()*(day.f5?.3:1);if(sc>bs){bs=sc;best=d}if(sc>.55&&n>24)break}
 return best||base}
