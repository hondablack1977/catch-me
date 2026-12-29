// Both decks use the same plan origin. Positive plan X is forward on arrival.
import zones from './floorplan.json' with {type:'json'}
export {zones}
export const X=24,Z=282,world=(u,v)=>({x:X+12-v,z:Z+u}),local=(x,z)=>[z-Z,X+12-x]
export const layer=p=>p.deck??(p.y>=4?2:1)
export function section(p){
 const [u,v]=local(p.x,p.z),deck=layer(p)
 const z=zones.find(({floor,box:[a,b,c,d],a:path})=>floor===deck&&a<=u&&u<=c&&b<=v&&v<=d&&(u!==path.at(-1)[0]||v!==path.at(-1)[1]||path.at(-1)[0]===0))
 return z?.id??(deck===2?9:10)
}
export function floorAt(x,z,deck=2){
 const [u,v]=local(x,z)
 if(u>=139&&u<=153&&v>=90&&v<=110)return Math.min(5,Math.max(0,(109-v)*5/18))
 return deck===2?5:0
}
export function changeDeck(p){
 const [u,v]=local(p.x,p.z)
 if(u>=139&&u<=153&&v>=90&&v<=110)p.deck=v>=100?1:2
}
export function itinerary(flags=[]){
 const points=[],pins=[],stops=[],choices=[]
 let d=0
 for(const [i,z] of zones.entries()){
  const key=z.branch&&flags[i]?'b':'a',r=z.routes[key]
  choices.push(key);stops.push(d)
  for(const [j,[u,v]] of r.pts.entries()){
   if(i&&!j)continue
   const p=world(u,v)
   points.push({...p,deck:z.floor,d:d+r.d[j]})
  }
  for(const pin of z.pins[key])pins.push({...pin,d:pin.d+d,zone:z.id})
  d+=r.len
 }
 return Object.assign(points,{pins,stops,choices,finish:d})
}
export const route=itinerary(),finish=route.finish
export function line(d,across=0,path=route){
 let a=0,b=path.length-1
 while(a+1<b){const k=(a+b)>>1;if(path[k].d<=d)a=k;else b=k}
 const p=path[a],q=path[b],t=Math.max(0,Math.min(1,(d-p.d)/(q.d-p.d))),yaw=Math.atan2(q.x-p.x,q.z-p.z)
 const x=p.x+t*(q.x-p.x)+across*Math.cos(yaw),z=p.z+t*(q.z-p.z)-across*Math.sin(yaw)
 const pos={x,z,yaw,deck:q.deck,y:floorAt(x,z,q.deck)}
 changeDeck(pos)
 return pos
}
export const routes=[route,itinerary(Array(18).fill(true))]
export const actions=[]
for(const [side,path] of routes.entries())for(const [i,pin] of path.pins.entries()){
 const p=line(pin.d,0,path)
 if(actions.some(o=>o.deck===p.deck&&Math.hypot(o.x-p.x,o.z-p.z)<.25))continue
 const z=zones[pin.zone-1],name=z[side?'howB':'howA'].split('／')[i%2]
 const dx=Math.sin(p.yaw),dz=Math.cos(p.yaw)
 actions.push({...p,dx,dz,name,id:i,zone:z.id,jump:pin.char==='跳',half:1.96,depth:pin.char==='跳'?.77:1.08})
}
// A counter has a usable top, and a table stays low until the player exits.
// Reserve launch and landing room at bends and adjacent alternatives.
for(const o of actions){
 const path=routes.find(p=>dist2(line(p.pins[o.id].d,0,p),o)<.02)
 const d=path.pins[o.id].d
 let depth=o.jump?1.15:1.38
 for(let span=1.5;span<=4.5;span+=.25){
  if([-1,1].some(s=>{
   const p=line(d+s*(span+.5),0,path)
   return Math.abs((p.x-o.x)*o.dz-(p.z-o.z)*o.dx)>.58||Math.cos(p.yaw-o.yaw)<.78
  }))break
  depth=span
 }
 o.depth=o.zone===13?Math.min(depth,2.8):o.zone===11&&o.id===21?Math.min(depth,1.9):depth
}
function dist2(p,q){return Math.hypot(p.x-q.x,p.z-q.z)}
// Project a runner onto the nearer branch, then compare progress at the
// common entry/exit. Never teleport or steer the runner onto a spline.
export function progress(p,path){
 const i=section(p)-1,z=zones[i],[u,v]=local(p.x,p.z)
 let best=Infinity,offset=0
 for(const k of z.branch?['a','b']:['a']){
  const r=z.routes[k]
  for(let j=1;j<r.pts.length;j++){
   const [x,y]=r.pts[j-1],dx=r.pts[j][0]-x,dy=r.pts[j][1]-y
   const t=Math.max(0,Math.min(1,((u-x)*dx+(v-y)*dy)/(dx*dx+dy*dy)))
   const d=(u-x-t*dx)**2+(v-y-t*dy)**2
   if(d<best){best=d;offset=(r.d[j-1]+t*(r.d[j]-r.d[j-1]))/r.len}
  }
 }
 return path.stops[i]+offset*z.routes[path.choices[i]].len
}
