// Collect contact candidates during movement. Resolve only once both swimmers
// have finished this tick, never against a partner still at the previous pose.
export function noteReef(r,g,i,objects){
 if(!g.dual)return
 const near=(o,d)=>Math.hypot(o.x-r.p.x,o.z-r.p.z)<d
 r.reefTick=g.time
 r.reefZone=i
 r.reefClose=objects.some(o=>near(o,3))
 r.jawClose=r.reefClose&&objects.some(o=>o.kind==='jaw'&&near(o,8))
}
export function resolveReef(g,cue){
 const [a,b]=g.runners
 if(!b||a.reefTick!==g.time||b.reefTick!==g.time||a.course!==b.course||
    a.flight||b.flight||a.reefZone!==b.reefZone||!(a.reefClose||b.reefClose))return
 const i=a.reefZone,p=a.p,q=b.p
 if(Math.abs(a.speed-b.speed)<=1.1||Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)>=.91)return
 for(const r of g.runners)if(g.time<=(r.untangle||0)||
   (r.snarl?.i===i&&Math.hypot(r.p.x-r.snarl.x,r.p.z-r.snarl.z)<=9))return
 // Exact depth ties use world position, independent of seat assignment.
 const deeper=(p.y-q.y||p.x-q.x||p.z-q.z||a.speed-b.speed)<0?a:b
 for(const r of g.runners){
  r.tangle=g.time+.65;r.untangle=g.time+3.5
  r.snarl={i,x:r.p.x,z:r.p.z}
  if(a.jawClose||b.jawClose){
   r.splitDir=r===deeper?1:-1;r.splitUntil=r.tangle
   cue(r,r===deeper?'推进器绞缠！向下脱开':'推进器绞缠！向上脱开',1)
  }else cue(r,'两台推进器绞在一起了！',1)
 }
}
export function missed(f){return f?.result==='miss'||f?.result==='timeout'}
export function keepOutcome(r){
 const f=r.flight
 r.catchOutcome=f?.result==='late'?(f.shot?'慢一步':'未出手'):f?.result==='hit'?'命中':missed(f)?'':'对手先抓到'
}
export function catchLine(r,won){
 const n=r.misses+Number(missed(r.flight))
 const label=won?'命中':r.catchOutcome||''
 return [label,n?'失手 '+n+' 次':''].filter(Boolean).join('，')||'未出手'
}
