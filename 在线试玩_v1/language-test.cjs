const {chromium,devices}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const out='验证/多语言/'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 const report={}
 try{
 for(const [device,width,height] of [['desktop',1280,720],['phone',844,390],['tablet',1024,768]]){
 const desktop=device==='desktop'
 const p=await browser.newPage({viewport:{width,height},locale:'en-US',...desktop?{}:{isMobile:true,hasTouch:true,userAgent:devices[device==='phone'?'iPhone 13':'iPad Pro 11'].userAgent}})
 const errors=[],missing=new Set()
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.text().startsWith('MISS '))missing.add(m.text())})
 await p.route('http://127.0.0.1/test/**',r=>r.fulfill({path:path.join('site',new URL(r.request().url()).pathname.slice(6)||'index.html')}))
 await p.addInitScript(()=>{
  let seed=331
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const BaseBlob=Blob
  window.Blob=class extends BaseBlob{
   constructor(parts,opts){
    if(opts?.type==='text/javascript'&&typeof parts[0]==='string')
     parts[0]=parts[0].replace('function ko(v1){','window.qa={get g(){return G}};function ko(v1){')
                       .replace('rz(B1);','rz(B1);window.qa={get g(){return H}};')
    super(parts,opts)
   }
  }
  const draw=CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText=function(s,...args){if(document.documentElement.lang==='en'&&/[一-龥]/.test(s))console.log('MISS '+s);return draw.call(this,s,...args)}
 })
 const snap=label=>p.screenshot({path:out+device+'-'+label+'.jpg',quality:93,scale:'css'})
 const ready=()=>p.waitForFunction(()=>window.chaseLoad?.readyMs,null,{timeout:45000})
 const check=async label=>{
   const text=await p.evaluate(()=>document.body.innerText)
   for(const s of text.split('\n'))if(/[一-龥]/.test(s)&&s!=='中文')missing.add(label+': '+s)
   await snap(label)
 }
 await p.goto('http://127.0.0.1/test/');await ready()
 console.log(device,await p.title(),await p.evaluate(()=>chaseLoad.kind))
 assert.equal(await p.evaluate(()=>document.documentElement.lang),'en')
 await check('menu')
 const tap=id=>desktop?p.click('#'+id):p.tap('#'+id)
 if(device!=='phone')await tap('dual')
 await tap('cat');await tap('keys');await check('help')
 if(desktop){
  await p.locator('#grid button').first().click()
  await check('rebind');await p.keyboard.press('KeyW')
  await tap('reset')
 }
 await tap(desktop?'close':'understood')
 for(let i=1;i<=8;i++){await p.selectOption('#start',String(i));await p.waitForTimeout(140)}
 if(desktop){
   await tap('side')
   const read=()=>p.evaluate(()=>['start','cat','dual','side'].map(id=>{
     const el=document.getElementById(id)
     return id==='start'?el.value:id==='side'?el.dataset.swap:el.getAttribute('aria-pressed')
   }))
   const choice=await read()
   assert.deepEqual(choice,['8','true','true','true'])
   for(const code of ['zh','en']){
    await Promise.all([p.waitForURL('**/*?lang='+code),tap('language')]);await ready()
    assert.deepEqual(await read(),choice)
    assert.equal(await p.evaluate(()=>document.documentElement.lang),code==='zh'?'zh-CN':'en')
    if(code==='zh')await snap('zh')
   }
 }
 await tap('go');await p.waitForTimeout(4400);await check('play')
 await tap('pause');await check('pause');await tap('back')
 await tap('go');await p.waitForTimeout(3600)
 await p.evaluate(()=>{qa.g.visited=[1,2,3,4,5,6,7,8];qa.g.cross()})
 await p.waitForSelector('#ending',{state:'visible',timeout:15000});await check('ending')
 if(desktop){
  await tap('go')
  await Promise.all([p.waitForURL('**/*?lang=zh'),tap('language')]);await ready()
  await p.goto('http://127.0.0.1/test/');await ready()
  assert.equal(await p.evaluate(()=>document.documentElement.lang),'zh-CN')
 }
 report[device]={errors,missing:[...missing]}
 console.log(device,report[device])
 assert.deepEqual(errors,[]);assert.deepEqual([...missing],[])
 await p.close()
 }
 fs.writeFileSync(out+'interface.json',JSON.stringify(report,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
