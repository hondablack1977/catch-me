import {art} from 'hq-profiles'
import {Pattern,steel,gold,wood,knit,iron,nickel,brass,walnut,oak,cream,sin,cos,tau} from './render/shop/tailor'
import {combined,detail} from 'atelier'
const sides=[-1,1]
export function casework(g,type,a,b){
 if(g.userData.joinery)detail(g,type,a,b)
}
export function stock(mesh,id,variant){
 art(()=>{
  const p=new Pattern(),box=(c,...a)=>p.box(c,wood,...a)
  for(const s of sides){
   box(walnut,s*.969,.816,.18,.03,1.535,.051)
   box(brass,s*.969,.816,.207,.012,1.514,.008)
  }
  box(0xf3b764,0,1.543,.14,1.896,.035,.098)
  if([2,3,13,14,15,16].includes(id)){
   const n=id===13||id===3?3:2
   for(let i=0;i<n;i++){
    const y=id===3?.114+i*.502:.19+i*(id===13?.464:id===15||id===16?.63:.68)
    box(walnut,0,y-.027,.245,1.969,.024,.03)
    box(brass,0,y+.019,.26,1.948,.014,.01)
    if(id===3)for(let j=0;j<12;j++){
     const u=(j-5.5)*.154,h=.302+((j*3+i+variant)%5)*.031
     box(cream,u,y+h+.038,0,.107,.009,.264)
     box(brass,u,y+h-.024,.144,.116,.014,.01)
    }
    if(id===2||id===14)for(let j=0;j<5;j++)box(oak,(j-2)*.38,y-.027,.18,.135,.041,.11)
    if(id===15||id===16)for(let j=-1;j<=1;j++)p.torus(id===15?cream:brass,wood,j*.65,y+.059,0,.255,.197,.01)
   }
  }
  if(id===6||id===12)for(const s of sides)for(const q of sides){
   const x=s*.5+q*.277
   for(let j=0;j<6;j++)p.rod(nickel,steel,.007,[x,.39,.204],[x+.127*sin(j*tau/6),.39+.127*cos(j*tau/6),.204])
   p.ball(iron,steel,x,.39,.208,.029)
  }
  if(id===8||id===18)for(let j=-1;j<=1;j++)p.torus(0xffb965,wood,j*.65,.418,0,.201,.198,.018)
  if(id===7)for(let j=-1;j<=1;j++)for(const y of [.412,1.108])p.torus(cream,knit,j*.65,y,0,.233,.205,.012)
  if(id===9||id===10||id===11)for(let j=-1;j<=1;j++){
   const y=id===9?.66+(j===0?.48:0):id===11?1.426:.816
   box(brass,j*.65,y,.19,id===10?.52:.583,.016,.019)
  }
  merchandise(p,id,variant)
  combined(mesh,p)
 })
}
export function rolling(m,kind){
 if(!['cart','tray','case','rc','vanity','books','cushion','outdoor','blooms','tea','steamer'].includes(kind))return
 art(()=>{
  const p=new Pattern()
  for(const s of sides){
   p.rod(nickel,steel,.016,[-.366,.226,s*.34],[.366,.226,s*.34])
   for(const q of sides){
    const x=s*.33,z=q*.27
    p.box(nickel,steel,x+s*.049,.149,z,.013,.129,.062)
    p.ball(iron,steel,x+s*.052,.107,z,.016,.048,.048)
    p.ball(brass,gold,x+s*.063,.107,z,.011,.022,.022)
   }
   if(kind==='cart'){
    for(const y of [.34,.441,.546,.655])p.rod(nickel,steel,.009,[-.36,y,.385*s],[.36,y,.385*s])
    for(let j=-3;j<=3;j++)p.rod(iron,steel,.008,[s*.386,.291,j*.094],[s*.386,.643,j*.094])
   }else if(kind==='case'||kind==='vanity'){
    for(let j=-2;j<=2;j++)p.box(iron,steel,.12*j,.731,s*.306,.014,.213,.014)
    p.box(nickel,steel,s*.368,.537,0,.029,.608,.604)
   }
  }
  runningGear(p,kind)
  combined(m,p)
 })
}
export function coach(m){
 art(()=>{
  const p=new Pattern()
  for(const s of sides){
   p.rod(nickel,steel,.014,[s*.62,.295,-.803],[s*.668,.295,-.67],[s*.668,.295,.651],[s*.612,.295,.781])
   p.rod(iron,steel,.023,[s*.374,.258,-.846],[s*.32,.188,-.861],[s*.235,.171,-.872])
   for(let i=-2;i<=2;i++)p.box(iron,steel,s*.67,.394,i*.084,.012,.101,.026)
   for(const z of [-.63,.63])p.ball(nickel,steel,s*.664,.294,z,.017)
   p.rod(0x52464c,knit,.011,[s*.38,.536,-.541],[s*.38,.748,-.541],[s*.31,.815,-.531],[0,.826,-.534])
  }
  for(let j=-3;j<=3;j++)p.box(nickel,steel,j*.05,.214,-.877,.019,.043,.013)
  combined(m,p)
 })
}
// Stock remains in each original display transform. Keep the original bounds,
// material sharing and occlusion groups when embellishing batched geometry.
function merchandise(p,id,variant){
 const dark=0x18283d,light=0xffcf80,colors=[0xe45834,0xe98796,cream,0xffbb44,0x158b80,0x17465c,0x75bed9]
 const tint=i=>colors[(i+2*variant+id)%7]
 p.box(0x462621,9,0,.81,-.221,1.91,1.411,.045)
 p.box(light,6,0,1.513,.126,1.825,.024,.068)
 for(const s of sides){
  p.box(oak,wood,.921*s,.777,-.182,.053,1.453,.102)
  p.box(cream,6,.916*s,.792,-.122,.014,1.321,.024)
 }
 for(let j=-1;j<=1;j++){
  const x=j*.65
  if(id===10){
   const c=tint(j+1)
   p.box(0x213a4d,steel,x,1,.019,.547,.36,.353,.069)
   p.box(nickel,steel,x,1,.188,.472,.254,.052,.052)
   p.box(dark,knit,x,1,.205,.431,.211,.049,.062)
   p.box(c,knit,x,.611,.067,.421,.423,.181,.056)
   p.box(cream,steel,x,.603,.156,.291,.277,.042,.037)
   for(const s of sides){
    p.ball(0xffad25,6,x+.113*s,1,.222,.048,.062,.027)
    p.ball(brass,gold,x+.263*s,.728,.017,.055,.059,.116)
    p.ball(iron,steel,x+.26*s,.396,.034,.054,.069,.115)
    p.box(0x153248,steel,x+.117*s,.234,.044,.18,.123,.337,.044)
    p.ball(nickel,steel,x+.247*s,.997,.034,.045,.12,.125)
   }
   for(let i=-1;i<=1;i++)p.box(i===1?0xb83925:dark,knit,x,.595+i*.062,.178,.17,.027,.016)
  }else if(id===16){
   for(let l=0;l<2;l++)for(let i=0;i<3;i++)p.torus(0xc3783e,wood,x,.267+.63*l+.106*i,0,.258,.258,.011,22)
  }else if(id===11){
   for(const s of sides)p.box(brass,steel,x+.271*s,1.112,.155,.026,.556,.056)
   p.box(dark,steel,x,.364,.208,.296,.101,.029)
   p.ball(nickel,steel,x,.672,.217,.092,.092,.036)
  }else if(id===4||id===17){
   p.box(brass,steel,-.35,.393,.258,1.191,.038,.028)
   p.box(walnut,wood,.636,.482,.184,.474,.102,.027)
   p.ball(brass,gold,.636,.484,.205,.024)
  }else if(id===6||id===12){
   if(j===0)continue
   const u=.5*j
   const paint=[0xe9412d,0x029785,0x596ace,0xfea418,0xd74493,0x227aba][variant*2+(j===1?1:0)]
   const begin=p.p.length
   for(const side of sides){
    const v=u+side*.277
    for(const [r,y] of [[.163,.162],[.123,.178],[.076,.204]]){
     const start=p.p.length
     p.torus(r>.13?dark:nickel,steel,0,0,0,r,r,.012,22)
     for(let k=start;k<p.p.length;k+=3){
      p.p[k]+=v
      const Y=p.p[k+1]
      p.p[k+1]=.39+p.p[k+2];p.p[k+2]=y-Y
     }
    }
    if(id===6){
     p.rod(paint,steel,.027,[u,.441,.134],[v,.426,.139],[u+side*.178,.798,.13],[u,.441,.134])
     p.rod(paint,steel,.021,[u+.165,.76,.136],[u+.205,1.093,.145],[u+.129,1.089,.174])
     p.ball(brass,gold,u,.446,.148,.05,.047,.026)
    }else{
     p.box(0xbbe3ef,steel,u+.114*side,.754,.154,.194,.153,.018,.026)
     p.ball(0xffc14e,6,u+.374*side,.594,.172,.048,.035,.026)
     p.box(nickel,steel,u,.491,.179,.811,.027,.026)
    }
   }
   if(id===6){
    p.rod(paint,steel,.026,[u-.283,.408,.182],[u-.161,.802,.161],[u+.179,.812,.15],[u+.271,.414,.17])
    p.box(dark,knit,u-.159,.837,.158,.213,.08,.096,.03)
    p.box(paint,6,u,1.437,.181,.801,.04,.038)
    if(variant===1||j===1&&variant===2)for(let i=begin;i<p.p.length;i+=3)p.p[i]=2*u-p.p[i]
   }
   p.box(dark,wood,u,.186,.184,.942,.083,.089)
   p.box(light,6,u,.194,.223,.802,.017,.026)
  }
 }
 if(id===14||id===2)for(let j=0;j<2;j++)for(let k=0;k<5;k++){
  const x=(k-2)*.38,y=.19+j*.68,h=.24+((k+j+variant)%3)*.059,c=tint(k+j)
  if(id===14){
   p.form(c,8,x,y,0,[[.027,.092],[.049,.13],[h-.012,.13],[h+.024,.123],[h+.058,.069]],24)
   for(const dy of [.156,.272])p.torus(brass,gold,x,y+dy,0,.13,.13,.008)
  }else p.box(c,8,x,y+.035+h*.5,0,.259,h,.219,.051)
  p.turned(brass,gold,x,y+h+.143,0,.076,.051)
  p.turned(dark,steel,x,y+h+.107,0,.077,.022)
  p.box(cream,knit,x,y+.212,.125,.163,.106,.015,.022)
  p.ball(c,knit,x,y+.219,.137,.046,.032,.009)
  p.box(brass,gold,x,y+.177,.136,.108,.009,.007)
 }
}
function runningGear(p,kind){
 for(const s of sides){
  const side=s*.33
  for(const q of sides){
   const z=.27*q,from=p.p.length
   p.torus(0x172435,knit,0,0,0,.091,.091,.017,16)
   p.turned(nickel,steel,0,0,0,.069,.056,16)
   for(let i=from;i<p.p.length;i+=3){
    const u=p.p[i];p.p[i]=side+p.p[i+1]+.026*s;p.p[i+1]=.105-u;p.p[i+2]+=z
   }
   p.box(nickel,steel,s*.334,.182,z,.126,.046,.093)
   p.ball(iron,steel,.39*s,.105,z,.013,.036,.036)
  }
  p.box(brass,steel,0,.223,s*.333,.722,.034,.021)
  if(kind==='case'||kind==='vanity'){
   for(let j=-2;j<=2;j++)p.box(0x2d5874,knit,.104*j,.638,.31*s,.048,.397,.018,.014)
   p.box(nickel,steel,s*.386,.536,.011,.023,.719,.061)
  }
 }
 if(kind==='steamer'){
  for(let j=0;j<3;j++){
   const y=.659+.162*j
   p.form(0xe6ad59,wood,0,y,0,[[-.033,.353],[-.026,.364],[.031,.364],[.033,.351]],36)
   for(const h of [-.032,.032])p.torus(0x97511d,wood,0,y+h,0,.355,.355,.009,36)
  }
  for(let j=0;j<32;j++){
   const a=j*tau/32
   p.rod(j%4?0xe3a05a:0x9e6225,wood,.009,[sin(a)*.35,.625,cos(a)*.35],[sin(a)*.35,1.015,cos(a)*.35])
  }
  for(const q of sides)for(let i=0;i<10;i++){
   const a=tau*i/10
   p.rod(0xfce6be,knit,.011,[q*.13+.097*sin(a),1.099,.091*cos(a)],[q*.13+.032*sin(a+.44),1.128,.03*cos(a+.44)])
  }
 }else if(kind==='tea'){
  for(const q of sides)p.torus(brass,gold,-.218,.768,.169*q,.088,.088,.007)
  p.torus(0xd58841,gold,.1,.962,.041,.139,.139,.009)
 }
}
export function counter(g,w,d,jump){
 art(()=>{
  const m=g.children.find(o=>o.material?.vertexColors)
  if(!m)return
  const slot=m.material,p=new Pattern(),y=jump?.569:1.24
  for(const s of sides){
   p.box(brass,gold,s*(w*.5-.046),y-.058,0,.082,.103,d)
   p.box(walnut,wood,0,y-.049,s*(d*.5-.043),w,.067,.099)
   p.box(brass,gold,0,y-.068,s*(d*.5+.003),w,.016,.023)
   if(!jump)for(const q of sides){
    const x=s*(w/2-.12),z=q*d*.32
    p.box(iron,steel,x,.064,z,.218,.124,.216)
    p.box(brass,gold,x,.134,z,.214,.027,.209)
   }
  }
  for(let j=-1;j<=1;j++)p.box(0xf2dab2,wood,0,y+.001,j*d*.294,w-.164,.004,.019)
  combined(m,p);m.material=slot
 })
}
