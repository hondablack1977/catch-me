import {studioBoards} from './boards'
import {screens,props} from './world.mjs'
import {texture,random} from './surfaces'
const TAU=Math.PI*2
export function decorate(add,panel){
 const rand=random(62)
 const chalk=texture(1024,624,(g,w,h)=>{
  g.fillStyle='#1d534e';g.fillRect(0,0,w,h)
  for(let i=0;i<77000;i++){g.fillStyle=rand()<.5?'#acd6bf10':'#0827270f';g.fillRect(rand()*w,rand()*h,2,3)}
  g.strokeStyle='#ffe7a0';g.fillStyle='#fff6cb';g.lineWidth=6;g.lineCap='round'
  g.font='italic 700 45px system-ui';g.fillText('STUDIO   /   06',63,88)
  g.strokeStyle='#daede2';g.beginPath();g.moveTo(62,115);g.lineTo(968,115);g.stroke()
  g.font='bold 26px system-ui';g.fillText('MON        TUE        WED        THU        FRI',64,555)
  for(let i=0;i<5;i++){
   const x=99+i*94,y=177+rand()*180
   g.fillStyle=['#95ceb9','#ffc86e','#fec0a4','#8ac5db','#ffedb5'][i]
   g.beginPath();g.roundRect(x-25,y,55,489-y,8);g.fill()
   g.strokeStyle='#ffffffaa';g.lineWidth=2;g.stroke()
  }
  let a=-Math.PI/2
  for(const [slice,col] of [[.43,'#e6a657'],[.18,'#e77663'],[.39,'#90cec1']]){
   g.strokeStyle=col;g.lineWidth=54;g.beginPath();g.arc(753,321,121,a,a+slice*TAU-.046);g.stroke();a+=slice*TAU
  }
  g.fillStyle='#ffffdc';g.font='bold 41px system-ui';g.fillText('76%',708,334)
  g.font='bold 26px system-ui';g.fillText('QUARTERLY REPORT',624,536)
 })
 const {ideas,pin,tags}=studioBoards()
 const boards=[chalk,...ideas]
 const labels=['STUDIO  02','DESIGN  03','BOOKS   08','ARCHIVE  16','PAW   21'].map(name=>texture(384,96,g=>{
  g.fillStyle='#fff1d8';g.fillRect(0,0,384,96);g.fillStyle='#304651';g.font='bold 47px system-ui';g.fillText(name,32,63)
 }))
 const brand=texture(1408,320,g=>{
  g.fillStyle='#134841';g.fillRect(0,0,1408,320)
  g.fillStyle='#ffce70'
  for(const [x,y,r] of [[88,128,23],[142,85,25],[206,85,25],[263,128,23],[174,190,63]]){
   g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
  }
  g.fillStyle='#fff6df';g.font='900 135px system-ui';g.fillText('PAW  STUDIO',353,211)
 })
 for(const [id,s] of screens.entries()){
  const along=s.w>s.l,span=Math.max(s.l,s.w),depth=Math.min(s.l,s.w)
  for(const side of [-1,1]){
   const yaw=along?(side===1?0:Math.PI):side*Math.PI/2
   const loc=(u,v)=>[s.x+(along?u:side*v),s.z+(along?side*v:u)]
   const sign=(map,u,y,v,w,h)=>{
    const [x,z]=loc(u,v);panel(s,x,y,z,w,h,yaw,map)
   }
   const piece=(u,y,v,w,h,l,col)=>{
    const [x,z]=loc(u,v)
    add(s,'box',x,y,z,along?w:l,h,along?l:w,col)
   }
   if(s.kind===0||s.kind===5){
    const v=depth/2+.087
    piece(0,1.72,v,span-.12,2.76,.064,0x965a34)
    const choices=s.kind===0?boards:pin
    sign(choices[(id+(side>0?1:0))%choices.length],0,1.72,v+.041,span-.245,2.62)
    piece(0,.32,v,span-.07,.077,.19,0xe5ae76)
    if(s.kind===0)piece(-.85,.397,v+.06,.28,.071,.076,0xf6dec1)
   }
   if(s.kind===1||s.kind===4)for(const j of [-1,0,1]){
    const u=j*span/3
    if(rand()<.46){
     const position=u+rand()*.26-.13,level=1.25+rand()*.74
     sign(tags[Math.floor(rand()*6)],position,level,depth/2+.066,.51,.582)
     if(rand()<.44)sign(tags[3+Math.floor(rand()*3)],position-.296,level-.269,depth/2+.067,.29,.335)
    }
    sign(labels[(id+j+2)%labels.length],u,2.34,depth/2+.106,.478,.135)
    for(let k=0;k<3;k++)piece(u,.43+.077*k,depth/2+.05,span*.174,.024,.037,0x4a4640)
    piece(u,2.35,depth/2+.084,.53,.19,.03,0x674733)
   }
   if(s.kind===2){
    for(let r=0;r<3;r++){
     const y=.33+r*.86
     const stack=Math.floor(rand()*14)
     for(let j=0;j<19;j++){
      const u=span*((j+.5)/19-.5),h=.49+rand()*.25,v=depth/2+.1
      if(j>=stack&&j<stack+4){
       if(j===stack){
        const xx=u+span/19*1.5
        if(rand()<.53){
         piece(xx,y+.233,v,.186*span,.463,.209,rand()<.5?0xc58559:0x679189)
         piece(xx,y+.275,v+.111,.32,.102,.019,0xffe3b8)
         piece(xx,y+.283,v+.124,.169,.025,.01,0x57432b)
        }else{
         for(let k=0;k<5;k++)piece(xx+.065*(rand()-.5),y+.057+k*.109,v,.136*span+rand()*.19,.101,.231,[0xd4684f,0x89a899,0xf3c981,0xe9d5b4,0x457379][k])
        }
       }
       continue
      }
      const col=[0xd15d43,0x5d948b,0x354e61,0xe5b849,0xf9e6c7,0x457980][Math.floor(rand()*6)]
      piece(u,y+h/2,v,span/19-.014,h,.197,col)
      piece(u,y+.21,v+.103,span/19*.67,.188,.017,0xf9edd2)
      piece(u,y+.19,v+.115,span/19*.46,.025,.009,0x5a716f)
      piece(u,y+.43,v+.11,.052,.052,.012,0x344854)
     }
     piece(0,y-.055,depth/2+.11,span,.107,.286,0xbc8054)
    }
    piece(0,2.872,depth/2+.12,span,.12,.3,0xf3c38e)
   }
  }
 }
 const desk=props.find(p=>p.type==='reception').source[0]
 // Keep panels on either side of the central partition independent.
 for(const x of [59.3,68.7]){
  add(desk,'round',x,.6,68.081,3.02,.76,.07,0xffc56b)
  panel(desk,x,.605,68.125,2.952,.672,0,brand,true)
 }
 // Ceiling battens, warm pendant shades and recessed lighting in the entrance.
 for(const x of [57,61,67,71]){
  const o={x,z:67,w:.62,l:.62,y:4.16,h:1.3,bottom:2.86}
  add(o,'tube',x,3.62,67,.032,1.22,.032,0x4e483e)
  add(o,'oval',x,2.98,67,.76,.42,.76,0xd89236)
  add(o,'tube',x,2.842,67,.613,.067,.613,0xffedaa)
 }
 // Small reading lamps over the waiting-room seating bays.
 for(const [x,z] of [[9.3,69],[16.5,77.2],[17.5,77.2],[24,69.6],[30.7,76.8]]){
  const drop=rand()*.46
  const o={x,z,w:1,l:1,y:4.16,h:1.2,bottom:2.96}
  add(o,'tube',x,3.75-drop/2,z,.024,1.08+drop,.024,0x594439)
  add(o,'tube',x,3.31-drop,z,.157,.18,.157,0xb67b39)
  add(o,'oval',x,3.19-drop,z,1,.375,1,x===10||x===24?0x248079:0xdf8742)
  add(o,'lit',x,3.08-drop,z,.785,.052,.785,0xffedac)
  add(o,'oval',x,3.039-drop,z,.258,.189,.258,0xffefc2)
 }
 for(let i=0;i<16;i++){
  const x=i*8+4
  const o={x,z:40,w:.12,l:80,y:4.2,h:.17,bottom:4.03}
  add(o,'box',x,4.03,40,.14,.2,80,0xc4936d)
 }
}
