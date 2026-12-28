// The rules of a shift, with no drawing in it, so tests can play it in Node.
export const TUNE={dolls:9,marks:3,pressFall:1/210,pressRise:.42,red:.25,stop:.08,oz:3,dark:7,late:45,keepToLeave:2};
export function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const HAIR=['black','brown','blonde','red'],EYES=['blue','brown','gray','green'],DRESS=['red','cream','blue','green'],STYLE=['A','B','C'];
export const BROKEN=['crack1','crack2','crack3','finger','eye2','number','hair','eyes','dress','weight','mute','stuck'],AWAKE=['heart','breath','open','follow','voice'];
export const lb=o=>`${Math.floor(o/16)} lb ${o%16} oz`;
export function make(R,kind,flaw,not={}){
 const pick=(a,x)=>{let v;do v=a[Math.floor(R()*a.length)];while(v===x);return v},no=String(1000+Math.floor(R()*8999)),oz=30+Math.floor(R()*14);
 let hair=pick(HAIR,not.hair),dress=pick(DRESS,not.dress);
 const d={kind,flaw,no,hair,style:pick(STYLE,not.style),eyes:pick(EYES),dress,oz,ticket:{no,hair,dress,oz},turns:kind=='awake'&&R()<.6};d.ticket.eyes=d.eyes;
 if(flaw=='eye2')d.eye2=pick(EYES,d.eyes);if(flaw&&flaw.startsWith('crack'))d.crack=+flaw[5];if(flaw=='finger')d.finger=1;
 if(flaw=='number'){const i=Math.floor(R()*4),c=d.no.split('');c[i]=String((+c[i]+1+Math.floor(R()*8))%10);if(i==0&&c[0]=='0')c[0]='9';if(c.join('')==no)c[3]=String((+c[3]+1)%10);d.no=c.join('')}
 if(flaw=='hair')d.ticket.hair=pick(HAIR,hair);if(flaw=='eyes')d.ticket.eyes=pick(EYES,d.eyes);if(flaw=='dress')d.ticket.dress=pick(DRESS,dress);if(flaw=='weight')d.oz+=(R()<.5?-1:1)*(TUNE.oz+Math.floor(R()*5));
 return d}
export function shift(seed){
 const R=rng(seed),sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const bro=sh(BROKEN.filter(f=>f!='crack2'&&f!='crack1'&&f!='finger')),awk=sh([...AWAKE]);
 // the third doll is awake and carries the note about the desk; later one warns about the doll after it, and is right
 let mid=sh([['awake',awk[1],3],['awake',awk[2],1],['whole'],['broken',bro[0]]]);let k=mid.findIndex(q=>q[2]==3);mid.splice(k+1,0,['broken','crack2']);
 const plan=[['whole'],['broken',R()<.5?'crack1':'finger'],['awake',awk[0],2],...mid,['whole',null,4]],out=[];let last={};
 for(const[p,f,n]of plan){const d=make(R,p,f,last);if(n)d.note='n'+n;out.push(d);last=d}
 return out.slice(0,TUNE.dolls)}
export const RIGHT={whole:'pass',broken:'repair',awake:'burn'};
export class Shift{
 constructor(seed,easy){this.seed=seed;this.dolls=shift(seed);this.i=-1;this.marks=0;this.kept=0;this.burned=0;this.log=[];this.press=1;this.desk=false}
 get doll(){return this.dolls[this.i]}
 next(){this.i++;return this.doll}
 get last(){return this.i>=this.dolls.length}
 // returns true when the stamp was right
 stamp(v){const d=this.doll;let ok=v==RIGHT[d.kind];if(v=='keep'){ok=d.kind=='awake';if(ok)this.kept++}if(v=='burn'&&d.kind=='awake')this.burned++;if(!ok)this.marks++;this.log.push({no:d.ticket.no,kind:d.kind,flaw:d.flaw,v,ok});return ok}
 get fired(){return this.marks>=TUNE.marks}
 tick(dt){this.press=Math.max(0,this.press-dt*TUNE.pressFall)}
 pump(dt){this.press=Math.min(1,this.press+dt*TUNE.pressRise)}
 // what is in your own chest is what you did tonight
 get heart(){return this.kept>0&&this.kept>=this.burned}
 get canLeave(){return this.kept>=TUNE.keepToLeave}}
