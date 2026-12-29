import * as T from 'three'
import {section,channel,half,speed,axle} from './wash-track.mjs'
import {finish} from './wash.mjs'
const {PI,sin,cos,hypot,atan2}=Math
const ink=0x164568,ice=0xbef8f6,white=0xfff6e6,teal=0x00989f,pink=0xf75c88,gold=0xffbd39
export function flumeMesh(id){
 const {vertices,index,colors}=channel(id),geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors.flatMap(c=>new T.Color(c).toArray()),3))
 geometry.setIndex(index);geometry.computeVertexNormals()
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.receiveShadow=true
 return mesh
}
// Pitch the chassis in the deck's longitudinal plane before applying its yaw
// in that plane. Each wheel independently follows the curved track surface.
export function vehicle(batch,p,id,k,time,seat){
 const rot=new T.Euler(),basis=new T.Quaternion(),part=new T.Quaternion(),v=new T.Vector3()
 const angle=atan2(sin(p.yaw)*cos(p.slope),cos(p.yaw))
 basis.setFromEuler(rot.set(-p.slope,angle,0,'XYZ'))
 const draw=(kind,x,y,z,w,h,d,c,a=0,b=0,r=0)=>{
  v.set(x,y,z).applyQuaternion(basis)
  part.setFromEuler(rot.set(b,a,r,'YXZ')).premultiply(basis)
  rot.setFromQuaternion(part,'YXZ')
  batch.draw(kind,p.x+v.x,p.y+v.y,p.z+v.z,w,h,d,c,rot.y,rot.x,rot.z)
 }
 seat(draw,id,k,time)
 if(id===6)return draw
 const air=p.y-axle-section(id,p.z/speed(id)).y
 for(const x of [-.64,.64])for(const z of [-.71,.71]){
  v.set(x,0,z).applyQuaternion(basis)
  const y=section(id,(p.z+v.z)/speed(id)).y+air+.186
  batch.draw(2,p.x+v.x,y,p.z+v.z,.38,.38,.38,ink)
 }
 return draw
}
function beam(draw,p,q,w,h,color){
 const x=q.x-p.x,y=q.y-p.y,z=q.z-p.z
 draw(0,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,w,h,hypot(x,y,z)+.035,color,atan2(x,z),-atan2(y,hypot(x,z)))
}
export function flume(batch,sign,id,t,now){
 const {draw}=batch
 for(let j=0;j<(id===5?204:203);j++){
  const u=j/10
  if(id===6&&j<3)continue
  if(u<t-1.7||u>t+13)continue
  const p=section(id,u),q=section(id,u+.1)
  for(const s of [-1,1]){
   const rim=a=>({...a,x:a.x+s*half+(s>0?a.extra:-a.bay),y:a.y+.09})
   const a=rim(p),b=rim(q)
   beam(draw,a,b,.23,.49,white)
   beam(draw,{...a,y:a.y-.42},{...b,y:b.y-.42},.29,.44,teal)
   if(j%5===1)draw(7,a.x,a.y+.27,a.z,.19,.12,.19,gold)
   if(j%18===5){
    draw(3,a.x,(a.y-9)/2,a.z,.63,a.y+8.5,.63,ink)
    draw(3,a.x,a.y-.7,a.z,.89,.34,.89,gold)
   }
  }
 }
 if(id===5){
  const bay=section(5,19.07)
  for(const s of [-1,1])draw(1,-6.91,1.09,bay.z+s*1.84,2.9,2.3,.27,ink)
  draw(1,-6.91,2.26,bay.z,3.17,.29,4.1,teal)
  draw(1,-6.91,1.09,bay.z-1.83,2.89,1.94,.34,teal)
  draw(1,-6.91,1.09,bay.z+1.83,2.89,1.94,.34,teal)
  for(const u of [1.45,4.5,7.6,10.1,12.4,15.4]){
   if(u<t-.22||u>t+12)continue
   const p=section(id,u),f=batch.local(p)
   for(const s of [-1,1]){
    f(3,s*4.31,1.69,0,.39,3.5,.39,teal)
    f(3,s*4.31,1.5,0,.76,2.85,.76,pink)
    for(let i=0;i<9;i++)f(2,s*4.31+.33*sin(now*5+i),.33+i*.3,.34*cos(now*5+i),.73,.65,.73,i%2?white:ice)
   }
   f(1,0,4.24,0,9.15,1.29,.63,pink)
   for(let j=-5;j<=5;j++)f(7,j*.73,3.63,0,.22,.17,.22,white)
  }
 }
 if(id!==5)return
 // Two squeeze rollers stand beyond the outermost lane, clear of both cars.
 const at=section(id,id===5?18.325:18.525)
 for(const x of [at.x+3.8,at.x+at.extra+3.95]){
  draw(3,x,at.y+1.55,at.z,1.14,3.08,1.14,id===5?pink:teal)
  for(let j=0;j<14;j++)draw(2,x+.46*sin(now*4+j),at.y+.18+j*.206,at.z+.46*cos(now*4+j),.64,.65,.64,j%3?white:ice)
 }
}
export function terminals(batch,sign,t,now){
 const {draw}=batch,z=finish.z
 if(t<2.4){
  draw(0,0,-.2,-3.5,26,.37,7.2,ink)
  draw(0,0,8.4,-24,87,.15,49,0x284564)
  for(const s of [-1,1]){
   draw(1,s*9,4,0,8,8.7,1.2,ink)
   draw(1,s*4.89,2.64,0,.85,5.6,1.31,teal)
   for(let j=0;j<7;j++)draw(2,s*(4.85+.46*sin(j)),.58+j*.65,-.55,.68,.68,.68,j%2?ice:white)
   for(let j=0;j<3;j++)draw(6,s*(6+j*1.3),3.7,-.63,.18,6,.09,ice)
  }
  draw(1,0,6.62,0,11,3.62,1.3,ink)
  draw(1,0,4.89,0,11,.41,1.55,pink)
  sign({x:0,y:5.99,z:-.74,yaw:0},'泡泡洗头机  ·  上车',8.1,teal)
 }
 if(t<7)return
 draw(0,0,-.44,z+17.5,38,.83,42,ink)
 draw(0,0,8.4,z+21,38,.18,46,0x184057)
 for(const s of [-1,1]){
  const x=s*11.4
  draw(1,x,.3,z-.61,13.6,15,2.78,ink)
  draw(1,x,3.68,z-2.21,12.9,6.72,.58,teal)
  draw(1,x,3.71,z-2.42,12.2,6.06,.54,0x12649a)
  for(let j=0;j<4;j++){
   const a=x+sin(now*.81+j*3)*3.5,b=1.63+j*1.31
   draw(2,a,b,z-2.84,1.83,.86,.55,j%2?gold:ice)
   draw(5,a-s*.92,b,z-2.85,.87,.8,.31,gold,0,0,-s*PI/2)
   draw(2,a+s*.53,b+.08,z-3.11,.16,.16,.12,ink)
   for(let k=0;k<5;k++)draw(7,x+5*sin(j*4+k),1+((j+k*.4+now*.83)%5),z-2.76,.135,.135,.135,ice)
  }
  for(let j=0;j<5;j++)draw(0,x-6+j*3,3.62,z-3.2,.11,6.3,.16,ice)
  draw(1,s*4.67,3.58,z-2.45,.48,7.69,1.07,white)
  draw(6,s*4.57,3.58,z-3.03,.19,7.11,.1,ice)
 }
 draw(1,0,7.79,z-1,37,1.13,5,teal)
 draw(1,0,6.7,z-2,10.4,2.12,2.6,white)
 sign({x:0,y:6.7,z:z-3.4,yaw:0},'城市海洋馆',8.76,ink)
 for(let i=-4;i<=4;i++)draw(2,i*2.3,8.31+.34*cos(i*1.24),z-2,3.06,1.64,2.6,i%2?ice:white)
}
