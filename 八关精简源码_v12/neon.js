import {model,article} from './articles'
import {arcadeFloor} from './midway-games.mjs'
import {clamp} from './sim.mjs'
const {PI,sin,cos,abs,hypot}=Math
const sky=0x33f7ff,rose=0xff356e,lime=0xb4ff27,sun=0xffcf37,orange=0xf46715,white=0xfff3d5,ink=0x180d3e,iris=0x6733c4
const sides=[-1,1],hues=[sky,rose,sun,lime,0xae75ff]
function button(f,x,y,z,r,c){
 f(3,x,y,z,r,.18,r,ink)
 f(3,x,y+.081,z,r*.92,.167,r*.92,c)
 f(7,x,y+.17,z,r*.68,.031,r*.68,c)
}
function star(f,x,y,z,s,t,c){
 for(let j=0;j<5;j++){
  const a=j*2*PI/5+t
  f(6,x+.3*s*sin(a),y+.3*s*cos(a),z,.38*s,.62*s,.077*s,c,0,0,-a)
 }
 f(7,x,y,z,.65*s,.65*s,.121*s,c)
}
function token(f,x,y,z,s,t){
 f(3,x,y,z,1.02*s,.183*s,1.02*s,orange,t,PI/2)
 f(3,x,y,z,.89*s,.203*s,.89*s,sun,t,PI/2)
 const b=model(f,x,y,z,s,t)
 b(4,0,0,-.113,.97,.97,.39,white)
 star(b,0,0,-.131,.53,0,orange)
}
function marble(f,x,y,z,s,t){
 f(2,x,y,z,s,s,s,0x92b5de)
 f(7,x-.139*s,y+.203*s,z-.392*s,s*.42,s*.124,s*.09,0xe1ffff,0,.32,.49)
 f(7,x+.167*s,y+.05*s,z-.451*s,.106*s,.081*s,.065*s,white)
 for(let j=0;j<2;j++)f(4,x,y,z,1.069*s,1.069*s,.41*s,j?sky:iris,.52*sin(t),t+j*.142)
}
function claw(f,x,y,z,t,opening,c){
 const top=10.9
 f(3,x,(top+y)*.5,z,.074,top-y,.074,ink)
 f(3,x,y+.06,z,.84,.37,.84,iris)
 f(3,x,y+.085,z,.873,.092,.873,c)
 f(2,x,y-.161,z,.691,.399,.691,ink)
 for(let j=0;j<3;j++){
  const b=model(f,x,y,z,1,PI*2*j/3+t)
  b(1,.416,-.383,0,.158,.724,.204,sun,0,0,.73)
  b(3,.65,-.63,0,.26,.223,.26,ink,0,PI/2)
  b(7,.65,-.63,-.119,.15,.15,.02,c)
  const angle=.83*(1-opening)
  b(1,.65-.36*sin(angle),-.63-.36*cos(angle),0,.122,.804,.182,white,0,0,-angle)
  b(1,.586-.719*sin(angle),-.63-.718*cos(angle),0,.237,.15,.204,c)
 }
}
function decoy(f,t){
 f(2,0,.56,0,.86,.9,.8,white)
 f(2,0,1,-.17,.66,.69,.63,white)
 for(let j=-1;j<=1;j++)f(2,0,1.36,.165*j-.14,.167,.343-j*.038,.235,rose)
 for(const s of sides){
  f(3,.317*s,.181,0,.349,.14,.349,ink,0,0,PI/2)
  f(2,.18*s,1.068,-.435,.104,.133,.086,ink)
  f(2,.392*s,.666,.04,.193,.33,.542,white,0,.4*sin(t*12))
 }
 f(5,0,.963,-.55,.31,.366,.213,sun,0,-PI/2)
 f(0,0,.53,.362,.414,.1,.065,ink)
 for(let i=0;i<4;i++)f(0,.068*sin(i*2+t*4),.5-.079*i,.417+.134*i,.209,.03,.17,white,0,.45)
}
function slots(f,t){
 for(const s of sides){
  f(1,s*4.32,2.6,0,1.06,5.56,1.44,iris)
  f(6,s*4.32,2.6,-.743,.2,4.98,.081,rose)
  for(let j=0;j<8;j++)f(7,s*4.02,.65+j*.59,-.747,.178,.178,.113,j===Math.floor(t*9)%8?white:sun)
 }
 f(1,0,5.32,0,10.2,2.71,1.57,ink)
 f(1,0,5.39,-.823,9.69,2.36,.187,rose)
 for(let j=-1;j<=1;j++){
  f(1,j*2.69,5.39,-.942,2.46,2.01,.188,ink)
  const b=model(f,j*2.69,5.37,-1.078,.916)
  if(!j){
   b(2,0,0,0,1.27,1.31,.43,white)
   for(const s of sides)b(2,s*.279,.108,-.247,.166,.264,.079,ink)
   b(5,0,-.156,-.34,.547,.389,.42,sun,0,-PI/2)
   for(let k=-1;k<=1;k++)b(2,k*.193,.634,0,.253,.412,.219,rose)
  }else token(b,0,0,0,1.56,.54*sin(4*t))
 }
 for(let j=-13;j<=13;j++)f(7,j*.352,4.06,-.843,.173,.174,.138,(j+Math.floor(5*t))%3?sun:white)
}
export function arcadePin(f,q,a,t,r){
 const i=q.i,j=a.j
 if((i<2||i===4||i===6||i===15)&&a.op==='跳'){
  const c=i===4?rose:i===15?sky:sun
  if(!i&&a.m-r.nav.m>-.35)slots(f,t)
  for(let n=-3;n<=3;n++){
   button(f,n,.105,0,1.025,c)
   if(i<2)token(f,n,.67+.12*sin(t*6+n),.13,.899,.44*sin(n+5*t))
   if(i===4)f(6,n,.309,0,.52,.061,.52,(Math.floor(7*t)+n)%3?sky:white,.78)
   if(i===6){
    const h=.412+.158*sin(n*2+4*t)
    f(2,n,h,0,.71,.722,.668,0xa35232)
    for(const s of sides)f(2,n+.124*s,h+.098,-.299,.092,.13,.073,white)
   }
   if(i===15)f(2,n,.478,.04,.842,.65,.84,hues[(n+3)%5])
  }
  return true
 }
 if(i===7){
  const h=a.j===1?2.27+.36*sin(4*t):3.32+.41*sin(3*t)
  const taken=r.taken?.has(a)
  const x=j===1&&a.op!=='刹'?-1.2:0
  if(!taken)claw(f,x,h,0,t*.5,.68,rose)
  button(f,x,.127,0,2.06,rose)
  if(!taken)article(model(f,x,.718,0,1.34),'plush',j,t)
  return true
 }
 if(i===8&&j===2&&!r.claw&&!r.doll){
  const x=a.op==='左'?1.37:-1.37
  article(model(f,x,.7+.16*sin(t*5),0,1.84),'plush',1,t)
  button(f,x,.119,0,1.81,sun)
  return true
 }
 if(i===9){
  for(const s of sides){
   button(f,s*2.5,.14,0,1.53,s<0?rose:sky)
   f(3,s*2.5,.421,0,.51,.46,.51,s<0?rose:sky)
  }
  if(!r.puck)f(3,2.13*sin(t*4),.187,0,1.08,.29,1.08,sun)
  return true
 }
 if(i===10||i===11){
  const gap=a.m-r.nav.m
  if(i===10&&!j){
   for(let j=0;j<9;j++)f(4,0,.156+j*(.063+.027*sin(t*6)),0,2.66,2.66,.81,j%2?rose:sky,0,PI/2)
   button(f,0,.786+.193*sin(t*6),0,2.76,sun)
  }else for(const s of sides){
   const angle=s*(.365-.86*clamp(1-abs(gap)/2.4))
   const b=model(f,3.25*s,.21,0,1,angle)
   b(1,-1.426*s,0,0,3.23,.39,.658,rose)
   b(6,-1.426*s,.211,0,3.07,.025,.33,white)
   button(b,0,.177,0,.89,sun)
  }
  return true
 }
 return false
}
function bumper(f,t,c){
 f(3,0,.666,0,2.16,1.41,2.16,ink)
 for(let j=0;j<3;j++)f(3,0,.32+j*.41,0,2.26,.11,2.26,c)
 button(f,0,1.425,0,2.64,c)
 marble(f,0,2.544+.194*abs(sin(t*3)),0,1.9,t)
}
export function cabinet(f,i,n,t,k){
 if(i===7||i===8){
  const h=4.28+1.59*sin(t*2+n)
  f(1,0,1.12,0,2.8,2.4,2.8,iris)
  f(6,0,2.29,0,3.03,.21,3.03,rose)
  article(model(f,0,3.368,0,3.4),'plush',n>>1,t)
  if(i===7)claw(f,0,h+1.61,0,t,sin(t)*.4+.53,sky)
 }else if(i===10||i===11)bumper(f,t+n,k?sky:sun)
 else if(!i||i===1){
  if(n%4!==1)return false
  for(let j=0;j<8;j++)f(3,0,.162+.322*j,0,2.26,.287,2.26,j%2?sun:orange)
  token(f,0,4.21,0,2.88,t)
 }else if(i===15||i===14){
  for(let j=0;j<3;j++){
   const c=hues[(j+n)%5]
   f(2,0,1.014+1.91*j,0,2,2,2,c)
   f(3,0,1.014+1.91*j,0,2.03,.19,2.03,white)
  }
 }else return false
 return true
}

