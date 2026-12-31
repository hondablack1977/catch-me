import {stations,rideLines,seaHits} from './station-lines.mjs'
import {beat,trick} from './performance.mjs'
import {smooth} from './pounce.mjs'

// Office reactions and the independent victory pleas. Each | is an intentional line break. The pet name is filled in at display time.
export const lines={
 caught:[
  '我喜欢红烧的，|别把我做成辣子鸡！',
  '先说好，|葱姜蒜算工伤！',
  '你先把锅放下，|我给你磕一个！',
  '说好抓到就赢，|没说赢了就炖啊！',
  '我刚才喊的是加油，|不是加香油！',
  '等一下！|我还没腌入味呢！',
  '你看我这一身毛，|掸灰可好使了！',
  '别拔了！|那是我最后的刘海！',
  '那个……能不能|把我改成素鸡？',
  '我再也不放屁了！|真的，憋回去了！',
  '给我留只翅膀，|我还得打卡呢！',
  '放我一马，|我明早叫你起床！',
  '我认输！|你怎么还在切葱？',
  '别叫外卖了，|我自己送上门了！',
  '我有个好主意，|咱们去吃鱼吧！'
 ],
 flick:[
  '工牌刷了吗，|就往里冲？',
  '摄像头拍着呢，|装忙也没用！',
  '四条腿上班，|两条在摸鱼？',
  '喂，{宠}！|腿借你两条？',
  '你这叫出勤？|我给你算早退。',
  '喘这么响，|同事还午睡呢！',
  '还看？|给你印张工牌照？',
  '你那小短腿，|还得倒腾几下？',
  '开会别叫我，|就说我出差了。',
  '你追的是我，|还是我的影子？'
 ],
 pat:[
  '你一直跟在后边，|是喜欢闻我的屁吗？',
  '打卡打三次，|你还没进门！',
  '新风系统坏啦，|怪我咯？',
  '离我屁股远点，|我要放大招了！',
  '这根尾巴，|你盯一路了吧？',
  '屁大点事儿，|还得抄送你？',
  '投屏连上没？|给你看鸡屁股！',
  '看清楚没？|这叫翘臀！',
  '闻着味儿来的？|鼻子比腿好使！',
  '别追那么紧，|我刚吃了红薯。'
 ],
 sing:[
  '咕咕哒，咕咕哒，|谁家{宠}追不上呀？',
  '这首《又加班》|送给身后的你。',
  '开会你静音，|我来独唱！',
  '跑调也比你|跑得快呀！',
  '键盘敲快点，|给我打个拍子。',
  '茶水间那位，|你来嚎两声？',
  '咯咯咯！|不好意思，笑场了。',
  '别写周报了，|跟我唱两句！',
  '下一首，|《全勤奖没了》。',
  '副歌都唱完了，|你还没跟上拍！'
 ],
 slow:[
  '你跑得可真慢，|{宠}！',
  '实习生转正了，|你还没到？',
  '你这速度，|是按小时收费？',
  '快点啊，|都快下班了！',
  '你这速度，|地毯都嫌痒。',
  '加油，{宠}！|快追上昨天的我了。',
  '迈哪只爪，|还得走审批？',
  '要不坐电梯吧，|它比你快。',
  '你慢慢挪，|我先打下班卡。',
  '快递都到了，|你怎么还在路上？'
 ],
 waiting:[
  '咖啡续三杯了，|你还没到？',
  '你请假了？|我没批呀！',
  '早知道等这么久，|我就带把椅子了。',
  '等我退休，|你能转正吗？',
  '怎么，|门禁没给你开？',
  '要我去前台|广播找你吗？',
  '别急，我数到三。|一、二、二点五……',
  '你迷路了？|看会议邀请啊！',
  '等你这会儿，|我年终奖都花了。',
  '你歇够没？|我都睡了一觉了。'
 ],
 dash:[
  '真以为我会等你？|骗你的！',
  '哟，交班啦？|那我下班啦！',
  '刚才是午休，|你还当真了？',
  '跑腿费找谁？|找财务呀！',
  '抓我呀！|哎，又够不着！',
  '追鸡申请，|驳回重写！',
  '领导来了，|装忙快跑！',
  '热身结束，|{宠}，吃灰吧！',
  '你还没转正，|我都跳槽啦！',
  '休息时间到！|继续看我屁股！'
 ],
 chair:[
  '累了就坐，|用不着脸先坐。',
  '椅子有五个轮，|你撞赢了吗？',
  '你是来抓鸡，|还是来应聘的？',
  '看上这工位了？|明天来上班！',
  '椅子都起飞了，|你还在地上？',
  '要不骑上它？|比你跑得快。',
  '椅子说了，|它不想跟你玩。',
  '这一下，|腰靠变脸靠了！',
  '撞坏了记你账上，|我可没推！',
  '好消息，{宠}，|你抓到椅子了！'
 ],
 bump:[
  '疼不疼？|我问的是家具。',
  '你这是敲门，|还是拆公司？',
  '咚！隔壁组|都以为下班了！',
  '你拿鼻子打卡，|考勤认吗？',
  '这下能报工伤吗？',
  '你先忙，|我看你俩挺投缘。',
  '再使点劲儿，|整栋楼就挪开了！',
  '你脑门这么硬，|开瓶盖一定行。',
  '别顶了，|它又没抢你饭碗。',
  '这事写进周报，|算一条业绩！'
 ],
 miss:[
  '抓鸡业绩，|本月继续挂零！',
  '你也来面试保洁？',
  '你刚才抱住的，|是个寂寞吧？',
  '就差一点！|我骗你的，差老远。',
  '空手汇报，|老板信你吗？',
  '谢谢你帮忙拖地，|{宠}！',
  '再扑一次，|我还没笑够。',
  '准头不错，|完美避开了我。',
  '抓了团空气，|记得交接啊！',
  '别急着起来，|地上凉快吧？'
 ],
 close:[
  '工位挨着就算了，|别贴着上班！',
  '跟这么紧，|报销单我没签？',
  '近看我更帅吧？',
  '别喘我脖子上，|怪热的！',
  '你先把口水|擦一擦行吗？',
  '别薅我尾巴，|刚做的造型！',
  '你是来催周报的？',
  '你敢伸爪，|我就敢蹲！',
  '别挤，会议室|还有把空椅子！',
  '你牙上还有菜，|我都看见了！'
 ]
}

