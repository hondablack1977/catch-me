import * as T from 'three'
import {group,box,make,batch} from './forms'
import {walkable} from './mall-fixtures.mjs'
const {PI,sin,cos}=Math
const cream=0xffedc9,ivory=0xfffbef,oak=0xc48350,dark=0x513831,blue=0x17465c,teal=0x158b80,
 gold=0xffbb44,red=0xeb4c3e,rose=0xf397ae,green=0x87b744,leaf=0x266f50,sky=0x75bed9
const swatches=[red,rose,cream,gold,teal,blue,sky]
const ball=new T.SphereGeometry(1,8,6),tube=new T.CylinderGeometry(1,1,1,10),bell=new T.CylinderGeometry(.56,1,1,10)
function solid(g,shape,c,x,y,z,w,h=w,d=w){
 const m=make(g,shape,c,x,y,z);m.scale.set(w,h,d);return m
}
const bulb=(g,...a)=>solid(g,ball,...a)
const can=(g,...a)=>solid(g,tube,...a)
const cone=(g,...a)=>solid(g,bell,...a)
const templates=new Map()
// Build each set of stock once. Every copy is a shallow, recessed 3D
// display case. Position and scale are derived from the collision box.
function display(id,variant,accent){
 const key=id*10+variant
 if(templates.has(key))return templates.get(key)
 const g=group(new T.Group())
 const color=i=>swatches[(i+2*variant+id)%7]
 const x=i=>(i-1)*.65
 const b=(...a)=>box(g,...a),dot=(...a)=>bulb(g,...a),jar=(...a)=>can(g,...a)
 const shelf=y=>{b(oak,0,y,.02,1.99,.065,.46);b(cream,0,y,.253,1.97,.044,.008)}
 const plant=(u,y,size)=>{
  cone(g,0xc56941,u,y+size*.24,0,size*.31,size*.48).rotation.z=PI
  for(let k=-2;k<=2;k++)dot(k%2?green:leaf,u+k*.132*size,y+size*.77,0,size*.094,size*(.5-.07*Math.abs(k)),.086).rotation.z=-.36*k
 }
 const lamp=(u,y)=>{
  jar(dark,u,y+.3,0,.029,.6);jar(gold,u,y+.034,0,.165,.055)
  cone(g,0xffda82,u,y+.68,0,.236,.28)
 }
 const loaf=(u,y,c)=>{
  dot(c,u,y,0,.25,.14,.158)
  for(let k=-1;k<=1;k++)dot(cream,u+k*.107,y+.073,.093,.021,.073,.032).rotation.z=-.39
 }
 if(id===1){
  // Flared dresses and stitched collars on a hanging rail.
  b(gold,0,1.43,0,1.97,.035,.035)
  for(let j=0;j<3;j++){
   const u=x(j),c=color(j)
   jar(dark,u,1.35,0,.014,.16)
   b(c,u,1.04,0,.315,.46,.15)
   for(const s of [-1,1])b(c,u+s*.204,1.12,0,.153,.252,.14).rotation.z=s*.49
   cone(g,c,u,.641,0,.268,.48,.14)
   b(cream,u,.9,.006,.34,.061,.168)
   dot(ivory,u,1.27,.084,.083,.07,.029)
  }
 }else if(id===2||id===14){
  for(let j=0;j<2;j++){
   const y=.19+j*.68;shelf(y)
   for(let i=0;i<5;i++){
    const u=(i-2)*.38,h=.24+((i+j+variant)%3)*.059
    if(id===2){
     b(color(i+j),u,y+.04+h/2,0,.245,h,.21)
     b(cream,u,y+.22,.111,.17,.122,.015)
    }else{
     jar(color(i+j),u,y+.04+h/2,0,.126,h)
     jar(ivory,u,y+.22,0,.128,.106)
    }
    jar(gold,u,y+h+.103,0,.071,.132)
   }
  }
 }else if(id===3){
  for(let j=0;j<3;j++){
   const y=.114+j*.502;shelf(y)
   for(let k=0;k<12;k++){
    const u=(k-5.5)*.154,h=.302+((k*3+j+variant)%5)*.031
    b(color(k+3*j),u,y+.036+h/2,0,.139,h,.28)
    b(cream,u,y+.127,.144,.095,.023,.01)
   }
  }
 }else if(id===4||id===17){
  b(accent,-.35,.55,-.087,1.13,.69,.17)
  b(oak,-.35,.24,.035,1.25,.29,.4)
  b(cream,-.35,.434,.063,1.23,.15,.4)
  for(const s of [-1,1])b(s>0?rose:gold,-.35+s*.277,.7,.079,.4,.38,.19).rotation.z=.18*s
  b(oak,.636,.355,0,.52,.51,.36)
  if(variant%2)plant(.636,.615,.64);else lamp(.636,.61)
 }else if(id===5){
  for(const s of [-1,1])b(s<0?gold:0xeba444,-.25+s*.343,.764,0,.104,1.42,.412).rotation.z=s*.519
  b(leaf,-.25,.246,.02,1.34,.094,.408)
  plant(.66,.109,.95)
  jar(cream,-.24,.36,0,.14,.19)
 }else if(id===6||id===12){
  for(let j=0;j<2;j++){
   const u=j?.5:-.5
   shelfCar(u,j)
  }
  function shelfCar(u,j){
   if(id===12){
    b(color(j),u,.55,0,.858,.257,.353)
    b(sky,u,.762,0,.47,.197,.29)
    b(color(j),u,.87,0,.52,.054,.34)
   }else{
    for(const s of [-1,1])b(s>0?red:gold,u+s*.087,.57,0,.043,.47,.106).rotation.z=s*.467
    b(cream,u,.553,0,.579,.035,.067).rotation.z=.28
    b(blue,u-.19,.794,0,.232,.071,.138)
    b(dark,u+.21,.89,0,.03,.58,.086).rotation.z=.24
   }
   for(const s of [-1,1]){
    const w=u+s*.277
    jar(blue,w,.39,.128,.163,.108).rotation.x=PI/2
    jar(id===6?cream:gold,w,.39,.19,.099,.018).rotation.x=PI/2
   }
   b(oak,u,.184,0,.96,.064,.41)
  }
 }else if(id===7||id===10||id===11){
  for(let i=0;i<3;i++){
   const u=x(i)
   if(id===7){
    for(let j=0;j<2;j++){
     const y=.412+j*.696
     b(oak,u,y-.287,0,.647,.07,.46)
     dot(j?color(i):0xee7427,u,y,0,.24,.25,.21)
     b(cream,u,y,.209,.45,.032,.011)
     b(cream,u,y,.21,.031,.452,.012).rotation.z=.36
    }
   }else if(id===10){
    const c=color(i)
    b(c,u,.61,0,.4,.432,.28);b(blue,u,.99,0,.532,.33,.344)
    for(const s of [-1,1]){
     b(gold,u+s*.139,1,.18,.083,.092,.029)
     b(c,u+s*.25,.579,0,.068,.353,.19).rotation.z=s*.2
     b(blue,u+s*.12,.294,0,.163,.207,.294)
    }
    jar(c,u,1.208,0,.053,.156);dot(red,u,1.32,0,.066)
   }else{
    b(color(i),u,.49,0,.596,.76,.375);b(blue,u,.366,.189,.345,.156,.021)
    jar(cream,u,.664,.2,.111,.055).rotation.x=PI/2
    b(0xb5dce5,u,1.16,-.068,.543,.56,.24)
    for(let k=0;k<6;k++)dot(color(k+i),u+(k%3-1)*.144,.978+Math.floor(k/3)*.177,.128,.096)
    b(color(i),u,1.45,0,.591,.124,.39)
   }
  }
 }else if(id===8||id===18){
  for(let j=0;j<3;j++){
   const u=x(j)
   plant(u,.12,.68)
   for(let k=0;k<5;k++){
    const a=2*PI*k/5,v=u+.162*cos(a),y=1+sin(a)*.16
    dot(color(j),v,y,.061,.136,.128,.112)
    dot(gold,v,y,.162,.045)
   }
  }
 }else if(id===9){
  for(let j=0;j<3;j++){
   const u=x(j),h=.54+j%2*.48
   b(color(j),u,.12+h/2,0,.563,h,.36)
   b(cream,u,.12+h/2,0,.09,h,.375)
   b(gold,u,h+.073,0,.604,.109,.387)
   for(const s of [-1,1])dot(red,u+s*.08,h+.192,0,.119,.061,.047).rotation.z=s*.46
  }
 }else if(id===13){
  for(let j=0;j<3;j++){
   const y=.19+j*.464;shelf(y)
   for(let k=0;k<9;k++){
    const u=(k-4)*.209,h=y+.194+.042*(k%2)
    dot([0xe43324,0xa3c843,0xff9e17][(j+variant)%3],u,h,.065,.114,.113)
    dot(leaf,u+.042,h+.106,.061,.062,.029,.04).rotation.z=.52
   }
  }
 }else if(id===15||id===16){
  for(let j=0;j<2;j++){
   const y=.19+j*.63;shelf(y)
   for(let k=0;k<3;k++){
    const u=x(k)
    if(id===16){
     jar(oak,u,y+.21,0,.256,.32)
     for(let t=0;t<3;t++)jar(cream,u,y+.114+.108*t,0,.262,.025)
     dot(cream,u,y+.424,0,.158,.089,.14)
    }else if(!j)loaf(u,y+.192,0xd58d3b)
    else{
     jar(rose,u,y+.164,0,.213,.239);jar(cream,u,y+.29,0,.22,.054)
     for(let k=-1;k<=1;k++)dot(red,u+k*.114,y+.356,0,.056)
    }
   }
  }
 }
 batch(g)
 const mesh=g.children[0]
 templates.set(key,mesh)
 return mesh
}
// Test the public-facing sides only. All fittings are contained within the
// original footprint, leaving the same aisle width and the same jump lines.
export function showcase(g,o,a,b,ht,col){
 g.userData.showcase=true
 const {id,x,z,deck}=o
 const seed=Math.abs(Math.round(3*x+7*z))
 const depth=Math.min(.52,b*.37),core=b-2*depth
 const cap=b>1.6?.44:.04,span=a-2*cap
 const n=Math.max(1,Math.round(span/2.13)),w=span/n
 const rot=g.rotation.y
 const darkWood=id===3||id===15||id===16
 const trim=darkWood?dark:oak
 box(g,trim,0,ht*.5,0,span,ht-.13,core)
 box(g,0x573e32,0,.091,0,a,.18,b)
 box(g,col,0,ht-.064,0,a,.128,b)
 box(g,0xffd585,0,ht-.152,0,a,.053,b+.012)
 for(const s of [-1,1]){
  const out=s*(b/2+.59)
  const edge=s*(b/2-depth*.5)
  for(let i=0;i<n;i++){
   const u=(i-(n-1)/2)*w
   const px=x+u*cos(rot)+out*sin(rot),pz=z-u*sin(rot)+out*cos(rot)
   if(!walkable(px,pz,.19,deck)){
    box(g,trim,u,ht*.5,edge,w,ht-.26,depth)
    continue
   }
   box(g,darkWood?0x9a543c:0xffcf99,u,ht*.5,s*core*.5,w-.04,ht-.28,.045)
   const model=display(id,(seed+i)%3,col).clone()
   model.scale.set((w-.093)/2,(ht-.304)/1.65,depth/.56)
   model.rotation.y=s<0?PI:0
   model.position.set(u,.14,edge);g.add(model)
   box(g,0xfff6ce,u,ht-.213,s*(b/2-.046),w-.09,.047,.065)
   box(g,trim,u-w*.5+.03,ht*.5,edge,.065,ht-.14,depth)
  }
  box(g,trim,span*.5-.03,ht*.5,edge,.064,ht-.14,depth)
  // End caps face the cross-aisles.
  const front=s*(a/2+.008)
  const offset=s*(a/2+.58)
  const open=cap>.1&&walkable(x+offset*cos(rot),z-offset*sin(rot),.18,deck)
  if(open){
   box(g,0xcd9461,s*(span/2),ht*.5,0,.043,ht-.2,b)
   const count=Math.max(1,Math.round(b/2.2))
   for(let j=0;j<count;j++){
    const u=(j+.5)*b/count-b*.5
    const model=display(id,(seed+2+j)%3,col).clone()
    model.scale.set((b/count-.123)/2,(ht-.311)/1.65,cap/.59)
    model.rotation.y=s*PI/2
    model.position.set(s*(a/2-cap/2),.14,u);g.add(model)
   }
   for(let j=0;j<=count;j++)box(g,trim,s*(a/2-cap/2),ht*.5,(j/count-.5)*(b-.085),cap,ht-.22,.087)
   box(g,0xfff3cc,front,ht-.187,0,.055,.048,b)
  }else{
   box(g,trim,s*(a/2-cap/2),ht*.5,0,cap,ht-.19,b)
   box(g,col,front,ht*.53,0,.029,ht*.72,b*.82)
   const size=Math.min(.38,b*.21,ht*.18)
   box(g,cream,front+s*.019,ht*.54,0,.026,size*1.32,size*1.32).rotation.x=PI/4
   box(g,col,front+s*.036,ht*.54,0,.015,size,size).rotation.x=PI/4
   for(const k of [-1,1])box(g,cream,front+s*.019,ht*(.54+k*.265),0,.016,.025,b*.64)
  }
 }
}
