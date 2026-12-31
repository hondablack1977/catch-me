const {chromium,devices}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const device=process.argv[4]||'phone', desktop=device==='desktop', split=process.argv[5]==='dual', baseline=process.argv[5]==='baseline'
const cat=process.argv[6]==='cat', locale=process.env.CATCH_LOCALE||'zh-CN'
const dir=process.argv[2]||'site',tag=process.argv[3]||'调整后',out='验证/换乘入口/'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 const p=await browser.newPage(desktop?{locale,viewport:{width:1120,height:630}}:{
   locale,viewport:device==='tablet'?{width:1024,height:768}:{width:844,height:390},
   deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:devices[device==='tablet'?'iPad Pro 11':'iPhone 13'].userAgent})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,180))})
 await p.route('http://127.0.0.1/phone/**',r=>r.fulfill({path:path.join(dir,new URL(r.request().url()).pathname.slice(7)||'index.html')}))
 await p.addInitScript(()=>{
  let seed=331
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const B=Blob
  window.Blob=class extends B{
   constructor(parts,opts){
    if(opts?.type==='text/javascript'&&typeof parts[0]==='string'){
     parts[0]=parts[0].replace('rz(B1);','rz(B1);window.qa={get g(){return H},get state(){return Z},views:n2,v:n2[0],draw:A2,get tape(){return b1},get count(){return X},ready(){X=0}};')
     .replace('function ko(v1){','window.qa={get g(){return G},get state(){return Z},views:Q1,v:Q1[0],draw:Mi,get tape(){return x1},get count(){return X},ready(){X=0}};function ko(v1){if(window.freeze){t1=v1;requestAnimationFrame(ko);return}')
     .replace('function y3(Q){','function y3(Q){if(window.freeze){K=Q;requestAnimationFrame(y3);return}')
    }
    super(parts,opts)
   }
  }
 })
 const snap=async label=>{
  if(locale==='en-US'){
   assert.equal(await p.evaluate(()=>document.documentElement.lang),'en')
   const missing=await p.evaluate(()=>document.body.innerText.split('\n').filter(s=>/[一-龥]/.test(s)&&s!=='中文'))
   if(missing.length)errors.push({label,missing})
  }
  return p.screenshot({path:out+tag+label+'.jpg',quality:92,scale:'css'})
 }
 await p.goto('http://127.0.0.1/phone/')
 await p.waitForFunction(()=>window.chaseLoad?.readyMs,null,{timeout:90000})
 assert.equal(await p.evaluate(()=>chaseLoad.kind),device)
 const tap=id=>desktop?p.click('#'+id):p.tap('#'+id)
 if(device!=='phone')await tap(split?'dual':'solo')
 if(cat)await tap('cat')
 const open=async i=>{
  await p.selectOption('#start',String(i));await tap('go')
  await p.evaluate(()=>{window.freeze=true;qa.ready();qa.draw(1/60)})
 }
 // Each trial uses the real course, positioning only at the start of the approach.
 if(!split){
 await open(1)
 const results=await p.evaluate(()=>{
  const Sim=qa.g.constructor, rows=[]
  function trial(id,seed,side,aim){
   const g=new Sim(id,false,false,seed)
   g.swapped=seed===3
   const r=g.runners[0],t=g.track
   if(id===1){g.c=g.officeLine-.01;g.extend(-1)}
   else {g.c=g.finish;if(t)g.b={...t.locate(t.finish),y:0};g.cross()}
   const e=id===1?{x:69,z:78.1,yaw:0}:id===2?g.mallEnd:t.locate(t.finish-2.8)
   const a=e.yaw,dist=id===1?6.8:8,x=e.x+side*Math.cos(a)-dist*Math.sin(a),z=e.z-side*Math.sin(a)-dist*Math.cos(a)
   Object.assign(r.p,{x,z,y:0,yaw:a+Math.atan2(aim-side,dist),deck:1})
   r.heading=r.p.yaw;r.speed=8
   if(t){r.nav=t.project(x,z,19,0);r.floor=0}
   g.input(0,'KeyW',true,0)
   let ticks=0,hit=null
   for(;ticks<300&&!r.transit&&!r.ride;ticks++){
    g.step(1/120)
    if(!hit&&r.notice)hit=r.notice.text
   }
   const dx=r.p.x-e.x,dz=r.p.z-e.z
   return {id,runner:r.handling.id,seed,side,aim,ticks,hit,ok:!!(r.ride||r.transit),lateral:r.transit?.entry?.x??dx*Math.cos(a)-dz*Math.sin(a),forward:r.transit?.entry?.z??dx*Math.sin(a)+dz*Math.cos(a)}
  }
  const test=(...args)=>rows.push(trial(...args))
  for(let id=1;id<=8;id++)for(const seed of [331,3]){
   const w=id===1?2.85:id===2?1.95:3.45
   for(let j=-6;j<=6;j++)test(id,seed,j*w/6,j*w/6)
   for(const s of [-1,1]){test(id,seed,w*s,0);test(id,seed,0,s*w*.8)}
  }
  const glass=[-4,4].map(side=>trial(1,331,side,side))
  const preloaded=[]
  for(let id=3;id<=8;id++)for(const last of [false,true]){
   const g=new Sim(id-1,false,false,331)
   if(last)g.visited=Array.from({length:7},(_,i)=>(id+i)%8+1)
   g.c=g.finish
   if(g.track)g.b={...g.track.locate(g.finish),y:0}
   g.cross()
   const t=g.routes[id],q=t.zones[19],pins=q.paths.flatMap(p=>p.pins)
   const skipped=pins.filter(a=>a.removed).map(p=>p.action)
   g.hop=null;g.visited.push(id);g.station=id;g.newStage(id)
   if(last)g.cross()
   preloaded.push({id,last,skipped,mode:g.mode,ride:!!g.hop,tables:q.tables?.length,bodies:q.bodies.length})
  }
  return {rows,glass,preloaded}
 })
 fs.writeFileSync(out+tag+'扫查.json',JSON.stringify(results,null,1))
 const missed=results.rows.filter(r=>!r.ok)
 console.log(tag,results.rows.length,missed.length,missed.map(r=>[r.id,r.side,r.aim,r.hit]))
 if(!baseline)assert.equal(missed.length,0)
 assert.ok(results.glass.every(r=>!r.ok))
 assert.ok(results.preloaded.filter(r=>r.last).every(r=>!r.skipped.length&&!r.ride&&r.mode==='lost'))
 }else{
 const result=[]
 for(let i=1;i<=8;i++){
  await open(i)
  const first=await p.evaluate(id=>{
   window.placeAtGate=g=>{
    const t=g.track
    if(id===1){g.c=g.officeLine-.01;g.extend(-1)}
    else {g.c=g.finish;if(t)g.b={...t.locate(g.finish),y:0};g.cross()}
    const e=id===1?{x:69,z:78.1,yaw:0}:id===2?g.mallEnd:t.locate(t.finish-2.8)
    g.runners.forEach((r,i)=>{
     const side=i?(g.swapped?-2.65:2.65):0,dist=id===1?6.8:9
     const a=e.yaw,x=e.x+side*Math.cos(a)-dist*Math.sin(a),z=e.z-side*Math.sin(a)-dist*Math.cos(a)
     Object.assign(r.p,{x,z,y:0,yaw:a,deck:1})
     r.heading=a;r.speed=i?0:8
     if(t){r.nav=t.project(x,z,19,0);r.floor=0}
    })
    return {id,e,roles:g.runners.map(r=>r.handling.id)}
   }
   const start=placeAtGate(qa.g)
   qa.g.runners.forEach((r,i)=>qa.views[i].heading=r.heading)
   for(let i=0;i<6;i++)qa.draw(1/30)
   return start
  },i)
  await snap(i+'进入')
  const after=await p.evaluate(()=>{
   const {g,tape,draw}=qa,poses=[],boarded=[]
   const read=game=>game.runners.map(r=>[r.zone,r.p.x,r.p.y,r.p.z,r.p.yaw,r.transit?.t,r.ride?.t])
   for(let k=0;k<300;k++){
    if(k===0||k===50)tape.input(Number(k>0),'KeyW',true,0)
    tape.step()
    if(k%12===0)draw(1/30)
    if(k%24===0)poses.push(read(g))
    g.runners.forEach((r,i)=>{if(!boarded[i]&&(r.ride||r.transit))boarded[i]=k+1})
   }
   draw(1/30)
   const replay=tape.player()
   placeAtGate(replay.sim)
   replay.advance(tape.tick)
   return {poses,boarded,land:g.runners.map(r=>r.zone),replayOK:JSON.stringify(read(g))===JSON.stringify(read(replay.sim))}
  })
  console.log(i,first.roles,after.land,after.boarded,after.replayOK)
  await snap(i+'后')
  result.push({...first,...after})
  fs.writeFileSync(out+tag+'直冲.json',JSON.stringify(result,null,1))
  assert.deepEqual(after.land,Array(2).fill(i===1?'coaster':'transfer'))
  assert.ok(after.replayOK&&after.boarded[1]>after.boarded[0])
  await p.evaluate(()=>{window.freeze=false})
  await tap('pause');await tap('back')
 }
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,600));process.exitCode=1})
