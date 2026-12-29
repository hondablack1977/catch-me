import * as T from 'three'
import {art} from 'hq-profiles'
import {Pattern,PI,sin,cos,abs,tau,fabric,knit,steel,gold,wood,lamp,rubber,satin,brass,nickel,iron,coal,cream,oak,walnut} from './tailor'
import {finish,skylight,paving,contact} from './illumination'
export {contact}
function swap(mesh,maker){
 const src=mesh.geometry
 if(!src.boundingBox)src.computeBoundingBox()
 // Keep the original occlusion proxy even on moving or tipped clothes rails.
 const g=maker.geo();g.boundingBox=src.boundingBox.clone()
 mesh.geometry=g
 mesh.material=finish()
}
function hang(p,x,bar,y,w,depth=.025){
 const r=depth+.007
 const hook=[[x,y-.017,0],[x,y+.02,0],[x,bar-r-.004,0]]
 for(let j=0;j<=13;j++){
  const a=PI+j*PI*1.63/13
  hook.push([x,bar+cos(a)*r,sin(a)*r])
 }
 p.tube(nickel,steel,.005,hook,7)
 p.rod(walnut,wood,.012,[x-w,y-.062,0],[x+w,y-.062,0])
 p.tube(oak,wood,.022,[[x-w,y-.067,0,.011],[x-w*.77,y-.038,0],[x-.026,y+.005,0],[x,y+.009,0,.026],[x+.026,y+.005,0],[x+w*.77,y-.038,0],[x+w,y-.067,0,.011]])
}
function gown(p,x,i,c){
 const trim=i%2?cream:0xfffff5
 hang(p,x,1.43,1.31,.209,.017)
 // The turned foot and brass stem belong to the same display.
 p.turned(brass,gold,x,.069,0,.128,.031,20)
 p.turned(0x9f6435,gold,x,.088,0,.105,.012,20)
 p.turned(brass,gold,x,.113,0,.052,.043)
 p.turned(brass,gold,x,.204,0,.016,.197)
 const hem=.202+i*.009
 p.form(c,satin,x,0,0,[[hem+.025,.214,.131],[hem,.242,.151],[hem+.02,.245,.152],[hem+.06,.239,.15],[.423,.205,.134],[.66,.153,.102],[.744,.131,.092],[.787,.13,.09]],48,(a,j,h,w,d)=>{
  const t=(.795-h)*1.65,b=sin(a*12+.47*i+t*.43),wave=1+.067*b+.017*cos(24*a)
  return [sin(a)*w*wave,h+.009*b*t,cos(a)*d*wave,.87+.27*b+.075*cos(a*24)]
 })
 p.form(c,fabric,x,0,0,[[.721,.127,.084],[.78,.126,.095],[.88,.151,.109],[1.012,.173,.122],[1.143,.178,.105],[1.18,.148,.093],[1.22,.085,.073],[1.227,.071,.068],[1.183,.065,.059]],24,(a,j,h,w,d)=>{
  const wave=1+.024*sin(a*9+2*h)
  return [sin(a)*w*wave,h,cos(a)*d*wave,.89+.101*sin(a*9)]
 })
 p.turned(trim,fabric,x,.758,0,.137,.062)
 p.box(brass,gold,x,.758,.132,.072,.062,.019,.007)
 p.box(trim,fabric,x,.756,.144,.049,.032,.007)
 p.turned(0x935023,wood,x,1.263,0,.039,.103)
 for(const s of [-1,1]){
  p.form(c,fabric,x,0,0,[[.89,.049,.061,s*.215,0,.25],[.874,.064,.079,s*.21],[.923,.067,.081,s*.204],[1.061,.06,.08,s*.19],[1.128,.055,.073,s*.169],[1.176,.023,.029,s*.15,0,.88]],13)
  p.form(trim,satin,x,0,0,[[.88,.066,.081,s*.21],[.907,.068,.083,s*.207]],13)
  p.tube(trim,fabric,.025,[[x,1.182,.104,.014],[x+.051*s,1.146,.109,.035],[x+.098*s,1.179,.088,.026],[x+.071*s,1.218,.04,.016],[x,1.225,-.066,.009]],9)
 }
 for(let i=0;i<4;i++)p.ball(brass,gold,x,1.081-i*.076,.121-i*.004,.012,.012,.009,6)
}
export function dresses(mesh,v){
 art(()=>{
  const p=new Pattern()
  p.box(0xc89c73,9,0,.823,-.237,1.982,1.568,.011)
  for(const s of [-1,1]){
   p.rod(brass,gold,.017,[s*.948,1.43,-.237],[s*.948,1.43,0])
   p.ball(brass,gold,s*.948,1.43,0,.035)
   p.box(walnut,wood,s*.97,.812,-.209,.039,1.533,.063)
  }
  p.rod(brass,gold,.019,[-.986,1.43,0],[.986,1.43,0])
  const colors=[0xd44c4d,0xec9d91,0xffefcf,0xecaa39,0x19716e,0x1a4252,0x5c9cab]
  for(let i=0;i<3;i++)gown(p,(i-1)*.65,i,colors[(i+2*v+1)%7])
  swap(mesh,p)
 })
}
const colors=[0xc32e56,0xffedce,0x08706d,0xd35521,0x883e9a]
function sweater(p,x,i){
 const c=colors[i],k=i===1||i===4?knit:fabric,y=.458+.023*(i%3),top=1.158
 hang(p,x,1.32,1.204,.111,.031)
 if(!i){
  p.form(c,fabric,x,0,0,[[.462,.092,.051],[.435,.116,.081],[.473,.116,.08],[.73,.102,.068],[1.047,.079,.05],[1.11,.078,.047]],48,(a,j,h,w,d)=>{
   const b=sin(a*12+.05*j),wave=1+.088*b
   return [sin(a)*w*wave+.017*(1-h),h+.007*b,cos(a)*d*wave,.85+.22*b]
  })
  p.box(c,satin,x,1.1,0,.178,.053,.103)
  for(const s of [-1,1])p.box(nickel,steel,x+s*.063,1.133,-.028,.023,.06,.073)
  return
 }
 const placket=i===4?0xb45bb9:c,edge=i===1?0xe5c6a0:i===4?0xa04fb4:i===3?0xf47739:0x228a84
 const off=.015*(2-i)
 p.form(c,k,x,0,0,[[y+.046,.066,.048,off],[y,.092,.076,off],[y+.04,.098,.079,off],[y+.12,.091,.077,.8*off],[.774,.087,.072],[.99,.094,.081],[1.097,.104,.083],[1.144,.094,.074],[top,.063,.049],[1.139,.05,.039,0,0,.21],[1.044,.03,.03,0,0,.25]],26,(a,j,h,w,d)=>{
  const wave=sin(a*6+sin(4*h)+i),v=1+wave*.082
  return [w*sin(a)*v,h+.008*wave*cos(a),d*cos(a)*v,.92+.116*wave]
 })
 if(i===1){
  p.form(cream,knit,x,0,0,[[1.067,.073,.079],[1.081,.097,.088],[1.17,.091,.084],[1.185,.079,.073],[1.166,.058,.05]],32,(a,j,h,w,d)=>[w*sin(a),h+.009*sin(a*3),d*cos(a),.91+.11*cos(a*15)])
 }
 for(const s of [-1,1]){
  const dir=s>0?-.087:.077
  const a=x+s*.074
  p.form(c,k,a,0,dir,[[.606,.032,.043,-s*.012+off,0,.31],[.601,.043,.047,-s*.012+off],[.637,.048,.052,-s*.012+off],[.731,.042,.045,s*.004+off],[.902,.047,.052,s*.014,-dir*.21],[1.064,.05,.061,0,-dir*.63],[1.127,.036,.044,-s*.009,-dir*.8],[1.144,.013,.028,-s*.021,-dir*.96]],13)
  p.form(edge,k,a-s*.012+off,0,dir,[[.595,.041,.047],[.604,.05,.053],[.665,.05,.054],[.672,.041,.045]],13)
  p.form(edge,k,a-s*.012+off,0,dir,[[.601,.045,.052],[.612,.056,.061],[.63,.054,.059],[.637,.046,.052]],16)
  if(i===1)continue
  for(const face of [1,-1]){
   p.tube(edge,k,.019,[[x+s*.065,1.162,0],[x+s*.068,1.099,face*.072,.027],[x+s*.036,1.04,face*.095,.02],[x,1.086,face*.082,.012]],8)
   if(i===4){
    p.rod(edge,knit,.012,[x+s*.059,1.117,face*.071],[x+s*.011,.963,face*.089],[x+off+s*.009,y+.018,face*.08])
   }else if(s===1){
    p.rod(placket,fabric,.012,[x,1.075,face*.085],[x,.842,face*.081],[x+off,y+.016,face*.084])
    p.box(edge,fabric,x+.051,.908,face*.079,.066,.099,.019)
    p.box(c,fabric,x+.05,.946,face*.091,.073,.029,.012)
    p.ball(brass,gold,x+.05,.943,face*.1,.006)
   }
  }
 }
 if(i!==1)for(let n=0;n<5;n++)for(const face of [-1,1])p.ball(cream,gold,x+off*n/5,.963-n*.096,face*.092,.009,.009,.004,6)
 if(i===4){
  p.rod(brass,gold,.002,[x-.05,1.1,-.081],[x-.027,.96,-.11])
  p.box(cream,fabric,x-.027,.92,-.11,.037,.076,.005)
 }
}
function caster(p,x,z){
 const y=.092
 for(const s of [-1,1]){
  const d=x+s*.029
  const path=[[d-.023,y,z,.07],[d-.021,y,z,.091],[d+.019,y,z,.091],[d+.024,y,z,.07]]
  p.tube(coal,rubber,.091,path,20)
  p.tube(iron,steel,.057,[[d-.024,y,z],[d+.024,y,z]],16)
  p.tube(nickel,steel,.024,[[d-.026,y,z],[d+.026,y,z]],12)
  p.box(nickel,steel,x+s*.06,.137,z,.016,.106,.057)
  p.ball(brass,gold,x+s*.069,.093,z,.012,.017,.017)
 }
 p.box(iron,steel,x,.181,z,.131,.022,.079)
 p.turned(nickel,steel,x,.201,z,.038,.044)
 p.box(nickel,steel,x,.165,z+Math.sign(z)*.067,.088,.018,.078)
 p.box(iron,rubber,x,.175,z+Math.sign(z)*.082,.07,.012,.044)
}
export function rack(mesh){
 art(()=>{
  const p=new Pattern()
  for(const s of [-1,1]){
   for(const k of [-1,1])caster(p,s*.33,k*.27)
   p.rod(iron,steel,.029,[s*.34,.242,-.28],[s*.34,.242,.28])
   p.rod(nickel,steel,.018,[s*.33,.195,-.266],[s*.33,.243,0],[s*.33,.195,.266])
   p.rod(iron,steel,.028,[-.364,.25,s*.307],[.364,.25,s*.307])
   p.tube(iron,steel,.028,[[.303*s,.228,0],[.405*s,.228,0],[.438*s,.261,0],[.438*s,1.218,0],[.422*s,1.272,0],[.382*s,1.31,0],[.339*s,1.32,0],[0,1.32,0]],14)
   for(const y of [.284,1.205]){
    p.turned(nickel,steel,s*.438,y,0,.034,.039)
    p.ball(brass,gold,s*.438,y,-.035,.007)
   }
  }
  p.box(0x576574,steel,0,.232,0,.76,.045,.67)
  p.box(0x825a3b,wood,0,.257,0,.683,.012,.576)
  for(const s of [-1,1]){
   p.box(nickel,steel,0,.258,s*.29,.72,.02,.012)
   p.box(nickel,steel,s*.347,.258,0,.012,.02,.58)
   for(const q of [-1,1])p.ball(brass,gold,s*.345,.262,q*.287,.011)
  }
  for(let i=0;i<5;i++){
   sweater(p,(i-2)*.18,i)
   p.turned(brass,gold,(i-2)*.18,1.211,0,.012,.029)
  }
  swap(mesh,p)
 })
}
const combined=(mesh,p)=>{
 if(!p.mat.length)return
 const g=mesh.geometry,n=g.attributes.position.count
 if(!g.boundingBox)g.computeBoundingBox()
 const extra=p.geo(),geometry=new T.BufferGeometry()
 for(const name of ['position','color','normal','sewing']){
  const a=extra.attributes[name],width=a.itemSize,joined=new Float32Array(width*(n+a.count))
  if(name!=='sewing')joined.set(g.attributes[name].array)
  joined.set(a.array,n*width)
  geometry.setAttribute(name,new T.BufferAttribute(joined,width))
 }
 const idx=Array.from({length:n},(_,i)=>i)
 for(const i of extra.index.array)idx.push(i+n)
 geometry.setIndex(idx);geometry.boundingBox=g.boundingBox.clone()
 mesh.geometry=geometry;mesh.material=finish()
}
export function detail(g,type,a,b){
 art(()=>{
  const m=g.children.find(o=>o.isMesh&&o.material.vertexColors&&o.position.y===0&&o.scale.x===1&&o.position.x===0&&o.position.z===0)
  if(!m)return
  const p=new Pattern()
  if(type==='wall'){
   for(const s of [-1,1]){
    p.box(walnut,wood,0,4.19,s*(b/2+.074),a,.054,.042)
    p.box(brass,gold,0,4.225,s*(b/2+.071),a,.032,.038)
    p.rod(brass,gold,.03,[-a/2,3.34,s*(b/2+.11)],[a/2,3.34,s*(b/2+.11)])
    p.box(cream,fabric,0,2.8,s*(b/2+.647),a,.016,.039)
   }
   combined(m,p)
   return
  }
  if(!g.userData.joinery)return
  const {ht,col}=g.userData.joinery,cap=b>1.6?.44:.04,span=a-2*cap,n=Math.max(1,Math.round(span/2.13)),w=span/n
  for(const s of [-1,1]){
   const front=s*(b*.5-.024)
   for(const [y,r,c,k] of [[.043,.062,walnut,wood],[.164,.064,oak,wood],[.181,.014,brass,gold],[ht-.038,.056,0x7d3f25,wood],[ht-.137,.018,brass,gold],[ht-.177,.043,walnut,wood]]){
    p.box(c,k,0,y,front,a,r,.081,.009)
   }
   for(let j=0;j<=n;j++){
    const u=span*(j/n-.5)
    p.box(walnut,wood,u,ht*.5,front,.1,ht-.183,.107,.013)
    p.box(0xd58b4e,wood,u,ht*.5,front+s*.049,.048,ht-.224,.034)
    for(const y of [.142,ht-.161]){
     p.box(brass,gold,u,y,front+s*.012,.116,.115,.106)
     p.ball(0xf9d989,gold,u,y,front+s*.068,.017)
    }
   }
   for(let j=0;j<n;j++){
    const x=w*(j+.5)-span/2
    p.box(0xffc16e,lamp,x,ht-.225,front-s*.085,w-.178,.027,.105)
    for(const f of [-1,1])p.box(0xfece80,gold,x+f*w*.459,ht*.5,front-s*.028,.011,ht-.48,.073)
   }
   for(const k of [-1,1]){
    p.box(brass,gold,s*(a/2+.015),ht*.522,k*b*.42,.038,ht*.746,.026)
    p.box(brass,gold,s*(a/2+.015),ht*(.52+k*.37),0,.038,.026,b*.85)
    p.box(0x864023,wood,s*(a/2-.011),ht*.51,k*(b/2-.04),.093,ht*.92,.1)
   }
  }
  combined(m,p)
 })
}
export function vault(g,w,h){
 art(()=>{
  const p=new Pattern(),m=g.children.find(o=>o.material?.vertexColors)
  const span=Math.ceil(h/7)
  for(let j=0;j<span;j++){
   const z=h*(j/span-.5)
   for(const x of [-.072,.072]){
    const path=[]
    for(let i=0;i<=40;i++){
     const a=i*PI/40
     path.push([(w/2-.028)*cos(a),5.05+2.9*sin(a),z+x])
    }
    p.tube(0x6f878f,steel,.033,path,8)
   }
   for(let i=0;i<10;i++){
    const a=i*PI/10,x=w/2*cos(a),y=5.05+2.95*sin(a)
    p.box(iron,steel,x,y,z,.159,.159,.236)
    p.ball(nickel,steel,x-.07*cos(a),y-.073*sin(a),z,.021)
   }
   p.turned(iron,steel,0,5.68,z,.107,.21)
   p.turned(brass,gold,0,5.58,z,.161,.053)
   p.turned(brass,gold,0,4.241,z,.115,.122)
   p.torus(brass,gold,0,4.153,z,.445,.445,.019)
   p.torus(brass,gold,0,3.948,z,.44,.44,.021)
   p.ball(0xffdb94,lamp,0,3.914,z,.39,.046,.39,18)
  }
  p.box(walnut,wood,w*.5,4.736,0,.271,.19,h)
  p.box(brass,gold,w*.5,4.637,0,.272,.022,h)
  combined(m,p)
 })
}
export function sky(m){m.material=skylight()}
export function stone(m){paving(m.material)}
