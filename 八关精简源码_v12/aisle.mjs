import {diningWidth} from './dining.mjs'
import {obstacle} from './tabletop.mjs'
import {clamp,wrap} from './sim.mjs'
const {abs,min,hypot,atan2}=Math

// An aisle guides navigation, but the room walls and furniture determine
// what is walkable. Only the actual door connects two consecutive rooms.
export function diningNav(t,x,z,prev,n){
 const i=prev.i,q=t.zones[i]
 if(n&&n.i!==i&&n.gap<=diningWidth(t,n)){
  const end=n.i>i?q.route.len:0,p=q.route.point(end)
  if(hypot(x-p.x,z-p.z)<4)return n
 }
 const [l,b,h,f]=q.box
 if(i!==10&&min(x-l-500,z-b-500,h+500-x,f+500-z)<.54){
  if(n?.i===i&&n.gap<=diningWidth(t,n)&&
   [0,q.route.len].some(m=>{const end=q.route.point(m);return hypot(x-end.x,z-end.z)<3.74}))return n
  return null
 }
 if(i===19&&x>500+h-3.1&&abs(z-500-(b+f)/2)>3.72)return null
 if(n?.i===i&&n.gap<=diningWidth(t,n))return n
 if(i===10)return t.project(x,z,i,0,prev)
 let a=t.project(x,z,i,0)
 if(!a||a.gap>5.8)a=t.project(x,z,i,0,null,null,true)
 if(!a)return null
 if(n?.i===i&&n.gap<a.gap+.16)a=n
 a.aisle=true
 return a
}
// Other flat rooms can share a paved overlap. Keep the pool, height splits,
// fake chicken and protected set pieces separate.
export function overlap(t,x,z,prev,n){
 if(n&&n.gap<=3.72)return n
 const i=prev.i,q=t.zones[i]
 if(t.id===6||t.id===4&&i>=8&&i<=10||t.id===7&&i>=4&&i<=6||t.id===8&&i===18)return n
 const a=t.project(x,z,i,0)
 if(!a||a.k===prev.k||a.gap>3.72||abs(a.d-prev.d)>24)return n
 const yaw=q.paths[prev.k].point(prev.m).yaw
 if(Math.cos(yaw-q.paths[a.k].point(a.m).yaw)<-.25)return n
 a.aisle=true
 return a
}
export function freePoint(t,x,z,prev,n,p){
 if(!n)return false
 if(t.id!==3)return n.gap<=3.72
 if(n.i===10)return n.gap<=diningWidth(t,n)
 return !obstacle(t.zones[n.i],x,z,p.y,p)
}
export function skim(t,p,prev,dx,dz){
 const q=t.zones[prev.i],o=obstacle(q,p.x+dx,p.z+dz,p.y,p)
 function attempt(x,z){
  const n=diningNav(t,x,z,prev,t.project(x,z,prev.i,0,prev))
  if(freePoint(t,x,z,prev,n,p))return {x,z,n}
 }
 if(o){
  const u=p.x-o.x,v=p.z-o.z,inward=min(0,(u*dx+v*dz)/(u*u+v*v||1))
  const a=attempt(p.x+dx-u*inward,p.z+dz-v*inward)
  if(a)return a
 }
 const a=attempt(p.x+dx,p.z),b=attempt(p.x,p.z+dz)
 return a&&(!b||abs(dx)>abs(dz))?a:b||{x:p.x,z:p.z,n:prev}
}
// Room and fork changes must not give an instant leap on the progress meter.
export function diningProgress(prev,n,moved){
 if(n===prev||!prev.rejoining&&!n.aisle&&!prev.aisle)return
 const step=moved*3,delta=n.d-prev.d
 if(abs(delta)>step){
  n.d=prev.d+clamp(delta,-step,step)
  n.rejoining=true
 }
}
// Probe the actual seat layout. A tangent to one chair may point directly
// into its neighbour. Prefer a clear arc that returns to the next bend.
function escapeAim(q,p,aim){
 const [l,b,h,f]=q.box
 let result=aim,best=-Infinity
 for(let j=0;j<40;j++){
  const yaw=aim+j*Math.PI/20,u=Math.sin(yaw),v=Math.cos(yaw)
  let step=0
  for(const d of [.08,.25,.55,1,1.65,2.45]){
   const x=p.x+d*u,z=p.z+d*v
   if(min(x-l-500,z-b-500,h+500-x,f+500-z)<.54||obstacle(q,x,z,p.y,p))break
   step=d
  }
  if(!step)continue
  const value=step+.68*Math.cos(yaw-aim)+.33*Math.cos(yaw-p.yaw)
  if(value>best){result=yaw;best=value}
 }
 return result
}
export function diningTurn(r,dt,limited,speed){
 const {keys:k,nav:n,p}=r
 r.aisleSpeed=limited?speed:null
 if(!k.has('KeyW')||k.has('KeyS')||k.has('KeyA')||k.has('KeyD')||r.speed<0||r.flight||!r.grounded){
  r.aisleHold=r.aisleHelp=0;return
 }
 const q=r.course.zones[n.i],lane=q.paths[n.k],next=r.course.zones[n.i+1]
 if(!r.aisleHelp){
  r.aisleHold=limited&&speed<1.6?(r.aisleHold||0)+dt:0
  if(r.aisleHold<.2)return
  const target=lane.len-n.m<2&&next?next.route.point(3):lane.point(n.m+4)
  const aim=atan2(target.x-p.x,target.z-p.z)
  r.aisleAim=q.tables&&n.i!==10?escapeAim(q,p,aim):aim
  r.aisleHelp=1.14
 }
 const angle=wrap(r.aisleAim-p.yaw)
 if(abs(angle)<.07||!limited&&speed>2){r.aisleHold=r.aisleHelp=0;return}
 const rate=abs(angle)>1.8?4.5:3.3
 const step=clamp(angle,-dt*rate,dt*rate)
 p.yaw+=step;r.heading+=step
 r.aisleHold=0;r.aisleHelp=Math.max(0,r.aisleHelp-dt)
}
