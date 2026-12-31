import {staffGroup} from './staff.mjs'
import {passFeet,landFeet} from './footwork.mjs'
import {mallBoost} from './early.mjs'
import {corgi,cat,bird} from './handling.mjs'
import {progress,actions,local,changeDeck,section,zones} from './mall-plan.mjs'
import {gateAt,nearby as mallFixtures} from './mall-fixtures.mjs'
import {Duo,glide,landMiss} from './duo.mjs'
import {Chase,clamp,wrap,approachRate} from './sim.mjs'
import {length,stages,point} from './path.mjs'
import {bumpPair,cue} from './contest.mjs'
import {smooth} from './pounce.mjs'
import {flyStep,resolveChairs} from './flying.mjs'
import {stock,mayhem,shoppers,shoppersStep,passItOn,tossStep} from './mayhem.mjs'
import {drillLane,aimedAtWindow,officeLimit,liftCar,forkTime,itinerary,line,rail,stage,plans,trackHazards,floorAt,accessible,aisleClear,terminus,finish,X,Z,gate,offset,inLobby,crossing,birdRail,departure,takeoff,seated,jumpProgress,boardPose} from './course.mjs'
const {sin,cos,abs,hypot,max,min}=Math
export const first=stages.length,foyer=first+plans.length,practice=foyer+1
function enter(r,x,z){
 const p=r.p
 if(!accessible(x,z,.48,p.deck))return false
 const o=gateAt(x,z,p.deck)
 if(!o)return true
 const y=p.y-floorAt(p.x,p.z,p.deck)
 if(o.jump)return y>=.56||gateAt(p.x,p.z,p.deck)===o&&y>=.54
 const lateral=abs((x-o.x)*o.dz-(z-o.z)*o.dx),along=abs((x-o.x)*o.dx+(z-o.z)*o.dz)
 return r.low&&y<.15&&hypot(lateral-(o.half-.12),along-o.depth*.32)>.46
}
// A circular footprint can reject *both* axis steps on a rounded box corner.
// Keep only the forward tangent, never steer or skip a gate to find a route.
function skimCorner(r,dt,nx,nz){
 const {x,z,deck}=r.p,dx=sin(r.heading),dz=cos(r.heading)
 for(const o of mallFixtures(x,z,deck)){
  const a=x-clamp(x,o.x-o.w,o.x+o.w),b=z-clamp(z,o.z-o.h,o.z+o.h)
  if(!a||!b||a*dx+b*dz>=0)continue
  const d=hypot(a,b)
  if(d>.48+r.speed*dt||hypot(max(0,abs(nx-o.x)-o.w),max(0,abs(nz-o.z)-o.h))>=.48)continue
  const forward=(dx*b-dz*a)/d
  if(abs(forward)<.14)continue
  const step=clamp(r.speed*forward,-2.4,2.4)*dt/d
  const tx=x+b*step,tz=z-a*step
  if(!enter(r,tx,tz))continue
  r.p.x=tx;r.p.z=tz
  return true
 }
 return false
}
function mallMove(dt){
 const {p,heading:a}=this
 mallBoost(this,dt)
 const oldY=p.y,old=floorAt(p.x,p.z,p.deck),x=p.x,z=p.z
 const [u,v]=local(x,z)
 const belt=u>139&&u<146&&v>91&&v<109&&this.grounded
 const target=this.speed*dt,shove=this.shove||{x:0,z:0}
 const nx=x+sin(a)*target+(shove.x-(belt?1.9:0))*dt,nz=z+cos(a)*target+shove.z*dt
 const lastGate=gateAt(x,z,p.deck)
 if(lastGate&&!lastGate.jump)this.low=true
 if(enter(this,nx,z))p.x=nx
 if(enter(this,p.x,nz))p.z=nz
 const pinned=hypot(p.x-x,p.z-z)<1e-9
 this.heldAtWall=pinned?(this.heldAtWall||0)+dt:0
 if(this.heldAtWall>.09&&this.grounded&&!belt&&!lastGate&&this.speed>0&&this.keys.has('KeyW')&&
    !this.keys.has('KeyA')&&!this.keys.has('KeyD')&&hypot(shove.x,shove.z)<.01)
  skimCorner(this,dt,nx,nz)
 const react=e=>{
  e.side=(e.x-x)*cos(a)-(e.z-z)*sin(a)>0?1:-1
  if(this.time-e.hit>1.42){e.hit=this.time;e.fall=true}
  this.penalize(.43);this.hitTime=this.time;this.hitPower=.8;this.impacts++;this.hitChair=false
  cue(this,'撞到顾客！减速')
 }
 const pass=passFeet(this,x,z,p.x,p.z,(u,v)=>enter(this,u,v),react)
 if(pass)Object.assign(p,pass)
 changeDeck(p)
 const o=gateAt(p.x,p.z,p.deck)
 const ground=floorAt(p.x,p.z,p.deck)
 if(this.grounded)p.y+=ground-old
 this.vy-=18*dt;p.y+=this.vy*dt
 const support=ground+(o?.jump?.57:0)
 this.grounded=p.y<=support
 if(this.grounded){p.y=support;this.vy=0}
 landFeet(this,oldY,react)
 const moved=hypot(p.x-x,p.z-z)
 if(moved<abs(target)*.24){
  if(!this.bump&&abs(this.speed)>3){this.hitPower=.72;this.hitTime=this.time;this.impacts++}
  this.bump=.24;this.speed=moved<1e-9&&this.heldAtWall>.15?0:this.speed*.92
 }
 this.groundSpeed=moved/dt
 this.travel+=moved
 return moved/dt
}
function land(r,d,l,path){
 r.zone='mall';r.ride=null;r.p=line(d,l,path)
 r.heading=r.p.yaw;r.grounded=true;r.vy=r.pursuit=r.steer=r.drift=0
 r.move=mallMove;r.canMove=(x,z)=>enter(r,x,z);r.lineClear=aisleClear;r.groundAt=(x,z)=>floorAt(x,z,r.p.deck);r.hitChair=false;r.rubbing=false;r.shove=null
}
function board(r,span,fromLobby=false){
 const t=fromLobby?takeoff:0
 const entry=fromLobby?{lane:(r.p.x-gate.x)/2.1,yaw:wrap(r.p.yaw),z:r.p.z-gate.z,height:r.p.y}:null
 r.zone='coaster';r.ride={t,lane:entry?.lane??span,target:span,span,hop:0,slow:0,entry,leap:!!r.windowJump}
 if(fromLobby){
  r.p={x:r.p.x-offset.x,y:r.p.y-offset.y,z:r.p.z-offset.z,yaw:r.p.yaw,angle:0}
  r.grounded=false;r.vy=8
 }else{
  r.p=rail(0,span);r.speed=0;r.grounded=true;r.vy=r.heading=0
 }
 r.steer=r.boost=r.drift=r.cool=r.pursuit=r.stuck=0
 r.flight=null;r.low=false;r.shove=null;r.prank=null
}
function approach(r){
 return !r.flight&&r.p.z>=gate.z-5.5&&aimedAtWindow(r)
}
export function driveLobby(r,dt){
 const intent=r.drive(dt)
 r.penalize(staffGroup(r.crowd,dt,r.b,[intent])[0])
}
export function checkExit(g,r){
 if(r.zone!=='office')return
 // Also constrain a shove or scrape applied after the regular drive step.
 r.p.z=min(r.p.z,officeLimit(r.p.x))
 if(!approach(r)||r.time>r.windowUntil)r.windowJump=false
 if(r.p.z<gate.z||!approach(r)||!r.grounded)return
 // Forward input can launch from rest on the open sill after waiting.
 if(!g.extended||!r.keys.has('KeyW')||r.speed<0||r.keys.has('KeyS'))return
 board(r,r.side,true)
 r.b=g.b
 r.windowJump=false
}
function rideKey(r,key){
 const q=r.ride
 if(key==='Space'){
  if(q.t<seated){if(q.t<takeoff)q.leap=true}
  else if(q.t>16&&q.t<forkTime)q.fly=true
  else if([2,3,5,7].includes(stage(q.t))&&!q.hop)q.hop=.72
 }
 if(key==='KeyA'||key==='KeyD'){
  const dir=key==='KeyA'?1:-1
  if(q.t<1.56||q.t>18.4)return
  q.target=clamp(q.target+dir,-1,1)
 }
}
// Finish each physical jump on an integer lane before starting the next.
// Loop entries and exits do not interrupt a jump or clear a queued lane.
function switchRail(q,dt){
 const duration=.48
 q.delay=max(0,(q.delay||0)-dt)
 if(!q.cross&&!q.delay&&q.target!==q.lane){
  const t=q.t
  if(t<seated||t>18.82)return
  q.cross={from:q.lane,to:q.lane+Math.sign(q.target-q.lane),age:0}
 }
 if(!q.cross)return
 const j=q.cross
 j.age+=j.returning?-dt:dt
 const h=crossing(j.from,j.to,j.age/duration)
 q.lane=h.lane
 if(j.age>=duration||j.age<=0){q.lane=j.returning?j.from:j.to;q.cross=null;q.settle=.16}
 return h
}
// Compare progress in the track plane, not world Z (it reverses twice
// per loop). A stopped player still has a car parked on the launch rail.
function railGap(t,u){
 const a=rail(t),b=rail(u)
 return hypot(a.y-b.y,a.z-b.z)
}
function followCar(g,r,next){
 const q=r.ride,lead=g.runners[1-r.slot]?.ride
 if(!lead||q.t<seated||q.t>=lead.t||lead.t-q.t>.38||abs(lead.lane-q.lane)>.85)return next
 if(railGap(next,lead.t)>2.18)return next
 // Never move a car backwards. If already side by side, allow both
 // cars to keep their momentum while their jumps reverse.
 if(railGap(q.t,lead.t)<1.95&&abs(lead.lane-q.lane)>.68)return next
 return q.t
}
export function advanceCar(g,r,dt){
 const q=r.ride,old=q.t
 const gas=r.keys.has('KeyW'),brake=r.keys.has('KeyS')
 q.slow=max(0,q.slow-dt);q.hop=max(0,q.hop-dt)
 const rate=old<takeoff?(gas?1:0):old<seated?(q.leap?1.15:1):brake?.62:gas?1.04:.91
 q.t=followCar(g,r,min(terminus,old+dt*rate*(q.slow?.54:1)))
 const i=stage(q.t),u=jumpProgress(q.t)
 if(q.entry&&old<seated){
  q.lane=u>=1?q.span:q.entry.lane+(q.span-q.entry.lane)*smooth(u)
 }
 q.settle=max(0,(q.settle||0)-dt)
 const cross=switchRail(q,dt)
 if(old<forkTime&&q.t>=forkTime&&!q.fly){q.slow=.86;cue(r,'下层轨道接回！')}
 const p=rail(q.t,q.lane,!q.fly)
 if(i===1){
  boardPose(p,q.t)
  const remaining=1-smooth(u)
  if(q.entry){
   // A driver who has slid back into the opening may be closer to
   // the sill. Rise first so the front paws clear it before travelling.
   p.z+=q.entry.z*(1-u)**4
   p.y+=q.entry.height*remaining
   p.yaw=q.entry.yaw*remaining
  }
  r.grounded=false;r.vy=(1-2*u)*8
 }else if(i>1){r.grounded=true;r.vy=0}
 r.heading=p.yaw
 const lift=max(cross?.lift||0,sin(Math.PI*q.hop/.72)*1.26)
 liftCar(p,lift-.045*sin(Math.PI*q.settle/.16),cross?.bank)
 for(const o of g.hazards){
  if(o.hit||old>=o.t||q.t<o.t||abs(q.lane-o.lane)>.56)continue
  if(o.type==='block'&&lift>.59){cue(r,'凌空越过！');continue}
  o.hit={time:g.time,side:q.lane>o.lane?1:-1}
  r.hitTime=g.time;r.hitPower=1;r.impacts++;q.slow=.78;g.stats.rail++
  cue(r,o.type==='bag'?'购物袋炸开！':o.type==='sign'?'广告牌起飞！':'撞翻挡板！')
 }
 // Compare rider to rider when the simulation origin moves to the axles.
 const seat=old<1.56&&q.t>=1.56?.54:0
 const moved=hypot(p.x-r.p.x,p.y+seat-r.p.y,p.z-r.p.z)
 r.speed=moved/dt
 r.travel+=moved;r.p=p
 if(q.t>=terminus){
  land(r,0,q.lane*2.1);r.speed=r.handling.top;r.grounded=false;r.p.y+=.54;r.vy=2.25;r.cool=.49;r.arrival=g.time;r.exitLane=q.lane
  cue(r,'落地！自由转向追上撒旦',1.15)
 }
}
function carContact(g){
 const [a,b]=g.runners
 if(!b||!a.ride&&!b.ride)return
 const cars=[a,b].map(r=>r.ride?.t>=seated?r.ride:r.zone==='mall'?null:{t:seated,lane:r.ride?.span??r.side,parked:true})
 const [u,v]=cars
 if(!u||!v||u.parked&&v.parked||abs(u.t-v.t)>.38||abs(u.lane-v.lane)*2.1>1.82||railGap(u.t,v.t)>2.55)return
 // Reverse the active arc at its current phase, not just its destination.
 // An occupied lane has priority. Simultaneous inward jumps both recoil.
 let bounced=false
 for(const [q,other] of [[u,v],[v,u]]){
  const j=q.cross
  if(!j||j.returning||(j.to-j.from)*(other.lane-q.lane)<=0)continue
  j.returning=true
  if(q.target===j.to)q.target=j.from
  q.delay=.48
  bounced=true
 }
 if(g.contactUntil>g.time||!bounced&&abs(u.lane-v.lane)>.65)return
 for(const r of [a,b]){
  const q=r.ride
  if(!q||q.t<seated)continue
  q.slow=max(q.slow,q.t<max(u.t,v.t)?.46:.14)
  r.hitTime=g.time;r.impacts++;r.hitPower=.74;cue(r,bounced?'抢道碰撞！弹回原轨':'追尾减速！')
 }
 g.contactUntil=g.time+.64;g.stats.sideswipe++
}
export class Journey extends Duo{
 get swapped(){return this._swapped}
 set swapped(value){
  this._swapped=!!value
  for(const r of this.runners)r.handling=!!r.slot===this._swapped?corgi:cat
 }
 constructor(start,dual,side,rng=Math.random){
  super(start<first?start:0,rng,side)
  this.start=start;this.side=side;this.dual=dual
  this.forks=Array.from({length:18},()=>rng()<.5)
  this.recreate=r=>{
   const replay=new Journey(start,dual,side,r)
   replay.swapped=this.swapped
   replay.forks=this.forks.slice()
   if(replay.extended)replay.extend(start===practice?0:plans[start-first][1])
   return replay
  }
  if(!dual){
   this.runners.length=1
   this.runners[0].p={...this.p}
  }
  for(const r of this.runners){r.zone='office';r.officeLimit=officeLimit}
  this.swapped=false
  if(start===foyer){
   this.c=departure-2.6
   this.b=point(this.c)
   for(const [i,r] of this.runners.entries()){
    const shift=dual?(i===Number(side)?.9:-.9):0
    r.p={x:gate.x+shift,y:0,z:70.7,yaw:0};r.heading=0;r.b=this.b;r.c=this.c
   }
   this.p=this.runners[0].p
  }else if(start>=first)this.extend(start===practice?0:plans[start-first][1])
 }
 extend(d){
  this.mode='run';this.extended=true;this.round=this.flight=null
  this.hazards=trackHazards.map(o=>({...o}))
  this.path=itinerary(this.forks);this.finish=this.path.finish
  if(d>=0)d=this.start===practice?this.finish-11:this.path.stops[this.start-first-1]
  for(const [i,pin] of this.path.pins.entries()){
   const p=line(pin.d,0,this.path)
   pin.depth=actions.find(o=>o.id===i&&hypot(o.x-p.x,o.z-p.z)<.1).depth
  }
  this.stock=stock(this.path);this.visitors=shoppers(this.stock,this.path);this.spills=[]
  this.throws=[];this.stats={throw:0,pass:0,chain:0,launch:0,cross:0,own:0,chicken:0,bystander:0,rail:0,sideswipe:0}
  this.taunt=this.dash=this.turn=this.escape=0
  this.c=d>0?d+6.7:d===0?7:0
  if(this.start===practice)this.c=d+4
  this.fromTrack=d<0
  this.birdTime=d>=0?terminus:this.start===first?.68:takeoff
  this.b=d>=0?line(this.c,0,this.path):birdRail(this.birdTime)
  for(const [i,r] of this.runners.entries()){
   const side=this.dual?(i===Number(this.side)?1:-1):1
   r.market=this;r.side=side;r.flight=null;r.b=this.b
   if(d>=0){
    land(r,d,drillLane(d,this.dual?side:0),this.path)
    if(this.start===practice)r.speed=9
   }
   else if(this.start===first)board(r,side)
   else r.b=inLobby(this.b)
  }
 }
 input(i,key,down,stamp,seen){
  const r=this.runners[i]
  // Buffer a jump near the sill so one press produces one arc, with no
  // second takeoff in mid-air. Forward alone still clears the window.
  if(down&&key==='Space'&&r.zone==='office'&&(this.extended||this.c>departure-12)&&approach(r)){
   r.windowUntil=r.time+1.05
   r.windowJump=true
   return
  }
  if(down&&key==='ShiftLeft'&&!r.keys.has(key)&&r.zone==='mall'&&this.mode==='run'&&!this.winners.length)passItOn(this,r)
  if(r.ride&&down){
   if(!r.keys.has(key))rideKey(r,key)
   r.keys.add(key);return
  }
  super.input(i,key,down,stamp,seen)
 }
 advanceBird(dt){
  this.showTime+=dt
  if(this.birdTime<terminus){
   const head=max(...this.runners.map(r=>r.zone==='mall'?terminus:r.ride?.t??0))
   const before=this.birdTime
   const lead=before-head
   const pace=clamp(1.02+(.92-lead)*.58,.56,1.16)
   this.birdTime=min(terminus,max(1.56,head+1.5),before+dt*pace)
   if(before<8.7&&this.birdTime>=8.7){this.kick=this.time;this.quip={area:-1,text:'倒着开都比你快！接好购物袋！',end:this.time+4.5}}
   if(this.birdTime<terminus){
    const t=this.birdTime
    this.b=birdRail(t);return
   }
   this.b=line(0,0,this.path);this.arrival=this.time;this.exitLane=0
  }
  // Measure the trailing cars through the station, even before anyone lands.
  const gap=min(99,...this.runners.map(r=>r.zone==='mall'?(r.p.deck===this.b.deck?hypot(r.p.x-this.b.x,r.p.z-this.b.z):hypot(r.p.x-this.b.x,r.p.z-this.b.z)+5):
   r.ride?Z-r.p.z+this.c:99))
  const sprint=this.fromTrack&&this.c<15
  // Tolerate separation around an island. Someone cutting in front is
  // not lagging behind. Reuse the existing escape sprint at interception.
  if(!this.checkAt||this.time>=this.checkAt){
   this.checkAt=this.time+.075
   this.front=Math.max(-Infinity,...this.runners.map(r=>r.zone==='mall'?progress(r.p,this.path):-Infinity))
  }
  if(!this.round&&this.front>this.c+1.1)this.dash=.8
  if(!sprint&&!this.round&&this.front<this.c-5&&gap>(this.taunt?8:18)&&this.b.jumpPhase==null){
   this.breakaway=false;this.taunt+=dt;this.turn=min(Math.PI,this.turn+dt*9);return
  }
  if(this.taunt)this.dash=.8
  this.dash=max(0,this.dash-dt);this.taunt=0;this.turn=max(0,this.turn-dt*11)
  const pace=this.breakaway?bird.getaway:sprint?10.9:this.dash?bird.burst:bird.top
  this.c=min(this.finish,this.c+pace*dt*approachRate(this.round))
  this.b=line(this.c,0,this.path)
  if(this.fromTrack&&this.c<5){
   const t=this.c/5
   this.b.y+=.54*(1-t)+2.8*t*(1-t);this.b.jumpPhase=t
  }
  for(const pin of this.path.pins){
   const delta=this.c-pin.d
   const edge=abs(delta)-pin.depth
   if(edge>3.1)continue
   if(pin.char==='跳'){
    const t=clamp((3.1-edge)/4.2)
    this.b.y+=.57*t+3.6*t*(1-t)
    if(t<1)this.b.jumpPhase=delta<0?t:1-t
   }else this.b.low=edge<1.18
  }
  // Vault wayward props, including ones moved by a player.
  for(const o of this.stock){
   if(o.deck!==this.b.deck||o.event>=0||o.removed||this.b.low)continue
   const dist=hypot(o.x-this.b.x,o.z-this.b.z)
   if(dist<2.6){
    this.b.y=max(this.b.y,floorAt(this.b.x,this.b.z,this.b.deck)+1.29*(1-(dist/2.6)**2))
    this.b.jumpPhase=clamp(.5+((this.b.x-o.x)*sin(this.b.yaw)+(this.b.z-o.z)*cos(this.b.yaw))/5.2)
   }
  }
 }
 step(real){
  if(!this.extended){
   super.step(real)
   if(!this.winners.length&&(this.mode==='lost'||this.mode==='run'&&!this.round&&this.c>=departure)){
    if(this.finalStation){this.mode='lost';return}
    for(const r of this.runners)if(r.flight)landMiss(r)
    this.extend(-1)
   }
   for(const r of this.runners)checkExit(this,r)
   return
  }
  if(this.mode!=='run')return
  this.real+=real
  this.decide()
  if(this.winners.length){
   for(const r of this.runners)if(r.flight)glide(r,this.b,real)
   if(this.flight.elapsed>=(this.runners.length===1?.78:1.05))this.mode='win'
   return
  }
  const dt=this.round?real*.30:real
  this.time+=dt
  if(this.round){
   this.round.step(real)
   if(this.round.result)for(const r of this.runners)if(r.flight&&!r.flight.result)r.flight.result='timeout'
  }
  const prev=this.c
  this.advanceBird(dt)
  if(this.origin&&this.c>=this.finish)this.seal()
  if(this.runners.some(r=>r.zone==='office'))flyStep(this.crowd,dt,this.b)
  for(const r of this.runners){
   r.time=this.time;r.c=this.c;r.b=this.b;r.taunt=this.taunt;r.dash=this.dash;r.showTime=this.showTime
   if(r.zone==='office'){
    r.b=inLobby(this.b)
    driveLobby(r,dt)
    checkExit(this,r)
   }else if(r.ride)advanceCar(this,r,dt)
   else if(!r.flight)r.actual=r.drive(dt).actual
  }
  if(!this.dual)for(const r of this.runners)if(r.shove){
   r.shove.x*=Math.exp(-dt*8);r.shove.z*=Math.exp(-dt*8)
  }
  resolveChairs(this.crowd.layout);carContact(this)
  if(this.dual&&this.runners.every(r=>r.zone==='mall'))bumpPair(this,dt)
  else for(const r of this.runners)if(r.zone==='mall')r.shove=null
  if(this.birdTime>=terminus){shoppersStep(this,dt);mayhem(this,dt,prev);tossStep(this,dt)}
  const launches=[]
  for(const r of this.runners)if(r.zone==='mall'){
   if(r.flight)glide(r,this.b,real)
   else{
    r.trackPursuit(dt,r.actual||0)
    if(this.birdTime===terminus&&r.canLaunch(this.round?4.55:3.65))launches.push(r)
   }
  }
  for(const r of launches)this.join(r)
  this.resetRound()
  if(this.c>=this.finish&&!this.round&&!this.winners.length)this.mode='lost'
 }
}
