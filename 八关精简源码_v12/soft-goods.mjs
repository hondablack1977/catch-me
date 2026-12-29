import {line} from './mall-plan.mjs'
import {accessible} from './course.mjs'
import {impact,cue} from './contest.mjs'
const {abs,sin,cos,hypot,max,min}=Math
// Two independently reachable lanes. The cushions start on a trolley and
// spill down one side. The hanging rail crosses the other side later.
function displays(path){
 const events=[]
 for(const [zone,along,side] of [[4,61,-1],[8,37,1],[13,49,-1],[16,53,1]]){
  const d=path.stops[zone-1]+along,p=line(d,0,path)
  const at=x=>({...p,x:p.x+x*cos(p.yaw),z:p.z-x*sin(p.yaw)})
  const clear=x=>{const b=at(x);return accessible(b.x,b.z,.51,b.deck)}
  const span=s=>{let n=0;while(n<2.6&&clear((n+.2)*s))n+=.2;return n}
  const left=span(1),right=span(-1)
  if(min(left,right)<.8)continue
  const sign=left<1.65?-1:right<1.65?1:side
  const start=sign*(sign>0?left:right),end=-sign*(sign>0?right:left)
  const skin=({8:'blooms',13:'cart',16:'steamer'})[zone]||'rack'
  events.push({zone,skin,d,p,at,start,end,sign,visited:new Set(),cart:at(start),rack:at(end)})
 }
 return events
}
function mark(r,e,action){
 ;(r.plays??=[]).push({action,key:e.zone,at:r.time,x:r.p.x,y:r.p.y,z:r.p.z})
}
export function slideGoods(g,racers){
 g.goods??=displays(g.path)
 for(const e of g.goods){
  if(e.done)continue
  if(!e.time){
   if(g.c<e.d-10)continue
   if(g.c>e.d+5){e.done=true;continue}
   e.time=g.time;g.kick=g.time
   for(const r of racers)if(r.p.deck===e.p.deck&&hypot(r.p.x-e.p.x,r.p.z-e.p.z)<23)
    cue(r,e.skin==='rack'?'跳上软垫，或俯身穿衣架！':'跳垫起飞，或俯身躲飞车！',1.32)
  }
  const t=g.time-e.time
  if(t>6){e.done=true;continue}
  const u=min(1,t/.82)
  e.fold=u*u*(3-2*u)
  const pass=min(1,max(0,(t-.85)/1.7))
  e.rack=e.at(e.end+(e.start-e.end)*pass)
  e.lift=e.skin==='rack'?0:.56*sin(Math.PI*pass)
  const x=e.start+(.64*e.sign-e.start)*e.fold
  e.mat=e.at(x)
  if(t<.8||g.round)continue
  for(const r of racers){
   if(e.visited.has(r.slot)||r.p.deck!==e.p.deck||r.speed<1)continue
   const dx=r.p.x-e.p.x,dz=r.p.z-e.p.z
   const forward=dx*sin(e.p.yaw)+dz*cos(e.p.yaw),side=dx*cos(e.p.yaw)-dz*sin(e.p.yaw)
   if(abs(forward)>.95)continue
   const h=r.p.y-e.p.y
   const after=e.owner!=null&&e.owner!==r.slot
   const loaded=r.cushionPass!=null&&e.zone>r.cushionPass
   if(abs(side-x)<1.32&&h>.07&&h<1.96&&!r.grounded){
    e.visited.add(r.slot);e.owner=r.slot;e.bounce=g.time
    r.vy=after?9.32:8.75;r.boost=max(r.boost,loaded?2.8:after?2.4:1.52)
    if(loaded){mark(r,e,'delivery');r.cushionPass=null}
    mark(r,e,after?'rebound':'launch')
    cue(r,loaded?'接力送垫！连跳加速':after?'借垫反超！':'抱枕弹射！')
   }else if(!e.spent&&h<1.15&&hypot(r.p.x-e.rack.x,r.p.z-e.rack.z)<1.02){
    e.visited.add(r.slot)
    if(r.low&&(e.skin==='rack'||e.lift>.31)){
     r.cushionPass=e.zone;e.owner=r.slot;e.bounce=g.time;r.boost=max(r.boost,after?2.5:1.86)
     mark(r,e,after?'counter':'duck');cue(r,after?'低身反超！':'下组跳垫加速！')
    }else if(impact(r,cos(e.p.yaw)*e.sign*4,-sin(e.p.yaw)*e.sign*4,.29,e.skin==='rack'?'套上裙子了！':'被横飞的货车撞了！')){
     e.spent=true;r.impacts++;if(e.skin==='rack')r.costume={at:g.time,type:'dress'};mark(r,e,'rack')
    }
   }
  }
 }
}
