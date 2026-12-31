import {furnish} from './dining.mjs'
import {distance,offset} from './tracks.mjs'
import {clamp} from './sim.mjs'
const {min,abs,hypot,sin,cos,atan2}=Math

// Fork, take-off approach and return measured on the existing red carpets.
// Find the physical tables cut by each chord, independent of furniture order.
export const cuts=[
 [0,0,43,81],[1,0,6,48.5],[1,1,26.5,65.5],
 [3,0,7.5,47.5],[3,1,20,49.5],[4,1,50.5,86],
 [6,0,32,63],[6,1,27.5,59],[7,0,11,46.5],[7,1,9.5,37.5],
 [9,0,10.5,45.5],[9,1,12.5,47.5],[11,0,43,74],[11,1,47.5,84.5],
 [17,0,32,64],[18,0,23,69],[18,1,41,76],[19,0,9,50.5]
]
export function setTables(t){
 const tables=furnish(t)
 for(const q of t.zones){
  q.tables=tables.filter(b=>b.i===q.i)
  q.pillars=[-3.91,3.91].map(l=>({...offset(q.route.point(2.4),l),rad:.24}))
 }
 t.supper=new Map()
 t.cuts=cuts.map(([i,k,from,to])=>{
  const q=t.zones[i],lane=q.paths[k],a=lane.point(from),b=lane.point(to)
  const len=distance(a,b),u=(b.x-a.x)/len,v=(b.z-a.z)/len,yaw=atan2(u,v)
  const row=[]
  for(const o of q.tables){
   const x=o.x-a.x,z=o.z-a.z,m=x*u+z*v
   if(m>0&&m<len&&abs(x*v-z*u)<o.rad+.42)row.push({o,m})
  }
  row.sort((a,b)=>a.m-b.m)
  const cut={i,k,from,to,a,b,len,yaw,row}
  for(const [j,{o}] of row.entries())t.supper.set(o,{cut,j})
  return cut
 })
 t.crockery=new Map()
}
export const topRadius=b=>b.type==='round'?1.53:b.type==='pair'?.73:b.type==='small'?.91:0
export const height=b=>b.type==='round'?1.055:.98

