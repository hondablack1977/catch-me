import {topRadius,height} from './tabletop.mjs'
import {furnish} from './dining.mjs'
import {distance} from './tracks.mjs'
const {PI,sin,cos,abs,max,min}=Math
const wine=0x982334,vermilion=0xd73926,honey=0xffbc54,brass=0xd59a44,walnut=0x542724,oak=0x944737,
 linen=0xffedc6,china=0xfff9eb,jade=0x176461,leaf=0x64a341,ink=0x272234,skin=0xffbd8b,peach=0xff9792
const coats=[0x498581,0xe47454,0x526689,0xffcb64,0x743653,0x5e8756]
const course=[0xd95424,0x619a38,0xffbe54,0xdb7249,0xffeee0,0xba4734]
const ring=(f,x,y,z,d,c)=>f(4,x,y,z,d,d,.43,c,0,PI/2)
function steam(f,x,y,z,t){
 for(let j=0;j<4;j++){
  const u=(t*.84+j*.27)%1
  f(7,x+.1*sin(u*5+j),y+u*.52,z+.06*cos(j),.05*(1-u),.15*(1-u),.055*(1-u),0xffedd4)
 }
}
// All serving pieces, including the ones knocked loose, use the same dishes.
function dish(f,x,y,z,d,j,detail=true){
 const k=j%6
 f(3,x,y+.055*d,z,d,d*.1,d,china)
 if(!detail){f(2,x,y+.17*d,z,.77*d,.28*d,.66*d,course[k]);return}
 ring(f,x,y+d*.103,z,d*.93,j%2?jade:brass)
 const part=(u,h,v,w,a,b,c,r=0)=>f(2,x+d*u,y+h*d,z+d*v,w*d,a*d,b*d,c,r)
 if(k===0){
  part(0,.25,0,.68,.33,.46,0xb84419)
  for(const s of [-1,1]){
   part(.22,.25,s*.18,.32,.18,.18,0xde681b,-s*.5)
   part(.35,.24,s*.26,.14,.1,.11,linen)
   part(-.23,.16,s*.23,.3,.11,.14,leaf,s*.6)
  }
 }else if(k===3){
  part(-.05,.21,0,.72,.23,.38,0xed8544)
  for(const s of [-1,1])part(.29,.21,s*.075,.26,.11,.145,0xc8482c,-s*.65)
  part(-.28,.31,.05,.058,.056,.05,ink)
  for(let i=-1;i<=1;i++)part(i*.11,.33,0,.04,.035,.24,leaf,.35)
 }else{
  for(let n=0;n<6;n++){
   const a=n*PI/3
   part(.235*cos(a),.185,.235*sin(a),.25,.18,.22,course[k],-a)
   if(k===4)part(.235*cos(a),.275,.235*sin(a),.112,.075,.105,linen)
  }
  part(0,.27,0,.36,.24,.33,k===1?vermilion:course[k])
  part(0,.398,0,.18,.055,.095,leaf,.73)
 }
}
function basket(f,x,y,z,d,t,levels=2){
 for(let j=0;j<levels;j++){
  f(3,x,y+(.135+.263*j)*d,z,d,.259*d,d,0xd78b43)
  f(3,x,y+(.217+.263*j)*d,z,d+.014,.042*d,d+.014,0xf4bd68)
 }
 const top=y+.263*d*levels
 for(let k=0;k<5;k++){
  const a=k*1.257
  f(2,x+.28*d*sin(a),top+.06*d,z+.28*d*cos(a),.28*d,.26*d,.28*d,china)
 }
 steam(f,x,top+.1,z,t)
}
function tea(f,x,y,z,d){
 f(2,x,y+d*.35,z,d,.77*d,d,jade)
 f(3,x,y+.75*d,z,.67*d,.09*d,.67*d,brass)
 f(2,x,y+.86*d,z,.23*d,.2*d,.23*d,brass)
 f(4,x-.46*d,y+.43*d,z,.55*d,.54*d,.6*d,jade)
 f(3,x+.48*d,y+.47*d,z,.21*d,.52*d,.21*d,jade,0,0,-.88)
}
function flowers(f,x,y,z,h){
 f(2,x,y+.25*h,z,.42*h,.56*h,.42*h,jade)
 f(3,x,y+.5*h,z,.22*h,.25*h,.22*h,brass)
 for(let i=0;i<7;i++){
  const a=i*2.4
  f(2,x+.23*h*sin(a),y+h*(.67+.11*sin(i*3)),z+.21*h*cos(a),.31*h,.27*h,.3*h,[vermilion,peach,linen,leaf][i%4])
 }
}
function head(f,x,y,z,a,k,detail,shock=0){
 const hair=k%4===0?0x7d4731:0x34212a,c=k%3?skin:0xd78b60
 f(2,x,y,z,.465,.53,.455,c)
 f(2,x,y+.153+shock*.12,z,.5,.302,.49,hair)
 if(k%2)f(2,x+.17*sin(a),y+.23,z+.17*cos(a),.275,.275,.27,hair)
 if(!detail)return
 for(const s of [-1,1]){
  const u=x+.091*s*cos(a)-.208*sin(a),v=z-.091*s*sin(a)-.208*cos(a)
  f(2,u,y+.004,v,.045,.064+shock*.06,.044,ink)
  f(2,u+.02*s*cos(a),y-.046,v-.02*s*sin(a),.066,.033,.045,0xe88561)
 }
 f(2,x-.214*sin(a),y-.085,z-.214*cos(a),.076,.028+.078*shock,.041,0x862939,a)
}
function guest(f,x,z,a,k,t,detail){
 const color=coats[k%coats.length],sip=.5+.5*sin(t*1.9+k*5)
 f(1,x,.84,z,.494,.64,.37,color,a)
 head(f,x,1.396+.017*sin(t*3+k),z,a+.27*sin(t+k),k,detail)
 for(const s of [-1,1]){
  const bx=x+s*.119*cos(a)-.181*sin(a),bz=z-s*.119*sin(a)-.181*cos(a)
  f(1,bx,.301,bz,.168,.511,.205,ink,a)
  if(detail)f(1,bx-.06*sin(a),.09,bz-.06*cos(a),.186,.138,.302,walnut,a)
 }
 if(!detail)return
 for(const s of [-1,1]){
  const reach=s===1?.27+.13*sip:.3
  const X=x+s*.249*cos(a),Z=z-s*.249*sin(a)
  f(1,X,.94,Z,.155,.44,.19,color,a,.36)
  f(2,X-reach*.46*sin(a),.929+(s>0?.135*sip:0),Z-reach*.46*cos(a),.152,.175,.48,color,a,s>0?.8*sip:.2)
  f(2,X-reach*sin(a),1.01+(s>0?.2*sip:0),Z-reach*cos(a),.145,.15,.144,skin)
  if(s>0)f(3,X-reach*sin(a),1.078+.207*sip,Z-reach*cos(a),.138,.132,.138,china)
 }
}
function chair(f,x,z,a,color,near){
 const u=sin(a),v=cos(a)
 f(1,x,.495,z,.609,.127,.58,color,a)
 f(1,x+u*.27,.874,z+v*.27,.614,.777,.123,walnut,a)
 f(1,x+u*.231,.93,z+v*.231,.512,.541,.123,color,a)
 if(!near){for(const s of [-1,1])f(0,x+s*.224*v,.24,z-s*.224*u,.066,.48,.43,walnut,a);return}
 f(1,x+u*.274,1.27,z+v*.274,.637,.048,.126,brass,a)
 for(const s of [-1,1])for(const j of [-1,1])
  f(0,x+s*.23*v+j*.22*u,.24,z-s*.23*u+j*.22*v,.055,.48,.055,walnut,a)
}
function setPlace(f,a,r,detail){
 const x=r*sin(a),z=r*cos(a)
 f(3,x,.985,z,.285,.045,.285,china)
 if(!detail)return
 f(2,x,1.033,z,.177,.121,.177,china)
 f(3,x-.193*cos(a),1.028,z+.193*sin(a),.106,.134,.106,china)
 for(const dx of [.17,.2])f(0,x+dx*cos(a),.997,z-dx*sin(a),.014,.02,.329,walnut,a)
}
function dinner(f,b,t,lod,route,spill,players,seats){
 const {index:k,i,type}=b,near=lod===2,round=type==='round',pair=type==='pair',booth=type==='booth'
 const d=round?3.01:pair?1.42:1.77
 const cloth=route?jade:round?(k%3?linen:wine):pair?linen:0xffd78c
 f(3,0,.11,0,d*.52,.17,d*.52,walnut)
 f(3,0,.513,0,d*.26,.81,d*.26,oak)
 if(booth){
  f(1,0,.887,0,1.55,.15,1.69,walnut)
  f(0,0,.968,0,.62,.022,1.68,0xe4ae60)
  for(const s of [-1,1]){
   f(1,s*1.12,.298,0,.71,.597,1.87,jade)
   f(1,s*1.46,1.02,0,.2,1.43,1.88,jade)
   f(1,s*1.46,1.754,0,.24,.072,1.93,brass)
   for(let j=-3;j<=3;j++)f(1,s*1.36,1.14,j*.259,.14,1.05,.247,0x277d71)
   for(const j of [-1,1]){
    if((j+s+k)%3!==0)guest(f,s*1.1,j*.397,s*PI/2,k+(j+1)+s+1,t,near)
    if(lod)setPlace(f,s*PI/2+j*.54,.677,near)
   }
  }
  f(0,0,1.12,1,3.07,2.24,.095,walnut)
  f(1,0,1.61,.944,2.75,1.07,.06,0xffca7e)
  for(let j=-6;j<=6;j++)f(0,j*.216,1.6,.89,.041,1.12,.055,oak)
  f(4,0,1.65,.85,.87,.87,.62,brass)
 }else{
  f(3,0,.755,0,d,.397,d,cloth)
  f(3,0,.637,0,d+.036,.061,d+.036,brass)
  f(3,0,.946,0,d+.047,.058,d+.047,china)
  for(const seat of seats){
   const {radius,a,j}=seat
   const x=radius*sin(a),z=radius*cos(a)
   if(!seat.active&&!seat.spent)chair(f,x,z,a,round?wine:pair?jade:oak,near)
   if(lod)setPlace(f,a,d/2-.194,near)
   if(seat.kind==='guest'){
    const c=players.length?Math.cos(b.yaw):1,s=players.length?Math.sin(b.yaw):0
    const age=t-seat.hit
    let duck=age>=0&&age<1.3?sin(PI*Math.sqrt(age/1.3))*.67:0
    for(const p of players){
     const d=Math.hypot(p.x-b.x-c*x-s*z,p.z-b.z+c*z-s*x)
     duck=max(duck,min(1,max(0,(1.5-d)*1.65)))
    }
    const bend=duck?(kind,X,Y,Z,...rest)=>f(kind,X+.14*duck*sin(a),Y*(1-.5*duck),Z+.14*duck*cos(a),...rest):f
    guest(bend,x,z,a,k+j,t,near)
   }
  }
 }
 if(route){
  const w=pair?.63:.86,h=height(b),r=topRadius(b)
  f(3,0,h-.026,0,r*1.96,.052,r*1.96,linen)
  f(0,0,h+.012,0,w,.022,2*r,wine)
  for(const side of [-1,1]){
   f(6,side*(w/2-.05),h+.028,0,.034,.013,r*2,honey)
   f(0,0,h-.274,side*r,w,.56,.04,wine)
   f(6,0,h-.507,side*(r+.024),w,.06,.026,brass)
   for(let j=-2;j<=2;j++)f(3,j*w*.18,h-.604,side*r,.029,.152,.031,honey)
   f(0,0,h-.245,side*(r+.025),.203,.203,.022,brass,0,0,PI/4)
  }
  for(let j=-1;j<=1;j++)f(0,0,h+.03,j*r*.54,.16,.008,.16,brass,PI/4)
 }
 const age=spill?t-spill.time:99
 if(route||age<1.4){
  const h=height(b),count=round?6:2
  for(let j=0;j<count;j++){
   const side=j%2?1:-1,u=min(1,max(0,age/(.73+.07*(j%3))))
   const x=side*((round?.91:pair?.47:.6)+u*.65),z=round?(Math.floor(j/2)-1)*.62:0
   const bounce=age<1.4?sin(u*PI):0
   const scale=age>=1.4?1:u<1?1:min(1,(age-.73-.07*(j%3))*2.6)
   if(scale>.01)dish(f,u<1?x:x-side*.65,h+.02+bounce*(.65+j*.1),z+.31*bounce,(round?.48:pair?.31:.39)*scale,k+j,near)
  }
 }else if(round){
  f(3,0,1,0,2.09,.054,2.09,0x694236)
  f(3,0,1.037,0,2.05,.029,2.05,0xdeaa61)
  for(let j=0;j<7;j++){
   const a=j*PI*2/7+k+t*(i===10?.64:.068)
   dish(f,.708*sin(a),1.056,.708*cos(a),.557,j+k,near)
  }
  if(i===4||i===17)basket(f,0,1.06,0,.65,t+k)
  else flowers(f,0,1.056,0,.98)
 }else{
  dish(f,0,.98,-.179,.52,k,near)
  tea(f,0,.98,.256,.274)
  if(booth||!pair)flowers(f,0,.98,.59,.49)
 }
}
function roast(f,x,h,z){
 f(4,x,h+.18,z,.21,.32,.36,brass)
 f(2,x,h-.25,z,.36,.6,.34,0xb33d13)
 for(const s of [-1,1])f(2,x+s*.116,h-.54,z,.14,.34,.14,0xe76c1c,0,0,s*.31)
}
function pass(f,b,t,lod){
 const {i,index:k}=b
 f(1,0,.53,0,3.16,1.06,1.36,i===16?0x578284:oak)
 f(1,0,1,0,3.32,.12,1.53,linen)
 for(const s of [-1,1])f(0,s*1.45,1.68,.42,.12,3.36,.12,walnut)
 f(0,0,3.1,.42,3.2,.37,.28,wine)
 f(0,0,2.88,.42,3.2,.068,.28,honey)
 for(let j=-1;j<=1;j++){
  const x=.99*j
  if(i===14)basket(f,x,1.06,0,.86,t+x+3,2+(k+j)%4)
  else if(i===16)for(let h=0;h<5+(k+j)%7;h++)f(3,x,1.09+h*.09,0,.73,.071,.73,china)
  else dish(f,x,1.06,0,.78,i===15?0:k+j,lod>0)
  if(i===15)roast(f,x,2.58,.4)
  if(i===13)for(let a=-3;a<=3;a++)f(3,x+a*.093,2.27,.41,.06,1.29+.2*sin(a+k),.06,linen)
  if(i===12)f(2,x,2.64,.39,.49,.43,.49,brass)
 }
}
export function diningHall(batch,t,r,now,eye){
 const p=r.p,x=eye.x-p.x,z=eye.z-p.z,L=x*x+z*z||1
 const view=[]
 for(const b of furnish(t)){
  const u=b.x-p.x,v=b.z-p.z,d=u*u+v*v
  if(d>25*25)continue
  const a=(u*x+v*z)/L
  if(d>(b.rad+.52)**2&&(a>1.64||a>0&&Math.hypot(u-x*min(1,a),v-z*min(1,a))<b.rad+.74))continue
  view.push({b,d})
 }
 view.sort((a,b)=>a.d-b.d)
 for(const {b,d} of view.slice(0,34)){
  const lod=d<8**2?2:d<14**2?1:0
  if(b.type==='pass')pass(batch.local(b),b,now,lod)
  else{
   const route=t.supper?.get(b),table=route?{...b,yaw:route.cut.yaw}:b
   const players=(r.host?.runners||[r]).filter(a=>a.course===t&&a.p.y>.38&&distance(a.p,b)<b.rad+2).map(a=>a.p)
   dinner(batch.local(table),table,now,lod,route,t.crockery?.get(b),players,t.seating.get(b))
  }
 }
}
export function flyingChair(batch,o){
 const f=batch.local({...o,y:o.y},o.yaw+o.angle)
 const v=.49*sin(o.angle),c=cos(v),s=sin(v)
 chair((kind,x,y,z,w,h,d,color,yaw,pitch=0,roll=0)=>f(kind,x,c*y-s*z,s*y+c*z,w,h,d,color,yaw,pitch+v,roll),0,0,0,o.type==='round'?wine:o.type==='pair'?jade:oak,true)
}
function trolley(f,t,full){
 for(const s of [-1,1])for(const k of [-1,1]){
  f(3,s*.409,.127,k*.51,.24,.11,.24,ink,0,0,PI/2)
  f(3,s*.42,.57,k*.536,.052,.78,.052,brass)
 }
 for(const y of [.274,.83]){
  f(1,0,y,0,.99,.096,1.27,walnut)
  f(1,0,y+.035,0,1,.037,1.28,brass)
  if(full){
   dish(f,0,y+.061,-.309,.568,y>.5?0:1)
   if(y>.5)basket(f,-.12,y+.061,.3,.59,t,2)
   else dish(f,0,y+.061,.28,.54,3)
  }
 }
 f(1,0,.979,.536,.94,.063,.067,brass)
 if(full)tea(f,.3,.89,.26,.24)
}
export function banquetSpill(f,a,big=false,k){
 if(a<0||a>1.52)return
 if(k==='gift'){
  if(a>=1.08)return
  const scale=min(1,(1.08-a)*3)
  for(let j=0;j<24;j++){
   const s=j%3-1,angle=j*2.4
   const x=.63*s+a*(1.45*sin(angle)+s*.68),z=a*1.65*cos(angle)
   const y=.36+a*(3.9+1.65*cos(j*7)-5.18*a)
   if(y>0)f(0,x,y,z,.087*scale,.037*scale,(j%4?.26:.47)*scale,j%2?honey:j%4?vermilion:wine,angle+a*8,j+a*9,a*10)
  }
  return
 }
 const h=max(0,a*(5.36-a*4.36)),n=big?15:7
 for(let j=0;j<n;j++){
  const x=sin(j*4)*a*1.85,y=.08+h*(1+.15*cos(j))+max(0,1-a*4),z=a*cos(j*4)*1.73
  if(k==='teapot'&&j===0)tea(f,x,y,z,.46)
  else if(k==='suds'||k==='cream')f(2,x,y,z,.37,.34,.37,china)
  else if(k==='noodle')f(4,x,y,z,.453,.551,.43,linen,a*5,j)
  else if(k==='peach'){f(2,x,y,z,.37,.366,.377,peach);f(2,x+.096,y+.17,z,.21,.058,.109,leaf)}
  else if(j%3===0)f(3,x,y,z,.51,.048,.51,china,j,a<1.24?7*a:0)
  else if(j%3===1)f(2,x,y,z,.27,.22,.34,course[j%6],j,a*7)
  else f(2,x,y,z,.23,.214,.21,china)
 }
 if(big)f(0,0,h+.18,.36,2.41,.035,1.63,wine,a,.3,a)
}
export function serviceItem(batch,o,t){
 const f=batch.local({x:o.x,y:o.base+o.y,z:o.z},o.facing??(o.yaw+o.angle))
 if(o.kind!=='guest'){
  if(o.kind==='stool'){
   f(3,0,.493,0,.78,.115,.78,wine)
   f(3,0,.41,0,.744,.062,.744,brass)
   for(let j=0;j<4;j++)f(0,.26*sin(j*1.57),.2,.26*cos(j*1.57),.08,.44,.08,walnut,j*1.57,-.17)
  }else trolley(f,t,!o.active)
  return
 }
 const a=t-o.hit,h=a<1.4?sin(a*PI/1.4):0,chef=o.i>=12&&o.i<=16
 const step=sin(t*10+o.idx)*abs(o.stride||0)*(1-h),y=abs(step)*.056
 for(const s of [-1,1]){
  f(1,.136*s,.402+y,step*s*.136,.221,.798,.254,ink,0,step*.42*s)
  f(1,.136*s,.106+y,step*s*.28-.061,.23,.167,.388,ink)
  f(1,.32*s,1.094+y,.006,.174,.508,.227,china,0,.28,-s*(.29+.6*h))
  f(2,.38*s,1.02+y+h*.33,-.232,.184,.197,.48,china,0,.5+h*.41)
  f(2,.38*s,1.128+y+h*.51,-.41,.15,.165,.16,skin)
 }
 f(1,0,1.076+y,0,.561,.693,.394,chef?china:wine)
 f(1,0,.756+y,-.201,.467,.421,.039,linen)
 f(0,0,1.034+y,-.206,.56,.054,.048,brass)
 for(let j=0;j<3;j++)f(2,0,1.113+j*.098+y,-.2,.047,.046,.036,honey)
 for(const s of [-1,1])f(2,s*.066,1.37+y,-.2,.155,.118,.072,chef?wine:brass)
 head(f,0,1.647+y,.094*h,.19*sin(t*2),o.idx,true,h)
 if(chef){
  f(3,0,1.97+y+h*.56,0,.48,.24,.48,china)
  for(let j=0;j<5;j++)f(2,.178*sin(j*1.257),2.09+y+h*.56,.178*cos(j*1.257),.311,.31,.32,china)
 }
 f(1,0,1.214+y+h*.94,-.53,1.04,.068,.633,walnut,0,h*2,h*3.14)
 if(h){if(a>.55)f(3,0,1.95+y,.08,.604,.074,.604,china,0,.27*sin(a*11));return}
 if(chef)basket(f,0,1.25+y,-.53,.53,t)
 else {dish(f,-.128,1.25+y,-.53,.556,o.idx);tea(f,.301,1.25+y,-.53,.256)}
}
export function banquetPin(f,q,p,t){
 const w=p.half,k=p.style,i=q.i
 if(p.op==='钻'){
  if(i===16&&k==='curtain'){
   // The foam curtain hangs below the raised service walk.
   for(const side of [-1,1])f(3,side*(w-.082),.77,0,.13,1.54,.13,brass)
   f(1,0,1.47,0,2*w,.13,.13,brass)
   for(let j=-3;j<=3;j++){
    f(1,w*j*.263,1.04,0,w*.284,.77,.153,china)
    for(let n=0;n<3;n++)f(7,w*j*.263+.126*sin(n+t),.79+.18*n,-.06,.21,.21,.17,0xd4eeff)
   }
   return
  }
  for(const s of [-1,1])f(0,s*(w-.082),.45,0,.116,.9,.47,walnut)
  if(k==='under'){
   f(1,0,.824,0,2*w,.215,1.024,oak)
   f(1,0,.954,0,2*w+.052,.06,1.09,linen)
   for(const s of [-1,1])f(1,s*(w-.16),.518,0,.39,.92,1.12,wine)
   for(let j=-1;j<=1;j++){
    if(i===14)basket(f,j,.99,0,.79,t)
    else if(i===12)f(2,j,1.12,0,.48,.39,.48,brass)
    else dish(f,j,.99,0,.73,j+4)
   }
  }else{
   for(const s of [-1,1])f(3,s*(w-.082),1.24,0,.13,2.48,.13,brass)
   f(1,0,2.45,0,2*w,.13,.13,walnut)
   for(let j=-3;j<=3;j++){
    const x=w*j*.263
    if(k==='roast'){roast(f,x,1.61,0);f(3,x,2.126,0,.033,.64,.033,brass)}
    else{
     f(1,x,1.54,0,w*.284,1.76,.153,k==='coats'?coats[(j+3)%coats.length]:i===16?china:j%2?wine:vermilion)
     f(0,x,.76,0,w*.27,.071,.185,brass)
     if(k==='coats')for(const s of [-1,1])f(1,x+s*.218,1.82,-.05,.118,.81,.19,coats[(j+3)%coats.length],0,.12,.17*s)
     else f(4,x,1.74,-.091,.35,.35,.42,linen)
    }
   }
  }
 }else if(k==='wagon')trolley(f,t,true)
 else if(k==='scatter')for(let j=0;j<7;j++)f(3,1.4*sin(j*7),.045,.67*cos(j),.33,.067,.32,i===7?peach:china)
 else if(k==='basket')for(const s of [-1,1])basket(f,s*.39,0,0,.73,t,i===14?3:2)
 else if(k==='cake'){
  for(let j=0;j<3;j++)f(3,0,.14+j*.26,0,1.95-.4*j,.274,1.95-.4*j,j%2?peach:linen)
  for(let j=0;j<9;j++)f(2,.5*sin(j*.698),.813,.5*cos(j*.698),.19,.22,.19,vermilion)
 }else if(k==='turntable'){
  f(3,0,.237,0,w*2,.47,w*2,wine);f(3,0,.489,0,w*2,.05,w*2,brass)
  for(let j=0;j<7;j++)dish(f,sin(j*.898+t),.519,cos(j*.898+t),.71,j)
 }else if(k==='seat')for(const s of [-1,1]){
  f(1,.405*s,.437,0,.74,.16,.61,wine)
  for(const m of [-1,1])f(1,.405*s+m*.28,.21,0,.079,.403,.483,walnut)
 }
 else if(k==='drum'){
  f(3,0,.36,0,1.25,.71,1.25,wine);f(3,0,.7,0,1.29,.08,1.29,linen)
  for(let j=0;j<16;j++)f(2,.62*sin(j*.393),.59,.62*cos(j*.393),.12,.12,.12,honey)
 }else if(k==='noodles')for(let j=0;j<7;j++)ring(f,0,.049+j*.095,0,w*2-j*.095,linen)
 else if(k==='stand'){
  f(3,0,.38,0,.142,.77,.142,brass);f(3,0,.077,0,1.11,.142,1.11,walnut)
  if(i===2){f(1,0,1,0,.72,.468,.31,ink);f(3,0,1,-.21,.36,.24,.36,ink,0,PI/2)}
  else if(i===18)flowers(f,0,.74,0,.92)
  else f(2,0,.78,0,.76,.57,.76,i===16?china:brass)
 }else if(k==='step'){
  for(let j=0;j<2;j++){f(1,0,.106+j*.208,j*.23,2*w,.21,1.14,wine);f(0,0,.19+j*.208,j*.23-.57,2*w,.04,.025,honey)}
 }else for(const j of [-1,0,1]){
  f(1,j*.63,.287,0,.6,.574,.61,j?wine:vermilion)
  f(0,j*.63,.292,0,.12,.6,.624,honey);f(0,j*.63,.367,0,.615,.09,.624,honey)
 }
}
export function banquetFloor(c,t){
 for(let z=480;z<960;z+=.56)for(let x=476+(z*8%4);x<960;x+=4){
  c.fillStyle=['#d99d69','#e2ab75','#e8b37d','#dfaa78'][Math.floor(Math.abs(sin(x*81+z*26))*4)%4]
  c.fillRect(x,z,3.98,.54)
 }
 for(const q of t.zones){
  const tea=[2,5,8].includes(q.i),kitchen=q.i>=12&&q.i<=16
  if(kitchen){
   const [x,y,X,Y]=q.box
   for(let u=x;u<X;u+=1.6)for(let v=y;v<Y;v+=1.6){
    c.fillStyle='#c4c3aa';c.fillRect(u+500,v+500,1.54,1.54)
   }
   continue
  }
  const p=new Path2D()
  for(const lane of q.paths){
   const a=lane.point(0);p.moveTo(a.x,a.z)
   for(const s of lane.seg)p.lineTo(s.x+s.u*s.len,s.z+s.v*s.len)
  }
  for(const [w,col] of [[5.48,'#713627'],[5.33,'#eeb561'],[5.07,tea?'#255756':'#8d2831'],[4.4,'#e6a659'],[4.22,tea?'#32716a':'#ad3734']]){
   c.strokeStyle=col;c.lineWidth=w;c.stroke(p)
  }
  c.strokeStyle='#ffcf832f';c.lineWidth=.09
  for(const lane of q.paths)for(let m=3;m<lane.len-2;m+=4.7){
   const a=lane.point(m)
   c.beginPath()
   for(let j=0;j<8;j++){
    const x=a.x+.56*sin(j*PI/4),y=a.z+.56*cos(j*PI/4)
    c.moveTo(x+.44,y);c.arc(x,y,.44,0,2*PI)
   }
   c.stroke()
  }
 }
}

