// Use the same 500 deck sections as pastryDeck. Pure visual lookup, with no
// dependency on the other player's transit time, input, or lane choice.
import {cupSection,surface} from '../八关精简源码_v12/cup.mjs'
import routes from '../八关精简源码_v12/routes.json' with {type:'json'}
const sections=Array.from({length:501},(_,i)=>{
 const q=cupSection(i*routes.rides[2].sec/500)
 return {...q,fx:Math.sin(q.yaw),fz:Math.cos(q.yaw)}
})
export function incline(x,z){
 let at=0,d2=Infinity
 for(let i=0;i<=500;i++){
  const q=sections[i],d=(q.x-x)**2+(q.z-z)**2
  if(d<d2){d2=d;at=i}
 }
 function height(X,Z){
  let a=sections[Math.max(0,at-18)]
  let prev=(X-a.x)*a.fx+(Z-a.z)*a.fz
  for(let i=Math.max(0,at-18)+1;i<=Math.min(at+18,500);i++){
   const b=sections[i],ahead=(X-b.x)*b.fx+(Z-b.z)*b.fz
   if(ahead<=0){
    const f=prev<=0?0:prev/(prev-ahead)
    return (1-f)*surface(a,(X-a.x)*a.fz-(Z-a.z)*a.fx)+f*surface(b,(X-b.x)*b.fz-(Z-b.z)*b.fx)
   }
   a=b;prev=ahead
  }
  return surface(a,(X-a.x)*a.fz-(Z-a.z)*a.fx)
 }
 const r=.52
 return {dx:(height(x+r,z)-height(x-r,z))/(2*r),dz:(height(x,z+r)-height(x,z-r))/(2*r),height}
}

// The split has compound curvature: one edge can already be climbing
// while the hub is still on flat ground. Profile the upturned ceramic rim
// against that contact patch only. The player, hub and cup remain rigid.
export function plateFit(x,y,z){
 const {dx,dz,height}=incline(x,z)
 const size=20,grid=new Float32Array((size+1)**2)
 let raised=false
 for(let j=0;j<=size;j++)for(let i=0;i<=size;i++){
  const X=i*.098-.98,Z=j*.098-.98
  const h=height(x+X,z+Z)-(y+X*dx+Z*dz)
  grid[j*(size+1)+i]=h
  if(h>.019)raised=true
 }
 function lip(X,Z){
  if(!raised)return 0
  const u=X/.098+10,v=Z/.098+10,i=Math.floor(u),j=Math.floor(v),k=j*21+i
  const a=grid[k]+(grid[k+1]-grid[k])*(u-i)
  const b=grid[k+21]+(grid[k+22]-grid[k+21])*(u-i)
  const gap=a+(b-a)*(v-j)-.019
  return gap>0?gap*gap/(gap+.016):0
 }
 return {dx,dz,height,raised,lip}
}
