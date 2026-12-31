import {missed,keepOutcome} from './fairness.mjs'
import {freeFeet} from './footwork.mjs'
import {machines} from './early.mjs'
import {pranks} from './pranks.mjs'
import {incoming,bumpPair} from './contest.mjs'
import {Chase,clear} from './sim.mjs'
import {staffGroup} from './staff.mjs'
import {flyStep,resolveChairs} from './flying.mjs'
import {length} from './path.mjs'
import {Pounce,lead,duration,inside,smooth} from './pounce.mjs'
import {blocked,touches,nearby} from './world.mjs'

const left=['KeyW','KeyS','KeyA','KeyD','ShiftLeft','Space','KeyC']
const right=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftRight','Enter','Backslash']
export const controls=[left,right]
export function binding(code,key=''){
 if(code==='ControlLeft')return [0,'KeyC']
 if(code==='NumpadEnter')return [1,'Space']
 if(['IntlYen','IntlBackslash','IntlRo'].includes(code)||key==='、')return [1,'KeyC']
 for(let i=0;i<2;i++){
  const index=controls[i].indexOf(code)
  if(index>=0)return [i,left[index]]
 }
}
class Attempt extends Pounce{
 constructor(p,b,clock){
  super(p,b)
  this.clock=clock
  this.entry=clock.age
 }
 get active(){return this.age>=lead&&!this.result}
 get offset(){return this.locked??this.clock.offset}
 get approaching(){return this.clock.approaching}
 get left(){return this.clock.left}
}

