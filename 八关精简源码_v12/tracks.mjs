import {arcadeFloor} from './midway-games.mjs'
import {rider as wheelAt} from './wheel.mjs'
import {dropAt} from './drop.mjs'
import {runway} from './wash-track.mjs'
import {cupPos} from './cup.mjs'
import data from './routes.json' with {type:'json'}
import {wrap,clamp} from './sim.mjs'
export const {names,titles,rides}=data
const {sin,cos,atan2,hypot,abs,min,max,PI}=Math
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function offset(p,l){return {...p,x:p.x+cos(p.yaw)*l,z:p.z-sin(p.yaw)*l}}
function curve(path,i,k){
 let d=0
 const pts=path.points.map(([x,z],j)=>{
  if(j)d+=hypot(x-path.points[j-1][0],z-path.points[j-1][1])
  return {x:x+500,z:z+500,d}
 })
 const seg=[]
 for(let j=1;j<pts.length;j++){
  const a=pts[j-1],b=pts[j],len=b.d-a.d
  if(len>.0001)seg.push({x:a.x,z:a.z,d:a.d,len,u:(b.x-a.x)/len,v:(b.z-a.z)/len})
 }
 function at(m){
  let a=0,b=seg.length
  while(a+1<b){const h=(a+b)>>1;if(seg[h].d<=m)a=h;else b=h}
  const q=seg[a],l=clamp(m-q.d,0,q.len)
  return {x:q.x+l*q.u,z:q.z+l*q.v,yaw:atan2(q.u,q.v)}
 }
 function point(m,l=0){
  const p=at(m),a=at(m-1.1),b=at(m+1.1)
  p.yaw=atan2(b.x-a.x,b.z-a.z)
  return offset(p,l)
 }
 return {i,k,seg,point,len:d,drive:path.drive,pins:path.actions.map((a,j)=>({...a,j,op:a.action[0],...point(a.m)}))}
}
export function track(id,random){
 const zones=data.rooms.slice((id-3)*20,(id-2)*20).map((q,i)=>({...q,i,wet:q.mode==='潜',paths:q.paths.map((p,k)=>curve(p,i,k))}))
 let finish=0
 const grid=new Map(),key=(x,z)=>Math.floor(x/6)*10000+Math.floor(z/6)
 for(const q of zones){
  q.start=finish;q.pick=q.paths.length>1&&random()<.5?1:0;q.route=q.paths[q.pick];finish+=q.route.len
  for(const r of q.paths)for(const s of r.seg){
   s.route=r
   for(let j=0;j<=Math.ceil(s.len/3);j++){
    const m=min(j*3,s.len),idx=key(s.x+s.u*m,s.z+s.v*m)
    for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
     const h=idx+x*10000+z
     if(!grid.has(h))grid.set(h,[])
     const cells=grid.get(h)
     if(cells.at(-1)!==s)cells.push(s)
    }
   }
  }
 }
 function project(x,z,i,limit=1,prev=null,only=null,full=false){
  let best=Infinity,route,m,nx,nz
  for(const s of full?(zones[i].segments??=zones[i].paths.flatMap(r=>r.seg)):grid.get(key(x,z))||[]){
   if((only&&s.route!==only)||abs(s.route.i-i)>limit)continue
   const h=clamp((x-s.x)*s.u+(z-s.z)*s.v,0,s.len),u=s.x+h*s.u,v=s.z+h*s.v
   if(prev&&prev.i===s.route.i){
    if(prev.k===s.route.k&&abs(prev.m-s.d-h)>6)continue
    if(prev.k!==s.route.k){
     const exit=zones[i].paths[prev.k].len-prev.m,toExit=s.route.len-s.d-h
     if(!((prev.m<13&&abs(prev.m-s.d-h)<5)||(exit<13&&abs(exit-toExit)<5)))continue
    }
   }
   const d=(x-u)**2+(z-v)**2
   if(d<best){best=d;route=s.route;m=s.d+h;nx=u;nz=v}
  }
  if(!route)return null
  const q=zones[route.i]
  return {i:q.i,k:route.k,m,x:nx,z:nz,gap:Math.sqrt(best),d:q.start+m/route.len*q.route.len}
 }
 function locate(d){
  const q=zones[zones.findLastIndex(z=>z.start<=max(0,d))],m=clamp(d-q.start,0,q.route.len)
  return {...q.route.point(m),i:q.i,k:q.pick,m,d}
 }
 return {id,zones,finish,project,locate}
}
// Height transitions use metres along the approach, shared by the mesh and motion.
export function terrain(t,n){
 if(t.id===8){
  const p=n.x==null?t.zones[n.i].paths[n.k].point(n.m):n
  return arcadeFloor(p.x,p.z)
 }
 const {i,k,m}=n,end=t.zones[i].paths[k].len-m
 if(t.id===6){
  if(i===1||i===10)return 3*clamp(1-end/10)
  if(i===8||i===18)return 3*clamp(1-m/10)
  if(t.zones[i].wet)return 3
 }
 if(t.id===7&&i===6)return .083*Math.floor(13*clamp(min((m-8)/15,(end-8)/17)))
 // Both exits share ground through the 13 m steering window. Wait for
 // clearance on both sides before raising the canopy trail.
 if(t.id===4&&i===10&&!k)return 2.6*clamp((min(m,end)-14)/7)
 if(t.id===3&&i===10&&!k)return .74*clamp(min(m/9,end/12))
 return 0
}
export function water(t,n){
 const q=t.zones[n.i]
 if(!q.wet)return 0
 const end=q.paths[n.k].len-n.m
 return min(t.zones[n.i-1]?.wet?1:clamp(n.m/11),t.zones[n.i+1]?.wet?1:clamp(end/11))
}
export function depthTarget(n){
 const deep=n.k===0
 if(n.i===2)return deep?5:1
 if(n.i===3||n.i===11||n.i===12)return deep?7:1
 return deep?4:2
}
export function ridePos(id,t,l=0,safe=false){
 if(id===5||id===6)return runway(id,t,l,safe)
 if(id===8)return wheelAt({t,lane:l,side:0,safe})
 if(id===7)return dropAt({t,lane:l,side:-1,safe})
 if(id===2)return cupPos(t,l,safe)
 const T=rides[id].sec,u=t/T,a=u*PI*2
 function path(v){
  const f=v/T,h=2*PI*f
  switch(id){
   case 3:return [4*sin(h),24-23*f+1.1*cos(h*2),v*10]
   case 4:{
    // Leave the park from ground level. The three beds are at 3, 9 and 15 s.
    // Below the last jump a second, smaller spring catches a failed run.
    const arc=(a,b,peak)=>{const u=clamp((v-a)/(b-a));return peak*4*u*(1-u)}
    const y=v<3?arc(.24,3,5.4):v<9?arc(3,9,9):v<15?arc(9,15,9):
     safe?arc(15,16.42,1.2)+arc(16.42,17.6,.76):arc(15,17.6,4.75)
    const edge=clamp(min(v,T-v)/3)
    const x=4.5*sin(h*1.5)*edge*edge*(3-2*edge)
    return [x,y,v*6.8]
   }
  }
 }
 const [x,y,z]=path(t),[a1,,b1]=path(t+.01)
 const yaw=atan2(a1-x,b1-z)
 return offset({x,y,z,yaw},l*1.95)
}
