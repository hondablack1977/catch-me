// Physical marks use the position at the crossing, never a direction key.
// The unlit middle is a legal low road, not a hit on both switches.
import {cue,impact} from './contest.mjs'
import {terrain} from './tracks.mjs'
const {abs,sin,cos,min,max,hypot,PI}=Math
const clamp=x=>max(0,min(1,x))
export const sideAt=(p,a)=>(p.x-a.x)*cos(a.yaw)-(p.z-a.z)*sin(a.yaw)
export const lateral=op=>op==='左'||op==='右'
export function contact(op,x){
 const distance=op==='左'?x:-x
 return distance>=.64&&distance<=2.94
}
function log(r,action,key){
 const n=r.nav
 ;(r.plays??=[]).push({action,key,i:n?.i,k:n?.k,m:n?.m,at:r.time,x:r.p.x,y:r.p.y,z:r.p.z})
}
const designs={
 3:[[14,53,'tray',2.04],[15,22,'counter',2.26],[16,15,'foam',1.95]],
 4:[[5,47,'paint',1.74],[6,36,'jet',2.23],[6,81,'jet',2.05],[7,29,'bell',1.89],[8,24,'lily',1.98],[13,36,'wave',2.26],[14,39,'paddle',1.93]],
 5:[[7,69,'spring',2.35],[8,29,'stand',2.45],[9,34,'hurdle',1.93],[13,32,'vault',2.46],[14,38,'climb',2.72],[16,34,'vault',2.14]],
 6:[[8,31,'float',2.16],[9,21,'float',2.36],[10,31,'float',1.84],[18,41,'float',2.07],[19,36,'float',1.94]],
 7:[[5,53,'panel',2.61],[6,14,'roof',3.28],[12,35,'wire',2.8],[13,23,'powder',2.41],[14,36,'drum',2.16],[17,37,'stunt',2.3]],
 8:[[18,45,'prize',2.1],[19,28,'ribbon',1.98]]
}
export function install(t){
 t.crosses=[];t.balls=[]
 for(const [i,m,kind,h] of designs[t.id]||[]){
  const q=t.zones[i]
  for(const path of q.paths){
   const at=kind==='prize'?path.pins.find(a=>a.op==='认').m:
    kind==='roof'?7:kind==='spring'?path.pins.at(-1).m+1:
    kind==='jet'&&m>70?max(24,path.len-19):kind==='jet'?11:
    min(path.len-18,max(9,path.len*(kind==='panel'?.44:.39)))
   const delta=kind==='roof'?path.len-13:Math.min(kind==='jet'?(m<70?12.8:15):33,path.len-at-4)
   const mark={i,k:path.k,m:at,kind,h,end:at+delta,side:(i+path.k+Math.floor(at/10))%2?1:-1,used:new Set(),paid:new Set()}
   ;(path.pads??=[]).push(mark)
  }
 }
 // Two moving objects separated in time and space on each independent route.
 const sweeps={3:[[14,19],[15,68],[16,37]],4:[[6,20],[6,70],[13,18],[14,68],[11,57],[12,21],[12,69]],5:[[8,61],[9,65],[13,19],[14,75],[10,37],[10,73],[11,39],[11,78]],6:[[8,64],[9,63],[18,21],[19,61]],7:[[12,18],[13,59],[14,17],[6,38],[6,70],[7,39],[7,76]],8:[[17,37],[17,71]]}
 for(const [j,[i,m]] of (sweeps[t.id]||[]).entries()){
  for(const path of t.zones[i].paths)t.crosses.push({i,k:path.k,m:min(path.len-6,max(13,path.len*(m>60?.76:m<25?.32:.47))),dir:j%2?-1:1,path,seen:new Set()})
 }
}
function kick(r,kind,h,sign=0){
 r.vy=Math.sqrt((h+.58)*36)
 r.grounded=false;r.low=false;r.boost=max(r.boost,2.52)
 r.trickAt=r.time;r.trick=kind
 if(kind==='counter'||kind==='float')r.speed=max(r.speed,13.65)
 if(sign)r.shove={x:cos(r.heading)*sign*5,z:-sin(r.heading)*sign*5}
 log(r,'launch',kind)
}
export function rise(o,m){
 const u=m-o.m
 if(o.kind==='roof')return o.h*min(clamp(u/10),clamp((o.end-m)/12))
 if(o.kind==='climb')return o.h*(.69+.31*clamp((u-8)/14))
 return o.h
}
export function padSide(o,m){
 const u=clamp((m-o.m)/(o.end-o.m))
 return o.side*(.35+.21*sin(PI*u))
}
export const deckFrom=o=>o.m+(o.kind==='roof'?0:7)
const names={tray:'踏上蒸笼梯',counter:'传菜台抢线',foam:'托盘越过泡沫',paint:'飞过画摊',jet:'喷柱起飞',bell:'钟楼小台',lily:'借力收水',wave:'碗池腾空',paddle:'踏桨反弹',spring:'跑带弹射',stand:'抢看台',hurdle:'倒栏起跳',vault:'高低台',climb:'攀岩坡',float:'借浪上桥',panel:'倒景片',roof:'屋顶',wire:'借威亚摆过去',powder:'越过化妆车',drum:'鼓面反弹',stunt:'飞越摄影车',prize:'三趾兑奖台',ribbon:'卷票带反超'}
export function padHint(r,key){
 const n=r.nav,lane=r.course.zones[n.i].paths[n.k]
 for(const o of lane.pads||[]){
  if(o.m<n.m||o.m-n.m>14||o.kind==='roof'||o.kind==='panel'&&!r.ramp||o.kind==='prize')continue
  if(o.owner!=null&&o.owner!==r.slot||fromLeader(r.course,r,o))return key(5)+' 借回弹反超'
  return key(5)+' '+names[o.kind]+' · 低路直行'
 }
 return ''
}
// An exposed ramp is walkable whichever way the preceding gate was played.
// Match the 4.52 m boards and their curved centre line in attractions.js.
const onDeck=(o,m,x)=>abs(x-padSide(o,m))<(o.kind==='roof'?2.26:2.27)
export function roofAt(t,n,p){
 if(t.id!==7||n.i!==6)return null
 const path=t.zones[n.i].paths[n.k],o=path.pads?.[0]
 if(o?.kind!=='roof'||n.m<o.m||n.m>o.end)return null
 return onDeck(o,n.m,sideAt(p,path.point(n.m)))?o:null
}
export function highRoad(t,r,dt){
 const n=r.nav,path=t.zones[n.i].paths[n.k],p=r.p
 const base=terrain(t,n),x=sideAt(p,path.point(n.m))
 const old=r.high
 if((t.id===3||t.id===6)&&old&&r.steer&&r.speed>8){
  r.p.yaw+=r.steer*dt*(t.id===6?2.33:.93)
  r.heading+=sin(r.p.yaw-r.heading)*dt*(t.id===6?19:9)
 }
 if(r.time-r.trickAt<1.36&&!r.grounded&&r.speed>2){
  // Within the launch arc, the handlebar and sportsboard keep steering.
  r.p.yaw+=r.steer*dt*(r.keys.has('ShiftLeft')?1.32:.77)*(t.id===3||t.id===6?1.65:1)
  r.heading+=sin(r.p.yaw-r.heading)*dt*6
 }
 r.high=null
 for(const o of path.pads||[]){
  const u=n.m-o.m
  if(u<0||n.m>o.end||n.aisle||n.rejoining)continue
  const under=onDeck(o,n.m,x)
  if(!o.used.has(r.slot)&&u<1.4&&r.speed>1){
   o.used.add(r.slot)
   const other=o.owner!=null&&o.owner!==r.slot||fromLeader(t,r,o)
   if(!other&&o.kind!=='roof'&&abs(x)<2.5&&r.low&&o.owner==null){
    o.activated=r.time;o.owner=r.slot;relay(r,t,o);log(r,'press',o.kind)
   }
   const auto=o.kind==='panel'&&r.ramp||o.kind==='prize'&&n.k===t.zones[n.i].pick||
    o.kind==='spring'&&r.grip||o.kind==='drum'&&r.drumReady||o.kind==='ribbon'&&t.ticket!=null&&t.ticket!==r.slot&&r.keys.has('ShiftLeft')
   const jump=!r.grounded&&p.y>base+.08&&p.y<base+2.1
   const open=o.kind==='panel'?r.ramp:o.kind==='prize'?n.k===t.zones[n.i].pick:o.kind!=='roof'
   if(open&&abs(x)<2.46&&(auto||jump)){
    if(o.owner==null){o.owner=r.slot;o.activated=r.time;relay(r,t,o)}
    kick(r,o.kind,o.h,other?-o.side:o.side)
    if(other)r.counterEnd=r.time+2.62
    if(o.kind==='jet'||o.kind==='lily')r.waterBonus=true
    if(other){r.boost=2.65;log(r,'counter',o.kind)}
    cue(r,other?'借回弹反超！':names[o.kind],1.05)
   }else if(o.kind!=='roof')log(r,'low',o.kind)
  }
  if(!under||n.m<deckFrom(o))continue
  const height=surface(o,n.m,r.time),top=base+height
  const roof=o.kind==='roof'
  // Step onto either lip and catch a landing from above. Never lift a
  // runner from a lower lane through metres of decking at mid-span.
  if(old!==o){
   if(p.y<top-.19||p.y>top+.04||r.vy>0)continue
   if(!roof&&p.y+max(0,-r.vy*dt)<top-.12)continue
  }
  if(old===o&&!r.grounded&&r.vy>0)continue
  if(!o.paid.has(r.slot)){
   o.paid.add(r.slot);log(r,'land',o.kind)
   if(!roof||r.ramp){
    r.boost=max(r.boost,1.41)
    r.laneUntil=r.time+(roof?5.25:2.85)
   }
  }
  r.high=o;r.floor=top;p.y=top;r.grounded=true;r.vy=0
  if((!roof||r.ramp)&&r.time<r.laneUntil&&r.keys.has('KeyW')&&!r.keys.has('KeyS')&&!r.bump&&r.speed>4&&!r.low&&!(r.safeUntil>r.time)){
   r.speed=max(r.speed,t.id===6&&abs(r.steer)>.34?11.35:r.counterEnd>r.time?15.55:t.id===3||t.id===6?15.1:14.45)
  }
 }
 if(!r.high&&r.trick==='wire'&&r.time-r.trickAt<.94&&!r.grounded){
  r.speed=max(13.2,r.speed)
  r.shove={x:cos(r.heading)*sin((r.time-r.trickAt)*6.68)*2.05,z:-sin(r.heading)*sin((r.time-r.trickAt)*6.68)*2.05}
 }
 if(old&&!r.high&&r.grounded&&p.y>r.floor+.08)r.grounded=false
 if(r.high&&t.id===3)r.tableEye=p.y
 if(r.high&&t.id===4&&n.i===8)r.waterBonus=true
}
export function precision(r,t,n,a){
 const x=sideAt(r.p,a),ok=contact(a.op,x)
 if(ok)log(r,'side',a.op)
 return ok
}
// Switches in three distinct gyms form one rally. No repeated point in a
// single hall, including a second player's interception, can fill a gap.
export function rally(t,r,n,a){
 const bit=1<<(n.i-10)
 if((r.gymMask||0)&bit)return ''
 r.gymMask=(r.gymMask||0)|bit
 const lane=t.zones[n.i].paths[n.k]
 t.balls.push({i:n.i,k:n.k,owner:r.slot,m:n.m,start:n.m,phase:n.i-10,path:lane,dir:a.op==='右'?-1:1,age:0})
 log(r,'gym',n.i)
 if(r.gymMask===7){r.boost=2.75;return '三馆全中！回球追鸡'}
 return ['篮球擦板！','网带挑球！','乒乓回抽！'][n.i-10]
}
export function stepScenes(t,g,dt){
 for(const c of t.crosses){
  if(!c.start){
   const b=g.track===t&&!g.hop?g.b:null
   const trigger=b?.i===c.i&&b.k===c.k&&b.m>=c.m-11
   if(!trigger&&!g.runners.some(r=>r.course===t&&r.nav.i===c.i&&r.nav.k===c.k&&r.nav.m>=c.m-20&&r.nav.m<c.m-12))continue
   c.start=g.time;if(trigger)g.kick=g.time
  }
  const age=g.time-c.start
  if(c.deflected){
   const u=g.time-c.deflected.at
   if(u>.86){c.pos=null;continue}
   const p=c.deflected
   c.pos={...p,x:p.x+sin(p.yaw)*u*5,z:p.z+cos(p.yaw)*u*5,y:p.y+u*(6-6.9*u),yaw:p.yaw+u*6}
   continue
  }
  if(c.spent||age>5.1)continue
  const u=clamp((age-.84)/1.75),x=c.dir*(3.54-7.08*u)
  const at=c.path.point(c.m,x)
  c.pos={...at,y:terrain(t,{...at,i:c.i,k:c.k,m:c.m})};c.u=u
  if(g.round||age<.84||u>=1)continue
  for(const r of g.runners){
   if(c.seen.has(r.slot)||r.flight||r.course!==t||r.nav.i!==c.i||r.nav.k!==c.k)continue
   if(hypot(r.p.x-at.x,r.p.z-at.z)>1.1||r.p.y>c.pos.y+.86)continue
   c.seen.add(r.slot)
   if(r.keys.has('ShiftLeft')||r.low){
    if(t.id===5&&(c.i===10||c.i===11))rally(t,r,r.nav,{op:c.dir>0?'右':'左'})
    if(t.id===7&&c.i<8)kick(r,'panel',1.44,-c.dir)
    r.boost=max(r.boost,1.55)
    log(r,'parry',c.i)
    if(t.id===7&&c.i===13)r.drumReady=true
    t.balls.push({i:c.i,k:c.k,owner:r.slot,m:c.m,start:c.m,phase:3,path:c.path,dir:c.dir,age:0})
    c.pos=null;c.spent=true
    cue(r,'借力反打！')
   }else if(impact(r,-cos(at.yaw)*c.dir*7,sin(at.yaw)*c.dir*7,.28,'被扫到了！')){
    r.impacts++;log(r,'swept',c.i)
   }
   if(!c.spent)c.deflected={...c.pos,at:g.time,yaw:r.heading}
   break
  }
 }
 for(const b of t.balls){
  b.age+=dt;b.m+=dt*(b.phase===3?14.5:16.8)
  if(b.m>b.path.len){
   if(b.crossed||b.i>=18||t.zones[b.i+1].wet){b.done=true;continue}
   b.m-=b.path.len;b.i++;b.crossed=true;b.k=t.zones[b.i].pick;b.path=t.zones[b.i].paths[b.k]
  }
  if(b.crossed&&b.m>32){b.done=true;continue}
  const x=b.dir*2.63*sin(b.age*4.6)
  const at=b.path.point(b.m,x)
  b.pos={...at,y:terrain(t,{...at,i:b.i,k:b.k,m:b.m})+.41+abs(sin(b.age*5.4))*(b.phase===1?1.8:.71)}
  if(g.round)continue
  for(const r of g.runners){
   if(r.course!==t||r.flight||r.slot===b.owner||r.nav.i!==b.i||r.nav.k!==b.k||b.intercepted)continue
   if(hypot(r.p.x-at.x,r.p.z-at.z)>1.47||abs(r.p.y+.58-b.pos.y)>1.3)continue
   if(r.keys.has('ShiftLeft')||r.low){
    b.intercepted=true;b.owner=r.slot;b.dir*=-1;r.boost=1.68;log(r,'intercept',b.phase)
    if(t.id===7)r.drumReady=true
    cue(r,'截下回球！')
   }
  }
  if(b.crossed&&t.id===7&&b.i===14&&b.m>12){
   t.drum=g.time;b.done=true
   const owner=g.runners[b.owner]
   if(owner?.course===t)owner.drumReady=true
  }
 }
 t.balls=t.balls.filter(b=>!b.done)
}

