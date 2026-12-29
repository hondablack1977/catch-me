// Store the unchanged facade's world transforms, not a camera view. Distance
// checks, materials, lights and per-screen visibility still run in draw().
exports.gate=(r,edit)=>{
 r.contents="import * as gatePool from 'craft-residency'\n"+r.contents
 edit('export function banquetGate(batch,sign){',`
 let front11
 gatePool.register(2,()=>gatePool.defer('cup.facade',()=>{
  const commands=[]
  const stamp=new T.Object3D()
  const local=(p,a=p.yaw||0)=>{
   const u=cos(a),v=sin(a)
   return (kind,x,y,z,w,h,d,C,yaw=0,pitch=0,roll=0)=>{
    const px=p.x+x*u+z*v,py=p.y+y,pz=p.z-x*v+z*u
    stamp.position.set(px,py,pz)
    stamp.scale.set(w,h,d);stamp.rotation.set(pitch,a+yaw,roll,'YXZ');stamp.updateMatrix()
    const cache=[];cache[8]=stamp.matrix.clone()
    commands.push([kind,px,py,pz,w,h,d,C,a+yaw,pitch,roll,cache])
   }
  }
  buildGate11({local},(...label)=>{front11={commands,label}})
 }))
 export function banquetGate(batch,sign){
  if(!front11||!batch.shared)return buildGate11(batch,sign)
  for(const q of front11.commands)batch.draw(...q)
  sign(...front11.label)
 }
 function buildGate11(batch,sign){`)
}
exports.label=(r,edit)=>{
 const i=r.contents.indexOf("   const c=document.createElement('canvas');c.width=768")
 const j=r.contents.indexOf('   const tex=new T.CanvasTexture(c)',i)
 if(i<0||j<=i)throw Error('panel')
 const source=r.contents.slice(i,j)
 edit(source,"   const c=preparedLabels11.get(label+'|'+color)||paintPanel11(label,color)\n")
 edit('function panels(scene){',`
 const preparedLabels11=new Map()
 function paintPanel11(label,color){
 ${source}
  return c
 }
 pool11.register(2,()=>pool11.defer('cup.lettering',()=>{
  const label='宴 会 大 酒 楼',color=0x982425
  preparedLabels11.set(label+'|'+color,paintPanel11(label,color))
 }))
 function panels(scene){`)
}
