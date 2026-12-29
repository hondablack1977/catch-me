import {balance,feet,kneePoint} from './posture.mjs'
import {swivel} from './seat'
import {propsFor} from "./incidents"
import {piece as part,joint,pipe,span,V} from './people-mesh'
import {smooth} from './pounce.mjs'
import {fragment,response} from './mischief.mjs'
const {sin,cos,PI,abs,min,max}=Math
const ink=0x2d2330,white=0xfff7e9,gold=0xefad40,coral=0xd35236,navy=0x263b51
const jackets=[0x285754,0x779ecc,0xcc6a51,0x454261,0xda9f4c,0x28766c,0x964657,0x678483]
const inks=[0x332332,0x553228,0x2a2330,0x49302a,0x614331,0x34303a]
const skins=[0xf5b77d,0xffc999,0xe7a477,0xd99264,0xffcea4]
const blink=(t)=>1-.96*max(0,cos(t))**280
function features(head,a,skin,hair,female,boss){
 const bob=female&&a.id%3===1,bun=female&&!bob
 const glasses=boss||a.role==='work'||a.id%5===1&&!female
 part(head,'face',skin,0,0,0,boss?1.14:1,1,1)
 const scalp=joint(head)
 const toupee=joint(head)
 const locks=boss?toupee:scalp
 if(!boss){
  part(scalp,'oval',hair,0,.098,-.031,.39,.282,.395)
  part(scalp,'oval',hair,0,.015,-.11,.356,.344,.218)
 }else part(scalp,'oval',hair,0,.008,-.125,.38,.227,.174)
 for(const s of [-1,1]){
  part(head,'oval',skin,.17*s,-.046,-.004,.069,.093,.057)
  part(head,'oval',0xd58061,.18*s,-.049,.021,.03,.054,.012)
  if(female)part(head,'hoop',gold,s*.18,-.103,.024,.036,.051,.053)
  part(scalp,'oval',hair,.165*s,.057,-.005,.054,.174,.173,-.13*s)
  if(bob)for(let i=0;i<4;i++)part(scalp,'oval',hair,s*(.155+.009*i),-.015,-.128+.046*i,.09,.347+.017*i,.127,.19*s)
 }
 if(bun){
  part(scalp,'oval',hair,0,.15,-.185,.23,.212,.201)
  part(scalp,'hoop',gold,0,.13,-.151,.189,.192,.232)
  if(a.id%3===2)part(scalp,'oval',hair,.007,.006,-.241,.164,.375,.16,.16,.05,.31)
 }
 if(!female&&a.id%3===0&&!boss){
  for(let i=0;i<12;i++){
   const u=i*PI/6
   part(scalp,'oval',hair,.157*cos(u),.142+.025*sin(i*4),.137*sin(u),.126,.144,.137)
  }
 }else{
  for(let j=0;j<5;j++){
   part(locks,'oval',j===3?inks[(a.id+1)%inks.length]:hair,.041-.028*j,.142+.017*j,.111-.032*j,.292,.113+.012*j,.165,.36-.06*j)
  }
  part(locks,'oval',hair,-.117,.133,.085,.122,.187,.167,-.55)
  if(boss)part(locks,'oval',hair,0,.179,-.03,.39,.132,.37,.12)
 }
 const mask=joint(head,0,0,.005)
 const eyes=[],brows=[]
 for(const s of [-1,1]){
  const eye=joint(head,.071*s,-.018,.159)
  eye.rotation.y=.33*s
  part(eye,'oval',white,0,0,0,.067,.081,.027)
  part(eye,'oval',0x472b28,-.004*s,-.002,.013,.042,.065,.019)
  part(eye,'bead',0x180f1a,-.004*s,0,.022,.029,.051,.009)
  part(eye,'bead',white,-.011,.012,.027,.014,.017,.007)
  if(female)part(eye,'oval',ink,.006*s,.031,.011,.079,.013,.014,.17*s)
  eyes.push(eye)
  brows.push(part(head,'oval',hair,.074*s,.048,.157,.088,.017,.022,-.13*s,.35*s))
  part(head,'oval',0xed936b,.106*s,-.073,.139,.05,.022,.013,0,.47*s)
  if(glasses){
   part(mask,'hoop',ink,.079*s,-.013,.191,.136,.13,.133,0,.147*s)
   pipe(mask,ink,V(.144*s,-.006,.18),V(.184*s,.006,0),.009)
  }
 }
 if(glasses)part(mask,'oval',ink,0,-.005,.194,.048,.011,.012)
 part(head,'oval',skin,0,-.053,.183,boss?.062:.041,.039,.041)
 const mouth=joint(head,0,-.109,.168)
 part(mouth,'oval',0x692c2a,0,0,0,.072,.059,.018)
 part(mouth,'oval',0xf28a7d,0,-.013,.006,.046,.026,.01)
 const smile=part(head,'brow',0x792f2e,0,-.092,.17,.092,.049,.06,PI*1.11)
 if(!female&&a.id%7===0)part(head,'oval',hair,0,-.08,.174,.088,.024,.018)
 return (clock,t,wince,startle,mouthOpen)=>{
  for(let i=0;i<2;i++){
   eyes[i].scale.y=(1+.2*startle)*blink(clock*1.91+a.id*2.7)
   brows[i].position.y=.047+startle*.029
   brows[i].rotation.z=(i?1:-1)*(.19*wince-.15)
  }
  mask.position.y=-.024*wince
  const open=Math.max(startle,mouthOpen)
  smile.visible=open<.18;mouth.visible=!smile.visible
  mouth.scale.set(.85,open,.92)
  if(boss){
   const f=fragment('manager',0,t)
   toupee.position.set(f?.u||0,f?f.h-1.68:0,f?.v||0)
   toupee.rotation.z=f?.spin||0
  }
 }
}

