const fs=require('fs'),path=require('path'),assert=require('assert')
exports.install=(b)=>{
 function extend(name,edits){
  b.onLoad({filter:new RegExp('/render/core/'+name+'\\.js$')},({path:p})=>{
   let s=fs.readFileSync(p,'utf8')
   for(const [a,r] of edits){assert.equal(s.split(a).length,2,a);s=s.replace(a,()=>r)}
   return {contents:s,resolveDir:path.dirname(p)}
  })
 }
 b.onResolve({filter:/^craft-/},({path:p})=>({path:path.resolve(p.slice(6)+'.js')}))
 // Prime only procedural geometry. Do not draw a scene or advance the game.
 const keys=Array.from(fs.readFileSync('models.js','utf8').matchAll(/case '([^']+)':/g),m=>m[1])
 extend('warm',[
  ["import * as T","import {model} from 'craft-models'\nimport * as T"],
  ['  const bank=new T.Group()', '  for (const key of '+JSON.stringify(keys)+')model(key)\n  const bank=new T.Group()']
 ])
 extend('stage',[
  ["export function studio(scene,mat){","import {hall} from 'craft-neon'\nexport function studio(scene,mat){const room=art(()=>hall(scene))"],
 ['eye=cam;deck=y;wet=under','eye=cam;deck=y;wet=under;room.begin(id===8&&!m,cam,y,time)'],
 ["if(k>6||","if(k>7||"],
 ["const distance=(x-eye.x)","if(room.put(k,x,y,z,w,h,d,C,yaw,pitch,roll,M)) return true;if(k===7)return false;const distance=(x-eye.x)"],
 ['ink.visible=!!ink.count','room.end();ink.visible=!!ink.count'],
 ["import * as T","import {model,shape} from 'craft-models'\nimport * as T"],
 ["const name=style(id,r,k,w,h,d,C,pitch,roll)","const basic=style(id,r,k,w,h,d,C,pitch,roll),fine=shape(basic,id,r,k,w,h,d,C,distance,pitch,roll),name=fine||basic"],
 ["new T.InstancedMesh(profile(name),coated","new T.InstancedMesh(fine?model(name):profile(name),coated"],
 ["col.setHex(C)","col.setHex(fine&&fine[0]==='!'?0xffffff:C)"]
 ])
 extend('profiles',[
 ["if(m.geometry===cube){","if(lathe&&w===.074&&h===.025)k='hubcap';else if(m.geometry===cube){"],
 ["if(key==='tie'){",`if(key==='hubcap'){
   stack(26,rims.bearing)
   for(let i=0;i<8;i++){
    const a=i*TAU/8
    for(const s of [-1,1])stack(7,rims.flange,0,(x,y,z)=>[.273*Math.sin(a)+x*.108,s*.443+y*.11,.273*Math.cos(a)+z*.108])
   }
  }else if(key==='tie'){
   for(let i=-1;i<=1;i++)for(const s of [-1,1]){
    const u=(2.1*i+s*.46)/6.24
    stack(8,rims.trim.map(([y,r,l=1])=>[y,r,[.22*l,.29*l,.41*l]]),.073,(x,y,z)=>[u+.052*x,.15+.67*y,z*.982])
   }`],
 ["stack(8,rims.trim,.24,(x,y,z)=>[y,z,x])","stack(8,rims.trim,.24,(x,y,z)=>[y,z*.827-.085,x])"]
 ])
 const skin=fs.readFileSync('surfaces.glsl','utf8')
 extend('light',[["export function dress(m,type=0,extra){","import {floorFinish} from 'craft-neon'\nexport function dress(m,type=0,extra){if(type===3&&extra?.room?.value===8&&!extra.arrival)return floorFinish(m)"],["diffuseColor.rgb*=artLight;",skin.split('// SETS')[0]+'\ndiffuseColor.rgb*=artLight;'],["float hqTime=clockHQ;","float hqTime=clockHQ;"+skin.split('// SETS')[1]]])
}
