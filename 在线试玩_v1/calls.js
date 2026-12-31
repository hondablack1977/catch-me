// One shared animal bus. Screen side changes with the chosen racer, not the breed.
function makeAnimalCalls(clips){
 const level={rooster:1.12,corgi:2.1,cat:1.68}
 const active=new Set(),buffers={},last={}
 let context,output,round,states,waiting,laughs=0,turn=0,serial=0,nextPet=0
 function connect(ctx,bus){
  context=ctx;output=bus
  for(const [key,encoded] of Object.entries(clips)){
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
   buffers[key]=ctx.decodeAudioData(bytes.buffer).catch(()=>null)
  }
 }
 function stop(){
  serial++
  for(const source of active)source.stop()
  active.clear()
  nextPet=0
 }
 function call(key,pan=0,priority=false,preview=false){
  if(!context||!buffers[key]||document.hidden)return
  const now=context.currentTime,bird=key==='rooster'
  if(!preview&&now-(last[key]??-100)<(bird?4.85:priority?1.6:6))return
  if(preview)stop()
  // Give rapid chase starts a little space before the chicken answers.
  const delay=bird?Math.min(.22,Math.max(0,nextPet-now)):Math.max(0,nextPet-now)
  if(!bird)nextPet=now+delay+.32
  last[key]=now+delay
  const ticket=serial
  buffers[key].then(buffer=>{
   if(!buffer||ticket!==serial||document.hidden)return
   const source=context.createBufferSource(),gain=context.createGain()
   source.buffer=buffer
   source.playbackRate.value=preview?1:[1,.956,1.048,.985][turn++%4]
   const start=now+delay
   const volume=level[key]*(pan ? .84 : 1)
   gain.gain.value=volume
   // Use the short clucking part for alternate remarks. Fade before the final squawk.
   const short=bird&&!priority&&laughs++%2===1
   if(short){
    gain.gain.setValueAtTime(volume,start+.58)
    gain.gain.linearRampToValueAtTime(0,start+.65)
   }
   source.connect(gain)
   if(pan&&context.createStereoPanner){
    const position=context.createStereoPanner()
    position.pan.value=pan;gain.connect(position).connect(output)
   }else gain.connect(output)
   source.onended=()=>active.delete(source)
   active.add(source)
   source.start(start)
   if(short)source.stop(start+.66)
  })
 }
 function frame(game,runners,pets,enabled){
  if(round!==game){
   round=game;stop();waiting=false;laughs=0
   states=runners.map((_,i)=>({key:pets()[i].id,started:false,close:false,flying:false,boost:false}))
   for(const key in last)delete last[key]
  }
  if(game.taunt&&!waiting&&enabled)call('rooster',0,true)
  waiting=!!game.taunt
  for(let i=0;i<runners.length;i++){
   const r=runners[i],s=states[i]
   const running=r.speed>3.4,close=r.distance<5.6,fly=!!r.flight,boost=r.boost>0
   const launch=fly&&!s.flying
   const chase=running&&(!s.started||close&&!s.close||boost&&!s.boost)
   if(enabled&&(launch||chase)&&!r.transit&&!r.absent){
    call(s.key,runners.length===1?0:i===0?-.46:.46,launch)
   }
   s.started||=running
   s.flying=fly;s.boost=boost;s.close=close
  }
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 new MutationObserver(()=>{if(!document.body.classList.contains('play'))stop()})
  .observe(document.body,{attributes:true,attributeFilter:['class']})
 return {connect,call,frame,stop}
}
