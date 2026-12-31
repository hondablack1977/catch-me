const pw=require('playwright-core'),A=require('node:assert/strict'),fs=require('fs'),path=require('path')
const [flavor='site',engine='chromium',locale='zh-CN']=process.argv.slice(2)
const online=flavor.startsWith('https://'),qa=!online&&engine==='chromium'
const english=locale.startsWith('en')
const folder=english?'验证/多语言/平板双人/':'验证/平板双人/'
fs.mkdirSync(folder,{recursive:true})
const prefix=folder+(online?'线上':flavor)+'-'+engine
const report={errors:[],events:[],modes:[]}
;(async()=>{
 const b=await pw[engine].launch(engine==='chromium'?{channel:'chrome',args:['--mute-audio']}:{executablePath:process.env.PW_WEBKIT||process.env.HOME+'/Library/Caches/ms-playwright/webkit-2336/pw_run.sh'})
 try{
  const p=await b.newPage({locale,viewport:{width:1024,height:768},isMobile:true,hasTouch:true,deviceScaleFactor:2,userAgent:pw.devices['iPad Pro 11'].userAgent})
  p.setDefaultTimeout(13000)
  p.on('pageerror',e=>{console.error(e.message.slice(0,200));report.errors.push(e.message)})
  if(!online)await p.route('http://127.0.0.1/catch-me/online/**',r=>{
   const rel=new URL(r.request().url()).pathname.slice('/catch-me/online/'.length)||'index.html'
   return r.fulfill({path:path.join(flavor,rel)})
  })
  if(qa)await p.addInitScript(()=>{
   // QA only. Expose the state in the browser test without changing the distributed bytes.
   const NativeBlob=window.Blob
   window.Blob=class extends NativeBlob{
    constructor(data,options){
     if(options?.type==='text/javascript'&&typeof data[0]==='string'){
      data[0]=data[0].replace('rz(B1);','rz(B1);window.qa={get game(){return H},get tape(){return b1},get state(){return Z},views:n2,get count(){return X}};')
       .replace('function y3(Q){','function y3(Q){if(window.gate?.()){requestAnimationFrame(y3);K=Q;return}')
     }
     super(data,options)
    }
   }
  })
  const snap=name=>p.screenshot({path:prefix+'-'+name+'.jpg',quality:89,scale:'css'})
  const tap=id=>p.tap('#'+id)
  const wait=fn=>p.waitForFunction(fn)
  const box=id=>p.locator('#'+id).boundingBox()
  await p.goto(online?flavor:'http://127.0.0.1/catch-me/online/',{timeout:90000})
  await p.waitForFunction(()=>window.chaseLoad?.readyMs,null,{timeout:120000})
  A.equal(await p.evaluate(()=>chaseLoad.kind),'tablet')
  A.equal(await p.locator('#versionChoice,[data-kind]').count(),0)
  await tap('dual')
  await tap('cat')
  await p.waitForTimeout(420);await snap('选角')
  A.equal(await p.locator('#cat b').textContent(),'1P')
  await tap('go')
  await p.waitForTimeout(2200)
  A(await box('stick2'))
  const metrics=await p.evaluate(()=>['stick','slide','low','leap','stick2','slide2','low2','leap2'].map(id=>{
   const el=document.getElementById(id),r=el.getBoundingClientRect()
   return [id,r.x,r.y,r.width,r.height,el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]
  }))
  report.metrics=metrics
  for(const [id,x,y,w,h,hit] of metrics)A(w>=44&&h>=44&&x>=(id.endsWith('2')?512:0)&&x+w<=(id.endsWith('2')?1024:512)&&y+h<=768&&hit,id)
  await snap('分屏')
  if(qa){
   const cd=await p.context().newCDPSession(p)
   const pos=async(id,num,x=0,y=0)=>{
    const r=await box(id)
    return {id:num,x:r.x+r.width*(.5+x),y:r.y+r.height*(.5+y)}
   }
   const send=(type,...touchPoints)=>cd.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
   const keys=async(a,b)=>{
    await p.waitForTimeout(100)
    const got=await p.evaluate(()=>qa.game.runners.map(r=>[...r.keys].sort()))
    report.events.push(got)
    A.deepEqual(got,[a.sort(),b.sort()])
   }
   const s=await pos('stick',1,-.22,-.32),t=await pos('stick2',2,.21,-.32),d=await pos('slide',3),l=await pos('low2',4)
   await send('Start',s,t);await keys(['KeyW','KeyA'],['KeyW','KeyD'])
   await send('Start',s,t,d,l);await keys(['KeyW','KeyA','ShiftLeft'],['KeyW','KeyD','KeyC'])
   await snap('四指');await send('Cancel');await keys([],[])
   const f=await pos('stick',1,0,-.34),g=await pos('stick2',2,0,-.34)
   await send('Start',f,g);await send('Start',f,g,await pos('leap',3),await pos('leap2',4))
   await keys(['KeyW','Space'],['KeyW','Space'])
   await send('End');await keys([],[])
   await send('Start',await pos('low',1),await pos('slide2',2))
   await keys(['KeyC'],['ShiftLeft'])
   await p.setViewportSize({width:768,height:1024})
   await wait(()=>qa.state==='pause');await keys([],[])
   await send('End');await p.setViewportSize({width:1024,height:768})
   await tap('go');await wait(()=>qa.count===0);await keys([],[])
   await tap('pause');await tap('back')
   for(const i of [1,0]){
    await tap(i?'cat':'corgi');await tap('go');await wait(()=>qa.count===0)
    await p.evaluate(i=>{
     const g=qa.game,r=g.runners[i]
     r.p.x=g.b.x-Math.sin(g.b.yaw)*2.2;r.p.z=g.b.z-Math.cos(g.b.yaw)*2.2;r.p.yaw=g.b.yaw
     g.join(r)
     window.gate=()=>{
      const f=qa.views[i].shown
      if(f?.active&&Number.isFinite(f.shown)&&!f.shot&&Math.abs(f.shown)<.2&&document.querySelector(i?'#pad2':'#pad').dataset.mode==='catch'){window.frozen=true;return true}
      return false
     }
    },i)
    await wait(()=>window.frozen)
    report.modes.push(await p.evaluate(()=>[pad.dataset.mode,pad2.dataset.mode]))
    A.deepEqual(report.modes.at(-1),i?['land','catch']:['catch','land'])
    await snap('飞扑'+i)
    await tap(i?'leap2':'leap')
    await p.evaluate(()=>{window.gate=null;window.frozen=false})
    await wait(()=>qa.state==='win')
    const winners=await p.evaluate(()=>qa.game.winners)
    A.deepEqual(winners,[i]);await snap('胜利'+i)
    await tap('review');await wait(()=>qa.state==='review'&&pad.hidden&&pad2.hidden)
    await tap('leave');await tap('go')
    await wait(()=>qa.state==='menu')
   }
   await p.selectOption('#start','6');await tap('go');await wait(()=>qa.count===0)
   await p.evaluate(()=>{
    const g=qa.game,r=g.runners[1],t=g.track,q=t.zones[12],d=q.start+q.route.len*.4
    r.p={...t.locate(d),y:3};r.heading=r.p.yaw;r.nav=t.project(r.p.x,r.p.z,12,0);g.c=d+18
   })
   await wait(()=>pad2.dataset.mode==='wet'&&pad.dataset.mode==='land')
   await snap('水下')
   A.deepEqual(await p.evaluate(()=>[leap.innerText,leap2.innerText,low2.innerText,slide2.innerText]),english?['Jump','Rise','Dive','Boost']:['跳跃','上浮','下潜','推进'])
   await tap('pause');await tap('back')
  }else{
   await tap('leap2');await tap('leap');await tap('pause');await tap('back')
  }
  await tap('solo');await tap('go');await p.waitForTimeout(700)
  A.equal(await box('stick2'),null);A(await box('stick'))
  await tap('pause');await tap('back')
  A.deepEqual(report.errors,[])
  console.log('PASS',prefix,report.events.length)
 }finally{fs.writeFileSync(prefix+'.json',JSON.stringify(report,null,2));await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,580));process.exitCode=1})
