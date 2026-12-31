const {chromium,devices}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const device=process.argv[4]||'phone', desktop=device==='desktop', split=process.argv[5]==='dual'
const second=split&&process.argv[6]==='swap2'
const dir=process.argv[2]||'site',tag=process.argv[3]||'调整后',out=process.argv[4]?'验证/多端镜头/':'验证/手机镜头/'
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 const p=await browser.newPage(desktop?{viewport:{width:1440,height:810}}:{
   viewport:device==='tablet'?{width:1024,height:768}:{width:844,height:390},
   deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:devices[device==='tablet'?'iPad Pro 11':'iPhone 13'].userAgent})
 const errors=[],report={errors,stations:[]}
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
 const snap=label=>p.screenshot({path:out+tag+label+'.jpg',quality:92,scale:'css'})
 await p.goto('http://127.0.0.1/phone/')
 await p.waitForFunction(()=>window.chaseLoad?.readyMs,null,{timeout:90000})
 assert.equal(await p.evaluate(()=>chaseLoad.kind),device)
 const tap=id=>desktop?p.click('#'+id):p.tap('#'+id)
 if(device!=='phone')await tap(split?'dual':'solo')
 if(second)await tap('cat')
 const open=async i=>{
  await p.selectOption('#start',String(i));await tap('go')
  await p.evaluate(()=>{window.freeze=true;qa.ready();qa.draw(1/60)})
 }
 const close=async()=>{
  await p.evaluate(()=>{window.freeze=false})
  await tap('pause');await tap('back')
 }
 for(let id=1;!second&&id<=8;id++){
  await open(id)
  const result=await p.evaluate(id=>{
   const {g,v,draw,tape}=qa,r=g.runners[0],cam=v.cam
   const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
   const yaw=()=>{const d=cam.getWorldDirection(cam.position.clone());return Math.atan2(d.x,d.z)}
   let last=yaw(),arc=0,max=0
   const other=g.runners[1],v2=qa.views[1]
   let start2=v2.heading
   function sample(){
    draw(1/30)
    const a=yaw(),d=Math.abs(wrap(a-last))*180/Math.PI
    arc+=d;max=Math.max(max,d);last=a
    if(!Number.isFinite(a+cam.fov))throw Error('invalid camera')
   }
   // Same fixed 120 Hz physics input on both pages. Measure the real lens in degrees.
   for(let i=0;i<36;i++){
    const side=(i%12)<6?'KeyD':'KeyA'
    r.keys.clear();r.keys.add('KeyW');r.keys.add(side)
    if(i>=18)r.keys.add('ShiftLeft')
    for(let k=0;k<4;k++)tape.step()
    sample()
   }
   r.keys.clear()
   const run={id,arc,max,speed:r.speed,x:r.p.x,z:r.p.z,yaw:r.heading}
   if(other)run.other={x:other.p.x,z:other.p.z,yaw:other.heading,turn:wrap(v2.heading-start2)}
   if(id===1){
    r.stuck=1.2
    for(let i=0;i<18;i++)sample()
    run.wall=Math.abs(wrap(yaw()-r.heading))*180/Math.PI
   }
   if(id===6){
    const t=g.track,q=t.zones[12],d=q.start+q.route.len*.4
    r.p={...t.locate(d),y:3};r.heading=v.heading=r.p.yaw;r.nav=t.project(r.p.x,r.p.z,12,0);g.c=d+18
    r.pitch=.97
    for(let i=0;i<30;i++)sample()
    run.dip=v.dip*180/Math.PI
    if(window.pad&&pad.dataset.mode!=='wet')throw Error('missing dive')
   }
   return run
  },id)
  assert.equal(!!result.other,split);report.stations.push(result);console.log(id,result.arc.toFixed(1),result.max.toFixed(2),result.wall||'')
  if([1,2,6].includes(id))await snap('追逐'+id)
  await close()
 }
 for(const hit of [false,true]){
  await open(1)
  const result=await p.evaluate(({hit,i})=>{
   const {g,views,draw,tape}=qa,v=views[i],r=g.runners[i],cam=v.cam
   if(i&&!g.swapped)throw Error('failed to swap players')
   r.p.x=g.b.x-Math.sin(g.b.yaw)*2.2;r.p.z=g.b.z-Math.cos(g.b.yaw)*2.2
   r.p.yaw=r.heading=v.heading=g.b.yaw
   draw(1/60)
   const yaw=()=>{const d=cam.getWorldDirection(cam.position.clone());return Math.atan2(d.x,d.z)}
   const base=yaw(),fov=cam.fov
   g.join(r)
   let peak=0,maxStep=0,last=base
   for(let frame=0;frame<100;frame++){
    for(let k=0;k<4;k++)tape.step()
    draw(1/30)
    const a=yaw(),deg=x=>Math.abs(Math.atan2(Math.sin(x),Math.cos(x)))*180/Math.PI
    peak=Math.max(peak,deg(a-base));maxStep=Math.max(maxStep,deg(a-last));last=a
    const f=v.shown
    if(f?.active&&Number.isFinite(f.shown)&&!f.shot&&((Math.abs(f.shown)<=.22)===hit)){
     return {peak,maxStep,zoom:fov-cam.fov,orb:f.shown,mode:document.querySelector(i?'#pad2':'#pad')?.dataset.mode||'keyboard'}
    }
   }
   throw Error('flight did not become available')
  },{hit,i:second?1:0})
  assert.equal(result.mode,desktop?'keyboard':'catch')
  report[hit?'hit':'miss']=result
  await snap(hit?'命中':'飞扑')
  if(desktop)await p.keyboard.press(second?'Enter':'Space');else await tap(second?'leap2':'leap')
  await p.evaluate(()=>{window.freeze=false})
  if(hit){
   await p.waitForFunction(()=>qa.state==='win')
   report.winners=await p.evaluate(()=>qa.g.winners)
   assert.deepEqual(report.winners,[second?1:0])
  }
  else{
   await p.waitForFunction(i=>qa.g.runners[i].flight?.result==='miss'||qa.g.runners[i].misses>0,second?1:0)
   await close()
  }
 }
 assert.deepEqual(errors,[])
 fs.writeFileSync(out+tag+'.json',JSON.stringify(report,null,2))
 console.log(report.hit,'PASS')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,800));process.exitCode=1})
