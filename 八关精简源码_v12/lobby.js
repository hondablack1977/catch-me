import {Circuit} from './circuit.mjs'
import {Scene,Color,HemisphereLight,DirectionalLight,OrthographicCamera} from 'three'

// Render the two thumbnail portraits once from the existing game models.
export function portraits(renderer,actors,demo){
 const studio=new Scene(),key=new DirectionalLight(0xfff6e9,2)
 key.position.set(2,4,4)
 studio.add(new HemisphereLight(0xffffff,0xffd9bd,1.7),key)
 const cam=new OrthographicCamera(-.38,.38,.38,-.38,.05,5)
 cam.position.set(0,.73,2.5);cam.lookAt(0,.52,.28)
 const source=renderer.domElement
 const size=Math.min(160,source.width,source.height)
 const span=size/renderer.getPixelRatio()
 renderer.setViewport(0,0,span,span)
 for(const [i,actor] of actors.entries()){
  const card=document.querySelector('#'+actor.id+' canvas')
  const parent=actor.root.parent
  studio.add(actor.root)
  studio.background=new Color(i?0xfbd7cc:0xffdf9d)
  actor.pose({x:0,y:0,z:0},i?-.29:.29,0,demo)
  renderer.render(studio,cam)
  card.getContext('2d').drawImage(source,0,source.height-size,size,size,0,0,card.width,card.height)
  parent.add(actor.root)
 }
 renderer.setViewport(0,0,innerWidth,innerHeight)
}

// Only the menu uses these cameras. Preview a fixed seed in isolation from
// the actual race, with a clear patch of floor for the three performers.
export function lobby(){
 const viewport=document.getElementById('lineup')
 let preview,origin,focus,face
 function chooseLocation(id,office){
  origin=id
  preview=id===1?null:new Circuit(id,false,false,72)
  if(id===1){focus=office;face=0;return}
  const r=preview.runners[0]
  r.preview=true
  if(id===2){
   focus=r.p={...r.p,z:r.p.z+6.1}
   face=Math.PI+.76
   return
  }
  const t=r.course
  // Look into each setting rather than along the driving camera axis.
  const [zone,m,angle]=[null,null,null,[9,22,.63],[2,10,.78],[0,5,-.83],[2,19,.57],[0,6,1.03],[0,5,.95]][id]
  const q=t.zones[zone]
  const p=q.route.point(m)
  focus=r.p={...p,y:q.wet?-5.4:0}
  face=p.yaw+Math.PI+angle
  r.nav=t.project(p.x,p.z,zone,0)
  for(const area of t.zones)area.items=area.items.filter(o=>Math.hypot(o.x-p.x,o.z-p.z)>7)
 }
 function draw(id,cam,office,demo,time){
  if(origin!==id)chooseLocation(id,office)
  if(preview)preview.time=time
  const W=innerWidth,H=innerHeight
  const frame=viewport.getBoundingClientRect()
  const height=Math.min(frame.height*.405,frame.width*.309)
  const dist=3.68
  const x=Math.sin(face),z=Math.cos(face)
  const at=(offset,depth)=>({x:focus.x+x*depth+z*offset,y:focus.y,z:focus.z+z*depth-x*offset})
  const eye=at(0,dist)
  cam.position.set(eye.x,eye.y+.40+.18*dist,eye.z)
  cam.lookAt(focus.x,focus.y+.40,focus.z)
  cam.fov=2*Math.atan(.84*H/(2*height*dist))*180/Math.PI
  cam.setViewOffset(W,H,W*.5-frame.left-frame.width*.5,H*.5-frame.top-frame.height*.435,W,H)
  cam.updateMatrixWorld()
  function lineup(models){
   for(const [i,actor] of models.entries()){
    const bird=i===2,s=i===0?-1:1
    const p=at(bird?0:s*(id===6?.929:.87),bird?.26:0)
    const turn=bird?-.26:-s*(.49+.065*Math.sin(time*1.9+i))
    Object.assign(demo,{time,showTime:time,victory:false,flight:null,taunt:bird?time:0})
    actor.root.visible=true
    actor.root.rotation.set(0,0,0);actor.root.scale.setScalar(1)
    actor.root.children[1].visible=true
    actor.pose(p,face+turn,p.y,demo)
   }
  }
  return {preview,lineup,point:at(0,.26)}
 }
 return draw
}
