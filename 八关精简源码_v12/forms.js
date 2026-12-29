import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,18,12),cylinder=new T.CylinderGeometry(1,1,1,16)
const mats=new Map()
export function material(col){
 if(col?.isMaterial)return col
 if(!mats.has(col))mats.set(col,new T.MeshStandardMaterial({color:col,roughness:.48}))
 return mats.get(col)
}
export function make(parent,geometry,col,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material(col));m.position.set(x,y,z)
 m.castShadow=true;m.receiveShadow=true;parent.add(m);return m
}
export function box(p,c,x,y,z,w,h,d,r=0){
 const m=make(p,r?new RoundedBoxGeometry(w,h,d,2,r):cube,c,x,y,z)
 if(!r)m.scale.set(w,h,d)
 return m
}
export function oval(p,c,x,y,z,w,h,d=w){
 const m=make(p,round,c,x,y,z);m.scale.set(w,h,d);return m
}
export function post(p,c,x,y,z,r,h){
 const m=make(p,cylinder,c,x,y,z);m.scale.set(r,h,r);return m
}
export function pipe(p,c,r,...points){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 return make(p,new T.TubeGeometry(path,points.length*4,r,8),c)
}
export function group(p,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);p.add(g);return g
}
// Bake local-space, static, opaque parts into one vertex-colored mesh.
export function batch(g){
 const pieces=[]
 for(const m of [...g.children]){
  if(!m.isMesh||m.material.vertexColors||!m.material.isMeshStandardMaterial||m.material.transparent||m.material.map)continue
  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  m.updateMatrix();geo.applyMatrix4(m.matrix);geo.deleteAttribute('uv')
  const n=geo.attributes.position.count,arr=new Float32Array(n*3)
  for(let k=0;k<n;k++)m.material.color.toArray(arr,k*3)
  geo.setAttribute('color',new T.BufferAttribute(arr,3))
  pieces.push(geo);g.remove(m)
 }
 if(pieces.length)make(g,mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.53}))
 return g
}
