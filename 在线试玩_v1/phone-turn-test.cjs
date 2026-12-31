// Isolate the yaw filter. The runner can sustain 3.95 rad/s during a drift.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync('chase-camera.js','utf8')
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),deg=a=>a*180/Math.PI
const report=[]
for(const device of ['phone','tablet','desktop']){
 const {followChase:follow,chaseShot}=vm.runInNewContext(source+'\n;({followChase,chaseShot})',{document:{documentElement:{dataset:{device}}}})
 const a={},b={},fa={yaw:.24},fb={yaw:-.24}
 const first=chaseShot(a,fa,0),second=chaseShot(b,fb,0)
 assert(first<0 && second===-first)
 assert.equal(chaseShot(a,fa,Math.PI),first)
 assert.equal(chaseShot(b,fb,-Math.PI),second)
 for(const fps of [15,20,30,60,90,120]){
 const dt=1/fps
 for(const travel of [0,3,4,5,6,9])for(const speed of [-3.95,3.95,-2,2]){
  const memory={},runner={time:0,speed:travel}
  let view=3,target=view,lag=0
  for(let i=0;i<fps*7;i++){
   target=wrap(target+speed*dt)
   const delta=wrap(target-view),change=follow(delta,dt,memory,runner)
   assert(change*speed>=0,'unexpected reversal at '+fps+' fps after '+i+' frames')
   assert(Math.abs(change)<=Math.abs(delta)+1e-10)
   view=wrap(view+change)
   lag=Math.max(lag,Math.abs(wrap(target-view)))
  }
  for(let i=0;i<fps;i++)view+=follow(wrap(target-view),dt,memory,runner)
  assert(lag<.85 && Math.abs(wrap(target-view))<.095)
  report.push({device,fps,travel,speed,maxLag:deg(lag),afterStop:deg(Math.abs(wrap(target-view)))})
 }
 assert.equal(follow(device==="desktop"?.016:.03,dt,{},{time:0,speed:0}),0)
 }
}
console.log(JSON.stringify(report,null,2))
