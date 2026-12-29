import {rides} from './tracks.mjs'
const crossing=[0,0,.43,.32,.39,.59,.38,.34,.5]
export const rideMark=id=>id===1?1.95:rides[id].sec*crossing[id]
// Pick a sightline that holds across a turn, using the actual branch geometry.
// Start each pass on simulation time, so braking cannot freeze or reverse an aircraft.
export const skyPlan=[
 'blimp','jet',null,'saucer','rocket','blimp',null,'jet','saucer',null,
 'rocket','blimp','jet',null,'saucer','rocket',null,'jet','blimp',null
]
export function passFor(path){
 const kind=skyPlan[path.i]
 if(!kind)return null
 let best=-Infinity,at
 for(let m=.25*path.len;m<=.78*path.len;m+=1){
  const p=path.point(m),a=path.point(m-11),b=path.point(m+11)
  const straight=Math.hypot(b.x-a.x,b.z-a.z)
  const score=straight+Math.cos(b.yaw-a.yaw)-Math.abs(.5-m/path.len)
  if(score>best){
   best=score
   at={kind,x:p.x,z:p.z,yaw:Math.atan2(b.x-a.x,b.z-a.z),m}
  }
 }
 return at
}
export function launchPass(path,m,time){
 if(!skyPlan[path.i])return
 const pass=path.flyby??=passFor(path)
 if(m>=pass.m-24&&pass.start===undefined)pass.start=time
}
