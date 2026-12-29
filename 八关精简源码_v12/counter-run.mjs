import {Circuit} from './circuit.mjs'
import {Recording} from './recording.mjs'
import {wrap} from './sim.mjs'
import {inside} from './pounce.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
function chase(seed,lead,look,show=false){
 const g=new Circuit(3,false,false,seed),r=g.runners[0],t=new Recording(g)
 const key=(k,on)=>{if(r.keys.has(k)!==!!on)t.input(0,k,!!on,t.tick,r.flight)}
 const z=g.track.zones
 if(z[1].pick||z[2].pick)return
 let target,shot,frame
 while(g.mode==='run'&&t.tick<9700){
  const n=r.nav,i=n.i,p=r.p
  const q=z[i],lane=q.paths.reduce((a,b)=>b.len<a.len?b:a)
  const m=n.m*lane.len/q.paths[n.k].len
  const at=lane.point(m+look)
  if(n.d-g.c>lead&&m>lane.len-7&&!target)target=n.d
  const theta=target?Math.atan2(g.b.x-p.x,g.b.z-p.z):Math.atan2(at.x-p.x,at.z-p.z)
  const yaw=wrap(theta-p.yaw),pin=lane.pins.find(a=>a.m>=m-.5)
  if(!r.flight){
   key('KeyW',!target);key('KeyS',target&&r.speed>.3)
   key('KeyA',yaw>.052);key('KeyD',yaw<-.052);key('ShiftLeft',!target&&Math.abs(yaw)>.36)
   key('KeyC',!target&&(r.distance<6.6||pin?.op==='钻'&&pin.m-m<3.2))
   key('Space',!target&&r.grounded&&pin?.op==='跳'&&pin.m-m<3.08)
  }else{
   if(!r.flight.front)return
   if(!frame){assert.equal(r.speed,0);frame=t.tick}
   r.flight.shown=r.flight.offset
   const ok=r.flight.active&&inside(r.flight.offset)
   if(!shot&&ok)shot=t.tick
   key('Space',ok)
  }
  if(show&&t.tick>1000&&!(t.tick%150))console.log(t.tick,i,n.k,m.toFixed(),p.x.toFixed(),p.z.toFixed(),(n.d-g.c).toFixed(2),r.speed.toFixed(1),g.b.i,r.distance.toFixed(2),yaw.toFixed(2),r.grounded,r.low,r.launchBlock())
  t.step()
  if(i>15&&!r.flight)return
 }
 if(g.mode!=='win')return
 const rec=t.player();rec.advance(t.tick)
 assert.deepEqual(rec.sim.runners[0].p,r.p);assert.deepEqual(rec.sim.winners,[0])
 console.log('front capture with replay',seed,lead,look,frame,shot)
 const o={id:3,seed,pair:false,frame,shot,events:t.events,end:t.tick}
 fs.mkdirSync('验证/迎面拦截',{recursive:true})
 fs.writeFileSync('验证/迎面拦截/3-front.json',JSON.stringify(o))
 return o
}
assert(chase(42,10,3.5))
