import * as T from 'three'
import {solids,props} from './world.mjs'
export function texture(w,h,paint,lit=true){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d')
 paint(ctx,w,h)
 const map=new T.CanvasTexture(c)
 if(lit)map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8;return map
}
export function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function repeat(map,x,z){
 const m=map.clone();m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(x,z);m.needsUpdate=true;return m
}
export function finishFloor(scene){
 const rand=random(771)
 const boards=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#be8557';c.fillRect(0,0,w,h)
  for(let row=0;row<16;row++){
   const y=row*64,offset=(row*173)%512
   for(let j=-1;j<2;j++){
    const x=j*512+offset
    c.fillStyle=['#ebbd87','#f4ca92','#f2c18e','#edbc83','#f7ce99','#efc292'][Math.floor(rand()*6)]
    c.fillRect(x+1,y+1,511,63)
    c.fillStyle='#fff4da83';c.fillRect(x+1,y+1,510,1.3)
    for(let k=0;k<55;k++){
     const start=rand()*385,depth=3+rand()*58
     c.strokeStyle=k%3?'#b16a3516':'#fffee824';c.lineWidth=rand()*1.7
     c.beginPath();c.moveTo(x+start,y+depth);c.quadraticCurveTo(x+start+60,y+depth+rand()*5-2.5,x+start+rand()*118,y+depth);c.stroke()
    }
   }
  }
 })
 const weave=texture(256,256,(c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h)
  for(let i=0;i<18000;i++){
   c.fillStyle='rgba(20,35,33,'+(rand()*.21)+')'
   c.fillRect(Math.floor(rand()*128)*2,Math.floor(rand()*85)*3,1.4,2.3)
  }
  c.strokeStyle='#3524211f';c.strokeRect(0,0,w,h)
 })
 function plane(x,z,w,l,y,color,map,overlay=false){
  const mat=overlay?new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}):new T.MeshLambertMaterial({color,map})
  const m=new T.Mesh(new T.PlaneGeometry(w,l),mat)
  m.position.set(x,y,z);m.rotation.x=-Math.PI/2;m.receiveShadow=!overlay;scene.add(m);return m
 }
 // Wood stops at the exterior wall. Only the left entrance extends outside.
 plane(64,40,128,80,0,0xfff6ed,repeat(boards,25.6,16))
 plane(59,86,10,12,0,0xfff6ed,repeat(boards,2,2.4))
 function carpet(x,z,w,l,color,style='',turn=0){
  const rug=texture(1024,768,(c,W,H)=>{
   if(style==='braid'){
    c.save();c.translate(W/2,H/2);c.scale(1,H/W)
    c.fillStyle='#fff';c.beginPath();c.arc(0,0,505,0,2*Math.PI);c.fill()
    for(let r=2;r<503;r+=5){
     c.lineWidth=2;c.strokeStyle='#91644530';c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke()
    }
    c.lineWidth=17;c.strokeStyle='#bc855d';c.setLineDash([17,11])
    for(let r=433;r<493;r+=24){c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke()}
    c.restore();return
   }
   c.fillStyle='#fff';c.beginPath();c.roundRect(0,0,W,H,32);c.fill()
   if(style==='kilim'){
    c.lineWidth=21;c.strokeStyle='#b66853';c.strokeRect(37,37,W-74,H-74)
    c.strokeStyle='#f3c397';c.lineWidth=8
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
     const u=145+147*i,v=155+154*j
     c.beginPath();c.moveTo(u,v-57);c.lineTo(u+57,v);c.lineTo(u,v+57);c.lineTo(u-57,v);c.closePath();c.stroke()
    }
   }
   if(style==='office'){
    for(let i=0;i<90;i++)for(let j=0;j<66;j++){
     c.fillStyle='rgba(45,33,20,'+(rand()*.058)+')';c.fillRect(i*W/90,j*H/66,W/90,H/66)
    }
   }
   c.strokeStyle='#d9d8cd';c.lineWidth=3;c.setLineDash([7,4]);c.beginPath();c.roundRect(9,9,W-18,H-18,27);c.stroke()
   c.fillStyle='#000';c.globalCompositeOperation='source-atop'
   for(let k=0;k<11;k++){c.globalAlpha=k%2?.04:0;c.fillRect(k*W/11,0,W/11,H)}
  })
  const m=plane(x,z,w,l,.009,color,rug)
  m.rotation.z=turn
  m.material.alphaTest=.45
  m.material.bumpMap=repeat(weave,w/1.8,l/1.8);m.material.bumpScale=.19
 }
 carpet(38,39,46,34,0x78c6b6,'office');carpet(90,39,46,34,0xf3927b,'office')
 carpet(19.5,8,11,7,0x8cbfc4);carpet(79,8,11,7,0xe69876)
 carpet(59,78,6,4,0x42958b);carpet(69,78,6,4,0xf7b642)
 carpet(10.55,77.54,4.41,3.78,0xffd597,'braid')
 carpet(17.25,77.06,5.17,3.72,0x81c1b0,'',.06)
 carpet(24,77.01,5.4,3.26,0xfbe3b7,'kilim',-.048)
 carpet(9.73,69.65,5.06,3.52,0xf3a182,'',-.09)
 carpet(18.23,70.06,4.73,4.53,0xffdfa5,'braid')
 carpet(24.38,69.63,4.79,3.14,0x9fcbbb,'',.045)
 carpet(31.2,69.5,4.72,4.41,0xf8d195,'braid')
 // Static floor contact: project a soft footprint for each piece of ground furniture.
 const ao=texture(2048,1472,(c,w,h)=>{
  c.scale(16,16)
  for(const o of solids){
   if(o.bottom>.1)continue
   for(const [grow,alpha] of [[.44,.05],[.26,.07],[.12,.105],[.045,.18]]){
    c.fillStyle='rgba(83,38,23,'+alpha+')'
    c.beginPath();c.roundRect(o.left-grow,o.top-grow,o.w+grow*2,o.l+grow*2,grow);c.fill()
   }
  }
  // Faint roller arcs in front of well-used chairs, a few dry leaves
  // close to the plants and irregular scuffs on the entrance mat.
  for(const {type,x,z,s} of props){
   if(type==='chair'&&rand()<.56){
    c.strokeStyle='#6b403115';c.lineWidth=.027
    for(let j=0;j<3;j++){
     const a=rand()*6.28
     c.beginPath();c.arc(x+.086*rand(),z+.2*s,.43+rand()*.29,a,a+rand()*2.4);c.stroke()
    }
   }
   if(type==='plant')for(let i=0;i<7;i++){
    const a=rand()*6.28,r=.67+rand()*1.48
    c.fillStyle=i%2?'#bb782db3':'#748742c0'
    c.beginPath();c.ellipse(x+Math.cos(a)*r,z+Math.sin(a)*r,.129,.047,a*.67,0,6.284);c.fill()
   }
  }
  for(let i=0;i<16;i++){
   const x=57+rand()*4,z=76+rand()*4
   c.fillStyle='#275e5936';c.beginPath();c.ellipse(x,z,.078,.153,rand()*.57,0,6.284);c.fill()
  }
  // Afternoon light through the south-facing lounge windows.
  c.save()
  c.fillStyle='#fff7c653'
  for(let x=1;x<35;x+=4.14){
   for(let i=0;i<3;i++){
    const u=x+1.38*i
    c.beginPath();c.moveTo(u,79.82);c.lineTo(u+1.32,79.82)
    c.lineTo(u+4.02,72.73);c.lineTo(u+2.7,72.73);c.fill()
   }
  }
  c.restore()
  // Sunlit bays cut by the vertical window mullions.
  c.fillStyle='#fff1b56b'
  for(let x=0;x<128;x+=4)for(let j=0;j<3;j++){
   const u=x+j*1.25
   c.beginPath();c.moveTo(u,.3);c.lineTo(u+1.17,.3);c.lineTo(u+4.22,6.5);c.lineTo(u+3.05,6.5);c.fill()
  }
 })
 ao.repeat.y=80/92;ao.offset.y=12/92
 plane(64,40,128,80,.014,0xffffff,ao,true)
}
