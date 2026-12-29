// All substitutions target local copies of the original rendering functions.
// Reuse immutable buffers, never the animated mesh or its parent transform.
const assert=require('node:assert/strict')
const share=`
 function view11(src){
  const geom=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(src.attributes))geom.setAttribute(name,attr)
  geom.setIndex(src.index)
  if(src.boundingSphere)geom.boundingSphere=src.boundingSphere.clone()
  return geom
 }
`
exports.deck=(r,edit)=>{
 edit('export function pastryDeck(){',share+`
 let pastrySource11
 function makeTrack11(){`)
 // V10 already builds and renders this geometry in transfer.prime().
 edit(' const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))',`
  return geo
 }
 export function pastryDeck(){
  const geo=pastrySource11?view11(pastrySource11):(pastrySource11=makeTrack11())
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))`)
}
exports.gear=s=>{
 const dome='new T.SphereGeometry(1,56,40,0,2*PI,0,arc)',ring='new T.TorusGeometry(r,d,8,48)'
 const needle='function dome(arc){'
 for(const part of [dome,ring,needle])assert.equal(s.split(part).length,2)
 return "import {register,defer} from 'craft-residency'\n"+s
 .replace(dome,'cap11(arc)').replace(ring,'seal11(r,d)')
 .replace(needle,share+`
 // One head shape per animal. Rigid rings are never skinned or deformed.
 const shells11=new Map()
 function shell11(key,build){
  const src=shells11.get(key)
  if(src)return view11(src)
  const g=build()
  shells11.set(key,g)
  return g
 }
 function cap11(arc){return shell11(arc,()=>${dome})}
 function seal11(r,d){return shell11(r+'_'+d,()=>${ring})}
 for(const stage of [2,5])register(stage,()=>{
  for(const [name,[cy,,r,base]] of Object.entries(fits)){
   const neck=sqrt(r*r-(cy-base)**2)
   defer('visor.'+name,()=>cap11(Math.acos((base-cy)/r)))
   defer('seal.'+name,()=>{for(const d of [.029,.031,.014])seal11(neck,d)})
  }
  defer('valve',()=>seal11(.098,.015))
 })
 ${needle}`)
}
exports.forms=(r,edit)=>{
 // For the 91 fixed pieces of the sky, attach the original transformed
 // attributes directly before merging. Every original part remains present.
 edit('export function batch(g){',share+'export function batch(g,prepared){')
 edit('  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()',`
  if(prepared&&m.geometry.index){
   pieces.push(view11(prepared[pieces.length]))
   g.remove(m)
   continue
  }
  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()`)
}
exports.sky=(r,edit)=>{
 const s=r.contents
 const coords=s.slice(s.indexOf('const clouds=group(root)'),s.indexOf(' bake(clouds)'))
 assert(coords.includes('13;i++')&&coords.includes('0xfffcf0'))
 // Prepare seven pieces per idle job. Use the same transforms and material
 // conversion, without populating the global gameplay material catalogue.
 const body=coords.replace('0xfffcf0','mat')
 const prep=body.replace('for(let i=0;i<13;i++){','{')
 const shared=`
 let cloudParts11
 function cloudBank11(){
  const parts=[],mat=new T.MeshStandardMaterial({color:0xfffcf0})
  for(let i=0;i<13;i++)pool11.defer('sky.parts.'+i,()=>{
   if(cloudParts11)return
   const root=new T.Group()
   ${prep}
   for(const m of clouds.children){
    m.updateMatrix()
    const geo=m.geometry.toNonIndexed()
    geo.applyMatrix4(m.matrix)
    geo.deleteAttribute('uv')
    const n=geo.attributes.position.count,arr=new Float32Array(3*n)
    for(let j=0;j<n;j++)mat.color.toArray(arr,3*j)
    geo.setAttribute('color',new T.BufferAttribute(arr,3))
    parts.push(geo)
   }
   if(parts.length===91)cloudParts11=parts
  })
 }
 for(const stage of [2,3,4,5,6,7,8])pool11.register(stage,()=>pool11.defer('sky.bank',cloudBank11))
 `
 edit('function bake(root,gloss=.08){\n batch(root)',shared+'function bake(root,gloss=.08,parts){\n batch(root,parts)')
 edit(' bake(clouds)',' bake(clouds,.08,cloudParts11)')
 edit('   clouds??=atmosphere(sky)',"   if(!clouds){const t=pool11.clock();clouds=atmosphere(sky);pool11.mark('sky.build',t,!!cloudParts11)}")
}
