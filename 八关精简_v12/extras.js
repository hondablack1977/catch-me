import {PI,tau,sin,cos} from './render/shop/tailor'
const ink=0x21142e, alloy=0x946181, rose=0xef3763, gold=0xf9a525, honey=0xffdd67,ice=0x25cfff
// Face and milled edge use the original coin's Y axis before the game spins it.
export function coin(p,metal,stacked){
 const a=metal?gold:0xd95a13
 p.form(a,9,0,0,0,[[-.5,0],[-.5,.446],[-.47,.488],[-.39,.499],[.39,.499],[.47,.488],[.5,.446],[.5,0]],40)
 for(const s of [-1,1]){
  p.torus(metal?honey:gold,2,0,.462*s,0,.453,.453,.016,40)
  if(!stacked){
   p.torus(0xa14514,1,0,.496*s,0,.375,.375,.009,40)
   for(let i=0;i<10;i++){
    const b=p.mat.length
    p.color(i%2?honey:gold)
    p.v(0,s*.516,0,9,1.12)
    for(const j of [i,i+1]){
     const t=j*PI/5,r=j%2?.169:.305
     p.v(sin(t)*r,.506*s,cos(t)*r,9,1)
    }
    p.idx.push(b,b+1,b+2)
   }
  }
 }
 for(let j=0;j<48;j++){
  const t=j*tau/48
  {
   const v=p.mat.length
   p.color(j%3?0x932b10:honey)
   for(const [a,b] of [[-.018,-.27],[.018,-.27],[.018,.27],[-.018,.27]])p.v(sin(t+a)*.5,b,cos(t+a)*.5,9,1)
   p.idx.push(v,v+1,v+2,v,v+2,v+3)
  }
 }
}
export function gate(p,c,inside){
 // Pattern builds horizontal rings. The source fixture is a vertical XY torus.
 const col=inside?c:0x29173d
 p.torus(col,inside?1:2,0,0,0,.46,.46,.038,80)
 for(const q of [-1,1]){
  p.torus(inside?0xffcc72:alloy,2,0,.031*q,0,.46,.46,.007,72)
  p.torus(c,inside?3:2,0,q*.038,0,.46,.46,.004,72)
 }
 for(let j=0;j<32;j++){
  const t=j*tau/32
  p.tube(inside?alloy:ink,2,.005,Array.from({length:13},(_,i)=>[sin(t)*(.46+.036*cos(tau*i/12)),.036*sin(tau*i/12),cos(t)*(.46+.036*cos(tau*i/12))]),5)
 }
 for(let i=0;i<p.p.length;i+=3){
  const y=p.p[i+1]
  p.p[i+1]=p.p[i+2];p.p[i+2]=-y
 }
}
export function head(p,c){
 p.form(c,1,0,0,0,[[-.5,0],[-.5,.327],[-.33,.463],[-.12,.493],[.32,.482],[.42,.434],[.478,.411],[.478,0]],24)
 for(const j of [-.35,.32])p.torus(alloy,2,0,j,0,.465,.465,.03,24)
 for(let i=0;i<12;i++){
  const a=i*tau/12
  p.ball(i%2?ice:gold,3,.47*sin(a),-.22,.47*cos(a),.024,.035,.024,6)
 }
}
export function joint(p,c){
 p.box(c,1,0,0,0,.963,.995,.943,.15)
 for(const s of [-1,1]){
  p.box(alloy,2,0,.358*s,0,.97,.072,.972)
  p.box(0xffefba,1,0,0,.456*s,.33,.602,.052)
 }
}
export function plinth(p,c){
 p.form(c,1,0,0,0,[[-.5,0],[-.5,.44],[-.46,.488],[-.33,.5],[.22,.5],[.44,.478],[.49,.448],[.5,0]],30)
 p.torus(rose,3,0,.42,0,.472,.472,.011,36)
 p.torus(alloy,2,0,-.4,0,.486,.486,.014,36)
 for(let j=0;j<15;j++){
  const t=j*tau/15
  p.ball(honey,3,.491*sin(t),0,.491*cos(t),.008,.092,.008,6)
 }
}
export function pin(p){
 p.form(0xfff4d6,1,0,0,0,[[-.5,0],[-.49,.347],[-.38,.451],[-.17,.495],[.074,.49],[.35,.322],[.5,.205],[.5,0]],18)
 for(let i=0;i<2;i++)p.torus(rose,1,0,.401+i*.069,0,.289-i*.05,.289-i*.05,.021,18)
}
export function beat(p,c){
 // The animated light is the same tile and colour the track supplies.
 p.box(ink,1,0,-.017,0,.996,.96,.997,.049)
 p.box(alloy,2,0,.163,0,.992,.374,.991,.043)
 p.box(c,11,0,.334,0,.958,.321,.963,.064)
 for(const s of [-1,1]){
  p.box(c,3,.458*s,.429,0,.022,.088,.862)
  p.box(c,3,0,.429,.447*s,.866,.089,.014)
  for(const q of [-1,1])p.ball(0xe9d0bc,2,s*.422,.481,.431*q,.021,.021,.014,6)
 }
}
export function flipper(p,c){
 p.box(ink,1,0,0,0,.999,.931,.994,.105)
 p.box(c,1,0,.093,0,.98,.806,.957,.108)
 p.box(0xffab51,2,0,-.163,0,.998,.092,.998,.057)
 for(const s of [-1,1])for(const q of [-1,1])
  p.ball(alloy,2,s*.405,.462,q*.389,.028,.032,.077,7)
}
export function pearl(p){
 p.form(0x82aadd,12,0,0,0,Array.from({length:25},(_,j)=>[-.5*cos(PI*j/24),.5*sin(PI*j/24)]),44)
}
