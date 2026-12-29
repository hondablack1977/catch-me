import {freeFeet} from './footwork.mjs'
import {blocked,touches,W,H} from './world.mjs'
const {hypot,sin,cos,abs,min,max}=Math
export function cue(r,text,seconds=.83){r.notice={text,end:r.time+seconds}}
export function impact(r,x,z,loss,text){
 if(r.flight||r.safeUntil>r.time)return false
 r.safeUntil=r.time+.78
 r.shove={x,z}
 r.speed*=1-loss
 r.boost=r.drift=0
 r.hitPower=min(1,.35+loss);r.hitTime=r.time;r.hitChair=false
 cue(r,text)
 return true
}
function slide(r,dx,dz){
 const {p}=r
 for(const [key,d] of [['x',dx],['z',dz]]){
  const old=p[key]
  p[key]+=d
  if(!freeFeet(r,p.x,p.z)){p[key]=old;continue}
  if(r.canMove){if(!r.canMove(p.x,p.z))p[key]=old;continue}
  if(p.x<.3||p.x>W-.3||p.z<.3||p.z>88||p.z>H-.3&&(p.x<55.4||p.x>72.6)||
    blocked(p,r.low?.39:.78,r.crowd.layout))p[key]=old
 }
}
export function bumpPair(g,dt){
 const [a,b]=g.runners
 for(const r of g.runners)if(r.shove&&!r.flight){
  const v=r.shove,k=Math.exp(-dt*8)
  if(!r.canMove)slide(r,v.x*dt,v.z*dt)
  v.x*=k;v.z*=k
  if(hypot(v.x,v.z)<.05)r.shove=null
 }
 const x=b.p.x-a.p.x,z=b.p.z-a.p.z,d=hypot(x,z)
 if(d>.86||abs(a.p.y-b.p.y)>.6||a.flight||b.flight){g.touching=0;return}
 if(d>=.71||d<.00001)return
 // After sustained contact let either player squeeze past a parked rival.
 g.touching=(g.touching||0)+dt
 if(g.touching>.29&&min(abs(a.speed),abs(b.speed))<3)return
 const nx=x/d,nz=z/d
 const closing=r=>sin(r.heading)*nx+cos(r.heading)*nz
 const va=closing(a)*a.speed,vb=closing(b)*b.speed
 const force=va-vb
 const depth=min(.055,(.71-d)*.5)
 slide(a,-nx*depth,-nz*depth);slide(b,nx*depth,nz*depth)
 if(force<2.1||g.touching>dt)return
 const behind=cos(a.heading-b.heading)>.72&&abs(closing(a)+closing(b))>1.45
 for(const [r,direction] of [[a,-1],[b,1]]){
  const tail=behind&&closing(r)*direction<0
  const push=min(5,force*.6)*(r===a?b:a).handling.strike*(tail?.35:1)
  const attack=!behind&&(r===a?va:-vb)>force*.67
  const loss=tail?.42:behind?.05:attack?.09:min(.45,force*.048)
  impact(r,direction*nx*push,direction*nz*push,loss,tail?'追尾减速！':behind?'被顶了一下！':attack?'抢到内线！':'被挤开了！')
 }
}
export function incoming(g){
 for(const m of g.crowd.layout.active){
  const speed=hypot(m.vx,m.vz)
  if(speed<2.15)continue
  let hit=false
  for(const r of g.runners){
   const own=m.owners?.has(r.p)
   if(r.flight||own&&!m.rebound||m.done.has(r))continue
   const {p}=r,x=p.x-m.x,z=p.z-m.z,d=hypot(x,z)
   const approach=x*m.vx+z*m.vz
   if(d<1.1&&approach>0&&r.speed>4)m.near.add(r)
   if(m.serve&&d<1.34&&approach>0&&r.grounded&&r.speed>3&&r.keys.has("ShiftLeft")){
    m.owners=new Set([r.p]);m.done.add(r);m.serve=false;m.rebound=false
    m.vx=10*sin(r.heading);m.vz=10*cos(r.heading);m.vy=4.6;m.spin*=-1
    r.boost=max(1.45,r.boost);cue(r,"飞椅反打！")
    ;(r.plays??=[]).push({action:"return-chair",key:m.id,at:r.time})
    break
   }
   if(m.boxes.some(o=>touches(p,o)&&o.bottom<p.y+(r.low?.39:.78)&&o.y>p.y)){
    m.done.add(r);hit=true
    impact(r,m.vx*.48,m.vz*.48,.52,own?'反弹砸到自己！':'飞椅命中！')
   }else if(m.near.has(r)&&approach<0&&d>.94){
    m.done.add(r)
    if(!own&&r.speed>4&&!(r.safeUntil>r.time)){
     r.boost=max(.68,r.boost);cue(r,'极限闪避！加速')
    }
   }
  }
  if(hit){m.vx*=-.28;m.vz*=-.28;m.spin*=-.52;m.rebound=true}
 }
}
