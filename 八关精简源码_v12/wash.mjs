import {ridePos} from './tracks.mjs'
import {frame,threshold} from './zipline.mjs'
import {ease} from './pool.mjs'
import {wrap} from './sim.mjs'
import {speed} from './wash-track.mjs'
const {sin,PI,abs,min,max}=Math
export const start={x:0,y:0,z:0,yaw:0},finish={...start,z:21*speed(5)}
export const pier={...start,z:21*speed(6)}
export const stop=20.12,parked=.64,birdDock=1.1
export function board(t,r,lane){
 return {entry:frame(threshold(t),start)(r.p),exit:lane*.87}
}
export function washPose(m,hall,lead){
 const {t,lane=0,entry,exit=0,safe}=m
 const river=m.id===6,id=river?6:5,end=river?pier:finish
 const incoming=1-ease(t/.76),out=ease((t-19.07)/1.93)
 const brake=hall?19.07:stop
 const birdBoat=river&&!m.hits
 const advance=birdBoat?(birdDock-parked)*(1-ease((t-1.56)/2.45)):0
 const car=ridePos(id,min(brake,t)+parked*(1-ease(t/1.32))+advance,lane,safe)
 if(!hall)car.x+=(exit-car.x)*ease((min(t,stop)-19.07)/1.93)
 else car.x-=6.18*ease((t-brake)/.62)
 const lift=sin((m.jump||0)*PI/.95)*1.83+abs(sin(PI*lane))*.42
 car.y+=lift*ease(t/.55)*ease((stop-t)/.53)
 m.car=car
 const p={...car,y:car.y+(river?.07:.39)}
 if(entry&&incoming){
  p.x+=(entry.x-p.x)*incoming;p.z+=(entry.z-(parked+advance)*speed(id))*incoming
  p.y+=(entry.y-p.y)*incoming+.69*sin(PI*incoming)
  p.yaw+=wrap(entry.yaw-p.yaw)*incoming
 }
 if(out){
  // Roll to the stop; the character continues forward through the door.
  const target=hall?frame({...hall.locate(1),y:0},end)({...hall.locate(lead),y:0}):{...end,x:exit}
  p.x=hall?target.x*out:p.x+(exit-p.x)*ease((t-stop)/.88)
  p.z=t*speed(id)+(target.z-end.z)*out
  p.yaw+=wrap(target.yaw-p.yaw)*out
  if(river&&hall){
   // Cross the landing in the centre, then follow the actual studio bend.
   const along=(t-21)*speed(6)+(lead-1)*out
   const next=frame({...hall.locate(1),y:0},end)({...hall.locate(1+max(0,along)),y:0})
   p.z=next.z+min(0,along);p.x=next.x;p.yaw=next.yaw
  }
  const jump=ease((t-brake)/.88)
  p.y=p.y*(1-jump)+sin(PI*jump)*.61
 }
 return p
}
