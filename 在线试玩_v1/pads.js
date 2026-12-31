// One controller per player. The input recorder uses player index + action number.
function makePads({pad,tablet,live,send,tap,canJump}){
 function controller(root,index){
  const stick=root.querySelector('[role=group]'),thumb=stick.querySelector('span')
  const buttons=[4,6,5].map(key=>root.querySelector('[data-key="'+key+'"]'))
  const fingers=new Map(),held=new Set()
  let hit,impacts
  root.setAttribute('aria-label',(index+1)+'P 操作')
  function sync(stamp){
   const wanted=new Set()
   if(live()&&!root.hidden)for(const h of fingers.values())for(const k of h.keys)wanted.add(k)
   for(const k of held)if(!wanted.has(k)){send(index,k,false,stamp);held.delete(k)}
   for(const k of wanted)if(!held.has(k)){send(index,k,true,stamp);held.add(k)}
  }
  function steer(h,e){
   const dx=(e.clientX-h.x)/h.r,dy=(e.clientY-h.y)/h.r
   const length=Math.hypot(dx,dy),scale=.57*h.r/Math.max(1,length)
   thumb.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
   h.keys=[]
   if(length>.18){
    if(Math.abs(dy)>.35*length)h.keys.push(dy<0?0:1)
    if(Math.abs(dx)>.34*length)h.keys.push(dx<0?2:3)
   }
  }
  function lift(id,stamp){
   const h=fingers.get(id)
   if(!h)return
   fingers.delete(id)
   h.el.classList.remove('pressed')
   if(h.el===stick)thumb.style.transform=''
   sync(stamp)
  }
  function clear(){
   for(const id of [...fingers.keys()])lift(id,performance.now())
  }
  root.addEventListener('pointerdown',e=>{
   const el=e.target.closest('[role=group],[data-key]')
   if(!el||root.hidden||!live()||e.button!==0)return
   e.preventDefault()
   for(const h of fingers.values())if(h.el===el)return
   if(el.dataset.key==='5'&&!canJump())return
   const h={el,keys:[]}
   el.setPointerCapture(e.pointerId)
   fingers.set(e.pointerId,h)
   el.classList.add('pressed')
   if(el===stick){
    const b=el.getBoundingClientRect()
    Object.assign(h,{x:b.left+b.width/2,y:b.top+b.height/2,r:b.width/2})
    steer(h,e)
   }else{h.keys=[Number(el.dataset.key)];tap(9)}
   sync(e.timeStamp)
  })
  root.addEventListener('pointermove',e=>{
   const h=fingers.get(e.pointerId)
   if(h?.el===stick){steer(h,e);sync(e.timeStamp)}
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
   root.addEventListener(type,e=>lift(e.pointerId,e.timeStamp))
  }
  root.addEventListener('contextmenu',e=>e.preventDefault())
  function render(r,split){
   if(!r){
    if(!root.hidden){clear();root.hidden=true;impacts=hit=undefined}
    return
   }
   if(root.hidden)root.hidden=false
   if(root.classList.contains('split')!==split)root.classList.toggle('split',split)
   const f=r.flight,wet=!r.transit&&r.course?.zones[r.nav?.i]?.wet
   const mode=f?.active?'catch':wet?'wet':'land'
   if(root.dataset.mode!==mode){
    root.dataset.mode=mode
    const labels=mode==='wet'?['推进','下潜','上浮']:['漂移','俯身',mode==='catch'?'抓住':'跳跃']
    buttons.forEach((el,i)=>{el.querySelector('span').textContent=labels[i];el.setAttribute('aria-label',labels[i])})
   }
   if(f?.result==='hit'&&hit!==f){hit=f;tap([18,30,30])}
   if(r.impacts>impacts)tap(22)
   impacts=r.impacts
  }
  return {root,clear,render}
 }
 const pads=[controller(pad,0)]
 if(tablet){
  const second=pad.cloneNode(true)
  second.id='pad2'
  for(const el of second.querySelectorAll('[id]'))el.id+='2'
  pad.after(second)
  pads.push(controller(second,1))
 }
 return {
  clear(){for(const p of pads)p.clear()},
  mode(index){return pads[index]?.root.dataset.mode},
  render(runners,dual){
   const split=tablet&&dual,active=live()
   pads[0].render(active&&runners[0],split)
   pads[1]?.render(active&&split&&runners[1],split)
  }
 }
}

// Secondary touches need not synthesize a click. Commit only the captured
// finger's release; a drag away must not interrupt either player's controls.
function bindPause(button,clear){
 let finger=null
 const inside=e=>{
  const b=button.getBoundingClientRect()
  return e.clientX>=b.left&&e.clientX<b.right&&e.clientY>=b.top&&e.clientY<b.bottom
 }
 button.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||finger!==null)return
  e.preventDefault()
  button.setPointerCapture(e.pointerId)
  finger=e.pointerId
 })
 const cancel=e=>{if(e.pointerId===finger)finger=null}
 button.addEventListener('pointermove',e=>{if(!inside(e))cancel(e)})
 for(const type of ['pointercancel','lostpointercapture'])button.addEventListener(type,cancel)
 button.addEventListener('pointerup',e=>{
  if(e.pointerId!==finger)return
  cancel(e)
  if(inside(e)&&!button.hidden&&button.getClientRects().length)button.click()
 })
 button.addEventListener('click',e=>{
  if(e.isTrusted&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)){
   e.preventDefault()
   e.stopImmediatePropagation()
  }else clear()
 },true)
}
