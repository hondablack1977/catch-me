import * as T from 'three'
import {art,profile} from './profiles'
import {dress} from './light'
function style(id,ride,k,w,h,d,c,pitch,roll){
 if(k===6){
  if(w===.05&&h===.8&&d===5)return 'strip'
  if(h===.82&&w===.9||h===3&&w===2.64||h===2.5&&w===1.67)return 'casement'
 }
 if(k===2){
  if(ride===5&&w===.38&&h===.38&&d===.38)return 'axle'
  if((id===4||ride>0)&&w>.93&&h>.67&&d>.78&&((c>>8)&255)>(c>>16))return 'leaf'
  if(c===0x426b81||c===0x328e86||c===0x3e637a||c===0x245775||c===0x86cabc||c===0x244766||c===0x298188||c===0x2c6785||c===0x70655a)return 'rock'
 }
 if(k===4&&(w>1.1||ride&&w>.4))return 'rim'
 if(k===3){
  if(w===1.39&&h===.78)return 'cup'
  if(h===.397&&w>1)return 'cloth'
  if(c===0xfff9eb&&h<w*.2&&w<1)return 'china'
  if(c===0xd78b43)return 'steamer'
  if(w===.052&&h===.78)return "pipe"
  if(w>.079||ride&&w>.048){
   if(h>w*1.68)return 'pipe'
   if(w<.5&&h<w&&(Math.abs(roll)>1.45||Math.abs(pitch)>1.45)||ride===8&&w>2&&h<1)return 'bearing'
   return 'flange'
  }
 }
 if(k===1||k===0){
  if(w===8&&d===8&&(c===0x7385ae||c===0x6aa9be))return 'skyline'
  if(w===3.7&&d===3.4)return 'flat'
  if(w===1.5&&h===2.44||w===2.173&&h===1.49)return 'plinth'
  if(w===1.48&&d===.65)return 'deck'
  if(w===1&&h===.56&&d===.791)return 'wicker'
  if(w===4&&h===.48&&d===.78)return 'terrace'
  if(w===.95&&h===.28&&d===.6)return 'cushion'
  if(w===1.24&&d===1.35||w===1.57&&d===2.05||w===1.68&&(d===1.65||d===1.53)||w===1.47&&d===2.53)return 'seat'
  if(w===6.1&&h===.93)return 'bleacher'
  if((id===7||ride===6)&&w>1.19&&h>1.32&&d<.5)return 'braced'
  if((id===8||ride===7||ride===8)&&w>.52&&h>.55&&d<.56)return 'screen'
  if((id===5||id===6)&&h===3.9)return 'window'
  if(ride===3&&d>.6&&w===h&&w<.22)return 'cable'
  if(k===1&&w>.49&&h>.08&&h<.72&&d>.38&&w<4&&h<w*.71)return 'pad'
  if(id===5&&w>.9&&w<3&&d>1.5&&h<.3)return 'belt'
  if(w>.6&&w<4.1&&h>.46&&h<2.65&&d>.49&&d<3.6)return 'case'
  if(w>.17&&d>.16&&h>.06)return h>.86&&h<3.4?'casing':'tile'
  if(Math.min(w,h,d)>.035&&Math.max(w,h,d)>.44)return 'trim'
 }
}
export function studio(scene,mat){
 const extra=new Map(),data={room:{value:0},ride:{value:0},clockHQ:{value:0},subHQ:{value:0}}
 let eye,deck,wet
 dress(mat,2,data)
 const coated=art(()=>dress(new T.MeshStandardMaterial({vertexColors:true}),2,data))
 const ink=art(()=>{
  const plane=new T.PlaneGeometry(1,1);plane.rotateX(-Math.PI/2)
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float d=1.-smoothstep(.18,1.,dot(v,v));gl_FragColor=vec4(.065,.026,.018,.266*d*d);}'})
  const a=new T.InstancedMesh(plane,m,384);a.count=0;a.frustumCulled=false;scene.add(a);return a
 })
 const matrix=new T.Matrix4()
 function begin(id,m,cam,time,under,y){
  eye=cam;deck=y;wet=under
  data.room.value=id||0;data.ride.value=m?.id||0;data.clockHQ.value=time;data.subHQ.value=+under
  ink.count=0
  for(const a of extra.values())a.count=0
 }
 function put(k,x,y,z,w,h,d,C,yaw,pitch,roll,M,col){
  if(k>6||typeof k!=='number'||!eye)return false
  const distance=(x-eye.x)**2+(z-eye.z)**2+(y-eye.y)**2
  if(distance>2401&&Math.max(w,h,d)<4||distance>484&&Math.max(w,h,d)<.55)return false
  const id=data.room.value,r=data.ride.value
  if(!r&&!wet&&(id!==4&&id!==8||Math.abs(y-.5*h)<.017)&&distance<460&&ink.count<384&&Math.abs(y-.5*h-deck)<.061&&Math.min(w,d)>.14&&Math.max(w,d)<4.8&&Math.abs(roll)+Math.abs(pitch)<.07){
   matrix.makeRotationY(yaw)
   const e=matrix.elements
   for(const i of [0,2])e[i]*=w*1.62+.39
   for(const i of [8,10])e[i]*=d*1.62+.39
   matrix.setPosition(x,deck-.009,z)
   ink.setMatrixAt(ink.count++,matrix)
  }
  const name=style(id,r,k,w,h,d,C,pitch,roll)
  if(!name)return false
  if(!extra.has(name))art(()=>{
   const a=new T.InstancedMesh(profile(name),coated,1024)
   a.frustumCulled=false;a.castShadow=a.receiveShadow=true;a.count=0;extra.set(name,a);scene.add(a)
  })
  const a=extra.get(name)
  if(a.count>=a.instanceMatrix.count)return false
  a.setMatrixAt(a.count,M);a.setColorAt(a.count++,col.setHex(C));return true
 }
 function end(){
  ink.visible=!!ink.count;ink.instanceMatrix.needsUpdate=true
  for(const a of extra.values()){
   a.visible=!!a.count
   if(a.count){a.instanceMatrix.needsUpdate=true;a.instanceColor.needsUpdate=true}
  }
 }
 return {begin,put,end}
}
