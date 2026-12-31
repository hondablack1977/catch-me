// Single rendering-only substitution. Use the same entry, page, engine,
// seed handling and character files as the frozen offline game.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const base=path.resolve('../八关精简源码_v12'),art=path.resolve('../办公区全景试拍_v2')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const load=(root,n)=>fs.readFileSync(path.join(root,n),'utf8')
const hashes=Object.fromEntries(load(__dirname,'验证/正式版源文件.sha256').trim().split('\n').map(l=>[l.slice(66),l.slice(0,64)]))
const nodePaths=[process.env.NODE_PATH || path.join(__dirname,'node_modules')]
const views=['diff','nor_gl','rough','floor_diff','floor_nor_gl','floor_rough','city','studio']
const textures={}
for(const name of views){
 const hdr=name==='city'||name==='studio',file='贴图/'+name+(hdr?'.hdr':'.jpg')
 const data=fs.readFileSync(path.join(art,file))
 assert(load(art,'outputs.sha256').includes(sha(data)+'  '+file))
 textures[name]='data:'+(hdr?'application/octet-stream':'image/jpeg')+';base64,'+data.toString('base64')
}
const stub=load(base,'models.js')
assert.equal(sha(stub),'82f56d83d244ff81901b9691cc2187e03d6eb404f4e6c78c1094099617a02f18')
function patch(s){
 const edits=[
  ['import {officeWindow}',"import {surface,applyFinishes} from 'office-finish'\nimport {officeWindow}"],
  ['color:new T.Color(col),batch','color:new T.Color(col),finish:surface(o,type,col,w,h,l,y),batch'],
  [' // Cull complete props',' applyFinishes(scene,batches,mats,windows,signMeshes,groups)\n // Cull complete props'],
  ['   batch.setMatrixAt','   if(!o.hidden&&p.batch.finish)p.batch.finish.setX(batch.count,p.finish)\n   batch.setMatrixAt'],
  ['   mesh.instanceMatrix.needsUpdate=true','   if(mesh===b.main&&b.finish)b.finish.needsUpdate=true\n   mesh.instanceMatrix.needsUpdate=true']
 ]
 edits.push(
  ['import {officeWindow}',"import {props as furnishings} from './world.mjs'\nimport {refine} from 'office-fittings'\nimport {detailMaterial} from 'office-finish'\nimport {officeWindow}"],
  [' const ray=new T.Ray()', ' refine(scene,batches,all,furnishings,windows,signMeshes,detailMaterial)\n const ray=new T.Ray()'],
  ['for(const {o,parts,masked} of active)if(!masked)for(const p of parts){','for(const {o,parts,masked,far} of active)if(!masked)for(const p of (far&&!seatMatrices.has(o.seatId)&&Math.hypot(cam.x-o.x,cam.z-o.z)>20?far:parts)){\n   if(o.hidden&&p.batch.noGhost)continue']
 )
 for(const [a,b] of edits){assert.equal(s.split(a).length,2,a);s=s.replace(a,b)}
 return s
}
async function build(qa,adapt){
 const worker=await require('./optimize.cjs').worker()
 const plugin={name:'finish',setup(b){
  require('./optimize.cjs').install(b,worker,qa)
  if(adapt)adapt(b)
  // The archived actor render attempted a stale ground query after the
  // course had been released. Both QA copies skip that unavailable query.
  b.onLoad({filter:/\/actor\.js$/},()=>{
   const s=load(base,'actor.js'),key='if(!g.flight){\n   const {x,y,z,yaw}=g.p'
   assert(s.includes(key))
   return {contents:s.replace(key,'if(!g.flight&&!(g.transit?.id>=3&&!g.course)){\n   const {x,y,z,yaw}=g.p'),resolveDir:base}
  })
  require("./transit.cjs").install(b)
  require("./interiors.cjs").install(b,true)
  require('./craft.cjs').install(b)
  b.onResolve({filter:/^hq-/},({path:p})=>({path:path.resolve('./render/core/'+p.slice(3)+'.js')}))
  require('./atelier.cjs').install(b,base)
  {
   // Keep the tower's distant arrival backdrop on V3 materials. Only the
   // gameplay hall receives the local reflection pass.
   const bridge=Object.create(b)
   bridge.onLoad=(opts,load)=>b.onLoad(opts,async args=>{
    const r=await load(args)
    if(args.path===path.join(base,'theatre.js')){
     for(const [a,z] of [
      ['function road(t,wet,launch=false)','function road(t,wet,launch=false,arrival=false)'],
      ['road(dest,false)','road(dest,false,false,true)'],
      ['dress(mesh.material,3,{room:', 'dress(mesh.material,3,{...(arrival?{arrival:{value:true}}:{}),room:']
     ]){
      assert.equal(r.contents.split(a).length,2,a);r.contents=r.contents.replace(a,z)
     }
    }
    return r
   })
   require('./render/core/patch.cjs').install(bridge,base)
  }
  b.onResolve({filter:/^office-finish$/},()=>({path:path.resolve('./render/office/finish.js')}))
  b.onResolve({filter:/^office-fittings$/},()=>({path:path.resolve("./render/office/fittings.js")}))
  b.onLoad({filter:/\/office\.js$/},({path:p})=>{assert.equal(p,path.join(base,'office.js'));return {contents:patch(load(base,'office.js')),resolveDir:base}})
  b.onLoad({filter:/\/game\.js$/},()=>{
   let contents=load(base,'game.js')
   {
    // Allocate the existing office window vista before the first frame.
    // No preview, draw, pose, camera or simulation step during this warmup.
    const key='let drawCity\n'
    assert.equal(contents.split(key).length,2)
    contents=contents.replace(key,'let drawCity=cityRenderer(renderer)\n')
   }
   if(qa)contents=contents.replace(/function frame\(now\)[\s\S]*?\/\*QA\*\//,()=>load(process.cwd(),'probe.js'))
   return {contents,resolveDir:base}
  })
 }}
 const opts={absWorkingDir:base,nodePaths,bundle:true,write:false,minify:true,metafile:true,plugins:[plugin]}
 opts.stdin={contents:"import {prepare} from 'office-finish';prepare().then(()=>require('./game.js')).catch(e=>{document.getElementById('loading').textContent=e.message; console.error(e)})",resolveDir:base}
 const r=await es.build(opts)
 const content=load(base,'page.html').replace('/*GAME*/',()=>stub+'window.officeMaps='+JSON.stringify(textures)+';'+r.outputFiles[0].text.replaceAll('</script','<\\/script'))
 const inputs=Object.keys(r.metafile.inputs).filter(k=>!k.startsWith('.')&&k!=='<stdin>').sort()
 return {content,inputs}
}
module.exports={build}
if(require.main===module)(async()=>{
 const qa=process.argv.includes('--qa')
 const out=process.env.CHASE_OUT||process.cwd()
 const updated=JSON.parse(load(out,'路线变更.json'))
 Object.assign(hashes,updated)
 const hq=await build(qa)

 let list=[]
 for(const n of [...hq.inputs,'page.html']){
  const sum=sha(fs.readFileSync(path.join(base,n)))
  assert.equal(sum,hashes[n],n);list.push(sum+'  '+n)
 }
 if(qa){
  const tmp=process.env.PROBE
  fs.writeFileSync(tmp+'/high.html',hq.content)
 }else{
  assert.deepEqual(list.map(l=>l.slice(66)).sort(),Object.keys(hashes).sort())
  fs.writeFileSync(path.join(out,'验证/正式版源文件.sha256'),list.join('\n')+'\n')
  fs.writeFileSync(path.join(out,'来抓我呀·八关精简版V12.2.html'),hq.content)
 }
 console.log({qa,files:list.length,high:sha(hq.content)})
})().catch(e=>{console.error(e);process.exit(1)})
