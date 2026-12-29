import {separateLoose} from './footwork.mjs'
import {slideGoods} from "./soft-goods.mjs"
import {gateAt} from './mall-fixtures.mjs'
import {local} from './mall-plan.mjs'
import {launchImpulse,bounce} from './impulse.mjs'
import {itinerary,line,accessible,floorAt,aisleClear} from './course.mjs'
import {cue,impact} from './contest.mjs'
const {sin,cos,abs,hypot,max}=Math
export const tricks=[
 [24,'dress','撒旦拽下婚纱！俯身钻过','裙子借你了！别踩着裙摆！','婚纱套头','high'],
 [174,'perfume','香水喷雾！俯身钻过','这瓶叫，追不上我的味道。','香到打喷嚏','mist'],
 [3,'book','画册倒了！跳过','最后一页写着，你又输了！','书本夹脸','low'],
 [237,'pillow','抱枕飞来！俯身','困了吧？给你加个枕头！','枕芯炸开','high'],
 [325,'tent','帐篷要弹开了！跳','这帐篷归你，今晚睡这吧！','帐篷开花','spring'],
 [376,'shoe','飞鞋来啦！俯身','四条腿，先送你一只鞋！','鞋底盖章','high'],
 [7,'ball','篮球迎面飞来！','接好我的三分球！','篮球盖帽','spring'],
 [455,'petal','花粉飘过来！俯身','别追了，来闻闻花。','戴上花环','mist'],
 [559,'sack','纸袋罩头！俯身','免费打包，还包邮！','纸袋套头','high'],
 [630,'ball','撒旦放球！跳开或侧闪','保龄球还差一瓶，站稳啦！','保龄全倒','low'],
 [727,'capsule','扭蛋连发！跳过','恭喜抽中，倒霉蛋！','扭蛋炸开','spring'],
 [778,'rc','遥控车拐弯！跳','你跑不过一块电池吧？','遥控追尾','chase'],
 [856,'melon','西瓜滚过来！跳','瓜熟了，你也快摔熟了！','西瓜开花','low'],
 [918,'juice','果汁满地！跳','请你喝的，用脚尝尝！','果汁打滑','spill'],
 [982,'cake','撒旦拍飞奶油！俯身躲开','今天的甜点，猫狗双拼！','奶油洗脸','high'],
 [16,'tray','茶盘回旋！俯身','盘子转一圈，你也转一圈！','飞碟送餐','return'],
 [17,'cake','旋转蛋糕！俯身','最后一块，赏你啦！','蛋糕扣头','high'],
 [18,'tray','甜点车失控！跳','外卖到啦！','餐车拱飞','low']
]
// Conservative ground radii include handles, wheels and overhanging edges.
export const footprintRadius=kind=>({cart:.66,rack:.61,case:.55,tray:.55,rc:.61,ball:.46,melon:.46,capsule:.46,juice:.86,dress:.66,tent:.66})[kind]??.6
// Both extreme routes contain every branch, including bends. Index the
// swept lines once so the same layout stays safe for mixed random forks.
const lines=new Map()
for(const path of [itinerary([]),itinerary(Array(18).fill(true))]){
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z
  const segment={a,dx,dz,len2:dx*dx+dz*dz,deck:b.deck}
  for(let x=Math.floor((Math.min(a.x,b.x)-1.5)/4);x<=Math.floor((max(a.x,b.x)+1.5)/4);x++)
   for(let z=Math.floor((Math.min(a.z,b.z)-1.5)/4);z<=Math.floor((max(a.z,b.z)+1.5)/4);z++){
    const key=x*1024+z
    if(!lines.has(key))lines.set(key,[])
    lines.get(key).push(segment)
   }
 }
}
function clearRoute(p,distance){
 for(const {a,dx,dz,len2,deck} of lines.get(Math.floor(p.x/4)*1024+Math.floor(p.z/4))||[]){
  if(deck!==p.deck)continue
  const x=p.x-a.x,z=p.z-a.z,t=max(0,Math.min(1,(x*dx+z*dz)/len2))
  if((x-t*dx)**2+(z-t*dz)**2<distance**2)return false
 }
 return true
}
function reserved(p,r){
 const [u,v]=local(p.x,p.z)
 return u>137&&v>=86||!!gateAt(p.x,p.z,p.deck,r+.38)
}
const clean=(p,r)=>accessible(p.x,p.z,r,p.deck)&&!reserved(p,r)&&clearRoute(p,r+.36)
export function stock(path){
 const items=[]
 const themed={2:'vanity',3:'books',4:'cushion',5:'outdoor',8:'blooms',16:'steamer',17:'tea'}
 function prop(d,l,type,event=-1,zone=0){
  const r=footprintRadius(type)
  for(const offset of [l,-l,1.38,-1.38,2.18,-2.18,2.77,-2.77]){
   const p=line(d,offset,path)
   if(!clean(p,r)||path.stops.some(start=>Math.abs(d-start)<2.2)||d>path.finish-13||items.some(a=>a.deck===p.deck&&(a.x-p.x)**2+(a.z-p.z)**2<(footprintRadius(a.type)+r+.06)**2))continue
   items.push({...p,y:0,type,skin:themed[zone],event,d,offset,vx:0,vy:0,vz:0,spin:0,age:0,angle:0,owner:-1})
   return true
  }
 }
 for(const [i,[,type]] of tricks.entries()){
  const stop=path.stops[i],end=path.stops[i+1]??path.finish
  const center=i===8?stop+25:i===17?end-17:(stop+end)/2
  for(let k=0;k<25;k++)if(prop(center+(k%2?1:-1)*Math.ceil(k/2),i%2?1.58:-1.58,type,i))break
 }
 for(let i=0;i<18;i++){
  const end=path.stops[i+1]??path.finish
  const kind=['rack','case','cart','tray','cart','case','ball','cart','case','ball','capsule','rc','cart','cart','tray','tray','tray','tray'][i]
  for(let k=0,d=path.stops[i]+5;d<end-4;d+=3.45,k++){
   const across=(k%2?1:-1)*(k%5===0?.98:1.47+(k*13%12)*.1)
   prop(d,across,kind,-1,i+1)
  }
 }
 return items
}
function launch(o,yaw,power,owner,side){
 const {speed,spin,rise}=launchImpulse(power)
 Object.assign(o,{vx:sin(yaw)*speed,vz:cos(yaw)*speed,vy:rise,spin:spin*side,age:0,owner,active:true,rebound:false})
}
const itemNames={books:'书车',cushion:'抱枕',blooms:'花车',outdoor:'露营车',tea:'茶车',steamer:'蒸笼',vanity:'化妆箱'}
function strike(g,r,o,byChicken){
 const duck=byChicken&&['high','mist','return'].includes(tricks[o.event][5])
 if(duck?r.low||r.p.y-floorAt(r.p.x,r.p.z,r.p.deck)>1.05:r.p.y-floorAt(r.p.x,r.p.z,r.p.deck)>.81)return false
 const text=byChicken?tricks[o.event][4]+'！':  o.owner===r.slot?'回旋镖砸到自己！':'被 '+(o.owner+1)+'P 的'+(itemNames[o.skin]||({cart:'购物车',rack:'衣架',ball:'彩球',tray:'餐车',case:'行李箱',rc:'遥控车',capsule:'扭蛋'})[o.type])+'砸中！'
 if(!impact(r,o.vx*.4,o.vz*.4,.48,text))return false
 r.impacts++;r.prank={time:g.time,kind:o.type==='juice'?'coffee':o.type,side:1}
 if(byChicken&&['tent','ball','capsule'].includes(o.type)){r.vy=4.5;r.grounded=false}
 const type=({cushion:'pillow',blooms:'petal',tea:'tea',steamer:'steamer'})[o.skin]??(o.type==='rack'?'dress':o.type==='tray'?'cake':o.type)
 if(['dress','cake','sack','petal','pillow','shoe'].includes(type)){
  r.costume={at:g.time,type}
  if(byChicken&&o.type!=='tray')o.splat=g.time
 }
 g.stats[byChicken?'chicken':o.owner===r.slot?'own':'cross']++
 return true
}
export function mayhem(g,dt,prev){
 const racers=g.runners.filter(r=>r.zone==='mall'&&!r.flight)
 slideGoods(g,racers)
 for(const o of g.stock){
  if(o.removed)continue
  if(o.event>=0&&!o.fired){
   // If a shortcut gets a player here before the prank, the displayed
   // object is still touchable. Once taken it cannot be fired a second time.
   const early=racers.find(r=>r.p.deck===o.deck&&abs(r.p.x-o.x)<1.1&&hypot(r.p.x-o.x,r.p.z-o.z)<footprintRadius(o.type)+.29&&abs(r.p.y-floorAt(o.x,o.z,o.deck))<.78)
   if(early){o.removed=true;strike(g,early,{...o,vx:0,vz:0},true);continue}
   if(o.d<=prev){o.removed=true;continue}
   if(o.d>g.c)continue
   g.kick=g.time;o.fired=true
   const [,kind,hint,say]=tricks[o.event]
   g.quip={area:2,text:say,end:g.time+5.4}
   for(const r of racers)if(r.p.deck===o.deck&&r.distance<22&&!(r.notice?.end>g.time+.35))cue(r,hint,.82)
   // Kick sideways from the rack, across the pursuing pair.
   const p=line(o.d,o.offset,g.path),sign=Math.sign(o.offset)
   o.vx=-sign*2.25*cos(p.yaw)-.68*sin(p.yaw)
   o.vz=sign*2.25*sin(p.yaw)-.68*cos(p.yaw)
   o.age=0;o.passed=new Set()
   o.allowed=new Set(racers.filter(r=>r.p.deck===o.deck&&hypot(o.x-r.p.x,o.z-r.p.z)<=8&&aisleClear(r.p,o)&&!(r.cool>.45)&&!(g.finalStation&&g.finish-o.d<30)))
  }
  if(o.removed)continue
  if(o.fired){
   for(const r of g.runners)if(r.flight||r.cool>.45)o.allowed?.delete(r)
   const mode=tricks[o.event][5]
   o.age+=dt
   if(mode==='return'&&o.age>=1.2&&!o.back){o.back=true;o.vx*=-1.3;o.vz*=-1.3}
   if(mode==='chase'&&racers.some(r=>r.p.deck===o.deck)&&o.age>.4){
    const target=racers.filter(r=>r.p.deck===o.deck).reduce((a,b)=>hypot(a.p.x-o.x,a.p.z-o.z)<hypot(b.p.x-o.x,b.p.z-o.z)?a:b)
    const yaw=Math.atan2(target.p.x-o.x,target.p.z-o.z)
    o.vx=sin(yaw)*3.6;o.vz=cos(yaw)*3.6
   }
   if(mode!=='spill'||o.age<.62){
    if(accessible(o.x+o.vx*dt,o.z,.48,o.deck))o.x+=o.vx*dt
    else o.vx*=-.54
    if(accessible(o.x,o.z+o.vz*dt,.48,o.deck))o.z+=o.vz*dt
    else o.vz*=-.54
   }
   const high=['high','return','mist'].includes(mode)
   o.y=high?.73+.09*sin(o.age*7):mode==='spill'?0:.11*abs(sin(o.age*7))
   o.scale=mode==='spring'?1+Math.min(1,o.age*1.55):mode==='spill'||mode==='mist'?1.7:1
   o.angle=o.age*(o.type==='ball'?5:1.8)
   if(o.age>(mode==='spill'?4.4:2.55)){o.removed=true;continue}
   for(const r of racers){
    if(r.p.deck!==o.deck||o.passed.has(r)||hypot(r.p.x-o.x,r.p.z-o.z)>.45+.66*o.scale)continue
    o.passed.add(r)
    const avoid=['high','mist','return'].includes(mode)?r.low||r.p.y-floorAt(r.p.x,r.p.z,r.p.deck)>1.05:r.p.y-floorAt(r.p.x,r.p.z,r.p.deck)>.81
    if(!avoid){
     if(o.age>=.55&&o.allowed?.has(r))strike(g,r,o,true)
     o.removed=true;break
    }
    if(r.speed>4){cue(r,'漂亮闪避！');r.boost=.55}
   }
   continue
  }
  if(o.active){
   o.age+=dt
   const speed=hypot(o.vx,o.vz)
   for(const [k,v] of [['x','vx'],['z','vz']]){
    const was=o[k];o[k]+=o[v]*dt
    if(!accessible(o.x,o.z,.48,o.deck)||reserved(o,.04)){o[k]=was;o[v]*=-.54;o.rebound=true}
   }
   const drag=bounce(o,dt,o.type==='ball'?.72:.30)
   o.angle+=o.spin*dt;o.spin*=drag;o.vx*=drag;o.vz*=drag
   if(speed>2.15)for(const r of racers){
    if(r.p.deck!==o.deck||o.owner===r.slot&&(!o.rebound||o.age<.22))continue
    const x=r.p.x-o.x,z=r.p.z-o.z
    const dy=r.p.y-floorAt(o.x,o.z,o.deck)-o.y
    if(hypot(x,z)<.87&&x*o.vx+z*o.vz>0&&dy>-.72&&dy<.83&&strike(g,r,o,false)){
     o.vx*=-.32;o.vz*=-.32;o.rebound=true
    }
   }
   if(speed>3&&o.y<1.37)for(const e of g.visitors){
    if(e.deck!==o.deck||g.time-e.hit<1.5||hypot(e.x-o.x,e.z-o.z)>.69)continue
    if((e.x-o.x)*o.vx+(e.z-o.z)*o.vz<=0)continue
    e.hit=g.time;e.side=o.vx*cos(e.yaw)-o.vz*sin(e.yaw)>0?1:-1;e.fall=true
    o.vx*=-.36;o.vz*=-.36;o.rebound=true
    g.stats.bystander++;cue(g.runners[o.owner],'哎呀！撞到顾客了！')
    break
   }
   if(speed>3)for(const q of g.stock){
    if(q.deck!==o.deck||q.active||q.event>=0||hypot(q.x-o.x,q.z-o.z)>.98)continue
    if((q.x-o.x)*o.vx+(q.z-o.z)*o.vz<=0)continue
    launch(q,Math.atan2(q.x-o.x,q.z-o.z),speed*.72,o.owner,-Math.sign(o.spin))
    o.vx*=-.29;o.vz*=-.29;o.rebound=true;g.stats.chain++;break
   }
   separate(o,racers)
   if(speed<.16&&!o.y&&o.age>.28)o.active=false
   continue
  }
  const candidates=racers.filter(r=>r.p.deck===o.deck&&abs(r.p.x-o.x)<1.2&&
   r.p.y-floorAt(o.x,o.z,o.deck)<goodsHeight(o)&&hypot(r.p.x-o.x,r.p.z-o.z)<footprintRadius(o.type)+.29)
  const r=candidates.sort((a,b)=>b.speed-a.speed||a.p.x-b.p.x||a.p.z-b.p.z)[0]
  if(!r)continue
  const yaw=r.heading+(r.speed<0?Math.PI:0),cross=(o.x-r.p.x)*cos(yaw)-(o.z-r.p.z)*sin(yaw),side=cross>=0?1:-1
  launch(o,yaw+side*(.35+Math.min(.7,abs(cross)*1.4)),max(4,abs(r.speed)*r.handling.strike*(1-.42*abs(cross))),r.slot,side)
  separate(o,racers)
  r.impacts++;r.hitPower=Math.min(1,abs(r.speed)/9);r.hitTime=g.time;r.speed=Math.sign(r.speed)*max(0,abs(r.speed)-38*dt);r.hitChair=true;r.tossTime=r.time
  g.stats.launch++;cue(r,o.skin?itemNames[o.skin]+'起飞！':({rack:'衣架起飞！',cart:'购物车脱轨！',ball:'彩球反击！',case:'行李箱起飞！',tray:'甜点送到！',rc:'遥控车起飞！',capsule:'扭蛋弹射！'})[o.type],.58)
 }
}
const goodsHeight=o=>o.type==='rack'?1.67:o.type==='cart'||o.type==='tray'?1.03:.82
function separate(o,racers){
 for(const r of racers)if(r.p.deck===o.deck&&abs(r.p.x-o.x)<1.2&&abs(r.p.z-o.z)<1.2)
  separateLoose(o,r,floorAt(o.x,o.z,o.deck),footprintRadius(o.type)+.29,goodsHeight(o),(x,z)=>accessible(x,z,.48,o.deck))
}
export function shoppers(items,path){
 const people=[]
 for(let i=0;i<170;i++){
  const d=9+i*(path.finish-18)/170

  const l=(i%2?1:-1)*(3.25+.73*sin(i*7))
  // Move obstructed customers along the aisle or across it, staying
  // clear of both possible chicken lines and the permanent fittings.
  if(path.stops.some(start=>abs(d-start)<2.2)||d>path.finish-13)continue
  const p=[l,l-.75,l+.75,l-1.5,l+1.5,-l,1.8,-1.8,4.7,-4.7].map(offset=>line(d,offset,path)).find(p=>
   clean(p,.8)&&
   !items.some(o=>o.deck===p.deck&&(o.x-p.x)**2+(o.z-p.z)**2<(footprintRadius(o.type)+.64)**2)&&
   !people.some(o=>o.deck===p.deck&&(o.x-p.x)**2+(o.z-p.z)**2<1.2**2))
  if(!p)continue
  people.push({...p,profile:{role:['call','coffee','manager','files'][people.length%4]},yaw:p.yaw+(l>0?-1:1)*1.62,clock:i,hit:-20,notice:-20,side:1})
 }
 // Space the original 84 shoppers along the full route.
 const count=Math.min(84,people.length)
 return Array.from({length:count},(_,i)=>people[Math.round(i*(people.length-1)/(count-1))])
}
export function shoppersStep(g,dt){
 for(const e of g.visitors){
  e.clock+=dt
  if(e.deck===g.b.deck&&hypot(e.x-g.b.x,e.z-g.b.z)<3&&g.time-e.notice>3){
   e.notice=g.time;e.look=Math.atan2(g.b.x-e.x,g.b.z-e.z)
  }
 }
}

