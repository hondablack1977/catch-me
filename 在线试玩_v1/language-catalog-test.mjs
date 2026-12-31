import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {lines,captionText} from '../八关精简源码_v12/banter.mjs'
import {stations,rideLines,seaHits} from '../八关精简源码_v12/station-lines.mjs'
import {pleas} from '../八关精简源码_v12/pleas.mjs'
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const en=Object.assign({},...fs.readdirSync('locales/en').filter(f=>f.endsWith('.json')).map(f=>read('locales/en/'+f)))
const labels=read('locales/languages.json')
function locale(language){
 const document={title:'来抓我呀！',documentElement:{},getElementById:()=>({querySelectorAll:()=>[],hasAttribute:()=>false}),createTreeWalker:()=>({nextNode:()=>null})}
 return vm.runInNewContext(fs.readFileSync('words.js','utf8')+'\ngameWords(resources)',{resources:{labels,strings:{en:{...en}}},location:{href:'http://localhost/'},URL,navigator:{language},document,NodeFilter:{SHOW_TEXT:4}})
}
const {t}=locale('en-US'),zh=locale('zh-TW')
assert.equal(zh.lang,'zh')
assert.equal(locale('fr-FR').lang,'en')
const report={entries:Object.keys(en).length},missing=new Set()
function check(kind,source){
 if(!source)return
 const value=t(source)
 assert.equal(zh.t(source),source)
 if(!value||/[\u3400-\u9fff{}]|undefined/.test(value))missing.add(source+' => '+value)
 report[kind]=(report[kind]||0)+1
}
function dialogue(pool){
 if(!pool)return
 if(typeof pool==='object')return Object.values(pool).forEach(dialogue)
 for(const pet of ['胖猫','胖狗'])check('dialogue',captionText(pool.replace('{宠}',pet).replace('|','\n')))
}
dialogue([lines,stations,rideLines,seaHits])
for(const p of pleas)for(const text of [p.text,p.neutral])if(text)check('endings',text.replace('|','\n'))
const root='../八关精简源码_v12/'
for(const dir of [root,'../八站追逐_v22/']){
 const data=read(dir+'routes.json')
 for(const s of [...data.names,...data.titles])check('names',s)
 for(const r of data.rooms){
  check('rooms',r.name)
  for(const path of r.paths)for(const a of path.actions)check('actions',a.action)
 }
 for(const ride of data.rides)for(const event of ride?.events||[])check('rides',event[1])
}
for(const z of read(root+'floorplan.json')){
 check('mall',z.name)
 for(const s of [z.howA,z.howB])for(const a of s?.split('／')||[])check('mall',a)
}
console.log(report,[...missing])
assert.equal(missing.size,0)
fs.mkdirSync('验证/多语言',{recursive:true})
fs.writeFileSync('验证/多语言/catalog.json',JSON.stringify(report,null,2))
