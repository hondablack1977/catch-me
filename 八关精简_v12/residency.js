// One store per game window. No gameplay object is created or advanced here.
import * as T from 'three'
import {art} from 'hq-profiles'
const source=/*PAINTER*/,measured=/*MEASURE*/
const painted=new Map(),pending=new Map(),dropped=new Set(),wanted=new Set()
const jobs=new Map(),retiring=new Map(),live=new Set(),passes=new Set()
const highWater={textures:0,geometries:0,programs:0}
let gpu,worker,workerDisabled=false,grounds,epoch=0,ticket=0,frame=0,when=0
let active,wasRunning,lastRail,cityParts,theatreScene
let prepGrid,adoptTables
export function handoff(grid,tables){prepGrid=grid;adoptTables=tables}
function prepareGrid(id){
 if(!prepGrid||!exits.has(id-1)||active?.routes?.[id]||prepGrid.ready(id))return
 const key='survey.'+id
 if(!jobs.has(key))queue(key,()=>{
  if(exits.has(id-1)&&!active?.routes?.[id])prepGrid(id)
 })
}
let pendingIdle=false,phase='',trace=false,queryExt,query
const timings=[],ticks=[],queries=[]
const calls=Object.create(null),cost=Object.create(null)
let sent=0
export const clock=()=>performance.now()
export function mark(op,begin,detail){
 if(!measured||!trace)return
 const elapsed=clock()-begin
 if(elapsed>.2||detail!==undefined)timings.push({frame,op,ms:elapsed,detail,at:begin})
 if(timings.length>16000)timings.splice(0,4000)
}
export function instrument(renderer){
 gpu=renderer
 if(gpu.compileAsync)art(primeUpload)
 if(!measured)return
 const gl=gpu.getContext()
 const names=['texImage2D','texSubImage2D','texStorage2D','generateMipmap','bufferData','bufferSubData','compileShader','linkProgram','getProgramParameter','getShaderParameter','getUniformLocation','getActiveUniform','getActiveAttrib','getAttribLocation','useProgram','getProgramInfoLog','checkFramebufferStatus','finish','readPixels','deleteTexture','deleteBuffer']
 let enabled=false
 window.v11={
  footprint,
  start(device=false){
   if(!enabled){
    for(const op of names){
     const fn=gl[op].bind(gl)
     gl[op]=function(...args){
      if(!trace)return fn(...args)
      const a=clock(),out=fn(...args),end=clock()
      calls[op]++;cost[op]+=end-a
      if(op==='bufferData')sent+=args[1]?.byteLength||0
      if(op==='bufferSubData')sent+=args[4]?args[4]*args[2].BYTES_PER_ELEMENT:(args[2]?.byteLength||0)
      if(op==='getProgramInfoLog'&&end-a>.2){
       const p=gpu.info.programs.find(p=>p.program===args[0])
       mark('gl.'+op,a,{name:p?.name,key:p?.cacheKey?.slice(-185),id:p?.id})
      }else if(op==='linkProgram'||op==='compileShader')mark('gl.'+op,a,phase)
      else if(end-a>.15)mark('gl.'+op,a,op.startsWith('buffer')?args[1]?.byteLength||args[2]?.byteLength:undefined)
      return out
     }
    }
    const real=gpu.render.bind(gpu)
    gpu.render=(scene,cam)=>{
     if(!trace)return real(scene,cam)
     const a=clock(),n=gpu.info.programs.length
     try{return real(scene,cam)}finally{
      if(gpu.info.programs.length>n)mark("program.new",a,gpu.info.programs.slice(n).map(p=>[p.name,p.cacheKey.length>450?p.cacheKey.slice(0,200)+p.cacheKey.slice(-77):p.cacheKey]))
      if(clock()-a>2)mark('render',a,{phase,calls:gpu.info.render.calls,triangles:gpu.info.render.triangles})
     }
    }
    enabled=true
   }
   if(device)queryExt=gl.getExtension('EXT_disjoint_timer_query_webgl2')
   timings.length=ticks.length=0;trace=true;sent=0
   for(const op of names)calls[op]=cost[op]=0
  },
  stop(){trace=false;return this.read()},
  read(){return {timings,ticks,frame,phase,calls,cost,sent,highWater,info:stats(),queryAvailable:!!queryExt}}
 }
}
function stats(){
 return {...gpu.info.memory,programs:gpu.info.programs.length,ready:[...painted.keys()],pending:[...pending.keys()],dropped:[...dropped],jobs:jobs.size,common:shared.size,groups:[...demand],used:used.size,clearing:reclaim.size,disposed:disposedModels,restored:restoredModels,waiting:tasks.size,models:held.size,requested:inflight.size,releases:retiring.size,epoch,workerDisabled}
}
function startTimer(){
 if(!trace||!queryExt)return
 const gl=gpu.getContext()
 if(gl.getParameter(queryExt.GPU_DISJOINT_EXT))for(const item of queries.splice(0))gl.deleteQuery(item.q)
 while(queries.length&&gl.getQueryParameter(queries[0].q,gl.QUERY_RESULT_AVAILABLE)){
  const {q,at}=queries.shift()
  timings.push({frame:at,op:'gpu.frame',ms:gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6})
  gl.deleteQuery(q)
 }
 if(queries.length<16){
  query=gl.createQuery()
  gl.beginQuery(queryExt.TIME_ELAPSED_EXT,query)
 }
}
export function firstRail(g){if(lastRail===g)return false;lastRail=g;return true}
export function city(scene,link,mall){
 cityParts={scene,link,mall}
 // Link reflection for the legacy boot bank only. The boot pass has already
 // issued its first draws. Do not defer their query until the first race.
 const t=clock()
 art(()=>{
  for(const p of gpu.info?.programs||[]){
   p.getUniforms();p.getAttributes();checked.add(p)
  }
 })
 if(measured&&window.v11)window.v11.boot={reflect:clock()-t,programs:gpu.info?.programs?.length}
}
export function watch(scene){theatreScene=scene}
export function registerGrounds(map){grounds=map}
function station(key){return key>20?Math.floor(key/10):Math.floor(key/2)}
function expired(key){return !wanted.has(key)&&!(live.has(station(key))&&grounds?.has(key))}
function free(tex){
 tex.dispose()
 if(tex.image?.width===3072)tex.image.width=tex.image.height=1
}
function release(key){
 const begin=clock()
 if(!expired(key))return
 const a=painted.get(key)
 if(a){painted.delete(key);free(a.tex);a.grid?.dispose()}
 const g=grounds?.get(key)
 if(g&&!dropped.has(key)){
  // The arrival clone shares the source material. A single ownership check
  // covers both. Keep the small shells so a restart doesn't create new IDs.
  dropped.add(key)
  free(g.material.map)
  g.geometry.dispose()
  if([4,8].includes(station(key))){
   for(const name of Object.keys(g.geometry.attributes))g.geometry.deleteAttribute(name)
   g.geometry.setIndex(null)
  }
  mark('dispose.ground',begin,key)
 }
}
function ticketFor(key){return epoch+':'+key+':'+(++ticket)}
function invalidate(key){
 pending.delete(key)
 for(const kind of ['paint:','adopt:','upload:','grid:']){
  const name=kind+key,j=jobs.get(name)
  if(j){jobs.delete(name);j.close()}
 }
}
function painter(){
 if(worker||workerDisabled)return worker
 if(typeof OffscreenCanvas==='undefined'||typeof Worker==='undefined'){workerDisabled=true;return}
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
 try{
  const owner=worker=new Worker(url)
  worker.onerror=e=>{
   if(owner!==worker)return
   workerDisabled=true;pending.clear();owner.terminate();worker=null
   mark('worker.unavailable',clock(),e.message)
  }
  worker.onmessage=({data:d})=>{
   if(d.key==='aircraft'){receivePlane(d);return}
   if('model' in d){receive(d);return}
   if(pending.get(d.key)!==d.token){d.bitmap?.close();return}
   if(expired(d.key)){pending.delete(d.key);d.bitmap?.close();return}
   if(d.error){pending.delete(d.key);workerDisabled=true;mark('worker.error',clock(),d.error);return}
   mark('paint.worker',clock(),{key:d.key,cpu:d.paint,grid:d.geo,seating:d.seating})
   queue('adopt:'+d.key,()=>{
    if(pending.get(d.key)!==d.token){d.bitmap.close();return}
    pending.delete(d.key)
    if(d.tables)adoptTables?.(d.tables)
    const c=document.createElement('canvas');c.width=c.height=3072
    const b=c.getContext('bitmaprenderer')
    if(b)b.transferFromImageBitmap(d.bitmap)
    else{c.getContext('2d').drawImage(d.bitmap,0,0);d.bitmap.close()}
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const grid=d.arrays?installGrid(new T.BufferGeometry(),d.arrays):null
    const asset={tex,grid}
    painted.set(d.key,asset)
    queue('upload:'+d.key,()=>{if(painted.get(d.key)===asset)gpu.initTexture(tex)},()=>{},d.key)
    if(grid)queue('grid:'+d.key,()=>{if(painted.get(d.key)===asset)touch(grid);if(grid.boundingSphere===null)grid.computeBoundingSphere()},()=>{},d.key)
   },()=>d.bitmap.close(),d.key)
  }
 }catch{workerDisabled=true}
 finally{URL.revokeObjectURL(url)}
 return worker
}
export function installGrid(g,a){
 if(a.isBufferGeometry){
  moveBuffers(g,a)
 }else{
  for(const name of ['position','normal','uv'])g.setAttribute(name,new T.BufferAttribute(a[name],name==='uv'?2:3))
  g.setIndex(new T.BufferAttribute(a.index,1))
 }
 return g
}
// The route drawings cover both branches. Only the launch cut-out follows
// the chosen last lane. The signature is the actual transform of the cut.
const signs=new Map(),cuts=new WeakMap()
function signature(t,key){
 if(key<=20)return ''
 if(!cuts.has(t)){
  const p=t.locate(t.finish-2.8)
  cuts.set(t,[p.x,p.z,p.yaw].join('/'))
 }
 return cuts.get(t)
}
function identify(t,key){
 const sig=signature(t,key)
 if(signs.get(key)===sig)return
 if(signs.has(key)){
  invalidate(key)
  const a=painted.get(key)
  if(a){painted.delete(key);queue('old:'+ticket++,()=>{free(a.tex);a.grid?.dispose()},()=>{free(a.tex);a.grid?.dispose()})}
  if(grounds?.has(key)&&!dropped.has(key))stale.add(key)
 }
 signs.set(key,sig)
}
const stale=new Set()
function need(t,key,wet=false,launch=false){
 if(!t?.zones)return
 identify(t,key);wanted.add(key)
 if((grounds?.has(key)&&!dropped.has(key)&&!stale.has(key))||pending.has(key)||painted.has(key)||workerDisabled)return
 const token=ticketFor(key)
 const picks=t.zones.filter(q=>q.paths.length>1).map(q=>q.pick)
 pending.set(key,token)
 queue('paint:'+key,()=>{
  if(pending.get(key)!==token)return
  const w=painter()
  if(w)w.postMessage({token,id:t.id,key,picks,wet,launch})
  else pending.delete(key)
 },()=>{},key)
}
export function take(t,wet,launch){
 const id=t.id
 const key=launch?id*10+1:2*id+Number(!!wet)
 identify(t,key);invalidate(key)
 const a=painted.get(key)
 painted.delete(key)
 mark(a?'ground.hit':'ground.sync',clock(),key)
 return a
}
export function restore(key,t,make){
 identify(t,key)
 if(!dropped.has(key)&&!stale.has(key))return
 art(()=>{
  const g=grounds.get(key),rebuilt=make()
  // Reuse the existing material, including any landing-specific shader.
  if(stale.delete(key)&&!dropped.has(key)){
   const old=g.material.map
   queue('replace:'+ticket++,()=>free(old),()=>free(old))
   if([4,8].includes(t.id))g.geometry.dispose()
  }
  g.material.map=rebuilt.material.map
  for(const obj of g.children)obj.material.map=g.material.map
  if([4,8].includes(t.id))installGrid(g.geometry,rebuilt.geometry)
  g.geometry.boundingSphere=null
  dropped.delete(key)
  mark('restore.ground',clock(),key)
 })
}
function queue(name,run,close=()=>{},key=null){
 if(!jobs.has(name))jobs.set(name,{run,close,key})
 else close()
}
function cancel(){
 for(const j of jobs.values())j.close()
 for(const key of held.keys())retired.set(key,frame)
 jobs.clear();pending.clear();tasks.clear();inflight.clear();planned.clear()
 if(worker){worker.terminate();worker=null}
 airPending.clear();epoch++
}
export function enter(renderer,g,racers,state,replay){
 frame++;when=clock();lastRail=null
 const running=state==='play'||replay||state==='pause'||state==='restart'||state==='win'||state==='lost'
 if(g!==active||wasRunning!==running){
  cancel();active=g;wasRunning=running
 }
 live.clear();wanted.clear();passes.clear();exits.clear()
 if(running){
  for(const r of racers){
   const t=r.course,m=r.transit
   if(t){
    live.add(t.id)
    if(dropped.has(t.id*2))need(t,t.id*2)
    if(r.nav.i>=12&&!g.finalStation){
     exits.add(t.id);need(t,t.id*10+1,false,true)
    }
    if(t.id===6)need(t,13,true)
   }
   if(m){
    passes.add(m.id)
    const dest=g.routes?.[m.id+1]
    if(dest){live.add(dest.id);need(dest,2*dest.id)}
    if(m.id===8)live.add(1)
   }
   if(r.ride){passes.add(1);live.add(2)}
   if(!m&&!t)live.add(r.zone==='mall'?2:1)
   if(!m&&!t&&!r.ride&&r.zone==='mall'&&!g.finalStation)exits.add(2)
  }
  if(g.hop){
   passes.add(g.hop.id)
   const dest=g.routes?.[g.hop.id+1]
   if(dest){live.add(dest.id);need(dest,2*dest.id)}
  }
 }else live.add(state==='menu'?Number(document.getElementById('start').value):1)
 refresh()
 if(trace){phase=state+':'+[...live].join('/')+' T'+[...passes].join('/');startTimer()}
}
function drain(idle){
 pendingIdle=false
 const budget=Math.min(3.5,14.2-(clock()-when),idle.timeRemaining()-.8)
 if(budget<1.05)return
 const begin=clock()
 linkReady()
 if(clock()-begin>budget*.65)return
 pump()
 if(retired.size)cleanModel()
 if(reclaim.size)clearUsed()
 for(const [name,j] of jobs){
  jobs.delete(name)
  if(j.key!==null&&expired(j.key)){j.close();continue}
  const a=clock()
  try{art(j.run)}catch(error){
   if(j.key!==null)invalidate(j.key)
   mark('prepare.error',a,{name,error:String(error)})
   console.warn('V11 preparation',name,error)
  }
  mark(name,a)
  if(clock()-begin>budget*.66)break
 }
 if(clock()-begin<budget*.65&&shared.size){
  for(const [name,run] of shared){
   shared.delete(name);completed.add(name)
   const a=clock()
   try{art(run)}catch(error){
    mark('shared.error',a,{name,error:String(error)})
    console.warn('V11 upload',name,error)
   }
   mark(name,a)
   if(clock()-begin>=budget*.72)break
  }
 }
 if(clock()-begin<budget*.84&&retiring.size){
  const [key,born]=retiring.entries().next().value
  if(!expired(key))retiring.delete(key)
  else if(frame-born>12){release(key);retiring.delete(key)}
 }
}
export function after(){
 if(query){
  gpu.getContext().endQuery(queryExt.TIME_ELAPSED_EXT)
  queries.push({q:query,at:frame});query=null
 }
 if(trace){
  const info=stats()
  for(const k of Object.keys(highWater))highWater[k]=Math.max(highWater[k],info[k])
  ticks.push({frame,phase,ms:clock()-when,at:when,...info})
  if(ticks.length>12000)ticks.splice(0,4000)
 }
 for(const [key] of pending)if(expired(key))invalidate(key)
 for(const key of painted.keys())if(expired(key)&&!retiring.has(key))retiring.set(key,frame)
 if(grounds)for(const key of grounds.keys()){
  if(typeof key!=='number'||dropped.has(key))continue
  if(!expired(key))retiring.delete(key)
  else if(!retiring.has(key))retiring.set(key,frame)
 }
 prepare()
 if(!pendingIdle&&(unresolved||jobs.size||retiring.size||shared.size||reclaim.size||retired.size||(tasks.size&&!workerDisabled))){
  pendingIdle=true
  if(typeof requestIdleCallback==='function')requestIdleCallback(drain)
  else setTimeout(()=>drain({timeRemaining:()=>4}),1)
 }
}

