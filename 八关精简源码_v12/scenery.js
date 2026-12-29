import {arcadeFloor} from './midway-games.mjs'
import {role} from './cast.mjs'
import {distance,offset} from './tracks.mjs'
const {PI,sin,cos,abs,ceil,atan2}=Math
const gold=0xffc563,cream=0xfff0dc,wood=0x69302d,red=0xd83733,light=0xd3f7ec,deep=0x143651,pink=0xeb488c
function walls(t,q){
 const corners=q.boundary||[[q.box[0],q.box[1]],[q.box[2],q.box[1]],[q.box[2],q.box[3]],[q.box[0],q.box[3]]]
 const tiles=[]
 const doors=t.id===3?[q.route.point(0),q.route.point(q.route.len)]:null
 for(let j=0;j<4;j++){
  const [x,z]=corners[j],[x2,z2]=corners[(j+1)%4],l=Math.hypot(x2-x,z2-z),n=ceil(l/4.6)
  for(let k=0;k<n;k++){
   const m=(k+.5)/n,p={x:500+x+(x2-x)*m,y:0,z:500+z+(z2-z)*m,yaw:atan2(z-z2,x2-x)}
   let w=l/n
   if(doors){
    // Split the panels at the real lintel, including on the reverse side.
    const door=doors.find(d=>distance(p,d)<w/2+3.95)
    if(door){
     const d=distance(p,door),cut=3.95+w/2-d
     if(cut>=w)continue
     p.x+=(p.x-door.x)*cut/(2*d);p.z+=(p.z-door.z)*cut/(2*d)
     w-=cut
    }
   }else{
    const nearest=t.project(p.x,p.z,q.i,0)
    if(nearest&&nearest.gap<6.42)continue
   }
   tiles.push({...p,k,w:w+.08})
  }
 }
 return tiles
}
export function building(batch,t,q,hero,time,palette,eye){
 const [ground,main,trim,edge]=palette,id=t.id
 if(q.wet)return
 q.tiles??=walls(t,q)
 for(const a of q.tiles){
  if(distance(a,hero)>46)continue
  if(id===3&&eye){
   const u=sin(a.yaw),v=cos(a.yaw)
   if(((hero.x-a.x)*u+(hero.z-a.z)*v)*((eye.x-a.x)*u+(eye.z-a.z)*v)<0)continue
  }else if(distance(a,hero)<5.4)continue
  const f=batch.local(a),w=a.w
  if(id===4){
   f(1,0,.58,0,w,1.15,1.13,0x477a41);f(1,0,1.11,0,w,.34,1,0x83bd56)
   if(a.k%2){
    f(3,0,1.65,0,.48,3.5,.48,0x774c2f)
    for(let j=0;j<3;j++)f(2,1.1*sin(j*4),3+j*.76,.5*cos(j*4),3.2,3,3.2,j%2?0x679f43:0x2e7944)
   }
   continue
  }
  if(id===8){
   f(0,0,10.8,0,w,7.34,.21,0x201337)
   f(6,0,11.98,0,w,.18,.4,a.k%2?pink:0x43cfff)
  }
  f(0,0,3.54,0,w,7.3,.21,id===3?0xe5b77d:id===5?0xbbe4e4:id===7?0x594e60:edge)
  f(1,-w/2,3.6,0,.24,7.24,.52,edge)
  f(0,0,.62,0,w,1.23,.35,edge)
  f(6,0,1.21,0,w,.08,.39,trim)
  f(6,0,6.3,0,w,.12,.44,trim)
  if(id===3){
   f(0,0,3.13,0,w*.8,3.28,.29,wood)
   f(0,0,3.13,0,w*.72,2.95,.32,0xefcea1)
   for(let j=-2;j<=2;j++)f(0,j*.52,3.14,0,.078,3.24,.36,wood)
   for(const s of [-1,1])f(0,0,3.1+s,0,3.23,.08,.4,wood)
   f(1,0,5.48,0,w,.6,.69,red)
   f(0,0,5.1,0,w,.11,.75,gold)
  }else if(id===5||id===6){
   f(0,0,3.62,0,w*.9,3.9,.32,id===5?0x679baa:0x2097ae)
   f(0,0,3.6,0,.12,4.14,.41,cream)
   for(const s of [-1,1])f(0,0,3.62+s*1.99,0,w,.16,.42,cream)
  }else if(id===7){
   for(let j=0;j<5;j++)f(0,(j-2)*.78,4.7,0,.4,1.4,.39,j%2?gold:deep,0,0,.31)
   f(0,0,2.42,0,w,.92,.35,q.i===9?0x28bf61:0x45405b)
  }else{
   for(let j=0;j<5;j++)f(6,(j-2)*.73,2.32+.25*sin(j*3+a.k+time),0,.32,1.78+sin(j*3+a.k+time),.35,j%2?trim:pink)
  }
 }
}
export function feature(f,id,i,t,j){
 if(id===4){
  if([1,5,11,12].includes(i)){
   f(3,0,1.55,0,.1,3.1,.1,cream)
   f(5,0,3,0,3.94,1.35,3.94,j%2?red:gold)
   f(3,0,.92,0,2,.15,2,cream)
  }
  if(i===6||i===14||i===15){
   f(3,0,.31,0,3,.63,3,cream);f(3,0,.66,0,2.77,.08,2.77,0x3ac4da)
   for(let k=0;k<9;k++){
    const h=(k*.33+t*2)%2.7
    f(7,.49*sin(k*11),.83+h,.41*cos(k*11),.22,.4,.22,0x81eefc)
   }
  }
 }else if(id===5){
  if(i===11||i===12){
   f(1,0,.99,0,2.11,.13,3.5,0x27828b);f(0,0,1.26,0,2.12,.37,.04,cream)
   f(2,0,1.28+abs(sin(4*t))*.7,sin(t*4)*1.3,.24,.24,.24,gold)
   for(const s of [-1,1])f(0,.78*s,.5,0,.14,.91,2.1,deep)
  }else if(i===15||i===9){
   for(let k=-1;k<=1;k++){
    f(2,k*.55,.4,0,.45,.79,.45,cream);f(3,k*.55,.78,0,.24,.27,.24,red);f(2,k*.55,.99,0,.34,.37,.34,cream)
   }
  }else{
   for(let j=0;j<3;j++){f(1,(j-1)*.92,1.23,0,.87,2.44,.61,j%2?0x356790:0x408f9e);f(0,(j-1)*.92,1.8,-.32,.31,.15,.055,cream)}
  }
 }else if(id===6){
  f(1,0,1.04,0,1.83,2.12,1.12,0x55b8c5)
  f(4,0,1.18,-.59,1.43,1.43,1.5,gold)
  f(2,.21*sin(t),1.25,-.71,.65,.37,.21,0xfa8355)
 }else if(id===7){
  if(i===9||i===16){
   f(0,0,2.3,0,4.2,4.61,.18,i===9?0x30b86e:0xb76c3f)
   for(const s of [-1,1])f(0,1.8*s,2.3,0,.14,5,.3,deep)
   if(i===16)for(let k=0;k<5;k++)f(7,.45*sin(k*4),.8+((t*3+k)%3),-.72,.71,1.8,.9,k%2?red:gold)
  }else{
   f(1,0,1.3,0,2.3,1.36,.33,deep);f(0,0,1.41,-.2,2.14,.89,.12,0x69ada3)
   for(const s of [-1,1])f(3,.87*s,.48,0,.12,1,.11,deep)
   f(7,.84,1.74,-.27,.14,.14,.14,red)
  }
 }else if(id===8){
  f(1,0,.69,0,1.62,1.37,1.48,j%2?pink:0x138493)
  f(2,0,2,0,1.76,1.65,1.76,0x75a6df)
  for(let k=0;k<7;k++)f(2,.64*sin(k),2+.51*cos(2*k),.64*cos(k),.56,.56,.56,k%2?gold:pink)
  f(3,0,2.85,0,1.23,.18,1.23,gold)
  f(1,0,.49,-.74,.8,.42,.09,deep)
 }
}
// Reactions travel with the character, even when the other player's camera is far away.
export function reaction(f,id,i,age){
 const t=age,k=Math.max(0,1-t/1.8),turn=t*5
 if(t<0||!k)return
 if(id===3){
  if(i===9||i===10){
   f(0,0,.36,-.76,.49,.055,1.22,red,0,.14*sin(turn),0)
   for(let j=0;j<5;j++)f(3,sin(j*3)*t,1+t*(3.6-2.7*t),cos(j*4)*t,.54,.06,.54,cream,j,t*8)
  }else if(i===13){
   for(let j=0;j<7;j++)f(2,.34*sin(j),.83+.073*sin(turn+j),.26*cos(j),.15,.46,.16,gold)
  }else{
   f(3,0,.92,.13,.74,.074,.74,cream,0,0,.23*sin(turn))
   for(let j=0;j<3;j++)f(2,.2*sin(j*2),1.08,.13+.2*cos(j*2),.24,.23,.24,j===1?red:gold)
  }
 }else if(id===4){
  if(i===2){
   for(const s of [-1,1])f(0,s*.31,.53,-.16,.12,.67,.88,0x8ebe4a,0,.34,s*.21)
   f(0,0,.47,-.54,.81,.74,.12,0xffeecc)
  }else{
   f(4,0,.49,0,1.26,1.26,3.8,0xff6b36,0,PI/2)
   for(let j=0;j<8;j++)f(7,.53*cos(j*3),.7+(j*.35+t)%1.12,.55*sin(j*3),.09,.14,.09,0x5ceaff)
  }
 }else if(id===5){
  if(i>=10&&i<=12){
   for(let j=0;j<3;j++){
    const a=turn+j*2.09
    f(2,.88*sin(a),.55+.61*abs(cos(a*2)),.82*cos(a),.35,.35,.35,[0xef7e25,cream,0xdafb32][j])
   }
  }else{
   f(3,0,.96,.13,.52,.49,.52,cream,0,0,.21*sin(turn))
   f(3,0,.89,.13,.54,.12,.54,red,0,0,.21*sin(turn))
  }
 }else if(id===6){
  for(let j=0;j<4;j++)f(2,.68*sin(turn+j*1.57),.55+.41*sin(j),.69*cos(turn+j*1.57),.23,.19,.54,gold,turn+j*1.57)
 }else if(id===7){
  f(0,0,.92,0,.88,.35,.079,deep)
  f(0,0,1.14,.04,.91,.13,.095,cream,0,0,.41*abs(sin(turn)))
  for(let j=-2;j<=2;j++)f(0,j*.17,1.14+j*.052*abs(sin(turn)),-.011,.083,.124,.023,deep,0,0,.6)
 }else{
  for(let j=0;j<7;j++)f(0,.23*sin(j+t*8),.42+.11*sin(2*j+t*8),-.52-j*.204,.26,.04,.26,j%2?pink:gold,0,.3*sin(turn+j))
 }
}

