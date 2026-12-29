import * as T from 'three'
import {smooth} from './pounce.mjs'
const {sin,cos,PI}=Math
// One pool for both cameras. Meshes and materials survive a restart.
export function spills(scene){
 const ball=new T.SphereGeometry(.5,14,10),box=new T.BoxGeometry(),cup=new T.CylinderGeometry(.42,.5,1,16)
 const materials=new Map(),pool=[]
 const steam=new T.MeshLambertMaterial({color:0xb2d943,transparent:true,opacity:.45,depthWrite:false})
 let n
 function piece(geo,color,x,y,z,w,h,d){
  if(!materials.has(color))materials.set(color,color===0?steam:new T.MeshLambertMaterial({color}))
  if(!pool[n]){pool[n]=new T.Mesh(geo,materials.get(color));scene.add(pool[n])}
  const m=pool[n++]
  m.geometry=geo;m.material=materials.get(color);m.position.set(x,y,z);m.scale.set(w,h,d)
  m.visible=true;m.rotation.set(0,0,0)
  return m
 }
 return (g,show)=>{
  n=0
  const rally=show&&!g.extended&&g.crowd?.layout?.rally
  if(rally){
   for(const a of rally.chairs){
    if(a.sent)continue
    const age=Math.min(.85,g.time-a.start)
    for(let j=0;j<5;j++){
     const phase=j*1.26+age*6
     const paper=piece(box,j%2?0xffbf37:0xfff8d9,a.x+.49*sin(phase),.74+.65*age,a.z+.49*cos(phase),.19,.016,.3)
     paper.rotation.set(.3,phase,.43)
    }
   }
   for(const a of rally.desks){
    if(g.time-a.start>9)continue
    for(const top of [true,false]){
     const b=a.out.find(e=>e.top===top)
     const t=b?g.time-b.start:0
     if(b?.caught||t>1.8)continue
     for(let i=0;i<8;i++){
      const u=t*12-2.64-i*(b?.19:.04)
      const y=(top?1.19:.06)+.016*i+(b?.27+.21*sin(9*t+i):0)
      const paper=piece(box,i%3?0xfff8e6:top?0xffb631:0x26ceba,a.x+a.dir*u,y,a.z+.17*sin(3*i+t*8),.48,.015,.31)
      paper.rotation.set(b?.6*cos(i+t*7):0,.23*sin(i+6*t),b?.41*sin(t*8+i):0)
     }
    }
   }
  }
  if(show)for(const q of g.spills||[]){
   const t=g.time-q.start,k=smooth(t/.35)*(1-smooth((t-3.75)/.45))
   const {x,z,kind}=q
   if(kind==='coffee'){
    if(!q.staff){
     const f=Math.min(t/.53,1)
     const mug=piece(cup,0xffe1a8,x+.86*f,.14+.36*(1-f)+sin(PI*f)*.69,z,.26*k,.36*k,.26*k)
     mug.rotation.z=f*PI*2.5
    }
    for(let j=0;j<15;j++){
     const a=j*2.4,r=j?.65+.14*sin(a*3):0
     const w=k*(j?.56:1.84)
     piece(ball,j%4?0x844129:0xad6236,x+r*cos(a),.016+.002*sin(a),z+r*sin(a),w,.022,w*.96)
     if(t<.7)piece(ball,0x9c4b20,x+1.35*r*cos(a),.06+Math.abs(sin(a))*sin(PI*t/.7),z+1.35*r*sin(a),.086,.13,.086)
    }
   }else for(let j=0;j<13;j++){
    const a=j*2.4+t*(kind==='gas'?.85:2.9)
    const y=.69+.18*sin(t*5+j)
    if(kind==='gas'){
     const s=k*(.69+.15*sin(j+t*7))
     piece(ball,0,x+.74*cos(a),y,z+.55*sin(a),s,.78*s,s)
     piece(ball,0xd7fd5c,x+.91*cos(a),y+.36,z+.62*sin(a),.085*k,.085*k,.085*k)
    }else{
     const paper=piece(box,[0xfdf7e6,0xffcc74,0x83dad2][j%3],x+cos(a),y+.1*sin(a),z+.7*sin(a),.37*k,.014,.29*k)
     paper.rotation.set(.8*cos(j+t*4),a,.88*sin(t*6+j))
    }
   }
  }
  if(show)for(const e of g.machines||[]){
   const age=g.time-e.start
   if(age>3.6)continue
   if(e.d===390)for(let i=0;i<12;i++){
    const a=2*i+age*4
    const m=piece(box,i%3?0xfff5df:0x4bb9bf,e.x+2*sin(a)*age/3,1.05+Math.abs(sin(age*2+i*.23)),e.z+1.35*cos(a),.52,.013,.33)
    m.rotation.set(a*.4,age,i)
   }else for(let i=-4;i<=4;i++){
    piece(ball,0x673c26,e.x+.32*sin(i*.7)+1.1*sin(age*4),1.5+Math.abs(sin(age*3))+.1*cos(i),e.z+.26*cos(i*.7),.27,.29,.28)
   }
  }
  for(let i=n;i<pool.length;i++)pool[i].visible=false
 }
}