// Bite at the muzzle, fold around the shoulder, and trail down one flank.
// Leave the centre of the chase camera clear for the steamer landing.
export function tableLinen(f,t,low){
 const rise=low?.62:1
 let last=[0,.45*rise,.46]
 for(let j=1;j<=16;j++){
  const u=j/16,flutter=.09*sin(t*14-8*u)*u
  const point=[Math.min(1,u*3)*(.57+.17*u)+flutter,.44*rise-.23*u+flutter,.46-1.94*u]
  const [dx,dy,dz]=point.map((v,i)=>v-last[i])
  const yaw=Math.atan2(dx,dz),pitch=-Math.atan2(dy,Math.hypot(dx,dz))
  const len=Math.hypot(dx,dy,dz)+.038,w=.094+.61*u
  const [x,y,z]=point.map((v,i)=>(v+last[i])*.5)
  f(0,x,y,z,w,.038,len,j===14?honey:vermilion,yaw,pitch)
  for(const s of [-1,1])f(0,x+s*w*.42*cos(yaw),y+.021,z-s*w*.42*sin(yaw),.016,.011,len,honey,yaw,pitch)
  last=point
 }
 for(const side of [-1,1]){
  const u=Math.min(t,1.42),x=side*(.54+.79*u),y=.23+u*(4.63-3.32*u)
  const z=-.12-.43*u
  f(3,x,y,z,.45,.043,.45,china,0,u*7)
  f(2,x,y+.22,z,.27,.19,.29,side>0?leaf:honey)
 }
}
