import * as T from 'three'
import {smooth} from './pounce.mjs'
const {sin,cos,PI}=Math
const sphere=new T.SphereGeometry(1,24,16)
function oval(parent,color,x,y,z,w,h,d,gloss=.58){
 const obj=new T.Mesh(sphere,new T.MeshStandardMaterial({color,roughness:gloss}))
 obj.position.set(x,y,z);obj.scale.set(w,h,d)
 parent.add(obj)
 return obj
}
// Vary the vane width on either side of a raised quill. Local +Y is the tip.
function vane(){
 const pos=[],indices=[],colors=[]
 for(let i=0;i<=18;i++){
  const t=i/18,w=Math.pow(sin(PI*t),.68)*(.18+.049*t)
  for(let j=0;j<5;j++){
   const edge=(j-2)*.5
   const notch=(i===7&&j===0||i===11&&j===4||i===14&&j===0)?.46:1
   pos.push(edge*w*notch+.08*t*t,t-.07*Math.abs(edge)*w,.24*t*t-.054*edge**2)
   const light=j===2?1:j>2?.9:.71
   colors.push(light,light,light)
   if(i&&j){
    const k=i*5+j
    indices.push(k-6,k-5,k,k-6,k,k-1)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
const feather=vane()
const palette=[0xfff5e5,0xf2bc92,0xffe5cc,0x148f87,0x195771].map(color=>
 new T.MeshStandardMaterial({color,side:T.DoubleSide,vertexColors:true,roughness:.84}))
function plume(parent,index){
 const mesh=new T.Mesh(feather,palette[index])
 parent.add(mesh)
 return mesh
}

export function panic(rig,bones){
 // Bind the sockets in the GLB rest frame. The head and torso can then
 // turn independently of the new eye, feather and tear animations.
 function attach(bone){
  const group=new T.Group()
  rig.add(group);bone.attach(group)
  return group
 }
 const face=attach(bones.Head),body=attach(bones.Spine),burst=new T.Group()
 rig.add(burst)
 const eyes=[],tufts=[],flying=[]
 for(const s of [-1,1]){
  const socket=new T.Group()
  face.add(socket)
  oval(socket,0x753c2c,0,0,-.022,.094,.102,.072)
  oval(socket,0xfffaf3,0,0,0,.09,.099,.095,.32)
  const pupils=new T.Group()
  socket.add(pupils)
  oval(pupils,0x8c451d,0,0,.09,.032,.04,.015)
  oval(pupils,0x200e19,0,.002,.097,.023,.032,.015,.29)
  oval(pupils,0xffffff,-.009,.016,.111,.009,.01,.004)
  oval(pupils,0xffffff,.01,-.008,.111,.004,.004,.003)
  const brow=oval(socket,0x613023,0,.109,.006,.064,.013,.021)
  const tear=oval(socket,0x8fe9ff,.062*s,-.078,.036,.018,.034,.022,.19)
  oval(tear,0xe9ffff,-.27,.37,.78,.27,.23,.19)
  eyes.push({s,socket,pupils,brow,tear})
  for(let i=0;i<6;i++){
   const q=plume(face,i%3)
   q.position.set(s*(.114+.018*sin(i)),.615+.034*i,.212-.024*i)
   tufts.push({q,s,i,angle:s*(-1.76+.236*i),size:.162+.041*sin(i*2.8)})
  }
  for(let i=0;i<11;i++){
   const q=plume(body,i%3)
   q.position.set(s*(.168+.017*cos(i)),.238+.023*i,.057+.098*sin(i*3))
   tufts.push({q,s,i,angle:s*(-1.96+.142*i),size:.218+.042*sin(i*4.6)})
  }
 }
 for(let i=0;i<22;i++)flying.push(plume(burst,i%5))
 return elapsed=>{
  const t=elapsed-.145
  face.visible=body.visible=burst.visible=t>0
  if(t<=0)return
  const pop=smooth(t/.11),v=pop*(1+.23*Math.exp(-t*4)*sin(39*t-3.1))
  for(const {s,socket,pupils,brow,tear} of eyes){
   socket.position.set(s*(.083+.014*v),.699+.009*v,.299+.068*v)
   socket.scale.setScalar(v)
   pupils.position.set(-s*.021+.007*sin(28*t),.006+.009*sin(17*t+s),0)
   brow.rotation.z=-s*(.43+.13*sin(20*t))
   tear.position.y=-.066-.062*((t*2.4+(s>0?.4:0))%1)
   tear.rotation.z=s*.26
  }
  for(const {q,s,i,angle,size} of tufts){
   q.scale.setScalar(size*v)
   q.rotation.set(.18+.25*sin(i*3),.19*cos(i),angle+.19*s*sin(31*t+i*2.7),'ZXY')
  }
  for(let i=0;i<flying.length;i++){
   const q=flying[i],u=t-i*.011,a=i*2.39996
   q.visible=u>0&&u<1.65
   if(!q.visible)continue
   const r=.18+(.55+.33*sin(i*63))*(1-Math.exp(-4*u))
   q.position.set(r*cos(a),.41+(.76+.32*cos(i*4))*sin(Math.min(1,u*1.85)*1.57)-.99*u*u,r*sin(a)-.15)
   q.rotation.set(i+4*u,3*u,a+u*(i%2?-6:6))
   q.scale.setScalar((.107+.038*sin(i))*smooth(u/.07)*(1-smooth((u-1.16)/.49)))
   if(q.position.y<.045||q.position.z>.2&&Math.abs(q.position.x)<.185&&q.position.y>.53)q.visible=false
  }
 }
}
