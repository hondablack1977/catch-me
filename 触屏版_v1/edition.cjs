const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
function replace(s,a,b){
 assert.equal(s.split(a).length,2,'expected single occurrence of '+a)
 return s.replace(a,()=>b)
}
// Assemble the long touch routes separately, sharing unchanged renderer and game files.
async function edition(adapt){
 const cwd=process.cwd(),root=path.dirname(__dirname)
 const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'touch-'))
 const renderer='八关精简_v12',game='八关精简源码_v12'
 const copy=(a,b)=>fs.cpSync(path.join(root,a),path.join(temp,b),{
  recursive:true,filter:p=>!['node_modules','.probe','实画'].includes(path.basename(p))&&!p.endsWith('V12.html')&&!p.endsWith('V12.2.html')
 })
 try{
  for(const name of [renderer,game,'办公区全景试拍_v2'])copy(name,name)
  copy('八站追逐_v22',game)
  copy('触屏版_v1/optimize.cjs',renderer+'/optimize.cjs')
  process.chdir(path.join(temp,renderer))
  const {build}=require(path.join(process.cwd(),'pack.cjs'))
  return (await build(false,adapt)).content
 }finally{process.chdir(cwd);fs.rmSync(temp,{recursive:true,force:true})}
}
module.exports={edition,replace,sha}
