import {controls,binding} from './duo.mjs'
const $=id=>document.getElementById(id)
const labels={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'空格',Enter:'回车',ShiftLeft:'左 Shift',ShiftRight:'右 Shift',Backslash:'、',ControlLeft:'左 Ctrl',ControlRight:'右 Ctrl'}
const store='catch.duo.bindings'
let keys=controls.map(row=>row.slice())
try{
 const a=JSON.parse(localStorage.getItem(store))
 if(a?.length===2&&a.every(row=>row.length===7&&row.every(k=>/^[a-zA-Z0-9]+$/.test(k)))&&new Set(a.flat()).size===14)keys=a
}catch{}
export const label=(i,n)=>labels[keys[i][n]]||keys[i][n].replace(/^Key|^Digit/,'')
export function inputs({action,pause,restart,refresh,clear}){
 const dialog=$('mapping'),grid=$('grid'),held=new Map()
 let edit
 function lookup(e){
  for(let i=0;i<2;i++){
   const n=keys[i].indexOf(e.code)
   if(n>=0)return [i,n]
  }
  const fallback=binding(e.code,e.key)
  if(!fallback)return
  const [i,k]=fallback,n=controls[0].indexOf(k)
  if(keys[i][n]===controls[i][n])return [i,n]
 }
 function list(){
  grid.innerHTML='<span></span><b>1P</b><b>2P</b>'
  edit=null
  for(const [n,name] of ['加速','刹车 / 倒车','左转','右转','漂移','跳跃 / 飞扑','俯身'].entries()){
   grid.append(name)
   for(let i=0;i<2;i++){
    const btn=document.createElement('button')
    btn.id='key'+i+n;btn.textContent=label(i,n)
    btn.onclick=()=>{
     grid.querySelector('.active')?.classList.remove('active')
     edit=[i,n];btn.classList.add('active');$('hint').textContent='按下新按键，按 Esc 取消'
    }
    grid.append(btn)
   }
  }
  $('hint').textContent='按两组键试试，亮起表示有效。点击键位可更换。'
 }
 function save(){
  try{localStorage.setItem(store,JSON.stringify(keys))}catch{}
  list();refresh()
 }
 function reset(){held.clear();clear();grid.querySelectorAll('.down').forEach(o=>o.classList.remove('down'))}
 $('keys').onclick=()=>{reset();list();dialog.showModal()}
 $('close').onclick=()=>dialog.close()
 dialog.onclose=()=>{reset();document.activeElement.blur()}
 $('reset').onclick=()=>{keys=controls.map(row=>row.slice());save()}
 addEventListener('blur',()=>{reset();pause(true)})
 addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.composedPath().includes($('start')))return
  if(document.body.matches('.choosing,.paused')&&e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(e.code)&&!dialog.open)return
  const k=e.code,match=lookup(e)
  if(dialog.open){
   if(k==='Escape'){if(edit){e.preventDefault();list()}return}
   e.preventDefault()
   if(!k||e.repeat)return
   if(edit){
    if(match||['KeyR','KeyP','Tab','CapsLock','Unidentified'].includes(k)){
     $('hint').textContent='该键已占用，请换一个键。';return
    }
    const [i,n]=edit;keys[i][n]=k;save()
   }else if(match)$('key'+match.join('')).classList.add('down')
   return
  }
  if(!match&&!['KeyR','KeyP','Escape'].includes(k))return
  e.preventDefault()
  if(e.repeat||held.has(k))return
  if(k==='KeyP'||k==='Escape'){reset();pause(false);return}
  if(k==='KeyR'){reset();restart();return}
  held.set(k,match)
  action(...match,true,e.timeStamp)
 })
 addEventListener('keyup',e=>{
  const pair=held.get(e.code)||lookup(e)
  if(!pair)return
  held.delete(e.code)
  if(dialog.open)$('key'+pair.join('')).classList.remove('down')
  else if(![...held.values()].some(([i,n])=>i===pair[0]&&n===pair[1]))action(...pair,false,e.timeStamp)
 })
}
