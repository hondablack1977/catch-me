import {song,pitches,trick} from './performance.mjs'
let ctx,out,on=true,lastGame,prev
export function enable(){
 if(!on||!window.AudioContext)return
 if(!ctx){
  ctx=new AudioContext();out=ctx.createGain();out.gain.value=.28;out.connect(ctx.destination)
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
export function toggle(){
 on=!on
 if(on)enable()
 if(out)out.gain.setTargetAtTime(on?.28:0,ctx.currentTime,.02)
 return on
}
function tone(freq,end,dur,amp,type='sine',delay=0){
 if(!on||!out)return
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+dur)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.02)
}
function chirp(f,len,vol){
 tone(.82*f,f*1.23,len,vol,'triangle')
 tone(1.7*f,1.95*f,len*.74,vol*.25)
 tone(f*.97,f,len*.84,vol*.62,'sine',.032)
}
export function click(){tone(450,690,.13,.38,'sine')}
export function feedback(g){
 const now={mishap:g.crowd.count,t:g.showTime,impact:g.impacts,jam:Math.floor(g.stuck*3),taunt:!!g.taunt,dash:!!g.dash,flight:!!g.flight,result:g.flight?.result,drift:g.boost>0,jump:g.vy>5,step:Math.floor(g.travel/.89)}
 if(g!==lastGame){prev=now;lastGame=g;return}
 if(now.mishap!==prev.mishap){
  const role=g.crowd.last.profile.role
  if(role==='manager'){tone(350,1270,.48,.37);tone(1290,232,.61,.29,'sine',.54)}
  if(role==='work')for(let i=0;i<5;i++)tone(970-i*115,120,.13,.09,'sawtooth',.1*i)
  if(role==='coffee')for(let i=0;i<7;i++)tone(307+i*63,750+i*80,.105,.22,'sine',i*.066)
  if(role==='files')for(let i=0;i<9;i++)tone(223+i%3*70,64,.157,.136,'triangle',i*.082)
  if(role==='call'){tone(660,660,.166,.28);tone(880,880,.25,.25,'sine',.161)}
  if(role==='chat'){tone(550,964,.26,.29);tone(366,705,.26,.24,'triangle',.14)}
 }
 if(now.impact!==prev.impact){
  tone(252,49,.25,.72,'triangle');tone(140,55,.17,.58);tone(654,347,.17,.18,'sine',.06)
 }else if(now.jam>1&&now.jam!==prev.jam)tone(300,95,.11,.21,'triangle')
 else if(now.step!==prev.step&&g.grounded&&!g.flight)tone(104+now.step%2*15,44,.056,.1,'triangle')
 if(now.taunt&&!prev.taunt){chirp(510,.21,.46);tone(703,980,.28,.33,'triangle',.16)}
 if(now.dash&&!prev.dash)tone(320,960,.29,.24,'triangle')
 if(now.drift&&!prev.drift)tone(145,520,.42,.23,'triangle')
 if(now.jump&&!prev.jump)tone(300,674,.2,.23)
 if(now.flight&&!prev.flight)tone(385,95,.48,.47)
 if(now.result&&!prev.result){
  if(now.result==='hit'){
   tone(344,1246,.117,.39,'triangle',.145)
   tone(1246,274,.245,.36,'triangle',.252)
   tone(915,422,.114,.24,'triangle',.52)
   ;[523,659,784,1047].forEach((n,i)=>tone(n,n,.46,.36,'triangle',.32+i*.092))
  }
  else tone(354,107,.42,.38,'triangle')
 }
 if(!g.flight&&!g.taunt){
  const a=trick(now.t),old=trick(prev.t)
  const crossed=k=>(a.id!==old.id||old.t<k)&&a.t>=k
  if(a.id==='sing')song.forEach((n,i)=>{if(crossed(n))chirp(pitches[i],i===5?.37:.2,.39)})
  if(a.id==='pat')for(const n of [.39,.76,1.12])if(crossed(n))tone(350,110,.125,.48,'triangle')
  if(a.id==='flick'&&crossed(.19))tone(404,945,.17,.19)
 }
 prev=now
}