function wardrobe(body,a,col,skin,boss){
 part(body,'coat',col,0,0,0,boss?1.21:1,1,boss?1.24:1)
 const thick=boss?1.24:1
 part(body,'oval',white,0,.403,.121*thick,.19,.187,.048)
 for(const s of [-1,1]){
  part(body,'round',white,.062*s,.454,.113*thick,.081,.102,.033,-s*.61)
  part(body,'round',col,.102*s,.358,.127*thick,.072,.232,.031,-s*.34)
  pipe(body,navy,V(.096*s,.475,.129*thick),V(.026*s,.174,.161*thick),.009)
  part(body,'round',col,.116*s,.093,.111*thick,.084,.019,.013,.08*s)
 }
 let tie
 if(boss||a.id%4===0){
  part(body,'round',coral,0,.408,.157*thick,.052,.052,.019,.78)
  tie=joint(body,0,.404,.161*thick)
  part(tie,'round',coral,0,-.086,0,.044,.159,.024)
 }
 part(body,'round',ink,0,.164,.155*thick,.104,.128,.014)
 part(body,'bar',white,0,.16,.165*thick,.088,.101,.008)
 part(body,'bar',0x42847e,-.018,.173,.172*thick,.036,.042,.006)
 part(body,'bar',gold,0,.221,.169*thick,.041,.018,.018)
 part(body,'bar',navy,.019,.139,.172*thick,.031,.008,.006)
 part(body,'tube',skin,0,.513,0,.136,.165,.134)
 return tie
}

function limb(root,skin,coat,pants,leg,side){
 const w=leg?.178:.132
 const upper=part(root,'sleeve',leg?pants:coat,0,0,0,w,1,w)
 const lower=part(root,'sleeve',leg?pants:coat,0,0,0,w*.894,1,w*.9)
 const elbow=part(root,'oval',leg?pants:coat,0,0,0,w*.804,w*.822,w*.8)
 const cuff=part(root,'tube',leg?pants:white,0,0,0,w*.724,.035,w*.724)
 const end=joint(root)
 if(leg){
  part(end,'shoe',0x483333,0,0,0,1,1,1)
  part(end,'shoe',0x231c27,0,-.037,0,1.03,.24,1.03)
  for(let i=0;i<2;i++)part(end,'round',0x996546,0,.049-i*.006,.07+.022*i,.104,.01,.011)
 }else{
  part(end,'oval',skin,0,0,0,.092,.115,.103)
  for(let i=0;i<4;i++)part(end,'bead',skin,(i-1.5)*.017,-.037,.033,.025,.064,.049)
  part(end,'oval',skin,-side*.037,.002,.021,.039,.073,.05,-.37*side)
 }
 return (from,to,mid,tilt)=>{
  span(upper,mid,from,.074)
  span(lower,to,mid,.041)
  elbow.position.copy(mid)
  cuff.position.lerpVectors(to,mid,.139);cuff.quaternion.copy(lower.quaternion)
  end.position.copy(to);end.rotation.x=tilt
 }
}

