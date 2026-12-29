import {occupied,lounges,staff} from './staff.mjs'
import {objects} from './objects'
import {tableTop} from './world.mjs'
const {PI,sin,cos}=Math
const ivory=0xfff2d9,pine=0x14655f,brass=0xf0af50,ink=0x243d48,wood=0xc98755

// All offsets are seeded by position so returning to a room preserves its story.
export function chair(add,q){
 const {x,z,s,spin,source:[o,h]}=q
 const {local,rand,angle,pick,jacket,bag}=objects(add,q)
 const a=x<62?pick([pine,pine,0x235c5d,0x337978]):pick([0xe67251,0xe67251,0xb85940])
 const [b,r,t]=local(o,x,0,z,spin)
 const [bar,back]=local(h,x,0,z,spin)
 r(0,.434,0,.65,.128,.607,a)
 back(0,.73,.265*s,.67,.54,.125,a,0,0,.095*s)
 back(0,.74,.203*s,.564,.4,.065,x<62?0x47aa9a:0xf59774)
 t(0,.22,0,.094,.36,.094,ink)
 t(0,.33,0,.27,.09,.27,0x485962)
 for(let j=0;j<5;j++){
  const u=j*PI*.4
  b(sin(u)*.142,.102,cos(u)*.142,.048,.048,.31,ink,0,u)
  t(sin(u)*.267,.056,cos(u)*.267,.11,.068,.11,0x283236,PI/2,u)
 }
 for(const side of [-1,1]){
  bar(.31*side,.551,.11*s,.04,.18,.044,ink)
  back(.31*side,.66,0,.067,.05,.325,ink)
 }
 if(occupied.has(q))return
 const used=rand()
 if(used<.165)jacket(x+sin(spin)*.27*s,1,.27*s*cos(spin)+z,s,spin,h)
 else if(used<.26)bag(x-sin(spin)*.055*s,.498,z-cos(spin)*.055*s,spin+angle(.16))
 else if(used<.34)r(0,.526,-.016*s,.419,.055,.376,pick([0xe2a55d,0xf5dfbc,0x8bafb6]),0,angle(.15))
}
export function setDesk(add,q,leaves){
 const {x,z,w,l,office,source:[o]}=q
 const {rand,angle,tint,local,books,papers,mug,bottle,laptop,parcel,lamp}=objects(add,q)
 const y=tableTop
 const [box,round,tube,oval]=local(o,x,y,z)
 const sample=z>=64&&x>=98
 // A small group just left the meeting. A few seats have been cleared.
 if(!office){
  if(sample){
   const n=x===98?2:3
   for(let k=0;k<n;k++){
    parcel(x-1.81+k*.73,y,z-.27,.644,.4,.507,angle(.1))
    if(k===0)parcel(x-1.79,y+.403,z-.27,.51,.22,.395,angle(.22))
   }
   // Rolled sample prints on the workbench.
   for(let i=0;i<6;i++){
    tube(.62,.077+Math.floor(i/3)*.151,.244+.16*(i%3),.151,.733,.151,i%2?ivory:0xd2ab7d,0,0,PI/2)
   }
   papers(x+1.66,y,z+.06,-.32,3)
   lamp(x+1.8,y,z-.55,-1)
   return
  }
  if(x>=111&&z<5){
   round(-1.83,.345,0,.63,.687,.53,ink)
   box(-1.83,.32,.274,.496,.413,.021,0x161e24)
   box(-1.83,.582,.286,.36,.081,.025,0x68c1af)
   mug(x-1.83,y+.131,z+.38,ivory)
   for(let j=0;j<6;j++)tube(.9,.015+j*.03,.14,.371,.033,.371,ivory)
   oval(-.12,.077,.09,.663,.167,.603,pine)
   for(let j=0;j<9;j++)oval(-.12+cos(2.4*j)*.155,.174+j*.008,.09+sin(j*2.4)*.153,.18,.179,.17,j%3?brass:0xd65039)
   bottle(x+1.67,y,z-.38)
   return
  }
  for(let u=x-w/2+1;u<x+w/2-.45;u+=2)for(const d of [-1,1]){
   const at=u+angle(.18),v=z+d*(l/2-.332),a=rand()
   if(a<.28)continue
   if(a<.53)laptop(at,y,v,d)
   else if(a<.82)papers(at,y,v,angle(.46),2)
   else books(at,y,v,2+Math.floor(3*rand()))
   if(rand()<.4)bottle(at+d*.421,y,v+angle(.11))
   else mug(at+d*.422,y,v+angle(.11),tint(),angle(1.6))
  }
  if(l>2){
   round(.36,.035,0,.552,.07,.273,ink)
   tube(.36,.075,0,.158,.012,.158,0xa3c3c4)
   for(let i=0;i<4;i++)box(-.49+i*.167,.017,.03+angle(.078),.032,.029,.184,tint(),0,angle(.61))
  }
  return
 }
 for(let u=x-w/2+1;u<x+w/2-.45;u+=2)for(const d of [-1,1]){
  const v=z+d*.664,kind=rand(),turn=angle(.148)+(d>0?0:PI)
  if(staff.some(a=>a.monitorX===u&&a.monitorZ===z&&a.seat.s===d))continue
  const [line,edge,jar]=local(o,u,y,v,turn)
  edge(0,.32,0,.708,.431,.075,ink)
  line(0,.329,.041,.655,.36,.012,kind<.14?0x182c39:kind<.48?0x38677c:0xf1ede0)
  if(kind>.14){
   if(kind<.48){
    for(let k=0;k<6;k++)line(-.116,.453-k*.044,.049,.343-rand()*.13,.013,.005,k%3===0?brass:ivory)
    line(.191,.341,.049,.184,.206,.005,pine)
    line(.19,.345,.054,.13,.135,.005,0x85c6bd)
   }else{
    line(-.23,.33,.05,.112,.358,.004,0x457c8d)
    for(let k=0;k<4;k++)line(-.24,.449-k*.047,.054,.075,.009,.003,ivory)
    for(let k=0;k<5;k++){
     const h=.08+rand()*.166
     line(-.079+k*.079,.196+h/2,.05,.048,h,.006,k%2?0xe78254:0x58ae9f)
    }
   }
  }
  if(rand()<.54)line(.235,.137,.065,.103,.107,.006,rand()<.65?0xffd66f:0xfa9b87,angle(.17))
  if(rand()<.52){
   line(-.189,.337,-.042,.121,.116,.009,rand()<.5?0xffca5e:0x9ad2c7,angle(.158))
   line(-.176,.342,-.05,.059,.012,.004,ink)
  }
  line(0,.086,0,.087,.172,.097,ink)
  edge(0,.018,0,.28,.035,.22,ink)
  line(.016,.022,.147,.39,.03,.116,0x425961,0,angle(.085))
  const side=rand()<.5?1:-1
  const xx=u+.558*side
  if(kind>.77){
   leaves(o,xx,y,v,.215+rand()*.1)
   mug(u-.474*side,y,v,tint(),angle(2))
  }else if(kind>.46){
   books(xx,y,v,2+Math.floor(4*rand()),.93)
   if(rand()<.58)papers(u-.51*side,y,v,0,1)
  }else if(kind>.19){
   jar(.52,.087,0,.153,.174,.153,tint())
   for(let j=0;j<6;j++)line(.515+angle(.046),.21,angle(.035),.018,.246,.018,tint(),angle(.27))
   mug(u-.455*d,y,v,tint(),angle(1.4))
  }else if(rand()<.5)bottle(xx,y,v)
 }
}

