import {hubY,hubZ,radius,rail,phase,release,gondola,finish,smooth} from './wheel.mjs'
const {sin,cos,PI,hypot,atan2,abs}=Math
const ink=0x243556,blue=0x10757c,ivory=0xffefc5,rose=0xf85b87,gold=0xffb339,mint=0x60f8df,red=0xe84438,wood=0xb16c42
function beam(draw,a,b,w,c){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
 draw(0,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,w,w,hypot(dx,dy,dz)+.035,c,atan2(dx,dz),-atan2(dy,hypot(dx,dz)))
}
const point=(x,a,r=radius)=>({x,y:hubY-r*cos(a),z:hubZ-r*sin(a)})
const door=finish.z+7.5
export function forecourt(draw,sign){
 draw(0,0,-.48,22.5,53,.91,63,0xa68978)

 for(const s of [-1,1]){
  const x=s>0?4.51:-14.51
  draw(0,x,2.5,door,.41,5,.58,blue)
  draw(0,x+s*12.7,6.8,door+2,25.11,13.6,4,0xb77952)
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
   const a=x+s*(1.86+3.32*i)
   draw(0,a,2.2+j*4.23,door-.07,2.92,3.29,.18,blue)
   draw(6,a,2.2+j*4.23,door-.19,2.64,3,.09,(i+j)%3?0xaee5ef:0xffdb88)
  }
  draw(3,s*4.31,.49,41.33,.99,.98,.99,ivory)
  for(let j=-1;j<=1;j++)draw(2,s*4.31+j*.2,1.35,41.33,.62,1.55,.81,0x36876c,0,0,j*.45)
 }
 draw(0,-5,8.99,door+7,19.46,9.18,14,0xd0986a)
 for(let i=-4;i<=4;i++)for(let j=0;j<2;j++)draw(6,-5+i*2.05,7.31+j*3.74,door-.12,1.67,2.5,.12,0xbde5ec)
 draw(0,-5,4.48,door-1.22,19.72,.43,2.96,blue)
 draw(6,-5,4.31,door-2.73,19.7,.08,.094,gold)
 sign({x:0,y:5.7,z:door-1.47,yaw:0},'办公区  ·  正门',7.89,blue)
}
export function wheelScene(batch,sign,t,now){
 const {draw,local,brace=draw}=batch
 // Twin A-frames carry the hub outboard of all three passenger tracks.

 draw(0,0,-4.46,22.5,52.9,8.4,62.9,0x547888)
 for(const x of [-9,-5.65]){
  const top={x,y:hubY,z:hubZ}
  for(const s of [-1,1]){
   const foot={x,y:0,z:hubZ+s*11.8}
   draw(1,x,.71,foot.z,2.59,1.51,3.1,ink)
   beam(brace,foot,top,.88,blue)
   beam(brace,{...foot,x:x+.46},{...top,x:x+.46},.125,ivory)
   for(let j=1;j<6;j++){
    const a=j/6
    draw(7,x+.54,hubY*a,hubZ+s*11.8*(1-a),.25,.25,.25,gold)
   }
  }
  brace(0,x,5.51,hubZ,.46,.59,17,ink)
  brace(0,x,12.04,hubZ,.39,.45,9.35,ivory)
 }
 for(const s of [-1,1])for(let j=0;j<5;j++){
  const y=j*3.64
  beam(brace,{x:j%2?-9:-5.65,y,z:hubZ+s*11.8*(1-y/hubY)},{x:j%2?-5.65:-9,y:y+3.64,z:hubZ+s*11.8*(1-(y+3.64)/hubY)},.19,gold)
 }
 draw(3,-7.18,hubY,hubZ,2.45,7.6,2.45,ink,0,0,PI/2)
 draw(3,-3.22,hubY,hubZ,4.13,.72,4.13,blue,0,0,PI/2)
 draw(3,-2.82,hubY,hubZ,3.44,.23,3.44,gold,0,0,PI/2)
 draw(2,-2.64,hubY,hubZ,.59,2.35,2.35,rose)
 const tau=PI*2
 for(let i=0;i<16;i++){
  const a=tau*i/16+now*tau/19
  for(const x of [-10.7,-3.97]){
   beam(brace,point(x,a,1.2),point(x,a),.21,i%2?ivory:gold)
   beam(brace,point(x,a,6.2),point(x,a+PI/8,6.2),.16,blue)
   beam(brace,point(x,a,10.3),point(x,a+PI/8),.11,rose)
   beam(brace,point(x,a),point(x,a+PI/8),.34,blue)
  }
  const q=point(-4.38,a)
  draw(3,q.x,q.y,q.z,.51,1.26,.51,ink,0,0,PI/2)
  draw(7,-3.68,q.y,q.z,.37,.37,.37,i%2?gold:mint)
  if(i%2===0){
   // Sightseeing cars run on the far hoop, clear of the boarding rail
   // and the jump from the near hoop to the two landing paths.
   const v=local(point(-10.7,a))
   v(3,0,0,0,.44,1.03,.44,ink,0,0,PI/2)
   v(3,0,-.77,0,.1,1.61,.1,ink)
   v(1,0,-1.57,0,1.28,.22,1.48,i%4?red:gold)
   for(const s of [-1,1])v(3,0,-2.16,s*.56,.069,1.15,.069,ivory)
   v(1,0,-2.9,0,1.23,.78,1.38,i%4?blue:rose)
   v(6,.615,-2.72,0,.024,.08,1.19,ivory)
  }
 }
 for(let j=0;j<80;j++){
  const a=tau*j/80,b=tau*(j+1)/80
  for(const k of [-1,0,1])beam(brace,rail(k,a),rail(k,b),.095,k?blue:gold)
  const q=rail(1,a)
  if(j%5===0)brace(0,-.79,q.y,q.z,6.6,.14,.15,ink)
  draw(7,-4.15,q.y,q.z,.18,.18,.18,(j+Math.floor(now*6))%4?ivory:rose)
 }
 // Marquee, ticket punches and a continuous walk from the arcade.
 {
  draw(0,0,8.4,-28,78,.16,54,0x493967)
  for(let i=0;i<11;i++)draw(0,0,8.5,-1.14-2.26*i,78,.06,.077,i?0x64537b:mint)
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const x=s*(8+j*3.7)
   draw(1,x,8.92,-7.2,3.14,.89,3.14,ink)
   draw(3,x,9.38,-7.2,2.72,.22,2.72,blue)
   for(let k=-2;k<=2;k++)draw(0,x,9.51,-7.2+k*.39,2.38,.04,.09,ivory)
  }
  for(const s of [-1,1]){
   draw(0,s*13,4,-.72,15,8.5,1.32,0x482960)
   for(let i=0;i<8;i++)draw(7,s*5.62,.56+i*.58,-1.44,.29,.29,.29,i%2?mint:gold)
   draw(6,s*5.46,2.42,-.87,.16,4.9,.13,rose)
  }
  draw(1,0,6.62,-.69,11.66,3.69,1.41,ink)
  sign({x:0,y:5.94,z:-1.46,yaw:0},'摩天轮 · 办公区专线',8.8,blue)
 }
 for(let i=0;i<34;i++)draw(0,0,-.08,i*.54,9,.16,.529,i%2?0xc58959:0xd59a61)
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const z=2+i*2.46
   draw(3,s*3.62,.47,z,.094,.94,.094,blue)
   draw(0,s*3.62,.94,z,.12,.11,2.48,gold)
  }
  for(let i=0;i<7;i++){
   const z=i*6.2+2,x=s*14
   draw(1,x,1.22,z,4.13,2.44,4.5,ivory)
   draw(0,x-s*2.1,1.35,z,.21,1.28,3.4,ink)
   for(let j=-3;j<=3;j++)draw(1,x,2.57,z+j*.68,4.91,.57,.71,j%2?ivory:i%2?blue:rose)
   draw(3,s*18.7,1.5,z,.6,3,.6,wood)
   draw(2,s*18.7,3.93,z,4.97,5.1,4.1,i%2?0x73ac6c:0x26957a)
  }
 }
 // Red ticket conveyor with perforations and a separate striped awning.
 for(const s of [-1,1]){
  const x=2.28*s
  if(s<0){
   draw(1,x,.115,32.71,4.06,.39,2.58,red)
   draw(0,x,.13,35.5,4.06,.047,3.04,red,0,atan2(.31,3))
   for(let j=0;j<10;j++){
    const z=31.61+((j*.52+now*2.8)%5.2)
    draw(6,x,.333-.31*smooth((z-34)/3),z,3.75,.026,.082,j%2?gold:ivory)
   }
  }else{
   for(let j=-4;j<=4;j++){
    draw(0,x+j*.447,2.42,33.18,.454,.19,3.64,j%2?ivory:blue)
    draw(0,x+j*.447,1.213,36.25,.454,.086,hypot(2.5,2.52),j%2?ivory:blue,0,atan2(2.52,2.5))
    draw(2,x+j*.447,2.32,31.39,.46,.47,.16,j%2?ivory:blue)
   }
   for(const post of [.64,4.07])for(const z of [31.57,34.92])draw(3,post,1.19,z,.104,2.39,.104,ink)
  }
 }
 forecourt(draw,sign)
 // Hide the open back of the offices from the birds-eye view.
 draw(0,-5,13.72,door+21,70,.33,42,ink)
}
export function cabin(batch,m,color,now){
 const p=gondola(m),pin=rail(m.side,phase(m.t)),f=batch.local(p)
 const {draw}=batch
 draw(3,pin.x,pin.y,pin.z,.4,.49,.4,ink,0,0,PI/2)
 draw(3,pin.x+.27,pin.y,pin.z,.21,.072,.21,gold,0,0,PI/2)
 for(const s of [-1,1]){
  beam(draw,pin,{x:p.x+s*.74,y:p.y+1.76,z:p.z},.087,blue)
  f(3,s*.74,.82,0,.088,1.91,.088,ink)
  f(1,s*.74,.22,0,.136,.64,1.53,color)
  f(1,s*.74,.62,0,.084,.11,1.47,gold)
 }
 f(1,0,-.17,0,1.65,.34,1.7,color)
 f(1,0,-.04,0,1.46,.079,1.48,ink)
 f(6,0,-.123,-.86,1.41,.072,.03,ivory)
 f(1,0,.37*(1-smooth((m.t-15.65)/.45)),.76,1.53,.14,.11,gold)
 if(!m.bird&&m.t<release){
  // Ticket dispensers sweep a strip across the cabin on each action.
  for(const [at,dir] of [[3,1],[7,0],[11,-1],[16,0]]){
   const u=m.t-at
   if(abs(u)>.82)continue
   const y=at===7?.76:at===16?.21:.59
   const x=dir*.49-(m.lane||0)*.46
   const z=-u*1.01
   f(1,x,y,z,dir?.46:1.45,.18,.16,rose)
   for(let j=-1;j<=1;j++)f(6,x+j*(dir?.133:.43),y+.006,z-.086,.073,.073,.023,ivory)
  }
 }
}
export function wheelCamera(cam,look,p,m,dual){
 const {t}=m
 const orbit=smooth((t-1.32)/3.44)*smooth((16.41-t)/3.89)
 const land=smooth((t-16.1)/.83)*smooth((18.82-t)/1.28)
 const open=smooth(t/1.41)*smooth((19-t)/1.29)
 const heading=p.yaw*(1-open)
 const back=3.68+.61*(1-smooth(t))+open*1.94
 const high=smooth((p.y-8)/19)
 const side=orbit*(dual?6.7:7.7)
 cam.position.set(p.x+side-back*sin(heading),p.y+2.03+.42*(1-smooth(t))+.92*open+orbit*(1.31+high*1.47)+land*1.07,p.z-back*cos(heading)+3.05*orbit*smooth((7.8-t)/2.4))
 // At the foot of the wheel the middle carriage can swing directly
 // between either viewport and its own passenger. Keep this protection
 // local to the swinging camera, outside the player's handrail.
 const swing=smooth((t-1.46)/.78)*smooth((5.38-t)/1.1)
 const eye=cam.position
 cam.near+=swing*(hypot(eye.x-p.x,eye.y-p.y-.55,eye.z-p.z)-1.4)
 // After take-off the empty car returns under its own suspension.
 // Pass the near plane through its hanger before it crosses the lens.
 const leaving=smooth((t-release)/.27)*smooth((17.81-t)/.5)
 cam.position.z+=1.48*leaving
 cam.near=Math.min(cam.near+2.87*leaving,.74*eye.y)
 look.set(p.x+1.8*sin(heading)-.8*orbit,p.y+.37+.31*open-.59*high,p.z+1.8*cos(heading)-1.2*orbit)
 return (dual?61:53)+(dual?2:8)*(1-smooth(t))+10*open+1.4*orbit
}
