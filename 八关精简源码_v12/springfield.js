import {ridePos} from './tracks.mjs'
import {transform} from './zipway'
import {frame,threshold} from './zipline.mjs'
import {start,finish} from './spring.mjs'
const {PI,sin,cos,abs}=Math
const teal=0x19bca6,blue=0x246ab4,ink=0x152956,coral=0xec495d,amber=0xffb333,white=0xfff4de
const pads=[0,3,9,15,16.42]
function bed(batch,j){
 const t=pads[j],p=ridePos(4,t,0,j===4)
 const f=batch.local({...p,y:0,yaw:0})
 const radius=j===0?4.9:j===4?3.35:6.6
 const c=[teal,coral,teal,coral,amber][j]
 f(3,0,-.52,0,radius*2,.93,radius*2,c)
 f(3,0,-.06,0,radius*1.79,.13,radius*1.79,ink)
 f(4,0,.01,0,radius*1.98,radius*1.98,1.83,c,0,PI/2)
 f(4,0,.017,0,radius*1.39,radius*1.39,.39,white,0,PI/2)
 for(let k=0;k<32;k++){
  const a=k*PI/16,x=sin(a),z=cos(a)
  f(1,x*radius*.90,.066,z*radius*.90,.13,.034,.46,k%4?white:amber,a)
  if(k%4===0){
   f(3,x*radius*.84,-1.84,z*radius*.84,.45,3.18,.45,blue)
   for(let b=0;b<4;b++)f(4,x*radius*.84,-1.24-b*.53,z*radius*.84,.74,.74,1.1,amber,0,PI/2)
  }
 }
 for(const lane of [-1,0,1])f(4,lane*1.95,.023,0,1.73,1.73,.48,j===4?amber:teal,0,PI/2)
}
function garden(batch,sign,at){
 const {draw}=batch
 if(at<2.9){
  draw(0,0,-2.12,-10,46,4.19,28,0x79b450)
  draw(0,0,-.087,-9,8,.12,18,0xf2bc70)
  for(const s of [-1,1]){
   draw(3,s*5.28,2.46,-3,.36,4.92,.36,blue)
   for(let j=0;j<4;j++)draw(2,s*(5.14+j*.36),4+j*.64,-3,1.27,1.38,1.24,[coral,teal,amber,blue][j])
  }
  draw(1,0,4.95,-3,11.06,.34,.38,amber)
  sign({x:0,y:4.88,z:-3.25,yaw:0},'蹦床乐园  ·  综合运动馆',7.55,blue)
 }
 for(let j=0;j<pads.length;j++)if(at<pads[j]+2.9)bed(batch,j)
 draw(0,0,-4.71,58,52,2.4,156,0x7ab354)
 draw(0,0,-3.54,61,26,.14,122,0x30869d)
 for(const side of [-1,1]){
  for(let j=0;j<19;j++){
   const x=side*(13.8+sin(j)*.72),z=j*6.55+2
   draw(3,x,-1.79,z,.58,3.69,.58,0x8a4c36)
   draw(2,x,.38,z,4.35,4.23,4.56,j%3?0x4c974a:0x78b944)
   draw(2,x+side,1.57,z,3.3,3.5,3.54,0x74b546)
   draw(3,side*11.56,-1.35,z,.18,4.71,.18,ink)
   draw(5,side*11.56,.63,z+.84,1.05,1.65,.09,[coral,white,amber,teal][j%4],PI/2,0,-PI/2)
  }
 }
}
export function springGate(batch,sign,t,skyline){
 const view=transform(batch,sign,frame(start,threshold(t)))
 garden(view.batch,view.sign,0)
 skyline(view.batch)
}
export function springScene(batch,sign,m){
 garden(batch,sign,m.t)
 if(m.t<5)return
 const f=batch.local(finish)
 // Padded runway reaches back to the lower safety bed and into the hall.
 f(0,0,-1.84,-2,36,3.55,9,ink)
 f(0,0,-.17,-2,36,.26,8.95,blue)
 f(0,0,-.07,-2.05,11.8,.14,9.05,0x2494af)
 for(let j=-2;j<=2;j++)f(0,j*1.95,.009,-2,.064,.016,8.79,white)
 for(const s of [-1,1]){
  f(1,s*5.65,.41,-2.1,.52,.82,8.83,amber)
  f(0,s*12.2,3.97,.88,13.6,7.97,1.48,blue)
  f(0,s*12.2,4.12,.11,12.46,4.9,.11,0x8cdbed)
  for(let i=0;i<9;i++)f(0,s*(6.18+1.5*i),4.1,0,.11,5,.21,white)
  f(0,s*12.2,4.1,0,12.4,.14,.21,ink)
  f(1,s*5.31,3.98,.54,.64,7.96,1.91,coral)
  for(let j=0;j<3;j++)f(1,s*5.31,1+.73*j,-.44,.66,.24,.12,white)
  f(0,s*19.06,3.98,13,.29,8,26,blue)
 }
 f(0,0,8.13,13,38.6,.47,27.4,ink)
 f(1,0,6.93,.17,11.77,2.38,1.5,blue)
 f(6,0,5.82,-.56,11.44,.1,.23,amber)
 sign({...finish,y:6.93,z:finish.z-.66},'综 合 运 动 馆',8.83,ink)
 for(let j=-4;j<=4;j++)f(5,j*1.05,5.53,.37,.65,.72,.1,j%2?coral:amber,0,PI)
}
