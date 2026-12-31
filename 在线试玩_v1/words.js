// One language per document. Reload only from the menu so cached 3D signs
// and the two split-screen views always use the same language.
function gameWords(resources){
 if(!resources)return {t:x=>x,mount(){}}
 const {labels,strings:catalog}=resources
 const storageKey='catch.locale.v1', page=new URL(location.href)
 const known=x=>Object.hasOwn(labels,x)
 let saved
 try{saved=localStorage.getItem(storageKey)}catch{}
 const asked=page.searchParams.get('lang')
 const system=navigator.language.toLowerCase().split('-')[0]
 const lang=known(asked)?asked:known(saved)?saved:known(system)?system:'en'
 const table=catalog[lang]
 document.documentElement.lang=lang==='zh'?'zh-CN':lang
 const han=/[、\u3400-\u9fff]/
 // Exact dialogue takes precedence. Composed HUD labels contain live values,
 // remapped controls and place names that must be translated independently.
 const segments=new Map()
 for(const [source,target] of Object.entries(table||{})){
  if(source.includes('{宠}')){
   for(const who of ['胖猫','胖狗'])table[source.replace('{宠}',who)]=target.replace('{pet}',table[who])
  }
  const first=source[0]
  if(!segments.has(first))segments.set(first,[])
  segments.get(first).push(source)
 }
 for(const group of segments.values())group.sort((a,b)=>b.length-a.length)
 function t(value){
  if(!table||typeof value!=='string'||!han.test(value))return value
  if(value.startsWith('用时 ')&&value.includes('　'))return value.split('　').map(t).join(' · ')
  if(value.startsWith('\n'))return '\n'+t(value.slice(1))
  if(value.includes('\n')){
   const lines=value.split('\n')
   if(lines.every(x=>Object.hasOwn(table,x)))return lines.map(x=>table[x]).join('\n')
  }
  const compact=value.replace(/\s*\n\s*/g,'').trim()
  if(Object.hasOwn(table,compact))return table[compact]
  let result=''
  for(let i=0;i<value.length;){
   const part=segments.get(value[i])?.find(s=>value.startsWith(s,i))
   if(!part){result+=value[i++];continue}
   if(i&&han.test(value[i-1])&&/^[a-zA-Z]/.test(table[part]))result+=' '
   result+=table[part];i+=part.length
  }
  return result.replace(/　/g,' ').replace(/ +/g,' ').replace(/ +([,.!×])/g,'$1').trim()
 }
 function title(original){
  return table?t('来抓')+'<em>'+t('我呀！')+'</em>':original
 }
 function translate(root){
  if(!table)return
  const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  for(let node;node=nodes.nextNode();)if(!node.parentElement.closest('script,style,noscript'))node.data=t(node.data)
  for(const el of [root,...root.querySelectorAll('[aria-label],[alt]')])for(const key of ['aria-label','alt']){
   if(el.hasAttribute(key))el.setAttribute(key,t(el.getAttribute(key)))
  }
 }
 function paint(ctx,text,x,y,maxWidth){
  const label=t(text)
  if(table&&text!==label&&!maxWidth){
   maxWidth=ctx.textAlign==='center'?ctx.canvas.width*.94:ctx.canvas.width-x-8
   if(x<0)maxWidth=360
  }
  if(maxWidth==null)ctx.fillText(label,x,y)
  else ctx.fillText(label,x,y,maxWidth)
 }
 function mount(){
  if(table)for(const child of document.body.children)if(!['SCRIPT','STYLE','TEMPLATE'].includes(child.tagName)&&child.id!=='launch')translate(child)
  const button=document.createElement('button')
  button.id='language';button.type='button'
  document.getElementById('side').addEventListener('click',e=>{const a=e.currentTarget.dataset;a.swap=String(a.swap!=='true')})
  const list=Object.keys(labels),next=list[(list.indexOf(lang)+1)%list.length]
  button.textContent=labels[next]
  button.lang=next==='zh'?'zh-CN':next
  button.onclick=()=>{
   const get=id=>document.getElementById(id)
   const choice={stage:get('start').value,dual:get('dual').getAttribute('aria-pressed')==='true',cat:get('cat').getAttribute('aria-pressed')==='true',swap:get('side').dataset.swap==='true'}
   try{sessionStorage.setItem('catch.menu.locale',JSON.stringify(choice))}catch{}
   try{localStorage.setItem(storageKey,next)}catch{}
   page.searchParams.set('lang',next)
   location.replace(page.href)
  }
  document.getElementById('tools').prepend(button)
 }
 translate(document.getElementById('launch'))
 document.title=t(document.title)
 function restore(){
  let choice
  try{
   choice=JSON.parse(sessionStorage.getItem('catch.menu.locale'))
   sessionStorage.removeItem('catch.menu.locale')
  }catch{}
  if(!choice)return
  const get=id=>document.getElementById(id)
  if(choice.dual&&document.documentElement.dataset.device!=='phone')get('dual').click()
  if(choice.cat)get('cat').click()
  if(choice.swap)get('side').click()
  if(/^[1-8]$/.test(choice.stage)){
   get('start').value=choice.stage
   get('start').dispatchEvent(new Event('change'))
  }
 }
 return {t,title,paint,mount,restore,lang}
}
