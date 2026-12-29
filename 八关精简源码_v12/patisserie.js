import * as T from 'three'
import {group,oval,batch} from './forms'
import {cupSection,surface} from './cup.mjs'
import {rides} from './tracks.mjs'
import {clamp} from './sim.mjs'
const {sin,cos,PI}=Math
const sugar=0xfff7e6,cherry=0xc82c45,toffee=0xce7430,biscuit=0xffc572,cocoa=0x692d30,brass=0xf5b339,mint=0x128d89
// Continuous, bank-free pastry track. Sample the physics profile rather
// than stacking a detached decoration at the apparent exit.
export function pastryDeck(){
 const verts=[],idx=[],colors=[],c=new T.Color()
 function strip(a,b,color,down=0,skirt=false){
  let n=verts.length/3
  for(let i=0;i<=500;i++){
   const t=i*rides[2].sec/500,q=cupSection(t)
   for(const end of [false,true]){
    const x=end?b:a,y=surface(q,x)-(end||!skirt?down:0)
    verts.push(q.x+x*cos(q.yaw),y,q.z-x*sin(q.yaw))
    c.setHex(typeof color==='function'?color(i,q):color)
    colors.push(c.r,c.g,c.b)
   }
   if(i)idx.push(n-2,n,n-1,n-1,n,n+1)
   n+=2
  }
 }
 for(const side of [-1,1]){
  const at=x=>x*side
  strip(at(3.96),at(3.96),cocoa,1.48,true)

  strip(at(3.78),at(3.96),sugar)
  strip(at(3.59),at(3.78),(i,q)=>i%12<6?cherry:sugar)
  strip(at(.55),at(3.59),(i,q)=>q.spread>.05?(side>0?mint:0xef7057):0xc47a56)
 }
 for(let j=-5;j<5;j++)strip(j*.11,(j+1)*.11,(i,q)=>q.spread>.2?biscuit:0xc47a56)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.receiveShadow=true;mesh.castShadow=true
 return mesh
}
// Stored in the source rig's bind coordinates, then parented to the head.
// The moustache follows a duck, a head shake and each species' muzzle.
export function creamMask({id,rig,bones}){
 if(id==='chicken')return ()=>{}
 const dog=id==='corgi',foam=group(rig)
 for(const s of [-1,1]){
  oval(foam,sugar,.087*s,dog?.586:.60,dog?.538:.514,.133,.074,.076)
  oval(foam,0xffedcc,.19*s,.616,.466,.072,.047,.064)
  oval(foam,sugar,s*.225,.65,.418,.065,.061,.072)
 }
 for(let j=0;j<6;j++)oval(foam,sugar,.122*sin(j*2),.88+j*.018,(dog?.25:.31)+.105*cos(j*2),.123,.085,.106)
 oval(foam,cherry,0,1.05,.298,.064,.066,.061)
 batch(foam);bones.Head.attach(foam);foam.visible=false
 return age=>{foam.visible=age>=0&&age<1.52}
}
export function froth(f,age){
 if(age<0||age>1.48)return
 for(let j=0;j<31;j++){
  const u=clamp((age-j%6*.038)/(.56+.051*(j%8)))
  if(!u||u===1)continue
  const a=j*2.4,r=.21+u*(.59+(j%4)*.28),s=(1-u)*(.18+.09*(j%3))
  f(2,sin(a)*r,.75+(1.44+j%6*.42)*u-4*u*u,cos(a)*r,s,s*1.14,s,j%4?sugar:biscuit)
 }
}
function wafer(f,x,h,w){
 f(1,x,h,0,w,.45,.46,cocoa)
 for(const side of [-1,1])f(1,x,h+side*.176,-.025,w+.04,.134,.48,biscuit)
 for(let j=0;j<w/.28;j++)f(0,x-w/2+.12+j*.28,h,-.24,.053,.42,.035,toffee,0,0,-.45)
}
export function confection(f,op,t,trigger){
 // The chicken tips the ladle behind it. The props reset for a later racer.
 const tip=clamp(trigger*3),s=op==='左'?-1:1
 const up=1.84+.25*sin(t*3)
 f(3,s*3.46,.82,0,.21,2.55,.21,brass)
 f(2,s*3.46,2.14,0,.36,.36,.36,cherry)
 f(3,s*2.95,up+.06,0,.13,1.43,.13,brass,0,0,s*(1.65+tip*.48))
 f(2,s*2.28,up-.31*tip,0,.96,.35,1.05,brass,0,0,-s*tip)
 for(let j=0;j<7;j++)f(2,s*2.25+.28*sin(j),up+.17-.49*tip,.3*cos(j),.47,.44,.46,sugar)
 if(trigger>0&&trigger<1.2)for(let j=0;j<21;j++){
  const u=clamp(trigger*1.27-j*.021)
  if(u===1)continue
  f(2,s*(2.2-u*(.45+j%7*.61)),up+.43*u-2.51*u*u,.36*cos(j),.25,.39,.24,sugar)
 }
 if(op==='左'||op==='右'){
  // Tower of jam-filled biscuits closes two lanes, leaving a mint arch.
  f(4,-s*1.96,.68,0,2.94,2.94,2.94,mint)
  for(let j=0;j<3;j++){
   const x=s*(.07+j*1.17)
   for(let n=0;n<3;n++){
    const h=-.22+n*.41
    f(3,x,h,0,1.17,.35,1.17,n===1?toffee:biscuit)
    f(3,x,h+.15,0,1.23,.1,1.23,n===1?sugar:cherry)
   }
   for(let k=-2;k<=2;k++)f(2,x+k*.21,.84+.08*cos(k),-.14,.39,.32,.51,sugar)
   f(2,x,1.07,0,.34,.34,.34,cherry)
  }
 }else if(op==='跳'){
  wafer(f,0,-.158,6.56)
  for(let j=-11;j<=11;j++){
   f(2,.29*j,.094+.044*sin(t*7+j),0,.46,.32,.64,sugar)
   if(j%4===0)f(2,.29*j,.28,0,.22,.23,.22,cherry)
  }
 }else{
  // The lower edge clears a ducked rider. Whipped cream hangs below it.
  f(3,-s*3.46,.82,0,.21,2.55,.21,brass)
  wafer(f,0,1.21,6.69)
  for(let j=-12;j<=12;j++)f(2,j*.263,1.01+.023*sin(t*6+j),0,.46,.28,.48,sugar)
  for(const x of [-2,0,2])f(2,x,1.55,0,.35,.35,.35,cherry)
 }
}
// The approach from the second saucer sees the long elevation first.
// Keep all four walls and both ends of the roof in the gate's local frame.
function pavilion(f){
 const jade=0x14585a,wood=0x802c24,stone=0x615363
 const lintel=0xe09c52,frame=0x592029
 // The plinth continues below the ride to the plaza, with a projecting sill.
 f(0,0,-5.17,4.42,11.18,9.76,8.54,stone)
 f(0,0,-.92,4.42,11.62,1.25,8.9,wood)
 f(0,0,-.32,4.42,11.94,.46,9.18,0xe3aa71)
 f(0,0,-.08,4.42,11.79,.16,9.1,frame)
 for(const a of [-1,1]){
  for(const b of [1.45,4.45,7.45]){
   f(0,a*5.58,-5.3,b,.39,8.7,.54,0x98766c)
   f(0,a*5.64,-1.85,b,.52,.74,.76,lintel)
  }
 }
 // Each bay has a glowing paper light, recessed transom and timber mullions.
 function bay(x,z,yaw,w){
  const panel=(u,h,v,width,height,depth,col,lit=false)=>
   f(lit?6:0,x+u*cos(yaw)+v*sin(yaw),h,z-u*sin(yaw)+v*cos(yaw),width,height,depth,col,yaw)
  panel(0,2.36,0,w,4.77,.15,wood)
  panel(0,2.48,.1,w-.29,3.14,.08,frame)
  panel(0,2.49,.16,w-.54,2.86,.035,0xffb54d,true)
  panel(0,2.36,.18,w-.54,1.62,.023,0xffda80,true)
  for(const h of [1.38,3.26,3.62])panel(0,h,.22,w-.33,.092,.1,frame)
  for(const h of [.83,4.06])panel(0,h,.19,w-.12,.13,.17,lintel)
  for(const k of [-1,0,1])panel(k*(w-.54)/4,2.5,.225,.078,2.95,.11,frame)
  panel(-w/2,2.43,.12,.23,4.86,.36,wood)
  panel(-w/2,4.4,.15,.49,.25,.48,lintel)
  panel(-w/2,.47,.15,.31,.2,.44,lintel)
 }
 for(let j=-1;j<=1;j++){
  for(const s of [-1,1])bay(s*5.79,4.42+j*2.96,s*PI/2,2.96)
  bay(j*3.87,8.91,0,3.87)
 }
 f(0,0,2.31,8.58,11.59,4.64,.72,wood)
 for(const s of [-1,1]){
  // Wrap the corner posts and lanterns around to the rear.
  for(const z of [.14,8.7]){
   f(3,s*5.75,2.34,z,.44,4.77,.44,0xab3723)
   for(const y of [.21,4.28])f(3,s*5.75,y,z,.58,.27,.58,brass)
   const x=s*6.38
   f(3,x,4.52,z,.058,1.03,.058,brass)
   f(2,x,3.75,z,.78,1.04,.78,0xed3c26)
   for(const h of [3.26,4.24])f(3,x,h,z,.42,.1,.42,brass)
   f(3,x,2.99,z,.076,.5,.076,0xffb53e)
  }
 }
 // Swept tiled hip roof. Overlapping courses keep the underside closed
 // even when seen from the banked turn or from beneath the front eave.
 f(0,0,4.69,4.42,12.22,.49,9.53,frame)
 f(0,0,4.94,4.42,12.98,.12,10.28,lintel)
 for(let i=0;i<12;i++){
  const u=i/12,y=5.01+1.81*u*u+.47*u
  f(0,0,y,4.42,13.84-9.24*u,.18+.32*u,11.08-10.48*u,i%2?0x1a6767:jade)
 }
 f(3,0,7.25,4.42,.38,6.01,.38,jade,0,0,PI/2)
 for(const side of [-1,1]){
  f(2,side*3,7.32,4.42,.43,.62,.43,brass)
  for(const end of [-1,1])for(let j=0;j<=20;j++){
   const u=j/20,x=side*(6.87-4.45*u),z=4.42+end*(5.48-5.48*u)
   const h=5.15+1.86*u*u+.32*u+.63*(1-u)**9
   if(j<6)f(0,x,(4.98+h)/2,z,.58,h-4.98,.64,jade)
   f(2,x,h,z,.73,.46,.81,j?0x237674:brass)
  }
 }
 // A warm circular screen behind the vestibule is visible through the gate.
 for(const s of [-1,1])for(let j=0;j<2;j++)bay(s*(1.47+j*2.86),7.96,PI,2.82)
 f(3,0,2.33,7.5,3.58,.18,3.58,frame,0,PI/2)
 f(4,0,2.33,7.38,3.32,3.32,2.36,brass)
 for(let j=0;j<8;j++){
  const a=j*PI/4
  f(2,.83*sin(a),2.33+.83*cos(a),7.34,.45,1.03,.14,lintel,0,0,-a)
 }
 f(2,0,2.33,7.3,.69,.69,.21,brass)
}
export function banquetGate(batch,sign){
 const {x,y,z,yaw}=cupSection(rides[2].sec),f=batch.local({x,y:y-.445,z,yaw})
 f(0,0,-.26,4,11,.52,8,0xa02a29)
 f(0,0,-.04,4,7,.1,8,0xd84936)
 pavilion(f)
 for(const s of [-1,1]){
  f(0,s*4.8,2.56,4.4,1.92,5.2,8.9,0x772527)
  f(3,s*4.25,2.52,.82,.53,5.14,.53,0xc44a35)
  for(const h of [.27,4.3])f(3,s*4.25,h,.82,.69,.32,.69,brass)
  for(let i=0;i<4;i++){
   const d=1+i*1.82
   f(1,s*3.82,2.19,d, .13,3.84,1.53,0xffba65)
   for(let j=-2;j<=2;j++)f(0,s*3.71,2.19,d+.28*j,.085,3.87,.056,cocoa)
   f(0,s*3.66,2.18,d,.09,.116,1.65,cocoa)
  }
  f(3,s*3.09,3.72,.64,.061,1.93,.061,brass)
  f(2,s*3.09,3.38,.64,1.05,1.4,1.05,cherry)
  for(const h of [2.73,4.03])f(3,s*3.09,h,.64,.54,.16,.54,brass)
  f(3,s*3.09,2.42,.64,.093,.55,.093,cherry)
 }
 f(1,0,4.59,.8,11.1,.56,.83,cocoa)

 sign({x:x-.29,y:y+3.83,z,yaw},'宴 会 大 酒 楼',5.35,0x982425)
}
export function birdSpoon(f,t){
 const a=.62-.97*t
 f(3,.46,.71,.05,.067,1.16,.067,brass,0,0,-a)
 f(2,.46+.59*sin(a),.71+.59*cos(a),.05,.46,.51,.17,brass,0,0,-a)
 f(2,.46+.59*sin(a),.71+.59*cos(a),.14,.38,.41,.21,sugar)
}