// A costume can change hands once. A real throw never retargets after release.
export function passItOn(g,r){
 const q=r.costume
 if(!q||q.returned||g.time-q.at>1.52||r.flight)return
 if(!['dress','cake','sack','petal','pillow'].includes(q.type))return
 r.costume=null
 const other=g.runners[1-r.slot]
 const aimed=other?.zone==='mall'&&other.p.deck===r.p.deck&&!other.flight&&hypot(other.p.x-r.p.x,other.p.z-r.p.z)<8
 const dx=aimed?other.p.x-r.p.x:0,dz=aimed?other.p.z-r.p.z:0
 const lead=aimed?Math.min(.42,hypot(dx,dz)/13):0
 const angle=aimed?Math.atan2(dx+sin(other.heading)*other.speed*lead,dz+cos(other.heading)*other.speed*lead):r.heading
 g.throws.push({deck:r.p.deck,type:q.type,owner:r.slot,x:r.p.x,z:r.p.z,y:.48,age:0,angle})
 cue(r,aimed?'甩给对手！':'甩掉了！加速')
 r.boost=.56;g.stats.throw++
}
export function tossStep(g,dt){
 for(const m of g.throws){
  m.age+=dt;m.x+=sin(m.angle)*dt*14;m.z+=cos(m.angle)*dt*14
  m.y=.46+1.3*m.age-2.4*m.age*m.age
  if(!accessible(m.x,m.z,.48,m.deck)){m.age=1;continue}
  const target=g.runners[1-m.owner]
  if(!target||target.p.deck!==m.deck||target.flight||target.zone!=='mall'||target.low)continue
  const dy=target.p.y-floorAt(m.x,m.z,m.deck)
  if(dy>m.y+.16||hypot(m.x-target.p.x,m.z-target.p.z)>.78)continue
  if(!target.costume?.returned||g.time-target.costume.at>1.52){
   target.costume={type:m.type,at:g.time,returned:true}
   target.hitTime=g.time;target.hitPower=.68;target.impacts++
   target.speed*=.74;target.boost=0
   cue(target,'被对手甩了一脸！',1.15)
   cue(g.runners[m.owner],'甩锅成功！',1.1)
   g.stats.pass++
  }
  m.age=1
 }
 g.throws=g.throws.filter(m=>m.age<.77)
}
