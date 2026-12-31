import {resolveReef} from './fairness.mjs'
import {leap} from './tabletop.mjs'
import {diningNav,diningProgress} from './aisle.mjs'
import {rider as wheelAt} from './wheel.mjs'
import {dropAt} from './drop.mjs'
import {boarding as dropBoard,pilot} from './tower.mjs'
import {board,washPose} from './wash.mjs'
import {boundStart,boundPose,birdBound,shareBed} from './spring.mjs'
import {boarding} from './zipline.mjs'
import {cupBird} from './cup.mjs'
import {crossLip,ease} from './pool.mjs'
import {aimSea,limit} from './ocean.mjs'
import {bird} from './handling.mjs'
import {mayhem,shoppersStep,tossStep} from './mayhem.mjs'
import {Journey,driveLobby,first,advanceCar,checkExit} from './journey.mjs'
import {Duo,glide,landMiss} from './duo.mjs'
import {clamp,approachRate} from './sim.mjs'
import {bumpPair,cue} from './contest.mjs'
import {departure,line,terminus} from './course.mjs'
import {progress} from './mall-plan.mjs'
import {track,ridePos,names,titles,rides,distance,terrain} from './tracks.mjs'
import {roofAt,rise} from './attractions.mjs'
import {birdStart,populate,stageBird,spawn,dynamics} from './playground.mjs'
const {max,min,abs,PI,sin,cos}=Math
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const misses=['','','奶泡糊脸！','碰到彩旗啦！','落点偏了！','泡沫胡子！','浪花洗脸！','没踩准！','票带缠住啦！']
const returns=['','','缓坡接回','下索木栈道','下层弹网接回','泡沫挤水筒','漂进浅水湾','软垫落地','票带连廊']
const direct=['','','两跳命中 · 飞越糖霜桥','滑索直达','弹上高台','冲出洗头机','踏浪冲出','高台跃出','跃上雨棚！']
function startRide(g,r,id){
 const lane=g.dual?(r.slot===Number(g.side)?1:-1):0
 const launch=id===3?{entry:boarding(r.course,r),initial:lane,exit:lane*.87}:id===4?boundStart(r.course,r,lane):id===5||id===6?board(r.course,r,lane):id===7||id===8?dropBoard(r.course,r,lane):{}
 Object.assign(r,{transit:{...launch,id,t:0,lane,target:lane,jump:0,slow:0,hold:0,index:0,hits:[]},course:null,zone:'transfer',p:ridePos(id,0,lane),flight:null,grounded:true,ride:null,low:false,drift:0,boost:0,hat:0,notice:null,shove:null})
 if(id===5||id===6)r.p=washPose(r.transit)
 if(id===7||id===8){
  const partner=g.runners[1-r.slot]?.transit
  r.transit.second=partner?.id===id&&partner.t<.38
  r.p=id===8?wheelAt(r.transit):dropAt(r.transit)
 }
 if(id===4)r.p=boundPose(r.transit)
 r.heading=r.p.yaw;r.boarded=g.time
}
function transfer(g,r,dt){
 const m=r.transit,{id}=m,route=rides[id],k=r.keys
 const t=m.t
 m.slow=max(0,m.slow-dt);m.jump=max(0,m.jump-dt)
 m.t=min(route.sec,t+dt*(m.slow?.52:k.has('KeyS')?.72:k.has('KeyW')?1.045:.93))
 const rival=g.runners[1-r.slot]?.transit
 if(rival?.id===id&&abs(rival.t-t)<.33&&abs(m.target-rival.lane)<.73&&abs(m.target-m.lane)>.08){
  m.target=clamp(Math.round(m.lane+(m.lane>rival.lane?.5:-.5)),-1,1)
  m.slow=max(m.slow,.34);if(!m.finish)cue(r,'抢位相撞！弹回外侧')
 }
 const d=m.target-m.lane
 m.lane+=clamp(d,-2.85*dt,2.85*dt)
 const lift=sin(m.jump*PI/.95)*1.83+abs(sin(PI*m.lane))*.42
 const old=r.p
 r.p=ridePos(id,m.t,m.lane,m.safe);r.p.y+=lift;r.heading=r.p.yaw
 r.low=k.has('KeyC')
 if(!r.low&&m.hold>0){m.release=m.t;m.charge=m.hold}
 m.hold=r.low?m.hold+dt:0
 const event=route.events[m.index]
 if(event&&m.t>=event[0]){
  const op=event[1],dir=Math.sign(m.lane)
  const ok=op==='跳'?lift>.42:op==='钻'?r.low:op==='压'?m.hold>.85||m.charge>1&&m.t-m.release<.4:op==='左'?m.lane>.28:op==='右'?m.lane<-.28:op==='选'?abs(m.lane)>.25:dir&&dir!==m.prev
  if(op==='选')m.prev=dir
  m.hits.push(!!ok)
  if(m.index===route.events.length-1){
   const h=m.hits
   const won=id===2?h[4]&&h[1]:id===3?h[3]:id===4?[0,2,4].filter(j=>h[j]).length>=2&&(h[1]||h[3]):id===5?h[1]&&h[2]&&(h[0]||h[3])&&h[4]:id===6?h[2]&&h[3]&&h[4]:id===7?h[0]&&h[1]&&dir>0:h[3]
   m.finish=m.t;m.safe=!won
   if(m.safe)m.slow=max(m.slow,1.42)
  }
  if(!ok){
   m.slow=max(m.slow,1.04);r.hitTime=r.time;r.hitPower=.93;r.impacts++
   if(id===2)m.foam=g.time
  }
  // Only the resolved branch may name an exit, even on a last-beat miss.
  if(m.finish)cue(r,(m.safe?returns:direct)[id],1.9)
  else if(!ok)cue(r,misses[id],1.05)
  else cue(r,'漂亮！',.67)
  m.index++
 }
 if(id===4){r.p=boundPose(m);r.heading=r.p.yaw}
 else if(id===5||id===6){r.p=washPose(m);r.heading=r.p.yaw}
 else if(id===7||id===8){r.p=id===8?wheelAt(m):dropAt(m);r.heading=r.p.yaw}
 else if(m.safe&&id===3){
  const h=sin(PI*clamp((m.t-m.finish)/(route.sec-m.finish)))
  r.p.y-=h*1.35;r.p.x+=h*1.25
 }
 const last=id===4&&m.shift?{...old,x:old.x-m.shift*ease((route.sec-t)/.55)}:old
 r.speed=min(40,Math.hypot(distance(last,r.p),old.y-r.p.y)/dt);r.travel+=r.speed*dt
 if(m.t>=route.sec){
  if(id===8)g.office(r)
  else spawn(g,g.routes[id+1],r,true)
 }
}
function seedMap(id){return id===2?first+1:0}
export class Circuit extends Journey{
 constructor(origin=1,dual=false,side=false,seed=Math.floor(Math.random()*4294967296)){
  const random=rng(seed)
  super(seedMap(origin),dual,side,random)
  this.officeLine=departure;this.seed=seed;this.random=random;this.origin=origin;this.station=origin;this.visited=[origin];this.routes={}
  this.transferLog=[];this.lock=false;this.breakaway=false
  this.recreate=()=>{const q=new Circuit(origin,dual,side,seed);q.swapped=this.swapped;return q}
  if(origin>2){
   this.newStage(origin)
   for(const r of this.runners)spawn(this,this.track,r)
  }
 }
 get finalStation(){return this.visited.length===8}
 newStage(id){
  this.track=this.routes[id]??=populate(track(id,this.random))
  this.c=birdStart(id);this.finish=this.track.finish
  this.b=stageBird(this,this.track,this.track.locate(this.c))
  this.mode='run';this.lock=false;this.turn=this.taunt=this.dash=0;this.quip=null
 }
 seal(){
  if(this.lock)return
  this.lock=true;this.breakaway=false
  for(const r of this.runners)r.recoverUntil=0
  for(const r of this.runners)if(r.flight&&!r.flight.result&&!r.aimBefore)r.flight=null
  this.resetRound()
 }
 join(r){
  if(!this.lock&&!this.breakaway)super.join(r)
 }
 decide(){
  // Resolve both inputs for this tick first. A hit wins, and a bird already
  // across the finish line cannot flee from a pending photo finish.
  super.decide()
  if(!this.round||this.lock||this.winners.length)return
  if(!this.runners.some(r=>r.flight?.clock===this.round&&r.flight.result==='miss'))return
  for(const r of this.runners){
   if(r.flight&&!r.flight.result)r.flight.result='escaped'
  }
  this.resetRound()
 }
 resetRound(){
  const active=this.round
  super.resetRound()
  if(!active||this.round||this.lock||this.winners.length)return
  this.breakaway=true
  for(const r of this.runners)if(r.volley===this.volley&&r.flight?.result!=='escaped'){
   r.recoverUntil=this.time+1.54
   if(r.course?.zones[r.nav.i].wet){
    if(this.time-r.diveMiss<19)r.diveFatigue=this.time
    r.diveMiss=this.time
   }
  }
 }
 input(i,k,down,stamp,seen){
  const r=this.runners[i]
  if(r.transit){
   if(!down){r.release(k);return}
   if(r.keys.has(k))return
   r.keys.add(k)
   const q=r.transit
   if(k==='Space'&&!q.jump)q.jump=.95
   if(k==='KeyA'||k==='KeyD')q.target=clamp(q.target+(k==='KeyA'?1:-1),-1,1)
   return
  }
  if(r.course){
   if(k==='Space'&&down&&r.course.id===3&&!r.flight&&!r.keys.has(k)&&!r.low){
    if(!r.grounded&&r.vy<0)r.jumpBy=r.time+.14
    if(r.grounded&&r.table){r.keys.add(k);leap(r);return}
   }
   if(k==='Space'&&r.course.zones[r.nav.i].wet&&!r.flight){
    if(down)r.keys.add(k);else r.keys.delete(k)
    return
   }
   return Duo.prototype.input.call(this,i,k,down,stamp,seen)
  }
  super.input(i,k,down,stamp,seen)
 }
 office(r){
  const a=this.standby[r.slot]
  Object.assign(a,{keys:r.keys,time:this.time,travel:r.travel,impacts:r.impacts,misses:r.misses,speed:7,cool:1.2,fromWheel:this.time,handling:r.handling,absent:false,b:this.b,c:this.c})
  this.runners[r.slot]=a
 }
 prepareOffice(){
  const next=new Journey(0,this.dual,this.side,this.random)
  next.swapped=this.swapped
  this.standby=next.runners
  for(const r of this.standby)r.absent=true
  for(const name of ['start','choices','forks','crowd','b','c','p','nextCheck','gap','escape','turn','dash','taunt','showTime','mode'])this[name]=next[name]
  this.extended=false;this.track=null;this.lock=false;this.quip=null;this.spills=[]
 }
 cross(){
  if(this.finalStation){this.mode='lost';return}
  const id=this.station
  for(const r of this.runners)if(r.flight)landMiss(r)
  this.transferLog.push(id)
  this.mode='run';this.round=this.flight=null;this.lock=true
  this.hop={id,t:0}
  if(id===5||id===6)Object.assign(this.hop,board(this.track,{p:this.b},0))
  if(id===8)Object.assign(this.hop,dropBoard(this.track,{p:this.b},0,true),{side:0})
  if(id===7)Object.assign(this.hop,dropBoard(this.track,{p:this.b},0,true))
  if(id===4)Object.assign(this.hop,boundStart(this.track,{p:this.b},0))
  if(id!==8)this.routes[id+1]??=populate(track(id+1,this.random))
  if(id===2)this.mallEnd=line(this.finish,0,this.path)
  this.b=id===4?boundPose(this.hop):id===5||id===6?washPose(this.hop):id===7?dropAt(this.hop):id===8?wheelAt(this.hop):ridePos(id,0);this.turn=this.taunt=0
  this.quip={area:-id,text:['','','咖啡不加糖，给你加个急转弯！','滑索这么顺，你还吊车尾？','蹦床问你，敢不敢上秤？','免费洗头，顺便洗洗脑！','冲浪啦，别拿尾巴当船桨！','跳楼机还没动，谁的腿在抖？','摩天轮转一圈，我先打卡啦！'][id],end:this.time+5.3}
 }
 late(r,dt){
  r.time=this.time
  if(r.transit){transfer(this,r,dt);return}
  if(r.zone==='office'){driveLobby(r,dt);checkExit(this,r);return}
  if(r.ride){advanceCar(this,r,dt);return}
  if(r.zone==='mall'){
   r.drive(dt);r.b=this.mallEnd
   if(distance(r.p,this.mallEnd)<4.2&&r.p.deck===this.mallEnd.deck)startRide(this,r,2)
   return
  }
  r.drive(dt)
  if(r.nav.d>=r.course.finish-2.8)startRide(this,r,r.course.id)
 }
 native(dt){
  const lag=this.runners.filter(r=>r.transit||r.course)
  for(const r of lag)this.late(r,dt)
  for(const r of lag)if(this.runners[r.slot]===r)this.runners[r.slot]=this.standby[r.slot]
  const old=this.extended,prev=this.birdTime
  super.step(dt)
  for(const r of lag)if(this.runners[r.slot]?.absent)this.runners[r.slot]=r
  if(!old&&this.extended){this.transferLog.push(1);this.lock=false}
  if(this.extended&&prev<terminus&&this.birdTime===terminus){this.station=2;this.visited.push(2)}
  if(this.mode==='lost'&&!this.finalStation)this.cross()
 }
 step(real){
  if(this.mode!=='run')return
  for(const r of this.runners)r.aimBefore=!!r.flight?.active
  if(!this.track&&!this.hop){this.native(real);return}
  this.real+=real;this.decide()
  if(this.winners.length){
   for(const r of this.runners)if(r.flight)glide(r,this.b,real)
   if(this.flight.elapsed>=(this.dual?1.05:.78))this.mode='win'
   return
  }
  const dt=this.round?real*.3:real
  this.time+=dt;this.showTime+=dt
  if(this.round){
   this.round.step(real)
   if(this.round.result)for(const r of this.runners)if(r.flight&&!r.flight.result)r.flight.result='timeout'
  }
  const active=new Set()
  for(const r of this.runners){
   r.time=this.time
   if(r.course)active.add(r.course)
   if(this.hop||r.course!==this.track){this.late(r,dt);continue}
   if(!r.flight)r.actual=r.drive(dt).actual
   else if(r.high&&r.high.kind!=='roof'){r.high=null;r.floor=terrain(r.course,r.nav)}
  }
  resolveReef(this,cue)
  // A trailing player can still hit stock after the leader boards the cup.
  if(this.runners.some(r=>r.zone==='mall')){
   shoppersStep(this,dt);mayhem(this,dt,Infinity);tossStep(this,dt)
  }
  for(const t of active)dynamics(this,t,dt)
  const [a,b]=this.runners
  shareBed(a,b,dt)
  if(b&&a.course&&a.course===b.course&&abs(a.nav.i-b.nav.i)<=1)bumpPair(this,dt)
  else for(const r of this.runners)if(r.shove){r.shove.x*=Math.exp(-dt*8);r.shove.z*=Math.exp(-dt*8)}
  if(this.hop){
   const h=this.hop,id=h.id,T=rides[id].sec
   let front=max(0,...this.runners.map(r=>r.transit?.id===id?r.transit.t:r.course?.id===id+1?T:0))
   h.t=min(T,front+1.55,h.t+dt*clamp(1.025+(.82-h.t+front)*.56,.6,1.16))
   this.b=id===2?cupBird(h.t):id===4?birdBound(h,this.routes[5],birdStart(5)):id===5||id===6?washPose(h,this.routes[id+1],birdStart(id+1)):id===7?pilot(h,this.routes[8],birdStart(8)):id===8?wheelAt(h):ridePos(id,h.t)
   if(h.t>=T){
    this.hop=null;this.station=id%8+1;this.visited.push(this.station)
    if(id===8)this.prepareOffice();else this.newStage(id+1)
   }
   return
  }
  const t=this.track,near=this.runners.filter(r=>r.course===t)
  const front=max(-100,...near.map(r=>r.nav.d)),gap=this.c-front
  // After a shortcut route progress catches up gradually. Don't taunt
  // across a clear, short, same-floor approach while that value lags.
  const waiting=!this.round&&gap>(this.taunt?8:18)&&this.b.jumpPhase==null
  if(waiting&&(this.breakaway||!near.some(r=>(r.nav.rejoining||r.nav.aisle)&&abs(r.nav.i-this.b.i)<=1&&abs(r.p.y-this.b.y)<2.5&&
   Math.hypot(r.p.x-this.b.x,r.p.z-this.b.z)<7&&r.lineClear(r.p,this.b)))){
   this.breakaway=false;this.taunt+=dt;this.turn=min(PI,this.turn+dt*9)
  }else{
   if(this.taunt||gap<-1)this.dash=.76
   this.dash=max(0,this.dash-dt);this.taunt=0;this.turn=max(0,this.turn-dt*10)
   const speed=this.breakaway?bird.getaway:this.dash?bird.burst:bird.top
   const rebound=t.id===8&&!this.breakaway&&this.time-t.bonk<.77
   this.c=min(t.finish,this.c+speed*dt*(rebound?.48:1)*approachRate(this.round))
   const next=t.locate(this.c)
   crossLip(t,this,this.b,next,this.time)
   this.b=stageBird(this,t,next)
   if(this.c>=t.finish)this.seal()
  }
  const launches=[]
  for(const r of near){
   r.b=this.b;r.c=this.c;r.taunt=this.taunt;r.dash=this.dash
   if(r.flight){
    const before=r.travel
    glide(r,this.b,real)
    let next=t.project(r.p.x,r.p.z,r.nav.i,1,r.nav)||r.nav
    if(t.id===3){
     next=diningNav(t,r.p.x,r.p.z,r.nav,next)||r.nav
     diningProgress(r.nav,next,r.travel-before)
    }
    crossLip(t,r,r.nav,next,this.time)
    r.nav=next
    // Track the actual landing surface throughout the glide. A timeout
    // must not lift a runner back to the top of the pool exit ramp.
    if(t.id===8||t.id===6&&!t.zones[next.i].wet){
     r.floor=terrain(t,t.id===8?r.p:next)
     r.p.y=max(r.floor,r.p.y)
    }
    if(t.id===7&&(next.i===6||r.high?.kind==='roof')){
     // Keep the same support during the slow shot and the first frame
     // after a miss. The low route below a high span stays independent.
     const roof=roofAt(t,next,r.p),base=terrain(t,next)
     const top=roof?base+rise(roof,next.m):base
     r.high=roof&&(r.high?.kind==='roof'||r.p.y>=top-.19)?roof:null
     r.floor=r.high?top:base
     r.p.y=max(r.floor,r.p.y)
    }
    if(!t.zones[r.nav.i].wet)r.flightContact()
    if(t.zones[r.nav.i].wet){r.aligned=r.tailTime=0;r.depth=clamp(6-r.p.y,1,limit(r.nav.i));r.floor=r.p.y=6-r.depth}
   }
   else if(abs(r.nav.i-this.b.i)<=1){
    r.trackPursuit(dt,r.actual||0)
    if(!this.lock&&aimSea(r,dt)&&r.canLaunch(this.round?4.55:3.65))launches.push(r)
   }else r.aligned=r.tailTime=0
  }
  for(const r of launches)this.join(r)
  this.resetRound()
  if(this.lock&&!this.round)this.cross()
 }
}
