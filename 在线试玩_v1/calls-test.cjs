const pw=require('playwright-core'),fs=require('fs'),assert=require('assert/strict')
const [url,mode='dual']=process.argv.slice(2)
const out='验证/叫声/'+(url.startsWith('https://')?'线上-':'')+mode
const touch=mode==='touch'
;(async()=>{
 const b=await (touch?pw.webkit.launch({executablePath:process.env.PW_WEBKIT||process.env.HOME+'/Library/Caches/ms-playwright/webkit-2336/pw_run.sh'}):pw.chromium.launch({channel:'chrome',args:['--mute-audio']}))
 try{
  const p=await b.newPage(touch?{...pw.devices['iPhone 13'],viewport:{width:844,height:390},deviceScaleFactor:1}:{viewport:{width:1280,height:720}})
  const errors=[]
  p.on('pageerror',e=>{console.log(e.message.slice(0,180));errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,150))})
  await p.addInitScript(()=>{
   window.calls=[]
   const original=AudioBufferSourceNode.prototype.start
   const connect=AudioNode.prototype.connect
   const links=new WeakMap()
   AudioNode.prototype.connect=function(to,...rest){links.set(this,to);return connect.call(this,to,...rest)}
   AudioBufferSourceNode.prototype.start=function(time,...rest){
    const gain=links.get(this),pan=links.get(gain)
    const row={time,key:this.buffer.duration<1?'corgi':this.buffer.duration>1.39?'cat':'rooster',duration:this.buffer.duration,
     pan:pan?.pan?.value??0,volume:gain?.gain?.value,rate:this.playbackRate.value,phase:document.body.className,
     state:this.context.state,peak:this.buffer.getChannelData(0).reduce((v,x)=>Math.max(v,Math.abs(x)),0)}
    window.calls.push(row)
    return original.call(this,time,...rest)
   }
  })
  p.setDefaultTimeout(12000)
  await p.goto(url,{timeout:75000})
  await p.waitForFunction(()=>window.chaseLoad?.readyMs,null,{timeout:120000})
  const press=x=>touch?p.tap(x):p.click(x)
  const read=async()=>{const calls=await p.evaluate(()=>window.calls);console.log(calls.map(x=>[x.key,+x.time.toFixed(2),x.pan.toFixed(2)]));fs.writeFileSync(out+'.json',JSON.stringify({calls,errors},null,2));return calls}
  if(!touch)await press(mode==='solo'?'#solo':'#dual')
  await press('#sound');await press('#cat');await p.waitForTimeout(260)
  assert.equal((await read()).length,0)
  await press('#sound');await press('#corgi')
  await p.waitForFunction(()=>window.calls.length)
  await p.waitForTimeout(860)
  await press('#cat');await p.waitForTimeout(1400)
  if(mode==='dual')await press('#corgi')
  const menu=await read()
  assert.deepEqual(menu.slice(0,2).map(c=>c.key),['corgi','cat'])
  await press('#go')
  await p.waitForTimeout(1900)
  if(touch){
   const rect=await p.locator('#stick').boundingBox()
   await p.evaluate(({x,y,width,height})=>{
    const stick=document.getElementById('stick')
    const send=type=>stick.dispatchEvent(new PointerEvent(type,{pointerId:7,bubbles:true,clientX:x+width/2,clientY:y+3,pointerType:'touch'}))
    stick.setPointerCapture=()=>{}
    send('pointerdown');send('pointermove')
   },rect)
  }else{
   await p.keyboard.down('w')
   if(mode!=='solo')await p.keyboard.down('ArrowUp')
  }
  await p.waitForTimeout(1800)
  await p.screenshot({path:out+'.jpg',quality:86,scale:'css'})
  if(!touch){await p.keyboard.up('w');await p.keyboard.up('ArrowUp')}
  await p.waitForTimeout(3700)
  const race=(await read()).slice(menu.length)
  assert(race.some(c=>c.key==='rooster'))
  const pets=race.filter(c=>c.key!=='rooster')
  if(mode==='dual'||mode==='swap'){
   const sides=pets.slice(0,2).sort((a,b)=>a.pan-b.pan)
   assert.deepEqual(sides.map(x=>x.key),mode==='dual'?['corgi','cat']:['cat','corgi'])
   assert(sides[0].pan<0&&sides[1].pan>0)
   assert(pets[1].time-pets[0].time>.3)
  }else assert(pets.length&&pets.every(c=>c.key==='cat'&&c.pan===0))
  assert(race.every(c=>c.peak>.1&&c.volume>0))
  await press('#pause');await press('#back')
  assert.deepEqual(errors,[])
  console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,490));process.exitCode=1})