export function reception(add,q,leaves){
 const {local,books,papers,mug,parcel,bouquet}=objects(add,q),o=q.source[0]
 const [b,r,t,ball]=local(o,0,1.2,67)
 // A parcel drop, visitor book, call bell and a bunch of fresh flowers.
 parcel(55.57,1.2,67.26,.72,.44,.58,.13)
 parcel(55.61,1.646,67.24,.56,.197,.42,-.08)
 parcel(56.34,1.2,67.47,.51,.34,.53,-.15)
 papers(57.22,1.2,67.56,.33,3)
 mug(58.69,1.2,67.38,0xe56b42,.6)
 t(59.27,.041,.636,.256,.082,.256,ink)
 ball(59.27,.1,.636,.222,.164,.222,brass)
 t(59.27,.187,.636,.047,.057,.047,wood)
 t(59.27,.224,.636,.09,.021,.09,brass)
 bouquet(60.07,1.2,67.314,1.1)
 for(const x of [61.05,70.89]){
  r(x,.135,.531,.526,.276,.065,wood,0,.035,-.17)
  for(const d of [-1,1])b(x+d*.092,.152,.579,.121,.131,.013,d<0?pine:brass,0,.035,-.17)
 }
 books(62.73,1.2,67.47,4,1.25)
 leaves(o,65.12,1.2,67.22,.53)
 papers(66.76,1.2,67.48,-.21,3)
 bouquet(68.31,1.2,67.012,.81)
 mug(69.27,1.2,67.32,0x91cfb4,-.36)
 parcel(71.62,1.2,67.44,.533,.41,.429,-.32)
 leaves(o,72.44,1.2,67.251,.6)
}
export function lounge(add,q,leaves){
 const {x,z,w,source:[o]}=q
 const {local,tint,rand,angle,books,papers,bag,lamp,bouquet,mug,parcel}=objects(add,q)
 const [b,r,t,ball]=local(o,x,0,z)
 // Replace selected runs of identical seating with low, double-sided shelving.
 const shelf=(z===78&&(x===31||x===10))||(z===70&&x===24)||(z===65&&x===17)||
  (w===4&&[16,114].includes(x)&&z!==39)||(x===2&&[22,44,55].includes(z))||(x===126&&z===66)
 if(shelf){
  const wide=w>3,top=.5
  r(0,.252,0,w-.08,.474,.924,0x965932)
  r(0,.471,0,w,.058,.974,0xe7ae71)
  for(const d of [-1,1]){
   const n=wide?5:3,len=(w-.18)/n
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*len
    b(u,.253,.465*d,len-.044,.344,.018,0x50372d)
    if(rand()<.41){
     r(u,.236,.469*d,len-.088,.287,.046,rand()<.5?0xe0b779:pine)
     r(u,.271,.496*d,.149,.056,.019,0x433836)
    }else{
     for(let k=0;k<7;k++){
      const h=.174+.154*rand()
      b(u+(k-3)*.092,.09+h/2,.476*d,.083,h,.029,tint())
     }
    }
   }
  }
  if(x===24||z===52){
   // Countertop coffee machine and half-finished coffees.
   r(-.88,top+.341,.036,.72,.682,.537,0x25434b)
   b(-.88,top+.302,.312,.619,.424,.044,0x152e36)
   b(-.88,top+.578,.325,.416,.071,.041,0x74c6b1)
   r(-.88,top+.08,.401,.65,.05,.219,0x9babad)
   mug(x-.86,top+.105,z+.423,ivory)
   for(let i=0;i<5;i++)t(-.273,top+.111+.039*i,.234,.157,.201,.157,i%2?ivory:0xecc086)
   r(.342,top+.044,.098,.639,.088,.517,wood)
   for(let j=0;j<5;j++)ball(.342+.15*cos(2.4*j),top+.165+j*.009,.098+.113*sin(2.4*j),.183,.174,.184,j%2?0xdb5f33:brass)
   leaves(o,x+1.375,top,z-.041,.603)
  }else if(z===22){
   books(x-.798,top,z,5,1.1)
   books(x-.283,top,z+.07,3,.94)
   leaves(o,x+.695,top,z,.627)
  }else if(z===44||z===55||z===66){
   parcel(x-.608,top,z,.957,.42,.66,.13)
   parcel(x-.559,top+.424,z,.567,.37,.595,-.12)
   bag(x+.41,top,z,.16)
  }else{
   lamp(x-1.53,top,z+.091,1)
   books(x-.787,top,z+.036,4,1.46)
   books(x-.187,top,z+.107,2,1.03)
   papers(x+.36,top,z-.1,.55,3)
   if(x===31)bouquet(x+1.41,top,z,.97)
   else leaves(o,x+1.36,top,z,.671)
  }
  return true
 }
 if(lounges.some(a=>Math.abs(x-a.x)<1&&Math.abs(z-a.z)<.3))return false
 const sofa=z>=65&&x<35
 const end=rand()<.5?1:-1
 const edge=w*.31*end
 const style=rand()
 // Cushions slouch toward an armrest. A forgotten bag or book takes the
 // other end, leaving some seats entirely empty.
 if(sofa||style>.26)r(edge,.813,-.082,.53,.532,.249,tint(),end*.3,angle(.231),-.16)
 if(style<.225||x===17&&z===78)bag(x-edge,.583,z-.125,angle(.37),0xa74431)
 else if(style<.49)books(x-edge,.585,z-.103,2,1.17,.25)
 else if(style>.79)r(-edge,.768,-.113,.467,.493,.248,ivory,-.261,angle(.25),-.11)
 if(sofa&&(z===70||style>.44)){
  // Folded striped throw draped over the back, visible from the aisle.
  const u=-edge*.54+angle(.12),col=tint(),width=.51+.24*rand(),length=.38+.253*rand()
  r(u,1.106,.286,width,.056,.521,col)
  r(u,1.102-length/2,.579,width,length,.052,col)
  for(let i=0;i<3;i++)b(u,1.142-length+i*.043,.608,width,.013,.009,ivory)
  for(let i=0;i<14;i++)b(u+width*(i/14-.467),1.068-length,.586,.02,.091,.017,ivory,angle(.09))
 }
 return false
}

