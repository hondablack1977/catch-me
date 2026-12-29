$('loading').hidden=true
const gl=renderer.getContext()
window.dev=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
let lap,at,hash,bits=new Float64Array(1),binary=new Uint32Array(bits.buffer)
function hashNum(x){
 bits[0]=Number(x??-17)
 hash=Math.imul(hash^binary[0],16777619)
 hash=Math.imul(hash^binary[1],16777619)
}
function advanceOne(){
 while(lap.events[at]?.at===tape.tick){
  const e=lap.events[at++]
  tape.input(e.i,e.key,e.down,e.stamp,{shown:e.orb,early:e.early})
 }
 tape.step()
 for(const x of [game.b.x,game.b.y,game.b.z,game.c,game.real,game.station,game.time,game.mode==='win'])hashNum(x)
 for(const r of players()){
  for(const x of [r.p.x,r.p.y,r.p.z,r.p.yaw,r.heading,r.speed,r.low,r.grounded,r.drift,r.boost,r.impacts,r.tossTime,r.staffHit?.time,r.staffHit?.before,r.staffHit?.after,r.misses,r.flight?.active,r.flight?.offset,r.ride?.t,r.travel,r.nav?.i,r.nav?.k,r.nav?.d,r.transit?.id,r.transit?.t,r.transit?.lane,r.transit?.safe,r.depth,r.p.deck])hashNum(x)
 }
}
window.setup=data=>{
 replay=null;finish=null;showcase=0;lap=data;at=0;hash=2166136261
 dual=data.pair;swapped=!!data.swap;side=!!data.side;select.value=String(data.id)
 game=new Circuit(data.id,dual,side,data.seed)
 game.swapped=swapped;game.side=side
 tape=new Recording(game)
 $('cover').hidden=true;$('hud').hidden=$('tools').hidden=$('pause').hidden=false
 $('hud').classList.toggle('solo',!dual)
 views[1].root.hidden=!dual
 document.body.classList.remove("choosing","paused","result")
 document.body.classList.add('play')
 count=debt=0;state='play';alignViews()
 draw(.016)
}
function record(){
 return {tick:tape.tick,commands:at,hash:hash>>>0,mode:game.mode,views:players().map((r,i)=>[r.zone,r.p.x,r.p.z,r.impacts,r.misses,r.staffHit?.before,r.staffHit?.after,views[i].cam.matrixWorld.toArray()])}
}
window.skip=n=>{
 while(tape.tick<n){
  advanceOne()
  if(tape.tick===n||(tape.tick>n-8&&!(tape.tick%2)))draw(1/60)
 }
 return record()
}

window.series=async windows=>{
 const rows=[]
 for(const [label,from,to] of windows){
  while(tape.tick<from)advanceOne()
  let previous,series=[],cpu=[]
  do{
   const now=await new Promise(r=>requestAnimationFrame(r))
   if(previous!==undefined)series.push(now-previous)
   previous=now
   const begin=performance.now()
   advanceOne();advanceOne();draw(1/60)
   cpu.push(performance.now()-begin)
  }while(tape.tick<to)
  rows.push({label,series,cpu})
 }
 return {rows,w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,gpu:window.dev}
}
window.finishProbe=()=>{
 if(game.mode==='run')throw Error('not finished')
 const match=record()
 showcase=0;end();draw(.52);draw(.62)
 return {...match,visited:game.visited,winners:game.winners}
}
window.slowProbe=()=>{
 $('review').click()
 replay.advance(replay.begin)
 for(let k=0;k<307;k++)playback(1/60)
 return {sim:game.mode,step:replay.tick,keys:players().map(r=>[r.p.x,r.p.y,r.p.z,r.flight?.offset]),cams:views.slice(0,players().length).map(v=>v.cam.matrixWorld.toArray())}
}
window.physicsOnly=n=>{while(tape.tick<n)advanceOne()}
