import * as T from 'three'
import {Pattern,PI,tau,sin,cos} from './render/shop/tailor'
import {art} from 'hq-profiles'
import {maps} from 'office-finish'
export const indoorUniforms={seatsHQ:{value:new Float32Array(192)},seatN:{value:0},hallIndex:{value:0},lightsAt:{value:new Float32Array(40)},beamN:{value:0},rugAt:{value:new Float32Array(88)},rug:{value:new Float32Array(352)},rugN:{value:0},underFeet:{value:new Float32Array(112)},feetN:{value:0}}
const both=[-1,1],brass=0xffbb52,red=0xa01e18,oak=0x87412c,walnut=0x511d15,steel=0xb4b8bb,iron=0x42404a,black=0x191821
const solids=new Map()
function segmentDist(s,x,z){
 const u=Math.max(0,Math.min(s.len,(x-s.x)*s.u+(z-s.z)*s.v))
 return (s.x+u*s.u-x)**2+(s.z+u*s.v-z)**2
}
function materials(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
 m.shadowSide=T.FrontSide
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,indoorUniforms,{citySide:{value:maps.city},grainR:{value:maps.diff},threadR:{value:maps.fibre},studioR:{value:maps.studio}})
  s.vertexShader='attribute float sewing; flat varying float rr; varying vec3 units;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrr=sewing;units=position;')
  s.fragmentShader='/*LIGHT*/ uniform float hallIndex; uniform sampler2D citySide,grainR,threadR,studioR; flat varying float rr; varying vec3 units;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',`
  vec3 w=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,Nr=inverseTransformDirection(normal,viewMatrix),E=normalize(cameraPosition-w),R=reflect(-E,Nr);
  vec2 uvR=vec2(units.x+units.z,units.y);
  vec3 tint=diffuseColor.rgb;
  float grain=texture2D(threadR,uvR*2.).r-.5;
  if(rr==1.)diffuseColor.rgb*=.61+texture2D(grainR,uvR*vec2(.51,.89)).r*1.66;
  if(rr==2.){metalnessFactor=.55;roughnessFactor=.27;}
  if(rr==3.){diffuseColor.rgb*=.82+.38*grain;roughnessFactor=.79;}
  diffuseColor.rgb*=.61+.35*smoothstep(.01,.78,w.y)+.14*Nr.y;
  #include <lights_physical_fragment>`).replace('#include <opaque_fragment>',`
  vec3 refl=texture2D(studioR,vec2(.5+atan(R.z,R.x)*.159,.5+asin(clamp(R.y,-1.,1.))*.318)).rgb;
  float rim=pow(1.-clamp(abs(dot(Nr,E)),0.,1.),3.);
  if(rr==2.)outgoingLight+=mix(tint,vec3(1.),.14)*(.18+.52*min(refl,vec3(2.7))+.44*rim+.69*pow(abs(cos(R.y*9.)),17.));
  if(rr==6.){
   vec2 weave=uvR*vec2(42.,68.);
   float crease=.5+.5*sin(weave.x+.34*cos(weave.y*.38));
   float pinch=smoothstep(.18,.495,max(abs(units.x),abs(units.z)));
   float shine=pow(max(0.,dot(R,normalize(vec3(-.67,.54,.37)))),9.);
   outgoingLight=outgoingLight*(1.03+.26*grain-.21*pinch*crease)+min(refl,vec3(.84))*(.009+.031*rim)+shine*.025+.021*rim;
   vec2 seamPt=abs(units.x)>abs(units.z)?units.zy:units.xy;
   float line=1.-smoothstep(.006,.021+fwidth(units.y),abs(abs(units.y)-.263));
   outgoingLight*=.92+.17*texture2D(threadR,(w.xz+w.y)*.72).r-.12*line;outgoingLight+=vec3(.38,.33,.27)*line*(.7+.3*cos(seamPt.x*144.))*(1.-abs(Nr.y));
  }
  if(rr==7.)outgoingLight*=.91+.24*grain;
  if(hallIndex==7.&&(rr==7.||rr==1.||rr==2.)){
   vec2 uvS=abs(Nr.y)>.5?w.xz:vec2(w.x+w.z,w.y);
   float cutS=texture2D(grainR,uvS*vec2(.5,5.41)).r;
   float wear=smoothstep(.376,.62,cutS)*(.35+.73*abs(grain));
   float border=smoothstep(.403,.495,max(abs(units.y),max(abs(units.x),abs(units.z))));
   outgoingLight=mix(outgoingLight,vec3(.612,.39,.163),min(.58,wear*(.55+border)));
   outgoingLight*=.64+.36*smoothstep(.02,.47,w.y);
  }
  if(rr==8.){
   float yaw=atan(-E.z,-E.x);
   vec2 uvCity=vec2(.643+yaw*.146,.453-.154*E.y);
   vec3 city=texture2D(citySide,uvCity).rgb*2.3;
   vec3 outside=city/(1.+city*.85);
   float edgeU=max(abs(units.x),abs(units.y));
   outgoingLight=(outside*vec3(.71,.91,1.)+vec3(.026,.061,.089))*(1.-.35*smoothstep(.39,.49,edgeU))+.12*rim+.13*min(refl,vec3(1.));
  }
  if(rr==3.)outgoingLight+=.28*rim*tint;
  if(rr==4.)outgoingLight=tint*(.64+1.03*smoothstep(-.53,.41,units.y))+.091*refl;
  if(rr==10.){
   float fold=cos(atan(units.x,units.z)*18.+.7*units.y+.36*sin(3.*atan(units.x,units.z)));
   float theta=atan(units.x,units.z),vv=units.y+.043*fold;
   float satin=.5+.5*cos(90.*theta+.82*sin(vv*42.));
   float band=1.-smoothstep(.028,.069,abs(vv+.139));
   float damask=smoothstep(.23,.82,cos(48.*theta+.62*sin(27.*vv))*sin(36.*vv));
   outgoingLight=outgoingLight*(.552+.237*fold+.47*grain+.49*units.y+.114*damask+.132*satin)+rim*.046;
   outgoingLight+=vec3(.36,.193,.047)*band*damask;
  }
  if(rr==5.)outgoingLight=tint*(.64+.36*cos(18.*units.y))+.24*refl+.46*rim;
  if(rr==11.)outgoingLight=outgoingLight*.87+vec3(.20,.14,.10)*pow(max(0.,R.y),9.)+rim*.09;
  if(hallIndex==3.&&rr!=4.){
   float shaft=latticeSun(w);
   outgoingLight*=vec3(.78,.69,.65)+shaft*vec3(.64,.52,.37);
   outgoingLight+=vec3(.20,.046,.004)*smoothstep(4.5,6.,w.y)*exp(-.38*dot(mod(w.xz+4.,8.)-4.,mod(w.xz+4.,8.)-4.));
  }
  if(hallIndex==5.&&rr!=8.)outgoingLight*=.86+.31*latticeSun(w);
  #include <opaque_fragment>`)
 }
 return m
}
export function rooms(scene){
 const bank=new Map(),mat=materials(),feet=[],seats=[],beams=[]
 let room,cam
 function begin(id,t,r,eye){
  room=indoorUniforms.hallIndex.value=id;cam=eye;feet.length=0;seats.length=0;beams.length=0;indoorUniforms.seatN.value=0
  for(const m of bank.values())m.count=0
  indoorUniforms.rugN.value=0
  if(id!==3||!t||!r.nav)return
  const sections=[]
  for(const q of t.zones){
   if(q.i>=12&&q.i<=16)continue
   for(const lane of q.paths)for(const a of lane.seg){
    const dist=segmentDist(a,eye.x,eye.z)
    if(dist<2704)sections.push({a,dist})
   }
  }
  sections.sort((a,b)=>a.dist-b.dist)
  const n=indoorUniforms.rugN.value=Math.min(88,sections.length)
  for(let i=0;i<n;i++){
   const {a:s}=sections[i]
   indoorUniforms.rugAt.value[i]=s.d;indoorUniforms.rug.value.set([s.x,s.z,s.len*s.u,s.len*s.v],4*i)
  }
 }
 function put(k,x,y,z,w,h,d,c,angle,pitch,roll,matrix){
  if(room!==3&&room!==5&&room!==7)return false
  const dist=(x-cam.x)**2+(z-cam.z)**2
  const use=(key,make)=>{
   if(!bank.has(key))art(()=>{
    const p=new Pattern()
    if(!solids.has(key)){make(p);solids.set(key,p.geo())}
    const m=new T.InstancedMesh(solids.get(key),mat,768)
    m.count=0;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);bank.set(key,m)
   })
   const m=bank.get(key)
   if(m.count>=m.instanceMatrix.count)return false
   m.setMatrixAt(m.count++,matrix);return true
  }
  function shade(r,power){
   if(dist<440)feet.push({x,z,r,power,dist})
  }
  if((room===5||room===7)&&k===0&&(w===8.1&&h===.45||d===8.06&&h===.43))
   return use('bridging'+w,p=>truss(p,w>1))
  if(room===3){
   if(k===3&&h===.17&&w===d&&y<.13){
    shade(1.39*w,.78)
    return use('stand',p=>{
     p.form(walnut,1,0,0,0,[[-.5,0],[-.5,.454],[-.34,.499],[-.08,.497],[.05,.421],[.42,.359],[.5,.35],[.5,0]],28)
     p.turned(brass,2,0,-.184,0,.5,.082,28)
    })
   }
   if(k===1&&w===.609&&h===.127&&y<.58)seats.push({dist,x,z,angle})
   if(k===3&&w===.24&&h===.11&&y<.17)shade(.272,.962)
   if(k===3&&w===.285&&h===.045)return use('china',p=>{
    p.form(0xffedcd,11,0,0,0,[[-.5,0],[-.5,.25],[-.03,.414],[.39,.498],[.48,.493],[.29,.418],[-.105,.266],[-.105,0]],24)
    p.turned(0xd3a04c,2,0,.381,0,.5,.086,24)
    p.torus(0x2d739b,2,0,.176,0,.367,.367,.013,24)
   })
   if(k===3&&w===.106&&h===.134)return use('teaCup',p=>{
    p.form(0xfff1db,11,0,0,0,[[-.5,0],[-.5,.352],[.41,.489],[.47,.479],[.469,.42],[.201,.418]],16)
    p.turned(brass,2,0,.437,0,.496,.057,16)
    p.turned(0x833c14,4,0,.183,0,.421,.043,16)
   })
   if(k===1&&w===.609&&h===.127&&y<.59)shade(.53,.73)
   if(k===0&&w===.055&&h===.48&&d===.055&&dist<246)return use('leg',p=>{
    p.form(walnut,1,0,0,0,[[-.5,0],[-.5,.43],[-.42,.446],[-.32,.443],[.19,.5],[.35,.467],[.425,.49],[.5,.49],[.5,0]],9)
    p.turned(brass,2,0,-.399,0,.464,.052,9)
    p.turned(black,7,0,-.46,0,.489,.071,10)
   })
   if(k===1&&w===.512&&h===.541)return use('seatback'+c,p=>{
    p.box(c,3,0,0,0,.997,.999,.972,.099)
    for(const q of both){
     p.box(brass,2,.437*q,0,-.485,.009,.869,.017)
     p.box(brass,2,0,.437*q,-.485,.868,.009,.017)
    }
   })
   if(k===1&&w===.609&&h===.127)return use('pad'+c,p=>pad(p,c))
   if(k===3&&h===.061&&c===0xd59a44&&w>1)return use('scallop'+w,p=>{
    p.form(0xd8a047,2,0,0,0,[[-.44,.485],[-.3,.492],[.19,.49],[.29,.485]],96,(a,j,Y,R)=>{
     const y=(.061*Y-.118)/.397,fold=cos(18*a+.7*y+.36*sin(3*a)),r=R*(w-.036)/w*(1-(.5-y)*(.063-.059*fold)+.007*sin(36*a))
     return [sin(a)*r,Y+.18*fold,cos(a)*r]
    })
   })
   if(k===3&&h===.058&&w>1&&y>.8)return use('porcelain'+c,p=>p.form(c,11,0,0,0,[[-.5,0],[-.5,.455],[-.25,.484],[.22,.5],[.47,.488],[.49,0]],44))
   if(k===3&&w===.052&&h===.78)return use('brassPost',p=>{
    p.turned(brass,2,0,0,0,.362,1)
    for(const q of both)p.turned(brass,2,0,.418*q,0,.50,.117)
   })
   if(k===1&&h===.037&&d===1.28)return use('servingTray',p=>{
    p.box(brass,2,0,0,0,1,1,1,.049)
    p.box(0x702419,1,0,.441,0,.94,.111,.945)
   })
   if(k===3&&h===.397&&w>1)return use('duvet'+c,p=>drape(p,c))
   if(k===3&&h===.55&&w===.17)return use('fringe',p=>{
    p.turned(brass,2,0,.31,0,.46,.34)
    p.form(red,3,0,0,0,[[-.5,0],[-.5,.468],[.021,.291],[.076,.427],[.209,.27],[.237,0]],16)
   })
   if(k===0&&h===2.95&&c===0xefcea1)return use('windows',screen)
   if(k===0&&h===7.3&&d===.21)return use('mahogany',p=>{
    p.box(0x633026,1,0,0,0,1,1,.967)
    for(const q of both)for(const u of [-.324,.198,.257,.398])p.box(q<0?oak:brass,2,0,u,q*.476,1,.008,.047)
   })
   if(k===6&&w===112&&h===.15)return use('ceiling',p=>p.box(0x63341d,1,0,0,0,1,1,1))
   if(k===0&&w===8.1&&h===.45||k===0&&d===8.06&&h===.43)return use('beam'+w,p=>{
    p.box(walnut,1,0,0,0,1,.97,1)
    p.box(brass,2,0,-.366,0,1,.054,1)
    for(let j=-2;j<=2;j++)p.box(0xa15d2d,2,w>1?j*.236:0,0,w>1?0:j*.236,w>1?.016:1,1,w>1?1:.016)
   })
  }
  if(room===5){
   if(k===0&&w===.123&&d===.139){shade(.44,.82);return use('boxSteel',p=>support(p,false))}
   if(k===3&&w===.025&&h===.48)return use('knots',p=>{
    for(const q of both){
     p.tube(0xfff5d4,3,.374,[[0,.5,0],[q*4.96,.254,.04],[0,0,0],[q*4.96,-.25,-.04],[0,-.5,0]],6)
     p.tube(0xffebca,3,.331,[[0,.5,0],[0,.253,q*4.96],[0,0,0],[0,-.25,q*4.96],[0,-.5,0]],6)
    }
    p.turned(0xfdf8d9,3,0,0,0,.617,.063,6)
   })
   if(k===0&&w===4.38&&h===.039)return use('deckSkin'+c,p=>{
    p.box(c,6,0,-.018,0,1,.875,.994,.05)
    for(const q of both)p.box(0x17395b,3,q*.478,.412,0,.012,.113,.98)
   })
   if(k===1&&w===.18&&h===.88||k===1&&w===.642&&h===.5||k===1&&w===2.11&&h===.13)return use('fabric'+c,p=>vinyl(p,c))
   if(k===1&&(w===.49&&d===2.39||w===.95&&h===.28||w===2.31&&d===1.32||w===1.2&&h===.29||w===1.8&&h===.281||w===.79&&h===.24||w===3.53&&h===.3||w===1.56&&h===.12||w===.646&&h===.245)){
    if(y<.48)shade(Math.max(.67,Math.min(w,d)*.73),.66)
    return use('vinyl'+c,p=>vinyl(p,c))
   }
   if(k===0&&(w===.123&&d===.139||w===.126&&d===.69)||k===3&&w===.14&&h===3.6){
    shade(.42,.8);return use('rail'+c,p=>brace(p,c))
   }
   if(k===1&&w===1.07&&h===.275){
    shade(.94,.7);return use('equipment',trolley)
   }
   if(k===1&&w===.064&&h===.711&&d===.86)return use('meshbin',web)
   if(k===3&&w===.039&&h===.577)return use('rod',p=>p.turned(steel,2,0,0,0,.5,1,9))
   if(k===1&&w===2.26&&h===1.546||k===1&&w===.87&&h===2.44)return use('locker'+c,p=>{
    p.box(c,1,0,0,0,1,1,.94,.065)
    for(const q of both){
     p.box(iron,2,q*.45,0,-.46,.034,.92,.051)
     for(let i=0;i<6;i++)p.box(black,1,0,q*.361+i*.016,-.47,.54,.008,.026)
    }
    p.box(steel,2,.335,0,-.484,.088,.13,.022)
    p.box(black,1,.335,0,-.495,.024,.091,.01)
   })
   if(k===1&&w===1.7&&d===5||k===1&&w===3.36&&d===3.22)return use('runbelt',p=>{
    p.box(black,7,0,0,0,1,.994,1,.078)
    for(const q of both){
     p.box(steel,2,q*.466,.35,0,.055,.208,.981)
     for(let i=0;i<11;i++)p.box(iron,1,q*.461,.465,i*.082-.403,.046,.062,.013)
    }
   })
   if(k===0&&h===3.9&&d===.32)return use('panes',p=>{
    p.box(0x94cadd,8,0,0,0,1,1,.768)
    for(const s of both)for(let j=-2;j<=2;j++){
     p.box(iron,2,j*.207,0,s*.408,.017,1,.145)
     p.box(steel,2,0,j*.207,s*.401,1,.016,.148)
    }
   })
   if(k===0&&w===4.52&&h===.21)return use('vault'+c,p=>{
    p.box(c,6,0,0,0,.999,.94,.99,.066)
    for(const q of both){
     p.box(iron,2,q*.478,-.298,0,.042,.29,.99)
     p.box(brass,2,q*.437,.09,0,.034,.591,.978)
     for(const s of both)p.ball(steel,2,q*.491,.116,s*.34,.009,.103,.02,7)
    }
   })
   if(k===0&&(w===4&&h===.48||w===6.1&&h===.93)){
    if(y<.57)shade(1.46,.6)
    return use('bleachers'+c,p=>{
     p.box(c,6,0,0,0,.986,.957,.964,.068)
     for(const s of both){
      p.box(steel,2,0,.438,s*.471,1,.068,.05)
      for(let j=-2;j<=2;j++){
       p.box(0x1d3552,1,j*.188,-.104,s*.473,.158,.55,.038)
       p.box(0x7d99b2,2,j*.188,.23,s*.493,.122,.061,.012)
      }
     }
    })
   }
  }

  if(room===7){
   if(k===0&&w===2.14&&h===.89&&c===0x69ada3)return use('shotBoard',p=>{
    p.box(0x153e3c,1,0,0,0,1,1,.88)
    const line=(x,y,w,h,c=0xffecd6)=>p.box(c,3,-x,y,-.46,w,h,.058,.001)
    for(const s of both){
     line(s*.486,0,.022,.999,oak);line(0,s*.47,.998,.05,oak)
     line(s*.159,-.093,.006,.58)
    }
    line(0,.24,.94,.022);line(0,.014,.94,.015)
    for(let i=0;i<12;i++)p.rod(0xe6cda2,3,.025,[-.446+.076*i,.29,-.46],[-.402+.076*i,.406,-.46])
    for(let j=0;j<3;j++){
     const x=(j-1)*.313
     for(let i=0;i<4;i++)line(x-.076+i*.05,.137,.034,.043)
     const digits=['07','12','03'][j]
     for(let i=0;i<2;i++){
      const X=x-.05+i*.1
      const mask=[119,36,93,109,46,107,123,37][+digits[i]]
      for(let l=0;l<3;l++)if(mask&(1<<(3*l)))line(X,-.07-l*.121,.07,.027)
      for(let l=0;l<2;l++)for(let u=0;u<2;u++)if(mask&(1<<(3*l+1+u)))line(X-.035+.07*u,-.13-l*.121,.013,.12)
     }
    }
   })
   if(k===3&&Math.abs(w/h-.73/.142)<.0001){shade(.62,.95);return use('wheelHub',hub)}
   if(k===0&&w===.086&&h===.18)return use('filmRail',p=>{
    p.box(steel,2,0,.379,0,1,.231,1,.079)
    p.box(0x4e565d,2,0,0,0,.57,.74,1)
    p.box(iron,2,0,-.388,0,.989,.221,1)
   })
   if(k===0&&w===.547&&h===.129)return use('railTie',sleeper)
   if(k===1&&w===4.36&&h===6.54||k===0&&w===4.2&&h===4.61)return use('backSet'+c,p=>{
    p.box(c,3,0,0,-.086,1,.992,.747)
    for(const q of both){
     p.box(oak,1,q*.463,0,.348,.043,1,.288)
     for(let j=-2;j<=2;j++)p.box(walnut,1,0,j*.219,.361,.976,.022,.259)
     for(const s of both)p.rod(oak,1,.023,[q*.441,s*.429,.419],[0,0,.419])
    }
   })
   if(k===3&&w===1.09&&h===1.37&&d===1.09){
    shade(.78,.76)
    if(dist<630)beams.push({x,z,a:angle,dist})
    return use('fresnel',fresnel)
   }
   if(k===7&&w===.91&&h===.91&&d===.09)return use('lens',lens)
   if(k===0&&w===.095&&h===2.45&&d===.13){const length=Math.sin(roll)*h*.457
    feet.push({x:x+cos(angle)*length,z:z-sin(angle)*length,r:.46,power:.96,dist})
    return use('grip'+Math.sign(roll),p=>{
     support(p,true)
     const dir=Math.sign(roll)
     for(let j=0;j<2;j++){
      const curve=Array.from({length:16},(_,i)=>[dir*(.24+.069*sin(i*2.41)),.386-.056*i,.28*cos(i*2.41)+j*.089])
      p.tube(j?0xe08a2a:black,7,.057,curve,6)
     }
    })}
   if(k===0&&w===.095&&h===.78&&d===.26)return use('wing',p=>{
    p.box(0x101625,1,0,0,0,.8,1,.98,.048)
    for(const s of both)p.box(iron,2,0,.455*s,0,1,.073,1)
   })
   if(k===0&&w===3.7&&d===3.4){
    shade(2.55,.73);return use('flat'+c,p=>flat(p,c))
   }
   if(k===1&&Math.abs(w/h-.07/.39)<.0001&&Math.abs(d/h-.79/.39)<.0001){
    shade(d*.84,.57)
    return use('siding',planks)
   }
   if(k===0&&Math.abs(w/h-.877/.143)<.0001&&Math.abs(d/h-.821/.143)<.0001)return use('base',p=>{
    for(let i=-2;i<=2;i++)p.box(i%2?oak:0x99582b,1,0,0,i*.197,.985,.953,.19)
    p.rod(iron,2,.053,[-.499,-.292,0],[.499,-.292,0])
    for(const s of both){
     p.box(iron,2,0,-.295,s*.459,1,.249,.076)
     for(let j=-4;j<=4;j++)p.ball(brass,2,j*.1,-.27,s*.49,.013,.077,.01,6)
    }
   })
   if(k===1&&w===.957&&h===.581&&d===.732){shade(.84,.97);return use('flycase',flycase)}
   if(k===1&&Math.abs(w/h-.497/.313)<.0001&&Math.abs(d/h-.282/.313)<.0001)return use('camera',p=>{
    p.box(0x273344,2,0,0,0,.993,.978,.991,.081)
    for(const q of both){
     p.box(iron,2,q*.408,0,0,.071,1,1)
     for(let j=-2;j<=2;j++)p.box(black,1,q*.494,.099*j,0,.011,.044,.59)
    }
   })
   if(k===1&&w===4.5&&d===1.21||k===0&&w===4.52&&h===.21||k===0&&w===4.53&&h===.12)
    return use('rig'+c,p=>{
     p.box(c,1,0,0,0,1,.973,.988,.03)
     for(const s of both){
      p.box(iron,2,s*.47,0,0,.06,1,1)
      for(let j=-3;j<=3;j++)p.ball(steel,2,s*.493,.021,j*.14,.006,.091,.024,6)
     }
    })
   if(k===0&&w===.047&&d===.047||k===0&&w===.18&&d===.18&&h===8)return use('cable',p=>brace(p,iron))
   if(k===6&&w===112&&d===112)return use('loft',p=>p.box(0x1a202e,1,0,0,0,1,1,1))
   if(k===0&&h===7.3&&d===.21)return use('studioPanels',p=>{
    p.box(0x393345,1,0,0,0,.998,.999,.784)
    for(const q of both){
     for(let j=-2;j<=2;j++)p.box(iron,2,j*.213,0,q*.422,.017,.98,.126)
     for(const m of both)p.box(steel,2,0,m*.37,q*.424,.978,.018,.124)
    }
   })
  }

  return false
 }
 function end(){
  beams.sort((a,b)=>a.dist-b.dist)
  indoorUniforms.beamN.value=Math.min(10,beams.length)
  for(let i=0;i<indoorUniforms.beamN.value;i++){
   const b=beams[i]
   indoorUniforms.lightsAt.value.set([b.x,b.z,-sin(b.a),-cos(b.a)],4*i)
  }
  seats.sort((a,b)=>a.dist-b.dist)
  indoorUniforms.seatN.value=Math.min(48,seats.length)
  for(let j=0;j<indoorUniforms.seatN.value;j++){
   const {x,z,angle}=seats[j]
   indoorUniforms.seatsHQ.value.set([x,z,cos(angle),sin(angle)],j*4)
  }
  feet.sort((a,b)=>a.dist-b.dist)
  const n=indoorUniforms.feetN.value=Math.min(feet.length,28)
  for(let i=0;i<n;i++){
   const a=feet[i]
   indoorUniforms.underFeet.value.set([a.x,a.z,a.r,a.power*Math.min(1,((feet[28]?.dist||440)-a.dist)/6)],4*i)
  }
  for(const m of bank.values()){m.visible=m.count>0;if(m.count)m.instanceMatrix.needsUpdate=true}
 }
 return {begin,put,end}
}
function screen(p){
 p.box(0xffba68,4,0,0,0,1,1,.943)
 for(const s of both){
  for(let j=-7;j<=7;j++)p.box(j%3?oak:walnut,1,j/15,0,.482*s,j%3?.011:.022,1,.035)
  for(let j=-4;j<=4;j++)p.box(walnut,1,0,j/9,.483*s,1,.014,.034)
  for(const u of both){
   p.box(brass,2,0,u*.473,s*.47,1,.014,.04)
   p.box(walnut,1,u*.477,0,s*.46,.027,1,.062)
  }
 }
}
function pad(p,c){
 p.box(walnut,1,0,-.32,0,.967,.324,.976,.078)
 p.box(c,3,0,.106,0,.998,.768,.992,.126)
 for(const q of both)p.box(brass,2,0,-.215,q*.49,.904,.047,.017)
}
function vinyl(p,c){
 p.box(c,6,0,0,0,.991,.972,.99,.177)
 for(const y of [-.348,.348]){
  const line=[]
  for(let j=0;j<4;j++)for(let i=0;i<=5;i++){
   const a=PI*(j*.5+i*.1)
   line.push([.326*(j===0||j===3?1:-1)+.161*cos(a),y,.326*(j<2?1:-1)+.161*sin(a)])
  }
  line.push(line[0]);p.tube(0xa0b8c7,3,.015,line,6)
 }
 for(const s of both){
  for(const y of both){
   p.box(0x172337,3,.488,.29*y,0,.015,.022,.69)
   p.box(0x172337,3,0,.29*y,s*.491,.69,.022,.01)
  }
  p.box(0xfaf1de,3,.337,-.017,s*.492,.092,.39,.011)
  p.box(0xaebccb,2,-.343,-.042,s*.494,.096,.123,.012)
 }
}
function brace(p,c){
 p.box(c,2,0,0,0,.86,1,.86,.07)
 for(const q of both){
  p.box(iron,2,0,.46*q,0,1,.078,1,.036)
  p.box(steel,2,0,.389*q,0,.829,.022,.828)
  for(const s of both)p.ball(steel,2,.36*s,q*.427,0,.094,.019,.099,7)
 }
}
function trolley(p){
 p.box(0x255185,6,0,.192,0,.999,.563,.955,.049)
 for(const s of both){
  p.box(steel,2,0,.049,.451*s,.98,.097,.069)
  for(const q of both){
   const x=.39*s,z=.367*q
   p.tube(black,1,.079,[[x-.036,-.241,z],[x+.036,-.241,z]],14)
   p.form(iron,1,x,0,z,[[-.491,.001,.014],[-.481,.025,.058],[-.408,.042,.073],[-.187,.042,.073],[-.054,.035,.055]],12)
   p.box(steel,2,x,.018,z,.127,.29,.132)
   p.ball(brass,2,x+.046*s,-.281,z,.016,.089,.031,7)
  }
 }
}
function drape(p,c){
 const circle=(a,y,r)=>{
  const u=Math.max(0,.5-y),wave=cos(18*a+.7*y+.36*sin(3*a)),q=r*(1-u*(.063-.059*wave)+.007*sin(36*a))
  return [sin(a)*q,y+u*.044*wave,cos(a)*q,.85+.145*wave]
 }
 p.form(c,10,0,0,0,[[-.454,0],[-.449,.46],[-.444,.498],[-.34,.486],[-.14,.478],[.236,.484],[.415,.477],[.489,.453],[.497,0]],96,(a,j,y,r)=>circle(a,y,r))
 for(const y of [-.357,-.286]){
  const pts=Array.from({length:97},(_,i)=>circle(tau*i/96,y,.5).slice(0,3))
  p.tube(brass,2,.008,pts,5)
 }
}
function flycase(p){
 p.box(0x202531,7,0,0,0,.976,.98,.951,.04)
 for(const s of both){
  for(const q of both){
   p.box(steel,2,0,s*.448,q*.471,1,.07,.057)
   p.box(steel,2,q*.459,0,s*.468,.071,.922,.061)
   p.box(steel,2,q*.464,s*.406,0,.066,.085,1)
   p.box(black,1,q*.261,.228,s*.468,.138,.262,.04)
   p.box(steel,2,q*.261,.228,s*.487,.116,.194,.022)
   p.box(black,1,q*.261,.22,s*.496,.064,.087,.009)
   for(const t of both)p.ball(steel,2,q*.442,t*.417,s*.466,.058,.072,.033,8)
  }
  p.box(black,1,0,-.103,s*.472,.313,.201,.031)
  p.box(steel,2,0,-.103,s*.489,.235,.046,.022)
 }
}
function planks(p){
 for(const s of both)for(let j=0;j<8;j++){
  const h=.41*sin(j*19.77),z=.286*cos(j*14.3)
  p.tube(j%2?0xe79957:0x422117,1,.007,[[s*.446,h,z],[s*.446,h+.026,z+.094],[s*.446,h+.022,z+.14]],4)
 }
 for(let j=-1;j<=1;j++)p.box([0xaa6331,0x874423,0x95542d][j+1],1,0,j*.326,0,.878,.316,.995,.034)
 for(const q of both){
  for(const s of both){
   p.box(iron,2,q*.44,0,s*.396,.115,.999,.063)
   p.box(iron,2,q*.439,s*.44,0,.106,.068,1)
   for(let j=-1;j<=1;j++)p.ball(brass,2,q*.478,j*.33,s*.396,.02,.023,.011,6)
  }
 }
}
function lens(p){
 p.form(0xffb95e,4,0,0,0,[[-.5,0],[-.31,.22],[.04,.391],[.24,.471],[.29,0]],40)
 for(let j=1;j<8;j++)p.torus(0xff8b18,2,0,-.49+.011*j*j,0,j*.058,j*.058,.009,32)
 p.torus(black,2,0,.27,0,.465,.465,.031,40)
 for(let i=0;i<p.p.length;i+=3){
  const y=p.p[i+1];p.p[i+1]=p.p[i+2];p.p[i+2]=y
 }
}
function fresnel(p){
 p.form(0x191a20,2,0,0,0,[[-.496,0],[-.495,.431],[-.42,.467],[.31,.446],[.427,.41],[.477,.339],[.48,0]],36)
 for(let i=0;i<9;i++)p.torus(i===0?brass:iron,2,0,-.41+i*.096,0,.45,.45,.021,30)
 for(const q of both){
  p.rod(iron,2,.027,[q*.432,-.35,0],[q*.472,.279,0],[q*.469,.348,.126])
  p.ball(steel,2,q*.467,.02,0,.032,.109,.108,14)
  p.ball(brass,2,q*.492,.02,0,.008,.049,.048,10)
  for(const t of both)p.rod(iron,2,.023,[q*.373,-.366,t*.284],[q*.363,.319,t*.28])
 }
 // Axis -Y points along the light's actual -Z after the host rotation.
 for(let j=0;j<4;j++){
  const a=p.p.length,dx=cos(j*PI/2),dz=sin(j*PI/2)
  p.box(0x242431,2,0,-.568,.449,.648,.146,.031,.013)
  p.rod(steel,2,.014,[-.319,-.489,.403],[.319,-.489,.403])
  for(let i=a;i<p.p.length;i+=3){
   const u=p.p[i],v=p.p[i+2]-(p.p[i+1]+.566)*.58
   p.p[i]=u*dx+v*dz;p.p[i+2]=v*dx-u*dz
  }
 }
}
function flat(p,c){
 p.box(c,1,0,0,-.022,.94,.978,.884,.022)
 p.box(walnut,1,0,.457,0,1,.042,.961)
 p.box(0xffc380,1,0,.489,0,.982,.021,.972)
 for(let j=-3;j<=3;j++)p.box(0x764331,1,j*.14,.421,-.464,.052,.056,.062)
 for(const q of both){
  for(let j=-1;j<=1;j++){
   for(const sign of both){
    const a=p.p.length
    p.box(0x8b431e,1,q*.489,j*.284,.192*sign,.022,.034,.48)
    for(let k=a;k<p.p.length;k+=3)p.p[k+1]+=(p.p[k+2]-.192*sign)*.674*sign
    p.box(0x403030,2,q*.481,j*.284+.138,.39*sign,.038,.032,.06)
   }
  }
  for(let j=-2;j<=2;j++){
   p.box(0x9d612f,1,.469*q,0,j*.209,.033,.992,.024)
   p.box(oak,1,j*.213,0,.438,.043,.94,.049)
   p.box(0x501f16,1,.464*q,j*.186,0,.076,.034,.907)
  }
  p.box(0xffdc94,1,.433*q,0,-.454,.047,.965,.043)
  p.rod(0x99582c,1,.034,[q*.426,-.433,.478],[0,.438,.478])
  for(let j=-1;j<=1;j++){
   const y=.308*j
   p.box(0x422617,1,.218*q,y,-.464,.32,.266,.038)
   p.box(0xffbb64,4,.218*q,y,-.476,.26,.218,.021)
   for(let k=-1;k<=1;k++)p.box(0xe2c195,1,.218*q+.137*k,y,-.489,.014,.214,.019)
   for(const s of both)p.box(0xffddb2,1,.218*q,y+.123*s,-.478,.336,.029,.04)
   p.box(0xdda65a,1,.218*q,y+.141,-.482,.367,.018,.031)
   p.box(steel,2,.461*q,y,.458,.068,.031,.069)
  }
 }
}
// Fabrication details stay on the parent's local transform, including moving baskets.
function truss(p,along){
 for(const s of both){
  p.box(0x26405a,1,0,s*.422,0,.999,.155,.94)
  p.box(0x8198ab,2,0,s*.365,0,.999,.029,.987)
 }
 for(let j=0;j<12;j++){
  const x=j/12-.5,y=j%2?.393:-.393
  for(const s of both) p.box(0x516577,1,x+.04167,0,s*.347,.092,.123,.19)
  for(let i=p.p.length-2*128*3;i<p.p.length;i+=3)p.p[i+1]-=(p.p[i]-x-.04167)*y*21
 }
 for(const q of both)p.box(iron,2,q*.467,0,0,.047,1,.972)
 if(!along)for(let i=0;i<p.p.length;i+=3){const x=p.p[i];p.p[i]=p.p[i+2];p.p[i+2]=-x}
}
function support(p,lamp){
 p.box(0x273646,1,0,0,0,.985,.992,.986,.057)
 p.box(steel,2,0,-.196,0,.99,.391,1)
 for(const q of both){
  p.box(iron,2,0,q*.38,0,1.23,.06,1.3,.052)
  p.box(brass,2,0,q*.356,0,1.24,.012,1.32)
  p.box(lamp?black:iron,1,0,q*.466,0,lamp?2.26:2.44,.063,lamp?2.04:2.36,.103)
  p.box(steel,2,0,q*.439,0,2.08,.018,1.96)
  for(const s of both)p.turned(steel,2,q*.801,-.42,s*.718,.143,.035,6)
  if(!lamp){
   const begin=p.p.length
   p.box(0x344e68,1,1.51*q,.336,0,1.34,.232,.821)
   for(let j=begin;j<p.p.length;j+=3)p.p[j]+=q*(p.p[j+1]-.336)*15
   p.box(0x49617a,2,q*1.75,.41,0,1.89,.053,1.19)
   p.ball(steel,2,q*.53,.241,.419,.17,.016,.151)
  }
  if(lamp){
   p.ball(iron,2,0,.429,q*.58,.77,.037,.15,12)
   p.ball(brass,2,0,.429,q*.744,.39,.019,.19,10)
   p.box(black,3,0,-.332,0,1.62,.082,1.45,.17)
  }else{
   const start=p.p.length
   p.box(0x314965,1,0,.353,q*1.21,.817,.212,1.29)
   for(let i=start;i<p.p.length;i+=3)p.p[i+2]+=q*(p.p[i+1]-.353)*14
  }
 }
}
function web(p){
 for(const s of both){
  p.box(steel,2,0,.458*s,0,1,.081,.999)
  p.box(iron,2,0,0,.467*s,1,1,.06)
  for(let i=-5;i<6;i++){
   const a=i*.16,b=Math.max(-.44,a-.45),c=Math.min(.44,a+.45)
   p.tube(0xa1c2da,3,.013,[[.083,(b-a)*s,b],[.083,(c-a)*s,c]],5)
  }
 }
}
function hub(p){
 p.form(0x482b20,1,0,0,0,[[-.331,.386],[-.36,.429],[-.29,.493],[.29,.493],[.36,.429],[.331,.386],[-.331,.386]],36)
 p.turned(iron,2,0,0,0,.107,.974,16)
 for(const s of both){
  p.torus(0x202430,2,0,s*.21,0,.473,.473,.026,32)
  p.torus(brass,2,0,s*.316,0,.413,.413,.012,36)
  p.turned(oak,1,0,s*.342,0,.137,.105,24)
  p.turned(steel,2,0,s*.437,0,.082,.049,18)
  p.turned(black,1,0,s*.468,0,.059,.044,6)
  for(let j=0;j<12;j++){
   const a=tau*j/12
   p.rod(0x995528,1,.024,[.103*sin(a),s*.264,.103*cos(a)],[.401*sin(a),s*.21,.401*cos(a)])
   p.ball(steel,2,.419*sin(a),s*.35,.419*cos(a),.012,.047,.012,6)
  }
 }
}
function sleeper(p){
 p.box(0x89522b,1,0,-.08,0,.986,.831,.954,.086)
 for(const s of both){
  p.box(0x343749,2,.308*s,.34,0,.309,.242,1)
  for(const u of both)p.turned(steel,2,s*.307+u*.108,.45,0,.039,.091,6)
 }
}
