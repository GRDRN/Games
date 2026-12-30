// The beat: 84 to the minute. The band's parts all run together from the first moment, and each is let in when its player wakes
import {snd} from '../sound.js';import {opt,damp,lerp,clamp} from '../util.js';
const BT=60/84,PAD=.5,LEN=64*BT,N3=['fid14','bas14','ste14'];export const M={b:0,on:0,n:-1,hit:false,sw:0,swT:.8,lvl:0,part:[0,0,0],vol:1,late:0,BT};let SRC=null,T0=0;
// which beats the house stamps on. The more of the band is awake, the closer together they come
export const pat=(n,l)=>{n=((n%16)+16)%16;return l<=0?n%4<2:l===1?n%4<3:l===2?n%8<7:n<15;};
export const stamp=(n,l=M.lvl)=>pat(n,l);
function wire(){if(SRC||window.__manual||!snd.ctx||snd.ctx.state!=='running'||!N3.every(n=>snd.bufs[n]))return;const A=snd.ctx;T0=A.currentTime+.06-((M.b*BT)%LEN);SRC=N3.map(n=>{const s=A.createBufferSource(),g=A.createGain(),f=A.createBiquadFilter();s.buffer=snd.bufs[n];s.loop=true;s.loopStart=PAD;s.loopEnd=PAD+LEN;f.type='lowpass';f.frequency.value=18000;g.gain.value=0;s.connect(f);f.connect(g);g.connect(snd.bus);s.start(A.currentTime+.06,PAD+(M.b*BT)%LEN);return{s,g,f,v:-1};});M.base=M.b-(M.b%64);T0=A.currentTime+.06;M.b0=M.b;}
export function start(b=0){M.on=1;M.b=b;M.n=Math.floor(b);M.sw=0;M.swT=.8;}
export function stop(f=.4){M.on=0;if(SRC){const A=snd.ctx;for(const q of SRC){try{q.g.gain.cancelScheduledValues(A.currentTime);q.g.gain.setValueAtTime(q.g.gain.value,A.currentTime);q.g.gain.linearRampToValueAtTime(0,A.currentTime+f);q.s.stop(A.currentTime+f+.1);}catch{}}SRC=null;}}
// under: how far below the floor you are
export function tick(dt,lvl,under){M.hit=false;M.lvl=lvl;if(!M.on)return;wire();M.b+=dt/BT;if(SRC){const a=M.b0+(snd.ctx.currentTime-T0)/BT;if(Math.abs(a-M.b)>.35)M.b=a;else M.b+=(a-M.b)*Math.min(1,dt*6);const A=snd.ctx;SRC.forEach((q,i)=>{const v=M.part[i]*M.vol*(under?.62:1)*[.62,.78,.52][i],k=under?420:16000;if(q.v!==v||q.k!==k){q.v=v;q.k=k;q.g.gain.setTargetAtTime(v,A.currentTime,.5);q.f.frequency.setTargetAtTime(k,A.currentTime,.15);}});}
 const n=Math.floor(M.b);if(n!==M.n){M.n=n;M.hit=true;M.st=stamp(n,lvl);if(M.st)M.swT=-M.swT;}M.sw=damp(M.sw,M.swT,9,dt);}
export const frac=()=>M.b-Math.floor(M.b);
// ---- the mark: what is coming, moving toward the bar. Full means step, empty means stand still
let cv,cx,al=0,bad=0;export const oops=()=>{bad=1;};
export function mark(show,dt,strong=1){if(!cv){cv=document.createElement('canvas');cv.id='beat';cv.width=480;cv.height=76;Object.assign(cv.style,{position:'absolute',pointerEvents:'none',opacity:0});document.getElementById('hud').append(cv);cx=cv.getContext('2d');}
 al=damp(al,show?strong:0,6,dt);cv.style.opacity=al.toFixed(2);if(al<.01)return;bad=Math.max(0,bad-dt*1.6);const c=cx,X0=110,SP=70,y=38;c.clearRect(0,0,480,76);const f=frac(),n=Math.floor(M.b);
 for(let i=-1;i<7;i++){const x=X0+(i-f)*SP+(f<.0?0:0),st=stamp(n+i),k=Math.min(1,Math.max(0,(x+30)/90))*Math.min(1,(480-x)/110);if(x<0||x>478)continue;const now=i===0&&f<.45||i===1&&f>.85,r=now&&st?17:12;c.globalAlpha=k*(i<0?.35:1);c.beginPath();c.arc(x,y,r,0,7);if(st){c.fillStyle=now?'#ffd58a':'#e9c78f';c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=6;c.fill();}else{c.lineWidth=3.4;c.strokeStyle='#e9c78f';c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=6;c.stroke();}}
 c.globalAlpha=1;c.shadowBlur=4;c.lineWidth=4;c.strokeStyle=bad>0?`rgba(255,${120*(1-bad)|0},70,1)`:stamp(n)?'#fff1cf':'rgba(255,241,207,.55)';c.strokeRect(X0-26,y-28,52,56);if(bad>0){c.fillStyle=`rgba(220,40,20,${bad*.5})`;c.fillRect(X0-26,y-28,52,56);}c.shadowBlur=0;}