// The bird escaped before the other player fired. Release both cameras,
// but only count attempts that actually failed.
export function landMiss(r){
 if(missed(r.flight))r.misses++
 r.flight=null;r.grounded=false;r.vy=0;r.pursuit=0;r.cool=1.25
}
// Closely follow the moving bird during the slow shot. A miss releases
// the runner at their current location, never back at the takeoff point.
export function glide(r,b,real){
 const f=r.flight
 if(f.result)f.elapsed+=real
 else f.age=f.clock.age-f.entry
 const rise=smooth(f.age/lead),land=smooth(f.elapsed/.46)
 const hit=f.result==='hit'
 if(!f.result||hit){
  const q=rise*(.72+.055*(1-f.left))
  const trail=f.front?f.range+(Math.min(.92,f.range)-f.range)*rise:(1-q)*f.range
  const d=trail+(.43-trail)*land
  f.target={...b}
  const x=b.x-Math.sin(f.yaw)*d,z=b.z-Math.cos(f.yaw)*d
  let y=f.from.y+(b.y-f.from.y)*rise+.36*rise*(1-land)
  // Follow a ducking bird through a low opening. The same post and
  // wall tests still apply to both the line and every actual step.
  if(r.course&&!r.course.zones[r.nav.i].wet){
   const floor=r.floor
   r.low=!!(b.low||r.underBar)&&Math.abs(b.y-floor)<.12
   if(r.low){
    y=floor
    if(r.p.y>floor&&r.p.y-floor<=.38)r.p.y=Math.max(floor,r.p.y-real*3)
   }
  }
  const layout=r.crowd.layout
  // A tossed chair can cross the line during wind-up. Slide along its
  // edge, keeping all movement collision-checked, and recheck at aim time.
  const move=to=>{
   // A clear chase line under a desk can still clip the decorative
   // crest of the pounce. Lower just that arc before reaching the edge.
   if(!r.canMove){
    const floor=f.from.y+(b.y-f.from.y)*rise
    for(const o of nearby(to.x,to.z,layout)){
     if(o.bottom>=floor+.78&&touches(to,o,.45))to.y=Math.min(to.y,o.bottom-.79)
    }
    to.y=Math.max(floor,to.y)
   }
   if(!freeFeet(r,to.x,to.z,to.y))return false
   if(r.canMove?!r.canMove(to.x,to.z)||!r.lineClear(r.p,to):blocked(to,.78,layout)||!clear(r.p,to,layout))return false
   r.travel+=Math.hypot(r.p.x-to.x,r.p.z-to.z)
   Object.assign(r.p,to)
   return true
  }
  const dodging=!f.active&&!hit&&layout.active.size>0
  if(!move({x,y,z})&&dodging&&!move({x,y,z:r.p.z}))move({x:r.p.x,y,z})
  if(!hit&&(r.distance>f.range+.35||!(r.lineClear?r.lineClear(r.p,b):clear(r.p,b,layout,dodging))))f.result='blocked'
 }else{
  let y=Math.max(r.groundAt?.(r.p.x,r.p.z)??0,r.p.y-1.25*real)
  for(const o of nearby(r.p.x,r.p.z,r.crowd.layout))
   if(touches(r.p,o)&&o.y<=r.p.y+.001)y=Math.max(y,o.y)
  r.p.y=y
  if(f.elapsed>.64){
   landMiss(r);r.speed=4.2
  }
 }
}
export class Duo extends Chase{
 constructor(start=0,rng=Math.random,swap=false){
  super(start,rng)
  this.runners=[0,1].map(i=>{
   const r=new Chase(start,rng,this)
   const span=start===0||start===8?1.1:start===6?.63:.78
   const offset=(i===Number(swap)?1:-1)*span
   r.p.x+=offset*Math.cos(r.p.yaw)
   r.p.z-=offset*Math.sin(r.p.yaw)
   r.slot=i
   return r
  })
  this.crowd.layout.strikes=new Map()
  this.round=null;this.winners=[];this.real=0;this.volley=0
 }
 // A press refers to the orb last presented by this viewport. Collect
 // both edges before awarding anything, independent of keyboard order.
 input(i,key,down,stamp=this.real,seen){
  const r=this.runners[i]
  if(!down){r.release(key);return}
  if(this.mode!=='run'||this.winners.length||r.keys.has(key))return
  const f=r.flight
  if(key==='Space'&&f){
   r.keys.add(key)
   if(f.active&&!f.shot&&(seen===undefined||seen===f)){
    const offset=seen?f.shown:f.offset
    if(Number.isFinite(offset))f.shot={stamp,offset}
   }
  }else{
   if(this.start===9&&key==='KeyW'&&!r.started&&r.time<.2){
    r.started=true;r.speed=9
   }
   r.press(key)
  }
 }
 decide(){
  const hits=[]
  for(const r of this.runners){
   const f=r.flight
   if(!f?.shot||f.result)continue
   f.locked=f.shot.offset
   if(inside(f.locked))hits.push(r)
   else f.result='miss'
  }
  if(!hits.length)return
  const byTime=(a,b)=>a.flight.shot.stamp-b.flight.shot.stamp||Math.abs(a.flight.locked)-Math.abs(b.flight.locked)
  hits.sort(byTime)
  for(const r of hits)if(!byTime(r,hits[0]))this.winners.push(r.slot)
  for(const r of this.runners)if(r.flight&&!r.flight.result)r.flight.result=this.winners.includes(r.slot)?'hit':'late'
  for(const r of this.runners)keepOutcome(r)
  this.flight=hits[0].flight
 }
 join(r){
  if(!this.round){
   this.round=new Pounce(r.p,this.b,r.course?.id)
   this.volley++
  }
  if(r.volley===this.volley||this.round.age>duration-.52)return
  r.volley=this.volley
  const front=r.intercept
  r.flight=new Attempt(r.p,this.b,this.round)
  if(front){
   r.flight.front=true
   this.round.meeting??={at:this.round.age,duration:Math.max(.001,Math.min(lead,.19*(r.flight.range-.93)))}
  }
  r.boost=r.drift=0
 }
 step(real){
  if(this.mode!=='run')return
  this.real+=real
  if(!this.winners.length)this.decide()
  if(this.winners.length){
   for(const r of this.runners)if(r.flight)glide(r,this.b,real)
   if(this.flight.elapsed>=(this.runners.length===1?.78:1.05))this.mode='win'
   return
  }
  const dt=real*(this.round?.3:1)
  this.time+=dt
  if(this.round){
   this.round.step(real)
   if(this.round.result)for(const r of this.runners)if(r.flight&&!r.flight.result)r.flight.result='timeout'
  }
  flyStep(this.crowd,dt,this.b)
  for(const r of this.runners)r.time=this.time
  incoming(this)
  const intents=this.runners.map(r=>{
   return r.flight?{p:r.p,moving:false,actual:0,speed:0,heading:r.heading}:r.drive(dt)
  })
  if(this.runners.length>1&&!this.runners.some(r=>r.absent))bumpPair(this,dt)
  resolveChairs(this.crowd.layout)
  const loss=staffGroup(this.crowd,dt,this.b,intents)
  const before=this.c
  if(!this.lock)this.runBird(dt,this.runners)
  pranks(this,this.runners,before)
  if(this.origin)machines(this,before)
  if(this.origin&&this.c>=this.officeLine){this.seal();this.c=this.officeLine}
  if(this.c>=length&&!this.round){this.mode='lost';return}
  const range=this.round?4.55:3.65
  for(const [i,r] of this.runners.entries()){
   r.penalize(loss[i])
   for(const k of ['taunt','turn','dash','escape','showTime','b','c'])r[k]=this[k]
   if(r.flight)glide(r,this.b,real)
   else{
    r.trackPursuit(dt,intents[i].actual)
    if(r.canLaunch(range))this.join(r)
   }
  }
  this.resetRound()
 }
 resetRound(){
  if(this.round&&!this.runners.some(r=>r.flight&&!r.flight.result)){
   const [a,b]=this.runners
   const missed=r=>r.flight?.result==='miss'&&r.flight.elapsed<.22
   if(b&&missed(a)&&missed(b)&&Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z)<.7&&Math.abs(a.p.y-b.p.y)<.45){
    this.duckTime=this.time
    for(const r of this.runners){
     r.flight.tangle=true
     r.hitTime=this.time;r.hitPower=.77
    }
   }
   this.round=null
  }
 }
}
