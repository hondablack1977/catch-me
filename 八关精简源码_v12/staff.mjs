import {seatState,launch,rollStep} from './rolling.mjs'
import {props,nearby,touches} from './world.mjs'
import {smooth} from './pounce.mjs'

const {PI,atan2,hypot,sin,cos}=Math
export const roles={coffee:'喝咖啡',files:'送资料',manager:'看表',work:'用电脑',chat:'坐着聊天',call:'打电话'}
export const effects={coffee:'咖啡泼洒',files:'文件散落',manager:'跌坐和假发飞起',work:'转椅滑行或屏幕故障',chat:'起身惊呼',call:'手机脱手'}
const stand=(role,x,z,yaw)=>({role,x,z,yaw})
const courier=(x,z,toX,toZ,speed=1.24,offset=0)=>({
 role:'files',x,z,toX,toZ,speed,offset,yaw:atan2(toX-x,toZ-z),length:hypot(toX-x,toZ-z)
})
function work(x,z,monitorX,monitorZ){
 const seat=props.find(q=>q.type==='chair'&&hypot(x-q.x,z-q.z)<.015)
 if(!seat)throw Error('Missing chair at '+x+','+z)
 return {role:'work',x:seat.x,z:seat.z,yaw:seat.spin+(seat.s>0?PI:0),seat,monitorX,monitorZ}
}
function chat(x,z){
 return [-1,1].map(s=>({role:'chat',x:x+s*.58,z:z-.135,yaw:PI+s*.68}))
}

