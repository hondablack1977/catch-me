import {point,groups,nearest} from './path.mjs'
import {seats} from './world.mjs'
import {kickAcross} from './flying.mjs'
import {cue} from './contest.mjs'
const {abs,cos,sin,hypot,max}=Math
// Loose seats only. Their original collision proxies follow the swivel and bounce.
const volleys=[[44.4,75.35],[4.69,55.96],[120.47,40.43],[88.32,32.52],[61.77,29.42],[33.3,57.21]].map(([x,z])=>{
 const id=seats.findIndex(s=>s.x===x&&s.z===z),d=nearest(x,z),p=point(d)
 return {x,z,id,d,dx:p.x-x,dz:p.z-z}
})
const desks=groups.map((d,i)=>({d,i,...point(d),dir:Math.sign(sin(point(d).yaw))}))
function note(r,action,key){
 ;(r.plays??=[]).push({action,key,at:r.time,x:r.p.x,y:r.p.y,z:r.p.z})
}
export function deskRally(g,prev){
 const layout=g.crowd.layout
 const state=layout.rally??={chairs:[],desks:[]}
 // A delivered stack carries momentum only along a clear, straight desk.
 for(const r of g.runners)if(r.paperRun>g.time){
  if(r.flight||r.bump||r.safeUntil>g.time||r.speed<6||abs(r.steer)>.24||!r.keys.has('KeyW')||r.keys.has('KeyS')){
   r.paperRun=0;continue
  }
  r.speed=Math.min(15.1,r.speed+31*(g.time-r.paperStep))
  r.paperStep=g.time
 }
 for(const a of volleys)if(prev<a.d-9&&g.c>=a.d-9&&!layout.loose.has(a.id)){
  state.chairs.push({...a,start:g.time})
  for(const r of g.runners)if(!r.absent&&!r.flight&&hypot(r.p.x-a.x,r.p.z-a.z)<22)cue(r,'飞椅！漂移反打或跳过',1.45)
 }
 for(const a of state.chairs){
  if(a.sent||g.time-a.start<.84||g.round)continue
  if(g.time-a.start<3.3&&!g.runners.some(r=>!r.absent&&!r.flight&&hypot(r.p.x-a.x,r.p.z-a.z)<4.4))continue
  a.sent=true
  if(g.time-a.start>3.3||layout.loose.has(a.id))continue
  if(kickAcross(layout,a.id,a.dx,a.dz)){
   g.kick=g.time
   for(const r of g.runners)if(!r.absent&&!r.flight&&hypot(r.p.x-a.x,r.p.z-a.z)<16)cue(r,'飞椅！漂移反打或跳过')
  }
 }
 for(const a of desks)if(prev<a.d-19&&g.c>=a.d-19){
  state.desks.push({...a,start:g.time,used:new Set(),out:[]})
 }
 for(const a of state.desks){
  if(g.time-a.start>9)continue
  for(const r of g.runners){
   if(r.absent||r.flight||g.round||a.used.has(r.slot)||abs(r.p.z-a.z)>.93)continue
   const u=(r.p.x-a.x)*a.dir
   if(u> -15&&u< -9&&!(r.notice?.end>g.time))
    cue(r,r.paperPass?.next===a.i?(r.paperPass.top?'换到桌下，俯身接文件':'跳上桌面，接力送文件'):'桌上跳，桌下俯身送文件',1.12)
   if(u< -3||u> -.9||r.speed<3||sin(r.heading)*a.dir<.4)continue
   const top=r.p.y>=1.1
   a.used.add(r.slot)
   if(!top&&!r.low)continue
   const reply=a.out.length>0&&g.time-a.out[0].start<=1.8&&a.out[0].top!==top
   const relay=r.paperPass?.next===a.i&&r.paperPass.top!==top
   r.paperPass={next:a.i+1,top}
   if(relay)note(r,'stamp',a.i)
   a.out.push({top,start:g.time,owner:r.slot,reply})
   r.boost=max(r.boost,relay?2.85:reply?2.45:top?1.4:.94)
   if(top){r.paperRun=g.time+.94;r.paperStep=g.time}
   if(top&&r.grounded){r.grounded=false;r.vy=4.7}
   note(r,reply?'counter':top?'paper-hop':'paper-slide',a.i)
   cue(r,relay?'上下接力！文件送达':reply?'反向送纸！抢回内道':top?'纸堆弹跳！':'钻桌送纸！')
  }
  for(const b of a.out){
   const t=g.time-b.start
   if(t>1.8||b.caught||g.round)continue
   const x=a.x+a.dir*(t*12-3)
   for(const r of g.runners){
    if(t<.1||r.absent||r.slot===b.owner||r.flight||abs(r.p.x-x)>.85||abs(r.p.z-a.z)>1.06)continue
    if((r.p.y>1)!==b.top)continue
    b.caught=true
    if(r.keys.has('ShiftLeft')||r.low){
     r.boost=max(r.boost,2);cue(r,'接住文件！顺风加速');note(r,'catch',a.i)
    }else if(!(r.safeUntil>g.time)&&t>.24){
     r.speed*=.8;r.safeUntil=g.time+.78;cue(r,'纸糊脸啦！');note(r,'paper-hit',a.i)
    }
   }
  }
 }
}
