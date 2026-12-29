import {Circuit} from './circuit.mjs'
import {spawn,basket,dynamics} from './playground.mjs'
import {line,departure} from './course.mjs'
import {point} from './path.mjs'
import {inside} from './pounce.mjs'
import {rides} from './tracks.mjs'
import assert from 'node:assert/strict'
const tick=(g,n=1)=>{while(n--)g.step(1/120)}
let cases=0
for(let id=1;id<=8;id++)for(const dual of [false,true])for(const swapped of [false,true])for(const kind of ['windup','hot','timeout','none','miss']){
 const g=new Circuit(id,dual,swapped,71)
 g.swapped=swapped
 g.visited=Array.from({length:8},(_,j)=>(id+j)%8+1)
 const finish=id===1?departure:g.finish
 const at=d=>id===1?point(d):id===2?line(d,0,g.path):{...g.track.locate(d),y:0}
 g.c=finish-.007;g.b=at(g.c)
 const [a,b]=g.runners
 for(const r of g.runners){
  r.p=at(g.c-1.4-r.slot*.7);r.b=g.b;r.heading=r.p.yaw;r.speed=8;r.grounded=true
  if(g.track)r.nav=g.track.project(r.p.x,r.p.z,19,0)
 }
 if(kind!=='none'){
  g.join(a);g.round.age=kind==='windup'?.2:.5;a.flight.age=g.round.age
 }
 tick(g)
 if(['hot','timeout','miss'].includes(kind)){
  assert.equal(g.mode,'run')
  assert(g.lock&&g.round&&a.flight.active,id+' locked active')
  if(b){g.join(b);assert(!b.flight)}
  if(kind==='hot'){
   let guard=90
   while(!inside(a.flight.offset)&&guard--)tick(g)
   assert(guard>0)
   g.input(0,'Space',true);tick(g,160);assert.equal(g.mode,'win');assert.deepEqual(g.winners,[0])
  }else{
   if(kind==='miss')g.input(0,'Space',true)
   tick(g,400);assert.equal(g.mode,'lost')
  }
 }else assert.equal(g.mode,'lost')
 assert(g.transferLog.length===0)
 const end=g.real;tick(g,10);assert.equal(g.real,end);cases++
}
console.log('PASS',cases,'末站八出口 × 单双人 × 换角 × 未瞄准、起手、压线命中、超时、错按，越线锁定、单次结算')
for(const swap of [true,false]){
 const g=new Circuit(3,true,false,13);g.swapped=swap
 const dog=g.runners[+swap],cat=g.runners[1-Number(swap)]
 basket(g,g.track,dog.p,cat)
 for(let i=0;i<97;i++)dynamics(g,g.track,1/120)
 assert(cat.hat>0&&!dog.hat)
 cat.keys.add('ShiftLeft');cat.drive(1/120)
 assert(cat.hat>g.time,'the hat must be visible before a return')
 g.time+=.9;cat.drive(1/120)
 assert(cat.hat>g.time,'holding drift must not return the basket')
 cat.keys.delete('ShiftLeft');cat.drive(1/120)
 cat.keys.add('ShiftLeft');cat.drive(1/120)
 assert(cat.hat===0)
 for(let i=0;i<98;i++)dynamics(g,g.track,1/120)
 assert(dog.hat>0)
}
console.log('PASS 蒸笼按人物而非席位落到草莓、反甩毛豆')
for(const id of [3,4,5,6,7,8]){
 const g=new Circuit(id,true,false,39),[r,o]=g.runners,t=g.track
 g.c=t.finish-.01;g.b={...t.locate(g.c),y:0};r.p={...t.locate(g.c-1),y:0}
 r.nav=t.project(r.p.x,r.p.z,19,0)
 tick(g,4)
 assert(r.transit?.id===id&&o.course===t);assert(g.hop)
 g.input(0,'KeyW',true);tick(g,120*26)
 assert(g.station===id%8+1&&o.course===t,'late runner')
 assert(r!==g.runners[0]||r.course!==t)
 o.p={...t.locate(t.finish-1),y:0};o.nav=t.project(o.p.x,o.p.z,19,0)
 tick(g,120*27);assert.equal(g.runners[1].zone,g.runners[0].zone)
}
console.log('PASS 03–08 先后出站、迟到者独立乘坐、回到同一场景')
