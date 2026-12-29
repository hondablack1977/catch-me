import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const {sin,cos,PI}=Math
const ink=0x19232a,iron=0x31404a,skin=0x121916,edge=0x53616a,zinc=0x9da6aa,brass=0xd19850
// Author each family once in metres. Bake internal transforms, retaining one
// instance per original occupant of the office visibility / collision group.
function kit(){
 const xyz=[],nn=[],paint=[],kind=[]
 function append(geometry,colour,id,x,y,z,rx=0,ry=0,rz=0,deform){
  const g=geometry.index?geometry.toNonIndexed():geometry
  const {position:p,normal:n}=g.attributes
  if(deform)deform(p,n)
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
  const c=new T.Color(colour)
  for(let i=0;i<p.count;i++){
   xyz.push(p.getX(i),p.getY(i),p.getZ(i));nn.push(n.getX(i),n.getY(i),n.getZ(i))
   paint.push(c.r,c.g,c.b);kind.push(id)
  }
 }
 function box(c,id,x,y,z,w,h,l,r=0,rx=0,ry=0,rz=0,warp,seg=1){
  let g
  if(warp){
   // Distribute the inner spans across the faces as well as the edge bevel.
   // A rounded box alone leaves just one flat quad across the lumbar pad.
   g=new T.BoxGeometry(1,1,1,14,8,6).toNonIndexed()
   const {position:p,normal:n}=g.attributes
   const v=new T.Vector3(),inner=new T.Vector3(),a=new T.Vector3()
   for(let i=0;i<p.count;i++){
    for(const [axis,size,steps] of [['x',w,14],['y',h,8],['z',l,6]]){
     const t=p['get'+axis.toUpperCase()](i)*steps
     const d=size*.5-r,h=steps/2-2
     inner[axis]=d*T.MathUtils.clamp(t/h,-1,1)
     a[axis]=Math.sign(t)*Math.max(0,Math.abs(t)-h)
    }
    a.normalize();v.copy(inner).addScaledVector(a,r)
    p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,a.x,a.y,a.z)
   }
  }else g=r?new RoundedBoxGeometry(w,h,l,seg,r):new T.BoxGeometry(w,h,l)
  append(g,c,id,x,y,z,rx,ry,rz,warp)
 }
 function tube(c,id,x,y,z,r,h,rx=0,rz=0,ry=0,segments=14,r2=r){
  append(new T.CylinderGeometry(r,r2,h,segments),c,id,x,y,z,rx,ry,rz)
 }
 function mesh(){
  const g=new T.BufferGeometry()
  for(const [k,v,n] of [['position',xyz,3],['normal',nn,3],['paint',paint,3],['coat',kind,1]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
  g.computeBoundingBox();return g
 }
 return {box,tube,mesh,append}
}
function piping(k,w,l,y,r){
 const pts=[]
 for(let j=0;j<4;j++)for(let i=0;i<=4;i++){
  const a=PI*.5*(j+i/4),u=cos(a),v=sin(a)
  pts.push(new T.Vector3((j===0||j===3?1:-1)*(w/2-r)+u*r,y,(j<2?1:-1)*(l/2-r)+v*r))
 }
 k.append(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),52,.004,5,true),0x9ec4bd,2,0,0,0)
}
function seat(){
 const k=kit(),{box,tube}=k
 box(ink,8,0,.366,0,.588,.054,.547,.026)
 box(0xffffff,2,0,.435,0,.65,.126,.607,.057,0,0,0,(p,n)=>{
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   if(p.getY(i)>.03)p.setY(i,p.getY(i)-.012*Math.max(0,1-x*x*10-z*z*11))
  }
 },2)
 piping(k,.648,.605,.439,.065)
 tube(ink,8,0,.332,0,.13,.046);tube(iron,8,0,.309,0,.105,.012)
 tube(zinc,3,0,.264,0,.037,.09);tube(ink,8,0,.177,0,.048,.132,0,0,0,18,.055)
 tube(edge,3,0,.237,0,.051,.013);tube(iron,8,0,.142,0,.083,.052)
 tube(ink,8,0,.165,0,.07,.014)
 // Each star arm ends at the same swivel point as its original roller.
 for(let i=0;i<5;i++){
  const a=i*PI*.4,u=sin(a),v=cos(a)
  box(ink,8,u*.149,.124,v*.149,.055,.039,.274,.012,.16,a)
  box(edge,3,u*.152,.141,v*.152,.024,.005,.237,0,.16,a)
  const x=u*.267,z=v*.267,b=a+.32
  tube(ink,8,x,.091,z,.025,.041,0,0,0,10)
  tube(edge,3,x,.086,z,.026,.008,0,0,0,10)
  tube(iron,8,x,.054,z,.022,.066,0,PI/2,b,10)
  for(const j of [-1,1]){
   const roll=(c,id,t,r,h)=>tube(c,id,x+j*cos(b)*t,.052,z-j*sin(b)*t,r,h,0,PI/2,b)
   roll(0x15191c,9,.021,.049,.028)
   roll(0x35414a,8,.036,.034,.005)
   roll(0x7e888c,3,.039,.016,.003)
   roll(ink,8,.041,.009,.003)
  }
 }
 return k.mesh()
}
function backrest(){
 const {box,tube,mesh}=kit()
 function bend(p,n){
  const v=new T.Vector3()
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const pinch=1-.16*(y+.23)**2
   p.setXYZ(i,x*pinch,y,z-.69*x*x+.105*(y+.06)**2)
   v.fromBufferAttribute(n,i);v.x+=1.38*x*v.z;v.y-=.21*(y+.06)*v.z
   v.normalize();n.setXYZ(i,v.x,v.y,v.z)
  }
 }
 function pad(c,id,w,h,d,z,r){
  box(c,id,0,.73,z,w,h,d,r,.095,0,0,bend,3)
 }
 pad(ink,8,.67,.54,.066,.29,.032)
 pad(0x95aaa8,2,.658,.529,.075,.263,.036)
 pad(0xffffff,2,.637,.508,.071,.242,.035)
 pad(0xcbdcd9,2,.558,.385,.046,.209,.022)
 box(ink,8,0,.548,.321,.083,.305,.044,.018,.105)
 box(iron,8,0,.409,.278,.083,.059,.117,.017)
 box(edge,3,0,.877,.339,.132,.023,.009,.004,.095)
 box(brass,10,0,.875,.345,.079,.004,.003)
 for(const s of [-1,1]){
  box(ink,8,s*.302,.494,.058,.037,.312,.054,.013,.04)
  box(iron,8,s*.275,.359,.058,.099,.043,.066,.012)
  box(edge,3,s*.307,.632,0,.059,.019,.261,.006)
  box(0x1a2225,9,s*.307,.657,0,.067,.046,.325,.022)
  tube(iron,8,s*.322,.543,.053,.017,.005,0,PI/2,0,14)
  tube(zinc,3,s*.325,.543,.053,.011,.004,0,PI/2,0,14)
  tube(ink,8,s*.328,.543,.053,.005,.003,0,PI/2,0,6)
  box(iron,8,s*.304,.596,.059,.041,.017,.057,.005)
 }
 return mesh()
}
function worktop(w,l){
 const {box,tube,mesh}=kit()
 box(0xeecba4,1,0,1.09,0,w,.1,l,.022,0,0,0,null,3)
 box(0x895e3a,1,0,1.03,0,w-.14,.036,l-.12,.011)
 // Seat the existing underside ribs in narrow recessed channels between rails.
 for(let u=-w/2+.22;u<w/2-.15;u+=.48){
  box(0x42291e,8,u,1.012,0,.009,.004,l-.365)
  box(0xba8a5a,1,u+.009,1.012,0,.007,.003,l-.365)
 }
 for(const s of [-1,1]){
  box(0x3b271b,8,0,1.048,s*(l/2-.019),w-.06,.004,.019)
  box(0x40291f,8,s*(w/2-.018),1.048,0,.016,.005,l-.06)
  const u=s*(w*.5-.404)
  box(ink,8,u,1.004,0,.085,.018,l-.349,.006)
  for(const d of [-1,1]){
   box(iron,8,u,.994,d*(l/2-.26),.108,.014,.155,.005)
   for(const offset of [-.032,.032])tube(zinc,3,u,.981,d*(l/2-.26)+offset,.012,.012,0,0,0,6)
  }
 }
 for(const s of [-1,1]){
  const x=s*(w/2-.15),z=s*(l/2-.16)
  box(ink,8,0,.993,z,w-.31,.091,.062,.009)
  box(iron,8,0,.96,z+s*.031,w-.5,.009,.005)
  box(ink,8,x,.982,0,.134,.116,l-.24,.017)
  box(edge,3,x+s*.068,.94,0,.003,.009,l-.34)
  for(const d of [-1,1]){
   box(iron,8,x-s*.091,.981,d*(l/2-.16),.118,.102,.072,.008)
   for(const a of [-1,1])tube(zinc,3,x-s*(.104+a*.033),.99,d*(l/2-.118),.009,.009,PI/2,0,0,8)
  }
  for(let i=-2;i<=2;i++)tube(0x967956,10,i*(w-.9)*.23,.946,z,.016,.009,0,0,0,10)
 }
 return mesh()
}
function leg(){
 const {box,tube,mesh}=kit()
 box(0x1d272e,8,0,.56,0,.128,.943,.128,.014)
 box(0x2c3a43,8,0,.968,0,.136,.077,.136,.009)
 tube(brass,10,0,.068,0,.077,.064,0,0,0,20)
 tube(0x262325,9,0,.023,0,.064,.046,0,0,0,18)
 tube(iron,8,0,.104,0,.077,.011,0,0,0,20)
 return mesh()
}
function luminaires(){
 const {box,tube,mesh}=kit()
 box(ink,8,0,4.164,0,2.12,.028,.565,.01)
 box(0x141820,9,0,4.109,0,2.2,.067,.64,.012)
 for(const j of [-1,1]){
  box(iron,8,0,4.079,j*.309,2.185,.026,.021,.006)
  box(ink,8,j*1.085,4.079,0,.026,.025,.619,.006)
  box(0xfff6e9,11,0,4.079,j*.129,2.104,.041,.249,.011)
  box(0x877863,8,0,4.081,j*.27,2.125,.012,.012)
 }
 return mesh()
}
function frame(w){
 const {box,mesh}=kit()
 for(const s of [-1,1]){
  box(ink,8,s*(w*.5-.019),0,.008,.038,2.013,.029)
  box(ink,8,s*w/6,0,.008,.027,2.013,.031)
  box(iron,8,0,.985*s,.016,w,.034,.05)
 }
 box(ink,8,0,.54,.018,w,.024,.035)
 for(let i=0;i<6;i++)box(0xe6dfcf,4,0,.942-i*.055,.033,w-.044,.011,.067,0,-.39)
 box(0x776958,3,0,-1,.019,w+.012,.028,.072)
 return mesh()
}
function pillar(){
 const {box,mesh}=kit()
 box(0x164d49,8,0,2.78,0,.277,.78,.277,.012)
 box(brass,10,0,.26,0,.294,.52,.294,.009)
 for(const s of [-1,1]){
  box(0x377568,8,s*.134,2.78,0,.017,.73,.148,.005)
  box(0x377568,8,0,2.78,s*.134,.148,.73,.017,.005)
 }
 for(const y of [.07,.431,2.598,2.637])box(0x946438,10,0,y,0,.294,.014,.294,.004)
 return mesh()
}
// Contact patches are drawn on the real floor. The centre follows the chair
// matrix, while the patch stays flat and fades as its wheels leave the ground.
function patchMaterial(){
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d')
 ctx.translate(128,128);ctx.scale(146,146)
 function patch(x,z,r,alpha){
  const g=ctx.createRadialGradient(x,z,0,x,z,r)
  g.addColorStop(0,'rgba(10,6,3,'+alpha+')');g.addColorStop(.45,'rgba(10,6,3,'+alpha*.47+')');g.addColorStop(1,'rgba(10,6,3,0)')
  ctx.fillStyle=g;ctx.fillRect(x-r,z-r,2*r,2*r)
 }
 patch(0,0,.78,.47);patch(0,0,.456,.28)
 for(let i=0;i<5;i++){
  const x=.267*sin(i*2*PI/5),z=.267*cos(i*2*PI/5)
  patch(x,z,.131,.72);patch(x,z,.065,.86)
 }
 const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
 material.onBeforeCompile=s=>{
  s.vertexShader='varying float chairLift;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vec4 center=instanceMatrix*vec4(0.,0.,0.,1.);
   vec4 footprint=instanceMatrix*vec4(transformed,1.);
   chairLift=1.-smoothstep(.015,.65,abs(center.y));
   footprint.y=.017;
   vec4 mvPosition=modelViewMatrix*footprint;gl_Position=projectionMatrix*mvPosition;
  `)
  s.fragmentShader='varying float chairLift;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=chairLift;\n#include <opaque_fragment>')
 }
 return material
}
// Three uses Math.random for mesh and material UUIDs. Isolate only these
// synchronous new allocations so no game seed or dialogue draw is consumed.
export function refine(scene,batches,all,props,windows,signs,makeMaterial){
 const previous=Math.random,buffer=new Uint32Array(4096)
 let i=buffer.length
 try{
  Math.random=()=>{
   if(i===buffer.length){crypto.getRandomValues(buffer);i=0}
   return buffer[i++]/4294967296
  }
  attach(scene,batches,all,props,windows,signs,makeMaterial())
 }finally{Math.random=previous}
}
function attach(scene,batches,all,props,windows,signs,material){
 const lookup=new Map(all.map(q=>[q.o,q])),families=new Map()
 const deskGhost=new T.MeshLambertMaterial({color:0x664534,transparent:true,opacity:.106,depthWrite:false})
 deskGhost.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float faceAngle=abs(dot(normal,normalize(vViewPosition)));
   diffuseColor.a*=smoothstep(.15,.97,length(vViewPosition))*(.48+.75*pow(1.-faceAngle,2.));
   #include <opaque_fragment>
  `)
 }
 const ghost=batches.box.ghost.material
 ghost.opacity=.037;ghost.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float gaze=length(vViewPosition);
   diffuseColor.a*=smoothstep(.25,1.85,gaze)*(.6+.4*(1.-abs(normal.z)));
   #include <opaque_fragment>
  `)
 }
 function part(name,builder,x,y,z,yaw=0,color=0xffffff){
  let b=families.get(name)
  if(!b){b={geo:builder(),count:0};families.set(name,b)}
  b.count++
  return {matrix:new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z),batch:b,color:new T.Color(color)}
 }
 // The original bounds and both visibility groups have already been frozen.
 // Keep small personal effects and the original far LOD, never both shells.
 function swap(g,n,...items){
  if(!g||g.parts.length<n)throw Error('Missing office geometry')
  g.far=g.parts;g.parts=items.concat(g.parts.slice(n))
 }
 const patch=()=>new T.PlaneGeometry(1.75,1.75).rotateX(-PI/2)
 for(const q of props){
  const {x,z,w,l,source}=q,g=lookup.get(source[0])
  if(q.type==='chair'&&g){
   const a=q.spin+(q.s<0?PI:0),col=g.parts[0].color.getHex()
   swap(g,13,part('seat',seat,x,0,z,a,col),part('contact',patch,x,0,z,a))
   swap(lookup.get(source[1]),6,part('back',backrest,x,0,z,a,col))
  }else if(q.type==='desk'){
   const ribs=g.parts.filter(p=>Math.abs(p.matrix.elements[13]-1.02)<1e-6&&Math.abs(p.matrix.elements[0]-.008)<1e-5).length
   swap(g,14+ribs,part('desk'+w+'-'+l,()=>worktop(w,l),x,0,z))
   g.parts=objects(g.parts,batches,part)
   for(const o of source.slice(1,5))swap(lookup.get(o),2,part('leg',leg,o.x,0,o.z))
  }
 }
 for(const {mesh:m,o} of signs)if(windows.includes(m.material.map)){
  const w=m.geometry.parameters.width,{x,y,z}=m.position
  const g=lookup.get(o)
  g.parts.push(part('pane'+w,()=>frame(w),x,y,z,m.rotation.y))
 }
 for(const g of all){
  const {o,parts}=g
  if(parts.length===3&&parts[0].batch===batches.ceiling){
   g.parts=[parts[0],part('housing',luminaires,o.x,0,o.z)]
  }else if(o.w===.26&&o.l===.26&&o.h===2.46&&parts.length===1){
   g.parts=[part('jamb',jamb,o.x,0,o.z)]
  }else if(o.w===.31&&o.l===.31&&o.h===.25&&o.bottom===2.1&&parts.length===1){
   g.parts=[part('cap',cap,o.x,0,o.z)]
  }else if(o.w===.32&&o.l===.32&&o.h===3.32){
   // Profile the visible crown and the kick plate on the original jamb.
   g.parts=[part('trim',pillar,o.x,0,o.z)]
  }
 }
 const foot=patchMaterial()
 for(const [name,b] of families){
  const isContact=name==='contact'
  const main=new T.InstancedMesh(b.geo,isContact?foot:material,b.count)
  const shade=new T.InstancedMesh(b.geo,name.startsWith('desk')?deskGhost:ghost,b.count)
  main.castShadow=main.receiveShadow=!isContact
  if(isContact){b.noGhost=true;main.renderOrder=-1;shade.visible=false}
  main.frustumCulled=shade.frustumCulled=false
  main.setColorAt(0,new T.Color(0xffffff));shade.setColorAt(0,new T.Color(0xffffff))
  main.count=shade.count=0
  scene.add(main,shade);b.main=main;b.ghost=shade
  batches['fit-'+name]=b
 }
}
// Replace the original three primitive recipes with the same mug, bottle and
// computer. Coordinates, rotations, cap colours and seat assignment come from
// the output of setDesk, never a second random layout.
function ceramic(){
 const {tube,append,mesh}=kit()
 const profile=[[.001,0],[.056,0],[.067,.006],[.073,.038],[.075,.154],[.075,.166],[.073,.17],[.068,.17],[.065,.166],[.065,.143]].map(([r,y])=>new T.Vector2(r,y))
 append(new T.LatheGeometry(profile,32),0xffffff,12,0,0,0)
 tube(0x382013,9,0,.153,0,.066,.003,0,0,0,32)
 tube(0xf5e9ca,4,0,.035,0,.074,.009,0,0,0,32)
 append(new T.TorusGeometry(.042,.009,8,25,Math.PI*1.11),0xffffff,12,.073,.09,0,0,0,-Math.PI*.555)
 append(new T.TorusGeometry(.071,.002,6,26),0xfdecca,4,0,.17,0,Math.PI*.5)
 return mesh()
}
function bottle(cap){
 const {append,tube,box,mesh}=kit()
 const profile=[[0,.002],[.041,.002],[.05,.012],[.05,.022],[.048,.03],[.05,.04],[.05,.192],[.047,.206],[.032,.226],[.026,.23],[.026,.259]].map(([r,y])=>new T.Vector2(r,y))
 append(new T.LatheGeometry(profile,24),0xffffff,12,0,0,0)
 tube(0xf9efdb,4,0,.102,0,.051,.079,0,0,0,24)
 for(const y of [.066,.138])tube(0x366f77,8,0,y,0,.0515,.003,0,0,0,24)
 for(const d of [-1,1]){
  box(0x316165,4,0,.112,d*.051,.034,.016,.002)
  box(0xb2905b,10,0,.09,d*.051,.024,.003,.002)
 }
 tube(cap,8,0,.26,0,.0295,.035,0,0,0,24)
 tube(0xeedab1,4,0,.238,0,.028,.005,0,0,0,24)
 return mesh()
}
function notebook(){
 const {box,mesh}=kit()
 box(zinc,3,0,.015,0,.445,.03,.286,.008)
 box(ink,8,0,.031,-.02,.392,.003,.146,.001)
 for(let i=0;i<5;i++)for(let j=0;j<13;j++){
  if(!i&&j===4){box(edge,8,0,.034,.038,.136,.005,.024);j+=4;continue}
  box(iron,8,(j-6)*.029,.034,.038-i*.028,.026,.005,.024)
 }
 box(0x687a85,3,0,.031,.098,.139,.002,.07)
 box(0xaababe,3,0,.032,.098,.137,.001,.068)
 const tilt=-.19
 function line(x,y,z,w,h,l,col,id,r=0){
  box(col,id,x,.158+y*cos(tilt)-z*sin(tilt),-.155+y*sin(tilt)+z*cos(tilt),w,h,l,r,tilt)
 }
 line(0,0,0,.446,.286,.026,0x627e86,3,.009)
 line(0,0,.013,.44,.277,.005,ink,9)
 line(0,0,.016,.418,.254,.002,0x173143,13)
 line(-.155,0,.0175,.106,.253,.001,0x245775,13)
 for(let i=0;i<7;i++){
  line(-.162,.089-i*.029,.0185,.064,.006,.001,0x9bdcd1,13)
  line(-.021,.085-i*.029,.0185,i%3?.122:.108,.006,.001,i%3?0xd2e1dd:0xfbb755,13)
  line(.119,-.074+i*.009,.0185,.11-i*.009,.006,.001,0x72bfa7,13)
 }
 line(0,0,-.014,.055,.041,.003,0xd8d9cb,3)
 return mesh()
}
function objects(parts,batches,part){
 const result=[]
 for(let i=0;i<parts.length;i++){
  const p=parts[i],e=p.matrix.elements,x=e[12],y=e[13],z=e[14],w=Math.hypot(e[0],e[2]),a=Math.atan2(e[8],e[10])
  const matches=(width,h)=>Math.abs(w-width)<1e-5&&Math.abs(h-e[5])<1e-5
  if(p.batch===batches.tube&&matches(.15,.17)&&parts[i+3]?.batch===batches.ring){
   result.push(part('cup',ceramic,x,y-.085,z,a,p.color.getHex()));i+=4
  }else if(p.batch===batches.tube&&matches(.101,.232)&&parts[i+3]?.batch===batches.tube){
   const cap=parts[i+3].color.getHex()
   result.push(part('water'+cap,()=>bottle(cap),x,y-.116,z,a,p.color.getHex()));i+=3
  }else if(p.batch===batches.round&&matches(.445,.03)&&parts[i+2]?.batch===batches.round){
   result.push(part('computer',notebook,x,y-.015,z,a));i+=8
  }else result.push(p)
 }
 return result
}

function jamb(){
 const {box,mesh}=kit()
 box(0x184641,8,0,1.23,0,.254,2.46,.254,.011)
 for(const j of [-1,1]){
  box(0x29695d,8,j*.127,1.23,0,.006,2.46,.137,.002)
  box(0x29695d,8,0,1.23,j*.127,.137,2.46,.006,.002)
 }
 return mesh()
}
function cap(){
 const {box,mesh}=kit()
 box(0xbd8646,10,0,2.225,0,.308,.25,.308,.008)
 for(const y of [2.119,2.331])box(0x765332,8,0,y,0,.31,.009,.31,.003)
 return mesh()
}
