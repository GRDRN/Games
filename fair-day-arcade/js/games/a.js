import {reg,clamp,sgn,hit,TAU,hyp,run} from '../core.js';
import {DIRS,same,rev,walk,ex,ey,bfs,near,stars} from '../kit.js';
// 1 ---------------------------------------------------------------- dot maze
const MZ=[
 [[1,0,10,0],[10,0,10,4],[1,4,13.5,4],[1,0,1,8],[5,4,5,24],[1,8,5,8],[12,4,12,8],[9,8,13.5,8],[9,8,9,20],[9,17,13.5,17],[-1,12,9,12],[1,20,12,20],[12,17,12,20],[1,20,1,28],[1,24,13.5,24],[12,24,12,28],[1,28,13.5,28]],
 [[1,0,13.5,0],[1,0,1,5],[6,0,6,8],[1,5,9,5],[12,0,12,5],[9,5,9,20],[9,5,13.5,5],[9,8,13.5,8],[3,8,9,8],[3,8,3,16],[-1,12,3,12],[3,16,13.5,16],[1,20,12,20],[12,16,12,24],[1,20,1,28],[5,20,5,28],[5,24,13.5,24],[1,28,13.5,28],[9,24,9,28]]];
reg('hungry-crucible',{name:'Hungry Crucible',card:'hungry-crucible',group:'Mazes',kind:'Dot maze',ctl:'stick',btn:[],goal:'Eat every ember',how:'Steer the iron pot through the maze and eat every ember. The four spirits hurt you, until you eat a big glowing coal: then you can eat them.',stars:[2000,7000,18000],mood:'odd',bpm:140,
 make(E){const W=28,HH=29,OX=0,OY=36;let maze,open,dots,left,me,gh,scare,chain,fruit,seg,tm,ate=0;const T=8;
  const setup=fresh=>{if(fresh){maze=MZ[(E.level-1)%2];open=new Set();dots=new Map();seg=[];for(const s of maze){for(const m of[0,1]){const q=m?[27-s[0],s[1],27-s[2],s[3]]:s;seg.push(q);const[a,b,c,d]=q,n=Math.round(Math.max(Math.abs(c-a),Math.abs(d-b)));for(let i=0;i<=n;i++){const x=Math.round(a+sgn(c-a)*i-(a%1?0:0)),y=b+sgn(d-b)*i;if(x>=-1&&x<=28)open.add(((x+W)%W)+','+y);}}}
    for(const k of open){const[x,y]=k.split(',').map(Number);if((y===12&&(x<4||x>23))||(x>8&&x<19&&y>8&&y<16&&!(x<10||x>17)))continue;dots.set(k,1);}for(const k of['1,2','26,2','1,22','26,22'])if(open.has(k))dots.set(k,2);dots.delete('13,24');dots.delete('14,24');left=dots.size;}
   me={x:14,y:24,d:null,f:0,face:[-1,0]};gh=['r','m','c','o'].map((c,i)=>({x:[13,14,12,15][i],y:8,d:[i%2?1:-1,0],f:0,c,out:i*150,mode:'',i}));scare=0;tm=0;fruit=null;};
  const ok=(x,y)=>open.has(((x+W)%W)+','+y);setup(true);
  const spd=()=>Math.min(.19,.135+E.level*.008);
  return{up(p){tm++;if(p.dir)me.want=p.dir;
    walk(me,spd()*(scare?1.08:1),e=>{e.x=(e.x+W)%W;const k=e.x+','+e.y,v=dots.get(k);if(v){dots.delete(k);left--;ate++;E.sfx(ate%2?'eat':'eat2');if(v===2){E.add(50);scare=Math.max(120,420-E.level*35);chain=0;E.sfx('power');for(const g of gh)if(g.mode!=='eyes'){g.mode='run';if(g.d)g.flip=1;}}else E.add(10);if(!left){E.win(()=>setup(true));return;}if(left===120||left===60)fruit={x:14,y:16+(maze===MZ[0]?1:0),t:540,s:['apple','plum','pear','bun'][(E.level-1)%4]};}
      if(me.want&&ok(e.x+me.want[0],e.y+me.want[1]))e.d=me.want;else if(!e.d||!ok(e.x+e.d[0],e.y+e.d[1]))e.d=null;if(e.d)e.face=e.d;},me.want&&ok(me.x,me.y)?me.want:null);
    if(E.st!=='play')return;
    if(fruit&&--fruit.t<=0)fruit=null;if(fruit&&hyp(ex(me)-fruit.x,ey(me)-fruit.y)<1){const v=100*Math.min(8,E.level*2);E.add(v,OX+fruit.x*8+4,OY+fruit.y*8);E.sfx('coin');fruit=null;}
    if(scare>0&&--scare===0)for(const g of gh)if(g.mode==='run')g.mode='';
    const wave=(tm%1620)<420; // now and then they all go home for a rest
    for(const g of gh){if(g.out>0){g.out--;continue;}const sp=g.mode==='eyes'?.3:g.mode==='run'?.07:spd()*(.86+Math.min(.12,E.level*.02))*((g.y===12&&(g.x<4||g.x>23))?.6:1);
     walk(g,sp,e=>{e.x=(e.x+W)%W;let tx,ty;const fx=me.face[0],fy=me.face[1];if(e.mode==='eyes'){tx=13;ty=8;if(e.x>=13&&e.x<=14&&e.y===8){e.mode='';}}else if(wave){[tx,ty]=[[26,-2],[1,-2],[26,30],[1,30]][e.i];}else if(e.i===0){tx=me.x;ty=me.y;}else if(e.i===1){tx=me.x+fx*4;ty=me.y+fy*4;}else if(e.i===2){tx=2*(me.x+fx*2)-gh[0].x;ty=2*(me.y+fy*2)-gh[0].y;}else if(hyp(e.x-me.x,e.y-me.y)>7){tx=me.x;ty=me.y;}else{tx=1;ty=30;}
       let o=DIRS.filter(d=>ok(e.x+d[0],e.y+d[1])&&!(e.d&&same(d,rev(e.d))));if(e.flip&&e.d){e.flip=0;const r=rev(e.d);if(ok(e.x+r[0],e.y+r[1])){e.d=r;return;}}if(!o.length)o=DIRS.filter(d=>ok(e.x+d[0],e.y+d[1]));
       if(e.mode==='run'||e.mode!=='eyes'&&E.rnd(1)<.05){e.d=E.pick(o);return;}let b=1e9;for(const d of o){const k=hyp(e.x+d[0]-tx,e.y+d[1]-ty);if(k<b){b=k;e.d=d;}}});
     if(hyp(ex(g)-ex(me),ey(g)-ey(me))<.95){if(g.mode==='run'){chain++;const v=100*2**chain;E.add(v,ex(g)*8+4,OY+ey(g)*8);g.mode='eyes';E.sfx('coin');E.freeze(18);}else if(g.mode===''){E.boom(ex(me)*8+4,OY+ey(me)*8+4,'royw',26);E.die(()=>setup(false));return;}}}
   },
   draw(g){const c=E.st==='clear'&&E.tm%20<10?'w':['p','b','g','r'][(E.level-1)%4],cx=x=>x*8+4,cy=y=>OY+y*8+4;g.lineCap='round';g.lineJoin='round';g.save();g.beginPath();g.rect(0,18,E.W,E.H);g.clip();for(const[w,k]of[[15,c],[13,'#05050c']]){g.strokeStyle=k==='#05050c'?k:{b:'#3c78ff',p:'#a050e6',g:'#3cc850',r:'#e8283c',w:'#fff'}[k];g.lineWidth=w;g.beginPath();for(const s of seg){g.moveTo(cx(s[0]),cy(s[1]));g.lineTo(cx(s[2]),cy(s[3]));}g.stroke();}g.restore();
    E.rect(96,OY+88,31,31,c);E.box(104,OY+87,16,3,'m');E.txt('REST',96,OY+100,'E');
    for(const[k,v]of dots){const[x,y]=k.split(',').map(Number);if(v===2){if(E.t%24<16)E.circ(cx(x),cy(y),4,'o'),E.circ(cx(x),cy(y),2,'y');}else E.box(cx(x)-1,cy(y)-1,2,2,'o');}
    if(fruit)E.spr(fruit.s,cx(fruit.x),cy(fruit.y));
    // the pot: a round of iron with a glowing mouth, three stub legs and a handle
    if(E.st!=='dead'){const x=ex(me)*8+4,y=cy(ey(me)),a=Math.atan2(me.face[1],me.face[0]),m=me.d?.12+.62*Math.abs(Math.sin(E.t*.28)):.4;E.circ(x,y,7,'o');g.fillStyle='#646e78';g.beginPath();g.moveTo(x,y);g.arc(x,y,7,a+m,a+TAU-m);g.closePath();g.fill();g.strokeStyle='#c8d2dc';g.lineWidth=1.4;g.beginPath();g.arc(x,y,6.4,a+m,a+TAU-m);g.stroke();if(m>.3){g.fillStyle='#000';g.beginPath();g.moveTo(x,y);g.arc(x,y,8,a-m*.62,a+m*.62);g.closePath();g.fill();}const s=me.face[0]<0?-1:1;E.box(x-1-Math.sin(a)*4*(me.face[1]?1:0)-(me.face[1]?0:0),y-4,2,2,'y');}
    for(const q of gh){const x=ex(q)*8+4,y=cy(ey(q))-1;if(q.mode==='eyes'){E.spr('eyes',x,y);continue;}if(q.mode==='run'){E.spr('scared',x,y,scare<100&&scare%16<8?{map:'cw Ce'}:{});continue;}E.spr(E.t%16<8?'wisp1':'wisp2',x,y,{map:{r:'',m:'rm RM',c:'rc RC',o:'ro RO'}[q.c]});}},
   bot(p){const mx=me.d?(me.x+me.d[0]+W)%W:me.x,my=me.y+(me.d?me.d[1]:0),kk=mx+','+my;if(me.rv>0)me.rv--;if(me.bk===kk&&me.bd&&E.t%24){p.x=me.bd[0];p.y=me.bd[1];return;}const far=new Map(),q=[];if(scare<60)for(const g of gh)if(g.mode===''&&g.out<60){const k=((g.x+W)%W)+','+g.y;far.set(k,0);q.push([g.x,g.y]);}for(let i=0;i<q.length;i++){const[x,y]=q[i],n=far.get(((x+W)%W)+','+y);for(const d of DIRS){const a=(x+d[0]+W)%W,b=y+d[1],k=a+','+b;if(ok(a,b)&&!far.has(k)){far.set(k,n+1);q.push([a,b]);}}}
     const f=(x,y)=>far.get(x+','+y)??99;let r=null;for(const m of[3,1.5,0]){r=bfs(mx,my,(x,y)=>dots.has(x+','+y),(x,y,d,n)=>ok(x,y)&&f(x,y)>n+m,W,HH,true);if(r)break;}if(!r){let b=-1;for(const d of DIRS)if(ok(mx+d[0],my+d[1])){const v=f((mx+d[0]+W)%W,my+d[1]);if(v>b){b=v;r={d};}}}if(r&&me.d&&same(r.d,rev(me.d))){if(me.rv>0)return;me.rv=50;}if(r){p.x=r.d[0];p.y=r.d[1];me.bk=kk;me.bd=r.d;}},
   hint(){const r=bfs(me.x,me.y,(x,y)=>dots.has(x+','+y),ok,W,HH,true);return r&&{x:r.x*8+4,y:OY+r.y*8+4,r:8,t:'Eat the embers that are left'};}};}});
