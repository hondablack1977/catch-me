import {terrain,offset} from './tracks.mjs'
import {cue} from './contest.mjs'
import {incident} from './cast.mjs'
const {sin,cos,abs,max,min,hypot}=Math
// Width and depth are half extents in each model's local frame. Only
// physical props are registered here. Floor switches keep their own logic.
export function registerRoad(t){
 for(const q of t.zones){
  q.bodies=[]
  if(q.wet)continue
  function box(a,side,width,depth,top,bottom=0,mode='fixed',pin){
   const pos=offset(a,side)
   const body={x:pos.x,z:pos.z,c:cos(a.yaw),s:sin(a.yaw),width,depth,top,bottom,mode,pin}
   q.bodies.push(body)
   if(pin)pin.contactMode=mode
  }
  const i=q.i,id=t.id
  if(id!==3)for(const sign of [-1,1])box(q.route.point(2.4),sign*([,,,0,4.22,4.31,4.31,4.19,4.11][id]),id===7?.25:.16,.16,4.13)
  for(const lane of q.paths){
   for(const pad of lane.pads||[]){
    if(pad.kind==='wire')for(const s of [-1,1])box(lane.point(pad.m),s*3.41,.09,.09,8)
   }
   for(const a of lane.pins){
    const {op,style}=a
    if(id===7&&i===5&&!a.j)continue
    if(op==='钻'){
     if(id===5&&i===19)continue // water mist
     const w=id===3?a.half:id===8?2:id===6?1.63:1.76
     const curtain=id===3&&style!=='under'||id===7&&[2,11,16].includes(i)
     const rail=curtain&&id===3&&i===16?1.54:2.47
     const ring=id===4&&/胎|管|泡泡|筒|洞/.test(a.action)
     const d=curtain?.15:ring?.61:id===8?.28:.51
     const edge=ring?.94:curtain?w-.09:id===8?1.87:w-.17
     // Uprights are solid even for a ducking racer.
     if(!curtain||id===3)for(const s of [-1,1])box(a,s*edge,id===3&&!curtain?.182:.088,d,curtain?rail:id===8?2.06:1.01)
     box(a,0,w,d,curtain?rail:id===8?1.97:1.28,.655,'under',a)
    }else if(id===3&&op==='撞')box(a,0,.52,.49,1.27,0,'effect',a)
    else if(op==='跳'){
     if(id===3){
      if(style==='step'||style==='turntable')box(a,0,a.half,.59,style==='step'?.42:.51,0,'fixed',a)
      else if(['seat','wagon','drum'].includes(style))box(a,0,a.half,.45,style==='seat'?.53:style==='wagon'?1.04:.78,0,'loose',a)
      else box(a,0,style==='gift'?.94:a.half,style==='gift'?.312:.5,style==='gift'?.60:.79,0,'effect',a)
     }else if(id===4){
      if(i===6||i===9)continue // fountain and bucket launch plates
      box(a,0,1.34,.45,/草|树杈/.test(a.action)?.9:.68,0,'loose',a)
     }else if(id===5){
      box(a,0,i===9?1.31:1.14,i===9?.16:.5,.76,0,[4,8].includes(i)?'effect':'loose',a)
     }else if(id===6)box(a,0,1.18,.44,.64,0,i?'loose':'effect',a)
     else if(id===7&&![1,2].includes(i))box(a,0,[8,16].includes(i)?1.31:.87,.48,.71,0,'loose',a)
     else if(id===8&&![0,1,4,6,7,9,10,11].includes(i))box(a,0,i===15?3.45:.92,.47,.73,0,'effect',a)
    }
   }
  }
 }
}
function contains(b,x,z){
 const dx=x-b.x,dz=z-b.z
 if(abs(dx)>4||abs(dz)>4)return false
 const u=max(0,abs(dx*b.c-dz*b.s)-b.width),v=max(0,abs(dx*b.s+dz*b.c)-b.depth)
 return u*u+v*v<.29*.29
}
export function roadBlock(r,x,z,y=r.p.y,low=r.low){
 const t=r.course,n=r.nav,q=t.zones[n.i]
 if(!q.bodies?.length)return
 const h=y-terrain(t,n)
 for(const b of q.bodies){
  if(b.mode!=='fixed'&&b.mode!=='under'||h>=b.top-.001||h+(low?.39:.78)<=b.bottom)continue
  if(contains(b,x,z))return b
 }
}
export function roadMove(r,x,z){
 const p=r.p
 // Keep the low pose until the tail clears a table or hanging rail.
 if(r.underBar){
  if(contains(r.underBar,p.x,p.z)&&p.y-terrain(r.course,r.nav)<.16)r.low=true
  else r.underBar=null
 }
 const hit=roadBlock(r,x,z)
 if(!hit)return
 const dx=x-p.x,dz=z-p.z
 const along=dx*hit.c-dz*hit.s,front=dx*hit.s+dz*hit.c
 const side={x:p.x+along*hit.c,z:p.z-along*hit.s}
 const forward={x:p.x+front*hit.s,z:p.z+front*hit.c}
 const order=abs(along)>abs(front)?[side,forward]:[forward,side]
 if(!r.bump&&abs(r.speed)>2){
  r.hitPower=.8;r.hitTime=r.time;r.hitChair=false;r.impacts++
  cue(r,hit.mode==='under'?'俯身钻过，或绕到侧面':'跳过去，或从旁边绕开')
 }
 r.bump=.2;r.boost=r.drift=0
 for(const pt of order){
  if(hypot(pt.x-p.x,pt.z-p.z)<.00001||!r.canMove(pt.x,pt.z))continue
  return pt
 }
 // The approach to the rounded end of a post can block both axes.
 // Follow its tangent only for a glancing hit. A head-on impact stops.
 const x0=p.x-hit.x,z0=p.z-hit.z
 const u=x0*hit.c-z0*hit.s,v=x0*hit.s+z0*hit.c
 const U=u-max(-hit.width,min(hit.width,u)),V=v-max(-hit.depth,min(hit.depth,v))
 const d=hypot(U,V),slide=(along*V-front*U)/d
 if(d>0&&abs(slide)>.08*hypot(dx,dz)){
  const a=p.x+(V*hit.c-U*hit.s)*slide/d,b=p.z-(V*hit.s+U*hit.c)*slide/d
  if(r.canMove(a,b))return {x:a,z:b}
 }
 r.speed=0
 return {x:p.x,z:p.z}
}
export function roadContact(g,t,q,r,fire){
 if(r.underBar&&!contains(r.underBar,r.p.x,r.p.z))r.underBar=null
 if(!q.bodies.length)return
 const p=r.p,base=terrain(t,r.nav),h=p.y-base
 for(const b of q.bodies){
  const pin=b.pin
  if(!pin||pin.removed||!contains(b,p.x,p.z))continue
  if(b.mode==='under'){
   if(r.low&&h<.16)r.underBar=b
   if(h<.655&&r.vy>0){p.y=base;r.vy=0;r.low=true;r.underBar=b;r.grounded=true}
  }
  if(b.mode==='fixed'||b.mode==='under'){
   if(h>=b.top-.001||r.vy<=0&&h>=b.top-.17){
    if(p.y<=base+b.top){p.y=base+b.top;r.vy=0;r.grounded=true}
   }
   continue
  }
  if(h>=b.top||h+.78<0)continue
  // The pin belongs to the shared race. Removal, effects and spent
  // state commit on the very same step, regardless of the camera.
  pin.removed=true;pin.touchedBy=r.slot;pin.usedAt=g.time;r.taken.add(pin)
  const role=pin.role,i=q.i
  if(b.mode==='loose'){
   const o={x:b.x,z:b.z,y:0,yaw:pin.yaw,base,i,role,kind:'scenery',source:pin,angle:0}
   q.items.push(o)
   fire(g,t,o,r.heading+(r.speed<0?Math.PI:0),max(6,abs(r.speed)*r.handling.strike),r)
   r.tossTime=r.time;r.hitChair=true
  }else{
   t.shows.push({x:b.x,z:b.z,y:base,yaw:pin.yaw,start:g.time,i,role,style:pin.style})
   r.hitChair=false
  }
  r.gag={role,start:g.time,station:t.id}
  r.impacts++;r.hitTime=r.time;r.hitPower=.77
  if(pin.op==='撞')r.boost=max(r.boost,.51)
  else{r.speed*=b.mode==='loose'?.81:.57;r.boost=r.drift=0}
  cue(r,pin.style==='gift'?'礼盒炸开啦！':incident[role],.95)
 }
}
