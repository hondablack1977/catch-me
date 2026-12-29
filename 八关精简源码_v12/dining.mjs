// The same floor plan is shared by the game, both cameras and the menu.
// Kitchen counters face the aisle. Booths have their high backs away from it.
import {distance} from './tracks.mjs'
const {abs,min,max,cos,sin,PI,hypot}=Math
export const halls=[
 '散客区','双人小桌','花窗卡座','十人圆桌','寿宴圆桌','茶楼卡座','散客区','双人小桌','花窗卡座','十人圆桌',
 '十人圆桌','双人小桌','传菜口','拉面档','蒸点档','烧味档','回收间','寿宴圆桌','十人圆桌','散客区'
]
const styles=['small','pair','booth','round','round','booth','small','pair','booth','round','round','pair','pass','pass','pass','pass','pass','round','round','small']
export const diningRoom=i=>styles[i]
const footprint={small:1.62,pair:1.32,booth:1.94,round:2.26,pass:1.88}
export const widthAt=i=>({round:2.72,small:2.85,booth:2.64,pair:2.6,pass:3.08})[styles[i]]
export function diningWidth(t,n){
 const lane=t.zones[n.i].paths[n.k]
 const f=min(1,n.m/6,(lane.len-n.m)/6)
 return 3.72+(widthAt(n.i)-3.72)*f
}
// Radius across the passage. A runner outside the footprint can go around.
export function shape(i,p){
 const a=p.action
 if(p.op==='漂')return ['scatter',1.8]
 if(p.op==='撞')return ['stand',.72]
 if(p.op==='钻'){
  if(/风衣|挂衣/.test(a))return ['coats',1.85]
  if(/幕布|侧帘|绸|缎带|门|寿联|狮尾|泡沫/.test(a))return ['curtain',1.97]
  if(/烧|挂架/.test(a))return ['roast',1.74]
  return ['under',1.76]
 }
 if(/门槛|平台|台$|栈桥|绸带|上升坡|绸卷/.test(a))return ['step',1.72]
 if(/凳|椅|扶手/.test(a))return ['seat',.86]
 if(/鼓/.test(a))return ['drum',.65]
 if(/转盘/.test(a))return ['turntable',1.51]
 if(/车|回收带|托盘/.test(a))return ['wagon',.88]
 if(/桃筐|蒸笼|面筐|粉袋|餐具筐|花篮/.test(a))return ['basket',.87]
 if(/圈/.test(a))return ['noodles',1.28]
 if(/蛋糕/.test(a))return ['cake',.98]
 return ['gift',1.03]
}
let layout
export function furnish(t){
 if(layout)return layout
 const groups=[]
 // Every placement is checked against both branches, the neighbouring rooms
 // and the wall footprint, including the second row behind the near diners.
 const place=(q,p,type,side)=>{
  const rad=footprint[type],x=p.x-500,z=p.z-500,[x0,z0,x1,z1]=q.box
  if(min(x-x0,x1-x,z-z0,z1-z)<rad+.35)return
  const n=t.project(p.x,p.z,10,20)
  if(n&&n.gap<diningWidth(t,n)+rad+.32)return
  if(groups.some(b=>abs(b.x-p.x)<5&&abs(b.z-p.z)<5&&distance(p,b)<rad+b.rad+.12))return
  const index=groups.length
  groups.push({...p,y:0,yaw:p.yaw+side*PI/2,rad,type,i:q.i,index})
 }
 for(const back of [false,true])for(const q of t.zones){
  const type=styles[q.i],rad=footprint[type]
  for(const r of q.paths)for(const side of [-1,1]){
   for(let m=3.6;m<r.len-2;m+=.82){
    const d=diningWidth(t,{i:q.i,k:r.k,m})+rad+.44+.13*sin(m*.62+side)+(back?2*rad+.48:0)
    place(q,r.point(m,side*d),type,side)
   }
  }
 }
 layout=groups
 return layout
}
// Give each server a clear stretch. Check its swept tray against all fixed
// props, including a branch which folds back into the room.
export function prepareService(t){
 t.servers=[]
 const pins=t.zones.flatMap(q=>q.paths.flatMap(r=>r.pins))
 for(const q of t.zones)for(const lane of q.paths){
  for(const p of lane.pins)[p.style,p.half]=shape(q.i,p)
 }
 for(const o of t.items){
  if(o.kind==='ball')o.kind='stool'
  if(o.kind!=='guest'||o.i===19)continue
  const lane=t.zones[o.i].paths[o.k],base=lane.point(o.m)
  const side=(o.x-base.x)*cos(base.yaw)-(o.z-base.z)*sin(base.yaw)>0?1:-1
  const from=lane.point(o.m,side*2.03)
  for(const dest of [-1.97,.44,1.28]){
   const to=lane.point(o.m,side*dest)
   const dx=to.x-from.x,dz=to.z-from.z
   const gap=b=>{
    const u=max(0,min(1,((b.x-from.x)*dx+(b.z-from.z)*dz)/(dx*dx+dz*dz)))
    return hypot(b.x-from.x-u*dx,b.z-from.z-u*dz)
   }
   if(pins.some(p=>gap(p)<p.half+.92)||t.items.some(b=>b!==o&&gap(b)<1.86))continue
   if(t.servers.some(b=>b.walk.sweep.some(p=>gap(p)<1.66)))continue
   const sweep=Array.from({length:9},(_,j)=>({x:from.x+dx*j/8,z:from.z+dz*j/8}))
   o.walk={sweep,from,dx,dz,rate:(.88+.12*(o.idx%4))/hypot(dx,dz),phase:o.idx*1.376}
   t.servers.push(o);break
  }
 }
 serve(t,0)
}
export function serve(t,now,runners=[]){
 for(const o of t.servers){
  const w=o.walk
  if(now-o.hit<1.45){o.rest=(o.delay||0)+now-o.hit;continue}
  o.delay=o.rest
  const a=(now-(o.rest||0))*w.rate+w.phase,u=(1-cos(a))*.5
  const x=w.from.x+u*w.dx,z=w.from.z+u*w.dz
  if(runners.some(r=>r.course===t&&r.p.y<1.82&&hypot(x-r.p.x,z-r.p.z)<.681)){
   o.rest=(o.rest||0)+Math.max(0,now-(t.servedAt??now));o.stride=0;continue
  }
  o.x=x;o.z=z
  o.stride=sin(a)
  o.facing=Math.atan2(-w.dx,-w.dz)+PI*(.5-.5*Math.tanh(7*o.stride))
 }
 t.servedAt=now
}

