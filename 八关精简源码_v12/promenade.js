import * as T from 'three'
import {box,post,make,group,batch,pipe} from './forms'
import {rail,X} from './course.mjs'
const {PI,cos,sin}=Math
const cream=0xfff2cc,mint=0x097b80,red=0xeb4831,gold=0xffb42a,ink=0x21485e
const shades=[red,gold,0x20a78f,0xf37876,0x5699c6]
const globe=new T.SphereGeometry(1,9,6)
function pod(g,c,x,y,z,a,b=a,d=a){
 const m=make(g,globe,c,x,y,z);m.scale.set(a,b,d);return m
}
function ring(g,x,y,z,r,t,c){
 return make(g,new T.TorusGeometry(r,t,7,64),c,x,y,z)
}
// Distant silhouettes, the waterfront and the fair share the ride coordinate frame.
export function promenade(root){
 const land=group(root)
 const sky=make(root,new T.SphereGeometry(300,32,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying float h;void main(){
   vec3 c=mix(vec3(1.,.82,.59),vec3(.34,.76,1.),smoothstep(-.1,.22,h));
   gl_FragColor=vec4(mix(c,vec3(.045,.31,.82),smoothstep(.17,.85,h)),1.);
   #include <colorspace_fragment>
  }`
 }),X,0,185)
 sky.castShadow=sky.receiveShadow=false
 box(land,0x85bc71,X,-5.22,196,350,.34,171)
 box(land,0x39b7c1,X,-5.025,196,20,.21,168)
 const cloud=group(root)
 const vapor=new T.MeshBasicMaterial({color:0xfffaf1})
 for(const s of [-1,1]){
  box(land,cream,X+s*10,-4.88,196,.38,.46,168)
  box(land,0xeacb98,X+s*13,-4.96,196,5.8,.16,168)
  for(let j=0;j<48;j++){
   const z=123+j*3.24,x=X+s*(10.34+j%2*4.95)
   if(j%3===0){
    post(land,ink,x,-3.55,z,.072,2.9)
    post(land,gold,x,-2.25,z,.19,.14)
    pod(land,cream,x,-1.88,z,.32,.4)
    box(land,shades[j%5],x+s*.42,-2.99,z,.68,1.18,.06)
   }
   const tx=X+s*(17+(j*11%6))
   post(land,0x895132,tx,-3.38,z,.22,3.3)
   for(let k=-1;k<=1;k++)pod(land,[0x33835a,0x60af56,0x9fca50][k+1],tx+k*.85,-1.68+k*.64,z,1.66,1.8+j%3*.34,1.53)
   for(let k=0;k<3;k++)pod(land,k===1?0xed7358:0x549d4b,x,-4.56,z+k*.56,.38,.38,.56)
   box(land,0xa1e8df,X+s*(1+(j*19)%8),-4.906,z,1+j%4*.25,.012,.08+j%2*.12)
  }
  for(let j=0;j<16;j++){
   const z=118+j*10.5,x=X+s*(33+(j*17%23)),h=12+(j*47%27)
   const c=[0xe79173,0x5c9bb7,0x439692,0xf4bb74,0xc8b2ae][(j+(s>0?1:2))%5]
   box(land,c,x,h/2-5,z,9,h,8.8)
   box(land,cream,x,h-5,z,9.55,.62,9.36)
   box(land,0x7296a0,x,h-4,z,5.7,2,4)
   for(let y=-2;y<h-6;y+=3.1){
    box(land,0x427e99,x,y,z,9.08,1.85,8.88)
    box(land,0xb2e1e1,x,y+.76,z,9.12,.28,8.92)
    box(land,cream,x,y-1,z,9.34,.16,9.1)
   }
   for(let k=-3;k<=3;k+=2){
    box(land,c,x-4.59*s,h/2-5,z+k,.22,h,.27)
    box(land,c,x+k,h/2-5,z,.28,h,9.02)
   }
  }
  for(let i=0;i<11;i++){
   const x=X+s*(21+i*13%21),z=135+i*13
   for(let j=-2;j<=2;j++)pod(cloud,vapor,x+j*3.5,37+i%3*6+sin(j*4),z+sin(i+j)*2,5.8,4.2-Math.abs(j)*1.24,4.3).castShadow=false
  }
  // Pavilions, canvas awnings and the two banks of the park.
  for(let j=0;j<8;j++){
   const x=X+s*22,z=134+j*18,c=shades[j%5]
   box(land,cream,x,-3,z,6,4,6)
   make(land,new T.ConeGeometry(5.38,3.4,4),c,x,.64,z).rotation.y=PI/4
   post(land,ink,x,2.6,z,.045,1.4)
   box(land,c,x+.55,3,z,1.12,.66,.06)
   for(let k=-2;k<=2;k++){
    box(land,k%2?c:cream,x-s*3.33,-1.17,z+k*1.19,1.34,.22,1.19).rotation.z=s*.35
    box(land,0x457882,x-s*3.01,-2.6,z+k*1.11,.1,1.4,.98)
   }
  }
 }
 // Canal reflections, floating lily pads and centre lines on the truss.
 for(let k=0;k<85;k++){
  const x=X+(k%2?1:-1)*(6+(k*19%31)/10),z=128+(k*61%144)
  pod(land,0x419f72,x,-4.894,z,.46,.029,.37)
  if(k%3===0)pod(land,0xff93a1,x,-4.79,z,.124,.139,.124)
 }
 for(const z of [152,196,234]){
  box(land,cream,X,-4.6,z,24,.64,4.5)
  for(const s of [-1,1]){
   for(let i=-10;i<=10;i+=2)post(land,mint,X+i,-3.85,z+2*s,.08,1.08)
   box(land,red,X,-3.35,z+2*s,21,.13,.14)
  }
 }
 // Footings and brackets outside the cars' swept area. A colour rhythm
 // on the sleepers marks distance without drawing a driving line.
 for(const [i,z] of [178,214].entries()){
  const r=i?10:12
  for(const s of [-1,1]){
   const x=X+4.2+s*13.6
   for(const k of [-1,1]){
    post(land,cream,x,-4.31,z+k*r,.8,1.62)
    pipe(land,mint,.3,[x,-4,z+k*r],[x,1+r,z],[x,1+2*r,z])
    pipe(land,gold,.15,[x,-4,z+k*r],[x,1+r*.76,z+k*r*.28],[x,1+r,z])
   }
   post(land,cream,x,1+2*r,z,.53,.45)
   pod(land,gold,x,1.6+2*r,z,.48)
   pipe(land,mint,.21,[x,1+2*r,z],[x-s*3,1.43+2*r,z],[x-s*13.6,1.85+2*r,z])
  }
 }
 for(let k=0;k<348;k++){
  const p=rail(1.6+k*.051,0,true)
  for(const s of [-1,1]){
   const x=p.x+s*3.02
   const lamp=box(land,k%3===0?cream:gold,x,p.y-.12*cos(p.angle),p.z-.12*sin(p.angle),.23,.21,.22)
   lamp.rotation.x=p.angle
  }
 }
 // Ferris wheel: the cabins remain upright while the rim turns.
 const hub=group(root,X-18,10.7,184);hub.rotation.y=1.02
 const rim=group(hub),cabins=[]
 for(const s of [-1,1]){
  pipe(hub,mint,.34,[5*s,-15.6,-.93],[0,0,-.93],[-5*s,-15.6,-.93])
  ring(rim,0,0,s*.48,13,.24,red)
  ring(rim,0,0,s*.47,11.75,.12,gold)
 }
 for(let j=0;j<16;j++){
  const a=j*PI/8
  box(rim,cream,6.5*cos(a),6.5*sin(a),0,13,.16,.18).rotation.z=a
  const cabin=group(rim,13*cos(a),13*sin(a),0)
  box(cabin,shades[j%5],0,-1.33,0,1.96,.86,1.75,.2)
  box(cabin,cream,0,-.83,0,1.88,.14,1.68)
  box(cabin,shades[j%5],0,-.09,0,2.06,.18,1.9)
  for(const s of [-1,1])post(cabin,cream,s*.71,-.5,0,.065,1.08)
  cabins.push(batch(cabin))
 }
 pod(rim,red,0,0,0,2.05,2.05,1.07)
 pod(rim,gold,0,0,.62,1.54,1.54,.64)
 batch(rim);batch(hub)
 // Entrance pavilion, set outside the track and finish deck.
 const portal=group(land,X,5,279)
 for(let j=0;j<6;j++){
  const z=-j*2.6
  make(portal,new T.TorusGeometry(7,.16,8,32,PI),j===5?gold:mint,0,1.3,z)
  for(const s of [-1,1])post(portal,mint,7*s,-4.3,z,.25,11.35)
 }
 const pane=make(portal,new T.CylinderGeometry(7,7,13,32,1,true,0,PI),new T.MeshStandardMaterial({color:0x72d5e5,side:T.DoubleSide,opacity:.32,transparent:true,depthWrite:false}),0,1.3,-6.5)
 pane.rotation.x=-PI/2;pane.castShadow=false
 for(let j=0;j<=16;j++){
  const a=j*PI/16,x=7*cos(a),y=1.3+7*sin(a)
  box(portal,cream,x,y,-6.5,.13,.14,13)
  pod(portal,gold,x,y,-13,.21)
 }
 for(const s of [-1,1])for(let k=0;k<4;k++){
  const x=s*(11.05+8*k)
  box(portal,0xf1a569,x,-3.9,0,8,12,4)
  for(const y of [-6.6,-1.5])for(let j=-3;j<=3;j+=2){
   box(portal,0x53869a,x+j,y,-2.05,1.8,3.66,.2)
   box(portal,cream,x+j,y+.88,-2.18,1.75,.13,.13)
  }
  box(portal,cream,x,2.14,0,8,.52,4.6)
  for(let j=0;j<12;j++)box(portal,j%2?red:cream,x+(j-5.5)*2/3,.3,-2.68,.675,.16,1.58).rotation.x=-.34
 }
 batch(portal);batch(land)
 // Do not put the distant city in the small, moving shadow frustum.
 land.children.forEach(o=>o.castShadow=false)
 return t=>{
  rim.rotation.z=t*.135
  for(const c of cabins)c.rotation.z=-rim.rotation.z
 }
}
