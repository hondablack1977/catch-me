// One ID per punchline. A local setup and its neutral alternative always
// spend the same ID, even if the next round starts at a different station.
const common=[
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
 '放我一马，|我明早叫你起床！',
 '我认输！|你怎么还在切葱？',
 '别叫外卖了，|我自己送上门了！',
 '我有个好主意，|咱们去吃鱼吧！',
 '刚才谁骂你来着？|我帮你找那只鸡！',
 '轻点儿！我这身肉|跑得可紧实了！',
 '我拿尾巴换条命，|挑个喜欢的颜色！',
 '要不你再松次手？|我想学你那一扑。'
]
// Station, local setup, neutral setup, shared punchline.
const local=[
 [1,'给我留只翅膀，','明早还有早班，','我还得打卡呢！'],
 [1,'辞职信我现在就写，','我要写封求饶信，','能借根毛签字吗？'],
 [1,'把我放复印机上，','等我找只替身，','你带走那份行吗？'],
 [1,'加班我都认了，','当闹钟我都认了，','能包饭不包我吗？'],
 [2,'吊牌还在呢，','我连毛都没掉，','七天能退吧？'],
 [2,'扫码前请注意，','吃之前请注意，','本鸡含有大量嘴硬。'],
 [2,'购物袋漏了个洞！','爪缝这么小？','再大一点我就能走了。'],
 [2,'买一送一行吗？','我再送你个蛋，','明早找我妹拿！'],
 [3,'蒸笼给我留着，','给我找个盖子，','我想独自焖一会儿。'],
 [3,'主桌那位点的鸡？','谁点的全鸡？','他认识我妈！'],
 [3,'桌布我给你铺回去，','我把毛都捡回去，','咱当没开过席。'],
 [3,'菜单上那张照片，','你要找的那只烧鸡，','是我二舅啊！'],
 [4,'让我回树洞一趟，','让我回窝里一趟，','还有半句狠话没说完。'],
 [4,'我给草坪捉虫，','我发誓只吃虫，','留我一条鸡命吧！'],
 [4,'喷泉已经洗过了，','我昨晚刚洗过澡，','别再给我焯水了！'],
 [4,'野餐篮给我看看，','把盖子揭开看看，','里面有我亲戚吗？'],
 [5,'金牌给你，','第一名归你，','鸡腿能留给我吗？'],
 [5,'跑步机能倒转吗？','时间能倒着走吗？','我想收回那声嘲笑。'],
 [5,'教练，我申请换项！','咱换个项目比吧！','比谁单脚站着睡。'],
 [5,'球可以拍，','拍两下就得了，','我可弹不起来！'],
 [6,'鲸鱼都没吃我，','黄鼠狼都放过我了，','你就不能忍忍？'],
 [6,'头盔别摘！','别按我脑袋！','鸡冠一瘪就不帅了。'],
 [6,'刚才那串泡泡，','刚才那声怪响，','你就当我打了个嗝。'],
 [6,'章鱼有八条腿，','你都四条腿了，','还惦记我这两条？'],
 [7,'导演，喊卡呀！','快喊停啊！','这口是真咬！'],
 [7,'替身去哪儿了？','刚才说好轮流的！','挨抓这段该他上！'],
 [7,'这条能重拍吗？','再来一遍行不行？','我刚才闭眼了！'],
 [7,'剧本最后一页呢？','这就想吃掉我？','我明明还有续集！'],
 [8,'夹爪都松三次了，','你都赢了，','你也松一次呗？'],
 [8,'奖品区随便挑！','想要啥你尽管说！','这只鸡是样品！'],
 [8,'再投一个币嘛，','给我续条命嘛，','这次我保证闭嘴！'],
 [8,'那只假鸡也有毛，','那边还有一只鸡，','抓它还能送电池！']
]
export const pleas=[
 ...common.map(text=>({station:0,text})),
 ...local.map(([station,here,away,end])=>({station,text:here+'|'+end,neutral:away+'|'+end}))
]
export const pleaKey='catch.pleas.v1'
export function makePleas(random=Math.random,storage){
 let used=[]
 if(storage===undefined){
  try{storage=globalThis.localStorage}catch{}
 }
 return station=>{
  // Refresh on each win so that alternating tabs share the same history.
  if(storage)try{
   const saved=JSON.parse(storage.getItem(pleaKey)??'[]')
   if(Array.isArray(saved)&&new Set(saved).size===saved.length&&
      saved.every(i=>Number.isInteger(i)&&i>=0&&i<pleas.length))used=saved
  }catch{}
  const last=used.at(-1)
  if(used.length===pleas.length)used=[]
  const remaining=pleas.map((_,i)=>i).filter(i=>i!==last&&!used.includes(i))
  // Sample without replacement. If one station is played repeatedly, use
  // neutral setups for the remaining jokes instead of restarting the deck.
  const matching=remaining.filter(i=>!pleas[i].station||pleas[i].station===station)
  const pool=matching.length?matching:remaining
  const id=pool[Math.floor(random()*pool.length)]
  used.push(id)
  try{storage?.setItem(pleaKey,JSON.stringify(used))}catch{storage=null}
  const card=pleas[id]
  return (card.station&&card.station!==station?card.neutral:card.text).replace('|','\n')
 }
}