export function colleague(a){
 const {role,id}=a,boss=role==='manager',female=a.sex==='女'
 const chatting=role==='chat',work=role==='work',seated=chatting||work
 const styles={1:0,2:1,3:6,5:4,6:5,16:2}
 const col=boss?navy:jackets[styles[id]??(id*3+Math.floor(id/7))%8]
 const pants=id===1?0xcf8b32:[navy,0x403349,0x3c5257,0x3b4055][id%4]
 const skin=skins[(id+Math.floor(id/4))%skins.length],hair=inks[(id*5)%inks.length]
 const root=joint(),body=joint(root),head=joint(body,0,.705,.017)
 const tie=wardrobe(body,a,col,skin,boss)
 const expression=features(head,a,skin,hair,female,boss)
 const props=propsFor(root,a),sides=[-1,1]
 const roll=work?swivel(root,a):null
 const legs=sides.map(s=>limb(root,skin,col,pants,true,s))
 const arms=sides.map(s=>limb(root,skin,col,pants,false,s))
 const hands=[V(),V()]
 const typing=props.work?.keyboard
 const home=seated?(work?.593:.677):.89+.022*(id%4)
 function pose(e,time){
  const t=min(10,time-(e.reaction??e.hit)),{recoil:r,gather:g}=response(t)
  const support=balance(e,t)
  const {fall,brace,rise,riding}=support
  if(work){roll(e.roll);props.work.position(e)}
  if(tie)tie.rotation.x=-r*1.23
  const n=time-e.notice,notice=smooth(n/.21)*(1-smooth((n-.81)/.47))
  const attention=notice*(1-r)*(1-g)
  const look=(e.look||0)-e.yaw
  const wave=time*2.14+id*2.37,breath=sin(wave)*.007
  const walk=(e.stride||0)*(1-smooth(t/.22)+smooth((t-2.96)/.29)),phase=e.clock*(a.speed||0)*5.6
  const talk=(chatting||role==='call')?smooth(.49+sin(time*3.2+(id%2)*PI)):0
  const sip=role==='coffee'?smooth((cos(wave*.59)-.07)*1.7)*(1-r)*(1-g):0
  const watch=boss?smooth(.29+.8*cos(wave*.64))*(1-r)*(1-g):0
  const stoop=g*(role==='files'?1:role==='call'?.58:role==='coffee'?.19:0)
  const gasp=smooth(t/.08)*(1-smooth((t-.57)/1.12))
  root.position.set(e.x,e.roll?.lift||0,e.z);root.rotation.y=e.yaw
  const hip=body.position
  const height=home+breath+walk*.027*abs(sin(phase))+(chatting?.072:work?0:-.048)*r-.422*stoop
  hip.set(.012*sin(wave*.61)*(1-fall),height+(.104-height)*fall,-.622*fall-.09*stoop)
  body.rotation.set(.031+walk*.103+(work?.19:0)-r*.248+stoop*.89-.28*brace+.54*rise-.235*riding,attention*.34*sin(look)+talk*.13+.055*sin(wave),-.109*r*e.side+.025*sin(wave))
  head.rotation.set(.07+attention*.35+.49*watch-.22*sip-.19*r+.048*sin(wave*2)+.085*talk,
    .07*sin(wave*.68)+attention*max(-1,min(1,Math.atan2(sin(look),cos(look))))+(boss?.74*g*sin(t*8):0),.06*sin(wave)+.14*r)
  expression(time,t,r,max(gasp,.33*notice),talk*(.45+.29*sin(time*21)))
  sides.forEach((s,i)=>{
   const boot=feet(e,t,s,phase,walk,r,support)
   const from=V(.096*s,.018,0).add(hip)
   const foot=V(boot.x,boot.y,boot.z)
   const k=kneePoint(from,foot,(home-.03)*.5)
   const knee=seated?V(.139*s,home-.029+r*.142+riding*.08,.379):V(.139*s,k.y,k.z)
   legs[i](from,foot,knee,boot.pitch)
   const shoulder=V(s*(boss?.233:.195),.416,0).applyQuaternion(body.quaternion).add(hip)
   const palm=hands[i].set(.237*s,-.106,.106+.041*sin(wave)).add(hip)
   if(role==='coffee'&&s>0)palm.set(.224-.119*sip,.356+.297*sip,.331-.085*sip).add(hip)
   if(role==='files')palm.set(.15*s,.252-.377*stoop+.075*sin(13*t+i)*stoop,.325+.285*stoop).add(hip)
   if(boss)palm.lerp(V(s*.054,.305,.331).add(hip),watch).lerp(V(s*.185,.82,.072).add(hip),g*(1-smooth((t-1.69)/.32)))
   if(role==='call'&&s>0)palm.set(.218+g*.131,.624-.318*g,.072+.33*g).add(hip)
   if(chatting)palm.set(.172*s+.078*sin(wave),.088+talk*(.247+.105*sin(wave*3+i)),.35+.137*g).add(hip)
   if(work){
    palm.set(.115*s,.052+.037*max(0,sin(time*(g>0?32:17)+i*PI)),.012)
    palm.applyQuaternion(typing.parent.quaternion).add(typing.position.clone().applyQuaternion(typing.parent.quaternion)).add(typing.parent.position)
    // Never stretch an arm back across the room to a fixed keyboard.
    palm.sub(shoulder).clampLength(0,.647).add(shoulder)
   }
   palm.lerp(V(s*.425,.571+.19*sin(i*3+t*8),.316).add(hip),r)
   if(work)palm.lerp(V(.38*s,.562+.134*sin(wave*4+i),.28).add(hip),riding)
   if(e.fall){
    palm.lerp(V(.32*s,.104,-.85),brace)
    palm.lerp(V(.182*s,.448,-.181),rise)
   }
   if(role==='call'&&s>0&&t>.77&&t<1.59){
    const catchPhone=smooth((t-.77)/.246)*(1-smooth((t-1.06)/.53))
    palm.lerp(V(hip.x+.5,.623,.438),catchPhone)
   }
   const elbow=V().lerpVectors(shoulder,palm,.5)
   elbow.x+=s*(.064+.08*r);elbow.y-=.058+max(0,.085-abs(shoulder.y-palm.y)*.2)
   elbow.z-=.118*(work?.52:1)
   arms[i](shoulder,palm,elbow,-.43)
  })
  props.draw(t,e.side,hands,hip,sip,r,g)
  root.updateMatrixWorld(true)
 }
 return {root,pose}
}
