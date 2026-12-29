import {padHint} from './attractions.mjs'
import {hallHint} from './midway-games.mjs'
import {tableHint} from './tabletop.mjs'
import {boarding as wheelBoard,release as wheelExit} from './wheel.mjs'
import {launch as eject} from './drop.mjs'
import {channelAim} from './channel.mjs'
import {deck,shore,swimmerPose} from './pool.mjs'
import {bucketHint,groveSection} from './bucket.mjs'
import {profile,seaReach} from './ocean.mjs'
import * as T from 'three'
import {names,titles,rides,distance} from './tracks.mjs'
import {label} from './controls'
import {wrap,clamp} from './sim.mjs'
const {sin,cos,PI,abs}=Math
export function locationName(r){
 if(!r.transit&&r.course?.id===4&&r.nav.i===10)
  return groveSection(r)
 return r.transit?titles[r.transit.id-1]:r.course?r.course.zones[r.nav.i].name:r.ride?'双环过山车':r.zone==='office'?names[0]:names[1]
}
export function overview(c,g){
 const r=g.runners[0],t=r.course
 c.clearRect(0,0,400,250);c.save()
 const head='第 '+g.visited.length+' / 8 站'
 if(!t||g.runners.some(b=>b.course!==t)){
  c.textAlign='center';c.textBaseline='middle';c.font='800 30px system-ui'
  for(const [i,b] of g.runners.entries()){
   const y=g.dual?50+i*114:98
   c.fillStyle=i?'#ffbe76':'#63f0d7';c.fillText((i+1)+'P　'+locationName(b),200,y)
   const u=b.transit?b.transit.t/rides[b.transit.id].sec:b.course?b.nav.d/b.course.finish:.9
   c.fillRect(33,y+34,334*u,9)
  }
  c.restore();return head
 }
 const map=p=>[200-(p.x-r.p.x)*4,128-(p.z-r.p.z)*4]
 c.lineCap=c.lineJoin='round'
 for(const q of t.zones)if(abs(q.i-r.nav.i)<=1)for(const a of q.paths){
  const reveal=!q.wet&&!(t.id===8&&q.i===18)
  c.strokeStyle=!reveal?'#95c8cc':q.pick===a.k?'#fddd77':'#719ca5';c.lineWidth=reveal&&q.pick===a.k?9:6;c.beginPath()
  for(const p of a.seg)c.lineTo(...map(p))
  c.stroke()
 }
 if(t.id===3)for(const cut of t.cuts||[]){
  if(cut.i!==r.nav.i)continue
  for(const {o} of cut.row){
   const [x,y]=map(o)
   c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fillStyle='#ffd35c';c.fill()
   c.lineWidth=2;c.strokeStyle='#923027';c.stroke()
  }
 }
 for(const [j,b] of [g,...g.runners].entries()){
  if(!j&&(g.hop||g.track!==t||t.id===8&&g.b.i===18))continue
  const p=j?b.p:b.b,[x,z]=map(p)
  c.fillStyle=['#ff5937','#42ffdb','#ffad55'][j];c.beginPath();c.arc(clamp(x,10,390),clamp(z,10,240),11,0,PI*2);c.fill()
 }
 c.restore();return head+' · '+Math.ceil(t.finish-r.nav.d)+' m'
}
export function display(g,r,v,i,w,count,info){
 const el=k=>v.root.querySelector('.'+k),key=n=>label(i,n),m=r.transit,t=r.course,p=r.p
 el('status').querySelector('b').textContent=(i+1)+'P · '+info.name
 el('status').querySelector('small').textContent=locationName(r)
 const edgeSpeed=r.flight?null:t?.zones[r.nav.i].wet?r.bankSpeed:t?r.aisleSpeed:null
 el('speed').textContent=Math.round((edgeSpeed??abs(r.speed))*3.6)+' km/h'
 let msg='',target
 const ptr=el('pointer'),other=g.runners[1-i],rival=el('rival')
 ptr.hidden=rival.hidden=true
 if(m){
  const def=rides[m.id],e=def.events[m.index]
  el('gap').textContent='前往 '+names[m.id%8]
  if(e&&e[0]-m.t<2.1)msg=({左:key(2)+' 切左侧',右:key(3)+' 切右侧',钻:key(6)+' 俯身',跳:key(5)+' 跳跃',压:'按住 '+key(6)+' 蓄力',选:'向左或向右选出口',反:'切向另一侧'})[e[1]]
  else msg=m.index?'':'左右换位 · '+key(5)+' 跳跃'
  if(m.id===2&&e&&e[0]-m.t<2.1)msg=({跳:key(5)+' 跳过糖霜',钻:key(6)+' 俯身钻过威化门',左:key(2)+' 切左避开果酱塔',右:key(3)+' 切右避开果酱塔'})[e[1]]
  if(m.id===8){
   if(m.t>=wheelBoard&&m.t<wheelExit)el('gap').textContent='离地 '+p.y.toFixed(1)+' m'
   if(e?.[1]==='跳'&&e[0]-m.t<2.1)msg=key(5)+' 跳上雨棚'
  }
  if(m.id===7){
   if(m.t<eject)el('gap').textContent='离地 '+p.y.toFixed(1)+' m'
   if(e?.[1]==='选'&&e[0]-m.t<2.1)msg=m.hits[0]&&m.hits[1]?key(2)+' 左侧高台 · '+key(3)+' 右侧软垫':'准备落在右侧软垫'
  }
 }else{
  const q=t.zones[r.nav.i],a=q.paths[r.nav.k].pins.find(p=>!p.removed&&p.m>r.nav.m)
  const same=g.track===t&&!g.hop
  const wet=q.wet
  el('gap').textContent=(wet?'深度 '+r.depth.toFixed(1)+' m · ':'')+(same?'距撒旦 '+(wet?Math.hypot(r.distance,p.y-g.b.y):r.distance).toFixed(1)+' m':'追向出口')
  target=same&&abs(g.b.i-r.nav.i)<2&&r.distance<12?g.b:t.locate(Math.min(r.nav.d+7,t.finish))
  const current=q.paths[r.nav.k]
  if(wet&&(!same||r.distance>12||g.b.k!==r.nav.k))target=current.point(Math.min(r.nav.m+7,current.len))
  else if(q.pick!==r.nav.k&&r.nav.m>11&&r.nav.m+7<current.len)target=current.point(r.nav.m+7)
  if(a&&a.m-r.nav.m<10){
   const k=({跳:5,钻:6,漂:4,压:6,刹:1,潜:6,浮:5,冲:4,左:2,右:3})[a.op]
   msg=a.op==='认'?'跟三趾印，别跟轮印':a.action+'  '+(k==null?'':key(k))
  }
  if(wet){
   const close=same&&g.b.i===r.nav.i&&g.b.k===r.nav.k&&r.distance<14
   const depth=close?6-g.b.y:profile(r.nav.i,r.nav.k,(r.nav.m+6)/current.len)
   const u=depth-r.depth
   const action=u>0?key(6)+' 下潜':key(5)+' 上浮'
   msg=abs(u)>.85?action+'到 '+depth.toFixed(1)+' m · '+(close?'追上撒旦':'穿过水道'):r.aligned>.1?'保持对准 · 贴近抓捕':key(6)+' 潜  '+key(5)+' 浮  '+key(4)+' 冲'
   if(close&&abs(u)<.68&&r.distance<2.85){
    const reach=seaReach(r)
    if(r.tailTime>.15)msg='跟住尾流 · 稳住方向'
    else if(reach<2.85&&Math.hypot(r.distance,u)>=reach)msg='扑空恢复中 · 贴近到 '+(Math.floor(reach*10)/10).toFixed(1)+' m'
   }
   if(close&&g.taunt&&abs(u)<.8)msg='撒旦在等你，快追！'
  }
  const pool=shore(t,r.nav)
  if(pool&&pool.d>-11&&pool.d<10){
   const pose=swimmerPose(t,r,g.time,0)
   if(wet&&pose.blend<1)el('gap').textContent='深度 '+Math.max(0,-.22-pose.y).toFixed(1)+' m'
   if(pool.b.enter&&!wet)msg=key(5)+' 跃入水池'
   else if(pool.b.enter&&pose.air)msg='入水 · '+key(6)+' 下潜'
   else if(!pool.b.enter&&wet)msg='出水口 · '+key(5)+' 上浮'
   else if(!pool.b.enter&&pool.d>-5)msg='上岸 · 继续追！'
  }
  if(t.id===8)msg=hallHint(r,msg,key)
  if(t.id===4){
   // The exit remains steerable. Do not point to the bird's fork until
   // the player chooses a route, nor report a branch before the split.
   if(q.i===9&&a?.op==='漂'&&a.m-r.nav.m<10)msg='漂过桥弯  '+key(4)
   msg=bucketHint(r,msg)
  }
  if(t.id===7&&q.i===5&&!r.ramp)msg='对准裂口撞墙 · 侧路压踏板'
  if(wet&&(r.bump||r.bankHelp)){
   target=channelAim(t,r.nav)
   const dir=wrap(Math.atan2(target.x-p.x,target.z-p.z)-r.heading)
   msg=r.bankHelp?'正在顺水道转弯 · 可手动转向':'贴近水道边缘 · 按住 '+key(0)+' 回正'
   if(r.keys.has('KeyA')||r.keys.has('KeyD'))msg=abs(dir)<.28?'沿水道前进':dir>0?key(2)+' 向左转':key(3)+' 向右转'
  }else if(!wet&&(r.aisleHelp||r.bump)){
   if(r.aisleHelp)msg='正在绕开障碍 · 可手动转向'
   else if(r.aisleSpeed!=null)msg='沿过道转向，按 '+key(1)+' 可倒车'
  }else if(r.bump)msg='沿边转向，按 '+key(1)+' 可倒车'
  if(same&&r.taunt&&!msg)msg='撒旦在等你，快追！'
  if(!msg&&r.drift>.35)msg='松开漂移键加速'
  if(!msg&&q.i===19)msg=g.finalStation?'最后一站 · 贴近撒旦！':'前往 '+titles[t.id-1]
  if(!msg&&r.time-r.arrival<2)msg='按住 '+key(0)+' 前进 · 跟紧撒旦'
  if(t.id===3){
   const tip=tableHint(r,key(5))
   if(tip)msg=tip
   if(r.shortcut)target=r.shortcut.b
   else if(r.nav.aisle&&(!same||r.distance>12))target=current.point(r.nav.m+6)
  }
  const offer=padHint(r,key)
  if(offer&&!wet&&!r.flight)msg=offer
  const ang=wrap(Math.atan2(target.x-p.x,target.z-p.z)-v.heading)
  ptr.hidden=abs(ang)<.64||t.id===8&&q.i===18||t.id===4&&q.i===10&&r.nav.m<13
  ptr.style.left=(.5-.39*sin(ang))*w+'px';ptr.style.top=(.5-.31*cos(ang))*innerHeight+'px'
  ptr.style.transform='translate(-50%,-50%) rotate('+(-ang)+'rad)'
  if(other?.course===t&&abs(r.nav.i-other.nav.i)<=1){
   const y=t.id===6?swimmerPose(t,other,g.time,wet?deck:0).y:other.p.y
   const point=new T.Vector3(other.p.x,y+1.24,other.p.z).project(v.cam)
   rival.hidden=point.z>1||abs(point.x)>.95||abs(point.y)>.88
   rival.textContent=(2-i)+'P';rival.style.left=(.5+.5*point.x)*w+'px';rival.style.top=(.5-.5*point.y)*innerHeight+'px'
  }
 }
 if(r.notice?.end>g.time)msg=r.notice.text
 // Keep the action key visible when the bird stops near an obstacle.
 if(!m&&g.track===t&&!g.hop&&r.taunt&&!msg.includes('撒旦在等你')){
  el('status').querySelector('small').textContent='撒旦在等你'
 }
 el('cue').hidden=count>0||!msg;el('cue').textContent=msg
}
