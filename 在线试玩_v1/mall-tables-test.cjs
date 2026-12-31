const {chromium,devices}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const device=process.argv[4]||'phone', desktop=device==='desktop', split=process.argv[5]==='dual'
const cat=process.argv[6]==='cat'
const dir=process.argv[2]||'site',tag=process.argv[3]||'调整后',out='验证/商场台面/'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 const p=await browser.newPage(desktop?{viewport:{width:1440,height:810}}:{
   viewport:device==='tablet'?{width:1024,height:768}:{width:844,height:390},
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
     .replace("function j4(e,t,n,i=.32){","window.getTables=()=>jn;window.aisle=(...args)=>F3(...args);function j4(e,t,n,i=.32){")
     .replace("function r6(e,t,n,i=.32){","window.getTables=()=>Q5;window.aisle=(...args)=>k9(...args);function r6(e,t,n,i=.32){")
     .replace('function y3(Q){','function y3(Q){if(window.freeze){K=Q;requestAnimationFrame(y3);return}')
    }
    super(parts,opts)
   }
  }
 })
 const snap=label=>p.screenshot({path:out+tag+label+'.jpg',quality:92,scale:'css'})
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
 await open(2)
 const result=await p.evaluate(()=>{
   const {g,views,tape,draw}=qa
   const all=getTables().filter(o=>!o.jump),table=all.find(o=>o.name.includes('试香'))
   function place(r,o,along,side=0,speed=8){
    Object.assign(r.p,{x:o.x+o.dx*along+o.dz*side,z:o.z+o.dz*along-o.dx*side,y:o.y,yaw:o.yaw,deck:o.deck})
    Object.assign(r,{heading:o.yaw,grounded:true,vy:0,speed,low:false,steer:0,bump:0,heldAtWall:0,drift:0,boost:0,shove:null})
    r.keys.clear()
   }
   function along(r,o){return (r.p.x-o.x)*o.dx+(r.p.z-o.z)*o.dz}
   window.tableTest={place,along,all,table}
   g.runners.forEach((r,i)=>{
    place(r,table,-table.depth-3.45,g.dual?(i?-.54:.54):0)
    views[i].heading=r.heading
    tape.input(i,'KeyW',true,0)
    tape.input(i,i?'KeyC':'Space',true,1)
   })
   const points=()=>g.runners.map(r=>({id:r.handling.id,d:along(r,table),y:r.p.y-table.y,ground:r.grounded,low:r.low,zone:r.zone}))
   const start=points()
   for(let i=0;i<12;i++)draw(1/30)
   return {start,count:all.length}
 })
 await snap('入口')
 const run=await p.evaluate(()=>{
   const {g,draw,tape}=qa,{along,table}=tableTest
   const samples=[]
   for(let i=0;i<96;i++){
    if(i===5)tape.input(0,'Space',false,3)
    tape.step()
    if(i%4===3)draw(1/30)
    if([47,95].includes(i))samples.push(g.runners.map(r=>({id:r.handling.id,d:along(r,table),y:r.p.y-table.y,ground:r.grounded,low:r.low,zone:r.zone})))
   }
   return samples
 })
 await snap('试香台')
 console.log(tag,JSON.stringify({result,run}))
 const checks=await p.evaluate(()=>{
   const {g,tape}=qa,{place,along,all,table}=tableTest
   const replay=tape.player()
   replay.sim.runners.forEach((r,i)=>place(r,table,-table.depth-3.45,g.dual?(i?-.54:.54):0))
   replay.advance(96)
   const replayOK=g.runners.every((r,i)=>['x','y','z','yaw'].every(k=>r.p[k]===replay.sim.runners[i].p[k]))
   for(let i=96;i<234;i++)tape.step()
   const exit=g.runners.map(r=>({d:along(r,table),y:r.p.y-table.y,ground:r.grounded}))
   const tests=[]
   for(const r of g.runners){
    for(const o of all){
     // Isolate gate physics from nearby shoppers and loose props.
     const z=Object.assign(Object.create(Object.getPrototypeOf(r)),r,{p:{...r.p},keys:new Set(),market:{visitors:[]},flight:null})
     // Two counters have another obstacle within 3 m of their entrance.
     place(z,o,-o.depth-2.35,0,6)
     z.press('Space')
     let landed=false,forcedLow=false
     for(let k=0;k<84;k++){
       z.move(1/120)
       if(z.grounded&&Math.abs(z.p.y-o.y-1.24)<1e-6)landed=true
       forcedLow||=z.low
     }
     z.release('Space');z.press('Space')
     const rejump=z.vy>0&&!z.grounded&&Math.abs(z.p.y-o.y-1.24)<1e-6
     place(z,o,-o.depth-.4);z.low=true
     for(let k=0;k<30;k++)z.move(1/120)
     const crawl=along(z,o)>-o.depth&&z.p.y===o.y&&z.low
     place(z,o,-o.depth-.4)
     for(let k=0;k<30;k++)z.move(1/120)
     const blocked=along(z,o)<=-o.depth-.31999
     place(z,o,-o.depth-.33,0,0)
     z.press('KeyW');z.press('Space')
     let close=false
     for(let k=0;k<110;k++){
      z.drive(1/120)
      if(z.grounded&&Math.abs(z.p.y-o.y-1.24)<1e-6)close=true
     }
     // Check four independent supports at the actual legs from both levels.
     let legs=true,solidCorners=0
     for(const sign of [-1,1])for(const side of [-1,1]){
      place(r,o,sign*o.depth*.32,side*(o.half-.12))
      r.low=true
      legs&&=!r.canMove(r.p.x,r.p.z)
      r.low=false;r.p.y+=1.24
      const clear=aisle(r.p.x,r.p.z,.48,o.deck)
      if(!clear)solidCorners++
      // The upper path removes the leg, never the adjacent wall/fixture.
      legs&&=r.canMove(r.p.x,r.p.z)===clear
     }
     tests.push({legs,solidCorners,name:o.name,deck:o.deck,id:r.handling.id,landed,rejump,crawl,blocked,close,forcedLow})
    }
   }
   return {exit,replayOK,tests}
 })
 const fail=checks.tests.filter(t=>!t.legs||!t.landed||!t.rejump||!t.crawl||!t.blocked||!t.close||t.forcedLow)
 console.log('exit',checks.exit,'replay',checks.replayOK,'trials',checks.tests.length,'fail',fail.length,fail.slice(0,3))
 fs.writeFileSync(out+tag+'.json',JSON.stringify({result,run,checks,errors},null,2))
 assert.deepEqual(errors,[])
 if(dir==='site'){
  assert.equal(result.count,desktop?23:30);assert.equal(checks.replayOK,true)
  assert.ok(run[1][0].ground&&!run[1][0].low&&Math.abs(run[1][0].y-1.24)<1e-6)
  if(split)assert.ok(run[1][1].low&&run[1][1].y===0&&Math.abs(run[1][1].d)<4.5)
  assert.ok(checks.exit.every(r=>r.d>4.5&&r.ground&&r.y===0))
  assert.deepEqual(fail,[])
 }else assert.ok(run[1][0].d<-4.5)
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,650));process.exitCode=1})
