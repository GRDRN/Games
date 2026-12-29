// Last Skate: how Rollo hunts. He walks and runs on two hooves, always slower than you can run. He sees, hears, searches, and charges in straight lines that he can't turn out of.
import{clamp,lerp,rnd,hyp,follow,turn,opt,P}from'./core.js';
// run: his chase speed (yours is 4.5). sight: metres. mem: seconds he still knows where you are after losing sight. know: how close he must be, watching, to pull you straight out of a hiding place; from further off he only comes to look, and holding your breath saves you. again: rest between charges
export const LEVELS=[{sp:.88,run:3.0,sight:11,see:.55,hear:.7,rev:1.4,stun:6.5,check:.15,leash:14,again:10,mem:.4,know:1.6},{sp:1,run:3.5,sight:14,see:.9,hear:.95,rev:1.2,stun:5,check:.3,leash:10,again:7,mem:.6,know:2.2},{sp:1.12,run:4.0,sight:17,see:1.4,hear:1.25,rev:.95,stun:3.8,check:.55,leash:6,again:4,mem:1,know:5}];
const pick=a=>a[Math.random()*a.length|0],ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
// env: solid, nav, hides, spots(rooms he may stroll to), say(kind), crash(x,z,hit), caught(why), sound(name), lost()
export function makeHunt(A,env){const S=env.solid,N=env.nav;
  const H={st:'off',t:0,see:0,lastX:0,lastZ:0,lost:9,cool:0,power:false,song:false,knows:false,moved:0,quiet:0,stepsLeft:0,visible:false,dist:99,front:false,only:null,
    get lv(){return LEVELS[opt.level]||LEVELS[1];},
    go(s){H.st=s;H.t=0;},
    wake(x,z,yaw=0){A.x=x;A.z=z;A.yaw=yaw;A.path=null;A.sp=0;H.see=0;H.lost=9;H.cool=3;H.knows=false;H.quiet=0;H.ct=H.deaf=0;H.sus=null;A.glow=1;A.look=A.look3=null;H.go('stroll');},
    off(){H.st='off';A.sp=0;H.see=0;},
    path(x,z){A.path=N.path(A.x,A.z,x,z);A.goal=[x,z];return A.path.length>0;},
    // where to stroll: not on top of the player, not so far away that the night goes quiet
    next(){const L=H.lv.leash,near=H.quiet>25?.4:1,c=env.spots.filter(s=>!H.only||H.only(s[0],s[1])).map(s=>{const d=hyp(s[0]-P.x,s[1]-P.z),me=hyp(s[0]-A.x,s[1]-A.z);return[s,Math.abs(d-L*near)+(me<4?14:0)+rnd(9)];}).sort((a,b)=>a[1]-b[1]);const s=(c[Math.random()*Math.min(3,c.length)|0]||[env.spots[0]])[0];H.path(s[0],s[1]);},
    hear(x,z,r){if(['off','rev','charge','stun','alert','hunt','script','peek','back','skid'].includes(H.st))return;const d=hyp(x-A.x,z-A.z);if(d>r*H.lv.hear||(H.deaf>0&&d>3))return;if(H.st==='heed'&&H.t<.8)return;const e=Math.min(2.2,d*.14);H.heed(x+rnd(-e,e),z+rnd(-e,e));},
    heed(x,z,lure){H.path(x,z);H.isLure=!!lure;if(H.st!=='heed'){env.say('search');}H.go('heed');H.quiet=0;},
    lure(x,z){if(['off','rev','charge','stun','alert','script','back','skid'].includes(H.st)||(H.st==='hunt'&&H.lost<1.5)||(H.st==='peek'))return false;H.heed(x,z,true);return true;},
    canSee(){if(P.hide)return false;const dx=P.x-A.x,dz=P.z-A.z,d=hyp(dx,dz);if(d>H.lv.sight)return false;const a=Math.abs(ang(Math.atan2(dx,dz)-A.yaw-(A.nl||0)*.7));if(a>1.05&&d>1.7)return false;return S.sees(A.x,A.z,P.x,P.z,0,P.crouch>.5&&d>1.3);},
    clear(){return S.sees(A.x,A.z,P.x,P.z,.36,true);},
    enterHide(){H.knows=['hunt','alert','rev','charge'].includes(H.st)&&H.lost<.5&&H.dist<H.lv.know;H.sus=!H.knows&&H.lost<.5&&Math.random()<[0,.5,1][opt.level]?P.hide:null;},
    move(dt,k){const v=(k==='hunt'?H.lv.run*(1-.30*clamp(((H.ct+=dt)-5)/6)):{stroll:1.3,heed:1.75,search:1.5}[k]*H.lv.sp)*(H.song?.85:H.power?1.05:1);A.sp=lerp(A.sp,v,1-Math.exp(-3.2*dt));A.set('walk');
      const x=A.x,z=A.z,r=follow(A,dt,A.sp);
      if(hyp(A.x-x,A.z-z)<A.sp*dt*.2&&!r)H.stuck=(H.stuck||0)+dt;else H.stuck=0;if(H.stuck>1.2){H.stuck=0;const c=N.cell(A.x,A.z);if(c>=0){A.x=N.x0+(c%N.w+.5)*N.c;A.z=N.z0+((c/N.w|0)+.5)*N.c;}A.path=null;return true;}return r;},
    update(dt){H.t+=dt;H.cool-=dt;H.deaf-=dt;const dx=P.x-A.x,dz=P.z-A.z,d=H.dist=hyp(dx,dz);A.look=A.look3=null;if(H.st==='off'||H.st==='script'){H.visible=false;return;}
      const v=H.visible=H.canSee();H.lost=v?0:H.lost+dt;if(v){H.lastX=P.x;H.lastZ=P.z;H.lvx=P.vx;H.lvz=P.vz;}
      const calm=['stroll','pause','heed','search','peek','look'].includes(H.st);
      if(calm){let g=0;if(v){const u=clamp(1-d/H.lv.sight);g=(.22+2.6*u*u)*H.lv.see*(P.crouch>.5?.5:1)*(P.light?1.55:1)*(P.sp>3.4?1.35:P.sp<.3?.7:1)*(H.power?1.25:.9);if(d<1.8)g=6;}
        H.see=clamp(H.see+(v?g:-.28)*dt);if(v&&H.see>.3){A.look=[P.x,P.z];if(['stroll','pause','search'].includes(H.st)&&H.see<1){env.say('search');H.go('look');}}
        if(H.see>=1){env.say('charge',1);H.go('alert');H.quiet=0;return;}}
      A.mood=calm?(H.st==='stroll'||H.st==='pause')&&H.see<.3?'blue':'amber':'red';
      H.quiet=calm&&d>7?H.quiet+dt:0;
      switch(H.st){
        case'stroll':if(H.t>.1&&!A.path?.length)H.next();if(H.move(dt,'stroll')){H.go('pause');H.pt=rnd(1.2,3.2);}if(Math.random()<dt*.045)env.say('calm');break;
        case'pause':A.sp=lerp(A.sp,0,dt*6);A.set(H.t>.5?'search':'idle');if(H.t>H.pt){H.next();H.go('stroll');}break;
        case'look':A.sp=lerp(A.sp,0,dt*5);A.set('idle');turn(A,Math.atan2(H.lastX-A.x,H.lastZ-A.z),dt*2.4);if(H.see<.3||H.t>2.4){H.heed(H.lastX,H.lastZ);}break;
        case'heed':if(H.move(dt,'heed')){H.isLure?0:0;H.sx=A.x;H.sz=A.z;H.stepsLeft=H.isLure?1:2;H.go('search');A.path=null;H.pt=rnd(1.8,2.8);}break;
        case'alert':A.sp=0;A.set('search');A.pt=1.2;A.look=[P.x,P.z];turn(A,Math.atan2(dx,dz),dt*7);if(H.t>1){H.go('hunt');H.ct=0;H.cool=H.song?.3:Math.max(H.cool,2.2);env.chase?.();H.rp=0;H.cool=Math.max(H.cool,.2);}break;
        case'hunt':{ // a long chase overheats him, so he slows down
            if(H.lost<H.lv.mem&&!P.hide){H.rp=(H.rp||0)-dt;A.look=[P.x,P.z];
            if(d<.92&&S.sees(A.x,A.z,P.x,P.z,0,true)){env.caught('any');return;}
            if(v&&H.cool<=0&&d>(H.song?2.2:3.2)&&d<(H.song?15:9)&&H.clear()){H.go('rev');env.sound('rev');return;}
            if(v&&H.clear()){A.path=[[P.x,P.z]];}else if(H.rp<=0){H.rp=.3;H.path(P.x,P.z);}
            H.move(dt,'hunt');}
          else if(P.hide&&H.knows){const h=P.hide;if(!A.path?.length||H.t>9){H.path(h.o[0],h.o[2]);H.t=0;}if(H.move(dt,'hunt')||hyp(h.o[0]-A.x,h.o[2]-A.z)<.6){env.caught('hide');return;}}
          else{ // he lost you: he goes to where he last saw you, then looks around there
            if(!H.chasing){H.chasing=1;const h=H.sus;if(h)H.path(h.o[0],h.o[2]);else H.path(H.lastX+(H.lvx||0)*.5,H.lastZ+(H.lvz||0)*.5);}if(H.move(dt,'hunt')||H.lost>7){H.chasing=0;H.sx=H.lastX;H.sz=H.lastZ;H.stepsLeft=3;H.go('search');A.path=null;H.pt=1.6;if(H.sus){H.peekAt=H.lastHide=H.sus;H.sus=null;H.path(H.peekAt.o[0],H.peekAt.o[2]);if(!A.path.length)A.path=[[A.x,A.z]];}H.see=0;H.cool=Math.max(H.cool,3);H.deaf=[9,6,2][opt.level]??6;env.say('lost',1);env.lost?.();}}
          if(v)H.chasing=0;break;}
        case'rev':{A.sp=0;A.set('rev');A.look=[P.x,P.z];const lock=H.t>H.lv.rev-.27;if(!lock&&H.lost<.6){turn(A,Math.atan2(dx,dz),dt*13);H.aim=Math.atan2(P.x-A.x,P.z-A.z);}if(d<.85&&!P.hide){env.caught('any');return;}if(H.t>H.lv.rev){H.aim??=A.yaw;A.yaw=H.aim;H.run=0;H.go('charge');env.sound('charge');if(Math.random()<.6)env.say('charge',1);}break;}
        case'charge':{A.set('charge');A.sp=lerp(A.sp,(H.song?9.2:7.4)*Math.min(1.06,H.lv.sp),1-Math.exp(-6*dt));const n=Math.ceil(A.sp*dt/.12),s=A.sp*dt/n,sx=Math.sin(A.yaw),sz=Math.cos(A.yaw);A.yaw=H.aim;
            for(let i=0;i<n;i++){const q={x:A.x+sx*s,z:A.z+sz*s},x=q.x,z=q.z;S.push(q,.38);if(hyp(q.x-x,q.z-z)>.055&&((x-q.x)*sx+(z-q.z)*sz)>.03){const hit=env.crash(A.x+sx*.4,A.z+sz*.4,H.run);if(hit==='through')return;A.x-=sx*.15;A.z-=sz*.15;A.sp=0;H.cool=(H.song?1:H.lv.again)+H.lv.stun;H.go('stun');env.say('stun',1);return;}
              A.x=q.x;A.z=q.z;H.run+=s;if(!P.hide&&hyp(P.x-A.x,P.z-A.z)<.84){env.caught('charge');return;}}
            if(H.run>(H.song?20:10)){H.go('skid');H.cool=H.song?1.5:H.lv.again;env.sound('skid');}break;}
        case'skid':A.sp=lerp(A.sp,0,1-Math.exp(-4*dt));A.set('search');{const q={x:A.x+Math.sin(A.yaw)*A.sp*dt,z:A.z+Math.cos(A.yaw)*A.sp*dt};S.push(q,.38);A.x=q.x;A.z=q.z;}if(!P.hide&&d<.8){env.caught('charge');return;}if(H.t>1.1){H.go('hunt');H.rp=0;H.lost=Math.max(H.lost,.0);}break;
        case'stun':A.sp=0;A.set('stun');if(H.t>H.lv.stun){if(H.song&&A.z>18){H.go('back');H.path(H.bx=rnd(5.2,8.8),16.9);}else if(H.lost<2||H.song){H.go('hunt');H.lost=Math.min(H.lost,.8);H.rp=0;}else{H.sx=A.x;H.sz=A.z;H.stepsLeft=3;H.go('search');A.path=null;H.pt=1;}}break;
        // during the last song he goes back up the room for another run at you
        case'back':if(!P.hide&&d<.8){env.caught('any');return;}if(H.move(dt,'hunt')||H.t>7){H.go('hunt');H.rp=0;H.cool=.15;H.lost=Math.min(H.lost,.5);}break;
        case'search':{if(A.path?.length){if(H.move(dt,'search')){H.go('search');A.path=null;H.pt=rnd(1.1,2.1);if(H.peekAt){const h=H.peekAt;H.peekAt=null;if(hyp(h.o[0]-A.x,h.o[2]-A.z)<1){H.hide=h;A.low=h.k==='table';H.go('peek');env.say('hide',1);}}}}
          else{A.sp=lerp(A.sp,0,dt*6);A.set('search');if(H.t>H.pt){if(H.stepsLeft-->0){const near=env.hides.filter(h=>hyp(h.o[0]-H.sx,h.o[2]-H.sz)<8&&h!==H.lastHide);if(near.length&&Math.random()<H.lv.check){const h=H.peekAt=near.sort((a,b)=>hyp(a.o[0]-H.sx,a.o[2]-H.sz)-hyp(b.o[0]-H.sx,b.o[2]-H.sz))[Math.random()<.65?0:Math.random()*near.length|0];H.lastHide=h;H.path(h.o[0],h.o[2]);}else for(let i=0;i<8;i++){const a=rnd(6.28),r=rnd(2,5.5);if(H.path(H.sx+Math.cos(a)*r,H.sz+Math.sin(a)*r)&&A.path.length<5)break;}}
              else{H.lastHide=null;H.go('stroll');H.next();H.see=0;}}}break;}
        case'peek':{const h=H.hide,ex=h.o[0]-h.p[0],ez=h.o[2]-h.p[2],el=hyp(ex,ez),bk=A.low?.62:.55;A.sp=0;A.set('peek');A.x=lerp(A.x,h.o[0]+ex/el*bk,Math.min(1,dt*5));A.z=lerp(A.z,h.o[2]+ez/el*bk,Math.min(1,dt*5));turn(A,Math.atan2(h.p[0]-A.x,h.p[2]-A.z),dt*6);A.look=[h.p[0],h.p[2]];if(P.hide===h){A.look3=env.eye;H.peeking=H.t>.9&&H.t<3.6;if(H.peeking&&!P.held){H.gasp=(H.gasp||0)+dt;if(H.gasp>.55){H.gasp=0;env.caught('breath');return;}}}else H.peeking=false;if(H.t>4){H.peeking=false;H.gasp=0;env.say('empty',1);H.go('search');H.pt=.4;H.stepsLeft=Math.min(H.stepsLeft,1);A.path=null;}break;}
      }
      // while the last song plays he always knows roughly where his partner is
      if(H.song&&calm&&H.st!=='peek'){H.sg=(H.sg||0)-dt;if(H.sg<=0){H.sg=3.2;if(H.st!=='heed'||!v){if(!P.hide){H.path(P.x+rnd(-1.5,1.5),P.z+rnd(-1.5,1.5));H.st='heed';H.t=1;}}}}
      if(H.st!=='peek')H.peeking=false;}
  };return H;}
