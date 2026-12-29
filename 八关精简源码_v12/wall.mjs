import {blocked,nearby,touches,W,H} from './world.mjs'

const threshold=Math.sin(20*Math.PI/180)
const rubSpeed=2.4
// Only retry a rejected ground step. Keep steering independent of sliding
// and test every proposed position against the live layout, including seats.
export function scrape(r,x,z,height,dt){
 const {p,speed,heading}=r,layout=r.crowd.layout
 const dx=Math.sin(heading),dz=Math.cos(heading)
 if(Math.min(Math.abs(dx),Math.abs(dz))>=threshold)return false
 const alongX=Math.abs(dx)>Math.abs(dz)
 const forward=alongX?'x':'z',side=alongX?'z':'x'
 const dir=Math.sign(alongX?dx:dz),lateral=alongX?dz:dx
 const start={x,z,y:p.y}
 const amount=Math.min(speed,rubSpeed)*dt
 const clear=q=>q.x>=.3&&q.x<=W-.3&&q.z>=.3&&q.z<=(q.x>=55.4&&q.x<=72.6?88:H-.3)&&!blocked(q,height,layout)
 const fixed=q=>{
  let hit=false
  for(const o of nearby(q.x,q.z,layout)){
   if(o.bottom>=p.y+height-.001||o.y<=p.y+.001||!touches(q,o))continue
   if(o.chair)return false
   hit=true
  }
  return hit
 }
 const step=(axis,sign)=>{
  const q={...start,[axis]:start[axis]+sign*amount}
  if(!clear(q))return false
  p.x=q.x;p.z=q.z
  return true
 }
 // At a raised jamb or cabinet seam, look for nearby clearance. Only
 // take one slow sideways step, never teleport to the probe position.
 function edge(axis,sign,limit){
  const cross=axis==='x'?'z':'x'
  for(let i=1;i<=limit;i++)for(const s of [-1,1]){
   const q={...start,[cross]:start[cross]+s*i*.02}
   if(clear(q)&&clear({...q,[axis]:q[axis]+sign*.08})&&step(cross,s))return true
  }
  return false
 }
 const ahead={...start,[forward]:start[forward]+dir*.08}
 const target={x:x+dx*speed*dt,y:p.y,z:z+dz*speed*dt}
 // Keep contact across the small gap opened by a sidestep at a seam.
 if(!fixed(target)&&!fixed({...start,[forward]:start[forward]+dir*speed*dt})&&
    !(r.rubbing&&fixed(ahead)))return false
 if(clear(ahead))return step(forward,dir)
 if(edge(forward,dir,12))return true
 if(Math.abs(lateral)<1e-5)return false
 const sign=Math.sign(lateral)
 if(step(side,sign))return true
 return edge(side,sign,5)
}
