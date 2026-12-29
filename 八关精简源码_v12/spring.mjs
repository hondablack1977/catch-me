import {ridePos,rides} from './tracks.mjs'
import {frame,threshold} from './zipline.mjs'
import {ease} from './pool.mjs'
import {wrap} from './sim.mjs'
const {sin,PI,abs}=Math
export const duration=rides[4].sec
export const start={x:0,y:0,z:0,yaw:0}
export const finish={...start,z:duration*6.8}
export function boundStart(t,r,lane){
 return {entry:frame(threshold(t),start)(r.p),exit:lane*.87}
}
export function boundPose(m){
 const {t,entry,exit=0,lane=0,safe}=m
 const p=ridePos(4,t,lane,safe)
 const outgoing=ease((t-15.55)/2.35),incoming=1-ease(t/.89)
 if(entry&&incoming){
  p.x+=(entry.x-lane*1.95)*incoming
  p.z+=entry.z*incoming
  p.y+=entry.y*incoming
  p.yaw+=wrap(entry.yaw-p.yaw)*incoming
 }
 p.x+=(exit-p.x)*outgoing
 p.z+=(6.8*t-p.z)*outgoing
 p.yaw*=1-outgoing
 const lift=sin((m.jump||0)*PI/.95)*1.83+abs(sin(PI*lane))*.42
 p.y+=lift*(1-ease((t-16.78)/.82))
 return p
}
export function birdBound(h,hall,lead){
 const p=boundPose(h)
 if(h.t<=15)return p
 // The bird runs through the entrance while the last rider is airborne.
 const dest=frame({...hall.locate(1),y:0},finish)({...hall.locate(lead),y:0})
 const u=ease((h.t-15)/3)
 p.z+=(dest.z-finish.z)*u;p.x+=dest.x*u
 p.yaw+=(dest.yaw-p.yaw)*u
 p.y*=1-ease((h.t-15.35)/1.51)
 return p
}

// Two discs may catch up on the same arc after a missed beat. Share the
// corridor, retaining the players' chosen lanes and independent scoring.
export function shareBed(a,b,dt){
 if(!b)return
 const left=a.transit,right=b.transit
 if(left?.id!==4&&right?.id!==4)return
 const both=left?.id===4&&right?.id===4
 const dx=a.p.x-b.p.x
 const proximity=both?ease((3.55-abs(a.p.z-b.p.z))/2.15)*ease((1.81-abs(a.p.y-b.p.y))/1.3):0
 if(both&&(!left.side||proximity===0||abs(dx)>1.57)){
  left.side=Math.sign(dx)||Math.sign(left.exit)||1
  right.side=-left.side
 }
 const half=both?Math.max(0,Math.min(.83,(1.57-dx*left.side)*.5)):0
 for(const r of [a,b]){
  const m=r.transit
  if(m?.id!==4)continue
  const want=proximity*half*(m.side||0)
  const prev=m.shift||0
  const shift=prev+Math.max(-3.8*dt,Math.min(3.8*dt,(want-prev)*(1-Math.exp(-dt*26))))
  m.shift=shift
  r.p.x+=shift*ease((duration-m.t)/.55)
 }
}
