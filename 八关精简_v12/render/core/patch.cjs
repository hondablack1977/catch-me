const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert')
exports.install=(b,base)=>{
 b.onResolve({filter:/^hq-/},({path:p})=>({path:path.resolve(p.slice(3)+'.js')}))
 function on(n,edits){
  b.onLoad({filter:new RegExp('/'+n+'\\.js$')},({path:p})=>{
   let s=fs.readFileSync(p,'utf8')
   for(const [a,r] of edits){assert(s.includes(a),n+' '+a);s=s.replace(a,()=>r)}
   return {contents:s,resolveDir:path.dirname(p)}
  })
 }
 on('finish',[['const maps={}','export const maps={}']])
 on('forms',[
 ['import * as T',"import {component} from 'hq-profiles'\nimport {dress} from 'hq-light'\nimport * as T"],
 ['m.castShadow=true','dress(m.material,m.material.map?1:0);m.castShadow=true'],
 ['m.updateMatrix();geo','const tint=component(m,geo,cube,cylinder);m.updateMatrix();geo'],
 ['geo.setAttribute(\'color\'', "if(tint)for(let k=0;k<arr.length;k++)arr[k]*=tint[k];geo.setAttribute('color'"]
 ])
 on('live',[
 ['import * as T',"import {warmProfiles} from 'hq-profiles'\nimport {preheat} from 'hq-warm'\nimport {maps} from 'office-finish'\nimport * as T"],
 ['const updateRail=coaster','warmProfiles();for(const tex of Object.values(maps))renderer.initTexture(tex);const updateRail=coaster'],
 ["const cast=['corgi'","preheat(renderer,scene);const artMaps=new Set();mallScene.traverse(o=>{const tex=o.material?.map;if(tex?.image?.width>2000)artMaps.add(tex)});for(const tex of artMaps)renderer.initTexture(tex);const cast=['corgi'"]
 ])
 on('roller',[['n,.085,8','n,.085,16'],['n,.16,8','n,.16,14']])
 on('theatre',[
 ['import * as T',"import {studio} from 'hq-stage'\nimport {warmReturn} from 'hq-warm'\nimport {dress} from 'hq-light'\nimport * as T"],
 ['mesh.position.set(720,wet','dress(mesh.material,3,{room:{value:t.id},subHQ:{value:+wet}});mesh.position.set(720,wet'],
 ['return {draw:rods.draw,flush:rods.flush','return {material,draw:rods.draw,flush:rods.flush'],
 [' function render(g,r,v,dt,speech){',' warmReturn(renderer,lobby?.officeSet,scene,braces.material)\n function render(g,r,v,dt,speech){'],
 [' let rise=0',' if(capacity===96)dress(mat,4);const shop=capacity===3500?studio(scene,mat):null,charged=new Map()\n let rise=0'],
 ['if(i>=m.instanceMatrix.count)return','const called=charged.get(m)||0;if(called>=m.instanceMatrix.count)return;charged.set(m,called+1)'],
 ['m.setMatrixAt(i,dummy.matrix);','if(shop?.put(kind,x,y+rise,z,w,h,d,C,yaw,pitch,roll,dummy.matrix,col))return; m.setMatrixAt(i,dummy.matrix);'],
 ['return {draw,local,lift:', 'return {draw,local,shop,lift:'],
 ['reset(){for(const m of bank)','reset(){charged.clear();for(const m of bank)'],
 ['flush(){for(const m of bank)','flush(){shop?.end();for(const m of bank)'],
 ['batch.reset();sign.reset()', 'batch.reset();batch.shop.begin(id,m,cam.position,g.time,wet,lift);sign.reset()']
 ])
 on('washway',[['import * as T',"import {dress} from 'hq-light'\nimport * as T"],['mesh.receiveShadow=true','dress(mesh.material,2,{room:{value:0},ride:{value:5},subHQ:{value:0},clockHQ:{value:0}});mesh.receiveShadow=true']])
 on('rapids',[['float crest=smoothstep','float sparkle=pow(max(0.,sin(9.*x+sin(u*8.))+cos(10.*u+3.*line))*.5,7.);deep+=vec3(.18,.29,.35)*sparkle;float crest=smoothstep']])
}
