import * as T from 'three'
import {trick,song} from './performance.mjs'
import {texture} from './surfaces'
export function accents(scene){
 const atlas={}
 function sprite(glyph,fill){
  const k=glyph+fill
  if(!atlas[k])atlas[k]=texture(128,128,c=>{
   c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';c.font='900 87px system-ui'
   c.lineWidth=10;c.strokeStyle='#fff7d2';c.strokeText(glyph,64,58)
   c.fillStyle=fill;c.fillText(glyph,64,58)
  })
  const obj=new T.Sprite(new T.SpriteMaterial({map:atlas[k],transparent:true,depthWrite:false}))
  scene.add(obj);return obj
 }
 const notes=song.map((_,i)=>sprite(i%2?'♫':'♪',i%2?'#ec5947':'#058681'))
 const stars=Array.from({length:6},(_,i)=>sprite(i%2?'✦':'★',i%2?'#ff742c':'#ffb608'))
 const tap=sprite('✴','#ff8224')
 const strain=sprite('?!','#ef492a')
 function at(m,p,x,y,z,size,alpha=1,spin=0){
  m.visible=alpha>0
  m.position.set(p.x+x,p.y+y,p.z+z);m.scale.setScalar(size)
  m.material.rotation=spin;m.material.opacity=alpha
 }
 return (g,playing)=>{
  const a=trick(g.showTime)
  const active=playing&&!g.flight
  const b=g.b,p=g.p
  notes.forEach((m,i)=>{
   m.visible=false
   const t=(a.t-song[i])/.655
   if(!active||g.taunt||a.id!=='sing'||t<0||t>1)return
   const r=(i%2?1:-1)*(.2+.52*t)
   at(m,b,Math.cos(b.yaw)*r,.64+t*.93,-Math.sin(b.yaw)*r,.41+.16*t,Math.sin(t*Math.PI)**.45,r*.55)
  })
  tap.visible=false
  if(active&&!g.taunt&&a.id==='pat'){
   for(const n of [.39,.76,1.12]){
    const t=(a.t-n)/.21
    if(t>=0&&t<1)at(tap,b,.24*Math.cos(b.yaw)-.13*Math.sin(b.yaw),.33+.2*t,-.24*Math.sin(b.yaw)-.13*Math.cos(b.yaw),.28+.25*t,1-t)
   }
  }
  const caught=playing&&g.flight?.result==='hit'
  const dt=caught?g.flight.elapsed-.2:g.time-g.hitTime
  stars.forEach((m,i)=>{
   m.visible=false
   if((!active&&!caught)||dt<0||dt>.58)return
   const t=dt/.58,u=i*Math.PI/3+t*3.3
   if(caught){
    at(m,b,(.21+.45*t)*Math.sin(u),.75+.42*Math.sin(t*Math.PI)+.152*Math.sin(i*4),(.21+.45*t)*Math.cos(u),.165+.05*t,1-t*t,u)
    return
   }
   at(m,p,(.18+t*.56)*Math.sin(u),.77+.35*Math.sin(t*Math.PI)+.12*Math.sin(i*4),(.18+t*.56)*Math.cos(u),.17+.12*g.hitPower,1-t*t,u)
  })
  strain.visible=false
  if(active&&g.stuck>.57)at(strain,p,0,1.14+.067*Math.sin(g.stuck*8),0,.44,1,-.13)
 }
}

// Small world-space puffs. An emitted puff stays on the floor at the spot
// where the paw kicked, even when the camera turns or the runner backs up.
export function pawFX(scene){
 const geo=new T.SphereGeometry(1,7,5)
 const pool=Array.from({length:14},()=>{
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,depthWrite:false}))
  m.visible=false;scene.add(m);return m
 })
 let last,stamp=0,index=0
 return (g,playing)=>{
  if(last!==g||!playing||g.flight){
   for(const m of pool)m.visible=false
   last=g;stamp=g.time
   return
  }
  const t=g.time,jam=g.stuck>.38
  if(g.grounded&&(jam||g.boost||g.drift)&&t-stamp>.036){
   const side=index%2?1:-1,angle=g.p.yaw
   const dx=Math.sin(angle),dz=Math.cos(angle),d=jam?-.21:-.39
   const m=pool[index++%pool.length]
   m.visible=true;m.userData={time:t,dx,dz,side}
   m.position.set(g.p.x+d*dx+.145*side*dz,g.p.y+.05,g.p.z+d*dz-.145*side*dx)
   m.userData.origin=m.position.clone()
   m.material.color.setHex(g.boost?0xffce51:0xffefcc)
   stamp=t
  }
  for(const m of pool){
   if(!m.visible)continue
   const {time,dx,dz,side,origin}=m.userData
   const u=(t-time)/.31
   if(u>1){m.visible=false;continue}
   m.position.set(origin.x+u*(.17*side*dz-.36*dx),origin.y+.11*u,origin.z-u*(.17*side*dx+.36*dz))
   m.material.opacity=.69*(1-u)
   m.scale.setScalar(.039+.102*u);m.scale.y*=.71
  }
 }
}

// Paired paw scuffs stay behind on the contacted surface and fade in place.
export function scuffs(scene){
 const geo=new T.PlaneGeometry(.049,.27)
 geo.rotateX(-Math.PI/2)
 const marks=Array.from({length:24},()=>{
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,color:0x73442a,depthWrite:false}))
  m.visible=false;scene.add(m);return m
 })
 let prev,stamp=0,n=0
 return (r,on)=>{
  if(!on||r!==prev){
   for(const m of marks)m.visible=false
   prev=r;stamp=r.time;return
  }
  if(r.grounded&&!r.flight&&r.time-stamp>.047&&r.speed>4&&(r.drift||r.keys.has('KeyS'))){
   const {x,y,z}=r.p,dx=Math.sin(r.heading),dz=Math.cos(r.heading)
   for(const s of [-.14,.14]){
    const m=marks[n++%marks.length]
    m.visible=true;m.userData.at=r.time;m.rotation.y=r.heading
    m.position.set(x+dz*s-.23*dx,y+.012,z-dx*s-.23*dz)
   }
   stamp=r.time
  }
  for(const m of marks)if(m.visible){
   m.material.opacity=.32*Math.max(0,1-(r.time-m.userData.at)/.53)
   if(!m.material.opacity)m.visible=false
  }
 }
}
