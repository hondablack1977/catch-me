import {lobby,portraits} from './lobby'
import {Circuit} from './circuit.mjs'
import {names,titles} from './tracks.mjs'
import {awards} from './finale'
import {officeLanding,theatre} from './theatre'
import {display,overview} from './dashboard'
import {blocked} from './world.mjs'
import {Journey,first,foyer,practice} from './journey.mjs'
import {gate,windowZ,plans,offset,inLobby,departure} from './course.mjs'
import {cityRenderer,followTrack} from './live'
import {tip,status,mini} from './guide.mjs'
import {Recording} from './recording.mjs'
import {spills} from './spills'
import {inputs,label} from './controls'
import {Duo,controls} from './duo.mjs'
import {employees,frameImpact} from './employees'
import {makePleas} from './pleas.mjs'
import {banter,chooseLine,caption,captionText,delivery,makeDeck} from './banter.mjs'
import {loosePaper} from './loosePaper'
import {trick} from './performance.mjs'
import {targetRadius,orbRadius,inside,present} from './pounce.mjs'
import * as T from 'three'
import {Chase,clamp,wrap} from './sim.mjs'
import {walls,screens,rooms,doors,hurdles,solids,nearby,touches,clearance,seats} from './world.mjs'
import {path,point,stages,length} from './path.mjs'
import {smooth} from './pounce.mjs'
import {enable,toggle,click,feedback} from './sound'
import {accents,pawFX,scuffs} from './accents'
import {actor,loadModels} from './actor'
import {office} from './office'
const $=id=>document.getElementById(id)
async function boot(){
await loadModels()
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.06,520)
scene.background=new T.Color(0xfce8d3);scene.fog=new T.Fog(0xfce8d3,12,30)
const sky=new T.HemisphereLight(0xf7fcff,0xfbe0d0,1.39),sun=new T.DirectionalLight(0xfff5e2,1.52)
sun.castShadow=true
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00022;sun.shadow.normalBias=.018
scene.add(sky,sun,sun.target)
const rim=new T.DirectionalLight(0xe4f5ff,.92)
rim.position.set(-.8,1,-1.8);scene.add(rim)
const officeSet=new T.Group()
scene.add(officeSet)
const room=office(officeSet),dog=actor('corgi'),cat=actor('cat'),chick=actor('chicken')
const workers=employees(officeSet)
scene.add(cat.root,dog.root,chick.root)
$('sound').onclick=()=>{
 $('sound').blur();const on=toggle();$('sound').textContent=on?'声音 开':'声音 关'
 $('sound').setAttribute('aria-pressed',String(on));click()
}

function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.2));renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
resize();addEventListener('resize',resize)
const marker=new T.Mesh(new T.ConeGeometry(.22,.38,4),new T.MeshBasicMaterial({color:0xfe4729,depthTest:false}))
marker.renderOrder=5;marker.rotation.x=Math.PI;scene.add(marker)
// A live side angle makes gestures legible even if the runner is far ahead.
const portrait=new T.Scene(),portraitCam=new T.OrthographicCamera(-.64,.64,.53,-.53,.05,5)
const portraitBird=actor('chicken')
portrait.add(portraitBird.root,sky.clone())
const light=new T.DirectionalLight(0xfff6df,1.9)
light.position.set(2,4,3)
portrait.add(light)
portraitCam.position.set(.32,.66,2);portraitCam.lookAt(0,.39,0)
const reply=makePleas(),say=makeDeck()
const expressions={
 taunt:[0xa3e1d4,0],flick:[0xffdaa3,1.16],pat:[0xffc4a5,-2.08],
 sing:[0xb5e1ed,-.84],run:[0xffdc93,-.69]
}
const pane=$('taunt'),displayCaption=caption()

