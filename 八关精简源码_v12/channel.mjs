import {clamp,wrap} from './sim.mjs'
import {seaWidth} from './ocean.mjs'
const {abs,sin,cos,atan2,hypot,min,max}=Math

// The other fork may be visible across the overlap without being reachable.
// Use the current branch and never project onto the opponent's path.
export function channelAim(t,n){
 const lane=t.zones[n.i].paths[n.k]
 if(lane.len-n.m<2&&t.zones[n.i+1]?.wet)return t.zones[n.i+1].route.point(3)
 return lane.point(min(lane.len,n.m+5))
}

// Turn the scooter through the normal driving integrator. A held steering or
// reverse key always wins. Do not push the body or skip a collision check.
export function bankTurn(r,dt,limited,dx,dz){
 const n=r.nav,p=r.p,k=r.keys
 const moved=hypot(dx,dz)/dt
 r.bankSpeed=limited?moved:null
 if(!k.has('KeyW')||k.has('KeyS')||k.has('KeyA')||k.has('KeyD')||
    r.speed<0||r.tangle>r.time||r.flight||n.gap<seaWidth-1.65){
  r.bankHold=r.bankHelp=0;return
 }
 if(!r.bankHelp){
  r.bankHold=limited&&moved<max(1,r.speed*.72)?(r.bankHold||0)+dt:0
  if(r.bankHold<.2)return
  const tangent=r.course.zones[n.i].paths[n.k].point(n.m)
  r.bankSign=Math.sign((p.z-tangent.z)*sin(tangent.yaw)-(p.x-tangent.x)*cos(tangent.yaw))
  r.bankHelp=1.32
 }
 const target=channelAim(r.course,n)
 let angle=wrap(atan2(target.x-p.x,target.z-p.z)-p.yaw)
 // At the apex the shortest rotation can point back down the fork.
 if(abs(angle)>2.24&&angle*r.bankSign<0)angle+=r.bankSign*2*Math.PI
 if(abs(angle)<.1){r.bankHelp=r.bankHold=0;return}
 const step=clamp(angle,-dt*2.75,dt*2.75)
 p.yaw+=step
 r.heading+=step
 r.bankHelp=max(0,r.bankHelp-dt)
 r.bankHold=0
}

// Thin strings of air bubbles follow the near bank at the player's depth.
// Do not draw the distant side or a line through the middle of a hairpin.
export function bankBubbles(batch,t,r,now){
 const n=r.nav,p=r.p
 if(n.gap<3.25||r.flight)return
 const path=t.zones[n.i].paths[n.k],base=path.point(n.m)
 const side=Math.sign((p.x-base.x)*cos(base.yaw)-(p.z-base.z)*sin(base.yaw))
 const intensity=clamp((n.gap-3.25)/1.7)
 for(let j=-2;j<=5;j++){
  const m=Math.floor(n.m/1.45+j)*1.45
  if(m<1||m>path.len-1)continue
  const a=path.point(m,seaWidth*side)
  const near=t.project(a.x,a.z,n.i,0,n)
  if(!near||near.k!==n.k||near.gap<seaWidth-.28||hypot(a.x-p.x,a.z-p.z)<.83)continue
  for(let h=0;h<6;h++){
   const u=(h/6+now*.35+m*.34)%1
   const size=intensity*sin(Math.PI*u)*(.062+.037*sin(m+h))
   batch.draw(7,a.x+.06*sin(h+now),p.y-1.48+u*4,a.z+.08*cos(m+now),size,size*1.42,size,h%3?0xbaf9ff:0xffcc66)
  }
 }
}
