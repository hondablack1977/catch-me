import {attractions,harness,switchView} from './attractions'
import {arcadeFloor} from './midway-games.mjs'
import {hallGrid,hallPaint,cabinet,arcadeRider,arcadeSet,arcadePin} from './neon'
import {forecourt,wheelScene,cabin,wheelCamera} from './midway'
import {release as wheelExit,boarding as embark,finish as wheelEnd,officeDoor} from './wheel.mjs'
import {gondola,stuntTower,dropView,dropMotion,apron} from './stunt'
import {finish as dropEnd,bottom as brakeTime} from './drop.mjs'
import {riverMesh,locks,wake,impact,landing} from './rapids'
import {flumeMesh,terminals,flume,vehicle} from './washway'
import {start as washStart,finish as washEnd,parked,pier,birdDock} from './wash.mjs'
import {groveView,groveFloor} from './woodland.mjs'
import {springGate} from './springfield'
import {start as springStart,finish as springEnd} from './spring.mjs'
import {groveGrid,clearGrove} from './grove.mjs'
import {transform,exitHall,chair} from './zipway'
import {zipPose,zipEnd,zipStart,brake,frame,threshold,lift as cableLift} from './zipline.mjs'
import {creamMask,froth,birdSpoon,pastryDeck} from './patisserie'
import {halls} from './dining.mjs'
import {flyingChair,tableLinen,banquetFloor,banquetPin,banquetSpill,diningHall,serviceItem} from './banquet'
import {athlete,warmup,ownProp} from './athletes'
import {scatter,stock,aftermath,staff} from './articles'
import {encounter,edgeTrim,gateway,landmark} from './fixtures'
import {deck,shore,swimmerPose,ease} from './pool.mjs'
import {cutPools,waterSheet,basin,spray} from './basin'
import {diveKit} from './divekit'
import {airspace} from './airshow'
import {openOcean} from './pelagic'
import {oceanView} from './reef'
import {building,feature,reaction,surroundings} from './scenery'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {actor} from './actor'
import {distance,rides,ridePos,titles,offset,terrain} from './tracks.mjs'
import {wrap,clamp} from './sim.mjs'
const {abs,min,max,sin,cos,PI,hypot,floor:int}=Math
const light=0xfff3ce,gold=0xffbb3e,red=0xdf3b3e,ink=0x16304b,teal=0x008e92,blue=0x3474ce,pink=0xf5699c,lime=0x91cb42
const palettes=[null,null,null,
 [0xf0bd88,0xc63d37,0xfdca60,0x753335,0xffe6c3],
 [0x86be69,0xe8c07b,0xf9e7b9,0x307957,0xb5e7f6],
 [0xb97644,0x2985a1,0xffedc4,0x173d67,0xd1ecf0],
 [0x5899ac,0x277295,0x8ae0dc,0x133858,0x8edbe7],
 [0x615770,0x986657,0xffb63c,0x33324a,0xfedbb5],
 [0x252042,0x433377,0x66fbeb,0xc84183,0x412459]]