// One hidden 4 × 4 render target for driver uploads. Compile against the
// default framebuffer first (its sRGB variant differs from the target).
// Never attach, move or reparent a live mesh or touch the viewport cameras.
let sandbox
function setupBench(){
 const world=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.1,800)
 const light=new T.DirectionalLight(),sky=new T.HemisphereLight(),rim=new T.DirectionalLight()
 light.castShadow=true;light.shadow.mapSize.set(8,8)
 world.add(light,sky)
 world.fog=new T.Fog(0xdddddd,5,40)
 camera.position.z=6
 const neutral=new T.MeshBasicMaterial(),tile=new T.BoxGeometry()
 const single=new T.Mesh(tile,neutral),instanced=new T.InstancedMesh(tile,neutral,1)
 const tinted=new T.InstancedMesh(tile,neutral,1)
 tinted.setColorAt(0,new T.Color())
 for(const m of [single,instanced,tinted])m.frustumCulled=false
 return {world,camera,target:new T.WebGLRenderTarget(4,4),neutral,tile,single,instanced,tinted,rim}
}
let neutralReady=false
function primeUpload(){
 const b=sandbox??=setupBench(),old=gpu.getRenderTarget()
 const {world,camera,single,target}=b
 world.add(single)
 try{
  gpu.setRenderTarget(target)
  gpu.compileAsync(world,camera).then(()=>{neutralReady=true}).catch(e=>console.warn('V11 neutral shader',e))
 }finally{
  world.remove(single)
  gpu.setRenderTarget(old)
 }
}
// The nested cup pass is unlit, without fog and targets a linear texture.
// Use its exact vertex layout and output, without moving either real camera.
export function mirrorProgram(geo,mat,target){
 if(!gpu.compileAsync)return
 const old=gpu.getRenderTarget(),scene=new T.Scene()
 const m=new T.InstancedMesh(geo,mat,1)
 scene.add(m)
 try{
  gpu.setRenderTarget(target(gpu))
  gpu.compileAsync(scene,sandbox.camera).catch(e=>console.warn('V11 cup shader',e))
 }finally{gpu.setRenderTarget(old)}
}
function prepareProgram(g,mat,mode,rim){
 const b=sandbox??=setupBench(),sample=mode===2?b.tinted:mode===1?b.instanced:b.single
 const {world,camera}=b
 sample.geometry=g;sample.material=mat;sample.receiveShadow=true
 world.add(sample)
 if(rim)world.add(b.rim)
 try{
  // Only the display variant belongs here. Never change the live material
  // to the linear off-screen pipeline just to force a buffer upload.
  const start=clock()
  gpu.compileAsync(world,camera).then(()=>{
   if(trace&&clock()-start>5)mark('compile.ready',start,mat.id)
  }).catch(e=>console.warn('V11 display shader',e))
 }finally{
  world.remove(sample)
  if(rim)world.remove(b.rim)
  sample.geometry=b.tile;sample.material=b.neutral
 }
}
function touch(geo,mat,mode=0,compile=false,rim=false){
 if(!geo?.attributes.position)return
 if(compile&&mat)prepareProgram(geo,mat,mode,rim)
 if(!neutralReady)return
 const b=sandbox,mesh=b.single
 const {world,camera,target}=b,old=gpu.getRenderTarget()
 const {start,count}=geo.drawRange
 mesh.geometry=geo;mesh.material=b.neutral;mesh.receiveShadow=false
 world.add(mesh)
 try{
  geo.setDrawRange(0,3)
  gpu.setRenderTarget(target)
  gpu.render(world,camera)
 }finally{
  geo.setDrawRange(start,count)
  gpu.setRenderTarget(old)
  world.remove(mesh)
  mesh.geometry=b.tile
 }
}
const shared=new Map(),registered=new WeakSet()
let stagedCity=false,stagedField=false
const uploads=new WeakSet(),surfaces=new WeakSet(),linked=new WeakSet()
function addMesh(m){
 if(!m.isMesh||m.isSkinnedMesh||Array.isArray(m.material)||!m.geometry?.attributes.position)return
 const mat=m.material,g=m.geometry
 if(!mat||mat.isShaderMaterial||mat.isRawShaderMaterial||g.morphAttributes.position)return
 const mode=m.isInstancedMesh?m.instanceColor?2:1:0
 const tex=mat.map
 if(tex&&!tex.isRenderTargetTexture&&!uploads.has(tex)){
  uploads.add(tex)
  shared.set('texture:'+tex.id,()=>gpu.initTexture(tex))
 }
 // All of a geometry's static vertex buffers share one upload. Material
 // permutations can differ even on the same mesh (e.g. shop signs).
 const compile=!linked.has(mat)
 const buffer=!surfaces.has(g)
 if(!buffer&&!compile)return
 surfaces.add(g);linked.add(mat)
 shared.set('mesh:'+m.id,()=>touch(g,mat,mode,compile))
}
function schedule(root){
 if(!root||registered.has(root))return
 registered.add(root)
 root.traverse(addMesh)
}
// Shared assets outlive a cancelled round. Keep a separate queue so
// invalidating a paint ticket never loses an unfinished common upload.
const completed=new Set(),facilities=new Map()
export function defer(label,work){if(!completed.has(label)&&!shared.has(label))shared.set(label,work)}
export function register(id,run){
 if(!facilities.has(id))facilities.set(id,[])
 facilities.get(id).push(run)
}
function prepare(){
 if(cityParts&&!stagedCity&&(live.has(1)||live.has(2))){
  stagedCity=true
  defer('city.catalogue',()=>schedule(cityParts.mall))
 }
 if(theatreScene&&!stagedField){
  stagedField=true
  defer('theatre.catalogue',()=>schedule(theatreScene))
 }
 for(const id of live)stage(id)
 for(const id of passes)stage(id)
 for(const id of exits)if(id<8)stage(id+1)
}
function stage(id){
 const list=facilities.get(id)
 if(!list)return
 for(const run of list)run()
 facilities.delete(id)
}
export function warmGeometry(g,material,mode=0,compile=false){touch(g,material,mode,compile)}
export function warmGroup(root){schedule(root)}
export function upload(attr,count){
 if(!attr||count<=0)return
 // Three clears the ranges after a real upload. Refresh from zero even
 // after an invisible pass, which may not have reached WebGL at all.
 attr.clearUpdateRanges()
 if(count<attr.count)attr.addUpdateRange(0,count*attr.itemSize)
 attr.needsUpdate=true
}

