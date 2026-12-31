// A single media element lives across the loading screen, menu, race and rides.
function playMusic(tracks){
 const audio=document.createElement('audio')
 audio.id='backgroundMusic'
 audio.preload='none'
 document.body.append(audio)
 let index=0,failures=0,context,gain,away=false
 function allowed(){
  return !away&&!document.hidden&&!document.body.classList.contains('paused')
   &&document.getElementById('sound')?.getAttribute('aria-pressed')!=='false'
 }
 function volume(){
  const level=tracks[index].level
  if(!gain){
   audio.volume=level
   // Some touch browsers only allow volume changes through a Web Audio gain.
   if(Math.abs(audio.volume-level)>.01&&window.AudioContext){
    try{
     context=new AudioContext()
     gain=context.createGain()
     context.createMediaElementSource(audio).connect(gain).connect(context.destination)
    }catch{gain=null;context?.close().catch(()=>{});context=null}
   }
  }
  if(gain)gain.gain.value=level
 }
 function sync(){
  if(!allowed()){audio.pause();return}
  if(failures>=tracks.length)return
  if(context&&context.state!=='running')context.resume().catch(()=>{})
  if(audio.paused)audio.play().catch(()=>{}) // Retry on a trusted gesture if autoplay is blocked.
 }
 function select(n){
  index=n%tracks.length
  volume()
  audio.src=tracks[index].url
  sync()
 }
 audio.addEventListener('playing',()=>{failures=0})
 audio.addEventListener('ended',()=>select(index+1))
 audio.addEventListener('error',()=>{
  if(++failures<tracks.length)select(index+1)
 })
 function unlock(){
  if(failures>=tracks.length){failures=0;select(index)}
  else sync()
 }
 for(const event of ['pointerdown','touchend','click','keydown']){
  document.addEventListener(event,unlock,{capture:true,passive:true})
 }
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pagehide',()=>{away=true;sync()})
 window.addEventListener('pageshow',()=>{away=false;sync()})
 const state=new MutationObserver(sync)
 state.observe(document.body,{attributes:true,attributeFilter:['class']})
 select(0)
 return button=>state.observe(button,{attributes:true,attributeFilter:['aria-pressed']})
}
