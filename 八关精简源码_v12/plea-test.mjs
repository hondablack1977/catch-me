import assert from 'node:assert/strict'
import {makePleas,pleas,pleaKey} from './pleas.mjs'
import {delivery} from './banter.mjs'
assert.equal(pleas.length,50)
const lines=pleas.flatMap(c=>[c.text,...c.neutral?[c.neutral]:[]])
assert.equal(new Set(lines).size,lines.length)
for(const s of lines){
 const rows=s.split('|')
 assert.equal(rows.length,2)
 assert(rows.every(r=>r.length>0&&r.length<=11),s)
 assert(Number.isFinite(delivery(rows.join('\n'))(1).mouth))
}
let seed=331
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)
function store(value=null){
 return {getItem(k){assert.equal(k,pleaKey);return value},setItem(k,v){assert.equal(k,pleaKey);value=v}}
}
for(let i=1;i<=8;i++){
 const seen=new Set()
 for(let j=0;j<1000;j++)seen.add(makePleas(rng,store())(i))
 assert.equal(seen.size,22)
 assert.equal(pleas.filter(c=>c.station===i).length,4)
 for(const c of pleas)if(c.station&&c.station!==i)assert(!seen.has(c.text.replace('|','\n')))
 console.log('station',i,'first draw variants',seen.size)
}
for(let fixed=0;fixed<=8;fixed++){
 const storage=store()
 let prev
 for(let lap=0;lap<20;lap++){
  const ids=new Set()
  for(let k=0;k<50;k++){
   const station=fixed||1+Math.floor(8*rng())
   const text=makePleas(rng,storage)(station)
   const list=JSON.parse(storage.getItem(pleaKey)),id=list.at(-1)
   assert.equal(list.length,k+1)
   assert(!ids.has(id))
   const card=pleas[id]
   assert.equal(text,(card.station&&card.station!==station?card.neutral:card.text).replace('|','\n'))
   assert.notEqual(id,prev)
   ids.add(id);prev=id
  }
  assert.equal(ids.size,50)
 }
}
for(const bad of ['[', '{}','[1,1]','[50]','[-1]','[false]','["3"]']){
 const st=store(bad);makePleas(rng,st)(3)
 assert.equal(JSON.parse(st.getItem(pleaKey)).length,1)
}
for(const storage of [null,{getItem:()=>null,setItem(){throw Error()}},{getItem(){throw Error()},setItem(){throw Error()}}]){
 const draw=makePleas(rng,storage)
 assert.equal(new Set(Array.from({length:50},()=>draw(3))).size,50)
}
console.log('PASS 8000 fresh draws, 9000 draws with reload, all stations, mixed runs, rollover, unavailable and damaged storage')
