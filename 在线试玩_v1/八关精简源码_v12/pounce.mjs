// Use the original sight radius as a shared unit for aim, travel and orb size.
export const targetRadius=.56, orbRadius=.34, lead=.34, duration=2.65
export const inside=x=>Math.abs(x)+orbRadius<=targetRadius+1e-10
export const unit=t=>Math.max(0,Math.min(1,t))
export const smooth=t=>{const x=unit(t);return x*x*(3-2*x)}
// Keep five passes in one round. Shape the velocity near the centre
// independently from the repeat period and the unchanged visual radii.
const period=1.08
const phase=age=>Math.max(0,age-lead)*Math.PI*2/period
const travel=3.55,halfAngle=Math.asin((targetRadius-orbRadius)/travel)
const standardMs=19.35
function crossingWarp(ms){
 const angle=ms*.001*Math.PI/period
 return (halfAngle-angle)/Math.sin(2*angle)
}
const standardWarp=crossingWarp(standardMs),tightWarp=crossingWarp(standardMs*.8)
function orbAt(age,warp){
 const a=phase(age)
 return -travel*Math.cos(warp?a-warp*Math.sin(2*a):a)
}
export class Pounce{
 constructor(p,b,station){
  this.warp=(station===3||station===5)?tightWarp:standardWarp
  this.from={...p}
  this.target={...b}
  this.yaw=Math.atan2(b.x-p.x,b.z-p.z)
  this.range=Math.hypot(b.x-p.x,b.z-p.z)
  this.age=this.elapsed=0
  this.result=null
 }
 get active(){return this.age>=lead&&!this.result}
 get offset(){return this.locked??orbAt(this.age,this.warp)}
 get approaching(){return Math.sin(2*phase(this.age))>=0}
 get left(){return unit(1-(this.age-lead)/duration)}
 get zoom(){return smooth(this.age/lead)*(this.result==='hit'?1:1-smooth((this.elapsed-.28)/.48))}
 strike(){
  if(this.active){
   this.locked=this.shown??this.offset
   this.result=inside(this.locked)?'hit':'miss'
  }
 }
 step(real){
  if(this.result)this.elapsed+=real
  else{
   this.age+=real
   if(this.age>=lead+duration)this.result='timeout'
  }
 }
}

// When a slow display skips the entire crossing, present one of the actual
// intervening 120 Hz samples. It must pass the same containment test. Never
// repeat an already displayed green frame, or invent hits after a long stall.
export function present(f){
 const clock=f.clock||f,age=clock.age,now=f.offset,previous=f.presented
 let shown=now
 if(f.active&&previous&&age-previous.age<=8/120+1e-9&&
    previous.shown*now<0&&!inside(previous.shown)&&!inside(now)){
  for(let k=1;age-k/120>previous.age+1e-8;k++){
   const sample=orbAt(age-k/120,clock.warp)
   if(inside(sample)&&Math.abs(sample)<Math.abs(shown))shown=sample
  }
 }
 if(previous?.age===age)return previous.shown
 f.presented={age,shown}
 return shown
}
