// Swimming uses y=6 as the waterline. The dry hall has its own local floor at 0.
// Keep the two frames aligned at the lip without changing the dive collision grid.
import {clamp} from './sim.mjs'
import {terrain} from './tracks.mjs'
const {max,sin,PI}=Math
export const deck=6.22
export const ease=x=>{const u=clamp(x);return u*u*(3-2*u)}
export function pools(t){
 return t.pools??=[2,7,11,17].map(i=>{
  const enter=i===2||i===11,path=t.zones[i].paths[0]
  const base=path.point(enter?0:path.len)
  return {...base,yaw:base.yaw+(enter?0:PI),enter,i}
 })
}
export function shore(t,n){
 if(t?.id!==6||!n)return null
 const i=n.i,q=t.zones[i],end=q.paths[n.k].len-n.m
 for(const b of pools(t)){
  const d=i===b.i?(b.enter?n.m:end):i===b.i+(b.enter?-1:1)?-(b.enter?end:n.m):Infinity
  if(d>=-36&&d<=28)return {b,d,wet:q.wet}
 }
 return null
}
// Save the take-off state on the physics tick. The two views and a replay
// share the same instant, even at a different display frame rate.
export function crossLip(t,a,prev,n,now){
 if(t.id!==6||!prev||prev.i===n.i||t.zones[prev.i].wet===t.zones[n.i].wet)return
 const s=shore(t,n)
 if(!s)return
 const into=s.wet
 const lift=into&&a.nav?max(0,a.p.y-a.floor):0
 a.lip={at:now,into,i:s.b.i,lift,vy:lift>.01?a.vy:0}
}
export function swimmerPose(t,a,now,offset){
 const bird=!a.nav,n=bird?a.b:a.nav,p=bird?a.b:a.p,s=shore(t,n)
 const wet=t.zones[n.i].wet
 let y=wet?p.y-deck:max(0,p.y-terrain(t,n)),pitch=0,air=0,foam=0,phase=0,blend=+wet
 if(s){
  const {b,d}=s,lip=a.lip
  const recent=lip?.i===b.i&&lip.into===wet
  const age=recent?max(0,now-lip.at):Infinity
  if(wet){
   // Lift into the return shaft, even if the diver was holding dive.
   const shoreWeight=recent?0:1-ease((d-1)/9)
   const up=clamp(1-d/5.2)
   y+=shoreWeight*(-2.62+3.33*up-y)
   pitch=recent?0:-.48*sin(PI*clamp((10-d)/10))
   if(recent&&age<.98){
    const u=clamp(age/.98),h=lip.lift
    const v=h>.01?max(-2,lip.vy):6.5
    const arc=h+v*age-10.5*age*age
    y=arc+(y-arc)*ease((age-.56)/.42)
    pitch=-.32+.99*ease(age/.61)-.67*ease((age-.71)/.27)
    phase=u;air=1-ease((age-.7)/.28)
    blend=ease((age-.43)/.55)
    const hit=(v+Math.sqrt(v*v+42*(h+.22)))/21
    foam=clamp((age-hit+.055)/.51)
   }else if(!recent){
    blend=ease((d-.35)/6.6)
    air=1-ease((d-.25)/1.35)
    phase=clamp((5.2-d)/9)
    foam=clamp((2.1-d)/3.6)
   }
  }else if(recent&&age<.48){
   const u=age/.48
   y+=.71*(1-u*u)+.22*sin(PI*u)
   pitch=.27*sin(PI*u);air=1;phase=.58+.42*u
   foam=.58+.42*u
  }
 }
 return {s,y:y+offset,pitch,phase,foam,air,blend,wet,gear:wet&&(blend>.11||y<-.24)}
}