export function arcadeRider(f,a,bird,t){
 const age=t-a.burstAt
 const tag=bird?a.b.machine:!a.grounded&&age<1.45?a.burstType:null
 if(tag==='lift'||tag==='snag'){
  const u=bird?a.b.jumpPhase:age/(tag==='lift'?1.15:.63)
  claw(f,0,1.78+2.25*clamp((u-.68)/.32)**2,0,.15*sin(5*t),.06+clamp((u-.61)*3),tag==='snag'?rose:sky)
 }else if(tag==='flip'||tag==='jackpot'||tag==='launch'||tag==='return'){
  const c=tag==='jackpot'?sun:sky
  for(const s of sides)f(4,0,.55,0,1.85,1.85,.68,c,s*.53,t*5+s*.75)
  for(let j=0;j<10;j++){
   const u=(j*.1+t*1.4)%1
   f(7,.56*sin(j*4),.24+.42*cos(j*4),-u*2,.08,.08,.54-u*.5,j%2?white:c)
  }
 }else if(tag==='capsule'||t-a.shellAt<1.14){
  for(const s of sides){
   const open=tag==='capsule'? .41:.05
   f(2,open*s,.19,0,.57,.5,1,s<0?sky:rose)
   f(4,open*s,.33,0,.96,.96,.51,white,0,PI/2,s*.42)
  }
 }else if(tag){
  f(3,0,-.03,0,1.09,.084,1.09,tag==='coin'?sun:rose)
  for(let j=0;j<5;j++)star(f,.76*sin(t*4+j*1.26),.12,.76*cos(t*4+j*1.26),.18,t*6,sun)
 }
 if(tag==='coin'&&age<.92){
  for(const s of sides)for(let j=0;j<5;j++){
   const u=clamp(age*1.18-j*.076)
   if(u>0&&u<1)token(f,s*(.54+1.93*u),.18+sin(u*PI)*1.46-2*u*u,j*.45+u*.87,.57-.19*u,t*7+j)
  }
 }
 if(!bird&&a.nav.i===11&&!a.nav.k&&a.starLane&&a.speed>13.5){
  for(let j=0;j<9;j++){
   const u=(t*1.8+j/9)%1
   star(f,(j%2?1:-1)*(.38+u),.26+.16*sin(j),-u*2.5,.29*(1-u),j+t*5,sun)
  }
 }
 if(bird&&a.b.disc){
  f(3,0,.06,0,1.25,.14,1.25,sun)
  for(let j=0;j<3;j++)star(f,.46*sin(t*8+2.1*j),1.45,.46*cos(t*8+2.1*j),.3,t*4,rose)
 }
 if(!bird&&(a.claw||a.doll)&&a.nav.i<=10&&!a.taken.has(a.course.zones[10].paths[a.nav.k].pins[0])){
  article(model(f,.45,.54+.05*sin(9*t),-.29,.79,.3),'plush',1,t)
 }
 if(!bird&&t-a.stubAt<1.45)for(let j=0;j<15;j++){
  const u=(t-a.stubAt)*.8+j/15
  f(0,.72*sin(7*u),.8+.62*cos(u*7),-.24-u*.75,.23,.04,.19,j%2?white:sun,0,u*3)
 }
}

