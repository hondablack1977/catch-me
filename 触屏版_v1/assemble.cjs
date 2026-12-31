const fs=require('fs'),path=require('path')
const {edition,replace,sha}=require('./edition.cjs')
const file=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const inspect=process.argv.includes('--inspect')
const profile=process.argv.includes('--profile')
function touchBuild(b){
 const load=b.onLoad
 b.onResolve({filter:/^touch-compact$/},()=>({path:path.resolve(__dirname,'compact.js')}))
 b.onLoad=(opts,get)=>load(opts,async args=>{
  const r=await get(args)
  if(!r?.contents)return r
  const name=path.basename(args.path)
  function edit(a,z){r.contents=replace(r.contents,a,z)}
  if(name==='mall.js'){
   r.contents="import {compact} from 'touch-compact'\n"+r.contents
   // posts() still reads the original Float32 colours while joining the shop panels.
   edit('retail.posts(g,type,a,b)','retail.posts(g,type,a,b);compact(g)')
  }
  if(name==='live.js'){
   r.contents="import {compact,finishCompaction} from 'touch-compact'\n"+r.contents
   edit('updateMall=mall(mallScene)','updateMall=(compact(railScene),mall(mallScene))')
   edit('flyovers=airspace(link,true)', 'flyovers=airspace(link,true);compact(mallScene);finishCompaction()')
  }
  if(name==='game.js'&&!profile){
   edit('function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.2));','function resize(){renderer.setPixelRatio(touchScale());')
   edit('const narrow=won&&innerWidth<=740','const narrow=false')
   edit('Math.max(4.97,2.17*aspect)','Math.max(4.97,3.54*aspect)')
   edit('narrow?.261*innerHeight:0','won?-.052*innerHeight:0')
   edit('inputs({clear,pause,restart,refresh,action(i,n,down,stamp){','const handlers={clear,pause,restart:()=>pause(true),refresh,action(i,n,down,stamp){')
   edit('}})\nrefresh()','}}\ninputs(handlers)\n'+file('touch.js')+'\nrefresh()')
   edit('function frame(now){','function frame(now){'+(inspect?'if(window.checkGate?.()){requestAnimationFrame(frame);last=now;return}':''))
   edit('function hud(view,g,i,width,sheet){','function hud(view,g,i,width,sheet){baseHud(view,g,i,width,sheet);if(!replay)touchCue(view)}\nfunction baseHud(view,g,i,width,sheet){')
   edit("f.active?'光球完全进圈时，按 '+jump", "f.active?'光球完全进圈时，点「抓住」'")
   edit('function draw(dt){','function draw(dt){touchFrame();')
   if(inspect)edit('requestAnimationFrame(frame)\n $(\'loading\').hidden=true',file('inspect.js')+'\nrequestAnimationFrame(frame)\n $(\'loading\').hidden=true')
  }
  return r
 })
 if(!profile)b.onLoad({filter:/\/controls\.js$/},({path:p})=>{
  const s=fs.readFileSync(p,'utf8').replace(/export const label=.*\n/,"export const label=(i,n)=>['上推','下拉','左滑','右滑','漂移','跳跃','俯身'][n]\n")
  return {contents:s,resolveDir:path.dirname(p)}
 })
}
;(async()=>{
 let src=await edition(touchBuild)
 if(profile){fs.writeFileSync('验证/占用.html',src);return}
 for(const kind of ['手机','平板']){
  let html=replace(src,'<html lang="zh">','<html lang="zh" data-device="'+(kind==='手机'?'phone':'tablet')+'">')
  html=replace(html,'width=device-width,initial-scale=1','width=device-width,initial-scale=1,viewport-fit=cover')
  html=replace(html,'八站大逃跑 · V22','八站大逃跑 · '+kind+'版')
  html=replace(html,'八站大逃跑　/　V22','八站大逃跑　·　'+kind+'版')
  html=replace(html,'</style>',file('touch.css')+'</style>')
  html=replace(html,'<script>',file('pad.html')+'<script>')
  const output=inspect?'验证/'+kind+'检测.html':kind+'版/来抓我呀·'+kind+'版.html'
  fs.mkdirSync(path.dirname(output),{recursive:true})
  fs.writeFileSync(output,html);console.log(output,sha(html))
 }
})().catch(e=>{console.error(e);process.exitCode=1})