// The worker only constructs immutable attributes. Use the original
// render-time mesh and material. Never prime matrices, actors, visibility,
// camera, reflections or the game clock on a worker.
import recipes from './recipes.json'
const exits=new Set(),demand=new Set(),tasks=new Map(),held=new Map(),loaded=new Set()
const inflight=new Map(),retired=new Map(),planes=Array.from({length:9},(_,id)=>({id,zones:[]}))
const lots=new Map(),badges=new Map()
const animals='humpback mola blue orca shark jelly ribbon angler octopus'.split(' ')
const prefix=(type,name)=>type+':'+name
function configure(){
 // The wash car and the wheel cabin use the very same three painted bases.
 // Keep a single owner even while different views are on different rides.
 const bases=recipes.T5.filter(([type,,key])=>type==='ride'&&key==='base')
 for(const [,,,color] of bases)recipes.T8.push(['ride','glass:'+color,'glass',color])
 recipes.T8.push(['ride','wing:0','wing',0],['ride','upright:2372950','upright',0x243556])
 recipes[6].unshift(...animals.map(name=>['fauna',name]))
 for(const [zone,items] of Object.entries(recipes)){
  const id=Number(zone.replace('T','')),ride=zone[0]==='T'
  for(const spec of items){
   const [type,name]=spec
   // These shapes have a second selector depending on dimensions not
   // represented by the shared key. Leave the live renderer in charge.
   if(type==="hall"&&name.startsWith("post"))continue
   if(type==='wild'&&/^(fence|seat|tabletop)/.test(name))continue
   if(type==='ride'&&/^(quay|bankDay|foot[WE]|verge|grille|river|filigree|cup:|plate:|pole:|parasol:|disk:)/.test(name))continue
   const bucket=bases.includes(spec)?'cabins':ride&&/^tree\d/.test(name)?'banks':zone
   const key=prefix(type,name)
   if(!lots.has(bucket))lots.set(bucket,[])
   lots.get(bucket).push({id,spec,key,bucket})
   badges.set(key,bucket)
  }
 }
}
function plan(bucket){
 if(!lots.has(bucket))return
 demand.add(bucket)
 if(planned.has(bucket))return
 planned.add(bucket)
 for(const job of lots.get(bucket)){
  const {key}=job
  if(!loaded.has(key)&&!held.has(key)&&!inflight.has(key))tasks.set(key,job)
 }
}
const planned=new Set()
function planScene(id,exit){
 if(id===1||id===4)requestPlane('jet')
 if(id===3||id===8)requestPlane('blimp')
 plan(String(id))
 if(!exit||id<2)return
 plan('T'+id);plan('banks')
 if(id===5||id===8)plan('cabins')
 // The base map uses every branch, even prior to choosing a route.
 // Only prepaint this route-independent texture. Never guess an exit.
 if(id<8){
  plan(String(id+1))
  if(id===2)prepareGrid(3)
  if(!grounds?.has((id+1)*2)||dropped.has((id+1)*2))need(planes[id+1],(id+1)*2)
 }
}
function refresh(){
 if(!lots.size)configure()
 demand.clear()
 for(const id of live)planScene(id,exits.has(id))
 for(const id of passes)planScene(id,true)
 retireUsed()
 for(const b of planned)if(!demand.has(b)){
  planned.delete(b)
  for(const {key} of lots.get(b)){
   tasks.delete(key)
   inflight.delete(key)
   if(held.has(key))retired.set(key,frame)
  }
 }
}
function pump(){
 if(!tasks.size||workerDisabled||inflight.size>=4)return
 const w=painter()
 if(!w)return
 while(tasks.size&&inflight.size<4){
  const [key,job]=tasks.entries().next().value
  tasks.delete(key)
  if(!demand.has(job.bucket)||loaded.has(key))continue
  const token=ticketFor(key)
  inflight.set(key,token)
  w.postMessage({id:job.id,key,token,spec:job.spec})
 }
}
function receive(d){
 const {key,model}=d
 if(inflight.get(key)!==d.token)return
 inflight.delete(key)
 if(!model){mark('recipe.failed',clock(),{key,error:d.error});return}
 if(!demand.has(badges.get(key))||loaded.has(key))return
 const a=clock()
 art(()=>{
  const g=new T.BufferGeometry()
  for(const [k,[arr,n]] of Object.entries(model.attrs))g.setAttribute(k,new T.BufferAttribute(arr,n))
  g.setIndex(new T.BufferAttribute(model.index,1))
  held.set(key,g)
  retired.delete(key)
  queue('preload.'+key,()=>{
   if(held.get(key)!==g||!demand.has(badges.get(key)))return
   g.computeBoundingSphere()
   touch(g)
  })
 })
 if(trace)mark('recipe.received',a,{key,worker:d.elapsed})
}
// Slots referenced by real meshes are distinct from speculative buffers.
// Never dispose an active slot. Both views may hold the same group.
const used=new Map(),reclaim=new Map(),byGeometry=new WeakMap(),buckets=new Map()
let disposedModels=0,restoredModels=0
function attach(key,g,bucket){
 if(!bucket||!lots.has(bucket))return g
 const record={key,g,bucket,last:frame}
 used.set(key,record)
 byGeometry.set(g,record)
 if(!buckets.has(bucket))buckets.set(bucket,new Set())
 buckets.get(bucket).add(record)
 return g
}
export function remember(g){
 const r=byGeometry.get(g)
 if(r)r.last=frame
}
function retireUsed(){
 for(const [b,list] of buckets){
  if(demand.has(b))continue
  for(const item of list)if(!reclaim.has(item))reclaim.set(item,frame)
  buckets.delete(b)
 }
}
function clearUsed(){
 let n=0
 for(const [item,born] of reclaim){
  if(frame-born<30)break
  const {key,g,bucket}=item
  if(demand.has(bucket)){
   reclaim.delete(item)
   if(!buckets.has(bucket))buckets.set(bucket,new Set())
   buckets.get(bucket).add(item)
   continue
  }
  if(frame-item.last<30)continue
  const a=clock()
  // Drop GL buffers and VAOs before detaching the large typed arrays.
  const bytes=Object.values(g.attributes).reduce((sum,v)=>sum+v.array.byteLength,g.index?.array.byteLength||0)
  g.dispose()
  for(const name of Object.keys(g.attributes))g.deleteAttribute(name)
  g.setIndex(null);g.boundingSphere=g.boundingBox=null
  loaded.delete(key);byGeometry.delete(g);used.delete(key);reclaim.delete(item)
  disposedModels++
  if(trace)mark('dispose.used',a,{key,bytes})
  if(++n>=3||clock()-a>.45)break
 }
}
function moveBuffers(dest,src){
 for(const [key,attr] of Object.entries(src.attributes)){
  dest.setAttribute(key,attr)
  src.deleteAttribute(key)
 }
 dest.setIndex(src.index);src.setIndex(null)
 dest.boundingSphere=src.boundingSphere
 // Release the staging VAO, preserving the attribute buffers now owned
 // by dest. Three removes just attributes still attached on dispose.
 src.dispose()
 return dest
}
export function revive(dest,type,name,create,bucket){
 art(()=>{
  const src=acquire(type,name,create,bucket)
  moveBuffers(dest,src)
  const r=byGeometry.get(src)
  if(r){byGeometry.delete(src);r.g=dest;byGeometry.set(dest,r)}
  restoredModels++
  if(trace)mark('restore.used',clock(),type+':'+name)
 })
}
function cleanModel(){
 for(const [key,born] of retired){
  if(frame-born<20)break
  retired.delete(key)
  if(demand.has(badges.get(key)))continue
  const g=held.get(key)
  if(g){g.dispose();held.delete(key);break}
 }
}
export function acquire(type,name,create,group){
 const key=prefix(type,name),g=held.get(key)
 const bucket=badges.get(key)||group
 if(bucket)loaded.add(key)
 tasks.delete(key);inflight.delete(key);retired.delete(key)
 if(g){
  held.delete(key)
  if(trace)mark('reuse.'+type,clock(),name)
  return attach(key,g,bucket)
 }
 const at=clock(),result=create()
 if(trace)mark('construct.'+type,at,name)
 return attach(key,result,bucket)
}
export function animal(key,create){
 // Non-art geometry has a UUID at first use. Construct its real shell at
 // the original time and install the arrays prepared by the worker.
 if(!held.has('fauna:'+key))return acquire('fauna',key,create)
 const dest=new T.BufferGeometry()
 revive(dest,'fauna',key,create,'6')
 return dest
}
export function variant(ids,material,mode){
 // Use the actual vertex layout for painted, sewn and lit surfaces.
 for(const id of ids)register(id,()=>defer('shader.'+material.id,()=>{
  const g=new T.BoxGeometry(),count=g.attributes.position.count
  g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(count*3).fill(1),3))
  g.setAttribute('sewing',new T.Float32BufferAttribute(new Float32Array(count),1))
  try{prepareProgram(g,material,mode,false)}finally{g.dispose()}
 }))
}
export const stamp=()=>frame
function footprint(){
 const unique=new Set(),items={}
 let bytes=0
 function count(g,bucket){
  if(!g||unique.has(g))return
  unique.add(g)
  const size=Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,g.index?.array.byteLength||0)
  bytes+=size;items[bucket]=(items[bucket]||0)+size
 }
 for(const {g,bucket} of used.values())count(g,bucket)
 for(const g of held.values())count(g,'speculative')
 if(grounds)for(const g of grounds.values())count(g.geometry,'terrain')
 for(const root of [theatreScene,cityParts?.scene,cityParts?.link])root?.traverse(o=>{
  if(o.isMesh)count(o.geometry,'other')
 })
 return {bytes,items,geometries:unique.size,retained:[...used.keys()],ceilings:Object.fromEntries([...lots].map(([k,v])=>[k,v.length])),...stats()}
}

