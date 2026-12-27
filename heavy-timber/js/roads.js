// The two-tracks a truck can follow, as numbers for the wheels and as the same numbers for the ground shader.
import {toUV,toXZ,mid,half,land} from './river.js?v=13';
import * as V from './valley.js?v=13';
// private land inside or beside the club: no boots, no truck
export const posted=(x,z)=>land.valley&&V.posted(x,z);
export const line=()=>land.valley?V.LINE:440; // past this in any direction is somebody else's land
const sin=Math.sin,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const mainZ=x=>25-6*sin(x*.02)+24*sin(Math.max(Math.abs(x)-100,0)*.011),northX=z=>128+12*sin(z*.017),southX=z=>-6+9*sin(z*.02),westX=z=>-305+14*sin(z*.013);
const bank=u=>mid(u)+half(u)+19;
// metres from the middle of the nearest two-track
export function trackD(x,z){if(land.valley)return V.roadD(x,z);
 if(land.river){const[u,v]=toUV(x,z);return Math.abs(v-bank(u))}
 const m=mainZ(x);return Math.min(Math.abs(z-m),z<m?Math.abs(x-northX(z)):99,z>m?Math.abs(x-southX(z)):99,Math.abs(x-westX(z)))}
export const track=(x,z)=>1-ss(1.7,2.9,trackD(x,z));
// the split-rail fence along the south edge of the hayfield, and its gate
export const GATE=[-12,5],fenceZ=x=>2;
// where the truck starts for a stand, and which way it points
export function start(st){
 if(st.valley)return{x:st.gate[0],z:st.gate[1],h:st.gate[2]};
 if(st.id==='creek'){const u=-215,[x,z]=toXZ(u,bank(u)),[a,b]=toXZ(u+6,bank(u+6));return{x,z,h:Math.atan2(a-x,-(b-z))}}
 const x=330,z=mainZ(x);return{x,z,h:Math.atan2(-6,-(mainZ(x-6)-z))}}
const G=`float trk(float d){d=abs(d);float w=1.-smoothstep(.24,.62,abs(d-.85));return max(w,(1.-smoothstep(1.3,2.7,d))*.44);}`;
export const glsl=()=>land.valley?`float rut(float d,float h,float g){return 1.-smoothstep(h*.6,h*1.3,abs(abs(d)-g));}
 // the picture holds the way to the middle of the road, gravel or two-rut, and how bare a log deck is
 uniform sampler2D uRoad;float bare(vec2 p){vec4 t=texture2D(uRoad,p/${(V.HALF*2).toFixed(1)}+.5);float d=length((t.rg-.5)*16.06),g=(1.-smoothstep(2.6,3.9,d))*(.74+.26*rut(d,.5,1.1)),q=rut(d,.4,.85)*.8;return max(mix(q,g,t.b),t.a*.8);}`:G+(land.river?`float bare(vec2 p){vec2 q=p-vec2(-168.,-22.);float u=dot(q,vec2(${(sin(284/57.29578)).toFixed(6)},${(-Math.cos(284/57.29578)).toFixed(6)})),v=dot(q,vec2(${(Math.cos(284/57.29578)).toFixed(6)},${(sin(284/57.29578)).toFixed(6)}));
  float m=1.5+8.*sin(u*.026-.2)+44.*smoothstep(270.,430.,u),h=13.5+3.*sin(u*.055+1.2)+2.*smoothstep(20.,60.,u)+9.*smoothstep(90.,300.,u);return trk(v-m-h-19.);}`
 :`float bare(vec2 p){float m=25.-6.*sin(p.x*.02)+24.*sin(max(abs(p.x)-100.,0.)*.011),r=trk(p.y-m);if(p.y<m)r=max(r,trk(p.x-128.-12.*sin(p.y*.017)));else r=max(r,trk(p.x+6.-9.*sin(p.y*.02)));return max(r,trk(p.x+305.-14.*sin(p.y*.013)));}`);