// Place scenery on a fixed world grid so split views share the same audience.
export function surroundings(batch,t,r,now,wet,{tree,arcade,staff,house,fish}){
 const {id}=t,hero=r.p,{draw,local}=batch,spacing=8
 const cx=Math.round(hero.x/spacing),cz=Math.round(hero.z/spacing)
 const indoor=id!==4&&!wet,roof=id===8?6:0
 if(indoor){
  const ceiling=[,,,0x884737,0,0x284564,0x184057,0x303347,0x25183a][id]
  // The exterior view supplies its own roof, ending at the entrance.
  if(!r.portal)draw(6,cx*8,8.4+roof,cz*8,112,.15,112,ceiling)
 }
 t.lots??=new Map()
 for(let a=cx-5;a<=cx+5;a++)for(let b=cz-5;b<=cz+5;b++){
  const x=a*8,z=b*8,d=Math.hypot(hero.x-x,hero.z-z)
  if(d>43)continue
  const j=(a*713+b*139+a*b*37)%181,alt=j%2
  if(indoor){
   const lamp=id===8?(alt?pink:0x4affff):id===3?0xffd88c:0xe1faff
   const beam=id===3?wood:deep
   draw(0,x,7.97+roof,z,8.1,.45,.31,beam)
   draw(0,x,8.03+roof,z,.31,.43,8.06,beam)
   draw(6,x,7.7+roof,z,7.93,.09,.12,lamp)
   if(id===3){
    if(d<6.6&&(hero.y>1.26||r.high))continue
    draw(3,x,7.16,z,.05,1.8,.05,wood)
    draw(2,x,6.08,z,1.55,1.38,1.55,red)
    for(const s of [-1,1])draw(3,x,6.09+s*.61,z,.89,.14,.89,gold)
    draw(7,x,6.13,z,1.59,.27,1.59,0xffa43f)
    draw(3,x,5.13,z,.17,.55,.17,gold)
   }else if(id===5){
    draw(0,x,6.95,z,.055,2,.055,deep)
    draw(5,x,5.77,z,.99,.72,.99,alt?0x2f6aab:0xe89522)
    draw(7,x,5.43,z,.87,.07,.87,cream)
   }else if(id===8){
    draw(4,x,6.81+roof,z,3.1,3.1,4,lamp,0,Math.PI/2)
    draw(7,x,6.81+roof,z,1,1,1,alt?0xffd73c:pink)
   }else{
    draw(6,x,7.56,z+3,4,.21,.63,lamp)
    if(id===7)for(const s of [-1,1])draw(0,x,7.46,z+2*s,8,.11,.15,deep,0,0,s*.1)
   }
  }else if(wet){
   draw(6,x,7.8+.26*sin(now+a+b),z,8.2,.18,8.2,alt?0x42bacc:0x52bfcd)
   if(alt&&d<23)fish(local({x,y:4.6+sin(now*.5+j),z:z+sin(now*.3+j)*3,yaw:j}),gold,now)
  }
  if(id===3)continue
  const key=a*1000+b
  if(!t.lots.has(key)){
   let clear=true
   // Keep scenery off all the branches, even across a zone boundary.
   for(const dx of [-2,2])for(const dz of [-2,2]){
    const n=t.project(x+dx,z+dz,10,20)
    if(n&&n.gap<6.2)clear=false
   }
   t.lots.set(key,clear)
  }
  if(!t.lots.get(key)||d<7)continue
  const f=local({x,y:wet?-5.4:id===8?arcadeFloor(x,z):0,z,yaw:Math.PI/2*(j%4)})
  if(id===4){
   tree(f,j)
   for(let k=0;k<4;k++)f(2,1.55*cos(k),3.4+k*.74,1.35*sin(k),4.53,3.9,4.65,k%2?0x609439:0x408248)
   f(3,0,2,0,.73,4,.73,wood)
   for(let k=0;k<6;k++)f(2,2*sin(k),.39,2*cos(k),1.92,1.14,1.92,0x58913f)
  }else if(id===5){
   for(let k=0;k<4;k++){
    f(0,0,.45+.82*k,k-1.5,6.1,.93,1.14,k%2?deep:0x31547f)
    for(let m=-2;m<=2;m++){
     const h=1.2+k*.82+.04*sin(now*6+j+m)
     f(1,m,h,k-1.5,.61,.66,.56,[gold,0x179090,cream,red][(j+m+2+k)%4])
     f(2,m,h+.54,k-1.5,.52,.55,.52,0xf9b786)
     f(2,m,h+.71,k-1.5,.58,.26,.56,wood)
    }
   }
   f(0,0,4.1,2,6.1,.59,.22,alt?red:0x1877b0)
   for(let k=-3;k<=3;k++)f(6,k*.83,4.11,1.86,.31,.46,.1,cream,0,0,.36)
  }else if(id===6){
   if(wet){
    f(2,0,1,0,5,3.41,4.23,0x2c6785)
    for(let k=0;k<9;k++){
     const h=1.4+2*abs(sin(k*j))
     f(2,1.65*sin(k),1+h*.48,1.65*cos(k),.42,h,.52,k%2?0xfc8070:0x24bca9,0,0,.37*sin(now+k))
    }
   }else{
    f(3,0,3.2,0,4.4,6.4,4.4,0x239ab7)
    for(const h of [.35,6.13])f(3,0,h,0,4.75,.76,4.75,deep)
    for(let k=0;k<8;k++)f(2,2.2*sin(k),1+k*.55,2.2*cos(k),.59,.44,.85,alt?gold:cream,k)
   }
  }else if(id===7){
   house(f,j,alt?0x9d6360:0x376791)
   f(1,0,3.3,2.15,4.36,6.54,.15,alt?0x486d82:0x617d4e)
   for(const s of [-1,1])f(0,s*2.21,3.51,2.15,.17,7.1,.2,gold)
  }else{
   for(const s of [-1,1])arcade(local({x:x+s*1.69,y:0,z,yaw:b%2?Math.PI:0}),j+s,now)
   f(1,0,3.35,0,5.7,1.38,.32,deep)
   for(let k=-4;k<5;k++)f(6,k*.57,3.32,0,.32,.63+.43*sin(now*3+k),.36,k%2?pink:0x36f5d8)
   for(const s of [-1,1])f(6,s*2.78,3.52,0,.13,7,.22,alt?pink:0x47e7f3)
  }
  if(!wet&&d<24&&alt&&id!==5&&!t.zones[r.nav.i].wet)staff(local({x:x+3,y:0,z:z+.6,yaw:j}),id,role(id,id===6?8:[0,2,5,7,12,15,17][j%7]),j,now)
 }
}
