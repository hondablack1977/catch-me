const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const folder=process.cwd()
exports.plugin={name:'bake',setup(b){
 require('./aircraft.cjs').hooks(b)
 b.onResolve({filter:/^(app-|craft-)/},a=>({path:path.resolve(folder,a.path.replace(/^(app-|craft-)/,'')+'.js')}))
 b.onResolve({filter:/^(office-finish|hq-profiles)$/},a=>({path:a.path,namespace:'isolated'}))
 b.onLoad({filter:/.*/,namespace:'isolated'},()=>({contents:'export const maps={},art=f=>f()'}))
 b.onLoad({filter:/(wild|rooms|neon|transfer|pelagic)\.js$/},({path:p})=>{
  let s=fs.readFileSync(p,'utf8')
  const edit=(a,z)=>{assert.equal(s.split(a).length,2,a);s=s.replace(a,()=>z)}
  if(p.endsWith('/pelagic.js'))s+='\nexport {animals}'
  if(path.dirname(p)===folder){
   // Invoke the same constructors and stop before instancing or scene insertion.
   if(p.endsWith('/rooms.js'))edit('const use=(key,make)=>{',`const use=(key,make)=>{
    const baked=new Pattern();make(baked);self.done(key,baked.geo());return true;`)
   if(p.endsWith('/wild.js')){
    s+='\nexport {foliage}'
    edit('function draw(name,fn,rotation=0){',`function draw(name,fn,rotation=0){
     const baked=new Pattern();fn(baked);self.done(name,baked.geo());return true;`)
   }
   if(p.endsWith('/neon.js'))edit('function use(key,build,glass=false,W=w,H=h,D=d){',`function use(key,build,glass=false,W=w,H=h,D=d){
    const baked=new Pattern();build(baked);const product=baked.geo();product.scale(1/W,1/H,1/D);self.done(key,product);return true;`)
   if(p.endsWith('/transfer.js'))s+='\nexport {shape}'
  }
  return {contents:s,resolveDir:path.dirname(p)}
 })
}}
exports.source=`
import {rooms} from 'app-rooms'
import {wild} from 'app-wild'
import {hall} from 'app-neon'
import {shape} from 'app-transfer'
import {animals} from './pelagic'
const makers={}
function bake({id,spec:[tag,name,args,x,y,z,wet]}){
 let g
 self.done=(key,result)=>{if(key===name)g=result}
 if(tag==='ride')g=shape(args,x)
 else if(tag==='fauna')g=animals[name][1]()
 else{
  const obj=makers[tag]??=({rooms,wild,hall}[tag])(new T.Scene())
  const eye={x,y,z}
  if(tag==='hall')obj.begin(true,eye,0,0)
  else obj.begin(id,null,null,eye,wet,0)
  obj.put(...args,new T.Matrix4())
 }
 if(!g)throw Error('Invalid recipe '+tag+name)
 const attrs={},transfer=[g.index.array.buffer]
 for(const [k,a] of Object.entries(g.attributes)){
  attrs[k]=[a.array,a.itemSize]
  transfer.push(a.array.buffer)
 }
 return [{attrs,index:g.index.array},transfer]
}
`
