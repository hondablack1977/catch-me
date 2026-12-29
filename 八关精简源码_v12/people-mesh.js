import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Elliptical cross sections with a travelling centre line. Each profile is
// shared across the cast, while the articulated transforms are per performer.
function rings(rows,n=20){
 const pos=[],index=[]
 for(const [y,w,d,z=0] of rows)for(let j=0;j<n;j++){
  const a=2*Math.PI*j/n
  pos.push(w*Math.sin(a),y,d*Math.cos(a)+z)
 }
 for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){
  const k=(i-1)*n+j,l=(i-1)*n+(j+1)%n
  index.push(k,l,k+n,l,l+n,k+n)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
 return g
}
const mesh={
 face:rings([[-.183,.001,.001,.036],[-.178,.059,.065,.04],[-.153,.118,.122,.029],[-.109,.156,.156,.018],[-.061,.17,.17,.009],[.01,.173,.173,0],[.083,.174,.17,-.003],[.149,.144,.143,-.015],[.185,.087,.113,-.014],[.204,.001,.001]]),
 coat:rings([[-.071,.001,.001],[-.07,.178,.128],[-.051,.189,.139],[.063,.174,.125],[.173,.16,.115],[.304,.19,.145],[.406,.214,.135],[.459,.195,.117],[.51,.084,.091],[.51,0,0]]),
 shoe:rings([[-.044,.001,.001],[-.043,.077,.143,.047],[-.026,.084,.15,.052],[.019,.084,.143,.05],[.042,.076,.111,.021],[.078,.069,.081,-.008],[.08,.001,.001]]),
 sleeve:rings([[-.51,0,0],[-.5,.32,.32],[-.4,.401,.401],[.12,.48,.48],[.31,.492,.492],[.46,.35,.35],[.5,.001,.001]],12),
 oval:new T.SphereGeometry(.5,14,10),
 bead:new T.SphereGeometry(.5,8,6),
 round:new RoundedBoxGeometry(1,1,1,1,.18),
 bar:new T.BoxGeometry(),
 tube:new T.CylinderGeometry(.5,.5,1,12),
 hoop:new T.TorusGeometry(.464,.036,6,24),
 brow:new T.TorusGeometry(.435,.067,6,13,Math.PI*.78)
}
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function joint(parent,x=0,y=0,z=0){
 const q=new T.Object3D()
 if(parent)parent.add(q)
 q.position.set(x,y,z)
 return q
}
export function piece(parent,kind,color,x,y,z,w,h,d,roll=0,yaw=0,pitch=0){
 const p=joint(parent,x,y,z)
 p.scale.set(w,h,d);p.rotation.set(pitch,yaw,roll,'YXZ')
 p.kind=kind;p.tint=new T.Color(color)
 return p
}
const up=V(0,1,0),vec=V()
export function span(obj,a,b,end=.005){
 vec.subVectors(b,a)
 obj.position.lerpVectors(a,b,.5)
 obj.scale.y=vec.length()+end
 obj.quaternion.setFromUnitVectors(up,vec.normalize())
}
export function pipe(parent,color,a,b,width,shape='tube'){
 const o=piece(parent,shape,color,0,0,0,width,1,width)
 span(o,a,b);return o
}
// Submit
// just the visible instances, without a draw call per button, finger or eye.
export function batch(target,capacity,shadow=true){
 const bins={},surface=new T.MeshLambertMaterial()
 for(const [k,g] of Object.entries(mesh)){
  const m=new T.InstancedMesh(g,surface,capacity*(k==='face'||k==='coat'?1:k==='shoe'?5:64))
  m.frustumCulled=false;m.count=0;m.castShadow=shadow;m.receiveShadow=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);target.add(m);bins[k]=m
 }
 return {
  start(){for(const m of Object.values(bins))m.count=0},
  put(root){
   root.traverseVisible(o=>{
    if(!o.kind)return
    const m=bins[o.kind]
    if(m.count>=m.instanceMatrix.count)throw Error('Staff capacity '+o.kind)
    m.setMatrixAt(m.count,o.matrixWorld)
    m.setColorAt(m.count++,o.tint)
   })
  },
  finish(){
   for(const m of Object.values(bins)){
    m.visible=!!m.count
    if(!m.visible)continue
    m.instanceMatrix.clearUpdateRanges()
    m.instanceMatrix.addUpdateRange(0,m.count*16)
    m.instanceMatrix.needsUpdate=true
    m.instanceColor.clearUpdateRanges()
    m.instanceColor.addUpdateRange(0,m.count*3)
    m.instanceColor.needsUpdate=true
   }
  }
 }
}

