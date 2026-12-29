import * as T from 'three'
import {group,box,oval,pipe,post,make,batch} from './forms'
const black=0x241f29,ivory=0xffedbd,gold=0xffae19,red=0xed222c,green=0x65aa13
function horn(g,s){
 const a=new T.Vector3(.47*s,.68,-.44),b=new T.Vector3(.67*s,1,-.49),c=new T.Vector3(.39*s,1.24,-.46)
 const curve=new T.QuadraticBezierCurve3(a,b,c)
 for(let i=0;i<9;i++){
  const q=curve.getPoint(i/9),r=curve.getPoint((i+1)/9)
  const m=make(g,new T.CylinderGeometry(.13*(8-i)/9,.13*(9-i)/9,q.distanceTo(r)+.007,14),i<2?black:0xac1428)
  m.position.lerpVectors(q,r,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),r.sub(q).normalize())
 }
}
export function car(parent,id){
 const root=group(parent),g=group(root),accent=group(root)
 const dog=id==='corgi',cat=id==='cat',chicken=!(dog||cat)
 const body=dog?green:cat?0xea2038:black
 box(g,black,0,.19,0,1.05,.2,1.42,.09)
 box(g,body,0,.4,0,1.34,.4,1.75,.18)
 box(g,chicken?gold:ivory,0,.27,0,1.35,.07,1.68,.035)
 box(g,black,0,.61,-.41,.89,.46,.24,.11)
 oval(g,body,0,.51,.57,.66,.25,.47)
 pipe(g,black,.047,[-.43,.47,.29],[-.4,.78,.31],[0,.8,.31],[.4,.78,.31],[.43,.47,.29])
 for(const s of [-1,1]){
  for(const z of [-.57,.57]){
   post(g,black,s*.46,.125,z,.13,.22).rotation.z=Math.PI/2
   post(g,0xb7b3a9,s*.578,.125,z,.074,.025).rotation.z=Math.PI/2
  }
  box(g,body,s*.558,.56,0,.23,.31,1.38,.11)
  if(!chicken){
   const ear=make(g,new T.ConeGeometry(dog?.17:.125,dog?.32:.21,4),dog?0xdf842b:red,s*.42,.82,-.48)
   ear.rotation.z=-s*.25
  }
  oval(g,cat?0x8bff5d:0xffdd70,s*.36,.5,.94,.125,cat?.04:.104,.052).rotation.z=s*.27
 }
 if(dog){
  for(const s of [-1,1]){
   oval(g,ivory,.302*s,.42,-.748,.347,.308,.236)
   oval(g,red,.32*s,.41,-.977,.1,.096,.045)
   oval(g,ivory,.121*s,.4,1,.15,.103,.066)
  }
  oval(g,black,0,.47,1.066,.08,.056,.045)
  pipe(g,0x1049af,.048,[-.6,.62,.58],[0,.56,1],[.6,.62,.58])
  oval(g,gold,0,.57,1.03,.068,.068,.038)
  oval(g,0xfff7e4,0,.578,-.98,.113,.113)
  for(const s of [-1,1]){
   const z=.786*s
   pipe(g,0x4a9215,.065,[-.6,.848,z],[-.45,.699,z],[0,.64,z],[.45,.699,z],[.6,.848,z])
   for(let j=-1;j<=1;j++)oval(accent,0xace62c,j*.297,.756+.045*Math.abs(j),z,.16,.121,.127)
  }
 }else if(cat){
  for(const s of [-1,1]){
   oval(g,red,s*.376,.492,-.58,.317,.212,.352)
   box(g,0xffb23b,.39*s,.43,-.93,.28,.056,.04,.018).rotation.z=-s*.4
   for(let k=0;k<7;k++){
    oval(g,gold,.674*s,.51+(k%2)*.094,-.54+k*.175,.018,.033,.021)
    oval(g,gold,s*(.11+.135*(k%4)),.59+(k%2)*.058,-.81,.022,.033,.032)
   }
  }
  for(let j=0;j<7;j++){
   const a=j*.898
   oval(g,green,.291*Math.cos(a),.717,-.721+.21*Math.sin(a),.302,.057,.102).rotation.y=-a
  }
  pipe(g,green,.044,[0,.7,-.71],[0,.834,-.71],[.057,.86,-.71])
  const arc=new T.CatmullRomCurve3([[.245,.722,-.71],[.57,.985,-.794],[.61,1.247,-.74],[.395,1.372,-.7],[.305,1.237,-.689]].map(a=>new T.Vector3(...a)))
  for(let k=0;k<8;k++)pipe(accent,k>5?ivory:k%2?0x505065:0xc7cccf,.069,...[0,.5,1].map(t=>arc.getPointAt((k+t)/8).toArray()))
  oval(accent,ivory,.305,1.237,-.689,.07,.07)
 }else{
  for(const s of [-1,1]){
   horn(g,s)
   const shape=new T.Shape()
   shape.moveTo(0,0);shape.bezierCurveTo(.14,.3,.33,.24,.47,.045)
   shape.quadraticCurveTo(.33,.12,.3,-.124);shape.quadraticCurveTo(.19,.01,.135,-.2);shape.lineTo(0,-.18)
   const wing=make(g,new T.ExtrudeGeometry(shape,{depth:.04,bevelThickness:.012,bevelSize:.012}),0xc70f2e,s*.46,.585,-.66)
   wing.scale.x=s;wing.rotation.y=-s*.68
   for(const [r,c,z] of [[.21,gold,-.818],[.174,black,-.86],[.141,0xfd4817,-.884],[.084,0xffdb44,-.91]])
    post(g,c,s*.315,.42,z,r,.082).rotation.x=Math.PI/2
   oval(g,0x007486,s*.098,.634,-.794,.064,.211,.076).rotation.z=-s*.66
  }
  for(let j=-1;j<=1;j++)oval(g,red,0,.738,.712+j*.122,.07,.19,.084)
  oval(g,gold,0,.479,1,.16,.113,.195)
  pipe(accent,red,.04,[.108,.554,-.762],[.67,.92,-.832],[.64,1.386,-.86],[.438,1.463,-.87])
  make(accent,new T.ConeGeometry(.118,.222,4),red,.39,1.463,-.87).rotation.z=1.61
 }
 batch(g);batch(accent)
 return {root,update(t,shock){accent.rotation.z=Math.sin(6*t)*.039+shock*.12;accent.position.y=dog?shock*.085:0}}
}