// 2 ---------------------------------------------------------------- swooping formation
reg('brass-flock',{name:'Brass Flock',card:'brass-weathercock',group:'Shooters',kind:'Swooping formation',ctl:'stick',btn:['Fire'],goal:'Shoot down the flock',how:'Slide left and right and shoot the flock as it flies in and dives. If a horned bell drags your ship away, shoot the bell to get it back and fight with two.',stars:[8000,25000,60000],mood:'dark',bpm:150,
 make(E){let me,sh,fo,bm,t,wave,cap,twin,chall,hits;const st=stars(E,60,1);
  const slot=(i)=>{if(i<4)return{x:64+i*32,y:44,k:2};if(i<20){const j=i-4;return{x:44+(j%8)*19.5,y:64+Math.floor(j/8)*16,k:1};}const j=i-20;return{x:24+(j%10)*19.5,y:98+Math.floor(j/10)*16,k:0};};
  const lay=()=>{fo=[];sh=[];bm=[];t=0;cap=null;hits=0;chall=E.level%4===3;for(let i=0;i<40;i++){const s=slot(i),w=Math.floor(i/8);fo.push({...s,hx:s.x,hy:s.y,k:s.k,hp:s.k===2?2:1,st:'in',d:w*150+(i%8)*11,w,i,px:0,py:0,on:false});}};
  const ship=()=>{me={x:112,y:268,cd:0,inv:60};};lay();ship();
  const path=(w,u)=>{const m=w%2?-1:1,a=u*TAU;let x,y;if(w%3===0){x=112+m*(20+Math.sin(a*.9)*90*(1-u*.3));y=-10+u*230-Math.sin(u*Math.PI)*0+(u>.6?-(u-.6)*320:0);}else if(w%3===1){x=112-m*130+m*u*190+Math.sin(a*1.4)*34;y=220-u*150+Math.cos(a*1.4)*34;}else{x=112+m*Math.sin(a*1.2)*80;y=-10+u*170+Math.sin(a*2)*26;}return[x,y];};
  const drift=()=>Math.sin(E.t/60)*8,shoot=()=>{const n=twin?2:1;if(sh.length<2*n+(n>1?0:0)){for(let i=0;i<n;i++)sh.push({x:me.x+(twin?i*16-8:0),y:me.y-10});E.sfx('shoot');}};
  const lose=()=>{E.boom(me.x,me.y,'wryo',30);if(twin){twin=false;me.inv=90;E.sfx('boom');return;}E.die(()=>{ship();bm=[];for(const f of fo)if(f.st==='dive'||f.st==='beam'){f.st='home';}});};
  return{up(p){st.up();t++;me.x=clamp(me.x+p.x*1.9,10,214);if(me.inv>0)me.inv--;if(me.cd>0)me.cd--;if((p.ap||(p.a&&me.cd===0))&&E.st==='play'){shoot();me.cd=16;}
    for(const s of sh)s.y-=5;sh=sh.filter(s=>s.y>18&&!s.x0);let alive=0,ins=0;
    for(const f of fo){if(f.dead)continue;alive++;const tx=f.hx+drift(),ty=f.hy;
     if(f.st==='in'){ins++;const u=(t-f.d)/150;if(u<0)continue;f.on=true;const[x,y]=path(f.w,Math.min(1,u));f.px=f.x;f.x=x;f.y=y;if(chall){if(u>=1){f.st='away';}}else if(u>=1)f.st='home';if(!chall&&E.level>1&&E.rnd(1)<.0015*E.level)bm.push({x:f.x,y:f.y,vx:(me.x-f.x)*.006,vy:1.9});}
     else if(f.st==='away'){f.y+=3;f.x+=sgn(f.x-112)*1;if(f.y>300){f.dead=true;f.gone=true;}}
     else if(f.st==='home'){const dx=tx-f.x,dy=ty-f.y,d=hyp(dx,dy);if(d<2.6){f.x=tx;f.y=ty;f.st='sit';}else{f.x+=dx/d*2.5;f.y+=dy/d*2.5;}}
     else if(f.st==='sit'){f.x=tx;f.y=ty;}
     else if(f.st==='dive'){f.u++;f.x+=Math.sin(f.u/18+f.i)*2.1+sgn(me.x-f.x)*.55;f.y+=1.7+Math.min(1,E.level*.09);if(f.u%46===20&&f.y<200)bm.push({x:f.x,y:f.y+6,vx:clamp((me.x-f.x)*.008,-.7,.7),vy:2+Math.min(1,E.level*.08)});if(f.y>300){f.y=16;f.x=tx;f.st='home';}}
     else if(f.st==='beam'){f.u++;if(f.y<186){f.y+=1.6;f.x+=clamp(me.x-f.x,-.8,.8);}else{f.b=(f.b||0)+1;if(f.b===20)E.sfx('swoop');if(f.b>30&&f.b<170&&!cap&&!twin&&me.inv<=0&&Math.abs(me.x-f.x)<18){cap={f,x:me.x,y:me.y};E.boom(me.x,me.y,'cb',12);f.b=171;E.die(()=>{ship();bm=[];},{s:'bad'});return;}if(f.b>175){f.b=0;f.st='home';}}}
     if(f.on&&f.st!=='in'||f.on){for(const s of sh)if(!s.x0&&Math.abs(s.x-f.x)<9&&Math.abs(s.y-f.y)<8){s.x0=1;f.hp--;if(f.hp>0){f.map='yb Yp';E.sfx('hit');}else{f.dead=true;hits++;const v=[50,80,150][f.k]*(f.st==='sit'?1:2)*(chall?2:1);E.add(v,f.st==='sit'?null:f.x,f.y);E.boom(f.x,f.y,['bcw','yow','pyw'][f.k],16);E.sfx('boom');if(cap&&cap.f===f){twin=true;cap=null;E.sfx('extra');E.pops.push({x:me.x,y:me.y-14,s:'TWO SHIPS',t:80,c:'c'});}}break;}
      if(!f.dead&&me.inv<=0&&Math.abs(f.x-me.x)<(twin?18:11)&&Math.abs(f.y-me.y)<11){f.dead=true;E.boom(f.x,f.y);lose();return;}}}
    if(cap){if(cap.f.dead)cap=null;else{cap.x=cap.f.x;cap.y=cap.f.y-14;}}
    if(!ins&&!chall&&t%Math.max(34,100-E.level*8)===0){const s=fo.filter(f=>!f.dead&&f.st==='sit');if(s.length&&fo.filter(f=>f.st==='dive'||f.st==='beam').length<2+Math.min(5,E.level)){const f=E.pick(s);f.u=0;E.sfx('swoop');f.st=f.k===2&&!cap&&!twin&&E.rnd(1)<.6?'beam':'dive';}}
    for(const b of bm){b.x+=b.vx;b.y+=b.vy;if(me.inv<=0&&Math.abs(b.x-me.x)<(twin?14:6)&&Math.abs(b.y-me.y)<7){b.y=999;lose();return;}}bm=bm.filter(b=>b.y<290);
    if(!alive){if(chall)E.add(hits*100+(hits===40?5000:0));E.win(lay,chall?hits+' OF 40 HIT':'');}},
   draw(g){st.draw();for(const f of fo){if(f.dead||!f.on)continue;if(f.st==='beam'&&f.b>10&&f.b<170){for(let i=0;i<9;i++){const w=6+i*3.6;E.box(f.x-w/2,f.y+10+i*8,w,3,(i+(E.t>>2))%3?'c':'b');}}const n=E.t%24<12||f.st==='in'?1:2;E.spr(['heron','cock','horror'][f.k]+n,f.x,f.y,{map:f.map,r:f.st==='dive'?Math.sin(f.u/18+f.i)*.5+Math.PI*(f.k===2?0:1):0});}
    if(cap)E.spr('ship',cap.x,cap.y,{map:'wr'});for(const s of sh)E.box(s.x-1,s.y-4,2,7,'w'),E.box(s.x-1,s.y+1,2,3,'b');for(const b of bm)E.box(b.x-1,b.y-3,2,6,'r'),E.box(b.x-1,b.y-1,2,2,'y');
    if(E.st!=='dead'&&(me.inv%8<5)){if(twin){E.spr('ship',me.x-8,me.y);E.spr('ship',me.x+8,me.y);}else E.spr('ship',me.x,me.y);}if(chall&&t<120)E.txt('BONUS FLOCK',112,140,'c',1);},
   bot(p){let dx=0;for(const b of bm)if(b.y>200&&Math.abs(b.x-me.x)<14)dx=b.x>me.x?-1:1;for(const f of fo)if(!f.dead&&f.y>220&&Math.abs(f.x-me.x)<20)dx=f.x>me.x?-1:1;const l=fo.filter(f=>!f.dead&&f.on&&f.y<230);if(!dx&&l.length){const q=near(l,me.x,me.y);dx=clamp((q.x-me.x)/6,-1,1);}if(me.x<14&&dx<0||me.x>210&&dx>0)dx=-dx;p.x=dx;p.a=E.t%14<3;},
   hint(){const f=near(fo.filter(f=>!f.dead&&f.on),me.x,me.y);return f&&{x:f.x,y:f.y,t:'Line up below and fire'};}};}});
