import {promenade} from './promenade'
import * as T from 'three'
import {rail,stops,terminus,X,trackHazards} from './course.mjs'
import {box,group,batch,post,oval,pipe,make} from './forms'
const red=0xed4a26,yellow=0xffb42f,teal=0x087579,white=0xfff0c8,metal=0xbcd6d6
const {cos,sin,PI}=Math
export function coaster(scene){
 const root=group(scene),g=group(root)
 const spans=[1.56,2.24,4.79,9.34,11.19,15.04,16.64,17.39,19.39]
 for(let j=1;j<spans.length;j++){
  const start=spans[j-1],end=spans[j]
  const n=Math.ceil((end-start)*24)
  const pts=Array.from({length:n+1},(_,k)=>rail(start+(end-start)*k/n,0,true))
  for(const l of [-1,0,1]){
   for(const s of [-1,1]){
    const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p.x+l*2.1+s*.46,p.y-.082*cos(p.angle),p.z-.082*sin(p.angle))))
    make(g,new T.TubeGeometry(path,n,.085,8),metal)
   }
   const spine=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p.x+l*2.1,p.y-.35*cos(p.angle),p.z-.35*sin(p.angle))))
   make(g,new T.TubeGeometry(spine,n,.16,8),l?red:teal)
  }
  for(let k=0;k<n;k++){
   const p=pts[k]
   box(g,k%4?yellow:red,p.x,p.y-.23*cos(p.angle),p.z-.23*sin(p.angle),6.24,.12,.245).rotation.x=p.angle
  }
 }
 for(const t of [1.7,2.25,2.75,3.25,3.75,4.25,4.76,9.36,9.98,10.62,11.18,15.1,15.84,16.58,17.43,18.02]){
  const p=rail(t)
  for(const s of [-1,1]){
   post(g,teal,p.x+2.67*s,(p.y-5.56)/2,p.z,.19,p.y+4.44)
   post(g,white,p.x+2.67*s,-4.56,p.z,.42,1)
  }
  box(g,teal,p.x,p.y-.6,p.z,6.2,.26,.4)
 }
 const park=promenade(root)
 // Tracks start beneath the parked cars. Keep the span from the sill
 // to the seats clear so the only way across is the window jump.
 for(const lane of [-1,0,1]){
  const x=X+2.1*lane
  for(const side of [-1,1])box(g,metal,x+.46*side,24.91,133.42,.14,.14,1.2)
  box(g,lane?red:teal,x,24.64,133.41,.28,.3,1.28)
 }
 for(let j=0;j<3;j++)box(g,j===0?red:yellow,X,24.79,132.93+j*.4,6.3,.14,.22)
 box(g,0xf0cc92,X,4.82,277,12,.32,15)
 box(g,teal,X,4.35,273,12,.63,7)
 for(const s of [-1,1]){
  post(g,teal,X+5.45*s,-.5,271,.42,9.5)
  box(g,yellow,X+5.84*s,5.42,273,.18,.89,7)
 }
 batch(g)
 const obstacles=trackHazards.map(o=>{
  const q=group(root)
  if(o.type==='bag'){
   box(q,0xf34161,0,.69,0,1.3,1.38,.81,.08)
   box(q,0xffe79c,0,.65,-.415,1.3,.22,.03)
   pipe(q,white,.063,[-.38,1.35,0],[0,1.74,0],[.38,1.35,0])
  }else{
   const h=o.type==='block'?.52:1.68
   box(q,red,0,h/2,0,1.51,h,.21,.04)
   for(const i of [-1,0,1])box(q,white,i*.46,h/2,-.118,.22,h*.94,.026).rotation.z=-.34
  }
  return batch(q)
 })
 const scraps=Array.from({length:26},(_,i)=>box(root,[red,white,yellow,teal][i%4],0,0,0,.11,.04,.23))
 return (game)=>{
  park(game.time)
  let burst=null
  if(!game.hazards)for(const m of obstacles)m.visible=false
  for(const [i,o] of (game.hazards||[]).entries()){
   const q=obstacles[i],p=rail(o.t,o.lane),age=o.hit?game.time-o.hit.time:0
   const swing=o.type==='sign'?Math.max(0,Math.min(1,(15.9-game.birdTime)/.8)):0
   const drop=o.type==='bag'?Math.max(0,Math.min(1,(10.32-game.birdTime)/.95)):0
   q.visible=age<1.4
   if(!q.visible)continue
   if(age>0)burst={age,p}
   q.position.set(p.x+age*5*(o.hit?.side||1)-swing*2.6,p.y+age*(7-6*age)+4*drop*(1-drop),p.z+age*6-drop*16)
   q.rotation.set(p.angle+age*6,age*8,swing*.75)
  }
  scraps.forEach((m,i)=>{
   m.visible=!!burst
   if(!burst)return
   const {p,age:t}=burst
   m.position.set(p.x+sin(45*i)*t*4,p.y+1+t*(i%5+2)-t*t*5,p.z+t*5*cos(i*9))
   m.rotation.set(i+t*4,t*9,t*7)
  })
 }
}
