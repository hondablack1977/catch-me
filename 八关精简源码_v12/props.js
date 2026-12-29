import * as T from 'three'
import {group,box,oval,post,pipe,batch,make} from './forms'
const ivory=0xfff0d6,dark=0x28384b,teal=0x0c8380,pink=0xfb5580,orange=0xf37525,yellow=0xffc22c,red=0xcb2738
const templates=new Map()
export function prop(kind){
 if(templates.has(kind))return templates.get(kind).clone()
 const g=new T.Group()
 if(['cart','tray','rack','case','rc','vanity','books','cushion','outdoor','blooms','tea','steamer'].includes(kind)){
  for(const x of [-.33,.33])for(const z of [-.27,.27])post(g,dark,x,.105,z,.108,.09).rotation.z=1.57
  box(g,0x4c6772,0,.221,0,.76,.084,.67)
 }
 if(kind==='books'||kind==='blooms'||kind==='outdoor'){
  for(const s of [-1,1]){
   box(g,teal,.35*s,.46,0,.067,.47,.73)
   for(let k=0;k<3;k++)box(g,0xbf7543,0,.32+k*.129,.329*s,.72,.106,.058)
  }
  pipe(g,dark,.032,[-.33,.54,-.32],[-.35,.84,-.446],[.33,.84,-.446],[.33,.54,-.32])
  if(kind==='books'){
   for(let i=-2;i<=2;i++){
    const y=.78+(i%2)*.075
    box(g,[pink,red,teal,orange,yellow][i+2],i*.125,y,0,.113,.633,.48)
    box(g,ivory,i*.125,y+.316,0,.084,.02,.45)
    box(g,ivory,i*.125,y+.13,-.244,.083,.021,.014)
   }
  }else if(kind==='blooms'){
   for(let i=0;i<9;i++){
    const x=.212*(i%3-1),z=.202*(Math.floor(i/3)-1),y=.83+Math.sin(i*8)*.146
    post(g,0x5b9935,x,(y+.47)/2,z,.025,y-.47)
    oval(g,0x76ae43,x+.066,y-.189,z,.089,.146,.067).rotation.z=-.6
    oval(g,i%2?pink:yellow,x,y,z,.146,.126)
    oval(g,ivory,x,y+.116,z,.059,.045)
   }
  }else{
   for(const k of [-1,1])post(g,k===-1?orange:teal,k*.14,.731,0,.139,.662).rotation.x=Math.PI/2
   box(g,ivory,0,.79,0,.58,.14,.09)
  }
 }else if(kind==='cushion'){
  post(g,0xb6744d,0,.44,0,.292,.4)
  box(g,teal,0,.59,0,.8,.159,.636,.055)
  box(g,pink,0,.79,0,.713,.278,.573,.095).rotation.y=.243
  box(g,yellow,0,1.004,0,.716,.273,.562,.089).rotation.y=-.233
 }else if(kind==='tea'||kind==='steamer'){
  post(g,0xac7946,0,.38,0,.224,.3)
  post(g,ivory,0,.557,0,.47,.086)
  if(kind==='tea'){
   oval(g,teal,.1,.774,.041,.221,.197,.231)
   post(g,yellow,.1,.945,.041,.139,.065)
   post(g,teal,.311,.847,.041,.06,.233).rotation.z=-.94
   for(const s of [-1,1])post(g,ivory,-.218,.69,s*.169,.09,.17)
  }else{
   post(g,0xbe7935,0,.813,0,.351,.436)
   for(let i=0;i<3;i++)post(g,0xffce72,0,.659+.162*i,0,.36,.066)
   for(const s of [-1,1])oval(g,ivory,s*.13,1.04,0,.145,.091,.133)
  }
 }else if(kind==='cart'){
  for(const s of [-1,1]){
   box(g,teal,s*.352,.44,0,.065,.44,.75)
   box(g,0x73bdba,0,.45,s*.36,.73,.42,.044)
   for(let i=-2;i<=2;i++)box(g,ivory,i*.133,.46,s*.388,.045,.3,.02)
  }
  pipe(g,dark,.032,[-.36,.54,-.34],[-.36,.8,-.48],[0,.8,-.48],[.36,.8,-.48],[.36,.54,-.34])
  box(g,red,0,.8,-.48,.68,.09,.1)
  for(let i=0;i<4;i++)oval(g,[orange,yellow,red,0x80b639][i],(i%2-.5)*.3,.636,i<2?-.18:.14,.173,.15)
 }else if(kind==='rack'){
  pipe(g,dark,.033,[-.44,.16,0],[-.44,1.32,0],[.44,1.32,0],[.44,.16,0])
  for(let i=-2;i<=2;i++)box(g,[pink,ivory,teal,orange,0x9558bd][i+2],i*.19,.87,0,.156,.78,.48,.04).rotation.z=i*.08
 }else if(kind==='case'||kind==='sack'||kind==='vanity'){
  const bag=kind==='sack'
  box(g,bag?0xe5b06f:kind==='vanity'?pink:0x238ebc,0,.53,0,.78,.75,.61,.085)
  pipe(g,dark,.036,[-.17,.87,0],[-.17,1.05,0],[.17,1.05,0],[.17,.87,0])
  box(g,yellow,0,.48,-.31,.49,.14,.03)
 }else if(kind==='rc'){
  box(g,red,0,.33,0,.86,.23,.85,.09)
  box(g,0xb4eafa,0,.52,0,.69,.25,.52,.068)
  box(g,red,0,.645,0,.68,.04,.49)
 }else if(kind==='ball'||kind==='capsule'||kind==='melon'){
  const m=kind==='melon'
  oval(g,m?0x71be3b:kind==='ball'?orange:0xa65bf6,0,.44,0,.44,.44)
  for(const z of [-.26,0,.26])oval(g,m?0x196848:ivory,0,.44,z,z?.38:.453,z?.38:.453,.07)
 }else if(kind==='frost'){
  for(let i=0;i<10;i++){
   const a=i*.6283
   oval(g,ivory,.43*Math.sin(a),.36+.08*Math.sin(3*a),.42*Math.cos(a),.21,.24+(i%3)*.09,.21)
  }
  oval(g,ivory,0,.54,0,.52,.32,.51)
  oval(g,red,0,.89,0,.18,.226,.18)
  for(const s of [-1,1])oval(g,0x7fb044,.094*s,1.08,0,.13,.046,.072)
 }else if(kind==='cake'||kind==='tray'){
  const h=kind==='tray'?.59:.12
  if(h>.2)post(g,yellow,0,.37,0,.19,.5)
  post(g,ivory,0,h,0,.5,.075);post(g,pink,0,h+.14,0,.37,.22)
  for(let i=0;i<8;i++)oval(g,i%2?red:ivory,.3*Math.sin(i*.785),h+.26,.3*Math.cos(i*.785),.084,.107)
 }else if(kind==='dress'||kind==='tent'){
  make(g,new T.CylinderGeometry(.13,.66,.58,16),kind==='dress'?ivory:orange,0,.31,0)
  post(g,pink,0,.43,0,.39,.09)
  for(const s of [-1,1])oval(g,ivory,s*.19,.59,0,.146,.12)
 }else if(kind==='book'){
  for(let i=0;i<4;i++){
   const a=group(g,0,.08+i*.14,0);a.rotation.y=(i%2-.5)*.3
   box(a,i%2?teal:red,0,0,0,.82,.139,.58)
   box(a,ivory,0,0,0,.83,.093,.59)
   batch(a)
  }
 }else if(kind==='pillow'){
  box(g,pink,0,.25,0,.94,.43,.56,.16);oval(g,ivory,0,.28,-.263,.16,.11,.04)
 }else if(kind==='shoe'){
  box(g,0xe93634,0,.21,0,.84,.31,.46,.13);box(g,ivory,0,.071,0,.89,.126,.46,.06)
  box(g,red,.25,.394,0,.34,.24,.42,.04)
  for(let i=-1;i<2;i++)box(g,ivory,i*.105,.32,0,.038,.115,.439)
 }else if(kind==='juice'){
  oval(g,orange,0,.018,0,.86,.023,.78)
  post(g,yellow,-.19,.114,.16,.12,.3).rotation.z=1.5
 }else{
  for(let i=0;i<11;i++)oval(g,i%2?pink:kind==='petal'?yellow:0xb180ea,.46*Math.sin(i*11),.05+.18*(i%3),.23*Math.cos(i*8),.1,.119)
 }
 templates.set(kind,batch(g))
 return g.clone()
}
