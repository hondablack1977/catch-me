import {officeWindow} from './window'
import {decorate} from './decor'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {walls,screens,doors} from './world.mjs'
import {furnish} from './furniture'
import {finishFloor,texture,random} from './surfaces'
const PI=Math.PI
function occludes(o,cam,p){
 if(Math.abs(o.x-p.x)>o.w/2+7||Math.abs(o.z-p.z)>o.l/2+7||o.y<=p.y+.06)return false
 let near=0,far=1
 for(const [a,b,r] of [[p.x-o.x,cam.x-p.x,o.w/2+.24],[p.z-o.z,cam.z-p.z,o.l/2+.24],[p.y+.36-o.bottom-o.h/2,cam.y-p.y-.36,o.h/2+.19]]){
  if(Math.abs(b)<1e-6){if(Math.abs(a)>r)return false;continue}
  const t=-a/b,w=r/Math.abs(b);near=Math.max(near,t-w);far=Math.min(far,t+w)
  if(near>far)return false
 }
 return far>.055
}
export function office(scene){
 finishFloor(scene)
 const window=officeWindow(scene)
 const signMeshes=[],obj=new T.Object3D(),groups=new Map()
 const geo={ring:new T.TorusGeometry(.41,.09,5,14),shade:new T.CylinderGeometry(.29,.5,1,14),box:new T.BoxGeometry(),round:new RoundedBoxGeometry(1,1,1,1,.125),tube:new T.CylinderGeometry(.5,.49,1,10),oval:new T.SphereGeometry(.5,9,7),ceiling:new T.BoxGeometry(),lit:new T.BoxGeometry()}
 const mats=new T.MeshLambertMaterial(),ghostMat=new T.MeshLambertMaterial({transparent:true,opacity:.115,depthWrite:false})
 const batches={}
 for(const key of Object.keys(geo))batches[key]={count:0}
 function add(o,type,x,y,z,w,h,l,col,rz=0,ry=0,rx=0){
  const batch=batches[type]
  obj.position.set(x,y,z);obj.scale.set(w,h,l);obj.rotation.set(rx,ry,rz,'YXZ');obj.updateMatrix()
  if(!groups.has(o))groups.set(o,[])
  groups.get(o).push({matrix:obj.matrix.clone(),color:new T.Color(col),batch})
  batch.count++
 }
 furnish(add)
 // Tall door jambs and an amber transom, visible from pet height.
 const rand=random(173)
 const light=0xffefc3
 for(const {horizontal:h,pos,c,width} of doors){
  const x=h?c:pos,z=h?pos:c
  const o={x,z,w:h?width:.24,l:h?.24:width,h:.33,bottom:2.76,y:3.09}
  if(pos!==16&&pos!==80&&z!==8){
   add(o,'box',x,2.95,z,o.w,.58,o.l,0x2c766c)
   add(o,'lit',x,2.655,z,h?width:.18,.048,h?.18:width,light)
  }
  for(const s of [-1,1]){
   const u=x+(h?s*width/2:0),v=z+(h?0:s*width/2)
   const post={x:u,z:v,w:.32,l:.32,bottom:0,h:3.32,y:3.32}
   add(post,'box',u,2.78,v,.277,.78,.277,0x19594f)
   add(post,'box',u,.26,v,.294,.52,.294,0xdca753)
  }
 }
 function panel(o,x,y,z,w,h,yaw,map,glow=false){
  const mat=glow?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map})
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  if(map.userData.cutout)mat.alphaTest=.4
  m.position.set(x,y,z);m.rotation.y=yaw
  signMeshes.push({mesh:m,o});scene.add(m)
 }
 decorate(add,panel)
 const posters=[['#f8db9b','#f6774d','#1d6969','#edb54c'],['#c6ecdf','#159791','#134358','#fff3bf'],['#f8d4bb','#e19449','#ad4643','#fff5d6']].map((colors,i)=>texture(384,384,(c,w,h)=>{
  c.fillStyle=colors[0];c.fillRect(0,0,w,h)
  c.fillStyle=colors[3];c.beginPath();c.arc(130+60*i,115,68,0,PI*2);c.fill()
  for(let j=0;j<2;j++){
   c.fillStyle=colors[1+j];c.beginPath();c.moveTo(0,h);c.lineTo(0,112+159*j)
   c.bezierCurveTo(157,125+56*j,167,326-130*j,384,201+48*j);c.lineTo(w,h);c.fill()
  }
  c.lineWidth=14;c.strokeStyle='#fff4df';c.strokeRect(7,7,370,370)
 }))
 const windows=Array.from({length:5},()=>texture(512,360,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#82cfef');sky.addColorStop(.76,'#ffefd1');c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let i=0;i<16;i++){
   c.fillStyle='#fff9e78a';c.beginPath();c.ellipse(rand()*512,rand()*100+20,50,9,0,0,PI*2);c.fill()
  }
  for(let i=0;i<14;i++){
   const x=i*42,y=152+rand()*142
   c.fillStyle=['#bdd7d9','#93bec9','#b0c7c7'][i%3];c.fillRect(x,y,50,280)
   c.fillStyle='#fff2bdad';for(let u=0;u<3;u++)for(let v=0;v<9;v++)c.fillRect(x+6+u*11,y+9+v*15,6,8)
  }
  c.fillStyle='#fff7d8';for(let x=0;x<512;x+=170)c.fillRect(x,0,7,h)
  c.fillRect(0,88,w,5)
  c.strokeStyle='#ae7740';c.lineWidth=14;c.strokeRect(0,0,w,h)
 }))
 for(const o of walls){
  const flat=o.w>o.l,n=Math.max(o.w,o.l)
  const outer=o.x===0||o.x===128||o.z===0||o.z===80
  if(n<2.55)continue
  for(const dir of [-1,1]){
   if(outer&&((o.x===0||o.z===0)?dir<0:dir>0))continue
   const count=Math.max(1,Math.floor(n/(outer?3.7:5)))
   for(let j=0;j<count;j++){
    if(!outer&&count>2&&rand()<.35)continue
    const u=(j+.5-count/2)*n/count
    const x=o.x+(flat?u:.153*dir),z=o.z+(flat?.153*dir:u)
    const w=outer?Math.min(5,n/count-.24):1.38
    const h=outer?2:1.35,angle=flat?(dir>0?0:PI):dir*PI/2
    add(o,'box',x,2,z,flat?w+.08:.052,h+.08,flat?.052:w+.08,0x885439)
    panel(o,x+(flat?0:dir*.029),2,z+(flat?dir*.029:0),w,h,angle,outer?windows[j%5]:posters[Math.floor(rand()*3)],outer)
   }
  }
 }
 for(const [x,z,yaw,label] of [[6,16.16,0,'会议室 A'],[12.84,8,-PI/2,'会议室 B'],[25.84,8,-PI/2,'会议室 C'],[33,15.84,PI,'青区工位'],[65,16.16,0,'会议室 D'],[71.84,8,-PI/2,'会议室 E'],[85.84,8,-PI/2,'会议室 F'],[91,15.84,PI,'珊瑚工位'],[111,16.16,0,'茶水间'],[114.84,8,-PI/2,'员工餐区']]){
  const tex=texture(512,128,(c,w,h)=>{
   c.fillStyle='#154943';c.fillRect(0,0,w,h);c.fillStyle='#fff0c7'
   c.textAlign='center';c.textBaseline='middle';c.font='900 78px system-ui';c.fillText(label,256,64)
  })
  panel(null,x,2.85,z,2.76,.69,yaw,tex,true)
 }
 const ceil=new T.Mesh(new T.PlaneGeometry(128,80),new T.MeshBasicMaterial({color:0xfff0db}))
 ceil.position.set(64,4.32,40);ceil.rotation.x=PI/2;scene.add(ceil)
 for(let x=2;x<128;x+=4)for(let z=2;z<80;z+=4){
  const o={x,z,w:4,l:4,h:.12,bottom:4.16,y:4.28}
  add(o,'ceiling',x,4.25,z,3.97,.13,3.97,0xe2cdb2)
  add(o,'ceiling',x,4.12,z,2.2,.08,.64,0xa38c72)
  add(o,'lit',x,4.075,z,2.08,.04,.56,0xfff9db)
 }
 for(const [key,b] of Object.entries(batches)){
  const main=new T.InstancedMesh(geo[key],(key==='lit'||key==='ceiling')?new T.MeshBasicMaterial():mats,b.count)
  const ghost=new T.InstancedMesh(geo[key],ghostMat,b.count)
  b.main=main;b.ghost=ghost
  main.castShadow=key!=='lit'&&key!=='ceiling';main.receiveShadow=key!=='ceiling'
  main.frustumCulled=ghost.frustumCulled=false
  scene.add(main,ghost)
 }
 // Cull complete props, then repack only nearby instances when the camera changes cells.
 let lastX,lastZ,lastLayout,lastRevision,lastExcluded,active=[]
 const scratch=new T.Matrix4(),pivot=new T.Matrix4(),rot=new T.Euler()
 const seatMatrices=new Map()
 const all=Array.from(groups,([o,parts])=>({o,parts}))
 // The collision proxy is split at the cushion and does not tilt. Cache
 // the whole rendered chair, including armrests, clothing and wheels.
 const chairs=new Map(),partBox=new T.Box3()
 for(const group of all){
  if(group.o.bottom>=3.8||group.o.y<.1)continue
  const id=group.o.seatId
  if(group.o.chair){
   if(!chairs.has(id))chairs.set(id,{bounds:new T.Box3(),world:new T.Box3()})
   group.chair=chairs.get(id)
  }
  group.bounds=group.chair?.bounds||new T.Box3()
  for(const part of group.parts){
   const geo=part.batch.main.geometry
   if(!geo.boundingBox)geo.computeBoundingBox()
   group.bounds.union(partBox.copy(geo.boundingBox).applyMatrix4(part.matrix))
  }
 }
 const padding=new T.Vector3(.38,.41,.38)
 for(const group of all)if(group.bounds&&!group.chair)group.bounds.expandByScalar(.22)
 const ray=new T.Ray(),aim=new T.Vector3(),hit=new T.Vector3()
 function masks(box,cam,p){
  aim.set(p.x,p.y+.43,p.z)
  if(box.containsPoint(cam))return true
  ray.origin.copy(cam);ray.direction.subVectors(aim,cam).normalize()
  return ray.intersectBox(box,hit)&&cam.distanceToSquared(hit)<cam.distanceToSquared(aim)
 }
 function cut(cam,targets,layout,excluded,flight=false){
  const X=Math.floor(cam.x/3),Z=Math.floor(cam.z/3)
  let change=X!==lastX||Z!==lastZ||excluded!==lastExcluded||layout!==lastLayout||layout?.revision!==lastRevision
  if(layout!==lastLayout||layout?.revision!==lastRevision){
   lastLayout=layout;lastRevision=layout?.revision
   seatMatrices.clear()
   if(layout)for(const m of layout.loose.values()){
    const matrix=new T.Matrix4().makeRotationFromEuler(rot.set(0,m.angle,m.tilt,'YXZ'))
    matrix.setPosition(m.x,m.y+.45,m.z)
    matrix.multiply(pivot.makeTranslation(-m.seat.x,-.45,-m.seat.z))
    seatMatrices.set(m.id,matrix)
   }
  }
  if(change){
   lastX=X;lastZ=Z;lastExcluded=excluded
   active=all.filter(({o})=>{
    if(excluded?.has(o))return false
    const q=layout?.replacements.get(o)||o
    return Math.abs(q.x-cam.x)<33+q.w/2&&Math.abs(q.z-cam.z)<33+q.l/2
   })
  }
  if(flight)for(const [id,chair] of chairs){
   const box=chair.world.copy(chair.bounds),motion=seatMatrices.get(id)
   if(motion)box.applyMatrix4(motion)
   box.expandByVector(padding)
   chair.blocked=targets.some(p=>masks(box,cam,p))
  }
  for(const group of active){
   const {o,chair}=group
   // Repack if either view changes the mask, even in the same camera cell.
   const masked=!!(flight&&chair?.blocked)
   if(group.masked!==masked){group.masked=masked;change=true}
   const proxy=layout?.replacements.get(o)||o
   const hide=flight&&group.bounds
    ? (chair?masked:targets.some(p=>masks(group.bounds,cam,p)))
    : proxy.bottom<3.8&&o.col!==0xffb322&&targets.some((p,i)=>(!i||(!o.chair&&Math.hypot(cam.x-p.x,cam.z-p.z)<11))&&occludes(proxy,cam,p))
   if(hide!==o.hidden){change=true;o.hidden=hide}
  }
  for(const {o,mesh} of signMeshes)mesh.visible=(!o||!o.hidden)&&mesh.position.distanceToSquared(cam)<1024&&mesh.position.distanceToSquared(cam)>1
  if(!change)return
  for(const b of Object.values(batches))b.main.count=b.ghost.count=0
  for(const {o,parts,masked} of active)if(!masked)for(const p of parts){
   const batch=o.hidden?p.batch.ghost:p.batch.main
   const transform=o.chair&&seatMatrices.get(o.seatId)
   batch.setMatrixAt(batch.count,transform?scratch.multiplyMatrices(transform,p.matrix):p.matrix)
   batch.setColorAt(batch.count++,p.color)
  }
  for(const b of Object.values(batches))for(const mesh of [b.main,b.ghost]){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
 return {cut,window}
}
