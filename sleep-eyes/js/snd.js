// Every sound is made here from oscillators and noise. No recordings.
let A,out,fx,mu,nz;export const vol={fx:.9,mu:.6,on:true};
export function start(){if(A){A.resume();return}A=new(window.AudioContext||window.webkitAudioContext)();out=A.createDynamicsCompressor();out.connect(A.destination);fx=A.createGain();mu=A.createGain();fx.connect(out);mu.connect(out);
 const n=A.sampleRate*3,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;nz=b;
 const ir=A.createBuffer(2,A.sampleRate*1.3,A.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2)}
 rv=A.createConvolver();rv.buffer=ir;const rg=A.createGain();rg.gain.value=.30;rv.connect(rg);rg.connect(fx);set();room()}
let rv;export function set(){if(!A)return;fx.gain.setTargetAtTime(vol.on?vol.fx:0,A.currentTime,.05);mu.gain.setTargetAtTime(vol.on?vol.mu:0,A.currentTime,.05)}
export const pause=p=>{if(A)p?A.suspend():A.resume()};
const G=(v,to=fx,wet=0)=>{const g=A.createGain();g.gain.value=v;g.connect(to);if(wet){const w=A.createGain();w.gain.value=wet;g.connect(w);w.connect(rv)}return g};
function noise(t,len,type,f,q,g,to,at=.004,f2){const s=A.createBufferSource();s.buffer=nz;s.loop=true;const b=A.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+len);b.Q.value=q;const e=A.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+at);e.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(b);b.connect(e);e.connect(to);s.start(t,Math.random()*2);s.stop(t+len+.05)}
function tone(t,len,f,g,to,type='sine',f2,at=.003){const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len);const e=A.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+at);e.gain.exponentialRampToValueAtTime(.0003,t+len);o.connect(e);e.connect(to);o.start(t);o.stop(t+len+.05)}
let motor,fire,hum;
function room(){const lp=(f,g,to=fx)=>{const s=A.createBufferSource();s.buffer=nz;s.loop=true;const b=A.createBiquadFilter();b.type='lowpass';b.frequency.value=f;const e=G(g,to);s.connect(b);b.connect(e);s.start();return e.gain};
 lp(130,.16);fire=lp(420,.02);motor=G(0);for(const[f,v]of[[49,.5],[98.5,.28],[147,.12],[311,.03]]){const o=A.createOscillator();o.type='triangle';o.frequency.value=f;const e=A.createGain();e.gain.value=v;o.connect(e);e.connect(motor);o.start()}
 const o=A.createOscillator();o.frequency.value=100;o.type='sawtooth';const b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=400;b.Q.value=4;hum=G(.010);o.connect(b);b.connect(hum);o.start();music()}
// a music box that forgets its tune: slow, sparse, slightly flat
let step=0;const TUNEN=[76,0,72,0,69,0,0,71,72,0,0,0,64,0,0,0,76,0,72,0,69,0,0,68,69,0,0,0,0,0,0,0];
export const mood={v:0};
function music(){setInterval(()=>{if(!A||A.state!='running'||!vol.on)return;const n=TUNEN[step++%TUNEN.length];const t=A.currentTime+.05;if(step%64>40)return;if(n&&Math.random()>.12+mood.v*.35){const f=440*Math.pow(2,(n-69)/12)*(1-.012*mood.v-Math.random()*.004);const g=G(.10,mu,.0);tone(t,2.6,f,.5,g);tone(t,1.2,f*3.01,.12,g);tone(t,.4,f*5.4,.06,g)}
 if(step%16==1){const g=G(.12,mu);tone(t,9,[55,52,49,58][(step>>4)%4],.5,g,'triangle',null,3);tone(t,9,[82.6,78,73.6,87][(step>>4)%4],.16,g,'sine',null,4)}},620)}
export const on=()=>A&&A.state=='running';
const T=()=>A.currentTime+.01;
function bellring(t,f,g,len=2.2){const o=G(g,fx,.7);for(const[k,v,l]of[[1,.5,1],[2.76,.28,.6],[5.4,.16,.35],[8.9,.08,.2]])tone(t,len*l,f*k,v,o)}
// a doll's bellows voice: a reed through two moving mouth shapes
const V={a:[850,1350],m:[260,900],e:[480,1900],i:[320,2300],o:[480,860],u:[340,760]};
function say(syl,f0,g,rate=.21,dark=0){const t0=T(),o=A.createOscillator();o.type='sawtooth';const e=A.createGain(),gg=G(g,fx,.35);e.gain.value=0;const F=[0,1].map(i=>{const b=A.createBiquadFilter();b.type='bandpass';b.Q.value=i?9:6;o.connect(b);const h=A.createGain();h.gain.value=i?.5:1;b.connect(h);h.connect(e);return b});e.connect(gg);let t=t0;
 o.frequency.setValueAtTime(f0,t);for(const s of syl){const L=s=='m'?rate*.55:rate*(1+Math.random()*.4);if(s==' '){e.gain.setTargetAtTime(0,t,.03);t+=rate;continue}const v=V[s]||V.a;F.forEach((b,i)=>b.frequency.setTargetAtTime(v[i]*(1-dark*.22),t,.03));e.gain.setTargetAtTime(s=='m'?.25:1,t,.025);o.frequency.setTargetAtTime(f0*(1+(Math.random()-.5)*.10-(s=='a'?.03:0)),t,.05);t+=L}
 o.frequency.setTargetAtTime(f0*.8,t-.1,.1);e.gain.setTargetAtTime(0,t,.06);o.start(t0);o.stop(t+.6);noise(t0,t-t0+.1,'bandpass',2600,1,.02,gg);return t-t0}
