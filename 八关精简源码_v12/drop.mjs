import {clamp,wrap} from './sim.mjs'
const {sin,PI,min}=Math
export const start={x:0,y:0,z:0,yaw:0},finish={...start,z:39}
export const ease=x=>{const u=clamp(x);return u*u*(3-2*u)}
export const release=7.78,bottom=10.47,launch=13.05,touch=14.14,base=.68
// Accelerate under gravity, then brake over the final 0.31 ride seconds.
// Integrate both pieces so position and velocity match at the changeover.
export function liftHeight(t){
 const u=t-release,d=bottom-release,r=d-.31
 if(u<=0)return base+37*ease((t-.84)/5.16)
 if(u<r)return base+37*(1-u*u/(r*d))
 if(u<d)return base+37*(d-u)**2/((d-r)*d)
 const a=t-bottom
 if(a<.15)return base+1.14*(a/.15)**2
 const v=min(2.43,a-.15)
 return base+1.14+15.2*v-5.56*v*v
}
// Two parallel landing strips, then a shared approach to the arcade.
export function surface(z,safe){
 return safe?.33*clamp((22-z)/3):4.36*clamp((26-z)/8)
}
export function dropSeat(m){
 const t=min(m.t,launch)
 return {x:m.bird?0:m.side*2.76+(m.lane||0)*.78,y:liftHeight(t),z:6.6,yaw:0}
}
// The green platform ends in a spring strip. Crossing footpaths stay
// vertically separated even when the runner on the mat jumps at the merge.
export function overpass(z){
 const h=clamp((z-27.4)/9.74)
 return 3.22*4*h*(1-h)
}
export function dropAt(m){
 const {t,safe,entry,exit=0,bird}=m
 const p=dropSeat(m),u=ease(t/.86)
 if(entry&&t<.86){
  p.x=entry.x+(p.x-entry.x)*u
  // Carry running speed off the lip. Easing from rest lets the following
  // runner catch the first one on the first few frames of boarding.
  const h=t/.86
  // On side-by-side takeoff the second rider tucks in just behind, then
  // extends the leap to the other cabin. Both touch down on the same beat.
  const along=m.second?h*h:h*(1.46-.46*h)
  p.z=entry.z+(p.z-entry.z)*along
  p.y=entry.y+(p.y-entry.y)*u+1.03*sin(PI*u)
  p.yaw=wrap(entry.yaw)*(1-u)
 }
 if(t>launch){
  const h=t-launch,k=clamp(h/(touch-launch)),side=safe?-3.25:3.25
  const z=6.6+(finish.z-6.6)*h/(18-launch)
  if(bird){
   // The centre stunt ring carries the chicken beyond both landing mats.
   p.z=z+(m.runout||0)*ease(h/(18-launch))
   const a=clamp((p.z-6.6)/18.4)
   p.y=p.y*(1-a)+4.4*4*a*(1-a)
  }else{
   p.z=z
   p.x+=(side+exit*1.18-p.x)*ease(k)
   const merge=ease((z-26)/10)
   p.x=p.x*(1-merge)+exit*merge
   const floor=surface(z,safe)
   p.y=p.y*(1-k)+floor*k+4*k*(1-k)*(safe?1.08:2.6)
   if(!safe)p.y+=overpass(z)
   else if(t>touch&&t<touch+.67)p.y+=.86*sin(PI*(t-touch)/.67)
  }
 }
 const jump=1.53*sin(PI*(m.jump||0)/.95)
 p.y+=jump*ease(t/.82)*ease((18-t)/.68)
 return p
}
