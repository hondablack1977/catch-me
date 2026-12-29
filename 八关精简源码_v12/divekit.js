import * as T from 'three'
import {group,make,oval,post,box,batch} from './forms'

// Measurements in the three original GLBs' rest coordinates, before actor scale.
// Centre Y/Z, radius, seal height, twin tank placement and trim.
const fits={
 corgi:   [.716,.19,.465,.377,.304,.44,-.152,0x1873cf],
 cat:     [.722,.256,.445,.408,.295,.441,-.126,0xe24260],
 chicken: [.724,.158,.429,.422,.282,.416,-.069,0x7036a8]
}
const navy=0x102d45,metal=0xbbe2ea,brass=0xffae26
const {PI,cos,sin,sqrt}=Math
// Only the outside is drawn. Rim and reflected light remain visible against
// both the bright lagoon and the abyss without tinting the face behind them.
function dome(arc){
 const glass=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
   varying vec3 n,eye;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    eye=-p.xyz;
    n=normalMatrix*normal;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 n,eye;
   float shine(vec2 p,vec2 centre,vec2 radius,float tilt){
    vec2 a=p-centre;
    vec2 q=vec2(a.x*cos(tilt)+a.y*sin(tilt),-a.x*sin(tilt)+a.y*cos(tilt))/radius;
    return 1.-smoothstep(.69,1.1,length(q));
   }
   void main(){
    vec3 N=normalize(n),V=normalize(eye);
    vec3 X=normalize(cross(vec3(0.,1.,0.),V));
    vec2 p=vec2(dot(N,X),dot(N,cross(V,X)));
    float f=clamp(dot(N,V),0.,1.);
    float edge=pow(1.-f,2.6);
    float glint=shine(p,vec2(-.46,.67),vec2(.233,.058),.61)
                +shine(p,vec2(-.7,.44),vec2(.068,.048),.94)
                +.81*shine(p,vec2(.82,-.24),vec2(.036,.142),-.31);
    float band=smoothstep(.69,.82,-p.y)*(1.-smoothstep(.82,.98,-p.y));
    float rim=1.-smoothstep(.045,.32,f);
    float alpha=clamp(.028+edge*.7+rim*.51+glint*.86+.31*band,0.,.96);
    vec3 col=mix(vec3(.09,.83,1.),vec3(.94,1.,1.),clamp(glint+rim+.16+p.y*.15,0.,1.));
    gl_FragColor=vec4(col,alpha);
    #include <colorspace_fragment>
   }`
 })
 const m=new T.Mesh(new T.SphereGeometry(1,56,40,0,2*PI,0,arc),glass)
 m.name='Clear pressure dome'
 m.renderOrder=3
 return m
}
function ring(root,col,x,y,z,r,d,axis='y'){
 const m=make(root,new T.TorusGeometry(r,d,8,48),col,x,y,z)
 if(axis==='y')m.rotation.x=PI/2
 return m
}
// Both endpoints follow bones, including during a pounce or a backwards glance.
// Reuse a small swept tube, with no geometry or material allocation per frame.
function pipe(root,side){
 const n=16,m=8,indices=[],pos=new T.BufferAttribute(new Float32Array((n+1)*m*3),3)
 const normal=new T.BufferAttribute(new Float32Array((n+1)*m*3),3)
 const geo=new T.BufferGeometry()
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=i*m+j,b=i*m+(j+1)%m
  indices.push(a,b,a+m,b,b+m,a+m)
 }
 geo.setAttribute('position',pos);geo.setAttribute('normal',normal);geo.setIndex(indices)
 const hose=make(root,geo,0x255266)
 hose.frustumCulled=false;hose.castShadow=false
 const curve=new T.CubicBezierCurve3(),point=new T.Vector3(),dir=new T.Vector3()
 const x=new T.Vector3(),y=new T.Vector3(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 return (pack,port,collar,valve)=>{
  const {v0:a,v1:b,v2:c,v3:d}=curve
  a.copy(port).applyMatrix4(pack.matrix)
  d.copy(valve).applyMatrix4(collar.matrix)
  b.copy(a);b.x+=.22*side;b.y+=.14
  c.copy(d);c.x+=.2*side;c.y+=.01
  for(let i=0;i<=n;i++){
   const u=i/n
   curve.getPoint(u,point)
   curve.getTangent(u,dir)
   x.crossVectors(dir,i?y:up).normalize();y.crossVectors(x,dir).normalize()
   const radius=i%2?.025:.028
   for(let j=0;j<m;j++){
    const angle=j*2*PI/m
    v.copy(x).multiplyScalar(cos(angle)).addScaledVector(y,sin(angle))
    normal.setXYZ(i*m+j,v.x,v.y,v.z)
    v.multiplyScalar(radius).add(point)
    pos.setXYZ(i*m+j,v.x,v.y,v.z)
   }
  }
  pos.needsUpdate=normal.needsUpdate=true
 }
}
export function diveKit(actor){
 const {bones,rig,id}=actor
 const [cy,cz,r,base,dx,dy,dz,trim]=fits[id],neck=sqrt(r*r-(cy-base)**2)
 const shirt=group(rig),collar=group(rig),pack=group(rig)
 collar.name='Diving helmet';pack.name='Air supply'
 const lid=dome(Math.acos((base-cy)/r))
 lid.position.set(0,cy,cz);lid.scale.setScalar(r)
 collar.add(lid)
 for(const [y,thickness,color] of [[-.044,.029,navy],[-.012,.031,trim],[.009,.014,metal]])
  ring(collar,color,0,base+y,cz,neck,thickness)
 const lines=[]
 box(pack,navy,0,dy-.056,dz,.62,.178,.34,.054)
 for(const s of [-1,1]){
  const x=s*dx
  post(pack,brass,x,dy,dz,.099,.414).rotation.x=PI/2
  for(const a of [-1,1]){
   oval(pack,brass,x,dy,dz+a*.203,.099,.087,.098)
   ring(pack,navy,x,dy,dz+a*.128,.098,.015,'z')
  }
  post(pack,trim,x,dy,dz,.103,.148).rotation.x=PI/2
  post(pack,metal,x,dy,dz-.291,.046,.065).rotation.x=PI/2
  oval(pack,navy,x,dy,dz-.328,.071,.071,.029)
  oval(pack,0x56ffe2,x,dy,dz-.348,.045,.045,.015)
  const port=new T.Vector3(x,dy,dz-.291),valve=new T.Vector3(s*neck,base-.022,cz)
  post(pack,metal,x+s*.054,dy,port.z,.038,.104).rotation.z=PI/2
  oval(collar,brass,valve.x,valve.y,valve.z,.055,.053,.067)
  lines.push({update:pipe(shirt,s),port,valve})
 }
 // Bake only the rigid opaque pieces. The original rigs and skin stay untouched.
 batch(pack);batch(collar)
 const headBind=bones.Head.matrixWorld.clone().invert()
 const chestBind=bones.Chest.matrixWorld.clone().invert()
 const inverse=new T.Matrix4()
 pack.matrixAutoUpdate=collar.matrixAutoUpdate=false
 function fit(on){
  collar.visible=pack.visible=shirt.visible=!!on
  if(!on)return
  bones.Head.updateWorldMatrix(true,false)
  inverse.copy(rig.matrixWorld).invert()
  collar.matrix.multiplyMatrices(inverse,bones.Head.matrixWorld).multiply(headBind)
  pack.matrix.multiplyMatrices(inverse,bones.Chest.matrixWorld).multiply(chestBind)
  collar.matrixWorldNeedsUpdate=pack.matrixWorldNeedsUpdate=true
  for(const line of lines)line.update(pack,line.port,collar,line.valve)
 }
 fit(false)
 return fit
}
