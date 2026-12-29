// Distant, non-colliding scenery. Axes in the workshop: nose +X, up +Y.
import * as T from 'three'
import {box,oval,pipe,make,group,batch} from './forms'
import {ridePos} from './tracks.mjs'
import {rideMark} from './airroute.mjs'
const {PI,cos,sin,abs,min,max}=Math,tau=2*PI
const gold=0xffb52a,milk=0xfff4da,navy=0x112b50,red=0xef4934,teal=0x008998,steel=0x9cb4ca,glass=0x164564
const smooth=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
// Lathed nose/tail profiles, swept wing sections, and annular trim.
function shell(root,col,profile,axis='x',arc=tau,angle=0){
 const g=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),48,angle,arc)
 const m=make(root,g,col)
 if(axis==='x')m.rotation.z=-PI/2
 return m
}
function rim(root,col,x,y,z,r,d,axis='x'){
 const m=make(root,new T.TorusGeometry(r,d,7,48),col,x,y,z)
 if(axis==='x')m.rotation.y=PI/2
 else if(axis==='y')m.rotation.x=PI/2
 return m
}
function foil(root,col,rows,vertical=false){
 const vertices=[],idx=[]
 for(const [x,y,z,chord,r] of rows){
  const i=vertices.length/3
  for(const a of [0,.14,.4,.68,1,1.32,1.6,1.86]){
   const t=PI*a,b=r*sin(t)
   vertices.push(x+chord*cos(t),y+(vertical?0:b),z+(vertical?b:0))
  }
  if(i)for(let j=0;j<8;j++){
   const k=i+j,l=i+(j+1)%8
   idx.push(k-8,l-8,k,k,l-8,l)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 make(root,geo,col)
}
// The airframes are beyond the local fog. Bake each rigid section once and
// keep its own tint/material so split views never change the park's materials.
function bake(root,gloss=.08){
 batch(root)
 for(const m of root.children)if(m.isMesh&&m.material.vertexColors){
  m.castShadow=m.receiveShadow=false
  Object.assign(m.material,{side:T.DoubleSide,fog:false,roughness:.39,metalness:gloss})
  m.material.emissive.setHex(0x0a111b)
 }
 return root
}
function blimp(){
 const root=new T.Group(),props=[]
 const hull=[[-23,.04],[-22,1.43],[-19,3.42],[-14,5.54],[-8,6.91],[0,7.54],[6,7.45],[12,6.81],[16,5.75],[19,4.47],[21,2.81],[21.86,1.24],[22,0]]
 shell(root,milk,hull)
 for(let i=0;i<16;i++){
  const a=i*tau/16
  shell(root,i%4===0?red:i%2?milk:gold,hull.map(([x,r])=>[x,r+.05]),'x',tau/16-.016,a+.008)
 }
 for(const [x,r] of [[-14,5.59],[12,6.85]])rim(root,teal,x,0,0,r,.24)
 for(const s of [-1,1]){
  foil(root,teal,[[-16,3*s,0,4.5,.47],[-19,8.44*s,0,3.51,.26],[-21.16,9.5*s,0,1.51,.065]],true)
  foil(root,red,[[-17,0,3*s,4.33,.29],[-19,0,10*s,3.11,.18],[-20,0,11*s,1,.06]])
  oval(root,teal,0,0,s*7.4,5.69,3.47,.42)
  oval(root,milk,-.32,-.77,s*7.83,1.32,.95,.09)
  for(let j=-1;j<=1;j++)oval(root,milk,-.21+j*1.38,1.22-abs(j)*.51,s*7.83,.5,.68,.08)
  for(const x of [-4,5])pipe(root,navy,.1,[x,-6,s*3.3],[x,-8.76,s*1.01])
  const engine=group(root,-7,-6.9,s*3)
  oval(engine,teal,0,0,0,1.79,.76,.76);bake(engine)
  const spin=group(root,-8.78,-6.9,3*s)
  for(let j=0;j<3;j++){
   const a=tau*j/3
   oval(spin,navy,0,1.22*cos(a),1.22*sin(a),.19,1.27,.29).rotation.x=a
  }
  props.push(bake(spin))
 }
 box(root,teal,1,-8.69,0,11.11,2.68,3.71,.84)
 box(root,navy,1,-9.91,0,9.16,.56,3.22,.23)
 for(let i=-3;i<6;i++)box(root,milk,i,-8.39,0,.72,.92,3.78,.13)
 return {root:bake(root),move:t=>props.forEach(p=>p.rotation.x=t*13)}
}
function jumbo(){
 const root=new T.Group()
 shell(root,0xf7ffff,[[-34,0],[-32,.72],[-26,1.91],[-19,2.83],[-15,3.18],[20,3.18],[26,3.02],[30,2.52],[32,1.97],[34,1.09],[34.51,.03]])
 // Short upper deck, flight deck glazing, and a blue belly.
 oval(root,0xf7ffff,21.52,2.03,0,10.92,2.56,2.74)
 oval(root,glass,30.53,3.01,0,1.66,.62,1.91)
 oval(root,navy,1,-1.94,0,29.7,1.55,2.68)
 foil(root,navy,[[-25,1.14,0,6.57,.79],[-29,7,0,4.32,.47],[-32,13.63,0,2.12,.15],[-32,13.89,0,1.85,.06]],true)
 for(const s of [-1,1]){
  foil(root,0xcedfe9,[[.4,-1.34,2*s,8,.71],[-2.3,-1.11,8*s,6.1,.59],[-8.72,.14,20*s,3.94,.32],[-15.57,1.71,31.85*s,1.54,.13]])
  foil(root,red,[[-15.57,1.69,31.79*s,1.55,.14],[-16.48,3.54,32.63*s,.83,.055]])
  foil(root,0xddebf2,[[-26,.43,s,3.95,.34],[-31,1.96,11*s,1.41,.08]])
  pipe(root,red,.33,[-29,1.04,1.57*s],[-19,.69,2.73*s],[1,.6,3.08*s],[18,.6,3.1*s],[26,.66,2.91*s],[31,.7,2.12*s])
  for(let i=-19;i<29;i++){
   const z=(i<-15?3.1+.07*(i+15):i>20?3.11-(i-20)*.045:3.1)*s
   box(root,glass,i,.59,z,.51,.53,.23)
   if(i>=16&&i<29)box(root,glass,i,3.18,s*(2.44-.014*(i-21)**2),.51,.47,.27)
  }
  // A fine vapour curl at each wing tip, fading away into the sky.
  const vapor=make(root,new T.TubeGeometry(new T.CatmullRomCurve3([
   new T.Vector3(-16.5,1.88,s*32),new T.Vector3(-27,1.72,s*32.5),
   new T.Vector3(-47,1.98,s*33),new T.Vector3(-68,2.94,s*34.7)
  ]),18,.22,6),new T.ShaderMaterial({transparent:true,depthWrite:false,
   uniforms:{fade:{value:1}},
   vertexShader:'varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float fade;varying float u;void main(){gl_FragColor=vec4(.94,.99,1.,.78*fade*(1.-u)*(1.-u));}'}))
  vapor.castShadow=vapor.receiveShadow=false
  for(const [x,y,z] of [[3,-4.11,10],[-4,-3.1,21.5]]){
   box(root,steel,x-2.14,y+1.54,s*z,5.61,2.92,.52).rotation.z=-.19
   const pod=group(root,x,y,s*z)
   shell(pod,navy,[[-4.9,.56],[-3.1,1.34],[-1.8,1.61],[2.54,1.64],[2.95,1.51],[2.98,.05]])
   rim(pod,steel,2.93,0,0,1.45,.19)
   oval(pod,0x09172b,2.97,0,0,.16,1.36,1.36)
   oval(pod,steel,3.12,0,0,.18,.37,.37)
   for(let blade=0;blade<12;blade++){
    const a=tau*blade/12
    box(pod,0x3a5367,3.11,.79*cos(a),.79*sin(a),.065,.99,.083).rotation.x=a+.17
   }
   rim(pod,red,-1.43,0,0,1.62,.14)
   bake(pod)
  }
  oval(root,red,-30,8.59,s*.39,1.99,1.95,.14)
  oval(root,milk,-30,8.59,s*.57,1.35,.41,.05).rotation.z=.61
 }
 return {root:bake(root)}
}
function saucer(){
 const root=new T.Group(),rotor=group(root)
 shell(root,0x444579,[[-5,.05],[-4,6],[-2.7,12],[-.71,20],[-.05,22],[.9,21],[2,16],[3.5,8],[3.5,0]],'y')
 oval(root,0x39bacc,0,2.72,0,9.31,5.75,9.31)
 rim(root,steel,0,3.35,0,9.27,.45,'y')
 rim(root,0x2efce8,0,.21,0,21.81,.32,'y')
 rim(root,0xea68ff,0,-2.79,0,12.58,.42,'y')
 oval(root,0xa8ffd5,0,-4.15,0,5.15,2.01,5.15)
 for(let j=0;j<24;j++){
  const a=tau*j/24
  oval(rotor,j%2?0xffce4b:0x87fff3,18.11*cos(a),-1.56,18.11*sin(a),.89,.69,.89)
  box(rotor,0xb2c2f6,14.24*cos(a),2.19,14.24*sin(a),4.76,.32,.64).rotation.y=-a
 }
 bake(rotor)
 const emitter=group(root,0,-5,0)
 const beam=make(emitter,new T.CylinderGeometry(2.71,7.89,12,40,1,true),new T.ShaderMaterial({
  uniforms:{fade:{value:1},time:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float fade,time;varying vec2 v;
   void main(){
    float bars=pow(.5+.5*sin(v.x*125.664+time*3.),6.);
    float pulse=pow(.5+.5*cos(v.y*15.-time*5.),12.);
    gl_FragColor=vec4(.19,1.,.92,fade*(.22+bars*.24+pulse*.37)*smoothstep(.0,.84,v.y));
   }`
 }),0,-6,0)
 beam.castShadow=beam.receiveShadow=false
 return {root:bake(root),move:t=>{rotor.rotation.y=t*.95;emitter.rotation.z=.34*sin(t*1.62);beam.material.uniforms.time.value=t}}
}
function rocket(){
 const root=new T.Group(),fire=group(root,-23,0,0)
 const profile=[[-23,.01],[-23,4.52],[9,4.52],[13,4.36],[16,3.79],[20,2.67],[23,1.31],[24.67,.12],[24.7,0]]
 shell(root,0xc3d2db,profile)
 // Stainless barrel, one dark thermal shield, four hinged body flaps.
 shell(root,0x172537,profile.map(([x,r])=>[x,r+.039]),'x',PI,.2)
 for(let i=-22;i<=13;i+=1.71)rim(root,0x7e909f,i,0,0,i<10?4.52:4.43,.037)
 for(const s of [-1,1]){
  foil(root,0xaabfca,[[-16.1,3.25*s,0,7.42,.43],[-18.69,8.81*s,0,5.04,.24],[-20.29,10.53*s,0,3.22,.08]],true)
  foil(root,steel,[[13.5,3.38*s,0,4.76,.3],[11.99,6.81*s,0,3.46,.17],[11.39,7.92*s,0,2.51,.03]],true)
  box(root,navy,-19,8.68*s,0,9.41,.41,.52)
  for(let j=-1;j<=1;j++){
   const nozzle=group(root,-23,2.26*j,s*1.41)
   shell(nozzle,navy,[[-1.82,1.01],[0,.65]])
   bake(nozzle)
  }
 }
 for(let j=0;j<3;j++){
  const plume=make(fire,new T.ConeGeometry(3.33-j*.7,20-5*j,24),new T.MeshBasicMaterial({color:[0xff7626,0xffce63,0xfff8e3][j],fog:false,transparent:true,opacity:[.54,.79,1][j],depthWrite:false}),-11.28+2.5*j)
  plume.rotation.z=PI/2;plume.castShadow=plume.receiveShadow=false
 }
 return {root:bake(root,.23),move:t=>{fire.scale.x=1+.052*sin(t*35)+.066*cos(t*24)}}
}
function atmosphere(root){
 const dome=make(root,new T.SphereGeometry(360,32,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying float h;void main(){
   h=normalize(position).y;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying float h;void main(){
   vec3 col=mix(vec3(1.,.88,.68),vec3(.32,.74,.98),smoothstep(-.09,.17,h));
   gl_FragColor=vec4(mix(col,vec3(.028,.31,.87),smoothstep(.13,.55,h)),1.);
   #include <colorspace_fragment>
  }`
 }))
 dome.castShadow=dome.receiveShadow=false;dome.renderOrder=-40
 const clouds=group(root),ball=new T.SphereGeometry(1,12,8)
 for(let i=0;i<13;i++){
  const a=tau*i/13,d=177+sin(3*i)*27,y=36+11*cos(i*5)
  for(let j=-3;j<=3;j++){
   const along=j*8.1
   const m=make(clouds,ball,0xfffcf0,d*sin(a)+along*cos(a),y+cos(j+i)*1.63,d*cos(a)-along*sin(a))
   m.scale.set(11,3.3+(3-abs(j))*2.44,11)
  }
 }
 bake(clouds)
 clouds.children[0].material=new T.MeshBasicMaterial({color:0xfffaf1,fog:false})
 return clouds
}
const types={jet:jumbo,blimp,saucer,rocket}
const attractions=[null,'jet','saucer','blimp','jet','saucer','jet','rocket','blimp']
// The rides have a known clock and a fixed skyline. Keep the loop exits clear.
function overRide(r){
 const {t}=r.transit||r.ride,id=r.transit?.id||1
 if(id===1)return {kind:'jet',x:24,z:137,y:25,yaw:0,age:t-rideMark(1),sign:-1,range:77,span:1.38}
 const centre=rideMark(id)
 // The tower looks down the plaza, so the rocket climbs over the far roof.
 if(id===7)return {kind:attractions[id],x:12,y:2,z:6.6,yaw:0,age:t-centre,sign:1,range:63,span:4.3}
 const p=ridePos(id,centre),yaw=id===8?Math.atan2(-8.2,5.1):p.yaw
 return {...p,yaw,kind:attractions[id],age:t-centre,sign:id%2?1:-1,span:5,range:74}
}
function overPark(r,now){
 const q=r.course.zones[r.nav.i],p=q.paths[r.nav.k].flyby
 if(p?.start===undefined)return
 const age=now-p.start-2.45
 return {...p,y:0,age,sign:q.i%2?1:-1,span:4.4,range:69}
}
export function airspace(scene,coaster=false){
 const root=group(scene),sky=group(root),models=new Map()
 let clouds
 return function update(g,r,cam){
  root.visible=!!r&&!r.preview&&(coaster?!!r.ride:!!r.transit||r.course?.id===4)
  if(!root.visible)return 0
  if(!coaster){
   clouds??=atmosphere(sky)
   sky.position.copy(cam.position)
   clouds.rotation.y=g.time*.006
  }
  for(const vehicle of models.values())vehicle.root.visible=false
  const pass=r.transit||r.ride?overRide(r):overPark(r,g.time)
  if(!pass)return 0
  const {kind,age,sign,span,range,yaw}=pass
  const strength=smooth((span-abs(age))/(coaster?.39:1.29))*(1-(r.flight?.zoom||0))
  if(strength<=0)return 0
  if(!models.has(kind)){
   const vehicle=types[kind]()
   vehicle.root.traverse(m=>{if(m.isMesh)m.userData.alpha=m.material.opacity})
   models.set(kind,vehicle);root.add(vehicle.root)
  }
  const {root:obj,move}=models.get(kind)
  const star=kind==='rocket',jet=kind==='jet',ufo=kind==='saucer',now=g.time
  const across=sign*((jet?(coaster?57:27):star?13:ufo?14:8)*age-11)
  const high=star?21.45+age*6.1:ufo?17.8+sin(now*1.7)*1.4:jet?(coaster?14.1:17.2):16.2
  const along=range-(jet?age*6:1.6*age)
  obj.visible=true
  obj.position.set(pass.x+sin(yaw)*along+cos(yaw)*across,pass.y+high,pass.z+cos(yaw)*along-sin(yaw)*across)
  const pitch=star?.12+.58*smooth((age+1.12)/3.84):jet?.047:ufo?.11*cos(now):.043*sin(now)
  obj.rotation.set(jet?.21*sin(age*.88+.83):ufo?.11:0,yaw+(sign<0?PI:0)+sign*(jet?.4:star?.27:.16),pitch,'YXZ')
  obj.scale.setScalar(coaster?.81:star?.77:1)
  move?.(now)
  obj.traverse(m=>{
   if(!m.isMesh)return
   if(m.material.uniforms?.fade)m.material.uniforms.fade.value=strength
   const alpha=m.userData.alpha
   m.material.opacity=alpha*strength
   m.material.transparent=m.material.opacity<1||!m.material.depthWrite
  })
  return strength*smooth(1-abs(age-.75)/(jet?1.36:2.1))*(star?.12:jet?.49:.29)
 }
}
