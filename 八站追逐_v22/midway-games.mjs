// All elevations are in world space. The two forks share a surface even
// when a racer cuts a bend, backtracks, or lands between lanes.
import {cue,impact} from './contest.mjs'
const {sin,cos,max,hypot,PI,abs}=Math
const peaks=[
 // x, z, horizontal radii and rise in metres
 [524,655,18,15,3.45],[540,691,15,15,3.6],[512,723,16,18,2.5],
 [584,716,15,12,2.7],[606,653,15,18,3.1],
 [592,593,14,15,3.8],[609,582,13,16,2.6],[526,519,17,14,3.2],
 [593,509,23,15,4.3],[599,547,18,16,2.7],[644,544,16,14,3.5],
 [707,518,19,14,2.2],[760,508,22,16,4.4],[765,551,21,15,3.1],
 [835,513,23,21,5.8],[812,544,13,15,1.7],[847,594,14,18,3.5],
 [763,585,15,14,2.6],[788,651,16,15,3.45],[709,639,17,19,4.7],
 [724,664,13,15,2.6],[699,710,15,18,3.5],[776,695,20,13,2.7]
]
export function arcadeFloor(x,z){
 let y=0
 for(const [u,v,w,d,h] of peaks){
  if(abs(x-u)>w||abs(z-v)>d)continue
  const r=((x-u)/w)**2+((z-v)/d)**2
  if(r<1)y+=h*(1-r)**2
 }
 return y
}
export function setupHall(t){
 t.discs=[]
 for(const q of t.zones)for(const lane of q.paths){
  // A genuine approach to the first jump, before the first fork.
  if(q.i===13)delete lane.roll
  if(!q.i&&lane.pins[0]?.j!==-1)lane.pins.unshift({...lane.point(29),op:'跳',action:'跳上滚币',m:29,j:-1})
 }
}
const game=(r,kind,count=1)=>{
 r.machine??={}
 r.machine[kind]=(r.machine[kind]||0)+count
}
function pop(r,power,time,tag){
 r.vy=max(r.vy,power);r.low=false;r.grounded=false
 r.burstAt=r.time;r.burstType=tag
 r.boost=max(r.boost,time)
 game(r,tag)
}
export function playGame(g,r,n,a,ok){
 const {i,k}=n,j=a.j,t=r.course
 const lateral=(r.p.x-a.x)*cos(a.yaw)-(r.p.z-a.z)*sin(a.yaw)
 if(i===7&&j===1)ok=k?r.keys.has('KeyS')||r.speed<7.6:ok
 if(i===9&&j<2&&!r.puck){
  const left=a.op==='左'
  ok=ok&&(left?lateral:-lateral)>=.64
  if(!ok)return {ok:true,say:'球擦边了！下一拍补救'}
 }
 let say=''
 if((i<=1||i===4||i===6)&&a.op==='跳'){
  if(ok){
   pop(r,i===4?9.3:8.8,1.26,i===4?'beat':i===6?'mole':'coin')
   say=i===4?'踩准了！连跳加速':i===6?'鼹鼠把你顶上天了！':'借代币起飞！'
  }else say=i===4?'抢拍了！':i===6?'鼹鼠先敲了你！':'被找零了！'
 }
 if(i===7&&j===1){
  // The crane is a bonus, not a gate. An empty hook never disables the
  // following pinball table. Separate winches let both racers ride it.
  r.claw=ok
  if(ok){pop(r,10.6,1.64,'lift');say='抓到熊了！搭爪飞出去'}
  else{say='夹错了！抓的是你的尾巴';pop(r,5.7,0,'snag')}
 }
 if(i===8&&ok&&!r.doll&&(r.claw||j===2&&(k?lateral:-lateral)>.55)){
  r.doll=true;r.boost=1.2;game(r,'bear')
  say=r.claw?'接住玩偶！下一台借库反击':'捡回玩偶，还有机会！'
 }
 if(i===9&&ok&&!r.puck){
  r.puck=true
  const disc={owner:r.slot,at:g.time,lane:k,m:n.m,from:n.m,side:k?-1:1}
  t.discs.push(disc);game(r,'bank')
  say='借库反打！球盘追鸡'
 }
 if(i===10&&a.op==='压'){
  r.flipper=ok
  if(ok){
   const full=r.puck&&r.doll
   pop(r,full?11.4:9.45,full?2.3:1.36,full?'jackpot':'launch')
   r.jackpot=!!full
   say=full?'玩偶配重！满簧弹射':'弹簧发射！瞄准下一块翻板'
  }else say='弹簧空响！下一块翻板补救'
 }
 if(i===11&&ok){
  const charged=r.flipper||r.jackpot
  if(j!==1){
   pop(r,charged?10.35:8.25,charged?1.74:1.05,'flip')
   say=charged?'翻板接力！空中还能转向':'借挡板再弹一次！'
   if(k===0&&j===0&&r.jackpot){
    r.starLane=true;game(r,'star');say='金星连击！上坡加速'
   }
  }else{r.flipper=true;say='回弹蓄满，再来一板！'}
 }
 if(i===11&&j===1&&!ok)r.starLane=false
 if(i===14&&a.op==='漂'&&ok){r.boost=1.45;say='转盘甩出！'}
 if(i===15&&a.op==='跳'){
  if(ok){pop(r,10,1.75,'capsule');say='扭蛋开壳！飞过分拣带'}
  else{r.shellAt=r.time;say='恭喜抽到你自己！'}
 }
 if(i===17&&ok)r.prints=(r.prints||0)+1
 if(i===18&&a.op==='认'){
  ok=k===t.zones[i].pick
  if(ok){r.boost=1.6;say='三趾印！真鸡在前面'}
  else{r.stubAt=g.time;say='假鸡吐票！从前面合流'}
 }
 return {ok,say}
}
export function discs(g,t,dt){
 bowling(g,t,dt)
 for(const d of t.discs){
  const path=t.zones[9].paths[d.lane]
  d.m+=dt*18.5
  const sway=2.37*d.side*sin((d.m-d.from)*PI/9.4)
  Object.assign(d,path.point(d.m,sway))
  d.y=arcadeFloor(d.x,d.z)+.21
  if(d.m>=path.len-.6){d.done=true;continue}
  // A bank shot can be deflected by the other racer. It never penalizes a
  // player in a close-up, or a bird already escaping a failed dive.
  for(const other of g.runners)if(!d.deflect&&other.slot!==d.owner&&other.course===t&&!other.flight&&
    other.nav.i===9&&g.time-d.at>.13&&hypot(other.p.x-d.x,other.p.z-d.z)<1.13&&other.p.y<d.y+.32){
   d.deflect=true
   if(other.keys.has('ShiftLeft')){
    d.owner=other.slot;other.boost=1.43;cue(other,'漂移截球！轮到你反击')
   }else if(!g.round)impact(other,cos(d.yaw)*sway*1.2,-sin(d.yaw)*sway*1.2,.18,'接了个乌龙球！')
  }
  if(g.track!==t||g.hop||g.round||g.breakaway||g.b.i!==9||g.b.k!==d.lane)continue
  if(abs(d.m-g.b.m)<1.36&&abs(sway)<1.4&&g.b.y<d.y+.78){
   t.bonk=g.time;d.done=true
   const r=g.runners[d.owner]
   if(r.course===t){r.boost=1.45;cue(r,'反弹命中！撒旦坐上球盘');game(r,'strike')}
  }
 }
 t.discs=t.discs.filter(d=>!d.done)
}
export function birdGame(t,g,p){
 const lane=t.zones[p.i].route
 let launch
 if(p.i===7)launch=lane.pins[1]
 if(p.i===10||p.i===11)launch=lane.pins[0]
 if(p.i===15)launch=lane.pins.find(a=>a.op==='跳')
 if(launch){
  const u=(p.m-launch.m+1)/11
  if(u>=0&&u<1){
   p.jumpPhase=u;p.y=max(p.y,arcadeFloor(p.x,p.z)+3.1*4*u*(1-u))
   p.machine=p.i===7?'lift':p.i===15?'capsule':'flip'
  }
 }
 if(p.i===13&&g.time-t.bowlAt<.83){
  const u=(g.time-t.bowlAt)/.83
  p.jumpPhase=u;p.y+=1.86*sin(PI*u);p.fling=sin(PI*u)
 }
 if(p.i===9&&g.time-t.bonk<.77){
  p.disc=true;p.y+=.43*sin(PI*(g.time-t.bonk)/.77)
 }
}
export function hallHint(r,msg,key){
 const {i,m,k}=r.nav,t=r.course
 if(i===18||i===17&&t.zones[i].paths[k].len-m<13){
  const q=t.zones[18],path=q.paths[q.pick]
  const start=q.paths[1-q.pick].point(14),end=path.point(14)
  const left=(end.x-start.x)*cos(path.point(0).yaw)-(end.z-start.z)*sin(path.point(0).yaw)>0
  if(i===18&&m>13)return msg||'三趾是真鸡，轮印是假货'
  if(r.prints>=2)return '验票灯照出三趾印 · '+(left?'左':'右')+'边是真鸡'
  return '看地上！三趾是真鸡，双轮是假货'
 }
 if(i===13&&m>=21&&m<42){
  const ball=t.zones[i].paths[k].roll
  if(!ball||!ball.end&&ball.dir===-1&&ball.m>m)return key(5)+' 跳起反砸！也能贴边躲'
 }
 if(i===7&&m>28&&m<t.zones[i].paths[k].pins[1].m)return k?key(1)+' 刹车放爪':key(3)+' 靠右搭爪'
 if(i===10&&m>5&&m<t.zones[i].paths[k].pins[0].m)return (r.puck&&r.doll?'配重就绪 · ':'')+key(6)+' 压弹簧'
 if(i===10&&t.zones[i].paths[k].len-m<13||i===11&&m<6)return r.jackpot?'左抢金星加速 · 右走回球近道':'左翻板上坡 · 右走回球近道'
 if(i===8&&!r.doll&&!r.claw&&m>52&&m<t.zones[i].paths[k].pins[2].m)return (k?key(2)+' 靠左':key(3)+' 靠右')+' 补接玩偶'
 if(msg)return msg
 if(!i&&m>11&&m<29)return '代币滚过来啦 · '+key(5)+' 起跳'
 if(i===9&&!r.puck&&m<t.zones[i].paths[k].pins[2].m)return '拍出球盘反击 · 漂移能截球'
 if(i===11&&m<14)return '金色星台 · 蓝色回球道'
 return ''
}