// The HUD fits 13 full-width characters. Keep longer lines on their spoken pause.
export function captionText(text){
 const joined=text.replace(/\s*\n\s*/g,'')
 if(joined.length<=13)return joined
 const parts=text.split('\n')
 if(parts.length===2&&parts.every(s=>s.length<=13))return text
 return joined
}

// A split screen can contain two stations, a ride or both sides of the shoreline.
// Use the addressee's real position, never the leader's station number.
export function areaOf(r){
 if(r.transit)return -r.transit.id
 if(r.ride||r.zone==='coaster')return -1
 if(r.course)return r.course.zones[r.nav.i].wet?'sea':r.course.id
 return r.zone==='mall'?2:1
}

// Shuffle by pool, shared across the two views. A hidden candidate draws nothing.
export function makeDeck(random=Math.random){
 const decks=new Map()
 return (kind,pet,area=1,obstacle)=>{
  const pool=area===1?lines[kind]:area<0?rideLines[-area]:
   area==='sea'&&obstacle&&seaHits[obstacle]?seaHits[obstacle]:stations[area][kind]
  let deck=decks.get(pool)
  if(!deck){deck={left:[],last:-1};decks.set(pool,deck)}
  if(!deck.left.length){
   deck.left=pool.map((_,i)=>i)
   const first=area===1&&deck.last===-1?1:0
   for(let i=deck.left.length-1;i>first;i--){
    const j=first+Math.floor(random()*(i-first+1))
    ;[deck.left[i],deck.left[j]]=[deck.left[j],deck.left[i]]
   }
   if(deck.left[0]===deck.last)deck.left.push(deck.left.shift())
  }
  deck.last=deck.left.shift()
  return pool[deck.last].replace('{宠}',pet==='cat'?'胖猫':'胖狗').replace('|','\n')
 }
}