// In course order. Walking endpoints are in the same bay. Seated staff
// share a physical chair/sofa with the office layer, never a hidden blocker.
const roster=[
 stand('coffee',58.81,76.77,.27),
 courier(49.4,70.5,49.4,77.4,1.28),
 stand('call',55.1,69.43,-.58),
 stand('manager',29.42,74.48,1.41),
 ...chat(24,78),
 stand('coffee',22.87,71.52,1.16),
 courier(4.25,59.15,8.57,59.15,1.08,.48),
 stand('call',6.95,48.6,-1.67),
 stand('manager',5.76,34.48,.23),
 stand('coffee',7.42,22.8,-1.03),
 courier(4.06,10.89,8.77,10.89,1.22,.34),
 ...chat(2,11),
 stand('manager',31.67,6.83,-1.01),
 work(39.83,20.54,40,22),
 work(48.93,23.60,49,22),
 work(58.23,20.68,58,22),
 stand('coffee',66.68,10.93,-.68),
 ...chat(126,34),
 stand('call',89.56,10.27,1.93),
 work(106.67,23.91,106.5,22),
 stand('coffee',112.68,6.93,-1.37),
 courier(120.13,22.73,124.31,22.73,1.34,.77),
 stand('manager',122.17,46.75,PI),
 courier(108.61,69.21,117.65,69.21,1.57,.23),
 work(103,51.47,103,53),
 work(89.82,51.60,90,53),
 stand('coffee',74.32,46.37,1.8),
 work(90.12,40.33,90,39),
 courier(92.43,30.86,99.25,30.86,1.46,.5),
 stand('call',57.77,30.72,1.16),
 work(27.26,37.46,27,39),
 work(25.02,54.43,25,53),
 courier(50.78,57.24,50.78,59.89,1.03,.23)
]
export const staff=roster.map((o,i)=>({...o,id:i+1,sex:((i%2===0&&i!==14)||i===15)?'女':'男',age: o.role==='manager'?46+i%13:25+(i*17)%19}))
export const occupied=new Set(staff.filter(o=>o.seat).map(o=>o.seat))
export const lounges=staff.filter(o=>o.role==='chat')
export function position(person,t,out={}){
 const {x,z,yaw,length,speed,offset}=person
 if(!length){out.x=x;out.z=z;out.yaw=yaw;return out}
 const trip=length/speed,leg=trip+.63
 const phase=(t+trip*offset)%(leg*2),back=phase>=leg,u=phase%leg
 const d=Math.min(u,trip)*speed/length
 const k=back?1-d:d
 out.x=x+(person.toX-x)*k;out.z=z+(person.toZ-z)*k
 out.yaw=yaw+PI*((back?1:0)+smooth((u-trip)/.63))
 out.stride=smooth(u/.125)*smooth((trip-u)/.125)
 return out
}
export function newStaff(){
 const layout={cache:new Map(),replacements:new Map(),loose:new Map(),active:new Set(),revision:0}
 return {layout,time:0,count:0,last:null,people:staff.map(profile=>({
  roll:profile.seat?seatState(profile.seat,layout):null,
  profile,...position(profile,0),clock:0,hit:-Infinity,notice:-Infinity,side:1,near:false
 }))}
}
function clear(a,b){
 const steps=Math.ceil(hypot(a.x-b.x,a.z-b.z)/.18)
 for(let i=1;i<steps;i++){
  const mid={x:a.x+(b.x-a.x)*i/steps,z:a.z+(b.z-a.z)*i/steps}
  if(nearby(mid.x,mid.z).some(o=>o.bottom<.9&&o.y>1.8&&touches(mid,o,.02)))return false
 }
 return true
}
export function staffStep(crowd,dt,p,b,moving,speed=0,heading=p.yaw||0){
 return staffGroup(crowd,dt,b,[{p,moving,speed,heading}])[0]
}
// Every pedestrian walks and reacts once. Each pet owns its contact latch.
export function staffGroup(crowd,dt,b,intents){
 crowd.time+=dt
 const t=crowd.time
 const loss=intents.map(()=>0),pets=intents.map(q=>q.p)
 for(const e of crowd.people){
  const a=e.profile
  if(a.length&&t-e.hit>3.25){
   const next=position(a,e.clock+dt)
   const gap=hypot(next.x-b.x,next.z-b.z)
   if(gap<.94&&gap<hypot(e.x-b.x,e.z-b.z)||pets.some(p=>p.y<1.82&&hypot(next.x-p.x,next.z-p.z)<.622))e.stride=0
   else{e.clock+=dt;Object.assign(e,next)}
  }else if(!a.length&&t-e.hit>3.25)e.clock+=dt
  if(e.roll)rollStep(e,dt,pets,crowd.layout)
  let strongest=null,fx=0,fz=0
  for(const [i,{p,moving,speed,heading}] of intents.entries()){
   const latch=i?'near2':'near'
   const dx=p.x-e.x,dz=p.z-e.z,d2=dx*dx+dz*dz
   const chair=a.role==='work',sofa=a.role==='chat'
   const r=chair?.824:sofa?.83:.625
   // A corner of a swivel chair may be the first point reached, including
   // when driving up from underneath the desk.
   const rim=chair&&moving&&d2<1.25&&e.roll.boxes.some(o=>
    p.y<o.y-.001&&p.y+.78>o.bottom&&touches({x:p.x+sin(heading)*speed*dt,z:p.z+cos(heading)*speed*dt},o))
   const atSeat=rim||((sofa||(chair&&(p.z-a.monitorZ)*a.seat.s>.8))&&p.y<.97&&d2<r*r)
   const atScreen=chair&&p.y>.6&&p.y<1.68&&Math.hypot(p.x-a.monitorX,p.z-a.monitorZ-a.seat.s*.665)<.54
   const close=atSeat||atScreen||(!chair&&!sofa&&p.y<1.68&&d2<r*r)
   const entered=close&&!e[latch]&&moving&&clear(p,e)
   // Resolve only the leading edge of a physical encounter. Visual gags
   // have a longer cooldown. Hitting a screen above the desk is separate.
   if(entered&&!atScreen){
    const lateral=(dx*cos(heading)-dz*sin(heading))/r
    loss[i]=Math.max(loss[i],.2+.32*Math.max(0,1-lateral*lateral))
   }
   e[latch]=close||(e[latch]&&d2<1.28)
   if(!entered)continue
   if(atSeat&&chair){
    const force=speed/Math.max(.01,Math.sqrt(d2))
    fx-=dx*force;fz-=dz*force
   }
   if(!strongest||speed>strongest.speed||speed===strongest.speed&&
     (dx<strongest.dx||dx===strongest.dx&&dz<strongest.dz))strongest={speed,heading,dx,dz,d2,atScreen}
  }
  if(e.flyingHit){
   const h=e.flyingHit
   if(!strongest||h.speed>strongest.speed)strongest={...h,d2:h.dx*h.dx+h.dz*h.dz}
   e.flyingHit=null
  }
  if(intents.length===1&&strongest&&e.roll&&!strongest.atScreen)launch(e,pets[0],strongest.speed,strongest.heading)
  else if(fx||fz)launch(e,{x:e.x-fx,z:e.z-fz},hypot(fx,fz),atan2(fx,fz))
  if(strongest&&t-e.hit>1.45)e.reaction=t
  if(strongest&&t-e.hit>5.8){
   const {speed,heading,dx,dz,d2,atScreen}=strongest
   e.hit=t;e.side=dx*cos(e.yaw)-dz*sin(e.yaw)>0?-1:1
   const facing=cos(heading-e.yaw)
   e.fall=a.role==='manager'&&speed>=5.4&&facing<-.48&&d2>0&&
    (dx*sin(e.yaw)+dz*cos(e.yaw))>.245
   e.screen=!!atScreen
   crowd.last=e;crowd.count++
   for(const witness of crowd.people)if(witness!==e&&hypot(e.x-witness.x,e.z-witness.z)<4.5&&clear(e,witness)){
    witness.notice=t+.14
    witness.look=atan2(e.x-witness.x,e.z-witness.z)
   }
  }
  if(t-e.notice>2.9&&hypot(e.x-b.x,e.z-b.z)<1.93&&clear(e,b)){
   e.notice=t;e.look=atan2(b.x-e.x,b.z-e.z)
  }
 }
 return loss
}