// Build only the presentation layer. Its objects are attached in their
// original order at the first natural theatre entry, including both mirrors.
let staged,installed=false
export function primeStage(create){
 if(installed||staged)return
 const scene=new T.Scene(),mat=new T.MeshStandardMaterial({roughness:.69})
 const presentation=create(scene,mat)
 staged={scene,presentation}
 variant([2],mat,2)
}
export function attachStage(create,scene,mat){
 installed=true
 if(!staged)return create(scene,mat)
 const {scene:relay,presentation}=staged
 staged=null
 for(const child of relay.children.slice())scene.add(child)
 relay.add=(...args)=>scene.add(...args)
 scene.onBeforeRender=relay.onBeforeRender
 presentation.bind(mat)
 return presentation
}
const checked=new WeakSet()
let unresolved=false
function linkReady(){
 if(!gpu.info?.programs)return
 unresolved=false
 for(const p of gpu.info.programs){
  if(checked.has(p))continue
  if(!p.isReady()){unresolved=true;continue}
  const a=clock()
  art(()=>{p.getUniforms();p.getAttributes()})
  checked.add(p)
  mark('shader.reflect',a)
  if(clock()-a>.32){unresolved=true;break}
 }
}

// A newly constructed InstancedMesh normally writes 640 identity matrices.
// Every visible entry here is assigned by put(), including on the first
// frame. Preserve capacity and submission order; skip the unused writes.
export function instances(geometry,material,n){
 const m=new T.InstancedMesh(geometry,material,0)
 m.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(n*16),16)
 return m
}
const viewBanks=[]
export function prepareLobby(office){
 art(()=>{
  const {camera,tile,target}=sandbox
  // The shadow pass uses a linear target without scene fog. Lighting counts
  // still affect Three's program keys. Keep these two contexts independent.
  for(const count of [1,2]){
   const light=new T.DirectionalLight(),context=new T.Scene(),group=new T.Group()
   light.castShadow=true
   context.add(light,new T.HemisphereLight())
   if(count===2)context.add(new T.DirectionalLight())
   const skin=new Map()
   office.traverse(m=>{
    if(m.isSkinnedMesh)skin.set(m.geometry.morphAttributes.position?.length||0,m)
   })
   const plain=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.BackSide})
   const two=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
   const withColor=new T.InstancedMesh(tile,plain,1)
   withColor.setColorAt(0,new T.Color())
   group.add(withColor,new T.InstancedMesh(tile,plain,1),new T.InstancedMesh(tile,new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),1),new T.InstancedMesh(tile,two,1),new T.Mesh(tile,plain),new T.Mesh(tile,two))
   for(const m of skin.values()){
    const mat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide,map:m.material.map})
    group.add(new T.SkinnedMesh(m.geometry,mat))
   }
   const old=gpu.getRenderTarget()
   try{
    gpu.setRenderTarget(target)
    gpu.compileAsync(group,camera,context).catch(e=>console.warn('V11 shadow',e))
    if(count===1){
     const mirror=new T.Scene()
     mirror.add(new T.InstancedMesh(tile,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),1))
     gpu.compileAsync(mirror,camera).catch(e=>console.warn('V11 mirror',e))
     viewBanks.push(mirror)
    }
   }finally{gpu.setRenderTarget(old)}
   context.fog=new T.Fog(0,1,5)
   const samples=new T.Group()
   for(const m of skin.values())samples.add(new T.SkinnedMesh(m.geometry,m.material))
   const colored=new T.InstancedMesh(tile,new T.MeshBasicMaterial(),1)
   colored.setColorAt(0,new T.Color())
   samples.add(colored)
   gpu.compileAsync(samples,camera,context).catch(e=>console.warn('V11 actor',e))
   viewBanks.push(group,samples)
  }
 })
}
export function alignLights(scene){
 art(()=>gpu.compile(new T.Group(),sandbox.camera,scene))
}

