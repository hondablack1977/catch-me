import {clamp} from './sim.mjs'
import data from './routes.json' with {type:'json'}
const {PI,sin,cos}=Math
const {sec,events}=data.rides[2]
const split=events.at(-1)[0]
const ease=x=>{const a=clamp(x);return a*a*(3-2*a)}
export const saucer=.445
// The floor mesh and both riders share this cross section. The two lanes
// separate first, then only the inner lane climbs, and rejoin level.
export function cupSection(t){
 const v=3*t/sec,j=clamp(Math.floor(v),0,2),b=(v-j)*PI,s=j===1?-1:1
 const u=clamp((t-split)/(sec-split)),spread=ease(u/.43)*ease((1-u)/.38)
 const rise=1.15*ease((u-.3)/.2)*ease((.75-u)/.25)
 const yaw=Math.atan2(s*9*cos(b),10.5*sin(b))
 const y=.52+1.06*cos(b)**16
 return {x:s*9*sin(b),z:21*j+10.5*(1-cos(b)),y,yaw,spread,rise}
}
export function surface(q,x){return q.y+q.rise*ease((.55-x)/1.1)-saucer}
export function cupPos(t,lane=0,safe=false){
 const q=cupSection(t),x=(safe?2:-2)*q.spread+lane*(1.95-.91*q.spread)
 return {x:q.x+x*cos(q.yaw),y:surface(q,x)+saucer,z:q.z-x*sin(q.yaw),yaw:q.yaw}
}
export function cupBird(t){
 const p=cupPos(t),e=events.find(([at])=>Math.abs(at-t)<1.08)
 if(!e)return p
 const [at,op]=e,d=t-at
 if(op==='跳')p.y+=1.56*cos(PI*clamp(d/.94,-.5,.5))**2
 if(op==='钻')p.low=Math.abs(d)<.44
 // Cross the open side, then toss the cream back across the chasing cups.
 if(op==='左'||op==='右'){
  const x=(op==='左'?1:-1)*1.95*cos(PI*d/2.16)**2
  p.x+=x*cos(p.yaw);p.z-=x*sin(p.yaw)
 }
 p.fling=ease((d+.2)/.26)*ease((.7-d)/.36)
 return p
}