// 3 ---------------------------------------------------------------- marching rows
reg('the-dead-come-home',{name:'The Dead Come Home',card:'the-dead-come-home',group:'Shooters',kind:'Marching rows',ctl:'stick',btn:['Fire'],goal:'Stop them before the ground',how:'Shoot the marching rows before they reach the ground. Hide behind the four stone walls, which crumble. The ghostly coach is worth extra.',stars:[1500,5000,12000],mood:'none',
 make(E){let me,s,al,dir,bm,wall,coach,beat,n,ct;const SX=13;
  const lay=()=>{al=[];for(let r=0;r<5;r++)for(let c=0;c<11;c++)al.push({x:26+c*16,y:58+r*16+Math.min(5,E.level-1)*8,k:r===0?3:r<3?2:1,r,c});dir=1;bm=[];s=null;beat=0;n=0;coach=null;ct=600;wall=[];for(let i=0;i<4;i++)for(let y=0;y<16;y++)for(let x=0;x<22;x++){if(y<5&&(x<5-y||x>16+y))continue;if(y>10&&x>5+(13-y)&&x<16-(13-y)&&y>10)continue;wall.push([23+i*46+x+4,220+y]);}wall=new Set(wall.map(q=>q[0]+','+q[1]));};lay();me={x:40,cd:0};
  const bite=(x,y,r)=>{let h=false;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(a*a+b*b<=r*r+1&&wall.has((x+a|0)+','+(y+b|0))){if(E.rnd(1)<.85)wall.delete((x+a|0)+','+(y+b|0));h=true;}return h;};
  return{up(p){me.x=clamp(me.x+p.x*1.5,10,214);if((p.ap||p.a)&&!s){s={x:me.x,y:248};E.sfx('shoot');}
    if(s){s.y-=5;if(bite(s.x,s.y,2)||bite(s.x,s.y+3,1))s=null;else if(s.y<24){E.boom(s.x,s.y,'r',4,.6);s=null;}}
    if(s){for(const a of al)if(Math.abs(a.x-s.x)<8&&Math.abs(a.y-s.y)<6){a.dead=1;E.add([0,10,20,30][a.k]);E.boom(a.x,a.y,['','w','t','m'][a.k],12,1.2);E.sfx('hit');s=null;break;}al=al.filter(a=>!a.dead);}
    if(s&&coach&&Math.abs(coach.x-s.x)<9&&Math.abs(32-s.y)<6){const v=E.pick([50,100,150,300]);E.add(v,coach.x,34);E.boom(coach.x,32,'ryw',18);E.sfx('boom');coach=null;s=null;}
    if(!al.length){E.win(lay);return;}
    if(--ct<=0&&!coach&&al.length>7){const d=E.pick([1,-1]);coach={x:d>0?-8:232,d};ct=1500;}if(coach){coach.x+=coach.d*.8;if(E.t%14===0)E.sfx('tick');if(coach.x<-12||coach.x>236)coach=null;}
    if(++beat>=Math.max(2,Math.floor(al.length*.95+1-Math.min(12,E.level)*.4))){beat=0;n++;E.sfx('step'+(n%4+1));let ed=false;for(const a of al)if(a.x+dir*3>214||a.x+dir*3<10)ed=true;if(ed){dir=-dir;for(const a of al)a.y+=8;}else for(const a of al)a.x+=dir*3;for(const a of al){if(a.y>214)bite(a.x,a.y+4,6);if(a.y>246){E.lives=1;E.boom(me.x,255,'go',30);E.die(()=>{});return;}}}
    if(bm.length<Math.min(6,2+E.level*.5)&&E.rnd(1)<.018+E.level*.003){const c=E.pick(al).c,q=al.filter(a=>a.c===c).sort((a,b)=>b.y-a.y)[0];bm.push({x:q.x,y:q.y+6,k:E.ri(2)});}
    for(const b of bm){b.y+=1.25+E.level*.07;if(bite(b.x,b.y+3,2)){b.y=999;}else if(s&&Math.abs(b.x-s.x)<3&&Math.abs(b.y-s.y)<6){b.y=999;s=null;E.sfx('tick');}else if(b.y>248&&b.y<262&&Math.abs(b.x-me.x)<7){E.boom(me.x,255,'gyw',30);bm=[];s=null;E.die(()=>{me.x=40;});return;}}bm=bm.filter(b=>b.y<264);},
   draw(g){for(let i=0;i<4;i++)for(let k=0;k<3;k++)E.box(i*70+(k*23),24+k*3,1,1,'E');for(const q of wall){const i=q.indexOf(',');g.fillStyle=((+q.slice(0,i))+(+q.slice(i+1)))%7?'#8c96a0':'#5a646e';g.fillRect(+q.slice(0,i),+q.slice(i+1),1,1);}
    for(const a of al)E.spr('dead'+a.k+(n%2?'a':'b'),a.x,a.y,a.k===1&&E.level%2===0?{map:'wg'}:{});if(coach)E.spr('coach',coach.x,32,{fx:coach.d>0});if(s)E.box(s.x,s.y-3,1,6,'y'),E.box(s.x-1,s.y-3,3,2,'w');for(const b of bm){for(let i=0;i<6;i++)E.box(b.x+(b.k?((i+(E.t>>2))%2?1:-1):((i+(E.t>>2))%4<2?0:1)),b.y-3+i,1,1,b.k?'g':'w');}
    if(E.st!=='dead'){E.spr('manup',me.x,255,{map:'eG rG RN'});E.box(me.x-7,248,14,1,'n');E.box(me.x-7,248,1,3,'n');E.box(me.x+6,248,1,3,'n');E.box(me.x,243,1,6,'y');}E.box(0,266,224,2,'G');E.txt(al.length+' LEFT',112,274,'e',1);},
   bot(p){let d=0;for(const b of bm)if(b.y>170&&Math.abs(b.x-me.x)<9)d=b.x>=me.x?-1:1;if(!d&&al.length){const lo=al.reduce((a,b)=>b.y>a.y||b.y===a.y&&Math.abs(b.x-me.x)<Math.abs(a.x-me.x)?b:a);d=clamp((lo.x+dir*8-me.x)/5,-1,1);}p.x=d;p.a=true;},
   hint(){const a=near(al,me.x,255);return a&&{x:a.x,y:a.y,t:'Fire up at the rows'};}};}});
