import {passFeet,freeFeet,landFeet} from './footwork.mjs'
import {corgi,bird} from './handling.mjs'
import {scrape} from './wall.mjs'
import {pranks} from './pranks.mjs'
import {strikeChair,flyStep} from './flying.mjs'
import {steerBird} from './dodge.mjs'
import {newStaff,staffStep} from './staff.mjs'
import {contact} from './performance.mjs'
import {laneGap,stopGap,runGap} from './gap.mjs'
import {Pounce,smooth,lead} from './pounce.mjs'
import {nearby,touches,blocked,W,H,tableTop} from './world.mjs'
import {stages,length,point} from './path.mjs'
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const approach=(v,target,delta)=>v+clamp(target-v,-delta,delta)
const sin=Math.sin,cos=Math.cos
const standing=.78,low=.39
export function clear(a,b,layout,ignoreFlying=false,margin=0){
 const flying=ignoreFlying?new Set(Array.from(layout.active,m=>m.id)):undefined
 const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*10)
 for(let i=1;i<n;i++){
  const t=i/n
  const p={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t+.16}
  if(margin?nearby(p.x,p.z,layout).some(o=>touches(p,o,.23+margin)&&o.bottom<p.y+.19&&o.y>p.y):blocked(p,.19,layout,flying))return false
 }
 return true
}
// In a head-on close-up, brake into the two paws. Continuing at chase
// speed would push the interceptor several metres backwards during aim.
export function approachRate(round){
 const stop=round?.meeting
 if(!stop)return 1
 return 1-smooth((round.age-stop.at)/stop.duration)
}
export class Chase{
 constructor(start=0,rng=Math.random,shared=null){
  this.handling=corgi
  this.crowd=shared?.crowd??newStaff()
  this.staffHit=null
  this.start=start;this.mode='run';this.keys=new Set()
  this.choices=shared?.choices??Array.from({length:6},()=>rng()<.5)
  const d=stages[start][1]
  this.p=point(d);this.heading=this.p.yaw
  this.c=d+(start===9?3.95:6.5);this.b=shared?.b??steerBird(this,this.c)
  this.escape=this.time=this.travel=this.speed=this.steer=this.boost=this.drift=this.cool=this.pursuit=this.misses=this.vy=this.bump=0
  this.taunt=0;this.turn=0;this.nextCheck=0;this.gap=this.distance;this.dash=0
  this.hitTime=-10;this.hitPower=this.stuck=this.impacts=this.showTime=0;this.free=1
  this.grounded=true;this.low=false;this.flight=null;this.interruption=0
 }
 get distance(){return Math.hypot(this.b.x-this.p.x,this.b.z-this.p.z)}
 get relative(){return wrap(Math.atan2(this.b.x-this.p.x,this.b.z-this.p.z)-this.p.yaw)}
 // A fixed lateral offset looks increasingly off-axis at close range.
 get closeFactor(){return smooth((3.65-this.distance)/1.65)}
 get tracking(){
  const {p,b}=this
  return !this.taunt&&this.distance<9&&
   (b.x-p.x)*sin(b.yaw)+(b.z-p.z)*cos(b.yaw)>0&&cos(this.heading-b.yaw)>.45
 }
 get eligible(){
  return this.tracking&&this.speed>4&&Math.abs(this.relative)<.8+.52*this.closeFactor
 }
 trackPursuit(dt,actual){
  // Preserve earned time over a brief bump. Never launch while stopped
  // or carry credit through a pass, a U-turn, or an extended obstruction.
  if(this.eligible&&actual>4){
   this.interruption=0
   this.pursuit+=dt
  }else{
   this.interruption+=dt
   if(this.interruption>.12||!this.tracking||this.speed<0)this.pursuit=0
  }
 }
 // A shortcut earns a head-on attempt only inside the bird's actual
 // approach lane. Facing the bird across a hairpin is not sufficient.
 meetsBird(b,reach=2.65){
  const {p,course}=this,dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz)
  if(d>=reach||d<.001||p.deck!==b.deck)return false
  const nx=sin(b.yaw),nz=cos(b.yaw)
  if(dx*nx+dz*nz<.57*d||Math.abs(dx*nz-dz*nx)>1.1)return false
  if(dx*sin(p.yaw)+dz*cos(p.yaw)>-.42*d||cos(p.yaw-b.yaw)>-.25)return false
  const wet=course?.zones[this.nav.i].wet
  if(course&&(Math.abs(this.nav.i-b.i)>1||!!wet!==!!course.zones[b.i]?.wet))return false
  if(Math.abs(p.y-b.y)>=(wet?.68:.45))return false
  if(wet&&(Math.abs(sin((b.roll||0)*.5))>.32||Math.abs(b.pitch+this.pitch)>.56))return false
  if(!(this.lineClear?this.lineClear(p,b):clear(p,b,this.crowd.layout)))return false
  for(let s=.14;s<d;s+=.16){
   const u=s/d
   if(!freeFeet(this,p.x-dx*u,p.z-dz*u,p.y+(b.y-p.y)*u))return false
  }
  return true
 }
 get intercept(){
  return !this.absent&&!this.flight&&!this.cool&&!this.taunt&&this.grounded&&!this.low&&this.meetsBird(this.b)
 }
 get ready(){return this.canLaunch(3.65)}
 canLaunch(range){return !this.launchBlock(range)}
 launchBlock(range=3.65){
  if(this.flight||this.distance>=range)return 'range'
  if(this.cool)return 'cool'
  if(!this.grounded)return 'air'
  if(this.low)return 'low'
  if(Math.abs(this.p.y-this.b.y)>=(this.course?.zones[this.nav.i].wet?.83:.45))return 'level'
  if(this.intercept)return null
  if(!this.tracking)return 'behind'
  if(this.speed<=4)return 'speed'
  if(!this.eligible)return 'aim'
  if(!(this.lineClear?this.lineClear(this.p,this.b):clear(this.p,this.b,this.crowd.layout)))return 'blocked'
  // Hold off launching if the next sliver of bird movement would
  // immediately put a chair or desk across the take-off line.
  if(!this.lineClear&&!clear(this.p,{...this.b,x:this.b.x+.25*sin(this.b.yaw),z:this.b.z+.25*cos(this.b.yaw)},this.crowd.layout,false,.055))return 'blocked'
  if(this.interruption||this.pursuit<=.62-.42*this.closeFactor)return 'follow'
  return null
 }
 press(k){
  if(this.keys.has(k)||this.mode!=='run')return
  this.keys.add(k)
  if(this.flight){
   if(k==='Space')this.flight.strike()
   return
  }
  if(this.start===9&&!this.time&&(k==="KeyW"||k==="ArrowUp"))this.speed=9
  if(k==='Space'&&this.grounded&&!this.low){
   this.vy=this.handling.jump;this.grounded=false
  }
 }
 release(k){this.keys.delete(k)}
 advanceFlight(real){
  const f=this.flight
  f.step(real)
  const a=f.from,b=f.target,hit=f.result==='hit'
  // Extend the launch in slow motion. Only the press on the visible orb decides the result.
  const reach=Math.max(0,f.range-.4)/f.range
  const glide=reach*(.71*smooth(f.age/lead)+.06*(1-f.left))
  const land=smooth(f.elapsed/.46)
  const t=glide+(reach*(hit?1:.78)-glide)*land
  const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
  const y=a.y+(b.y-a.y)*t+(.32+.055*(1-f.left))*smooth(f.age/lead)*(1-land)
  if(freeFeet(this,x,z,y)&&!blocked({x,y,z},standing,this.crowd.layout)){
   this.travel+=Math.hypot(x-this.p.x,z-this.p.z)
   Object.assign(this.p,{x,z,y})
  }
  if(!f.result)return
  if(!hit){
   const next=Math.min(length,this.c+Math.min(real,Math.max(0,.65-f.elapsed+real))*5.4)
   if(next>this.c)this.b=steerBird(this,next,5.4)
   this.c=next
  }
  if(f.elapsed<.78)return
  if(hit){this.mode='win';return}
  this.misses++;this.cool=1.25;this.speed=4.2;this.pursuit=0
  this.flight=null;this.grounded=false;this.vy=0
  if(this.c>=length)this.mode='lost'
 }
 move(dt){
  const p=this.p,oldY=p.y
  const height=this.low?low:standing
  this.vy-=18*dt
  let y=Math.max(0,p.y+this.vy*dt)
  this.grounded=false
  for(const o of nearby(p.x,p.z,this.crowd.layout)){
   if(!touches(p,o))continue
   if(oldY>=o.y-.00001&&y<=o.y){y=o.y;this.vy=0;this.grounded=true}
   if(oldY+height<=o.bottom&&y+height>o.bottom){y=o.bottom-height;this.vy=0}
  }
  if(y===0){this.grounded=true;this.vy=0}
  p.y=y
  landFeet(this,oldY,e=>{e.hit=e.reaction=this.crowd.time;this.penalize(.43)})
  // A ricochet may land on a runner. Allow leaving only that loose
  // chair while every other chair, desk and wall remains solid.
  let exiting
  if(this.crowd.layout.loose.size){
   for(const o of nearby(p.x,p.z,this.crowd.layout)){
    if(o.loose&&touches(p,o)&&o.y>p.y+.001&&o.bottom<p.y+height-.001){
     exiting??=new Set()
     exiting.add(o.seatId)
    }
   }
  }
  const v=this.speed
  const a=this.heading
  const x=p.x,z=p.z
  const tossed=strikeChair(this.crowd.layout,p,height,a+(v<0?Math.PI:0),Math.abs(v),dt,this.handling.strike)
  // Preserve tangential steering along the glass, including while airborne.
  const front=z+cos(a)*v*dt
  const limit=this.officeLimit
  let lateral=sin(a)*v*dt
  if(limit&&front>limit(x)&&front>z)lateral=clamp(lateral,-2.4*dt,2.4*dt)
  p.x=clamp(x+lateral,.3,W-.3)
  if(blocked(p,height,this.crowd.layout,exiting)||(p.z>H-.3&&(p.x<55.4||p.x>72.6)))p.x=x
  p.z=clamp(front,.3,p.x>=55.4&&p.x<=72.6?88:H-.3)
  if(limit)p.z=Math.min(p.z,limit(p.x))
  if(blocked(p,height,this.crowd.layout,exiting))p.z=z
  const gas=this.keys.has('KeyW')||this.keys.has('ArrowUp')
  let moved=Math.hypot(p.x-x,p.z-z)
  // Keep the player's turn when already steering cleanly past a corner.
  const turning=Math.abs(this.steer)>.1&&moved>v*dt*.9
  const rubbing=gas&&v>0&&this.grounded&&!tossed&&!exiting&&!turning&&
   (moved<v*dt-1e-10||this.rubbing)&&scrape(this,x,z,height,dt)
  this.rubbing=rubbing
  if(rubbing){
   moved=Math.hypot(p.x-x,p.z-z)
   this.speed=moved/dt
   this.bump=this.stuck=0
  }
  const pass=passFeet(this,x,z,p.x,p.z,(u,w)=>u>=.3&&u<=W-.3&&w>=.3&&w<=H-.3&&!blocked({x:u,z:w,y:p.y},height,this.crowd.layout,exiting))
  if(pass){Object.assign(p,pass);moved=Math.hypot(p.x-x,p.z-z)}
  const lastHits=this.impacts,wasStuck=this.stuck
  contact(this,dt,rubbing?moved:Math.abs(v*dt),moved,gas)
  if(tossed){
   this.hitChair=true;this.tossTime=this.time
   if(lastHits===this.impacts){this.impacts++;this.hitTime=this.time;this.hitPower=Math.min(1,Math.abs(v)/9)}
  }else if(this.impacts!==lastHits||(!wasStuck&&this.stuck)){
   // Test the attempted move, not the nearest chair behind the pet.
   const front={x:x+sin(a)*v*dt,z:z+cos(a)*v*dt}
   this.hitChair=nearby(x,z,this.crowd.layout).some(o=>o.chair&&touches(front,o)&&o.bottom<y+height&&o.y>y+.001)
  }
  if(!rubbing&&!pass&&moved<Math.abs(v*dt)*.45){
   if(Math.abs(v)>2)this.bump=.36
   this.speed=approach(this.speed,0,38*dt)
  }
  if(!tossed&&!moved&&gas&&!rubbing)this.speed=0
  this.travel+=moved
  return moved/dt
 }
 step(real){
  if(this.mode!=='run')return
  this.time+=real
  if(this.flight)return this.advanceFlight(real)
  const dt=real
  flyStep(this.crowd,dt,this.b)
  const intent=this.drive(dt)
  this.penalize(staffStep(this.crowd,dt,this.p,this.b,intent.moving,intent.speed,intent.heading))
  const before=this.c
  this.runBird(dt)
  pranks(this,[this],before)
  this.trackPursuit(dt,intent.actual)
  if(this.c>=length)this.mode='lost'
  else if(this.ready)this.flight=new Pounce(this.p,this.b)
 }
 drive(dt){
  const h=this.handling
  const K=this.keys,held=(...keys)=>keys.some(k=>K.has(k))
  const gas=held('KeyW','ArrowUp'),brake=held('KeyS','ArrowDown')
  const turn=+held('KeyA','ArrowLeft')-held('KeyD','ArrowRight')
  for(const k of ['boost','cool','bump'])this[k]=Math.max(0,this[k]-dt)
  this.low=(held('KeyC','ControlLeft')&&this.grounded)||!this.course&&this.zone!=='mall'&&blocked(this.p,standing,this.crowd.layout)
  const slide=held('ShiftLeft','ShiftRight')&&this.speed>4&&this.grounded
  if(slide&&turn)this.drift=Math.min(1.3,this.drift+dt)
  if(!slide){
   if(this.drift>.35)this.boost=(.45+this.drift*.58)*h.boostTime
   this.drift=0
  }
  this.steer=approach(this.steer,turn,dt*(turn?h.steer:11))
  const slip=this.prank?.kind==='coffee'?clamp(1-(this.time-this.prank.time)/.52):0
  if(slip)this.heading+=slip*this.prank.side*dt*2.1
  const yawRate=(slide?h.driftTurn:(2.95-.095*Math.abs(this.speed))*h.turn)*(this.grounded?1:.65)
  this.p.yaw+=this.steer*yawRate*dt*(this.speed<-.5?-1:1)
  this.heading+=wrap(this.p.yaw-this.heading)*(1-Math.exp(-dt*(slip?3:slide?6.5:h.grip)))
  const max=this.time<this.recoverUntil?4.2:this.boost?h.boost:this.low?h.top*.9:h.top
  const target=brake?-3.7:gas?max-(slide?h.slideLoss:h.corner)*Math.abs(this.steer):0
  const recovering=this.staffHit&&this.time-this.staffHit.time<h.recover
  // Soften acceleration briefly, without restricting braking or turning.
  const power=recovering&&target*this.speed>0&&Math.abs(target)>Math.abs(this.speed)?.25:1
  this.speed=approach(this.speed,target,dt*(brake&&this.speed>0?21:gas?h.accel:8)*power)
  const approachSpeed=this.speed
  const actual=this.move(dt)
  return {p:this.p,actual,moving:actual>.55||this.bump>0,
   speed:Math.abs(approachSpeed),heading:this.heading+(approachSpeed<0?Math.PI:0)}
 }
 penalize(loss){
  if(loss&&Math.abs(this.speed)>.55){
   const before=Math.abs(this.speed)
   this.speed*=1-loss
   this.staffHit={time:this.time,before,after:Math.abs(this.speed)}
   this.boost=this.drift=0
  }
 }
 runBird(dt,runners=[this]){
  this.dash=Math.max(0,this.dash-dt)
  if(this.time>=this.nextCheck){
   this.nextCheck=this.time+.05
   for(const r of runners)r.gap=laneGap(r.p,this.b,this.c)
   if(runners.length===1&&runners[0]!==this){this.p=runners[0].p;this.gap=runners[0].gap}
   if(runners.length>1){
    const [u,v]=runners
    const nearest=u.gap<v.gap||u.gap===v.gap&&(u.p.x<v.p.x||u.p.x===v.p.x&&u.p.z<v.p.z)?u:v
    this.p=nearest.p
    this.gap=nearest.gap
   }
   if(this.taunt&&this.gap<=runGap){
    this.taunt=0;this.escape=this.dash=1.05
   }else if(!this.taunt&&!this.round&&(!this.escape||this.breakaway)&&this.gap>=stopGap){
    // Finish any jump before stopping. Keep the bird on the same route point.
    if(this.b.y===0||this.b.y===tableTop){
     this.breakaway=false;this.taunt=dt;this.pursuit=0
    }
   }
  }
  if(this.taunt){
   this.taunt+=dt
   const facing=Math.atan2(this.p.x-this.b.x,this.p.z-this.b.z)
   this.turn+=clamp(wrap(facing-this.b.yaw-this.turn),-dt*12,dt*12)
   return
  }
  this.showTime+=dt
  this.turn=approach(wrap(this.turn),0,dt*24)
  // A runner waiting or overtaking on the next stretch triggers a short dash.
  this.escape=Math.max(0,this.escape-dt)
  if(!this.escape)for(const r of runners){
   if(r.distance>=10)continue
   for(let d=2;d<=10;d+=.75){
    const q=point(this.c+d)
    if(Math.hypot(q.x-r.p.x,q.z-r.p.z)<1.5){
     this.escape=1.45
     break
    }
   }
  }
  const pace=this.breakaway?bird.getaway:this.escape?bird.burst:bird.top
  const next=Math.min(length,this.c+pace*dt*approachRate(this.round))
  this.b=steerBird(this,next,pace)
  this.c=next
 }
}
