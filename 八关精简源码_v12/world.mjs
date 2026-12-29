import {seatAt,strays} from './chairs.mjs'
// World coordinates in metres. X east, Z south. Both mesh and collision use these boxes.
export const W=128,H=80, boxes=[],solids=[],walls=[],rooms=[],doors=[]
export const props=[]
const white=0xfffcf4,teal=0x269e96,dark=0x385767,blue=0x87c8e7,sand=0xf1d397,gold=0xffb322,grey=0xc8d7de
function box(x,z,w,l,h,col=white,bottom=0,solid=false){
 const o={x,z,w,l,h,col,bottom,left:x-w/2,right:x+w/2,top:z-l/2,end:z+l/2,y:bottom+h}
 boxes.push(o);if(solid)solids.push(o)
 return o
}
const slab=(x,z,w,l,col,y=.003)=>box(x,z,w,l,.005,col,y)
box(64,40,128,80,.5,0xf4edde,-.5)
box(59,86,10,12,.5,grey,-.5)
function room(x,z,w,l,name){
 rooms.push({x,z,w,l,name});slab(x+w/2,z+l/2,w-.18,l-.18,z===0?0xdce6ed:0xeddcca)
}
const north=[0,13,26,48,72,86,102,115,128]
export const names=['会议室 A','会议室 B','会议室 C','会议室 D','会议室 E','会议室 F','茶水间','员工餐区']
for(const [i,n] of names.entries())room(north[i],0,north[i+1]-north[i],16,n)
for(let i=0;i<4;i++){
 const z=[16,29,39,49,61]
 room(0,z[i],10,z[i+1]-z[i],['西洽谈','西专注','电话间','书吧'][i])
 room(118,z[i],10,z[i+1]-z[i],['东洽谈','东专注','储物','东休息'][i])
}
room(0,61,35,19,'访客等候');room(93,61,35,19,'样品工作室')
slab(38,39,45,34,0x94d5c9);slab(90,39,45,34,0xf6ad95)
for(let x=2;x<128;x+=4)slab(x,40,.024,80,0xc9c8bd,.009)
for(let z=2;z<80;z+=4)slab(64,z,128,.024,0xc9c8bd,.009)
function wall(horizontal,pos,start,end,gaps=[]){
 const piece=(a,b)=>{
  if(b<=a)return
  const mid=(a+b)/2,len=b-a,t=.18
  const base=horizontal?[mid,pos,len,t]:[pos,mid,t,len]
  walls.push(box(...base,3.22,white,0,true));box(...base,.09,dark,3.22);box(...base,.16,teal,.03)
 }
 for(const [c,width=5] of gaps){
  doors.push({horizontal,pos,c,width})
  piece(start,c-width/2);start=c+width/2
  for(const at of [c-width/2,start]){
   box(horizontal?at:pos,horizontal?pos:at,.26,.26,2.46,teal,0,true)
   box(horizontal?at:pos,horizontal?pos:at,.31,.31,.25,gold,2.1)
  }
  if(pos!==H&&((horizontal&&pos===16)||(!horizontal&&end===16))){
   const x=horizontal?c:pos,z=horizontal?pos:c
   box(x,z,horizontal?width:.28,horizontal?.28:width,.72,teal,2.49)
  }
  slab(horizontal?c:pos,horizontal?pos:c,horizontal?width:.42,horizontal?.42:width,0x38af98,.017)
 }
 piece(start,end)
}
wall(true,0,0,W);wall(true,H,0,W,[[64,18]])
for(const x of [0,W])wall(false,x,0,H)
wall(true,16,0,W,[[6],[33,6],[65,6],[91,6],[111,6],[122]])
for(const x of north.slice(1,-1))wall(false,x,0,16,[48,102].includes(x)?[]:[[8,5.6]])
for(const x of [10,118])wall(false,x,16,61)
for(const z of [29,39,49,61]){
 wall(true,z,0,z===61?35:10,[[6]])
 wall(true,z,z===61?93:118,W,z===61?[[107,6],[122]]:[[122]])
}
wall(false,35,61,80,[[74,6]]);wall(false,93,61,80,[[69,6]])
// Reception and screen. The single exterior opening has separate inbound/outbound lanes.


