import {deckFrom,surface,dishAt,padSide} from './attractions.mjs'
import {terrain} from './tracks.mjs'
import {article,model} from './articles'
const {sin,cos,PI,hypot,abs,max,min}=Math
const tint=[,,0xf6912a,0xd84828,0x1593a6,0x156297,0x008da1,0x963826,0x562bb6]
const gold=0xffbc28,milk=0xfff3ce,ink=0x232443,mint=0x39efca,pink=0xff4580
const role=[,,,'dim','picnic','hoops','diver','camera','ticket']
const sides=[-1,1]
export function switchView(f,t,q,a,time){
 const x=a.op==='左'?1.79:-1.79
 const h=.34+.18*sin(time*3.6+a.m)
 f(1,x,.042,0,2.3,.085,1.3,tint[t.id])
 for(const s of sides)f(6,x+1.1*s,.113,0,.06,.08,1.41,gold)
 f(4,x,.131,0,1.21,1.21,.54,gold,0,PI/2)
 article(model(f,x,h+.15,0,1.49),a.role||role[t.id],a.j,time)
 for(const s of sides)f(7,x+s*.82,h,0,.087,.087,.087,milk)
}
function deck(batch,t,path,o,h,now,r,eye,block){
 const {kind,i,k}=o
 const at=(m,l=0)=>{
  const a=path.point(m,l)
  return {...a,y:terrain(t,{...a,m,k,i})}
 }
 const p=at(o.m)
 const color=tint[t.id],water=['float','jet','lily'].includes(kind)
 const rival=o.owner!=null&&o.owner!==r.slot
 if(t.id===3&&o.activated&&kind!=='foam')for(let j=0;j<6;j++){
  const a=dishAt(o,now,j)
  if(!a)continue
  const pos=at(o.m+a.along,a.side)
  if(block(pos))continue
  const plate=batch.local(pos)
  plate(3,0,a.y,0,.94,.069,.94,milk,0,0,a.tilt)
  plate(2,0,a.y+.16,0,.65,.19,.44,j%2?0xe14e22:0x238244,0,0,a.tilt)
 }
 if(kind==='foam'&&t.wash)for(let j=0;j<36;j++){
  const pos=at(23+j%5,3.11*sin(7.4*j))
  if(block(pos))continue
  batch.local(pos)(7,0,.12+.12*sin(j+4*now),0,.76,.45,.71,j%3?0xd4eeff:milk)
 }
 const active=now-o.activated
 const fold=active>=0&&active<1?sin(PI*active):0
 const hue=rival?mint:gold
 if(kind==='ribbon'&&t.ticket!=null&&!block(p)){
  const reel=batch.local(p)
  for(const s of sides){
   reel(3,s*2.55,1.15,0,2.19,.58,2.19,0x59264e,0,0,PI/2)
   for(let j=0;j<9;j++){
    const a=j*PI*2/9+now*2.6
    reel(7,2.24*s,1.15+.79*sin(a),.79*cos(a),.19,.19,.19,hue)
   }
  }
 }
 if(kind==='panel'&&t.wall==null||kind==='prize'&&k!==t.zones[i].pick)return
 if(kind!=='roof'&&hypot(p.x-r.p.x,p.z-r.p.z)<33&&!block(p)){
  const f=batch.local(p)
  const flat=.15+.06*sin(now*4)
  if(water){
   for(let j=0;j<4;j++)f(4,0,.07,j*.1,1+j*.87,1+j*.87,.57,j%2?mint:milk,0,PI/2)
   for(let j=0;j<20;j++){
    const u=(now*1.4+j/20)%1
    f(7,sin(j*2.4)*(.3+u),.13+u*(.46+2.4*fold),cos(j*2.4)*u,.14,.22,.14,j%2?mint:0xb0ebff)
   }
  }else if(kind==='drum'){
   f(3,0,.27,0,3.41,.55,3.41,color)
   f(3,0,.56-.27*fold,0,3.32,.095,3.32,milk)
   f(4,0,.61,0,3.65,3.65,.84,hue,0,PI/2)
  }else if(kind==='wire'){
   for(const s of sides){
    f(0,s*3.41,4,0,.18,8,.18,ink)
    f(0,.49*s,4.79,0,.046,6.25,.046,gold)
   }
   f(0,0,7.74,0,7.29,.28,.27,ink)
   f(1,0,1.68,0,1.73,.12,.15,hue)
  }else{
   if(kind==='counter'||kind==='tray'){
    for(const s of sides)for(const h of sides)f(3,.89*s,.23,.57*h,.42,.22,.42,ink,0,0,PI/2)
    f(1,0,.36,0,2.9,.23,1.42,0xb87731)
    for(let j=-2;j<=2;j++)f(3,.53*j,.57,0,.49,.29,.49,0xeab06b)
   }
   f(1,0,.093,0,4.26,.23,1.79,ink)
   f(1,0,flat,0,4.04,.18,1.61,color,0,-.19-.35*fold)
   f(6,0,flat+.22,.53,4.02,.07,.25,hue)
   if(t.id===3)for(const s of sides){
    f(3,1.43*s,.41,0,.94,.095,.94,milk)
    f(2,1.43*s,.49,0,.69,.22,.69,0xd4602b)
   }
   if(t.id===8)for(let j=-3;j<=3;j++)f(1,.47*j,flat+.15,-.24,.38,.09,.57,j%2?milk:pink)
  }
 }
 // Cut only the sections blocking this eye. Geometry and support use the
 // same world positions on bends, for both high and low racers.
 // A rising board ahead of this runner is ground, not a camera blocker.
 // The other viewport can still cut the same boards from below.
 const onRoof=kind==='roof'&&r.nav.i===i&&r.nav.k===k&&
  (r.high===o||r.p.y>=terrain(t,r.nav)+surface(o,r.nav.m,now)-.19)
 for(let m=deckFrom(o);m<o.end;m+=1){
  const x=padSide(o,m),a=at(m,x)
  if(hypot(a.x-r.p.x,a.z-r.p.z)>34)continue
  const y=surface(o,m,now),top=a.y+y
  if(!onRoof&&top>r.p.y+.57&&block(a,2.69))continue
  if(!onRoof&&r.flight&&hypot(a.x-r.p.x,a.z-r.p.z)<6)continue
  const f=batch.local(a)
  const groundSlope=kind==='roof'?terrain(t,{i,k,m:m+.5})-terrain(t,{i,k,m:m-.5}):0
  const slope=Math.atan(groundSlope+surface(o,m+.5,now)-surface(o,m-.5,now))
  if(t.id===4){
   if((Math.floor(m)-Math.ceil(deckFrom(o)))%2===0){
    f(3,0,y-.19,0,4.64,.38,3.31,0x45855b)
    f(3,0,y,0,4.42,.077,3.14,0x98cb59)
    f(7,-1.49,y+.058,0,.31,.105,.3,0xd1f7ef)
    for(const sign of sides){
     f(3,1.62*sign,y*.5,0,.29,y,.28,0x357f98)
     for(let j=0;j<4;j++)f(7,1.62*sign+sin(now*6+j)*.13,(now*3+j*.7)%y,cos(now*3+j)*.19,.19,.36,.23,mint)
    }
   }
   continue
  }
  if(t.id===6){
   // Floating pontoons pivot with the same hinge used for player contact.
   for(const s of sides){
    f(3,1.91*s,y-.17,0,.46,1.13,.46,0xf27621,0,PI/2-slope)
    f(3,1.91*s,y-.17,0,.472,.16,.472,milk,0,PI/2-slope)
    f(6,1.46*s,y+.028,0,.079,.033,.92,mint,0,-slope)
   }
   f(1,0,y-.094,0,3.68,.19,1.07,Math.floor(m)%2?0x29829d:0x46bdc5,0,-slope)
   if(Math.floor(m)%5===0)for(const s of sides)for(let j=0;j<7;j++)f(7,2.03*s+.19*sin(j*2),(.3+now*2.1+j*.28)%y,.16*cos(j),.146,.39,.14,mint)
   f(0,0,.018,0,4.49,.032,1.27,0x339cc5)
   continue
  }
  if(t.id===8){
   f(1,0,y-.078,0,4.48,.16,1.2,Math.floor(m/3)%2?0xffcc49:0xff577a,0,-slope)
   for(const s of sides){
    f(3,2.02*s,y+.017,0,.26,.026,.27,0x643273)
    f(6,1.72*s,y+.029,0,.067,.031,1.08,milk,0,-slope)
   }
   if(Math.floor(m)%3===1){
    for(let j=-4;j<=4;j++)f(0,j*.36,y+.038,0,.17,.041,.055,ink)
    f(3,0,y-.49,0,.85,4.55,.85,ink,0,0,PI/2)
   }else for(let j=-4;j<=4;j++)f(0,j*.14,y+.024,0,.056+j%2*.027,.045,.48,ink)
   continue
  }
  if(kind==='wire'){
   if(m<o.m+11)f(0,0,y-.1,0,4.53,.12,1.04,ink)
   f(1,0,y-.12,0,4.5,.26,1.21,0x654839)
   for(const s of sides){
    f(0,2.13*s,y+.11,0,.14,.14,1.2,gold)
    if(!(Math.floor(m)%4))f(0,2.13*s,(7.88+y)/2,0,.047,7.88-y,.047,ink)
   }
   continue
  }
  const plate=kind==='ribbon'&&m%3===0?milk:kind==='roof'?0x743530:color
  f(0,0,y-.105,0,4.52,.21,1.22,plate,0,-slope)
  f(0,0,y-.019,0,4.38,.039,.93,water?0x66ccd0:t.id===3?0xd59c5f:plate,0,-slope)
  for(const s of sides){
   f(6,2.12*s,y+.011,0,.091,.039,1.13,hue,0,-slope)
   if(!(Math.floor(m)%5)){
    if(y>.18)f(0,s*2.13,y*.45,0,.123,y*.91,.139,ink)
    if(water)f(3,2.11*s,y-.26,0,.54,.86,.54,0xff7047,0,PI/2)
   }
  }
  if(t.id===5&&Math.floor(m)%2){
   const s=o.side
   f(1,s*2.89,y+.14,0,1.2,.29,2.12,0x273562)
   f(1,s*2.89,y+.43,.0,.79,.24,1.08,0xe66b21)
   f(1,s*3.29,y+.72,.0,.18,.88,1.08,0xffbc52)
  }
  if(kind==='counter'&&Math.floor(m)%2){
   f(3,1.79,y+.11,0,.53,.1,.53,milk)
   f(2,1.79,y+.22,0,.41,.18,.36,0xd44122)
  }
  if(kind==='climb')for(let j=-1;j<=1;j++)f(2,j*1.18+.25*sin(m),y+.031,.12,.32,.16,.23,j?gold:mint)
  if(kind==='stand'||kind==='vault'||kind==='counter')f(0,0,y-.152,-.47,4.47,.044,.13,milk)
  if(kind==='ribbon'||kind==='prize')for(const s of sides)f(0,1.73*s,y+.01,0,.18,.02,.51,milk)
 }
}
function moving(f,id,u,now){
 if(id===4||id===6){
  for(let j=-5;j<=5;j++)f(7,j*.19,.32+.23*sin(j*3+now*8),0,.26,.97,.28,j%2?0x77daee:mint)
  f(3,0,.17,0,.63,.34,.63,ink)
 }else if(id===3){
  for(let j=0;j<4;j++)f(3,0,.31+.13*j,0,1.29-j*.13,.085,1.21,milk,0,0,sin(now*6+j)*.26)
 }else if(id===5){
  for(const s of sides)f(0,.68*s,.5,0,.09,1,.11,ink)
  for(let j=-2;j<=2;j++)f(1,j*.36,.89,0,.37,.18,.23,j%2?milk:0xfa3a2a)
 }else{
  f(1,0,.62,0,1.41,.85,.76,tint[id])
  for(const s of sides)f(3,.49*s,.19,0,.32,.78,.32,ink,0,PI/2)
  article(model(f,0,1.1,0,1.44),id===7?'camera':'ticket',0,now)
 }
}
export function attractions(batch,t,r,g,eye){
 const {p}=r,now=g.time
 function block(a,size=1.2){
  const x=eye.x-p.x,z=eye.z-p.z
  const u=max(0,min(1,((a.x-p.x)*x+(a.z-p.z)*z)/(x*x+z*z||1)))
  return hypot(a.x-p.x-u*x,a.z-p.z-u*z)<size
 }
 for(const q of t.zones){
  if(abs(q.i-r.nav.i)>1)continue
  for(const path of q.paths)for(const o of path.pads||[])deck(batch,t,path,o,o.h,now,r,eye,block)
 }
 for(const a of t.crosses||[]){
  if(!a.pos||now-a.start>4.7||hypot(a.pos.x-p.x,a.pos.z-p.z)>34||block(a.pos))continue
  const f=batch.local(a.pos)
  if(t.id===4&&(a.i===11||a.i===12)){
   f(1,0,.34,0,1.39,.53,.76,0xcd7743)
   for(const side of sides)f(3,.5*side,.164,0,.27,.83,.27,ink,0,PI/2)
   for(let j=0;j<4;j++)article(model(f,.46*sin(j*4),.76,.13*cos(j*3),.85),'balloons',j,now)
  }else if(t.id===5&&a.i>=10&&a.i<=11){
   const h=.5+.27*abs(sin(a.u*PI*3))
   f(2,0,h,0,1.12,1.12,1.12,0xf96b16)
   for(let j=0;j<3;j++)f(4,0,h,0,1.18,1.18,.73,ink,j*1.04,a.u*8)
   f(2,0,.04,0,1.19,.049,1,0x335064)
  }else if(t.id===7&&a.i<8){
   f(1,0,.61,0,1.82,1.22,.26,0xad522d,0,0,a.u*.3)
   for(const s of sides){
    f(0,.71*s,.61,-.14,.081,1.29,.13,gold)
    f(3,.61*s,.144,0,.26,.53,.26,ink,0,PI/2)
   }
   f(0,0,.68,-.18,1.23,.09,.09,milk,0,0,-.46)
  }else if(t.id===4&&a.i>=13){
   f(1,0,.42,0,2.1,.73,.67,0x934224)
   for(let j=-1;j<=1;j++){
    const x=j*.62
    f(3,x,.98,0,.065,1.91,.065,milk,0,0,-.17)
    f(1,x+.17,1.83,0,.29,.56,.087,gold,0,0,-.17)
   }
  }else moving(f,t.id,a.u,now)
  if(a.u===0)for(let j=1;j<=6;j++)f(7,-a.dir*j*.9,.058,0,.76,.054,.63,0xffac37)
 }
 for(const b of t.balls||[]){
  if(!b.pos||hypot(b.pos.x-p.x,b.pos.z-p.z)>34||block(b.pos))continue
  const f=batch.local(b.pos)
  if(b.phase===3)moving(f,t.id,1,now)
  else{
   const s=b.phase===0?.81:.55
   f(2,0,0,0,s,s,s,b.phase===0?0xee5b19:milk)
   if(b.phase===0)for(let j=0;j<3;j++)f(4,0,0,0,s*1.04,s*1.04,.31,ink,j*1.04,now*6)
   if(b.phase===1)f(5,0,0,-.39,.84,.91,.74,milk,0,PI/2)
   for(let j=0;j<5;j++)f(7,0,0,-.27*j,.15,.15,.24,j%2?gold:mint)
  }
 }
}
export function harness(f,r){
 if(r.trick!=='wire'||r.time-r.trickAt>1.12||r.grounded||r.flight)return
 for(const s of sides){
  f(0,s*.32,3.36,0,.043,5.52,.043,0xffd965)
  f(1,s*.31,.57,0,.09,.08,.65,0x422c32)
 }
}
