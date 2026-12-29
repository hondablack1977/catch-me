import {walkable,gateAt} from './mall-fixtures.mjs'
import {length,point} from './path.mjs'
import {smooth} from './pounce.mjs'
import {clamp} from './sim.mjs'
export const stops=[0,.9,1.56,2.24,4.79,9.34,11.19,15.04,16.64,17.39,19.39]
export const forkTime=16.73
export const names=['窗前助跑','跃窗上车','三车发射','急速俯冲','第一大回环','谷底抢线','第二大回环','广告牌弯道','飞越天窗','中庭进站']
export const terminus=stops.at(-1)
export function stage(t){return Math.min(9,stops.findLastIndex(v=>v<=Math.max(0,t)))}
// Same longitudinal profile as the flat animatic. Phase is seconds along
// the reference line. The height origin here is the mall's lower floor.
export function rail(time,lane=0,lower=false){
 const i=stage(time),t=clamp((time-stops[i])/(stops[i+1]-stops[i]))
 let u,h,offset=0,angle=0
 if(i===0){u=1.5+8*t;h=30}
 if(i===1){u=9.5+4.5*t;h=30+5.35*t*(1-t)}
 if(i===2){u=14+6*t;h=30}
 if(i===3){u=20+38*t;h=30-24*smooth(t);angle=Math.atan2(144*t*(1-t),38)}
 if(i===4||i===6){
  const r=i===4?12:10,a=2*Math.PI*t
  angle=-a-.2*Math.sin(a)
  u=(i===4?58:94)-r*Math.sin(angle);h=6+r*(1-Math.cos(angle))
  offset=8.4*(i===4?smooth(t):1-smooth(t))
 }
 if(i===5){u=58+36*t;h=6;offset=8.4}
 if(i===7){u=94+28*t;h=6+4*smooth(t);angle=-Math.atan2(24*t*(1-t),28)}
 if(i===8){
  // Both lines share the takeoff until the jump decision closes. Zero
  // slopes at each end prevent the camera or axle snapping at a join.
  const run=(stops[9]-forkTime)/(stops[9]-stops[8])
  const f=clamp((time-forkTime)/(stops[9]-forkTime)),lift=lower?-2:1.4
  u=122+12*t;h=10+lift*Math.sin(Math.PI*f)**2
  angle=Math.atan2(-Math.PI*lift*Math.sin(2*Math.PI*f),12*run)
 }
 if(i===9){u=134+28*t;h=10}
 return {x:X+offset+lane*2.1,y:h-5,z:120+u,yaw:0,angle}
}
export const trackHazards=[
 {t:3.76,lane:1,type:'block',tip:'低挡板 · 跳起或切道'},
 {t:10.35,lane:0,type:'bag',tip:'撒旦扔购物袋！向两侧闪'},
 {t:16.08,lane:-1,type:'sign',tip:'广告牌 · 往左闪'}
]
import {X,Z,itinerary,route,line,finish,floorAt,section,zones} from './mall-plan.mjs'
export {X,Z,itinerary,route,line,finish,floorAt}
export const plans=[['窗外双环',-1],...zones.map((z,i)=>[z.floor+'F · '+z.name,route.stops[i]])]
export function drillLane(d,side){return side*.83}
export const accessible=walkable
export function aisleClear(a,b){
 if(b.deck!==undefined&&a.deck!==b.deck)return false
 const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*6)
 for(let i=0;i<=n;i++){
  const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
  if(!walkable(x,z,.46,a.deck)||gateAt(x,z,a.deck))return false
 }
 return true
}
export const area=p=>p.deck+'F · '+zones[section(p)-1].name

// Take off inside the office, 1.9 m before the window. The parked
// axles are 2.6 m outside. The landing point is always the seat.
export const takeoff=stops[1],seated=stops[2],windowZ=80
export const departure=length-(point(length).z-windowZ+1.9)
export const gate=point(departure)
// The inside edge of each jamb is 3.39 m from centre. Reserve room
// for the animal's body and evaluate its approach, not a snapped seat.
export const jamb=3.47,jambWidth=.16,opening=jamb-jambWidth/2
export function aimedAtWindow(r){
 const {x,z}=r.p,dx=x-gate.x
 if(Math.abs(dx)>opening-.5||Math.cos(r.heading)<.55)return false
 const projected=dx+Math.tan(r.heading)*(windowZ-z)
 return Math.abs(projected)<=opening-.42
}
// The sill and its closed side panes stop free driving, including a
// normal office jump. The scripted arc alone may pass over the sill.
export function officeLimit(x){
 if(x<=64)return 88
 return Math.min(windowZ-.3,windowZ-1.08+Math.max(0,Math.abs(x-gate.x)-4.5)*.45)
}
const origin=rail(takeoff)
export const windowPlane=origin.z+windowZ-gate.z
export const jumpProgress=t=>clamp((t-takeoff)/(seated-takeoff))
export function boardPose(p,t){
 const phase=jumpProgress(t)
 p.jumpPhase=phase
 p.y+=.54*smooth(phase)
 return p
}
export const offset={x:gate.x-origin.x,y:gate.y-origin.y,z:gate.z-origin.z}
export function inLobby(p){
 return {...p,x:p.x+offset.x,y:p.y+offset.y,z:p.z+offset.z}
}
export function crossing(from,to,t){
 const u=clamp(t),arc=4*u*(1-u)
 return {lane:from+(to-from)*smooth(u),lift:1.16*arc,bank:-(to-from)*.27*Math.sin(2*Math.PI*u)}
}
// Lift is local to the rails, including the underside of a loop.
export function liftCar(p,height,bank=0){
 p.y+=height*Math.cos(p.angle)
 p.z+=height*Math.sin(p.angle)
 p.bank=bank
 return p
}
export function birdRail(t){
 const hop=t<15?crossing(0,-1,(t-9.35)/.52):crossing(-1,0,(t-15.06)/.48)
 const p=rail(t,hop.lane)
 liftCar(p,hop.lift,hop.bank)
 if(t>=takeoff&&t<seated)boardPose(p,t)
 return p
}