const receptionStart=boxes.length
box(64,67,18,2,1.1,teal,0,true);box(64,67,18.2,2.1,.1,white,1.1)
for(let x=58;x<=70;x+=4)box(x,67,.9,.17,.5,dark,1.2)
props.push({type:'reception',x:64,z:67,source:boxes.slice(receptionStart)})
for(let x of [59,69])slab(x,78,6,4,x===59?0x6ac9bd:0xffcb68,.02)
function plant(x,z){
 const start=boxes.length
 box(x,z,1.15,1.15,.67,white,0,true)
 for(const j of [-1,0,1])box(x+j*.33,z,.55,.85,j===0?1.4:1,j===0?0x559976:0x80b271,.67,true)
 props.push({type:'plant',x,z,source:boxes.slice(start)})
}
for(const x of [47,84])for(const z of [64,68])plant(x,z)
export const chairJumps=[],seats=[]
function chair(seat,s){
 const {x,z,spin,vault}=seat
 const dx=Math.sin(spin),dz=Math.cos(spin)
 const bounds=(w,l)=>[Math.abs(dz)*w+Math.abs(dx)*l,Math.abs(dx)*w+Math.abs(dz)*l]
 const base=box(x,z,...bounds(.65,.607),.497,grey,0,true)
 const back=box(x+dx*.265*s,z+dz*.265*s,...bounds(.67,.125),.54,teal,.46,true)
 base.chair=back.chair=true
 if(vault)chairJumps.push([x,z])
 base.seatId=back.seatId=seats.length
 const q={type:'chair',...seat,s,source:[base,back]}
 props.push(q);seats.push(q)
}
export const clearance=1.04,tableTop=clearance+.1
function desk(x,z,w=5,l=1.65,office=false){
 const start=boxes.length
 box(x,z,w,l,.1,blue,clearance,true)
 for(const i of [-1,1])for(const j of [-1,1])box(x+i*(w/2-.15),z+j*(l/2-.12),.12,.12,clearance,dark,0,true)
 for(let u=x-w/2+1;u<x+w/2-.45;u+=2)for(const s of [-1,1]){
  chair(seatAt(x,z,(u-x+w/2-1)/2,s,u,z+s*(l/2+.49)),s)
  if(office){
   box(u,z+s*.68,.62,.09,.39,dark,tableTop+.11,true)
   box(u,z+s*.68,.11,.12,.11,grey,tableTop)
   box(u,z+s*.73,.56,.015,.31,0xb2e8ed,tableTop+.15)
  }
 }
 props.push({type:'desk',x,z,w,l,office,source:boxes.slice(start)})
}
function bench(x,z,w){
 const start=boxes.length
 box(x,z,w,1,.48,blue,0,true);box(x,z+.44,w,.14,.42,teal,.48,true)
 props.push({type:'bench',x,z,w,source:boxes.slice(start)})
}
for(const z of [39,53])for(const x of [27,38,49,79,90,101])desk(x,z,6,1.8,true)
for(const x of [38,49,60])desk(x,22,6,1.8,true)
for(const x of [96,106])desk(x,22,5,1.8,true)
for(const x of [18,25,71,84])desk(x,21,5,1.8,true)
for(const x of [19.5,79])desk(x,8,8,2.6)
for(const x of [6,19.5,33,65,79,91,111,122])desk(x,3.5,6,1.8)
for(const x of [19.5,41,55,79,97,107])desk(x,12.7,5,1.65)
for(const x of [13,26,72,86,115])for(const z of [4.5,11.5])plant(x+1,z)
for(const x of [44,55]){bench(x,7,4);plant(x,4)}
for(const x of [16,114])for(const z of [32,39,52])bench(x,z,4)
for(let x=3;x<128;x+=5)box(x,.25,3.8,.46,1.25,0x99cce2,.8)
for(const x of [2,126])for(let z of [5,11,22,34,44,55,66,75])bench(x,z,2.5)
for(let x of [10,17,24,31]){bench(x,65,4);bench(x,70,4);bench(x,78,4);plant(x-2.8,67)}
for(let x of [98,113,119])for(let z of [64,75])desk(x,z,5,2)

for(const [x,z,spin,vault=false] of strays)chair({x,z,spin,vault,aisle:true,extra:true},1)

