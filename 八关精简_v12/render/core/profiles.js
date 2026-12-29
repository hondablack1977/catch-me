import * as T from 'three'
// Extra Three UUID allocations must never advance the application's random stream.
let seed=230129
export function art(fn){
 const saved=Math.random
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 try{return fn()}finally{Math.random=saved}
}
const cache=new Map()
export function profile(key){
 if(cache.has(key))return cache.get(key)
 return art(()=>{
 const g=new T.BufferGeometry(),pos=[],tone=[],TAU=Math.PI*2
 function tri(a,b,c,l){
  pos.push(...a,...b,...c)
  for(let i=0;i<3;i++)tone.push(...(typeof l==='number'?[l,l,l]:l))
 }
 // Stack cross-sections inside the source envelope. Negative radii are not required for hollow rims.
 function stack(n,levels,bevel=0,xyz=(x,y,z)=>[x,y,z]){
  function ring([h,r]){
   return Array.from({length:n},(_,i)=>{
    let a=i*TAU/n
    if(!bevel)return xyz(.5*r*Math.cos(a),h,.5*r*Math.sin(a))
    a=Math.floor(i/2)*Math.PI/2
    const u=(i%2?1-bevel:1)*r*.5,v=(i%2?1:1-bevel)*r*.5
    return xyz(u*Math.cos(a)-v*Math.sin(a),h,u*Math.sin(a)+v*Math.cos(a))
   })
  }
  let a=ring(levels[0])
  for(const lev of levels.slice(1)){
   const b=ring(lev),l=lev[2]??1
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    if(levels[0]!==lev){tri(a[i],b[i],a[j],l);tri(a[j],b[i],b[j],l)}
   }
   a=b
  }
 }
 const rims={
  bearing:[[-.5,0],[-.5,.31,1.8],[-.43,.4,.52],[-.44,.64,1.32],[-.5,.73,.63],[-.5,.86,.92],[-.37,1,1.21],[-.09,1],[-.04,.94,.42],[.04,.94,.42],[.09,1,1.18],[.37,1],[.5,.86,.86],[.5,.71,1.5],[.4,.62,.45],[.42,.39,1.65],[.5,.29,.73],[.5,0,1.57]],
  pipe:[[-.5,0],[-.5,.9,.67],[-.49,1,1.36],[-.455,1,.92],[-.449,.86,.54],[-.438,.86,1.35],[-.433,.91,1.15],[.433,.91],[.44,.86,.58],[.452,.86,.62],[.46,1,1.47],[.49,1],[.5,.95,1.4],[.5,0,.82]],
  flange:[[-.5,0],[-.5,.88,.57],[-.41,1,1.38],[.21,1],[.25,.952,.46],[.32,.952,.57],[.35,1,1.6],[.43,1],[.5,.94,1.34],[.5,.78,.93],[.465,.75,.65],[.465,0,1.04]],
  casing:[[-.5,0],[-.5,.94,.73],[-.458,1,1.22],[.32,1],[.34,.976,.48],[.363,.976,.47],[.375,1,1.35],[.459,1],[.5,.94,1.33],[.5,0,1.04]],
  tile:[[-.5,0],[-.5,.985,.66],[-.44,1,.8],[.39,1],[.5,.986,1.32],[.5,0,1]],
  trim:[[-.5,0],[-.5,.86,.7],[-.438,1,1.28],[-.398,1],[.398,1,.89],[.438,1,1.23],[.5,.86,1.46],[.5,0,1.1]],
  window:[[-.5,0],[-.5,.965,.92],[-.4,1,.41],[-.5,1,1.43],[.5,1,.61],[.5,.966,1.38],[.34,.95,.39],[.34,0,1.08]]
 }
 if(key==='tie'){
  stack(8,rims.trim,.24,(x,y,z)=>[y,z,x])
  for(const i of [-1,0,1])for(const s of [-1,1]){
   const center=(i*2.1+s*.46)/6.24
   for(const q of [-1,1])stack(6,[[-.25,1],[.34,1,.57],[.5,.74,1.8],[.5,0,.68]],0,(x,y,z)=>[center+q*.021+x*.013,y,z*.32])
  }
 }else if(key==='tread'){
  stack(8,rims.tile,.02)
  for(let i=-6;i<=6;i++)stack(8,[[-.46,1],[.46,1,.55],[.5,.74,1.62],[.5,0,1.34]],.12,(x,y,z)=>[x*.82,y,i*.074+z*.025])
 }else if(key==='window')stack(8,rims.window,.008,(x,y,z)=>[x,-z,y])
 else if(rims[key])stack(['tile','trim','casing'].includes(key)?8:20,rims[key],({tile:.024,trim:.105,casing:.09})[key]||0)
 else sculpt(key,stack,tri,rims)
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tone,3))
 g.computeVertexNormals()
 if(key==='leaf'||key==='rock'){
  // Smooth each lobe independently, keeping intersections occluded.
  const norms=g.attributes.normal,acc=new Map(),v=new T.Vector3()
  function hash(i){return pos.slice(3*i,3*i+3).map(x=>Math.round(x*10000)).join(',')}
  for(let i=0;i<norms.count;i++){
   const k=hash(i)
   if(!acc.has(k))acc.set(k,new T.Vector3())
   acc.get(k).add(v.fromBufferAttribute(norms,i))
  }
  for(let i=0;i<norms.count;i++){
   v.copy(acc.get(hash(i))).normalize()
   norms.setXYZ(i,v.x,v.y,v.z)
  }
 }
 cache.set(key,g);return g
 })
}
export function component(m,geo,cube,cyl){
 const {x:w,y:h,z:d}=m.scale,col=m.material.color.getHex()
 let k
 const lathe=m.geometry===cyl||(m.geometry.type==='CylinderGeometry'&&m.geometry.parameters.radiusTop===1&&m.geometry.parameters.radiusBottom===1)
 if(m.geometry===cube){
  if(w===6.24&&h===.12)k='tie'
  else if(d===.045&&w>1&&h>.64||col===0x73bdba)k='rack'
  else if(h===.128||h===.065||h===.084)k='slat'
  else if(w>.7&&w<6&&h>.49&&h<2.12&&d>.4)k="case"
  else if(col===0x617982)k='tread'
  else if(col===0x88b3b9||col===0x84bec6)k='window'
  else if(h>=.12&&Math.min(w,d)>.19)k=h>.34&&h<2.2&&w<5?'casing':'tile'
  else if(Math.min(w,h,d)>.044)k='trim'
 }else if(lathe&&w>.045)k=Math.abs(m.rotation.z)>1.3||Math.abs(m.rotation.x)>1.3?'bushing':h>w*3?'pipe':'flange'
 if(!k)return
 const g=profile(k)
 for(const a of ['position','normal'])geo.setAttribute(a,g.attributes[a].clone())
 if(lathe)geo.scale(2,1,2)
 return g.attributes.color.array
}
function sculpt(key,stack,tri,rims){
 const tau=2*Math.PI
 const panel=(x,y,z,w,h,d,t=1)=>stack(8,rims.tile.map(([Y,R,l=1])=>[Y,R,l*t]),.06,(u,v,r)=>[x+w*u,y+h*v,z+d*r])
 if(key==='skyline'){
  panel(0,0,0,.939,.985,.936,.87)
  for(let s of [-1,1]){
   panel(0,s*.489,0,1,.022,1,1.58)
   for(let i=-2;i<=2;i++){
    panel(i*.234,0,s*.478,.018,.96,.027,1.4)
    panel(s*.478,0,i*.234,.027,.96,.018,1.18)
   }
  }
  for(let j=-2;j<=2;j++)panel(0,j*.19,0,.966,.031,.966,.47)
 }else if(key==='casement'||key==='strip'){
  const front=key==='casement'
  const pane=(x,y,z,w,h,d,l)=>front?panel(x,y,z,w,h,d,l):panel(z,y,x,d,h,w,l)
  pane(0,0,0,.986,.91,.55,.76)
  const n=front?2:5
  for(let i=0;i<n;i++){
   pane((i+.5)/n-.5,0,0,.9/n,.78,.86,1.36)
   pane((i+.5)/n-.5,.24,0,.885/n,.12,.93,1.9)
  }
  for(let s of [-1,1])pane(0,s*.449,0,1,.102,1,.38)
 }else if(key==='flat'){
  panel(0,.012,0,.958,.969,.946,.97)
  for(let s of [-1,1]){
   panel(s*.478,0,0,.044,1,1,.58)
   panel(0,s*.47,0,.918,.059,1,1.24)
   for(const r of [-.36,.36])panel(s*.477,r,0,.029,.038,.998,1.86)
   panel(s*.244,0,.468,.034,.89,.056,.59)
  }
  for(const u of [-.22,.07,.32])panel(0,u,0,1,.025,.987,.71)
 }else if(key==='plinth'){
  panel(0,0,0,.94,.94,.95)
  for(const s of [-1,1]){
   panel(s*.474,0,0,.052,.94,.98,.67)
   panel(0,s*.463,0,1,.073,1,1.48)
   panel(0,s*.38,0,1,.09,.988,.52)
  }
  panel(0,-.257,-.482,.686,.18,.033,.42)
  for(let i=-2;i<=2;i++)panel(.111*i,-.24,-.497,.071,.102,.006,2.63)
 }else if(key==='deck'){
  panel(0,.04,0,.992,.92,.94)
  panel(0,.336,-.458,.95,.283,.083,1.85)
  panel(0,-.214,-.461,.94,.42,.067,.48)
  for(let j=-5;j<=5;j++)panel(j*.079,-.18,-.483,.042,.18,.023,1.9)
  for(const x of [-.24,.16,.32])
   stack(20,rims.flange,0,(u,v,r)=>[x+.128*u,.433+.134*v,-.085+r*.29])
 }else if(key==='wicker'){
  panel(0,0,0,.954,.96,.936,.7)
  for(let i=-5;i<=5;i++)panel(i*.088,0,0,.058,.926,.991,1.31)
  for(let j=-4;j<=4;j++)panel(0,j*.108,0,1,.069,j%2?.976:1,1.14)
 }else if(key==='terrace'){
  panel(0,-.013,.034,1,.974,.932,.72)
  panel(0,.362,0,1,.271,1,1.32)
  for(let j=-2;j<=2;j++){panel(j*.186,-.09,-.437,.163,.53,.072,1.19);panel(j*.186,.47,0,.171,.059,.94,1.6)}
 }else if(key==='cushion'){
  stack(12,rims.flange,0,(x,y,z)=>[.99*x,.765*y+.104,.99*z])
  panel(0,-.312,.021,.953,.375,.95,.52)
  panel(0,-.21,-.43,.862,.079,.112,1.54)
  for(const s of [-1,1])panel(s*.446,.055,0,.106,.748,.904,1.14)
 }else if(key==='seat'){
  stack(8,rims.casing,.22,(x,y,z)=>[.99*x,y*.81+.086,.982*z])
  panel(0,-.408,.006,.88,.18,.895,.38)
  for(const s of [-1,1]){
   panel(s*.42,-.388,0,.13,.14,.984,1.62)
   panel(0,-.201,s*.461,.78,.071,.047,.38)
   for(const x of [-.31,-.16,0,.16,.31])panel(x,-.005,s*.476,.07,.086,.031,1.75)
  }
 }else if(key==='rack'){
  panel(0,0,0,.976,.98,.61,.78)
  for(let j=-3;j<=3;j++)panel(j*.15,0,0,.142,.952,.76,j%2?1.14:1.04)
  for(let j of [-1,1]){
   panel(0,j*.452,0,1,.096,1,.52)
   panel(.473*j,0,0,.054,.88,.966,.6)
   for(let i=-3;i<=3;i++)panel(.428*j,.092*i,0,.023,.031,1,.36)
  }
 }else if(key==='slat'){
  panel(0,0,0,.987,.96,.921)
  for(let s of [-1,1]){
   panel(0,.29,s*.464,1,.29,.072,1.74)
   panel(0,-.21,s*.466,1,.4,.063,.41)
  }
 }else if(key==='bushing'){
  stack(20,rims.bearing)
  for(const s of [-1,1]){
   stack(12,[[-.5,0],[-.5,.41,[11,9,6]],[.5,.41,[5,6,8]],[.5,0,[11,9,6]]],0,(x,y,z)=>[x,s*.46+y*.08,z])
  }
 }else
 if(key==='cloth'){
  // Radial gathered hem and tight, undistorted top
  stack(72,[[-.49,0],[-.49,.96,.63],[-.45,1,.96],[-.365,.992,1.32],[-.3,.99,1],[.27,.996],[.46,1,1.16],[.5,.952,1.16],[.5,0]],0,(x,y,z)=>{
   const a=Math.atan2(z,x),q=1-.026*(1-Math.sin(a*18))*(.5-y)
   return [x*q,y+.009*(.5-y)*Math.sin(a*18),z*q]
  })
 }else if(key==='china'){
  stack(24,[[-.5,0],[-.5,.55,.7],[-.34,.63,.92],[.12,.98,1.14],[.43,1],[.5,.945,1.14],[.445,.906,[1,.61,.18]],[.36,.85],[.08,.65,.74],[.04,0,1.06]])
 }else if(key==='cup'){
  stack(36,[[-.5,0],[-.5,.73,.75],[-.45,.81,1.46],[-.41,.8,.64],[-.39,.85,1.2],[-.23,.93],[-.18,.956,1.55],[.21,.99,1.06],[.28,1,.68],[.32,.986,1.62],[.43,1],[.49,1,1.42],[.5,.92,1.65],[.4,.874,.69],[.03,.8,.58],[.03,0,.47]])
 }else if(key==='steamer'){
  stack(28,[[-.5,0],[-.5,.95,.66],[-.43,1,1.47],[-.31,1],[-.27,.94,.6],[.29,.973],[.35,1,1.58],[.47,1],[.5,.91,1.6],[.3,.895,.42],[.26,0,.72]])
 }else if(key==='belt'||key==='bleacher'){
  panel(0,-.035,.022,1,.93,.947,.83)
  panel(0,.39,0,1,.21,1,1.34)
  panel(0,.24,-.474,.99,.045,.05,.39)
  if(key==='bleacher')for(let i=-3;i<=3;i++)panel(i*.14,-.09,-.471,.133,.57,.055,1.1)
  else for(let i=-6;i<=6;i++)panel(0,.48,i*.072,.88,.04,.012,.35)
 }else if(key==='screen'||key==='case'){
  const screen=key==='screen'
  panel(0,0,0,.942,.956,.81,screen?.87:1)
  for(const s of [-1,1]){
   panel(s*.477,0,0,.046,1,1,.59)
   panel(0,s*.472,0,.916,.056,1,1.4)
   panel(0,-.36,.434,.93,.041,.128,.66)
   for(const y of [-.37,.37])panel(s*.476,y,-.481,.035,.038,.036,2.9)
  }
  if(screen)for(let i=-1;i<=1;i++)panel(.2*i,-.315,-.417,.16,.012,.02,1.87)
  else for(const s of [-1,1])panel(s*.34,0,.463,.032,.91,.071,.57)
 }else if(key==='braced'){
  panel(0,0,0,.968,.968,.63)
  for(const s of [-1,1]){
   panel(.478*s,0,0,.044,1,1,.57)
   panel(0,.475*s,0,.92,.05,1,.69)
   stack(8,rims.trim,.06,(x,y,z)=>[x*.047+s*.84*y,y*.88-s*x*.043,.397+z*.2])
  }
 }else if(key==='rim'){
  // Four crimped joints per tubular hoop.
  for(let i=0;i<48;i++){
   function pt(j,k){
    const a=tau*j/48,b=tau*k/8,r=.46+Math.cos(b)*(j%12<2?.04:.032)
    return [r*Math.cos(a),r*Math.sin(a),Math.sin(b)*.04]
   }
   for(let k=0;k<8;k++){
    const a=pt(i,k),b=pt(i+1,k),c=pt(i,k+1),d=pt(i+1,k+1),v=i%12<2?1.86:i%12===2?.37:k%4===1?.52:1.14
    tri(a,b,c,v);tri(c,b,d,v)
   }
  }
 }else if(key==='leaf'||key==='rock'){
  function lump(x,y,z,w,h,d,t,n){
   const levels=[]
   for(let i=0;i<=6;i++)levels.push([-.5*Math.cos(i*tau/12),Math.sin(i*tau/12),t*(.65+.105*i)])
   stack(n,levels,0,(u,v,r)=>{
    const noise=.94+.059*Math.sin(u*32+r*45+v*13)
    return [x+u*w*noise,y+v*h,z+r*d*noise]
   })
  }
  if(key==='leaf'){
   lump(0,.05,0,.77,.9,.77,1.04,11)
   for(let i=0;i<7;i++){
    const a=tau*i/7
    lump(.271*Math.cos(a),-.13+.09*Math.sin(3*a),.271*Math.sin(a),.455,.559,.459,i%2?.95:1.12,7)
   }
  }else{
   lump(0,0,0,1,1,1,.93,13)
   for(let i=0;i<3;i++)lump(.256*Math.cos(i*2),-.248+.086*i,.256*Math.sin(i*2),.47,.5,.44,1.14,9)
  }
 }else if(key==='cable'){
  stack(10,[[-.5,0],[-.5,1,.7],[-.45,1,1.65],[-.442,.76,.44],[.442,.76],[.45,1,1.68],[.5,1,.67],[.5,0,.75]],0,(x,y,z)=>[x,-z,y])
 }else if(key==='axle'){
  stack(22,rims.bearing,0,(x,y,z)=>[y*.78,-x,z])
 }else if(key==='pad'){
  stack(8,[[-.5,0],[-.5,.82,.55],[-.34,.98,1.24],[-.26,1],[.09,1,.88],[.15,.976,.42],[.22,1,1.6],[.33,.99],[.47,.92,1.24],[.5,.83],[.5,0,.96]],.12,(x,y,z)=>[x,y,z])
 }
}
export function warmProfiles(){
 for(const key of ('cloth china cup steamer belt bleacher screen case braced rim leaf rock cable axle pad skyline casement strip flat plinth deck wicker terrace cushion seat rack slat bushing bearing pipe flange casing tile trim window tie tread').split(' '))profile(key)
}
