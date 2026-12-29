import * as T from 'three'
import {shoulder} from './sight'
import {mall} from './mall'
import {airspace} from './airshow'
import {coaster} from './roller'
import {car} from './cars'
import {actor} from './actor'
import {smooth} from './pounce.mjs'
import {wrap,clamp} from './sim.mjs'
import {rail,stage,terminus,floorAt,accessible,offset,X,Z,jumpProgress,seated} from './course.mjs'
const {sin,cos,abs,PI,hypot,max,min}=Math,V=T.Vector3
export function followTrack(view,r,dt,dual){
 const {cam}=view
 const {t,lane}=r.ride,p=r.p
 const shock=r.hitPower*max(0,1-(r.time-r.hitTime)/.46)**2
 const eye=rail(t,lane,!r.ride.fly)
 // Frame the skylight from the approach. Let the car pitch through the
 // short fork without swinging the entire camera on a five metre boom.
 const skylight=stage(t)===8
 const pitch=skylight?eye.angle*.12:eye.angle
 const dx=sin(pitch),dz=cos(pitch)
 const back=4+1.25*smooth((t-.92)/.98)
 const mount=t<seated?.54*smooth(jumpProgress(t)):0
 const rise=(p.y-eye.y)*cos(eye.angle)+(p.z-eye.z)*sin(eye.angle)
 const follow=rise*.32
 const baseY=skylight?5+(eye.y-5)*.47:eye.y
 const foot=t<seated?25+(p.y-25-mount)*.36:baseY+follow*dz
 const along=t<seated?p.z:eye.z+follow*dx
 const lift=2.42+shock*.17*sin(r.time*50)
 const centre=p.x+(rail(t,r.ride.cross?.from??lane).x-p.x)*.24*(r.ride.cross?1-r.ride.cross.age/.48:0)
 cam.position.set(centre+.12,foot+lift*dz+back*dx,along+lift*dx-back*dz)
 const focus=new V(p.x,foot+.54*dz-1.9*dx,along+.54*dx+1.9*dz)
 cam.up.set(0,dz,dx)
 // Pull to a lateral tracking shot at the two inversions. Keep the horizon
 // upright while the cars turn upside down. Blend on horizontal track.
 for(const [start,end] of [[4.79,9.34],[11.19,15.04]]){
  const f=smooth((t-start+.54)/.94)*smooth((end+.52-t)/.92)
  if(!f)continue
  const dir=r.ride.span
  const side=new V(p.x+dir*6.4,foot+2.5*dz+3.1*dx,along+2.5*dx-3.1*dz)
  cam.position.lerp(side,f)
  focus.lerp(new V(p.x,foot+.54*dz-.61*dx,along+.54*dx+.61*dz),f)
  cam.up.lerp(new V(0,1,0),f).normalize()
 }
 const speedFov=62+min(10,r.speed*.39)
 if(view.car!==r.ride){view.car=r.ride;view.trackFov=speedFov}
 view.trackFov+=(speedFov-view.trackFov)*(1-Math.exp(-dt*9))
 cam.fov=view.trackFov
 if(t<seated&&r.ride.entry){
  const w=1-smooth(jumpProgress(t))
  view.heading+=wrap(r.heading-view.heading)*(1-Math.exp(-dt*11))
  const dx=sin(view.heading),dz=cos(view.heading),back=3.18+r.speed*.071
  const y=25+(p.y-25)*.41
  cam.position.lerp(new V(p.x-dx*back,y+1.81+.032*r.speed,p.z-dz*back),w)
  focus.lerp(new V(p.x+dx*1.8,y+.37,p.z+dz*1.8),w)
  cam.fov+=((dual?61:53)+r.speed*.35-cam.fov)*w
 }else view.heading=0
 const w=smooth((t-18.32)/(terminus-18.32))
 cam.position.lerp(new V(p.x,7.376,p.z-3.94),w)
 focus.lerp(new V(p.x,5.44,p.z+1.75),w)
 cam.fov+=(64.16-cam.fov)*w
 cam.lookAt(focus)
 cam.rotateZ(.045*shock*sin(r.time*43))
}
function followMall(view,r,dt,g){
 const {cam}=view,p=r.p,f=r.flight,zoom=f?.zoom||0
 cam.up.set(0,1,0)
 view.heading+=wrap(r.heading-view.heading)*(1-Math.exp(-dt*12))
 const dx=sin(view.heading),dz=cos(view.heading)
 const shock=r.hitPower*max(0,1-(r.time-r.hitTime)/.43)**2
 const y=floorAt(p.x,p.z,p.deck)+(p.y-floorAt(p.x,p.z,p.deck))*.6
 let back=3.25+abs(r.speed)*.075
 const across=min(.83,max(0,p.y-floorAt(p.x,p.z,p.deck))*.75)*smooth((r.time-(r.arrival??-1))/.48)
 const focus=new V(p.x+dx*1.75,y+.44,p.z+dz*1.75)
 cam.position.set(p.x-dx*back+dz*across,y+2.08+abs(r.speed)*.032+shock*.13*sin(r.time*66),p.z-dz*back-dx*across)
 if(f){
  const dist=max(3.6,2.91/cam.aspect),q=f.target
  if(view.attempt!==f){view.attempt=f;view.shotYaw=shoulder(g,r,dist)}
  const a=view.shotYaw
  cam.position.lerp(new V(q.x-sin(a)*dist,q.y+1.1,q.z-cos(a)*dist),zoom)
  focus.lerp(new V(q.x-sin(f.yaw)*.42,q.y+.39,q.z-cos(f.yaw)*.42),zoom)
 }
 // Lift above a shop display if backed against it.
 let obstructed=false
 for(let k=.14;k<=1;k+=.12)if(!accessible(p.x+(cam.position.x-p.x)*k,p.z+(cam.position.z-p.z)*k,.48,p.deck)){
  obstructed=p.z>Z+3
  break
 }
 view.lift=(view.lift||0)+((obstructed?1.52:0)-(view.lift||0))*(1-Math.exp(-dt*13))
 cam.position.y+=view.lift
 cam.lookAt(focus);cam.fov=60+min(5,abs(r.speed)*.45)-15*zoom
 cam.rotateZ(.02*r.steer+shock*.029*cos(r.time*49))
}
export function cityRenderer(renderer){
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff3d6,1.87)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0003;sun.shadow.normalBias=.018
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:130})
 sun.shadow.camera.updateProjectionMatrix()
 scene.add(sun,sun.target,new T.HemisphereLight(0xffffff,0xffd2a2,1.63))
 scene.background=new T.Color(0x95dafa)
 scene.fog=new T.Fog(0xd7eff0,27,110)
 const link=new T.Group(),railScene=new T.Group(),mallScene=new T.Group()
 scene.add(link,mallScene);link.add(railScene)
 const updateRail=coaster(railScene),updateMall=mall(mallScene),flyovers=airspace(link,true)
 const cast=['corgi','cat','chicken'].map(id=>{
  const body=actor(id),cart=car(link,id)
  link.add(body.root)
  const parts=[]
  for(const root of [cart.root,body.rig])root.traverse(m=>{
   if(m.isMesh)parts.push({m,solid:m.material})
  })
  function opacity(value){
   for(const part of parts){
    const {m,solid}=part
    if(value>=1){m.material=solid;continue}
    if(!part.fade){
     part.fade=solid.clone();part.fade.transparent=true;part.fade.depthWrite=false
    }
    m.material=part.fade;m.material.opacity=value
   }
  }
  return {body,cart,opacity}
 })
 // Reuse the very same track, cars and performers through the office portal.
 // Only one world transform changes between cameras, never the simulation.
 function render(g,r,view,w,h,dt,speech,lobby=null){
  const {cam}=view
  const parent=lobby||scene
  if(link.parent!==parent)parent.add(link)
  link.visible=true
  if(lobby)link.position.copy(offset)
  else{
   link.position.set(0,0,0)
   if(r.ride)followTrack(view,r,dt,g.dual)
   else followMall(view,r,dt,g)
  }
  cam.updateProjectionMatrix()
  const {x,y,z}=r.p
  sun.position.set(x+24,y+54,z+21);sun.target.position.set(x,y,z)
  const indoor=r.ride?smooth((r.ride.t-15.1)/4.25):1
  const approach=r.ride?smooth((r.ride.t-2)/2):1
  scene.fog.near=46-29*indoor;scene.fog.far=146-57*approach-52*indoor
  scene.background.setHex(0x95dafa).lerp(scene.fog.color,indoor)
  for(const m of cast){m.body.root.visible=m.cart.root.visible=false;m.opacity(1)}
  function place(m,p,state,t,lane,bird){
   const {body,cart}=m
   const on=t>=1.56&&t<terminus
   const roll=p.bank||0
   const waiting=t<1.56
   const shock=state.hitPower*max(0,1-(state.time-state.hitTime)/.42)
   const elapsed=g.time-state.arrival
   const braking=elapsed>=0&&elapsed<.62&&t===terminus
   cart.root.visible=on||waiting||braking
   if(cart.root.visible){
    const base=waiting?rail(1.56,lane):braking?rail(terminus,state.exitLane):p
    if(braking){
     const stop=min(1,elapsed/.38)
     base.z+=1.85*stop*(2-stop)
     base.y-=2.3*smooth((elapsed-.15)/.47)
    }
    cart.root.position.set(base.x,base.y,base.z)
    cart.root.rotation.set(base.angle||0,0,roll+shock*.14*sin(g.time*42))
    cart.update(g.time,shock)
   }
   if(t<0)return
   body.root.visible=true
   const a=on?p.angle:0
   const q=on?{...p,x:p.x-.54*sin(roll),y:p.y+.54*cos(a)*cos(roll),z:p.z+.54*sin(a)}:p
   body.pose(q,bird?g.turn+p.yaw:state.flight?.yaw??p.yaw,t<terminus?25:floorAt(p.x,p.z,p.deck),on?{...state,grounded:true,speed:0,stuck:0}:bird&&waiting?{...state,c:state.birdTime*8.9}:state,bird?speech:null)
   body.root.rotation.x=a;body.root.rotation.z=roll
   body.root.scale.setScalar(1+.14*(on?smooth((t-1.56)/.2):braking?1-smooth(elapsed/.2):0));body.root.children[1].visible=!on&&!(waiting&&p.z>131.4)
  }
  for(const other of g.runners){
   if(other.transit||other.course)continue
   const driver=cast[Number(!!other.slot!==!!g.swapped)]
   if(other.zone==='office'){
    if(lobby||r.ride?.t<3)place(driver,other.p,other,-1,other.side??(other.slot===Number(g.side)?1:-1),false)
    continue
   }
   if(other!==r&&r.zone==='mall'&&other.zone==='mall'&&r.p.deck!==other.p.deck)continue
   if(other!==r&&(r.flight||!r.ride&&!other.ride&&hypot(other.p.x-x,other.p.y-y,other.p.z-z)<.58))continue
   if(other!==r&&r.ride&&other.ride){
    const ray=new V().copy(cam.position).sub(r.p)
    const to=new V().copy(other.p).sub(r.p)
    // Keep the rival visible through impact. Only soften a car directly
    // between this eye and its driver, independently for the other view.
    const depth=to.dot(ray)/ray.length()
    const side=to.cross(ray).length()/ray.length()
    driver.opacity(1-.72*smooth(depth/.9)*smooth((1.56-side)/.85))
   }
   place(driver,other.p,other,other.ride?.t??terminus,other.ride?.span,false)
  }
  if(!g.hop&&!g.track&&(r.zone!=='mall'||r.p.deck===g.b.deck||Math.abs(r.p.y-g.b.y)<2))place(cast[2],g.b,g,g.birdTime??-1,0,true)
  railScene.visible=!!lobby||!!r.ride||z<Zlimit&&x<36
  mallScene.visible=!r.ride||r.ride.t>4
  if(railScene.visible)updateRail(g)
  flyovers(g,r,cam)
  if(lobby)return {cam}
  if(mallScene.visible)updateMall(g,r,cam)
  renderer.render(scene,cam)
  return {cam,target:cast[2].body.root.children[0]}
 }
 render.preview=(g,cam,lineup)=>{
  if(link.parent!==scene)scene.add(link)
  link.visible=mallScene.visible=true
  railScene.visible=false
  link.position.set(0,0,0)
  const r=g.runners[0],{x,y,z}=r.p
  scene.fog.near=10;scene.fog.far=30;scene.background.copy(scene.fog.color)
  sun.position.set(x+24,y+54,z+21);sun.target.position.set(x,y,z)
  flyovers(g,null,cam)
  updateMall(g,r,cam)
  for(const m of cast){m.cart.root.visible=false;m.opacity(1)}
  lineup(cast.map(m=>m.body))
  renderer.render(scene,cam)
 }
 render.hide=()=>{link.visible=false}
 return render
}
const Zlimit=293
