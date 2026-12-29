import {chair} from './styling'
import {piece as part,joint} from './people-mesh'

// Reuse the office chair geometry. The torso, armrests, base and casters
// share the moving actor frame. Desks stay in their original world frame.
export function swivel(root,a){
 const frame=joint(root),wheels=[]
 frame.rotation.y=-a.yaw
 chair((o,shape,x,y,z,w,h,d,color,roll,yaw,pitch)=>{
  if(shape==='tube'&&y===.056){
   const fork=joint(frame,x-a.x,y,z-a.z)
   const hub=joint(fork)
   part(hub,'tube',color,0,0,0,w,h,d,Math.PI/2)
   for(const s of [-1,1]){
    part(hub,'tube',0x94a8a9,.034*s,0,0,.047,.006,.047,Math.PI/2)
    part(hub,'bead',0x97aab1,.035*s,.033,0,.01,.016,.012)
   }
   wheels.push({fork,hub})
  }else part(frame,shape==='box'?'bar':shape,color,x-a.x,y,z-a.z,w,h,d,roll,yaw,pitch)
 },a.seat)
 return roll=>{
  for(const {fork,hub} of wheels){
   fork.rotation.y=roll.travel?Math.atan2(roll.ux,roll.uz):0
   hub.rotation.x=roll.travel/.055
  }
 }
}
