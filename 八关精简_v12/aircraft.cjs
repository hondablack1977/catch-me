// The worker uses exactly the foreground profile converter, without lighting.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=path.resolve('../八关精简源码_v12')
exports.hooks=b=>{
 const loads=[]
 const api={onLoad:(opt,read)=>loads.push([opt.filter,read]),onResolve:()=>{}}
 require('./transit.cjs').install(api)
 require('./craft.cjs').install(api)
 require('./render/core/patch.cjs').install(api,dir)
 b.onResolve({filter:/^air-profiles$/},()=>({path:path.resolve('./render/core/profiles.js')}))
 b.onLoad({filter:/\/(forms|profiles)\.js$/},async args=>{
  const [,fn]=loads.find(([re])=>re.test(args.path))
  const r=await fn(args)
  if(args.path.endsWith('/forms.js')){
   assert(r.contents.includes('pieces.push(geo)'))
   r.contents=r.contents.replace("'hq-profiles'","'air-profiles'").replace("import {dress} from 'hq-light'","const dress=()=>{}")
    .replace('if(pieces.length)make(g,mergeGeometries(pieces)', 'if(self.collect){self.collect(pieces);return g}\n if(pieces.length)make(g,mergeGeometries(pieces)')
  }
  return r
 })
 b.onLoad({filter:/\/airshow\.js$/},({path:p})=>({contents:fs.readFileSync(p,'utf8')+'\nexport {jumbo,blimp}',resolveDir:dir}))
}
exports.source=`
 import {jumbo,blimp} from './airshow'
 function aircraft(kind){
  const groups=[],transfer=[]
  self.collect=pieces=>{
   const attributes=pieces.map(g=>{
    const out={}
    for(const [name,a] of Object.entries(g.attributes)){
     out[name]=[a.array,a.itemSize]
     transfer.push(a.array.buffer)
    }
    return out
   })
   groups.push(attributes)
  }
  try{(kind==='jet'?jumbo:blimp)()}finally{self.collect=null}
  return [groups,transfer]
 }
`
exports.inject=(r,edit)=>{
 const a=r.contents.indexOf('new T.ShaderMaterial({transparent:true,depthWrite:false,')
 const z=r.contents.indexOf('))\n  vapor.castShadow',a)
 assert(a>0&&z>a)
 const vapor=r.contents.slice(a,z+1)
 edit('const vehicle=types[kind]()',`const prepared11=pool11.takeAircraft(kind)
    const vehicle=withParts11(prepared11,types[kind])`)
 edit(' batch(root,parts)', ' batch(root,parts||batchPlan11?.[partNumber11++])')
 r.contents="import {dress as airCoat11} from 'hq-light'\n"+r.contents+`
 let batchPlan11,partNumber11
 function withParts11(plan,construct){
  batchPlan11=plan;partNumber11=0
  try{return construct()}finally{batchPlan11=null}
 }
 function primeFlyby11(){
  // The aircraft straddles the office window (two suns) and the outdoor
  // stage (one sun). Alpha and face culling each affect the program key.
  for(const rim of [true,false]){
   for(const transparent of [true,false])pool11.defer('plane.'+rim+'.'+transparent,()=>{
    const mat=new T.MeshStandardMaterial({vertexColors:true,transparent,side:T.DoubleSide,fog:false})
    airCoat11(mat,0)
    pool11.planeProgram(mat,rim)
   })
   pool11.defer('vapor.'+rim,()=>pool11.planeProgram(${vapor},rim))
  }
 }
 for(const id of [1,2,3,4,5,6,7,8])pool11.register(id,()=>pool11.defer('flyby.variants',primeFlyby11))
 `
}
