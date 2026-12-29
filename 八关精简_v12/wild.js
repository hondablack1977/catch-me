import * as T from 'three'
import {Pattern,PI,tau,sin,cos} from './render/shop/tailor'
import {art} from 'hq-profiles'
import {maps} from 'office-finish'
const gold=0xd59029,wood=0x884a21,bark=0x75402b,iron=0x334150,both=[-1,1]
const shapes=new Map()
export const wildUniforms={immersed:{value:0},groves:{value:new Float32Array(96)},anchorW:{value:new Float32Array(64)},anchorN:{value:0},groveN:{value:0},tide:{value:0}}
function material(){
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true})
 m.shadowSide=T.FrontSide
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,wildUniforms,{barkT:{value:maps.diff},linenT:{value:maps.fibre},rockT:{value:maps.floor_diff}})
  s.vertexShader='attribute float sewing;flat varying float typ;varying vec3 localW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalW=position;typ=sewing;')
  s.fragmentShader='flat varying float typ;varying vec3 localW;uniform sampler2D barkT,linenT,rockT;/*WILD*/\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',`
   vec3 q=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   vec3 n=inverseTransformDirection(normal,viewMatrix),eye=normalize(cameraPosition-q),r=reflect(-eye,n);
   float rim=pow(1.-abs(dot(n,eye)),3.);
   vec3 base=diffuseColor.rgb;
   vec2 wST=abs(n.y)>.58?q.xz:vec2(abs(n.x)>.69?q.z:q.x,q.y);
   float grainW=texture2D(linenT,wST*1.17).r-.5;
   float lightW=dot(n,normalize(vec3(.57,.82,.39)));
   float reach=0.,focus=0.,farFade=0.;if(typ<9.){
    float shade=dappleW(q);
    diffuseColor.rgb*=mix(vec3(1.22,1.13,1.),vec3(.57,.64,.71),shade);
    diffuseColor.rgb*=.67+.39*smoothstep(.01,.62,q.y);
    if(typ==1.){
     float ringsB=texture2D(barkT,wST.yx*vec2(.71,3.8)).r;
     float knot=sin(wST.x*71.+4.*ringsB+2.*sin(wST.y*4.));
     diffuseColor.rgb*=.49+2.64*ringsB+.51*grainW+.115*knot;
    }
    if(typ==2.){metalnessFactor=.57;roughnessFactor=.29;}
    if(typ==3.)diffuseColor.rgb*=.82+.48*grainW;
    if(typ==5.)diffuseColor.rgb*=1.21+.61*lightW+.56*grainW;
   }
   if(typ>=10.){
    float reachN=1.-smoothstep(7.,26.,length(q-cameraPosition));
    float sunTop=smoothstep(-.09,.77,n.y);
    float depthF=1.-.69*smoothstep(6.,26.,-q.y);
    if(immersed>.5&&typ<=11.)focus=causticW(q.xz+vec2(.41,.26)*q.y,tide)*reachN*sunTop*depthF*contactW(q.xz);
    reach=lightwell(-eye,tide)*immersed;
    farFade=smoothstep(.15,23.,length(q-cameraPosition));
    if(typ==10.){
     vec3 axis=pow(abs(n),vec3(4.));axis/=max(.0001,axis.x+axis.y+axis.z);
     float tri=dot(vec3(texture2D(rockT,q.yz*1.45).g,texture2D(rockT,q.xz*1.63).g,texture2D(rockT,q.xy*1.28).g),axis);
     float field=soilNoise(floor((q.xz+q.y)*12.3));
     vec2 strata=vec2(wST.x,.893*wST.y+.17*cos(wST.x*1.62));
     vec2 mineral=wST*mat2(.64,.28,-.28,.64);
     float grit=texture2D(rockT,mineral*1.14).r+.63*texture2D(rockT,mineral.yx*.48).r+.165;
     float pore=texture2D(rockT,mineral*2.21).r;
     float pockets=texture2D(rockT,mineral*3.6+grit*.24).r;
     float pocketDepth=1.-smoothstep(.082,.181,pockets);
     float lip=texture2D(barkT,strata*vec2(.264,2.62)).r;
     float bump=1.73*grit+.81*lip+.4*pockets;
     vec2 grad=vec2(dFdx(bump),dFdy(bump));
     normal=normalize(normal+vec3(clamp(-grad*1.17,-.39,.39),0.));
     float lichen=smoothstep(.44,.91,grit+.29*n.y+.16*sin(q.x+q.y));
     float h=texture2D(rockT,strata*.734).r+.33*texture2D(rockT,strata.yx*2.31).r;
     float grain=texture2D(barkT,strata*vec2(.26,1.46)).r;
     float layer=sin(strata.y*10.+h*12.+11.*grain+3.*sin(strata.x*5.));
     float crack=1.-smoothstep(.03,.21,abs(sin(strata.y*4.1+h*3.4+grain*2.)));
     diffuseColor.rgb*=mix(vec3(.49,.66,.72),vec3(1.68,1.61,1.08),smoothstep(-.3,.63,n.y));
     diffuseColor.rgb*=.55+1.31*h+.06*grainW+1.66*grain+.084*layer-.239*crack;
     diffuseColor.rgb*=mix(vec3(.82,.89,1.04),vec3(1.29,1.01,.65),smoothstep(.55,.88,grit));
     diffuseColor.rgb*=clamp(.14+1.26*grit+.46*(pore-.5),.4,1.32);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.207,.252,.061)*grit,lichen*.79*smoothstep(.02,.56,n.y));
     float ledge=smoothstep(.13,.37,abs(sin(strata.y*2.58+grit*3.21)));
     diffuseColor.rgb*=(.48+.52*ledge)*(.94+.39*lip+.46*pockets-.31*pocketDepth);
     diffuseColor.rgb*=mix(vec3(.54,.78,.86),vec3(1.43,1.22,.83),smoothstep(-.39,.73,lightW));
     float bands=sin(q.y*15.7+4.41*tri+1.73*sin(q.z*1.22)+2.3*cos(q.x*1.43));
     float fissure=smoothstep(.77,.96,bands)*smoothstep(.12,.43,tri);
     diffuseColor.rgb*=clamp(.49+2.2*tri+.17*field-.52*fissure,.39,1.46);
     diffuseColor.rgb+=vec3(.167,.145,.042)*smoothstep(.45,.78,tri+.19*n.y);
     roughnessFactor=.74+.14*pocketDepth;
    }
    if(typ==11.){
     float dune=sin(6.19*q.x+sin(q.z*2.)+sin(q.x+q.z));
     diffuseColor.rgb=vec3(.257,.574,.48)*(.73+texture2D(rockT,q.xz*.47).r+.45*grainW+.084*dune);
    }
    if(typ==13.){metalnessFactor=.53;roughnessFactor=.24;}
    if(typ==15.)diffuseColor.rgb*=.97+.17*grainW+.12*n.y;
    if(typ!=13.&&typ!=14.&&typ!=16.)diffuseColor.rgb*=.91+.25*focus+.44*reach;
   }
   #include <lights_physical_fragment>`).replace('#include <opaque_fragment>',`
   if(typ==1.){
    float chop=.44+.39*sin(q.x*11.+3.*sin(q.z*9.))+.24*sin(q.x*27.+q.z*19.);
    outgoingLight+=base*(.185+.24*grainW+.21*dappleW(q)*chop);
   }
   if(typ==5.)outgoingLight+=vec3(.87,1.,.34)*base*(.1+rim*.47+max(.0,lightW)*.37);
   if(typ==2.)outgoingLight+=base*(.31+.91*pow(abs(cos(r.y*9.)),9.))+.19*rim;
   if(typ>=10.){
    outgoingLight+=vec3(.127,.65,.77)*reach*farFade*.65;
    if(typ==11.){
     float oc=contactW(q.xz);
     vec2 rippleQ=mat2(.49,.872,-.872,.49)*q.xz;
     float waveS=sin(13.4*rippleQ.y+.64*sin(4.2*rippleQ.x)+1.12*sin(1.75*rippleQ.y+.7*rippleQ.x));
     vec2 gravel=mat2(4.22,2.35,-2.35,4.22)*q.xz;
     float grainS=soilNoise(floor(gravel));
     vec2 pebble=fract(gravel)-.47+.21*vec2(cos(42.*grainS),sin(46.*grainS));
     float peb=1.-smoothstep(.194,.257,length(pebble*vec2(.87,1.31)));
     float chips=peb*step(.81,grainS)*(1.-smoothstep(.19,.76,length(fwidth(gravel))));
     float grit=soilNoise(floor(gravel*17.87));
     float poolM=sin(q.z*.83+cos(q.x*.18))+.9*cos(q.x*.67+q.z*.13);
     oc*=.86+.139*poolM;
     outgoingLight=outgoingLight*.53+mix(vec3(.018,.119,.18),vec3(.99,.746,.336),oc)*(.797+.49*grainW+.17*sin(q.x*.78+q.z*.316))+vec3(.81,.99,.64)*focus*2.41;
     outgoingLight*=.91+.15*waveS+.16*(grit-.5);
     outgoingLight=mix(outgoingLight,mix(vec3(.047,.139,.142),vec3(.68,.65,.4),smoothstep(-.1,.12,pebble.y)),chips);
     outgoingLight=mix(vec3(.028,.193,.256),outgoingLight,smoothstep(.0,.69,oc));
    }
    if(typ==10.)outgoingLight+=vec3(.258,.35,.27)*focus+.019*rim;
    if(typ==12.)outgoingLight+=base*(.32+.41*rim);
    if(typ==13.)outgoingLight+=base*(.41+.74*pow(abs(cos(r.y*3.4)),5.))+.21*rim;
    if(typ==14.)outgoingLight=base*(.59+.41*abs(n.y))+.26*rim;
    if(typ==15.)outgoingLight+=vec3(.11,.46,.63)*(.34*rim+.17*reach*max(0.,n.y));
    if(typ==17.){
     float sur=sin(q.x*7.31+sin(q.z*4.-tide*2.)+.94*tide)+.89*cos(q.z*8.13+sin(q.x*7.+tide));
     outgoingLight=vec3(.021,.287,.394)*(.87+.27*sur)+vec3(.42,.76,.75)*smoothstep(1.17,1.81,sur)+vec3(.06,.18,.17)*rim;
    }
    if(typ==16.){
     float u=sin(14.*r.x+3.*r.z+q.y*.67);
     outgoingLight=base*(.37+.29*abs(n.y)+.33*sin(q.y*1.1)+.46*rim)+vec3(.31,.55,.58)*pow(max(0.,u),16.)*.238+.18*rim+vec3(.064,.139,.126)*smoothstep(.2,1.,n.y);
    }
   }
   #include <opaque_fragment>`)
 }
 return m
}
export function wild(scene){
 const localMatrix=new T.Matrix4(),materialW=material(),pool=new Map(),trees=[],feet=[]
 let id,cam,deep
 function begin(n,t,r,eye,under,time){
  id=n;cam=eye;deep=under
  wildUniforms.tide.value=time;wildUniforms.immersed.value=+(id===6&&!!under)
  trees.length=feet.length=0
  for(const mesh of pool.values())mesh.count=0
 }
 function put(k,x,y,z,w,h,d,c,angle,pitch,roll,matrix){
  if(id!==4&&id!==6)return false
  const range=(x-cam.x)**2+(z-cam.z)**2+(y-cam.y)**2,near=range<330
  function draw(name,fn,rotation=0){

   if(!pool.has(name))art(()=>{
    if(!shapes.has(name)){
     const p=new Pattern();fn(p);shapes.set(name,p.geo())
    }
    const m=new T.InstancedMesh(shapes.get(name),materialW,640)
    m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.count=0
    pool.set(name,m);scene.add(m)
   })
   const m=pool.get(name)
   if(m.count===m.instanceMatrix.count)return false
   if(rotation){
    // Use a local rotation before non-uniform scale without mutating the caller's matrix.
    const v=matrix.elements,L=localMatrix.copy(matrix).elements
    const co=cos(rotation),si=sin(rotation)
    for(let j=0;j<3;j++){
     L[j]=co*v[j]-si*v[j+8]*w/d
     L[j+8]=co*v[j+8]+si*v[j]*d/w
    }
    m.setMatrixAt(m.count++,localMatrix)
   }else m.setMatrixAt(m.count++,matrix)
   return true
  }
  function foot(radius,power){if(near)feet.push({range,vec:[x,z,radius,power]})}
  if(id===4){
   if(k===5&&w===3.94&&h===1.35||k===5&&w===3.98&&h===.86)return draw('shade'+c,p=>sunshade(p,c))
   if(k===1&&w===2.2&&d===.7||k===1&&w===2.2&&d===.1)return draw('seat'+c,p=>seat(p,c,d===.1))
   if(k===1&&h===1.15&&d===1.13)return draw('fence',p=>fence(p,w))
   if(k===3&&w===4.64&&h===.38||k===3&&w===4.42&&h===.077)return draw('lily'+w,p=>lily(p,w===4.42))
   if(k===1&&w===1.18&&h===.88&&Math.abs(sin(roll))<.18)return draw('bridgeBase',hardware)
   if(k===3&&w===1.53&&h===.155||k===3&&w===2&&h===.15)return draw('tabletop'+c,p=>{
    p.turned(c,1,0,0,0,.475,.923,32)
    for(const q of both)p.torus(gold,2,0,q*.402,0,.477,.477,.014,32)
    for(let j=-3;j<=3;j++)p.box(wood,1,j*.115,.466,0,.006,.027,Math.sqrt(.84-(j*.23)**2))
   })
   if(k===0&&w===.159&&d===.861)return draw('deskLeg',p=>{
    p.box(wood,1,0,0,0,.863,1,.947)
    for(const q of both){
     p.box(iron,2,0,.396*q,0,.97,.113,.976)
     for(const s of both)p.ball(gold,2,.479,.396*q,.36*s,.022,.037,.024,6)
    }
   })
   if(k===1&&h===.134&&d===.189)return draw('tableSlat'+c,p=>{
    p.box(c,1,0,0,0,.993,.934,.973,.038)
    for(const q of both){
     p.box(iron,2,.397*q,0,0,.033,.981,1)
     p.ball(gold,2,.397*q,.461,0,.007,.044,.083)
    }
   })
   if(k===3&&(w===.48&&h===3.5||w===.43&&h===2.5||w===.73&&h===4)){
    const big=w>.6
    trees.push({range,vec:[x-2.74,z-1.43,big?6.4:4.71,Math.min(1,(2200-range)*.0025)]})
    if(range<1590)feet.push({range,vec:[x,z,w*3.2,.94]})
    return draw('fork'+w,p=>fork(p,big,w))
   }
   if(k===2&&w>.69&&w!==.88&&w!==.84&&d>.65&&(c>>8&255)>(c>>16)&&((c>>8)&255)>(c&255)){
    const hed=h<1.25,fine=range<385&&w>1.4
    const variant=Math.floor(Math.abs(sin(x*2.6731+z*9.816)*191))%9
    if(w===3.2||w===4.53){
     const side=w===3.2?Math.round((y-3)/.76):Math.round((y-3.4)/.74)
     return draw('broad'+w+side+c+variant+fine,p=>{
      foliage(p,c,hed,fine,variant)
      const u=w===3.2?1.1*sin(side*4)/3.2:1.55*cos(side)/4.53
      const v=w===3.2?.5*cos(side*4)/3.2:1.35*sin(side)/4.65
      for(let j=0;j<p.p.length;j+=3){
       const U=p.p[j],V=p.p[j+2],b=sin(variant*1.77),a=cos(variant*1.77)
       p.p[j]=Math.max(-.499,Math.min(.499,(U*a+V*b)*(.76+.22*sin(variant*1.8))-u*.53+.063*cos(variant)))
       p.p[j+2]=Math.max(-.499,Math.min(.499,(V*a-U*b)*(.73+.19*cos(variant*2.91))-v*.53+.082*sin(variant)))
       p.p[j+1]=Math.min(.49,Math.max(-.49,p.p[j+1]*(.68+.23*cos(variant*2.228))+(side===0?.077:side>=2?-.123:.018)+.136*sin(variant*14.9)+.15*U*cos(variant*2.78)))
      }
     })
    }
    return draw('bough'+c+hed+fine+variant,p=>{
     foliage(p,c,hed,fine,variant)
     if(hed&&w>=1.6)for(let i=0;i<17;i++){
      const a=i*2.41,r=.27+.095*sin(variant*11+i*33)
      p.ball([0xffce29,0xfd7777,0xffebbd][(variant+i)%3],5,r*cos(a),.255+.104*sin(i*4),r*sin(a),.028,.061,.042,6)
     }
    },Math.sin(x*7.16+z*1.927)*PI)
   }
   if(k===2&&w===.84&&h===.92||k===2&&w===.88&&h===.561||k===2&&w===.54&&h===.58||k===1&&h===.34&&d===1||k===1&&h===1.15&&d===1.13){
    foot(.92,.57)
    const phase=Math.abs(Math.round(x*6.43+z*3.21))%5
    return draw('bank'+c+near+phase,p=>{
     bank(p,c,near)
     for(let j=0;j<13;j++){
      const t=j*2.379+phase,v=.46*sin(t*2.63),u=.46*cos(t)
      leaf(p,j%3?0x56772e:0x839b3f,u,-.36,v,t,.094+.081*sin(j*12.3)**2,.23,.71)
      if((j+phase)%3===0)p.ball([0xfcb35d,0xff9c7e,0xffefbf][j%3],5,u,.229+.108*cos(t),v,.031,.064,.031,5)
     }
    })
   }
   if(k===2&&w===.37&&h===.367)return draw('mound',p=>foliage(p,0x618f32,true,false))
   if(k===2&&w===.17&&h===.219)return draw('bloom'+c,p=>flower(p,c))
   if(k===2&&w===.2&&d===.2&&near)return draw('flower'+c,p=>flower(p,c))
   if(k===4&&w===.855&&h===.81)return draw('handle',p=>{
    for(const q of both){
     p.tube(0x9d5728,1,.021,Array.from({length:41},(_,i)=>[.46*cos(i*PI/40),.466*sin(i*PI/40),.023*q+.006*cos(i*PI)]),7)
     p.ball(0x654023,1,.454*q,0,0,.047,.059,.061,9)
     p.ball(0xeab74b,2,.454*q,0,.049,.024,.026,.021,9)
    }
    p.tube(0x945721,1,.044,Array.from({length:13},(_,i)=>[.462*cos((i+14)*PI/40),.457*sin((i+14)*PI/40),0]),9)
   })
   if(k===1&&w===1&&h===.56&&d===.791){
    foot(.89,.96);return draw('basket',basket)
   }
   if(k===1&&h===.053&&w===1.02)return draw('braid',braid)
   if(k===0&&w===.17&&h===.036)return draw('napkin'+c,p=>p.box(c,3,0,0,0,.997,.987,.991,.09))
   if(k===1&&w===1.28&&h===.93||k===1&&w===1.18&&h===.88)return draw('bridge'+c,p=>bridge(p,c))
   if(k===1&&h===.134&&d===.189||k===0&&w===.1&&h===.099||k===0&&w===.159&&d===.861)return draw('plank'+c,p=>{
    p.box(c,1,0,0,0,.991,.97,.973,.039)
    for(const q of both)p.turned(iron,2,q*.396,.451,0,.017,.094,8)
   })
   if(k===3&&w===.24&&h===1.48||k===3&&w===.79&&h===4.62)return draw('pole',p=>{
    p.turned(wood,1,0,0,0,.496,1,14)
    for(const q of both)p.turned(iron,2,0,q*.344,0,.499,.062,14)
   })
  }
  if(id===6){
   if(k===2&&w>4&&[0x23558b,0x2e5c89,0x70abc9].includes(c))feet.push({range,vec:[x+1,z+.3,Math.max(w,d)*.87,.78]})
   if(k===2&&rocks.includes(c)){
    if(w>2&&range<924)feet.push({range,vec:[x,z,w*.78,.92]})
    const alt=Math.abs(Math.floor(x+z))%4
    const scale=Math.min(4,Math.max(.25,Math.round(w/h*4)*.25))
    return draw('reef'+alt+'@'+scale+near,p=>slab(p,alt,near,scale))
   }
   if(deep&&k===0&&w===104&&d===104||k===2&&w===4.75&&h===.87)return draw('sand'+k,p=>{
    if(k===0)p.box(0xb6c8af,11,0,0,0,1,1,1)
    else p.form(0x95c0ab,11,0,0,0,[[-.499,0],[-.23,.436],[0,.5],[.27,.401],[.441,.197],[.499,0]],20,(u,j,y,r)=>[r*sin(u),y+sin(u*5)*r*.132,r*cos(u)])
   })
   if(k===3&&coral.includes(c)&&near&&h>.22)return draw('coral'+c,p=>fan(p,c))
   if(k===2&&(w===.39&&d===.41||w===.42&&d===.52))return draw('tidal'+c,p=>tideFlora(p,c))
   if(k===2&&w===.43&&h===.28&&d===.33)return draw('anemone'+c,p=>anemone(p,c))
   if(k===3&&w===4.75&&h===.76||k===3&&w===1.2&&h===.09)return draw('tankFrame'+c,p=>metalwork(p,c))
   if(k===1&&(c===0xe66029||c===0x903a20)&&w>.54)return draw('chest'+c,p=>deepCase(p,c))
   if(k===3&&w===.46&&h===1.13)return draw('pontoon',p=>metalwork(p,0xff921e))
   if(k===3&&w===.087&&h===.91||k===3&&w===.09&&h===2.55)return draw('rail',p=>metalwork(p,0x93c4df))
   if(k===1&&w===.776&&h===.629)return draw('float',p=>deepCase(p,0x46bbce))
   if(k===0&&w===4.49&&h===.032)return draw('waterway',p=>p.box(0x348faa,17,0,0,0,.999,.984,.989))
   if(k===4&&w>1.4&&(c===0xffbf36||c===0x73ffe3||c===0xf27327))return draw('ring'+c,p=>ring(p,c,c===0xffbf36))
   if(k===1&&w===3.68&&h===.19)return draw('raft'+c,p=>{
    p.box(0x182a4c,13,0,-.093,0,.99,.718,.98)
    for(let i=-3;i<=3;i++){
     p.box(c,3,i*.14,.278,0,.137,.44,.961,.023)
     for(const sign of both)p.turned(iron,13,i*.14,.466,.389*sign,.017,.058,7)
    }
   })
   if(k===0&&w===.74&&h===.16||k===0&&w===.605&&h===.1)return draw('grate',p=>{
    p.box(0xd2f4ed,3,0,0,0,.988,.98,.977,.061)
    for(let j=-3;j<=3;j++)p.box(0x216383,13,j*.119,.466,0,.033,.039,.55)
   })
   if(k===4&&(w===1.38||w===1.6))return draw('buoy'+c,p=>ring(p,c,false))
   if(k===3&&w===.096&&h===1.05||k===3&&w===.089&&h===1.22||k===3&&w===.15&&h===2.44||k===3&&w===.087&&h===.91)return draw('steelHold',p=>{
    p.turned(0xb3d5de,13,0,0,0,.449,1,16)
    p.turned(iron,13,0,-.457,0,.89,.077)
    p.turned(0xebc06d,13,0,-.396,0,.541,.045)
   })
   if(k===1&&w===.2&&h===5.97||k===1&&w===2.12&&h===5.38)return draw('portal'+c+(w>.3),p=>{
    p.box(c,16,0,0,0,.943,.95,.934,.062)
    for(const q of both){
     p.box(iron,13,.459*q,0,0,.052,.997,.997)
     p.box(0x53e6f3,14,0,.438*q,0,.976,.013,.979)
     p.box(0x406579,13,0,.453*q,0,.992,.022,.986)
    }
   })
   if(k===0&&(w===8.1&&h===.45||d===8.06&&h===.43))return draw('ceilingRail'+w,p=>{
    const x=w>1
    p.box(0x18395a,13,0,0,0,.988,.96,.988)
    for(const s of both)p.box(0x93bbc4,13,x?0:s*.421,.392, x?s*.42:0,x?1:.152,.19,x?.152:1)
    for(let j=-3;j<=3;j++)p.box(0x477b8d,13,x?j*.135:0,0,x?0:j*.135,x?.024:1,.992,x?1:.024)
   })
   if(k===3&&w===4.4&&h===6.4||k===3&&w===1.3&&h===2.4)return draw('tank',glass)
   if(k===2&&w===.41&&h===.51&&d===1.05)return draw('fish'+c,p=>flipper(p,c))
   if(k===2&&[0x2e5c89,0x23558b,0x70abc9,0x346e9d,0xcc4a80,0x9868f7,0xd6f8f7,0xffad22].includes(c))return draw('skin'+c,p=>flipper(p,c))
   if(k===3&&w===.388&&h===1.014)return draw('cylinder',p=>{
    p.form(0xffb625,13,0,0,0,[[-.49,0],[-.483,.366],[-.417,.48],[.298,.488],[.406,.439],[.45,.23],[.49,.223],[.499,0]],24)
    for(const s of both)p.torus(iron,13,0,.22*s,0,.473,.473,.021)
    p.box(0xe1fcff,14,0,0,-.474,.291,.24,.028)
   })
   if(k===0&&h===3.9&&d===.32)return draw('marina',p=>{
    p.box(0x65b3c7,16,0,0,0,1,1,.78)
    for(const s of both)for(let i=-2;i<=2;i++){
     p.box(0x568496,13,.225*i,0,.414*s,.012,1,.148)
     p.box(0x67dede,14,0,.224*i,.427*s,1,.007,.143)
    }
   })
  }
  return false
 }
 function fill(a,n,label,count){
  a.sort((u,v)=>u.range-v.range)
  const size=wildUniforms[count].value=Math.min(n,a.length)
  for(let i=0;i<size;i++)wildUniforms[label].value.set(a[i].vec,4*i)
 }
 function end(){
  fill(trees,24,'groves','groveN');fill(feet,16,'anchorW','anchorN')
  for(const m of pool.values()){m.visible=m.count>0;if(m.count)m.instanceMatrix.needsUpdate=true}
 }
 return {begin,put,end}
}
function fork(p,big,width){
 // Exposed root buttresses fan out only at the existing trunk contact.
 const heel=width===.48?-.47:big?-.499:-.397
 for(let i=0;i<7;i++){
  const a=i*2.4,r=.84+.41*sin(i*12.71+width*14)
  const start=p.p.length
  p.tube(bark,1,.19,[[.26*sin(a),1.25,.26*cos(a),.251],[.49*sin(a),.36,.49*cos(a),.211],[r*sin(a+.22),.016,r*cos(a+.22),.079],[1.24*r*sin(a+.36),0,1.24*r*cos(a+.36),.017]],7)
  for(let j=start;j<p.p.length;j+=3)p.p[j+1]=heel+p.p[j+1]*width/(big?4:width===.48?3.5:2.5)
 }
 if(width===.48||big){
  for(const s of both){
   const t=width===.48?1.96:1.63
   p.tube(0x693719,1,.163,[[0,.104,0,.233],[s*.44,.326,.29,.187],[s*t*.74,.453,.43,.127],[t*s,.709,.79,.038]],9)
   p.tube(0x723a14,1,.113,[[s*.61,.308,.31],[s*t*.92,.413,-.3],[t*s,.521,-.71,.042]],8)
  }
 }
 p.form(bark,1,0,0,0,[[-.5,.45],[-.41,.614],[-.26,.398],[.069,.324],[.298,.269],[.473,.128],[.5,0]],24,(a,j,y,r)=>{
  const q=r*(.91+.08*cos(7*a+2*y)+.044*cos(15*a-y))
  return [q*sin(a)+.072*sin(y*7.),y,q*cos(a),.73+.34*cos(10*a+y)]
 })
 for(let i=0;i<6;i++){
  const a=i*2.4,b=a+.51,t=big?2.48:2.28,h=-.076+i*.049
  const line=(x,y,z,r)=>[x,y*6,z,r]
  const j=p.p.length
  p.tube(wood,1,.19,[line(.071,h,0,.26),line(.72*cos(a),h+.132,.72*sin(a),.252),line(t*.75*cos(b),h+.204,t*.75*sin(b),.131),line(t*cos(b),h+.328,t*sin(b),.047)],9)
  p.tube(bark,1,.111,[line(.62*cos(a),h+.145,.62*sin(a),.148),line(1.18*cos(a-.29),h+.211,1.18*sin(a-.29),.073),line(1.52*cos(a-.38),h+.271,1.52*sin(a-.38),.018)],7)
  for(let k=j;k<p.p.length;k+=3)p.p[k+1]/=6
 }
}
// Three-dimensional individual leaf blades. The keel makes the two sides catch different light.
function leaf(p,c,x,y,z,a,l,tilt,tone){
 p.color(c)
 const j=p.mat.length,dx=cos(a)*l,dz=sin(a)*l,dy=l*tilt
 for(const [u,v,h,s] of [[0,0,0,.63],[.46,.252,.04,.78],[.52,0,.17,1.33],[.46,-.26,.04,.97],[1,0,-.046,1.1]])
  p.v(x+dx*u+dz*v,y+dy*u+l*h,z+dz*u-dx*v,5,s*tone)
 p.idx.push(j,j+1,j+2,j,j+2,j+3,j+2,j+1,j+4,j+2,j+4,j+3)
}
function foliage(p,c,hed,fine,variant=0){
 const n=hed?8:15
 for(let i=0;i<n;i++){
  const a=i*2.4+variant*1.2,y=(i+.5)/n-.5,r=Math.sqrt(.25-y*y)*(.648+.079*sin(a*13.7)),u=r*cos(a),v=r*sin(a)
  const core=new T.Color(c).multiplyScalar(.49+.38*y).getHex()
  p.form(core,5,u,y*.448+.053,v,[[-.104,0],[-.041,.109],[.028,.118],[.097,0]],9,(a,k,h,r)=>[r*sin(a),h+.048*cos(5*a+i),r*cos(a),.66+.32*sin(3*a+k)])
  const N=fine?58:hed?11:24
  for(let j=0;j<N;j++){
   const l=j*2.399+.249*i,k=(j+.5)/N-.5,t=.297*Math.sqrt(.25-k*k)
   leaf(p,c,u+t*cos(l),y*.461+k*.276+.057+.071*cos(a*7.+variant),v+t*sin(l),l+sin(j), .093+.039*cos(j*24.4),-.25+.76*sin(j*4.),.76+.38*y+.28*sin(j*2.33))
  }
 }
}
function bank(p,c,near){
 for(let i=0;i<4;i++)p.ball(0x476c2c,5,0,-.069,-.35+i*.235,.39,.322,.177,7)
 for(let j=0;j<(near?128:40);j++){
  const a=j*2.4,u=.448*sin(a),v=.452*cos(a*1.682)
  leaf(p,j%3?c:0x9bbb46,u,.13+.162*cos(a*1.7),v,a,.095+.039*sin(j*1.47),1.15,.87+.24*cos(a))
  if(near)leaf(p,0x6e9a35,.487*sin(a),-.246,v,a,.083,2.+.98*cos(j),.71)
 }
}
function flower(p,c){
 for(let i=0;i<7;i++)p.ball(c,3,.302*sin(i*.898),.043,.302*cos(i*.898),.148,.176,.198,6)
 p.ball(0xffc23f,5,0,.136,0,.189,.169,.189,8)
}
function basket(p){
 blanket(p)
 for(const s of both){
  for(let j=0;j<19;j++){
   const t=(j-9)*.05
   p.box(0xbc6d2a,1,t,0,s*.476,.024,.966,.031)
   p.box(0xad5b27,1,s*.471,0,t,.023,.974,.026)
  }
  for(let j=-5;j<=5;j++){
   const y=j*.078
   const path=Array.from({length:19},(_,i)=>[(i-9)*.052,y,s*(.476+.012*cos((i+j)*PI))])
   p.tube(j%3?0xdc9044:0xbc6626,1,.018,path,5)
   p.tube(0xe7aa58,1,.016,path.map(([x,y,z])=>[z,y,x]),5)
  }
  p.box(0x44230d,1,0,.389,s*.485,.146,.207,.025)
  p.box(gold,2,0,.384,s*.513,.093,.156,.026)
  p.ball(iron,2,0,.368,s*.528,.017,.036,.009)
 }
}
function braid(p){
 for(const s of both){
  p.box(0xb4662c,1,0,0,s*.472,.98,.85,.051,.024)
  p.box(0xce843b,1,s*.473,0,0,.051,.85,.944,.024)
 }
}
function bridge(p,c){
 for(let j=-1;j<=1;j++)p.box(c,1,0,0,j*.328,.985,.962,.319,.021)
 for(const s of both){
  p.box(0xab6636,1,s*.477,0,0,.044,.914,.982)
  for(const u of both){
   p.box(0x412719,1,s*.495,.411*u,0,.011,.074,.993)
   p.box(0x533226,2,s*.493,.016,.384*u,.014,.921,.063)
   for(const v of both)p.ball(0xffcb76,2,s*.496,v*.281,.384*u,.01,.039,.016,7)
  }
  for(const z of [-.433,-.148,.148,.433])p.box(gold,2,s*.494,0,z,.011,.912,.014)
  for(const q of both){
   p.box(iron,2,s*.29,0,q*.469,.128,.901,.056)
   for(const t of both)p.ball(gold,2,s*.286,t*.29,q*.492,.022,.036,.011,7)
  }
 }
}
const rocks=[0x236f79,0x294365,0x328e86,0x3e637a,0x244766,0x298188,0x2c6785,0x426b81]
const coral=[0xfa5e56,0xff8e55,0xce59b9,0xffcd44,0x38d5b2,0xff9a47]
function slab(p,variant,near,scale){
 const a=variant*5.13
 // Bedding planes and fractured edges follow one continuous mass.
 const layers=[[-.494,0],[-.47,.252],[-.392,.363],[-.29,.427],[-.25,.47],[-.223,.446],[-.196,.474],[-.078,.462],[-.072,.413],[-.044,.466],[.084,.453],[.171,.441],[.188,.362],[.22,.425],[.279,.42],[.288,.361],[.319,.373],[.407,.277],[.45,.214],[.499,0]]
 p.form(0x81958d,10,0,0,0,layers,near?32:16,(u,i,y,r)=>{
  const q=r*(.852+.113*cos(5*u+a)+.088*sin(9*u-y*8.)+.043*cos(i*1.56+u*12.))
  return [q*sin(u)+.024*sin(17*y+a),y+.067*r*(cos(4*u+a)+sin(u*7+y*21))+.113*r*sin(u+a),q*cos(u),.78+.03*(i%5)+.17*sin(u*6.+i)+.33*y]
 })
 // Offset shelves break up the continuous cylinder, preserving its silhouette.
 for(let i=0;i<(near?19:9);i++){
  const u=i*2.399+a, h=-.316+i%7*.088+.019*sin(i*3.27+a)
  const face=.321+.026*cos(i*7.2),width=.11+.049*cos(i*16.2)
  p.form([0x658581,0x968473,0x636c6c,0x8b936f][i%4],10,face*sin(u),h,face*cos(u),[[-.059,0],[-.038,.83],[-.025,1],[.019,.99],[.034,.94],[.039,.69],[.044,0]],near?12:8,
    (t,j,y,r)=>{
     const x=width*r*sin(t),z=.127*r*cos(t)
     return [x*cos(u)+z*sin(u),y+.017*sin(t+u),z*cos(u)-x*sin(u),.42+.137*j]
    })
 }
 if(near&&scale<1.8){
  for(let j=0;j<4;j++){
   const u=a+j*2.42,H=-.261+j*.115+.037*sin(a+j*1.77)
   reefGarden(p,u,H,scale)
   fanColony(p,.429*sin(u),H+.014,.429*cos(u),u,Math.min(1.23,scale*1.86),j%2?0xd9334f:0xc9350c)
  }
 }
 if(near)for(let i=0;i<6;i++){
  const t=i*2.399+a,h=-.28+i*.086
  const x=.335*sin(t),z=.335*cos(t)
  p.form(0x696d6b,10,x,h,z,[[-.053,0],[-.029,.114],[.016,.133],[.021,.102],[.044,.092],[.059,0]],11,(u,j,y,r)=>[r*sin(u),y+.009*cos(7*u),r*cos(u)])
  const from=p.p.length
  if(i%2||scale<.35)seaFern(p,i%3?0xe78842:0xff4a1d)
  else for(let j=0;j<7;j++)p.form(j%2?0xd6954f:0xe57267,12,.059*sin(j),0,.061*cos(j),[[.0,.01],[.04,.021],[.095+.046*sin(j*8),.024],[.096+.046*sin(j*8),.012],[.052,.008]],7)
  for(let k=from;k<p.p.length;k+=3){
   const u=p.p[k],v=p.p[k+2]
   p.p[k]=x+.049*sin(t)+u*cos(t)+v*sin(t)
   p.p[k+1]=h+.025+p.p[k+1]*Math.min(.73,scale*.936)
   p.p[k+2]=z+.049*cos(t)-u*sin(t)+v*cos(t)
  }
 }
 if(near)for(let i=0;i<8;i++){
  const t=i*2.39+a,h=i%3===1?.21:-.05,r=.4
  const x=r*sin(t),z=r*cos(t)
  for(let j=0;j<4;j++)p.ball(j%2?0xba703c:0xe18666,12,x+.024*sin(j*2),h+.01*sin(j),z+.023*cos(j),.02,.015+.018*cos(4*j)**2,.024,6)
  for(let j=0;j<3;j++)p.tube(0x327848,12,.009,[[x,h,z],[x+.027*sin(t+j),h+.031,z+.011*cos(j)],[x+.035*sin(t+j*3),h+.064+.017*cos(j),z+.031*cos(t),.001]],5)
 }
}
function fan(p,c){
 p.tube(c,12,.22,[[0,-.491,0,.316],[-.06,-.286,.041,.246],[.09,.036,-.086,.185],[-.043,.25,.054,.127],[.042,.486,0,.043]],8)
 for(let i=0;i<6;i++){
  const s=i%2?1:-1,y=-.31+i*.114,x=s*(.78+.22*cos(5*i)),z=.352*cos(i*2.39)
  const path=[[0,y,0,.119],[x*.68,y+.075,z,.117],[x*.82,y+.112,z,.086],[x,y+.243,z+.137,.035]]
  p.tube(c,12,.09,path,6)
  for(let j=0;j<3;j++){
   p.tube(c,12,.06,[[x*.74,y+.107,z],[x+.24*s*(j-1),y+.171,z+.12*(j-1)],[x+.32*s*(j-1),y+.215+.067*sin(j),z+.23*(j-1),.026]],5)
  }
 }
}
function ring(p,c,clasp){
 // The source ring is in XY. Keep its Z depth and its original dynamic width.
 const depth=clasp?.087:.053
 p.form(c,clasp?13:14,0,0,0,[[-depth,.425],[-depth,.468],[-depth*.76,.49],[depth*.76,.49],[depth,.468],[depth,.425],[-depth,.425]],48)
 for(const s of both){
  p.torus(0xf6ce59,13,0,depth*s,0,.481,.481,.009,48)
  p.torus(0x904d16,13,0,depth*s,0,.427,.427,.006,48)
 }
 if(clasp)for(let i=0;i<8;i++){
  const u=tau*i/8,x=.458*sin(u),z=.458*cos(u),start=p.p.length
  p.box(0xba6921,13,0,0,0,.087,.224,.081,.018)
  p.turned(gold,13,0,0,0,.039,.254,14)
  p.turned(0x46eeec,14,0,0,0,.027,.274,14)
  for(let k=start;k<p.p.length;k+=3){
   const a=p.p[k],b=p.p[k+2]
   p.p[k]=x+a*cos(u)+b*sin(u);p.p[k+2]=z-a*sin(u)+b*cos(u)
  }
 }
 for(let i=0;i<p.p.length;i+=3){const y=p.p[i+1];p.p[i+1]=p.p[i+2];p.p[i+2]=-y}
}
function glass(p){
 p.turned(0x287f95,16,0,0,0,.462,.965,40)
 for(const s of both){
  p.turned(0x182f46,13,0,s*.469,0,.497,.061,40)
  p.torus(0x56e4dd,14,0,s*.442,0,.491,.491,.008,40)
 }
 for(let i=0;i<12;i++){
  const a=i*tau/12
  p.rod(0x759baf,13,.009,[.461*sin(a),-.45,.461*cos(a)],[.461*sin(a),.45,.461*cos(a)])
 }
}
function flipper(p,c){
 p.form(c,15,0,0,0,Array.from({length:13},(_,i)=>[-cos(PI*i/12)*.5,sin(PI*i/12)*.499]),24)
}
function sunshade(p,c){
 const line=[[-.47,.5],[-.41,.49],[-.32,.436],[-.14,.35],[.38,.079],[.456,.039],[.478,.006]]
 p.form(c,3,0,0,0,line,72,(u,j,y,r)=>{
  const t=Math.pow(Math.abs(cos(6*u)),6)
  return [sin(u)*r,y-.05*t*(1-y)*.58,cos(u)*r,1.19-.24*t]
 })
 for(let k=0;k<12;k++){
  const a=tau*k/12,b=tau*(k+1)/12
  p.tube(0xfbd8a4,3,.005,line.map(([h,r])=>[sin(a)*r,h,cos(a)*r]),5)
  p.tube(0xffd694,3,.006,Array.from({length:7},(_,i)=>{
   const u=a+(b-a)*i/6
   return [.499*sin(u),-.462-.035*sin(i*PI/6),.499*cos(u)]
  }),5)
 }
 p.turned(gold,2,0,.45,0,.022,.088)
}
function seat(p,c,isBack){
 const n=isBack?3:5
 for(let i=0;i<n;i++){
  const j=(i+.5)/n-.5
  p.box(i%2?c:0x95502d,1,0,isBack?j:0,isBack?0:j,1,isBack?.295:.946,isBack?.977:.187,.033)
  for(const s of both){
   if(isBack)p.ball(iron,2,s*.306,j,-.49,.009,.034,.025,7)
   else p.turned(iron,2,s*.306,.478,j,.014,.037,8)
  }
 }
 for(const s of both)p.box(iron,2,s*.309,isBack?0:-.424,isBack?.395:0,.039,isBack?1:.131,isBack?.191:.965)
}
function fence(p,w){
 p.box(0x34511e,5,0,-.068,0,.957,.871,.83,.194)
 for(let i=0;i<180;i++){
  const t=i*2.399
  const y=.456*sin(5.9*t),x=.49*cos(4.27*t)
  for(const s of both)leaf(p,i%3?0x47802e:0x6a9e27,x,y,.467*s,t,.073,.84,.93+.32*y)
 }
}
function hardware(p){
 for(const s of both){
  p.box(0x875025,1,0,0,s*.423,.98,.914,.102)
  for(let j=-2;j<=2;j++){
   p.box(0xdd9152,1,.194*j,0,s*.458,.184,.942,.039,.02)
   for(const q of both)p.turned(iron,2,j*.194,q*.475,.39*s,.028,.024,8)
  }
 }
 for(const s of both){
  p.box(0x392623,2,s*.412,0,0,.174,.955,.998,.024)
  for(let j=-2;j<=2;j++)for(const side of both)p.ball(gold,2,s*.411,j*.181,.49*side,.038,.039,.017,8)
 }
}
function lily(p,top){
 p.form(top?0x82c652:0x317a4c,5,0,0,0,[[-.499,0],[-.47,.384],[-.181,.472],[.44,.496],[.494,.472],[.084,.254],[.06,0]],48,(a,j,y,r)=>[r*sin(a),y+.048*cos(a*9.),r*cos(a),.86+.21*sin(a*5.)])
 if(top)for(let i=0;i<16;i++){
  const a=i*tau/16
  p.tube(0xbfe576,3,.005,[[0,.071,0],[.281*sin(a),.181,.281*cos(a)],[.478*sin(a+.039),.49,.478*cos(a+.039)]],5)
 }else for(let i=0;i<48;i++){
  const a=tau*i/48
  p.rod(0x6a9d44,1,.005,[.45*sin(a),-.37,.45*cos(a)],[.49*sin(a),.33,.49*cos(a)])
 }
}
function blanket(p){
 p.box(0x722d17,1,0,0,0,.928,.959,.939,.035)
 for(const s of both){
  for(let i=0;i<12;i++){
   const a=(i-5.5)/12,y=.437+.033*cos(i*3+s)
   p.box(i%2?0xc02e1c:0xffedbd,3,a,y,.486*s,.083,.133,.018)
   p.box(i%2?0xffedbd:0xc02e1c,3,.486*s,y,a,.015,.142,.084)
   p.tube(0xffe4b6,3,.004,[[a,y-.055,.495*s],[a+.018*sin(i),y-.11,.498*s]],5)
  }
 }
}
function seaFern(p,c){
 function grow(x,y,z,angle,len,r,n){
  const u=x+len*sin(angle),v=y+len*cos(angle)
  p.tube(c,12,r,[[x,y,z],[u,v,z+.004,r*.62]],5)
  if(n>0)for(const s of both)grow(u,v,z+.004,angle+s*.47,len*.72,r*.703,n-1)
 }
 grow(0,0,0,0,.067,.009,4)
}
function tideFlora(p,c){
 for(let j=-3;j<=3;j++){
  const a=j*.137
  const path=[[0,-.491,0,.077],[j*.057,-.31,.12*cos(j),.08],[j*.116,.081,.17*cos(j),.051],[j*.148,.296+.181*cos(a*3.),.189*cos(j),.011]]
  p.tube(c,12,.042,path,6)
  for(let n=0;n<4;n++){
   const u=j*.116*(.51+n*.18),h=-.148+n*.112
   p.rod(c,12,.026,[u,h,.14*cos(j)],[u+.134*sin(n+4*j),h+.139,.184*cos(j)])
  }
 }
}
function anemone(p,c){
 for(let i=0;i<16;i++){
  const a=i*tau/16
  p.tube(c,12,.085,[[.272*sin(a),-.434,.27*cos(a)],[.414*sin(a),.084,.41*cos(a),.081],[.391*sin(a+.13),.29+.17*sin(a*3.1),.411*cos(a+.13),.026]],6)
 }
 p.ball(0xffde74,12,0,0,0,.357,.312,.348)
}
function metalwork(p,c){
 p.turned(0x152e4b,13,0,0,0,.469,.875,24)
 for(const y of both){
  p.turned(c,13,0,.398*y,0,.494,.156,28)
  p.torus(0x4bcbd8,14,0,.347*y,0,.491,.491,.013,32)
  for(let j=0;j<12;j++)p.ball(0xbddfe1,13,.48*cos(j*PI/6),.439*y,.48*sin(j*PI/6),.019,.034,.019,6)
 }
}
function deepCase(p,c){
 p.box(c,1,0,0,0,.947,.938,.941,.092)
 for(const q of both){
  p.box(iron,13,0,.426*q,0,.973,.106,.978)
  p.box(0xfdbc58,13,0,.391*q,0,.987,.034,.981)
  for(const a of both){
   p.box(0x2a4046,13,.422*q,0,.436*a,.113,.976,.117)
   for(const r of both)p.ball(0xd89539,13,.421*q,.43*r,.485*a,.025,.031,.013,7)
  }
 }
}
function reefGarden(p,a,h,scale){
 // Work in the tangent frame of a single projecting rock shelf.
 const start=p.p.length
 const hub=.368
 p.form(0x6e8071,10,0,0,0,[[-.065,.041],[-.019,.127],[.006,.139],[.016,.126],[.023,.077],[.024,0]],14,(u,k,y,r)=>[sin(u)*r*1.2,y+sin(u*4.+a)*.007,cos(u)*r,.81+y*6])
 function branch(x,y,z,b,len,r,n){
  const X=x+len*sin(b),Y=y+len*cos(b)
  p.tube(n>1?0xeb6421:0xffa63c,12,r,[[x,y,z],[X,Y,z+.009,r*.68]],6)
  if(n>0)for(const q of both)branch(X,Y,z+.009,b+.44*q+.12*sin(X*31.),len*.691,r*.723,n-1)
 }
 for(let i=-1;i<=1;i++)branch(.03*i,.019,.086,i*.56,.062,.012,4)
 for(let i=0;i<4;i++){
  const x=-.084+.02*i,s=.059+.032*sin(i*2.)
  p.form(i%2?0xe6af56:0xd35843,12,x,.016,.064+.022*cos(i*2.),[[0,.009],[s-.01,.015],[s,.018],[s+.005,.016],[s+.004,.009],[s-.022,.006]],10)
 }
 for(let i=-3;i<=3;i++){
  p.tube(i%2?0x6dbe56:0x279a5d,12,.007,[[.076,.014,.065],[.07+.01*i,.067,.066],[.086+.019*i,.106+.013*cos(i),.045],[.093+.017*i,.137+.04*cos(i),.041,.001]],5)
 }
 for(let j=start;j<p.p.length;j+=3){
  const x=p.p[j],z=p.p[j+2]+hub
  p.p[j]=x*cos(a)+z*sin(a);p.p[j+2]=z*cos(a)-x*sin(a)
  p.p[j+1]=h+Math.min(1.1,scale)*p.p[j+1]
 }
}
function fanColony(p,x,y,z,angle,scale,shade){
 const start=p.p.length
 function fanTip(X,Y,Z,a,r,t,n){
  const dx=Math.sin(a)*r,dy=Math.cos(a)*r,k=.009*cos(a*3.+n),color=n>2?shade:n===2?0xfa8f43:0xffb458
  const v=X+dx,w=Y+dy
  p.tube(color,12,t,[[X,Y,Z,t],[v,w,Z+k,t*.672]],5)
  if(n){
   fanTip(v,w,Z+k,a*.86+.48+.09*sin(v*68.),r*.754,t*.744,n-1)
   fanTip(v,w,Z+k,a*.82-.52+.08*cos(w*73.),r*.786,t*.74,n-1)
  }
 }
 for(let i=-1;i<=1;i++)fanTip(i*.009,.008,0,i*.874,.087,.011,5)
 for(let i=0;i<9;i++){
  const t=i*.6981
  p.tube(i%2?0x76bc53:0x2e8961,12,.008,[[.03,.007,.014],[.03+.024*cos(t),.048,.033],[.04+.067*cos(t+.31),.096,.023+.06*sin(t),.007],[.062+.079*cos(t+.41),.134+.048*cos(3*t),.061*sin(t),.0004]],5)
 }
 for(let k=start;k<p.p.length;k+=3){
  const u=p.p[k]*1.32,v=p.p[k+2]
  p.p[k]=x+u*cos(angle)+v*sin(angle)
  p.p[k+1]=y+p.p[k+1]*scale
  p.p[k+2]=z-u*sin(angle)+v*cos(angle)
 }
}
