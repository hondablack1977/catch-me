// Common frame for three real cable curves, the boarding threshold and the
// park's metre-one spawn. The last 7 m are a dismount, not suspended travel.
import {ridePos,offset,rides} from './tracks.mjs'
import {clamp} from './sim.mjs'
import {ease} from './pool.mjs'
const {sin,cos,PI,abs}=Math
export const end=rides[3].sec, brake=end-.72, top=3.38
export const threshold=t=>({...t.locate(t.finish-2.8),y:0})
export const cable=(t,lane)=>{const p=ridePos(3,t,lane);p.y+=top;return p}
export const zipStart=()=>({...ridePos(3,0),y:ridePos(3,0).y-.18})
export const zipEnd=()=>({...ridePos(3,end),y:0})
export function frame(from,to){
 const angle=to.yaw-from.yaw,c=cos(angle),s=sin(angle)
 return p=>({x:to.x+c*(p.x-from.x)+s*(p.z-from.z),z:to.z-s*(p.x-from.x)+c*(p.z-from.z),
  y:to.y+(p.y||0)-from.y,yaw:angle+(p.yaw||0)})
}
export function boarding(t,r){
 const p=frame(threshold(t),zipStart())(r.p)
 return {x:p.x,z:p.z,y:p.y,yaw:p.yaw}
}
export function lift(m){
 if(m.hits)return (1.77*sin(m.jump*PI/.95)+abs(sin(m.lane*PI))*.37)*ease((brake-m.t)/.42)
 const u=clamp((m.t-1.55)/.9)
 return sin(PI*u)*1.55
}
export function carriage(m){
 const t=Math.min(m.t,brake),p=ridePos(3,t,m.lane||0)
 const dip=m.safe?sin(PI*clamp((t-12.8)/(end-12.8))):0
 p.y+=lift(m)-dip*1.35;p.x+=dip*1.25
 return p
}
export function zipPose(m){
 const p=carriage(m),{t}=m
 if(t<.56&&m.entry){
  const u=ease(t/.56),a=ridePos(3,0,m.initial)
  p.x+=(m.entry.x-a.x)*(1-u);p.z+=(m.entry.z-a.z)*(1-u)
  p.y+=(m.entry.y-a.y)*(1-u)+.41*sin(PI*u)
  p.yaw+=Math.atan2(sin(m.entry.yaw-a.yaw),cos(m.entry.yaw-a.yaw))*(1-u)
 }
 p.y+=.18
 if(t>brake){
  const u=clamp((t-brake)/(end-brake)),v=ease(u),dest=offset(zipEnd(),m.exit||0)
  p.x+=(dest.x-p.x)*v;p.z+=(dest.z-p.z)*u
  p.y=p.y*(1-u)+1.68*u*(1-u)
  p.yaw+=(dest.yaw-p.yaw)*v
 }
 return p
}
