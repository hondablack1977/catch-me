import {hurdles,tableTop,chairJumps} from './world.mjs'
// Rounded, open racing line. No player position is projected onto it.
const line=[[59,87.5],[59,74],[6,74],[6,8],[33,8],[33,22],[65,22],[65,8],[91,8],[91,22],[111,22],[111,8],[122,8],[122,69],[107,69],[106,53],[75,53],[75,39],[105.5,39],[105.5,31],[55,31],[55,39],[21,39],[21,53],[55,53],[55,58.5],[77,58.5],[77,74],[69,74],[69,81]]
export const path=[]
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
let last
function add(a){
 const prev=path.at(-1)
 if(last&&dist(a,last)<.00001)return
 path.push({x:a[0],z:a[1],d:last?prev.d+dist(last,a):0})
 last=a
}
add(line[0])
for(let i=1;i<line.length-1;i++){
 const a=line[i-1],b=line[i],c=line[i+1]
 const r=Math.min(b[1]>=22&&b[1]<=53?3.05:5.4,dist(a,b)*.48,dist(b,c)*.48)
 const u=mix(b,a,r/dist(a,b)),v=mix(b,c,r/dist(b,c))
 for(let j=0;j<=24;j++){
  const t=j/24
  add(mix(mix(u,b,t),mix(b,v,t),t))
 }
}
add(line.at(-1))
export const length=path.at(-1).d
export function point(d){
 let i=1,j=path.length-1
 while(i<j){const k=(i+j)>>1;if(path[k].d<d)i=k+1;else j=k}
 const a=path[i-1],b=path[i],t=Math.max(0,Math.min(1,(d-a.d)/(b.d-a.d)))
 return {x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z),y:0,yaw:Math.atan2(b.x-a.x,b.z-a.z)}
}
export function nearest(x,z){
 let best=Infinity,d=0
 for(let i=0;i<length;i+=.05){
  const p=point(i),e=Math.hypot(p.x-x,p.z-z)
  if(e<best){best=e;d=i}
 }
 return d
}
export const stages=[
 ['正门出发',0],['访客等候',nearest(42,74)],['西侧房间',nearest(6,65)],
 ['会议室 A → C',nearest(6,21)],['青区北排',nearest(33,16)],
 ['会议室 D → F',nearest(65,19)],['珊瑚区北排',nearest(91,15)],
 ['东侧房间',nearest(122,14)],['样品工作室',nearest(122,59)],
 ['飞扑练习',nearest(76,31)],['珊瑚区南排',nearest(107,62)],
 ['青区南排',nearest(55,34)],['前台出口窗户',nearest(57,58.5)]
]
const rows=[[49,22],[101,22],[90,53],[90,39],[38,39],[38,53]]
export const groups=rows.map(([x,z])=>nearest(x,z))
const vaults=chairJumps.filter(([x,z])=>{const p=point(nearest(x,z));return Math.hypot(p.x-x,p.z-z)<1.4}).map(([x,z])=>nearest(x,z))
const jumps=hurdles.map(([x,z])=>nearest(x,z))
// Phase follows travel, not height. Running along an elevated desk is grounded.
export function birdAt(d,choices){
 const p=point(d)
 for(const j of vaults)if(Math.abs(d-j)<2.65){
  p.y=1.34*(1-((d-j)/2.65)**2)
  p.jumpPhase=.5+.5*(d-j)/2.65
 }
 for(const j of jumps)if(Math.abs(d-j)<2.6){
  p.y=1.04*(1-((d-j)/2.6)**2)
  p.jumpPhase=.5+.5*(d-j)/2.6
 }
 for(let i=0;i<groups.length;i++){
  const offset=d-groups[i],delta=Math.abs(offset),double=i===1
  const edge=double?7.95:14.45
  if(delta>edge+2.25)continue
  p.onDesk=choices[i]
  if(!choices[i])p.low=true
  else if(delta<edge){
   const fromGap=double?offset:offset-(offset<0?-5.5:5.5)
   const gap=Math.abs(fromGap)
   p.y=tableTop+(gap<2.5?.24*(1-(gap/2.5)**2):0)
   if(gap<2.5)p.jumpPhase=.5+fromGap/5
  }else{
   const t=(edge+2.25-delta)/2.25
   p.y=tableTop*t+.52*4*t*(1-t)
   p.jumpPhase=d<groups[i]?t:1-t
  }
 }
 return p
}
