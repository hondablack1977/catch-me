(()=>{
'use strict'
const assets=/*ASSETS*/
/*WORDS*/
const chaseWords=window.chaseWords=gameWords(/*STRINGS*/)
/*MUSIC*/
const bindMusic=playMusic(assets.music)
const $=id=>document.getElementById(id)
const byKind={phone:'手机',tablet:'平板',desktop:'电脑'}
const page=new URL(location.href)
function detect(){
 const ua=navigator.userAgent
 if(/iPad|Tablet|PlayBook|Silk/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>0))return 'tablet'
 if(/iPhone|iPod|Windows Phone/i.test(ua))return 'phone'
 if(/Android/i.test(ua))return /Mobile/i.test(ua)?'phone':'tablet'
 if(/Mobile/i.test(ua)||navigator.userAgentData?.mobile)return 'phone'
 if(matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0)
  return Math.min(screen.width,screen.height)>=600?'tablet':'phone'
 return 'desktop'
}
const requested=page.searchParams.get('device')
const auto=detect(),kind=Object.hasOwn(byKind,requested)?requested:auto
const touch=kind!=='desktop'
const code=touch?assets.touch:assets.desktop
const queue=[code,...assets.shared]
const total=queue.reduce((n,x)=>n+x.bytes,0)
let stopped=false,finished=false,cached=0,received=0,db
const refs=[]
const info={kind,auto,total,source:'network',cached:0,received:0,steps:[]}
window.chaseLoad=info
function display(title,text,fraction,detail){
 if(stopped||finished)return
 $('step').textContent=chaseWords.t(title);$('value').textContent=text
 const pct=Math.min(100,Math.floor(fraction*100))
 $('meter').style.width=pct+'%'
 $('meter').parentNode.setAttribute('aria-valuenow',pct)
 $('meter').parentNode.setAttribute('aria-valuetext',chaseWords.t(title)+' '+text)
 $('note').textContent=chaseWords.t(detail)
}
function clearURLs(){
 for(const url of refs.splice(0))URL.revokeObjectURL(url)
}
function fail(error){
 if(finished||stopped)return
 console.error(error)
 display('暂时无法开始','',0,error.hint||'请检查网络或浏览器的图形支持，然后重试。')
 $('retry').hidden=false;$('retry').onclick=()=>location.reload()
 stopped=true;clearURLs()
}
window.chaseFail=fail
function warning(hint){return Object.assign(new Error(hint),{hint})}
const stepNames=['','准备贴图与光照','加载三位主角','布置办公区','铺设过山车轨道','布置购物中心','准备首帧画面']
window.chaseStage=async(n,i=0,count=0)=>{
 if(stopped)throw Error('cancelled')
 const title=stepNames[n],label=n+' / 6'
 if(info.steps.at(-1)?.n!==n)info.steps.push({n,ms:Math.round(performance.now())})
 const detail=count?'已布置 '+i+' / '+count+' 组场景物件':(kind==='tablet'?'横屏游玩 · 可选单人练习或双人分屏':touch?'横屏游玩 · 左手控制方向，右手跳跃':'可选单人练习或双人分屏')
 display(title,label,(n-1+(count?i/count:0))/6,detail)
 // Yield to the browser between actual milestones, including long mall batches.
 await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
}
window.chaseReady=()=>{
 if(stopped||finished)return
 display('准备完成','6 / 6',1,'')
 finished=true;clearURLs()
 info.readyMs=Math.round(performance.now())
 chaseWords.restore?.()
 $('launch').remove()
}
function update(){
 const done=cached+received
 info.cached=cached;info.received=received
 const mb=n=>(n/1e6).toFixed(1)
 const label=received?(cached?'加载游戏资源':'下载游戏资源'):'读取游戏资源'
 display(label,Math.floor(done*100/total)+'%',done/total,
  mb(done)+' / '+mb(total)+' MB'+(cached?' · 已复用 '+mb(cached)+' MB':''))
}
// Per-project storage, scoped to the Pages path. Access failure never blocks play.
function bounded(task,ms=2200){
 let timer
 return Promise.race([task,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),ms)})]).catch(()=>null).finally(()=>clearTimeout(timer))
}
function store(){
 return bounded(new Promise((resolve,reject)=>{
  const path=new URL('.',location.href).pathname.replace(/^\/local-play-[A-Za-z0-9_-]{24}\/$/,'/local-play/')
  const req=indexedDB.open('chase-assets:'+path,1)
  req.onupgradeneeded=()=>req.result.createObjectStore('data')
  req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result)}
  req.onblocked=()=>reject(Error("blocked")); req.onerror=()=>reject(req.error)
 }))
}
function request(op,key,bytes){
 if(!db)return Promise.resolve(null)
 return bounded(new Promise((resolve,reject)=>{
  const tx=db.transaction('data',op==='get'?'readonly':'readwrite')
  const bucket=tx.objectStore('data')
  const q=op==='get'?bucket.get(key):bucket.put(bytes,key)
  tx.oncomplete=()=>resolve(q.result)
  tx.onabort=tx.onerror=reject
 }))
}
function prune(){
 if(!db)return
 const keep=new Set([...assets.shared,assets.touch,assets.desktop].map(a=>a.sha))
 try{
  const bucket=db.transaction('data','readwrite').objectStore('data')
  bucket.openKeyCursor().onsuccess=e=>{
   const cursor=e.target.result
   if(cursor){if(!keep.has(cursor.key))bucket.delete(cursor.key);cursor.continue()}
  }
 }catch{}
}
const crcTable=Uint32Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++)n=(n&1)?(n>>>1)^0xedb88320:n>>>1
 return n
})
async function valid(asset,buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength!==asset.bytes)return false
 if(crypto.subtle){
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))
  return Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')===asset.sha
 }
 // Local Wi-Fi over HTTP has no SubtleCrypto. Detect interrupted or damaged files.
 const bytes=new Uint8Array(buffer)
 let crc=-1
 for(let i=0;i<bytes.length;i++)crc=crcTable[(crc^bytes[i])&255]^(crc>>>8)
 return ((crc^-1)>>>0)===asset.crc
}
async function download(a,retry){
 const ctrl=new AbortController()
 let n=0,timer
 function timeout(){clearTimeout(timer);timer=setTimeout(()=>ctrl.abort(),30000)}
 try{
  timeout()
  const res=await fetch(a.url,{signal:ctrl.signal,cache:retry?'reload':'default'})
  if(!res.ok||!res.body)throw Error('HTTP '+res.status)
  const reader=res.body.getReader(),dest=new Uint8Array(a.bytes)
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   timeout();dest.set(value,n);n+=value.length;received+=value.length
   update()
  }
  if(n!==a.bytes||!await valid(a,dest.buffer))throw Error('资源校验失败')
  return dest.buffer
 }catch(e){
  ctrl.abort();received-=n;update()
  if(!retry&&!stopped)return download(a,true)
  throw warning('资源下载中断，请检查网络后重试。已保存的部分可继续复用。')
 }finally{clearTimeout(timer)}
}
async function bytes(a){
 let data=await request('get',a.sha)
 if(await valid(a,data)){cached+=a.bytes;update()}
 else{
  data=await download(a,false)
  if(stopped)return
  await request('put',a.sha,data)
 }
 if(!a.gzip)return data
 const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Response(stream).arrayBuffer()
}
function blob(data,type){
 const url=URL.createObjectURL(new Blob([data],{type}))
 refs.push(url);return url
}
async function boot(){
 if(location.protocol==='file:')throw warning('请通过本地试玩工具或网站打开。')
 if(!window.DecompressionStream)throw warning('请使用支持解压的新版 Safari、Chrome 或 Edge。')
 update()
 db=await store()
 window.models={};window.officeMaps={}
 let moduleData
 const tasks=queue.slice()
 async function worker(){
  while(!stopped&&tasks.length){
   const a=tasks.shift(),raw=await bytes(a)
   if(stopped)return
   if(a===code)moduleData=raw
   else if(a.group==='models')window.models[a.key]=raw
   else window.officeMaps[a.key]=blob(raw,a.mime)
  }
 }
 try{
  await Promise.all(Array.from({length:4},worker))
  prune()
 }finally{db?.close()}
 info.source=cached===total?'local':cached?'mixed':'network'
 info.resourceMs=Math.round(performance.now())
 await window.chaseStage(1)
 const [css,markup,js]=JSON.parse(new TextDecoder().decode(moduleData))
 moduleData=null
 if(touch)document.documentElement.dataset.device=kind
 document.title=chaseWords.t('来抓我呀！ · '+byKind[kind]+'版')
 const style=document.createElement('style')
 style.textContent=css
 document.head.append(style,document.getElementById('langStyle'))
 document.body.insertAdjacentHTML('beforeend',kind==='tablet'?markup.replaceAll('手机版','平板版'):markup)
 chaseWords.mount()
 bindMusic($('sound'))
 const script=document.createElement('script')
 script.src=blob(js,'text/javascript')
 script.onerror=()=>fail(Error('启动脚本加载失败'))
 window.addEventListener('error',e=>{if(e.error&&!finished)fail(e.error)})
 document.body.append(script)
}
boot().catch(fail)
})()