const portraitFX=accents(portrait)
const closeup={p:{x:0,y:0,z:0},b:{x:0,y:-.19,z:0},hitTime:-10,time:0}
let spoken,phrase,sideOfBird,plea
function updateTaunt(show,dt){
 pane.hidden=!show||count>0||!!game.flight
 const runners=players()
 const lines=show&&count<=0?runners.map((r,i)=>views[i].line(r,pets()[i].id,game.showTime)):[]
 const [candidate,target]=chooseLine(game,runners,lines)
 const line=displayCaption(game,dt,!pane.hidden,candidate,target)
 pane.lastElementChild.textContent=dual&&line?'撒旦 → '+(line.target+1)+'P':'撒旦'
 if(pane.hidden)return
 pane.firstElementChild.hidden=!line
 if(!line)return
 const b=game.b,p=players()[line.target].p
 if(spoken!==line){
  spoken=line
  phrase=delivery(line.text)
  // Choose one shoulder for the whole phrase, even if the players cross.
  const lateral=(p.x-b.x)*Math.cos(b.yaw)-(p.z-b.z)*Math.sin(b.yaw)
  sideOfBird=Math.abs(lateral)>.06?Math.sign(lateral):line.target?1:-1
  pane.firstElementChild.textContent=captionText(line.text)
  pane.dataset.kind=line.kind
 }
 const speech=phrase(line.age)
 // The waiting bird already turns its whole body toward the chaser.
 const facing=wrap(Math.atan2(p.x-b.x,p.z-b.z)-b.yaw-game.turn)
 const back=sideOfBird*2.39
 const turned=smooth(Math.abs(game.turn)/2.3)
 speech.yaw=back*(1-turned)+clamp(facing,-.62,.62)*turned
 return speech
}
function drawTaunt(speech){
 if(pane.hidden)return
 const move=trick(game.showTime)
 const mode=game.taunt?'taunt':move.id
 const [color,base]=expressions[mode]
 if(pane.dataset.mode!==mode){
  pane.dataset.mode=mode
  portrait.background=new T.Color(color)
 }
 const look=speech?.look||0
 const angle=look?base+wrap(.16-.84*speech.yaw-base)*look:base
 const zoom=1+.30*look
 if(portraitCam.zoom!==zoom){
  portraitCam.zoom=zoom
  portraitCam.updateProjectionMatrix()
 }
 // Leave room for the crest on whichever side the head leans out.
 portraitCam.position.x=.32-(speech?.yaw||0)*.018*look
 portraitCam.position.y=.66+.12*look
 const {left,top,width,height}=pane.getBoundingClientRect()

 const y=innerHeight-top-height
 portraitBird.pose({x:0,y:0,z:0},angle,0,game,speech)
 closeup.showTime=game.showTime;closeup.taunt=game.taunt
 closeup.b.yaw=angle;closeup.b.y=move.id==='sing'?-.27:0
 portraitFX(closeup,true)
 renderer.setViewport(left,y,width,height)
 renderer.setScissor(left,y,width,height);renderer.setScissorTest(true)
 renderer.render(portrait,portraitCam)
 renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
}
const select=$('start')
let drawCity
let fieldRender
const award=awards(scene)
names.forEach((n,i)=>select.add(new Option('0'+(i+1)+'　'+n,i+1)))
select.value='1'
let soloCat=false,dual=false,swapped=false,side=false,game=new Duo(),state='menu',last=0,debt=0,count=0,showcase=0
const pets=()=>swapped?[cat,dog]:[dog,cat]
const petInfo={corgi:{name:'毛豆',breed:'直道强 · 漂移快'},cat:{name:'草莓',breed:'起步快 · 转弯灵'}}
const info=i=>petInfo[pets()[i].id]
const views=[0,1].map(i=>{
 const root=$('view').content.firstElementChild.cloneNode(true)
 root.classList.add(i?'two':'one')
 root.querySelector('.rival').classList.add(i?'one':'two')
 $('hud').insertBefore(root,$('shared'))
 return {root,cam:new T.PerspectiveCamera(58,1,.06,520),fx:accents(scene),puffs:pawFX(scene),marks:scuffs(scene),line:banter(Math.random,say)}
})
const players=()=>game.runners||[game]
const ready=[false,false]
let tape,replay,finish
function alignViews(){
 for(const [i,r] of players().entries())Object.assign(views[i],{heading:r.heading,lift:0,car:null,desk:0,jam:0,shown:null,rush:0})
}
function stopReview(){
 if(!replay)return
 game=tape.game
 state=game.mode
 dual=finish.dual;swapped=finish.swapped
 $('reel').hidden=$('hud').hidden=true
 $('tools').hidden=$('cover').hidden=false
 $('champ').hidden=false;$('plea').hidden=state!=='win'
 document.body.classList.remove('play')
 replay=null;debt=0
 document.activeElement.blur()
}
$('review').onclick=()=>{
 if(!tape||replay||!['lost','win'].includes(state))return
 finish={dual,swapped}
 replay=tape.player()
 game=replay.sim
 swapped=tape.game.swapped;dual=game.dual??!!game.runners
 state='review';count=debt=0
 $('champ').hidden=$('cover').hidden=$('plea').hidden=$('tools').hidden=true
 $('reel').hidden=$('hud').hidden=false
 $('hud').classList.toggle('solo',!dual)
 views[1].root.hidden=!dual
 document.body.classList.add('play')
 $('bar').style.transform='scaleX(0)'
 $('reelTitle').textContent='正在准备回放…'
 $('hold').textContent='暂停'
 document.activeElement.blur()
}
$('leave').onclick=stopReview
$('hold').onclick=()=>{
 replay.paused=!replay.paused
 $('hold').textContent=replay.paused?'继续':'暂停'
}
function playback(dt){
 const p=replay
 if(!p.started){
  const until=performance.now()+9
  while(p.tick<p.begin&&performance.now()<until)p.advance(Math.min(24,p.begin-p.tick))
  if(p.tick<p.begin)return
  p.started=true;p.rest=0
  alignViews()
  $('reelTitle').textContent='精彩回放　0.5×'
 }
 if(!p.paused){
  debt+=dt*60
  const steps=Math.floor(debt)
  p.advance(steps);debt-=steps
  if(p.tick===p.end)p.rest+=dt
 }
 $('bar').style.transform='scaleX('+((p.tick-p.begin)/(p.end-p.begin))+')'
 if(p.rest>.9){stopReview();draw(0);return}
 draw(p.paused?0:dt*.5)
}

