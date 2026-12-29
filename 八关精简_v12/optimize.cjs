const parts=require('./warm-parts.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),es=require('esbuild')
const base=path.resolve('../八关精简源码_v12'),read=f=>fs.readFileSync(path.join(base,f),'utf8')
const original=read('theatre.js')
const slice=(a,z)=>original.slice(original.indexOf(a),original.indexOf(z,original.indexOf(a)))
const paint=slice(' can.width=can.height=3072',' const tex=new T.CanvasTexture(can)')
const geo=slice(' let surface\n',' const mesh=new T.Mesh(surface')
const workerSource=`
const PI=Math.PI
import * as T from 'three'
import {track} from './tracks.mjs'
import {furnish} from './dining.mjs'
import {threshold} from './zipline.mjs'
import {groveFloor} from './woodland.mjs'
import {groveGrid} from './grove.mjs'
import {banquetFloor} from './banquet'
import {hallPaint,hallGrid} from './neon'
import {cutPools} from './basin'
${slice('const palettes=','function road(')}
${require('./bake.cjs').source}
${require('./aircraft.cjs').source}
self.onmessage=({data:{token,id,key,picks,wet,launch,spec}})=>{
 if(key==='aircraft'){
  try{
   const [groups,transfer]=aircraft(id)
   self.postMessage({token,key,id,groups},transfer)
  }catch(e){self.postMessage({token,key,id,error:String(e)})}
  return
 }
 if(spec){
  const start=performance.now()
  try{
   const [model,transfer]=bake({id,spec})
   self.postMessage({token,key,model,elapsed:performance.now()-start},transfer)
  }catch(e){self.postMessage({token,key,error:String(e),model:false})}
  return
 }
 const begin=performance.now()
 let cursor=0
 try{
  const t=track(id,()=>picks[cursor++]?0:1)
  const can=new OffscreenCanvas(3072,3072)
  const [bg,color,trim,edge]=palettes[t.id]
  ${paint}
  const bitmap=can.transferToImageBitmap()
  const painted=performance.now(),transfer=[bitmap]
  let arrays=null
  if(id===4||id===8){
   ${geo}
   const a=surface.attributes
   arrays={position:a.position.array,normal:a.normal.array,uv:a.uv.array,index:surface.index.array}
   transfer.push(...Object.values(arrays).map(a=>a.buffer))
  }
  const surveyed=performance.now()
  const tables=id===3&&!launch?furnish(t):null
  self.postMessage({token,id,key,bitmap,arrays,tables,paint:painted-begin,geo:surveyed-painted,seating:performance.now()-surveyed},transfer)
 }catch(e){self.postMessage({token,id,key,error:String(e)})}
}
`
// Generated from the same canvas commands and mesh topology as the foreground.
exports.worker=async()=> (await es.build({stdin:{contents:workerSource,resolveDir:base},plugins:[require("./bake.cjs").plugin],nodePaths:[process.env.NODE_PATH],bundle:true,minify:true,write:false})).outputFiles[0].text
exports.install=(b,worker,qa)=>{
 const load=b.onLoad
 load({filter:/\/(tracks|dining)[.]mjs$/},({path:p})=>({
  contents:require('./handoff.cjs').adapt(path.basename(p),fs.readFileSync(p,'utf8')),resolveDir:path.dirname(p)
 }))
 load({filter:/\/divekit[.]js$/},({path:p})=>{
  const s=parts.gear(fs.readFileSync(p,'utf8'))
  assert(s.includes('batch(pack);batch(collar)'))
  return {contents:"import {prepareParts,assemble} from './forms'\n"+s.replace('batch(pack);batch(collar)','prepareParts(pack);prepareParts(collar)').replace('function fit(on){','function fit(on){if(on){assemble(pack);assemble(collar)}'),resolveDir:path.dirname(p)}
 })
 load({filter:/\/rides[.]js$/},({path:p})=>{
  const src=fs.readFileSync(p,'utf8')
  assert.equal(src.split('export function cityBelow({draw}){').length,2)
  return {contents:src.replace('export function cityBelow({draw}){',`
   let blocks
   export function cityBelow({draw,shared}){
    if(!blocks){
     blocks=[]
     buildCity((...args)=>blocks.push(args))
    }
    for(const b of blocks)draw(b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7],0,0,0,shared?b:null)
   }
   function buildCity(draw){`),resolveDir:path.dirname(p)}
 })
 load({filter:/\/residency\.js$/},({path:p})=>({contents:fs.readFileSync(p,'utf8').replace('/*PAINTER*/',()=>JSON.stringify(worker)).replace('/*MEASURE*/',String(qa)),resolveDir:path.dirname(p)}))
 b.onLoad=(opts,get)=>load(opts,async args=>{
  const r=await get(args)
  if(!r||!r.contents)return r
  const name=path.basename(args.path)
  const edit=(a,z)=>{assert.equal(r.contents.split(a).length,2,name+' missing '+a.slice(0,54));r.contents=r.contents.replace(a,()=>z)}
  const use=()=>{r.contents="import * as pool11 from 'craft-residency'\n"+r.contents}
  if(name==='game.js'){
   use()
   r.contents="import {advanceGrid} from './tracks.mjs';import {acceptTables} from './dining.mjs';pool11.handoff(advanceGrid,acceptTables)\n"+r.contents
   edit('function draw(dt){',`function draw(dt){
    pool11.enter(renderer,game,players(),state,!!replay)
    try{return drawGame(dt)}finally{pool11.after()}
   }
   function drawGame(dt){`)
   edit('workers(g,playing,camera)',"const staff11=pool11.clock();workers(g,playing,camera);pool11.mark('office.staff',staff11)")
   edit('}else follow(view,r,dt)',"}else {const at11=pool11.clock();follow(view,r,dt);pool11.mark('office.follow',at11)}")
   r.contents="import {dress as landingCoat11} from 'hq-light'\n"+r.contents
   edit('let drawCity=cityRenderer(renderer)',`pool11.instrument(renderer);pool11.prepareLobby(scene);
    pool11.register(8,()=>pool11.arrivalPrograms(scene,landingCoat11))
    let drawCity=cityRenderer(renderer)`)
  }
  if(name==='theatre.js'){
   use()
   // Reuse the exact landing clipping hook and program key for the zipline.
   const a=r.contents.indexOf('dress(mesh.material,3,{'),z=r.contents.indexOf('mesh.position.set(720,wet',a)
   assert(a>0&&z>a)
   const coating=r.contents.slice(a,z)
   assert(coating.includes('parkFromZip'))
   edit(coating,'roadCoat11(mesh,t,wet,arrival);')
   edit('function road(t,wet,launch=false,arrival=false){',`function roadCoat11(mesh,t,wet,arrival){${coating}}
   pool11.register(3,()=>pool11.defer('park.approach',()=>{
    const material=new T.MeshStandardMaterial({map:new T.Texture(),roughness:.9})
    roadCoat11({material},{id:4},false,true)
    pool11.sampleGround(material)
   }))
   function road(t,wet,launch=false,arrival=false){`)
   edit('function road(t,wet,launch=false,arrival=false){',`function road(t,wet,launch=false,arrival=false){
    const warmed=pool11.take(t,wet,launch)`)
   edit(paint,' if(!warmed){\n'+paint+' }\n')
   edit('const tex=new T.CanvasTexture(can);','const originalTexture=new T.CanvasTexture(can),tex=warmed?.tex||originalTexture;')
   edit(geo,` let surface
    if(warmed?.grid){
     surface=new T.BufferGeometry()
     pool11.installGrid(surface,warmed.grid)
    }else{${geo.replace('let surface','')}}
   `)
   edit("let rise=0","if(shop)pool11.variant([3,4,5,6,7,8],mat,2);let rise=0")
   edit(' const grounds=new Map(),sheet=', ' const grounds=new Map();pool11.registerGrounds(grounds);const sheet=')
   // The transfer strip and playable venue share geometry and the atlas,
   // but clipping and floor shaders belong to their separate coordinates.
   edit('const mesh=road(dest,false,false,true)','const mesh=road(dest,false)')
   edit('const mesh=grounds.get(key).clone()', `const mesh=grounds.get(key).clone()
     if(dest.id===4||dest.id===8){
      mesh.material=new T.MeshStandardMaterial({map:mesh.material.map,roughness:.9})
      roadCoat11(mesh,dest,false,true)
     }`)
   edit('const ground=grounds.get(clone),base=', 'pool11.restore(key,dest,()=>road(dest,false));grounds.get(clone).material.map=grounds.get(key).material.map;const ground=grounds.get(clone),base=')
   edit('const ground=grounds.get(key)\n    ground.visible', 'pool11.restore(key,t,()=>road(t,underwater,boarding||pad||locker||gantry||station));const ground=grounds.get(key)\n    ground.visible')
   edit('const batch=batches(scene),sign=panels(scene)', 'const batch=batches(scene),sign=panels(scene);pool11.watch(scene);pool11.alignLights(scene);const monitor11=true')
   edit('export function theatre(renderer,lobby){','export function theatre(renderer,lobby){const init11=pool11.clock()')
   edit('const monitor11=true,models=',"pool11.mark('theatre.batch',init11);let cut11=pool11.clock();const models=")
   for(const [line,label] of [['const braces=wheelBraces(scene)','actors'],['const masks=models.map(creamMask)','braces'],['const divingGear=models.map(diveKit)','pastry'],['const grounds=new Map()','gear'],['const pelagic=openOcean(scene)','water']]){
    edit(line,"pool11.mark('theatre."+label+"',cut11);cut11=pool11.clock();"+line)
   }
   edit(' return render\n}'," pool11.mark('init.theatre',init11);return render\n}")
  }
  if(name==='live.js'){
   use()
   edit('return {body,cart,opacity}',"pool11.passenger(parts);return {body,cart,opacity}")
   edit('if(railScene.visible)updateRail(g)','if(railScene.visible&&pool11.firstRail(g))updateRail(g)')
   edit(' // Reuse the very same track',' pool11.city(scene,link,mallScene);\n // Reuse the very same track')
  }
  if(name==='stage.js'){
   use()
  }
  if(name==='rooms.js'){
   use()
   edit('make(p);solids.set(key,p.geo())',"solids.set(key,pool11.acquire('rooms',key,()=>{make(p);return p.geo()}))")
   edit('new T.InstancedMesh(solids.get(key),mat,768)','pool11.instances(solids.get(key),mat,768)')
   edit('let room,cam',`let room,cam
   const paths=new WeakMap(),sections=[]
   function flatten(t){
    let slots=paths.get(t)
    if(!slots){
     slots=[]
     for(const q of t.zones)if(q.i<12||q.i>16)for(const lane of q.paths)for(const a of lane.seg)slots.push({a,dist:0})
     paths.set(t,slots)
    }
    return slots
   }`)
   const start=r.contents.indexOf('  const sections=[]'),end=r.contents.indexOf('  sections.sort',start)
   assert(start>0&&end>start)
   edit(r.contents.slice(start,end),`  sections.length=0
  for(const slot of flatten(t)){
   slot.dist=segmentDist(slot.a,eye.x,eye.z)
   if(slot.dist<2704)sections.push(slot)
  }
`)
   edit('indoorUniforms.rug.value.set([s.x,s.z,s.len*s.u,s.len*s.v],4*i)','const u=indoorUniforms.rug.value,j=4*i;u[j]=s.x;u[j+1]=s.z;u[j+2]=s.len*s.u;u[j+3]=s.len*s.v')
   edit('const m=bank.get(key)',"const m=bank.get(key);if(!m.geometry.attributes.position)pool11.revive(m.geometry,'rooms',key,()=>{const p=new Pattern();make(p);return p.geo()},String(room))")
   edit('let room,cam','pool11.variant([3,5,7],mat,1);let room,cam')
  }
  if(name==='wild.js'){
   use()
   edit('const p=new Pattern();fn(p);shapes.set(name,p.geo())',"shapes.set(name,pool11.acquire('wild',name,()=>{const p=new Pattern();fn(p);return p.geo()}))")
   edit('const m=pool.get(name)',"const m=pool.get(name);if(!m.geometry.attributes.position)pool11.revive(m.geometry,'wild',name,()=>{const p=new Pattern();fn(p);return p.geo()},String(id))")
   edit('new T.InstancedMesh(shapes.get(name),materialW,640)','pool11.instances(shapes.get(name),materialW,640)')
   edit('let id,cam,deep','pool11.variant([4,6],materialW,1);let id,cam,deep')
  }
  if(name==='neon.js'&&path.dirname(args.path)===process.cwd()){
   use()
   edit('const geo=geometry(key,W,H,D,build)',"const geo=pool11.acquire('hall',key,()=>geometry(key,W,H,D,build))")
   edit('const {mesh}=bank.get(key)',"const {mesh}=bank.get(key);if(!mesh.geometry.attributes.position)pool11.revive(mesh.geometry,'hall',key,()=>{cache.delete(key);const g=geometry(key,W,H,D,build);cache.set(key,mesh.geometry);return g},'8')")
   edit('mirror.background=new T.Color','pool11.variant([8],mat,1);pool11.variant([8],pane,1);mirror.background=new T.Color')
  }
  if(name==='transfer.js'){
   use()
   edit('reflection(scene,collection,()=>ride===2)',"reflection(scene,collection,()=>ride===2,()=>staticForm('plate',0xfff1d8))")
   edit('let ride,eye,brushZ,plateIndex',`let ride,eye,brushZ,plateIndex
    for(const i of [6,8])pool11.register(i,()=>pool11.defer('wing.foam',()=>{
     const coat=enamel();coat.transparent=true;coat.depthWrite=false
     pool11.warmGeometry(sky.geometry,coat,1,true)
    }))
    pool11.register(2,()=>pool11.defer("sky.panel",()=>pool11.warmGeometry(sky.geometry,sky.material,0,true)))`)
   edit('m=new T.InstancedMesh(wet?new T.BoxGeometry():staticForm(key,c),wet?water:mat,n)','m=pool11.instances(wet?new T.BoxGeometry():staticForm(key,c),wet?water:mat,n)')
   edit('let m=collection.get(id)',"let m=collection.get(id);if(m&&!m.geometry.attributes.position)pool11.revive(m.geometry,'ride',key+':'+c,()=>shape(key,c),'T'+ride)")
   edit("return shape(key,c)" ,"return pool11.acquire('ride',key+':'+c,()=>shape(key,c))")
  }
  if(name==='pelagic.js'){
   use()
   edit("const group=new T.Group(),dome=rays(),bank=new Map()",`const group=new T.Group(),dome=rays(),bank=new Map()
   pool11.register(6,()=>pool11.defer('shader.pelagic',()=>{
    pool11.warmGeometry(dome.geometry,dome.material,0,true)
    pool11.warmGeometry(school.geometry,school.material,1,true);pool11.warmGeometry(school.geometry,school.material,0,true)
   }))`)
   edit('const {geometry,copies}=bank.get(kind)',"const {geometry,copies}=bank.get(kind);if(!geometry.attributes.position)pool11.revive(geometry,'fauna',kind,animals[kind][1],'6');pool11.remember(geometry)")
   edit('geometry:animals[kind][1]()',"geometry:pool11.animal(kind,animals[kind][1])")
  }
  if(name==='theatre.js'){
   require('./gates.cjs').label(r,edit)
   edit('  let mat=cache.get(label)',"  const s11=pool11.clock();let mat=cache.get(label)")
   edit('   cache.set(label,mat)',"   cache.set(label,mat);pool11.mark('sign.new',s11,label)")
   edit('   attraction(batch,sign,r,g)',"   const beginAttraction11=pool11.clock();attraction(batch,sign,r,g);pool11.mark('theatre.ride',beginAttraction11)")
   edit('  batch.flush()\n  if(wheel)',"  const beginFlush11=pool11.clock();batch.flush();pool11.mark('theatre.flush',beginFlush11)\n  if(wheel)")
   edit('function fieldView(batch,sign,t,r,g,eye,wet){',`function fieldView(...args){
     const start=pool11.clock()
     try{return field11(...args)}finally{pool11.mark('field.components',start)}
    }
    function field11(batch,sign,t,r,g,eye,wet){`)
   edit('const warmed=pool11.take(t,wet,launch)','const start11=pool11.clock();const warmed=pool11.take(t,wet,launch)')
   edit('mesh.rotation.x=-PI/2;mesh.receiveShadow=true','mesh.rotation.x=-PI/2;mesh.receiveShadow=true;pool11.mark("construct.surface",start11,t.id)')
   edit('const draw=(kind,x,y,z,w,h,d,C,yaw=0,pitch=0,roll=0)=>{','const draw=(kind,x,y,z,w,h,d,C,yaw=0,pitch=0,roll=0,cache=null)=>{')
   edit("dummy.position.set(x,y+rise,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix()",`
    if(cache&&cache[8]&&rise===0)dummy.matrix.copy(cache[8])
    else{
     dummy.position.set(x,y+rise,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix()
     if(cache&&rise===0)cache[8]=dummy.matrix.clone()
    }`)
   edit('return {draw,local,shop,lift:', 'return {draw,shared:true,local,shop,lift:')
   edit('readyQuay(renderer,scene,flumeMesh,riverMesh);warmReturn(renderer,lobby?.officeSet,scene,braces.material)',`pool11.defer('shader.landing',()=>readyQuay(renderer,scene,flumeMesh,riverMesh))
   pool11.register(8,()=>pool11.defer('shader.wheel',()=>pool11.lobbyPrograms(lobby?.officeSet,braces.material)))`)
  }
  if(name==='live.js'){
   edit('if(mallScene.visible)updateMall(g,r,cam)',`if(mallScene.visible){
     const before11=pool11.clock()
     updateMall(g,r,cam)
     pool11.mark('mall.components',before11)
    }`)
  }
  if(name==='mall.js'){
   use()
   edit("m=props[i]=prop(skin);","const spawn11=pool11.clock();m=props[i]=prop(skin);pool11.mark('mall.new',spawn11,skin);")
     edit('const protect=sightlines(scene)',`const protect=sightlines(scene),targets=[]
   let modified=true
   function dynamic(){
    if(modified){
     targets.length=0
     for(const list of [props,thrown,wardrobe,steps,...bursts])for(const ref of list)targets.push(ref)
     modified=false
    }
    return targets
   }`)
   edit('const spawn11=pool11.clock()','modified=true;const spawn11=pool11.clock()')
   edit('m=thrown[i]=prop','modified=true;m=thrown[i]=prop')
   edit('m=wardrobe[i]=prop','modified=true;m=wardrobe[i]=prop')
   edit('protect(r,cam,[...props,...thrown,...wardrobe,...steps,...bursts.flat()])',`const start11=pool11.clock()
    protect(r,cam,dynamic())
    pool11.mark('mall.occlusion',start11)`)
   edit('const a=cast[i%cast.length];a.pose(e,g.time)',`const a=cast[i%cast.length]
   if(a.stamp11!==pool11.stamp()||a.visitor!==e){
    a.stamp11=pool11.stamp();a.visitor=e;a.pose(e,g.time)`)
   edit('a.root.updateMatrixWorld(true)','a.root.updateMatrixWorld(true)}')
  }
  if(name==='airshow.js'){
   use()
   const sky11=r.contents.slice(r.contents.indexOf('const dusk={value:0}'),r.contents.indexOf('const clouds=group(root)'))
   assert(sky11.includes('horizon(dome,amount)'))
   parts.sky(r,edit)
   // The first open sky may be the wheel, without a prior mall visit.
   // Match cloudBank11's triggers. The shared idle key runs once per window.
   edit('function atmosphere(root){',`for(const stage of [2,3,4,5,6,7,8])pool11.register(stage,()=>pool11.defer('sky.prime',()=>{
    const root=new T.Group();${sky11}
    const haze=soften(new T.MeshBasicMaterial({color:0xfffaf1,fog:false}))
    pool11.warmGeometry(dome.geometry,dome.material,0,true)
    pool11.warmGeometry(dome.geometry,haze,0,true)
   }))
   function atmosphere(root){`)
   require('./aircraft.cjs').inject(r,edit)
   edit('const vehicle=withParts11(prepared11,types[kind])',"const start11=pool11.clock(),vehicle=withParts11(prepared11,types[kind]);pool11.mark('sky.model',start11,kind)")
  }
  if(name==='carousel.js'){
   use()
   edit('function reflection(scene,collection,active){','function reflection(scene,collection,active,plate){')
   edit(' const previous=scene.onBeforeRender',` pool11.register(2,()=>pool11.defer('cup.mirror',()=>pool11.mirrorProgram(plate(),mat,cupTarget)))
 const previous=scene.onBeforeRender`)
   edit('    renderer.render(mirror,view)',"    const before11=pool11.clock();renderer.render(mirror,view);pool11.mark('cup.reflect',before11)")
   edit(' return {\n  begin(p){',' pool11.variant([2],material,2)\n return {\n  begin(p){')
  }
  if(name==='office.js'){
   use()
   edit('b.finish.needsUpdate=true','pool11.upload(b.finish,mesh.count)')
  }
  if(['office.js','rooms.js','transfer.js','wild.js','neon.js','stage.js','theatre.js','carousel.js'].includes(name)&&r.contents.includes('import * as pool11')){
   r.contents=r.contents.replace(/\b(\w+)\.(instanceMatrix|instanceColor)\.needsUpdate=true/g,'pool11.upload($1.$2,$1.count)')
  }
  if(['wild.js','rooms.js','transfer.js','neon.js'].includes(name)){
   r.contents=r.contents.replace(/pool11.upload\((\w+).instanceMatrix,\1.count\)/g,'(pool11.remember($1.geometry),pool11.upload($1.instanceMatrix,$1.count))')
  }
  if(name==='stage.js'){
   edit("const matrix=new T.Matrix4()",`const matrix=new T.Matrix4()
    pool11.register(3,()=>pool11.defer("air.sky.glints",()=>{
     const mat=dress(new T.MeshStandardMaterial({transparent:true,vertexColors:true,fog:false,side:T.DoubleSide}),0)
     pool11.warmGeometry(ink.geometry,mat,0,true)
    }))`)
   edit("new T.InstancedMesh(fine?model(name):profile(name),coated,1024)","pool11.instances(fine?model(name):profile(name),coated,1024)")
   edit("return {begin,put,end}", "return {begin,put,end,bind:m=>dress(m,2,data)}")
   edit('const coated=art(()=>dress(new T.MeshStandardMaterial({vertexColors:true}),2,data))',`const coated=art(()=>dress(new T.MeshStandardMaterial({vertexColors:true}),2,data))
    pool11.variant([2,3,4,5,6,7,8],coated,2)`)
  }
  if(name==='theatre.js'){
   edit('new T.InstancedMesh(geo,i>=6?bright:mat,capacity)','pool11.instances(geo,i>=6?bright:mat,capacity)')
   edit('const shop=capacity===3500?studio(scene,mat):null','const shop=capacity===3500?pool11.attachStage(studio,scene,mat):null')
   edit('export function theatre(renderer,lobby){','pool11.register(2,()=>pool11.defer("studio.warm",()=>pool11.primeStage(studio)))\nexport function theatre(renderer,lobby){')
  }
  if(name==='forms.js'){
   use()
   // Split CPU-heavy rigid-part conversion from rig construction. The
   // real per-part geometry shells keep their standard UUID/order.
   const core=r.contents.slice(r.contents.indexOf('  const tint=component'),r.contents.indexOf('  pieces.push(geo)'))
   edit('export function batch(g){',`
    const late=new WeakMap()
    export function assemble(g){late.get(g)?.()}
    export function prepareParts(g){
     const parts=[]
     for(const m of [...g.children]){
      if(!m.isMesh||m.material.vertexColors||!m.material.isMeshStandardMaterial||m.material.transparent||m.material.map)continue
      const piece=m.geometry.index?new T.BufferGeometry():m.geometry.clone()
      parts.push({m,piece});g.remove(m)
     }
     if(!parts.length)return
     const surface=new T.BufferGeometry()
     const mesh=make(g,surface,new T.MeshStandardMaterial({vertexColors:true,roughness:.53}))
     const ready=()=>{
      if(!late.has(g))return
      art11(()=>{
       for(const {m,piece:geo} of parts){
        if(m.geometry.index){const raw=m.geometry.toNonIndexed();for(const [key,a] of Object.entries(raw.attributes))geo.setAttribute(key,a)}
        ${core}
       }
       const product=mergeGeometries(parts.map(p=>p.piece))
       for(const [name,a] of Object.entries(product.attributes))surface.setAttribute(name,a)
       surface.setIndex(product.index)
       surface.computeBoundingSphere()
       parts.length=0
       late.delete(g)
      })
     }
     late.set(g,ready)
     pool11.defer('rig.parts.'+g.id,()=>{ready();pool11.warmGroup(mesh)})
    }
    import {art as art11} from 'hq-profiles'
    export function batch(g){`)
   parts.forms(r,edit)
  }
  if(name==='patisserie.js'){
   parts.deck(r,edit)
   require('./gates.cjs').gate(r,edit)
   edit('batch(foam);','prepareParts(foam);')
   edit('return age=>{foam.visible=age>=0&&age<1.52}', 'return age=>{foam.visible=age>=0&&age<1.52;if(foam.visible)assemble(foam)}')
   r.contents="import {assemble,prepareParts} from './forms'\n"+r.contents
  }
  if(process.env.SAVE_TRANSFORMS)fs.writeFileSync('.probe/debug-'+name,r.contents)
  return r
 })
 b.onLoad({filter:/\/(carousel|neon)[.]js$/},({path:p})=>path.dirname(p)===process.cwd()?{contents:fs.readFileSync(p,'utf8'),resolveDir:path.dirname(p)}:undefined)
}
// Independent reference path for the CPU-only equivalence test.
exports.reference=async()=> (await es.build({stdin:{contents:workerSource.slice(0,workerSource.indexOf("import {rooms}"))+
  slice('function road(','function batches(')+
  'self.draw=(id,random,wet,launch)=>{const t=track(id,random);return [t.zones.filter(q=>q.paths.length>1).map(q=>q.pick),road(t,wet,launch).geometry]}',resolveDir:base},nodePaths:[process.env.NODE_PATH],bundle:true,write:false})).outputFiles[0].text
