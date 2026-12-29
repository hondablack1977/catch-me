import {dropSeat,ease,base,launch,bottom,release,finish,touch,overpass} from './drop.mjs'
const {sin,cos,PI,abs,hypot,atan2,max}=Math
const iron=0x213652,steel=0x526380,cream=0xffedc1,red=0xde4933,gold=0xffb723,cyan=0x56ffeb,rose=0xff5896,purple=0x47286c
function bar(draw,x,y,z,X,Y,Z,w,col){
 const dx=X-x,dy=Y-y,dz=Z-z
 draw(0,(x+X)/2,(y+Y)/2,(z+Z)/2,w,w,hypot(dx,dy,dz)+.035,col,atan2(dx,dz),-atan2(dy,hypot(dx,dz)))
}
export function gondola(batch,m,col,now){
 const {draw,local}=batch,p=dropSeat(m)
 p.y+=(base-p.y)*ease((m.t-launch)/.81)
 const f=local(p),side=m.side||-1
 // Each colour rides its own carriage. The centre cage hangs from the winch.
 if(m.bird){
  for(const x of [-.72,.72])draw(3,x,(43.4+p.y)/2,6.6,.051,43.4-p.y,.051,iron)
 }else{
  const span=5.36-abs(p.x)
  f(0,side*span/2,-.334,0,span,.28,1.02,steel)
  f(1,side*span,-.21,0,.53,1.24,1.29,red)
  for(const x of [-1,1])f(3,side*span,.33*x,.53,.38,.27,.38,iron,PI/2,PI/2)
 }
 f(1,0,-.178,0,1.68,.356,1.65,col)
 f(0,0,-.052,0,1.46,.098,1.47,iron)
 f(6,0,-.13,-.837,1.37,.067,.05,cream)
 for(const x of [-1,1]){
  f(1,x*.752,.14,0,.142,.47,1.58,col)
  for(const z of [-.55,.53])f(3,x*.731,.39,z,.08,.78,.08,iron)
  f(3,x*.731,.76,0,.107,1.26,.107,gold,0,PI/2)
 }
 const open=ease((m.t-12.61)/.41)
 f(1,0,.67-.69*open,.62,1.51,.134,.11,gold)
 const impact=max(0,1-abs(m.t-bottom)/.34)
 if(impact)for(let j=0;j<14;j++){
  const w=.18+impact*.32
  f(2,1.17*sin(j*2.4),-.41+.24*impact*cos(j+now*8),.95*cos(j*2.4),w,.37*w,w,cream)
 }
}
export function dropMotion(a,m){
 const {t,bird}=m,z=bird?a.b.z:a.p.z
 const vault=!bird&&!m.safe&&overpass(z)>0
 const landing=bird?z<25:t<touch+(m.safe?.67:0)
 const air=vault||t<.86||t>launch&&landing||m.jump>0
 const up=vault?z<32.27:t<.45||t>launch&&t<13.44
 return {...a,speed:t>touch?8:0,grounded:!air,vy:air?(up?4:-4):0,stuck:0}
}
export function dropView(cam,look,p,m){
 const {t}=m
 const side=ease((t-.9)/3.8)*ease((13.9-t)/2.6)
 const height=ease((p.y-3)/33)
 const top=ease((t-5.3)/2.5)*ease((10.45-t)/.87)
 const rush=ease((t-release)/1.87)*ease((bottom-t)/.33)
 const impact=ease((t-bottom+.24)/.24)*ease((bottom+.47-t)/.47)
 const pull=ease(t/.96)*ease((17.95-t)/1.76)
 // The other carriage can still be braking as this camera passes the
 // rear guard rail. Only clip foreground at the mast, behind the jumper.
 cam.near+=3.88*ease((p.z-8)/1.76)*ease((14.39-p.z)/2.04)
 const ramp=!m.safe?ease((p.z-15)/5)*ease((30-p.z)/5):0
 const back=4.28+1.48*pull-.61*top-1.51*ramp
 const angle=p.yaw*(1-pull)
 cam.position.set(p.x-back*sin(angle)-m.side*side*1.78,p.y+2.45+pull*.73+height*1.12+top*2.79+rush*.74-.57*impact+1.85*ramp,p.z-back*cos(angle))
 look.set(p.x+1.87*sin(angle)+m.side*side*.28,p.y+.47-.96*top-.54*rush,p.z+1.87*cos(angle))
 return 60+pull*5+height*4+9*rush-3*impact
}
export function apron({draw}){
 for(let j=0;j<8;j++)draw(0,0,-.098,finish.z-4.38+j*.55,12,.2,.535,j%2?0x4b3168:0x563969)
 for(const x of [-4.45,4.45])draw(6,x,.014,finish.z-2.3,.13,.034,4.7,cyan)
}
export function stuntTower(batch,sign,time,clock){
 const {draw}=batch,z=finish.z
 // Ground and backstage loading dock. A low opening leaves the camera outside.
 draw(0,0,-.31,17,49,.59,45,0x80695f)
 draw(0,0,-4.6,17,48.8,8.1,44.9,0x60536a)
 draw(0,0,-.086,5.55,12,.17,11.6,0x405272)
 for(let j=0;j<7;j++)draw(0,0,.003,j*.63,10,.012,.12,0x60748a)
 if(time<1.1){
  draw(0,0,8.4,-28,76,.16,56,0x303347)
  for(const s of [-1,1]){
   draw(0,s*12.5,4.13,-.7,14,8.28,.67,iron)
   for(let j=0;j<6;j++)draw(7,s*5.51,1.27+j*.94,-1.13,.25,.25,.25,gold)
  }
  draw(0,0,6.84,-.7,11.4,3.03,.81,iron)
  for(const s of [-1,1]){
   draw(1,s*4.95,1.48,-.92,1.1,2.95,.53,iron)
   for(let i=0;i<4;i++)draw(6,s*4.95,.42+i*.56,-1.2,.92,.28,.04,i%2?gold:cream)
  }
  for(let j=-6;j<=6;j++)draw(1,j*.81,5.56,-1.17,.78,.43,.18,j%2?cream:iron,0,0,.14)
  sign({x:0,y:6.36,z:-1.19,yaw:0},'特技跳楼机  ·  上机台',8.98,red)
 }
 for(const s of [-1,1]){
  const x=s*6.51
  draw(1,x,.55,6.6,3.43,1.1,5.63,iron)
  for(const side of [-1,1])for(const a of [-1,1])
   draw(0,x+side*1.02,22.2,6.6+a*1.64,.29,44.4,.29,red)
  for(let j=0;j<11;j++){
   const y=j*4
   draw(0,x,y+1,6.6,2.43,.21,3.73,iron)
   for(const a of [-1,1]){
    bar(draw,x+s*a,y+1,4.96,x-s*a,y+5,4.96,.17,j%2?gold:cream)
    bar(draw,x-s*1.02,y+1,6.6+a*1.64,x-s*1.02,y+5,6.6-a*1.64,.158,steel)
   }
   for(const a of [-1,1])draw(6,x+a*1.02,y+2.37,4.782,.081,2.12,.08,j%2?rose:gold)
   if(j%2===0&&j>0)sign({x,y:y+1,z:4.65,yaw:0},y+' m',2.04,iron)
  }
  for(const a of [-1,1])draw(3,s*5.29,22.4,6.6+a*.42,.15,44.8,.15,cream)
  draw(3,x,44.9,6.6,.96,1.41,.96,inkColor(s))
  draw(7,x,45.72,6.6,.37,.37,.37,rose)
  // Safety barriers, queue bays and prop trailers provide scale on the plaza.
  for(let j=0;j<9;j++){
   const a=10+j*3.36
   draw(3,s*7.91,.54,a,.11,1.12,.11,iron)
   draw(0,s*7.91,1.09,a,.1,.09,3.44,cream)
   if(j%2===0){
    draw(1,s*12.3,1.35,a,4.83,2.7,4.38,j%4?red:steel)
    draw(1,s*12.3,2.85,a,5.3,.39,4.86,cream)
    draw(0,s*9.84,1.56,a,.15,1.15,2.67,iron)
    draw(6,s*9.75,2.43,a,.21,.12,3.92,gold)
   }
  }
  for(let j=0;j<6;j++){
   const a=4+j*6.05
   draw(3,s*18.4,1.3,a,.59,2.62,.59,0x8d4524)
   draw(2,s*18.4,3.8,a,4.8,5.4,4.8,j%2?0x4d9b82:0x86b446)
   draw(3,s*8.41,2.72,a,.13,5.44,.13,iron)
   draw(1,s*8.41,5.5,a,.59,.84,.69,cream)
  }
 }
 draw(0,0,43.59,6.6,15.55,.52,3.6,iron)
 for(const s of [-1,1])draw(3,s*.72,43.1,6.6,1.28,.31,1.28,gold,0,0,PI/2)
 for(const x of [-2.76,0,2.76]){
  draw(3,x,.13,6.6,1.69,.28,1.69,red)
  draw(4,x,.29,6.6,1.53,1.53,.68,gold,0,PI/2)
 }
 // A pair of studio lamps mark the duck and brace beats, hung from trusses.
 for(const [at,y] of [[3.4,21],[7.6,40.85]]){
  draw(0,0,y,8.14,11.1,.24,.27,steel)
  for(let j=-3;j<=3;j++){
   const hot=abs(at-time)<.76
   draw(3,j*1.48,y-.31,8.13,.071,.66,.071,cream)
   draw(1,j*1.48,y-.79,8.13,.83,.58,.55,iron)
   draw(7,j*1.48,y-.81,7.85,.58,.31,.088,hot?red:gold)
  }
 }
 // Two distinct exits, measured against the same heights as the motion.
 draw(1,-3.25,.105,15.85,4.38,.45,6.3,0xe14b58)
 draw(0,-3.25,.145,20.5,4.38,.044,3.03,0xe14b58,0,.10956)
 for(let i=0;i<7;i++)draw(1,-3.25,.302,13.36+i*.77,4.21,.055,.61,i%2?0xff8276:0xf25c74)
 draw(0,3.25,4.108,15.39,4.38,.5,5.23,0x138c89)
 draw(0,3.25,2.118,22,4.38,.14,hypot(8,4.36),0x138c89,0,atan2(4.36,8))
 for(const a of [-1,1]){
  const x=3.25+a*2.06
  for(const v of [13.2,17.64])draw(0,x,2.13,v,.3,4.29,.3,iron)
  bar(draw,x,.1,13.2,x,4.01,17.64,.18,gold)
  bar(draw,x,4.42,18,x,.066,26,.13,cream)
 }
 for(let j=0;j<5;j++)draw(6,3.25,4.38,13.4+j*.98,3.65,.026,.123,cyan)
 draw(4,0,7.97,15.4,3.12,3.12,3.2,gold)
 for(const s of [-1,1]){
  draw(3,s*7.76,5.66,15.4,.21,11.32,.21,steel)
  bar(draw,s*7.76,9.31,15.4,s*5.9,11.25,15.4,.18,gold)
  draw(3,s*.85,10.17,15.4,.064,2.14,.064,iron)
 }
 draw(0,0,11.26,15.4,15.68,.26,.29,iron)
 draw(1,3.25,.006,27.03,4.36,.071,1.12,iron)
 for(let j=0;j<3;j++)draw(6,3.25,.045,26.68+j*.34,4.19,.027,.092,cyan)
 // Neon arcade, with a joystick marquee and the real first aisle behind it.
 draw(6,0,8.4,z+21,40,.16,46,0x25183a)
 draw(0,0,4.16,z+43,39.93,8.34,.13,purple)
 for(const side of [-1,1])draw(0,side*19.5,4.16,z+22,1,8.34,43,purple)
 draw(0,0,-.414,z+15,40,.78,36,iron)
 apron(batch)
 for(const s of [-1,1]){
  draw(1,s*12.24,4.56,z,14.42,9.46,3.6,purple)
  for(let j=0;j<5;j++)draw(6,s*(5.43+j*3.2),4.35,z-1.86,.17,8.53,.12,j%2?rose:cyan)
  for(let j=0;j<4;j++){
   const x=s*(7.18+j*3.2)
   draw(1,x,2.9,z-2.21,2.56,5.7,1.2,iron)
   draw(6,x,3.72,z-2.85,2.08,2.01,.11,j%2?rose:cyan)
   for(let a=-1;a<=1;a++)draw(0,x+a*.52,3.68+.21*cos(a*3+clock*3),z-2.93,.39,.39,.1,purple)
   draw(1,x,2.08,z-2.94,2.42,.27,.67,gold)
  }
  draw(6,s*4.94,2.96,z-2.15,.22,5.94,.28,cyan)
  draw(0,s*5.2,6.93,z-2.31,.39,3.32,.4,iron,0,0,-s*.25)
  draw(2,s*5.6,8.5,z-2.3,1.53,1.53,1.53,red)
 }
 draw(1,0,7.46,z-1,11,4.1,3.28,purple)
 draw(6,0,5.47,z-2.65,10.49,.23,.21,rose)
 sign({x:0,y:7.12,z:z-2.68,yaw:0},'霓虹游戏厅',8.52,purple)
 for(let j=-7;j<=7;j++)draw(7,j*.61,8.86,z-2.68,.25,.25,.25,(j+Math.floor(5*clock))%3?gold:cyan)
}
function inkColor(s){return s>0?red:steel}
