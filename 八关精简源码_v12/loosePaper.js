import * as T from 'three'
import {random,texture} from './surfaces'
import {props} from './world.mjs'

// Only shallow, uncollidable objects go on the floor. Nearby footfalls lift
// their edges. Pose is derived from the starting location, never accumulated.
export function loosePaper(scene){
 const rand=random(2291),items=[]
 const pages=[0,1,2].map(i=>texture(160,224,(g,w,h)=>{
  g.fillStyle=['#fffbe7','#fff5df','#f4eee1'][i];g.fillRect(0,0,w,h)
  g.fillStyle=['#228284','#dc7349','#55718c'][i]
  g.fillRect(15,23,69,12)
  for(let k=0;k<8;k++)g.fillRect(15,56+k*11,54+rand()*65,2)
  g.fillStyle='#1b737b'
  for(let k=0;k<5;k++)g.fillRect(15+k*20,199,13,-17-rand()*30)
 }))
 const sheet=new T.PlaneGeometry(.254,.343,3,4)
 const pos=sheet.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,.016*Math.pow(Math.max(0,pos.getY(i)/.172),3))
 const mats=pages.map(map=>new T.MeshLambertMaterial({map,side:T.DoubleSide}))
 function pile(x,z,n){
  for(let i=0;i<n;i++){
   const m=new T.Mesh(sheet,mats[Math.floor(rand()*3)])
   m.position.set(x+.81*(rand()-.5),.023+.004*i,z+.53*(rand()-.5))
   m.rotation.order='YXZ';m.rotation.x=-Math.PI/2;m.rotation.y=rand()*6.28
   m.receiveShadow=true
   scene.add(m)
   items.push({m,home:m.position.clone(),angle:m.rotation.y,phase:rand()*5})
  }
 }
 for(const [x,z,n] of [[56.3,71,2],[53,73.18,1],[31,76.57,2],[22.9,71.88,2],[16.55,74.94,3],[8,71,1],[6.44,54,3],[17.52,7.71,2],[23.01,8.57,1],[75.29,7.57,1],[86.2,16.95,3],[76.65,29.02,2],[69.75,31.7,1],[100,66,4],[112,70.12,3],[121,61.53,2],[44.33,59.18,3]])pile(x,z,n)
 for(const q of props)if(q.type==='desk'&&q.office&&rand()<.42)pile(q.x+q.w/2+.68,q.z+.71,1+Math.floor(rand()*3))
 let last
 return (g,playing)=>{
  for(const item of items){
   const {m,home,angle,phase}=item
   if(last!==g||!playing){
    item.at=-2
    m.position.copy(home);m.rotation.set(-Math.PI/2,angle,0)
   }
   const runners=g.runners||[g]
   const dist=r=>(home.x-r.p.x)**2+(home.z-r.p.z)**2
   const r=runners.length===2&&dist(runners[1])<dist(runners[0])?runners[1]:runners[0]
   const dx=home.x-r.p.x,dz=home.z-r.p.z
   m.visible=playing&&dx*dx+dz*dz<24**2
   if(!m.visible)continue
   if(g.time-item.at>1.24&&!r.flight&&r.p.y<.28&&Math.abs(r.speed)>3&&dx*dx+dz*dz<1.65){
    item.at=g.time;item.sway=Math.sin(phase)*.16
   }
   const u=Math.min(1,(g.time-item.at)/.87),lift=Math.sin(Math.PI*u)
   m.position.y=home.y+lift*(.105+.029*Math.sin(11*u+phase))
   m.position.x=home.x+lift*item.sway
   m.rotation.x=-Math.PI/2+lift*.34*Math.sin(10*u+phase)
   m.rotation.y=angle+lift*item.sway*4.7
  }
  last=g
 }
}
