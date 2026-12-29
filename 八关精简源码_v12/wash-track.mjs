// Lane centres and both edges use a common transverse section at each z.
// The bypass widens the trough towards +x. Nothing lowers a vehicle into it.
import {clamp} from './sim.mjs'
const {PI,sin,atan2}=Math
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
export const speed=id=>id===5?7.9:9
export const axle=.43,half=4.12
export function section(id,t){
 const wash=id===5,a=t*2*PI/21
 const f=smooth((t-.65)/2.7)*smooth((19.1-t)/3.2)
 const x=f*(wash?6*sin(a*2):8*sin(a*1.6))
 const y=wash?f*sin(a*3):18*smooth((t-.76)/5.84)*smooth((15.75-t)/4.7)+f*1.2*sin(2*a)
 const split=wash?16.2:16.6
 const extra=7.6*sin(PI*clamp((t-split)/(20.45-split)))**2
 // The empty purple cart rolls into a separate return bay.
 const bay=4.2*smooth((t-18.44)/.36)*smooth((19.72-t)/.36)
 return {x,y,z:t*speed(id),extra,bay}
}
// Gain distance on the chute and shed it in the splash basin. The same
// five game-clock beats remain on the same schedule for both riders.
export const flow=t=>t+.67*smooth((t-11.48)/2.97)*smooth((16.6-t)/2.15)
export function runway(id,t,lane,safe){
 if(id===6)t=flow(t)
 const p=section(id,t),a=section(id,t-.001),b=section(id,t+.001)
 const x=q=>q.x+(safe?q.extra:0),dz=b.z-a.z
 return {x:x(p)+lane*1.95,y:p.y+axle,z:p.z,yaw:atan2(x(b)-x(a),dz),slope:atan2(b.y-a.y,dz)}
}
// Indexed surface shared with the support test. Lamps and curbs sit outside.
export function channel(id){
 const vertices=[],index=[],colors=[]
 for(let i=0;i<=(id===5?419:440);i++){
  const p=section(id,i/20-.5),c=id===5?0x60cfd0:0x289dc6
  const row=[[-half-p.bay,0xcdf6f9],[-half-p.bay+.18,c],[-3.64,c],[3.64,0xffe6aa],[3.78,id===5?0xf6959f:0x53d4ba],[p.extra+half-.18,0xcdf6f9],[p.extra+half,0xcdf6f9]]
  for(let j=0;j<row.length-1;j++){
   const n=vertices.length/3
   for(const [x] of [row[j],row[j+1]]){
    vertices.push(p.x+x,p.y,p.z);colors.push(row[j][1])
   }
   if(i)index.push(n-12,n,n+1,n-12,n+1,n-11)
  }
 }
 return {vertices,index,colors}
}
