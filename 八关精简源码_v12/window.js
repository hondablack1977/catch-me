import * as T from 'three'
import {box,group,batch,post,oval} from './forms'
import {jamb,jambWidth,gate,windowZ,takeoff,departure} from './course.mjs'
import {entryGlass} from './world.mjs'
import {smooth} from './pounce.mjs'

// A single broad sliding window sits flush in the right bay of the lobby.
export function officeWindow(scene){
 const trim=0x125d57,wood=0xc7854c,gold=0xf5b947,ivory=0xffefd3
 const frame=group(scene,gate.x,0,windowZ)
 const glass=new T.MeshBasicMaterial({color:0x70c6df,transparent:true,opacity:.27,depthWrite:false})
 const glint=new T.MeshBasicMaterial({color:0xfbffff,transparent:true,opacity:.47,depthWrite:false})
 box(frame,wood,0,.236,0,8.94,.472,.29)
 box(frame,trim,0,.51,0,8.99,.13,.53)
 box(frame,gold,0,.572,-.025,8.91,.035,.57)
 box(frame,ivory,0,3.98,0,8.92,.68,.31)
 for(const y of [3.02,3.77])box(frame,trim,0,y,0,8.93,.135,.23)
 for(let j=-3;j<=3;j++){
  box(frame,trim,j*1.43,3.39,0,.09,.76,.16)
  if(j<3)box(frame,glass,(j+.5)*1.43,3.39,0,1.35,.67,.035).castShadow=false
 }
 // Full-height safety glass separates the adjacent starting platform.
 const {x,z,w,h,l}=entryGlass
 const entry=group(scene,x,0,z)
 box(entry,glass,0,h/2,0,w,h,l).castShadow=false
 box(entry,trim,0,-.19,0,.36,.4,l)
 for(const y of [.09,h])box(entry,trim,0,y,0,.17,.14,l)
 for(let i=-6;i<=6;i+=3)box(entry,trim,0,h/2,i,.16,h,.089)
 box(entry,gold,0,1,0,.155,.046,l)
 batch(entry)
 const panes=[]
 for(const s of [-1,1]){
  for(const x of [jamb,4.31])box(frame,trim,s*x,1.81,0,jambWidth,2.54,.21)
  box(frame,glass,s*3.89,1.78,0,.76,2.45,.045).castShadow=false
  box(frame,trim,s*3.89,1.87,0,.74,.08,.16)
  for(let i=0;i<2;i++){
   const leaf=group(frame,0,1.776,.071+i*.094)
   box(leaf,glass,0,0,0,1.69,2.38,.028).castShadow=false
   for(const d of [-1,1]){
    box(leaf,trim,d*.836,0,0,.064,2.38,.07)
    box(leaf,trim,0,d*1.153,0,1.7,.072,.07)
   }
   for(const x of [-.44,-.24]){
    const strip=box(leaf,glint,x,.45,-.031,x<-.3?.1:.04,1.22,.008)
    strip.rotation.z=-.41;strip.castShadow=false
   }
   if(!i)box(leaf,gold,-s*.713,-.27,-.055,.066,.35,.081)
   panes.push({leaf:batch(leaf),s,i})
  }
  // A deep wooden sill and a pair of plants distinguish the exit from a door.
  box(frame,wood,s*3.91,.525,-.17,1.01,.11,.8)
  post(frame,ivory,s*3.91,.73,-.34,.19,.3)
  for(let j=-2;j<=2;j++){
   const o=oval(frame,j%2?0x50954e:0x83b857,s*3.91+j*.075,1.0,-.34,.083,.23,.08)
   o.rotation.z=-j*.41
  }
 }
 batch(frame)
 return game=>{
  const fraction=game.extended?smooth((game.birdTime-takeoff+.52)/.53):smooth((game.c-departure+4.7)/4.7)
  for(const {leaf,s,i} of panes){
   const closed=.854+i*1.71
   leaf.position.x=s*(closed+(4.27-closed)*fraction)
  }
 }
}
