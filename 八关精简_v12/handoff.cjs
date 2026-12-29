// Keep the original curve, grid, projection, placement and random expressions.
// The next map is not a race. A staged grid has no selected lane or start
// distances. Consume it once, drawing lanes only at the original track() call.
const assert=require('node:assert/strict')
exports.adapt=(name,source)=>{
 function edit(a,b){
  assert.equal(source.split(a).length,2,name+' missing '+a)
  source=source.replace(a,()=>b)
 }
 if(name==='tracks.mjs'){
  const start=source.indexOf(' const zones=data.rooms'),stop=source.indexOf(' function project(',start)
  const block=source.slice(start,stop),selection=block.match(/^  q\.start=.*$/m)[0]
  assert(selection.includes('random()<.5'))
  const zone=block.match(/map\(\(q,i\)=>(.*)\)$/m)[1]
  const build=block.slice(block.indexOf(' const grid='),block.indexOf(' for(const q of zones)'))
  const index=block.slice(block.indexOf('  for(const r of q.paths)'))
  edit('export function track(id,random){\n'+block,`
const staged=new Map()
export function advanceGrid(id){
 let job=staged.get(id)
 if(!job){
  job={steps:survey(id)}
  staged.set(id,job)
 }
 if(!job.grid)job.grid=job.steps.next().value
 return !!job.grid
}
advanceGrid.ready=id=>!!staged.get(id)?.grid
function* survey(id){
 const zones=[]
${build}
 const rooms=data.rooms.slice((id-3)*20,(id-2)*20)
 for(const [i,room] of rooms.entries()){
  const q=((q,i)=>${zone})(room,i)
  zones.push(q)
${index.replace(/\n \}\n$/,'\n  yield\n }\n')}
 return {zones,grid,key}
}
export function track(id,random){
 while(!advanceGrid(id)){}
 const {zones,grid,key}=staged.get(id).grid
 staged.delete(id)
 let finish=0
 for(const q of zones){
${selection}
 }
`)
 }else if(name==='dining.mjs'){
  edit('let layout\n',`let layout
// Static tables are determined by both branches, independent of q.pick.
// A late paint reply may never replace a layout already used as Map keys.
export function acceptTables(tables){
 if(!layout&&tables?.length)layout=tables
}
`)
  // Reject only very distant positions. The longest sweep is 4 m;
  // all radii are below 3 m. Use the actual endpoints plus a safety margin.
  edit('   const gap=b=>{',`   const x0=min(from.x,to.x)-4,x1=max(from.x,to.x)+4
   const z0=min(from.z,to.z)-4,z1=max(from.z,to.z)+4
   const gap=b=>{
    if(b.x<x0||b.x>x1||b.z<z0||b.z>z1)return Infinity`)
 }
 return source
}