// Keep cables against the outer legs, away from the central running lane.
export function deskEnds(add,q){
 const {l,office,source}=q
 const {rand,local,angle}=objects(add,q)
 for(const side of [-1,1]){
  const leg=source[side<0?1:4]
  const [b,r,t]=local(leg,leg.x,0,leg.z)
  if(office||l>2){
   // A narrow cable trunk and the loop to the power strip.
   r(.079*side,.45,0,.053,.749,.076,0x44555d)
   r(-.206*side,.915,0,.441,.102,.092,0x485558)
   for(let j=0;j<3;j++)b(-(.10+.125*j)*side,.915,.048*side,.067,.07,.029,ivory)
   let a=.078,h=.87
   const depth=.216+.108*rand()
   for(let j=1;j<=10;j++){
    const u=j/10,v=.078+.35*u,y=.87-depth*4*u*(1-u)
    t(-side*(v+a)/2,(h+y)/2,.078*side,.019,Math.hypot(v-a,y-h)+.007,.019,ink,Math.atan2(side*(v-a),y-h))
    a=v;h=y
   }
  }
  if(!office||rand()>.53)continue
  // A canvas tote on the outside of the leg.
  const [line,body,,,ring]=local(leg,leg.x+side*.161,0,leg.z,-side*PI/2)
  const cloth=rand()<.65?0xf1d3a6:0xca825d
  body(0,.476,0,.333,.409,.166,cloth,angle(.094))
  ring(0,.721,0,.207,.346,.142,0x995539)
  line(0,.883,0,.055,.05,.23,ink)
  body(0,.42,-.083,.269,.232,.059,0xc06d45)
  line(0,.449,-.118,.122,.047,.006,ivory)
 }
}
