// Keep a prop's small parts together as a chair swivels or a book turns.
// Group them with the parent that fades when the camera passes through it.
import {random} from './surfaces'
const {PI,sin,cos}=Math
const cream=0xfff1ce,ink=0x213948,ochre=0xf5b345,pine=0x1d7369,rust=0xcd6141
const shades=[0x488a85,0xf5bf54,0xc95043,0x40607e,0xefe0ba,0x649883,0xbd8061]
export function objects(add,q){
 const o=q.source[0]
 const rand=random((Math.round(q.x*100)*17497^Math.round(q.z*100)*48271)>>>0)
 const pick=xs=>xs[Math.floor(rand()*xs.length)]
 const tint=()=>pick(shades)
 const angle=a=>a*(rand()-.5)*2
 function local(parent,x,y,z,turn=0){
  const c=cos(turn),s=sin(turn)
  const part=shape=>(u,v,d,w,h,l,color,tilt=0,yaw=0,pitch=0)=>
   add(parent,shape,x+u*c+d*s,y+v,z+d*c-u*s,w,h,l,color,tilt,yaw+turn,pitch)
  return ['box','round','tube','oval','ring','shade','lit'].map(part)
 }
 function books(x,y,z,count,scale=1,a=0){
  let top=y
  for(let j=0;j<count;j++){
   const w=(.31+rand()*.105)*scale,l=.285*scale,h=(.037+rand()*.045)*scale
   const [box]=local(o,x+angle(.031),top,z+angle(.026),a+angle(.21))
   const col=tint()
   box(0,h/2,0,w,h,l,col)
   box(.008,h/2,0,w-.009,h*.64,l+.002,cream)
   box(-w/2,h/2,0,.014,h,l,col)
   box(.02,h+.001,0,.16*scale,.003,.072*scale,cream)
   top+=h+.003
  }
  return top
 }
 function papers(x,y,z,a=0,n=2){
  for(let j=0;j<n;j++){
   const [b]=local(o,x+angle(.047),y+.004+j*.006,z+angle(.028),a+angle(.32))
   b(0,0,0,.23,.006,.31,j?0xfff8e9:0xffebbf)
   b(-.028,.0037,-.084,.104,.001,.02,pine)
   for(let k=0;k<4;k++)b(0,.0038,-.032+.026*k,.156-rand()*.04,.001,.006,0x8599a4)
   if(j===n-1)b(.117,.011,.04,.016,.016,.196,pick([rust,ink,ochre]),0,.33)
  }
 }
 function mug(x,y,z,col,a=0){
  const [,,tube,,ring]=local(o,x,y,z,a)
  tube(0,.085,0,.15,.17,.15,col)
  tube(0,.17,0,.134,.004,.134,cream)
  tube(0,.173,0,.121,.003,.121,0x64412d)
  ring(.077,.092,0,.097,.109,.097,col)
  tube(0,.035,0,.152,.013,.152,cream)
 }
 function bottle(x,y,z){
  const [,,tube]=local(o,x,y,z)
  const c=pick([0x7ebac6,0x589d93,0xbddccd])
  tube(0,.116,0,.101,.232,.101,c)
  tube(0,.102,0,.103,.079,.103,cream)
  tube(0,.226,0,.075,.045,.075,c)
  tube(0,.26,0,.059,.035,.059,pick([pine,ink,cream]))
 }
 function bag(x,y,z,a=0,col=tint(),parent=o){
  const [b,r,,,ring]=local(parent,x,y,z,a)
  r(0,.224,0,.439,.448,.21,col)
  r(0,.445,0,.388,.072,.2,col)
  for(const d of [-1,1]){
   ring(0,.485,.045*d,.178,.208,.175,0x79412b)
   r(0,.161,.109*d,.342,.211,.057,col)
   b(0,.239,.142*d,.305,.019,.009,0x753f31)
   b(.094,.221,.151*d,.019,.052,.01,ochre)
   b(-.069,.164,.14*d,.102,.046,.009,cream)
  }
 }
 function lamp(x,y,z,dir=1){
  const [b,,tube,,,shade,light]=local(o,x,y,z)
  tube(0,.024,0,.315,.048,.315,0x324c49)
  tube(0,.355,0,.032,.675,.032,0xb8793d)
  b(dir*.116,.69,0,.266,.029,.027,0xb8793d)
  shade(dir*.223,.637,0,.45,.275,.45,0xffba54)
  light(dir*.223,.5,0,.33,.016,.33,0xffefbd)
 }
 function parcel(x,y,z,w,h,l,a){
  const [b,r]=local(o,x,y,z,a)
  r(0,h/2,0,w,h,l,pick([0xd99555,0xc78954,0xe5b271]))
  b(0,h,0,.109,.008,l,0xf3cd88)
  for(const s of [-1,1]){
   b(0,h-.064,s*l/2,.109,.128,.008,0xf3cd88)
   b(.144,h*.48,s*(l/2+.005),.17,.107,.009,cream)
   for(let i=0;i<6;i++)b(.094+i*.016,h*.49,s*(l/2+.011),i%2?.009:.005,.055,.005,ink)
  }
 }
 function bouquet(x,y,z,s=1){
  const [,,tube,oval]=local(o,x,y,z)
  oval(0,.172*s,0,.352*s,.376*s,.352*s,0x497b81)
  tube(0,.323*s,0,.19*s,.168*s,.19*s,0x497b81)
  tube(0,.408*s,0,.218*s,.039*s,.218*s,0xebb26a)
  for(let j=0;j<17;j++){
   const a=j*2.4,r=.12+.24*rand(),h=.65+.33*rand(),dx=r*cos(a),dz=-r*sin(a)
   tube(dx*s*.5,(h+.31)*.5*s,dz*s*.5,.014*s,Math.hypot(h-.31,r)*s,.014*s,0x3d7048,-Math.atan2(r,h-.31),a)
   oval(dx*s*.7,(h-.13)*s,dz*s*.7,.095*s,.264*s,.054*s,0x658d43,-.87,a)
   const col=pick([0xffda64,0xed5e3e,0xfe9375,0xfff2d1])
   for(let k=0;k<5;k++){
    const b=k*PI*.4
    oval((dx+.066*cos(b))*s,(h+.055*sin(b))*s,dz*s,.106*s,.094*s,.085*s,col)
   }
   oval(dx*s,h*s,(dz+.043)*s,.078*s,.078*s,.07*s,0xe39434)
  }
 }
 function laptop(x,y,z,d){
  const [b,r]=local(o,x,y,z,(d<0?PI:0)+angle(.26))
  r(0,.015,0,.445,.03,.286,0x869da5)
  b(0,.032,-.02,.395,.007,.144,ink)
  r(0,.158,-.155,.446,.286,.026,0x627e86,0,0,-.19)
  b(0,.158,-.14,.417,.255,.008,0x243849,0,0,-.19)
  b(0,.158,-.173,.059,.046,.01,cream,0,0,-.19)
  for(let k=0;k<4;k++)b(-.049,.22-.029*k,-.133+.0056*k,.229-rand()*.105,.009,.006,k%2?0xa5c8ed:cream)
 }
 function jacket(x,y,z,d,a,parent){
  const [,r,,oval]=local(parent,x,y,z,a+(d>0?0:PI))
  const col=pick([0x31537e,0xf2b441,0xc65946,0x536773,0xc3a687])
  r(0,-.223,.085,.51,.494,.083,col)
  r(0,-.048,-.012,.51,.148,.24,col)
  oval(0,-.016,.111,.264,.184,.123,col)
  for(const s of [-1,1]){
   r(s*.243,-.263,.136,.133,.592,.101,col,s*.117)
   r(s*.274,-.516,.138,.132,.041,.109,cream,s*.117)
   r(s*.086,-.282,.132,.008,.311,.008,0x75534b)
  }
 }
 return {rand,angle,tint,pick,local,books,papers,mug,bottle,bag,lamp,parcel,bouquet,laptop,jacket}
}
