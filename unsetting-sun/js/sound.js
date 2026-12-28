// Everything you hear. Short sounds come in one file; music and wind stream in after the start.
export class Sound{
 constructor(o){this.o=o;this.b={};this.m={};this.cur=null;this.last={}}
 async load(){try{const j=await(await fetch('snd/sfx.json')).json();this.raw=j}catch{this.raw={}}}
 wake(){if(this.c){if(this.c.state==='suspended')this.c.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.c=new C();this.out=c.createDynamicsCompressor();this.out.threshold.value=-14;this.out.ratio.value=4;this.out.connect(c.destination);this.gs=c.createGain();this.gm=c.createGain();this.gs.connect(this.out);this.gm.connect(this.out);this.vol();
  for(const k in this.raw){const s=atob(this.raw[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);c.decodeAudioData(u.buffer).then(b=>this.b[k]=b).catch(()=>{})}this.raw=null;
  for(const n of['eve','vale','fight1','fight2','night','dark'])fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(a=>c.decodeAudioData(a)).then(b=>{this.m[n]=b;if(this.want===n){this.want=null;this.music(n)}if(this.wantA===n){this.wantA=null;this.air(n)}}).catch(()=>{});
  document.addEventListener('visibilitychange',()=>document.hidden?c.suspend():c.resume())}
 vol(){if(!this.c)return;this.gs.gain.value=this.o.sfx;this.gm.gain.value=this.o.music*.8}
 loop(n,g,out){const c=this.c,s=c.createBufferSource(),v=c.createGain(),b=this.m[n];s.buffer=b;s.loop=true;s.loopStart=.0;s.loopEnd=b.duration;v.gain.value=0;s.connect(v);v.connect(out);s.start();v.gain.linearRampToValueAtTime(g,c.currentTime+2);return{n,s,v}}
 fade(x,t=2){if(!x)return;const c=this.c,g=x.v.gain;g.cancelScheduledValues(c.currentTime);g.setValueAtTime(g.value,c.currentTime);g.linearRampToValueAtTime(0,c.currentTime+t);x.s.stop(c.currentTime+t+.1)}
 music(n,t=2){if(this.cur?.n===n||this.want===n)return;this.want=n;if(!this.c)return;if(n&&!this.m[n])return;this.want=null;this.fade(this.cur,t);this.cur=n?this.loop(n,n[0]==='f'?.62:.5,this.gm):null}
 air(n){if(this.amb?.n===n||this.wantA===n)return;this.wantA=n;if(!this.c||!this.m[n])return;this.wantA=null;this.fade(this.amb,3);this.amb=this.loop(n,.38,this.gs)}
 // d: metres away, pan -1..1
 play(n,g=1,r=1,d=0,pan=0){const c=this.c,b=this.b[n];if(!c||!b)return;const t=c.currentTime;if(t-(this.last[n]||-1)<.03)return;this.last[n]=t;const s=c.createBufferSource(),v=c.createGain();s.buffer=b;s.playbackRate.value=r;v.gain.value=g/(1+d*d*.012);s.connect(v);if(c.createStereoPanner&&pan){const p=c.createStereoPanner();p.pan.value=pan;v.connect(p);p.connect(this.gs)}else v.connect(this.gs);s.start()}
}