const vow=s=>[...s.toLowerCase()].filter(c=>'aeiou m'.includes(c)).join('').replace(/y/g,'i');
export const S={
 bell:n=>{for(let i=0;i<n;i++)bellring(T()+i*.62,1180,.22)},
 ring:()=>{const t=T(),o=G(.12,fx,.4);for(let i=0;i<22;i++){tone(t+i*.05,.16,i%2?1250:1010,.5,o);tone(t+i*.05,.09,i%2?3300:2750,.2,o)}},
 pick:()=>{noise(T(),.06,'bandpass',1900,2,.4,G(1,fx,.2));noise(T()+.09,.05,'bandpass',900,2,.35,G(1))},
 talk:(s,k=0)=>{const g=.055;say(vow(s).slice(0,46)||'a',k?88:176,g,.075,k)},
 mama:()=>say('mama mama'.slice(0,4)+'a',392,.34,.26),
 odd:s=>say(vow(s)||'a',236,.34,.19,1),
 mute:()=>noise(T(),.5,'bandpass',700,.8,.10,G(1),.1,300),
 cord:()=>{const t=T();for(let i=0;i<7;i++)noise(t+i*.035,.02,'highpass',2500,1,.12,G(1))},
 beat:(g=1)=>{const t=T(),o=G(g,fx,.12);tone(t,.20,62,.95,o,'sine',36);noise(t,.07,'lowpass',160,1,.8,o);tone(t+.24,.24,54,.65,o,'sine',32);noise(t+.24,.06,'lowpass',130,1,.5,o)},
 dust:()=>{const t=T(),o=G(.5);for(let i=0;i<5;i++)noise(t+i*.4+Math.random()*.1,.35,'bandpass',500+Math.random()*300,.7,.05,o,.12)},
 breath:()=>noise(T(),1.3,'bandpass',900,.7,.12,G(1,fx,.2),.5,500),
 clink:(g=.2)=>{const o=G(g,fx,.3),t=T();tone(t,.10,2900+Math.random()*500,.5,o);tone(t,.05,5200,.3,o);noise(t,.03,'highpass',3000,1,.3,o)},
 lids:()=>{const t=T(),o=G(.35,fx,.15);tone(t,.05,1500,.5,o);noise(t,.025,'highpass',2200,1,.5,o);tone(t+.05,.05,1250,.4,o)},
 stamp:()=>{const o=G(1,fx,.35),t=T();tone(t,.16,120,.9,o,'sine',48);noise(t,.09,'lowpass',900,1,.9,o);noise(t+.13,.06,'bandpass',1800,2,.14,o)},
 door:()=>{const o=G(.8,fx,.5),t=T();noise(t,.12,'bandpass',420,2,.9,o);tone(t,.5,180,.25,o,'square',90);noise(t+.1,1.2,'bandpass',1400,9,.18,o,.3,700)},
 shut:()=>{const o=G(1,fx,.7),t=T();tone(t,.5,95,.9,o,'sine',40);noise(t,.2,'lowpass',700,1,1,o);for(const f of[310,517,790])tone(t,.8,f,.10,o)},
 whoosh:()=>noise(T(),2.4,'lowpass',240,1,.9,G(1,fx,.4),.35,900),
 flap:()=>{const t=T();for(let i=0;i<6;i++)noise(t+i*.07,.09,'lowpass',700-i*50,1,.28,G(1,fx,.2),.01)},
 knock:(n=3)=>{const o=G(.9,fx,.8);for(let i=0;i<n;i++){const t=T()+i*.62;tone(t,.16,150,.7,o,'sine',70);noise(t,.05,'lowpass',600,1,.6,o)}},
 click:()=>{const t=T();noise(t,.03,'bandpass',2600,3,.55,G(1,fx,.15));tone(t,.03,900,.2,G(1))},
 paper:()=>noise(T(),.24,'highpass',2400,.6,.16,G(1),.05),
 hiss:()=>noise(T(),.5,'highpass',3200,.6,.10,G(1,fx,.2),.1),
 squeak:()=>tone(T(),.22,620+Math.random()*240,.05,G(1,fx,.4),'sawtooth',480,.05),
 drawer:()=>noise(T(),.45,'lowpass',480,1,.55,G(1,fx,.2),.08),
 swell:()=>{const o=G(.13,mu,.8),t=T();for(const f of[116.5,123.5,174.6,233.1,247])tone(t,5,f*(1+Math.random()*.006),.28,o,'sawtooth',null,2.4)}};
for(const k in S){const f=S[k];S[k]=(...a)=>{if(on()&&vol.on)return f(...a)}}
export const motorOn=v=>{if(A)motor.gain.setTargetAtTime(v?.085:0,A.currentTime,.18)},fireOn=v=>{if(A)fire.setTargetAtTime(v?.30:.02,A.currentTime,.3)},humOn=v=>{if(A)hum.gain.setTargetAtTime(v?.010:0,A.currentTime,.03)};