export function response(o,time){
 const u=time-o.activated
 return u>=0&&u<2.6?sin(u*PI/2.6):0
}
export function surface(o,m,time){
 const u=clamp((m-o.m-7)/(o.end-o.m-7)),s=response(o,time)
 if(o.kind==='float')return rise(o,m)+s*(u-.5)*1.47+.13*sin(time*3+u*3)
 if(o.kind==='ribbon')return 1.58+.83*sin(PI*u)+.28*sin(time*4-u*6)
 if(o.kind==='counter'||o.kind==='tray')return rise(o,m)+.21*s*sin(PI*u)
 if(o.kind==='wire')return rise(o,m)-.74+.79*sin(PI*u)
 return rise(o,m)
}
export function dishAt(o,now,j){
 const u=(now-o.activated-j*.095)/1.43
 if(!(u>0&&u<1))return
 return {along:u*11,side:(j%2?1:-1)*3.55*(1-u*2),y:.32+(2.4+j*.33)*sin(PI*u),tilt:u*PI*3,u}
}
// Room-to-room return. The release remains armed until someone physically
// reaches its receiving end. The low path is always open below the catwalk.
function relay(r,t,o){
 if(o.kind==='counter'||o.kind==='tray'){
  t.wash={owner:r.slot,at:r.time}
 }else if(o.kind==='float'){
  t.sluice={owner:r.slot,at:r.time}
 }else if(o.kind==='jet'){
  t.valve={owner:r.slot,at:r.time,side:o.side}
 }else if(o.kind==='powder'||o.kind==='wire'){
  t.drumOwner=r.slot
 }else if(o.kind==='prize')t.ticket??=r.slot
}
function fromLeader(t,r,o){
 const other=slot=>slot!=null&&slot!==r.slot
 return o.kind==='ribbon'&&other(t.ticket)||o.kind==='foam'&&other(t.wash?.owner)||
   o.kind==='float'&&other(t.sluice?.owner)||o.kind==='drum'&&other(t.drumOwner)||
   o.kind==='lily'&&other(t.valve?.owner)
}
export function dishStep(r,t,g){
 if(g.round||r.flight||r.nav.i<14||r.nav.i>16)return
 const n=r.nav,lane=t.zones[n.i].paths[n.k]
 for(const o of lane.pads||[])if(o.activated&&o.owner!==r.slot&&o.kind!=='foam'&&!o.spilled){
  for(let j=0;j<6;j++){
   const a=dishAt(o,g.time,j)
   if(!a)continue
   const p=lane.point(o.m+a.along,a.side)
   if(hypot(r.p.x-p.x,r.p.z-p.z)>.82||abs(r.p.y+.53-a.y)>.62)continue
   o.spilled=true
   if(r.low||r.keys.has('ShiftLeft')){r.boost=1.3;cue(r,'借盘滑行！');log(r,'intercept','plate')}
   else if(impact(r,0,0,.23,'接了一脸菜！'))r.impacts++
   break
  }
 }
 if(n.i===16&&t.wash&&n.m>23&&n.m<28&&!r.suds){
  r.suds=true
  if(r.p.y>.68||r.low){r.boost=max(r.boost,1.49);log(r,'dry','foam')}
  else if(impact(r,0,0,.32,'一脚踩进洗洁精！')){r.impacts++;log(r,'slip','foam')}
 }
}
