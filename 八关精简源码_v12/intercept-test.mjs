import assert from 'node:assert/strict'
import {Circuit} from './circuit.mjs'
import {inside} from './pounce.mjs'
import {point} from './path.mjs'
import {line} from './course.mjs'
import {terrain} from './tracks.mjs'
import {wrap} from './sim.mjs'
import {Recording} from './recording.mjs'
import fs from 'node:fs'
const dt=1/120
function setup(id,dual,swap,slot,speed=0){
 const g=new Circuit(id,dual,false,72)
 g.swapped=swap
 const at=d=>id===1?point(d):id===2?line(d,0,g.path):g.track.locate(d)
 g.c=2;g.b=at(g.c)
 if(g.track)g.b.y=terrain(g.track,g.b)
 for(const [j,r] of g.runners.entries()){
  let p=at(g.c+2.57)
  if(dual){p.x+=Math.cos(p.yaw)*(j?-.48:.48);p.z-=Math.sin(p.yaw)*(j?-.48:.48)}
  p.yaw+=Math.PI
  if(g.track){p.y=terrain(g.track,p);r.floor=p.y;r.nav=g.track.project(p.x,p.z,0)}
  Object.assign(r,{b:g.b,p,heading:p.yaw,speed,grounded:true})
  if(speed)g.input(j,'KeyW',true)
 }
 const r=g.runners[slot]
 return {g,r}
}
for(let id=1;id<=8;id++){
 for(const dual of [false,true])for(const swap of [false,true])for(const slot of dual?[0,1]:[0]){
  const {g,r}=setup(id,dual,swap,slot,swap?9:0)
  g.step(dt)
  assert(g.round&&g.runners.every(x=>x.flight?.front),'no intercept '+JSON.stringify([id,dual,swap,r.p,g.b,r.launchBlock(),r.grounded]))
  const c=g.c
  for(let i=0;i<400&&!inside(g.round.offset);i++){
   assert(g.round&&g.runners.every(x=>x.flight&&!x.flight.result))
   g.step(dt)
  }
  assert(g.c>=c&&g.c-c<.65&&r.distance>.8&&r.distance<1.05)
  assert(r.flight.active&&inside(r.flight.offset))
  g.input(slot,'Space',true)
  for(let j=0;j<135;j++)g.step(dt)
  assert.equal(g.mode,'win');assert.deepEqual(g.winners,[slot])
 }
 const {g,r}=setup(id,false,false,0)
 const yaw=r.p.yaw
 assert(r.intercept)
 for(const [k,v] of [['cool',1],['low',true],['grounded',false],['taunt',1]]){
  const was=r[k];r[k]=v;assert(!r.intercept);r[k]=was
 }
 r.p.yaw+=Math.PI;assert(!r.intercept);r.p.yaw=yaw
 r.p.y+=1.2;assert(!r.intercept);r.p.y-=1.2
 r.b.yaw+=Math.PI;assert(!r.intercept);r.b.yaw-=Math.PI
 const x=r.p.x,z=r.p.z
 r.p.x+=1.5*Math.cos(yaw);r.p.z-=1.5*Math.sin(yaw);assert(!r.intercept);r.p.x=x;r.p.z=z
 if(id===2){r.p.deck=1;assert(!r.intercept);r.p.deck=2}
 if(id>1){const f=r.lineClear;r.lineClear=()=>false;assert(!r.intercept);r.lineClear=f}
 g.breakaway=true;g.step(dt);assert(!g.round)
 console.log('PASS',id,'head on, stationary, running, both slots and swapped, miss recovery, height, facing and lateral limits')
}
for(const miss of [true,false]){
 const {g,r}=setup(3,true,false,1)
 g.step(dt)
 for(let i=0;i<46;i++)g.step(dt)
 if(miss)g.input(1,'Space',true)
 for(let i=0;i<340&&!g.breakaway;i++)g.step(dt)
 assert(g.breakaway&&!g.round&&r.flight.result===(miss?'miss':'timeout'))
 const c=g.c
 for(let i=0;i<90;i++)g.step(dt)
 assert(g.c>c+8&&!g.round)
}
console.log('PASS wrong press and timeout release both players')
await import('./counter-run.mjs')
// A clear view, then the same approach with a person between them.
{
 const {g,r}=setup(1,false,false,0)
 const e=g.crowd.people[0]
 e.x=(r.p.x+g.b.x)/2;e.z=(r.p.z+g.b.z)/2
 assert(!r.intercept)
 r.p={x:19,z:15,y:0,yaw:0};r.b={x:19,z:17,y:0,yaw:Math.PI}
 assert(!r.intercept)
}
{
 const {g,r}=setup(6,false,false,0)
 const q=g.track.zones.find(q=>q.wet),p=q.route.point(12)
 const b={...p,i:q.i,k:q.pick,y:-4,pitch:0}
 r.p={...b,x:b.x+1.6*Math.sin(b.yaw),z:b.z+1.6*Math.cos(b.yaw),yaw:b.yaw+Math.PI}
 r.nav=g.track.project(r.p.x,r.p.z,q.i,0)
 r.pitch=0;r.b=b
 assert(r.intercept)
 b.y+=.7;assert(!r.intercept)
 b.y-=.7;b.roll=1;assert(!r.intercept)
 b.roll=0;r.diveFatigue=r.time
 const {aimSea}=await import('./ocean.mjs')
 assert(!aimSea(r,dt));r.diveFatigue=-40;assert(aimSea(r,dt))
}
console.log('PASS people, wall, dive level, roll and fatigue')
