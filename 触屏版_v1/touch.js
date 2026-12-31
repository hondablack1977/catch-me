// A touch goes to exactly one control until release. Commands share the
// existing 1P input, capture window and replay timestamps.
function touchScale(){
 const tablet=document.documentElement.dataset.device==='tablet'
 const mode=document.body.dataset.resolution||'auto'
 const max=mode==='fast'?0.72:mode==='sharp'?2.1:tablet?1.54:1.05
 const factor=Math.sqrt(max*1e6/(Math.max(1,innerWidth)*Math.max(1,innerHeight)))
 return Math.min(devicePixelRatio||1,mode==='fast'?1:mode==='sharp'?2.4:tablet?1.65:1.8,factor)
}
const pad=$('pad'),stick=$('stick'),thumb=stick.querySelector('span'),help=$('guide')
const heldTouch=new Map(),sent=new Set(),portraitMode=matchMedia('(orientation: portrait)')
const liveControls=()=>state==='play'&&!replay&&!document.hidden&&!portraitMode.matches
function feedbackTap(duration){
 if(typeof navigator.vibrate==='function'&&navigator.userActivation?.hasBeenActive){
  try{navigator.vibrate(duration)}catch{}
 }
}
function syncKeys(stamp){
 const wanted=new Set()
 if(liveControls())for(const h of heldTouch.values())for(const key of h.keys)if(count<=0||key!==5)wanted.add(key)
 for(const n of sent)if(!wanted.has(n)){
  if(state==='play'&&!replay)handlers.action(0,n,false,stamp)
  sent.delete(n)
 }
 for(const n of wanted)if(!sent.has(n)){
  handlers.action(0,n,true,stamp);sent.add(n)
 }
}
function moveStick(h,e){
 const {x,y,r}=h
 const dx=(e.clientX-x)/r,dy=(e.clientY-y)/r
 const length=Math.hypot(dx,dy),k=r*.57/Math.max(length,1)
 thumb.style.transform='translate('+dx*k+'px,'+dy*k+'px)'
 const keys=[]
 if(length>.18){
  if(Math.abs(dy)/length>.35)keys.push(dy<0?0:1)
  if(Math.abs(dx)/length>.34)keys.push(dx<0?2:3)
 }
 h.keys=keys
}
function lift(id,stamp){
 const h=heldTouch.get(id)
 if(!h)return
 heldTouch.delete(id)
 h.el.classList.remove('pressed')
 if(h.el===stick)thumb.style.transform=''
 syncKeys(stamp)
}
function clearPad(){
 for(const id of [...heldTouch.keys()])lift(id,performance.now())
 sent.clear()
}
pad.addEventListener('pointerdown',e=>{
 const el=e.target.closest('#stick,[data-key]')
 if(!el||!liveControls()||e.button!==0||[...heldTouch.values()].some(h=>h.el===el))return
 e.preventDefault()
 const h={el,keys:[]}
 el.setPointerCapture(e.pointerId)
 heldTouch.set(e.pointerId,h);el.classList.add('pressed')
 if(el===stick){
  const b=el.getBoundingClientRect()
  Object.assign(h,{x:b.left+b.width/2,y:b.top+b.height/2,r:b.width/2})
  moveStick(h,e)
 }else{
  h.keys=[Number(el.dataset.key)]
  feedbackTap(9)
 }
 syncKeys(e.timeStamp)
})
pad.addEventListener('pointermove',e=>{
 const h=heldTouch.get(e.pointerId)
 if(!h||h.el!==stick)return
 moveStick(h,e);syncKeys(e.timeStamp)
})
for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>lift(e.pointerId,e.timeStamp))
pad.addEventListener('contextmenu',e=>e.preventDefault())
$('world').addEventListener('webglcontextlost',()=>{
 suspendTouch()
 const box=$('loading')
 box.hidden=false
 box.textContent='画面已中断，请关闭其他应用后重载。'
 const reload=document.createElement('button')
 reload.textContent='重新加载'
 reload.onclick=()=>location.reload()
 box.appendChild(reload)
})
function suspendTouch(){
 clearPad()
 if(state==='play'||replay)pause(true)
}
addEventListener('blur',clearPad)
addEventListener('pagehide',suspendTouch)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendTouch()})
addEventListener('resize',()=>{
 clearPad()
 if(portraitMode.matches){help.close();suspendTouch()}
})
$('pause').textContent='暂停'
$('pause').addEventListener('pointerdown',clearPad)
$('keys').textContent='玩法'
$('keys').onclick=()=>{clearPad();help.showModal()}
$('understood').onclick=()=>help.close()
$('go').addEventListener('click',()=>{help.close();feedbackTap(12)})
const quality=document.createElement('button')
quality.id='quality';quality.setAttribute('aria-label','切换渲染清晰度')
const modes={auto:'均衡',sharp:'清晰',fast:'流畅'}
quality.textContent=modes.auto
quality.onclick=()=>{
 const next={auto:'sharp',sharp:'fast',fast:'auto'}[document.body.dataset.resolution||'auto']
 document.body.dataset.resolution=next;quality.textContent=modes[next];resize()
}
$('tools').insertBefore(quality,$('sound'))
if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen)$('full').hidden=true
else $('full').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }catch{$('full').hidden=true}
}

const buttons=[$('slide'),$('low'),$('leap')]
let lastMode='',hitToken,impactToken
function touchFrame(){
 const active=liveControls()
 if(!active&&heldTouch.size)clearPad()
 if(pad.hidden===active)pad.hidden=!active
 if(!active)return
 const r=game.runners[0],f=r.flight
 const wet=!r.transit&&r.course?.zones[r.nav?.i]?.wet
 const mode=f?.active?'catch':wet?'wet':'land'
 if(mode!==lastMode){
  lastMode=mode
  pad.dataset.mode=mode
  const labels=mode==='wet'?['推进','下潜','上浮']:['漂移','俯身',mode==='catch'?'抓住':'跳跃']
  buttons.forEach((btn,i)=>{btn.querySelector('span').textContent=labels[i];btn.setAttribute('aria-label',labels[i])})
 }
 if(f?.result==='hit'&&hitToken!==f){hitToken=f;feedbackTap([18,30,30])}
 if(impactToken!==r.impacts){if(impactToken!=null&&r.impacts>impactToken)feedbackTap(22);impactToken=r.impacts}
}
function touchCue(view){
 const cue=view.root.querySelector('.cue')
 if(cue.hidden)return
 let s=cue.textContent.replace(/按(?:住)?\s*(左滑|右滑|上推|下拉)/g,'$1')
  .replace(/按 A/g,'左滑').replace(/按 D/g,'右滑').replace(/按住 W/g,'上推')
  .replace(/跳跃 跳跃|跳跃跳/g,'跳跃').replace(/俯身 俯身/g,'俯身')
  .replace(/漂移键/g,'漂移').replace(/按 跳跃/g,'点跳跃')
 if(lastMode==='wet')s=s.replace(/俯身 下潜|俯身 潜/g,'下潜').replace(/跳跃 上浮|跳跃 浮/g,'上浮').replace(/漂移 冲/g,'推进')
 if(s!==cue.textContent)cue.textContent=s
}