export const hurdles=[[18,74],[6,43],[70,31],[84,31],[122,35],[60,58.5]]
for(const [x,z] of hurdles){
 const alongZ=x===6||x===122
 props.push({type:'crate',x,z,alongZ,source:[box(x,z,alongZ?2.4:.85,alongZ?.85:2.4,.44,gold,0,true)]})
}
// Connected furniture runs. One solid per module, separate trim on both sides.
export const screens=[]
const palette=[0x24665c,0xbd875a,0x4e8494,0x7c9866,0x637089,0xd28869]
function divider(x,z,x2,z2,style){
 const along=x2!==x,n=Math.ceil(Math.hypot(x2-x,z2-z)/4.8)
 const size=Math.hypot(x2-x,z2-z)/n
 for(let i=0;i<n;i++){
  const X=x+(x2-x)*(i+.5)/n,Z=z+(z2-z)*(i+.5)/n
  const kind=(style+Math.floor(i/2))%6
  const w=kind===0?.27:.74,h=[3.22,3.4,3.28,3.38,3.36,3.24][kind]
  function part(u,v,l,d,y,height,color,solid=false){
   return box(X+(along?u:v),Z+(along?v:u),along?l:d,along?d:l,height,color,y,solid)
  }
  const block=part(0,0,size,w,0,h,palette[kind],true)
  block.kind=kind;screens.push(block)
  part(0,0,size,w+.03,h,.09,dark)
  part(0,0,size,w+.04,0,.13,dark)
  for(const side of [-1,1]){
   const front=side*(w/2+.018)
   if(kind===0){ // chalkboard
    part(0,front,size-.14,.055,.33,.08,sand)
    for(let k=0;k<3;k++)part(-.14*size,front,size*(.28+.08*k),.03,1.1+k*.34,.05,white)
    part(.26*size,front,.16*size,.03,1.23,.62,0x98d6b5)
   }else if(kind===1||kind===4){ // archive cupboards or lockers
    for(const k of [-1,0,1]){
     part(size*k/3,front,size/3-.06,.045,.17,h-.25,kind===1?0xe5b47b:0x889db2)
     part(size*(k+.32)/3,front*1.1,.075,.08,1.16,.36,dark)
     part(size*k/3,front*1.1,.32,.06,2.34,.12,white)
    }
   }else if(kind===2){ // tiered binders
    for(let r=0;r<3;r++){
     part(0,front,size,.06,.25+r*.86,.07,sand)
     for(let k=0;k<7;k++)part(size*(k-3)/7,front,size/7-.045,.055,.34+r*.86,.51+.075*((r+k)%3),[white,blue,sand,teal][(k+r)%4])
    }
   }else if(kind===3){ // living wall
    for(let k=-2;k<=2;k++)part(size*k/5,front,size/5-.03,.12,.35,1.75+.25*((k+2)%3),k%2?0x478064:0x99b66b)
    part(0,front,size,.19,.14,.34,white)
   }else{ // pin board
    for(let k=-1;k<=1;k++)part(size*k/4,front,.19*size,.045,1.11+.22*k,.72,k===0?white:0xffda79)
   }
  }
 }
}
// Close the backs of meeting suites and divide the two workstation excursions.
divider(10,27,118,27,0)
divider(78,16,78,27,1)
// Alternate open ends at the turns, so parallel stretches cannot be cut across.
divider(25,35,51,35,2)
divider(59,35,103,35,3)
divider(25,46,64,46,3)
divider(78,46,118,46,4)
divider(64,35,64,56,3)
divider(10,56,51,56,5)
divider(59,56,99,56,0)
divider(99,56,99,61,1)
divider(35,61,73.5,61,0)
divider(80.5,61,93,61,3)
divider(87,61,87,80,1)
// The lobby rail separates incoming and outgoing traffic at the wide portal.
divider(64,61,64,80,3)
// Keep the left starting platform fenced without extending office furniture outside.
export const entryGlass=box(63.87,86,.14,12,3.42,0x99cce2,0,true)
screens.push(entryGlass)

// Broad phase for movement and visibility checks.
const cells=new Map()
const cell=(x,z)=>Math.floor(x/4)+Math.floor(z/4)*64
for(const o of solids)for(let x=Math.floor(o.left/4)-1;x<=Math.floor(o.right/4)+1;x++)
 for(let z=Math.floor(o.top/4)-1;z<=Math.floor(o.end/4)+1;z++){
  const k=x+64*z
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push(o)
 }
export function nearby(x,z,layout){
 const k=cell(x,z),source=cells.get(k)||[]
 if(!layout)return source
 let list=layout.cache.get(k)
 if(!list){
  list=[]
  for(const o of source){
   const proxy=layout.replacements.get(o)||o
   if(!proxy.loose)list.push(proxy)
  }
  // A loose seat can travel through several grid cells after repeated
  // impacts. Its old footprint must never survive in the broad phase.
  for(const m of layout.loose.values()){
   if(Math.abs(m.cx-Math.floor(x/4))<=2&&Math.abs(m.cz-Math.floor(z/4))<=2)list.push(...m.boxes)
  }
  layout.cache.set(k,list)
 }
 return list
}
export const touches=(p,o,r=.23)=>p.x>o.left-r&&p.x<o.right+r&&p.z>o.top-r&&p.z<o.end+r
export const blocked=(p,height,layout,exiting)=>nearby(p.x,p.z,layout).some(o=>!exiting?.has(o.seatId)&&touches(p,o)&&o.bottom<p.y+height-.001&&o.y>p.y+.001)
