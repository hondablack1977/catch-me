import * as T from 'three'
import {accessible,line} from './course.mjs'

// Select the freer shoulder once per attempt. Check the approaching turn
// too, so the camera doesn't whip across the target halfway through aiming.
export function shoulder(g,r,dist){
 const f=r.flight
 let score=-Infinity,best
 for(const angle of [-1.29,1.29,-.96,.96]){
  const a=f.yaw+angle,dx=Math.sin(a)*dist,dz=Math.cos(a)*dist
  let free=Math.abs(angle)
  for(const ahead of [0,1.5,3,4.5,6]){
   const p=ahead?line(g.c+ahead,0,g.path):f.target
   for(let i=1;i<=12;i++){
    if(!accessible(p.x-dx*i/12,p.z-dz*i/12,.48,r.p.deck))break
    free+=ahead?1:3
   }
  }
  if(free>score){score=free;best=a}
 }
 return best
}

// Static bounds are cached once. Only a mesh in this view's sight corridor
// gets a translucent material. Never edit the shared source or simulation.
export function sightlines(scene){
 const fixed=[],restore=[],ghosts=new WeakMap()
 const eye=new T.Vector3(),end=new T.Vector3(),point=new T.Vector3(),ray=new T.Ray()
 const bounds=new T.Box3()
 scene.updateMatrixWorld(true)
 // Trim and stock occupy the same case. Fade them as one, so the
 // inventory does not float in front of the runner after the case fades.
 const cabinets=new Map()
 scene.traverse(m=>{
  if(!m.isMesh||m.material.transparent||m.parent.userData.moving)return
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
  const box=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)
  if(m.parent.userData.showcase){
   const parent=m.parent
   if(!cabinets.has(parent))cabinets.set(parent,new T.Box3())
   cabinets.get(parent).union(box)
   return
  }
  if(box.max.y-box.min.y<.32)return
  fixed.push({m,box:box.expandByScalar(.21)})
 })
 for(const [m,box] of cabinets)fixed.push({m,box:box.expandByScalar(.21)})
 function masks(box,p){
  end.set(p.x,p.y+.44,p.z)
  if(box.containsPoint(eye))return true
  ray.origin.copy(eye);ray.direction.subVectors(end,eye).normalize()
  return ray.intersectBox(box,point)&&eye.distanceTo(point)<eye.distanceTo(end)-.22
 }
 function fade(m){
  const original=m.material
  let ghost=ghosts.get(original)
  if(!ghost){
   ghost=original.clone();ghost.transparent=true;ghost.depthWrite=false;ghost.opacity=.085
   ghosts.set(original,ghost)
  }
  restore.push({m,original});m.material=ghost
 }
 return (r,cam,dynamic)=>{
  for(const {m,original} of restore)m.material=original
  restore.length=0
  if(r.zone!=='mall')return
  eye.copy(cam.position)
  const blocked=box=>masks(box,r.p)||r.flight&&masks(box,r.b)
  for(const {m,box} of fixed){
   if(!m.visible||!m.parent.visible||box.distanceToPoint(eye)>9)continue
   if(blocked(box)){
    if(m.userData.showcase)m.children.forEach(fade)
    else fade(m)
   }
  }
  for(const group of dynamic){
   if(!group?.visible||group.position.distanceToSquared(eye)>100)continue
   group.updateMatrixWorld(true)
   group.traverseVisible(m=>{
    if(!m.isMesh||m.material.transparent)return
    if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
    bounds.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).expandByScalar(.14)
    if(blocked(bounds))fade(m)
   })
  }
 }
}
