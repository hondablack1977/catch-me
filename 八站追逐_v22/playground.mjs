import {registerRoad,roadBlock,roadMove,roadContact} from './road-contact.mjs'
import {passFeet,separateLoose,landFeet} from './footwork.mjs'
import {dishStep,install,stepScenes,highRoad,lateral,precision,rally} from './attractions.mjs'
import {arcadeFloor,setupHall,playGame,discs,birdGame} from './midway-games.mjs'
import {diningNav,diningProgress,diningTurn,skim,freePoint,overlap} from './aisle.mjs'
import {setTables,tableStep,cutProgress} from './tabletop.mjs'
import {prepareService,diningWidth,serve,diningSeats} from './dining.mjs'
import {incident,dress} from './cast.mjs'
import {bankTurn} from './channel.mjs'
import {crossLip} from './pool.mjs'
import {collect,launch,forkReward} from './bucket.mjs'
import {launchPass} from './airroute.mjs'
import {buildSea,diveBird,tide,swim,clearSea,blockedSea,seaWidth} from './ocean.mjs'
import {heckle} from './heckle.mjs'
import {clamp,wrap} from './sim.mjs'
import {impact,cue} from './contest.mjs'
import {launchImpulse,bounce} from './impulse.mjs'
import {terrain,water,distance,offset} from './tracks.mjs'
const {abs,hypot,sin,cos,max,min,PI}=Math
export const radius=3.72
const side=(p,q)=>(p.x-q.x)*cos(q.yaw)-(p.z-q.z)*sin(q.yaw)
export const floor=(t,n,depth)=>terrain(t,n)+(3-depth)*water(t,n)
// Reuse the first prop, leaving a clear landing before the first hurdle.
// m is the point where the bird starts the prank. Lateral signs are track-local.
const opening={
 3:{m:17,side:-2.55},                  // steamer trolley
 4:{m:15,side:2.55,roll:6},            // picnic cart coasts down the slope
 5:{m:19,side:-2.55,bounce:true},      // two bounces across the stands
 6:{m:22,side:2.55,returning:true},    // equipment crate swings back
 7:{m:19.5,side:2.55},
 8:{m:19.5,side:-2.55}
}
export const birdStart=id=>opening[id]?14.3:7.6
export function populate(t){
 // Leave the takeoff and landing chords of the tabletop shortcuts open.
 if(t.id===3)for(const [i,k,m] of [[7,1,42],[9,0,33],[18,1,35]]){
  const lane=t.zones[i].paths[k]
  Object.assign(lane.pins[1],lane.point(m),{m})
 }
 install(t)
 if(t.id===8)setupHall(t)
 t.items=[];t.flying=new Set();t.shows=[];t.gifts=[];t.fired=new Set()
 for(const q of t.zones){
  q.items=[]
  if(q.wet){buildSea(t,q);continue}
  for(const r of q.paths){
   for(const [j,kind] of ['cart','guest','cart','ball','guest'].entries()){
    const start=q.i===0&&j===0?opening[t.id]:null
    let m=start?.m??(.123+.172*j)*r.len
    const pin=r.pins.find(p=>abs(p.m-m)<4)
    if(pin)m=pin.m-5.5
    if(m<8||m>r.len-7||q.i===19&&r.len-m<(t.id===8?56.7:35))continue
    const l=start?.side??(j%2?1:-1)*(kind==='guest'?2.2:j===2?.89:1.48)*(q.i%2?1:-1)
    const a=r.point(m,l),n=t.project(a.x,a.z,q.i,0)
    if(!n||n.gap<.81||n.k!==r.k||abs(n.m-m)>4||q.items.some(o=>distance(o,a)<2))continue
    const o={...a,base:t.id===8?arcadeFloor(a.x,a.z):floor(t,n,3),i:q.i,k:r.k,m,y:0,spin:0,age:0,angle:0,kind:start?.bounce?'ball':kind,idx:t.items.length}
    if(start)t.crossing={o,at:a,to:r.point(m+(start.roll||0),-l),start:null}
    q.items.push(o);t.items.push(o)
   }
  }
 }
 if(t.id===3){prepareService(t);setTables(t)}
 dress(t)
 registerRoad(t)
 for(const q of t.zones)q.people=q.items.filter(o=>o.kind==='guest')
 if(t.id===3)diningSeats(t)
 return t
}
function widthHere(t,n){
 return t.zones[n.i].wet?seaWidth:t.id===3?diningWidth(t,n):radius
}
function spill(g,t,o){
 const role=o.role
 t.shows.push({x:o.x,y:o.base+o.y,z:o.z,yaw:o.yaw,start:g.time,i:o.i,role,person:o.kind==='guest'})
}
function hitGuest(g,t,o,source){
 if(g.time-o.hit<2)return false
 o.hit=g.time
 // Only the spill animation has a cooldown. Feet remain solid throughout.
 const a=source.heading??Math.atan2(source.vx,source.vz)
 const x=cos(a),z=-sin(a),p=source.p||source
 const sign=(o.x-p.x)*x+(o.z-p.z)*z<0?-1:1
 const test=t.project(o.x+1.32*sign*x,o.z+1.32*sign*z,o.i,0)
 const dir=!test||test.gap>widthHere(t,test)+.28?-sign:sign
 o.stumble={x:x*dir,z:z*dir}
 spill(g,t,o)
 return true
}
function gag(g,r,role){
 r.gag={role,start:g.time,station:r.course.id}
}
function fire(g,t,o,yaw,speed,r){
 const a=launchImpulse(max(5,speed))
 Object.assign(o,{age:0,owner:r?.slot,vx:sin(yaw)*a.speed,vz:cos(yaw)*a.speed,vy:a.rise,spin:a.spin,active:true})
 spill(g,t,o)
 t.flying.add(o)
}
export function dynamics(g,t,dt){
 // Both views share the same prop. A hit hands it over to the usual
 // launch, rebound and chain collision physics, even during a bounce.
 stepScenes(t,g,dt)
 if(t.id===3)serve(t,g.time,g.runners)
 if(t.id===6)tide(t,g.time)
 if(t.id===8)discs(g,t,dt)
 const crossing=t.crossing
 if(crossing&&crossing.start!=null){
  const {o,at,to,start}=crossing,style=opening[t.id]
  if(o.active||o.spent)t.crossing=null
  else{
   const u=clamp((g.time-start)/3.4)
   const f=style.returning ? .5*sin(PI*u) : u
   o.x=at.x+(to.x-at.x)*f;o.z=at.z+(to.z-at.z)*f
   if(t.id===8)o.base=arcadeFloor(o.x,o.z)
   if(style.bounce){o.y=.64*abs(sin(2*PI*u));o.roll=4*PI*u}
   if(u===1)t.crossing=null
  }
 }
 for(const o of t.flying){
  o.age+=dt
  const x=o.x+o.vx*dt,z=o.z+o.vz*dt
  const n=t.project(x,z,o.i,0)
  if(n&&n.gap<widthHere(t,n)){o.x=x;o.z=z}
  else{o.vx*=-.55;o.vz*=-.55;o.rebound=true}
  if(t.id===8)o.base=arcadeFloor(o.x,o.z)
  const drag=bounce(o,dt,o.role==='hoops'?.68:o.role==='plush'?.49:o.role==='towel'?.12:.3)
  o.angle+=o.spin*dt;o.spin*=drag;o.vx*=drag;o.vz*=drag
  for(const r of g.runners)if(r.course===t&&(r.slot!==o.owner||o.rebound)&&!r.flight&&abs(o.base+o.y-r.p.y)<.83&&distance(o,r.p)<.95&&o.age>.14&&o.age<1.1){
   if(impact(r,o.vx*.48,o.vz*.48,.46,incident[o.role])){gag(g,r,o.role);o.age=1.1;r.impacts++}
  }
  if(o.age<.88)for(const b of t.zones[o.i].items){
   if(b===o||b.active||b.spent||distance(o,b)>1.05||abs(o.base+o.y-b.base)>1.45)continue
   if(b.kind==='guest')hitGuest(g,t,b,o)
   else fire(g,t,b,Math.atan2(o.vx,o.vz)+.28,hypot(o.vx,o.vz)*.8,g.runners[o.owner])
  }
  for(const r of g.runners)if(r.course===t&&abs(r.p.x-o.x)<1.2&&abs(r.p.z-o.z)<1.2)
   separateLoose(o,r,o.base,looseRadius(o),looseHeight(o),(x,z)=>{
    const n=t.project(x,z,o.i,0)
    return n&&n.gap<widthHere(t,n)&&(t.id!==3||freePoint(t,x,z,n,n,{...o,y:o.base+o.y}))
   })
  if(o.age>2.1){o.spent=true;o.active=false;t.flying.delete(o)}
 }
 t.shows=t.shows.filter(e=>g.time-e.start<3.1)
 if(t.id===3)for(const rider of g.runners){
  if(rider.course===t&&rider.flight&&rider.hat>g.time){
   rider.hat+=dt;rider.hatAt+=dt
   rider.hatHeld=rider.keys.has('ShiftLeft')
  }
 }
 for(const m of t.gifts){
  m.age+=dt
  if(m.landed)continue
  const r=g.runners[m.slot]
  if(r&&r.course!==t)m.slot=-1
  // A pounce owns the close-up. Hold the last part of the arc above it.
  if(r?.flight&&m.slot>=0&&m.age>.51){m.age=.51;continue}
  const u=clamp(m.age/.78)
  if(m.slot>=0){
   const left=.78*(1-u)
   const lead=left*clamp(r.speed,-3,11)
   m.to.x=r.p.x+sin(r.heading)*lead;m.to.z=r.p.z+cos(r.heading)*lead
   m.to.y=r.p.y
  }
  // Ease onto the moving landing point, including the last few centimetres
  // after a chair impact. Never retarget a miss to another character.
  const k=clamp(dt/(.78-m.age+dt))
  m.x+=(m.to.x-m.x)*k;m.z+=(m.to.z-m.z)*k
  m.y=m.from.y+.82+2.7*4*u*(1-u)+(m.to.y-m.from.y)*u
  if(u===1){
   m.landed=true
   if(m.slot>=0&&r.course===t&&distance(r.p,m)<1.95&&!r.flight){
    r.hat=g.time+3.3;r.hatAt=g.time;r.hatHeld=r.keys.has('ShiftLeft')
    cue(r,'蒸笼扣头！再按漂移甩掉',2)
   }else{m.empty=true;m.y=m.to.y+.55}
  }
 }
 t.gifts=t.gifts.filter(e=>e.age<1.8)
}
export function basket(g,t,from,target){
 const f={...from}
 let to=offset(f,2.3),slot=-1
 if(target?.course===t&&distance(from,target.p)<10){
  const a=target.heading,m=target.speed*.74
  to={x:target.p.x+sin(a)*m,z:target.p.z+cos(a)*m,y:target.p.y};slot=target.slot
 }else{
  const chair=t.zones[9].items.find(o=>o.kind==='cart'&&distance(o,f)<8&&!o.spent)
  if(chair)to={...chair,y:chair.base}
 }
 t.gifts.push({...f,age:0,from:f,to,slot})
}
export function stageBird(g,t,p){
 const q=t.zones[p.i],route=q.route
 if(t.crossing&&p.d>=t.crossing.o.m&&t.crossing.start==null){
  t.crossing.start=g.time;g.kick=g.time
 }
 const v=water(t,p)
 if(q.wet)return diveBird(g,q,p)
 p.y=floor(t,p,3)
 for(const a of route.pins){
  if(a.removed)continue
  const d=p.m-a.m
  if(abs(d)>3.35)continue
  if(a.op==='跳'){p.jumpPhase=clamp(.5+d/6.7);p.y+=1.45*sin(PI*p.jumpPhase)}
  if(a.op==='钻')p.low=true
 }
 if(t.id===8)birdGame(t,g,p)
 if(q.i!==19&&p.m>(q.trick?q.trick.m-1.37:route.len*.44)&&!t.fired.has(q.i)){
  t.fired.add(q.i);g.kick=g.time
  g.quip={area:t.id,text:heckle(t.id,q.i),end:g.time+5.8}
  t.punchline={start:g.time,i:q.i,role:q.trick?.role||q.role}
  if(t.id===3&&q.i===9&&g.runners.length===1&&g.runners[0].handling.id==='cat')basket(g,t,p,g.runners[0])
  const o=q.trick
  if(o&&!o.active&&!o.spent&&!g.round)fire(g,t,o,p.yaw+PI+(side(o,p)>0?.42:-.42),7)
  else t.shows.push({...p,...t.punchline})
 }
 for(const o of q.items)if(!o.spent&&!o.active&&!v&&distance(p,o)<2.1&&p.y<o.base+2.4)p.y=max(p.y,o.base+(o.kind==='guest'?2.35:1.39)*(1-(distance(p,o)/2.1)**2))
 // A kicked trolley stops supporting the bird immediately. Carry the
 // remaining height through a short landing instead of dropping in one tick.
 if((t.id===6&&q.i===0||t.id===8)&&g.b?.i===q.i&&g.b.d<p.d&&p.d-g.b.d<.25){
  p.y=max(p.y,g.b.y-1.4*(p.d-g.b.d))
 }
 return p
}
function stunt(g,r,t,n,q,a){
 const k=r.keys,drift=k.has('ShiftLeft'),duck=k.has('KeyC'),jump=!r.grounded
 const op=a.op,id=t.id,i=q.i
 let ok=op==='跳'?jump:op==='钻'||op==='压'?duck:op==='漂'||op==='冲'?drift:op==='刹'?k.has('KeyS')||r.speed<8.8:op==='潜'?r.depth>=4:op==='浮'?r.depth<3:lateral(op)?precision(r,t,n,a):true
 // A physical pickup/prop already resolved at its leading edge. Crossing
 // its longitudinal marker off to one side must never cause a phantom hit.
 if(a.contactMode&&(!ok||op==='撞')&&!(id===5&&i===8&&a.j===1))return
 if(id===3&&'跳钻撞'.includes(op)&&abs(side(r.p,a))>a.half+.31)return
 let say=''
 // A missed side switch gives no assist, lift, water or chain progress.
 // A moving prop alone can impose a collision penalty.
 if(lateral(op)&&!ok&&!(id===8&&i===7&&a.j===1))return
 if(id===4&&i===10&&n.k===1&&op==='右'&&ok)a.tossAt=g.time
 if(id===4&&i===6&&ok&&(op==='压'||op==='跳')){r.waterBonus=true;say='接住喷泉！曲桥多一份水'}
 if(id===4&&i===8&&ok)collect(r,op==='压'?2:a.j?1:2)
 if(id===4&&i===9){
  if(op==='压'&&ok)collect(r,r.waterBonus?2:1)
  if(op==='跳'){say=launch(r,jump);ok=r.spring;if(!ok)cue(r,say,1.1)}
 }
 if(id===5&&i===7){
  if(!a.j&&ok){r.speed=n.k?11:13;r.boost=.76;say='跑带加速 · 刹到 8–10 再漂'}
  if(op==='刹')r.control=ok||r.speed>=8&&r.speed<=10
  if(op==='漂'){r.grip=ok=r.control&&drift&&r.speed>=7.8&&r.speed<=10.2;say=ok?'卡进接棒袋！':'外栏捡杯'}
 }
 if(id===5&&i===8&&a.j===1){ok=ok&&r.grip;say=ok?'纸杯接棒！':'杯子拿了饮水奖'}
 if(id===5&&i>=10&&i<=12&&ok)say=rally(t,r,n,a)
 if(id===7&&i===4&&ok)r.latch=true
 if(id===7&&i===5&&!a.j){
  ok=!!r.latch&&abs(side(r.p,a))<1.75&&(n.k?duck:r.speed>5)
  if(ok){r.ramp=true;t.wall=g.time;r.boost=1.7;say='景片倒下，冲上屋顶！'}else say='背梯绕行'
 }
 if(id===8)({ok,say}=playGame(g,r,n,a,ok))
 if(id===3&&i===9&&r.handling.id==='corgi'&&!t.cloth){
  t.cloth={...r.p,start:g.time,i:9}
  t.shows.push(t.cloth)
  basket(g,t,r.p,g.runners.find(b=>b.handling.id==='cat'));say='咬住桌布，开席！'
 }
 if(ok){
  if(!a.j&&q.paths[n.k].drive)r.assist=q.paths[n.k]
  r.boost=max(r.boost,op==='冲'?1.14:.51)
  if(say)cue(r,say,1.24)
 }else if(!g.round&&!(r.safeUntil>g.time)){
  r.assist=null
  if(impact(r,0,0,op==='跳'||op==='钻'?.43:.23,say||incident[a.role])){
   r.impacts++;r.prank={kind:'bonk',side:1,time:g.time}
   gag(g,r,a.role)
   t.shows.push({...r.p,start:g.time,i:n.i,role:a.role})
  }
 }
}
const looseRadius=o=>o.kind==='chair'?.66:o.kind==='stool'?.64:o.kind==='cart'?.97:.78
const looseHeight=o=>o.kind==='chair'?1.13:o.kind==='stool'?.53:o.kind==='cart'?1.13:.84
function meetGuest(g,t,r,o){
 hitGuest(g,t,o,r)
 gag(g,r,o.role);r.penalize(.43);r.impacts++;r.hitTime=r.time;r.hitPower=.85;r.hitChair=false
 cue(r,incident[o.role],1.35)
}
export function runField(dt){
 const r=this,t=r.course,p=r.p,g=r.host,k=r.keys,prev=r.nav,old=r.floor
 const startX=p.x,startZ=p.z,startY=p.y
 const a=r.heading,d=r.speed*dt,fx=r.shove||{x:0,z:0}
 const dx=d*sin(a)+dt*fx.x,dz=d*cos(a)+dt*fx.z
 let x=p.x+dx,z=p.z+dz
 let n=t.project(x,z,prev.i,1,prev)
 const room=t.id===3,flat=room&&prev.i!==10
 if(!room&&n&&n.i!==prev.i&&abs(prev.d-n.d)>11)n=t.project(x,z,prev.i,0,prev)
 n=room?diningNav(t,x,z,prev,n):overlap(t,x,z,prev,n)
 const width=n?widthHere(t,n):radius
 const limited=room?!freePoint(t,x,z,prev,n,p):!n||n.gap>width
 if(limited){
  if(flat){
   ({x,z,n}=skim(t,p,prev,dx,dz))
  }else if(n){const f=width/n.gap;x=n.x+(x-n.x)*f;z=n.z+(z-n.z)*f}
  else{x=p.x;z=p.z;n=prev}
  if(!r.bump&&abs(r.speed)>3){r.impacts++;r.hitTime=r.time;r.hitPower=.48;r.speed*=.78}
  r.bump=.26
 }
 if(r.deckRise&&(r.grounded||r.vy>0||t.zones[n.i].wet))r.deckRise=0
 crossLip(t,r,prev,n,g.time)
 if(n&&!t.zones[n.i].wet){
  const stop=roadMove(r,x,z)
  if(stop){
   x=stop.x;z=stop.z
   const a=t.project(x,z,prev.i,1,prev)
   n=(room?diningNav(t,x,z,prev,a):overlap(t,x,z,prev,a))||prev
  }
  const pass=passFeet(r,p.x,p.z,x,z,r.canMove,e=>meetGuest(g,t,r,e))
  if(pass){
   x=pass.x;z=pass.z
   const a=t.project(x,z,prev.i,1,prev)
   n=(room?diningNav(t,x,z,prev,a):overlap(t,x,z,prev,a))||prev
  }
 }
 const moved=hypot(x-p.x,z-p.z)
 if(limited&&moved<1e-8&&!t.zones[n.i].wet)r.speed=0
 if(room&&n!==prev)cutProgress(r,n)
 diningProgress(prev,n,moved)
 r.travel+=moved;r.nav=n;p.x=x;p.z=z
 if(!t.zones[n.i].wet)diningTurn(r,dt,limited,moved/dt)
 const q=t.zones[n.i],route=q.paths[n.k]
 const priorHigh=r.high
 if(t.id===4){launchPass(route,n.m,g.time);forkReward(r)}
 if(q.wet){
  const before=p.y
  swim(r,g,t,n,dt,x,z)
  bankTurn(r,dt,limited,p.x-startX,p.z-startZ)
  const actual=hypot(p.x-startX,p.z-startZ,p.y-before)
  r.travel+=actual-moved
  return actual/dt
 }
 if(t.id===6){r.bankSpeed=null;r.bankHold=r.bankHelp=0}
 r.depth=3;r.pitch=r.sink=r.aligned=0
 if(room&&n.i!==10)tableStep(r,t,dt)
 else{
  r.floor=t.id===8?arcadeFloor(p.x,p.z):floor(t,n,r.depth)
  if(!priorHigh)p.y+=r.floor-old
  r.vy-=18*dt;p.y+=r.vy*dt
  if(p.y<=r.floor){p.y=r.floor;r.vy=0;r.grounded=true;r.deckRise=0}
 }
 if(route.pads||priorHigh)highRoad(t,r,dt)
 landFeet(r,startY,e=>meetGuest(g,t,r,e))
 roadContact(g,t,q,r,fire)
 if(room)dishStep(r,t,g)
 if(q.seats&&p.y<1.13)for(const chair of q.seats){
  if(chair.active||chair.spent||abs(chair.x-p.x)>.69||distance(chair,p)>.66)continue
  q.items.push(chair)
 }
 if(!n.aisle&&r.assist===route&&n.m>=route.drive.from&&n.m<route.drive.to&&!r.bump&&k.has('KeyW'))r.speed=max(r.speed,min(13.5,8*route.drive.factor))
 // A clean flipper chain pays back the extra climb on the long lane.
 if(t.id===8&&n.i===11&&n.k===0&&r.starLane&&n.m>31&&n.m<87&&!r.bump&&k.has('KeyW')&&!k.has('KeyS')&&r.speed>8&&!(r.safeUntil>g.time))r.speed=max(r.speed,14.4)
 if(r.hat>g.time){
  const down=k.has('ShiftLeft'),fresh=down&&!r.hatHeld
  r.hatHeld=down
  if(fresh&&g.time-r.hatAt>=.82){
   r.hat=0;basket(g,t,p,g.runners.find(b=>b!==r));cue(r,'蒸笼甩回去！')
  }
 }
 for(const a of route.pins){
  if(a.removed)continue
  if((n.aisle||n.rejoining)&&distance(a,p)>3.55)continue
  if(r.high&&a.op!=='认'&&n.m>=a.m){r.taken.add(a);continue}
  if(n.m<a.m||r.taken.has(a)||n.m-a.m>.8)continue
  r.taken.add(a);stunt(g,r,t,n,q,a)
 }
 for(const o of q.items){
  if(o.kind==='guest'||o.active||o.spent||distance(p,o)>looseRadius(o)||p.y>=o.base+o.y+looseHeight(o)||p.y+.78<=o.base+o.y)continue
  {
   fire(g,t,o,a+(r.speed<0?PI:0),abs(r.speed)*r.handling.strike,r)
   r.hitPower=min(1,abs(r.speed)/8);r.hitTime=r.tossTime=r.time;r.impacts++;r.hitChair=true;r.speed*=.81
   gag(g,r,o.role)
   cue(r,incident[o.role],1.05)
  }
 }
 return moved/dt
}
export function spawn(g,t,r,entering=false){
 const n=t.locate(1),p=offset(n,g.dual?(r.slot===Number(g.side)?1:-1)*.87:0)
 p.y=terrain(t,n)
 Object.assign(r,{zone:'field',passing:null,underBar:null,table:null,shortcut:null,tableEye:null,jumpBy:0,aisleSpeed:null,aisleHold:0,aisleHelp:0,course:t,host:g,nav:n,p,heading:p.yaw,move:runField,grounded:true,depth:3,power:0,floor:p.y,vy:0,steer:0,boost:0,drift:0,pursuit:0,speed:entering?8:0,flight:null,transit:null,ride:null,low:false,prank:null,notice:null,cool:entering?1.2:0,taken:new Set(),shove:null,b:g.b,arrival:g.time})
 r.canMove=(x,z)=>{
  if(roadBlock(r,x,z))return false
  let p=t.project(x,z,r.nav.i,1,r.nav)
  if(t.id===3){
   p=diningNav(t,x,z,r.nav,p)
   return freePoint(t,x,z,r.nav,p,r.p)
  }
  p=overlap(t,x,z,r.nav,p)
  return p&&(p.aisle||p.gap<=widthHere(t,p))&&abs(p.d-r.nav.d)<12&&(!t.zones[p.i].wet||!blockedSea(t.zones[p.i],{x,z,y:r.p.y}))
 }
 r.flightContact=()=>roadContact(g,t,t.zones[r.nav.i],r,fire)
 r.groundAt=t.id===8?arcadeFloor:()=>r.floor
 r.lineClear=(a,b)=>{
  if(t.zones[r.nav.i].wet)return clearSea(t,r.nav,a,b)
  const len=distance(a,b)
  if(!Number.isFinite(len)||len>7)return false
  if(len<1e-8)return !!r.canMove(a.x,a.z)
  for(let h=0;h<=len;h+=.38){
   const u=h/len,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u
   if(!r.canMove(x,z)||t.id===8&&arcadeFloor(x,z)>a.y+(b.y-a.y)*u+.23)return false
  }
  return true
 }
}
