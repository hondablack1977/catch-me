import {joint,piece as part,pipe,V} from './people-mesh'
import {fragment,fragments} from './mischief.mjs'
import {tableTop} from './world.mjs'
import {smooth} from './pounce.mjs'
const {sin,cos,PI}=Math
const ink=0x203444,white=0xfff7e9,gold=0xffb932,teal=0x258e87
function terminal(root,a){
 const d=a.seat.s,dx=a.monitorX-a.x,dz=a.monitorZ+d*.665-a.z
 const unit=joint(root,dx*cos(a.yaw)-dz*sin(a.yaw),tableTop,dx*sin(a.yaw)+dz*cos(a.yaw))
 unit.rotation.y=(d>0?0:PI)-a.yaw
 part(unit,'round',ink,0,.017,0,.29,.034,.147)
 part(unit,'bar',ink,0,.092,0,.077,.162,.065)
 const screen=joint(unit,0,.14,0)
 part(screen,'round',ink,0,.182,0,.702,.431,.074)
 part(screen,'bar',0x13324a,0,.191,.038,.647,.364,.009)
 part(screen,'round',0x739798,0,.18,-.039,.087,.084,.012,.78)
 const desktop=joint(screen)
 part(desktop,'bar',0xf4e7ce,.057,.192,.043,.52,.355,.006)
 for(let j=0;j<6;j++){
  const h=.112+.06*cos(j*2.7)
  part(desktop,'bar',j%2?teal:0xe06348,-.147+j*.079,.066+h/2,.049,.054,h,.007)
  part(desktop,'bar',white,-.26,.31-j*.043,.062,.009,.048,.006)
 }
 part(desktop,'bar',ink,.024,.31,.05,.378,.018,.009)
 const keyboard=joint(unit,0,.015,.165)
 part(keyboard,'round',ink,0,0,0,.44,.03,.129)
 for(let i=0;i<3;i++)part(keyboard,'bar',0x95a8a8,0,.016,.033*(i-1),.399,.007,.018)
 const crack=joint(screen)
 for(const sign of [-1,1])for(let i=0;i<6;i++){
  const h=i*PI/3+.26
  const start=V(.04,.208,sign*.057),end=V(.27*cos(h),.191+.18*sin(h),sign*.057)
  const mid=start.clone().lerp(end,.51)
  mid.x+=.042;mid.y+=.028
  pipe(crack,white,start,mid,.015);pipe(crack,0x99e8ff,mid,end,.01)
 }
 const loading=part(screen,'bar',0x86fff2,0,.187,.051,.42,.033,.01)
 return {unit,keyboard,position(e){
  const x=dx-e.roll.dx,z=dz-e.roll.dz
  unit.position.set(x*cos(a.yaw)-z*sin(a.yaw),tableTop-e.roll.lift,x*sin(a.yaw)+z*cos(a.yaw))
 },draw(t){
  screen.rotation.z=-(.32+.14*sin(26*t)*Math.exp(-t*3))*smooth(t/.19)*(1-smooth((t-1.36)/.85))
  desktop.visible=t>=2.86;crack.visible=t>.07&&t<1.55
  loading.visible=t>=1.55&&t<2.86;loading.scale.x=.46*smooth((t-1.55)/1.31)
 }}
}
export function propsFor(root,a){
 const {role}=a
 const work=role==='work'?terminal(root,a):null
 const held=joint(root),rim=V()
 if(role==='coffee'){
  part(held,'tube',white,-.084,0,0,.146,.156,.146)
  part(held,'tube',0x793a19,-.084,.078,0,.13,.005,.13)
  part(held,'hoop',white,0,0,0,.097,.117,.209)
  part(held,'oval',0x27968d,-.084,0,.07,.064,.064,.013)
 }else if(role==='files'){
  for(let i=0;i<8;i++)part(held,'round',[teal,white,gold,white,0xdd6248,white,teal,white][i],0,.021*i,0,.39,.021,.283,0,.056*sin(5*i))
  part(held,'bar',gold,.119,.173,0,.093,.008,.099)
 }else if(role==='call'){
  part(held,'round',ink,0,0,0,.121,.212,.035)
  part(held,'bar',0x59dee8,0,0,.019,.104,.174,.009)
  part(held,'bead',0x080917,-.031,.069,-.019,.022,.022,.012)
 }else if(role==='manager'){
  part(held,'tube',ink,0,0,0,.079,.052,.079,1.57)
  part(held,'tube',gold,0,.041,0,.068,.012,.068)
 }
 const debris=[]
 for(let i=0;i<fragments[role]&&!['manager','call'].includes(role);i++){
  const q=joint(work?.unit||root)
  debris.push(q)
  if(role==='coffee')part(q,'oval',i%3?0x8d431e:0xc66b2a,0,0,0,.046,.1,.054)
  if(role==='files'){
   part(q,'round',i%4===0?gold:i%5===0?teal:white,0,0,0,.23,.011,.317)
   for(let k=0;k<3;k++)part(q,'bar',k?0x819d9c:ink,-.031,.006,-.083+k*.036,.126,.003,.011)
  }
  if(role==='work')part(q,'bar',i%2?gold:0x92efff,0,0,0,.035,.169,.034)
  if(role==='chat'){
   part(q,'round',0xe24220,0,0,0,.048,.16,.041)
   part(q,'oval',0xe24220,0,-.135,0,.054,.059,.045)
  }
 }
 return {work,draw(t,side,hands,hip,sip,recoil,gather){
  const hand=hands[1]
  if(work)work.draw(t)
  if(role==='coffee'){
   held.position.copy(hand)
   held.rotation.set(-.34*sip+1.09*recoil,0,-.65*recoil)
   rim.set(-.047,.078,.047).applyQuaternion(held.quaternion).add(held.position)
  }else if(role==='files'){
   held.visible=t>=2.43
   held.position.copy(hand).lerp(hands[0],.5);held.position.y+=.026
   held.scale.setScalar(smooth((t-2.43)/.42))
  }else if(role==='manager'){
   held.position.copy(hands[0]);held.position.x-=.064;held.position.y-=.015
  }else if(role==='call'){
   const f=fragment(role,0,t,1)
   if(f){
    held.position.set(f.u+hip.x,f.h,f.v)
    held.rotation.set(.15,sin(f.spin)*.49,f.spin)
   }else{
    held.position.copy(hand);held.position.y+=.034
    held.rotation.set(-.17,1.27*(1-gather),.13)
   }
  }
  debris.forEach((q,i)=>{
   const f=fragment(role,i,t,role==='coffee'?1:side)
   q.visible=!!f&&f.alpha>.001
   if(!q.visible)return
   q.position.set(f.u,f.h-(work?tableTop:0),f.v)
   if(role==='coffee')q.position.lerp(rim,1-smooth((t-.009*i)/.15))
   if(role==='files')q.position.y+=i*.001
   q.scale.setScalar(f.alpha)
   if(role==='files'){
    q.rotation.set(.83*sin(t*10+i)*smooth((f.h-.03)/.4),f.spin,.68*sin(t*9)*smooth((f.h-.03)/.3))
   }else if(role==='coffee'){
    const wet=1-smooth((f.h-.016)/.13)
    q.scale.multiply(V(1+wet*3.6,1-wet*.88,1+wet*1.7))
    q.rotation.z=(1-wet)*(.35*sin(i*3.73+t*5)+1.45*Math.tanh((t-.19-i*.009)*9))
   }else q.rotation.z=f.spin
  })
 }}
}
