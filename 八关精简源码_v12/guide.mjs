import {actions,local,section,zones,progress,line} from './mall-plan.mjs'
import {aimedAtWindow,gate,windowZ,forkTime,X,Z,names,stage,area,route,rail,finish,terminus} from './course.mjs'
export function tip(r,g,jump){
 if(r.zone==='office'){
  if(aimedAtWindow(r))return r.windowJump?'准备跃窗！':'对准出口窗户，按住前进跃窗上车'
  const bearing=Math.atan2(gate.x-r.p.x,windowZ-r.p.z)-r.heading
  const left=Math.sin(bearing)>0
  if(Math.cos(bearing)<-.1)return left?'按 A 左转回到出口窗前':'按 D 右转回到出口窗前'
  if(Math.abs(Math.sin(bearing))<.13)return '跟着窗口方向，按住前进'
  return left?'按 A 向左回正 · 对准出口窗':'按 D 向右回正 · 对准出口窗'
 }
 const q=r.ride
 if(!q){
  if(r.costume&&!r.costume.returned&&g.time-r.costume.at<1.52&&r.costume.type!=='shoe')return g.dual?'按 Shift 甩掉！可以甩给对手':'按 Shift 甩掉，加速！'
  if(r.notice?.end>g.time)return r.notice.text
  const a= Math.sin(r.heading),b=Math.cos(r.heading)
  let best=12,obstacle
  for(const o of actions){
   if(o.deck!==r.p.deck)continue
   const x=o.x-r.p.x,z=o.z-r.p.z,forward=x*a+z*b
   if(forward<0||Math.abs(x*b-z*a)>o.half+.38)continue
   if(forward-o.depth<best){best=forward-o.depth;obstacle=o}
  }
  if(obstacle&&best<8.6){
   if(obstacle.jump&&r.p.y<obstacle.y+.5)return obstacle.name+' · '+jump+' 跳'
   if(!obstacle.jump)return obstacle.name+' · 按住 C'
  }
  if(r.bump)return '转向绕开'
  if(r.taunt)return '撒旦在等你，快追！'
  if(r.cool>.65)return '扑空了，继续追！'
  if(r.low)return '俯身闪避'
  if(r.drift>.35)return '松开漂移键加速'
  if(r.boost)return '加速！'
  if(g.c>g.finish-20)return '最后冲刺！贴近撒旦'
  const i=section(r.p)-1
  const z=zones[i]
  if(z.id===9)return '内侧扶梯 · 外侧坡道'
  if(z.branch&&progress(r.p,g.path)-g.path.stops[i]<8)return z.name+' · 两路可走'
  return ''
 }
 if(r.notice?.end>g.time)return r.notice.text
 if(q.t<.9)return q.leap?'准备跃窗！':'按住前进，跃窗上车'
 if(q.t<1.56)return '跃窗上车！'
 if(q.t>15.98&&q.t<forkTime)return q.fly?'冲上捷径！':'按 '+jump+' 飞过天窗'
 const o=g.hazards.find(o=>!o.hit&&o.t>q.t&&o.t-q.t<1.65)
 if(o)return o.tip
 return ['第一大回环','第二大回环'].includes(names[stage(q.t)])?'回环中也能左右跳轨':'左右跳轨　'+jump+' 跳跃'
}
export function status(r){return r.ride?names[stage(r.ride.t)]:r.zone==='office'?'出口窗边':area(r.p)}
// A split-stage race has no common world projection. Keep both runners
// visible as labelled stages until the two views share a map again.
function stages(c,g){
 c.save()
 c.textBaseline='middle';c.textAlign='center';c.font='bold 33px system-ui'
 for(const [i,r] of g.runners.entries()){
  const y=62+126*i,col=i?'#ffb172':'#70edcd'
  c.fillStyle=col
  const label=r.zone==='office'?'前台出口':r.ride?'过山车':'商场'
  c.fillText((i+1)+'P   '+label,200,y-16)
  const step=r.zone==='office'?0:r.ride?1:2
  for(let j=0;j<3;j++){
   c.fillStyle=j<=step?col:'#53737b'
   c.fillRect(36+112*j,y+24,102,11)
  }
 }
 c.restore()
 return '分段追逐'
}
export function mini(c,g){
 c.clearRect(0,0,400,250)
 if(g.runners.some(r=>r.zone!==g.runners[0].zone))return stages(c,g)
 const railView=!g.runners.some(r=>r.zone==='mall')
 if(!railView){
  const decks=new Set(g.runners.map(r=>r.p.deck))
  if(decks.size>1){
   c.save();c.fillStyle='#fffcdf';c.textAlign='center';c.font='bold 33px system-ui'
   for(const [j,r] of g.runners.entries())c.fillText((j+1)+'P   '+r.p.deck+'F · '+zones[section(r.p)-1].name,200,74+j*120)
   c.restore();return '分层追逐'
  }
  const p=g.runners[0].p,floor=p.deck
  const center=progress(p,g.path)
  const to=q=>[200-(q.x-p.x)*5,142-(q.z-p.z)*5]
  c.lineCap='round';c.lineJoin='round'
  c.strokeStyle='#79aaa9';c.lineWidth=9;c.beginPath()
  for(let d=Math.max(0,center-61);d<Math.min(g.finish,center+72);d+=.5){
   const q=line(d,0,g.path)
   if(q.deck===floor)c.lineTo(...to(q))
  }
  c.stroke()
  for(const [i,q] of [g.b,...g.runners.map(r=>r.p)].entries()){
   if(q.deck!==floor)continue
   const [x,y]=to(q)
   c.fillStyle=['#ff5127','#5afbcc','#ffbf65'][i];c.beginPath();c.arc(Math.min(387,Math.max(13,x)),Math.min(237,Math.max(13,y)),10,0,2*Math.PI);c.fill()
  }
  return floor+'F · 剩 '+Math.ceil(g.finish-g.c)+' m'
 }
 const to=p=>railView?[13+(p.z-120)*2.3,170-p.y*4]:[112+(p.x-X)*1.32,231-(p.z-Z)*1.18]
 const points=railView?Array.from({length:450},(_,k)=>rail(terminus*k/449)):g.path
 c.lineCap='round';c.lineJoin='round'
 c.strokeStyle='#8ab5b8';c.lineWidth=railView?6:8;c.beginPath()
 for(const p of points)c.lineTo(...to(p))
 c.stroke()
 for(const [i,p] of [g.b,...g.runners.map(r=>r.p)].entries()){
  if(!i&&railView&&g.birdTime>=terminus)continue
  c.fillStyle=['#ff5127','#5afbcc','#ffbf65'][i];c.beginPath();c.arc(...to(p),9,0,Math.PI*2);c.fill()
 }
 return railView?'双环过山车':'购物中心 · 剩 '+Math.ceil(finish-g.c)+' m'
}
