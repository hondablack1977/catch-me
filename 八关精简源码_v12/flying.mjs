import {launchImpulse,bounce} from './impulse.mjs'
import {nearby,seats,touches} from './world.mjs'
import {occupied} from './staff.mjs'
import {seatState} from './rolling.mjs'
const {abs,sin,cos,hypot,min,max,floor}=Math

function arm(layout,id,x,z,power,side,owners){
 const seat=seats[id]
 if(occupied.has(seat)||power<1.15)return false
 let m=layout.loose.get(id)
 if(!m){
  m={...seatState(seat,layout),seat,id,x:seat.x,z:seat.z,y:0,angle:0,tilt:0}
  for(const o of m.boxes)o.loose=true
  layout.loose.set(id,m)
  index(layout,m)
 }
 if(m.cool>0||m.y>.1)return false
 const {speed,rise,spin}=launchImpulse(power)
 m.vx=x*speed;m.vz=z*speed
 m.vy=rise
 m.side=side;m.spin=side*spin
 m.cool=.28
 Object.assign(m,{serve:false,owners,done:new Set(),near:new Set(),rebound:false})
 layout.active.add(m)
 return true
}
function index(layout,m){
 const cx=floor(m.x/4),cz=floor(m.z/4)
 if(cx===m.cx&&cz===m.cz)return
 m.cx=cx;m.cz=cz
 layout.cache.clear()
}
// Called on the intended step before the static wall solver can stop the pet.
export function strikeChair(layout,p,height,heading,speed,dt,strength=1){
 if(speed<1.15)return false
 const dx=sin(heading),dz=cos(heading)
 const q={x:p.x+dx*speed*dt,z:p.z+dz*speed*dt}
 for(const o of nearby(q.x,q.z,layout)){
  if(!o.chair||p.y>=o.y-.001||p.y+height<=o.bottom||!touches(q,o))continue
  const id=o.seatId,m=layout.loose.get(id)||seats[id]
  const x=m.x-p.x,z=m.z-p.z
  if(x*dx+z*dz<.06)continue
  const cross=x*dz-z*dx
  const side=abs(cross)<.04?(seats[id].spin>0?1:-1):Math.sign(cross)
  const deflect=side*(.35+min(.7,abs(cross)*1.4))
  const yaw=heading+deflect
  const power=speed*strength*(1-.42*abs(cross))
  if(layout.strikes){
   if(occupied.has(seats[id])||m.cool>0||m.y>.1||power<1.15)continue
   const v=layout.strikes.get(id)||{x:0,z:0,torque:0,owners:new Set()}
   v.owners.add(p)
   v.x+=power*sin(yaw);v.z+=power*cos(yaw);v.torque+=side*power
   layout.strikes.set(id,v)
   return true
  }
  if(arm(layout,id,sin(yaw),cos(yaw),power,side))return true
 }
 return false
}
// Test the full rotated cushion and the offset back, including the landing
// footprint. The chair cannot drop inside another chair or a partition.
function obstruction(m,x,z,angle,crowd,b){
 const near=nearby(x,z,crowd.layout)
 const a=m.seat.spin+angle,c=cos(a),s=sin(a)
 for(let i=0;i<2;i++){
  const r=i?.265*m.seat.s:0
  const px=x+r*s,pz=z+r*c
  const w=(abs(c)*(i?.67:.65)+abs(s)*(i?.125:.607))*.5
  const l=(abs(s)*(i?.67:.65)+abs(c)*(i?.125:.607))*.5
  for(const other of near){
   if(other.seatId===m.id||other.bottom>=1.001+m.y||other.y<=0)continue
   if(abs(other.x-px)<other.w/2+w&&abs(other.z-pz)<other.l/2+l)return other
  }
 }
 for(const e of crowd.people)if(hypot(x-e.x,z-e.z)<.79)return e
 if(hypot(x-b.x,z-b.z)<.86)return b
}
// Recompute both the cushion and the back from the same pivot used to
// draw the chair. Loose objects on the seat inherit the same rotation.
function sync(m){
 const a=m.seat.spin+m.angle,c=cos(a),s=sin(a)
 for(let i=0;i<2;i++){
  const o=m.boxes[i],src=m.seat.source[i],r=i?.265*m.seat.s:0
  o.x=m.x+r*s;o.z=m.z+r*c
  o.w=abs(c)*(i?.67:.65)+abs(s)*(i?.125:.607)
  o.l=abs(s)*(i?.67:.65)+abs(c)*(i?.125:.607)
  o.left=o.x-o.w/2;o.right=o.x+o.w/2
  o.top=o.z-o.l/2;o.end=o.z+o.l/2
  o.bottom=src.bottom+m.y;o.y=src.y+m.y
 }
}
export function flyStep(crowd,dt,b){
 const {layout}=crowd
 if(!layout.active.size)return
 layout.revision++
 for(const m of layout.active){
  m.cool=max(0,m.cool-dt)
  const speed=hypot(m.vx,m.vz)
  for(const axis of ['x','z']){
   const v=axis==='x'?'vx':'vz',next=m[axis]+dt*m[v]
   const hit=obstruction(m,axis==='x'?next:m.x,axis==='z'?next:m.z,m.angle,crowd,b)
   if(!hit){m[axis]=next;continue}
   if(hit.profile&&speed>3&&m.y<1.65){
    hit.flyingHit={speed,heading:Math.atan2(m.vx,m.vz),dx:m.x-hit.x,dz:m.z-hit.z}
   }
   if(hit.chair&&speed>3){
    const target=layout.loose.get(hit.seatId)||seats[hit.seatId]
    const dx=target.x-m.x,dz=target.z-m.z,d=hypot(dx,dz)||1
    const force=(m.vx*dx+m.vz*dz)/d
    if(arm(layout,hit.seatId,dx/d,dz/d,force*.72,-Math.sign(m.spin),m.owners))m.cool=.28
   }
   m[v]*=-.29;m.rebound=true
  }
  const drag=bounce(m,dt)
  m.vx*=drag;m.vz*=drag
  const angle=m.angle+dt*m.spin
  if(!obstruction(m,m.x,m.z,angle,crowd,b))m.angle=angle
  else m.spin*=-.43
  m.spin*=drag
  m.tilt=min(.81,m.y*1.3)*m.side
  if(m.y===0&&speed<.16&&!m.cool)layout.active.delete(m)
  index(layout,m)
  sync(m)
 }
}

export function resolveChairs(layout){
 for(const [id,v] of layout.strikes){
  const power=hypot(v.x,v.z)
  if(power>0)arm(layout,id,v.x/power,v.z/power,power,Math.sign(v.torque)||1,v.owners)
 }
 layout.strikes.clear()
}

// A bird kick starts at an unoccupied chair and uses normal flight collision.
export function kickAcross(layout,id,x,z){
 const d=hypot(x,z)
 if(!seats[id]||d<.1||!arm(layout,id,x/d,z/d,5.4,x+z>0?1:-1,new Set()))return false
 layout.loose.get(id).serve=true
 return true
}
