// Runs once per fixed simulation tick, never once per viewport.
export function makeRivalry(officeClear) {
 const {hypot,abs,sin,cos,min,max}=Math
 const themes=[null,
  ['文件雨','跳过文件','纸飞机寄回去了！'],
  ['香水雾','低头躲香水','香水退货！'],
  ['飞盘','跳过餐盘','这盘菜还给你！'],
  ['喷泉','跳过水柱','水花原路奉还！'],
  ['篮球','跳过弹地球','盖帽反击！'],
  ['气泡','上下躲气泡','反冲气泡！'],
  ['胶片','低头躲胶片','倒带重放！'],
  ['弹珠','跳过弹珠','弹珠翻倍！']]
 const rewards=['最佳损友','反弹大师','自作自受','人形保龄球','同归于尽','借风超车','踩背高手','马路杀手']
 const wet=r=>!!r.course?.zones[r.nav.i].wet
 const station=r=>r.course?.id??(r.zone==='mall'?2:1)
 const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
 const safe=(r,t)=>r.safeUntil>t||r.buddy.until>t
 const open=(g,a,b)=>g.mode==='run'&&!g.round&&!g.winners.length&&!a.flight&&!b.flight&&!g.lock&&
  !a.transit&&!b.transit&&!a.ride&&!b.ride&&!a.absent&&!b.absent&&
  a.zone===b.zone&&a.course===b.course&&a.p.deck===b.p.deck&&wet(a)===wet(b)&&
  (!a.course||abs(a.nav.i-b.nav.i)<=1)&&station(a)===g.station
 function clear(r,p,q){
  return r.lineClear?r.lineClear(p,q):officeClear(p,q,r.crowd.layout)
 }
 function tag(r,text,seconds=.94){
  r.buddy.label=text;r.buddy.end=r.time+seconds
 }
 function state(r){
  return r.buddy??={score:rewards.map(()=>0),until:0,held:false,pressed:-5,charge:0,draft:0,
   ready:0,wind:0,next:0,prevY:r.p.y,prevVy:0,toss:-1,end:0}
 }
 function puff(r,kind){
  r.buddy.spark={kind,at:r.time,stage:station(r),x:r.p.x,y:r.p.y,z:r.p.z}
 }
 function mock(g,r,back){
  if(g.quip?.end>g.time)return
  const n=r.buddy.score[0]
  g.quip={area:wet(r)?'sea':station(r),end:g.time+6,
   text:back?'快递退回，收件人是你！':n>1?'又来？你俩真是一个队的？':r.handling.id==='cat'?'草莓，下手比我还狠！':'谢谢毛豆，鸡腿先欠着！'}
 }
 function score(g,r,b,back=false){
  r.buddy.score[0]++;b.buddy.score[3]++
  b.safeUntil=max(b.safeUntil||0,g.time+.38)
  if(back)b.buddy.score[2]++
  b.buddy.until=g.time+1.5
  puff(b,'hit');mock(g,r,back)
 }
 function knock(g,r,b,kind,loss,side,back=false){
  if(safe(b,g.time))return
  score(g,r,b,back)
  b.hitPower=.6;b.hitTime=g.time;b.hitChair=false;b.impacts++
  b.penalize(loss)
  if(!wet(b))b.shove={x:cos(b.heading)*side,z:-sin(b.heading)*side}
  tag(r,back?'反打命中！':kind+' · 命中')
  tag(b,back?'自作自受！':kind+' · 中招')
 }
 function counter(r,kind){
  r.buddy.score[1]++
  tag(r,kind);puff(r,'counter')
 }
 // The visible shot is committed to a lead point. Steering after release
 // can make it miss. Walls, other floors and a new pounce cancel contact.
 function cast(g,r,b,back=false){
  const t=g.time,id=station(r),a=r.buddy,h=b.heading
  const high=id===2||id===7
  const move=back?.46:.60
  const lead=move*max(-3,min(12,b.speed))
  const x=b.p.x+sin(h)*lead,z=b.p.z+cos(h)*lead
  const y=b.grounded?b.p.y:b.buddy.prevFloor??b.p.y
  const q={id,at:t,duration:move,back,high,x:r.p.x,y:r.p.y+.46,z:r.p.z,
   lastCheck:{...r.p},start:{...r.p},goal:{x,y,z,deck:b.p.deck},floor:r.p.y}
  g.volleyProp=q;q.from=r.slot
  a.ready=t+4.6
  if(back)counter(r,themes[id][2])
  else tag(r,themes[id][0]+' · 甩出！',.66)
  const hint=wet(b)?themes[6][1]:id===6?'跳过气泡':themes[id][1]
  tag(b,back?hint:hint+' / 漂移反打',move+.13)
 }
 function shot(g){
  const q=g.volleyProp,r=g.runners[q.from],b=g.runners[1-q.from]
  const u=min(1,(g.time-q.at)/q.duration),id=q.id
  const x=q.start.x+(q.goal.x-q.start.x)*u,z=q.start.z+(q.goal.z-q.start.z)*u
  const floor=q.start.y+(q.goal.y-q.start.y)*u
  const swing=id===8?.82*sin(u*Math.PI*2):id===7?.46*sin(u*Math.PI):0
  const arc=id===5?.74*abs(sin(2*Math.PI*u)):id===6?.23*sin(2*Math.PI*u):id===3?.16*sin(Math.PI*u):.38*sin(Math.PI*u)
  const h=q.high?.73:id===6?.4:.21
  const pos={x:x+swing*cos(q.start.yaw),z:z-swing*sin(q.start.yaw),y:floor,deck:r.p.deck}
  // Office clearance probes sample every 10 cm. Keep the swept segment
  // long enough for at least one interior probe even at 120 Hz.
  const check=u===1||gap(q.lastCheck,pos)>.27
  if(q.id!==station(r)||q.start.deck!==r.p.deck||check&&!clear(r,q.lastCheck,pos)||
     (r.canMove&&!wet(r)&&!r.canMove(pos.x,pos.z))){
    g.volleyProp=null;return
  }
  if(check)q.lastCheck=pos
  q.x=pos.x;q.z=pos.z;q.y=floor+h+arc;q.floor=floor
  if(u<1)return
  g.volleyProp=null
  const miss=gap(pos,b.p)>(id===4?1.24:.91)||abs(floor-b.p.y)>(wet(b)?.72:.55)||
    q.high&&b.low||!clear(b,pos,b.p)
  if(miss){tag(b,'躲开啦！');return}
  if(safe(b,g.time))return
  if(!q.back&&g.time-b.buddy.pressed<=.26&&clear(b,b.p,r.p)&&gap(b.p,r.p)<6.9){
   cast(g,b,r,true);return
  }
  knock(g,r,b,themes[id][0],id===8&&q.back?.56:.46,(sin(b.heading)* (q.start.z-b.p.z)+cos(b.heading)*(q.start.x-b.p.x)>0?-1:1)*2.4,q.back)
  if((id===4||id===5)&&b.grounded){b.grounded=false;b.vy=id===4?4.45:3.5}
  if(id===7)b.prank={kind:'bonk',time:g.time,side:1}
  if(id===3)b.gag={station:3,role:'tea',start:g.time}
  if(id===2)b.costume={type:'petal',at:g.time}
  if(wet(b))b.sink=b.depth>r.depth?2:-2
 }
 function tick(g,dt){
  const [a,b]=g.runners
  if(!a||!b)return
  const t=g.time,live=open(g,a,b)
  const d=gap(a.p,b.p),dy=abs(a.p.y-b.p.y)
  const near=live&&d<6.85&&dy<(wet(a)?1.2:1.7)
  const aligned=near&&cos(a.heading-b.heading)>.88
  let attacker=null,clash=false
  for(const r of g.runners){
   const s=state(r),other=r===a?b:a,down=r.keys.has('ShiftLeft')
   if(r.tossTime!=null&&s.toss!==r.tossTime){
    s.toss=r.tossTime
    if(r.tossTime>=0){s.score[7]++;puff(r,'scatter')}
   }
   if(down&&!s.held)s.pressed=t
   const release=s.held&&!down&&s.charge>=.35&&r.keys.has('KeyW')
   s.held=down
   s.charge=near&&down&&r.speed>4&&r.grounded&&!safe(r,t)?s.charge+dt:0
   if(!live){s.draft=0;s.end=0;s.charge=0}
   if(release&&near&&s.ready<=t&&r.speed>4&&dy<.78&&!g.volleyProp&&!safe(r,t)&&!safe(other,t)&&clear(r,r.p,other.p)){
    if(attacker)clash=true
    attacker=r
   }
   const x=other.p.x-r.p.x,z=other.p.z-r.p.z,h=r.heading
   const tow=aligned&&dy<.54&&d>1.05&&d<5.45&&x*sin(h)+z*cos(h)>0&&abs(x*cos(h)-z*sin(h))<.88&&
     r.speed>5&&other.speed>5&&r.keys.has('KeyW')&&s.wind<=t&&!safe(r,t)
   s.draft=tow?s.draft+dt:0
   if(s.draft>=.54&&clear(r,r.p,other.p)){
    s.draft=0;s.wind=t+4.2;r.boost=max(r.boost,.86);s.score[5]++;tag(r,'借风加速！');puff(r,'wind')
   }
  }
  if(!live)g.volleyProp=null
  else if(g.volleyProp)shot(g)
  else if(clash){
   for(const r of g.runners){r.buddy.ready=t+3;r.buddy.score[4]++;tag(r,'撞招！一起打滑');r.penalize(.28);puff(r,'counter')}
   g.quip={area:wet(a)?'sea':station(a),end:t+5.6,text:'商量好先消灭队友了？'}
  }else if(attacker)cast(g,attacker,attacker===a?b:a)
  if(near&&d<1.18&&!wet(a)&&!safe(a,t)&&!safe(b,t)&&clear(a,a.p,b.p)){
   const top=a.p.y>b.p.y?a:b,base=top===a?b:a
   if(d<.73&&base.grounded&&!top.grounded&&!base.low&&top.buddy.prevVy<0&&
      top.buddy.prevY-base.p.y>=.79&&dy<.79&&dy>.62&&top.speed>3){
    top.vy=top.handling.jump*.82;top.boost=max(top.boost,.58);top.buddy.score[6]++
    knock(g,top,base,'踩背起跳',.36,0);top.buddy.until=t+.86
   }else if(!a.grounded&&!b.grounded&&dy<.48&&d<.8&&cos(a.heading-b.heading)<.65){
    for(const r of g.runners){
     r.buddy.score[4]++;r.buddy.until=t+1.5;r.penalize(.27);tag(r,'空中撞车！')
     const o=r===a?b:a;r.shove={x:(r.p.x-o.p.x)*4,z:(r.p.z-o.p.z)*4};puff(r,'hit')
    }
   }else if(d>.71&&dy<.44&&a.grounded&&b.grounded){
    const lunge=(r,o)=>{
     const turn=(+r.keys.has('KeyA'))-(+r.keys.has('KeyD'))
     return r.buddy.charge>.12&&r.speed>5&&((o.p.x-r.p.x)*cos(r.heading)-(o.p.z-r.p.z)*sin(r.heading))*turn>.65
    }
    const left=lunge(a,b),right=lunge(b,a)
    if(left!==right){
     const r=left?a:b,o=left?b:a
     if(o.low){tag(o,'低头卸力！');o.boost=max(o.boost,.54);o.buddy.until=t+1.5}
     else knock(g,r,o,'漂移甩尾',.36,r.keys.has('KeyA')?4.8:-4.8)
     r.buddy.until=t+.78;r.safeUntil=max(r.safeUntil||0,t+.38)
    }
   }
  }
  for(const r of g.runners){
   const s=r.buddy
   s.prop=g.volleyProp?.from===r.slot?g.volleyProp:null
   s.prevY=r.p.y;s.prevVy=r.vy
   if(r.grounded)s.prevFloor=r.p.y
   // Do not give protection against walls, employees or stage traps.
   if(!live){s.spark=null;s.pressed=-5}
  }
 }
 function report(r){
  const counts=r.buddy?.score
  if(!counts)return ''
  const best=[1,2,0,4,6,3,5,7].find(j=>counts[j]>0)??-1
  return best<0?'':rewards[best]+' ×'+counts[best]
 }
 function owner(g,o){
  if(o.owners)return g.runners.find(r=>o.owners.size===1&&o.owners.has(r.p))
  return g.runners[o.owner]
 }
 function rival(g,r,o){
  const a=owner(g,o)
  return g.dual&&a&&a!==r&&r.buddy&&open(g,a,r)&&!safe(r,g.time)
 }
 function guard(g,r,o){
  if(!g.dual||!r.buddy)return false
  const rival=owner(g,o)
  return rival&&rival!==r&&(g.round||r.flight||r.buddy.until>g.time)
 }
 function chair(g,o,r){
  return rival(g,r,o)&&o.owners!==o.parriedBy
 }
 function returned(g,r,o){
  if(!g.dual)return
  o.returnedBy=r.slot;counter(r,'飞椅反打！')
 }
 function credit(g,r,o){
  if(!g.dual||!r.buddy)return
  const a=owner(g,o)
  if(a&&a!==r){score(g,a,r,o.returnedBy!=null);tag(a,'道具命中！')}
  else if(a===r){r.buddy.score[2]++;puff(r,'hit')}
 }
 function deflect(g,r,o){
  if(!rival(g,r,o)||o.returnedBy!=null||g.time-r.buddy.pressed>.26||r.speed<3)return false
  const a=owner(g,o),h=Math.atan2(a.p.x-o.x,a.p.z-o.z)
  o.owner=o.returnedBy=r.slot;o.age=0;o.rebound=false
  o.vx=sin(h)*11;o.vz=cos(h)*11;o.vy=3.25;o.spin*=-1
  counter(r,'道具反打！');return true
 }
 return {tick,report,state,counter,score,open,guard,chair,returned,credit,deflect}
}