function refresh(){
 const choosing=state==='menu'
 document.body.classList.toggle('choosing',choosing)
 $('lineup').hidden=$('picks').hidden=$('prompt').hidden=!choosing
 $('prompt').textContent=dual?'点选 1P 角色，另一位归 2P':'点选毛豆或草莓'
 for(const id of ['corgi','cat']){
  const el=$(id),first=id===pets()[0].id
  el.setAttribute('aria-pressed',String(first))
  el.dataset.pair=String(dual)
  el.querySelector('b').textContent=first?'1P':dual?'2P':''
 }
 const paused=state==='pause',again=state==='win'||state==='lost'
 $('again').hidden=$('ending').hidden=$('review').hidden=!again
 document.body.classList.toggle('result',again)
 $('champ').hidden=$('stamps').hidden=!again
 document.body.classList.toggle('paused',paused)
 $('mode').hidden=$('seats').hidden=$('sub').hidden=$('tools').hidden=paused
 $('dual').setAttribute('aria-pressed',dual)
 $('solo').setAttribute('aria-pressed',!dual)
 $('settings').hidden=!choosing
 $('side').hidden=!dual
 $('side').textContent=side?'换回起跑位':'换起跑位'
 $('ready1').hidden=!dual
 for(let i=0;i<2;i++){
  const seat=$('ready'+i),key=n=>label(i,n)
  seat.disabled=choosing
  seat.setAttribute('aria-pressed',ready[i])
  seat.querySelector('b').textContent=(i+1)+'P'+(choosing?'':'　'+info(i).name)
  seat.querySelector('span').textContent=info(i).breed
  const hints=seat.querySelector('small')
  if(choosing){
   const drive=(i?[0,1,2,3]:[0,2,1,3]).map(key).join('')
   hints.replaceChildren(...[drive+' 驾驶',key(4)+' 漂移',key(6)+' 俯身',key(5)+' 跳跃 / 飞扑'].map(text=>{
    const item=document.createElement('i');item.textContent=text;return item
   }))
  }else hints.innerText=[key(0)+' '+key(2)+' '+key(1)+' '+key(3)+'　驾驶',key(4)+' 漂移　'+key(6)+' 俯身',key(5)+'　跳跃 / 飞扑'].join('\n')
  seat.querySelector('strong').textContent=choosing?'':ready[i]?'✓ 已就绪':'按 '+key(5)+ ' 确认重开'
 }
 $('go').textContent=paused?'继续游戏':again?'返回选角　→':'开始抓捕'
 $('sub').textContent=state==='restart'?(dual?'请双方按键确认重开，按 Esc 取消。':'按'+label(0,5)+'确认重开，按 Esc 取消。'):
  '光球完全进圈时，按自己的跳跃键抓住撒旦！'
 if(state==='restart'){$('mode').hidden=true;$('go').textContent='取消重开'}
 $('back').hidden=!paused
}
function panel(text){
 document.body.classList.remove('play')
 $('cover').hidden=false;$('hud').hidden=$('pause').hidden=true
 if(state==='menu')$('title').innerHTML='来抓<em>我呀！</em>'
 else $('title').textContent=text
 ready.fill(false);refresh()
 if(state==='pause')$('go').focus({preventScroll:true})
}
function clear(){
 if(state==='play')tape.input(0,null)
 else if(!replay)for(const r of players())r.keys.clear()
}
function start(){
 enable();click();document.activeElement.blur()
 const resume=state==='pause'
 if(!resume){
  game=new Circuit(+select.value,dual,side)
  game.side=side;game.swapped=swapped
  tape=new Recording(game)
  alignViews()
  $('plea').hidden=true
 }
 $('cover').hidden=true;$('hud').hidden=$('pause').hidden=false
 $('hud').classList.toggle('solo',!dual)
 views[1].root.hidden=!dual
 $('tools').hidden=false
 document.body.classList.remove('choosing','paused')
 document.body.classList.add('play')
 count=resume?.75:1.65;debt=0;state='play';ready.fill(false)
}
function pause(blur){
 if(replay){if(blur){replay.paused=true;$('hold').textContent='继续'}else stopReview();return}
 if(state==='play'){clear();state='pause';panel('休息一下')}
 else if(!blur&&state==='pause')start()
 else if(!blur&&state==='restart'){select.value=String(game.origin);side=game.side;swapped=game.swapped;state='pause';panel('休息一下')}
}
function restart(){
 if(state!=='play')return
 clear();state='restart';panel('重新起跑？')
}
function end(){
 clear();state=game.mode
 const won=state==='win'
 const who=dual&&won?game.winners.length===2?'一起抓到啦！':(game.winners[0]+1)+'P 抓到啦！':'抓到啦！'
 panel(won?who:'撒旦获胜！')
 $('stamps').innerHTML=game.visited.map(id=>'<b>'+names[id-1]+'</b>').join('')
 $('sub').textContent='用时 '+(game.real??game.time).toFixed(1)+' 秒　'+players().map((r,i)=>info(i).name+'跑了 '+Math.round(r.travel)+' 米').join('　')
 if(dual){
  $('sub').style.whiteSpace='pre-line'
  $('sub').textContent+='\n'+players().map((r,i)=>info(i).name+' '+(game.winners.includes(i)?'命中':r.flight?.result==='late'?'慢一步':'失手 '+(r.misses+Number(!!r.flight&&r.flight.result!=='escaped'))+' 次')).join(' · ')
 }
 if(won){
  const line=reply(game.station)
  $('plea').textContent=line
  plea=delivery(line)
  $('plea').hidden=false
 }
}
function returnMenu(){
 state='menu';$('plea').hidden=true;panel('来抓我呀！');document.activeElement.blur()
}
$('back').onclick=returnMenu
function choose(i){
 if(state!=='restart'||i&&!dual)return
 document.activeElement.blur()
 ready[i]=!ready[i];refresh()
 if(ready[0]&&(!dual||ready[1]))start()
}
function configure(){
 ready.fill(false);document.activeElement.blur();refresh()
}
$('ready0').onclick=()=>choose(0);$('ready1').onclick=()=>choose(1)
for(const id of ['corgi','cat'])$(id).onclick=()=>{
 swapped=id==='cat'
 if(!dual)soloCat=swapped
 configure()
}
$('side').onclick=()=>{side=!side;configure()}
function setMode(pair){
 if(dual===pair)return
 dual=pair
 swapped=dual?false:soloCat
 configure()
}
$('dual').onclick=()=>setMode(true)
$('solo').onclick=()=>setMode(false)
select.onchange=configure
$('go').onclick=()=>{
 if(state==='pause'||state==='menu')start()
 else if(state==='restart')pause(false)
 else returnMenu()
}
$('pause').onclick=()=>pause(false)
$('again').onclick=()=>{returnMenu();start()}
$('ending').onclick=()=>{showcase=0;document.activeElement.blur()}
$('full').onclick=async()=>{$('full').blur();if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
document.addEventListener('fullscreenchange',()=>$('full').textContent=document.fullscreenElement?'退出全屏':'全屏')
inputs({clear,pause,restart,refresh,action(i,n,down,stamp){
 if(replay||!dual&&i)return
 if(state==='menu')return
 if(state==='pause'){if(down&&n===5)start();return}
 if(state!=='play'){if(down&&n===5){if(['win','lost'].includes(state))returnMenu();else choose(i)}return}
 if(count>0&&n===5)return
 const key=controls[0][n]
 tape.input(i,key,down,stamp,views[i].shown)
}})
refresh()
const map=$('map').getContext('2d')
function minimap(){
 if(players().some(r=>r.course||r.transit)){$('elapsed').textContent=overview(map,game);return}
 const waiting=game.extended&&players().every(r=>r.zone==='office')
 if(game.extended&&!waiting){$('elapsed').textContent=mini(map,game);return}
 map.clearRect(0,0,400,250)
 map.save();map.translate(24,5);map.scale(2.75,2.75)
 for(const o of walls.concat(screens)){map.fillStyle='#c4e1e5';map.fillRect(o.left,o.top,Math.max(.59,o.w),Math.max(.59,o.l))}
 for(const o of solids)if(o.w>3&&o.l>.6){map.fillStyle='#98c2c57f';map.fillRect(o.left,o.top,o.w,o.l)}
 if(waiting){
  map.fillStyle='#ffda50'
  map.fillRect(gate.x-3,windowZ-1.1,6,2.2)
 }else{
  map.beginPath()
  map.moveTo(game.b.x,game.b.z);for(const p of path)if(p.d>game.c)map.lineTo(p.x,p.z)
  map.strokeStyle='#8baeb2';map.lineWidth=.5;map.stroke()
  map.beginPath()
  for(let d=game.c;d<Math.min(game.c+23,length);d+=.4){let p=point(d);map.lineTo(p.x,p.z)}
  map.strokeStyle='#ffce3b';map.lineWidth=1.15;map.stroke()
 
  const b=game.b
  map.beginPath();map.arc(b.x,b.z,2.5,0,Math.PI*2);map.fillStyle='#ff4d32';map.fill()
 }
 for(const [i,{p}] of players().entries()){
  map.save();map.translate(p.x,p.z);map.rotate(-p.yaw)
  map.beginPath();map.moveTo(0,3.3);map.lineTo(2.1,-2);map.lineTo(0,-1);map.lineTo(-2.1,-2);map.closePath()
  map.strokeStyle='#fff7d4';map.lineWidth=.6;map.stroke();map.fillStyle=i?'#ff8351':'#32e6c0';map.fill()
  map.restore()
 }
 map.restore()
 $('elapsed').textContent=waiting?'前台 · 出口窗':(game.real??game.time).toFixed(1)+' 秒 · 剩 '+Math.max(0,Math.ceil(departure-game.c))+' m'
}
const projection=new T.Vector3()
function chairAhead(g){
 const {p}=g
 if(!g.grounded||g.speed<2)return false
 const dx=Math.sin(g.heading),dz=Math.cos(g.heading)
 // Probe the actual heading to include strays on a free-driving line.
 for(const o of nearby(p.x+dx*3.6,p.z+dz*3.6,g.crowd.layout)){
  if(!o.chair||o.bottom>0||o.y<=p.y)continue
  const x=o.x-p.x,z=o.z-p.z,forward=x*dx+z*dz
  if(forward>1.1&&forward<6.9&&Math.abs(x*dz-z*dx)<.7)return true
 }
 return false
}
const pursuitTips={
 cool:'扑空了，恢复中',air:'落地后再扑',low:'松开俯身，准备飞扑',level:'追到同一高度',
 behind:'迎面堵截，或绕到身后追',speed:'加速追上撒旦',aim:'转向撒旦',blocked:'前方有遮挡，绕过去',follow:'跟紧，马上飞扑！'
}
function hud(view,g,i,width,sheet){
 const {root,cam,heading}=view,p=g.p,f=g.flight
 const el=key=>root.querySelector('.'+key)
 const jump=label(i,5)
 root.classList.toggle('focus',!!f)
 view.shown=f?.active&&count<=0?f:null
 const offset=view.shown?present(f):f?.offset
 if(view.shown){f.shown=offset;f.early=f.approaching}
 el('aim').hidden=!f||!(f.active||(f.result==='hit'||f.result==='miss')&&f.elapsed<.14)
 el('timer').hidden=!f?.active
 if(f){
  const aim=el('aim'),ball=el('orb')
  // Project the centre of the animated body, including its crouch and vertical bounce.
  const body=sheet?.target||chick.root.children[0]
  projection.set(0,.42,.09).applyMatrix4(body.matrixWorld).project(sheet?.cam||cam)
  const room=width*(1-Math.abs(projection.x))/2-5
  const r=Math.min(52,innerHeight*.055,width*.081,Math.max(8,room/3.9))
  aim.style.left=(projection.x+1)*width/2+'px'
  aim.style.top=(1-projection.y)*innerHeight/2+'px'
  aim.style.setProperty('--r',targetRadius*r+'px')
  aim.style.setProperty('--track',7.3*r+'px')
  aim.classList.toggle('in',inside(offset))
  ball.style.width=ball.style.height=2*r*orbRadius+'px'
  ball.style.transform='translateX('+r*offset+'px)'
  el('timer').firstElementChild.style.transform='scaleX('+f.left+')'
  el('cue').hidden=count>0
  el('cue').textContent=f.result==='hit'?'正中靶心！':f.result==='late'?'对手先抓到了！':f.result==='escaped'?'它溜了！快追！':f.result==='timeout'?'慢了一步！':f.tangle?'扑空了！撞个满怀':f.result==='blocked'?'被挡住了，继续追！':f.result?(f.early?'扑空了！按早了':'扑空了！按晚了'):f.active?'光球完全进圈时，按 '+jump:f.front?'迎面截住了！准备飞扑':'准备飞扑'
  return
 }
 if(sheet?.custom){display(game,g,view,i,width,count,info(i));return}
 if(sheet){
  el('status').querySelector('b').textContent=(i+1)+'P · '+info(i).name
  el('status').querySelector('small').textContent=status(g)
  el('speed').textContent=Math.round((g.zone==='mall'&&g.groundSpeed!=null?g.groundSpeed:Math.abs(g.speed))*3.6)+' km/h'
  el('gap').textContent=!g.ride&&g.p.deck!==g.b.deck?(g.b.deck===1?'撒旦已下楼':'撒旦还在楼上'):g.ride?'目标'+['右','中','左'][g.ride.target+1]+'道':'距撒旦 '+g.distance.toFixed(1)+' m'
  el('cue').textContent=tip(g,game,jump).replace('Shift',label(i,4)).replace('按住 C','按住 '+label(i,6))
  if(game.winners.length)el('cue').textContent='对手抓到了！'
  el('cue').hidden=!el('cue').textContent||count>0
  const rival=el('rival'),ptr=el('pointer')
  rival.hidden=true;ptr.hidden=true
  if(g.zone==='mall'){
   projection.set(g.b.x,g.b.y+1.1,g.b.z).project(cam)
   const a=wrap(Math.atan2(g.b.x-p.x,g.b.z-p.z)-heading)
   ptr.hidden=p.deck!==g.b.deck||projection.z<1&&Math.abs(projection.x)<.92&&Math.abs(projection.y)<.94&&g.distance<23
   ptr.style.left=(.5-.4*Math.sin(a))*width+'px'
   ptr.style.top=(.5-.31*Math.cos(a))*innerHeight+'px'
   ptr.style.transform='translate(-50%,-50%) rotate('+(-a)+'rad)'
   if(dual&&game.runners[1-i].zone==='mall'&&game.runners[1-i].p.deck===p.deck){
    const q=game.runners[1-i].p
    projection.set(q.x,q.y+1.16,q.z).project(cam)
    rival.hidden=projection.z>=1||Math.abs(projection.x)>.95||Math.abs(projection.y)>.85
    rival.textContent=(2-i)+'P'
    rival.style.left=(.5+.5*projection.x)*width+'px'
    rival.style.top=(.5-.5*projection.y)*innerHeight+'px'
   }
  }
  return
 }
 const area=rooms.find(r=>p.x>=r.x&&p.x<=r.x+r.w&&p.z>=r.z&&p.z<=r.z+r.l)
 el('status').querySelector('b').textContent=(i+1)+'P · '+info(i).name
 el('speed').textContent=Math.round(Math.abs(g.speed)*3.6)+' km/h'
 el('status').querySelector('small').textContent=area?.name||(p.z>80?'正门':p.z>60?'前台大厅':p.x<61?'青区':p.x>67?'珊瑚区':'绿岛')
 const exit=game.extended&&g.zone==='office'
 const target=exit?{x:gate.x,z:windowZ,y:1.27}:marker.position
 const range=exit?Math.hypot(gate.x-p.x,windowZ-p.z):g.distance
 el('gap').textContent=exit?'出口窗 '+range.toFixed(1)+' m':g.taunt&&g.gap>g.distance+1?'绕行 '+Math.round(g.gap)+' m':'距撒旦 '+g.distance.toFixed(1)+' m'
 const hit=g.staffHit
 let cue=''
 if(hit&&g.time-hit.time<.75)cue='撞人减速　'+Math.round(hit.before*3.6)+' → '+Math.round(hit.after*3.6)+' km/h'
 else if(g.taunt)cue='撒旦在等你，快追！'
 else if(g.dash)cue='撒旦又跑了！'
 else if(g.escape&&g.distance<12)cue='撒旦加速突围！'
 else if(g.fromWheel!=null&&g.time-g.fromWheel<1.2)cue='正门直行 · 绕过前台'
 else if(g.cool>.65)cue='扑空了，继续追！'
 else if(g.time-g.tossTime<.65)cue='转椅起飞！'
 else if(g.bump)cue='转向绕开 · S 倒退'
 else if(g.drift)cue=g.drift>.35?'松开 Shift 加速':'漂移中'
 else if(g.boost)cue='出弯加速！'
 else if(g.low)cue='低身穿行'
 else if(chairAhead(g))cue='转椅挡路！撞飞它，或按空格跳过'
 else if(area?.name.startsWith('会议室')&&g.time<3)cue='长桌下方可直接跑过'
 else if(g.time<2.4&&g.start===0)cue='前台左转　按 A'
 else if(g.time<1.5&&g.speed<1)cue='按住 W 加速'
 else if(g.distance<4.5&&!g.eligible)cue='正面对准撒旦，或从身后追'
 else if(g.b.low&&g.distance<13)cue='桌下可直接跑过'
 else if(g.b.y>.65&&g.distance<13&&g.b.onDesk)cue='空格上桌，或直接跑桌下'
 else if(hurdles.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<8&&(x-p.x)*Math.sin(p.yaw)+(z-p.z)*Math.cos(p.yaw)>0))cue='空格跳过黄箱，或绕行'
 if(g.distance<3.65&&!g.taunt&&!g.bump&&!(hit&&g.time-hit.time<.75)){
  const block=g.launchBlock()
  if(block==='low'&&blocked(g.p,.78,g.crowd.layout))cue='先钻出障碍'
  else cue=pursuitTips[block]||cue
 }
 if(g.stuck>.55)cue='卡住了！转向，或按 S 倒退'
 if(g.notice?.end>g.time)cue=g.notice.text
 if(dual&&game.round&&!game.winners.length)cue='对手飞扑中，快追！'
 if(dual&&game.winners.length&&!game.winners.includes(i))cue='对手抓到了！'
 if(game.extended||game.start===foyer||game.c>length-14&&!game.round)cue=game.finalStation&&!game.extended?'最后一站 · 在窗前抓住撒旦！':tip(g,game,jump)
 cue=cue.replaceAll('空格',jump).replaceAll('Shift',label(i,4)).replace(' S ', ' '+label(i,1)+' ').replace(' W ',' '+label(i,0)+' ').replace('按 A','按 '+label(i,2)).replace('按 D','按 '+label(i,3))
 el('cue').hidden=!cue||count>0;el('cue').textContent=cue
 projection.copy(target).project(cam)
 const ptr=el('pointer'),a=wrap(Math.atan2(target.x-p.x,target.z-p.z)-heading)
 ptr.hidden=projection.z<1&&Math.abs(projection.x)<.91&&Math.abs(projection.y)<.88&&range<33
 let left=(.5-.39*Math.sin(a))*width
 const top=(.5-.33*Math.cos(a))*innerHeight
 ptr.style.left=left+'px';ptr.style.top=top+'px'
 ptr.style.transform='translate(-50%,-50%) rotate('+(-a)+'rad)'
 const rival=el('rival')
 rival.hidden=!dual||!!game.round||game.runners[1-i].zone!==g.zone
 if(!rival.hidden){
  const other=game.runners[1-i].p
  projection.set(other.x,other.y+1,other.z).project(cam)
  const on=projection.z<1&&Math.abs(projection.x)<.96&&Math.abs(projection.y)<.87
  const angle=wrap(Math.atan2(other.x-p.x,other.z-p.z)-heading)
  rival.style.left=(on?.5+.5*projection.x:angle<0?.94:.06)*width+'px'
  rival.style.top=(on?clamp(.5-.5*projection.y,.18,.82):.66)*innerHeight+'px'
  rival.textContent=(2-i)+'P'+(on?'':Math.abs(angle)>2.5?' ↓':angle<0?' →':' ←')
 }
}
function ground(p){
 let y=0
 for(const o of nearby(p.x,p.z,game.crowd.layout))if(touches(p,o)&&o.y<=p.y+.01)y=Math.max(y,o.y)
 return y
}
// Lower the lens before entering a desk. Stay underneath until the
// follow camera itself has cleared the back edge, including in reverse.
function underDesk(p,dx,dz,back){
 for(let u=2.4;u>=-back-.35;u-=.55){
  const spot={x:p.x+dx*u,z:p.z+dz*u}
  for(const o of nearby(spot.x,spot.z)){
   if(o.bottom===clearance&&touches(spot,o,.1))return true
  }
 }
 return false
}
function follow(view,g,dt){
 let {cam,heading,desk:deskView,jam:blockedView}=view
 const {p,b,flight:f}=g,zoom=f?.zoom||0
 const speed=Math.abs(g.speed),shock=g.hitPower*Math.max(0,1-(g.time-g.hitTime)/.43)**2
 const jam=smooth((g.stuck-.3)/.78)
 blockedView=!f?blockedView+(jam-blockedView)*(1-Math.exp(-dt*13)):0
 const rush=g.boost&&!f?smooth((speed-8)/4):0
 view.rush+=(rush-view.rush)*(1-Math.exp(-dt*8))
 const fov=3.6*view.rush*(1-zoom)+(dual?61:53)+Math.min(speed,12)*.35-16*zoom-5*blockedView
 let wide=0
 heading+=wrap(g.heading-heading)*(1-Math.exp(-dt*11))
 const dx=Math.sin(heading),dz=Math.cos(heading)
 const lift=p.y*.57,back=3.18+speed*.071-.8*blockedView
 const glance=blockedView*1.08
 cam.position.set(p.x-Math.sin(heading+glance)*back,1.81+lift+.032*speed-.47*glance+shock*.1*Math.sin(66*g.time),p.z-Math.cos(heading+glance)*back)
 const duck=!f&&p.y<.06&&underDesk(p,dx,dz,back)
 deskView+=((duck?1:0)-deskView)*(1-Math.exp(-dt*(duck?13:8)))
 const under=deskView*(1-smooth(p.y/.45))
 cam.position.y+=(.705-cam.position.y)*under
 cam.position.x+=dz*.59*under
 cam.position.z-=dx*.59*under
 const look=new T.Vector3(p.x+dx*1.8*(1-glance),.37+lift,p.z+dz*1.8*(1-glance))
 if(f){
  // A desk can stop the pursuer while the bird keeps moving. Frame their
  // actual positions. On a miss turn back down the aisle as the gap opens.
  const gap=Math.hypot(b.x-p.x,b.z-p.z)
  const release=f.result&&f.result!=='hit'?smooth(f.elapsed/.40):0
  const angle=f.yaw-1.29+release*1.17
  const u=Math.sin(angle),v=Math.cos(angle)
  const base=dual?Math.max(3.65,2.85/cam.aspect):3.14
  const adapt=smooth((gap-.88)/.48)*smooth(f.age/.34)
  const x=b.x+(p.x-b.x)*.5*adapt,z=b.z+(p.z-b.z)*.5*adapt
  const span=Math.abs((b.x-p.x)*v-(b.z-p.z)*u)
  const depth=Math.abs((b.x-p.x)*u+(b.z-p.z)*v)
  const fit=(.5*span+.79)/(Math.tan(fov*Math.PI/360)*cam.aspect)+.5*depth
  const range=base+adapt*Math.max(0,fit-base)
  cam.position.lerp(new T.Vector3(x-u*range,b.y+(b.low?.87:1.08)+release*.37,z-v*range),zoom)
  const lead=.42*(1-adapt)
  look.lerp(new T.Vector3(x-Math.sin(f.yaw)*lead,b.y+(b.low?.24:.39),z-Math.cos(f.yaw)*lead),zoom)
 }
 if(f?.result==='hit'){
  const pop=smooth((f.elapsed-.1)/.34)
  cam.position.lerp(look,.21*pop)
  look.y+=pop*.066
 }
 // Offset a jumping pet from the line of sight to the bird.
 if(!f&&p.y>0){
  const slide=Math.min(1,p.y)*.88
  cam.position.x+=dz*slide;cam.position.z-=dx*slide
 }
 wide=frameImpact(g,cam.position,look)*6.5
 // Duck the lens under the lintel when jumping an obstacle by a door.
 if(cam.position.y>2.03)for(const {horizontal:h,pos,c,width} of doors){
  const across=Math.abs((h?cam.position.x:cam.position.z)-c)
  if(across>width/2+1.3)continue
  const depth=Math.abs((h?cam.position.z:cam.position.x)-pos)
  if(depth<3.5)cam.position.y=Math.min(cam.position.y,2.03+smooth((depth-.85)/2.65)*1.7)
 }
 cam.lookAt(look)
 cam.rotateZ(.018*g.steer*(g.drift?.96:.38)+shock*.023*Math.cos(49*g.time))
 room.cut(cam.position,[p,b],g.crowd.layout,null,!!f)
 cam.fov=fov+wide;cam.updateProjectionMatrix()
 Object.assign(view,{heading,desk:deskView,jam:blockedView})
}
const drawSpills=spills(scene)
const sheets=loosePaper(scene)
const demo=new Chase()
portraits(renderer,[dog,cat],demo)
const keysShared=['impacts','travel','boost','stuck','vy']
let landing
function renderScene(camera,pos,r,playing,g,exterior=0){
 const x=Math.round(pos.x),z=Math.round(pos.z)
 const sx=x+(pos.x-x)*exterior,sz=z+(pos.z-z)*exterior
 sun.position.set(sx+38-14*exterior,87+(pos.y-33)*exterior,sz+48-27*exterior)
 sun.target.position.set(sx,pos.y*exterior,sz)
 if(playing)r+=exterior
 Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.1,far:240})
 sun.shadow.camera.updateProjectionMatrix()
 const nearWheel=playing&&g.fromWheel!=null&&g.p.z>58&&g.p.x>41&&g.p.x<82&&!exterior&&game.c<length-50
 if(nearWheel)landing??=officeLanding(scene)
 if(landing)landing.visible=nearWheel
 workers(g,playing,camera)
 renderer.render(scene,camera)
}
// Keep the whole lineup clear, including the pet to either side of the bird.
// Exclude both seat and back only for the menu camera, never from gameplay.
const center={x:22,y:0,z:72.35}
const stageChairs=new Set(seats.filter(s=>Math.abs(s.x-center.x)<1.6&&Math.abs(s.z-center.z)<1).flatMap(s=>s.source))
function lobbyLight(amount=0){
 scene.fog.near=12+34*amount;scene.fog.far=30+116*amount
 scene.background.setHex(0xfce8d3).lerp(outside,amount)
 scene.fog.color.setHex(0xfce8d3).lerp(haze,amount)
 sky.intensity=1.39+.24*amount;sun.intensity=1.52+.35*amount
 sky.color.setHex(0xf7fcff).lerp(daylight,amount)
 sky.groundColor.setHex(0xfbe0d0).lerp(bounceLight,amount)
 sun.color.setHex(0xfff5e2).lerp(sunlight,amount)
 rim.intensity=.92*(1-amount)
}
const daylight=new T.Color(0xffffff),bounceLight=new T.Color(0xffd2a2),sunlight=new T.Color(0xfff3d6)
const outside=new T.Color(0x95dafa),haze=new T.Color(0xd7eff0)
const stage=lobby()
const speechAnchor=new T.Vector3()
// Anchor the tail near the beak without making the text shake with each syllable.
function placePlea(){
 const anchor=chick.rig.localToWorld(speechAnchor.set(.46,.97,.42)).project(cam)
 const bubble=$('plea')
 bubble.style.left=Math.round((1+anchor.x)*innerWidth/2)+'px'
 bubble.style.top=Math.round((1-anchor.y)*innerHeight/2)+'px'
}
function menu(dt){
 drawCity?.hide();lobbyLight();chick.root.visible=true
 showcase+=dt
 if(state==='menu'){
  award(state,0)
  const {preview,lineup,point}=stage(+select.value,cam,center,demo,showcase)
  if(!preview){
   lineup([dog,cat,chick])
   marker.visible=false
   room.cut(cam.position,[point],null,stageChairs)
   renderScene(cam,center,6,false,game)
  }else if(preview.origin===2){
   drawCity??=cityRenderer(renderer)
   drawCity.preview(preview,cam,lineup)
  }else{
   fieldRender??=theatre(renderer,{officeSet,room,workers})
   fieldRender(preview,preview.runners[0],{cam,lineup},dt)
  }
  cam.clearViewOffset()
  return
 }
 const won=state==='win'
 demo.time=showcase;demo.showTime=showcase;demo.victory=won
 const actors=pets()
 for(let i=0;i<2;i++){
  actors[i].root.visible=dual||!i
  if(!actors[i].root.visible)continue
  // Leave space for the speech bubble above the runner-up.
  const right=won?i!==game.winners[0]:i===1
  const offset=right?(won?.685:.83):-.83
  const p={x:center.x+offset,y:0,z:won&&right?73.45:72.31}
  demo.flight=null;demo.taunt=0
  actors[i].pose(p,(right?-1:1)*(.54+.08*Math.sin(showcase*1.9+i)),0,demo)
 }
 demo.taunt=showcase
 demo.flight=won?{result:'hit',elapsed:game.flight.elapsed+showcase}:null
 const q={x:center.x,y:0,z:72.64}
 chick.pose(q,-.26,0,demo,won?plea(showcase):null)
 award(state,showcase,game,center,actors,chick)
 const narrow=won&&innerWidth<=740
 const aspect=innerWidth/innerHeight
 const dist=won?4.35:Math.max(3.4,7.65/aspect)
 cam.position.set(22,won?1.33:1.02,center.z+dist)
 cam.lookAt(22,.4,center.z)
 const span=narrow?Math.max(3.4,5.99*aspect):Math.max(4.97,2.17*aspect)
 cam.fov=won?2*Math.atan(span/(2*dist*aspect))*180/Math.PI:32
 const centerX=narrow?.44:won?.702:.724
 cam.setViewOffset(innerWidth,innerHeight,innerWidth*(.5-centerX),narrow?.261*innerHeight:0,innerWidth,innerHeight)
 cam.updateProjectionMatrix()
 marker.visible=false
 room.cut(cam.position,[q],null,stageChairs)
 renderScene(cam,center,6,false,game)
 if(won)placePlea()
 cam.clearViewOffset()
}
function draw(dt){
 const playing=state==='play'||!!replay
 const racers=players(),models=pets()
 if(playing)award(state,0)
 room.window(game)
 sheets(game,playing)
 drawSpills(game,playing)
 for(const [i,v] of views.entries()){
  const r=racers[i]||game
  v.fx(r,playing&&!!racers[i])
  v.puffs(r,playing&&!!racers[i])
  v.marks(r,playing&&!!racers[i])
 }
 renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
 if(!playing){menu(dt);return}
 const focus=racers.some(r=>r.flight)

 if(dual){
  for(const k of keysShared)game[k]=['boost','stuck','vy'].includes(k)?Math.max(...racers.map(r=>r[k])):racers[0][k]+racers[1][k]
  game.grounded=racers.some(r=>r.grounded)
 }
 if(!replay)feedback(game)
 for(const [i,r] of racers.entries()){
  const other=racers[1-i]
  let look=0
  if(other&&other.zone===r.zone&&!r.flight&&r.speed>5&&!r.drift&&Math.abs(other.p.y-r.p.y)<.45){
   const dx=other.p.x-r.p.x,dz=other.p.z-r.p.z
   const fore=dx*Math.sin(r.heading)+dz*Math.cos(r.heading)
   const side=dx*Math.cos(r.heading)-dz*Math.sin(r.heading)
   if(Math.abs(side)<2.2&&Math.abs(fore)<1.3&&Math.cos(other.heading-r.heading)>.7)
    look=clamp(side,-1,1)*(1-Math.abs(fore)/1.3)
  }
  r.glance=(r.glance||0)+(look-(r.glance||0))*(1-Math.exp(-dt*7))
  models[i].pose(r.p,r.flight?.yaw??r.p.yaw,ground(r.p),r)
 }
 const speech=replay?null:updateTaunt(!focus,dt)
 if(replay)pane.hidden=true
 chick.pose(game.b,game.b.yaw+game.turn,ground(game.b),game,speech)
 const markerPos=game.extended?inLobby(game.b):game.b
 marker.position.set(markerPos.x,markerPos.y+1.15+.04*Math.sin(game.time*5),markerPos.z)
 $('shared').hidden=focus||!!replay
 $('shared').classList.toggle('openSky',!dual&&!!(racers[0].course?.id===4||(racers[0].course?.id===3&&racers[0].nav?.i===19)||racers[0].transit||racers[0].ride))
 $('count').textContent=count>0?count>.8?'准备':'加速出发！':''
 if(!focus&&!replay){
  minimap()
  if(!racers.some(r=>r.course||r.transit))$('elapsed').textContent='第 '+game.visited.length+' / 8 站 · '+$('elapsed').textContent
 }
 const width=dual?Math.floor(innerWidth/2):innerWidth
 renderer.setScissorTest(true)
 for(const [i,r] of racers.entries()){
  const view=views[i],camera=view.cam
  const w=i?innerWidth-width:width
  const set=r.transit||r.course||'native'
  const gate=view.set?.id
  const continuous=gate>=3&&gate<=8&&(view.set.zones?r.transit?.id===gate:gate===8?r.zone==='office':r.course?.id===gate+1)
  if(gate===8&&continuous&&r.zone==='office')Object.assign(view,{heading:r.heading,desk:0,jam:0,rush:0})
  if(view.set&&view.set!==set&&!continuous&&count<=0&&!replay){
   view.root.querySelector('.wipe').animate([{opacity:.82},{opacity:0}],{duration:360,easing:'ease-out'})
  }
  view.set=set
  camera.aspect=w/innerHeight
  renderer.setViewport(i*width,0,w,innerHeight)
  renderer.setScissor(i*width,0,w,innerHeight)
  if(r.course||r.transit){
   fieldRender??=theatre(renderer,{officeSet,room,workers})
   hud(view,r,i,w,fieldRender(game,r,view,dt,speech))
   continue
  }
  const leaving=r.ride&&r.ride.t<1.96
  if(game.extended&&r.zone!=='office'&&!leaving){
   drawCity??=cityRenderer(renderer)
   const sheet=drawCity(game,r,view,w,innerHeight,dt,speech)
   hud(view,r,i,w,sheet)
   continue
  }
  const portal=leaving||((game.extended||game.c>length-50)&&r.p.x>50&&r.p.x<90&&r.p.z>56)
  const lobbyPos=leaving?inLobby(r.p):r.p
  const light=portal?smooth((lobbyPos.z-61)/18):0
  lobbyLight(light)
  chick.root.visible=!game.extended
  marker.visible=!r.flight&&!game.extended
  for(const [j,model] of models.entries()){
   const other=racers[j]
   model.root.visible=other?.zone==='office'&&(i===j||!r.flight&&
    (Math.hypot(other.p.x-r.p.x,other.p.z-r.p.z)>.54||Math.abs(other.p.y-r.p.y)>.6))
  }
  if(leaving){
   followTrack(view,r,dt,dual)
   camera.position.add(offset);camera.updateProjectionMatrix()
   room.cut(camera.position,[lobbyPos],game.crowd.layout)
  }else follow(view,r,dt)
  if(portal){
   drawCity??=cityRenderer(renderer)
   drawCity(game,r,view,w,innerHeight,dt,speech,scene)
  }else drawCity?.hide()
  renderScene(camera,lobbyPos,13,true,leaving?{...r,p:lobbyPos,b:markerPos}:r,light)
  hud(view,r,i,w,leaving?{cam:camera}:null)
 }
 renderer.setScissorTest(false)
 renderer.setViewport(0,0,innerWidth,innerHeight)
 drawTaunt(speech)
}
function frame(now){
 const dt=clamp((now-last)/1000,0,.16);last=now
 if(replay){playback(dt);requestAnimationFrame(frame);return}
 if(state==='play'){
  if(count>0)count=Math.max(0,count-dt)
  else{
   debt+=dt
   while(debt>=1/120&&state==='play'){
    tape.step();debt-=1/120
    if(game.mode!=='run'){showcase=0;end()}
   }
  }
 }
 draw(dt)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
 $('loading').hidden=true
 /*QA*/
}
boot().catch(err=>{$('loading').textContent='无法加载场景 · '+err.message;console.error(err)})
