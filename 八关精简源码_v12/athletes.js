// 05 • The profiles are shared geometry. Joint positions and props are evaluated
// from the simulation clock, including in the other viewport and in a replay.
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {article,model} from './articles'
const {sin,cos,PI,hypot,atan2,abs,min,max}=Math
const ivory=0xfff9ec,navy=0x192039,ink=0x201824,teal=0x00626b,aqua=0x16cccc
const red=0xf24046,plum=0x883f76,blue=0x164696,gold=0xffb224
const types={bottle:0,weight:1,towel:2,hoops:3}
const skins=[0xf2a475,0xcb7345,0xf2af86,0x9a4e32]
const hair=[0x231823,0x2e1a1a,0x773020,0x21171b]
const tops=[red,teal,plum,gold],bottoms=[navy,0x33303d,plum,blue]
const sides=[-1,1]
const mix=(x,y,u)=>x+(y-x)*u
function smooth(t){const u=min(1,max(0,t));return u*u*(3-2*u)}
function envelope(a,r,h,d){return a>=0&&a<d?smooth(a/r)*(1-smooth((a-h)/(d-h))):0}
// Elliptical sections along local Y. The third and fourth values give depth
// and centre offset, e.g. the difference between the shin and the calf.
function form(rows){
 const pos=[],idx=[],n=20
 for(const [y,w,d=w,z=0] of rows){
  const j=pos.length/3
  for(let i=0;i<n;i++){
   const a=i*2*PI/n
   pos.push(.5*w*sin(a),y-.5,z+.5*d*cos(a))
   const l=j+i,k=j+(i+1)%n
   if(j)idx.push(l-n,k-n,l,k-n,k,l)
  }
 }
 const geo=new BufferGeometry()
 geo.setAttribute('position',new Float32BufferAttribute(pos,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}
const face=form([[0,0],[.035,.36,.46,-.14],[.13,.67,.73,-.075],[.32,.93,.96],[.53,1,1],[.78,.96,.99],[.94,.64,.75],[1,0]])
const trunk=form([[0,0],[.08,.91,.96],[.23,.8,.88],[.36,.715,.82],[.49,.76,.88],[.68,.94,1],[.82,1,.87],[.91,.94,.68],[1,.35,.44]])
const midriff=form([[0,.95,.97],[.18,.96,.98],[.38,.92,.91],[.6,.94,.94],[1,1,1]])
const vest=form([[0,.75,.88],[.06,.93,.97],[.4,1,1],[.71,.9,1],[.93,.85,.85],[1,.64,.7]])
const tank=form([[0,.68,.69],[.14,.885,1],[.34,.75,.93],[.65,.97,1.1],[.83,1,1],[.91,.89,.87],[1,.34,.56]])
const bodice=form([[0,.818,.81],[.15,.92,.979],[.28,.99,1.09,-.07],[.49,1.03,1.21,-.097],[.67,1,1.17,-.074],[.86,.94,1.03,-.031],[1,.82,.93,-.021]])
const hip=form([[0,0],[.08,.62,.84,.07],[.26,.95,1.05,.06],[.44,1,1.04,.05],[.66,.94,.96,.02],[.95,.721,.81,-.03],[1,.71,.81,-.03]])
const thigh=form([[0,0],[.05,.88],[.2,1],[.37,1,.99],[.65,.84,.94],[.91,.58,.61],[1,.51,.52]])
const calf=form([[0,.93,.83],[.18,.97],[.33,1,1.18,-.05],[.5,.88,1.03,-.05],[.76,.58,.67],[1,.52,.57]])
const mane=form([[0,0],[.07,.74],[.19,1],[.38,.92],[.62,.81],[.81,.64],[.94,.37],[1,0]])
const arm=form([[0,.78],[.2,1],[.45,.94],[.63,.97,1.13],[.87,.79],[1,.68]])
const fore=form([[0,.86],[.22,1],[.62,.82],[1,.57]])
const shorts=form([[0,.15],[.12,.83],[.27,.979],[.55,1],[.97,.974],[1,.97],[1,0]])

// The axis points from a to b. Using joint centres keeps both ends connected.
function limb(f,kind,a,b,w,d,c){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
 f(kind,a[0]+x/2,a[1]+y/2,a[2]+z/2,w,hypot(x,y,z),d,c,atan2(x,z),atan2(hypot(x,z),y))
}
function stripe(f,a,b,w,c){limb(f,3,a,b,w,w,c)}
function portrait(f,i,t,shock){
 const woman=i%2===0,h=hair[i],skin=skins[i],bob=i===2
 const w=woman?.294:.322
 f(face,0,0,0,w,.374,.34,skin)
 f(2,0,.095,.037,w+.058,.234,.342,h)
 f(2,0,.024,.104,w+.032,.303,.209,h)
 const blink=sin(2.42*t)>.996&&!shock
 for(const s of sides){
  f(2,s*w*.487,-.019,0,.057,.091,.056,skin)
  if(woman)f(2,s*w*.52,-.061,-.004,.023,.035,.023,gold)
  const x=s*.066
  f(2,x,.055+shock*.027,-.155,.087,woman?.014:.022,.019,h,-s*.33,0,s*(-.11-.29*shock))
  const open=blink?.006:.042+shock*.025
  f(2,x,-.001,-.154,.078,open,.026,ivory,-s*.34,0,s*.095)
  f(2,x-.005,.001,-.166,.034,open,.021,ink)
  if(!blink)f(7,x+.001,.009,-.177,.01,.01,.008,ivory)
  f(2,x,.001+open*.41,-.162,.087,.011,.013,ink,-s*.32,0,s*.13)
  if(woman)f(2,s*.107,.015,-.15,.024,.01,.013,ink,-s*.33,0,s*.45)
  if(i===1)f(2,s*.07,-.123,-.112,.125,.029,.052,0x75412d,-s*.36,0,s*.59)
 }
 f(2,0,-.046,-.169,.046,.049,.047,skin)
 f(2,0,-.099,-.157,.1-.033*shock,.032+.053*shock,.024,woman?0xb02e3e:0x601e21,0,0,.09)
 f(2,0,-.093+shock*.017,-.17,.079-.035*shock,.016,.007,ivory,0,0,.095)
 if(!shock)for(const s of sides)f(2,s*.042,-.086,-.156,.035,.014,.011,woman?0xb02e3e:0x601e21,0,0,s*.58)
 if(i===1)f(2,0,-.153,-.119,.119,.052,.068,0x693831)
 if(!i){
  f(2,-.06,.128,-.077,.251,.13,.209,h,0,0,.42)
  f(2,.057,.158,.133,.127,.131,.12,red)
  const sweep=.09*sin(3*t)+.22*shock
  const a=[.05,.171,.136],b=[.16+sweep,.156+.07*shock,.365],d=[.31+sweep,-.345+.16*shock,.569]
  limb(f,2,a,b,.177,.198,h)
  limb(f,mane,[b[0]-.043,b[1]+.091,b[2]-.063],d,.199,.179,h)
  limb(f,mane,[b[0]+.044,b[1]+.028,b[2]-.053],[d[0]+.081,d[1]+.077,d[2]-.122],.112,.126,0x30202b)
  f(2,...b,.179,.18,.17,h)
 }else if(bob){
  for(const s of sides){
   f(2,s*.14,.002,.052,.119,.346,.256,h,0,.17,s*.17)
   f(2,s*.134,-.112,.081,.152,.152,.222,h)
  }
  f(2,-.079,.113,-.091,.25,.135,.18,h,0,0,.54)
  f(2,.084,.117,-.071,.194,.153,.162,h,0,0,-.39)
 }else if(i===1){
  for(let j=-2;j<=2;j++)f(2,j*.055,.164-.011*j*j,-.049,.115,.178,.239,h,0,-.52,-.48)
 }else{
  for(let j=0;j<10;j++)f(2,.127*sin(j*.628),.141+.009*sin(j*4),.015+.122*cos(j*.628),.109,.116,.109,h)
 }
}
function legs(f,i,shift,hop,wobble){
 const woman=i%2===0,yoga=i===2,pants=bottoms[i],bare=yoga?pants:skins[i]
 const shoe=[red,navy,0xc49acb,ivory][i]
 for(const s of sides){
  const kick=s<0?hop:0
  const x=s*(woman?.208:.227)
  const ankle=[x-.11*kick,.107+kick*.29,.048*s+.237*kick]
  const knee=[x*.88-.068*kick,.558+.151*kick+.022*hop,-.046-.19*kick+.035*s]
  const joint=[shift+s*(woman?.11:.12),.966+wobble,.018]
  const width=woman?.225:.242
  limb(f,thigh,joint,knee,width,width*1.12,bare)
  f(2,...knee,.135,.152,.145,bare)
  limb(f,calf,knee,ankle,.148,.156,bare)
  if(!yoga){
   const l=woman?.38:.69
   const hem=joint.map((v,n)=>mix(v,knee[n],l))
   limb(f,shorts,[joint[0],joint[1]+.043,joint[2]],hem,woman?.239:.276,woman?.285:.32,pants)
   if(i===3)stripe(f,[joint[0]+s*.128,joint[1],0],[hem[0]+s*.134,hem[1],hem[2]],.023,gold)
  }
  const foot=model(f,...ankle,1,-.185*s)
  foot(3,0,.037,0,.098,woman?.076:.163,.112,ivory)
  if(!woman)foot(3,0,.098,0,.103,.02,.117,tops[i])
  foot(1,0,-.075,-.055,.157,.064,.316,ivory)
  foot(2,0,-.026,-.053,.153,.111,.312,shoe)
  foot(2,0,.008,.012,.151,.127,.18,shoe)
  for(let k=0;k<3;k++)foot(1,0,.034-.015*k,-.056-k*.032,.089,.016,.016,i===3?blue:ivory)
 }
}
function torso(f,i){
 const woman=i%2===0,skin=skins[i],cloth=tops[i]
 f(hip,0,.981,.012,woman?.46:.464,.318,woman?.339:.334,bottoms[i])
 f(3,0,1.115,0,woman?.355:.426,.057,woman?.299:.349,bottoms[i])
 if(woman){
  f(midriff,0,1.213,0,.34,.238,.271,skin)
  f(2,0,1.499,0,.42,.217,.248,skin)
 }else if(i===1)f(trunk,0,1.352,0,.511,.547,.321,skin)
 f(3,0,1.63,0,woman?.14:.179,.213,.156,skin)
 if(woman){
  f(bodice,0,1.429,.001,.421,.245,.308,cloth)
  f(3,0,1.325,-.01,.402,.047,.33,i===2?0x54244f:0xbe233a)
  f(2,0,1.192,-.122,.017,.029,.009,0xb95a3a)
  for(const s of sides){
   stripe(f,[s*.111,1.48,-.154],[s*.128,1.59,-.051],.043,cloth)
   stripe(f,[s*.128,1.59,-.051],[s*.118,1.594,.064],.043,cloth)
   stripe(f,[s*.118,1.594,.064],[-s*.045,1.515,.142],.034,cloth)
   stripe(f,[-s*.045,1.515,.142],[-s*.129,1.41,.114],.032,cloth)
   if(!i)stripe(f,[s*.131,1.321,-.112],[s*.155,1.345,-.104],.012,ivory)
  }
 }else if(i===1){
  f(vest,0,1.343,.113,.515,.447,.17,teal)
  f(2,0,1.576,.184,.466,.242,.197,teal)
  for(const s of sides){
   f(2,s*.112,1.466,-.125,.274,.176,.134,skin,0,0,s*.08)
   for(let j=0;j<3;j++)f(2,s*.057,1.345-.086*j,-.139+.005*j,.116,.094,.066,skin)
   f(2,s*.213,1.373,.007,.187,.486,.312,teal,0,0,-s*.103)
   f(vest,s*.205,1.334,-.091,.142,.442,.207,teal,0,0,-s*.106)
   stripe(f,[s*.205,1.492,-.098],[s*.145,1.59,.062],.119,teal)
   stripe(f,[s*.145,1.132,-.177],[s*.17,1.526,-.173],.014,aqua)
   stripe(f,[s*.17,1.526,-.174],[s*.134,1.608,0],.047,teal)
   stripe(f,[s*.164,1.546,-.167],[s*.158,1.399,-.197],.009,ivory)
  }
 }else{
  f(tank,0,1.365,0,.535,.542,.36,gold)
  f(3,0,1.135,0,.432,.051,.36,blue)
  for(const s of sides){
   stripe(f,[s*.136,1.603,-.115],[0,1.529,-.207],.021,blue)
   stripe(f,[s*.241,1.507,-.068],[s*.209,1.153,-.059],.032,blue)
   stripe(f,[s*.083,1.431,-.195],[s*.035,1.319,-.184],.043,ivory)
  }
 }
}
function sleeve(f,i,s,elbow,hand){
 const skin=skins[i],w=[.113,.189,.113,.156][i],x=s*(i%2?.269:.209)
 const shoulder=[x,1.527,0]
 f(2,...shoulder,w*1.22,w*1.28,w*1.25,skin)
 limb(f,arm,shoulder,elbow,w,w*1.03,skin)
 if(i===1)limb(f,2,[x,1.509,-.05],[elbow[0],elbow[1]+.04,elbow[2]-.047],.174,.156,skin)
 f(2,...elbow,w*.76,w*.79,w*.81,skin)
 limb(f,fore,elbow,hand,w*.87,w*.84,skin)
 if(i!==2){
  const wrist=elbow.map((v,n)=>mix(v,hand[n],.78))
  const band=elbow.map((v,n)=>mix(v,hand[n],.91))
  limb(f,3,wrist,band,w*.683,w*.703,i===1?navy:ivory)
 }
 f(2,...hand,w*.82,.123,w*.82,skin)
 f(2,hand[0]-.036*s,hand[1]+.026,hand[2]-.034,.051,.069,.052,skin)
}
function bottle(f,p,h,age){
 const end=[p[0]-.019,p[1]+.174,p[2]+.062]
 const base=[p[0]+.009,p[1]-.123,p[2]-.038]
 stripe(f,base,end,.104,aqua)
 stripe(f,base,[p[0],p[1]-.059,p[2]-.017],.108,ivory)
 f(3,...end,.109,.029,.11,navy,0,.31)
 f(3,end[0],end[1]+.025,end[2]+.014,.045,.044,.046,aqua,0,.31)
 if(age>=0&&age<.82)for(let j=0;j<32;j++){
  const u=age*4.6-j*.071
  if(u<0||u>1.19)continue
  const v=min(1,u*1.55),drop=max(0,u-.64)
  f(7,mix(end[0],0,v)+.16*drop*sin(j*5),mix(end[1],h,v)+.084*sin(PI*v)-1.85*drop*drop,mix(end[2],-.188,v)-drop*.27,.019+.018*v,.045,.035,0x58eaff)
 }
}
function dumbbell(f,p,age){
 const off=envelope(age,.17,.96,1.41)
 stripe(f,[p[0]-.219,p[1],p[2]],[p[0]+.219,p[1],p[2]],.047,0xbac8d0)
 for(const s of sides){
  const x=p[0]+s*(.165+.45*off),y=mix(p[1],.115,smooth(age/.413)*off)+.069*off*abs(sin(age*14)),z=p[2]+s*.29*off
  f(3,x,y,z,.241,.084,.241,navy,0,0,PI/2)
  f(3,x+.01*s,y,z,.154,.092,.154,red,0,0,PI/2)
  f(3,x+.011*s,y,z,.069,.098,.069,0xabbcc9,0,0,PI/2)
 }
}
function towel(f,grip,h,a,shock){
 const blind=envelope(a,.205,1.01,1.41)
 const y=mix(grip[1],h,blind),z=mix(grip[2],-.186,blind)
 for(const s of sides){
  const x=mix(grip[0],.165,blind)*s
  const dy=(1-blind)*.048
  limb(f,1,[x,y,z],[0,y-dy,z-.018],.049,.118,ivory)
  limb(f,1,[x,y,z],[x+s*.083*(1+shock),y-.173,z+.041],.094,.049,ivory)
  stripe(f,[x+s*.052*(1+shock),y-.1,z+.012],[x+s*.067*(1+shock),y-.132,z+.019],.079,aqua)
 }
}
function basketball(f,p,h,age){
 // Clear the temple on the way up, then bounce off the crown twice.
 const up=envelope(age,.296,.95,1.46)
 const bounce=age<.296?0:.25*abs(sin((age-.296)*PI/.32))*max(0,1-(age-.296)/.64)
 const y=mix(p[1]-.172,h+.405,up)+1.24*up*(1-up)+bounce
 const b=model(f,mix(p[0],0,up),y,mix(p[2],0,up))
 b(2,0,0,0,.36,.36,.36,0xf47b21)
 for(const yaw of [0,PI/2])b(4,0,0,0,.382,.382,.131,navy,yaw,.32+age*5*up)
 b(4,0,0,0,.382,.382,.131,navy,0,1.89+age*5*up)
}
// Props and arms share the same wrist coordinates. Preserve the handedness
// across cameras, even when the two players approach from opposite sides.
function pose(f,i,k,t,age){
 const shock=envelope(age,.17,.7,1.42),hop=shock*(.45+.55*abs(sin(age*7)))
 const wave=sin(t*2.35),curl=.5+.5*sin(t*3.1)
 const stretch=k==='towel',carry=k==='bottle',lift=k==='weight',ball=k==='hoops'
 const height=1.806
 const shift=(i%2?.012:.043)*wave+.077*shock
 const rise=.008*wave+.045*hop
 legs(f,i,shift,hop,rise)
 const body=model(f,shift,rise,0)
 torso(body,i)
 const turn=(stretch?-1.29:-.15)+.2*sin(t*1.63)
 portrait(model(body,0,height,.019*shock,1,turn*(1-shock)),i,t,shock)
 let grip
 for(const s of sides){
  const right=s>0
  let e=[s*.415,1.271,.032],p=[s*(i%2?.242:.168),1.134,-.109]
  if(stretch){
   e=[s*.336,1.805,.18];p=[s*.306,2.101+.037*wave,.128]
  }else if(right&&lift){
   e=[.42,1.23,-.067]
   const theta=2.29-1.99*curl
   p=[.482,1.23+.329*cos(theta),-.067-.329*sin(theta)]
  }else if(right&&carry){
   e=[.348,1.283,-.11];p=[.318-.26*curl,1.391+.12*curl,-.354+.097*curl]
  }else if(right&&ball){
   e=[.515,1.354,.036];p=[.497,1.207+.049*wave,-.226]
  }else if(k==='fan'){
   e=[s*.363,1.748,-.092];p=[s*(.349+.108*wave),1.981+.05*s*wave,-.257]
  }else if(right){
   e=[.439,1.257,-.038];p=[.457,1.212+.158*wave,-.342]
  }
  let stop=[s*.721,1.685+.12*sin(t*9+s),-.161]
  if(right&&carry)stop=[.298,1.548,-.336]
  if(right&&lift)stop=[.47,1.854,-.207]
  if(stretch)stop=[s*.758,1.542+.08*s,-.06]
  const reach=right&&carry?[.408,1.308,-.066]:right&&lift?[.495,1.609,-.044]:[s*.485,1.521,-.08]
  const elbow=e.map((v,j)=>mix(v,reach[j],shock))
  const hand=p.map((v,j)=>mix(v,stop[j],shock))
  sleeve(body,i,s,elbow,hand)
  if(right)grip=hand
  if(k==='fan')body(1,hand[0]+s*.032,hand[1]+.151,hand[2],.085,.412,.085,right?red:blue,0,0,-s*.18)
 }
 if(carry)bottle(body,grip,height,age)
 else if(lift)dumbbell(body,grip,age)
 else if(stretch)towel(body,grip,height,age,shock)
 else if(ball)basketball(body,grip,height,age)
 else if(k!=='fan'&&!shock)article(model(body,...grip,.78),k,i,t)
}
export const ownProp=role=>types[role]!=null
export function athlete(batch,o,now){
 const {role,idx}=o
 const i=types[role]??(o.i===0?(idx===1?0:1):(idx+o.i)%4)
 const age=Number.isFinite(o.hit)?now-o.hit:-1
 const turn=role==='towel'?(o.k?2.15:1.74)*(1-.91*envelope(age,.24,.97,1.45)):sin(idx*3.82)*.53
 const f=batch.local({x:o.x,y:o.base+o.y,z:o.z},o.yaw+turn)
 pose(model(f,0,0,0,[1,1.057,.982,1.104][i]),i,role,now+idx*1.62,age)
}
// Warm-ups take place behind the blue safety dividers. The menu and the race
// share these same four positions.
export function warmup(batch,t,r,now,block){
 const route=t.zones[0].route
 for(const [m,side,role] of [[9,1,'weight'],[11,-1,'bottle'],[19,1,'towel'],[23,-1,'hoops']]){
  const p=route.point(m,side*5.06)
  if(hypot(p.x-r.p.x,p.z-r.p.z)>23||block(p))continue
  athlete(batch,{...p,base:0,y:0,idx:m,role,yaw:p.yaw+side*.83},now)
 }
}
