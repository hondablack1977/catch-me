import {terrain,distance} from './tracks.mjs'
import {clamp} from './sim.mjs'
const {abs,sin,cos,PI,hypot,max}=Math
const bark=0x76452d,oak=0xb86a39,honey=0xf7b854,pale=0xffdb85,leaf=0x66aa42,ivy=0x26744a

// Paint the planks onto the same continuous surface as the approach and
// merge. Even on tight curves there is no second floor above the player.
export function groveFloor(c,q){
 const [high,low]=q.paths
 c.save()
 const line=(a,b,width,color)=>{
  c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(a.x,a.z);c.lineTo(b.x,b.z);c.stroke()
 }
 c.lineCap='butt'
 const across=(m,l)=>high.point(m,l)
 for(let m=11.5,j=0;m<high.len-13;m+=.83,j++){
  const a=across(m,-4.01),b=across(m,4.01),d=across(m+.87,4.01),e=across(m+.87,-4.01)
  c.fillStyle=['#bf7847','#cd8a53','#ce905a','#b87848'][j%4]
  c.beginPath();c.moveTo(a.x,a.z);c.lineTo(b.x,b.z);c.lineTo(d.x,d.z);c.lineTo(e.x,e.z);c.fill()
  line(a,b,.106,'#704127')
  line(across(m+.13,-3.98),across(m+.13,3.98),.08,'#ffe295')
  line(across(m+.43,-3.4+j%5),across(m+.45,1.4+j%3),.053,'#aa6441')
  for(const s of [-1,1]){
   const p=across(m+.46,s*3.52)
   c.fillStyle='#68432b';c.beginPath();c.arc(p.x,p.z,.092,0,2*PI);c.fill()
  }
 }
 for(const m of [18,43]){
  const p=low.point(m)
  c.save();c.translate(p.x,p.z);c.rotate(-p.yaw)
  const shade=c.createLinearGradient(0,-5.5,0,5.5)
  shade.addColorStop(0,'#57240000');shade.addColorStop(.5,'#57240091');shade.addColorStop(1,'#57240000')
  c.fillStyle=shade;c.fillRect(-4.1,-5.5,8.2,11);c.restore()
 }
 c.restore()
}
function acorn(f,x,y,z,s){
 f(2,x,y,z,.93*s,1.14*s,.93*s,0xea9131)
 f(5,x,y-.51*s,z,.32*s,.28*s,.32*s,oak,0,PI)
 f(2,x,y+.41*s,z,1.08*s,.55*s,1.08*s,bark)
 f(4,x,y+.314*s,z,1.03*s,1.03*s,1.18,oak,0,PI/2)
 f(3,x+.06*s,y+.74*s,z,.126*s,.35*s,.13*s,bark,0,0,-.42)
 f(2,x+.26*s,y+.74*s,z,.54*s,.17*s,.24*s,leaf,0,0,.45)
 f(2,x-.21*s,y+.09*s,z-.396*s,.115*s,.22*s,.061*s,pale,0,0,-.2)
}
function grovePin(f,path,p,time){
 if(path.k){
  if(p.op==='右'){
   const a=clamp((time-(p.tossAt??Infinity))/.65)
   acorn(f,-1.87-1.25*a,.73+3.2*sin(PI*a),a*7.3,1.16)
  }else if(p.op==='刹'){
   for(const s of [-1,1])f(3,s*1.7,.58,0,.18,1.16,.18,oak)
   for(let j=-4;j<=4;j++)f(1,.39*j,.5,0,.057,.9,.07,ivy)
   for(let j=0;j<4;j++)f(1,0,.12+.26*j,0,3.34,.063,.073,j===3?honey:ivy)
  }
 }else{
  const x=p.op==='左'?1.92:-1.92
  const side=Math.sign(x)
  f(3,side*4.72,2.14,0,.79,4.62,.78,bark)
  f(1,side*3.39,4.26,0,3.54,.36,.42,bark,0,0,-side*.14)
  for(let j=0;j<4;j++)f(2,side*(2.37+j*.96),4.83+.37*sin(j*2),0,2.23,1.49,2.33,j%2?leaf:ivy)
  for(let i=0;i<7;i++)f(2,x+.08*sin(i+time),1.55+i*.46,0,.18,.62,.18,ivy)
  f(4,x,1.14,0,.83,.82,1.6,honey)
  for(let i=0;i<6;i++)f(2,x+(i%2?1:-1)*.22,1.83+i*.44,0,.55,.24,.32,leaf,0,0,i%2?.47:-.47)
 }
}
// Cull only individual pieces that cross this viewport's actor sightlines.
// Use the circumscribed sphere, including rotated branches and the jump arc.
function sightline(eye,p){
 const dx=p.x-eye.x,dy=p.y+.61-eye.y,dz=p.z-eye.z,l=dx*dx+dy*dy+dz*dz||1
 return (x,y,z,r)=>{
  x-=eye.x;y-=eye.y;z-=eye.z
  const h=clamp((x*dx+y*dy+z*dz)/l)
  return (x-dx*h)**2+(y-dy*h)**2+(z-dz*h)**2<(r+.82)**2
 }
}
function treeHollow(f,size){
 const r=5.48,n=22
 for(let i=0;i<=n;i++){
  const a=i*PI/n,u=cos(a),v=sin(a)
  const beam=(k,h,thick,len,z,color)=>f(1,h*u,.13+h*v,z,thick,len,k,color,0,0,a)
  for(const s of [-1,1]){
   beam(size+.07,r,1.28,.93,s*size*.5,i%3?bark:0x623923)
   beam(.13,r,1.18,.88,s*(size+.06),i%3?0xe49850:0xd18346)
   beam(.15,r-.27,.1,.82,s*(size+.1),oak)
   beam(.15,r+.22,.067,.86,s*(size+.1),honey)
  }
  if(i%2===0){
   f(2,6.16*u,.12+6.16*v,0,2.27,1.84,4.66,i%4?leaf:ivy)
   f(2,6.15*u,.17+6.15*v,-size,.79,.87,.85,0x9cca49)
  }
 }
 for(const s of [-1,1]){
  for(let i=0;i<5;i++)f(2,s*(5.25+i*.32),.35+.24*sin(i),-size-.16,.84,.92,.93,i%2?leaf:ivy)
  acorn(f,s*4.88,.79,-size-.62,1.18)
  acorn(f,s*5.77,.53,-size-.92,.78)
  for(let i=0;i<3;i++)f(2,s*(4.34-i*.34),3.31+.36*i,-size-.27,.78,.35,.33,i%2?leaf:ivy,0,0,s*.49)
 }
}
function boardwalk(t,path){
 const rails=[]
 for(const side of [-1,1]){
  let prev
  for(let j=0,m=12;m<path.len-13;j++,m+=1.5){
   const p=path.point(m,side*4.1),n=t.project(p.x,p.z,10,0)
   if(!n||n.k||n.gap<3.95||abs(n.m-m)>2){prev=null;continue}
   p.y=terrain(t,n)
   const d=prev?distance(prev,p):0
   const span=d>.22&&d<2.7?{x:(p.x+prev.x)/2,y:(p.y+prev.y)/2,z:(p.z+prev.z)/2,
    yaw:Math.atan2(p.x-prev.x,p.z-prev.z),length:hypot(d,p.y-prev.y),pitch:-Math.atan2(p.y-prev.y,d)}:null
   rails.push({p,j,span,side})
   prev=p
  }
 }
 return rails
}
export function groveView(batch,t,r,g,eye){
 const q=t.zones[10],[high,low]=q.paths
 const eyes=[sightline(eye,r.p)]
 if(g.track===t&&!g.hop&&distance(g.b,r.p)<22)eyes.push(sightline(eye,g.b))
 if(r.flight)eyes.push(sightline(eye,r.flight.target))
 const local=p=>{
  const f=batch.local(p),u=cos(p.yaw),v=sin(p.yaw)
  return (kind,x,y,z,w,h,d,...args)=>{
   const radius=.5*hypot(w,h,d)
   for(const blocked of eyes)if(blocked(p.x+u*x+v*z,p.y+y,p.z-v*x+u*z,radius))return
   f(kind,x,y,z,w,h,d,...args)
  }
 }
 for(const path of [high,low])for(const pin of path.pins){
  if(pin.op==='跳'||distance(pin,r.p)>27)continue
  const p={...pin,y:terrain(t,{i:10,k:path.k,m:pin.m})}
  grovePin(local(p),path,pin,g.time)
 }
 for(const [at,size] of [[18,2.83],[43,2.18]]){
  const p=low.point(at)
  if(distance(p,r.p)<39)treeHollow(local({...p,y:0}),size)
 }
 high.rails??=boardwalk(t,high)
 for(const {p,j,span,side} of high.rails){
  if(distance(r.p,p)>34)continue
  const f=local(p)
  f(3,0,.38,0,.24,1.48,.24,bark)
  f(3,0,1.1,0,.31,.14,.31,honey)
  if(span){
   const link=local(span)
   for(const h of [.45,.91])link(0,0,h,0,.1,.099,span.length+.024,h===.91?oak:pale,0,span.pitch)
  }
  for(let k=0;k<3;k++)f(2,.26*side,.08+.18*k,.33*sin(k+j),.82,.54,.77,k%2?ivy:leaf)
  if(j%3===1)for(let k=0;k<3;k++)f(2,0,.64+.1*cos(k),.24*k-.27,.19,.19,.19,k===1?honey:0xffefcf)
 }
}
