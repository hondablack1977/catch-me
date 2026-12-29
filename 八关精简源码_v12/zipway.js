import {ease} from './pool.mjs'
import {ridePos,offset} from './tracks.mjs'
import {cable,carriage,frame,brake,zipStart,zipEnd,threshold} from './zipline.mjs'
const {sin,cos,PI,hypot,min}=Math
const wine=0x9c2b28,gold=0xffb738,jade=0x067567,steel=0x283951,cream=0xffebbe,oak=0x935a33
// Rebase the adjoining set into the active camera's coordinates.
export function transform(batch,sign,map,skip=()=>false){
 const draw=(kind,x,y,z,w,h,d,color,yaw=0,rx,rz)=>{
  const p=map({x,y,z,yaw})
  if(!skip(p))batch.draw(kind,p.x,p.y,p.z,w,h,d,color,p.yaw,rx,rz)
 }
 const local=(p,yaw=p.yaw||0)=>{
  const q=map({...p,yaw})
  return skip(q)?()=>{}:batch.local(q)
 }
 return {batch:{local,draw},sign:(p,...args)=>sign(map(p),...args)}
}
function rod(batch,a,b,size,col){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
 batch.draw(0,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,size,size,hypot(dx,dy,dz)+.024,col,Math.atan2(dx,dz),-Math.atan2(dy,hypot(dx,dz)))
}
const times=[0,3,6,9,12,15,brake]
const spans=times.slice(1).map((end,i)=>{
 const start=times[i],parts=[]
 for(const s of [-1,0,1]){
  let a=cable(start,s)
  for(let j=1;j<=24;j++){
   const b=cable(start+(end-start)*j/24,s)
   parts.push([a,b]);a=b
  }
 }
 return parts
})
function arch(batch,t){
 const p=cable(t,0),f=batch.local(p),color=t>=15?jade:wine
 const bottom=t===0?-3.56:t===brake?-p.y:-8.52-p.y
 for(const s of [-1,1]){
  f(3,s*5.5,(bottom+.92)/2,0,.46,.92-bottom,.46,color)
  f(3,s*5.5,bottom+.28,0,.89,.72,.89,steel)
  f(1,s*5.5,.8,0,.75,.68,.76,gold)
  rod(batch,{...offset(p,s*5.5),y:p.y-1.72},{...offset(p,s*3.1),y:p.y+.77},.23,gold)
 }
 f(0,0,.93,0,11.62,.37,.61,color)
 f(0,0,1.13,0,11.99,.12,.71,gold)
 for(const s of [-1,0,1]){
  f(3,s*1.95,.46,0,.12,.85,.12,steel)
  f(3,s*1.95,.115,0,.31,.23,.31,gold,0,0,PI/2)
 }
}
function wires(batch,n=6){
 for(let i=0;i<n;i++)for(const [a,b] of spans[i])rod(batch,a,b,.062,steel)
 for(let i=0;i<=n;i++)arch(batch,times[i])
}
function dock(batch,sign){
 const p=zipStart(),f=batch.local(p)
 f(0,0,-.21,-2,11.6,.44,9.6,oak)
 for(let j=0;j<19;j++)f(0,0,.03,2.33-j*.49,11.6,.042,.46,j%2?0xd49155:0xc17c44)
 for(const s of [-1,1]){
  f(0,s*5.7,-1.9,-2,1.1,3.7,9.6,wine)
  for(let j=0;j<6;j++)f(3,s*5.35,.62,2-j*1.49,.15,1.26,.15,wine)
  for(const y of [.4,1.18])f(0,s*5.35,y,-1.8,.19,.12,8.19,gold)
  f(0,s*6.03,3.32,-.63,1.36,6.68,1.26,wine)
  f(2,s*4.61,3.21,-.85,.92,1.34,.92,wine)
  f(3,s*4.61,3.86,-.85,.42,.25,.42,gold)
  f(3,s*4.61,2.37,-.85,.12,.67,.12,gold)
 }
 f(0,0,5.86,-.43,14.5,.65,2.4,jade)
 f(0,0,5.48,-.43,14.71,.13,2.46,gold)
 f(0,0,4.85,-.8,10,.72,.21,wine)
 sign({...p,x:p.x-1.19*sin(p.yaw),z:p.z-1.19*cos(p.yaw),y:p.y+4.92},'高空滑索  ·  滨河公园',7.26,wine)
 for(const s of [-1,0,1]){
  f(1,s*1.95,.062,.19,1.77,.04,4.89,[0xf6be45,jade,wine][1+s])
  for(const x of [-.85,.85])f(0,s*1.95+x,.092,.16,.05,.03,4.86,cream)
 }
}
export function chair(batch,m,col){
 const p=carriage(m)
 // The unloaded seat retracts into the catch before it passes the camera.
 if(m.t>brake)p.y+=(cable(brake,0).y-p.y-1.32)*min(1,(m.t-brake)/.26)
 const f=batch.local(p)
 // Twin suspension straps connect to a sliding yoke. During a lane change
 // both hooks overlap until the new one carries the load.
 const yoke={...p,y:p.y+1.28}
 for(const s of [-1,1]){
  rod(batch,{...offset(p,s*.58),y:p.y+.2},yoke,.047,steel)
  f(1,s*.59,.25,0,.099,.45,.72,col)
 }
 f(1,0,.04,0,1.31,.26,1.23,col)
 f(0,0,-.081,0,1.16,.052,1.11,steel)
 // Leave the boarding edge clear until the rider settles.
 const guard=ease((m.t-.28)/.29)*ease((brake+.03-m.t)/.26)
 f(4,0,.122+.298*guard,0,1.39,1.39,1.25,gold,0,PI/2)
 const lane=m.lane||0
 for(const s of new Set([Math.floor(lane),Math.ceil(lane)])){
  const q=cable(min(m.t,brake),s),hook=batch.local(q)
  rod(batch,yoke,q,.061,steel)
  hook(3,0,0,0,.38,.3,.38,gold,0,0,PI/2)
  hook(1,0,-.21,0,.26,.22,.51,col)
 }
}
export function exitHall(batch,sign,t,r,g,skyline){
 const end=threshold(t),portal=transform(batch,sign,frame(zipStart(),end))
 dock(portal.batch,portal.sign);wires(portal.batch,4)
 skyline(portal.batch)
 const f=portal.batch.local(zipStart())
 for(const s of [-1,1]){
  f(0,s*11,3.4,1,10,8.9,.58,0x83422f)
  f(0,s*10,2.31,.63,7.1,4.21,.16,0xffd58f)
  for(let j=0;j<=8;j++)f(0,s*(6.5+j*.87),2.31,.5,.15,4.26,.12,oak)
 }
 for(const a of [...g.runners,g]){
  const bird=a===g
  if(!bird&&a.course!==t)continue
  const lane=bird?0:g.dual?(a.slot===Number(g.side)?1:-1):0
  if(bird&&(!g.dual||g.hop||g.track!==t))continue
  chair(portal.batch,{lane,t:0},bird?0x713669:a.handling.id==='cat'?0xec5571:0x88b943)
 }
}
export function landing(batch,sign){
 const p=ridePos(3,brake),f=batch.local({...p,y:0})
 f(0,0,-.23,1.85,12,.46,12,oak)
 for(let j=0;j<25;j++)f(0,0,.005,-3.9+j*.48,11.94,.026,.456,j%2?0xd89962:0xe1ae70)
 f(0,0,.035,3.6,7.9,.035,7.24,0xffd184)
 for(const s of [-1,1]){
  for(let j=-1;j<4;j++){
   const x=s*(6.65+.52*cos(j)),z=j*3.12
   f(3,x,2.08,z,.61,4.22,.61,oak)
   for(let k=0;k<3;k++)f(2,x,3.18+k*.96,z,4.4-.56*k,3.12,4.3,k%2?0x529a39:0x7caf46)
   f(2,s*5.6,.52,z,2.69,1.28,3.9,0x62953d)
  }
  f(0,s*4.59,.69,2.1,.12,.14,10.8,cream)
  for(let j=-1;j<4;j++)f(3,s*4.59,.41,j*2.33,.13,.82,.13,jade)
 }
 for(let j=-7;j<=7;j++){
  const h=5.94+.51*cos(j*.32)
  f(2,j*.77,h,0,1.64,1.44,1.52,j%2?0x659f39:0x3a863d)
  f(2,j*.77,h-.29,-.67,.34,.34,.34,j%3?gold:cream)
 }
 f(0,0,6.84,0,6.2,.18,.35,oak)
 for(const x of [-2.36,2.36])f(0,x,6.5,-.17,.14,1.18,.38,oak)
 sign({...p,y:6.87,z:p.z-.54},'滨 河 公 园',5.38,jade)
}
export function zipScene(batch,sign,m){
 wires(batch);if(m.t<4)dock(batch,sign)
 if(m.t>6.5){
  landing(batch,sign)
  // A continuous riverbank supports the approach trees and the park floor.
  batch.draw(0,0,-4.36,193,94,8.62,75,0x856748)
  batch.draw(0,0,-.24,193,94,.39,75,0x89ba56)
  for(let j=-15;j<=15;j++){
   batch.draw(2,j*2.6,-4.7,155+sin(j)*.73,5.21,8.63,4.74,0x70655a)
   batch.draw(2,j*2.6,-.64,155+sin(j)*.73,4.14,1.19,3.11,0x659c45)
  }
 }
}
