import {occupied} from './staff.mjs'
import {chair,setDesk,deskEnds,reception,lounge} from './styling'
import {props,tableTop,boxes,walls,screens} from './world.mjs'
import {random} from './surfaces'
const {PI,sin,cos}=Math
const ivory=0xfff2d9,pine=0x14655f,brass=0xf0af50,ink=0x243d48,wood=0xc98755
export function furnish(add){
 const rand=random(831)
 // Visual detail is attached to the original collision proxies for cutaway.
 const omit=new Set(props.flatMap(p=>p.source))
 const put=(o,shape,x,y,z,w,h,l,col,rz=0,ry=0,rx=0)=>add(o,shape,x,y,z,w,h,l,col,rz,ry,rx)
 const block=(...a)=>put(a[0],'box',...a.slice(1))
 const round=(...a)=>put(a[0],'round',...a.slice(1))
 const cyl=(...a)=>put(a[0],'tube',...a.slice(1))
 const ball=(...a)=>put(a[0],'oval',...a.slice(1))
 function leaves(o,x,y,z,s){
  const pot=[ivory,0xca6944,0x50817b,0xe2aa58][Math.floor(rand()*4)]
  cyl(o,x,y+.32*s,z,.84*s,.64*s,.84*s,pot)
  cyl(o,x,y+.62*s,z,.9*s,.13*s,.9*s,0xffd296)
  cyl(o,x,y+.69*s,z,.76*s,.03*s,.76*s,0x68402e)
  const variety=Math.floor(rand()*3)
  if(variety===1){
   // A woody stem and branches, with leaves concentrated at their tips.
   cyl(o,x,y+1.13*s,z,.076*s,.91*s,.076*s,0x856047)
   for(let i=0;i<12;i++){
    const a=i*2.4,r=.21+rand()*.254,dx=cos(a)*r,dz=sin(a)*r,h=1.24+.051*i
    cyl(o,x+s*dx*.5,y+s*(h-.128),z+s*dz*.5,.029*s,Math.hypot(r,.26)*s,.029*s,0x77553b,-Math.atan2(r,.26),-a)
    ball(o,x+dx*s,y+h*s,z+dz*s,.586*s,.23*s,.338*s,[0x36795c,0x7fa449,0x528e49,0x95b95b][i%4],.27,-a)
   }
   return
  }
  if(variety===2){
   for(let i=0;i<21;i++){
    const a=i*2.4,r=rand()*.456,h=1.48-1.59*r
    ball(o,x+s*r*cos(a),y+s*(.62+h*.47),z+s*r*sin(a),.173*s,h*s,.113*s,[0x557841,0x628d52,0x99b34c,0x437250][i%4],-.92*r,-a)
   }
   return
  }
  for(let i=0;i<17;i++){
   const angle=i*2.4+sin(x+z),spread=.12+.4*(i%5)/4,height=1.25-spread*1.37+rand()*.29
   const dx=cos(angle)*spread*s,dz=sin(angle)*spread*s
   const a=[0x2d9661,0x71b84d,0x186b55,0x98bd47,0x4eaa6c][i%5]
   ball(o,x+dx,y+(.65+height*.68)*s,z+dz,.36*s,height*s,.12*s,a,-spread*1.5,-angle)
   cyl(o,x+dx*.46,y+(.63+height*.33)*s,z+dz*.46,.024*s,height*.83*s,.023*s,0x3e8953,-spread,-angle)
  }
 }
 for(const q of props){
  const {x,z,w,l,source}=q,o=source[0]
  if(q.type==='plant'){leaves(o,x,0,z,1);continue}
  if(q.type==='chair'){if(!occupied.has(q))chair(add,q);continue}
  if(q.type==='desk'){
   round(o,x,tableTop-.05,z,w,.1,l,0xf5d29a)
   block(o,x,tableTop-.1,z,w-.14,.04,l-.12,wood)
   // Recessed ribs and brass fasteners along the underside.
   for(const side of [-1,1]){
    const v=z+side*(l*.5-.22)
    block(o,x,tableTop-.111,v,w-.29,.02,.102,ink)
    for(let u=x-w/2+.38;u<x+w/2-.18;u+=.81)cyl(o,u,tableTop-.125,v,.038,.008,.038,brass)
   }
   for(let u=x-w/2+.22;u<x+w/2-.15;u+=.48)block(o,u,tableTop-.12,z,.008,.002,l-.26,0x9f6447)
   for(const leg of source.slice(1,5)){
    round(leg,leg.x,.52,leg.z,.128,1.04,.128,ink)
    cyl(leg,leg.x,.057,leg.z,.154,.112,.154,brass)
   }
   setDesk(add,q,leaves);deskEnds(add,q)
   continue
  }
  if(q.type==='bench'){
   if(lounge(add,q,leaves))continue
   const seating=z>=65&&x<35
   const a=seating?[0xc66746,0x267a77,0xd49044,0x3d8780][(Math.floor(x/7)+Number(z===70))%4]:x>100?0x377d77:0xda784f
   const seam=a===0x267a77||a===0x3d8780?0x6db2a0:0xf4b780
   round(o,x,.244,z,w+.017,.022,1.012,seam)
   for(const side of [-1,1])round(o,x+side*(w/2-.126),.645,z,.266,.036,1.045,seam)
   if(seating){
    for(let i=-1;i<=1;i++){
     round(source[1],x+i*(w-.4)/3,.8,z+.5,(w-.48)/3,.59,.095,a)
     cyl(source[1],x+i*(w-.4)/3,.812,z+.553,.045,.026,.045,seam,0,0,PI/2)
    }
   }
   for(const dx of [-1,1])for(const dz of [-1,1])cyl(o,x+dx*(w/2-.2),.091,z+dz*.32,.095,.18,.095,0x754e3b)
   round(o,x,.287,z,w,.32,1,a)
   round(source[1],x,.705,z+.39,w,.78,.26,a)
   for(let j=0;j<3;j++){
    round(o,x+(j-1)*(w-.4)/3,.468,z-.09,(w-.47)/3,.23,.78,a)
    round(source[1],x+(j-1)*(w-.4)/3,.826,z+.267,(w-.47)/3,.57,.232,a)
   }
   for(let dir of [-1,1])round(o,x+dir*(w/2-.137),.61,z,.27,.495,1.035,a)
   continue
  }
  if(q.type==='crate'){
   for(let j=-1;j<=1;j++){
    const a=q.alongZ?0:PI/2,dx=x+.8*j*cos(a),dz=z+.8*j*sin(a)
    const tilt=(rand()-.5)*.071,turn=a+tilt
    const offset=(u,y,v,w,h,l,c)=>block(o,dx+u*cos(turn)+v*sin(turn),y,dz-u*sin(turn)+v*cos(turn),w,h,l,c,0,turn)
    const tape=(rand()-.5)*.164
    round(o,dx,.206,dz,.764,.412,.8,[0xe19a48,0xe79a37,0xd78c3f][j+1],0,turn)
    offset(0,.4,0,.767,.08,.815,0xffc84c)
    offset(tape,.442,0,.111,.008,.817,ivory)
    if(j!==1){
     const side=j<0?-1:1
     offset(.233*side,.445,.11,.164,.011,.217,ivory)
     for(let k=0;k<7;k++)offset(.233*side+(k-3)*.017,.452,.123,k%2?.006:.011,.004,.088,ink)
    }
    for(const d of [-1,1]){
     offset(0,.225,.412*d,.265,.082,.018,0x7c432c)
     offset(tape,.39,.41*d,.111,.09,.015,ivory)
     offset(.258,.133,.411*d,.14,.114,.019,0xffedc5)
    }
   }
   continue
  }
  if(q.type==='reception'){
   round(o,x,.55,z,18,1.1,2,pine)
   round(o,x,1.15,z,18.2,.1,2.1,ivory)
   for(let j=-86;j<=86;j++)block(o,x+j*.1,.573,z+1.006,.032,.903,.04,0x317f75)
   for(const y of [.087,1.057])block(o,x,y,z+1.035,17.5,.055,.083,brass)
   for(const u of [58,62,66,70]){
    round(o,u,1.56,z,.81,.46,.089,ink)
    block(o,u,1.31,z,.1,.2,.09,ink)
    round(o,u,1.22,z,.35,.047,.27,ink)
    cyl(o,u,1.55,z+.05,.085,.018,.085,brass,0,0,PI/2)
   }
   reception(add,q,leaves)
  }
 }
 for(const o of boxes){
  if(omit.has(o)||o.h<.026||o.bottom<0||o.col===0x99cce2)continue
  const {x,z,w,h,l}=o
  const wall=walls.includes(o)
  const color=wall?0xffecd3:o.col===0x269e96?pine:o.col
  block(o,x,o.bottom+h/2,z,w,h,l,color)
  if(wall){
   const flat=w>l,n=Math.max(l,w)
   for(const [y,height,col] of [[.51,.91,0xc99869],[1,.071,0x90593e],[.12,.14,0x76412e],[3.14,.13,wood]]){
    block(o,x,y,z,flat?w:w+.066,height,flat?l+.066:l,col)
   }
   for(let u=-n/2+.5;u<n/2;u+=.67)block(o,x+(flat?u:0),.52,z+(flat?0:u),flat?.029:w+.076,.785,flat?l+.076:.029,0xb27d53)
  }
 }
 for(const o of screens){
  const h=o.w>o.l
  if(o.kind===3)for(let j=0;j<44;j++){
   const u=(rand()-.5)*Math.max(o.w,o.l)*.92,v=(j%2?1:-1)*.46
   ball(o,o.x+(h?u:v),.5+2.48*rand(),o.z+(h?v:u),.42,.665,.216,[0x367657,0x6eac62,0xa2c559,0x3d915f][j%4],rand()*2-1,h?0:PI/2)
  }
 }
}
