// Work only on completed static environment batches. Don't modify character,
// collision, dynamic, or pooled attributes. Cache identical immutable arrays.
import * as T from 'three'
const arrays=new Map(), done=new WeakSet()
function share(a){
 const v=a.array,n=v.length
 if(n<64)return a
 let h=0
 for(let i=0;i<n;i+=Math.max(1,n>>7))h=Math.imul(h^((v[i]*65536)|0),16777619)
 const k=[v.constructor.name,n,h,a.itemSize,a.normalized].join('/')
 let list=arrays.get(k)
 if(!list){list=[];arrays.set(k,list)}
 next:for(const old of list){
  for(let j=0;j<n;j++)if(old.array[j]!==v[j])continue next
  return old
 }
 list.push(a)
 return a
}
function pack(g){
 const names=Object.keys(g.attributes)
 if(done.has(g)||g.groups.length||g.morphAttributes.position||!g.attributes.normal||!g.attributes.color)return
 const count=g.attributes.position.count
 if(count<384||names.some(k=>!['position','normal','color','sewing'].includes(k)))return
 done.add(g)
 const {position:p,normal:n,color:c,sewing:s}=g.attributes
 if(p.itemSize!==3||n.itemSize!==3||c.itemSize!==3||(s&&s.itemSize!==1))return
 const xyz=p.array,nor=n.array,rgb=c.array,kind=s?.array
 if(names.some(k=>g.attributes[k].count!==count||!(g.attributes[k].array instanceof Float32Array)))return
 const lookup=new Uint32Array(4096), remap=new Uint32Array(count)
 const words=new Uint32Array(xyz.buffer,xyz.byteOffset,xyz.length)
 // Merge only exact matches, including the normal, colour and material at seams.
 let size=0
 for(let i=0;i<count;i++){
  const x=3*i, hash=((words[x]>>>8)^words[x+1]^(words[x+2]>>>15)^Math.imul(words[x],31)^(nor[x]*999))&4095
  const k=lookup[hash]-1,y=3*k
  if(k>=0&&xyz[x]===xyz[y]&&xyz[x+1]===xyz[y+1]&&xyz[x+2]===xyz[y+2]&&
    nor[x]===nor[y]&&nor[x+1]===nor[y+1]&&nor[x+2]===nor[y+2]&&
    rgb[x]===rgb[y]&&rgb[x+1]===rgb[y+1]&&rgb[x+2]===rgb[y+2]&&(!kind||kind[i]===kind[k])){
    remap[i]=remap[k];continue
  }
  lookup[hash]=i+1;remap[i]=size++
 }
 const MaterialTag=kind&&kind.every(x=>Number.isInteger(x)&&x>=0&&x<=255)?Uint8Array:Float32Array
 const pos=new Float32Array(3*size),normal=new Int16Array(3*size),color=new Uint16Array(3*size),material=kind&&new MaterialTag(size)
 let at=0
 for(let i=0;i<count;i++){
  if(remap[i]!==at)continue
  if(kind)material[at]=kind[i]
  for(let j=0;j<3;j++){
   const a=at*3+j,b=i*3+j
   pos[a]=xyz[b];normal[a]=Math.round(Math.max(-1,Math.min(1,nor[b]))*32767);color[a]=T.DataUtils.toHalfFloat(rgb[b])
  }
  at++
 }
 const old=g.index?.array
 const index=new (size<65535?Uint16Array:Uint32Array)(old?old.length:count)
 for(let i=0;i<index.length;i++)index[i]=remap[old?old[i]:i]
 g.setIndex(share(new T.BufferAttribute(index,1)))
 g.setAttribute('position',share(new T.BufferAttribute(pos,3)))
 g.setAttribute('normal',share(new T.BufferAttribute(normal,3,true)))
 g.setAttribute('color',share(new T.Float16BufferAttribute(color,3)))
 if(kind)g.setAttribute('sewing',share(new T.BufferAttribute(material,1)))
}
export function compact(group){
 group.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&!m.isSkinnedMesh)pack(m.geometry)})
}
export function finishCompaction(){arrays.clear()}
