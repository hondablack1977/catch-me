import * as T from 'three'
import {box,make,group,batch,post,pipe} from './forms'
import {solids} from './mall-fixtures.mjs'
import {world,local,zones} from './mall-plan.mjs'
const brass=0xc38846,white=0xfff4db,wood=0x996039,trim=0x265b69
const {PI,cos,sin}=Math
export function floorTexture(deck,colors){
 // A unified floor atlas keeps the seams aligned on the four upper slabs.
 const c=document.createElement('canvas'),s=24
 c.width=120*s;c.height=160*s
 const a=c.getContext('2d')
 a.scale(s,s)
 for(const zone of zones){
  if(zone.floor!==deck)continue
  const [u,v,r,b]=zone.box
  const x=120-b,w=b-v,h=r-u
  const boards=[3,4,5,8,15,17,18].includes(zone.id)
  a.save();a.beginPath();a.rect(x,u,w,h);a.clip()
  a.fillStyle=boards?'#a36646':'#cdb89f';a.fillRect(x,u,w,h)
  const l=boards?.42:1.26
  for(let j=0;j<h/l+1;j++)for(let k=-1;k<w/(boards?3:l)+1;k++){
   const size=boards?3:l,xx=x+size*k+(boards?j%3:0),y=u+l*j
   const t=Math.abs(3*j+7*k+zone.id)%4
   a.fillStyle=boards?['#e6b480','#eabb89','#edbf8a','#edc493'][t]:['#ffedcc','#fff1d9','#f9e5c9','#fff3de'][t]
   a.fillRect(xx,y,size-.034,l-.034)
  }
  const color='#'+colors[zone.id-1].toString(16).padStart(6,'0')
  a.strokeStyle=color;a.lineWidth=.18;a.globalAlpha=.64
  a.strokeRect(x+.46,u+.46,w-.92,h-.92)
  a.lineWidth=.057;a.strokeRect(x+.82,u+.82,w-1.64,h-1.64)
  a.restore()
 }
 // Local, non-directional baked contact on both sides of every shelf.
 for(const o of solids){
  if(o.deck!==deck||o.type==='rail')continue
  const [u,v]=local(o.x,o.z)
  for(const pad of [.045,.096,.185,.31,.48,.72]){
   a.fillStyle='rgba(75,31,12,'+(.115/(1+7*pad))+')'
   a.fillRect(120-v-o.w-pad,u-o.h-pad,2*(o.w+pad),2*(o.h+pad))
  }
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
export function arcade(piece,paint,sign){
 const glass=new T.MeshBasicMaterial({color:0xa3dceb,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false})
 const glow=new T.MeshBasicMaterial({color:0xffefb3})
 const topColor=0x39727a
 for(const z of zones){
  const {floor:deck,id,box:[l,t,r,b]}=z
  const col=paint[id-1],upper=deck===2,base=upper?5:0
  const w=(b-t)/3,h=r-l
  // Three continuous barrel skylights over each upstairs gallery.
  for(let i=0;i<3;i++){
   const p=world(l+h/2,t+(i+.5)*w)
   const g=piece(p.x,base,p.z,deck,h*.66)
   if(upper){
    for(let j=0;j<10;j++){
     const a=PI*j/10,f=a+PI/10
     const x=w*.5*cos(a),xx=w*.5*cos(f),y=5.05+2.95*sin(a),yy=5.05+2.95*sin(f)
     const pane=box(g,glass,(x+xx)*.5,(y+yy)*.5,0,Math.hypot(xx-x,yy-y),.034,h)
     pane.rotation.z=Math.atan2(yy-y,xx-x);pane.castShadow=false
     box(g,topColor,x,y,0,.096,.105,h)
    }
   }else{
    if(id!==10){
     const ceiling=box(g,0xffebd3,0,4.91,0,w,.1,h)
     ceiling.castShadow=false;ceiling.receiveShadow=false
     ceiling.material=new T.MeshBasicMaterial({color:0xffefd9})
    }
   }
   const count=Math.ceil(h/7)
   for(let j=0;j<count;j++){
    const q=h*(j/count-.5)
    if(upper)pipe(g,topColor,.087,...Array.from({length:11},(_,k)=>[w*.5*cos(PI*k/10),5.05+2.95*sin(PI*k/10),q]))
    else box(g,wood,0,4.76,q,w,.19,.16)
    if(id===9&&i===2&&q+(l+r)/2>133||id===10&&q+(l+r)/2>130)continue
    if(j%2===0){
     post(g,brass,0,upper?5.97:4.52,q,.034,upper?4.03:.57)
     post(g,col,0,4.085,q,.46,.21)
     post(g,brass,0,4,q,.49,.065)
     const light=post(g,glow,0,3.94,q,.392,.091);light.castShadow=false
    }
   }
   box(g,upper?topColor:wood,w*.5,4.78,0,.24,.36,h)
   box(g,brass,w*.5,4.59,0,.29,.048,h)
   batch(g)
   g.children.forEach(m=>m.castShadow=false)
  }
 }
}
export function boutique(g,a,b,col,id){
 const retail=[1,2,8,10,13,14,15,17,18].includes(id)
 const n=Math.max(1,Math.round(a/3.6)),w=a/n
 box(g,white,0,2.36,0,a,4.72,b)
 box(g,wood,0,.225,0,a,.45,b+.072)
 box(g,col,0,3.84,0,a,.79,b+.127)
 box(g,brass,0,3.38,0,a,.1,b+.16)
 for(const side of [-1,1]){
  const face=b*.5*side
  for(let k=0;k<n;k++){
   const x=w*(k+.5)-a/2
   box(g,brass,x,1.86,face+side*.02,w*.93,2.64,.075)
   box(g,0x437382,x,1.86,face+side*.063,w*.9,2.53,.028)
   for(const f of [-1,0,1]){
    const u=x+w*f*.285
    box(g,0x88b3b9,u,2.04,face+side*.082,w*.264,2.06,.021)
    box(g,0xffebbd,u,2.875,face+side*.097,w*.244,.092,.019)
    box(g,0xffecd6,u,.845,face+side*.082,w*.264,.23,.035)
   }
   if(retail&&w>1.9){
    for(let j=-3;j<=3;j++){
     const u=x+w*j*.136,c=j%2?col:white
     box(g,c,u,3.14,side*(b/2+.31),w*.137,.088,.777).rotation.x=side*.49
     box(g,c,u,2.878,side*(b/2+.63),w*.137,.176,.066)
    }
   }
  }
 }
}
