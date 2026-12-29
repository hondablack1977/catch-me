import * as T from 'three'
import {section,half} from './wash-track.mjs'
import {ease} from './pool.mjs'
import {pier} from './wash.mjs'
const {sin,cos,PI,max}=Math
const cream=0xffedc4,ink=0x152841,sea=0x036780,wood=0xa9693f,cyan=0x6de7eb,red=0xf04d31,gold=0xffbf37
// Interpolated distances to the banks keep the moving froth on both curves
// and on the wider bypass, even when the ocean hall rotates the channel.
export function riverMesh(){
 const pos=[],coords=[],index=[]
 for(let i=0;i<=404;i++){
  const p=section(6,.3+i*.04975)
  const l=-half-p.bay,r=half+p.extra
  for(const x of [l,r]){
   pos.push(p.x+x,p.y,p.z)
   coords.push(x,x-l,r-x,p.z)
  }
  const n=i*2
  if(i)index.push(n-2,n,n+1,n-2,n+1,n-1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('bank',new T.Float32BufferAttribute(coords,4))
 geo.setIndex(index);geo.computeVertexNormals()
 const time={value:0}
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.29,metalness:.09})
 mat.onBeforeCompile=s=>{
  s.uniforms.streamTime=time
  s.vertexShader='attribute vec4 bank; varying vec4 current;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncurrent=bank;')
  s.fragmentShader='varying vec4 current; uniform float streamTime;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   float x=current.x,z=current.w,edge=min(current.y,current.z);
   float u=z-streamTime*5.5;
   float r=sin(2.4*u+1.65*sin(x*3.3+u*.74))+sin(4.5*x+u*1.1+sin(u*2.3));
   float line=sin(10.*x+2.*sin(u*1.8)+sin(u*.54+2.4*x));
   float pool=smoothstep(133.,141.,z)*(1.-smoothstep(145.,155.,z));
   vec3 deep=mix(vec3(.008,.205,.41),vec3(.014,.565,.55),smoothstep(3.15,4.5,x));
   float crest=smoothstep(1.16,1.94,r+.38*line+pool*.59);
   float froth=1.-smoothstep(.1,.54,edge+.13*r+.075*line);
   diffuseColor.rgb=mix(deep,vec3(.043,.68,.75),.36+.115*r+.09*line);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,1.,1.),max(froth,crest*.87));
  `)
 }
 const mesh=new T.Mesh(geo,mat)
 mesh.receiveShadow=true;mesh.userData.clock=time
 return mesh
}
export function boat(f,col){
 // Deep keel, rubber rubbing strakes, narrowing bow and a stern life ring.
 f(1,0,-.29,0,1.47,.64,2.53,ink)
 f(1,0,-.04,-.05,1.53,.23,2.4,wood)
 for(let j=0;j<7;j++)f(0,0,.075,j*.314-.99,1.17,.033,.293,cream)
 f(1,0,-.1,1.11,1.29,.54,.96,col,0,-.22)
 f(1,0,.08,1.52,.71,.59,.56,col,0,-.36)
 for(const s of [-1,1]){
  f(3,s*.64,.08,-.14,.45,2.43,.55,col,0,PI/2)
  f(2,s*.64,.08,-1.35,.45,.55,.42,col)
  f(1,s*.64,-.14,-.14,.36,.49,2.41,col)
  f(1,s*.49,.14,1.23,.34,.63,1.07,col,-s*.47,-.17)
  f(1,s*.72,-.125,-.16,.25,.18,2.4,ink)
  f(3,s*.65,.42,-.16,.088,2.34,.088,cream,0,PI/2)
  for(const z of [-.89,-.42,.61])f(1,s*.67,.16,z,.368,.55,.109,ink)
  f(3,s*.57,.42,.52,.074,.66,.074,gold)
 }
 f(3,0,.716,.52,.107,1.19,.107,gold,0,0,PI/2)
 f(1,0,.02,-1.24,1.31,.66,.225,col)
 f(1,0,.36,-1.26,1.36,.12,.24,cream)
 f(4,0,.113,-1.402,.69,.69,1.4,red)
 for(const s of [-1,1]){
  f(1,s*.307,.11,-1.41,.123,.11,.12,cream)
  f(1,0,.11+s*.31,-1.41,.113,.122,.12,cream)
 }
}
export const impact=t=>ease((t-14.66)/.46)*ease((16.24-t)/.76)
export function wake(batch,m,time){
 const p=m.car,level=section(6,p.z/9).y,f=batch.local({...p,y:level})
 const surge=impact(m.t),strength=ease(m.t/.75)*ease((20.15-m.t)/.48)
 if(!strength)return
 const plunge=ease((m.t-11.1)/1.9)*ease((15.23-m.t)/.65)
 for(const s of [-1,1]){
  for(let j=0;j<17;j++){
   const a=(time*1.83+j*.618)%1,z=.63-a*3.6
   const r=(.21+.155*sin(3.71*j+time))*(1-.49*a)*strength
   const y=section(6,(p.z+z*cos(p.yaw))/9).y-level
   f(2,s*(.72+a*.72+.091*sin(j)),y+.075+sin(a*PI)*(.24+plunge*.31),z,r,.135+r*.4,r*2.35,j%4?0xe4ffff:cyan)
  }
  if(surge>0||m.slow>0){
   const size=max(surge,m.slow>0?.29:0)*strength
   for(let j=0;j<41;j++){
    const a=(time*1.57+j*.618)%1
    const x=.74+size*a*(1.46+.54*sin(j*7))
    const h=4*a*(1-a)*size*(1.31+sin(j*4.51)*.83+.38*cos(j))
    const r=(.12+.37*(1-a))*(.4+size)*(.65+.28*sin(j))
    f(2,s*x,.07+h,1.31-a*2.74+.4*cos(j),r,r*1.45,r*1.44,j%3?0xdfffff:cyan)
   }
  }
 }
}
export function landing({draw}){
 boards(draw,pier.z-5.9,11,10,.012)
}
function boards(draw,z,len,width,y){
 for(let j=0;j<len;j++)draw(0,0,y-.145,z+j*.46,width,.28,.45,j%3?wood:0xc78348)
}
function lifesaver(draw,x,y,z){
 draw(4,x,y,z,1.56,1.56,2.6,red)
 for(let j=0;j<4;j++)draw(1,x+.71*sin(j*PI/2),y+.71*cos(j*PI/2),z,.26,.26,.25,cream)
}
export function locks(batch,sign,t,now){
 const {draw}=batch
 if(t<2.7){
  draw(0,0,8.4,-33,103,.15,67,0x184057)
  draw(0,0,-.37,-6,28,.66,18,sea)
  boards(draw,-3.14,14,10,.024)
  for(const s of [-1,1]){
   draw(1,s*10.1,3.8,1,10.6,9,1.46,sea)
   draw(1,s*4.78,2.8,1,.64,5.8,1.15,cream)
   for(let j=0;j<6;j++)draw(6,s*(5.63+j*1.5),3.31,.24,.085,6,.15,cyan)
   for(let j=0;j<4;j++){
    const z=j*2.56-2.1
    draw(3,s*4.16,.11,z,.42,2.8,.42,wood)
    draw(3,s*4.16,1.51,z,.48,.18,.48,cream)
    if(j%2)lifesaver(draw,s*4.16,.91,z-.33)
   }
  }
  draw(1,0,6.49,1,12,3.41,1.64,sea)
  draw(1,0,4.97,1,11,.22,1.91,gold)
  sign({x:0,y:6.13,z:.11,yaw:0},'激流勇进  ·  登艇码头',8.3,ink)
 }
 if(t<6.2)return
 // Entry is the actual first set of the film studio, framed as a water stage.
 const z=pier.z
 draw(0,0,-.63,z+18,39,1.15,48,ink)
 draw(0,0,8.4,z+22,39,.15,47,0x303347)
 landing(batch)
 for(const s of [-1,1]){
  draw(1,s*12,1.19,z,14.7,16,4,0x963f2d)
  draw(1,s*12,5.24,z-2.04,14.23,7.6,.28,ink)
  draw(1,s*12,1.7,z-2.24,14.23,.27,.39,gold)
  for(let k=0;k<4;k++)draw(1,s*(5.4+4.28*k),4.9,z-2.32,.39,9.77,.48,wood)
  const x=s*11.52
  draw(3,x,5.44,z-2.56,6.09,.48,6.09,cream,0,PI/2)
  draw(3,x,5.44,z-2.85,5.34,.19,5.34,0x665868,0,PI/2)
  for(let j=0;j<6;j++)draw(3,x+1.69*sin(j*PI/3),5.44+1.69*cos(j*PI/3),z-2.96,1.24,.19,1.24,ink,0,PI/2)
  draw(3,x,5.44,z-3,.96,.31,.96,gold,0,PI/2)
  for(let j=0;j<6;j++){
   draw(7,s*4.79,1.1+j*1.16,z-2.6,.28,.28,.28,cream)
   draw(1,s*4.35,.49,z-1-j*1.4,.32,1.07,.32,wood)
  }
  // Camera and hooded stage lamp on the two corner platforms.
  draw(0,s*6.18,.08,z-6.65,3.44,.5,7,wood)
  for(const x of [5.16,7.33])draw(3,s*x,-4.55,z-9.54,.39,8.89,.39,wood)
  draw(0,s*6.18,-.24,z-2.74,3.44,.61,2.1,wood)
  for(let j=-1;j<=1;j++)draw(3,s*6.13+j*.38,1.56,z-7,.12,2.8,.12,ink,0,0,j*.24)
  draw(3,s*6.13,3,z-7,1.67,1.4,1.67,ink,0,PI/2)
  draw(7,s*6.13,3,z-7.72,1.21,1.21,.18,cream)
 }
 draw(1,0,7.25,z-1,11.3,3.13,3,ink)
 draw(1,0,5.62,z-2.27,10.27,.2,.67,gold)
 for(let j=-5;j<=5;j++)draw(0,j*.94,8.89+.118*j,z-2.58,.98,.64,.38,j%2?ink:cream,0,0,.125)
 sign({x:0,y:7.04,z:z-2.64,yaw:0},'电影制片厂 · 水景棚',9.73,0x992d26)
 const bay=section(6,19.07)
 draw(1,-7,.14,bay.z-2.1,3.22,.8,.49,wood)
 draw(1,-7,.14,bay.z+2.1,3.22,.8,.49,wood)
 draw(1,-7,2.3,bay.z,3.4,.28,4.78,sea)
 for(const dz of [-2,2])for(const x of [-8,-5.7])draw(3,x,1.25,bay.z+dz,.17,2.11,.17,cream)
 const q=section(6,18.525)
 for(const x of [q.x+3.8,q.x+q.extra+3.95]){
  draw(3,x,q.y+.62,q.z,.64,1.42,.64,red)
  draw(3,x,q.y+.78,q.z,.69,.37,.69,cream)
  draw(5,x,q.y+1.57,q.z,.74,.63,.74,gold)
 }
}