const hex=k=>'#'+k.toString(16).padStart(6,'0')
function road(t,wet,launch=false){
 const [bg,color,trim,edge]=palettes[t.id],can=document.createElement('canvas')
 can.width=can.height=3072
 const c=can.getContext('2d')
 c.scale(6.4,6.4);c.translate(-480,-480)
 c.fillStyle=hex(wet?0x337c92:bg);c.fillRect(480,480,480,480)
 c.lineCap=c.lineJoin='round'
 if(t.id===3)banquetFloor(c,t)
 else{
 const lines=new Path2D()
 for(const q of t.zones)if(!!q.wet===wet)for(const r of q.paths){
  const p=r.point(0)
  lines.moveTo(p.x,p.z)
  for(const a of r.seg)lines.lineTo(a.x+a.len*a.u,a.z+a.len*a.v)
 }
 const borders={
  4:[[8.6,0x94b658],[8.2,0xdba758],[7.91,color]],
  5:[[9.7,edge],[9.3,trim],[9,color],[7,trim],[6.81,color],[2.38,0x61adc4],[2.29,color]],
  6:[[9.5,edge],[8.4,trim],[8.14,color]],
  7:[[9.4,0x694945],[8.49,color]],
  8:[[9.54,0xe1399b],[9.27,edge],[8.35,trim],[8.12,color]]
 }
 for(const [w,v] of borders[t.id]){
  c.lineWidth=w;c.strokeStyle=hex(v);c.stroke(lines)
 }
 if(t.id===8)hallPaint(c,t)
 c.lineWidth=.08;c.strokeStyle='#fff8c633'
 for(let i=0;t.id!==4&&i<480;i+=t.id===8?2:4){
  c.beginPath();c.moveTo(480+i,480);c.lineTo(480+i,960);c.stroke()
  c.beginPath();c.moveTo(480,480+i);c.lineTo(960,480+i);c.stroke()
 }
 for(let j=0;j<13000;j++){
  c.fillStyle=j%2?'#fff9ee18':'#4123130b'
  c.fillRect(480+(j*13.452)%480,480+(j*41.217)%480,1.5,.13)
 }
 }
 if(t.id===4)groveFloor(c,t.zones[10])
 if(t.id===6&&!wet)cutPools(c,t)
 if(launch){
  const e=threshold(t)
  if(t.id===4||t.id===5||t.id===6||t.id===7||t.id===8){
   c.save();c.translate(e.x,e.z);c.rotate(-e.yaw)
   c.clearRect(-25,1,50,132);c.restore()
  }else c.clearRect(e.x,e.z-92,115,184)
 }
 const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let surface
 if(t.id===4||t.id===8){
  const {positions,uv,index}=t.id===8?hallGrid():groveGrid(t)
  surface=new T.BufferGeometry()
  surface.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  surface.setIndex(index)
  surface.computeVertexNormals()
 }else surface=new T.PlaneGeometry(480,480)
 const mesh=new T.Mesh(surface,new T.MeshStandardMaterial({map:tex,roughness:.9,alphaTest:t.id===6||launch?.35:0}))
 if(t.id===6&&!wet){
  // Mask the underside of the hall outside the four openings.
  const bottom=new T.Mesh(mesh.geometry,new T.MeshBasicMaterial({map:tex,side:T.BackSide,alphaTest:.35,color:0x8cdeef}))
  bottom.position.z=-.14
  mesh.add(bottom)
 }
 mesh.position.set(720,wet?-5.5:-.014,720);mesh.rotation.x=-PI/2;mesh.receiveShadow=true
 return mesh
}
function batches(scene,capacity=3500,mat=new T.MeshStandardMaterial({roughness:.69})){
 const bright=new T.MeshBasicMaterial(),dummy=new T.Object3D(),col=new T.Color()
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,10,7)
 const bank=[cube,new RoundedBoxGeometry(1,1,1,1,.16),sphere,new T.CylinderGeometry(.5,.5,1,16),new T.TorusGeometry(.46,.04,6,26),new T.ConeGeometry(.5,1,12),cube,sphere].map((geo,i)=>{
  const mesh=new T.InstancedMesh(geo,i>=6?bright:mat,capacity)
  mesh.frustumCulled=false;mesh.castShadow=i<6;mesh.receiveShadow=true;mesh.count=0;scene.add(mesh)
  return mesh
 })
 // Additional sculpted shapes share this view's transform and lighting.
 const shapes=new Map()
 function register(geo){
  const mesh=new T.InstancedMesh(geo,mat,96)
  mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
  mesh.count=0;scene.add(mesh);bank.push(mesh);shapes.set(geo,mesh)
  return mesh
 }
 let rise=0
 const draw=(kind,x,y,z,w,h,d,C,yaw=0,pitch=0,roll=0)=>{
  const m=typeof kind==="number"?bank[kind]:shapes.get(kind)||register(kind),i=m.count
  if(i>=m.instanceMatrix.count)return
  dummy.position.set(x,y+rise,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix()
  m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,col.setHex(C));m.count++
 }
 const local=(p,a=p.yaw||0)=>{const u=cos(a),v=sin(a)
  return (kind,x,y,z,w,h,d,C,yaw=0,pitch=0,roll=0)=>draw(kind,p.x+x*u+z*v,p.y+y,p.z-x*v+z*u,w,h,d,C,a+yaw,pitch,roll)
 }
 return {draw,local,lift:y=>{rise=y},reset(){for(const m of bank)m.count=0},flush(){for(const m of bank){m.visible=!!m.count;if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}}}
}
function panels(scene){
 const cache=new Map(),parts=[]
 let n=0
 function sign(p,label,width=4,color=ink){
  let mat=cache.get(label)
  if(!mat){
   const c=document.createElement('canvas');c.width=768;c.height=144
   const ctx=c.getContext('2d')
   ctx.fillStyle=hex(color);ctx.beginPath();ctx.roundRect(3,3,762,138,29);ctx.fill()
   ctx.strokeStyle='#ffe19b';ctx.lineWidth=5;ctx.stroke()
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff3cd';ctx.font='900 76px system-ui'
   ctx.fillText(label,384,68,696)
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
   mat=new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide})
   cache.set(label,mat)
  }
  let m=parts[n++]
  if(!m){m=new T.Mesh(new T.PlaneGeometry(1,1),mat);scene.add(m);parts.push(m)}
  m.visible=true;m.material=mat;m.position.set(p.x,p.y,p.z);m.rotation.y=p.yaw+PI;m.scale.set(width,width*.1875,1)
 }
 sign.reset=()=>{n=0;for(const m of parts)m.visible=false}
 return sign
}
function tree(f,j){
 f(3,0,1,0,.43,2.5,.43,0x96603d)
 for(let i=0;i<4;i++)f(2,sin(i*2)*.61,2.32+i*.41,cos(i*2)*.56,2.5,2.4,2.3,[0x317850,0x559c46,0x80b844,0xb7d761][i])
 for(let i=-2;i<=2;i++){f(2,i*.28,.36,.52,.54,.58,.7,0x41845b);f(2,i*.28,.66,.52,.2,.2,.2,j%2?pink:gold)}
}
function fish(f,c,t){
 f(2,0,0,0,.41,.51,1.05,c);f(2,0,0,.16,.43,.52,.13,light)
 f(5,.14*sin(6*t),0,-.57,.46,.57,.27,c,0,PI/2)
 for(const j of [-1,1])f(2,j*.15,.08,.29,.085,.085,.085,ink)
}
function house(f,j,col){
 const h=3+j%4
 f(0,0,h/2,0,3.7,h,3.4,col);f(0,0,h,0,4,.28,3.7,light)
 for(const s of [-1,1])for(let i=1;i<h;i+=1.55)f(6,s*.84,i,-1.71,.9,.82,.03,i>3?gold:0xa8dae2)
}
function arcade(f,j,t){
 f(1,0,1.22,0,1.5,2.44,1.34,j%2?0x6143ac:0xbe387f)
 f(1,0,1.65,-.67,1.25,1.14,.16,ink)
 f(6,0,2.29,-.71,1.28,.12,.05,j%2?0xffbf4a:0x46f4de)
 f(1,0,1,-.88,1.48,.23,.65,0x27559a)
 for(let i=0;i<4;i++)f(7,.17+i*.12,1.16,-.98,.1,.08,.1,i%2?red:gold)
 f(3,-.36,1.22,-1,.06,.24,.06,ink);f(2,-.36,1.39,-1,.18,.18,.18,red)
 for(let i=-1;i<=1;i++)for(let k=0;k<2;k++)f(6,i*.29+.09*sin(t*3),1.59+k*.26,-.76,.19,.14,.02,k?pink:lime)
}
function decor(f,id,i,j,t){
 const col=[red,gold,teal,pink,blue][j%5]
 if(id===4){
  if(j%3)tree(f,j)
  else{
   f(1,0,.56,0,2.2,.15,.7,0xa95e35);f(1,0,.95,.35,2.2,.59,.1,0xbd7544)
   for(const s of [-1,1])f(0,.8*s,.24,0,.13,.55,.52,teal)
   if(i===2){f(0,0,.05,-1,2.6,.06,1.35,red);for(let k=-3;k<=3;k++)f(0,k*.4,.09,-1,.18,.02,1.3,light)}
   else f(2,.7,.81,0,.57,.5,.51,red)
  }
 }else if(id===5){
  if(j%3===0||i===10){
   f(3,0,1.73,0,.14,3.6,.14,blue);f(1,0,3.5,0,2.34,1.29,.12,light)
   f(0,0,3.44,-.09,.84,.62,.03,red);f(0,0,3.44,-.12,.74,.53,.03,light)
   f(4,0,3.15,-.54,.85,.85,.85,red,0,PI/2)
   for(let k=0;k<8;k++)f(3,.33*sin(k*.785),2.92,-.54+.33*cos(k*.785),.025,.48,.025,light)
  }else for(let k=0;k<4;k++){
   f(0,0,.3+k*.45,k*.55,4,.48,.78,0x364966)
   for(let h=-1;h<=1;h++)f(1,h*1.12,.67+k*.45,k*.55,.95,.28,.6,k%2?gold:blue)
  }
 }else if(id===6){
  for(let k=0;k<7;k++){
   const h=1.2+1.3*abs(sin(j*7+k))
   f(2,cos(k)*.68,h*.42,sin(k)*.65,.39,h,.41,[0xf46667,0xf6a43b,0x49c5b3,0x8d6deb][k%4],0,0,sin(k)*.54)
  }
  f(2,0,.1,0,2,.77,2.2,0x426b81)
 }else if(id===7){
  if(j%3===1||i===10)house(f,j,col)
  else{
   for(const s of [-1,1])f(0,s*.57,1.08,0,.095,2.45,.13,ink,0,0,s*.45)
   f(3,0,2.43,0,1.09,1.37,1.09,ink,0,PI/2)
   f(7,0,2.45,-.68,.91,.91,.09,0xffe795)
   for(const s of [-1,1])f(0,s*.71,2.43,-.95,.54,.93,.06,ink,-s*.94)
  }
 }else arcade(f,j,t)
}
function obstacle(f,t,q,r,p,time){
 const {op}=p,i=q.i,id=t.id
 if(id===3)return banquetPin(f,q,p,time)
 if(id===4&&i===10&&p.op!=='跳')return
 if(id===7&&i===5&&p.j===0){
  const fold=clamp((time-t.wall)/.45)||0
  for(const s of [-1,1])f(1,s*2.19,1.41*(1-fold)+.08,1.42*fold,2.9,2.84,.13,0xb9563a,0,fold*PI/2)
  if(!fold)for(const s of [-1,1])for(let j=0;j<4;j++)f(0,s*1.61,.44+j*.62,-.1,.45,.09,.03,light,0,0,s*(j%2?.75:-.75))
  return
 }
 if(!q.wet)encounter(f,id,q,p,time)
}
function fixture(f,id,i,t,ord){
 if(id===4&&[8,9].includes(i)){
  f(3,0,1.2,0,1.3,2.4,1.3,0xc8854b);f(3,0,2.41,0,1.2,.09,1.2,0x68ddfb)
  for(let j=0;j<8;j++)f(7,.4*sin(j),2.7+.55*sin(j+t*4),.4*cos(j),.15,.23,.15,0x68ddfb)
  if(i===9)f(1,0,.45,1.1,4,.18,.88,gold,0,0,.38*sin(4*t))
 }
 if(id===5&&i===7){f(1,0,.26,0,1.7,.5,5,ink);for(let j=0;j<9;j++)f(0,0,.53,((t*4+j*.55)%5)-2.5,1.56,.06,.085,light)}
 if(id===7&&i===17){f(1,0,.43,0,1.8,.75,3.1,red);f(1,0,.96,0,1.44,.65,1.72,ink);for(const x of [-1,1])for(const z of [-1,1])f(3,x,.33,z,.64,.32,.64,ink,0,0,PI/2)}
 if(id===8&&i===7){
  f(0,0,4,0,4,.32,.36,pink);const h=2.6+.73*sin(t*3)
  f(3,0,(h+4)*.5,0,.11,4-h,.11,gold)
  for(const k of [-1,1])f(1,.3*k,h-.34,0,.15,.99,.26,gold,0,0,k*.57)
 }
 if(id===8&&[10,11].includes(i)){f(2,0,1+abs(sin(t*3)),0,1.43,1.43,1.43,0xaad4fc);f(1,0,.48,0,3,.23,.48,pink,0,0,sin(t*4)*.55)}
}
function extras(t,q,r){
 const props=[]
 for(let m=3;m<r.len-2;m+=2.35)for(const j of [-1,1]){
  const p=r.point(m,j*4.31),n=t.project(p.x,p.z,q.i)
  if(!n||n.gap<3.96)continue
  const y=t.id===6?0:terrain(t,{...p,i:q.i,k:r.k,m})
  const near=r.point(m,j*5.85),base=t.project(near.x,near.z,q.i)
  const rank=int(m/2.35)
  props.push({p:{...p,y},j,rank,room:!base||base.gap>5.12})
 }
 return props
}
function fieldView(batch,sign,t,r,g,eye,wet){
 const {draw,local}=batch,now=g.time,id=t.id,[bg,col,trim,edge]=palettes[id]
 const hero=r.p,zoom=r.flight?.zoom||0
 function block(o){
  if(id!==8&&distance(o,hero)<1.8)return false
  const x=eye.x-hero.x,z=eye.z-hero.z
  const d=clamp(((o.x-hero.x)*x+(o.z-hero.z)*z)/(x*x+z*z||1))
  return d>(id===8?.04:.12)&&hypot(o.x-hero.x-d*x,o.z-hero.z-d*z)<(id===8?1.86:1.43)
 }
 surroundings(batch,t,r,now,wet,{tree,arcade,staff,house,fish})
 if(!wet)attractions(batch,t,r,g,eye)
 if(id===8)arcadeSet(batch,t,r,g,block)
 if(id===5&&r.nav.i===0)warmup(batch,t,r,now,block)
 if(id===3)diningHall(batch,t,r,now,eye)
 if(id===4&&abs(r.nav.i-10)<=1)groveView(batch,t,r,g,eye)
 for(const q of t.zones){
  if(abs(q.i-r.nav.i)>2||q.wet!==wet)continue
  building(batch,t,q,hero,now,palettes[id],eye)
  for(const path of q.paths){
   if(id!==3&&!path.props)path.props=extras(t,q,path)
   for(const {p,j,rank,room} of path.props||[]){
    if(distance(p,hero)>32||block(p))continue
    if(id===4&&q.i===10&&(!path.k||[18,43].some(m=>distance(p,path.point(m))<8)))continue
    if(id===6&&shore(t,{i:q.i,m:Math.min(rank*2.35,path.len),k:path.k})?.d> -6)continue
    const f=local(p)
    if(id===6&&[8,9,10].includes(q.i)&&j===1&&rank%2&&!path.pads?.some(o=>rank*2.35>o.m-7&&rank*2.35<o.end+6)){
     const at=path.point(Math.min(rank*2.35,path.len))
     local({...at,y:0})(4,0,0,0,10.3,10.3,2.3,0x61d3de)
     local({...at,y:0})(4,0,0,0,10.88,10.88,1.3,0x194057)
     fish(local({...at,y:5.67+sin(now)*.37},now*.25),gold,now)
    }
    if(!wet){
     edgeTrim(f,id,q.i,j,rank)
     if(room&&rank%2===1){
      const a=offset(p,j*1.65)
      if(id===8)a.y=arcadeFloor(a.x,a.z)
      const fn=local(a,p.yaw+j*PI/2)
      if(id===8&&cabinet(fn,q.i,rank,now,path.k))continue
      if(rank%4===1&&landmark(fn,id,q.i,now,rank))continue
      if(rank%4===1&&id!==4&&id!==7||id===4&&[1,5,6,11,12,14,15].includes(q.i)&&rank%4===1||id===7&&q.i!==10&&rank%4===1)feature(fn,id,q.i,now,rank)
      else decor(fn,id,q.i,rank+q.i,now)
      if(rank%3===1)fixture(fn,id,q.i,now,rank)
     }
    }else{
     const fn=local({...p,y:-5.39})
     decor(fn,6,q.i,rank,now)
     if(rank%2)fish(local({...p,y:2+1.5*sin(rank+now)}),rank%3?gold:pink,now)
     for(let k=0;k<3;k++)f(7,j*.7,-8+((now+rank+k*.21)%10),sin(k),.09,.12,.09,0x9ef6f0)
    }
   }
   if(!wet&&[3,7].includes(id)){
    for(let m=0;m<path.len;m+=1){
     const p=path.point(m),n={i:q.i,k:path.k,m},a=terrain(t,n)
     if(distance(p,hero)>33||!a)continue
     const b=terrain(t,{...n,m:min(path.len,m+1)})
     local({...p,y:0})(0,0,(a+b)/2-.13,0,id===3?5.59:8.6,.26,1.9,id===3?0x97412c:col,0,-Math.atan(b-a))
    }
   }
   for(const pin of path.pins){
    if(pin.removed||r.preview&&distance(pin,hero)<8||distance(pin,hero)>27||block(pin)||zoom>.16&&distance(pin,hero)<6)continue
    const y=terrain(t,{i:q.i,k:path.k,m:pin.m})
    if((pin.op==='左'||pin.op==='右')&&!(id===8&&[7,9,10,11].includes(q.i))){
     switchView(local({...pin,y}),t,q,pin,now);continue
    }
    if(id===8&&arcadePin(local({...pin,y}),q,pin,now,r))continue
    obstacle(local({...pin,y}),t,q,path,pin,now)
   }
  }
  const start=q.route.point(2.4),base=id===6?0:terrain(t,{i:q.i,k:q.pick,m:2.4})
  if(distance(start,hero)<36&&!block(start)&&(!r.preview||distance(start,hero)>7)){
   const f=local({...start,y:base})
   gateway(f,id,q.i)
   if(distance(start,hero)>4&&(eye.x-start.x)*sin(start.yaw)+(eye.z-start.z)*cos(start.yaw)<0)sign({...start,y:base+3.65},String(q.i+1).padStart(2,'0')+'  '+(id===3?halls[q.i]+' · ':'')+q.name,5.7,edge)
  }
  for(const o of q.items){
   const age=now-o.hit
   let subject=o
   if(o.stumble&&age>=0&&age<1.45){
    const d=.075*(1-(1-clamp(age/.33))**3)*(1-ease((age-.88)/.57))
    subject={...o,x:o.x+d*o.stumble.x,z:o.z+d*o.stumble.z}
   }
   const gap=distance(subject,hero)
   if(o.spent||gap>25||block(subject)||zoom>.12&&gap<6.6)continue
   if(o.active&&gap<2.7&&(o.x-hero.x)*(eye.x-hero.x)+(o.z-hero.z)*(eye.z-hero.z)>.7)continue
   if(o.kind==='chair')flyingChair(batch,o)
   else if(o.source){
    const f=local({...o,y:o.base+o.y},o.yaw+o.angle)
    obstacle(f,t,q,q.paths[o.source.k||0],o.source,now)
   }else if(id===3)serviceItem(batch,subject,now)
   else if(id===5&&o.kind==="guest")athlete(batch,subject,now)
   else stock(batch,id,subject,now)
  }
 }
 if(wet){
  if(r.preview){
   const face=eye.clone().sub(hero).setY(0).normalize()
   for(let i=0;i<7;i++){
    const d=2.8+i%3,l=5.5-((now*.81+i*1.68)%11)
    const pos={x:hero.x-face.x*d+face.z*l,y:hero.y+1.28+.36*sin(i*5+now*1.6),z:hero.z-face.z*d-face.x*l}
    fish(local(pos,Math.atan2(-face.z,face.x)),i%2?gold:0xff8148,now)
    for(let j=0;j<4;j++)draw(7,pos.x+.28*sin(j),pos.y+.3+(now+j*.32)%1.55,pos.z,.06,.08,.06,0xb3f8ff)
   }
  }
  for(let j=0;j<7;j++){
   const p={x:hero.x+8*sin(j*5+now*.23),y:hero.y+2.8+.81*cos(j),z:hero.z+11*cos(j*4+now*.2)}
   fish(local(p,j+now*.2),orange(j),now)
  }
 }
 const last=t.zones[19],end=last.route.point(last.route.len-1)
 if(id===3&&r.nav.i===19&&!(g.finalStation&&g.station===3)){
  const p=q=>last.route.point(q)
  for(const d of [9,40]){
   const a=p(d)
   if(distance(a,hero)>2&&distance(a,hero)<32&&!block(a)){
    local({...a,y:0})(0,0,6.13,0,.09,4.38,.09,gold)
    sign({...a,y:3.43},'高空滑索上客台',4.98,0x902427)
   }
  }

 }else if(r.nav.i===19&&distance(end,hero)<35&&!((id===4||id===5||id===6||id===7||id===8)&&!(g.finalStation&&g.station===id))){
  const f=local({...end,y:0})
  gateway(f,id,19)
  if(!g.finalStation||g.station!==id)for(const x of [-1,1]){
   const dock=offset(end,x*1.7)
   seat(local({...dock,y:.32}),id,x<0?1:0,now)
  }
  sign({...end,y:3.7},g.finalStation&&g.station===id?'最后一扑':titles[id-1],5.5,edge)
 }
 for(const e of t.shows){
  const a=now-e.start
  if(a>1.55||distance(e,hero)>24||zoom>.16&&distance(e,hero)<7)continue
  const base=local(e),big=e===t.cloth
  const f=(kind,x,y,z,w,h,d,c,yaw,pitch,roll)=>{
   // Throw-out pieces between the lens and player shrink near the lens.
   const a=e.yaw||0,dx=e.x-hero.x+x*cos(a)+z*sin(a),dz=e.z-hero.z+z*cos(a)-x*sin(a)
   const back=((eye.x-hero.x)*dx+(eye.z-hero.z)*dz)/max(1,distance(eye,hero))
   const scale=clamp((3.43-back)*.73)
   if(scale>.04)base(kind,x,y,z,w*scale,h*scale,d*scale,c,yaw,pitch,roll)
  }
  if(id===3){
   if(e.role!=='stool')banquetSpill(f,a,big,e.style==='gift'?'gift':e.role)
  }else if(!(id===5&&e.person&&ownProp(e.role)))scatter(f,e.role,a,e.person)
 }
 for(const e of t.gifts)if(!e.landed||e.empty)steamer(local(e),e.age*4)
}
const orange=i=>[gold,red,teal,light,pink][i%5]
function steamer(f,a=0){
 for(let j=0;j<3;j++){
  f(3,0,.11*j,0,.75,.115,.75,j%2?0xdf9447:0xf4be70,a)
  f(3,0,.11*j+.049,0,.785,.026,.785,0xad592a)
 }
 for(let i=-2;i<=2;i++)f(0,i*.118,.284,0,.066,.022,.64-.073*abs(i),0xd38b42)
 f(4,0,.315,0,.19,.18,.57,0x8e421f,a)
}
import {seat,attraction,team,cityBelow} from './rides'
// Same windows and paving on the first and last frames of free driving.
export function officeLanding(scene){
 const group=new T.Group(),batch=batches(group,96)
 forecourt(batch.draw,panels(group))
 batch.flush()
 const origin=frame(wheelEnd,officeDoor)({x:0,y:0,z:0})
 group.position.set(origin.x,0,origin.z);group.rotation.y=origin.yaw
 scene.add(group)
 return group
}
// Only the wheel's structural beams use this material. Project each
// fragment onto the camera-facing plane through this viewport's rider.
// The same beam stays opaque behind the rider and outside the silhouette.
function wheelBraces(scene){
 const focus=new T.Vector3()
 const material=new T.MeshStandardMaterial({roughness:.69,transparent:true,depthWrite:true})
 material.onBeforeCompile=shader=>{
  shader.uniforms.riderFocus={value:focus}
  shader.fragmentShader='uniform vec3 riderFocus;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 centerVS=(viewMatrix*vec4(riderFocus,1.)).xyz;
   vec2 delta=vViewPosition.xy*centerVS.z/vViewPosition.z-centerVS.xy;
   float foreground=smoothstep(0.,.42,-centerVS.z-vViewPosition.z);
   float edge=smoothstep(.72,1.28,length(delta*vec2(1.,.92)));
   diffuseColor.a*=mix(1.,edge,foreground);
   if(diffuseColor.a<.002)discard;
   #include <opaque_fragment>
  `)
 }
 const rods=batches(scene,416,material)
 return {draw:rods.draw,flush:rods.flush,begin(p){
  rods.reset()
  if(p)focus.set(p.x,p.y+.60,p.z)
  else rods.flush()
 }}
}
export function theatre(renderer,lobby){
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff2dd,2.04),sky=new T.HemisphereLight(0xffffff,0xffdcc1,1.68)
 scene.add(sun,sun.target,sky)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00031;sun.shadow.normalBias=.014
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.1,far:112})
 sun.shadow.camera.updateProjectionMatrix()
 const batch=batches(scene),sign=panels(scene),models=['corgi','cat','chicken'].map(actor)
 const braces=wheelBraces(scene)
 const masks=models.map(creamMask),pastry=pastryDeck()
 scene.add(pastry)
 const divingGear=models.map(diveKit)
 for(const m of models)scene.add(m.root)
 const grounds=new Map(),sheet=waterSheet(scene)
 const pelagic=openOcean(scene),flyovers=airspace(scene)
 scene.background=new T.Color();scene.fog=new T.Fog(0xe6d6c6,14,40)
 function render(g,r,v,dt,speech){
  const {cam}=v,t=r.course,m=r.transit,f=r.flight,zoom=f?.zoom||0
  const zip=m?.id===3,p=zip?zipPose(m):r.p
  const boarding=t?.id===3&&r.nav.i===19&&!(g.finalStation&&g.station===3)&&!r.preview
  const launch=boarding?ease((23-(t.finish-r.nav.d))/15):0
  const arriving=zip?ease((m.t-15)/3):0
  const bouncing=m?.id===4
  const pad=t?.id===4&&r.nav.i===19&&!(g.finalStation&&g.station===4)&&!r.preview
  const jumpIn=pad?ease((39-(t.finish-r.nav.d))/24):0
  const wheel=m?.id===8
  const station=t?.id===8&&r.nav.i===19&&!(g.finalStation&&g.station===8)&&!r.preview
  const tower=m?.id===7
  const gantry=t?.id===7&&r.nav.i===19&&!(g.finalStation&&g.station===7)&&!r.preview
  const river=m?.id===6, washing=m?.id===5||river
  const locker=(t?.id===5||t?.id===6)&&r.nav.i===19&&!(g.finalStation&&g.station===t.id)&&!r.preview
  const dest=tower?g.routes[8]:washing&&m.t>(river?6.2:7)?g.routes[m.id+1]:zip&&m.t>6.5?g.routes[4]:bouncing&&m.t>=5?g.routes[5]:null
  const origin=dest?{...dest.locate(1),y:0}:null
  const finish=tower?dropEnd:river?pier:washing?washEnd:bouncing?springEnd:zipEnd()
  const intoRide=wheel?frame(officeDoor,wheelEnd):dest?frame(origin,finish):null
  pastry.visible=m?.id===2
  for(const mask of masks)mask(-1)
  const wet=!!t?.zones[r.nav.i].wet,id=t?.id
  const pool=id===6&&!r.preview&&!v.lineup?shore(t,r.nav):null
  const lift=id===6&&wet?deck:0
  const diver=pool?swimmerPose(t,r,g.time,lift):null
  const sub=diver?.blend??Number(wet)
  const shock=r.hitPower*max(0,1-(g.time-r.hitTime)/.45)**2
  if(!v.lineup){
   if(v.lastSet!==(m||t)){v.lastSet=m||t;v.heading=r.heading}
   v.heading+=wrap(r.heading-v.heading)*(1-Math.exp(-dt*12))
   const u=sin(v.heading),w=cos(v.heading),vertical=m?p.y:id===3&&r.nav.i!==10&&!r.flight&&r.tableEye!=null?r.tableEye:r.floor+(p.y-r.floor)*.53
   const cup=m?.id===2,age=g.time-(m?.foam??-10)
   const close=cup?ease(age/.29)*ease((1.52-age)/.36):0
   const back=cup?5.1-1.85*close:m?6.8:3.85+abs(r.speed)*.054
   cam.near=.06
   cam.up.set(0,1,0)
   cam.position.set(p.x-back*u,vertical+(cup?2.87-1.51*close:m?3.42:2.45)+shock*.13*sin(g.time*60),p.z-back*w)
   const look=new T.Vector3(p.x+u*1.87,vertical+.47,p.z+w*1.87)
   // Keep the bird in both narrow views through the opening bends.
   if((id===3||id===4||id===7)&&g.dual&&r.nav.d<12&&!f){
    const lead=max(0,1-r.nav.d/12)*(id===3?1.32:id===4?.69:.94)
    look.x+=w*lead;look.z-=u*lead
   }
   if(zip){
    const pull=ease(m.t/1.2)*(1-arriving)
    const back=4.29+1.39*pull,dx=sin(p.yaw),dz=cos(p.yaw)
    const jump=cableLift(m)
    cam.position.set(p.x-back*dx,p.y+2.45+.25*pull-jump*.89,p.z-back*dz)
    look.set(p.x+dx*1.87,p.y+.47+.85*arriving+.12*pull-.16*jump,p.z+dz*1.87)
   }
   if(bouncing){
    const up=ease(m.t/1.27),air=up*ease((18-m.t)/1.33)
    const range=4.28+air*1.74,tilt=ease((p.y-.5)/6.8)
    const heading=p.yaw*(1-air*.68)
    const x=sin(heading),z=cos(heading)
    cam.position.set(p.x-range*x,p.y+2.45+air*(.89+1.1*tilt),p.z-range*z)
    look.set(p.x+x*1.87,p.y+.47+.85*(1-up)+air*(.38-1.05*tilt),p.z+z*1.87)
   }
   const washAir=washing?ease(m.t/1.25)*ease((21-m.t)/1.44):0
   if(washing){
    const heading=v.heading*(1-.38*washAir),range=4.28+1.84*washAir
    const x=sin(heading),z=cos(heading)
    cam.position.set(p.x-range*x,p.y+2.45+.42*washAir,p.z-range*z)
    look.set(p.x+x*1.87,p.y+.47+.22*washAir,p.z+z*1.87)
   }
   if(river){
    const plunge=ease((m.t-10.1)/1.92)*ease((15.29-m.t)/1.03)
    const splash=impact(m.t)
    const behind=ridePos(6,max(0,m.t-.62),m.lane,m.safe)
    const ahead=ridePos(6,min(21,m.t+.38),m.lane,m.safe)
    cam.position.y+=max(0,behind.y-p.y)*.79+plunge*.46+splash*.49
    look.y+=(ahead.y-m.car.y)*washAir*.43
    if(g.dual)look.x+=.94*ease((m.t-19.84)/1.16)
   }
   const towerFov=tower?dropView(cam,look,p,m):0
   const wheelFov=wheel?wheelCamera(cam,look,p,m,g.dual):0
   if(m&&!zip&&!bouncing&&!washing&&!tower&&!wheel||id===4)look.y+=cup?.02+.13*close:m?1.03:.85
   if(wet){
    const pitch=r.pitch||0,dy=g.track===t&&!g.hop&&abs(r.nav.i-g.b.i)<=1?g.b.y-p.y:0
    const goal=clamp(pitch*.59-clamp(dy*.035,-.24,.24),-.78,.84)
    v.dip=(v.dip||0)+(goal-(v.dip||0))*(1-Math.exp(-dt*7))
    const tilt=v.dip,range=4.43,dist=range*cos(tilt)-1.16*sin(tilt)
    cam.position.set(p.x-dist*u,p.y+.58+range*sin(tilt)+1.16*cos(tilt),p.z-dist*w)
    look.set(p.x+u*3.55*cos(tilt),p.y+.83-3.55*sin(tilt),p.z+w*3.55*cos(tilt))
   }else v.dip=0
   if(pool){
    const height=diver.y-lift
    const close=ease((14-Math.abs(pool.d))/9)
    const airY=lift+Math.max(0,height)*.48
    const dryCam=new T.Vector3(p.x-back*u,airY+2.45+1.07*close,p.z-back*w)
    const dryLook=new T.Vector3(p.x+u*1.87,airY+.47-.76*close,p.z+w*1.87)
    if(!wet){
     cam.position.copy(dryCam);look.copy(dryLook)
    }else{
     const dy=diver.y-p.y
     cam.position.y+=dy;look.y+=dy
     cam.position.lerp(dryCam,1-sub);look.lerp(dryLook,1-sub)
     // Follow the animal through the surface even at minimum depth.
     const cap=5.37
     cam.position.y=Math.min(cam.position.y,cap+(1-sub)*5.3+ease((pool.d-23)/5)*6)
    }
   }
   if(f){
    const q=f.target,a=f.yaw-(wet?1.91:1.28),range=max(wet?3.85:3.47,2.88/cam.aspect)
    const focusY=pool?swimmerPose(t,g,g.time,lift).y:q.y
    cam.position.lerp(new T.Vector3(q.x-sin(a)*range,focusY+1.2,q.z-cos(a)*range),zoom)
    look.lerp(new T.Vector3(q.x-sin(f.yaw)*.42,focusY+.42,q.z-cos(f.yaw)*.42),zoom)
   }
   if(id===4&&r.nav.i===10){
    if(!r.nav.k){
     // Look past the crest and anticipate the first hairpin. Blend out
     // before a pounce, or if the player turns back voluntarily.
     const m=r.nav.m,path=t.zones[10].paths[0]
     const rise=ease((m-8)/5)*ease((25-m)/8)*(1-zoom)
     cam.position.y+=1.42*rise
     look.y+=.25*rise
     const bend=ease((m-14)/7)*ease((31-m)/7)*(1-zoom)
     if(bend){
      const next=path.point(m+9)
      const delta=wrap(Math.atan2(next.x-p.x,next.z-p.z)-v.heading)
      const yaw=v.heading+clamp(delta,-.56,.56)*bend*ease((1.85-abs(delta))/.6)
      cam.position.x+=back*(u-sin(yaw));cam.position.z+=back*(w-cos(yaw))
      look.x+=(sin(yaw)-u)*1.87;look.z+=(cos(yaw)-w)*1.87
     }
    }
    clearGrove(t,cam.position,p)
    if(f)clearGrove(t,cam.position,f.target)
   }
   let launchFov=0
   if(!m&&!wet&&!f&&r.trickAt&&g.time-r.trickAt<1.46){
    const jump=Math.max(0,Math.min(1,(p.y-r.floor)*.35))
    cam.position.y+=jump*.98;look.y+=jump*.43;launchFov=jump*6
   }
   if(id===8&&!m){
    const air=max(0,p.y-r.floor),dy=arcadeFloor(p.x+u*3,p.z+w*3)-r.floor
    cam.position.y=max(cam.position.y+(.31*air+.33*abs(dy))*(1-zoom),arcadeFloor(cam.position.x,cam.position.z)+.85)
    look.y+=(.33*dy+.14*air)*(1-zoom)
    launchFov=min(7,air*2.2)*(1-zoom)
   }
   cam.lookAt(look);cam.fov=launchFov+(wheel?wheelFov:tower?towerFov:washing?60+washAir*8+(river?5*ease((m.t-11)/2)*ease((15.9-m.t)/1.18):0):bouncing?64+4*ease(m.t)*ease(18-m.t)-4*ease(m.t-17):zip?60+8*ease(m.t/1.2)-4*arriving:m?68:pool?60+sub*9:wet?69:id===4?64:60)+min(abs(r.speed)*.37,5)-16*zoom;cam.rotateZ(r.steer*.019+shock*.029*cos(g.time*55));cam.updateProjectionMatrix()
  }
  const bgcolor=m?0xffddb6:wet?r.nav.i>=11?0x0b4167:0x119db6:palettes[id][4]
  scene.background.setHex(bgcolor);scene.fog.color.setHex(bgcolor);scene.fog.near=m?32:wet?7:17;scene.fog.far=m?96:wet?32:46
  if(washing||locker){
   const u=washing?ease((m.t-15)/5):0
   const open=washing?1-u:ease((39-t.finish+r.nav.d)/20)
   const from=m?.id||id
   scene.background.setHex(palettes[from][4]).lerp(new T.Color(palettes[from+1][4]),u)
   scene.fog.color.copy(scene.background)
   scene.fog.near=17+15*open;scene.fog.far=46+50*open
  }
  if(wheel||station){
   const u=wheel?ease((m.t-16.9)/2.1):0
   const open=wheel?1-u:ease((41-t.finish+r.nav.d)/22)
   scene.background.setHex(palettes[8][4]).lerp(new T.Color(0xcbeefb),open).lerp(new T.Color(0xfce8d3),u)
   scene.fog.color.copy(scene.background)
   scene.fog.near=17+14*open-5*u;scene.fog.far=46+52*open-16*u
  }
  if(tower||gantry){
   const u=tower?ease((m.t-14)/4):0
   const open=tower?1-u:ease((39-t.finish+r.nav.d)/20)
   scene.background.setHex(palettes[7][4]).lerp(new T.Color(0x96cdec),tower?.8*ease(m.t/5):0).lerp(new T.Color(palettes[8][4]),u)
   scene.fog.color.copy(scene.background)
   scene.fog.near=17+15*open;scene.fog.far=46+50*open
  }
  if(zip||launch){
   const parkLight=zip?ease((m.t-11)/5):0
   scene.background.setHex(0xffe6c3).lerp(new T.Color(0xffddb6),zip?ease(m.t/1.5):0).lerp(new T.Color(palettes[4][4]),parkLight)
   scene.fog.color.copy(scene.background)
   const open=zip?1-arriving:launch
   scene.fog.near=17+15*open;scene.fog.far=46+50*open
  }
  if(bouncing||jumpIn){
   const inside=bouncing?ease((m.t-15.4)/2.6):0
   scene.background.setHex(palettes[4][4]).lerp(new T.Color(palettes[5][4]),inside)
   scene.fog.color.copy(scene.background)
   const open=bouncing?1-inside:jumpIn
   scene.fog.near=17+19*open;scene.fog.far=46+63*open
  }
  if(wet){
   const shade=clamp((r.depth-4)/28)
   scene.background.lerp(new T.Color(0x072341),shade*.82)
   scene.fog.color.copy(scene.background)
   scene.fog.near=5;scene.fog.far=37-shade*7
  }
  if(pool&&wet){
   scene.background.lerp(new T.Color(palettes[6][4]),1-sub)
   scene.fog.color.copy(scene.background)
   scene.fog.near+=12*(1-sub);scene.fog.far+=9*(1-sub)
  }
  const shadow=pelagic(r,g,cam,wet&&!r.preview&&!m)+flyovers(g,launch>.14?{transit:{id:3,t:0}}:r,cam)
  sky.intensity=1.68-.33*shadow
  sun.intensity=2.04-1.24*shadow
  sky.groundColor.setHex(0xffd9b2).lerp(new T.Color(0x56adc9),sub)
  sun.position.set(p.x+25,p.y+51,p.z+31);sun.target.position.set(p.x,p.y,p.z)
  batch.reset();sign.reset()
  braces.begin(wheel?p:null)
  batch.brace=wheel?braces.draw:undefined
  for(const mesh of grounds.values())mesh.visible=false
  if(washing||locker){
   const key=(m?.id||id)===5?'wash':'surf'
   if(!grounds.has(key)){const mesh=key==='wash'?flumeMesh(5):riverMesh();grounds.set(key,mesh);scene.add(mesh)}
   const deckMesh=grounds.get(key),base=locker?threshold(t):washStart
   if(deckMesh.userData.clock)deckMesh.userData.clock.value=g.time
   deckMesh.visible=true;deckMesh.position.set(base.x,base.y,base.z);deckMesh.rotation.y=base.yaw
  }
  sheet(pool?.b,lift,g.time,sub)
  if(m){
   attraction(batch,sign,r,g)
   if(wheel||tower)for(const a of g.runners)if(a.course?.id===m.id){
    const lane=a.slot===Number(g.side)?1:-1
    const vehicle=wheel?cabin:gondola
    vehicle(batch,{t:0,side:lane,lane},team[Number(a.handling.id==='cat')],g.time)
   }
   if(dest){
    // Keep the landing, runners and props in the same frame on both sides.
    const key=dest.id*2,clone='arrival'+key
    if(!grounds.has(key)){const mesh=road(dest,false);grounds.set(key,mesh);scene.add(mesh)}
    if(!grounds.has(clone)){
     const mesh=grounds.get(key).clone()
     if(bouncing||washing||tower){
      // Only the indoor strip beyond the threshold belongs in this view.
      const w=48,d=37,geo=new T.PlaneGeometry(w,d)
      if(washing||tower){mesh.clear();geo.translate(w/2-4.5,0,0);geo.rotateZ(origin.yaw-PI/2);geo.translate(origin.x-720,720-origin.z,0)}
      else geo.translate(origin.x+w/2-720,720-origin.z,0)
      const {position,uv}=geo.attributes
      for(let j=0;j<4;j++)uv.setXY(j,.5+position.getX(j)/480,.5+position.getY(j)/480)
      mesh.geometry=geo
     }
     grounds.set(clone,mesh);scene.add(mesh)
    }
    const ground=grounds.get(clone),base=intoRide({x:720,y:-.014,z:720})
    ground.visible=true;ground.position.set(base.x,base.y,base.z)
    ground.rotation.set(-PI/2,base.yaw,0,'YXZ')
    const view=transform(batch,sign,intoRide,tower?a=>a.z<finish.z-.12||abs(a.x)>18:washing?a=>a.z<finish.z-3.9||a.z<finish.z+4&&abs(a.x)>4.5||abs(a.x)>18:bouncing?a=>a.z<finish.z+1||abs(a.x)>18:a=>a.z<157||a.z<176&&abs(a.x)<5.6)
    const eye=frame(finish,origin)(cam.position)
    fieldView(view.batch,view.sign,dest,{p:origin,nav:origin,portal:bouncing||washing||tower},g,eye,false)
   }
  }else{
   if(wet&&!r.preview)oceanView(batch,t,r,g,cam.position,fish)
   else if(pool){
    // The same seabed remains visible through the opening before takeoff.
    batch.lift(-deck)
    const below={p:{...p,y:deck},nav:{i:pool.b.i}}
    oceanView(batch,t,below,g,{x:cam.position.x,y:cam.position.y+deck,z:cam.position.z},fish)
    batch.lift(0)
   }
   const hall=!wet||r.preview||pool&&pool.d<23
   if(hall){
    const underwater=wet&&!pool,key=locker||gantry||station?id*10+1:boarding?31:pad?41:id*2+Number(underwater)
    if(!grounds.has(key)){const mesh=road(t,underwater,boarding||pad||locker||gantry||station);grounds.set(key,mesh);scene.add(mesh)}
    const ground=grounds.get(key)
    ground.visible=true;ground.position.y=underwater?-5.5:lift-.014
    batch.lift(lift)
    let field=batch
    if(locker||gantry||station){
     const map=frame(washStart,threshold(t)),toGate=frame(threshold(t),washStart)
     const view=transform(batch,sign,map)
     field=transform(batch,sign,a=>a,a=>{
      const q=toGate(a)
      return q.z>-.55&&abs(q.x)<22||q.z>-7&&abs(q.x)<6
     }).batch
     const v=view.batch
     if(station){
      wheelScene(v,view.sign,0,g.time)
      cityBelow(v)
      if(!g.hop&&g.track===t)cabin(v,{t:0,bird:true,side:0},team[2],g.time)
      for(const a of g.runners)if(a.course===t){
       const lane=g.dual?(a.slot===Number(g.side)?1:-1):0
       cabin(v,{t:0,side:lane||-1,lane},team[Number(a.handling.id==='cat')],g.time)
      }
     }else if(gantry){
      stuntTower(v,view.sign,0,g.time)
      cityBelow(v)
      if(zoom<.06){
       if(!g.hop&&g.track===t)gondola(v,{t:0,bird:true},team[2],g.time)
       for(const a of g.runners)if(a.course===t){
        const lane=g.dual?(a.slot===Number(g.side)?1:-1):0
        gondola(v,{t:0,side:lane||-1,lane},team[Number(a.handling.id==='cat')],g.time)
       }
      }
     }else{
      if(id===6)locks(v,view.sign,0,g.time)
      else terminals(v,view.sign,0,g.time)
      flume(v,view.sign,id,0,g.time)
      cityBelow(v)
      if(id===6&&!g.hop&&g.track===t&&zoom<.06)vehicle(v,ridePos(6,birdDock),6,2,g.time,seat)
      for(const a of g.runners)if(a.course===t&&zoom<.06){
       const lane=g.dual?(a.slot===Number(g.side)?1:-1):0
       vehicle(v,ridePos(id,parked,lane),id,Number(a.handling.id==='cat'),g.time,seat)
      }
     }
    }
    if(id===8&&r.nav.i===0&&r.nav.d<9&&g.transferLog?.includes(7)){
     apron(transform(batch,sign,frame(dropEnd,{...t.locate(1),y:0})).batch)
    }
    if(id===7&&r.nav.i===0&&r.nav.d<9&&g.transferLog?.includes(6)){
     const map=frame(pier,{...t.locate(1),y:0})
     landing(transform(batch,sign,map).batch)
    }
    if(pad){
     const toBed=frame(threshold(t),springStart)
     field=transform(batch,sign,a=>a,a=>{
      const p=toBed(a)
      return p.z>-.55&&abs(p.x)<17||p.z>-7&&abs(p.x)<6
     }).batch
     if(t.finish-r.nav.d<52)springGate(batch,sign,t,cityBelow)
    }
    if(boarding){
     const e=threshold(t)
     field=transform(batch,sign,a=>a,a=>a.x>e.x-6.5&&abs(a.z-e.z)<7.6||a.x>e.x&&abs(a.z-e.z)<75).batch
    }
    fieldView(field,lift?(at,...args)=>sign({...at,y:at.y+lift},...args):sign,t,locker||gantry||station?{...r,portal:true}:r,g,cam.position,underwater)
    if(boarding&&t.finish-r.nav.d<36)exitHall(batch,sign,t,r,g,cityBelow)
    batch.lift(0)
   }
   if(pool)basin(batch,sign,pool.b,lift,g.time,hall)
  }
  if(v.lineup){
   v.lineup(models)
   for(const fit of divingGear)fit(wet)
   batch.flush();renderer.render(scene,cam)
   return
  }
  for(const b of models)b.root.visible=false
  const same=a=>m?a.transit?.id===m.id:a.course===t&&abs(a.nav.i-r.nav.i)<=1
  for(const a of [...g.runners,g]){
   const bird=a===g,k=bird?2:Number(a.handling.id==='cat'),b=models[k]
   const shuttle=bird?g.hop:a.transit
   const leaving=(boarding||pad||locker||gantry||station)&&shuttle?.id===id
   const inDestination=wheel?(bird?!g.hop&&!g.track&&!g.extended:a.zone==='office'):dest&&(bird?!g.hop&&g.track===dest&&g.b.i===0:a.course===dest&&a.nav.i===0)
   if(!leaving&&!inDestination&&(bird?(m?g.hop?.id!==m.id:g.hop||t!==g.track||abs(g.b.i-r.nav.i)>1):!same(a)||a!==r&&zoom>.2))continue
   const trolley=leaving&&boarding||zip&&!inDestination?shuttle:null
   const spring=leaving&&pad||bouncing&&!inDestination?shuttle:null
   const riding=leaving&&station||wheel&&!inDestination?shuttle:null
   const dropping=leaving&&gantry||tower&&!inDestination?shuttle:null
   const wash=leaving&&locker||washing&&!inDestination?shuttle:null
   let pos=inDestination?intoRide(bird?g.b:a.p):trolley?zipPose(trolley):bird?g.b:a.p
   let carrierBatch=batch
   if(leaving){
    const map=frame(locker||gantry||station?washStart:pad?springStart:zipStart(),threshold(t))
    pos=map(pos)
    carrierBatch=transform(batch,sign,map).batch
   }
   if(distance(pos,p)>42)continue
   const pose=id===6&&!leaving?swimmerPose(t,a,g.time,lift):null
   const diving=!!pose?.gear
   if(pose){
    pos={...pos,y:pose.y}
    if(pose.air&&bird)pos.jumpPhase=pose.phase
    if(pose.s)spray(batch,pos,lift,pose.foam)
   }
   // Hold the two glass shells apart during the underwater close-up.
   // Only the rendered diver and scooter move. The aim target stays on the bird.
   if(diving&&!bird&&a.flight&&zoom){
    const {yaw,target}=a.flight,u=sin(yaw),w=cos(yaw)
    const gap=(target.x-pos.x)*u+(target.z-pos.z)*w
    const back=zoom*max(0,1.04-gap)
    pos={...pos,x:pos.x-u*back,z:pos.z-w*back}
   }
   const y=m&&!zip&&!bouncing&&!washing&&!tower&&!wheel?pos.y+(m.id===2?.23:.18):pos.y
   b.root.visible=true
   const acting=pose?.air&&!bird&&!a.flight?Object.assign(Object.create(a),{grounded:false,vy:6-14*pose.phase}):a
   const off=trolley&&trolley.t>brake
   const springAir=spring&&pos.y>.11
   const dismount=wash&&(wash.t<.76||wash.t>(bird?19.07:20.12))
   const wheeling=riding&&(riding.t>embark*.48&&riding.t<embark||riding.jump>0||riding.t>wheelExit&&riding.t<wheelExit+(bird?1.32:1.02)||!bird&&!riding.safe&&a.p.z>35&&a.p.z<41.4)
   const motion=riding?{...a,speed:riding.t<embark||riding.t>wheelExit?8:0,grounded:!wheeling,vy:wheeling?4:-1,stuck:0}:dropping?dropMotion(a,dropping):dismount?{...a,speed:8,grounded:pos.y<.06,vy:wash.t<.38||wash.t>(bird?19.07:20.12)&&wash.t<(bird?19.51:20.56)?4:-4,stuck:0}:spring?{...a,speed:springAir?0:8,grounded:!springAir,vy:springAir?Math.sign(ridePos(4,spring.t+.02,0,spring.safe).y-ridePos(4,spring.t,0,spring.safe).y)*4:0,stuck:0}:off?{...a,speed:8,grounded:false,vy:-3,stuck:0}:(m||leaving)&&!inDestination?{...a,speed:0,grounded:true,stuck:0}:acting
   b.pose({...pos,y},bird?pos.yaw+g.turn:a.flight?.yaw??pos.yaw,m||leaving?y:pose?lift:bird?terrain(t,pos):a.floor,motion,bird?speech:null)
   const cream=m?.id===2&&!bird?g.time-(a.transit.foam??-10):10
   const recoil=ease(cream/.31)*ease((1.42-cream)/.39)
   const angle=bird?pos.yaw+g.turn+(pos.fling||0)*2.72:(a.flight?.yaw??pos.yaw)+recoil*(PI+.18*sin(cream*17))
   masks[k](cream)
   divingGear[k](diving)
   const pitch=dropping? .22*ease((dropping.t-brakeTime+.29)/.29)*ease((brakeTime+.48-dropping.t)/.48):wash?.id===6&&!dismount?-wash.car.slope*.81:diving&&!f?(bird?g.taunt?0:pos.pitch||0:a.pitch||0):0
   const roll=diving&&!f?(bird&&!g.taunt?(pos.roll||0)+.24*(pos.bank||0):bird?0:-a.steer*.26):0
   b.root.rotation.set(pitch*(pose?.blend??1)+(pose?.pitch||0),angle,roll,'YXZ')
   b.root.children[1].visible=!diving&&!m&&!pose?.wet
   const fn=batch.local(pos)
   if(!bird&&!m&&!leaving)harness(fn,a)
   if(id===8&&!m&&!leaving&&zoom<.12&&!a.flight)arcadeRider(fn,a,bird,g.time)
   if(riding){
    cabin(carrierBatch,riding,team[k],g.time)
    if(!bird&&riding.slow>0)reaction(fn,8,19,1.5-riding.slow)
   }else if(dropping){
    gondola(carrierBatch,dropping,team[k],g.time)
   }else if(wash){
    const car=vehicle(carrierBatch,wash.car,wash.id,k,g.time,seat)
    if(wash.id===6)wake(carrierBatch,wash,g.time)
    else if(!bird&&wash.slow>0)for(let j=0;j<9;j++)car(2,sin(j*3)*.31,1+.21*cos(j),cos(j*3)*.33,.26,.29,.26,light)

   }else if(trolley){
    if(!off||trolley.t<brake+.29)chair(carrierBatch,trolley,team[k])
   }else if(spring){
    const size=ease(spring.t/.4)*ease((17.65-spring.t)/.38)
    if(size>.02&&(!bird||spring.t<16.76)){
     fn(3,0,-.066,0,1.26*size,.127,1.26*size,team[k])
     fn(4,0,-.015,0,1.23*size,1.23*size,.82,light,0,PI/2)
    }
   }else if(m&&!inDestination){
    seat(fn,m.id,k,g.time)
    if(m.id===2){
     if(bird)birdSpoon(batch.local(pos,angle),pos.fling||0)
     else froth(fn,cream)
    }
   }
   if(diving){
    const vec=new T.Vector3(),rot=new T.Euler(),basis=b.root.quaternion,turn=new T.Quaternion()
    const fn=(kind,x,y,z,w,h,d,C,yaw=0,px=0,rz=0)=>{
     const shrink=1-.28*zoom
     vec.set(x*shrink,.39+(y-.39)*shrink,z*shrink).applyQuaternion(basis)
     turn.setFromEuler(rot.set(px,yaw,rz,'YXZ')).premultiply(basis)
     rot.setFromQuaternion(turn,'YXZ')
     batch.draw(kind,pos.x+vec.x,pos.y+vec.y,pos.z+vec.z,w*shrink,h*shrink,d*shrink,C,rot.y,rot.x,rot.z)
    }
    fn(2,0,.385,-.02,.51,.46,.65,ink)
    for(const s of [-1,1]){
     fn(3,s*.32,.21,.51,.23,.54,.23,gold,0,PI/2)
     fn(4,s*.32,.21,.8,.23,.23,.24,ink)
     for(let j=0;j<5;j++)fn(7,s*.34,.29+(j*.33+g.time*2)%1.5,-.62-j*.26,.06,.06,.06,0xbaf4ff)
    }
    fn(1,0,.24,.55,.67,.12,.26,ink)
    if(!bird){
     for(const side of [-1,1]){
      fn(4,side*.33,.24,.83,.26,.26,.3,a.boost?0x73ffe3:gold)
      fn(3,side*.33,.24,.81,.18,.14,.18,teal,0,PI/2)
     }
     if(a.treasure>g.time){
      fn(1,0,1.06,.03,1.23,.59,.88,0x964b20)
      for(const j of [-1,1])fn(1,.37*j,1.06,.03,.12,.64,.91,gold)
     }
     if(a.ink>g.time)for(let j=0;j<10;j++)fn(2,.42*sin(j*3.2),.48+.36*cos(j),-.34,.31,.3,.37,0x1c1139)
     if(a.snag>g.time)for(let j=0;j<4;j++)fn(4,0,.28,.36+j*.12,.92,.54,.91,0x259246,0,0,j)
     if(a.zap>g.time)for(let j=0;j<7;j++)fn(6,.56*sin(j),.54+.49*cos(j),0,.08,.35,.07,gold,0,0,j+g.time*20)
    }
   }
   if(!m&&!zoom&&!a.flight&&!(a.hat>g.time)){
    if(!bird&&t.zones[a.nav.i].i===9&&id===3&&a.handling.id==='corgi'&&t.cloth&&g.time-t.cloth.start<1.8)tableLinen(fn,g.time-t.cloth.start,a.low)
    else if(!bird&&a.gag?.station===id&&a.gag.start===a.hitTime){
     if(id===3&&!['suds','cream','stool'].includes(a.gag.role))reaction(fn,id,a.gag.role==='noodle'?13:0,g.time-a.hitTime)
     // A loose prop hits the runner. A held prop already reacts on its owner.
     else if(!(id===5&&ownProp(a.gag.role)&&t.shows.some(e=>e.person&&e.start===a.gag.start&&e.role===a.gag.role)))aftermath(fn,a.gag.role,g.time-a.gag.start)
    }
    else if(bird&&t.punchline?.i===pos.i&&id!==3){
     const age=g.time-t.punchline.start
     if(id===4&&pos.i===2||id===5&&pos.i>=10&&pos.i<=12||id===8&&pos.i===18)reaction(fn,id,pos.i,age)
     else if(age>.34&&['balloons','towel','keeper','actor','plush','ticket'].includes(t.punchline.role))aftermath(fn,t.punchline.role,age-.34)
    }
   }
   if(!bird&&!a.flight&&a.hat>g.time){
    const age=g.time-a.hatAt
    const wobble=Math.exp(-age*3.2)*sin(age*21)
    steamer(batch.local({...pos,y:y+(a.low?.47:.76)+.085*abs(wobble),yaw:pos.yaw+.23*wobble}))
   }
   if(bird&&!r.flight&&!m&&!leaving)fn(5,0,1.67+.1*sin(g.time*4),0,.29,.33,.29,red,0,PI)
  }
  batch.flush()
  if(wheel)braces.flush()
  if(wheel&&lobby){
   // Reuse the live lobby in the receiving frame, one viewport at a time.
   const {officeSet,room,workers}=lobby,home=officeSet.parent
   const officeFrame=frame(wheelEnd,officeDoor),eye=officeFrame(cam.position)
   const lens={position:new T.Vector3(eye.x,eye.y,eye.z)}
   const runner=officeFrame(p),target=g.hop?officeFrame(g.b):g.b
   room.cut(lens.position,[runner,target],g.crowd.layout)
   workers({...g,p:runner,b:target},true,lens)
   const origin=intoRide({x:0,y:0,z:0})
   officeSet.position.set(origin.x,0,origin.z);officeSet.rotation.y=origin.yaw
   scene.add(officeSet)
   try{renderer.render(scene,cam)}
   finally{home.add(officeSet);officeSet.position.set(0,0,0);officeSet.rotation.y=0}
  }else renderer.render(scene,cam)
  return {cam,target:models[2].root.children[0],custom:true}
 }
 return render
}
