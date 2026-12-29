// The jump plate and the fork are 41–59 m apart. Store each racer's charge,
// then pay it out once the two paths no longer share a turning area.
export const capacity=4
export function collect(r,amount){
 r.weight=Math.min(capacity,(r.weight||0)+amount)
}
export function launch(r,jump){
 r.spring=!!jump&&r.weight===capacity
 if(r.spring){
  r.vy=10
  r.grounded=false
  return '满斗弹射！岔口再加速'
 }
 return r.weight===capacity?'错过起跳 · 自由选路':'水量不足 · 未弹射'
}
export function forkReward(r){
 const n=r.nav
 if(n.i!==10||n.m<13||r.parkExit||r.flight||r.time<r.recoverUntil)return
 const path=n.k,duration=r.spring?(path===0?1.5:.85):0
 r.parkExit={path,duration,at:r.time}
 if(duration)r.boost=Math.max(r.boost,duration)
 r.spring=false
}
// Nearest-path projection may alternate inside the shared final turn.
// Both HUD fields must agree even for a racer who never charged the bucket.
export function groveSection(r){
 const n=r.nav
 if(n.m<13)return '林间岔口'
 const lane=r.course?.zones[10].paths[n.k]
 if(lane&&lane.len-n.m<=13)return '林间合流'
 return n.k?'树洞小径':'林冠栈桥'
}
export function bucketHint(r,msg){
 const n=r.nav
 if(n.i===8||n.i===9){
  const amount='水斗 '+(r.weight||0)+' / '+capacity
  if(!msg&&r.spring!==undefined)msg=r.spring?'左上林冠加速更久 · 右走树洞':'左上林冠 · 右走树洞'
  return msg?amount+' · '+msg:amount
 }
 if(n.i!==10)return msg
 if(n.m<13)return r.spring?'满斗 · 左上林冠加速更久 · 右走树洞':'左上林冠 · 右走树洞'
 const section=groveSection(r)
 if(section==='林间合流')return msg||'两路合流 · 前往露天乐台'
 const branch=section.slice(0,2)
 const paid=r.parkExit
 const bonus=paid?.duration&&paid.path===n.k&&r.time<paid.at+paid.duration&&r.boost>0?'加速':''
 return msg?branch+bonus+' · '+msg:branch+bonus
}
