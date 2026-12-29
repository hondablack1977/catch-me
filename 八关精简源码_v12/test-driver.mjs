import {profile} from './ocean.mjs'
import {wrap} from './sim.mjs'
import {length,point} from './path.mjs'
import {hurdles,chairJumps} from './world.mjs'
import {line} from './course.mjs'
import {rides} from './tracks.mjs'
import {inside} from './pounce.mjs'
export function controller(g,tape,win=0){
const {origin,dual:pair}=g
const tests=[{},{}],log=[]
function drive(r,i){
 const h=tests[i]
 const hold=(key,down)=>{if(!!down!==r.keys.has(key))tape.input(i,key,!!down,tape.tick,r.flight?.active?r.flight:null)}
 if(h.zone!==r.zone||h.id!==r.course?.id){
  Object.assign(h,{zone:r.zone,id:r.course?.id,d:0,last:0,stall:0})
  const a=[g.real.toFixed(1),i,r.zone,r.transit?.id||r.course?.id,g.station,r.misses,r.impacts];console.log(...a);log.push(a)
 }
 hold('KeyW',true)
 if(r.transit||r.ride){
  hold('KeyA',false);hold('KeyD',false);hold('ShiftLeft',false)
  const t=(r.ride||r.transit).t
  hold('Space',r.ride?t>3.4&&t<3.6||t>16.2&&t<16.4:rides[r.transit.id].events.some(([u,k])=>k==='跳'&&t>u-.4&&t<u-.1))
  hold('KeyC',false);return
 }
 if(r.flight){r.flight.shown=r.flight.offset;hold('Space',win===g.station&&r.flight.active&&inside(r.flight.offset)&&(!pair||i===1));return}
 const office=r.zone==='office',mall=r.zone==='mall'
 const sample=k=>office?point(k):mall?line(k,0,g.path):r.course.locate(k)
 const limit=office?length:mall?g.path.finish:r.course.finish
 let best=Infinity
 if(r.course)h.d=r.nav.d
 else{
  // A long flight can carry the driver around a hairpin. Reacquire
  // the nearest lane on landing before steering the next corner.
  const landed=h.misses!==undefined&&h.misses!==r.misses
  h.misses=r.misses
  const prev=h.d
  for(let j=Math.max(0,prev-.9);j<Math.min(limit+1,prev+(landed?16:5));j+=.16){
   const q=sample(j),gap=Math.hypot(q.x-r.p.x,q.z-r.p.z)
   if(gap<best){best=gap;h.d=Math.min(limit,j)}
  }
 }
 if(process.env.DEBUG_LAP&&h.d>1100&&g.station===3&&g.real>1700&&tape.tick%45===0)console.log(i,g.real.toFixed(2),h.d.toFixed(1),r.nav.k,r.nav.m.toFixed(1),r.p.x.toFixed(1),r.p.z.toFixed(1),r.p.yaw.toFixed(2),r.speed.toFixed(1),h.stall)
 if(h.d>h.last+1){h.stall=0;h.last=h.d}else h.stall++
 if(h.stall>1200)throw Error(JSON.stringify({h,p:r.p,nav:r.nav,goal:sample(h.d+3),c:g.c,mode:g.mode,station:g.station,real:g.real}))
 const target=sample(h.d+(office?h.d>680?3.5:3.15:mall?best>1.75?1.35:2.95:3.45))
 if(r.course){
  const {i,k,m}=r.nav,q=r.course.zones[i],lane=q.paths[k]
  if(k!==q.pick&&m>11&&m+4<lane.len)Object.assign(target,lane.point(m+3.25))
 }
 // On the far side of a mall island, reversing straight back and aiming
 // at the same blocked point repeats the collision. Rejoin before the bend.
 if(mall&&h.stall>500&&best>2)Object.assign(target,sample(h.d-3))
 const turn=wrap(Math.atan2(target.x-r.p.x,target.z-r.p.z)-r.p.yaw)
 const reverse=h.stall%400>275&&h.d<limit-4
 hold('KeyS',reverse);hold('KeyA',!reverse&&turn>.055);hold('KeyD',!reverse&&turn<-.055)
 hold('ShiftLeft',Math.abs(turn)>.42&&!reverse)
 if(r.course){
  const n=r.nav,q=r.course.zones[n.i],a=q.paths[n.k].pins.find(x=>x.m>n.m-.4)
  const targetDepth=q.wet?(g.track===r.course&&g.b.i===n.i&&g.b.k===n.k&&Math.abs(n.d-g.c)<7?6-g.b.y:profile(n.i,n.k,(n.m+1.35)/q.paths[n.k].len)):0
  hold('KeyC',q.wet?r.depth<targetDepth-.13:a&&a.m-n.m<3&&'压钻'.includes(a.op))
  hold('Space',q.wet?r.depth>targetDepth+.13:a&&a.m-n.m<2.8&&a.op==='跳'&&r.grounded)
 }else{
  const hazard=office&&g.spills?.find(q=>!q.passed.has(r)&&Math.hypot(q.x-r.p.x,q.z-r.p.z)<3.2)
  const pin=mall&&g.path.pins.find(q=>q.d+q.depth>h.d-.55)
  hold('KeyC',pin?.char==='钻'&&pin.d-pin.depth-h.d<3.7||hazard&&hazard.kind!=='coffee')
  hold('Space',r.grounded&&(pin?.char==='跳'&&pin.d-pin.depth-h.d<3.45||office&&(hazard?.kind==='coffee'||[...hurdles,...chairJumps].some(([x,z])=>Math.hypot(r.p.x-x,r.p.z-z)<3.5&&(x-r.p.x)*Math.sin(r.p.yaw)+(z-r.p.z)*Math.cos(r.p.yaw)>0))))
 }
}
return {drive,log}
}