const reactions=['chair','bump','miss']
export function banter(random,say=makeDeck(random)){
 let race,actor,where,previous,current,until,nextWait,waitCount
 return (g,pet,clock=g.showTime)=>{
  const area=areaOf(g),gesture=trick(clock).id
  const now={impacts:g.impacts,misses:g.misses,waiting:!!g.taunt,dash:!!g.dash,gesture,
   near:g.distance<5.6,slow:g.distance>=12,stuck:g.stuck>.42}
  if(race!==g||pet!==actor||where!==area){
   const entering=race===g&&actor===pet
   previous={...now,waiting:false,gesture:'run',impacts:entering?previous.impacts:now.impacts}
   race=g;actor=pet;where=area
   until=nextWait=waitCount=0;current=null
  }
  const prev=previous
  previous=now
  if(g.flight){current=null;until=0;return null}
  function show(kind,seconds,obstacle){
   let text
   current={kind,get text(){return text??=say(kind,pet,area,obstacle)}}
   until=g.time+seconds
   if(now.waiting)nextWait=until+1.9
  }
  const free=g.time>=until,hit=g.impacts>prev.impacts
  if(area<0){
   if(hit)show('bump',2.55)
  }else if(g.misses>prev.misses)show('miss',2.45)
  else if(hit||now.stuck&&!prev.stuck&&g.time-g.hitTime>.8){
   const prop=area!=='sea'&&g.hitChair&&(area===1||hit&&g.tossTime===g.hitTime)
   const obstacle=hit&&area==='sea'&&g.seaHit?.impact===g.impacts?g.seaHit.kind:null
   show(prop?'chair':'bump',2.55,obstacle)
  }else if(now.dash&&!prev.dash)show('dash',2.05)
  else if(now.waiting){
   if(!prev.waiting){waitCount=0;nextWait=0}
   const finishingJoke=!free&&reactions.includes(current.kind)
   if(!finishingJoke&&g.time>=nextWait)show(waitCount++?'waiting':'slow',2.68)
  }else if(free){
   if(gesture!=='run'&&prev.gesture!==gesture){
    const kind=gesture==='flick'&&now.slow?'slow':gesture
    show(kind,gesture==='pat'?2.5:2.16)
   }else if(now.near&&!prev.near&&g.speed>4)show('close',1.92)
   else if(now.slow&&!prev.slow&&!g.stuck)show('slow',2.17)
  }
  return g.time<until?current:null
 }
}

// Give the actual mishap priority. A scripted gag can only play to someone
// in its own area and only once, even when its trigger lasts over five seconds.
export function chooseLine(game,runners,choices){
 const lastHit=r=>Math.max(r.hitTime,r.staffHit?.time??-10)
 let target=0
 if(choices[1]){
  const [a,b]=runners
  const rank=x=>x?.kind==='miss'?3:reactions.includes(x?.kind)?2:x?1:0
  const delta=rank(choices[1])-rank(choices[0])||lastHit(b)-lastHit(a)||b.distance-a.distance
  if(delta>0)target=1
 }
 const q=game.quip
 if(q?.end>game.time&&!reactions.includes(choices[target]?.kind)){
  const i=areaOf(runners[target])===q.area?target:runners.findIndex(r=>areaOf(r)===q.area)
  if(i>=0)return [q,i]
 }
 return [choices[target],target]
}

// One beak stroke per spoken character. Treat punctuation plus a line
// break as one breath, leaving time for the glance before and after.
export function delivery(text){
 const beats=[]
 let t=0
 for(const group of text.match(/[\p{L}\p{N}]|[^\p{L}\p{N}]+/gu)){
  if(!/[\p{L}\p{N}]/u.test(group)){t+=.27;continue}
  const length=.21+.023*(group.codePointAt(0)%4)
  beats.push({at:t,length,strength:.77+.075*(beats.length%4)})
  t+=length
 }
 const scale=Math.min(1,3.94/t)
 const end=.32+t*scale
 return age=>{
  const look=smooth(age/.31)*smooth((end+.42-age)/.42)
  const time=(age-.32)/scale
  let mouth=0
  for(const {at,length,strength} of beats){
   if(time<at)break
   if(time<at+length){
    mouth=strength*beat(time,at,.34*length,.59*length)
    break
   }
  }
  return {look,mouth}
 }
}

// Both views speak through a single bubble. Count only consecutive visible
// frames so aiming, pausing and the resume countdown cannot spend reading time.
export function caption(){
 let race,line,lastCue,visible=false
 return (game,dt,show,candidate,target)=>{
  if(game!==race){
   race=game;line=lastCue=null;visible=false
  }
  if(!show){visible=false;return null}
  if(visible&&line)line.age+=dt
  visible=true
  if(line&&line.age<5)return line
  if(candidate===lastCue)return line=null
  if(candidate&&candidate===game.quip)lastCue=candidate
  line=candidate?{kind:candidate.kind||'taunt',text:candidate.text,target,age:0}:null
  return line
 }
}