// 4 ---------------------------------------------------------------- drifting rocks, drawn in lines of light
reg('menhir-field',{name:'Menhir Field',card:'the-great-dolmen',group:'Shooters',kind:'Drifting rocks',W:320,H:240,ctl:'stick',btn:['Fire','Thrust'],goal:'Break every stone',how:'Turn left and right, push up (or Thrust) to drift forward, and break the stones into smaller and smaller pieces. Down jumps you somewhere else, at a risk.',stars:[3000,10000,25000],mood:'dark',bpm:110,
 make(E){let me,sh,rk,uf,us,ut,hy=0;const wrap=o=>{if(o.x<-8)o.x+=336;if(o.x>328)o.x-=336;if(o.y<10)o.y+=238;if(o.y>248)o.y-=238;};
  const rock=(x,y,k)=>{const a=E.rnd(TAU),v=(.35+E.rnd(.4))*[2.1,1.5,.9][k-1]*(1+E.level*.04),n=9+k,pts=[];for(let i=0;i<n;i++)pts.push([i/n*TAU,[6,12,23][k-1]*(.72+E.rnd(.36))]);return{x,y,k,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:[6,12,23][k-1],pts,a:0,s:(E.rnd(2)-1)*.02};};
  const lay=()=>{rk=[];for(let i=0;i<Math.min(9,3+E.level);i++){const a=E.rnd(TAU);rk.push(rock(160+Math.cos(a)*150,130+Math.sin(a)*100,3));}uf=null;us=[];ut=900;};const ship=()=>{me={x:160,y:130,vx:0,vy:0,a:-Math.PI/2,inv:120,cd:0};sh=[];};lay();ship();
  const brk=(r,pts)=>{r.dead=1;if(pts)E.add([100,50,20][r.k-1]);E.sfx(r.k===1?'hit':'boom');E.boom(r.x,r.y,'wle',8+r.k*4,1.3);if(r.k===3)E.shake(3);if(r.k>1)rk.push(rock(r.x,r.y,r.k-1),rock(r.x,r.y,r.k-1));};
  const kill=()=>{E.boom(me.x,me.y,'wcy',34,2);E.die(ship);};
  return{up(p){me.a+=p.x*.075;const th=p.u||p.b;if(th){me.vx+=Math.cos(me.a)*.055;me.vy+=Math.sin(me.a)*.055;if(E.t%6===0)E.sfx('thrust');}me.th=th;me.vx*=.992;me.vy*=.992;const v=hyp(me.vx,me.vy);if(v>3.2){me.vx*=3.2/v;me.vy*=3.2/v;}me.x+=me.vx;me.y+=me.vy;wrap(me);if(me.inv>0)me.inv--;if(me.cd>0)me.cd--;
    if(p.dp&&!hy){hy=180;me.x=E.rnd(300)+10;me.y=E.rnd(200)+25;me.vx=me.vy=0;E.sfx('zap');E.boom(me.x,me.y,'c',12);}if(hy)hy--;
    if((p.ap||p.a&&!me.cd)&&sh.length<5){me.cd=12;sh.push({x:me.x+Math.cos(me.a)*8,y:me.y+Math.sin(me.a)*8,vx:Math.cos(me.a)*4.2+me.vx*.4,vy:Math.sin(me.a)*4.2+me.vy*.4,t:52});E.sfx('shoot');}
    for(const s of sh){s.x+=s.vx;s.y+=s.vy;s.t--;wrap(s);}for(const s of us){s.x+=s.vx;s.y+=s.vy;s.t--;wrap(s);if(me.inv<=0&&hyp(s.x-me.x,s.y-me.y)<7){s.t=0;kill();return;}}
    for(const r of rk){r.x+=r.vx;r.y+=r.vy;r.a+=r.s;wrap(r);for(const s of sh)if(s.t>0&&!r.dead&&hyp(s.x-r.x,s.y-r.y)<r.r){s.t=0;brk(r,1);}if(!r.dead&&me.inv<=0&&hyp(r.x-me.x,r.y-me.y)<r.r+4){brk(r,1);kill();return;}}rk=rk.filter(r=>!r.dead);
    if(!uf&&--ut<=0){const l=E.rnd(1)<.5;uf={x:l?-6:326,y:40+E.rnd(160),d:l?1:-1,sm:E.pts>8000&&E.rnd(1)<.6};ut=700;}
    if(uf){uf.x+=uf.d*1.15;uf.y+=Math.sin(E.t/24)*.8;if(E.t%12===0)E.sfx('tick');if(E.t%(uf.sm?55:80)===0){const a=uf.sm?Math.atan2(me.y-uf.y,me.x-uf.x)+(E.rnd(.4)-.2):E.rnd(TAU);us.push({x:uf.x,y:uf.y,vx:Math.cos(a)*2.4,vy:Math.sin(a)*2.4,t:75});E.sfx('zap');}for(const s of sh)if(uf&&s.t>0&&hyp(s.x-uf.x,s.y-uf.y)<(uf.sm?7:11)){s.t=0;E.add(uf.sm?1000:200,uf.x,uf.y);E.boom(uf.x,uf.y,'mpw',20);E.sfx('boom');uf=null;}if(uf&&me.inv<=0&&hyp(uf.x-me.x,uf.y-me.y)<13){kill();return;}if(uf&&(uf.x<-12||uf.x>332))uf=null;}
    sh=sh.filter(s=>s.t>0);us=us.filter(s=>s.t>0);if(!rk.length&&!uf)E.win(()=>{lay();me.inv=120;});},
   draw(g){for(let i=0;i<40;i++)E.box((i*97)%320,20+(i*53)%218,1,1,'E');for(const r of rk){const q=r.pts.map(([a,d])=>[r.x+Math.cos(a+r.a)*d,r.y+Math.sin(a+r.a)*d]);E.poly(q,['c','l','w'][r.k-1],'#0c1018',1.3);if(r.k===3){E.line(q[1][0],q[1][1],r.x,r.y,'e');E.line(q[6][0],q[6][1],r.x,r.y,'e');}}
    if(E.st!=='dead'&&me.inv%10<6){const c=Math.cos(me.a),s=Math.sin(me.a),P=(a,b)=>[me.x+c*a-s*b,me.y+s*a+c*b];E.poly([P(9,0),P(-6,-5.5),P(-3.5,0),P(-6,5.5)],'y','#282000',1.4);if(me.th&&E.t%4<2)E.poly([P(-4,-2.5),P(-11,0),P(-4,2.5)],'o');}
    for(const s of sh)E.box(s.x-1,s.y-1,2,2,'w');for(const s of us)E.box(s.x-1,s.y-1,3,3,'m');if(uf){const k=uf.sm?.6:1,x=uf.x,y=uf.y;E.poly([[x-11*k,y+1],[x-4*k,y-4*k],[x-3*k,y-9*k],[x+3*k,y-9*k],[x+4*k,y-4*k],[x+11*k,y+1],[x+5*k,y+6*k],[x-5*k,y+6*k]],'m','#200818',1.3);E.line(x-11*k,y+1,x+11*k,y+1,'m');}},
   bot(p){const l=rk.concat(uf||[]);const q=near(l,me.x,me.y);if(!q)return;const d=hyp(q.x-me.x,q.y-me.y),a=Math.atan2(q.y+(q.vy||0)*d/4-me.y,q.x+(q.vx||0)*d/4-me.x);let da=((a-me.a+Math.PI*3)%TAU)-Math.PI;p.x=clamp(da*6,-1,1);p.a=Math.abs(da)<.25&&E.t%8<4;if(d<40&&Math.abs(da)>2.2)p.b=true;},
   hint(){const r=near(rk,me.x,me.y);return r&&{x:r.x,y:r.y,r:r.r+6,t:'Turn to face a stone, then fire'};}};}});
