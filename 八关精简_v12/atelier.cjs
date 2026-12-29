const fs=require('fs'),path=require('path'),assert=require('assert/strict')
exports.install=(b,base)=>{
 b.onResolve({filter:/^atelier$/},()=>({path:path.resolve('./render/shop/garments.js')}))
 b.onResolve({filter:/^retail$/},()=>({path:path.resolve('retail.js')}))
 b.onLoad({filter:/\/render\/shop\/garments\.js$/},({path:p})=>({contents:fs.readFileSync(p,'utf8').replace('const combined=', 'export const combined='),resolveDir:path.dirname(p)}))
 function on(name,edits){
  b.onLoad({filter:new RegExp('/'+name+'\\.js$')},({path:p})=>{
   let s=fs.readFileSync(p,'utf8')
   for(const [before,after] of edits){
    assert.equal(s.split(before).length,2,name+' '+before)
    s=s.replace(before,()=>after)
   }
   return {contents:"import * as retail from 'retail'\nimport * as salon from 'atelier'\n"+s,resolveDir:base}
  })
 }
 on('cars',[['batch(g);batch(accent)','batch(g);batch(accent);retail.coach(g.children[0])']])
 on('shops',[
  ['function shelfCar(u,j){','function shelfCar(u,j){const firstPart=g.children.length;'],
  ['b(s>0?red:gold,u+s*.087','b(color(j+variant),u+s*.087'],
  ['b(blue,u-.19,.794','b(color(j+variant+1),u-.19,.794'],
  ['   b(oak,u,.184,0,.96,.064,.41)','   if(id===6&&(variant===1||j===1&&variant===2))for(const obj of g.children.slice(firstPart)){obj.position.x=2*u-obj.position.x;obj.rotation.z*=-1}\n   b(oak,u,.184,0,.96,.064,.41)'],
  ['templates.set(key,mesh)',"if(id===1)salon.dresses(mesh,variant);else retail.stock(mesh,id,variant);templates.set(key,mesh)"],
  ['g.userData.showcase=true','g.userData.showcase=true;g.userData.joinery={a,b,ht,col}']
 ])
 on('props',[["templates.set(kind,batch(g))","templates.set(kind,batch(g));if(kind==='rack')salon.rack(g.children[0]);else retail.rolling(g.children[0],kind)"]])
 on('arcade',[
  ['pane.castShadow=false','pane.castShadow=false;if(id===1)salon.sky(pane)'],
  ['   batch(g)\n   g.children','   batch(g)\n   if(id===1)salon.vault(g,w,h)\n   g.children']
 ])
 on('mall',[
  ['m.castShadow=false\n }\n slab','m.castShadow=false;if(deck===2)salon.stone(m)\n }\n slab'],
  ['  batch(g)\n }\n for(const e','  batch(g);if(id===1)salon.detail(g,type,a,b);else retail.casework(g,type,a,b)\n }\n for(const e'],
  ['  staff.finish()','  staff.finish();salon.contact(props,r)']
 ])
}
