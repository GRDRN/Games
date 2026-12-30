// Turns the state of a stage into a picture: puppets, scenery, flames, dust, lamps.
import {Mx} from './gfx.js';import {STAGES} from './levels.js';
const {sin,cos,abs,min,max,PI,floor,hypot,atan2,random}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},hash=n=>{const q=sin(n*127.1)*43758.5;return q-floor(q)};
const WARM=[1.45,1,.58],LAMP=[1.55,.9,.4],COLD=[.35,.6,1.1],FIRE=[1.6,.55,.16],RED=[1.5,.32,.12],GREEN=[.6,1.1,.4];
const TALL={p_tower:8.2,p_grave:1.75,p_cross:1.95,p_menhir:2.3,p_men2:2,p_men3:2.7,p_cairn:3.8,p_well:1.7,p_shroom:.8,p_barn:5.6,p_candles:.7};
export class View{
 constructor(g){this.g=g;this.parts=[];this.t=0;this.cx=0;this.cy=6;this.zoom=1;this.shakeOn=1;this.flash=0;this.lampG=[]}
 stage(w,i){this.w=w;this.si=i;this.D=STAGES[i];this.g.stage(w.L);this.parts.length=0;this.first=1;this.runs=this.edges(w.L);this.L=w.L;this.pa={};this.dark=0;this.birds=[]}
 edges(L){ // walking edges, joined into runs so the strips are not cut on every tile
  const {W,H,S,M}=L,o=[],kinds=['x','stone','stone','roof','wood','iron'];const nat={grass:'grass',corn:'corn',roof:'roof',iron:'iron'}[this.D.rib];
  for(let y=0;y<H;y++){for(let x=5;x<W;){const s=S[x+y*W],up=y+1<H?S[x+(y+1)*W]:0;if(s===1&&up!==1&&up<3){const m=M[x+y*W];let e=x;while(e<W&&S[e+y*W]===1&&M[e+y*W]===m&&(y+1>=H||S[e+(y+1)*W]!==1&&S[e+(y+1)*W]<3))e++;o.push({k:m===0?(nat==='corn'?'corn':'grass'):kinds[m],x,y:y+1,n:e-x});x=e}
    else if(s===2){const m=M[x+y*W];let e=x;while(e<W&&S[e+y*W]===2&&M[e+y*W]===m)e++;o.push({k:m===5?'pl_iron':'plank',x,y:y+1,n:e-x});x=e}
    else if(s===3||s===4){let n=1;const d=s===3?1:-1;if(S[x-1+(y-d)*W]===s&&x>0){x++;continue}while(S[x+n+(y+d*n)*W]===s)n++;o.push({k:'slope',d,x,y:s===3?y:y+1,n});x++}
    else x++}}return o}
 follow(w,dt,view){const p=w.p,g=this.g,vh=g.vh||12,vw=g.vw||20;let tx=p.x+p.face*min(2.2,vw*.1)*(abs(p.vx)>1?1:.55),ty=p.y+vh*.13+.9;if(p.gr||p.y<(this.gy??0)||p.vy<-12)this.gy=p.y;ty=max(p.y-vh*.24,min(p.y+vh*.3,(this.gy??p.y)+vh*.17+.6));
  if(w.lock){const m=(w.lock[0]+w.lock[1])/2,r=max(0,(w.lock[1]-w.lock[0]+1-vw)/2);tx=cl(p.x,m-r,m+r);ty=w.bossY+vh*.5-2.1}
  if(view){tx=view[0];ty=view[1]}const L=w.L.W;tx=cl(tx,vw/2+3.6,L-vw/2-.5);ty=max(ty,vh/2-1.6);
  if(this.first){this.cx=tx;this.cy=ty;this.first=0}this.cx+=(tx-this.cx)*(1-Math.exp(-dt*4.6));this.cy+=(ty-this.cy)*(1-Math.exp(-dt*(p.vy<-14?8:3.6)))}
 // ---- particles ----
 pt(o){if(this.parts.length<420)this.parts.push({t:0,l:.6,vx:0,vy:0,g:0,s:.2,s1:0,n:'fx_glow',c:[1,1,1],a:1,ad:1,dr:0,r:0,vr:0,...o})}
 burst(x,y,n,f){for(let i=0;i<n;i++)this.pt(f(i,random(),x,y))}
 sparks(x,y,n=10,c=[1.6,.8,.3],v=5){this.burst(x,y,n,()=>{const a=random()*PI*2,q=v*(.3+random());return{x,y,vx:cos(a)*q,vy:sin(a)*q+1.5,g:-11,l:.3+random()*.5,s:.09+random()*.06,s1:.01,n:'fx_dot',c,ad:1}})}
 dust(x,y,n=5,v=2,c=[.32,.33,.34]){this.burst(x,y,n,i=>({x:x+(random()-.5)*.5,y:y+random()*.15,vx:(random()-.5)*2*v,vy:random()*v*.5,l:.45+random()*.4,s:.35+random()*.3,s1:1+random()*.5,n:'fx_smoke'+(i%3),c,ad:0,a:.42,dr:3,r:random()*6,vr:random()-.5}))}
 event(e){const {x,y}=e;switch(e.k){
  case'land':this.dust(x,y,min(8,3+e.v*.3),1+e.v*.09);break;case'jump':this.dust(x,y,3,1.2);break;
  case'hurt':this.sparks(x,y,16,[1.7,.9,.4],7);this.flash=.1;break;case'hit':case'bosshit':this.sparks(x,y,e.k==='hit'?9:18,[1.7,1.2,.7],6);this.pt({x,y,l:.14,s:1.1,s1:2.4,c:[1.6,1.3,.9],a:.8});if(e.t==='king')this.straw(x,y,22);break;
  case'kill':this.dust(x,y,9,3);this.sparks(x,y,14,[1.7,.9,.4],7);this.pt({x,y,l:.2,s:1.4,s1:3,c:[1.6,1.2,.7],a:.8});break;
  case'stomp':this.pt({x,y,l:.13,s:1.2,s1:2,c:[1.3,1.1,.8],a:.6});break;case'lamp':this.sparks(x+.5,y-.5,22,[1.8,1.1,.45],5);this.pt({x:x+.5,y:y-.5,l:.5,s:2,s1:8,c:[1.5,.9,.4],a:.55});break;
  case'ember':this.sparks(x,y,5,[1.7,.9,.35],3);break;case'key':case'flame':case'card':this.sparks(x,y,14,[1.6,1.2,.6],4);this.pt({x,y,l:.35,s:1,s1:3.4,c:[1.4,1,.5],a:.6});break;
  case'clink':this.sparks(x,y,7,[1.5,1.3,1],5);break;case'plant':this.dust(x,y,8,1.6,[.3,.24,.18]);break;case'dig':this.dust(x,y,3,1,[.3,.24,.18]);break;case'spring':this.sparks(x,y+.3,14,[1.7,.7,.25],6);break;
  case'splash':this.burst(x,y,18,()=>({x:x+(random()-.5),y,vx:(random()-.5)*4,vy:3+random()*6,g:-17,l:.7,s:.12,s1:.04,n:'fx_dot',c:[.4,.55,.7],a:.7,ad:.3}));break;
  case'burn':this.sparks(x,y,26,[1.8,.8,.25],7);this.dust(x,y+.4,6,1.5,[.2,.17,.17]);break;case'burst':case'rock':case'thud':case'crash':this.dust(x,y,e.k==='crash'?18:8,e.k==='rock'?2:4,[.3,.27,.25]);if(e.k!=='thud')this.chips(x,y,e.k==='crash'?16:6);break;
  case'rumble':this.dust(x,y,5,1.6,[.28,.25,.22]);break;case'spike':this.dust(x,y,4,1.6,[.36,.3,.2]);break;case'straw':this.straw(x,y,30);break;case'splat':this.sparks(x,y,14,[1.7,.7,.2],5);break;case'puff':case'poof':this.dust(x,y,7,2);break;
  case'bell':this.ringy=[x,y,0];break;case'bossbeat':this.sparks(x,y,50,[1.8,1.1,.5],11);this.dust(x,y,20,5);this.flash=.35;if(e.t==='king')this.straw(x,y,60);break;case'fall':break;case'shove':this.dust(x,y,4,2);break;case'caw':this.burst(x,y,3,()=>({x,y,vx:(random()-.5)*2,vy:random(),g:-1.6,l:1.2,s:.12,s1:.1,n:'p_leaf',px:1,c:[.12,.12,.16],ad:0,r:random()*6,vr:3,dr:1.5}));break}}
 chips(x,y,n){this.burst(x,y,n,i=>({x,y:y+.1,vx:(random()-.5)*9,vy:3+random()*6,g:-22,l:.8,s:.2+random()*.25,s1:.12,n:'p_rock'+(i&1),px:1,c:[.55,.55,.6],ad:0,r:random()*6,vr:(random()-.5)*14}))}
 straw(x,y,n){this.burst(x,y,n,()=>({x:x+(random()-.5)*1.2,y:y+(random()-.5)*2.4,vx:(random()-.5)*8,vy:random()*6,g:-6,dr:2,l:.8+random()*.9,s:.07,s1:.05,sx:5,n:'px',px:1,c:[.62,.5,.27],ad:0,r:random()*6,vr:(random()-.5)*12}))}
 // ---- puppets ----
 tolly(p,w,o={}){const g=this.g,t=this.t,f=-(o.face||p.face),k=.0043,run=abs(p.vx),mv=cl(run/7.2,0,1),ph=p.run*2*PI/2.5,air=!p.gr;this.tl=this.tl||{lean:0,air:0,sq:0};const z=this.tl;z.air+=((air?1:0)-z.air)*.3;
  z.lean+=((air?cl(p.vx*p.face*.02,-.1,.16):mv*.2)-z.lean)*.18;const hurt=p.st>.05&&!w.dead,plant=p.plant>0?ss(0,.25,.55-p.plant)*ss(0,.15,p.plant):0,toss=p.toss>0?p.toss/.22:0,sq=p.land>0?sin(p.land/.14*PI)*.13:0,st=air?cl(abs(p.vy)*.006,0,.09):0,br=sin(t*2.4)*.012*(1-mv);
  const tint=o.tint||[1.2,1.17,1.1],dk=tint.map(v=>v*.62),T={r:tint[0],g:tint[1],b:tint[2],a:o.a??1},K={r:dk[0],g:dk[1],b:dk[2],a:o.a??1};
  // legs first, to find where the ground is
  const leg=s=>{const a=ph+(s?PI:0);let h=sin(a)*.82*mv,n=(.15+max(0,cos(a))*1.35)*mv;const lift=max(0,cos(a));if(air){const up=cl(p.vy/14,-1,1);const q=s?1:0;h=mix(h,q?.75+up*.25:-.35-up*.2,z.air);n=mix(n,q?1.1:.55+up*.25,z.air)}if(hurt){h=s?.7:-.4;n=.7}h+=plant*(s?.55:-.35);n+=plant*.8;return{h,n,ft:-h+n-(air?.3:lift*.25*mv)+(s?0:0)}};
  const LS=.8,sole=(l,jx)=>{const x=1.5*0,y1=31.5+76*LS*cos(l.h)+(70.5*LS+30)*cos(l.h-l.n);return y1};const A=leg(0),B=leg(1);const lo=max(sole(A),sole(B)),stand=31.5+(146.5)*LS+30*(1)-2;const bob=air?stand:lo;
  let m=Mx.at(p.x,p.y+(o.dy||0),k,f,0,1+sq*.7-st*.6,1-sq+st).t(0,-bob+sq*20+plant*18).r(-z.lean*.35);
  const drawLeg=(l,C,dx)=>{let q=m.t(dx,31.5).r(l.h).s(1,LS);const kn=q.t(-1.5,76);const sh=kn.r(-l.n);const an=sh.t(6,65);g.spr('t_foot',an.r(l.ft*.9-.0).s(1.08,1.08/LS).m,C);g.spr('t_shin',sh.m,C);g.spr('t_thigh',q.m,C)};
  const body=m.r(-z.lean*.65+(hurt?.35:0)-plant*.55).t(0,-6+br*150);const sw=sin(ph)*mv;
  const arm=(s,C)=>{const j=s?[58.5,-75]:[-73.5+8,-71.5];let a=(s?-1:1)*-sw*.95,e=.1+mv*.55;if(!s){a+=.0}if(air){a=mix(a,s?-.9:.9,z.air*.9);e=.5}if(hurt){a=s?-1.4:1.5}
   if(!s&&toss){a=mix(a,2.2,toss);e=mix(e,.9,toss)}if(plant){a=s?.5:.9+sin(t*22)*.18;e=s?.3:.2}if(o.hold&&!s){a=1.05;e=.1}if(o.wave&&!s){a=2.5+sin(t*7)*.25;e=.6}
   const q=body.t(j[0],j[1]).r(a),L=s?['t_uarmB',30.5,50]:['t_uarmF',-18.5,55],fo=q.t(L[1],L[2]).r(s?e*.9:e);if(s)g.spr('t_farmB',fo.m,C);g.spr(L[0],q.m,C);if(!s){if(plant){g.spr('t_spade',fo.t(-68.5,-16.5).r(.5).m,C)}g.spr('t_farmF',fo.m,C);this.hand=fo.t(-72,-20).p(0,0)}};
  arm(1,K);if(!plant)g.spr('t_spade',body.t(30,-58).r(-.62).s(.9).m,K);drawLeg(B,K,16);g.spr('t_pelvis',m.m,T);drawLeg(A,T,-14);g.spr('t_torso',body.m,T);arm(0,T);
  const nk=body.t(-17.5,-106),tilt=(hurt?.3:0)-z.lean*.4+sin(t*1.7)*.02+(air?cl(-p.vy*.012,-.16,.16):0)+plant*.3+(o.tilt||0),hp=w.p.hp,low=hp<=1?.6+.4*sin(t*9):1,glow=(o.glow??1)*low*(w.dead?max(0,1-w.dead*2):1);
  if(o.give&&this.hand){const u=o.give,c0=nk.p(-24,-60),hx=this.hand[0]+p.face*.12,hy=this.hand[1]+.05,x=mix(c0[0],hx,u),y=mix(c0[1],hy,u)+sin(u*PI)*.4;g.at('t_head',x,y-.2,.0056,{rot:0,flip:p.face>0?1:0,w:.7,r:1.1,g:1.05,b:1});this.eyes(Mx.at(x,y-.2,.0056,p.face>0?-1:1),p,w,o,1);this.glow(x,y,3,WARM,.2);this.pend.push([x,y+.4,10,WARM,2.6,2.2]);const n=nk.p(0,-8);this.flame(n[0],n[1]-.02,.26,[.6,.8,1.4],3)}
  else if(!p.head&&!o.nohead){const h=nk.r(tilt).s(1.42);g.spr('t_head',h.m,{...T,w:glow});const c=h.p(-24,-42);this.face=c;this.eyes(h,p,w,o,glow);this.glow(c[0],c[1],2.3,WARM,.17*glow);this.pend.push([c[0]+p.face*.4,c[1]+.25,8.8,WARM,2.5*glow,1.7])}
  else{const c=nk.p(0,-8);this.face=c;this.glow(c[0],c[1],.7,COLD,.5);this.flame(c[0],c[1]-.02,.3,[.6,.8,1.4],3);this.pend.push([c[0],c[1]+.3,3.4,COLD,.9,1])}
 }
 eyes(h,p,w,o,gl){const g=this.g,t=this.t,bl=o.shut?1:(t%3.7>3.55||p.st>.05?1:0),lk=cl(p.vy*.35,-4,4);for(const q of[-9,8]){const m=h.t(-24+q-(abs(p.vx)>1?2:0),-41-lk).s(1,bl?.18:1);g.spr('fx_dot',m.s(.27,.5).m,{r:.16,g:.07,b:.03,a:.95,e:1})}}
 head(h){const g=this.g,q=h.t*16;g.at('t_head',h.x,h.y-.24,.0061,{rot:sin(q)*.5-(h.vx>0?.3:-.3),flip:h.vx>0?1:0,w:.8,r:1.15,g:1.1,b:1});this.glow(h.x,h.y,3.2,WARM,.34);this.pend.push([h.x,h.y+.1,9.6,WARM,3,1.6]);if(random()<.7)this.pt({x:h.x,y:h.y,vx:(random()-.5),vy:random(),l:.35,s:.5,s1:.05,c:[1.4,.75,.3],a:.5})}
 glow(x,y,s,c,a){this.gl.push([x,y,s,c,a])}
 flame(x,y,h,c=[1.7,1.1,.7],seed=0){this.fl.push([x,y,h,c,seed])}
 foe(f){const g=this.g,t=this.t,F=f.face,hit=f.hit>0,o={r:1.1,g:1.1,b:1.1,e:hit?.6:0};if(f.dead){return}const pop=f.pop?1-f.pop:1,ph=f.x*3.2;if(hit)o.r=o.g=o.b=2;
  if(f.t==='nail'){const k=.0036*pop,b=abs(sin(ph))*9,m=Mx.at(f.x,f.y,k,-F).t(0,-148-b).r(sin(ph)*.07),D={...o,r:o.r*.6,g:o.g*.6,b:o.b*.6};g.spr('n_leg',m.t(30,-14).r(-sin(ph)*.5).m,D);g.spr('n_leg',m.t(-13,-8).r(sin(ph)*.5).m,o);g.spr('n_arm',m.t(51,-147).r(sin(ph)*.6-.2).s(-1,1).m,D);g.spr('n_body',m.m,o);g.spr('n_head',m.t(-11,-160).r(-sin(ph)*.12).s(1.15).m,{...o,w:1});g.spr('n_arm',m.t(-64,-147).r(-sin(ph)*.6-.1).m,o);const c=m.p(-8,-215);this.pend.push([c[0]+F*.2,c[1],2,FIRE,.7,.8])}
  else if(f.t==='monk'){const k=.0054,m=Mx.at(f.x,f.y,k,F,sin(f.calm?t*1.3:ph*1.2)*.035).t(0,-abs(sin(ph*1.2))*7*(f.calm?0:1));g.spr('m_monk',m.m,{...o,w:f.calm?0:.9});const c=m.p(-6,-345);if(!f.calm)this.glow(c[0],c[1],.6,RED,.4);else this.glow(c[0],c[1],.7,WARM,.3)}
  else if(f.t==='soot'){const a=abs(f.x)*2.3,k=.0056*pop,air=!f.gr,m=Mx.at(f.x,f.y,k,F).t(0,-150+(air?0:abs(sin(a))*12)).r(.12+sin(a)*.05),lg=(q,D)=>{const h=air?(q?-.7:.5):-sin(a+q*PI)*.85-.1,n=air?.9:.25+max(0,cos(a+q*PI))*1.1,T=m.r(-.6-h*1).s(.8);g.spr('s_thigh',T.m,D);g.spr('s_shin',T.t(60,61).r(n*.9+.35).s(.92).m,D)};const L={...o,r:o.r*1.9,g:o.g*1.7,b:o.b*1.6};lg(1,{...o,r:o.r,g:o.g*.9,b:o.b*.9});g.spr('s_body',m.m,{...L,w:1.2});lg(0,L);const c=m.p(70,-95);this.glow(c[0],c[1],1.5,FIRE,.32);this.pend.push([c[0],c[1],4.2,FIRE,1.5,.9]);for(let i=0;i<2;i++){const e=m.p(-30-i*30,-140+i*18);this.flame(e[0],e[1],.5-.12*i,[1.4,.75,.4],i+ph)}if(random()<.3)this.pt({x:c[0]-F*.4,y:c[1],vx:-F,vy:1.4,l:.5,s:.1,s1:.02,n:'fx_dot',c:[1.7,.7,.25]})}
  else if(f.t==='rat'){const k=.0046*pop,air=!f.gr,sq=air?cl(f.vy*.018,-.12,.16):f.tm>.7?-.16:sin(t*5)*.02,m=Mx.at(f.x,f.y,k,F,air?cl(-f.vy*.03*-F*-1,-.3,.3):0,1-sq*.6,1+sq).t(0,-32);g.spr('r_paw',m.t(-50,-4).r(air?-.7:0).m,{...o,r:o.r*.5,g:o.g*.5,b:o.b*.5});g.spr('r_body',m.m,{...o,w:1.3});g.spr('r_paw',m.t(30,-6).r(air?.8:0).m,o);const c=m.p(-20,-60);this.glow(c[0],c[1],1.7,FIRE,.35);this.pend.push([c[0],c[1],3.8,FIRE,1.5,.9])}
  else if(f.t==='boar'){const k=.0052*pop,rn=f.st==='run',tl=f.st==='tell',stn=f.st==='stun',a=f.x*3.4,m=Mx.at(f.x,f.y,k,F,0).t(0,-42+(rn?sin(a)*12:0)).r((rn?sin(a)*.09:0)+(tl?-.1+sin(t*40)*.02:0)+(stn?sin(t*9)*.05+.1:0));const D={...o,r:.32,g:.27,b:.26};for(const[x,p,q]of[[-120,0,1],[60,2,1],[-90,PI,0],[95,PI+2,0]]){const h=rn?sin(a+p)*.8:tl&&x>0?sin(t*26)*.4:0;g.spr('g_hleg',m.t(x,-50).r(-h).s(1.15,.68).m,q?D:{...D,r:.5,g:.42,b:.38})}
   g.spr('b_body',m.m,{...o,r:o.r*(tl?1.7:1.35),g:o.g*1.25,b:o.b*1.2});if(tl){const c=m.p(110,-20);if(random()<.4)this.dust(c[0]+F*.5,c[1]-.1,1,1,[.4,.4,.42])}if(rn&&random()<.6)this.dust(f.x-F,f.y,1,2);if(stn)for(let i=0;i<3;i++){const u=t*4+i*2.1;this.glow(f.x+F*.4+cos(u)*.5,f.y+1.75+sin(u)*.12,.3,[1.3,1.2,.8],.8)}}
  else if(f.t==='crucible'){const k=.0056*pop,a=f.x*4,ch=f.tm>2.1,sq=ch?sin(cl((f.tm-2.1)/.65,0,1)*PI)*.12:0,m=Mx.at(f.x,f.y,k,-F,0,1+sq*.6,1-sq).t(0,-92+(ch?0:abs(sin(a))*6)).r(sin(a)*.05*(ch?0:1));const D={...o,r:o.r*.55,g:o.g*.55,b:o.b*.55};g.spr('h_leg',m.t(60,-34).r(-sin(a)*.45).s(-.7,.66).m,D);g.spr('h_leg',m.t(-55,-38).r(sin(a)*.45).s(.7,.66).m,o);g.spr('h_arm',m.t(-112,-124).r(sin(a)*.3+(ch?.5:0)).m,D);g.spr('h_pot',m.m,{...o,w:1.4});const c=m.p(30,-190);this.glow(c[0],c[1],2,FIRE,.2+(ch?.2:0));this.pend.push([c[0],c[1]+.4,4.8,FIRE,1.3+(ch?.8:0),1])}
  else if(f.t==='bird'){const fl=sin(t*13+f.x0),m=Mx.at(f.x,f.y,.0082*pop,-F,cos(t*13)*.05,1,.8+fl*.28);g.spr('e_bird',m.m,{...o,w:1.5,e:.25});this.glow(f.x,f.y,2,FIRE,.4);this.pend.push([f.x,f.y,4.6,FIRE,1.8,1]);if(random()<.4)this.pt({x:f.x-F*.4,y:f.y,vy:-.6,vx:-F*.6,l:.6,s:.1,s1:.02,n:'fx_dot',c:[1.7,.6,.2]})}
  else if(f.t==='crow'){const di=f.st==='dive',m=Mx.at(f.x,f.y,.0088,F,di?-cl((f.tm-.55)*.9,-.6,.6)*F*F:0,1,1);g.spr((floor(t*(f.st==='perch'?5:11)+f.x0)&1)?'e_crow0':'e_crow1',m.m,{r:2.6,g:2.6,b:3,e:hit?.5:0});if(f.st==='tell'){this.glow(f.x+F*.3,f.y,.6,FIRE,.7)}}}
 wight(f,big){const g=this.g,u=f.up,k=big?.0112:.0053,F=f.face||-1;if(u<=.01)return;const hit=f.hit>0,o={r:hit?2.2:1.35,g:hit?2.2:1.35,b:hit?2.2:1.4},y=(big?this.w.bossY:f.y)-(1-u)*(big?3.8:1.8),m=Mx.at(f.x,y,k,-F,sin(this.t*2)*.03).t(0,-46);const sw=sin(this.t*2.6)*.2,thr=big&&f.arm>0?-1.6*sin(f.arm/.45*PI):0;
  const D={r:o.r*.6,g:o.g*.6,b:o.b*.6};g.spr('w_arm',m.t(40,-118).r(-.5+sw).s(-1,1).m,D);g.spr('w_body',m.s(1.0,1.25).m,o);g.spr('w_body',m.t(8,30).s(1,1.1).m,{r:o.r*.7,g:o.g*.7,b:o.b*.7});g.spr('w_head',m.t(-12,-172).r(sin(this.t*3)*.06).s(1.12).m,{...o,w:0});g.spr('w_arm',m.t(-86,-150).r(.25-sw-thr).m,o);
  const c=m.p(-26,-215);const e=big?1.1:.55;this.glow(c[0],c[1],e,COLD,.8);this.glow(c[0]+F*-.16*(big?2:1),c[1],e*.7,COLD,.8);this.pend.push([c[0],c[1],big?6:3,COLD,big?1.6:.9,1])}
 dog(x,y,F,o={}){const g=this.g,t=this.t,k=.0043,m=Mx.at(x,y,k,F).t(0,-150+sin(t*3)*2),D={r:.75,g:.75,b:.75},wa=o.dig?sin(t*18)*.6:0;g.spr('g_hleg',m.t(-88,-10).r(.1).m,D);g.spr('g_fleg',m.t(80,-18).r(-wa).s(1.1,1.25).m,D);g.spr('g_body',m.m,{r:1.3,g:1.3,b:1.3});g.spr('g_hleg',m.t(-50,-14).m,{r:1.25,g:1.25,b:1.25});g.spr('g_fleg',m.t(52,-14).r(wa).s(1.1,1.22).m,{r:1.25,g:1.25,b:1.25})}
 cock(c){const g=this.g,t=this.t,on=c.on;c.a=(c.a||0)+((on?1:0)-(c.a||0))*.05;const sp=on&&c.a<.93?cos(c.a*22):1,x=c.x,y=c.y;for(let i=0;i<5;i++)g.at('p_chain',x,y+.4*(i+1)-.02,.0066,{r:1.2,g:1.05,b:.8});const flap=on?sin(t*(c.a<.95?24:2.5))*(c.a<.95?.5:.05):0,m=Mx.at(x,y+1.95,.0036,1,0,sp,1).t(0,0),o={r:1.2,g:1.15,b:1,e:on?.12:0};g.spr('c_body',m.m,o);g.spr('c_wing',m.t(8,-160).r(-flap).s(.8).m,o);if(on){this.glow(x,y+2.6,2.2,WARM,.2);this.pend.push([x+.2,y+2.8,4.5,LAMP,1.1,1])}}
 friend(s){const {x,y,who}=s,g=this.g,t=this.t,o={r:1.35,g:1.35,b:1.35},F=this.w.p.x<x?-1:1;if(who==='q'){g.at('q_monger',x,y,.0046,{...o,flip:F<0,rot:sin(t*1.4)*.012,w:1});this.glow(x-F*.4,y+1.9,2.6,WARM,.16);this.pend.push([x-F*.35,y+2.2,6,LAMP,1.2,1.7])}
  else if(who==='x'){g.at('x_child',x,y,.0037,{...o,flip:F<0,sy:1+sin(t*2)*.01,w:0});this.glow(x+F*.5,y+1.05,.8,GREEN,.5);this.pend.push([x+F*.5,y+1.1,3.2,GREEN,1,1])}
  else if(who==='g')this.dog(x,y,1,{dig:s.id==='dig'});else if(who==='y'){g.at('y_man',x,y,.0044,{...o,flip:F<0,rot:sin(t)*.01});const lx=x+(F<0?-1:1)*.82,ly=y+1.35;this.glow(lx,ly,1.5,COLD,.6);this.pend.push([lx,ly,5,COLD,1.5,1])}}
 boss(b){const g=this.g,t=this.t,w=this.w;if(b.t==='wight')return;const hit=b.hit>0,n=hit?2.1:1;
  if(b.t==='bell'){const Y=b.y,shk=b.st==='shake'?sin(t*60)*.06:0,stk=b.st==='stuck',fl=stk?.2+sin(t*20)*.05:sin(t*11)*.55,bt=b.beat?1:0,rot=(b.st==='hunt'?sin(t*5)*.09:b.st==='toll'?sin(t*24)*.16:0)+shk+(bt?min(1.2,b.beat*.7):0),m=Mx.at(b.x,Y+3.65,.0107,1,rot).t(0,bt?b.beat*60:0);
   const wg={r:1.5*n,g:1.4*n,b:1.5*n};g.spr('d_wing',m.t(-30,20).r(fl).s(.9).m,wg);g.spr('d_wing',m.t(30,20).r(-fl).s(-.9,.9).m,wg);g.spr('d_bell',m.m,{r:1.55*n,g:1.5*n,b:1.45*n,e:hit?.4:0});const c=m.p(20,60);this.glow(c[0],c[1],2.2,FIRE,.35);this.pend.push([c[0],c[1]-.6,6,FIRE,1.7,1.2]);const e=m.p(38,-22);this.glow(e[0],e[1],.8,RED,.9);if(stk&&!bt)for(let i=0;i<3;i++){const u=t*4+i*2.1;this.glow(b.x+cos(u)*1.2,Y+4.6+sin(u)*.25,.4,[1.3,1.2,.8],.9)}}
  else if(b.t==='bull'){const z=b.z,S=mix(.0115,.0048,z),y=w.bossY+mix(-.15,1.1,z),stk=b.st==='stuck',m=Mx.at(b.x+(stk?sin(t*30)*.03:0),y,S,1,stk?sin(t*7)*.05:sin(t*3)*.02).t(0,b.beat?0:0),dk=mix(1.0,.34,z)*n;const a=b.beat?max(0,1-b.beat*.5):1;g.spr('f_bull',m.m,{r:dk*1.05,g:dk,b:dk,w:1.5,e:hit?.35:0,a});for(const q of[-77,57]){const c=m.p(q,-146);this.glow(c[0],c[1],mix(.75,.8,z),RED,b.st==='eyes'?.5+.5*min(1,b.tm*1.4):.8)}for(const q of[-43,27]){const c=m.p(q,-34);this.glow(c[0],c[1],mix(1.6,.6,z),FIRE,.5*a)}this.pend.push([b.x,y+.9,mix(8,3.5,z),FIRE,mix(1.5,.8,z)*a,2.2]);if(z<.6&&random()<.5)this.dust(b.x+(random()-.5)*2,y+.4,1,2,[.2,.17,.17])}
  else this.king(b,b.beat>.4?1:n,hit)}
 king(b,n=1,hit=0){const o={crouch:b.crouch,shut:b.shut||b.beat&&!b.lamp,head:b.shut?.22:0,nostaff:!!b.beat};const g=this.g,t=this.t,Y=(o.y??this.w.bossY),F=b.face,fa=b.fade||0,al=1-fa,cr=o.crouch||0;if(al<=.02)return;const idle=sin(t*1.9)*.02,m=Mx.at(b.x,Y,.0072,-F,idle+(b.st==='away'?.15:0)+cr*.12,1,1-cr*.3).t(0,0),C={r:1.42*n,g:1.36*n,b:1.25*n,a:al,e:hit?.3:0};
  const cast=b.st==='crows'||b.st==='corn'?sin(min(1,b.tm*2.4)*PI*.5)*.28:0;if(b.staff!==0&&!o.nostaff){const h=m.p(-168,-355);g.spr('k_staff',m.t(-172,-330-cast*160).r(.16-(b.st==='throw'?min(1,b.tm*2)*.6:0)-cast).s(.86).m,C)}g.spr('k_body',m.t(0,6).s(1,1+sin(t*2.2)*.008).m,C);
  const hd=m.t(0,-488).r(sin(t*1.3)*.05-cast*.3+(o.head||0)).s(1.16);g.spr('k_head',hd.m,{...C,r:C.r*.8,g:C.g*.8,b:C.b*.8});if(!o.shut){for(const q of[-41,4]){const c=hd.p(q,-51);this.glow(c[0],c[1],.5,[1.6,1,.3],.8*al);this.glow(c[0],c[1],.16,[1.8,1.5,.8],1*al)}}const c=hd.p(-30,-90);this.pend.push([c[0]+F*.6,c[1],5,[1.2,.85,.4],.6*al,2]);if(b.lamp){const h=m.p(-172,-322);g.at('i_lamp',h[0],h[1],.0044,{rot:sin(t*2)*.08,r:1.35,g:1.3,b:1.2,w:1.3});this.glow(h[0],h[1]-.5,2.6,LAMP,.5);this.pend.push([h[0],h[1]-.4,7,LAMP,2.2,1.5])}}
 shot(s){const g=this.g,t=this.t,B=this.w.bossY||0;if(s.delay>0)return;if(s.k==='blob'){this.glow(s.x,s.y,1.5,FIRE,.9);this.glow(s.x,s.y,.6,[1.8,1.3,.6],1);this.pend.push([s.x,s.y,4,FIRE,1.8,1]);if(random()<.6)this.pt({x:s.x,y:s.y,l:.3,s:.4,s1:.05,c:[1.6,.6,.2],a:.6})}
  else if(s.k==='helm'){g.at('p_rock0',s.x,s.y,.0092,{rot:t*9,r:1.05,g:1.05,b:1.15})}else if(s.k==='rock'){const w=s.t<.7;if(w){this.dust(s.x,s.y+.4,random()<.3?1:0,.8);this.ringAt(s.x,s.fl+.06,.5+s.t*.6)}else{g.at('p_rock1',s.x,s.y+.3,.0125,{rot:s.t*5,r:1.05,g:1,b:1});this.ringAt(s.x,s.fl+.06,.9)}}
  else if(s.k==='wave'){const a=1-ss(s.life-.4,s.life,s.t);g.at('p_rock0',s.x,s.y+.18,.007*a,{rot:t*10,r:.85,g:.82,b:.8});g.at('p_rock1',s.x-sin(t*20)*.3,s.y+.4,.005*a,{rot:-t*8,r:.8,g:.78,b:.76});if(random()<.8)this.dust(s.x,s.y,1,1.2,[.36,.32,.28]);this.glow(s.x,s.y+.3,1.2,[.9,.6,.3],.3*a)}
  else if(s.k==='spike'){if(s.t<.75){this.ringAt(s.x,s.y+.06,.5+s.t*.5);if(random()<.35)this.dust(s.x,s.y,1,.8,[.36,.3,.2])}if(s.h>0)g.at('p_stalk',s.x,s.y-.1,.0088,{sy:s.h,r:1.6,g:1.5,b:1.3})}
  else if(s.k==='staff')g.at('k_staff',s.x,s.y,.0044,{rot:s.a,r:1.5,g:1.45,b:1.3});else if(s.k==='crow'){const F=s.tx>s.sx?1:-1;g.at(floor(t*11)&1?'e_crow0':'e_crow1',s.x,s.y,.0095,{flip:F<0,rot:cl((s.t/1.5-.5)*1,-.6,.6)*F,r:2.6,g:2.6,b:3});this.glow(s.x+F*.3,s.y+.05,.5,FIRE,.7)}}
 ringAt(x,y,r){this.gl.push([x,y,r*2.4,[1.5,.4,.15],.55,.28])}
 // ---- the frame ----
 draw(w,dt,o={}){const g=this.g,D=this.D;this.t+=dt;const t=this.t,p=w.p;g.size(o.w,o.h,o.dpr);const asp=o.w/o.h,tall=max(o.tall||10.4,12.6/asp)*this.zoom;const s=g.H/tall;g.vw=g.W/s;g.vh=g.H/s;this.follow(w,dt,o.view);
  let sx=0,sy=0;if(this.shakeOn&&w.shake>0){const k=min(1,w.shake*2.4)*.13;sx=sin(t*71)*k;sy=cos(t*83)*k}const cx=floor((this.cx+sx)*s)/s,cy=floor((this.cy+sy)*s)/s;g.begin(cx,cy,s);this.gl=[];this.fl=[];this.pend=[];
  const i=D.bg[0],dk=this.dark=mix(this.dark,(w.boss&&w.boss.dark&&!w.boss.beat)?1:0,min(1,dt*1.6)),dim=1-dk*.86,ld=[dim,dim,dim];
  const H=[[0,.96,.97,12.4,-.2],[1,.8,.88,9.4,-.4],[2,.62,.76,11.4,-2.2]];
  g.layer('sky',.985,1,tall>13?max(12,tall*.64):max(12,tall+.6),0,{sky:1,c:ld});
  const FOG=D.fog.map(v=>v*dim);if(i===3){g.layer('far',.86,.93,17,-3,{c:ld});g.layer('mid',.6,.88,17,-3.2,{c:ld.map(v=>v*.85)})}else if(i===4){g.layer('far',.92,.95,7.5,3.4,{c:ld});g.layer('mid',.74,.84,8.6,.7,{c:ld,hz:FOG,hy:1.25})}else if(i===1){g.layer('far',.86,.93,7,3.6,{c:ld,hz:FOG,hy:1.1});g.layer('mid',.62,.8,8.2,2.4,{c:ld,hz:FOG.map(v=>v*.62),hy:1.2})}else{g.layer('far',.86,.93,9,1,{c:ld,hz:FOG,hy:1.2});g.layer('mid',.62,.8,9.4,-1.4,{c:ld.map(v=>v*.86),hz:FOG.map(v=>v*.6),hy:1.25})}
  const L=cx-g.vw/2,R=cx+g.vw/2,see=(x,m=2)=>x>L-m&&x<R+m,A=g.AT.s;
  // standing scenery behind the path
  for(const q of w.L.decor){if(!see(q.x,6))continue;const T=(TALL[q.n]||2)*q.s,k=T/A[q.n][3],b=q.z<=-2?.62:.95;g.at(q.n,q.x,q.y-(q.n==='p_tower'?1.5*q.s:q.z<=-2?.5:.12),k,{flip:q.f,r:b,g:b,b:b*1.05,w:q.n==='p_barn'?1.2:0});if(q.n==='p_barn'){this.glow(q.x,q.y+4,6,FIRE,.28);this.pend.push([q.x+.5,q.y+4,8,FIRE,2,1.5]);for(let j=0;j<4;j++)this.flame(q.x-1.2+j*1.1,q.y+3.9-abs(j-1)*.35,1.1,[1.5,.85,.4],j)}}
  if(w.bossX!==null&&D.boss==='bull')for(const q of[-6.2,0,6.2])if(see(w.bossX+q,4))g.at('p_arch',w.bossX+q,w.bossY-.05,.0128,{w:.6,r:1.1,g:1.05,b:1});
  if(w.boss&&w.boss.t==='bull'&&w.boss.z>.25)this.boss(w.boss);
  for(const l of w.lamps)if(see(l.x,5)){const lit=l.on||0;g.at('p_post',l.x,l.y-.06,.0098,{r:1.2,g:1.2,b:1.3});const sw=sin(t*1.6+l.x)*.05,hx=l.x+.51,hy=l.y+3.76;g.at('i_lamp',hx,hy,.0049,{rot:sw,r:lit?1.35:.42,g:lit?1.3:.46,b:lit?1.2:.6,w:lit*1.3});const c=[hx,hy-.62];if(lit){const f=1+.07*sin(t*11+l.x*3)+.05*sin(t*23+l.x);this.glow(c[0],c[1],3.6*lit,LAMP,.36*f);this.pend.push([c[0],c[1]-.1,7.6,LAMP,2.5*f*lit,1.35])}}
  for(const c of w.cps)if(see(c.x))this.cock(c);
  for(const q of w.soils)if(see(q.x,4))this.soil(q,w);
  for(const m of w.misc)if(see(m.x,4))this.misc(m,w);
  for(const f of w.foes)if(f.t==='wight'&&!f.dead&&see(f.x,3))this.wight(f);
  if(w.boss&&w.boss.t==='wight'){const b=w.boss;if(b.beat)b.up=max(0,1-b.beat*.6);this.wight({...b,y:w.bossY},1)}
  g.sprites();g.ground(D.id==='yard'?[1.15,1.35,1.5]:D.id==='corn'?[1.5,1.4,1.3]:D.id==='parish'?[1.25,1.15,1.1]:[1.35,1.25,1.3]);
  for(const e of this.runs)if(e.x<R+1&&e.x+e.n>L-1)this.edge(e);
  // cells and people
  for(const q of w.plats)if(see(q.x,4)){if(q.k==='ferry'){const tilt=sin(t*1.3)*.015+(q.sp||0)*.008;g.at('y_man',q.x-1.45,q.y+.1,.0043,{r:1.35,g:1.35,b:1.35,flip:(q.sp||0)>0.1||w.p.x>q.x,rot:tilt});g.at('y_boat',q.x,q.y+.2,.0099,{r:1.5,g:1.45,b:1.4,rot:tilt});const lx=q.x-1.45+(((q.sp||0)>.1||w.p.x>q.x)?.8:-.8)*1,ly=q.y+1.4;this.glow(lx,ly,1.6,COLD,.6);this.pend.push([lx,ly,5.6,COLD,1.7,1])}else{for(const d of[-1.05,1.05])for(let j=0;j<7;j++)g.at('p_chain',q.x+d,q.y+.62*(j+1),.0098,{r:.8,g:.75,b:.75});g.at('rb_iron0',q.x-1.2,q.y,.0047*2,{r:1.6,g:1.5,b:1.4,sy:1.25});g.at('rb_iron1',q.x-1.2,q.y-.22,.0047*2,{r:.7,g:.65,b:.65,sy:1})}}
  for(const q of w.signs)if(see(q.x)&&q.who!=='m')this.friend(q);
  for(const q of w.pick)this.pick(q,see);
  for(const f of w.foes)if(f.t!=='wight'&&!f.dead&&see(f.x,3))this.foe(f);
  if(w.boss&&!(w.boss.t==='bull'&&w.boss.z>.25)&&w.boss.t!=='wight')this.boss(w.boss);
  if(o.extra)o.extra(this);
  for(const q of w.shots)if(see(q.x,3))this.shot(q);
  if(!o.nohero&&(p.inv<=0||floor(t*16)%2||w.dead||o.scene))this.tolly(p,w,o.hero);if(p.head)this.head(p.head);
  for(const q of this.parts)if(q.px){const u=q.t/q.l;g.at(q.n,q.x,q.y,mix(q.s,q.s1,u)/(q.n==='px'?8:90),{rot:q.r,sx:q.sx||1,r:q.c[0]*1.6,g:q.c[1]*1.6,b:q.c[2]*1.6,a:1-ss(.75,1,u)})}
  g.sprites();
  for(const h of w.haz)if(see(h.x+h.w/2,h.w))for(let x=h.x+1;x<h.x+h.w;x+=2.6)this.pend.push([x,h.y+.2,5.5,RED,1.7+.25*sin(t*2+x),1.6]);
  for(const q of this.pend)g.light(q[0],q[1],q[2],q[3],q[4],q[5]);
  const am=v=>v.map(q=>q*.5*(1-dk*.8)*(o.amb||1)),n=.55+.45*(1-dk);g.shade({amb:am(D.amb),moon:am(D.moon),md:i===2?[.1,.8]:[-.55,.7]});
  for(const h of w.haz)if(see(h.x+h.w/2,h.w))g.molten(h.x-.3,-2,h.x+h.w+.3,h.y,t);
  this.fxs(w,dt,D,cx,cy,L,R,dk,i);g.fx();
  
  let water=null;for(const q of w.water||[])if(q.x<R&&q.x+q.w>L)water=q;this.flash=max(0,this.flash-dt*1.6);
  g.end({t,water,wc:[.02,.05,.075],vg:.55+dk*.2,flash:this.flash,desat:o.desat||0,lift:[.012,.018,.035],gn:(o.gain?[o.gain,o.gain,o.gain]:[1,1,1])})}
 edge(e){const g=this.g,T={r:1.35,g:1.35,b:1.35};if(e.k==='slope'){const k=1.4142/128,n=Math.ceil(e.n*1.4142/2),len=e.n*1.4142;const m0=Mx.at(e.x,e.y,1/128,1,e.d*PI/4);for(let i=0;i<n;i++){const l=min(2,len-i*2);if(l<=0)break;g.spr('rb_roof'+((i+e.x)%3),m0.t(i*256,0).m,{r:1.5,g:1.4,b:1.35,cw:l/2})}return}
  if(e.k==='x')return;if(e.k==='plank'){let x=e.x;for(let i=0;x<e.x+e.n;i++){const l=min(1.5,e.x+e.n-x);g.at('p_plank'+((i+e.x)%3),x,e.y,1/128,{cw:l/1.5,r:1.6,g:1.5,b:1.4});x+=l}return}
  const pi=e.k==='pl_iron',nm='rb_'+(pi?'iron':e.k);let x=e.x;for(let i=0;x<e.x+e.n;i++){const l=min(2,e.x+e.n-x),v=floor(hash(x*3.7+e.y)*3);if(pi)g.at(nm+v,x,e.y-.2,1/128,{cw:l/2,r:.6,g:.55,b:.55});g.at(nm+v,x,e.y,1/128,{cw:l/2,r:e.k==='grass'?1.25:1.4,g:1.4,b:1.35});x+=l}}
 soil(q,w){const g=this.g,t=this.t,{x,y}=q,on=!q.card&&w.near===q&&w.p.cards.length;g.at('p_soil',x,y+.04,.0125,{r:on?2:1.6,g:on?1.9:1.55,b:1.5});if(!q.card){this.gl.push([x,y+.2,2.6,[.8,1.1,.5],.13+.07*sin(t*3)]);if(random()<.05)this.pt({x:x+(random()-.5)*1.4,y:y+.2,vy:.7,l:1.2,s:.09,s1:.03,n:'fx_dot',c:[.7,1,.4],a:.7});return}
  const u=q.g,e=1+sin(min(1,u)*PI)*.2;if(q.kind==='spring'){const pop=q.pop>0?sin(q.pop/.4*PI):0;for(let i=0;i<5;i++){const a=(i-2)*.26;this.flame(x+a*.9,y+.12,(.75+.25*(2-abs(i-2)))*u*e*(1+pop*.7),[1.6,.95,.5],i)}this.glow(x,y+.6,3,FIRE,.35*u);this.pend.push([x,y+.8,5.5,FIRE,2*u,1])}
  else if(q.kind==='vine'){const top=6.4*u;for(let i=0;i*1.2<top;i++)g.at('p_vine',x+sin(i*1.3)*.07,y+i*1.2,.0098,{ch:max(0,1-(top-i*1.2)/1.2),r:.95,g:1,b:.95});for(const l of w.grown)if(l.s===q&&!l.dead)g.at('p_leaf',l.x,l.y,.0128,{flip:l.i%2,r:.95,g:1,b:.95,rot:sin(t*2+l.i)*.02})}
  else if(q.kind==='stone'){for(const l of w.grown)if(l.s===q){const h=l.y-y+.5;for(let k=0;k<h;k+=1.5)g.at('p_men2',x+(k?.06:0),l.y-k-1.9,.0145,{r:.95,g:.95,b:1.05,flip:floor(k/1.5)&1});g.at('rb_stone1',l.x-1.05,l.y,.0082,{r:1.5,g:1.5,b:1.5})}}
  else for(const l of w.grown)if(l.s===q&&!l.dead){g.at('n_arm',l.x-.1,l.y-.1,.0095,{r:1.1,g:1,b:.9,rot:.1});g.at('p_plank'+l.i%3,l.x-1.15,l.y,.012,{r:1.7,g:1.55,b:1.4})}}
 misc(m,w){const g=this.g,t=this.t;if(m.k==='bellrope'){const a=m.rung?sin(m.rung*9)*Math.exp(-m.rung*.6)*.6:sin(t)*.03;for(let j=0;j<8;j++)g.at('p_chain',m.x,m.y+1.1+.58*(j+1),.0092,{r:.9,g:.85,b:.8});g.at('p_bell',m.x,m.y+1.1,.0125,{rot:a,r:1.4,g:1.35,b:1.2});if(!m.rung)this.glow(m.x,m.y+.4,2.4,WARM,.16+.08*sin(t*3))}
  else if(m.k==='gate'){const y=m.y+m.open*4.6;if(m.open<1){for(let i=-1;i<2;i++){for(let j=0;j<12;j++)g.at('rb_iron'+(j+i+3)%3,m.x+i*.3+.055,y+.12+j*.86,.0034,{cw:1,rot:PI/2,sy:.95,r:1.5,g:1.45,b:1.5});g.at('p_nails',m.x+i*.3,y+.16,.0052,{sx:.32,sy:-1.1,r:1.5,g:1.45,b:1.4})}for(let j=0;j<6;j++)g.at('rb_iron'+j%3,m.x-.56,y+.95+j*1.75,.0088,{cw:.5,r:1.3,g:1.2,b:1.2})}}
  else if(m.k==='home'){this.glow(m.x,m.y,1.6,FIRE,.9);this.flame(m.x,m.y-.2,.7,[1.7,1,.5],1);this.pend.push([m.x,m.y,5,FIRE,2.2,1]);if(random()<.8)this.pt({x:m.x,y:m.y,vy:.5,l:.5,s:.35,s1:.05,c:[1.6,.7,.25],a:.6})}
  else if(m.k==='crusher'){const y=m.by??m.y+5,sh=m.warn?sin(t*60)*.05:0,k=.0104;for(let j=0;j<6;j++){g.at('px',m.x+sh,y+2.4+j*1.05,.135,{sx:.42,r:.06,g:.055,b:.06})}g.at('p_crush',m.x+sh,y,k,{r:1.35,g:1.25,b:1.2});for(const d of[-.65,.65])g.at('p_nails',m.x+d+sh,y,.0104,{sy:-.8,r:1.3,g:1.25,b:1.2});if(m.warn){this.gl.push([m.x,m.y+.08,3.2,[1.5,.4,.15],.55,.22])}}}
 pick(q,see){if(!see(q.x))return;const g=this.g,t=this.t,b=sin(t*2.6+q.x)*.08;if(q.got){return}
  if(q.t==='ember'){const f=.85+.15*sin(t*9+q.x*4);this.gl.push([q.x,q.y+b,1.15,[1.5,.75,.28],.5*f]);this.flame(q.x,q.y+b-.17,.42*f,[1.7,1.05,.6],q.x);}
  else if(q.t==='key'){g.at('i_key',q.x,q.y+b,.0078,{sx:(k=>(k<0?-1:1)*max(.34,abs(k)))(cos(t*2.2)),r:2.2,g:2,b:1.4,e:.35});this.glow(q.x,q.y,2.6,WARM,.3);this.pend.push([q.x,q.y,3.6,LAMP,1.2,1])}
  else if(q.t==='candle'){g.at('p_candles',q.x,q.y-.35,.0082,{r:1.4,g:1.35,b:1.2,w:1.3});this.glow(q.x,q.y+.35,2,WARM,.4);this.pend.push([q.x,q.y+.5,4,LAMP,1.6,1])}
  else if(q.t==='card'){const a=min(1,q.tm*4),fl=q.tm<.35?cos(q.tm/.35*PI*2):1;g.at(fl<0?'card_back':'card_'+q.c,q.x,q.y+b*1.2,.0062*a,{sx:abs(fl)||.02,rot:sin(t*2)*.09,r:1.5,g:1.5,b:1.5,e:.42});this.glow(q.x,q.y,2.1,[1,1.1,.8],.3);this.pend.push([q.x,q.y,2.6,[1,1.1,.8],.9,1])}}
 fxs(w,dt,D,cx,cy,L,R,dk,bi){const g=this.g,t=this.t;
  // mist lying in the low places
  if(bi!==3){const c=D.fog.map(v=>v*v*.55*(1-dk*.8));for(let i=0;i<14;i++){const sp=5.2,b=floor((L+t*.12)/sp)+i-1,x=b*sp-t*.12+hash(b)*2;if(x>R+5)break;const gy=this.floorNear(x,cy);g.at('fx_smoke'+((b%3+3)%3),x,gy+.35+sin(t*.3+b)*.15,.062,{sx:1.5,sy:.42,r:c[0],g:c[1],b:c[2],a:.42,e:.2})}}
  for(const q of this.fl){const[x,y,h,c,s]=q,f=floor(t*11+s*7)%4;g.at('fx_flame'+((f+4)%4),x,y,h/92,{sx:.95+.1*sin(t*17+s),sy:.92+.14*sin(t*13+s*3),rot:sin(t*5+s)*.07,flip:floor(t*7+s)&1,r:c[0],g:c[1],b:c[2],e:.8,a:.95})}
  for(const q of this.gl){const[x,y,s,c,a,sq]=q;g.at('fx_glow',x,y,s/128,{sy:sq||1,r:c[0],g:c[1],b:c[2],a,e:1})}
  for(let i=0;i<this.parts.length;i++){const q=this.parts[i];q.t+=dt;if(q.t>=q.l){this.parts.splice(i--,1);continue}const k=Math.exp(-q.dr*dt);q.vx*=k;q.vy=q.vy*k+q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt;if(q.px)continue;const u=q.t/q.l,s=mix(q.s,q.s1,u)/(q.n==='fx_dot'?32:128);g.at(q.n,q.x,q.y,s,{rot:q.r,r:q.c[0],g:q.c[1],b:q.c[2],a:q.a*(1-u)*(q.ad?1:min(1,u*8)),e:q.ad})}
  // drifting motes: ash over the rooftops, straw dust in the corn, fireflies at home
  const n=bi===1?16:26,mo=bi===1?[.55,1,.35]:bi===2?[1.6,.55,.2]:bi===3?[1.5,.5,.18]:[.75,.62,.35];for(let i=0;i<n;i++){const W=g.vw+2,H=g.vh+2,vx=bi===1?.25*sin(t*.4+i):.5+hash(i)*.6,vy=bi===2||bi===3?.55+hash(i+9)*.6:bi===4?-.25:.12*sin(t*.6+i*2);const x=L-1+(((hash(i*3)*W+t*vx-cx*.12*(1+hash(i)))%W)+W)%W,y=cy-H/2+(((hash(i*5+2)*H+t*vy-cy*.12)%H)+H)%H,tw=bi===1?max(0,sin(t*1.3+i*1.9)):.6+.4*sin(t*3+i);g.at('fx_dot',x,y,(.05+hash(i+4)*.05)/32,{r:mo[0],g:mo[1],b:mo[2],a:tw*.7*(1-dk*.7),e:1});if(bi===1&&tw>.3)g.at('fx_glow',x,y,.4/128,{r:mo[0],g:mo[1],b:mo[2],a:tw*.3,e:1})}
  if(this.ringy){const r=this.ringy;r[2]+=dt;const u=r[2]/.9;if(u>1)this.ringy=null;else for(let k=0;k<3;k++){const v=u*9-k*.9;if(v<=0)continue;for(let i=0;i<72;i++){const a=i/72*PI*2;g.at('px',r[0]+cos(a)*v,r[1]+sin(a)*v,1/8,{sx:v*.095,sy:.05,rot:a+PI/2,r:.9,g:.7,b:.38,a:(1-u)*(.5-k*.14),e:1})}}}
 }
 floorNear(x,y){const L=this.L,i=cl(floor(x),0,L.W-1);for(let j=min(L.H-1,floor(y+3));j>=0;j--)if(L.S[i+j*L.W]===1)return j+1;return 0}
}
