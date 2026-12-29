import {Pattern,steel,wood,gold,fabric,PI,tau,cos,sin,abs} from './render/shop/tailor'
const brass=0xffbc4f,iron=0x283341,china=0xfaf4e2,nickel=0xa9bec6,wine=0x9b2333,oak=0x954d28,black=0x101621,white=0xffffff,both=[-1,1]
export function shape(base,id,r,k,w,h,d,c,dist,pitch,roll){
 if(!r&&id===3){
  if(k===2&&w===1.55&&h===1.38)return '!lantern'
  if(k===3&&w===.24&&h===.11)return '!wheel'
  if(w===.99&&h===.096)return '!tray'
  if(w===.614&&h===.777&&dist<185)return '!chair'
  if(w===.512&&h===.541&&dist<155)return 'damask'
  if(k===2&&w===.177&&c===0xfff9eb&&dist<110||k===3&&w===.106&&c===0xfff9eb)return '!bowl'
  if(k===2&&c===0xfff9eb&&abs(w/d-1)<.001&&abs(h/w-.26/.28)<.001)return '!bao'
  if(base==='cloth')return 'silk'
  if(base==='steamer')return '!bamboo'
  if(base==='china'&&dist<225)return '!plate'
 }
 return locale(base,id,r,k,w,h,d,c,dist,pitch,roll)
}
// Each key maps to a unit-size mesh. The existing instance transforms carry
// position, yaw, pitch, height and scale. A leading ! selects baked object
// colours instead of tinting the vertex colours by a team or shop palette.
const patterns=new Map()
export function model(name){
 if(patterns.has(name))return patterns.get(name)
 const p=new Pattern()
 const box=(c,...a)=>p.box(c,wood,...a),ball=(c,...a)=>p.ball(c,steel,...a),rod=(c,...a)=>p.rod(c,steel,...a)
 const disk=(c,y,w,h,n=18)=>p.turned(c,gold,0,y,0,w,h,n)
 const band=(c,y,w,h,n=24)=>p.torus(c,steel,0,y,0,w,w,h,n)
 const lathe=(c,rows,n=24,fn)=>p.form(c,wood,0,0,0,rows,n,fn)
 const round=(c,x,y,z,w,d,h,n=14)=>p.torus(c,steel,x,y,z,w,d,h,n)
 const pin=(x,y,z)=>ball(brass,x,y,z,.018,.018,.018,6)
 switch(name){
 case '!lantern':
  lathe(0xe73416,[[-.46,.236],[-.39,.36],[-.24,.444],[0,.491],[.24,.444],[.39,.36],[.46,.236]],64,(a,j,h,w)=>[sin(a)*w,h,cos(a)*w,.86-.42*cos(16*a)+.44*cos(h*4)])
  for(const s of both){band(brass,s*.404,.342,.015);band(0xff9339,s*.369,.383,.009)}
  for(let j=0;j<16;j++){
   const a=tau*j/16
   p.tube(0xff9c38,gold,.005,[[-.45,.26],[-.39,.36],[-.24,.447],[0,.491],[.24,.447],[.39,.36],[.45,.26]].map(([y,r])=>[r*sin(a),y,r*cos(a)]),5)
  }break
 case '!tray':
  box(0x6e1d14,0,0,0,.97,.93,.974,.064)
  for(const s of both){
   box(brass,0,-.21,s*.49,.99,.083,.017)
   box(brass,s*.489,-.21,0,.017,.083,.99)
   box(wine,0,.16,s*.49,.934,.411,.022)
   for(const q of both){
    box(brass,s*.438,-.026,q*.468,.11,.941,.067)
    ball(0xffde86,s*.441,-.01,q*.499,.013,.112,.007,6)
   }
  }break
 case '!wheel':
  lathe(black,[[-.45,0],[-.45,.394],[-.38,.487],[-.25,.5],[.25,.5],[.38,.487],[.45,.394],[.45,0]],24)
  for(const s of both){
   disk(nickel,s*.45,.314,.044);disk(iron,s*.47,.234,.024);disk(brass,s*.487,.098,.022)
   for(let i=0;i<7;i++)ball(black,.177*sin(tau*i/7),s*.484,.177*cos(tau*i/7),.042,.01,.042,6)
  }break
 case '!chair':
  box(0x521c12,0,-.012,0,.976,.941,.786,.08)
  box(wine,0,.023,.389,.81,.769,.163,.029)
  for(const s of both){
   box(oak,s*.445,-.01,0,.1,.95,1,.041)
   box(brass,s*.394,.022,.465,.015,.791,.028)
   box(brass,0,.023+s*.385,.465,.8,.014,.031)
   for(const t of both)pin(s*.346,t*.33+.02,.474)
   rod(brass,.009,[0,.281,.48],[s*.207,.047,.48],[0,-.196,.48])
   rod(0xe39036,.012,[0,-.08,.48],[s*.165,.047,.48],[0,.151,.48])
  }break
 case 'damask':
  box(0xd3bcb1,0,0,0,.98,.976,.892,.117)
  for(let j=-2;j<=2;j++)for(const q of both)ball(0x745e5c,j*.168,q*.151,-.439,.019,.018,.053,5)
  break
 case '!bowl':
 case '!plate':
  lathe(china,[[-.5,0],[-.5,.244],[-.385,.246],[-.279,.323],[.132,.474],[.45,.5],[.486,.479],[.346,.445],[-.14,.29],[-.154,0]],18)
  band(0x245398,.281,.488,.013,18);band(0x225787,.393,.493,.009,18);band(brass,.464,.489,.01,18);break
 case '!bao':
  lathe(0xffe4bb,[[-.45,0],[-.412,.351],[-.29,.461],[-.04,.5],[.22,.365],[.407,.22],[.46,.14],[.39,0]],32,(a,j,h,w)=>{
   const b=cos(8*a+j*.28),r=w*(.95+.05*b)
   return [r*sin(a),h+.031*b,r*cos(a),.9+.159*b]
  });break
 case 'silk':
  lathe(white,[[-.477,0],[-.463,.494],[-.4,.5],[-.062,.5],[.364,.5],[.49,.495],[.499,0]],96,(a,j,h,w)=>{
   const b=sin(a*24+.165*h),r=w*(1-.044*(.5-h)*(1-b));return [sin(a)*r,h+.024*(.47-h)*b,cos(a)*r,.9+.15*b]
  })
  for(const y of [-.412,-.36]){
   const line=Array.from({length:97},(_,i)=>{const a=tau*i/96,b=sin(a*24+.165*y),r=.502*(1-.044*(.5-y)*(1-b));return [sin(a)*r,y+.024*(.47-y)*b,cos(a)*r]})
   p.tube(0xf8ac49,gold,.005,line,5)
  }break
 case '!bamboo':
  lathe(0xd48539,[[-.5,0],[-.5,.482],[-.432,.494],[.382,.496],[.47,.499],[.5,.424],[.312,.423],[.299,0]],36)
  for(const h of [-.4,.27,.39])band(0xffc572,h,.491,.011)
  for(let j=0;j<24;j++){const a=j*tau/24;rod(0x9e5a2d,.009,[.493*sin(a),-.4,.493*cos(a)],[.493*sin(a),.391,.493*cos(a)])}
  break
 default:other(name,p,{rod,ball,box,band,pin,disk,lathe,round})
 }
 const g=p.geo();patterns.set(name,g);return g
}
function locale(base,id,r,k,w,h,d,c,dist,pitch,roll){
 if(!r&&id===3&&k===0&&h===2.95&&c===0xefcea1)return '!lattice'
 if(base==='leaf'&&dist<1300)return 'crown'
 if(!r&&id===4){
  if(base==='wicker')return '!creel'
  if(k===3&&(w===.43&&h===2.5||w===.48&&h===3.5||w===.73&&h===4))return 'bark'
  if(k===1&&h===.34&&d===1)return 'hedge'
 }
 if(!r&&(id===5||id===6)&&base==='window')return 'skylight'
 if(!r&&id===5){
  if(base==='cushion')return 'seatpad'
  if(base==='terrace'||base==='bleacher')return 'rostrum'
  if(k===1&&w===1.07&&h===.275)return '!ballbox'
  if(k===1&&w===2.34&&h===1.29)return '!backboard'
  if(k===3&&w===.025&&h===.48)return '!cord'
  if(k===5&&w===.99&&h===.72)return 'shade'
 }
 if(!r&&id===6){
  if(base==='rock')return 'stone'
  if(base==='rim'&&c===0xffbf36&&dist<1100)return '!gate'
  if(k===2&&(w===.39&&d===.41||w===.42&&d===.52))return 'coral'
  if(k===3&&w===4.4&&h===6.4)return 'tank'
 }
 return effects(base,id,r,k,w,h,d,c,dist,pitch,roll)
}
function other(name,p,kit){
 const {rod,ball,box,band,pin,disk,lathe,round}=kit
 switch(name){
 case '!lattice':case 'skylight':{
  const bamboo=name==='!lattice',frame=bamboo?0x703724:0xcfe7ea
  box(bamboo?0xffdfaa:0xbad6eb,0,0,0,.995,1,.76)
  for(const s of both){
   for(let i=-3;i<=3;i++)box(frame,i*.15,0,s*.43,.012,.989,.115)
   for(let j=-2;j<=2;j++)box(frame,0,j*.215,s*.42,.98,.012,.13)
   if(bamboo)for(const q of both)for(let j=-2;j<=2;j++)box(0xad652a,.205*j,q*.37,s*.438,.135,.023,.101)
  }break}
 case 'crown':case 'hedge':{
  const hedge=name==='hedge'
  if(hedge)box(0x8c8c8c,0,-.03,0,.981,.87,.96,.111)
  else {
   for(let j=-1;j<6;j++){
    const a=j*2.4,u=j<0?0:.231*sin(a),v=j<0?0:.231*cos(a),h=j<0?.109:-.109+.045*sin(3*a)
    const w=j<0?.35:.252
    p.form(white,wood,u,h,v,Array.from({length:7},(_,i)=>[-cos(PI*i/6)*w,sin(PI*i/6)*w]),11,(a,i,h,w)=>[sin(a)*w,h,cos(a)*w,.83+.69*h+.18*sin(8*a+i)])
   }
  }
  // Dense pointed leaves around the outer silhouette, two planes per leaf.
  for(let i=0;i<(hedge?120:295);i++){
   const a=i*2.3999,y=(i+.5)/(hedge?120:295)-.5,l=Math.sqrt(.25-y*y),r=.84+.107*sin(i*47.56)
   const x=hedge?.464*sin(a):r*l*cos(a),z=hedge?.465*cos(i*.973):r*l*sin(a)
   const u=.045*sin(a),v=.045*cos(a),b=p.mat.length,H=hedge?.36*sin(7*a):y*.875
   p.color(i%4?0xe7eeab:0xfffc76)
   const tint=1.07+.85*H+.22*cos(i*8)
   p.v(x-u,H,z-v,wood,.76*tint);p.v(x-v*.42,H+.026,z+u*.42,wood,1.32*tint)
   p.v(x+u,H+.041,z+v,wood,1.04*tint);p.v(x+v*.42,H-.011,z-u*.42,wood,.83*tint)
   p.idx.push(b,b+1,b+2,b+2,b+3,b,b,b+2,b+1,b,b+3,b+2)
  }break}
 case 'bark':
  lathe(white,[[-.5,.5],[-.39,.421],[-.23,.346],[.16,.339],[.4,.31],[.5,.284]],36,(a,j,h,w)=>{
   const b=sin(a*12+h*1.8);return [sin(a)*w*(.95+.047*b)+.03*sin(h*8),h,cos(a)*w*(.95+.047*b),.86+.31*b]
  });break
 case '!creel':
  box(0x64361c,0,0,0,.912,.966,.901,.056)
  for(const s of both){
   for(let j=0;j<15;j++){
    const u=(j-7)*.064
    box(0xbb6a2e,u,0,s*.472,.045,.968,.035);box(oak,s*.474,0,u,.039,.969,.042)
   }
   for(let i=-4;i<5;i++){
    const c=i%2?0xf1b05d:0xc78239,y=i*.105
    for(const k of [0,1])p.tube(c,wood,.028,Array.from({length:17},(_,j)=>{
     const a=(j-8)*.058,b=s*(.462+.011*((i+j)%2===0?1:-1))
     return k?[a,y,b]:[b,y,a]
    }),5)
   }
   box(brass,0,s*.456,0,.953,.046,.973)
  }break
 case 'seatpad':
  box(0x4d5261,0,-.31,0,.92,.34,.887,.081)
  box(white,0,.109,0,.974,.75,.965,.163)
  for(const s of both){
   box(0xf3f0ca,0,.064,s*.483,.823,.035,.021)
   box(0x8d9299,s*.466,.12,0,.041,.49,.853)
   for(const q of both)pin(s*.398,-.284,q*.44)
  }break
 case 'rostrum':
  box(0x9398a3,0,-.026,0,.99,.937,.935)
  box(0xf5faff,0,.425,0,1,.145,.993)
  for(const s of both){
   box(0x4a4f5c,0,.18,s*.474,.979,.192,.026)
   for(let i=-2;i<=2;i++){
    box(0x999faa,i*.193,-.16,s*.468,.181,.429,.053)
    box(0x373849,i*.193,-.16,s*.491,.153,.14,.015)
    for(const q of both)ball(0xe9f2fb,i*.193+.072*q,.03,s*.487,.006,.036,.011,5)
   }
  }break
 case '!ballbox':
  box(0x1a4d85,0,0,0,.988,.89,.953,.065)
  for(const s of both){
   for(const y of [-.381,.364])box(nickel,0,y,s*.464,1,.162,.071)
   for(let j=-5;j<=5;j++)box(0x0e304e,j*.079,0,s*.48,.036,.376,.019)
  }break
 case '!backboard':
  box(0xffedd4,0,0,0,.988,.996,.71)
  for(const s of both){
   box(0x194173,s*.484,0,0,.031,.994,1);box(0x194173,0,s*.475,0,.94,.049,1)
   box(nickel,0,s*.238,.39,.87,.047,.203)
   for(const q of both)ball(0x999baa,s*.454,q*.398,-.419,.013,.021,.07,7)
  }break
 case '!cord':
  for(const s of both)rod(china,.287,[0,.5,0],[s*2.96,.26,-.88],[0,.04,-1.94],[s*2.84,-.27,-2.94],[0,-.5,-4])
  break
 case 'shade':
  lathe(white,[[-.5,.466],[-.48,.5],[-.42,.496],[.19,.156],[.22,.18],[.259,.17],[.278,.109],[.478,.1],[.5,0]])
  band(0xffffff,-.439,.483,.012)
  break
 case 'stone':{
  const layers=Array.from({length:16},(_,j)=>[-.5*cos(j*PI/15),.47*sin(j*PI/15)**.56])
  lathe(0xacb7b4,layers,23,(a,j,h,w)=>{
   const r=w*(.92+.062*sin(a*7+j*.45)+.053*cos(3*a+j))
   return [r*sin(a),h+.014*sin(3*a)*w,r*cos(a),.96+h*.52+.16*sin(j*3.37+a*2)]
  })
  for(let j=0;j<14;j++){
   const a=2.4*j,y=.26*cos(j*3.68),r=.401-.26*y*y
   ball(j%3?0x99d288:0xffce87,r*sin(a),y,r*cos(a),.091,.03,.093,7)
  }break}
 case 'coral':
  for(let i=-2;i<=2;i++){
   const end=i*.19,h=.447-.054*abs(i)
   p.tube(white,wood,.046,[[0,-.49,0,.136],[end*.35,-.21,.08*sin(i),.113],[end*.88,.09,0,.074],[end,h,0,.034]],7)
   rod(0xffefbd,.046,[end*.88,.09,0],[end+.05,.21,.17],[end+.046,h-.054,.23])
  }break
 case '!gate':case 'hoop':{
  const ring=name==='!gate',N=ring?12:8
  for(let i=0;i<N;i++){
   const path=Array.from({length:8},(_,j)=>{const a=(i+j/7)*tau/N;return [.46*sin(a),.46*cos(a),0,j===0||j===7?.026:.035]})
   p.tube(ring?0xffbc22:white,gold,.033,path,10)
   const [x,y]=path[0]
   ball(ring?0xb56818:0x9878aa,x,y,0,.041,.041,.044,9)
   for(const s of both)ball(i%3?china:0x8beafa,x,y,.034*s,.019,.019,.012,8)
  }break}
 case 'tank':
  lathe(white,[[-.49,.47],[-.465,.5],[.455,.5],[.49,.469]],44)
  for(const a of [-.384,.384])band(0xd9e9f3,a,.495,.006,44)
  for(let i=0;i<12;i++){const a=i*tau/12;rod(0x91bedc,.006,[.495*sin(a),-.46,.495*cos(a)],[.495*sin(a),.46,.495*cos(a)])}break
 default:engineering(name,p,kit)
 }
}
function effects(base,id,r,k,w,h,d,c,dist,pitch,roll){
 if(id===7&&!r){
  if(base==='flat')return 'set'
  if(k===3&&abs(w/h-.73/.142)<.0001)return '!spokes'
  if(k===3&&w===1.09&&h===1.37)return '!fresnel'
  if(w===.957&&h===.581)return '!flight'
  if(w===.086&&d===2.49)return '!dolly'
  if(w===.547&&d===.129)return '!sleeper'
  if(k===3&&w===.202&&h===.124)return '!wheel'
 }
 if(id===8&&!r){
  if(base==='plinth'||w===2.8&&h===2.4)return 'cabinet'
  if(base==='deck')return '!console'
  if(k===3&&w===.908&&h===.522)return 'drum'
  if(k===1&&h===.724&&w===.158||k===1&&h===.804&&w===.122)return 'clamp'
  if(k===1&&w===1.25&&h===1.14)return '!bezel'
  if(k===1&&w===.47&&d===2.47)return 'boundary'
 }
 return vehicle(base,id,r,k,w,h,d,c,dist,pitch,roll)
}
function engineering(name,p,kit){
 const {rod,ball,box,band,pin,disk,lathe,round}=kit
 switch(name){
 case 'set':
  box(0xdde1e1,0,0,-.04,.923,.97,.89)
  for(const s of both){
   box(white,s*.465,0,-.034,.057,.989,.929)
   box(0xf7d493,0,.45*s,-.033,.974,.031,.931)
   box(0xf3bc6b,0,s*.474,-.019,.99,.019,.96)
   for(let i=-1;i<=1;i++){
    box(0x804920,s*.455,.28*i,.427,.046,.032,.057)
    box(0x442827,.454*s,.28*i,.465,.013,.013,.014)
   }
   for(let j=0;j<3;j++){
    const y=j*.302-.322
    box(0x795334,s*.219,y,-.482,.32,.243,.019)
    box(0xffefd0,s*.219,y+.113,-.492,.32,.017,.019)
    box(0xffefd0,s*.219,y-.113,-.492,.32,.017,.019)
    for(let m=-1;m<=1;m++)box(0xffefd0,s*.219+.146*m,y,-.493,.013,.211,.014)
   }
   box(0x855731,.424*s,0,.434,.047,.962,.068)
   rod(0xac7a44,.021,[s*.42,-.435,.449],[0,.441,.449])
   for(let j=-1;j<=1;j++)box(0x785329,0,j*.421,.449,.91,.038,.044)
  }break
 case '!spokes':
  for(const s of both){
   band(0x372726,s*.338,.442,.048);band(0x965223,s*.31,.379,.038)
   disk(brass,s*.42,.12,.119)
   for(let j=0;j<10;j++){
    const x=sin(j*tau/10),z=cos(j*tau/10)
    rod(oak,.025,[0,s*.26,0],[x*.383,s*.235,z*.383])
    ball(nickel,.406*x,s*.362,.406*z,.013,.031,.013,6)
   }
  }
  disk(oak,0,.117,.845)
  lathe(0x593523,[[-.341,.39],[-.324,.49],[.324,.49],[.341,.39]])
  break
 case '!fresnel':
  lathe(iron,[[-.499,0],[-.491,.367],[-.425,.46],[.37,.46],[.45,.49],[.47,.43],[.41,0]],34)
  for(let j=-3;j<=3;j++)band(j===3?brass:0x4a5255,j*.126,.458,.025)
  for(let i=0;i<12;i++)ball(nickel,.465*sin(tau*i/12),-.416,.465*cos(tau*i/12),.024)
  break
 case '!dolly':
  box(iron,0,-.426,0,1,.146,1);box(0x526069,0,0,0,.43,.86,.997)
  box(nickel,0,.416,0,.954,.164,1);box(0xf9ecdc,0,.491,0,.416,.015,1)
  break
 case '!sleeper':
  box(oak,0,0,0,.978,.882,.94,.054)
  for(const s of both)for(const x of [.19,.448]){
   box(iron,s*x,.394,0,.086,.2,.81)
   ball(nickel,s*x,.476,0,.022,.042,.118,6)
  }break
 case '!flight':
  box(0x1b212b,0,0,0,.964,.97,.939,.039)
  for(const s of both){
   box(nickel,0,s*.438,0,.968,.059,.981)
   for(const q of both){
    box(nickel,q*.43,s*.411,0,.083,.128,.984)
    pin(.412*q,s*.401,-.479)
   }
   box(0x5f686e,0,.044,s*.477,.319,.188,.039)
   box(black,0,.043,s*.492,.289,.136,.013)
   box(nickel,0,.055,s*.495,.213,.044,.01)
  }break
 case 'cabinet':
  box(0xcfbea8,0,0,0,.934,.964,.947,.061)
  for(const s of both){
   box(white,s*.465,0,0,.067,.991,.996,.024)
   box(0xffffff,0,s*.467,0,.94,.055,.998)
   box(0x633775,0,s*.405,0,.94,.062,.986)
   box(0xf7ebbf,s*.462,0,-.492,.024,.939,.014)
   for(const j of [-1,0,1])box(0xffd397,s*.493,.17*j,.085+j*.113,.014,.112,.322)
   box(0x402333,s*.116,-.256,-.48,.183,.194,.029)
   box(0xe1c09d,s*.116,-.235,-.49,.016,.104,.017)
  }break
 case '!bezel':
  box(0x120f26,0,0,0,.99,.966,.882,.04)
  for(const s of both){
   box(0x533578,s*.467,0,-.381,.056,.958,.192)
   box(0x443367,0,s*.46,-.394,.922,.062,.211)
   box(0x86def9,0,s*.402,-.453,.789,.012,.053)
  }break
 case '!console':
  box(0x39275c,0,0,0,.979,.918,.976,.068)
  for(const s of both){
   box(0xff9b3f,0,.049,s*.478,.922,.106,.036)
   box(0x65eeff,s*.476,0,0,.041,.77,.96,.033)
   for(const k of both)pin(.409*s,.454,.39*k)
  }
  for(let j=0;j<4;j++){
   const x=(.17+j*.12)/1.48
   round(j%2?0xfb3779:0xffcb35,x,.447,-.154,.037,.078,.017)
  }
  for(let j=-2;j<3;j++)box(0x87849b,j*.046,-.211,-.484,.026,.186,.024)
  round(0x7ce3ff,-.243,.444,-.181,.072,.155,.029)
  break
 case 'drum':
  lathe(white,[[-.5,0],[-.493,.433],[-.416,.494],[-.301,.481],[.331,.481],[.411,.5],[.47,.489],[.5,0]],36)
  for(const s of both){band(white,s*.36,.479,.017);band(0x54275b,s*.29,.479,.012)}
  for(let i=0;i<10;i++){
   const a=tau*i/10
   ball(0x4a276b,.443*sin(a),0,.443*cos(a),.063,.135,.063)
  }break
 case 'clamp':
  box(white,0,0,0,.973,.984,.879,.164)
  for(const s of both){box(0x525269,0,0,s*.439,.411,.68,.083);for(const q of both)ball(0xc8c4ce,0,q*.362,s*.423,.164,.036,.071)}
  break
 case 'boundary':
  box(0xa49cae,0,-.036,0,.926,.9,.994)
  for(const s of both){
   box(white,s*.444,.059,0,.096,.838,.989)
   for(let i=-2;i<=2;i++)box(0x493655,s*.478,0,i*.192,.028,.389,.17)
  }break
 default:ridePart(name,p,kit)
 }
}
function vehicle(base,id,r,k,w,h,d,c,dist,pitch,roll){
 if(base==='skyline')return 'glasshouse'
 if(k===3&&w===1.39&&h===.78)return 'porcelain'
 if(k===3&&w===1.75&&h===.13)return '!saucer'
 if(k===5&&w===6&&h===2.1)return '!canopy'
 if(k===3&&w===27&&h===1.24)return 'pastry'
 if(base==='cable'&&w>.045)return 'wire'
 if(k===3&&w===.38&&h===.3&&d===.38&&(id===3||r===3))return '!pulley'
 if(k===1&&w===1.31&&h===.26&&d===1.23)return 'cradle'
 if(k===3&&h===.93&&w===d&&w>6)return 'trampoline'
 if(k===3&&h===.13&&w===d&&w>5)return '!weave'
 if(k===4&&w===.74&&h===.74&&d===1.1)return 'hoop'
 if(k===1&&w===1.57&&h===.62&&d===2.05)return 'cradle'
 if(k===3&&w===.76&&h===2.85)return 'scrub'
 if(k===2&&w===.73&&h===.65&&d===.73)return 'suds'
 if(base==='axle')return '!axle'
 if(k===1&&w===1.47&&d===2.53)return 'keel'
 if(k===3&&w===.45&&h===2.43)return 'bumper'
 if(k===0&&(w===.29&&h===.44||w===.23&&h===.49))return 'channel'
 if(k===1&&(w===1.68&&h===.356||w===1.65&&h===.34&&d===1.7||w===1.28&&d===1.48&&h===.22))return 'cradle'
 if(k===0&&h===44.4&&w===.29)return 'lift'
 if(k===1&&w===.53&&h===1.24&&d===1.29)return 'brake'
 if(k===3&&((w===4.13&&h===.72)||(w===3.44&&h===.23)||(w===.51&&h===1.26)||(w===.4&&h===.49)))return 'coupler'
 if(k===1&&w===.136&&d===1.53&&h===.64)return 'shutter'
}
function ridePart(name,p,kit){
 const {rod,ball,box,band,pin,disk,lathe,round}=kit
 switch(name){
 case 'glasshouse':
  box(0xa4bed5,0,-.012,0,.952,.97,.954)
  for(const s of both){
   box(0xf9edcf,0,s*.477,0,1,.025,1)
   for(let j=-3;j<=3;j++){
    const u=j*.138
    box(0x657991,u,0,s*.479,.018,.958,.028)
    box(0x657991,s*.479,0,u,.028,.958,.018)
   }
   for(let i=-4;i<=4;i++){
    box(0xdac4ab,0,i*.107,s*.476,.986,.012,.043)
    box(0xdac4ab,s*.476,i*.107,0,.043,.012,.986)
   }
   box(0xddedea,0,.489,s*.477,.984,.02,.034)
   box(0xddedea,s*.477,.489,0,.034,.02,.984)
  }
  box(0x738391,0,.491,0,.536,.014,.423)
  for(let i=-2;i<3;i++)box(0xbdcbc7,.083*i,.497,0,.045,.006,.396)
  break
 case 'porcelain':
  lathe(white,[[-.5,0],[-.498,.297],[-.413,.294],[-.395,.344],[-.24,.429],[.087,.477],[.365,.49],[.475,.5],[.49,.481],[.402,.456],[.04,.411],[-.073,.352],[-.083,0]],44)
  for(const [y,r] of [[-.407,.303],[-.334,.383],[.334,.491],[.386,.493],[.459,.489]])band(0xffedbe,y,r,.009,40)
  for(let j=0;j<12;j++){
   const s=j*tau/12
   p.tube(0xfff6c3,gold,.006,Array.from({length:11},(_,i)=>{
    const a=s+i*tau/120,h=.304-.147*sin(i*PI/10),r=.477+.044*h
    return [r*sin(a),h,r*cos(a)]
   }),6)
   ball(0xffffdf,.439*sin(s),-.188,.439*cos(s),.026,.035,.026,6)
  }break
 case '!saucer':
  lathe(china,[[-.462,0],[-.425,.299],[-.316,.354],[.23,.49],[.466,.499],[.49,.466],[.17,.415],[.009,0]],38)
  band(brass,.454,.491,.008,38);band(brass,.294,.443,.006,38);break
 case '!canopy':
  lathe(0xffe4b6,[[-.5,.5],[-.455,.492],[-.195,.284],[.121,.16],[.41,.068],[.49,0]],96,(a,i,h,w)=>{
   const f=.5+.5*cos(a*12);return [w*sin(a),h+f*.074*w,w*cos(a),.72+.41*f]
  })
  for(let j=0;j<12;j++){
   const a=tau*j/12
   rod(brass,.006,[.489*sin(a),-.427,.489*cos(a)],[.284*sin(a),-.19,.284*cos(a)],[.16*sin(a),.122,.16*cos(a)],[0,.486,0])
  }
  band(brass,-.466,.496,.009,74);break
 case 'pastry':
  lathe(white,[[-.5,0],[-.496,.48],[-.398,.5],[.441,.5],[.483,.487],[.492,0]],88)
  for(const r of [.356,.362,.469,.486])band(0xffd883,.49,r,.0016,84)
  for(let j=0;j<24;j++){
   const a=j*PI/12
   p.tube(0xffe4b2,wood,.0016,Array.from({length:13},(_,i)=>{const s=a+PI*i/144,r=.29+.057*sin(PI*i/12);return [sin(s)*r,.496,cos(s)*r]}),6)
  }break
 case 'wire':
  for(let i=0;i<4;i++)p.tube(i%2?0xaab8ba:white,steel,.217,Array.from({length:29},(_,j)=>{const a=PI*(i*.5+j*.287);return [.25*sin(a),.25*cos(a),j/28-.5]}),5)
  break
 case '!pulley':case 'coupler':{
  const inner=name==='!pulley'?brass:white
  lathe(iron,[[-.367,.346],[-.36,.472],[-.211,.436],[-.168,.397],[.168,.397],[.211,.436],[.36,.472],[.367,.346]])
  for(const s of both){
   disk(inner,s*.376,.491,.096,32);disk(0x635749,s*.417,.352,.041,28)
   disk(inner,s*.441,.294,.042,28);disk(iron,s*.464,.166,.051)
   for(let j=0;j<10;j++)ball(nickel,.386*sin(tau*j/10),s*.431,.386*cos(tau*j/10),.026,.024,.026,6)
  }break}
 case 'cradle':
  box(0xa08b96,0,-.047,0,.91,.874,.935,.085)
  for(const s of both){
   box(white,s*.433,.034,0,.126,.836,.987,.045)
   box(white,0,.034,s*.45,.929,.844,.094,.046)
   for(const y of [-.285,.294]){
    box(0x514960,0,y,s*.489,.899,.059,.021)
    box(0xf2dab4,s*.492,y,0,.014,.04,.885)
   }
   for(let i=-3;i<=3;i++)box(0x633e45,i*.086,.013,s*.493,.034,.218,.014)
   for(const q of both){
    box(0x653a31,s*.415,.022,q*.487,.083,.794,.024)
    for(const y of [-.195,.172])ball(white,s*.415,y,q*.491,.012,.046,.013,6)
   }
  }box(0x686371,0,.391,0,.867,.171,.844,.032)
  break
 case 'trampoline':
  disk(0x5a536d,0,.471,.86,72)
  for(let j=0;j<32;j++){
   const a=j*PI/16
   p.form(j%2?white:0xcbdcd3,fabric,0,0,0,[[-.461,0],[-.424,.99],[.383,1],[.48,.96],[.49,0]],8,(u,k,h,w)=>{
    const t=a+.093*w*sin(u),r=.47+.029*w*cos(u)
    return [r*sin(t),h,r*cos(t),.76+.22*(h+.46)]
   })
  }break
 case '!weave':
  disk(0x142032,-.014,.499,.933,72)
  for(const r of [.356,.382,.474])band(0xeea634,.451,r,.0027,64)
  for(let j=0;j<40;j++){
   const a=tau*j/40
   p.tube(nickel,steel,.0027,Array.from({length:7},(_,i)=>{const r=.414+i*.012;return [r*sin(a),.458+sin(i*2.3)*.021,r*cos(a)]}),5)
  }break
 default:machines(name,p,kit)
 }
}
function machines(name,p,kit){
 const {rod,box,ball,disk,band,lathe,pin}=kit
 switch(name){
 case 'scrub':
  disk(0x532349,0,.323,.971)
  for(let i=-6;i<=6;i++){
   const y=i*.076
   lathe(i%2?0xe98fbd:white,[[y-.034,.293],[y-.013,.482],[y+.027,.459],[y+.034,.318]],30,(a,j,h,w)=>{
    const g=.938+.062*cos(10*a+i)
    return [sin(a)*w*g,h,cos(a)*w*g,.97+.17*cos(10*a+i)]
   })
  }break
 case 'suds':
  ball(white,0,0,0,.417,.442,.417)
  for(let i=0;i<9;i++){
   const a=i*2.39
   ball(i%3?white:0xc4f6fd,.304*sin(a),.202*cos(a*4),.304*cos(a),.151,.194,.153,8)
  }break
 case '!axle':
  for(const s of both){
   p.tube(black,steel,.474,[[s*.087,0,0,.38],[s*.157,0,0],[s*.267,0,0],[s*.335,0,0,.39]],22)
   ball(nickel,s*.291,0,0,.114,.329,.329,16)
   ball(iron,s*.36,0,0,.102,.228,.228,14)
   ball(brass,s*.444,0,0,.047,.128,.128)
  }break
 case 'keel':
  p.form(0xafb6cb,wood,0,0,0,[[-.49,0,0],[-.46,.241,.352],[-.22,.396,.439],[.276,.496,.498],[.42,.488,.49],[.479,.437,.481],[.49,0,0]],28,(a,j,h,w,d)=>[Math.sign(sin(a))*w*abs(sin(a))**.46,h,Math.sign(cos(a))*d*abs(cos(a))**.44])
  for(const s of both)box(0x897464,.252*s,-.3,0,.067,.369,.794)
  break
 case 'bumper':
  lathe(white,[[-.5,0],[-.498,.443],[-.481,.489],[-.29,.483],[.183,.494],[.479,.49],[.5,.442],[.5,0]])
  for(const y of [-.476,-.261,.328,.46])band(y>0?0xcdbeb1:0x332e37,y,.483,.014)
  break
 case 'channel':
  box(white,0,-.03,0,.963,.923,.995,.037)
  for(const s of both){
   box(0x84656b,s*.461,.048,0,.055,.281,.99)
   box(0xffdb94,0,.416,s*.438,.992,.124,.071)
   for(const q of both)ball(0x666252,q*.318,.471,s*.441,.056,.027,.024,6)
  }break
 case 'lift':
  box(0x876d74,0,0,0,.62,1,.539)
  for(const s of both){
   box(white,0,0,.391*s,.987,1,.2)
   box(0xbcbfcd,s*.353,0,0,.17,1,.511)
   for(let j=-5;j<=5;j++)box(0xe68f28,0,j*.09,0,.999,.004,.993)
  }break
 case 'brake':
  box(0x353745,0,0,0,.871,.879,.955)
  for(const s of both){
   box(white,s*.389,0,0,.219,.972,.988,.046)
   for(const q of both){
    box(nickel,q*.348,s*.386,0,.222,.081,.997)
    for(let j=-2;j<=2;j++)box(0x8b7973,j*.127,q*.111,s*.48,.048,.115,.038)
   }
  }break
 case 'shutter':
  box(0x8a8889,0,0,0,.843,.943,.964)
  for(const s of both){
   box(white,0,.427*s,0,.987,.139,.992)
   for(let j=-2;j<=2;j++){
    box(white,s*.416,.02,j*.18,.111,.621,.168)
    for(const q of both)ball(0xffe1ac,s*.456,.218*q,j*.18,.035,.031,.014,6)
   }
  }break
 default:throw Error(name)
 }
}
