// All sound is made here: door bell, cards, coins, and a slow late-night loop.
let A,out,mus,on={sfx:.8,music:.45};const N=()=>A.currentTime;
export function prefs(p){Object.assign(on,p);if(A){mus.gain.setTargetAtTime(on.music*.5,N(),.1);}}
export function wake(){if(A){if(A.state==='suspended'&&!document.hidden)A.resume();return;}try{A=new(window.AudioContext||webkitAudioContext)();}catch{return;}out=A.createDynamicsCompressor();out.connect(A.destination);mus=A.createGain();mus.gain.value=on.music*.5;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2300;mus.connect(lp).connect(out);loop();}
document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.suspend():A.resume();});
function tone(f,t,d,g,type='sine',to=out){const o=A.createOscillator(),v=A.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.006);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(to);o.start(t);o.stop(t+d+.05);}
let nb;function noise(t,d,g,f,q=1,type='bandpass',to=out){if(!nb){nb=A.createBuffer(1,A.sampleRate,A.sampleRate);const b=nb.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;}const s=A.createBufferSource(),v=A.createGain(),b=A.createBiquadFilter();s.buffer=nb;b.type=type;b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(v).connect(to);s.start(t,Math.random()*.4);s.stop(t+d+.02);}
const S={bell(t,g){for(const[a,b]of[[0,1],[.16,.7]])for(const[f,x]of[[2093,.12],[4180,.05],[5600,.03]])tone(f*(1+a*.02),t+a,1.1,x*b*g);},card(t,g){noise(t,.09,.28*g,2600,.8);noise(t+.02,.05,.18*g,900,1);},deal(t,g,n=3){for(let i=0;i<n;i++)S.card(t+i*.09,g*.8);},
 cash(t,g){noise(t,.05,.3*g,1800,2);tone(1568,t+.05,.5,.13*g);tone(2093,t+.11,.8,.13*g);tone(3136,t+.11,.5,.05*g);for(let i=0;i<4;i++)tone(3000+Math.random()*1800,t+.2+i*.045,.12,.05*g,'triangle');},
 no(t,g){tone(220,t,.22,.16*g,'triangle');tone(185,t+.12,.3,.16*g,'triangle');},tick(t,g){tone(900,t,.035,.07*g,'triangle');},hm(t,g){tone(330,t,.12,.09*g,'triangle');tone(392,t+.1,.16,.09*g,'triangle');},light(t,g){tone(120,t,.5,.12*g,'sawtooth');noise(t,.03,.3*g,3000);},goal(t,g){[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.1,.7,.12*g,'triangle'));},shut(t,g){noise(t,.16,.5*g,180,1,'lowpass');S.bell(t+.05,g*.5);}};
export function play(k,...a){if(!A||!on.sfx)return;S[k](N()+.01,on.sfx,...a);}
function loop(){ // four slow jazz chords, brushed drums, a wandering melody
  const B=.86,ch=[[45,60,64,67,71],[50,60,65,69,72],[43,59,65,69,74],[48,59,64,67,74]],hz=m=>440*2**((m-69)/12);let t=N()+.3,bar=0;
  const key=(m,at,d,g)=>{tone(hz(m),at,d,g,'sine',mus);tone(hz(m)*2,at,d*.4,g*.22,'sine',mus);tone(hz(m)*.999,at,d,g*.35,'triangle',mus);};
  const go=()=>{while(t<N()+1.5){const c=ch[bar%4],v=bar%8>3?2:0;c.slice(1).forEach((m,i)=>key(m-(i===3&&v?12:0)+0,t+i*.018,3.1,.075));key(c[0]-0,t,1.5,.2);key(c[0]+7,t+B*2.5,.9,.13);
    for(let i=0;i<4;i++){noise(t+i*B+(i%2?.02:0),.05,i%2?.05:.03,7000,.7,'highpass',mus);noise(t+i*B+B*.62,.03,.018,8000,.7,'highpass',mus);if(i%2)noise(t+i*B,.12,.09,1700,.7,'bandpass',mus);}tone(58,t,.22,.34,'sine',mus);tone(55,t+B*2.62,.2,.24,'sine',mus);
    const sc=[72,74,76,79,81,83,84];let p=Math.floor(Math.random()*7);if(bar%2)for(let i=0;i<4;i++)if(Math.random()<.6){p=Math.max(0,Math.min(6,p+Math.floor(Math.random()*3)-1));key(sc[p],t+B*(i+(Math.random()<.5?.62:0)),1.1,.055);}
    t+=B*4;bar++;}setTimeout(go,500);};go();
}

// recorded sounds, and the ones only the shop simulator needs
const REC={},URLS={lift:'take',drop:'drop',bin:'tin',paper:'paper',print:'printer',step:'st_tile1',rip:'shuffle',drag:'drag1',ding:'bell'};
export function preload(){for(const k in URLS)fetch('a/'+URLS[k]+'.mp3').then(r=>r.arrayBuffer()).then(b=>REC[k]=b).catch(()=>{});}
export async function rec(k,g=1,rate=1){if(!A||!on.sfx||!REC[k])return;try{if(REC[k]instanceof ArrayBuffer){const b=REC[k];REC[k]=null;REC[k]=await A.decodeAudioData(b);}const s=A.createBufferSource(),v=A.createGain();s.buffer=REC[k];s.playbackRate.value=rate;v.gain.value=g*on.sfx;s.connect(v).connect(out);s.start();}catch{}}
Object.assign(S,{beep(t,g){tone(1870,t,.09,.10*g,'square');},put(t,g){noise(t,.05,.22*g,700+Math.random()*300,1);tone(180,t,.05,.10*g);},bolt(t,g){for(let i=0;i<5;i++)noise(t+i*.05,.025,.22*g,3200,3);tone(240,t+.27,.06,.14*g,'triangle');},built(t,g){noise(t,.08,.3*g,500,1);[392,523,659].forEach((f,i)=>tone(f,t+.1+i*.09,.4,.10*g,'triangle'));},horn(t,g){for(const f of[392,494])tone(f,t,.28,.07*g,'sawtooth'),tone(f,t+.38,.4,.07*g,'sawtooth');},level(t,g){[523,659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.08,.7,.10*g,'triangle'));},coin(t,g){for(let i=0;i<3;i++)tone(2600+Math.random()*1500,t+i*.05,.14,.06*g,'triangle');},key(t,g){tone(1200,t,.03,.06*g,'square');},rare(t,g){[784,988,1175,1568,1976].forEach((f,i)=>tone(f,t+i*.07,1.1,.08*g));}});