// A chair at the rim is not a full-height cylinder. A high jumper clears
// it. A runner stepping down may always exit that same ring outwards.
export function obstacle(q,x,z,y,from){
 for(const o of q.pillars)if(hypot(o.x-x,o.z-z)<o.rad+.32)return o
 for(const o of q.tables){
  if(abs(x-o.x)>3||abs(z-o.z)>3)continue
  const d=hypot(x-o.x,z-o.z)
  if(d>=o.rad+.31)continue
  const top=topRadius(o)
  if(!top)return o
  if(y>=height(o)-.001)continue
  if(d<=top+.08)return o
  // Individual chairs now move independently. Only the table remains
  // solid once a loose chair has been launched.
  if(q.seats)continue
  if(y>.47||from&&distance(o,from)<o.rad+.31&&d>=distance(o,from)-1e-6)continue
  return o
 }
}
export function onTable(t,n,p){
 if(n.i===10)return
 return t.zones[n.i].tables.find(b=>topRadius(b)&&abs(b.x-p.x)<2&&distance(p,b)<=topRadius(b)+.08&&p.y>=height(b)-.001)
}
// Shape only the vertical arc. A moving tray can steal speed after takeoff.
// Let the animal tuck its legs or extend the descent a little, never pull
// the player sideways or catch a jump aimed outside the tabletop.
function approachTable(r){
 const u=sin(r.heading),v=cos(r.heading)
 let nearest=Infinity,target
 for(const o of r.course.zones[r.nav.i].tables){
  if(!topRadius(o))continue
  const x=o.x-r.p.x,z=o.z-r.p.z,m=x*u+z*v
  if(m<.08||m>=nearest||m>8||abs(x*v-z*u)>topRadius(o))continue
  nearest=m;target=o
 }
 return target&&{target,m:nearest}
}
export function tableStep(r,t,dt){
 const p=r.p,was=r.table,b=onTable(t,r.nav,p)
 r.floor=b?height(b):0
 let gravity=18
 if(!r.grounded&&r.speed>4&&r.keys.has('KeyW')&&r.vy<1.7&&p.y>.98&&!b){
  const a=approachTable(r)
  if(a){
   const time=a.m/r.speed
   gravity=clamp(2*(p.y-height(a.target)+r.vy*time)/(time*time),9,31)
  }
 }
 r.vy-=gravity*dt;p.y+=r.vy*dt
 r.grounded=p.y<=r.floor
 r.table=r.grounded?b:null
 if(r.grounded){
  p.y=r.floor;r.vy=0;r.deckRise=0
  if(b&&was!==b){
   const last=t.crockery.get(b)
   if(!last||r.time-last.time>1.2)t.crockery.set(b,{time:r.time,yaw:r.heading})
   if(r.jumpBy>=r.time)leap(r)
  }else if(!b&&r.jumpBy>=r.time&&approachTable(r))leap(r)
 }
 // Smooth the eye, not the player's feet, over the edge of a table.
 const desired=p.y*.54+.46*(r.grounded?r.floor:min(p.y,r.tableEye||0))
 r.tableEye=(r.tableEye??0)+clamp(desired-(r.tableEye??0),-dt*5,dt*5)
}
export function leap(r){
 const pair=r.course.supper.get(r.table),row=pair?.cut.row
 let vy=r.handling.jump
 if(row){
  const next=row[pair.j+(cos(r.heading-pair.cut.yaw)>0?1:-1)]?.o
  if(next){
   const x=next.x-r.p.x,z=next.z-r.p.z,along=x*sin(r.heading)+z*cos(r.heading)
   // Short running bound, no change to heading or horizontal speed.
   if(along>2&&abs(x*cos(r.heading)-z*sin(r.heading))<1.9)
    vy=clamp(9*along/Math.max(7,r.speed),3.45,7.4)
  }
 }
 r.vy=vy;r.grounded=false;r.jumpBy=0
}
export function tableHint(r,key){
 const t=r.course
 if(r.table){
  const link=t.supper.get(r.table)
  if(!link)return '跳上桌了！可接跳或跑下桌'
  const step=cos(r.heading-link.cut.yaw)>0?1:-1
  return link.cut.row[link.j+step]?'金边席 · 按 '+key+' 接跳':'金边席 · 直接跑下桌'
 }
 if(r.flight)return ''
 if(!r.grounded){
  const a=approachTable(r)
  if(a&&t.supper.has(a.target)&&r.vy<0){
   if(a.m>4&&r.p.y<1.25)return '落地按 '+key+' 跳上餐桌'
   const {cut,j}=t.supper.get(a.target)
   if(a.m<3&&cut.row[j+1])return '再按 '+key+' 接跳下一桌'
  }
  return ''
 }
 const x=sin(r.heading),z=cos(r.heading)
 for(const o of t.zones[r.nav.i].tables){
  if(!t.supper.has(o))continue
  const u=o.x-r.p.x,v=o.z-r.p.z,d=u*x+v*z
  if(d>1&&d<12&&abs(u*z-v*x)<topRadius(o)+.46)
   return d>7.6?'前方金边桌旗 · 可抄近路':key+' 跳上餐桌抄近路'
 }
 return ''
}

// Project a committed shortcut onto its own length. Otherwise the old
// hairpin points behind the runner halfway through a successful double jump.
export function cutProgress(r,n){
 const cut=r.course.supper.get(r.table)?.cut||r.shortcut
 if(!cut||cut.i!==n.i){r.shortcut=null;return}
 const x=r.p.x-cut.a.x,z=r.p.z-cut.a.z
 const u=sin(cut.yaw),v=cos(cut.yaw),m=x*u+z*v
 if(m<0||m>cut.len||abs(x*v-z*u)>2.25){r.shortcut=null;return}
 r.shortcut=cut
 const q=r.course.zones[n.i]
 n.d=q.start+(cut.from+(cut.to-cut.from)*m/cut.len)*q.route.len/q.paths[cut.k].len
 n.rejoining=true
}
