import {staff} from './staff.mjs'
import {batch} from './people-mesh'
import {colleague} from './colleagues'
import {smooth} from './pounce.mjs'

// Give the action room within the chase shot. The runner keeps steering and
// moving in real time. Ease off before a new bend, never affect pounce aim.
export function frameImpact(g,cam,look){
 const e=g.crowd.last
 if(!e||g.flight||Math.hypot(g.p.x-e.x,g.p.z-e.z)>8)return 0
 const t=g.crowd.time-e.hit
 if(t>=1.08)return 0
 const hold=e.fall?.565:.394
 const blend=smooth(t/.155)*(1-smooth((t-hold)/.504))
 // Lag only along the chase axis. No lateral pan or sideways shove.
 const dx=look.x-cam.x,dz=look.z-cam.z
 const length=Math.hypot(dx,dz)||1
 const lag=blend*Math.min(e.fall?5.18:3.65,Math.max(0,((g.p.x-e.x)*dx+(g.p.z-e.z)*dz)/length)*.985)
 cam.x-=lag*dx/length;cam.z-=lag*dz/length
 const desk=!!e.roll
 cam.y+=(Math.max(cam.y,desk?1.69:2.74)-cam.y)*blend
 look.y+=(desk?.54:e.fall?-.18:.365)*blend
 look.x-=lag*.97*dx/length;look.z-=lag*.97*dz/length
 return blend
}

export function employees(scene){
 const cast=staff.map(colleague),office=batch(scene,cast.length)
 return (game,playing,cam)=>{
  office.start()
  const {crowd,p,b,flight}=game
  const dx=cam.position.x-p.x,dz=cam.position.z-p.z,len=Math.max(.001,Math.hypot(dx,dz))
  if(playing)for(const e of crowd.people){
   const x=e.x-p.x,z=e.z-p.z
   if(x*x+z*z>31**2)continue
   const behind=(dx*x+dz*z)/len
   if(crowd.time-e.hit>1.35&&behind>.03&&behind<len+1&&Math.abs(dz*x-dx*z)/len<.59)continue
   if(flight&&Math.hypot(e.x-b.x,e.z-b.z)<3.5)continue
   const actor=cast[e.profile.id-1]
   actor.pose(e,crowd.time)
   office.put(actor.root)
  }
  office.finish()
 }
}
