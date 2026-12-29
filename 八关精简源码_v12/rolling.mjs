import {nearby} from './world.mjs'
import {smooth} from './pounce.mjs'

// A race owns these proxies. The static spatial index includes a 4 m
// neighbour margin, wider than the maximum 2.2 m displacement plus pet.
export function seatState(seat,layout){
 const boxes=seat.source.map(original=>{
  const box={...original}
  layout.replacements.set(original,box)
  return box
 })
 return {boxes,dx:0,dz:0,hop:0,lift:0,progress:0,travel:0,pace:0,distance:0}
}
export function launch(e,p,speed,heading){
 const seat=e.profile.seat,m=e.roll
 if(speed<1.25)return
 // Resolve the approach along the contact normal. A desk stops a chair
 // rolling under it, but permits glancing blows along its edge.
 const x=e.x-p.x,z=e.z-p.z,length=Math.hypot(x,z)||1
 const normalX=x/length,normalZ=z/length
 const closing=speed*(Math.sin(heading)*normalX+Math.cos(heading)*normalZ)
 if(closing<.6)return
 m.hop=Math.min(3.55,.41*closing)
 if(m.travel)return
 const tx=normalX,tz=seat.s*normalZ>0?normalZ:0
 const along=Math.hypot(tx,tz)
 if(along<.22)return
 m.ux=tx/along;m.uz=tz/along
 m.pace=Math.min(4.7,closing*along*.61)
 m.distance=Math.min(2.2,m.pace*m.pace/8)
 m.duration=2*m.distance/m.pace
 m.progress=0
}
function allowed(e,dx,dz,p,layout){
 const {seat}=e.profile,m=e.roll
 for(let i=0;i<2;i++){
  const o=seat.source[i]
  const x=o.x+dx,z=o.z+dz
  for(const pet of Array.isArray(p)?p:[p])if(pet.y<o.y&&pet.y+.78>o.bottom&&Math.abs(x-pet.x)<o.w/2+.237&&Math.abs(z-pet.z)<o.l/2+.237)return false
  for(const other of nearby(x,z,layout)){
   if(m.boxes.includes(other)||other.bottom>=1.8)continue
   if(Math.abs(other.x-x)<(other.w+o.w)/2+.012&&Math.abs(other.z-z)<(other.l+o.l)/2+.012)return false
  }
 }
 return true
}
function translate(e,travel){
 const a=e.profile,m=e.roll
 m.travel=travel
 m.dx=m.ux*travel;m.dz=m.uz*travel
 e.x=a.x+m.dx;e.z=a.z+m.dz
 m.boxes.forEach((box,i)=>{
  const ref=a.seat.source[i]
  box.x=ref.x+m.dx;box.z=ref.z+m.dz
  box.left=ref.left+m.dx;box.right=ref.right+m.dx
  box.top=ref.top+m.dz;box.end=ref.end+m.dz
 })
}
export function rollStep(e,dt,p,layout){
 const m=e.roll
 if(m.hop||m.lift){
  m.hop-=18*dt
  m.lift=Math.max(0,m.lift+m.hop*dt)
  if(!m.lift)m.hop=0
  for(let i=0;i<m.boxes.length;i++){
   const q=m.boxes[i],src=e.profile.seat.source[i]
   q.y=src.y+m.lift;q.bottom=src.bottom+m.lift
  }
 }
 if(!m.distance)return
 // Coast, brake, then pull back in short alternating pushes. A pet can
 // occupy the vacated space. Pause the return until the path clears.
 const now=m.progress+dt
 const back=Math.max(0,now-1.24)
 const step=Math.min(4,back/.46)
 const amount=now<m.duration?1-(1-now/m.duration)**2:
  1-(Math.floor(step)+smooth(step%1))/4
 const target=m.distance*amount
 if(allowed(e,target*m.ux,target*m.uz,p,layout)){
  m.progress=now
  translate(e,target)
  if(step===4)m.distance=m.pace=0
 }else if(now<m.duration+.02){
  m.duration=0;m.distance=m.travel;m.pace=0
  m.progress=now
 }else if(!back)m.progress=now
}
