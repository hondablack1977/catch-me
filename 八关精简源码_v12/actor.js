import {panic} from './caught'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {beat,song,trick} from './performance.mjs'
import {blocked} from './world.mjs'
import {smooth} from './pounce.mjs'

const library={},V=T.Vector3,Q=T.Quaternion
const {sin,PI}=Math
const wrapYaw=a=>Math.atan2(sin(a),Math.cos(a))
const speakingBill=(rest,speech)=>speech?rest*(1-speech.look)+speech.look*(.94-2.75*speech.mouth):rest
// Runtime shapes for the lower bill and the inner wing seam. Keep the original GLB and UVs.
function chickenShapes(mesh){
 const geo=mesh.geometry,pos=geo.attributes.position
 const delta=new Float32Array(pos.count*3),fold=new Float32Array(pos.count*3)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const w=smooth((z-.36)/.066)*smooth((.082-Math.abs(x))/.038)*smooth((y-.56)/.027)*smooth((.643-y)/.018)
  // On the left the innermost feather shares a seam with the breast.
  // Gather it into the armpit as the wing opens, instead of stretching it.
  const u=smooth((x-.115)/.06)*smooth((.265-x)/.064)*smooth((z-.245)/.05)*smooth((.417-y)/.11)*smooth((y-.2)/.065)
  fold[i*3+1]=.132*u;fold[i*3+2]=-.038*u
  delta[i*3+1]=.024*w;delta[i*3+2]=.006*w
 }
 geo.morphTargetsRelative=true
 geo.morphAttributes.position=[new T.BufferAttribute(delta,3),new T.BufferAttribute(fold,3)]
 mesh.updateMorphTargets()
}
export async function loadModels(){
 const loader=new GLTFLoader()
 await Promise.all(Object.entries(window.models).map(async ([id,raw])=>{
  const bin=atob(raw),u=new Uint8Array(bin.length)
  for(let i=0;i<u.length;i++)u[i]=bin.charCodeAt(i)
  const model=await loader.parseAsync(u.buffer,'')
  model.scene.traverse(o=>{
   if(!o.isMesh)return
   if(id==='chicken')chickenShapes(o)
   o.frustumCulled=false;o.castShadow=true
   o.material.metalness=0;o.material.roughness=.83
   o.material.map.anisotropy=4
  })
  library[id]=model
 }))
 delete window.models
}
let spot
export function softShadow(){
 if(!spot){
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,1,64,64,64)
  grad.addColorStop(0,'#fff');grad.addColorStop(.54,'#ffffff80');grad.addColorStop(1,'#ffffff00')
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);spot=new T.CanvasTexture(c)
 }
 const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x482822,map:spot,transparent:true,depthWrite:false,opacity:.42}))
 m.rotation.x=-PI/2
 return m
}
// Sample a source clip per joint. Rest-relative rotations are applied after sampling,
// so a gesture can share the original stride and never accumulate between frames.
export function actor(id){
 const bird=id==='chicken',dog=id==='corgi',src=library[id]
 const root=new T.Group(),rig=clone(src.scene),shadow=softShadow()
 const size=bird?.84:dog?.84:.79
 root.add(rig,shadow);rig.updateMatrixWorld(true)
 let skin
 const bones={},bind={},rest=[],restQ=new Q(),offset=new Q(),rot=new T.Euler()
 rig.traverse(o=>{
  if(o.isSkinnedMesh)skin=o
  if(o.isBone){
   bones[o.name]=o
   const q=o.getWorldQuaternion(new Q()),local=o.quaternion.clone()
   bind[o.name]=[q,q.clone().invert(),local]
   rest.push([o,o.position.clone(),local])
  }
 })
 const shock=bird?panic(rig,bones):null
 const clips={}
 for(const clip of src.animations){
  const tracks=clip.tracks.map(track=>{
   const [name,key]=track.name.split('.'),joint=bones[name]
   if(!joint)throw Error('Unknown joint '+name)
   return {joint,key,curve:track.createInterpolant(),leg:/^(Ankle|Thigh|Shin|Toe|Heel)/.test(name)}
  })
  clips[clip.name]={duration:clip.duration,tracks}
 }
 const hip=bones.Root.position.clone(),slide=new V()
 function sample(name,time,feet=time){
  const clip=clips[name]
  for(const [o,p,q] of rest){o.position.copy(p);o.quaternion.copy(q)}
  for(const {joint,key,curve,leg} of clip.tracks){
   joint[key].fromArray(curve.evaluate((leg?feet:time)%clip.duration))
  }
  // Root travel and ballistic lift belong to the collision simulation.
  if(name==='Pounce')bones.Root.position.copy(hip)
 }
 function bend(name,x=0,y=0,z=0){
  const [basis,inverse]=bind[name]
  offset.setFromEuler(rot.set(x,y,z,'YXZ'))
  restQ.copy(inverse).multiply(offset).multiply(basis)
  bones[name].quaternion.multiply(restQ).normalize()
 }
 // Blend out the running wing cycle. Both sides beat together in the air,
 // with the outer feathers trailing the shoulder on lift and recovery.
 function spreadWings(phase){
  const open=smooth(phase/.22)*smooth((1-phase)/.25)
  const stroke=Math.cos((phase-.23)*PI*3.6)
  const trail=Math.cos((phase-.31)*PI*3.6)
  for(const s of [1,-1]){
   const side=s>0?'L':'R'
   for(const joint of ['Wing','WingMid']){
    const name=joint+side
    bones[name].quaternion.slerp(bind[name][2],open)
   }
   const shoulder=bones['Shoulder'+side]
   shoulder.position.add(slide.set(s*.063*open,.014*open,0).applyQuaternion(bind[shoulder.parent.name][1]))
   bones['WingMid'+side].position.y+=.058*open
   bones['WingTip'+side].position.y+=.062*open
   bend('Shoulder'+side,0,s*.12*open,s*(.18+.12*stroke)*open)
   bend('Wing'+side,0,s*.12*open,s*(.67+.34*stroke)*open)
   bend('WingMid'+side,0,0,s*(.58+.125*trail)*open)
   bend('WingTip'+side,0,0,s*(-.135+.14*trail)*open)
  }
  skin.morphTargetInfluences[1]=open
  return open
 }
 function chicken(time,taunt,phase,speech){
  const {id:move,t}=trick(time)
  const standing=taunt>0
  const look=speech?.look||0,turn=(speech?.yaw||0)*look
  const mouth=speech?.mouth||0
  const airborne=phase==null?0:spreadWings(phase)
  const flick=standing?0:move==='flick'?beat(t,0,.29,.95):0
  const cheek=standing?0:move==='pat'?beat(t,0,.34,1.15)*(1-airborne):0
  const solo=standing?0:move==='sing'?beat(t,0,.28,1.49):0
  const slap=cheek?(beat(t,.32)+beat(t,.69)+beat(t,1.05)):0
  const syllable=solo?song.reduce((a,n)=>Math.max(a,beat(t,n,.06,.19)),0):0
  const idleBill=standing?.47+.45*sin(taunt*13):.43+solo*.45-.89*syllable
  skin.morphTargetInfluences[0]=speakingBill(idleBill,speech)
  const flair=flick*(.85+.28*sin(9*t))
  const bob=standing?sin(taunt*9):0
  const tilt=standing?.4*sin(taunt*5):sin(time*.87)*.08
  // Share the glance across the chest and neck. The root keeps running forward.
  const free=1-look
  bend('Spine',(-.105*solo+.075*cheek+.055*bob)*free,.2*cheek*free+.18*turn,.04*bob-.08*flair*free)
  if(look){
   bend('Chest',-.08*look,.13*turn,-.045*turn)
   bones.Head.position.add(slide.set(.055*turn,.035*look,0).applyQuaternion(bind.Chest[1]))
  }
  bend('Head',(-.27*flair+.19*flick*sin(7*t)-.25*solo-.14*syllable-.105*bob)*free+look*(.045-.105*mouth),
    (-1.19*flair+.86*cheek+tilt)*free+.69*turn,
    (.29*flair-.18*cheek+.14*solo*sin(9*t)+.06*bob)*free+.065*turn)
  bend('Tail',-.32*slap+.11*bob,.13*sin(10*time)+.29*cheek,.17*slap)
  bend('TailTip',.14*sin(time*9+.3),.18*sin(time*5)+.25*slap)
  for(let i=1;i<=4;i++)bend('Comb_0'+i,.09*sin(time*14-i*.55)+.12*syllable,.12*flair,.06*sin(time*9-i))
  for(const s of [1,-1]){
   const side=s===1?'L':'R'
   const flap=standing?.58+.48*sin(taunt*21):(.28*solo+.09*syllable)*(1-airborne)
   const pat=s===1?cheek:0
   // Slide the scapula around the rib cage before the tip swings in.
   if(pat){
    const joint=bones.ShoulderL
    joint.position.add(new V(.085*pat,-.034*pat,-pat*(.104+.043*slap)).applyQuaternion(bind[joint.parent.name][1]))
   }
   bend('Shoulder'+side,0,pat*(.39+1.02*slap),0)
   bend('Wing'+side,.37*pat,-pat*(.66+.73*slap),s*(flap+pat*(1.06-.89*slap)))
   bend('WingMid'+side,.15*pat,s*.14*pat,s*(.4*flap-.12*slap))
   bend('WingTip'+side,.29*slap,0,s*.22*flap)
   if(standing){
    const step=Math.max(0,s*sin(taunt*8.3))
    bend('Thigh'+side,-.42*step)
    bend('Shin'+side,.68*step)
    bend('Ankle'+side,-.36*step)
   }
  }
 }
 function pet(g,moveTime){
  const h=g.time-g.hitTime,impact=beat(h,0,.075,.32)*g.hitPower
  const recoil=beat(h,.08,.12,.39)*g.hitPower
  const jam=smooth((g.stuck-.29)/.28),look=jam*beat(g.stuck%2.25,.8,.32,.92)
  const skid=sin(g.time*25)*jam
  const tilt=g.steer*Math.min(1,Math.abs(g.speed)*.16)
  const dip=g.low?.15:0
  const wind=smooth((g.speed-4)/8)*(g.flight?0:1)
  const lean=tilt*smooth(g.drift/.25)
  const brake=g.keys.has('KeyS')&&g.grounded&&!g.flight?smooth(g.speed/6):0
  const glance=g.glance||0
  bend('Spine',.14*brake,glance*.12,-.26*lean)
  bend('Head',-.12*brake,glance*.57,-.16*lean)
  if(dog)bend('Mouth',.11*wind+.09*brake)
  else for(let i=1;i<=8;i++)bend('Tail_0'+i,.026*wind,-.084*lean+.032*wind*sin(moveTime*12-i*.53))
  bend('Head',.41*impact-.32*recoil+.09*skid+.14*jam+.12*dip,tilt*.31-look*1.08,.13*look-.17*recoil)
  bend('Spine',.09*impact-.046*recoil,.04*tilt-.17*look,.075*tilt+.04*skid)
  for(const s of [1,-1]){
   const side=s>0?'L':'R'
   bend('Ear'+side,-wind*(.27+.074*sin(26*g.time+s))+.14*brake,0,-s*.12*wind)
   bend('EarTip'+side,-.19*wind+.094*sin(26*g.time+s-.65)*wind,0,.075*lean)
   bend('Ear'+side,.75*impact-.39*recoil+.14*skid,.05*s*tilt,s*(.23*jam+.19*impact))
   bend('EarTip'+side,.52*recoil-.21*impact,0,s*.1*jam)
   if(jam||impact){
    const scratch=Math.max(0,skid*s)
    bend('UpperArm'+side,-.34*skid*s-.19*impact)
    bend('Forearm'+side,.54*scratch+.23*impact)
    bend('Wrist'+side,-.5*scratch)
    bend('Thigh'+side,.22*skid*s)
    bend((dog?'Shin':'Hock')+side,-.34*scratch)
   }
  }
  if(dog){
   bend('Tail',-.48*impact+.17*jam,.55*jam*sin(19*g.time)+.24*tilt)
   bend('Mouth',.12*look+.075*jam)
  }else for(let i=1;i<=8;i++)bend('Tail_0'+i,.05*impact,.075*tilt+.07*jam*sin(moveTime*9-.46*i))
  // The nose projects beyond the physics capsule. Ease the mesh back
  // against a surface even after W is released, keeping steering unchanged.
  let setback=0
  if(!g.flight){
   const {x,y,z,yaw}=g.p
   for(let i=1;i<=5;i++){
    const d=i*.045
    if(g.canMove?!g.canMove(x+d*sin(yaw),z+d*Math.cos(yaw)):blocked({x:x+d*sin(yaw),y,z:z+d*Math.cos(yaw)},g.low?.39:.78,g.crowd.layout)){
     setback=(g.p.deck?.10:.265)-d;break
    }
   }
  }
  rig.position.z=-Math.max(setback,.19*jam)-.125*recoil-.065*impact
  rig.scale.z*=1-.12*impact+.045*recoil
 }
 function pose(p,yaw,ground,g,speech){
  const f=g.flight,taunt=bird?g.taunt:0
  const idle=(bird?taunt>0:!f&&g.grounded&&(Math.abs(g.speed)<.3||g.stuck>.12))
  const low=bird?p.low&&!taunt:g.low
  const clock=bird?g.showTime:g.time
  root.position.set(p.x,p.y+.008,p.z);root.rotation.y=yaw
  rig.position.set(0,0,0);rig.scale.setScalar(size)
  const caught=bird&&f?.result==='hit'
  if(bird){skin.morphTargetInfluences[1]=0;shock(caught?f.elapsed:0)}
  if(caught&&f.elapsed>.16)sample('Idle',f.elapsed*.63)
  else if(idle)sample('Idle',clock+taunt)
  else if(f&&!bird)sample('Pounce',.37+.33*smooth(f.age/.34)+.14*(1-f.left)+.68*smooth(f.elapsed/.53))
  else if(!bird&&!g.grounded)sample('Pounce',.78-.033*g.vy)
  else if(bird)sample('Run',clock*1.06,g.c*.29565)
  else sample('Run',g.travel*(dog?.193:.211))
  if(bird){if(!caught||f.elapsed<=.16)chicken(clock,taunt,caught||taunt?undefined:p.jumpPhase,speech)}
  else pet(g,clock)
  if(bird&&g.time-g.duckTime<.5&&!caught){
   const duck=beat(g.time-g.duckTime,0,.09,.4)
   rig.scale.y*=1-.38*duck
   bend('Head',-.35*duck)
  }
  if(f?.tangle){
   const bump=beat(f.elapsed,0,.11,.41)
   rig.rotation.z=(dog?1:-1)*.36*bump
  }else rig.rotation.z=0
  if(bird&&g.time-g.kick<.53&&!caught){
   const kick=beat(g.time-g.kick,0,.14,.38)
   bend('WingL',.5*kick,0,1.23*kick)
   bend('Spine',-.16*kick,0,-.17*kick)
   bend('Tail',-.47*kick,.39*kick)
   bend('ThighL',.69*kick)
  }
  if(!bird&&g.prank){
   const t=g.time-g.prank.time,flinch=beat(t,0,.1,.59)
   bend('Head',.21*flinch,.42*sin(24*t)*flinch,.31*flinch)
   bend('Spine',0,0,.24*g.prank.side*flinch)
  }
  if(f?.result==='hit'){
   const settle=smooth(f.elapsed/.37)
   if(bird){
    const t=f.elapsed,burst=.3+.7*Math.max(0,Math.cos(Math.max(0,t-.65)*3))**4
    const flutter=sin(t*39)*burst,yelp=sin(t*22)*burst
    const turn=g.victory?0:wrapYaw(f.yaw+PI-1.29-yaw)
    const brace=smooth((t-.08)/.22)
    bend('Spine',-.061*settle,.29*turn*brace,.054*flutter)
    bend('Head',-.11*brace+.06*yelp,.71*turn*brace+.085*sin(t*14),.124*burst*sin(t*11))
    bend('Tail',.65*settle,-.12*settle,.25*settle*flutter)
    for(let i=1;i<=4;i++)bend('Comb_0'+i,.163*sin(t*34-i),.06*flutter,.11*sin(t*27-i))
    for(const s of [1,-1]){
     const side=s>0?'L':'R'
     bend('Wing'+side,.1,0,s*brace*(.87+.45*flutter))
     bend('WingMid'+side,0,.21*flutter,s*.41*brace)
    }
    skin.morphTargetInfluences[0]=speakingBill(-.42-.64*yelp,speech)
   }else{
    rig.position.z-=(dog?.245:.215)*settle
    bend('Head',.11*settle,0,.16*settle)
    for(const s of [1,-1])bend(s>0?'EarL':'EarR',-.22*settle,0,s*.12*settle)
   }
  }
  if(low)rig.scale.y*=bird?.79:.63
  shadow.position.y=ground-p.y+.024;shadow.scale.set(bird?.72:.84,bird?.78:1.13,1)
  shadow.material.opacity=.51/(1+2*Math.max(0,p.y-ground))
 }
 return {id,root,pose,bones,rig}
}
