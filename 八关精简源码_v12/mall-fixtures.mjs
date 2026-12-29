import {world,local,zones,routes,line,floorAt,actions} from './mall-plan.mjs'
export const solids=[],bins=new Map()
const index=(x,z,deck)=>deck*1000000+Math.floor(x/5)*1024+Math.floor(z/5)
export function nearby(x,z,deck){return bins.get(index(x,z,deck))||[]}
function put(o){
 const r=Math.max(o.w,o.h)+1.4
 for(let x=Math.floor((o.x-r)/5);x<=Math.floor((o.x+r)/5);x++)
 for(let z=Math.floor((o.z-r)/5);z<=Math.floor((o.z+r)/5);z++){
  const key=index(x*5,z*5,o.deck)
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push(o)
 }
}
function add(zone,u,v,w,h,type,shared=false){
 const obj={...world(u,v),deck:zone.floor,id:zone.id,w:h/2,h:w/2,type}
 solids.push(obj);put(obj)
 if(shared)put({...obj,deck:3-zone.floor})
}
export const entries=[]

for(const z of zones){
 const [l,t,r,b]=z.box
 for(const [u,v,w,h] of z.dividers){
  if(z.id!==9)add(z,u,v,w*2,h*2,'divider')
 }
 // Each wall is split at the actual door centres, including the landing.
 for(const [horizontal,pos,start,end] of [[false,l,t,b],[true,t,l,r],[false,r,t,b],[true,b,l,r]]){
  if(pos!==l&&!horizontal&&pos!==160||pos!==t&&horizontal&&pos!==120)continue
  const doors=[...z.a.slice(0,1),z.a.at(-1)].filter(q=>q[horizontal?1:0]===pos).map(q=>q[horizontal?0:1])
  if(!horizontal&&pos===0&&z.id===1)doors.push(12)
  let left=start
  for(const center of [...new Set(doors)].sort((a,b)=>a-b).concat(end+2.65)){
   const right=center-(z.id===1&&pos===0&&!horizontal&&center===12?3.6:2.65)
   if(right>left)add(z,horizontal?(left+right)/2:pos,horizontal?pos:(left+right)/2,horizontal?right-left:.32,horizontal?.32:right-left,'wall')
   left=center+(z.id===1&&pos===0&&!horizontal?3.6:2.65)
  }
 }
 const [u,v]=z.a[0],q=z.a[1]
 entries.push({...world(u,v),deck:z.floor,id:z.id,yaw:Math.atan2(v-q[1],q[0]-u),name:z.name})
}
add(zones[4],79,60,14,14,'atrium')
// Ramp well. Its opening faces north upstairs, west downstairs.
add(zones[8],139,99.5,.38,19,'rail',true)
add(zones[8],153,100,.38,20,'rail',true)
add(zones[8],146,98.75,.38,13.5,'rail',true)
add(zones[8],146,114,14,.4,'wall');add(zones[9],146,114,14,.4,'wall')
add(zones[8],153,112,.38,4,'wall');add(zones[9],153,112,.38,4,'wall')
add(zones[8],139,111.5,.38,5,'wall')
add(zones[9],146,90,14,.38,'wall')
add(zones[9],146,87,14,5.4,'shop')
// Stock islands grow from the unused space between the two runs.
// The exact same boxes are fed to rendering, shoves and flight tests.
const traces=[[],[],[]]
for(const path of routes)for(let d=0;d<path.finish;d+=.45){
 const p=line(d,0,path);traces[p.deck].push(local(p.x,p.z))
}
for(const z of zones){
 const [l,t,r,b]=z.box
 const near=traces[z.floor].filter(([u,v])=>u>l-4&&u<r+4&&v>t-4&&v<b+4)
 const free=(u,v)=>{
  if(z.id===9&&u>134&&v>85||z.id===10&&u>135)return false
  if(z.id===5&&u>=70&&u<=88&&v>=51&&v<=69)return false
  if(z.dividers.some(([x,y,w,h])=>Math.abs(u-x)<w+1.1&&Math.abs(v-y)<h+1.1))return false
  return !near.some(([x,y])=>(u-x)**2+(v-y)**2<4.3**2)
 }
 const cells=new Set()
 for(let u=l;u<r;u++)for(let v=t;v<b;v++)if(free(u+.5,v+.5))cells.add(u*200+v)
 for(const n of cells){
  const u=Math.floor(n/200),v=n%200
  let w=1,h=1
  while(w<9&&cells.has(n+w*200))w++
  while(h<8&&Array.from({length:w},(_,k)=>cells.has(n+k*200+h)).every(Boolean))h++
  for(let a=0;a<w;a++)for(let j=0;j<h;j++)cells.delete(n+a*200+j)
  if(w*h>=5)add(z,u+w/2,v+h/2,w,h,'shop')
 }
}
export function walkable(x,z,r=.48,deck=2){
 const [u,v]=local(x,z)
 if(v<r||v>120-r||u>160-r||u<r&&!(u>=0&&(deck===2&&Math.abs(v-12)<3.6-r||deck===1&&Math.abs(v-30)<2.65-r)))return false
 
 for(const o of nearby(x,z,deck)){
  const dx=Math.max(0,Math.abs(x-o.x)-o.w),dz=Math.max(0,Math.abs(z-o.z)-o.h)
  if(dx*dx+dz*dz<r*r)return false
 }
 return true
}
export function touchesGate(o,x,z,r=.32){
 const u=x-o.x,v=z-o.z
 return Math.abs(u*o.dz-v*o.dx)<o.half+r&&Math.abs(u*o.dx+v*o.dz)<o.depth+r
}
export function gateAt(x,z,deck,r=.32){
 for(const o of actions)if(o.deck===deck&&Math.abs(x-o.x)<6+r&&Math.abs(z-o.z)<6+r&&touchesGate(o,x,z,r))return o
}
