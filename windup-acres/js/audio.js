// All sound is made here in code: no files. Music is a slow plucked tune that writes itself.
const {sin,PI,random:rnd,pow,max,min}=Math;
let A=null,mus,sfx,amb,master,rev,nz;const vol={m:.6,s:.8};
export const Snd={
  start(){if(A){A.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C;master=A.createDynamicsCompressor();master.threshold.value=-14;master.ratio.value=5;master.connect(A.destination);
    mus=A.createGain();sfx=A.createGain();amb=A.createGain();rev=A.createConvolver();const l=A.sampleRate*1.6|0,b=A.createBuffer(2,l,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<l;i++)d[i]=(rnd()*2-1)*pow(1-i/l,3.2)}rev.buffer=b;const rg=A.createGain();rg.gain.value=.22;mus.connect(rg);rg.connect(rev);rev.connect(master);for(const g of[mus,sfx,amb])g.connect(master);
    nz=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;this.vol();this.ambience()},
  vol(m=vol.m,s=vol.s){vol.m=m;vol.s=s;if(!A)return;mus.gain.value=m*.55;sfx.gain.value=s*.9;amb.gain.value=s*.5},get v(){return vol},
  hush(h){if(A)h?A.suspend():A.resume()},
  noise(t,d,f,q,g,type='bandpass',f2,out=sfx){if(!A)return;const s=A.createBufferSource();s.buffer=nz;const b=A.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;const e=A.createGain();e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+min(.012,d*.2));e.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(e);e.connect(out);s.start(t,rnd()*1.5);s.stop(t+d+.02)},
  tone(t,f,d,g,type='sine',f2,out=sfx,a=.004){if(!A)return;const o=A.createOscillator(),e=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(e);e.connect(out);o.start(t);o.stop(t+d+.03)},
  play(n,p=1,g=1){if(!A||A.state!='running')return;const t=A.currentTime+.005,N=(...a)=>this.noise(...a),O=(...a)=>this.tone(...a);
    if(n=='step'){N(t,.05,900*p+rnd()*300,1.2,.10*g);O(t,1700*p+rnd()*250,.03,.018*g,'triangle')}
    if(n=='steprun'){N(t,.06,700*p+rnd()*300,1,.14*g);O(t,1500*p+rnd()*300,.035,.025*g,'triangle')}
    if(n=='hop'){O(t,240,.16,.12,'triangle',520)}if(n=='land'){N(t,.1,300,.8,.3);O(t,130,.1,.16,'sine',70)}
    if(n=='dig'){N(t,.16,700,.7,.42,'bandpass',260);N(t+.05,.2,2200,.8,.10,'bandpass',900);O(t,120,.1,.2,'sine',60)}
    if(n=='plant'){O(t,520,.09,.12,'sine',300);N(t+.05,.09,600,.8,.16)}
    if(n=='water'){for(let i=0;i<7;i++){const q=t+i*.05+rnd()*.03;O(q,700+rnd()*900,.07,.05,'sine',1300+rnd()*900)}N(t,.45,3200,.6,.09)}
    if(n=='fill'){for(let i=0;i<10;i++)O(t+i*.06,300+i*55+rnd()*60,.09,.07,'sine',520+i*70);N(t,.6,1800,.5,.06)}
    if(n=='pull'){O(t,170,.32,.16,'triangle',330);N(t,.3,420,1.4,.16)}if(n=='pop'){O(t,320,.11,.3,'sine',980);O(t+.07,1250,.2,.08);O(t+.13,1660,.3,.08)}
    if(n=='coin'){for(let i=0;i<4;i++){O(t+i*.07,1100+i*170,.16,.07,'triangle');O(t+i*.07,2210+i*340,.09,.03)}}
    if(n=='ui'){O(t,640,.05,.07,'triangle')}if(n=='no'){O(t,240,.12,.10,'triangle',190);O(t+.11,190,.16,.10,'triangle',150)}
    if(n=='marble'){O(t,1980,.6,.10);O(t,2970,.4,.05);O(t+.09,2640,.7,.08)}
    if(n=='wind'){for(let i=0;i<9;i++){N(t+i*.075,.03,2600,4,.22);O(t+i*.075,180+i*14,.05,.05,'square')}}
    if(n=='gift'){[523,659,784,1047,1319].forEach((f,i)=>{O(t+i*.1,f,.6,.10,'triangle');O(t+i*.1,f*2,.3,.03)})}
    if(n=='creak'){for(let i=0;i<14;i++)O(t+i*.055,330+90*sin(i*.7)+i*9,.05,.045,'sawtooth');N(t+1.15,.18,240,.7,.5);O(t+1.15,90,.2,.35,'sine',50)}
    if(n=='thump'){O(t,62*p,.34,.75*g,'sine',34);N(t,.16,170,.7,.42*g,'lowpass')}
    if(n=='flop'){N(t,.06,1400,1,.3);O(t+.02,900,.05,.08,'triangle');N(t+.13,.05,1100,1,.2);O(t+.15,700,.05,.05,'triangle')}
    if(n=='uhoh'){O(t,392,.18,.14,'triangle',370);O(t+.2,311,.4,.15,'triangle',290)}
    if(n=='caw'){for(let i=0;i<2;i++){O(t+i*.32,620,.24,.10,'sawtooth',470);N(t+i*.32,.24,1200,1.5,.18)}}
    if(n=='flap'){for(let i=0;i<4;i++)N(t+i*.09,.08,480,.7,.24)}if(n=='bop'){O(t,420,.12,.25,'square',160);N(t,.06,1600,1,.2)}
    if(n=='engine'){O(t,70*p,.09,.11*g,'sawtooth',62*p);N(t,.05,300*p,1,.06*g)}if(n=='squeak'){O(t,1300,.1,.13,'sine',2100);O(t+.12,2000,.12,.11,'sine',1200)}
    if(n=='rooster'){O(t,520,.14,.10,'triangle',700);O(t+.17,760,.14,.10,'triangle',800);O(t+.36,800,.55,.12,'triangle',540)}
    if(n=='fanfare'){[392,523,659,784,659,784,1047].forEach((f,i)=>{const q=t+[0,.16,.32,.48,.72,.88,1.04][i];O(q,f,i==6?1.2:.2,.13,'triangle');O(q,f*1.5,i==6?1.2:.2,.05,'triangle')})}},
  // little babble voices, a different pitch per toy
  talk(p,txt){if(!A||A.state!='running')return;const t=A.currentTime+.02,n=min(15,txt.length/3.2|0);for(let i=0;i<n;i++){const q=t+i*.078,f=p*(1+.22*sin(i*2.3+txt.charCodeAt(i%txt.length)));this.tone(q,f,.07,.075,p<200?'square':'triangle',f*(1+.12*(rnd()-.5)));this.tone(q,f*2.02,.05,.025)}},
  night:0,rain:0,calm:1,
  ambience(){let next=0,bar=0,nb=0;const R=A.createBufferSource();R.buffer=nz;R.loop=true;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=2400;const g=this.rg=A.createGain();g.gain.value=0;R.connect(f);f.connect(g);g.connect(amb);R.start();
    const W=A.createBufferSource();W.buffer=nz;W.loop=true;W.playbackRate.value=.4;const wf=A.createBiquadFilter();wf.type='bandpass';wf.frequency.value=320;wf.Q.value=.6;const wg=A.createGain();wg.gain.value=.05;W.connect(wf);wf.connect(wg);wg.connect(amb);W.start();
    const mt=m=>440*pow(2,(m-69)/12),CH=[[48,55,64,67],[53,60,65,69],[45,52,60,64],[50,57,65,69],[43,55,59,62],[48,55,60,64],[53,57,60,69],[43,50,59,65]],SC=[60,62,64,67,69,72,74,76,79];let deg=4;
    const pluck=(t,m,v,d=1.5)=>{const f=mt(m);this.tone(t,f,d,v,'triangle',0,mus,.003);this.tone(t,f*2,d*.45,v*.35,'sine',0,mus,.002);this.tone(t,f*3.01,d*.2,v*.12,'sine',0,mus,.002);this.noise(t,.02,2600,1,v*.35,'bandpass',0,mus)},bell=(t,m,v)=>{const f=mt(m);this.tone(t,f,1.8,v,'sine',0,mus,.002);this.tone(t,f*2.76,.5,v*.28,'sine',0,mus,.002)};
    this.timer=setInterval(()=>{if(A.state!='running')return;const t=A.currentTime;g.gain.setTargetAtTime(this.rain*.5,t,1);if(next<t)next=t+.1;while(next<t+.6){const slow=this.night>.5,s=slow?.36:.27,c=CH[bar%8],rest=(bar%16)>13;if(this.calm&&!rest){for(let i=0;i<8;i++){const q=next+i*s+(i&1?s*.12:0);if(i==0)pluck(q,c[0]-0,.17,2);if([2,3,5,6].includes(i)&&!(slow&&i&1))pluck(q,c[1+(i%3)],.07)}
          if(bar%4!=3)for(let i=0;i<8;i++){if(rnd()<(i%2?.22:.5)*(slow?.6:1)){deg=max(0,min(8,deg+(rnd()*5|0)-2));let m=SC[deg];const near=c.map(x=>x%12);if(i%4==0&&!near.includes(m%12)){deg=max(0,deg-1);m=SC[deg]}(slow?bell:pluck)(next+i*s+(i&1?s*.12:0),m+(slow?12:12),slow?.05:.075,1.1)}}}next+=s*8;bar++}
      if(t>nb){nb=t+1.6+rnd()*4;if(this.rain<.3){if(this.night<.5){const f0=2300+rnd()*1700,n=2+rnd()*4|0;for(let i=0;i<n;i++)this.tone(t+i*.12,f0*(1+.1*sin(i*2)),.09,.02,'sine',f0*(1.15-.25*(i&1)),amb)}else{nb=t+.5+rnd()*.7;for(let i=0;i<4;i++)this.tone(t+i*.045,4300,.03,.016,'sine',4200,amb)}}}},180)}
};
