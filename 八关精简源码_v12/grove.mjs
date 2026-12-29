import {terrain} from './tracks.mjs'
import {ease} from './pool.mjs'

// A continuous surface avoids overlapping boards at the two shared turns.
// Full height across the 3.72 m driving radius, with a grass bank outside it.
export function groveHeight(t,x,z){
 const n=t.project(x,z,10,0)
 if(!n||n.k||n.gap>=6)return 0
 return terrain(t,n)*ease((6-n.gap)/1.6)
}
export function groveGrid(t){
 const lane=t.zones[10].paths[0]
 function axis(key){
  const values=lane.seg.map(s=>s[key])
  const lo=Math.floor(Math.min(...values))-8,hi=Math.ceil(Math.max(...values))+8
  const result=[480]
  for(let q=lo;q<=hi;q+=.4)result.push(q)
  result.push(960)
  return result
 }
 const xs=axis('x'),zs=axis('z')
 const positions=[],uv=[],index=[]
 for(const [j,z] of zs.entries())for(const [i,x] of xs.entries()){
  positions.push(x-720,720-z,groveHeight(t,x,z))
  uv.push((x-480)/480,(960-z)/480)
  if(i&&j){
   const d=j*xs.length+i,b=d-xs.length
   index.push(b-1,d-1,b,d-1,d,b)
  }
 }
 return {positions,uv,index}
}

// Check the actual view after pounce blending. Each viewport retains its
// heading and zoom. Only raise the eye if a bank cuts the sightline.
export function clearGrove(t,eye,p){
 const dx=eye.x-p.x,dz=eye.z-p.z
 let height=eye.y
 for(let j=1;j<=12;j++){
  const u=j/12
  const bank=groveHeight(t,p.x+dx*u,p.z+dz*u)
  const base=p.y+.32
  height=Math.max(height,base+(bank+.18-base)/u)
 }
 eye.y=height
}