// Before the wheel arrives, warm both the one-sun portal and two-sun lobby.
// A real office instance can be uncoloured. Compiling only a tinted copy
// would miss the ceiling, ghost chairs and wood trim at the handover.
export function lobbyPrograms(office,rail){
 if(!office)return
 // The lobby is already a child of the ride on its very first frame.
 // Shader compilation alone does not initialize its textures or vertex buffers.
 // Schedule immutable data only. Leave live visibility and transforms untouched.
 function uploadDoor(o){
  const g=o.geometry,tex=o.material.map
  if(tex&&!tex.isRenderTargetTexture&&!uploads.has(tex)){
   uploads.add(tex)
   defer('door.map.'+tex.id,()=>gpu.initTexture(tex))
  }
  if(g?.attributes.position&&!surfaces.has(g)){
   surfaces.add(g)
   defer('door.geometry.'+g.id,()=>touch(g))
  }
 }
 const seen=new Set()
 function add(g,mat,mode,rim){
  if(!mat||Array.isArray(mat))return
  const k=[mat.id,mode,+!!g.attributes.color,+rim].join('.')
  if(seen.has(k))return
  seen.add(k)
  defer('door.'+k,()=>prepareProgram(g,mat,mode,rim))
 }
 office.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh)return
  uploadDoor(o)
  for(const rim of [false,true]){
   if(!o.geometry.attributes.coat)add(o.geometry,o.material,+!!o.isInstancedMesh,rim)
   if(o.isInstancedMesh)add(o.geometry,o.material,2,rim)
  }
 })
 add(sandbox.tile,rail,2,false)
}

