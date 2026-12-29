import {wheelScene} from './midway'
import {stuntTower} from './stunt'
import {boat,locks} from './rapids'
import {flume,terminals} from './washway'
import {springScene} from './springfield'
import {zipScene} from './zipway'
import {confection,banquetGate} from './patisserie'
import {attractionCue} from './fixtures'
import {rides,ridePos,titles} from './tracks.mjs'
const {sin,cos,PI,abs,hypot}=Math
const gold=0xffc549,ivory=0xfff1d8,red=0xee5248,ink=0x263456,aqua=0x28b9b2
export const team=[0x84bb47,0xe74668,0x5a3065]
export function seat(f,id,k,t){
 const col=team[k]
 if(id===2){
  f(3,0,-.38,0,1.75,.13,1.75,ivory);f(3,0,-.03,0,1.39,.78,1.39,col)
  f(4,0,.38,0,1.52,1.52,1.52,gold,0,PI/2)
  f(4,.81,0,0,.87,.74,1.6,col)
  for(let j=0;j<12;j++)f(2,sin(j*PI/6)*.68,.03,cos(j*PI/6)*.68,.17,.17,.17,ivory)
 }else if(id===3){
  f(3,0,1.87,0,.058,2.63,.058,ink);f(4,0,3.14,0,.49,.49,.51,gold,PI/2)
  f(1,0,.04,0,1.24,.27,1.35,col);f(4,0,.47,0,1.29,1.29,1.29,gold,0,PI/2)
 }else if(id===4){
  f(3,0,-.04,0,1.53,.24,1.53,col);f(4,0,.06,0,1.64,1.64,1.64,ivory,0,PI/2)
 }else if(id===6){
  boat(f,col)
 }else if(id===5){
  f(1,0,-.01,0,1.57,.62,2.05,col);f(1,0,.32,0,1.45,.14,1.98,ivory)
  for(const x of [-1,1])f(1,x*.69,.45,0,.18,.26,2.04,gold)
  for(let j=0;j<8;j++)f(2,sin(j*6.4+t*3)*.68,.41+.21*sin(j+t*7),-1+.26*j,.31,.36,.31,ivory)
 }else{
  f(1,0,.04,0,1.68,.41,1.53,col)
  for(const s of [-1,1])f(1,s*.78,.94,0,.1,1.98,.14,gold)
  f(1,0,1.99,0,1.78,.15,1.58,col)
  f(1,0,.46,.61,1.55,.22,.16,ivory)
 }
}
export function attraction(batch,sign,r,g){
 const {draw,local}=batch,{id,t}=r.transit
 if(id===2)banquetGate(batch,sign)
 if(id===2)for(let j=0;j<3;j++){
  const x=0,z=j*21+10.5
  draw(3,x,-.77,z,27,1.24,27,j%2?0xea637f:aqua)
  for(let i=0;i<18;i++){
   const a=i*PI/9+g.time*(j===1?-.32:.32)
   const lamp=z+13*cos(a)
   if(lamp>j*21+3.8&&lamp<j*21+17.2)draw(3,x+13*sin(a),-.119,lamp,.51,.054,.51,ivory)
  }
  draw(3,x,1,z,1,3,1,gold);draw(5,x,3,z,6,2.1,6,ivory)
  for(let k=0;k<6;k++){
   const a=g.time*.62+k*PI/3
   seat(local({x:x+sin(a)*3.95,y:.295,z:z+cos(a)*3.95,yaw:a}),2,k%3,g.time)
   draw(7,x+sin(a)*2.3,2.47,z+cos(a)*2.3,.46,.46,.46,gold)
  }
 }
 if(id===3)zipScene(batch,sign,r.transit)
 if(id===8){wheelScene(batch,sign,t,g.time);cityBelow(batch);return}
 if(id===7){stuntTower(batch,sign,t,g.time);cityBelow(batch);return}
 if(id===5||id===6)flume(batch,sign,id,t,g.time)
 if(id===6)locks(batch,sign,t,g.time)
 if(id===5)terminals(batch,sign,t,g.time)
 if(id===4)springScene(batch,sign,r.transit)
 for(const [i,[at,op]] of rides[id].events.entries()){
  if(at<t-.28||at>t+4)continue
  const p=ridePos(id,at),f=local(p,id===5||id===6?0:p.yaw)
  if(id===2){
   if(t>at+.095)continue
   confection(f,op,g.time,g.hop?.id===2?g.hop.t-at:2)
  }else if(id!==4||at>t-.04)attractionCue(f,id,op,g.time)
 }
 cityBelow(batch)
}
export function cityBelow({draw}){
 for(let j=-8;j<=24;j++)for(const x of [-1,1]){
  const h=3+abs(sin(j*5+x))*19,z=j*10
  draw(0,27*x,h/2-8,z,8,h,8,j%2?0x7385ae:0x6aa9be)
  for(let l=0;l<4;l++)draw(6,22.95*x,h-10-l*2.3,z,.05,.8,5,ivory)
 }
 for(let j=0;j<30;j++){
  const s=j%2?1:-1,z=j*7-15
  draw(3,s*16,-7,z,.53,5,.53,0x9c6242)
  draw(2,s*16,-4.9,z,5,4.3,4.8,j%3?0x48ae94:0x8fc355)
  draw(2,s*13,-6,z+1,3.5,4.2,3.4,0x4c9684)
 }
 draw(0,0,-9,65,240,1,450,0x63b6d5)
}
