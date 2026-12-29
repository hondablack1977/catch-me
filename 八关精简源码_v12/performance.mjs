// All events are driven by the simulation clock, including pause and instant restart.
import {smooth} from './pounce.mjs'
export const song=[0,.19,.38,.73,.91,1.13]
export const pitches=[587.33,739.99,880,783.99,739.99,1174.66]
export function beat(t,at,rise=.07,fall=.17){
 return smooth((t-at)/rise)*(1-smooth((t-at-rise)/fall))
}
export function trick(t){
 const cycle=t%9.6
 if(cycle>=.9&&cycle<2.35)return {id:'flick',t:cycle-.9}
 if(cycle>=3.65&&cycle<5.28)return {id:'pat',t:cycle-3.65}
 if(cycle>=6.4&&cycle<8.25)return {id:'sing',t:cycle-6.4}
 return {id:'run',t:cycle}
}
export function contact(g,dt,attempt,moved,gas){
 // Deceleration can advance a few millimetres into the remaining clearance.
 // Keep one continuous contact until the pet actually moves or releases W.
 const stopped=gas&&attempt>.00001&&(moved<attempt*.28||(g.stuck>0&&moved<dt*1.9))
 if(!stopped){
  g.stuck=0
  if(moved>dt*.9||!gas)g.free+=dt
  return
 }
 if(g.free>.15&&attempt/dt>3.2){
  g.hitTime=g.time;g.impacts++
  g.hitPower=Math.min(1,attempt/dt/9)
 }
 g.free=0
 g.stuck+=dt
}