// The office may have had no normal draw yet (menu starts at another stop).
// Supply the real two-sun state before the *first* shadow pass. Three populates
// its light-count keys only after shadows, so cold entry otherwise links empty
// light-count depth variants as well as the regular ones.
export function arrivalPrograms(office,dress){
 if(!office||!gpu.compileAsync)return
 const {tile,camera}=sandbox
 defer('entry.lights',()=>alignLights(office))
 const pass=(name,f)=>defer('entry.'+name,()=>{
  const samples=new T.Group()
  f(samples)
  gpu.compileAsync(samples,camera,office).catch(e=>console.warn('V11 arrival',e))
  viewBanks.push(samples)
 })
 pass('paving',group=>{
  const mat=new T.MeshStandardMaterial({roughness:.69})
  dress(mat,4)
  const sample=new T.InstancedMesh(tile,mat,1)
  sample.setColorAt(0,new T.Color())
  group.add(sample)
 })
 pass('panel',group=>{
  const map=new T.Texture()
  group.add(new T.Mesh(tile,new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide})))
 })
 pass('paper',group=>{
  const page=office.children.find(o=>o.material?.isMeshLambertMaterial&&o.material.map&&o.material.side===T.DoubleSide)
  if(page)group.add(new T.Mesh(page.geometry,page.material))
  for(const transparent of [false,true])group.add(new T.Mesh(tile,new T.MeshLambertMaterial({transparent})))
 })
 pass('accents',group=>{
  const icon=office.children.find(o=>o.isSprite&&o.material.map)
  if(icon)group.add(new T.Sprite(icon.material))
 })
}
export function sampleGround(mat){
 if(!gpu.compileAsync)return
 // Same sRGB display path as the original park landing, no new draw pass.
 prepareProgram(sandbox.tile,mat,0,false)
 viewBanks.push(mat)
}

