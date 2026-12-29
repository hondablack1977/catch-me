// The carried article is also the source of each spill and the runner's sight gag.
const ensembles={
 3:['tray','dim','teapot'],
 4:['balloons','kite','picnic','balloons','gardener','artist','balloons','gardener','kite','gardener','kite','balloons','artist','balloons','picnic','balloons','cone','balloons','kite','balloons'],
 5:['fan','fan','towel','towel','towel','weight','towel','bottle','bottle','bottle','hoops','racket','racket','weight','weight','bowling','towel','fan','towel','towel'],
 6:['keeper','diver',,,,,,,'guide','guide','diver',,,,,,,,'keeper','guide'],
 7:['director','camera','makeup','actor','actor','camera','camera','director','actor','camera','director','actor','camera','makeup','sound','actor','camera','camera','director','director'],
 8:['ticket','coin','stick','wheel','stick','plush','hammer','plush','plush','stick','coin','coin','stick','hammer','candy','capsule','ticket','ticket','plush','ticket']
}
export const incident={
 tray:'主菜先上头！',dim:'包子全开花！',teapot:'茶水续到头上了！',stool:'圆凳翻了个跟头！',
 balloons:'一束气球全放飞了！',kite:'风筝缠上尾巴！',picnic:'三明治夹住脸！',gardener:'花盆变礼帽！',artist:'踩翻了调色盘！',cone:'甜筒反扣！',
 fan:'应援棒打成了结！',towel:'毛巾蒙头！',bottle:'补水变成了淋浴！',weight:'哑铃片滚了一地！',hoops:'被篮球盖帽了！',racket:'满天羽毛球！',bowling:'全倒，保龄球算你的！',
 keeper:'小鱼排队上头！',guide:'导览图糊脸！',diver:'面镜戴反了！',
 director:'脑袋打板，重来！',camera:'胶片绕了一圈！',actor:'假胡子认错了人！',makeup:'粉扑炸开啦！',sound:'麦克风套飞了！',
 coin:'代币掉了一路！',ticket:'彩票卷成了围巾！',plush:'玩偶抱紧不撒手！',stick:'摇杆帽弹走啦！',wheel:'方向盘自己跑了！',hammer:'地鼠反击！',candy:'彩糖下雨啦！',capsule:'扭蛋开出小黄鸭！'
}
export function role(id,i,variant=0){
 if(id===3)return i>=12&&i<=16?'dim':i===5||i===11?'teapot':'tray'
 const primary=ensembles[id][i]
 if(!primary)throw Error('No dry ensemble '+id+'/'+i)
 if(!variant)return primary
 if(id===4&&primary==='balloons')return ['cone','picnic','kite'][i%3]
 if(id===5)return i===10?'hoops':i===15?'bowling':i===11||i===12?'racket':i%2?'bottle':'fan'
 if(id===6)return i===1||i===10?'diver':'keeper'
 if(id===7)return i===13?'makeup':i%2?'director':'camera'
 return id===8?['coin','plush','ticket','capsule'][i%4]:primary
}
export function dress(t){
 for(const q of t.zones)if(!q.wet){
  q.role=role(t.id,q.i)
  const counts=[0,0]
  for(const path of q.paths)for(const p of path.pins)p.role=mishap(t.id,q,p)
  for(const o of q.items){
   const person=o.kind==='guest',v=counts[+person]++%2
   o.role=o.kind==='stool'?'stool':role(t.id,o.i,v)
   if(o===t.crossing?.o)o.role=[,,,'dim','picnic','hoops','diver','camera','plush'][t.id]
  }
  q.trick=q.items.find(o=>o.k===q.pick&&o.kind!=='guest'&&o.m>=q.route.len*.35)
 }
}
// A set piece can have a different cause from a pedestrian in the same room.
export function mishap(id,q,p){
 const i=q.i
 if(id===3)return i===13?'noodle':i===16?'suds':i===17?'cream':i===4?'peach':i===14?'dim':q.role
 if(id===4){
  if(i===10)return 'acorn'
  if(i>=6&&i<=9||i===14||i===15)return 'splash'
  if(i===3||i===17)return 'paw'
  if(i===0||i===18||i===19)return 'hay'
 }
 if(id===5)return i===12?'pong':i===13||i===14?'towel':i===19?'bottle':q.role
 if(id===6)return i===0||i===18?'keeper':i===1||i===10?'diver':q.role
 if(id===7)return i===10||i===17?'toycar':i===16?'smoke':i===1||i===2?'rain':q.role
 if(id===8)return i===10||i===11?'marble':i===13?'skittle':i===18?'ticket':q.role
 return q.role
}
Object.assign(incident,{
 noodle:'拉面变刘海！',suds:'洗碗泡泡糊脸！',cream:'戴上奶油帽！',peach:'寿桃滚下来了！',
 acorn:'橡果帽，扣稳啦！',splash:'接了一头水！',paw:'爪印盖章！',hay:'草垛变鸟窝！',pong:'乒乓球开锅啦！',toycar:'模型车骑上头了！',smoke:'烟饼冒烟了！',rain:'雨棚积水全倒下来了！',marble:'弹珠在头上绕圈！',skittle:'瓶子排队倒了！'
})