// One ball per lane. A jump meets it head-on, a wide line avoids it;
// both split screens see the same throw, return and scattered pins.
function bowling(g,t,dt){
 for(const r of g.runners){
  if(r.course!==t||r.nav.i!==13||r.nav.m<28||r.nav.m>41||r.flight||g.round)continue
  const lane=t.zones[13].paths[r.nav.k]
  lane.roll??={m:49,dir:-1,at:g.time}
 }
 for(const lane of t.zones[13].paths){
  const ball=lane.roll
  if(!ball||ball.end)continue
  ball.m+=dt*(ball.dir===1?21:-6.2)
  const p=lane.point(ball.m)
  Object.assign(ball,p)
  ball.y=arcadeFloor(p.x,p.z)+1.04
  if(ball.m<20||ball.m>=50){
   ball.end=g.time
   continue
  }
  if(ball.dir===1){
   if(!ball.hit&&g.track===t&&!g.hop&&!g.round&&!g.breakaway&&g.b.i===13&&g.b.k===lane.k&&
      hypot(g.b.x-ball.x,g.b.z-ball.z)<1.59&&g.b.y<ball.y+.56){
    ball.hit=true;t.bowlAt=g.time
    cue(g.runners[ball.owner],'全中！撒旦也算一瓶！',1.35)
   }
   continue
  }
  if(g.round)continue
  const nearby=g.runners.filter(r=>r.course===t&&r.nav.i===13&&r.nav.k===lane.k&&!r.flight&&
    hypot(r.p.x-ball.x,r.p.z-ball.z)<1.39&&r.p.y<ball.y+1.12)
  if(!nearby.length)continue
  const jumper=nearby.find(r=>!r.grounded&&r.p.y>r.floor+.17)
  if(jumper){
   ball.dir=1;ball.owner=jumper.slot
   pop(jumper,9.3,1.58,'return')
   cue(jumper,'反杀！保龄球追着鸡跑',1.12)
  }else{
   ball.end=g.time;ball.crash=true
   for(const r of nearby)if(impact(r,0,0,.39,'你才是保龄球瓶！')){
    game(r,'bowled');r.impacts++
   }
  }
 }
}
