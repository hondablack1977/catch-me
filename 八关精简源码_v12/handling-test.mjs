import assert from 'node:assert/strict'
import {Journey,first} from './journey.mjs'
import {corgi,cat,bird} from './handling.mjs'
import {launchImpulse} from './impulse.mjs'
import {Recording} from './recording.mjs'
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b])
for(const side of [false,true])for(const swapped of [false,true])for(const start of [0,first+1]){
 const g=new Journey(start,true,side,()=>.75)
 g.swapped=swapped
 const t=new Recording(g)
 for(const [i,r] of g.runners.entries()){
  assert.equal(r.handling,!!i===swapped?corgi:cat)
  t.input(i,'KeyW',true,0)
 }
 for(let i=0;i<60;i++)t.step()
 const [a,b]=swapped?[...g.runners].reverse():g.runners
 assert(b.speed>a.speed)
 const replay=t.player()
 replay.advance(t.tick)
 for(let i=0;i<2;i++){
  assert.equal(replay.sim.runners[i].handling,g.runners[i].handling)
  assert.deepEqual(replay.sim.runners[i].p,g.runners[i].p)
 }
}
function measure(swapped){
 const g=new Journey(first+1,false,false,()=>.75)
 g.swapped=swapped
 const r=g.runners[0],h=r.handling
 const run=n=>{for(let j=0;j<n;j++)r.drive(1/120)}
 // Use the open first straight. Drive calls only the actual floor solver.
 r.press('KeyW');run(100);near(r.speed,h.top)
 const top=r.speed
 r.press('KeyA');run(30)
 const corner=r.speed,yaw=Math.abs(r.p.yaw)
 r.press('ShiftLeft');run(45)
 r.release('ShiftLeft');r.release('KeyA');run(40)
 const boost=r.speed
 r.press('Space')
 const jump=r.vy
 const power=launchImpulse(8*h.strike).speed
 console.log(h.id,{top,corner,yaw,boost,jump,power})
 return {top,corner,yaw,boost,jump,power}
}
const dog=measure(false),kitten=measure(true)
assert(dog.top>kitten.top&&kitten.top>bird.top)
assert(dog.boost>kitten.boost&&kitten.boost>bird.burst)
assert(dog.yaw<kitten.yaw&&dog.corner<kitten.corner)
assert(dog.jump<kitten.jump&&dog.power>kitten.power)
assert(bird.corner/bird.top<cat.corner/cat.top&&cat.corner/cat.top<corgi.corner/corgi.top)
assert(cat.recover<corgi.recover)
console.log('PASS swapped roles, exchanged sides, solo, dual, office, mall, replay and performance order')
