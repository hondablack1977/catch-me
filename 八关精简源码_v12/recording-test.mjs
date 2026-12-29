import assert from 'node:assert/strict'
import {Recording} from './recording.mjs'
import {Duo} from './duo.mjs'
import {Circuit} from './circuit.mjs'
import {controller} from './test-driver.mjs'
function summary(g){
 return [g.mode,g.winners,g.c,g.b,g.choices,g.time,g.crowd.count,(g.runners||[g]).map(r=>[r.p,r.speed,r.misses,r.flight?.locked,r.flight?.result])]
}
for(const two of [true,false])for(const side of [true,false]){
 const g=new Circuit(3,two,side,72)
 const t=new Recording(g),ctl=controller(g,t,3)
 for(let k=0;k<12000&&g.mode==='run';k++){
  if(k===45)t.input(0,null)
  g.runners.forEach(ctl.drive)
  t.step()
 }
 assert.equal(g.mode,'win')
 const result=summary(g)
 for(const rate of [1,4,16]){
  const p=t.player()
  while(p.tick<p.end)p.advance(rate)
  assert.deepEqual(summary(p.sim),result)
  assert.deepEqual(summary(g),result)
 }
}
const g=new Duo(7,()=>.75),t=new Recording(g)
for(const i of [0,1])t.input(i,'KeyW',true)
for(let n=0;n<1024;n++)t.step()
const p=t.player()
p.advance(p.begin)
assert.equal(p.end-p.tick,480)
p.advance(480)
assert.deepEqual(summary(g),summary(p.sim))
console.log('PASS last 480 ticks, inputs, pause clear, sides, solo, flying chairs and winners')
