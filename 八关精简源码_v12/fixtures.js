import {role} from './cast.mjs'
import {article,model} from './articles'
const {PI,sin,cos,abs}=Math
const red=0xd64035,pink=0xf855a0,gold=0xffbb3e,leaf=0x68a643,wood=0x895033,oak=0xb27240,ink=0x19314d,cream=0xfff3d3,cyan=0x36d4db,blue=0x2875cc,grey=0x657483,lilac=0x6844ac
function timber(f,w,y,c=oak){
 for(let k=-2;k<=2;k++)f(1,0,y,k*.195,w,.134,.189,c)
 for(const s of [-1,1])f(0,s*w*.39,y*.5,0,.159,y,.861,wood)
}
function park(f,i,p,t,x){
 const {action:a,op}=p
 if(op==='钻'){
  if(/胎|管|泡泡|筒|洞/.test(a)){
   const hedge=a.includes('洞')
   for(let j=0;j<4;j++)f(4,0,.44,.2*j,2.134,1.44,4.3,hedge?leaf:a.includes('泡泡')?cyan:j%2?red:gold)
   if(hedge)for(let j=0;j<12;j++)f(2,1.31*cos(j*.286),.34+1.017*sin(j*.286),0,.73,.576,.94,j%2?leaf:0x347d45)
  }else{
   timber(f,3.54,.779)
   for(const s of [-1,1])f(3,1.57*s,.946,0,.12,1.91,.12,wood)
   if(i===5)for(let j=-2;j<=2;j++){
    f(1,.623*j,1.32,0,.57,.862,.059,cream,0,0,.13*sin(j+t))
    f(2,.623*j,1.424,-.043,.23,.28,.024,j%2?gold:leaf)
   }
   else if(i===16){f(5,0,2.2,0,3.98,.86,2,red);for(let j=-2;j<=2;j++)article(model(f,j*.55,1.11,0),'cone',j+2,t)}
   else for(let j=-3;j<=3;j++)f(5,j*.44,1.54,0,.38,.62,.053,j%2?cream:gold,0,PI)
  }
 }else if(op==='跳'){
  if(/草|树杈/.test(a)){
   for(let j=-1;j<=1;j++){
    f(3,j*.88,.446,0,.912,.857,.912,i===10?wood:0xd99637,0,PI/2)
    f(4,j*.88,.446,-.435,.638,.638,.51,gold)
    for(const s of [-1,1])f(3,j*.88,.45,s*.24,.944,.063,.944,wood,0,PI/2)
   }
  }else if(i===6||i===9){
   timber(f,2.8,.26)
   for(let j=-4;j<=4;j++)f(7,j*.294,.28+abs(sin(j+4*t))*.397,0,.132,.66,.149,cyan)
  }else if(i===13||i===17)for(let j=-2;j<=2;j++){f(5,j*.615,.386,0,.547,.774,.547,red);f(3,j*.615,.351,0,.33,.13,.33,cream)}
  else{
   timber(f,2.63,.41)
   if(i===4||i===12)for(let j=-2;j<=2;j++)article(model(f,j*.49,.51,0,.64),'gardener',1,t)
   if(i===16||i===7)for(let j=-1;j<=1;j++)f(3,j*.59,.626,0,.55,.37,.55,i===16?cyan:oak)
  }
 }else if(i>=6&&i<=10||i===14){
  f(3,x,.083,0,1.53,.155,1.53,oak)
  f(3,x,.182,0,1.34,.057,1.34,cyan)
  if(x!==0){
   f(4,x,.781,0,1.29,1.29,1.73,wood)
   for(let j=0;j<4;j++)f(0,x,.783,0,.087,1.24,.143,oak,0,0,t+j*.785)
  }else for(let j=-2;j<=2;j++)f(7,.4*j,.22+.27*abs(sin(j+t*3)),0,.13,.23,.131,cyan)
 }else if(i===2){
  for(let j=-3;j<=3;j++)for(let h=-1;h<=1;h++)f(0,x+.33*j,.031+.04*abs(sin(t*3+j)),.327*h,.338,.036,.33,(j+h)%2?red:cream)
  if(a.includes('飞盘'))f(3,x,.141,0,.672,.085,.672,red)
  else article(model(f,x,.12,0),'picnic',1,t)
 }else if(x)article(model(f,x,.535,0,1.61),i===12?'artist':'kite',1,t)
 else for(let j=0;j<9;j++)f(2,1.16*sin(j*2.39),.048,.63*cos(j*2.39),.394,.097,.197,j%2?leaf:gold,j)
}
function sports(f,i,p,t,x){
 const jump=p.op==='跳',low=p.op==='钻'
 if(i===7){
  f(1,0,.085,0,3.36,.17,3.22,ink)
  for(let j=0;j<11;j++)f(0,0,.181,(j*.29+t*3)%3.18-1.59,3,.023,.045,p.op==='刹'?red:cyan)
  for(const s of [-1,1])f(3,s*1.58,.225,0,.21,3.23,.21,grey,0,PI/2)
 }else if(i===10||i===11||i===12||i===15){
  if(i===10){
   f(4,x,.055,0,1.98,1.98,.65,cream,0,PI/2)
   article(model(f,x,.238+abs(sin(t*5))*.744,0,1.34),'hoops',0,t)
  }else if(i===15)for(let j=-1;j<=1;j++)article(model(f,x+.381*j,.229,.239*abs(j)),'bowling',1,t)
  else{
   f(1,x,.06,0,1.56,.12,1.38,i===12?blue:0x1c8d83)
   if(i===11)article(model(f,x,.46,0,1.23,sin(t)),'racket',1,t)
   else{f(3,x,.29,0,.69,.139,.69,red,0,.47);f(2,x,.5+abs(sin(t*5))*.48,0,.229,.229,.229,cream)}
  }
 }else if(low){
  if(i===19)for(let j=-6;j<=6;j++)f(7,j*.259,1.366+.146*sin(t*7+j),0,.11,1.29,.109,cyan)
  else{
   for(const s of [-1,1])f(0,s*1.68,.424,0,.126,.843,.69,grey)
   f(1,0,.82,0,3.53,.3,.897,i===5?ink:blue)
   if(i===5)article(model(f,0,1.223,0,1.83),'weight',0,t)
   else for(let j=-2;j<=2;j++)article(model(f,.646*j,1.046,0,.84),i===17?'fan':'towel',j+2,t)
  }
 }else if(i===5)article(model(f,x,.374,0,2.24),'weight',0,t)
 else if(i===9){
  for(const s of [-1,1])f(1,x+s*1.21,.312,0,.098,.62,.34,blue)
  f(1,x,.601,0,2.57,.163,.11,cream)
  for(let j=-2;j<=2;j++)f(0,x+.495*j,.601,0,.21,.169,.118,red)
 }else if(jump&&i===0){
  for(let j=-1;j<=1;j++){
   f(1,j*.68,.338,0,.646,.245,.517,j?blue:gold);f(1,j*.68,.533,.211,.642,.5,.111,j?blue:gold)
   f(1,j*.68,.133,0,.28,.264,.284,ink)
  }
 }else if(i===8||i===4){
  f(4,x,.04,0,1.79,1.78,.43,cream,0,PI/2)
  for(let j=-1;j<=1;j++)article(model(f,x+j*.35,.353,0,1.35),'bottle',1,t)
 }else{
  const h=jump?.48:.081
  f(1,x,h/2,0,2.31,h,1.32,i===17?gold:i===6||i===16?cyan:blue)
  for(const s of [-1,1])f(1,x+s*.935,h,0,.051,.038,1.29,cream)
  if(i===3||i===18)for(let j=-1;j<=1;j++)article(model(f,x+j*.62,h+.081,0,.92),'towel',0,t)
  if(i===17)for(let j=0;j<3;j++)f(4,x+.34*(j-1),h+.23,0,.49,.49,.39,cream)
  if(i===13||i===14)f(1,x,h+.14,0,1.8,.281,.98,red)
 }
}
function pier(f,q,p,t,x){
 const low=p.op==='钻',up=p.op==='跳'
 if(low){
  timber(f,3.26,.835)
  for(let j=-2;j<=2;j++)article(model(f,j*.59,1.235,0,.91),q.role,j+2,t)
 }else if(q.i===0){
  for(let j=0;j<5;j++)f(2,.46*sin(j*1.257),.152,.46*cos(j*1.257),.544,.313,1.26,orangeTint(j),j*1.257)
 }else if(up){
  for(let j=-1;j<=1;j++){
   f(1,j*.8,.317,0,.776,.629,.81,cyan)
   f(4,j*.8,.334,-.423,.46,.46,.86,cream)
  }
 }else if(q.i===8||q.i===9){
  for(let j=-1;j<=1;j++)for(const s of [-1,1])f(2,x+.25*s,.038,.464*j+s*.13,.19,.055,.346,cyan,-.284*s)
  if(x)article(model(f,x,.47,0,1.46),q.role,1,t)
 }else{
  f(4,x,.126,0,1.651,1.651,2,0xf27327,0,PI/2)
  if(x)article(model(f,x,.353,0,1.72),'diver',0,t)
 }
}
const orangeTint=j=>j%2?0xff8341:0xff944a
function studio(f,i,p,t,x){
 if(p.op==='钻'){
  for(const s of [-1,1])f(3,s*1.644,1.133,0,.104,2.27,.104,grey)
  if(i===0||i===14||i===19){
   f(0,0,1.487,0,3.37,.108,.167,ink)
   for(let m=-2;m<=2;m++){
    if(i===19)article(model(f,m*.62,1.14,0,.89),'director',1,t)
    else if(i===14)article(model(f,m*.69,1.16,0,.78),'sound',1,t)
    else{f(3,m*.64,1.122,0,.54,.526,.54,ink,0,PI/2);f(7,m*.64,1.122,-.267,.393,.393,.049,0xffe490)}
   }
  }else if([2,11,16].includes(i))for(let m=-3;m<=3;m++)f(1,m*.46,1.402,.09*sin(t*3+m),.481,1.43,.125,i===11?red:i===16?oak:blue,0,.06*sin(t*4+m))
  else{
   timber(f,3.44,.809,i===9?0x2abb56:ink)
   for(let m=-1;m<=1;m++)article(model(f,m,1.113,0,1.38),i===13?'makeup':'camera',1,t)
  }
 }else if(i===10){
  for(let j=-1;j<=1;j++){f(0,x+j*.47,.27,0,.435,.54,.467,j?oak:cream);f(5,x+j*.47,.673,0,.681,.411,.641,red,PI/4);f(6,x+j*.47,.265,-.246,.139,.17,.024,gold)}
 }else if(i===1||i===2){
  for(let m=-4;m<=4;m++)f(2,m*.314,.126,0,.57,.427+.258*sin(t*5+m),.839,cyan)
 }else if(i===3||i===4||i===11){
  for(const s of [-1,1]){f(3,x+s*.461,.371,0,.73,.142,.73,wood,0,0,PI/2);f(1,x+s*.421,.621,0,.07,.39,.79,oak)}
  f(0,x,.414,0,.877,.143,.821,oak)
 }else if(i===16||i===8)for(let j=-2;j<=2;j++)f(1,x+j*.521,.218,0,.617,.52,.868,i===16?oak:grey,j,.121)
 else if(i===17){f(1,x,.321,0,1.231,.5,1.566,red);f(1,x,.672,0,1.069,.403,.834,ink);for(const s of [-1,1])for(const m of [-1,1])f(3,x+s*.579,.211,.523*m,.431,.166,.431,ink,0,0,PI/2)}
 else{
  const h=p.op==='跳'?.413:.126
  f(1,x,h*.5,0,1.632,h,1.053,ink)
  for(let m=-3;m<=3;m++)f(0,x+m*.214,h*.49,-.536,.092,h,.018,m%2?cream:gold,0,0,.31)
  article(model(f,x,h+.216,0,1.21),i===13?'makeup':i===15?'hammer':i===12?'sound':i%2?'director':'camera',0,t)
 }
}
function arcade(f,q,p,t,x){
 const i=q.i,k=q.role
 if(p.op==='认')return
 if(p.op==='钻'){
  for(const s of [-1,1]){f(1,1.871*s,1.03,0,.294,2.06,.48,lilac);f(6,1.871*s,1.03,-.249,.119,2.02,.04,pink)}
  f(1,0,1.319,0,3.733,1.28,.388,ink)
  for(let j=-2;j<=2;j++)article(model(f,j*.708,1.238+.079*sin(j+t*4),-.316,.884),k,j+2,t)
  for(const h of [.72,1.897])f(6,0,h,-.211,3.635,.08,.049,cyan)
 }else if(i===7){
  const y=.974+.626*sin(t*3)
  f(3,x,y+1.71,0,.069,3,.069,ironTint)
  for(const s of [-1,1])f(1,x+s*.318,y,0,.13,.845,.127,gold,0,0,s*.57)
  article(model(f,x,.22,0,1.21),'plush',1,t)
 }else if(i===10||i===11||i===9){
  for(let j=0;j<5;j++)f(4,x,.092+j*.093,0,1.043,1.043,.923,j%2?pink:cyan,0,PI/2)
  if(i===9)f(3,x,.586,0,.784,.2,.784,red)
  else f(2,x,.87+.244*sin(t*5),0,.793,.793,.793,0xc5dbed)
 }else if(i===4||i===2){
  for(let j=-1;j<=1;j++){
   f(1,x+j*.87,.111,0,.836,.229,.932,lilac)
   f(6,x+j*.87,.242,0,.689,.061,.787,sin(j+t*5)>.3?gold:pink)
  }
  if(i===2)article(model(f,x,.365,0,1.524),k,1,t)
 }else{
  f(3,x,.114,0,1.41,.223,1.41,lilac)
  f(3,x,.221,0,1.37,.034,1.37,cyan)
  if(i===13)for(let j=-1;j<=1;j++)article(model(f,x+j*.344,.407,0,.883),'bowling',1,t)
  else article(model(f,x,.51+.089*sin(t*4),0,1.51,.431*sin(t*2)),k,i,t)
 }
}
const ironTint=0x9aaccc
export function encounter(f,id,q,p,t){
 const x=p.op==='左'?1.87:p.op==='右'?-1.87:0
 if(id===4)park(f,q.i,p,t,x)
 if(id===5)sports(f,q.i,p,t,x)
 if(id===6)pier(f,q,p,t,x)
 if(id===7)studio(f,q.i,p,t,x)
 if(id===8)arcade(f,q,p,t,x)
}
export function edgeTrim(f,id,i,j,n){
 if(id===4){
  f(2,0,.158,0,.88,.561,2.65,n%3?0x639944:0x509040)
  for(let k=0;k<3;k++){
   f(2,.076,.418+.118*sin(n+k),k*.701-.763,.37,.367,.551,leaf)
   if(n%2)f(2,0,.616,k*.701-.763,.17,.219,.169,k%2?cream:gold)
  }
 }else if(id===5){
  f(1,0,.184,0,.49,.39,2.39,n%2?blue:0x32668e)
  for(const s of [-1,1])f(0,-.251*j,.2,s*.878,.019,.208,.058,cream,0,.52)
 }else if(id===6){
  f(1,0,.157,0,.496,.31,2.48,ink)
  f(6,0,.318,0,.086,.042,2.47,cyan)
  f(3,0,.58,1,.087,.91,.087,grey)
  f(3,0,.926,0,.09,2.55,.09,grey,0,PI/2)
  if(n%4===1)f(4,-j*.16,.72,.35,.78,.78,1.61,0xf5612d,PI/2)
 }else if(id===7){
  for(const s of [-1,1])f(0,s*.174,.092,0,.086,.18,2.49,grey)
  for(let k=-1;k<=1;k++)f(0,0,.06,k*.783,.547,.129,.129,wood)
  if(n%2)f(4,0,.222,0,.516,.512,.87,ink,0,PI/2)
 }else{
  f(1,0,.225,0,.47,.451,2.47,lilac)
  for(let k=-2;k<=2;k++)f(6,0,.47,k*.476,.246,.034,.357,(n+k)%2?pink:cyan)
 }
}
export function gateway(f,id,i){
 for(const s of [-1,1]){
  if(id===3){
   f(3,s*3.91,2.35,0,.384,4.7,.384,0x9d1e20)
   for(const h of [.27,3.35,4.28])f(3,s*3.91,h,0,.49,.16,.49,gold)
   f(2,s*3.34,3.47,0,.68,.79,.682,red);f(3,s*3.34,2.922,0,.096,.422,.096,gold)
  }else if(id===4){
   f(3,s*4.22,2,0,.297,4.16,.29,wood)
   for(let j=0;j<8;j++)f(2,s*(j*.57),4.14+.139*sin(j),0,.931,.567,.877,j%2?leaf:0x3b8947)
  }else if(id===5){
   f(1,s*4.31,2,0,.356,4,.354,blue)
   for(let j=0;j<6;j++)f(5,j*.686*s,3.65,0,.536,.814,.092,j%2?gold:cream,0,PI)
  }else if(id===6){
   f(3,s*4.31,2,0,.232,4,.232,grey)
   f(4,s*3.68,3.51,0,.919,.919,1.58,0xf5612d)
  }else if(id===7){
   for(const k of [-1,1])f(0,s*4.19+k*.206,2,0,.078,4,.08,grey)
   for(let j=0;j<7;j++)f(0,s*4.19,.32+.56*j,0,.054,.704,.059,grey,0,0,j%2?.64:-.64)
   for(let j=0;j<6;j++)f(0,s*j*.675,4.048,-.147,.24,.304,.021,cream,0,0,.585)
  }else{
   for(let j=0;j<8;j++)f(6,s*4.11,j*.51+.25,0,.223,.442,.251,j%2?cyan:pink)
   f(7,s*3.58,3.61,.0,.992,.962,.377,gold)
  }
 }
 f(1,0,4.042,0,8.99,.312,.275,[,,,wood,oak,blue,ink,ink,lilac][id])
}
export function attractionCue(f,id,op,t){
 const x=op==='左'?1.95:op==='右'?-1.95:0
 if(id===3){
  if(op==='跳'||op==='钻'){
   const h=op==='跳'?.57:1.69
   f(3,0,h,0,.054,7.38,.054,wood,0,0,PI/2)
   for(let j=-5;j<=5;j++)f(5,.61*j,h-.229,0,.545,.48,.069,j%2?cream:red,0,PI,.12*sin(t*7+j))
  }else if(x)article(model(f,x,.855,0,2.1),'kite',2,t)
  else for(let j=-3;j<=3;j++)f(1,j*.91,1.86,0,.911,.671,.65,j%2?leaf:0x298441)
 }else if(id===4){
  if(x)f(4,x,1,0,2.59,2.59,1.87,pink)
  else for(let j=-4;j<=4;j++){
   f(1,j*.812,.321,0,.784,.532,.641,j%2?cyan:gold,0,.15*sin(j+t*3))
   f(1,j*.812,.284,-.331,.41,.057,.036,ink,0,0,.36)
  }
 }else if(id===5){
  if(op==='钻')for(let j=-5;j<=5;j++){
   const h=1.542+.121*sin(t*7+j)
   f(3,j*.623,h+.743,0,.394,1.51,.394,j%2?pink:cyan)
   for(let k=0;k<3;k++)f(2,j*.623+.17*cos(j+k),h+k*.248,.166*sin(j+k),.5,.424,.497,cream)
  }else for(const m of x?[x]:[-1.95,1.95]){
   for(let j=0;j<16;j++)f(2,m+1.267*sin(j*.393),1.14+1.24*cos(j*.393),.173*sin(j+t*4),.49,.47,.39,j%3?cream:cyan)
  }
 }else if(id===6){
  if(x){
   f(4,x,1,0,2.41,2.41,2.81,0xff7623)
   for(let j=0;j<4;j++)f(1,x+1.11*sin(j*1.571),1+1.11*cos(j*1.571),0,.377,.279,.33,cream,j*1.571)
  }else for(let j=-7;j<=7;j++){
   const y=op==='压'?2.14:.362
   f(2,j*.446,y+.187*sin(t*5+j),0,.819,.671,.791,cyan)
   f(7,j*.447,y+.23+.181*sin(t*5+j),-.168,.471,.329,.518,cream)
  }
 }else if(id===7){
  if(op==='选')article(model(f,1.94,1,0,2.16),'director',0,t)
  else for(let j=-2;j<=2;j++){
   f(1,j*1.315,1.626,0,1.234,.821,.46,ink)
   f(7,j*1.315,1.66,-.248,.53,.53,.107,j%2?gold:cream)
  }
 }else if(id===8){
  if(x)article(model(f,x,1,0,2.16),'plush',x>0?1:2,t)
  else if(op==='钻')for(let j=-4;j<=4;j++)article(model(f,j*.717,1.408+.084*sin(t+j),0,1.091),'ticket',1,t)
  else for(let j=-4;j<=4;j++)f(1,j*.738,.335,0,.749,.381,1.138,j%2?red:cream)
 }
}
export function landmark(f,id,i,t,n){
 if(id===4&&[0,6,11,15,16,19].includes(i)&&(n%8===1||i===16)){
  const food=i===16
  for(const s of [-1,1]){
   f(3,s*.998,1.4,0,.073,2.8,.073,wood)
   f(3,s*.739,.39,-.45,.764,.148,.764,ink,0,PI/2)
   f(4,s*.739,.39,-.54,.532,.544,.78,cream)
  }
  f(1,0,.835,0,2.26,.773,1.122,food?cyan:red)
  f(1,0,1.248,0,2.4,.142,1.247,cream)
  for(let j=-3;j<=3;j++){
   const c=j%2?cream:food?pink:red
   f(1,j*.371,2.78,0,.371,.176,1.86,c,0,-.144)
   f(2,j*.371,2.572,-.86,.381,.439,.13,c)
   if(food)article(model(f,j*.29,1.47,0,.69),'cone',0,t)
   else if(j%2===0){
    const x=j*.262,h=1.937+.153*sin(t+j)
    f(3,x,1.642,0,.019,.652,.018,cream)
    article(model(f,x,h,0,.739),'balloons',j+3,t)
   }
  }
  return true
 }
 if(id===5&&i!==10){
  if([3,5,7,8,14].includes(i)){
   f(1,0,.804,0,2.26,1.546,.571,ink)
   for(let j=0;j<3;j++)for(let m=-1;m<=1;m++)article(model(f,m*.69,.316+.48*j,-.307,.742),i===5?'weight':i===7||i===8?'bottle':'towel',0,t)
   return true
  }
  if(i===15){for(let j=0;j<3;j++)for(let k=0;k<=j;k++)article(model(f,(k-j/2)*.781,.44,j*.591,1.9),'bowling',0,t);return true}
 }
 if(id===7&&[3,4,8,11,13,14,15,17].includes(i)){
  if(i===17){
   const car=model(f,0,0,0,1.92)
   studio(car,i,{op:'左'},t,0)
  }else if(i===13){
   f(1,0,1.462,0,2.51,2.88,.207,wood)
   f(1,0,1.879,-.117,1.93,1.554,.083,0xbbdcea)
   for(const s of [-1,1])for(let j=0;j<6;j++)f(7,s*1.096,1.169+j*.28,-.213,.172,.173,.152,cream)
   f(1,0,1,-.42,2.48,.134,.94,cream)
   for(let j=-2;j<=2;j++)article(model(f,j*.434,1.139,-.632,.7),'makeup',1,t)
  }else if(i===8){f(2,0,1.83,0,3.2,3.2,3.2,0xe38b50);f(4,0,1.83,0,4.21,4.21,2.31,gold,0,1.33,.35)}
  else if(i===3||i===4||i===11)studio(model(f,0,0,0,2.15),i,{op:'跳'},t,0)
  else{
   timber(f,2.35,.88,ink)
   for(let m=-1;m<=1;m++)article(model(f,m*.68,1.373,0,1.313),i===14?'sound':'hammer',0,t)
  }
  return true
 }
 if(id===8){
  const k=role(id,i)
  f(1,0,.746,0,2.173,1.49,1.533,lilac)
  f(6,0,1.453,0,2.22,.096,1.566,n%2?pink:cyan)
  for(let j=-2;j<=2;j++)f(7,.39*j,.932,-.77,.249,.25,.141,j%2?gold:cyan)
  article(model(f,0,2.24+.159*sin(t*3),0,2.28,.54*sin(t)),k,n,t)
  return true
 }
 return false
}