export function arcadeSet(batch,t,r,g,block){
 const now=g.time,hero=r.p,at=p=>batch.local({...p,y:arcadeFloor(p.x,p.z)})
 const near=(p,d)=>hypot(p.x-hero.x,p.z-hero.z)<d&&!block(p)
 for(const d of t.discs||[])if(near(d,29)){
  const f=batch.local(d)
  f(3,0,0,0,1.23,.29,1.23,ink);f(3,0,.096,0,1.26,.075,1.26,d.deflect?rose:sun)
  star(model(f,0,.16,-.5),0,.27,0,.45,now*4,white)
 }
 for(const q of t.zones){
  const i=q.i
  if(abs(i-r.nav.i)>1)continue
  for(const path of q.paths){
   if(i===13){
    const ball=path.roll
    const ricochet=ball?.dir===1
    if(ball&&near(ball,32)&&!r.flight){
     const age=ball.end?now-ball.end:0
     if(age<.57&&(!ball.end||ricochet||ball.crash)){
      const f=batch.local(ball)
      if(!ball.end)marble(f,0,0,0,2.13,ball.m)
      else for(let k=0;k<19;k++){
       const u=age/.57
       star(f,4*u*sin(7*k),4.14*u*(1-u)+u*cos(k),u*2*cos(7*k),.48*(1-u),u*5,hues[k%5])
      }
     }
    }
    if(near(path.point(40),34)){
     const u=ricochet&&ball.end?(now-ball.end)/1.22:0
     if(u<1)for(const s of sides)for(let n=0;n<5;n++){
      const spot=path.point(39+n*.82,s*((ricochet?1.42:2.46)+n*.151+u*(2+n*.32)))
      if(!near(spot,34))continue
      const rack=at(spot),h=u*(3.7+n*.73)*(1-u)*4
      const angle=u*(4+n)*s
      rack(2,0,h+.45,0,.68,.96,.68,white,0,0,angle)
      rack(3,-.45*sin(angle),h+.45+.45*cos(angle),0,.34,.56,.34,rose,0,0,angle)
      rack(2,-.72*sin(angle),h+.45+.72*cos(angle),0,.41,.48,.41,white,0,0,angle)
     }
    }
    continue
   }
   if(i===18){
    const lit=r.prints>=2||r.nav.i===18&&r.nav.m>3
    if(lit)for(let m=7;m<path.len-2;m+=2.25){
     const p=path.point(m)
     if(!near(p,23))continue
     const f=at(p)
     if(q.pick===path.k){
      f(7,0,.048,0,.46,.039,.38,sun)
      for(let j=-1;j<=1;j++)f(6,j*.26,.051,.36,.16,.035,.61,sun,j*.55)
     }else for(const s of sides)f(6,s*.3,.036,0,.129,.038,.96,sky)
    }
    if(path.k!==q.pick){
     const prog=g.track===t&&g.b.i===18?g.b.m/q.route.len:g.track===t&&g.b.i<18?0:1
     const p=path.point(8+prog*(path.len-12))
     if(near(p,30)&&!r.flight)decoy(at({...p,yaw:p.yaw+PI}),now)
    }
    continue
   }
   if(![0,1,4,7,8,9,10,11,14,15,16,17].includes(i))continue
   for(let m=7,j=0;m<path.len-3;m+=i===4?2:6,j++){
    const p=path.point(m)
    if(!near(p,33))continue
    const f=at(p),phase=j+now*3
    if(i<=1){
     if(!i&&abs(m-29)>14)continue
     for(const s of sides){
      const u=(now*.72+j*.72+s*.24)%1
      const side=path.point(m+u*2,s*(3.26+.58*sin(u*PI)))
      if(near(side,32)&&hypot(side.x-hero.x,side.z-hero.z)>1.67)token(at(side),0,.49+4.59*4*u*(1-u),0,1.25,phase+s)
     }
    }else if(i===4){
     for(let h=-3;h<=3;h++){
      const spot=path.point(m,h)
      at(spot)(6,0,.031,0,.92,.064,1.8,(j+Math.floor(now*5))%6?h%2?0x542478:0x24458a:hues[(h+3)%5])
     }
    }else if(i===7){
     f(0,0,9.14,0,11,.4,.4,ink);f(6,0,9.13,-.21,11,.11,.04,sky)
     if(j%2)claw(f,3.6*sin(phase*.52),6.4+sin(phase),0,phase,.5,rose)
    }else if(i===8){
     const s=j%2?-1:1
     article(model(f,3.4*s,1.73+2.7*abs(sin(phase)),0,3.82,s*.5),'plush',j,now)
    }else if(i===9){
     for(const s of sides)f(6,s*3.89,.34,0,.12,.2,5.63,s<0?rose:sky)
    }else if(i===10||i===11||i===14||i===15){
     const c=i===11?path.k?sky:sun:hues[j%5]
     if(i===10&&j%2===0||hypot(p.x-hero.x,p.z-hero.z)<1.7)continue
     f(4,0,2.05,0,9.47,9.47,3.47,ink)
     f(4,0,2.05,-.18,9.42,9.42,1.89,c)
     for(let h=-3;h<=3;h++){
      const a=h*.39+.14*sin(phase)
      f(7,4.55*sin(a),2.05+4.55*cos(a),-.28,.24,.24,.24,(h+Math.floor(now*5))%3?c:white)
     }
     if(i===11&&!path.k)star(f,0,6.48,-.32,1.65,phase*.26,sun)
     if(i===11&&path.k)marble(f,0,6.44,-.37,1.61,phase)
    }else{
     for(const s of sides)for(let h=0;h<9;h++){
      const u=phase+h*.49
      f(0,s*(3.46+.55*cos(u)),2.96+1.16*sin(u),h*.48,.51,.056,.54,h%2?white:rose,0,-cos(u)*.79,u*.41)
     }
    }
   }
  }
 }
}

