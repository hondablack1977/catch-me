import {point,birdAt} from './path.mjs'
import {blocked} from './world.mjs'
import {position} from './staff.mjs'
import {smooth} from './pounce.mjs'

const {sin,cos,hypot,abs,max,min}=Math
// Smooth the normal across the small chord changes on rounded corners.
function tangent(d){
 const a=point(d-.32),b=point(d+.32)
 return Math.atan2(b.x-a.x,b.z-a.z)
}
function project(e,d,pace,time){
 let ahead=0,side
 const predicted={}
 for(let pass=0;pass<3;pass++){
  const q=point(d+ahead),a=tangent(d+ahead)
  const future=max(0,ahead/pace-max(0,e.hit+3.25-time))
  const p=e.profile.length?position(e.profile,e.clock+future,predicted):e
  const x=p.x-q.x,z=p.z-q.z
  side=x*cos(a)-z*sin(a)
  ahead+=x*sin(a)+z*cos(a)
 }
 return {ahead,side}
}
// Choose a passing side before meeting a pedestrian. Keep it through the
// pass even if a courier turns, stops for the bird, or drops their papers.
export function steerBird(g,d,pace=8.75){
 const b=birdAt(d,g.choices),prev=g.b,step=d-g.c
 let goal=0
 for(const e of g.crowd.people){
  if(abs(b.x-e.x)>6||abs(b.z-e.z)>6)continue
  const {ahead,side}=project(e,d,pace,g.crowd.time)
  if(abs(ahead)>4.6)continue
  const radius=e.roll?1.06:.99
  if(!e.pass&&abs(side)<radius&&ahead<4.2)e.pass=side>0?-1:1
  if(!e.pass)continue
  const amount=min(1.58,max(0,radius+side*e.pass))*smooth((4.6-abs(ahead))/3.6)
  if(amount>abs(goal))goal=e.pass*amount
 }
 const yaw=tangent(d),nx=cos(yaw),nz=-sin(yaw)
 const old=g.offset||0
 let shift=prev?old+max(-step*.61,min(step*.61,goal-old)):goal
 // Limit departures to the open part of this cross-section. The vault
 // and the two levels of each workstation retain their original height.
 const x=b.x,z=b.z
 function place(offset){
  b.x=x+nx*offset;b.z=z+nz*offset
  return !blocked(b,b.low?.42:.8,g.crowd.layout)
 }
 if(shift&&!place(shift)){
  let lo=0,hi=1
  for(let i=0;i<9;i++){
   const scale=(lo+hi)/2
   if(place(shift*scale))lo=scale
   else hi=scale
  }
  shift*=lo;place(shift)
 }
 // Going from a taunt to a dash changes the arrival time abruptly.
 // Enforce body clearance even during this transition.
 for(const e of g.crowd.people){
  if(abs(e.x-b.x)>1||abs(e.z-b.z)>1)continue
  const dx=e.x-x,dz=e.z-z,along=dx*sin(yaw)+dz*cos(yaw)
  const r=e.roll?.82:.76
  if(hypot(b.x-e.x,b.z-e.z)>=r)continue
  const lateral=dx*nx+dz*nz
  const sign=Math.sign(shift-lateral)||e.pass||1
  const required=lateral+sign*Math.sqrt(max(0,r*r-along*along))
  if(place(required))shift=required
  else place(shift)
 }
 if(prev&&step>0){
  const motion=Math.atan2(b.x-prev.x,b.z-prev.z)
  const delta=motion-prev.yaw
  b.yaw=prev.yaw+Math.atan2(sin(delta),cos(delta))*min(1,step*3.4)
 }
 g.offset=shift
 return b
}
