import * as T from 'three'
import {names} from './tracks.mjs'
const {PI,sin,cos,abs,max,min}=Math
export function awards(scene){
 const root=new T.Group();scene.add(root)
 const crown=new T.Group();root.add(crown)
 function mesh(group,geo,col,x,y,z){
  const a=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,metalness:.27,roughness:.36}))
  a.position.set(x,y,z);a.castShadow=true;group.add(a);return a
 }
 const gold=0xffb421
 mesh(crown,new T.CylinderGeometry(.29,.24,.15,18),gold,0,0,0)
 for(let i=0;i<7;i++){
  const a=i*PI*2/7
  mesh(crown,new T.ConeGeometry(.124,.24,6),gold,.23*sin(a),.14,.23*cos(a))
  mesh(crown,new T.SphereGeometry(.045),0xe94132,.23*sin(a),.27,.23*cos(a))
 }
 const stage=mesh(root,new T.CylinderGeometry(.64,.73,.27,32),0xe54b37,0,.135,0)
 const ring=mesh(root,new T.CylinderGeometry(.66,.66,.05,32),gold,0,.28,0)
 const bits=Array.from({length:64},(_,i)=>mesh(root,new T.BoxGeometry(.072,.026,.109),[gold,0xe94362,0x6bdbc8,0x4695f8][i%4],0,0,0))
 return (state,time,g,center,actors,chick)=>{
  root.visible=['win','lost'].includes(state)
  if(!root.visible)return
  const won=state==='win',pop=max(0,time-5.4),jump=.7*max(0,sin(min(PI,time*4)))
  const idx=g.winners[0]||0
  root.position.set(center.x,0,center.z)
  const pos=won?actors[idx].root:chick.root
  ring.position.x=stage.position.x=pos.position.x-center.x
  ring.position.z=stage.position.z=pos.position.z-center.z
  pos.position.y+=.31+jump
  crown.position.set(stage.position.x+pop*1.45,pos.position.y+(won?.97:1.13)+pop*3.9-4*pop**2,stage.position.z)
  crown.rotation.z=pop*6+.05*sin(time*5);crown.visible=pop<1.25||won
  if(won)crown.position.set(stage.position.x,pos.position.y+.93,stage.position.z)
  if(!won&&pop)actors.forEach((a,i)=>a.root.position.y+=.16*abs(sin(pop*7+i*.38)))
  for(const [i,b] of bits.entries()){
   b.position.set(sin(i*24)*2.4,3.4-(time*1.3+i*.18)%3.42,won?-.35-abs(cos(i*7))*1.36:cos(i*7)*1.36);b.rotation.set(i,time*5,i+time)
  }
  document.getElementById('champ').textContent=won?'全城抓鸡冠军':pop?'本店招牌鸡':'全城逃跑冠军'
  for(const [i,b] of [...document.getElementById('stamps').children].entries())b.classList.toggle('ink',time>.18+i*.42)
 }
}
