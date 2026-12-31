import {cue} from './contest.mjs'
import {nearest} from './path.mjs'
const {sin,cos,hypot,abs}=Math
const points=[
 [31,74,'coffee'],[6,54,'gas'],[6,32,'files'],[24,8,'coffee'],
 [82,8,'files'],[122,39,'gas'],[57,31,'coffee'],[67,58.5,'gas']
].map(([x,z,kind])=>({d:nearest(x,z),kind}))
const tips={coffee:'咖啡泼了！空格跳过',files:'文件飞来！俯身躲开',gas:'撒旦放屁！俯身躲开'}
const ouch={coffee:'脚底打滑！',files:'文件糊脸！',gas:'臭晕了！'}
function drop(g,kind,source,staff=false){
 const {x,z,yaw}=source
 g.spills.push({x,z,yaw,kind,start:g.time,staff,passed:new Set()})
}
export function pranks(g,runners,prev){
 g.spills??=[]
 for(const e of g.crowd.people){
  const kind=e.profile.role
  if((kind==='coffee'||kind==='files')&&e.hit>0&&e.hit!==e.spilled){
   e.spilled=e.hit
   drop(g,kind,e,true)
  }
 }
 if(!g.round&&g.b.y<.08&&!g.taunt&&runners.some(r=>r.distance<18)){
  const spot=points.find(q=>prev<q.d&&q.d<=g.c)
  if(spot){
   g.kick=g.time
   drop(g,spot.kind,g.b)
  }
 }
 g.spills=g.spills.filter(q=>g.time-q.start<4.2)
 for(const q of g.spills){
  const age=g.time-q.start
  for(const r of runners){
   if(r.flight||q.passed.has(r))continue
   const dx=r.p.x-q.x,dz=r.p.z-q.z,d=hypot(dx,dz)
   if(d>14)continue
   const forward=dx*sin(r.heading)+dz*cos(r.heading)
   const side=dx*cos(r.heading)-dz*sin(r.heading)
   if(d>1.25){
    if(forward<0&&abs(side)<1.85&&age<3.5&&!(r.notice?.end>r.time+.25))cue(r,tips[q.kind],.28)
    continue
   }
   if(abs(side)>1.14||age>3.75)continue
   // Reserve enough time to react. Never penalise the person already inside.
   if(age<.48||r.safeUntil>g.time){q.passed.add(r);continue}
   if(forward<-.38)continue
   q.passed.add(r)
   if(r.p.y>.87&&r.grounded)continue
   const duck=q.kind!=='coffee'
   if(duck?r.low||r.p.y>1.03:r.p.y>.13){
    if(r.speed>4){r.boost=Math.max(r.boost,.58);cue(r,'躲过一劫！加速')}
    continue
   }
   if(abs(r.speed)<1)continue
   r.speed*=q.kind==='gas'?.55:.72
   r.drift=r.boost=0
   r.safeUntil=g.time+.78
   r.prank={kind:q.kind,time:g.time,side:side>0?1:-1}
   cue(r,ouch[q.kind])
  }
 }
}
