import assert from 'node:assert/strict'
import {catchLine, keepOutcome, noteReef, resolveReef} from './fairness.mjs'
import {Pounce,inside,present} from './pounce.mjs'
import {landMiss} from './duo.mjs'

// Prior misses stay visible even after the losing attempt has landed.
for(const [result,shot,n,label] of [
 ['late',true,2,'慢一步'],['late',false,2,'未出手'],['miss',true,3,''],
 ['timeout',false,3,''],['blocked',false,2,'对手先抓到'],['escaped',false,2,'对手先抓到']
]){
 const r={misses:2,flight:{result,shot}}
 keepOutcome(r)
 const expected=(label?label+'，':'')+'失手 '+n+' 次'
 assert.equal(catchLine(r,false),expected)
 landMiss(r)
 assert.equal(r.misses,n)
 assert.equal(catchLine(r,false),expected)
}
assert.equal(catchLine({misses:2},true),'命中，失手 2 次')
console.log('PASS landing, previous misses, hit, late, idle, miss, timeout, blocked and escaped')

function contact(swap,speed,skip=false){
 const course={},a={course,p:{x:0,y:-4,z:0},speed:8},b={course,p:{x:.55,y:-4,z:.12},speed}
 const g={dual:true,time:1,runners:swap?[b,a]:[a,b]}
 const cue=(r,text)=>r.notice=text
 for(const r of g.runners)if(!skip||r!==b)noteReef(r,g,4,[{kind:'jaw',x:2,z:0}])
 resolveReef(g,cue)
 return [a,b]
}
const pair=contact(false,4)
assert.deepEqual(pair,contact(true,4))
assert.deepEqual(pair.map(r=>r.splitDir),[1,-1])
assert.equal(pair[0].tangle,1.65)
assert.equal(pair[1].tangle,pair[0].tangle)
assert(!contact(false,7).some(r=>r.tangle))
assert(!contact(true,4,true).some(r=>r.tangle))
console.log('PASS simultaneous jaw contact, depth tie, matched velocities, inactive partner')

for(const station of [1,3,5]){
 const f=new Pounce({x:0,z:0},{x:0,z:2},station)
 const sample=tick=>{f.age=tick/120;return present(f)}
 assert(!inside(sample(72)))
 assert(inside(sample(80)))
 assert(inside(sample(80)))
 assert(!inside(sample(81)))
 for(const gap of [9,12,24]){
  f.presented=null
  assert(!inside(sample(72)))
  assert(!inside(sample(72+gap)))
 }
}
console.log('PASS single compensated crossing and no stale hit after gaps of 75, 100, 200 ms')
