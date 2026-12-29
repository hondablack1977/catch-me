import {showcase} from './shops'
import {arcade,boutique,floorTexture} from './arcade'
import {sightlines} from './sight'
import {entries,solids} from './mall-fixtures.mjs'
import * as T from 'three'
import {colleague} from './colleagues'
import {batch as crowdBatch} from './people-mesh'
import {make,group,box,pipe,post,oval,batch} from './forms'
import {prop} from './props'
import {world,actions,zones,local} from './mall-plan.mjs'
import {floorAt,X,Z} from './course.mjs'
const {sin,cos,PI,hypot,abs}=Math
const white=0xfff3d9,brass=0xe2ab62,teal=0x167b79,ink=0x1c414b
const palette=[0xea664e,0x268c83,0x9c698c,0x547eb6,0xe39f24,0x2d656a,0xd14566,0x7e9d53]
const panel=new T.PlaneGeometry(1,1)
function sign(g,str,x,y,z,width,height,color){
 const c=document.createElement('canvas');c.width=512;c.height=96
 const a=c.getContext('2d')
 a.fillStyle='#'+color.toString(16).padStart(6,'0');a.fillRect(0,0,512,96)
 a.fillStyle='#fff4cf';a.font='900 57px system-ui';a.textAlign='center';a.textBaseline='middle'
 a.fillText(str,256,46,465)
 for(const i of [32,480]){a.beginPath();a.arc(i,48,6,0,6.29);a.fill()}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const m=make(g,panel,new T.MeshBasicMaterial({map}),x,y,z)
 m.scale.set(width,height,1);m.castShadow=false;return m
}
export function mall(scene){

 const props=[],pieces=[],steps=[]
 const paint=[0xe76857,0xe39235,0x377895,0x9879b5,0x348276,0x5488ab,0xe29242,0xc66485,0x227e83,
  0x7c77b4,0xde8948,0x5987be,0x5d966d,0xe9a332,0xcf7052,0x487f89,0xbc7398,0x448777]
 const snow=0xfffaf0,stone=0xe1e8e5
 function piece(x,y,z,deck,span=0){
  const g=group(scene,x,y,z)
  pieces.push({g,deck,span})
  return g
 }
 const tiles=[null,floorTexture(1,paint),floorTexture(2,paint)]
 function slab(u,v,w,d,y,deck){
  const p=world(u+w/2,v+d/2)
  const tex=tiles[deck].clone();tex.repeat.set(d/120,w/160);tex.offset.set(1-(v+d)/120,1-(u+w)/160);tex.needsUpdate=true
  const m=box(piece(p.x,y,p.z,deck,160),new T.MeshStandardMaterial({map:tex,color:deck===1?0xe2fbff:0xfff9fa}),0,-.126,0,d,.25,w)
  m.castShadow=false
 }
 slab(0,0,160,120,0,1)
 slab(0,0,160,90,5,2)
 slab(0,90,139,30,5,2);slab(153,90,7,30,5,2);slab(139,114,14,6,5,2)
 arcade(piece,paint,sign)
 const at=world(146,100)
 const ramp=piece(at.x,2.5,at.z,0,15)
 ramp.rotation.z=Math.atan2(5,18)
 box(ramp,stone,0,-.12,0,Math.hypot(18,5),.24,14)
 box(ramp,ink,0,.01,-3.5,Math.hypot(18,5),.025,6.75)
 batch(ramp)
 for(const v of [90.5,109.5]){
  const p=world(146,v)
  box(piece(p.x,v<100?5:0,p.z,0,10),stone,0,-.12,0,1,.24,14)
 }
 for(let i=0;i<46;i++){
  const m=group(scene,0,0,Z+142.5);m.userData.moving=true
  box(m,0x617982,0,-.05,0,.4,.135,6.42);box(m,0xffce57,-.17,.021,0,.035,.012,6.4)
  steps.push(batch(m))
 }
 const base=piece(X,5,Z,2,45)
 box(base,ink,0,-4,-.58,43,7.8,1)
 box(base,teal,0,4.97,0,10,1.42,.4)
 sign(base,'购物中心   /   2F',0,4.97,-.23,7.2,1.22,teal).rotation.y=PI
 batch(base)
 for(const o of solids){
  const {x,z,w,h,deck,id,type}=o,col=paint[id-1],rail=type==='rail'
  const g=piece(x,rail?floorAt(x,z,deck):deck===2?5:0,z,rail?0:deck,Math.max(w,h))
  if(w<h)g.rotation.y=PI/2
  const a=2*Math.max(w,h),b=2*Math.min(w,h)
  if(rail){
   g.rotation.z=Math.atan2(5,18)
   const size=a*1.038
   box(g,teal,0,.53,0,size,1.06,b)
   box(g,brass,0,1.08,0,size,.12,b)
  }else if(type==='wall'){
   boutique(g,a,b,col,id)
  }else if(type==='atrium'){
   box(g,0x84bec6,0,.54,0,a,1.08,b)
   box(g,teal,0,1.1,0,a,.15,b)
   for(let j=-5;j<=5;j+=2)post(g,snow,j,1.57,0,.38,.9)
  }else{
   const divider=type==='divider',ht=divider?2.24:1.38+((Math.round(x+z)*13%4+4)%4)*.52
   showcase(g,o,a,b,ht,col)
  }
  batch(g)
 }
 for(const e of entries){
  if(e.id===10)continue
  const col=paint[e.id-1],g=piece(e.x,e.deck===2?5:0,e.z,e.deck,5)
  g.rotation.y=e.yaw
  const width=e.id===1?7.2:5.3
  box(g,brass,0,3.83,0,width+.4,1.12,.42)
  box(g,col,0,3.83,0,width,.94,.48)
  box(g,0xffe1a4,0,3.245,0,width+.46,.076,.47)
  for(const s of [-1,1]){
   box(g,col,s*(width/2+.15),1.95,0,.3,3.9,.44)
   sign(g,e.deck+'F  '+e.name,0,3.83,s*.245,width-.15,.84,col).rotation.y=s<0?PI:0
  }
  batch(g)
 }
 for(const [u,str] of [[143,'下行扶梯'],[149,'坡道  1F']]){
  const q=world(u,90),g=piece(q.x,5,q.z,2,5)
  g.rotation.y=-PI/2
  box(g,ink,0,3.3,0,4.8,.85,.14)
  sign(g,str,0,3.3,-.09,4.55,.78,ink).rotation.y=PI
 }
 const exit=piece(X+12-111,0,Z+138.5,1,6)
 sign(exit,'1F  潮玩大街',0,3.12,.07,4.65,.83,paint[9])
 box(exit,paint[9],0,3.12,0,4.88,.87,.12)
 const end=piece(X+12-30,0,Z-.86,1,6)
 box(end,teal,0,2,0,5.5,4,.26)
 box(end,stone,0,-.1,.48,5.5,.2,1)
 sign(end,'餐饮露台  /  终点',0,2.83,.16,4.84,.85,teal)
 for(const o of actions){
  const g=piece(o.x,o.y,o.z,o.deck,6),col=o.jump?0xf5772a:0x007978,w=o.half*2,d=o.depth*2
  g.rotation.y=o.yaw
  if(o.jump){
   box(g,col,0,.24,0,w,.48,d)
   box(g,snow,0,.517,0,w,.104,d)
   if([4,7,8,13,15].includes(o.zone))for(let j=-1;j<=1;j++)box(g,0xffbd68,j*w*.33,.572,0,w*.31,.02,d-.07)
   if([6,12,16].includes(o.zone))for(let j=-o.depth+.15;j<o.depth;j+=.45)box(g,ink,0,.58,j,w-.2,.02,.19)
  }else{
   box(g,col,0,.84,0,w,.34,d)
   box(g,snow,0,1.12,0,w,.24,d)
   for(const s of [-1,1])for(const t of [-1,1])box(g,col,s*(o.half-.12),.38,t*o.depth*.32,.21,.76,.21)
  }
  for(const s of [-1,1]){
   for(const j of [-1,1]){
    box(g,ink,s*(w/2-.294),o.jump?.24:.852,j*(o.depth+.012),.29,.32,.036)
    box(g,0xffdb81,s*(w/2-.294),o.jump?.24:.852,j*(o.depth+.04),.156,.156,.04).rotation.z=PI/4
   }
   const y=o.jump?.255:.92
   sign(g,o.jump?'跳  /  '+o.name:'钻  /  '+o.name,0,y,s*(o.depth+.015),2.62,.42,col).rotation.y=s<0?PI:0
   box(g,brass,0,y-.226,s*o.depth,w,.035,.025)
  }
  batch(g)
 }
 const protect=sightlines(scene)
 const staff=crowdBatch(scene,64)
 const cast=Array.from({length:12},(_,i)=>colleague({id:i+1,sex:i%2?'女':'男',role:['call','coffee','manager','files'][i%4]}))
 const wardrobe=[null,null],thrown=[]
 const cushions=[0x158c85,0xf46273,0xffc33f].map(c=>box(scene,c,0,0,0,1.76,.24,.68,.115))
 const sweepers=new Map(['rack','cart','blooms','steamer'].map(kind=>{
  const m=prop(kind);scene.add(m);return [kind,m]
 }))
 function showGoods(g,r,behind){
  const e=g.goods?.find(e=>e.mat&&!e.done&&e.p.deck===r.p.deck&&hypot(e.p.x-r.p.x,e.p.z-r.p.z)<26)
  for(const m of sweepers.values())m.visible=false
  const rollingRack=sweepers.get(e?.skin)
  if(e)rollingRack.visible=!e.spent&&!behind(e.rack)
  for(const [i,m] of cushions.entries()){
   m.visible=!!e&&!behind(e.mat)
   if(!m.visible)continue
   const u=e.fold,z=(i-1)*.63*u,rebound=Math.max(0,1-(g.time-(e.bounce??-10))/.54)
   m.position.set(e.mat.x+sin(e.p.yaw)*z,e.p.y+.13+i*(.23-.13*u)+sin(PI*u)*.62+rebound*.21,e.mat.z+cos(e.p.yaw)*z)
   m.rotation.set(-.14*u,e.p.yaw,.18*(i-1)*(1-u),'YXZ')
   m.scale.x=.55+u*.45
  }
  if(rollingRack?.visible){
   rollingRack.position.set(e.rack.x,e.p.y+e.lift,e.rack.z)
   rollingRack.rotation.set(0,e.p.yaw,e.sign*e.lift*.53,'YXZ')
   rollingRack.scale.set(1.56,1,.96)
  }
 }
 const bursts=[0,1].map(()=>Array.from({length:18},(_,j)=>{
  const m=box(scene,palette[j%8],0,0,0,.058,.054,.136)
  m.castShadow=false;return m
 }))
 return (g,r,cam)=>{
  const {x,z}=cam.position
  const deck=r.p.deck??2
  const [u,v]=local(r.p.x,r.p.z)
  const crossing=u>134&&v>84&&v<116
  const visible=q=>q.deck===deck
  for(const {g:m,deck:level,span} of pieces){
   const near=hypot(m.position.x-x,m.position.z-z)
   m.visible=(!level||deck===level||crossing&&level===1)&&near<scene.parent.fog.far+4+span
  }
  const between=(p,q)=>{
   const dx=cam.position.x-q.x,dz=cam.position.z-q.z
   const t=((p.x-q.x)*dx+(p.z-q.z)*dz)/(dx*dx+dz*dz+.01)
   return t>.04&&t<1.35&&hypot(p.x-q.x-t*dx,p.z-q.z-t*dz)<.68
  }
  const behind=p=>between(p,r.p)||r.flight&&between(p,r.b)
  showGoods(g,r,behind)
  for(const [i,m] of steps.entries()){
   const d=91+(i+g.time*4.7)%steps.length*18/steps.length
   m.position.x=X+12-d;m.position.y=floorAt(m.position.x,m.position.z,deck)
   m.visible=crossing||deck===2&&hypot(m.position.x-x,m.position.z-z)<35
  }
  for(const [i,q] of g.stock.entries()){
   let m=props[i]
   if(m)m.visible=false
   if(!visible(q)||q.removed||hypot(q.x-x,q.z-z)>30||behind(q))continue
   const skin=q.skin||q.type
   if(!m||m.name!==skin){
    if(m)scene.remove(m)
    m=props[i]=prop(skin);m.name=skin;scene.add(m)
   }
   m.visible=visible(q);m.position.set(q.x,floorAt(q.x,q.z,q.deck)+q.y,q.z)
   m.rotation.set(q.active?q.y*.85:0,q.yaw+q.angle,q.active?sin(q.angle)*q.y:0)
   m.scale.setScalar(q.splat?Math.max(.18,1-8*(g.time-q.splat)):q.scale||1)
  }
  for(const m of thrown)m.visible=false
  for(const [i,q] of g.throws.entries()){
   let m=thrown[i]
   if(!m||m.name!==q.type){
    if(m)scene.remove(m)
    m=thrown[i]=prop(q.type);m.name=q.type;scene.add(m)
   }
   m.visible=visible(q);m.position.set(q.x,floorAt(q.x,q.z,q.deck)+q.y,q.z)
   m.rotation.set(q.age*9,q.angle+q.age*8,q.age*5)
  }
  for(const [i,burst] of bursts.entries()){
   const u=g.runners[i],t=g.time-u?.hitTime
   for(const [j,m] of burst.entries()){
    m.visible=u?.zone==='mall'&&t>=0&&t<.48&&!u.flight
    if(!m.visible)continue
    const a=j*2.4,d=.35+t*(2+j%3)
    m.position.set(u.p.x+sin(a)*d,u.p.y+.33+t*(2+j%5)-t*t*9,u.p.z+cos(a)*d)
    m.rotation.set(a+t*8,t*17,a)
    m.scale.set(.058,.054,.136).multiplyScalar(Math.min(1,(.48-t)*7))
   }
  }
  for(const [i,u] of g.runners.entries()){
   const q=u.costume,t=g.time-q?.at
   let m=wardrobe[i]
   if(m)m.visible=false
   if(!q||t>1.52||u.flight||u.zone!=='mall')continue
   if(!m||m.name!==q.type){
    if(m)scene.remove(m)
    m=wardrobe[i]=prop(q.type==="cake"?"frost":q.type);m.name=q.type;scene.add(m)
   }
   const front=q.type==='dress'?0:.29
   m.visible=true;m.position.set(u.p.x+front*sin(u.p.yaw),u.p.y+(q.type==='dress'?.06:.48),u.p.z+front*cos(u.p.yaw))
   m.rotation.set(.16,u.p.yaw+t*4,.28*Math.sin(t*13))
   m.scale.setScalar((q.type==='dress'?.85:.54)*Math.min(1,(1.52-t)*4))
  }
  if(!g.dual&&wardrobe[1])wardrobe[1].visible=false
  staff.start()
  for(const [i,e] of g.visitors.entries()){
   if(!visible(e)||hypot(e.x-x,e.z-z)>25||behind(e)&&g.time-e.hit>1.44)continue
   const a=cast[i%cast.length];a.pose(e,g.time)
   a.root.position.y=floorAt(e.x,e.z,e.deck);a.root.updateMatrixWorld(true)
   staff.put(a.root)
  }
  staff.finish()
  protect(r,cam,[...props,...thrown,...wardrobe,...steps,...bursts.flat()])
 }
}
