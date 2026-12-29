// The free trial: counts who is new, who comes back and how far they get, and the box where a player says what they think.
// It sends bare numbers and what is typed in the box, nothing about who is playing. Off anywhere but the public site.
const API='https://turn-em-loose-trial.grdrn-games.workers.dev',KEY='turn-em-loose-trial',live=location.hostname==='grdrn.github.io'&&!navigator.webdriver;
let me={};try{me=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(me))}catch{}},send=w=>{if(live)try{navigator.sendBeacon(API+'/n/'+w)}catch{}};
// once per phone: the first race finished, the first deer tagged
export const once=w=>{if(!me[w]){me[w]=1;keep();send(w)}};
export function hello(races){const d=new Date().toDateString(),from=/^(fb|tt|yt)$/.exec(new URLSearchParams(location.search).get('from')||'');
 if(me.last!==d){send(me.last||races?'back':'new'+(from?'-'+from[1]:''));if(!me.last&&races)me.race=me.kill=1;me.last=d;keep()}
 // an app's own little browser has no full screen and may forget the save
 return /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Bytedance/i.test(navigator.userAgent)}
const Q=[['again','Would you play it again?'],['pay','Would you pay for a bigger version?']];
export function box(races){const el=document.getElementById('fb'),a={};
 el.innerHTML=`<form><h2>What do you think?</h2>${Q.map(([k,q])=>`<p id="q${k}">${q}</p><div class="row" role="group" aria-labelledby="q${k}">${['Yes','Maybe','No'].map(v=>`<button type="button" data-q="${k}" data-v="${v.toLowerCase()}" aria-pressed="false">${v}</button>`).join('')}</div>`).join('')}<label for="fbt">What was good, and what got in your way?</label><textarea id="fbt" rows="3" maxlength="1000"></textarea><p class="small dim">Goes only to the person who makes the game. Leave out your name and number.</p><div class="row"><button class="go" id="fbs">Send</button><button type="button" id="fbx">Close</button></div><p class="small" id="fbm" role="status"></p></form>`;
 el.classList.add('show');const f=el.firstElementChild,m=t=>f.querySelector('#fbm').textContent=t,shut=()=>el.classList.remove('show');
 f.onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const on=a[b.dataset.q]!==b.dataset.v;a[b.dataset.q]=on?b.dataset.v:'';for(const o of f.querySelectorAll(`[data-q=${b.dataset.q}]`)){const s=on&&o===b;o.classList.toggle('sel',s);o.setAttribute('aria-pressed',s)}};
 f.querySelector('#fbx').onclick=shut;
 f.onsubmit=async e=>{e.preventDefault();const text=f.querySelector('#fbt').value.trim(),s=f.querySelector('#fbs');if(!text&&!a.again&&!a.pay)return m('Pick an answer or write a line first.');s.disabled=true;m('Sending');
  const on=/Android/i.test(navigator.userAgent)?'Android phone':/iPhone|iPad/i.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)?'iPhone or iPad':'computer';
  try{const r=await fetch(API+'/say',{method:'POST',body:JSON.stringify({...a,text,on,races})});if(!r.ok)throw 0;f.innerHTML='<h2>Got it. Thank you.</h2><div class="row"><button type="button" class="go" id="fbx">Back to the game</button></div>';f.querySelector('#fbx').onclick=shut}
  catch{s.disabled=false;m('That did not go through. Check your signal and try again.')}}}