// Two rigid aircraft, each assembled at most once per viewport scene.
// Inputs are opaque static pieces only. Keep poses and alpha local to the view.
const airPending=new Map(),airPrepared=new Map()
function requestPlane(kind){
 if(workerDisabled||airPending.has(kind)||airPrepared.has(kind))return
 const token=ticketFor(kind)
 airPending.set(kind,token)
 queue('aircraft.'+kind,()=>{
  const w=painter()
  if(w)w.postMessage({id:kind,token,key:'aircraft'})
 })
}
function receivePlane(d){
 if(airPending.get(d.id)!==d.token)return
 if(d.error){mark('aircraft.error',clock(),d.error);return}
 const plan=[]
 for(const [j,group] of d.groups.entries())queue('air.'+d.id+'.'+j,()=>{
  if(airPending.get(d.id)!==d.token)return
  plan.push(group.map(attributes=>{
   const g=new T.BufferGeometry()
   for(const [k,[array,n]] of Object.entries(attributes))g.setAttribute(k,new T.BufferAttribute(array,n))
   return g
  }))
  if(plan.length===d.groups.length){
   airPending.delete(d.id)
   airPrepared.set(d.id,plan)
  }
 })
}
export function takeAircraft(kind){
 const plan=airPrepared.get(kind)
 if(plan)mark('aircraft.hit',clock(),kind)
 return plan
}
export function planeProgram(mat,rim){
 const g=new T.BoxGeometry()
 if(mat.vertexColors)g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3))
 prepareProgram(g,mat,0,rim)
 viewBanks.push(mat)
}
// Reproduce the actual clone() of a camera-obstructing rival. Animators,
// their solid materials, opacity and view-specific visibility stay untouched.
const fadedKeys=new Set()
export function passenger(parts){
 for(const id of [1,2])register(id,()=>{
  for(const {m,solid} of parts){
   if(!solid.isMeshStandardMaterial)continue
   const k=[+!!solid.map,+!!solid.vertexColors,solid.side,+!!m.isSkinnedMesh,m.geometry.morphAttributes.position?.length||0].join('.')
   if(fadedKeys.has(k))continue
   fadedKeys.add(k)
   for(const rim of [false,true])defer('rival.'+k+rim,()=>{
    const mat=solid.clone()
    mat.transparent=true;mat.depthWrite=false
    const {world,camera,rim:lamp}=sandbox
    const sample=m.isSkinnedMesh?new T.SkinnedMesh(m.geometry,mat):new T.Mesh(m.geometry,mat)
    world.add(sample)
    if(rim)world.add(lamp)
    try{gpu.compileAsync(world,camera).catch(e=>console.warn('V11 rival',e))}
    finally{world.remove(lamp,sample)}
    viewBanks.push(mat)
   })
  }
 })
}
