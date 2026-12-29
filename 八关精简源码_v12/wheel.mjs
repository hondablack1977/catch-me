import {clamp,wrap} from './sim.mjs'
const {sin,cos,PI,min,max}=Math
export const wheelEnd=19,boarding=1.52,release=16.18,hubZ=16.4,radius=16,drop=2.94,hubY=radius+drop+.52
export const officeDoor={x:59,y:0,z:87.5,yaw:PI},finish={x:0,y:0,z:44,yaw:0}
export const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}
// Independent tracks share the same hub. Each trolley stays on its own rim
// even when a player brakes, misses a cue or boards after the others.
const arc=2*PI-.72
export function phase(t){
 const h=max(0,t-boarding),d=release-boarding,run=.66
 const v=arc/(d-run/2)
 return min(2*PI,v*(h<run?h*h/(2*run):h-run/2))
}
export function rail(side,a){
 return {x:2.36*side,y:hubY-radius*cos(a),z:hubZ-radius*sin(a),yaw:0}
}
export function gondola(m){
 const p=rail(m.side,phase(m.t))
 p.x+=.46*(m.lane||0);p.y-=drop
 return p
}
export function deck(z,safe){
 return safe?.31*clamp((37-z)/3):2.52*clamp((37.5-z)/2.5)
}
export function rider(m){
 const {entry,t,side,safe,bird}=m,p=gondola(m)
 if(t<boarding){
  const a=t/boarding,u=smooth(a),s=entry||{x:0,y:0,z:0,yaw:0}
  const along=m.second?a-.077*sin(PI*a):a+.06*sin(PI*a)
  p.x=s.x+(p.x-s.x)*smooth((a-.13)*1.65)
  p.z=s.z+(p.z-s.z)*along
  p.y=s.y*(1-u)+p.y*smooth((a-.48)/.52)+1.1*sin(PI*clamp((a-.48)/.52))
  p.yaw=wrap(s.yaw)*(1-u)
 }
 if(t>release){
  const seat=gondola({...m,t:release}),h=t-release,u=h/(wheelEnd-release)
  const z=seat.z+(finish.z-seat.z)*u
  const x=m.exit===0?0:side*1.1
  if(bird){
   p.x=0;p.z=z+6.5*u
   const f=clamp(h/1.32)
   p.y=seat.y*(1-f)+1.65*4*f*(1-f)
  }else{
   const fly=clamp(h/1.02),merge=smooth((z-35)/5.4)
   const lane=(safe?-2.28:2.28)+x*.91
   p.z=z
   p.x=seat.x+(lane-seat.x)*smooth(fly)
   p.x+=(x-p.x)*merge
   p.y=seat.y*(1-fly)+deck(z,safe)*fly+4*fly*(1-fly)*(safe?.46:2.18)
   if(!safe&&z>35){
    const f=clamp((z-35)/6.4)
    p.y=(2.52+7.8*f)*(1-f)
   }
  }
 }
 p.y+=1.36*sin(PI*(m.jump||0)/.95)*smooth((wheelEnd-t)/.55)
 return p
}
