// One cylinder per actor. A collision animation never turns the body off.
// At contact spend this step's distance along the feet, not through them.
const {hypot,abs,min,max,cos,sin,sign}=Math
export function people(r){
 if(r.course)return r.course.zones[r.nav.i].people
 if(r.zone==='mall')return r.market?.visitors
 if(!r.zone||r.zone==='office')return r.crowd.people
}
function radius(e){
 if(e.diner)return .681
 return e.profile?.role==='chat'?.77:e.roll?.68:e.kind==='guest'?.68:.62
}
const crown=e=>(e.base??e.y??0)+(e.diner?.90:e.roll||e.profile?.role==='chat'?1.54:1.82)
function sameFloor(p,e,y){
 if(e.deck!=null&&p.deck!==e.deck)return false
 const base=e.base??e.y??0
 return y<crown(e)&&y+.78>base
}
export function freeFeet(r,x,z,y=r.p.y,except){
 const group=people(r)
 if(!group)return true
 for(const e of group){
  if(e===except||abs(e.x-x)>1||abs(e.z-z)>1||!sameFloor(r.p,e,y))continue
  if((x-e.x)**2+(z-e.z)**2<radius(e)**2-1e-8)return false
 }
 return true
}
// A high leap can clear an actor horizontally, then land directly above
// them. Resolve that vertical crossing before it becomes a deep overlap.
export function landFeet(r,oldY,react){
 if(r.p.y>=oldY||r.vy>0)return
 for(const e of people(r)||[]){
  const top=crown(e)
  if(top>oldY+.00001||r.p.y>=top||!sameFloor(r.p,e,r.p.y))continue
  const dx=r.p.x-e.x,dz=r.p.z-e.z
  if(dx*dx+dz*dz>=radius(e)**2)continue
  if(r.passing?.e!==e){react(e);r.passing={e,side:r.slot?-1:1}}
  r.p.y=top;r.vy=3.25;r.grounded=false
  if(abs(r.speed)<2)r.speed=r.speed<0?-2.4:2.4
  return
 }
}
export function passFeet(r,fromX,fromZ,x,z,clear,react){
 const group=people(r)
 if(!group?.length)return
 const p=r.p
 const prior=r.passing
 if(prior&&hypot(fromX-prior.e.x,fromZ-prior.e.z)>1.23)r.passing=null
 for(const e of group){
  if(abs(e.x-x)>1||abs(e.z-z)>1||!sameFloor(p,e,p.y))continue
  const ring=radius(e),gap=hypot(x-e.x,z-e.z)
  if(gap>=ring)continue
  let nx=fromX-e.x,nz=fromZ-e.z
  const dist=hypot(nx,nz),dx=x-fromX,dz=z-fromZ,step=hypot(dx,dz)
  if(dist>1e-6){nx/=dist;nz/=dist}
  else{nx=-sin(r.heading);nz=-cos(r.heading)}
  if(!r.passing||r.passing.e!==e){
   const tangent=dz*nx-dx*nz
   const preferred=abs(tangent)>.035*step?sign(tangent):r.slot===1?-1:1
   // Probe both sides without moving the player. Prefer a clear exit at a wall.
   function room(s){
    for(let j=1;j<=5;j++){
     const a=s*j*.33,u=e.x+ring*(nx*cos(a)-nz*sin(a)),v=e.z+ring*(nz*cos(a)+nx*sin(a))
     if(!clear(u,v)||!freeFeet(r,u,v,p.y,e))return j
    }
    return 6
   }
   r.passing={e,side:room(preferred)>=room(-preferred)?preferred:-preferred}
   react?.(e)
  }
  if(gap>dist+1e-6)return
  // No input, no sidestep. A pre-existing overlap can only move outwards.
  if(step<1e-7)return {x:fromX,z:fromZ}
  const s=r.passing.side,d=min(ring,dist+step)
  const arc=dist>ring+.001&&abs(dz*nx-dx*nz)<step*.02?0:Math.sqrt(max(0,step*step-(d-dist)**2))/ring
  for(const a of [s*arc,s*arc*.45,-s*arc,0]){
   const u=e.x+d*(nx*cos(a)-nz*sin(a)),v=e.z+d*(nz*cos(a)+nx*sin(a))
   if(clear(u,v)&&freeFeet(r,u,v,p.y,e)){
    if(a*s<0)r.passing.side=-s
    return {x:u,z:v}
   }
  }
  return {x:fromX,z:fromZ}
 }
}
// A low-speed nudge must also get the article out of the way. During a
// rebound push the loose article first, never teleport the runner.
export function separateLoose(o,r,base,rad,top,allowed){
 const {p}=r
 if(p.y>=base+o.y+top||p.y+(r.low?.39:.78)<=base+o.y)return
 const x=o.x-p.x,z=o.z-p.z,d=hypot(x,z)
 if(d>=rad)return
 const a=d>.0001?Math.atan2(x,z):r.heading
 for(const turn of [0,.31,-.31,.63,-.63,1.15,-1.15,1.58,-1.58]){
  const nx=sin(a+turn),nz=cos(a+turn),u=p.x+nx*rad,v=p.z+nz*rad
  if(!allowed(u,v))continue
  o.x=u;o.z=v
  const closing=o.vx*nx+o.vz*nz
  if(closing<0){o.vx-=1.52*closing*nx;o.vz-=1.52*closing*nz}
  return
 }
 // Pinned against a wall: tumble up rather than pass behind the player.
 o.vy=max(4.5,o.vy)
}
