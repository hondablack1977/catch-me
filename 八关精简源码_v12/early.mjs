import {deskRally} from "./desk-rally.mjs"
import {routes,line,section} from './mall-plan.mjs'
import {cue} from './contest.mjs'
import {point} from './path.mjs'
const aids=[[4,1,38,43,98,1.23],[5,0,26,30,68,1.62,52],[8,0,28,33,74,1.41,57],[9,1,36,40,74,1.39],[12,1,32,37,80,1.54,60],[13,1,36,41,94,1.31,62],[16,1,37,42,96,1.53,62]]
const spots=aids.map(([zone,k,m,start,end,factor,later])=>{
 const path=routes[k],at=x=>line(path.stops[zone-1]+x,0,path)
 return {zone,trigger:at(m),from:at(start),end:at(end),later:later&&at(later),factor,limit:(end-start)/(factor*8)}
})
const near=(a,b,d)=>Math.hypot(a.x-b.x,a.z-b.z)<d
export function mallBoost(r,dt){
 const a=spots.find(x=>x.zone===section(r.p))
 if(!a)return
 r.pads??=new Set()
 if(!r.pads.has(a)&&near(a.trigger,r.p,2.36)&&(a.zone===16?!r.grounded:r.low)){
  r.pads.add(a);r.pad=a;r.aux=0;cue(r,'接上牵引带！')
 }
 if(a!==r.pad)return
 if(!r.aux&&near(a.from,r.p,2.5))r.aux=a.limit
 if(!r.aux)return
 if(r.bump||near(a.end,r.p,1.1)||a.later&&near(a.later,r.p,1.25)&&(a.zone===16?!r.low:r.grounded)){
  r.pad=null;return
 }
 if(r.keys.has('KeyW'))r.speed=Math.max(r.speed,8*a.factor)
 r.aux-=dt
 if(r.aux<=0)r.pad=null
}
export function machines(g,prev){
 deskRally(g,prev)
 g.machines??=[]
 for(const d of [390,605])if(prev<d&&g.c>=d){
  const p=point(d)
  g.machines.push({...p,start:g.time,d})
  g.quip={area:1,text:d===390?'印好了！我的屁股比你上镜。':'你的工牌呢？假发都比你先打卡！',end:g.time+5.6}
 }
 for(const e of g.machines)if(!e.done&&g.time-e.start<4)for(const r of g.runners){
  if(r.flight||!near(r.p,e,2.6))continue
  e.done=true;e.high=r.p.y>.74;e.owner=r.slot
  cue(r,e.d===390?e.high?'复印出鸡屁股！':'纸卷变尾巴！':e.high?'风扇吹飞了工牌！':'假发先去打卡！',1.5)
  if(r.low||e.high||r.time-r.tossTime<.5)r.boost=Math.max(r.boost,.63)
  break
 }
}
