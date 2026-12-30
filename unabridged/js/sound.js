// Every sound is made here, out of noise and a few plain tones.
let C,M,mus,sfx,nb,amb={},on=true,vol={m:.7,s:.9};
export const S={ctx:()=>C,
 start(){if(C){C.resume?.();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();M=C.createDynamicsCompressor();M.connect(C.destination);mus=C.createGain();sfx=C.createGain();mus.connect(M);sfx.connect(M);this.vol(vol.m,vol.s);
  nb=C.createBuffer(1,C.sampleRate*3,C.sampleRate);const d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.02*w)/1.02;d[i]=w*.35+b*2.2}
  const loop=(type,f,q,g)=>{const n=C.createBufferSource();n.buffer=nb;n.loop=true;const F=C.createBiquadFilter();F.type=type;F.frequency.value=f;F.Q.value=q;const G=C.createGain();G.gain.value=g;n.connect(F).connect(G).connect(sfx);n.start();return{F,G}};
  amb.wind=loop('bandpass',420,.6,0);amb.low=loop('lowpass',90,.8,0);amb.breath=loop('bandpass',900,1.4,0);
  const dr=C.createGain();dr.gain.value=0;dr.connect(mus);for(const f of[41.2,43.9,61.9,82.0]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=f;const l=C.createBiquadFilter();l.type='lowpass';l.frequency.value=210;const g=C.createGain();g.gain.value=.22;o.connect(l).connect(g).connect(dr);o.start()}amb.drone=dr},
 vol(m,s){vol={m,s};if(C){mus.gain.setTargetAtTime(m*.8,C.currentTime,.05);sfx.gain.setTargetAtTime(s,C.currentTime,.05)}},
 mood(o){if(!C)return;const t=C.currentTime;for(const[k,v]of Object.entries({wind:.05,low:0,drone:0,...o})){const g=k==='drone'?amb.drone:amb[k]?.G;g&&g.gain.setTargetAtTime(v,t,.8)}},
 breath(v){C&&amb.breath.G.gain.setTargetAtTime(v,C.currentTime,.12)},
 hush(h){C&&M&&(h?C.suspend():C.resume())},
 nz(t0,len,type,f0,f1,q,g,out){const n=C.createBufferSource();n.buffer=nb;const F=C.createBiquadFilter();F.type=type;F.Q.value=q;F.frequency.setValueAtTime(f0,t0);F.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+len);const G=C.createGain();G.gain.setValueAtTime(0,t0);G.gain.linearRampToValueAtTime(g,t0+Math.min(.02,len*.2));G.gain.exponentialRampToValueAtTime(.0001,t0+len);n.connect(F).connect(G).connect(out||sfx);n.start(t0,Math.random()*2);n.stop(t0+len+.05)},
 tone(t0,len,f0,f1,g,type='sine',out,at=.005){const o=C.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+len);const G=C.createGain();G.gain.setValueAtTime(0,t0);G.gain.linearRampToValueAtTime(g,t0+at);G.gain.exponentialRampToValueAtTime(.0001,t0+len);o.connect(G).connect(out||sfx);o.start(t0);o.stop(t0+len+.05)},
 play(n,v=1){if(!C||C.state!=='running')return;const t=C.currentTime;switch(n){
  case'step':this.nz(t,.11,'bandpass',900+Math.random()*700,300,.8,.10*v);this.nz(t+.02,.06,'highpass',3200,2600,.5,.022*v);break;
  case'board':this.tone(t,.12,95+Math.random()*20,60,.22*v);this.nz(t,.07,'bandpass',500,200,1,.1*v);break;
  case'peel':for(let i=0;i<7;i++)this.nz(t+i*.045+Math.random()*.02,.08,'bandpass',2200+Math.random()*2600,1400,1.6,.11*v);break;
  case'page':this.nz(t,.5,'bandpass',700,3800,.7,.16*v);this.nz(t+.38,.2,'bandpass',2600,700,.8,.12*v);break;
  case'take':this.tone(t,.5,880,880,.07*v,'sine');this.tone(t+.07,.6,1318,1318,.05*v,'sine');this.nz(t,.08,'bandpass',1800,900,1,.06);break;
  case'pick':this.nz(t,.09,'highpass',2600,4200,1,.08*v);this.tone(t+.03,.5,1174,1174,.05*v);break;
  case'chop':this.nz(t,.05,'bandpass',1500,600,1,.16*v);this.tone(t,.16,210,120,.2*v);this.nz(t+.28,.12,'bandpass',900,300,.8,.03*v);break;
  case'bird':{const f=2300+Math.random()*1500;for(let i=0;i<3+Math.random()*3;i++)this.tone(t+i*.13,.09,f*(1+Math.random()*.25),f*(.85+Math.random()*.4),.022*v,'sine',null,.02);break}
  case'crow':for(let i=0;i<2;i++){this.tone(t+i*.34,.24,620,430,.035*v,'sawtooth',null,.03);this.nz(t+i*.34,.22,'bandpass',1300,900,3,.05*v)}break;
  case'heart':this.tone(t,.16,62,44,.55*v);this.tone(t+.2,.18,55,40,.4*v);break;
  case'growl':{const o=C.createOscillator(),l=C.createOscillator(),lg=C.createGain(),G=C.createGain(),F=C.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(58,t);o.frequency.linearRampToValueAtTime(72,t+.7);o.frequency.linearRampToValueAtTime(50,t+1.8);l.frequency.value=27;lg.gain.value=.5;F.type='lowpass';F.frequency.setValueAtTime(320,t);F.frequency.linearRampToValueAtTime(760,t+.7);F.frequency.linearRampToValueAtTime(260,t+1.8);G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(.34*v,t+.25);G.gain.exponentialRampToValueAtTime(.001,t+1.9);const A=C.createGain();A.gain.value=.6;l.connect(lg).connect(A.gain);o.connect(F).connect(A).connect(G).connect(sfx);o.start(t);l.start(t);o.stop(t+2);l.stop(t+2);this.nz(t,1.8,'bandpass',420,260,1.5,.2*v);break}
  case'howl':{const G=C.createGain();G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(.12*v,t+.6);G.gain.setValueAtTime(.12*v,t+2.2);G.gain.exponentialRampToValueAtTime(.001,t+3.6);const F=C.createBiquadFilter();F.type='bandpass';F.frequency.value=620;F.Q.value=1.4;F.connect(G).connect(sfx);for(const d of[1,1.006,2.003]){const o=C.createOscillator();o.type=d>2?'sine':'triangle';o.frequency.setValueAtTime(230*d,t);o.frequency.exponentialRampToValueAtTime(455*d,t+.8);o.frequency.setValueAtTime(455*d,t+1.9);o.frequency.exponentialRampToValueAtTime(290*d,t+3.5);o.connect(F);o.start(t);o.stop(t+3.7)}break}
  case'sniff':for(let i=0;i<4;i++)this.nz(t+i*.24,.15,'bandpass',700,1900,1.2,.22*v);break;
  case'pant':for(let i=0;i<5;i++)this.nz(t+i*.3,.2,'bandpass',500,900,1,.12*v);break;
  case'bite':this.nz(t,.18,'bandpass',2400,300,.8,.6*v);this.tone(t,.5,130,38,.7*v,'triangle');this.nz(t+.05,.7,'lowpass',500,60,.8,.6*v);break;
  case'knock':for(let i=0;i<2;i++){this.tone(t+i*.26,.13,190,110,.4*v);this.nz(t+i*.26,.06,'bandpass',900,400,1,.2*v)}break;
  case'latch':this.nz(t,.05,'highpass',2500,1800,2,.16*v);this.tone(t+.12,.1,420,300,.1*v,'triangle');for(let i=0;i<10;i++)this.tone(t+.35+i*.07,.09,190+i*14+Math.random()*20,170+i*14,.03*v,'sawtooth');break;
  case'thud':this.tone(t,.35,85,38,.6*v);this.nz(t,.2,'lowpass',400,80,.8,.4*v);break;
  case'bell':for(const[f,g]of[[196,.16],[392.5,.08],[466,.06],[588,.05],[784,.03]])this.tone(t,4,f,f*.998,g*v,'sine',mus);break;
  case'sting':for(const f of[98,103.8,146.8,155.6])this.tone(t,2.4,f,f*.97,.13*v,'sawtooth',mus,.02);break;
  case'ink':this.nz(t,1.4,'lowpass',160,900,.8,.3*v);break}},
 // a music box. sour = 0 in tune, 1 falling apart
 box(notes,sour=0,sp=.34,v=1){if(!C||C.state!=='running')return 0;const t=C.currentTime+.05;let x=0;for(const[m,l]of notes){if(m){const f=440*Math.pow(2,(m-69)/12)*(1+(Math.random()-.5)*.05*sour);const d=x+(Math.random()*.10*sour);for(const[k,g,L]of[[1,.09,1.6],[3.0,.022,.6],[5.4,.010,.25]])this.tone(t+d,L,f*k,f*k*(1-.01*sour),g*v,'sine',mus,.002);this.nz(t+d,.015,'highpass',4000,3000,1,.015*v)}x+=l*sp*(1+sour*.25)}return x}};
export const TUNE=[[76,1],[79,1],[84,2],[83,1],[79,1],[81,2],[77,1],[81,1],[79,2],[76,1],[72,1],[74,2],[76,1],[79,1],[84,2],[86,1],[84,1],[81,2],[79,1],[77,1],[74,1],[71,1],[72,3],[0,1]];
export const LAMENT=[[69,2],[72,1],[76,3],[75,1],[76,2],[72,1],[69,3],[0,1],[68,2],[71,1],[74,3],[72,1],[71,2],[68,1],[69,4]];
