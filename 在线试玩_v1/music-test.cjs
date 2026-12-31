const pw=require('playwright-core'),fs=require('fs'),A=require('node:assert/strict'),crypto=require('crypto')
const [engine='chromium',device='desktop',base='http://127.0.0.1:19686/catch-me/',policy='allow']=process.argv.slice(2)
const touch=device!=='desktop',online=base.startsWith('https:')
const rev=crypto.createHash('sha256').update(fs.readFileSync('site/index.html')).digest('hex').slice(0,10)
const url=base+'?v='+rev+'&device='+device
const shots=[],errors=[]
;(async()=>{
 const b=await pw[engine].launch(engine==='chromium'?{channel:'chrome',args:['--mute-audio','--autoplay-policy='+(policy==='allow'?'no-user-gesture-required':'user-gesture-required')]}:{executablePath:process.env.PW_WEBKIT||process.env.HOME+'/Library/Caches/ms-playwright/webkit-2336/pw_run.sh'})
 try{
 const p=await b.newPage(touch?{...pw.devices[device==='tablet'?'iPad Pro 11':'iPhone 13'],deviceScaleFactor:1,viewport:device==='tablet'?{width:1024,height:768}:{width:844,height:390}}:{viewport:{width:1280,height:780}})
 p.on('pageerror',e=>{console.log('Error',e.message.slice(0,140));errors.push(e.message)})
 p.on('crash',()=>errors.push('crash'))
 p.setDefaultTimeout(22000)
 if(policy.startsWith('blocked'))await p.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play
  let unlocked=false
  addEventListener('pointerdown',()=>unlocked=true,true)
  HTMLMediaElement.prototype.play=function(){return unlocked?play.call(this):Promise.reject(new DOMException('blocked','NotAllowedError'))}
 })
 await p.addInitScript(()=>{
  window.changes=[]
  for(const name of ['playing','pause','ended','error','loadstart'])document.addEventListener(name,e=>{
   if(e.target.id==='backgroundMusic')changes.push([name,e.target.src.split('/').at(-1),e.target.currentTime,performance.now()])
  },true)
 })
 const press=selector=>touch?p.tap(selector):p.click(selector)
 const state=async name=>{
  const row=await p.evaluate(()=>{const a=document.getElementById('backgroundMusic');return {src:a.src.split('/').at(-1),time:a.currentTime,duration:a.duration,paused:a.paused,ready:!!window.chaseLoad?.readyMs,error:a.error?.message}})
  console.log(name,row.src,row.time,row.paused,row.ready,row.error||'')
  shots.push({name,...row});return row
 }
 const playing=prefix=>p.waitForFunction(x=>{const a=document.querySelector('audio');return a?.src.includes(x)&&!a.paused&&a.currentTime>.15&&isFinite(a.duration)},prefix,{timeout:60000})
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:75000})
 if(policy==='blocked-entry'){
  A((await state('自动播放受限')).paused)
  await press('#launch h1')
  await playing('office-')
  A(!(await state('轻触入口')).ready)
 }
 if(policy==='allow'&&engine==='chromium'){
  await playing('office-')
  const s=await state('入口');if(!online)A(!s.ready)
 }
 await p.waitForFunction(()=>window.chaseLoad?.readyMs,null,{timeout:120000})
 const before=await state('选角')
 if(policy==='blocked')A(before.paused)
 await press(touch?'#cat':'#solo')
 await playing('office-')
 const menu=await state('选定角色')
 await p.selectOption('#start','8')
 await p.waitForTimeout(400)
 const stage=await state('选定第八站')
 A(stage.time>menu.time)
 await press('#go')
 await p.waitForTimeout(2100)
 const race=await state('追逐')
 A(race.time>stage.time&&!race.paused)
 A.equal(await p.evaluate(()=>changes.filter(([n])=>['pause','ended','error'].includes(n)).length),0)
 await press('#sound')
 await p.waitForFunction(()=>document.querySelector('audio').paused)
 const mute=await state('关闭声音')
 await p.waitForTimeout(280)
 await press('#sound');await playing('office-')
 const resume=await state('打开声音')
 A(Math.abs(mute.time-resume.time)<1)
 await press('#pause')
 await p.waitForFunction(()=>document.querySelector('audio').paused)
 const pause=await state('暂停')
 await press('#go')
 await playing('office-')
 A(Math.abs((await state('继续')).time-pause.time)<1)
 for(const next of ['arcade-','office-']){
  await p.evaluate(()=>{const audio=document.querySelector('audio');audio.currentTime=audio.duration-.65})
  await playing(next)
  await state('换曲')
 }
 const changes=await p.evaluate(()=>window.changes)
 A.equal(changes.filter(([n])=>n==='ended').length,2)
 A.deepEqual(errors,[])
 fs.mkdirSync('验证/配乐',{recursive:true})
 fs.writeFileSync('验证/配乐/'+(online?'线上':'本地')+'-'+engine+'-'+device+'-'+policy+'.json',JSON.stringify({rev,shots,changes,errors},null,2))
 console.log('PASS',rev)
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
