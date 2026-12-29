import {bankBubbles} from './channel.mjs'
import {armDots,profile,limit} from './ocean.mjs'
import {clamp} from './sim.mjs'
const {sin,cos,PI,abs,hypot,max,min}=Math
const ivory=0xfff0c9,navy=0x12293d,coral=0xfa5e56,gold=0xffbf36,mint=0x73ffe3
function eyes(f,x,y,z,size){
 for(const j of [-1,1]){
  f(2,j*x,y,z,size,size,size,ivory)
  f(2,j*x,y,z-size*.31,size*.66,size*.68,size*.64,navy)
  f(7,j*x-.05*size,y+.15*size,z-size*.6,size*.19,size*.21,size*.17,0xffffff)
 }
}
function fan(f,x,y,z,size,col,seed){
 for(let j=-2;j<=2;j++){
  const u=j*.37+.1*sin(seed+j*5),h=size*(1-.075*abs(j))
  f(3,x-h*.46*sin(u),y+h*.46*cos(u),z+j*.036,h*.15,h,h*.15,col,0,0,u)
  f(2,x-h*.92*sin(u),y+h*.92*cos(u),z+j*.036,h*.16,h*.21,h*.16,col)
  if(j%2)f(3,x-h*.56*sin(u)+j*.15*h,y+h*.57,z,.11*h,.45*h,.12*h,col,0,0,-j*.55)
 }
}
function creature(batch,o,now,fish){
 const f=batch.local(o),t=now+o.phase,k=o.kind,W=o.w*2,H=o.h*2,D=o.l*2
 if(k==='shoal'){
  for(let j=0;j<23;j++){
   const a=t*1.2+j*2.38
   const p={x:o.x+1.22*sin(a),z:o.z+1.1*cos(a),y:o.y+1.91*sin(j*.62+t*.53)}
   fish(batch.local(p,a+1.57),j%4?0x90dbe5:gold,t)
  }
 }else if(k==='puffer'){
  f(2,0,0,0,W,H,D,0xffad22)
  f(2,0,-.34,-.18,W*.91,H*.73,D*.93,ivory)
  for(let j=0;j<17;j++){
   const a=j*PI/8
   f(5,o.w*sin(a),o.h*cos(a),0,.24,.49,.24,0xdf6634,0,0,-a)
  }
  eyes(f,.4,.21,-o.l*.84,.53)
  f(4,0,-.14,-o.l-.09,.44,.37,1,coral)
 }else if(k==='jelly'||k==='octopus'){
  const squid=k==='octopus',color=squid?0xcc4a80:0x9868f7
  f(2,0,.66,0,W,H*.62,D,color)
  f(2,0,.19,0,W*1.04,.51,D*1.04,squid?0xf36a8f:0xfd92df)
  const age=now-o.ink
  if(age<2.1)for(let j=0;j<13;j++){
   const d=sin(age*1.49)*(.95+.45*sin(j))
   f(2,sin(j*3)*age*.62,cos(j*5)*age*.58,-age*2.35+sin(j),d,d,d,0x29153e)
  }
  if(!squid)f(4,0,.21,0,W*1.05,D*1.05,1,mint,0,PI/2)
  eyes(f,.39,.62,-o.l+.04,.47)
  for(let j=0;j<8;j++){
   const a=j*PI/4,sw=sin(t*3+a)*.29
   f(2,sin(a)*o.w*.71,-.71,cos(a)*o.l*.71,squid?.48:.13,1.96+sw,squid?.45:.13,color,0,sw*.4,sw)
   f(7,sin(a)*o.w*.71+sw,-1.57-sw*.5,cos(a)*o.l*.71,.15,.16,.15,squid?0xffc4ac:mint)
  }
 }else if(k==='cheek'){
  f(2,0,0,0,W,H,D,0x2e5c89)
 }else if(k==='whale'||k==='jaw'){
  const jaw=k==='jaw'
  f(2,0,0,0,W,H,D,jaw?0x70abc9:0x23558b)
  f(2,0,jaw?.43:-.81,-.16,W*.89,H*.55,D*.92,0xd6f8f7)
  for(const j of [-1,1]){
   if(!jaw){
    f(2,j*3.1,-.05,-1.69,.57,.57,.57,ivory)
    f(2,j*3.1,-.03,-1.87,.34,.34,.34,navy)
    f(2,j*5,0,.17,3.5,.46,1.32,0x346e9d,0,0,j*.48*sin(t*2))
   }
  }
  for(let j=-6;j<=6;j++)f(2,j*.49,jaw?.79:-1.34,-1.26+.016*j*j,.38,.53,.27,ivory)
 }else if(k==='kelp'){
  for(let j=0;j<3;j++){
   f(3,(j-1)*.34,0,0,.12,H,.13,0x115e46)
   for(let s=-4;s<=4;s++){
    f(2,(j-1)*.42,s*1.42,s%2*.37,.28,2.5,.76,j===0?0x128364:j===1?0x37b071:0x95c548,t*.18,.35*sin(s+t),.26*cos(t+s))
   }
  }
 }else if(k==='hull'||k==='beam'||k==='mast'){
  if(k==='mast'){
   f(3,0,0,0,W,H,D,0x82402d)
   for(let i=-2;i<=2;i++)f(3,0,i*2.25,0,W+.08,.21,D+.08,0xe9ae62)
  }else{
   f(1,0,0,0,W,H,D,0x794032)
   for(let j=-2;j<=2;j++)f(1,0,j*H/5,0,W+.1,H/5-.045,D+.08,j%2?0xa45a37:0x965038)
   for(let j=-1;j<=1;j++){
    f(3,j*2.5,0,-o.l-.09,1.44,.12,1.44,navy,0,PI/2)
    f(4,j*2.5,0,-o.l-.2,1.53,1.53,1,gold)
    f(7,j*2.5,0,-o.l-.17,.91,.91,.06,0x3be2cb)
   }
   for(const j of [-1,1])f(1,j*(o.w-.34),0,0,.31,H+.1,D+.14,navy)
  }
 }else if(k==='cargo'||k==='chest'){
  f(1,0,0,0,W,H,D,k==='cargo'?0xe66029:0x903a20)
  for(const j of [-1,1])f(1,j*.63,0,0,.2,H+.05,D+.09,k==='cargo'?ivory:gold)
  f(1,0,.1,-o.l,.39,.48,.17,gold)
  const dt=now-o.open
  if(dt<2)for(let j=0;j<25;j++)f(3,sin(j)*dt*2,.9+dt*(4+j%4-4*dt),cos(j)*dt*2,.29,.05,.29,gold,0,j+dt*8)
 }else if(k==='anchor'){
  f(3,0,0,0,.45,H,.45,navy)
  f(4,0,o.h,0,1.28,1.28,2,navy)
  f(1,0,-2.7,0,2.7,.4,.49,navy)
  for(const j of [-1,1])f(5,j*1.12,-2.32,0,.78,1.11,.6,navy,0,0,-j*.33)
 }else{
  const c=o.i<8?0x236f79:0x294365
  f(2,0,0,0,W,H,D,c)
  f(2,.035,o.h*.48,0,W*.9,H*.55,D*.94,o.i<8?0x328e86:0x3e637a)
  if(k==='crater')f(4,0,o.h-.3,0,W*.59,D*.62,3,coral,0,PI/2)
  else{
   for(let j=-1;j<=1;j++){
    const color=[coral,0xff8e55,0xce59b9,0xffcd44,0x38d5b2][(j+1+o.i+o.k)%5]
    fan(f,j*o.w*.47,o.h*.53,-o.l*.62,.77+.5*sin(t*.03+j),color,j)
   }
   for(let j=0;j<6;j++)f(2,sin(j*9)*o.w*.7,o.h*.38*sin(j*3),-o.l*.84,.43,.28,.33,j%2?0xf46a72:0xefbd49)
  }
 }
}
function between(o,eye,p){
 const x=p.x-eye.x,y=p.y+.45-eye.y,z=p.z-eye.z
 const t=clamp(((o.x-eye.x)*x+(o.y-eye.y)*y+(o.z-eye.z)*z)/(x*x+y*y+z*z||1))
 if(t>.96)return false
 const a=eye.x+t*x-o.x,b=eye.z+t*z-o.z
 return abs(a*o.c-b*o.s)<o.w+.6&&abs(eye.y+t*y-o.y)<o.h+.7&&abs(a*o.s+b*o.c)<o.l+.6
}
export function oceanView(batch,t,r,g,eye,fish){
 const {draw,local}=batch,p=r.p,now=g.time,deep=r.nav.i>=11,bed=5-limit(r.nav.i)
 if(r.nav.gap>3.25)bankBubbles(batch,t,r,now)
 const close=(x,z,d)=>hypot(x-p.x,z-p.z)<d
 // A seabed below the full dive envelope. Highlights drift over the surface.
 draw(0,p.x,bed-.6,p.z,104,1,104,deep?0x164464:0x69beaf)
 for(let x=Math.floor(p.x/5)-6;x<=Math.floor(p.x/5)+6;x++)for(let z=Math.floor(p.z/5)-6;z<=Math.floor(p.z/5)+6;z++){
  const a=x*1.28+z*4.9,h=sin(a*37),u=x*5+1.8*h,v=z*5+1.68*cos(a*27)
  if(!close(u,v,34))continue
  draw(2,u,bed-.29,v,4.75,.87,5,deep?0x245775:0x86cabc)
  for(let j=0;j<5;j++){
   const y=bed+((a*17+j*7+now*.61)%(-bed+7)+(-bed+7))%(-bed+7)
   draw(7,u+.8*sin(a+j+now),y,v+cos(j+a),.052,.075,.052,0x82e9ed)
  }
  if(h<-.16||r.preview){
   const a=t.project(u,v,r.nav.i,1)
   if(!a||a.gap>6.7){
    const height=2+abs(h)*7
    draw(2,u,bed+height*.32,v,4.7,height*1.36,4.4,deep?0x244766:0x298188)
    fan(local({x:u,y:bed+height-.13,z:v}),0,0,0,1.8,h<-.58?coral:0xff9a47,h)
   }
  }
 }
 for(const q of t.zones){
  if(!q.wet||abs(q.i-r.nav.i)>1)continue
  for(const o of q.rocks){
   if(!close(o.x,o.z,38)||between(o,eye,p)||r.flight&&between(o,eye,g.b))continue
   creature(batch,o,now,fish)
   if(o.inward&&!r.flight){
    for(const [j,a] of armDots(o,now).entries()){
     draw(2,a.x,a.y,a.z,2*a.r,2*a.r,2*a.r,0xc2397d)
     if(j%2)draw(7,a.x,a.y-.71*a.r,a.z,.26,.108,.26,0xffc689)
    }
   }
  }
  for(const m of q.currents){
   if(!close(m.x,m.z,32))continue
   const f=local(m)
   if(m.wake)for(let j=0;j<24;j++){
    const u=(j*.395+now*8)%10-5
    f(7,1.42*sin(j)+m.direction*u*.13,.55*cos(j),u,.1,.1,.84,mint)
   }
   if(m.jet){
    for(let j=0;j<21;j++)f(7,sin(j)*.94,(now*5+j*.46)%9-3,cos(j)*.94,.18,.32,.19,j%3?mint:ivory)
   }else{
    // Once the swimmer passes a current, its rear hoops must not sweep
    // across the chase camera. The physical current remains active.
    const ahead=(m.x-p.x)*(p.x-eye.x)+(m.z-p.z)*(p.z-eye.z)
    const width=clamp((ahead+4)/6)
    if(width>0)for(let j=0;j<3;j++)f(4,0,.48,j*.64,3.9-j*.23,3.9-j*.23,width,j?mint:gold)
   }
  }
  for(const path of q.paths){
   for(let m=2;m<path.len;m+=3.8){
    const at=path.point(m)
    if(!close(at.x,at.z,34))continue
    const depth=profile(q.i,path.k,m/path.len)
    const f=local({...at,y:6-depth})
    for(const side of [-1,1]){
     const pulse=.15+.08*sin(now*3-m*.6)
     f(7,side*4.86,.36,0,pulse,.19,pulse,path.k?0xffd070:mint)
     f(4,side*4.86,.36,0,.44,.44,.66,path.k?0xffba44:0x4fd1bc)
    }
   }
  }
 }
 for(let j=0;j<(deep?0:5);j++){
  const a=now*.27+j*2.85,d=6+j%6*1.82
  const at={x:p.x+d*cos(a),y:p.y+2.44+sin(a)*1.6,z:p.z+d*sin(a)}
  if(at.y<6)fish(local(at,-a),[gold,coral,0x35c5e6][j%3],now+j)
 }
 if(!r.preview&&g.track===t&&!g.hop&&g.b.pitch!=null&&!r.flight){
  const b=g.b,trail=t.trail||[]
  for(const h of trail){
   const age=now-h.at
   if(age>1.55||!close(h.x,h.z,35))continue
   const s=.13*(1-age/1.7)
   draw(7,h.x+.18*sin(h.at*51),h.y+.48+age*.48,h.z,s,s,s,0xffcf6e)
  }
 }
}
