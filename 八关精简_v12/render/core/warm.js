import * as T from 'three'
import {art} from './profiles'
import {dress} from './light'
// Prelink just the shader permutations used by these materials. Hold the
// materials for the lifetime of this renderer. Nothing is drawn or advanced.
const resources=new WeakMap()
export function preheat(renderer,scene){
 scene.traverse(m=>{
  if(m.isMesh&&!m.isInstancedMesh&&!m.isSkinnedMesh&&m.geometry.boundingSphere===null)m.geometry.computeBoundingSphere()
 })
 art(()=>{
  const bank=new T.Group(),cam=new T.PerspectiveCamera(),tile=new T.BoxGeometry()
  const map=new T.CanvasTexture(document.createElement('canvas'))
  const add=(type,options={},instances=false)=>{
   const material=dress(new T.MeshStandardMaterial(options),type)
   const mesh=instances?new T.InstancedMesh(tile,material,1):new T.Mesh(tile,material)
   if(instances)mesh.setColorAt(0,new T.Color())
   bank.add(mesh)
  }
  add(2,{vertexColors:true,side:T.DoubleSide})
  add(2,{},true)
  add(2,{vertexColors:true},true)
  add(3,{map,alphaTest:.35})
  add(3,{map})
  add(4,{},true)
  add(0,{vertexColors:true})
  add(0)
  add(1,{map})
  resources.set(renderer,bank)
  renderer.compile(bank,cam,scene)
 })
}
// At the wheel the existing lobby is seen first with one sun and then with
// the office's two lights. Link both variants using render-only samples.
export function warmReturn(renderer,office,world,rail){
 if(!office)return
 art(()=>{
  const cam=new T.PerspectiveCamera(),samples=new T.Group()
  const bank=resources.get(renderer)
  const used=new Set()
  office.traverse(m=>{
   if(!m.isMesh||m.isSkinnedMesh||Array.isArray(m.material))return
   const key=m.material.uuid+' '+m.isInstancedMesh+' '+!!m.geometry.attributes.color
   if(used.has(key))return
   used.add(key)
   if(m.isInstancedMesh){
    const instance=new T.InstancedMesh(m.geometry,m.material,1)
    instance.setColorAt(0,new T.Color());samples.add(instance)
   }else samples.add(new T.Mesh(m.geometry,m.material))
  })
  const brace=new T.InstancedMesh(new T.BoxGeometry(),rail,1)
  brace.setColorAt(0,new T.Color())
  samples.add(brace)
  renderer.compile(samples,cam,world)
  samples.remove(brace)
  const deck=new T.InstancedMesh(brace.geometry,dress(new T.MeshStandardMaterial(),4),1)
  deck.setColorAt(0,new T.Color());samples.add(deck)
  renderer.compile(samples,cam,office.parent)
  bank?.add(samples)
 })
}