// Match the collision height in the hall. Skip the rest of the venue atlas.
export function hallGrid(){
 const positions=[],uv=[],index=[]
 const cols=[480,...Array.from({length:385},(_,i)=>488+i),960]
 for(const z of [480,...Array.from({length:269},(_,j)=>481+j),960]){
  for(const x of cols){
   const n=positions.length/3,b=n-cols.length
   positions.push(x-720,720-z,arcadeFloor(x,z));uv.push((x-480)/480,(960-z)/480)
   if(x!==480&&z!==480)index.push(b-1,n-1,b,n-1,n,b)
  }
 }
 return {positions,uv,index}
}
export function hallPaint(c,t){
 for(const q of t.zones)for(const path of q.paths){
  const a=path.point(0)
  c.beginPath();c.moveTo(a.x,a.z)
  for(const s of path.seg)c.lineTo(s.x+s.len*s.u,s.z+s.len*s.v)
  const theme=q.i===11?path.k?1:0:[0,0,2,3,2,3,0,4,4,1,3,0,1,2,4,3,2,0,1,4][q.i]
  c.lineWidth=7.05;c.strokeStyle=['#ffcc4f','#2fe3f8','#fd57ab','#f88263','#ae93ff'][theme];c.stroke()
  c.lineWidth=6.74;c.strokeStyle=['#64365c','#184482','#501d69','#702445','#392a77'][theme];c.stroke()
 }
}