// Furniture descriptors are cached, but seats, diners and reactions are
// owned by the race. Both cameras use exactly the same occupied places.
export function diningSeats(t){
 t.seating=new Map()
 for(const q of t.zones){
  q.seats=[]
  for(const b of q.tables){
   const {index:k,type}=b
   if(type==='pass'||type==='booth')continue
   const places=[],pair=type==='pair',round=type==='round'
   const route=t.supper.get(b),yaw=route?.cut.yaw??b.yaw
   const radius=round?1.87:pair?.951:1.205,count=round?10:pair?2:4
   t.seating.set(b,places)
   for(let j=0;j<count;j++){
    const a=2*PI*j/count+(pair?PI/2:.14)+.042*sin(k+j)
    if(route&&abs(sin(a))<.51)continue
    const occupied=!!((j*7+k)%5<3&&(!pair||j===0||k%3))
    const seat={x:b.x+radius*sin(a+yaw),z:b.z+radius*cos(a+yaw),yaw:a+yaw,base:0,y:0,i:q.i,
     angle:0,j,a,radius,kind:occupied?'guest':'chair',role:occupied?'tray':'stool',diner:true,type}
    places.push(seat)
    if(occupied)q.people.push(seat)
    else q.seats.push(seat)
   }
  }
 }
}
