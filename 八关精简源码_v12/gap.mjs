import {point,length} from './path.mjs'
import {walls,screens} from './world.mjs'

export const stopGap=18,runGap=7.5
const barriers=walls.concat(screens)
const samples=Array.from({length:Math.floor(length*2)+1},(_,i)=>point(i/2))

// Tables can be traversed. Reject projections through walls or high furniture.
function clearLane(a,b){
 const dx=b.x-a.x,dz=b.z-a.z
 for(const o of barriers){
  if((a.x<o.left&&b.x<o.left)||(a.x>o.right&&b.x>o.right)||
     (a.z<o.top&&b.z<o.top)||(a.z>o.end&&b.z>o.end))continue
  const x0=dx?(o.left-a.x)/dx:0,x1=dx?(o.right-a.x)/dx:1
  const z0=dz?(o.top-a.z)/dz:0,z1=dz?(o.end-a.z)/dz:1
  if(Math.max(0,Math.min(x0,x1),Math.min(z0,z1))<=Math.min(1,Math.max(x0,x1),Math.max(z0,z1)))return false
 }
 return true
}
export function laneGap(p,b,c){
 const direct=Math.hypot(p.x-b.x,p.z-b.z)
 // Local shortcuts to a visible bird count, including the inside of a corner.
 if(direct<=runGap&&clearLane(p,b))return direct
 let nearest=Infinity,along=0
 for(let i=0;i<samples.length;i++){
  const q=samples[i],sq=(p.x-q.x)**2+(p.z-q.z)**2
  if(sq>=nearest||sq>22**2||!clearLane(p,q))continue
  nearest=sq;along=i*.5
 }
 if(!Number.isFinite(nearest))return Math.max(direct,stopGap)
 if(along>c+1)return c-along
 return clearLane(p,b)?direct:Math.max(direct,c-along+Math.sqrt(nearest))
}