// 5 ---------------------------------------------------------------- climb to the giant
const FL=[[0,224,264,264],[0,206,238,226],[18,224,192,204],[0,206,170,158],[18,224,124,136],[0,206,102,90],[84,140,62,62]];
reg('bell-tower',{name:'Bell Tower',card:'menhir-giant',group:'Climb and jump',kind:'Climb to the giant',ctl:'stick',btn:['Jump'],goal:'Climb up to the bell',how:'Run along the beams, climb the ladders and jump the rolling barrels to reach the bell. Grab a hammer to smash barrels for a few seconds.',stars:[3000,9000,20000],mood:'odd',bpm:126,
 make(E){// four stages: beams, conveyor pies, lifts, pegs. Beams slope on stage one, flat on the others
  let fl,lad,me,ba,fi,ham,kind,pegs,lifts,bonus,thr,gx,t;
  const Y=(f,x)=>f[2]+(f[3]-f[2])*(x-f[0])/(f[1]-f[0]);
  const lay=()=>{kind=(E.level-1)%3;ba=[];fi=[];pegs=[];lifts=[];thr=60;bonus=5000;t=0;gx=36;
   if(kind===0){fl=FL.map(f=>[...f]);lad=[[184,0,1],[96,0,1,1],[36,1,2],[108,1,2],[184,2,3],[80,2,3,1],[36,3,4],[92,3,4],[184,4,5],[132,5,6]];ham=[{x:20,y:Y(fl[4],20)-20},{x:170,y:Y(fl[1],170)-18}];}
   else if(kind===1){fl=[[0,224,264,264],[0,224,226,226],[0,224,188,188],[0,224,150,150],[0,224,112,112],[84,140,62,62]];lad=[[20,0,1],[112,0,1],[204,0,1],[60,1,2],[164,1,2],[20,2,3],[112,2,3],[204,2,3],[60,3,4],[164,3,4],[132,4,5]];ham=[{x:112,y:206},{x:30,y:130}];for(let i=1;i<5;i++)for(const x of[40,184])pegs.push({x,f:i});gx=112;}
   else{fl=[[0,224,264,264],[0,60,226,226],[164,224,226,226],[0,50,186,186],[90,134,200,200],[174,224,180,180],[0,60,144,144],[90,224,132,132],[0,206,98,98],[84,140,62,62]];lad=[[20,0,1],[204,0,2],[14,1,3],[210,2,5],[30,3,6],[200,5,7],[110,4,7],[150,7,8],[44,6,8],[132,8,9]];ham=[{x:112,y:182}];}
   spawn();};
  const spawn=()=>{me={x:24,y:264,vy:0,air:false,face:1,cl:null,ham:0,w:0};ba=[];fi=[];thr=70;if(kind)for(let i=0;i<1+Math.min(4,E.level/2);i++){const f=1+E.ri(kind===1?4:3);fi.push(fire(f));}};
  const fire=f=>({x:(fl[f][0]+fl[f][1])/2+20,y:Y(fl[f],100),f,d:E.pick([1,-1]),t:0,l:null});
  const under=(x,y,m=5)=>{let b=null;for(const f of fl)if(x>=f[0]-2&&x<=f[1]+2){const q=Y(f,x);if(q>=y-m&&(b==null||q<b.y))b={y:q,f};}return b;};lay();
  const lx=l=>({t:Y(fl[l[2]],l[0]),b:Y(fl[l[1]],l[0])});
  const dead=()=>{E.boom(me.x,me.y-8,'rwo',16);E.die(spawn);};
  return{up(p){t++;if(t%100===0&&bonus>0){bonus-=100;if(bonus===0){dead();return;}}
    if(me.ham>0)me.ham--;
    if(me.cl){const q=lx(me.cl);me.y+=p.sy*.75;if(p.sy)me.w+=.12;if(me.y<=q.t){me.y=q.t;me.cl=null;}else if(me.y>=q.b){me.y=q.b;me.cl=null;}}
    else{const v=p.x*1.15;me.x=clamp(me.x+v,6,218);if(v)me.face=sgn(v),me.w+=.16;
     if(!me.air){const u=under(me.x,me.y,4);if(!u||u.y>me.y+4){me.air=true;me.vy=0;me.fy=me.y;}else me.y=u.y;
      if(p.ap&&!me.air&&!me.ham){me.air=true;me.vy=-2.55;me.fy=me.y;me.jumped=1;E.sfx('jump');}
      else if(p.sy&&!me.ham)for(const l of lad){if(l[3])continue;const q=lx(l);if(Math.abs(me.x-l[0])<6){if(p.sy<0&&me.y<=q.b+1&&me.y>q.b-3||p.sy>0&&Math.abs(me.y-q.t)<3){me.cl=l;me.x=l[0];me.y+=p.sy;break;}}}}
     else{me.vy+=.14;const y0=me.y;me.y+=me.vy;if(me.vy>0){const u=under(me.x,y0,1);if(u&&me.y>=u.y){me.y=u.y;me.air=false;me.jumped=0;if(me.y-me.fy>30){dead();return;}}}if(me.y>300){dead();return;}}}
    for(const h of ham)if(!h.got&&hit({x:me.x,y:me.y-10},h,11,14)){h.got=1;me.ham=520;E.sfx('power');}
    for(const q of pegs)if(!q.got&&Math.abs(q.x-me.x)<6&&Math.abs(Y(fl[q.f],q.x)-me.y)<4&&!me.air){q.got=1;E.add(200,q.x,me.y-16);E.sfx('coin');}
    // barrels
    if(kind===0&&--thr<=0){thr=Math.max(70,150-E.level*8+E.ri(40));ba.push({x:gx+22,y:Y(fl[5],gx+22)-6,f:5,d:1,vy:0,l:null,a:0});}
    if(kind===2&&--thr<=0){thr=Math.max(70,130-E.level*5);ba.push({x:60,y:90,f:8,d:1,vy:0,l:null,a:0});}
    for(const b of ba){const sp=1.15+Math.min(.8,E.level*.06);b.a++;if(b.l){b.y+=1;if(b.y>=b.ly-6){b.y=b.ly-6;b.d=b.x>112?-1:1;if(kind===0){const f=under(b.x,b.y+4).f;b.d=f[3]>f[2]?1:-1;}b.l=null;}}
      else if(b.fall){b.vy+=.16;b.y+=b.vy;b.x+=b.d*.5;const u=under(b.x,b.y-b.vy+5,0);if(u&&b.y+6>=u.y){b.y=u.y-6;b.vy=0;b.fall=0;b.d=kind===0?(u.f[3]>u.f[2]?1:u.f[3]===u.f[2]?-1:-1):-b.d;}}
      else{b.x+=b.d*sp;const u=under(b.x,b.y+3,3);if(!u||u.y>b.y+12)b.fall=1;else b.y=u.y-6;for(const l of lad){const q=lx(l);if(Math.abs(b.x-l[0])<sp/2+.05&&Math.abs(q.t-6-b.y)<3&&(me.y>b.y+6)&&E.rnd(1)<.28+E.level*.02){b.l=l;b.x=l[0];b.ly=q.b;break;}}}
      if(b.x<-10||b.x>234||b.y>290){b.gone=1;if(b.x<10&&kind===0&&fi.length<Math.min(4,E.level))fi.push({x:14,y:264,f:0,d:1,t:0,l:null});}
      const dx=Math.abs(b.x-me.x),dy=(me.y-6)-b.y;
      if(me.ham&&!me.cl&&dx<17&&Math.abs(dy)<13&&(me.ham%24<12||dx<10)){b.gone=1;E.add(300,b.x,b.y-6);E.boom(b.x,b.y,'nNo',14);E.sfx('boom');}
      else if(dx<8&&Math.abs(dy)<9){dead();return;}else if(me.air&&me.jumped&&!b.j&&dx<5&&dy<-8&&dy>-34){b.j=1;E.add(100,me.x,me.y-24);E.sfx('coin');}}ba=ba.filter(b=>!b.gone);
    for(const f of fi){f.t++;if(f.l){const q=lx(f.l);f.y+=f.ld*.5;if(f.y<=q.t||f.y>=q.b){f.y=f.ld<0?q.t:q.b;f.f=f.ld<0?f.l[2]:f.l[1];f.l=null;}}else{const F=fl[f.f];f.x+=f.d*(.45+E.level*.03);f.y=Y(F,f.x);if(f.x<F[0]+6)f.d=1;if(f.x>F[1]-6)f.d=-1;if(f.t%90===0&&E.rnd(1)<.5)f.d=sgn(me.x-f.x)||1;for(const l of lad){if(l[3]||l[2]===fl.length-1)continue;if(Math.abs(f.x-l[0])<.4&&E.rnd(1)<.4){if(l[1]===f.f){f.l=l;f.ld=-1;f.y-=1;f.x=l[0];break;}if(l[2]===f.f){f.l=l;f.ld=1;f.y+=1;f.x=l[0];break;}}}}
      if(hit({x:me.x,y:me.y},f,9,11)){if(me.ham&&!me.cl){f.gone=1;E.add(500,f.x,f.y-14);E.boom(f.x,f.y-6,'ory',16);E.sfx('boom');}else{dead();return;}}
      if(me.air&&me.jumped&&!f.j&&Math.abs(f.x-me.x)<4&&f.y-me.y>8&&f.y-me.y<34){f.j=60;E.add(100,me.x,me.y-24);E.sfx('coin');}if(f.j)f.j--;}fi=fi.filter(f=>!f.gone);
    if(me.y<=62.5&&!me.air){E.add(bonus,112,46);E.sfx('bell');E.win(lay);}},
   draw(g){const c=[['n','N'],['b','B'],['g','G']][kind];const G=kind===1?[112,104]:kind===2?[34,98]:[gx,102];
    for(const l of lad){const q=lx(l);for(const dx of[-5,4])E.box(l[0]+dx,q.t,1,q.b-q.t,'t');for(let y=q.t+3;y<q.b;y+=4)if(!l[3]||Math.abs(y-(q.t+q.b)/2)>7)E.box(l[0]-4,y,8,1,'t');if(l[3]){E.box(l[0]-6,(q.t+q.b)/2-6,12,12,'#000');}}
    for(const f of fl){for(let x=f[0];x<f[1];x+=2){const y=Y(f,x);E.box(x,y,2,1,c[0]);E.box(x,y+6,2,1,c[0]);if(x%8<2)E.box(x,y+1,2,5,c[1]);else if(x%8===4)E.box(x,y+2,2,3,c[1]);}}
    for(const q of pegs)if(!q.got)E.spr('bun',q.x,Y(fl[q.f],q.x)-4);for(const h of ham)if(!h.got)E.spr('hammer',h.x,h.y);
    E.spr('bell',112,46+(E.st==='clear'?Math.sin(E.t/2)*2:0));if(E.t%120<50)E.txt('RING ME',130,46,'y');
    const th=kind===0&&thr<16;E.spr(th||E.t%80<20?'giant2':'giant1',G[0],G[1]-(kind===1?8:14)-0);if(kind===0){for(const[a,b]of[[6,96],[6,85],[16,96]])E.spr('barrel1',a,b-5);}
    for(const b of ba)E.spr(b.l?'barrelF':'barrel1',b.x,b.y,b.l?{}:{r:b.a*.16*b.d});for(const f of fi){E.spr(E.t%12<6?'flame1':'flame2',f.x,f.y-4,{});E.box(f.x-3,f.y-4,2,2,'k');E.box(f.x+1,f.y-4,2,2,'k');}
    if(E.st==='dead'){E.spr('mandead',me.x,me.y-7);}else if(me.cl){E.spr('climb1',me.x,me.y-8,{fx:Math.floor(me.w)%2});}else{const n=me.air?'man3':Math.abs(E.p.x)>.2?['man1','man2','man3','man2'][Math.floor(me.w)%4]:'man2';E.spr(n,me.x,me.y-8,{fx:me.face<0});if(me.ham){const dn=me.ham%24<12;if(me.ham>90||me.ham%8<4)dn?E.spr('hammer',me.x+me.face*13,me.y-5,{r:me.face*1.57}):E.spr('hammer',me.x,me.y-20);}}
    E.txt('BONUS',182,24,'c');E.txt(String(bonus).padStart(4,'0'),186,34,bonus<1000&&E.t%20<10?'r':'w');},
   bot(p){const u=under(me.x,me.y,4),f=u?fl.indexOf(u.f):-1;for(const b of ba){const dx=b.x-me.x;if(!me.cl&&Math.abs(b.y+6-me.y)<9&&sgn(b.d)!==sgn(dx)&&Math.abs(dx)<24&&Math.abs(dx)>10&&!me.air&&!b.l){p.a=true;}}for(const b of fi){const dx=b.x-me.x;if(!me.cl&&Math.abs(b.y-me.y)<9&&Math.abs(dx)<18&&!me.air)p.a=true;}
     if(me.cl){p.y=-1;for(const b of ba)if(b.l===me.cl&&b.y<me.y)p.y=1;return;}if(me.air){p.x=me.face*.9;return;}const l=lad.filter(l=>!l[3]&&l[1]===f).sort((a,b)=>Math.abs(a[0]-me.x)-Math.abs(b[0]-me.x))[0];if(l){const dx=l[0]-me.x;if(Math.abs(dx)<2.5){const q=lx(l);if(!ba.some(b=>b.l===l||Math.abs(b.x-l[0])<26&&Math.abs(b.y-q.t)<14))p.y=-1;}else p.x=sgn(dx);}},
   hint(){const u=under(me.x,me.y,4),f=u?fl.indexOf(u.f):-1,l=lad.filter(l=>!l[3]&&l[1]===f).sort((a,b)=>Math.abs(a[0]-me.x)-Math.abs(b[0]-me.x))[0];return l?{x:l[0],y:Y(fl[l[1]],l[0])-14,t:'Climb this ladder'}:{x:112,y:46,t:'Reach the bell'};}};}});
