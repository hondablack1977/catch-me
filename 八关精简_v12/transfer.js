import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {plateFit} from './slope.mjs'
import {waferView,cupTarget,ceramic,glaze,reflection,railings} from './carousel'
import {section,speed} from '../八关精简源码_v12/wash-track.mjs'
import {maps} from 'office-finish'
import {foliage} from 'craft-wild'
import * as T from 'three'
import {Pattern,PI,tau,sin,cos} from './render/shop/tailor'
import {art} from 'hq-profiles'
const bronze=0xb47529,gold=0xffba39,silver=0xc1d7df,dark=0x233043,cream=0xffefd4,sides=[-1,1]
const feetAt=art(()=>({value:new Float32Array(40*2)})),footN={value:0}
const time={value:0},route={value:0}
const noise=`
float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
float noiseR(vec2 v){
 vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);
}
float cloudR(vec2 p){return .53*noiseR(p)+.27*noiseR(p*2.4)+.14*noiseR(p*5.7)+.06*noiseR(p*12.9);}
`
const districtGL=`/*DISTRICT*/`
function enamel(){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
 m.shadowSide=T.FrontSide
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{rideId:route,rideClock:time})
  s.vertexShader='attribute float sewing;flat varying float kind;varying vec3 st;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkind=sewing;st=position;')
  s.fragmentShader='flat varying float kind;varying vec3 st;uniform float rideId,rideClock;\n'+noise+s.fragmentShader.replace('#include <lights_physical_fragment>',`
   vec3 q=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   vec3 n=inverseTransformDirection(normal,viewMatrix),v=normalize(cameraPosition-q),r=reflect(-v,n);
   vec3 base=diffuseColor.rgb;
   float edge=pow(1.-min(1.,abs(dot(n,v))),3.);
   vec3 shine=mix(vec3(.064,.081,.112),vec3(.68,.84,1.),smoothstep(.01,.28,r.y));
   shine+=vec3(1.2,.84,.51)*pow(max(0.,dot(r,normalize(vec3(-.36,.59,.68)))),18.);
   float strip=pow(max(0.,cos(r.x*7.+r.y*4.)),12.);
   float evening=rideId==8.?1.:0.;
   if(kind==1.||kind==2.){
    roughnessFactor=kind==1.?.22:.28;
    metalnessFactor=kind==1.?.58:.12;
    diffuseColor.rgb*=.65+.35*smoothstep(-.5,.2,st.y);
    totalEmissiveRadiance+=(.12+.33*edge+.135*strip)*shine*(.42+.71*base);
   }else if(kind==3.){
    vec2 uv=vec2(abs(n.x)>.63?q.z:q.x,q.y);
    float floorId=floor(uv.y*.49);
    float b=rnd(floor(uv*vec2(.8,.49)));
    vec3 room=mix(vec3(.05,.1,.17),vec3(.93,.54,.21),smoothstep(.58,.86,b+evening*.21));
    diffuseColor.rgb=base*.32;
    totalEmissiveRadiance+=mix(room,shine*(.61+.19*strip),.36+.31*edge)+.12*vec3(.86,.92,1.)*smoothstep(.45,.47,abs(fract(uv.x*.82)-.5));
    roughnessFactor=.16;
   }else if(kind==22.){
    totalEmissiveRadiance+=base*.27+vec3(.94,.65,.28)*pow(.5+.5*cos(st.y*33.+st.z*9.),4.)*.61+.42*shine;
    roughnessFactor=.18;
   }else if(kind==21.){
    float hair=pow(abs(dot(normalize(vec3(st.x,.001,st.z)),r)),8.);
    diffuseColor.rgb*=.66+.4*noiseR(vec2(st.y*5.,atan(st.x,st.z)*116.+sin(st.y*7.)*2.));
    totalEmissiveRadiance+=.084*base+.41*shine*hair;
    roughnessFactor=.36;
   }else if(kind==18.){
    vec2 stone=vec2(q.x,q.y+.07*sin(q.x*2.1));
    float joint=max(1.-smoothstep(.014,.043,abs(fract(stone.y)-.5)),1.-smoothstep(.008,.029,abs(fract(stone.x*.48+floor(stone.y+.5)*.46)-.5)));
    float wet=1.-smoothstep(-8.61,-6.2,q.y+.47*noiseR(q.xz*1.55));
    float mottle=cloudR(stone*2.1);
    diffuseColor.rgb*=(.49+.68*mottle+.33*noiseR(stone*19.))*(1.-.5*joint)*mix(vec3(1.),vec3(.27,.44,.4),wet);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.074,.133,.018),smoothstep(.46,.74,mottle)*.73);
    roughnessFactor=.91-wet*.58;
   }else if(kind==19.){
    diffuseColor.rgb*=.49+cloudR(q.xz*.6)+.49*noiseR(q.xz*18.);
   }else if(kind==17.){
    vec2 uv=vec2(abs(n.x)>.6?q.z:q.x,q.y);
    float lit=smoothstep(.69,.91,rnd(floor(uv*vec2(.84,.51))));
    diffuseColor.rgb=base*.33;
    totalEmissiveRadiance+=mix(base*(.24+.62*smoothstep(-6.,10.,q.y))+.34*shine*(.21+edge),vec3(.86,.54,.23),.81*lit);
    float cloud=cloudR(r.xz*3.4+vec2(r.y*6.7,.36*r.y));
    totalEmissiveRadiance+=vec3(.173,.247,.304)*smoothstep(.31,.733,cloud)*(.41+edge+.52*smoothstep(-6.,12.,q.y));
    roughnessFactor=.22;
   }else if(kind==13.){
    float shade=step(.6,rnd(floor(q.xy*vec2(.67,.54))));
    diffuseColor.rgb=vec3(.33,.135,.049)*(.59+.41*shade);
    totalEmissiveRadiance+=vec3(1.,.46,.09)*(.31+.26*shade+.29*pow(max(0.,cos(q.x*3.4)),8.))+.18*shine;
    roughnessFactor=.16;
   }else if(kind==10.||kind==11.){
    vec2 tile=q.xz*(kind==10.?vec2(.83,1.48):vec2(.88,2.73));
    float seam=1.-smoothstep(.005,.027+fwidth(tile.y),min(abs(fract(tile.x)-.5),abs(fract(tile.y)-.5)));
    float grain=cloudR(q.xz*1.729);
    diffuseColor.rgb*=vec3(.56,.67,.84)*(.67+.27*grain-.46*seam+.16*rnd(floor(tile)));
    float glow=exp(-abs(abs(q.x)-8.2)*.5)*pow(max(0.,cos(q.z*1.04)),2.);
    totalEmissiveRadiance+=kind==10.?vec3(.57,.202,.057)*glow+mix(vec3(.14,.012,.064),vec3(.005,.06,.096),sin(q.x)*.5+.5)*(.45+.51*grain):vec3(.4,.12,.053)*pow(max(0.,dot(r,normalize(vec3(.28,.44,.76)))),4.)*grain;
    if(kind==11.){
     float heat=pow(max(0.,dot(r,normalize(vec3(-1.,.4,.14)))),11.);
     float shadeR=1.-smoothstep(.04,.085,length(vec2(fract(st.x/.174+.5)-.56,st.z+.35)));
     diffuseColor.rgb=vec3(.043,.054,.073)*(.84+.38*grain-.31*seam);
     totalEmissiveRadiance=vec3(.036,.041,.086)+vec3(.76,.32,.086)*heat*(.49+.49*grain);
     totalEmissiveRadiance*=1.-.83*shadeR;
    }
    roughnessFactor=.51;
   }else if(kind==9.){
    float angle=atan(st.x,st.z);
    float radius=length(st.xz);
    float slice=.5+.5*cos(24.*angle);
    float petal=radius+.009*cos(angle*24.);
    float rimP=1.-smoothstep(.001,.003,abs(petal-.288));
    float inlay=1.-smoothstep(.001,.003,abs(petal-.212));
    float printP=pow(max(0.,cos(24.*angle)),7.)*(1.-smoothstep(.002,.009,abs(radius-.258)));
    diffuseColor.rgb*=.63+.16*slice+.038*noiseR(q.xz*3.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.44,.11),max(rimP,max(inlay,printP)));
    totalEmissiveRadiance+=.09*shine+.13*vec3(1.,.41,.08)*rimP;
    roughnessFactor=.39;
   }else if(kind==4.){
    diffuseColor.rgb*=.78+.3*noiseR(q.xz*6.+q.y*7.);
    totalEmissiveRadiance+=base*.13*edge;
   }else if(kind==5.){
    diffuseColor.rgb*=.82+.18*sin(st.x*360.)*sin(st.z*360.);
    roughnessFactor=.91;
   }else if(kind==6.){
    totalEmissiveRadiance+=base*1.33;
   }else if(kind==7.){
    diffuseColor.rgb*=.82+.21*noiseR(q.xz*19.)-.32*(1.-smoothstep(.0,.018,abs(fract(q.z*.8)-.5)));
   }
   if(kind==20.){
    float joints=max(step(.972,fract(q.x*1.48)),step(.974,fract(q.z*1.48)));
    diffuseColor.rgb*=.78+.26*noiseR(q.xz*8.)-.341*joints;
   }
   if(kind==7.&&rideId!=8.){
    vec2 tile=vec2(abs(q.x),q.z);
    float tree=length((tile-vec2(16.4,mod(tile.y+22.,14.)*-1.+tile.y+7.))*vec2(.72,.91));
    float joints=smoothstep(.463,.498,abs(fract(tile.x*.69)-.5));
    diffuseColor.rgb*=(.44+.56*smoothstep(.24,3.7,tree))*(1.-.56*smoothstep(18.6,23.5,tile.x))*(1.-.17*joints);
   }
   if(rideId==8.){diffuseColor.rgb*=vec3(1.05,.747,.617);totalEmissiveRadiance+=vec3(.079,.032,.012)*max(0.,n.y+.13);}
   #include <lights_physical_fragment>`)
 }
 ceramic(m)
 return m
}
export function coach(root,dog,cat){
 art(()=>{
 const p=new Pattern()
 for(const s of sides){
  for(const z of [-.57,.57]){
   p.rod(silver,22,.052,[s*.33,.126,z],[s*.599,.126,z])
   for(const t of [-.089,.089])p.tube(0x3c4650,1,.014,Array.from({length:25},(_,i)=>[s*.46+t,.125+.126*sin(tau*i/24),z+.126*cos(tau*i/24)]))
   p.box(dark,1,s*.54,.227,z,.124,.134,.375,.034);p.box(silver,1,s*.458,.179,z,.188,.136,.38,.032)
   for(let j=-1;j<=1;j++)p.rod(gold,1,.021,[s*.584,.226,z+j*.123],[s*.612,.226,z+j*.123])
  }
  p.tube(gold,1,.014,[[s*.573,.31,-.843],[s*.665,.31,-.73],[s*.675,.31,.731],[s*.565,.31,.844]])
  p.box(silver,1,s*.458,.124,-.676,.198,.134,.112,.032);p.box(dark,1,s*.458,.099,-.717,.17,.104,.048);p.box(dark,1,s*.31,.157,-.705,.394,.11,.04)
  for(let j=0;j<4;j++)p.box(silver,1,s*(.177+j*.088),.154,-.728,.045,.07,.021)
  if(dog){
   const loop=(X,Y,Z,R)=>Array.from({length:37},(_,i)=>[s*X+R*sin(i*PI/18),Y+R*cos(i*PI/18),Z])
   p.tube(0xb98037,1,.015,loop(.32,.41,-.99,.112))
   p.tube(0xffce69,1,.012,loop(.32,.41,-.996,.091))
   p.ball(0xffc6a0,6,s*.32-.031,.45,-1.017,.027,.02,.012)
   p.tube(0xe6ca88,2,.013,loop(.302,.42,-.904,.237))
   for(let i=0;i<8;i++)p.ball(0xc18e39,1,s*.302+.212*sin(i*PI/4),.42+.201*cos(i*PI/4),-.915,.013)
  }
  p.ball(0x27222a,1,s*.46,.018,-.64,.116,.017,.151,12)
  p.box(dark,1,s*.462,.116,-.871,.269,.176,.153,.038)
  p.box(silver,1,s*.462,.141,-.954,.26,.096,.035)
  p.box(0x202231,5,s*.462,.063,-.94,.143,.105,.082)
  for(const a of sides){
   p.rod(bronze,1,.027,[s*.462+.081*a,.139,-.969],[s*.462+.081*a,.139,-.989])
   p.rod(silver,1,.024,[s*.462+.086*a,.114,-.936],[s*.462+.086*a,.042,-.944])
  }
  if(dog||cat)p.tube(0xe68d29,1,.012,Array.from({length:33},(_,i)=>[s*.32+.108*sin(tau*i/32),.41+.102*cos(tau*i/32),-.973]))
 }
 const mesh=new T.Mesh(p.geo(),enamel());mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
 })
}
export function porcelain(m){
 m.onBeforeCompile=s=>{s.fragmentShader=noise+s.fragmentShader.replace('#include <lights_physical_fragment>',`
 vec3 q=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 vec2 p=q.xz-vec2(0.,10.5+21.*floor(q.z/21.));
 float a=atan(p.y,p.x),l=length(p);
 float petal=sin(a*12.)*.21+l;petal=3.84+mod(petal+.53,3.46);
 float line=1.-smoothstep(.04,.086,abs(petal-6.42));
 float inlay=1.-smoothstep(.035,.084,abs(petal-6.74));
 float band=1.-smoothstep(.016,.042,abs(fract(l*.45)-.5));
 float h=pow(max(0.,dot(normalize(vViewPosition),normalize(vec3(.25,.29,.91)))),38.);
 diffuseColor.rgb*=mix(vec3(.85,.54,.59),vec3(.58,.54,.67),smoothstep(6.4,6.6,petal))*(.83+.24*cloudR(q.xz*2.)-.19*band);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.43,.067),max(inlay,line));
 totalEmissiveRadiance+=vec3(1.,.71,.47)*(.123*h+.072*band+.139*inlay);
 roughnessFactor=.389;
 #include <lights_physical_fragment>`);glaze(s)}
}
function air(scene){
 const m=new T.ShaderMaterial({depthWrite:false,uniforms:{rideId:route},vertexShader:`
 varying vec3 panelRay;varying vec3 look;void main(){look=vec3(position.xy,-1.);panelRay=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);gl_Position=vec4(position.xy,1.,1.);}`,fragmentShader:noise+`
 varying vec3 panelRay;varying vec3 look;uniform float rideId;
 void main(){
  vec3 d=normalize((vec4(look,0.)*viewMatrix).xyz);
  float eve=rideId==8.?1.:0.;
  float h=smoothstep(-.21,.48,d.y),f=cloudR(d.xz*3./max(.14,d.y+.27));
  vec3 sky=mix(vec3(.75,.86,.95),vec3(.045,.36,.77),h);
  sky=mix(sky,mix(vec3(1.,.623,.284),vec3(.34,.22,.49),h),eve);
  float sun=pow(max(0.,dot(d,normalize(vec3(.62,.108,.85)))),23.);
  gl_FragColor=vec4(mix(sky,mix(vec3(.99,.976,.94),vec3(1.,.479,.32),eve),smoothstep(.5,.695,f)*smoothstep(-.18,.1,d.y))+sun*vec3(.82,.47,.13),1.);
  if(rideId==-8.){
   vec3 v=(vec4(panelRay,0.)*viewMatrix).xyz;
   vec3 f=cameraPosition+normalize(v)*40.;
   vec2 u=vec2(atan(f.z-cameraPosition.z,f.x-cameraPosition.x)*39.47,f.y);
   float bay=fract(u.x*.25)-.5;
   float rail=abs(u.y-6.3);
   float cable=abs(u.y-5.49-.54*smoothstep(-.33,-.26,bay));
   float joint=smoothstep(.465,.49,abs(bay));
   float glow=exp(-22.*pow(abs(bay-.09),2.)-2.3*abs(u.y-5.84));
   vec3 distant=vec3(.065,.012,.078)+vec3(.058,.014,.042)*cos(bay*5.)*.55;
   distant+=vec3(.008,.028,.029)*smoothstep(.38,.49,abs(fract(bay*4.)-.5));
   distant*=1.-.53*joint;
   distant+=vec3(.46,.123,.037)*glow+vec3(.57,.458,.32)*smoothstep(.62,.97,glow);
   distant+=vec3(.19,.049,.119)*exp(-6.*rail)+vec3(.16,.21,.4)*exp(-13.*rail);
   distant+=vec3(.049,.024,.046)*exp(-16.*abs(cable-.07));
   distant+=vec3(.218,.035,.192)*exp(-8.*abs(u.y-1.22));
   gl_FragColor.rgb=mix(distant,vec3(.068,.019,.106),.23+.47*smoothstep(7.,14.,u.y));
  }
  if(rideId==-3.){
   // Finish visible through gaps in the distant banquet hall. Only shade
   // background pixels, never seal openings or write a nearer depth.
   vec3 rayN=normalize((vec4(look.xy*vec2(1.1,.619),-1.,0.)*viewMatrix).xyz);
   vec2 cell=vec2(atan(rayN.z,rayN.x)*27.,rayN.y*27.+cameraPosition.y);
   vec2 pane=abs(fract(cell/vec2(4.47,6.14))-.5);
   float glow=(1.-smoothstep(.356,.381,pane.x))*(1.-smoothstep(.22,.284,pane.y));
   vec2 grid=abs(fract(cell*vec2(2.91,2.6))-.5);
   float muntin=smoothstep(.341,.479,max(grid.x,grid.y));
   vec3 farWall=mix(vec3(.226,.067,.049),vec3(.711,.406,.156),glow*(1.-.67*muntin));
   gl_FragColor.rgb=mix(farWall,vec3(.442,.201,.09),.46);
  }
  #include <colorspace_fragment>
 }`})
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),m)
 mesh.frustumCulled=false;mesh.renderOrder=-200;mesh.visible=false;scene.add(mesh)
 return mesh
}
function river(){
 const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false})
 m.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{clockB:time,rideId:route,feetAt,footN})
 s.vertexShader='varying vec3 P;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;')
 s.fragmentShader='uniform vec2 feetAt[40];uniform int footN;varying vec3 P;uniform float clockB,rideId;\n'+noise+districtGL+s.fragmentShader.replace('#include <color_fragment>',`
  vec2 p=P.xz;
  vec3 v=normalize(cameraPosition-P);
  float t=clockB*.56;
  float w=cloudR(vec2(p.x*.72+t,p.y*2.07-t))-.49;
  float w2=noiseR(vec2(p.x*1.74-t,p.y*5.+w*3.))-.5;
  float valley=w+.26*w2;
  vec3 r=reflect(-v,normalize(vec3(w*.29,1.,valley*.5)));
  float bank=abs(p.x),side=sign(r.x);
  float distB=(side*23.-p.x)/(r.x+1e-5);
  vec2 uv=p+vec2(r.x,r.z)*distB;
  float z=round((uv.y+w*3.)*.1);
  float level=P.y+distB*r.y;
  float roof=3.+abs(sin(z*5.+side))*19.-8.;
  float tower=(1.-smoothstep(roof-.4,roof+.2,level))*(1.-smoothstep(3.84,4.,abs(uv.y-10.*z)));
  float lights=smoothstep(.57,.82,rnd(floor(vec2(uv.y,level)*vec2(.9,.52))));
  vec3 shade=mix(vec3(.29,.72,1.),mix(vec3(.056,.14,.24),vec3(.89,.64,.29),lights),tower);
  float grove=(13.*side-p.x)/(r.x+.0001);
  float g=P.y+grove*r.y;
  float leaf=(1.-smoothstep(-5.7,-2.4,g+sin((P.z+grove*r.z)*.62)*1.2+w*3.));
  shade=mix(shade,vec3(.037,.144,.084),leaf);
  float edge=smoothstep(8.,13.,bank);
  float a=1.-smoothstep(.02,.23,abs(bank-12.85+.25*w));
  float outer=smoothstep(26.,42.,bank);
  float glare=pow(max(0.,dot(r,normalize(vec3(.31,.76,.711)))),90.);
  vec3 col=mix(vec3(.005,.163,.241),shade,.18+.56*pow(1.-v.y,2.1)+.49*valley);
  col=mix(col,vec3(.079,.144,.154)+.091*vec3(.64,.74,.71)*cloudR(p*.25),outer);
  if(rideId!=8.){
   float bankZ=rideId==4.?10.95:12.41;
   float wetEdge=1.-smoothstep(.0,.19,abs(bank-bankZ+.16*w));
   float wall=1.-smoothstep(0.,2.4,abs(bank-bankZ));
   col*=1.-.33*wall;
   col+=wetEdge*vec3(.28,.36,.31)*(.51+valley);
   if(rideId==3.){
    float foot=153.13+.65*sin(p.x/2.6)+valley*.47;
    col*=.52+.48*smoothstep(.1,2.4,abs(foot-p.y));
    col+=vec3(.23,.32,.27)*(1.-smoothstep(.04,.54,abs(foot-p.y)))*(.54+valley);
   }
   vec2 ground=vec2(abs(p.x),p.y);
   vec2 street=abs(fract(ground*vec2(.067,.05))-.5);
   float lane=smoothstep(.36,.4,street.x);
   vec3 greens=mix(vec3(.054,.13,.062),vec3(.328,.423,.204),cloudR(ground*.244));
   vec3 path=mix(greens,vec3(.339,.322,.27),lane);
   path*=.69+.55*noiseR(ground*1.36);
   col=mix(col,path,smoothstep(28.,35.,bank));
   col=mix(col,vec3(.423,.552,.57),smoothstep(44.,81.,bank));
  }
  if(rideId==4.&&P.y>-4.){
   float radius=1.91;
   for(int j=0;j<40;j++){if(j>=footN)break;vec2 u=p-feetAt[j];radius=min(radius,dot(u,u));}
   radius=sqrt(radius);
   col*=.37+.63*smoothstep(.44,.99,radius);
   col+=vec3(.41,.68,.73)*pow(.5+.5*cos(radius*24.-clockB*3.3+valley*4.),6.)*(1.-smoothstep(.52,1.31,radius));
  }
  col*=1.-.42*edge;
  col+=vec3(.7,.84,1.)*(.22*a+ .55*glare+.47*smoothstep(.245,.44,valley));
  if(rideId==8.)col+=vec3(.72,.292,.146)*(.54+valley+.48*pow(max(0.,dot(r,normalize(vec3(.31,.26,.885)))),23.));
  if(rideId<8.){
   if(bank>38.)col=mix(col,district(-v,vec3(.61,.748,.81)),smoothstep(38.,51.,bank));
   vec3 reflection=mix(vec3(.086,.281,.217),vec3(.389,.274,.213),rnd(vec2(z,side)));
   col=mix(col,reflection*(.69+valley),.31*tower*smoothstep(3.,10.,bank)*(1.-smoothstep(13.,16.,bank)));
  }
  diffuseColor.rgb=col;diffuseColor.a=1.-smoothstep(64.,98.,distance(cameraPosition,P));`)
 }
 return m
}
const hub=(p,c,r=.49)=>{
 p.form(c,1,0,0,0,[[-.5,0],[-.5,.32],[-.43,r],[-.21,r],[-.15,.39],[.15,.39],[.21,r],[.43,r],[.5,.32],[.5,0]],28)
 for(const s of sides){
  p.turned(dark,1,0,s*.475,0,.24,.034)
  p.turned(silver,1,0,s*.495,0,.113,.048,8)
  for(let i=0;i<8;i++)p.turned(gold,1,.284*cos(i*PI/4),s*.492,.284*sin(i*PI/4),.026,.038,6)
 }
}
function bank(p,west,steps){
 if(steps)embankment(p,west?1:-1,false)
 const s=west?1:-1
 // Each existing office foundation meets the next one at its expansion joint.
 p.box(0x585d63,7,s*4.95,-.64,0,18.24,1.69,10,.034)
 p.box(steps?0x889970:0x707b78,steps?19:7,-s*15.89,-.47,0,23.87,1.08,10,.032)
 if(steps){
  const b=blocks(p)
  // Outer planting terrace on the skirt of the existing footing.
  for(let j=0;j<32;j++){
   const t=j%4,L=Math.floor(j/4)
   const x=-s*(15.72+t*3.25+.68*sin(j*4.17)),z=-4.36+L*1.23+.47*cos(j*17.12)
   const h=1.61+1.21*cos(7.67*j+s)+.61*t,r=1.52+.412*cos(j*8.62)
   p.form([0x387149,0x71964a,0x386c50,0x739340,0x598942][j%5],4,x,.031,z,[[0,.81],[.28,1],[.7,.87],[.91,.53],[1,0]],8,(a,l,Y,R)=>{
    const n=R*r*(.94+.14*sin(5*a+j))
    return [n*sin(a),Y*h*(1+.08*sin(a*3+j)),n*cos(a),.35+.19*l]
   })
  }
  b(0xb6ad95,7,-s*10.13,.086,0,4.32,.073,10)
  for(let j=-2;j<=2;j++){
   b(0x7c8475,7,-s*12.5,.166,j*2,.46,.21,1.98)
   b(0x537741,4,-s*13.8,.25,j*2,2.09,.38,1.96)
  }
 }
 p.box(0x858680,7,-s*6.71,.153,0,5.46,.21,10,.01)
 for(let j=0;j<4;j++)p.box(0xeee2be,7,-s*13.65,.087,3.63-j*2.51,.175,.038,1.35)
 p.box(0xbeb29c,7,s*4.95,.284,0,18.26,.17,10,.019)
 p.box(0x475363,7,s*13.95,-.52,0,.36,1.51,10,.038)
 for(let i=0;i<5;i++){
  p.box(0xe4d4aa,7,s*13.95,.346,4-i*2,.61,.23,1.99,.037)
  p.box(0x756d66,7,s*14.13,-.155,4-i*2,.086,.61,1.94,.023)
 }
 for(let l=0;l<3;l++)p.box(l===1?0x3a484f:0x9d8f79,7,0,.48+l*.19,0,8.54-l*.21,.21,8.54-l*.21)
 for(const x of [6,8,11])p.box(0x9d896d,7,s*x,.38,0,.085,.05,10)
}
function tree(p,c,seed){
 p.form(0x79442e,4,0,-.493,0,[[0,.049],[.032,.027],[.335,.017],[.56,.004]],8)
 const baseP=p.p.length;foliage(p,c,false,false,seed);for(let i=0;i<8;i++){
  let a=i*2.4+seed,r=.32*Math.sqrt(i/11),x=r*sin(a),z=r*cos(a),y=.224-.036*i+.046*sin(i*4+seed)
  p.tube(0x703f25,4,.018,[[0,-.245,0],[x*.64,y-.127,z*.64],[x,y,z,.004]],5)
  for(let j=0;j<2;j++){
   let b=j*2.4+a,col=[c,0x498542,0x87b938,0x478b39,0x679532][j]
   p.form(col,4,x+.082*sin(b),y+.063*cos(b)+.034*j,z+.081*cos(b),[[-.148,0],[-.11,.089],[-.031,.127],[.079,.094],[.119,0]],8,(u,k,H,R)=>[sin(u)*R*(.93+.12*sin(u*5.+i)),H+.026*sin(u*4.31+a),cos(u)*R,.59+k*.162])
  }
 }
 for(let i=baseP;i<p.p.length;i+=3){
  const u=p.p[i],v=p.p[i+2]
  p.p[i]*=.88+.121*cos(2.21*seed)
  p.p[i+1]=Math.min(.492,p.p[i+1]*(.83+.14*cos(seed*2.418))+.117*sin(seed*4.13)+.154*u*sin(seed+2.3)+.096*v)
 }
}
function vehicle(p,c){
 p.box(dark,1,0,-.385,0,.928,.23,.949,.042)
 p.box(c,2,0,-.05,0,.998,.756,.997,.074)
 p.box(bronze,1,0,.224,0,1,.073,1,.031)
 p.box(0x303746,5,0,.406,0,.895,.18,.929,.048)
 for(let i=-4;i<=4;i++)p.box(0x4d5361,5,i*.095,.491,0,.037,.018,.817)
 for(const s of sides){
  p.box(silver,1,s*.414,-.061,0,.092,.468,1.006,.045)
  for(const q of sides){
   p.box(dark,1,0,.017,q*.498,.69,.289,.009)
   for(let i=-4;i<=4;i++)p.box(i%2?gold:silver,1,i*.074,.018,q*.502,.021,.204,.018)
   for(let j=0;j<2;j++)p.ball(gold,1,s*.415,-.161+j*.2,q*.505,.019,.054,.012)
  }
 }
}
function cup(p,c){
 for(let j=0;j<12;j++){
  const a=j*PI/6
  for(let i=0;i<5;i++){
   const b=i*tau/5,t=a+.058*sin(b),r=.452+.009*cos(b)
   p.ball(cream,2,r*sin(t),.16+.039*cos(b),r*cos(t),.02,.031,.02,6)
  }
  p.ball(gold,1,.467*sin(a),.16,.467*cos(a),.021,.026,.021,6)
 }
 p.form(c,2,0,0,0,[[-.49,0],[-.49,.228],[-.446,.24],[-.41,.225],[-.336,.321],[-.18,.409],[.062,.475],[.34,.494],[.493,.496],[.494,.47],[.316,.466],[.016,.44],[-.257,.35],[-.36,0]],56)
 for(const [y,r,t] of [[.48,.488,.015],[.366,.494,.008],[-.423,.239,.015],[-.48,.225,.009],[-.296,.352,.011]])p.torus(gold,1,0,y,0,r,r,t,54)
 for(let i=0;i<12;i++){
  const a=(i+.5)*tau/12
  p.tube(gold,1,.007,Array.from({length:17},(_,j)=>{const b=a+(j-8)*PI/96;return [.486*sin(b),.34-.126*sin(PI*j/16),.486*cos(b)]}))
  p.ball(cream,2,.49*sin(a),.239,.49*cos(a),.016,.03,.016)
 }
}
const architecture=new Map()
const ceramics=[['cup',0x84bb47],['cup',0xe74668],['cup',0x5a3065],['plate',0xfff1d8],['pole',0xffc549],['parasol',0xfff1d8],['filigree',0],['disk',0xea637f],['disk',0x28b9b2]]
const ceramicKeys=new Set(ceramics.map(([k])=>k))
function staticForm(key,c){
 if(ceramicKeys.has(key)){
  const slot=key+':'+c
  if(!architecture.has(slot))architecture.set(slot,shape(key,c))
  return architecture.get(slot)
 }
 if(!key.startsWith('quay')&&!['bankDayW','bankDayE','footW','footE','verge','grille'].includes(key))return shape(key,c)
 if(!architecture.has(key))architecture.set(key,shape(key,c))
 return architecture.get(key)
}
function shape(key,c){
 const p=new Pattern()
 if(key==='upright'){
  p.turned(dark,1,0,0,0,.466,.994,12)
  for(const y of [-.46,-.131,.412,.477])p.turned(gold,22,0,y,0,.532,.046,12)
  p.box(cream,6,.441,.152,0,.059,.44,.072)
 }
 else if(key==='springShoe')footing(p)
 else if(key==='parkLantern')lantern(p)
 else if(key==='axial')axis(p,c)
 else if(key==='filigree')railings(p)
 else if(key.startsWith('bank'))bank(p,key.endsWith('W'),key.includes('Day'))
 else if(key.startsWith('counter'))concession(p,+key.at(-1))
 else if(key.startsWith('cutwater'))riprap(p,+key.at(-1))
 else if(key==='turf'){p.box(0x699141,19,0,0,0,1,1,1)}
 else if(key==='promontory'){p.box(0x746a55,18,0,0,0,1,1,1)}
 else if(key==='creeper')foliage(p,c,true,false,2)
 else if(key.startsWith('quay'))quay(p,+key.slice(4))
 else if(key==='grille'){
  const b=blocks(p)
  b(0x457a8d,17,0,0,0,.58,.953,.995)
  for(let j=-3;j<=3;j++)b(0x383f47,1,0,0,j*.163,.99,.984,.019)
  for(const t of sides)b(cream,0,0,t*.444,0,.95,.104,1)
 }
 else if(key.startsWith('tree'))tree(p,c,+key.at(-1))
 else if(key==='front'){
  p.box(0xa7bac8,1,0,0,0,.982,.999,.982,.02)
  p.box(c,3,0,0,0,.993,.957,.993)
  for(let i=-3;i<=3;i++)for(const s of sides){
   p.box(silver,1,i*.142,0,s*.497,.008,.961,.006)
   p.box(silver,1,s*.497,0,i*.142,.006,.961,.008)
  }
  for(let j=-3;j<=3;j++)p.box(j%2?0xcfc2a5:0x6f7888,1,0,j*.153,0,1,.017,1)
  p.box(0x485869,1,0,.497,0,.906,.01,.906)
 }else if(key==='cup')cup(p,c)
 else if(key==='plate'||key==='round'){
  p.turned(0xffd39b,2,0,.181,0,.462,.234,56)
  p.turned(0xae6a26,22,0,-.116,0,.373,.146,48)
  p.turned(0x402021,1,0,-.425,0,.322,.118,40)
  p.torus(0xfac368,22,0,.396,0,.485,.485,.013,56)
  for(let j=0;j<36;j++)p.ball(gold,1,.467*sin(j*PI/18),.34,.467*cos(j*PI/18),.015,.113,.015,6)
  p.form(0xb57132,1,0,0,0,[[-.5,0],[-.5,.294],[-.41,.322],[-.29,.36],[.145,.489],[.344,.495],[.414,.472],[.119,.38],[.057,0]],56)
  for(const r of [.265,.318,.469,.488])p.torus(r>.3?gold:bronze,1,0,r>.4?.405:.131,0,r,r,.016,56)
 }else if(key==='parasol'){
  p.form(c,2,0,0,0,[[-.5,0],[-.5,.468],[-.438,.49],[-.386,.485],[-.25,.351],[.025,.205],[.47,.055],[.499,0]],96,(a,j,y,r)=>[r*sin(a),y-r*.142*cos(a*12.),r*cos(a),.9+.13*cos(a*12.)])
  for(let j=0;j<12;j++){
   const a=PI*j/6
   const path=Array.from({length:23},(_,k)=>{
    const b=PI*k/11,t=a+.159*sin(b),r=.429+.041*cos(b)
    return [r*sin(t),-.306-.066*cos(b)-.064*cos(12*t),r*cos(t)]
   })
   p.tube(0xdb832c,1,.009,path,7)
   p.ball(gold,1,.48*sin(a),-.567,.48*cos(a),.025,.067,.025,10)
   p.ball(0xffe2a9,6,.48*sin(a),-.626,.48*cos(a),.016,.044,.016,9)
  }
  for(const rad of [.362,.462,.49])p.tube(gold,1,.007,Array.from({length:145},(_,j)=>{const a=j*tau/144;return [rad*sin(a),(rad<.4?-.266:rad<.48?-.39:-.459)-rad*.14*cos(a*12.),rad*cos(a)]}))
  for(let i=0;i<12;i++){let a=i*tau/12;p.rod(gold,1,.006,[.49*sin(a),-.46,.49*cos(a)],[.347*sin(a),-.294,.347*cos(a)],[.208*sin(a),.016,.208*cos(a)],[.059*sin(a),.46,.059*cos(a)])}
 }else if(key==='disk'||key==='bed'){
  const bed=key==='bed'
  p.form(c,bed?5:9,0,0,0,[[-.5,0],[-.5,.467],[-.417,.49],[.325,.5],[.45,.493],[.499,.485],[.499,0]],96)
  for(const r of [.314,.436,.477,.49])p.torus(r>.44?gold:cream,1,0,.494,0,r,r,.0028,96)
  for(let i=0;i<48;i++){
   const a=i*tau/48
   if(!bed)p.ball(cream,6,.46*sin(a),.493,.46*cos(a),.005,.041,.005)
   else{
    p.tube(silver,1,.0034,Array.from({length:24},(_,j)=>{let r=.426+.00243*j;return [r*sin(a)+.007*sin(j*1.9)*cos(a),.483+.047*cos(j*1.9),r*cos(a)-.007*sin(j*1.9)*sin(a)]}),5)
    p.turned(dark,1,.416*sin(a),.495,.416*cos(a),.005,.043,6)
   }
  }
 }else if(key==='cable'){
  for(let i=0;i<6;i++)p.tube(i%2?silver:dark,1,.163,Array.from({length:23},(_,j)=>[.315*cos(j*.272+i*PI/3),.315*sin(j*.272+i*PI/3),j/22-.5]),6)
 }else if(key==='yoke')hub(p,c)
 else if(key==='base')vehicle(p,c)
 else if(key==='post'){
  p.turned(c,1,0,0,0,.349,.994,16)
  for(const s of sides){
   p.turned(silver,1,0,s*.464,0,.5,.068,20)
   p.turned(gold,1,0,s*.412,0,.401,.036,20)
   for(let j=0;j<8;j++)p.turned(dark,1,.436*sin(j*PI/4),s*.43,.436*cos(j*PI/4),.038,.014,6)
  }
 }else detail(p,key,c)
 return p.geo()
}
export function ridesHQ(scene){
 const wafer=waferView(scene,()=>new RoundedBoxGeometry(1,1,1,1,.16))
 const collection=new Map(),sky=air(scene),mat=enamel(),water=river(),shift=new T.Matrix4()
 const up=new T.Vector3(0,1,0),normal=new T.Vector3(),tilt=new T.Quaternion(),lean=new T.Matrix4()
 let ride,eye,brushZ,plateIndex
 reflection(scene,collection,()=>ride===2)
 function add(key,c,M,n=128){
  const id=key+c
  let m=collection.get(id)
  if(!m)art(()=>{
   const wet=key==='river'
   m=new T.InstancedMesh(wet?new T.BoxGeometry():staticForm(key,c),wet?water:mat,n)
   if(key==='froth'||key==='wing'){m.material=art(()=>enamel());m.material.transparent=true;m.material.opacity=key==="wing"?.38:.64;m.material.depthWrite=false}
   m.frustumCulled=false;m.castShadow=!wet&&!key.startsWith('bank')&&!key.startsWith('quay')&&key!=='front';m.receiveShadow=true
   m.count=0;scene.add(m);collection.set(id,m)
  })
  if(m.count>=n)return false
  m.setMatrixAt(m.count++,M)
  return true
 }
 function begin(id,cam,clock,m,station,player){
  wafer.begin(id===2?player:null)
  footN.value=0;brushZ=null;plateIndex=0;trails=0;for(const v of trail.value)v.set(0,0,0,0);eye=cam;ride=id;time.value=clock;route.value=ride
  sky.visible=!!ride||station===3||station===8
  if(!ride&&(station===3||station===8))route.value=-station
  for(const m of collection.values())m.count=0
 }
 function put(k,x,y,z,w,h,d,c,yaw,pitch,roll,M){
  if(!ride)return false
  const range=(x-eye.x)**2+(y-eye.y)**2+(z-eye.z)**2
  if(k===0&&((w===240&&d===450)||(w===26&&d===122)))return add('river',0,M)
  if(range>12400&&!(ride===8&&w===8&&d===8))return false
  if(w===8&&d===8&&(c===0x7385ae||c===0x6aa9be)){
   if(ride===4)add(x<0?"footW":"footE",0,shift.makeTranslation(x,-3.58,z));else add((ride===8?'bank':'bankDay')+(x<0?'W':'E'),0,shift.makeTranslation(x,y-h*.5,z))
   {
    const i=z/10,variant=Math.floor(Math.abs(sin(i*38.173+Math.sign(x)*5.02))*1729)%5
    return add('quay'+(variant+(h>13?5:0)),0,M)
   }

  }
  if(k===6&&w===.05&&h===.8&&d===5)return add("grille",0,M,320)
  if(k===3&&w===.53&&h===5)add('verge',0,shift.makeTranslation(x,-7.66,z))
  if(k===3&&w===.58&&h===3.69)add('verge',0,shift.makeTranslation(x,-3.392,z))
  if(k===2&&[5,3.5,4.35,3.3,4.8,4.97].includes(w)&&h>3.4&&d>3.2){
   const seed=Math.floor(Math.abs(sin(x*37.871+z*92.13))*127)%7
   shift.copy(M).multiply(new T.Matrix4().makeRotationY(seed*2.39))
   return add('tree'+seed,c,shift)
  }
  if(range>4900&&w<5)return false
  if(ride===5&&k===3&&w===.394&&h===1.51){
   // Draw once for the entire submitted comb. The sockets stay on the
   // washway cross section, the shafts telescope with their own brushes.
   const axis=section(5,z/speed(5))
   if(z!==brushZ){
    brushZ=z
    add('headrail',0,shift.makeTranslation(axis.x,axis.y,z))
   }
   add('spindle',0,shift.makeTranslation(x,y+.737,z))
  }
  if(ride===2){
   if(wafer.draw(k,w,h,d,c,M))return true
   if(k===2&&w===.17&&h===.17)return add('medal',c,M,320)
   if(k===3&&w===1&&h===3)return add('pole',c,M)
   if(k===6&&[2.86,1.62].includes(h))return add('glasshouse',c,M)
   if(k===1&&w===.13&&h===3.84)return add('pane',c,M)

   if(k===3&&w===1.39)return add('cup',c,M)
   if(k===3&&w===1.75){
    if(y<0)return add('plate',c,M) // free-spinning display cups
    const {dx,dz,raised,lip}=plateFit(x,y,z)
    tilt.setFromUnitVectors(up,normal.set(-dx,1,-dz).normalize())
    lean.makeRotationFromQuaternion(tilt)
    shift.multiplyMatrices(lean,M).setPosition(x,y,z)
    if(!raised)return add('plate',c,shift)
    const id='plateRim'+plateIndex++
    const base=staticForm('plate',c)
    let mesh=collection.get(id)
    if(!mesh)art(()=>{
     mesh=new T.InstancedMesh(base.clone(),mat,1)
     mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
     mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
     mesh.count=0;scene.add(mesh);collection.set(id,mesh)
    })
    const source=base.attributes.position.array,pos=mesh.geometry.attributes.position,A=shift.elements
    // Inverse image of the vertical axis under the rotation and scale.
    const Y=[0,4,8].map(i=>A[i+1]/(A[i]**2+A[i+1]**2+A[i+2]**2))
    for(let j=0;j<source.length;j+=3){
     const X=source[j],Y0=source[j+1],Z=source[j+2]
     const lift=lip(A[0]*X+A[4]*Y0+A[8]*Z,A[2]*X+A[6]*Y0+A[10]*Z)
     pos.array[j]=X+lift*Y[0];pos.array[j+1]=Y0+lift*Y[1];pos.array[j+2]=Z+lift*Y[2]
    }
    pos.needsUpdate=true
    mesh.geometry.computeVertexNormals()
    mesh.setMatrixAt(0,shift);mesh.count=1
    return true
   }
   if(k===5&&w===6)return add('parasol',c,M)
   if(k===3&&w===27){add('filigree',0,shift.makeTranslation(x,y,z));return add('disk',c,M)}
  }
  if(ride===3){
   if(k===2&&w===5.21&&h===8.63)return add('cutwater'+(Math.abs(Math.round(x/2.6))%5),0,M)
   if(k===0&&w===94&&d===75)return add(h>.4?'promontory':'turf',0,M)
   if(k===2&&w===4.14&&h===1.19)return add('creeper',c,M)
   if(k===2&&(w===4.53||w===2.5&&h===2.4||w===3.2&&h===3))return add('tree'+(Math.floor(Math.abs(z*7+x))%3),c,M)
   if(k===1&&w===.911)return add('vine',c,M)
   if(k===1&&w===.26&&h===.22)return add('joint',c,M)
   if(k===2&&[3.12,1.44,1.28].includes(h)&&w>1.6)return add('tree2',c,M)

   if(k===0&&w===h&&w<=.062)return add('cable',c,M,560)
   if(k===3&&w===.38&&h===.3)return add('yoke',c,M)
   if(k===1&&w===1.31&&d===1.23)return add('base',c,M)
  }
  if(ride===4&&w===.45&&h===3.18){
   if(footN.value<40)feetAt.value.set([x,z],footN.value++*2)
   add('springShoe',0,shift.makeTranslation(x,-3.47,z))
  }
  if(ride===4&&w===.18&&h===4.71)add('parkLantern',0,shift.makeTranslation(x,-3.51,z))
  if(ride===8&&w===.088&&h===1.91)return add('upright',c,M)
  if(ride===8&&k===3&&(w===.51||w===.44||w===.4))return add('axial',c,M)
  if(ride===4&&w===12.46)return add('pane',c,M)
  if(ride===4&&k===3&&h===.93)return add('bedRim',c,M)
  if(ride===4&&k===3&&h===.13&&w>4)return add('bed',c,M)
  if(ride===8&&w===.21&&h===1.28&&d===3.4)return add("counter"+(Math.abs(Math.round((z-2)/6.2))%3),0,M)
  if(ride===8&&w===.136&&h===.64){
   
   shift.copy(M).scale(new T.Vector3(1,1.64,1)).setPosition(x,y+.672,z)
   add('wing',0,shift)
  }
  if(ride===7&&h===44.8)return add('guide',c,M)
  if(ride===6&&w===.088&&h===2.34)return add('rope',c,M)
  if(k===3&&h>w*3.6&&w>.085&&w!==.394&&!(ride===5&&w===.76))return add('post',c,M)
  return extraRide(add,ride,k,x,y,z,w,h,d,c,M,range)
 }
 function end(){
  wafer.end()
  for(const m of collection.values()){
   m.visible=!!m.count
   if(m.count)m.instanceMatrix.needsUpdate=true
  }
 }
 // Allocate the finite architecture set at load, with zero visible instances.
 for(const k of ['bankDayW','bankDayE','grille','footW','footE','verge',...Array.from({length:10},(_,i)=>'quay'+i)]){
  add(k,0,shift,k==='grille'?320:128)
  const mesh=collection.get(k+0)
  mesh.count=0;mesh.visible=false
 }
 return {begin,put,end}
}
export function soften(m){
 m.transparent=true;m.depthWrite=false
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 puffs,cloudN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npuffs=position;cloudN=normalMatrix*normal;')
  s.fragmentShader='varying vec3 puffs,cloudN;\n'+noise+s.fragmentShader.replace('#include <color_fragment>',`
    vec3 vn=normalize(cloudN);float cr=cloudR((puffs.xy+puffs.z*.33)*1.834);
    diffuseColor.a=.87*smoothstep(.14,.86,abs(vn.z)+cr*.52-.33);
    diffuseColor.rgb=mix(vec3(.47,.645,.794),vec3(1.,.957,.857),smoothstep(-.69,.55,vn.y+cr-.42));`)
 }
 return m
}
export function sill(frame){
 art(()=>{
 const p=new Pattern()
 for(let i=-6;i<=6;i++){
  p.box(i%2?0xa26230:0xb26c35,1,i*.678,.591,-.027,.676,.01,.551,.004)
  for(let j=0;j<6;j++)p.tube(j%2?0xc37f41:0x9e592b,4,.0018,[[-.337+i*.678,.597,-.24+.08*j],[i*.678,.597,-.237+.08*j+.014*cos(i+j)],[.336+i*.678,.597,-.243+.08*j]],4)
  for(const a of sides)p.turned(bronze,1,i*.678+a*.26,.598,-.213,.012,.008,6)
 }
 for(const z of [-.294,.251])p.box(gold,1,0,.592,z,8.93,.023,.025)
 for(const t of sides){
  const x=t*3.91
  for(const y of [.613,.828,.874])p.torus(y===.828?gold:cream,2,x,y,-.34,.191,.191,.013)
  p.turned(0x453129,4,x,.881,-.34,.18,.015)
 }
 const mesh=new T.Mesh(p.geo(),enamel());frame.add(mesh);mesh.receiveShadow=true
 })
}
export function blades(m,j){
 art(()=>{
 const p=new Pattern()
 for(const k of sides){
  const a=j*2.399+k*.73
  p.form(k>0?0x478931:0x7fbc31,4,0,0,0,[[-.93,.04],[-.28,.32],[.41,.58],[.74,.31],[.97,0]],8,(b,i,y,r)=>{
   const u=r*sin(b),v=.084*cos(b)+k*(y+.93)*.28+.17*Math.abs(u)
   return [u*cos(a)-v*sin(a),y-.15*u*u,v*cos(a)+u*sin(a),.49+i*.25]
  })
 }
 m.geometry=p.geo();m.geometry.deleteAttribute("sewing");m.geometry.deleteAttribute("color")
 })
}
function cityFoot(p,s){
 embankment(p,s,true)
 p.box(0x62564a,7,s*4.41,-2.52,0,22.17,4.93,10)
 p.box(0x998d76,7,s*4.41,-.039,0,22.17,.26,10)
 p.box(0xc8b691,7,s*10.76,.13,0,9.29,.14,10)
 for(let j=0;j<5;j++)p.box(0xd9d0b8,7,s*15.45,.17,j*2-4,.59,.34,1.988)
 for(const z of [-2.2,2.2])p.box(0x608939,4,s*12.9,.25,z,2.13,.12,4.12)
}
function verge(p){
 for(let i=0;i<15;i++){
  const a=i*2.4,r=.821
  p.tube(0x4d8033,4,.026,[[r*sin(a),.142,r*cos(a)],[.918*sin(a),.316,.918*cos(a)],[1.044*sin(a),.244,1.044*cos(a)]],5)
  for(let j=0;j<4;j++)p.ball([0xffba35,0xd75365,0xf5e6b2][i%3],4,(.892+.062*sin(j))*sin(a),.341+.027*j,(.89+.072*cos(j))*cos(a),.052,.051,.058,5)
 }
 p.box(0xb7aa8b,7,0,.064,0,2.37,.29,2.37,.068)
 for(const q of sides){
  p.box(cream,7,1.121*q,.25,0,.136,.19,2.38)
  p.box(cream,7,0,.25,1.121*q,2.31,.19,.136)
  for(let j=-4;j<=4;j++){
   const x=j*.209
   p.ball(0x49753a,4,x,.426,q*.94,.195,.23+.088*sin(j*4.73),.194,6)
   p.ball(j%3?0xffb5c7:0xffe07e,4,x,.652+.078*sin(j*4.73),q*.944,.097,.094,.093,7)
  }
 }
 p.turned(0x817467,7,0,0,0,1.06,.183)
 p.turned(0x67823a,4,0,.094,0,.965,.14)
 for(let j=0;j<27;j++){
  const a=j*2.4,r=.32+.43*Math.sqrt(j/27)
  p.ball(j%3?0x699331:0x9eb746,4,r*sin(a),.169,r*cos(a),.191,.208+.094*sin(j*3.6),.204,6)
 }
}
function detail(p,key,c){
 if(key==='medal'){
  p.form(gold,1,0,0,0,[[-.499,0],[-.475,.251],[-.355,.397],[-.027,.498],[.345,.385],[.394,0]],10,(a,i,y,r)=>[r*sin(a),r*cos(a),y*.57])
  for(let j=0;j<6;j++)p.ball(cream,2,.24*sin(j*PI/3),.24*cos(j*PI/3),.083,.172,.17,.17)
  p.ball(gold,1,0,0,.212,.131)
 }else if(key==='pole'){
  p.form(0xc99145,1,0,0,0,[[-.5,0],[-.499,.5],[-.303,.497],[-.29,.42],[-.25,.355],[.317,.31],[.387,.397],[.46,.491],[.5,.5],[.5,0]],36)
  for(const y of [-.378,-.349,-.243,.31,.354])p.torus(y<-.3?0x862c29:gold,1,0,y,0,y<-.3?.479:.343,y<-.3?.479:.343,.02)
  for(let i=0;i<14;i++)p.turned(cream,2,.31*sin(i*tau/14),.03,.31*cos(i*tau/14),.039,.495,10)
 }else if(key==='bedRim'){
  p.form(0x243945,1,0,0,0,[[-.5,0],[-.5,.46],[-.407,.494],[.04,.497],[.316,.483],[.41,.451],[.41,0]],96)
  for(const y of [-.417,-.126,.076])p.torus(y<-.23?silver:c,1,0,y,0,.494,.494,.005,84)
  for(let i=0;i<32;i++){
   const a=i*PI/16
   p.turned(i%4?gold:cream,1,.49*sin(a),-.17,.49*cos(a),.008,.318,8)
  }
 }else if(key.startsWith('foot'))cityFoot(p,key==='footW'?1:-1)
 else if(key==='verge')verge(p)
 else if(key==='vine'){
  p.box(0x743e1c,4,0,.33,0,1,.214,.279,.046)
  for(const x of [-.421,.421]){
   p.box(0xd49945,1,x,.334,0,.085,.257,.314)
   p.rod(0x462912,4,.023,[x,.31,-.163],[x,.06,-.157])
  }
  const from=p.p.length
  foliage(p,c,true,true,1)
  for(let i=from;i<p.p.length;i+=3)p.p[i+1]=p.p[i+1]*.98+.013
 }else if(key==='pane'){
  p.box(c,3,0,0,0,.996,.966,.69)
  for(let i=-3;i<=3;i++)p.box(0x553524,1,i*.146,0,0,.016,.99,.993)
  for(let j=-2;j<=2;j++)p.box(bronze,1,0,j*.2,0,.991,.014,.99)
 }else if(key==='joint'){
  p.box(c,1,0,0,0,.92,.97,.89,.14)
  for(const s of sides){
   p.box(dark,1,0,s*.34,0,.973,.161,.91)
   p.rod(gold,1,.079,[-.47,s*.28,0],[.47,s*.28,0])
   for(let i=-1;i<=1;i++)p.rod(silver,1,.06,[i*.31,s*.34,-.49],[i*.31,s*.34,.49])
  }
 }else later(p,key,c)
}
function later(p,key,c){
 if(key==='headrail'){
  p.box(dark,1,0,4.114,0,8.456,.369,.448,.052)
  p.box(0xce3961,3,0,4.158,0,8.516,.212,.487,.046)
  for(const side of sides){
   const x=side*4.097
   p.box(silver,1,x,2.04,0,.144,4.12,.19,.029)
   p.box(dark,1,x,.24,0,.236,.492,.313,.032)
   p.box(0x139ca8,1,x,3.953,0,.354,.764,.585,.066)
   p.rod(silver,1,.063,[x,3.26,0],[3.485*side,4.023,0])
   p.box(gold,1,0,4.047,side*.247,7.975,.025,.024)
   for(let j=-5;j<=5;j++)p.ball(0xffcc8a,6,j*.623,4.171,side*.242,.071,.041,.019)
  }
  for(let j=-5;j<=5;j++){
   const x=j*.623
   p.turned(silver,1,x,3.915,0,.175,.133,14)
   p.turned(dark,1,x,3.787,0,.104,.216,12)
   p.turned(gold,1,x,3.71,0,.111,.038,12)
  }
 }else if(key==='spindle'){
  p.turned(dark,1,0,0,0,.185,.076,20)
  p.turned(gold,1,0,.046,0,.143,.038,16)
  p.turned(silver,1,0,.253,0,.057,.416,12)
 }else if(key==='brush'){
  const cool=((c>>16)&255)<135
  const fibers=cool?[0x0d7882,0x3bced6,0x7ae4db,0x25a3b5]:[0xc84173,0xf07f9e,0xffadc6,0xf95082]
  p.turned(fibers[0],21,0,0,0,.412,.91,36)
  for(const s of sides)p.turned(silver,1,0,s*.468,0,.338,.043,28)
  for(let j=0;j<92;j++){
   const a=j*tau/92,L=.943-.059*sin(j*7.43)**2
   const R=.433+.024*cos(j*1.94)
   const strand=(u,delta=0)=>{
    const t=a+.135*sin(u*4.3+.7)+.051*sin(j*3.1+u*5.31)+delta
    const radius=R+.017*sin(u*9+j*.72)+u*.016
    return [radius*sin(t),.47-L*u,radius*cos(t),.022-.018*u**7]
   }
   p.tube(fibers[(j*53+Math.floor(j/6))%4],21,.019,Array.from({length:9},(_,l)=>strand(l/8)),5)
   if(j%2===0){
    const t=.34+.233*(j%3)+.091*cos(5.87*j)
    p.tube(fibers[j%3+1],21,.015,[0,.32,.69,1].map(u=>{
     const [x,y,z]=strand(t+.166*u,.022)
     return [x*(.968+.143*u),y,z*(.968+.143*u),.022-.018*u*u]
    }),4)
   }
   if(j%3===0)p.tube(fibers[2],21,.009,[.63,.77,.89,1].map(t=>{const [x,y,z]=strand(t,.029);return [x*1.017,y-.02,z*1.017,t===1?.002:.008]}),4)
  }
 }else if(key==='froth'){
  p.ball(c,2,0,0,0,.394,.352,.381)
  for(let i=0;i<8;i++){
   const r=.15+.055*sin(i),a=i*2.4,x=.31*sin(a),z=.317*cos(a)
   p.ball(i%2?c:0xe6ffff,2,x,.232*sin(i*4.),z,r,r,r,7)
   p.ball(0xffffff,6,x-.039,.232*sin(i*4.)+.86*r,z-.053,.036)
  }
 }else if(key==='foam'){
  for(let i=0;i<11;i++)p.ball(i%2?c:0xffffff,2,.28*sin(i*2.4),.27*cos(i*4.),-.36+i*.071,.104+.1*sin(i)**2,.145,.141,6)
 }else if(key==='gutter'){
  p.box(c,2,0,0,0,.99,.979,.99,.092)
  p.box(silver,1,0,.432,0,.997,.076,1)
  p.box(bronze,1,0,.005,-.411,1.01,.989,.138,.017)
  p.box(gold,1,0,.471,-.416,1.016,.076,.139)
  for(const s of sides)p.turned(dark,1,s*.285,.512,-.412,.047,.023,6)
 }else if(key==='rope'){
  for(let i=0;i<4;i++)p.tube(i%2?cream:0xb7874e,5,.159,Array.from({length:97},(_,j)=>[.32*cos(j*.772+i*PI/2),j/96-.499,.32*sin(j*.772+i*PI/2)]),5)
 }else if(key==='strake'){
  p.form(c,2,0,0,0,[[-.5,0],[-.49,.457],[-.456,.494],[.45,.494],[.49,.458],[.5,0]],24)
  for(let i=-2;i<=2;i++){
   p.turned(dark,5,0,i*.212,0,.496,.025)
   p.turned(gold,1,0,i*.212,0,.499,.011)
  }
 }else if(key==='ring'){
  p.tube(c,2,.073,Array.from({length:41},(_,i)=>[.429*sin(i*PI/20),.429*cos(i*PI/20),0]),11)
  p.tube(cream,5,.015,Array.from({length:65},(_,i)=>[.499*sin(i*PI/32),.499*cos(i*PI/32),.024*sin(i*PI/4)]))
  for(let i=0;i<4;i++)p.tube(cream,5,.08,Array.from({length:7},(_,j)=>[.429*sin(i*PI/2+(j-3)*.061),.429*cos(i*PI/2+(j-3)*.061),0]))
 }else if(key==='column'){
  p.box(c,1,0,0,0,.988,.999,.737,.07)
  for(const s of sides){
   p.box(0x6a2927,1,0,0,s*.377,.621,.997,.054)
   p.box(gold,1,s*.418,0,0,.152,.999,.99)
   for(let i=0;i<11;i++){
    const y=(4*i-21.2)/44.4
    p.box(bronze,1,0,y,s*.441,.98,.016,.103)
    for(const a of sides)p.rod(silver,1,.069,[a*.277,y,s*.38],[a*.277,y,s*.49])
   }
  }
 }else if(key==='guide'){
  p.turned(silver,1,0,0,0,.438,.999,20)
  for(let i=-5;i<=5;i++)p.turned(dark,1,0,i*.089,0,.5,.006)
 }else if(key==='caliper'){
  p.box(c,1,0,0,0,.962,.943,.949,.119)
  for(const s of sides){
   p.rod(0x522d2c,1,.195,[0,s*.259,-.489],[0,s*.259,-.531])
   p.rod(gold,1,.133,[0,s*.259,-.531],[0,s*.259,-.562])
   p.rod(silver,1,.086,[0,s*.259,-.562],[0,s*.259,-.595])
  }
  p.box(dark,1,0,0,-.436,.974,.907,.134,.067)
  for(const q of sides){
   p.box(silver,1,q*.399,0,-.445,.086,.81,.128)
   for(const a of sides){
    p.box(gold,1,0,q*.377,a*.426,.991,.142,.143)
    p.rod(dark,1,.052,[a*.294,q*.377,-.491],[a*.294,q*.377,-.51])
   }
  }
  for(let j=-3;j<=3;j++)p.box(j%2?bronze:silver,1,0,j*.074,-.506,.569,.032,.063)
 }else if(key==='link'){
  p.box(dark,1,0,0,0,.988,.552,.961,.054)
  for(const a of sides){
   p.box(0x51433d,1,0,.483,a*.219,.932,.06,.216)
   p.box(gold,1,a*.388,.49,0,.054,.068,.987)
   for(const b of sides)p.turned(0x2f2d32,1,a*.388,.504,b*.289,.032,.068,6)
  }
  for(let j=-3;j<=3;j++)p.box(0x282536,1,j*.092,.497,0,.051,.099,.176)
  for(const s of sides){
   p.box(dark,1,0,s*.368,0,.986,.171,.95)
   p.box(silver,1,0,s*.46,0,.962,.052,.802)
   p.box(0x394052,1,0,.449,s*.308,.813,.129,.107)
   for(let j=-2;j<=2;j++)p.turned(gold,1,j*.174,.48,s*.306,.034,.054,7)
   p.box(gold,1,s*.41,0,0,.064,.972,.971)
   for(let i=-3;i<=3;i++)p.rod(0x31454e,1,.032,[i*.126,0,s*.392],[i*.126,0,s*.491])
  }
 }else if(key==='land'){
  p.box(c,5,0,0,0,.997,.983,.99,.054)
  for(const s of sides){
   p.box(cream,5,s*.461,.462,0,.015,.088,.929)
   p.box(silver,1,s*.467,-.144,0,.054,.642,1)
   for(let j=-3;j<=3;j++)p.turned(gold,1,s*.461,.491,j*.133,.008,.033,6)
  }
 }else if(key==='glass'){
  p.box(c,2,0,-.032,0,.969,.918,.949,.128)
  for(const s of sides){
   p.box(0x243643,22,0,.273,s*.455,1,.429,.061)
   p.box(0xf8d181,22,0,.412,s*.462,1,.043,.07)
  }
  for(let i=-3;i<=3;i++)p.box(gold,1,0,.18,i*.131,.998,.248,.012)
  for(const y of [-.301,.37,.469])p.box(y===.37?dark:gold,1,0,y,0,.996,.05,.967)
 }else if(key==='ticket'){
  p.box(c,5,0,0,0,.988,.984,.997,.023)
  for(const s of sides){
   p.box(cream,5,s*.456,.49,0,.012,.03,.96)
   for(let i=-5;i<=5;i++)p.turned(dark,5,s*.478,.496,i*.085,.011,.013,8)
  }
 }else if(key==='awning'){
  for(let j=-3;j<=3;j++)p.box(j===-3||j===3?gold:c,5,j*.142,.17-.048*j*j,0,.145,.552,1,.05)
 }else if(key==='metalRoof'){
  for(let i=-2;i<=2;i++){
   const x=i*.174
   p.box(0x152535,1,x,.46,-.369,.119,.32,.128)
   p.box(0x364955,1,x,.77,-.369,.115,.42,.121)
   for(let j=-4;j<=4;j++)p.box(0x8b9499,1,x+j*.011,.996,-.369,.005,.039,.113)
   for(let k=0;k<2;k++)p.box(k?gold:dark,1,x,.577,-.433,.119,.086,.004)
  }
  for(const q of sides){
   p.box(0xb98557,22,0,.473,q*.499,.999,.23,.003)
   p.box(0x302737,11,q*.497,.488,0,.004,.28,.993)
  }
  p.box(0x24344c,11,0,0,0,.998,.983,.997)
  for(const y of [-.483,-.16,.165,.483])p.box(0x35414d,1,0,.49,y,.997,.114,.007)
  for(let j=-10;j<=10;j++)p.box(0x52606f,1,j*.0469,.492,-.451,.04,.12,.056)
  for(let i=-30;i<=30;i++)p.box(0x506372,1,i*.0165,.49,0,.0021,.138,.993)
 }else if(key==='glasshouse'){
  p.box(0xd28335,13,0,0,0,.982,.95,.817)
  for(const s of sides){
   p.box(0x784823,1,s*.464,0,0,.051,.999,.999)
   p.box(0x583622,1,0,.34*s,0,.99,.031,.996)
   p.box(0xffc677,6,0,s*.392,0,.975,.012,.886)
   p.box(bronze,1,s*.17,0,0,.02,.941,.964)
  }
 }else if(key==='wing'){
  p.box(0x649897,3,0,0,0,.213,.946,.947)
  for(let i=-1;i<=1;i++)p.box(gold,1,0,0,i*.448,.34,.99,.031)
  for(const s of sides)p.box(silver,1,0,s*.48,0,.33,.038,.956)
 }else stationParts(p,key,c)
}
function extraRide(add,id,k,x,y,z,w,h,d,c,M,range){
 const fit=key=>add(key,c,M,320)
 if(id===5||id===6){
  if(w===.23&&h===.49)return fit('gutter')
  if(id===5){
   if(w===9.15&&h===1.29)return fit('motor')
   if(w===12.2&&h===6.06)return fit('pane')
   if(k===3&&[1.14,.394,.76].includes(w))return fit('brush')
   if(k===2&&[.5,.64,.73,.49,.31].includes(w))return fit('froth')
   if(w===1.57&&d===2.05)return fit('base')
   if(k===2&&w===.38)return fit('yoke')
  }else{
   if(k===3&&w===.45&&h===2.43)return fit('strake')
   if(w===.088&&h===2.34)return fit('rope')
   if(k===4&&[.69,1.56,2.41].includes(w))return fit('ring')
   if(k===2&&[0xe4ffff,0xdfffff,0x6de7eb].includes(c)&&w<.8)return fit('foam')
   if(w===1.31&&h===.66){
     if(trails<3)trail.value[trails++].set(x,z,M.elements[8]/d,M.elements[10]/d)
     return fit('raft')
   }
  }
 }
 if(id===7){
  if(w===5.3&&h===.39)return fit('roofVan')
  if(w===4.83&&h===2.7)return fit('trailer')
  if(w===.18&&h===.18)return fit('strut')
  if(w===2.08&&h===2.01)return fit('signboard')
  if(w===.39&&h===.39)return fit('dot')
  if(w===11&&h===4.1)return fit('roof7')
  if(w===49&&d===45||w===12&&d===11.6||w===12&&d===.535)return fit('floor7')
  if(w===.59&&h===.84)return fit('lamp')
  if(w===.3&&h===4.29)return fit('braceLeg')
  if(k===0&&h===44.4)return fit('column')
  if(k===3&&h===44.8)return fit('guide')
  if(w===.53&&h===1.24)return fit('caliper')
  if(h===.28&&d===1.02)return fit('link')
  if(w===1.68&&h===.356)return fit('base')
  if(k===3&&w===.38)return fit('yoke')
  if(w===4.38)return fit('land')
 }
 if(id===8){
  if(k===7&&w===.37||k===3&&w===.21&&h===.072)return fit('wheelCap')
  if(k===3&&[2.45,4.13,3.44,.51,.4,.44].includes(w))return fit('hub8')
  if(w===1.65&&d===1.7||w===1.23&&d===1.38)return fit('base')
  if(w===.136&&h===.64)return fit('glass')
  if(w===.454)return fit('awning')
  if(w===4.06)return fit('ticket')
  if(w===70&&d===42)return fit('metalRoof')
  if(w===2.64&&h===3||w===1.67&&h===2.5)return fit('glasshouse')

 }
 return false
}
// Only the live material of the existing translucent channel. Leave channel positions unchanged.
export function washCoat(m){
 const first=m.onBeforeCompile
 m.customProgramCacheKey=()=>'flume-coat-v8'
 m.onBeforeCompile=(s,r)=>{
  first(s,r)
  s.uniforms.washT=time
  s.fragmentShader=noise+'uniform float washT;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',`
  vec2 uWash=wp.xz*vec2(2.8,1.79)+vec2(.41*washT,-4.6*washT);
  float wetR=cloudR(uWash);
  float fibreR=noiseR(uWash*vec2(3.,.77));
  float sheen=pow(max(0.,1.-abs(dot(R,vec3(1.,0.,0.)))),6.);
  float bubbles=smoothstep(.59,.78,wetR+.13*fibreR);
  diffuseColor.rgb*=vec3(.58,.8,.95)*(.61+.37*wetR+.196*fibreR);
  totalEmissiveRadiance+=vec3(.36,.95,.94)*(.135*bubbles+.096*sheen*wetR);
  float tW=wp.z/7.9;
  float riverW=6.*sin(tW*.5983986)*smoothstep(.65,3.35,tW)*(1.-smoothstep(15.9,19.1,tW));
  float sideW=abs(wp.x-riverW);
  float wakeW=1.-smoothstep(.09,.69,abs(sideW-3.85+.35*fibreR));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.937,1.),wakeW*smoothstep(.27,.64,wetR+.25*fibreR));
  roughnessFactor=.47;
  #include <lights_physical_fragment>`)
 }
}
export function spoke(){
 return art(()=>{
  const p=new Pattern()
  p.box(0xe6f3ff,1,0,0,0,.977,.949,.991,.079)
  for(const s of sides){
   p.box(0x404c52,1,0,s*.472,0,.574,.058,.963)
   p.box(0xfff7ed,1,s*.465,0,0,.068,.783,.987)
   for(const a of sides){
    p.box(0xffcf76,1,0,0,a*.458,.999,.999,.077)
    p.rod(0xffefd0,1,.031,[-.502,s*.313,a*.459],[.502,s*.313,a*.459])
   }
  }
  return p.geo()
 })
}
export function trackDetails(parent,spans,rail){
 art(()=>{
 const p=new Pattern()
 for(const s of sides){
  for(let lane=-1;lane<=1;lane++){
   for(const z of [132.93,133.33,133.73]){
    const x=rail(1.56,lane).x+s*.46
    p.box(dark,1,x,24.858,z,.454,.021,.207)
    for(const side of sides){
     p.box(silver,22,x+side*.129,24.895,z,.119,.061,.137)
     p.turned(gold,22,x+side*.15,24.93,z,.027,.031,6)
    }
   }
  }
 }
 for(let j=1;j<spans.length;j++){
  const n=Math.ceil((spans[j]-spans[j-1])*24)
  for(let i=0;i<n;i++){
   const t=spans[j-1]+(spans[j]-spans[j-1])*i/n,q=rail(t,0,true)
   for(const sign of sides){
    const dx=sign*2.99
    p.rod(0x604429,1,.039,[q.x+dx,q.y-.174*cos(q.angle),q.z-.174*sin(q.angle)],[q.x+dx,q.y-.139*cos(q.angle),q.z-.139*sin(q.angle)])
   }
  }
 }
 const mesh=new T.Mesh(p.geo(),enamel());mesh.receiveShadow=true;parent.add(mesh)
 })
}
export const trail={value:Array.from({length:3},()=>new T.Vector4(0,0,0,0))}
let trails=0
function stationParts(p,key,c){
 if(['trailer','roofVan','wheelCap','braceLeg','strut'].includes(key))return machinery(p,key,c)
 if(key==='motor'){
  for(const s of sides){
   const x=s*(4.31/9.15)
   p.box(0x213753,1,x,-.538,0,.052,.389,.753)
   p.box(silver,1,x,-.607,0,.057,.104,.884)
   p.box(gold,1,x,-.728,0,.066,.116,.903)
   p.box(dark,1,x,-.842,0,.033,.188,.574)
   for(let j=-1;j<=1;j++)p.rod(cream,1,.011,[x+j*.017,-.551,-.381],[x+j*.017,-.551,-.48])
   p.tube(0xe5b252,1,.024,[[x,-.676,-.35],[.42*s,-.387,-.37],[.37*s,-.372,-.44]],6)
  }
  p.box(c,2,0,0,0,.98,.93,.913,.076)
  for(const y of [-.401,.377])p.box(dark,1,0,y,0,.997,.086,.994)
  for(let i=-5;i<=5;i++){
   let x=i*.081
   p.box(i%2?0x9b3755:0xc24667,1,x,.011,-.461,.077,.569,.032,.014)
   for(const y of [-.279,.306])p.rod(silver,1,.012,[x,y,-.456],[x,y,-.509])
   p.turned(silver,1,x,-.413,0,.036,.126,9)
   p.turned(dark,1,x,-.487,0,.02,.084,9)
   p.box(0xf5d484,1,x,-.213,-.483,.052,.068,.034)
   p.box(0x40405c,1,x,.097,-.487,.047,.249,.062)
  }
  for(const s of sides){
   p.box(gold,1,s*.468,0,0,.063,.978,1)
   p.box(0xffdee1,6,s*.454,0,-.502,.008,.712,.011)
  }
 }else if(key==='signboard'){
  p.box(0x291744,1,0,0,0,.993,.989,.756,.043)
  for(const i of sides){
   p.box(c,6,0,i*.421,-.431,.837,.034,.096)
   p.box(c,6,i*.42,0,-.431,.035,.863,.096)
  }
  const face=['00100100','00011000','01111110','11011011','11111111','01000010','10100101']
  for(let j=0;j<face.length;j++)for(let i=0;i<8;i++)if(face[j][i]==='1')
   p.box(j<3?0xffb842:c,6,(i-3.5)*.078,(3-j)*.081,-.458,.072,.074,.052,.008)
 }else if(key==='dot'){
  p.box(0x35204b,3,0,0,0,.93,.926,.756,.086)
  p.ball(gold,6,0,0,-.395,.271,.271,.116)
 }else if(key==='floor7'){
  p.box(c,10,0,0,0,.997,.985,.997,.006)
 }else if(key==='lamp'){
  p.box(dark,1,0,0,0,.849,.916,.851)
  p.box(0xffb344,6,0,.015,0,.871,.591,.874)
  for(const s of sides){
   p.box(gold,1,0,s*.331,0,.973,.063,.983)
   for(const q of sides)p.box(bronze,1,q*.41,.013,s*.409,.088,.74,.092)
  }
  p.form(dark,1,0,0,0,[[.369,.516],[.411,.472],[.489,.114],[.5,0]])
 }else if(key==='roof7'){
  p.box(c,1,0,0,0,.996,.952,.946)
  for(let j=-7;j<=7;j++){
   p.box(0x592369,1,j*.064,.042,-.469,.057,.694,.056)
   p.box(j%2?0x35d4cb:0xfa2252,6,j*.064,.298,-.49,.042,.027,.031)
  }
  for(const a of sides)p.box(0xff4687,6,0,a*.425,-.49,.971,.025,.038)
 }else if(key==='raft'){
  p.box(c,2,0,0,0,.967,.918,.899,.046)
  for(const i of sides){
   p.box(0x6b381e,1,0,i*.34,0,.974,.102,.969)
   for(let j=-3;j<=3;j++){
    p.box(j%2?0x954e2c:0xa36037,4,j*.132,0,-.451,.127,.653,.043)
    p.rod(gold,1,.014,[j*.133,i*.278,-.468],[j*.133,i*.278,-.497])
   }
   p.box(silver,1,i*.39,0,-.435,.049,.903,.116)
  }
 }else if(key==='stop'){
  p.box(c,1,0,0,0,.953,.981,.953)
  for(const a of sides){
   p.box(silver,1,0,a*.376,0,.995,.083,.996)
   for(const s of sides)p.rod(bronze,1,.061,[s*.319,a*.346,-.492],[s*.319,a*.346,.493])
  }
 }else if(key==='hub8'){
  hub(p,c)
  for(const s of sides)for(let j=0;j<16;j++){
   const a=j*PI/8
   p.turned(silver,1,.318*cos(a),s*.483,.318*sin(a),.024,.071,6)
   p.ball(cream,6,.412*cos(a),s*.476,.412*sin(a),.019,.021,.019,6)
  }
 }
}
// The existing sky sphere spans all outdoor transfers. Far façades remain
// fixed in world space when the gondola turns. No camera or scene change.
export function horizon(dome,amount){
 const m=dome.material
 m.uniforms.plaza={value:maps.city}
 m.uniforms.openAir=amount;m.uniforms.seaTime=time
 m.vertexShader='varying vec3 viewRay;\n'+m.vertexShader.replace('h=normalize(position).y;', 'viewRay=position;h=normalize(position).y;')
 m.fragmentShader='varying vec3 viewRay;uniform sampler2D plaza;uniform float openAir,seaTime;\n'+noise+districtGL+m.fragmentShader.replace('#include <colorspace_fragment>',`
  vec3 dir=normalize(viewRay);
  float azimuth=fract(atan(dir.z,dir.x)*.159155+.5);
  vec2 pano=vec2(azimuth,.51+asin(clamp(dir.y*.61,-1.,1.))*.31831);
  vec3 skyline=texture2D(plaza,pano).rgb*2.9;
  skyline=skyline/(1.+skyline*.78);
  float puffs=cloudR(dir.xz*vec2(12.,5.)/(.5+abs(dir.y)));
  if(dusk==0.)puffs=cloudR(vec2(azimuth*32.,dir.y*5.7)+cloudR(dir.xz*6.));
  float sunbeam=pow(max(0.,dot(dir,normalize(vec3(-.19,.09,.86)))),16.);
  vec3 sky=gl_FragColor.rgb;
  vec3 border=skyline*mix(vec3(.67,.83,.94),vec3(.84,.428,.269),dusk);
  vec3 tint=mix(vec3(1.,.94,.82),vec3(.97,.366,.174),dusk);
  float cloudSpace=smoothstep(-.16,.14,dir.y);
  if(dusk==0.){
   float stripH=(1.-smoothstep(.014,.096,abs(dir.y-.004)));
   vec3 mist=mix(vec3(.60,.731,.79),vec3(.91,.88,.775),cloudR(dir.xz*7.33));
   sky=mix(sky,mist,.80*(1.-smoothstep(-.12,.061,dir.y)));
   sky=mix(sky,border,.29*stripH);
  }else sky=mix(sky,border,.48*(1.-smoothstep(-.19,.126,dir.y)));
  sky=mix(sky,tint,cloudSpace*smoothstep(.45,.76,puffs)*.77);
  sky+=sunbeam*vec3(.92,.52,.157)*(.51+.49*dusk);
  if(dusk==0.&&openAir>.0&&dir.y<.46)sky=district(dir,sky);
  if(dusk>0.){
   // Orthonormal horizon and a reflected ray below the existing river.
   // Avoid sampling the underside of the HDR panorama as architecture.
   vec2 look=normalize(dir.xz);
   float waterline=-(cameraPosition.y+8.5)/265.;
   float ySky=dir.y/max(.35,length(dir.xz));
   float y=ySky-waterline;
   float bankAz=atan(look.y,-look.x);
   float wet=1.-smoothstep(-.004,.004,y);
   vec2 plane=cameraPosition.xz+dir.xz*(cameraPosition.y+8.5)/max(.023,-dir.y);
   vec2 ripplePos=vec2(dot(plane,vec2(.145,.982)),dot(plane,vec2(-.982,.145)));
   float ripple=cloudR(ripplePos*vec2(.088,.43)+vec2(seaTime*.29,-seaTime*.33));
   float glints=noiseR(ripplePos*vec2(.34,1.25)+seaTime*.71);
   float west=bankAz-.19;
   float glow=exp(-abs(west)*3.);
   float glowBand=exp(-abs(y-.057)*5.1);
   float sun=1.-smoothstep(.023,.026,length(vec2(west,y-.081)));
   vec3 horizonCol=mix(vec3(.942,.478,.196),vec3(.186,.204,.454),smoothstep(.01,.49,y));
   float clouds=cloudR(vec2(bankAz*3.81,y*21.+.3));
   horizonCol=mix(horizonCol,vec3(.98,.371,.145),.47*smoothstep(.39,.67,clouds));
   horizonCol+=vec3(1.,.57,.21)*glow*glowBand+vec3(2.,1.4,.65)*sun;
   float cityU=bankAz+wet*(ripple-.47)*.081;
   float cityY=y*(1.-2.*wet)+wet*(ripple-.47)*.053;
   vec2 strip=vec2(fract(cityU*.159155+.798),.496+cityY*.34);
   vec3 distant=texture2D(plaza,strip).rgb;
   distant=distant/(1.+distant);
   vec3 bankView=horizonCol;
   for(int i=0;i<3;i++){
    float row=float(i);
    float u=cityU*(38.-row*9.)+row*7.54+.43*sin(cityU*9.+row);
    float col=floor(u),local=fract(u),seed=rnd(vec2(col,row+12.7));
    float peak=.032+(.113-row*.029)*pow(seed,1.84);
    float inset=abs(local-.48);
    float roof=peak-.011*step(.29,inset)*step(.45,seed)+.007*step(inset,.16);
    roof+=.014*step(.87,seed)*step(inset,.026);
    float fascia=(1.-smoothstep(roof-.002,roof+.002,cityY))*(1.-smoothstep(.37+.1*seed,.487,inset));
    fascia*=smoothstep(.021,.068,abs(west));
    vec2 grid=vec2(u*(5.+floor(seed*4.)),cityY*(195.-row*28.));
    float lit=smoothstep(.79,.965,rnd(floor(grid)))*smoothstep(.31,.54,fract(grid.y));
    vec3 town=mix(vec3(.086,.082,.164),vec3(.241,.167,.198),seed)+.136*distant+.052*step(.66,local);
    town+=vec3(.427,.169,.066)*glow+vec3(.91,.384,.112)*lit*.43;
    bankView=mix(bankView,mix(town,horizonCol,.48-.184*row),fascia);
   }
   float clusters=smoothstep(.27,.76,noiseR(vec2(cityU*9.,1.4)));
   float landSlope=.004+clusters*.019+.016*noiseR(vec2(cityU*59.,.17))+.004*noiseR(vec2(cityU*239.,.3));
   float treeLine=1.-smoothstep(landSlope,landSlope+.002,cityY);
   bankView=mix(bankView,vec3(.033,.047,.072)+vec3(.23,.092,.028)*glow+.044*clusters,treeLine);
   bankView+=vec3(.66,.28,.073)*smoothstep(.69,.94,noiseR(vec2(cityU*315.,.274)))*exp(-abs(cityY-.003)*467.);
   vec3 water=mix(vec3(.058,.107,.176),vec3(.28,.217,.213),ripple);
   water+=.21*bankView+.086*glints;
   water+=vec3(1.,.447,.112)*pow(glow,3.)*(.25+.39*ripple+1.78*smoothstep(.624,.85,ripple*.64+glints*.36));
   sky=mix(sky,mix(bankView,water,wet),dusk);
  }
  gl_FragColor.rgb=mix(gl_FragColor.rgb,sky,openAir);
  #include <colorspace_fragment>`)
}
function machinery(p,key,c){
 if(key==='trailer'){
  p.box(c,2,0,0,0,.984,.955,.991,.048)
  for(const a of sides){
   p.box(dark,1,a*.479,.026,0,.053,.559,.917,.018)
   p.box(0x28617b,3,a*.493,.089,0,.029,.326,.912)
   for(let j=-3;j<=3;j++)p.box(silver,1,a*.49,.047,j*.151,.04,.382,.016)
   p.box(0x534449,1,0,-.415,0,.999,.115,.984)
   p.box(dark,1,0,.084,a*.497,.789,.453,.018)
   for(let i=-3;i<=3;i++)p.box(0xd18c42,1,0,.084+i*.054,a*.499,.731,.022,.016)
  }
 }else if(key==='roofVan'){
  p.box(0x706071,1,0,-.193,0,.989,.58,.991,.049)
  p.box(0xa69173,1,0,.119,0,.923,.623,.909,.051)
  for(let j=-3;j<=3;j++)p.box(0x4d505b,1,0,.432,j*.11,.748,.082,.045)
  for(const s of sides){
   p.box(0x4b4247,1,s*.478,0,0,.037,.893,.989)
   p.box(gold,1,s*.488,.29,0,.021,.162,.918)
  }
 }else if(key==='wheelCap'){
  p.rod(dark,1,.483,[-.22,0,0],[.25,0,0])
  p.rod(gold,1,.443,[.217,0,0],[.365,0,0])
  p.rod(0x453629,1,.356,[.365,0,0],[.412,0,0])
  p.rod(silver,1,.203,[.409,0,0],[.478,0,0])
  p.rod(c,6,.125,[.472,0,0],[.501,0,0])
  for(let i=0;i<8;i++){
   const a=i*PI/4,y=.294*sin(a),z=.294*cos(a)
   p.rod(gold,1,.042,[.412,y,z],[.452,y,z])
  }
 }else if(key==='braceLeg'){
  p.box(dark,1,0,0,0,.761,.998,.816)
  for(const s of sides){
   p.box(silver,1,s*.38,0,0,.213,.967,.879)
   p.box(0x285962,1,0,s*.413,0,.994,.132,.989)
   p.box(gold,1,0,s*.385,0,.988,.025,.997)
   for(const a of sides)p.rod(silver,1,.038,[s*.35,a*.442,-.491],[s*.35,a*.442,.493])
  }
 }else if(key==='strut'){
  for(const s of sides){
   p.rod(gold,1,.095,[s*.364,0,-.408],[s*.364,0,.431])
   p.box(0x373645,1,0,0,s*.433,.998,.968,.123)
  }
  for(let i=0;i<4;i++)p.rod(c,1,.091,[(i%2?1:-1)*.342,0,-.418+i*.21],[(i%2?-1:1)*.342,0,-.208+i*.21])
 }
}

// Flat cut stonework uses separated normals at the arrises. Six quads per
// block keeps recessed jambs and individual balcony edges cheap at river scale.
function blocks(p){
 const corners=[[1,1,1],[-1,1,1],[-1,-1,1],[1,-1,1],[1,1,-1],[-1,1,-1],[-1,-1,-1],[1,-1,-1]]
 const faces=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[4,5,1,0],[3,2,6,7]]
 return (c,k,x,y,z,w,h,d)=>{
  p.color(c)
  for(const face of faces){
   const i=p.mat.length
   for(const j of face){
    const [a,b,e]=corners[j]
    p.v(x+a*w*.5,y+b*h*.5,z+e*d*.5,k,b>0?1:.79)
   }
   p.idx.push(i,i+1,i+2,i,i+2,i+3)
  }
 }
}
function quay(p,id){
 const b=blocks(p),v=id%5,floors=id>=5?6:3
 const col=[0xd39a73,0xe3ddd3,0x749993,0xe0bd83,0x61718b][v]
 const trim=[0x703e30,0x595259,0x224751,0x704334,0x292e49][v]
 const glass=[0x477986,0x44869e,0x3c806f,0x395b7a,0x50658d][v]
 const mullions=[4,3,5,3,6][v], pitch=.767/floors
 b(glass,17,0,.066,0,.814,.797,.814)
 b(trim,0,0,-.423,0,.974,.154,.974)
 for(let i=0;i<=floors;i++){
  const y=i*pitch-.318
  b(col,0,0,y,0,.953,v%2?.026:.038,.953)
  b(trim,1,0,y-.018,0,.942,.009,.942)
  if(i===0||i===floors)b(cream,0,0,y+.012,0,.998,.016,.998)
 }
 b(trim,0,0,.463,0,.989,.022,.989)
 b(0x69757c,20,0,.477,0,.893,.009,.893)
 // Recessed parapet flashing, roof seams and service grilles inside roof lip.
 for(let j=-2;j<=2;j++)b(0x424b51,20,j*.16,.483,0,.008,.003,.87)
 for(const a of sides){
  b(0x282f39,0,a*.229,.486,.164,.303,.008,.247)
  for(let j=-4;j<=4;j++)b(0xa3bcc2,1,a*.229,.493,.165+j*.026,.29,.008,.014)
  b(col,1,a*.22,.489,-.231,.358,.012,.213)
  b(0x384432,4,a*.22,.495,-.231,.331,.006,.186)
  for(let j=0;j<7;j++)p.ball(j%2?0x54852b:0x7c9c42,4,a*(.09+.043*j),.494,-.233+.034*sin(j*15.),.035,.006,.052,6)
 }
 for(const s of sides){
  for(const a of [true,false]){
   const panel=(c,k,z,y,r,d,h,w)=>a?b(c,k,s*r,y,z,w,h,d):b(c,k,z,y,s*r,d,h,w)
   panel(cream,0,0,.49,.487,.997,.02,.022)
   panel(0x1a4051,17,0,-.422,.488,.865,.127,.009)
   for(let j=-2;j<=2;j++)panel(col,0,j*.227,-.428,.488,.042,.144,.022)
   for(let i=0;i<=mullions;i++){
    const z=.88*(i/mullions-.5),wide=i===0||i===mullions||v===3&&i===2
    panel(wide?col:trim,0,z,.066,.439,wide?.103:v%2?.021:.031,.788,wide?.104:.077)
    if(i<mullions)panel(silver,1,z+.44/mullions,.066,.411,.009,.766,.013)
   }
   if(v===1||v===3||v===0)for(let i=0;i<floors;i++){
    const y=i*pitch-.318,z=(i%2?1:-1)*(v===1?.21:.19)
    panel(cream,0,z,y+.024,.46,.359,.018,.08)
    panel(trim,1,z,y+.063,.491,.337,.008,.013)
    for(let j=-2;j<=2;j++)panel(trim,1,z+j*.081,y+.045,.491,.007,.038,.012)
    panel(0x96552a,0,z,y+.037,.462,.266,.026,.052)
    for(let j=-2;j<=2;j++){
     const u=z+.052*j,r=.016+.008*cos(j*31+i*6.4+v)
     p.ball(j%2?0x427c3c:0x80a639,4,a?s*.463:u,y+.055,a?u:s*.463,.031,r,.03,5)
    }
   }
  }
 }
}
function embankment(p,s,park){
 const b=blocks(p),x=park?15.68:14.18,y=park?.291:.348
 for(let j=0;j<3;j++){
  for(let i=0;i<6;i++){
   const z=(i-2.5)*10/6
   b([0xc1b99d,0x928773,0x456766][j],7,s*(x+.175*j),y-.179-j*.25,z,.502,.327,1.644)
   b(j?0x938e7b:0xf1ddb8,7,s*(x+.18*j),y-.047-j*.25,z,.54,.062,1.656)
  }
 }
 for(let i=0;i<15;i++){
  const z=i*.675-4.7,f=sin(i*7.27),X=s*(x+.17)
  for(let j=0;j<6;j++)p.ball(j%2?0x46763b:0x7c993d,4,X+.14*s*sin(j*.83),y+.027-j*(.047+.025*f),z+.068*cos(j*1.34),.137,.103,.155,6)
 }
 if(!park){
  for(const a of [-1,1]){
   for(let i=0;i<13;i++){
    const z=a*(.34+i*.357)
    for(let j=-1;j<=1;j++)p.ball([0xfcc03f,0xeba3b4,0xf5ede3][(i+1)%3],4,s*(9.55+.34*sin(i)+j*.14),.782+.064*cos(i*j),z,.086,.089,.113,5)
   }
   b(0x727064,7,s*9.55,.409,a*2.47,1.75,.101,4.79)
   b(0x5b8c42,4,s*9.55,.474,a*2.47,1.57,.075,4.68)
   for(let i=0;i<13;i++)p.ball(i%3?0x5c893c:0x869f43,4,s*(9.55+.32*sin(i*7.3)),.52,a*(.34+i*.352),.436,.257+.146*sin(i*14),.34,5)
  }
 }
}
const leaves=new Map()
export function promenadeTree(mesh,j,k){
 const key=(j%6)*3+k+1
 if(!leaves.has(key))art(()=>{
  const p=new Pattern()
  for(let i=0;i<9;i++){
   const a=i*2.4+key*19.37,r=i===0?0:.54
   p.form(0xffffff,0,r*sin(a),i===0?.34:.23*cos(a*3.2),r*cos(a),[[-.59,0],[-.32,.414],[.198,.464],[.459,.307],[.612,0]],7,
    (u,l,y,w)=>[w*sin(u),y+.067*sin(u*3+a),w*cos(u)])
  }
  for(let i=0;i<34;i++){
   const a=i*2.4+key,h=i/34-.5,r=.794*Math.sqrt(1.-3.71*h*h)
   p.form(0xffffff,0,r*sin(a),h*1.32,r*cos(a),[[-.169,0],[-.07,.14],[.105,.176],[.206,0]],5,(u,j,y,w)=>[w*sin(u),y+.059*cos(u*2),w*cos(u)])
  }
  const g=p.geo()
  g.deleteAttribute('color');g.deleteAttribute('sewing')
  leaves.set(key,g)
 })
 mesh.geometry=leaves.get(key)
}
export function promenadeFloor(land,x){
 const m=land.children.find(o=>o.material?.vertexColors&&o.material.isMeshStandardMaterial)
 if(!m)return
 const mat=m.material,fn=mat.onBeforeCompile
 mat.customProgramCacheKey=()=>'promenade-v10'
 mat.onBeforeCompile=function(s,r){
  fn.call(this,s,r)
  s.vertexShader='varying vec3 shoreLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshoreLocal=position;')
  s.fragmentShader='varying vec3 shoreLocal;\n'+noise+s.fragmentShader.replace('#include <fog_fragment>',`
   #ifdef USE_FOG
    float airy=smoothstep(42.,208.,vFogDepth);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.526,.695,.742),.59*airy);
   #endif
  `).replace('#include <lights_physical_fragment>',`
   vec3 quayPt=shoreLocal;
   vec2 quayUV=vec2(abs(quayPt.x-${x.toFixed(1)}),quayPt.z);
   if(quayPt.y< -4.84){
    float grainQ=cloudR(quayUV*.66);
    float bankQ=quayUV.x;
    if(bankQ>15.84||quayPt.y< -5.02){
     float row=round((quayUV.y-123.)/3.24);
     float crown=length(quayUV-vec2(17.+mod(11.*row,6.),123.+row*3.24));
     diffuseColor.rgb=mix(vec3(.041,.163,.039),vec3(.44,.634,.079),grainQ)*(.51+.49*smoothstep(.43,2.91,crown))*(.68+.5*noiseR(quayUV*6.));
    }else if(bankQ<9.86){
     float rip=cloudR(quayUV*vec2(1.34,4.81));
     diffuseColor.rgb=mix(vec3(.007,.131,.186),vec3(.136,.614,.748),rip);
     totalEmissiveRadiance+=vec3(.41,.65,.7)*smoothstep(.61,.8,rip);
     roughnessFactor=.32;
    }else{
     vec2 seam=abs(fract(quayUV*vec2(.7,.5))-.5);
     diffuseColor.rgb*=.61+.43*grainQ-.24*smoothstep(.46,.5,max(seam.x,seam.y));
    }
   }
   #include <lights_physical_fragment>`)
 }
}

// Prelink the actual instanced shaders against the theatre lights. No actor,
// camera update or game state is required to prepare the material variants.
const prelinked=new WeakMap()
export function readyQuay(renderer,scene,flume,rapids){
 art(()=>{
  const samples=new T.Group(),cam=new T.PerspectiveCamera(),tile=new T.BoxGeometry()
  samples.add(flume(5),rapids(),new T.InstancedMesh(tile,enamel(),1),new T.InstancedMesh(tile,river(),1))
  prelinked.set(renderer,samples)
  renderer.compile(samples,cam,scene)
 })
}

function riprap(p,seed){
 // The original row of overlapping coastal rocks forms a stepped revetment.
 const ramp=[0x75726a,0x837e72,0x969182,0x999283,0xaca391]
 for(let i=0;i<9;i++){
  const a=sin(9*i+seed),t=(i+.5)/9-.5
  const h=.112,front=.35-.064*t+.036*a
  for(let j=0;j<2;j++){
   const x=(j-.5)*.452+.046*cos(i*7+seed)
   const r=.251+.018*sin(i*36+seed)
   p.box(ramp[(seed+i+j)%5],18,x,t,.008,r*2,h*.97,front*2,.022)
  }
 }
 for(let i=0;i<7;i++){
  const x=-.353+i*.115,length=.05+.26*(.5+.5*sin(i*78+seed))
  const z=-.413+.027*cos(i*27+seed)
  const path=[]
  for(let j=0;j<12;j++){
   const u=x+.025*sin(j*.94+seed),v=.499-length*j/12
   path.push([u,v,z])
   p.ball(j%2?0x457633:0x7a9e36,4,u+.018*cos(j*3),v,z,.027,.017,.026,5)
  }
  p.tube(0x435623,4,.005,path,4)
 }
}

function concession(p,which){
 const b=blocks(p)
 b(0x352630,0,0,0,0,.61,.983,.988)
 const hues=[0xc34c47,0x2badac,0xffb03a,0x9763b4,0x9ec641]
 for(const s of sides){
  for(const k of sides){
   b(0xaf7544,2,.34*s,.467*k,0,.318,.063,1)
   b(gold,1,.435*s,0,.485*k,.117,.99,.022)
  }
  for(let j=-1;j<=1;j++){
   const y=j*.293
   b(0xaf6b39,1,.408*s,y-.127,0,.182,.029,.952)
   b(0xffc36e,6,.459*s,y+.124,0,.064,.021,.936)
   for(let i=0;i<9;i++){
    const h=.114+.074*cos(i*3.21+j*4+which)**2,z=(i-4)*.098
    const color=hues[(i+j*3+which+8)%5]
    b(color,2,.401*s,y-.108+h*.5,z,.147,h,.074)
    b(cream,0,.482*s,y-.103+h*.48,z,.012,.046,.072)
    b(gold,1,.403*s,y-.103+h,z,.155,.016,.078)
   }
  }
 }
}

// Prepare only render resources, before the menu. Draw screen-independent
// copies of the static rail buffers and chute shaders to a tiny scratch target.
// We do not touch the gameplay cameras or evaluate any course, driver or actor.
const warmed=new WeakMap()
export function prime(renderer,link,flume,rapids,warmDeck){
 if(warmed.has(renderer))return
 art(()=>{
  const scratch=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.1,800)
  const sun=new T.DirectionalLight(),fill=new T.HemisphereLight(),rim=new T.DirectionalLight()
  sun.castShadow=true;sun.shadow.mapSize.set(8,8)
  scratch.add(sun,fill);scratch.fog=new T.Fog(0xaabbcc,10,35);cam.position.z=6
  const prepared=new Set()
  link.traverse(mesh=>{
   if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||Array.isArray(mesh.material))return
   if(prepared.has(mesh.geometry))return
   prepared.add(mesh.geometry)
   const g=mesh.geometry,proxy=new T.BufferGeometry()
   for(const [key,attr] of Object.entries(g.attributes))proxy.setAttribute(key,attr)
   if(g.index)proxy.setIndex(g.index)
   proxy.setDrawRange(0,3)
   const sample=new T.Mesh(proxy,mesh.material)
   sample.frustumCulled=false;sample.receiveShadow=mesh.receiveShadow;scratch.add(sample)
  })
  const cache=['bankDayW','bankDayE','footW','footE','grille','verge',...Array.from({length:10},(_,i)=>'quay'+i)]
  const metal=enamel()
  cupTarget(renderer)
  const pastry=warmDeck()
  pastry.frustumCulled=false;scratch.add(pastry)
  for(const [key,c] of [...cache.map(k=>[k,0]),...ceramics]){
   const m=new T.InstancedMesh(staticForm(key,c),metal,1)
   m.frustumCulled=false;m.receiveShadow=true;scratch.add(m)
  }
  const water=new T.InstancedMesh(new T.BoxGeometry(),river(),1)
  scratch.add(water,flume(5),rapids())
  const old=renderer.getRenderTarget(),buffer=new T.WebGLRenderTarget(4,4)
  try{
   renderer.compile(scratch,cam)
   renderer.setRenderTarget(buffer)
   renderer.render(scratch,cam)
   scratch.add(rim)
   renderer.render(scratch,cam)
   renderer.setRenderTarget(old)
   renderer.compile(scratch,cam)
  }finally{
   renderer.setRenderTarget(old);buffer.dispose()
  }
  warmed.set(renderer,scratch)
 })
}

export function railSky(sky){
 // Unit ray relative to the actual sky mesh. Both the window and the ride use it.
 const m=sky.material
 m.vertexShader='varying vec3 trackRay;\n'+m.vertexShader.replace('h=normalize(position).y;', 'trackRay=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;h=normalize(position).y;')
 m.fragmentShader='varying vec3 trackRay;\n'+noise+m.fragmentShader.replace('#include <colorspace_fragment>',`
  vec3 viewN=normalize(trackRay);
  float az=atan(viewN.x,viewN.z);
  float rise=viewN.y/max(.15,length(viewN.xz))+.042;
  vec3 highland=mix(vec3(.47,.71,.85),vec3(.12,.47,.76),smoothstep(-.13,.38,rise));
  for(int i=0;i<3;i++){
   float layer=float(i),scaleQ=31.-5.*layer;
   float u=az*scaleQ+layer*3.7+cameraPosition.x*.032;
   float x=fract(u),k=floor(u),f=rnd(vec2(k,layer));
   float roof=.024+.157*pow(f,1.7)-.052*layer;
   vec2 panes=vec2(x*(4.+floor(4.*f)),rise*96.);
   float windowQ=smoothstep(.12,.24,fract(panes.x))*smoothstep(.11,.29,fract(panes.y));
   float tone=rnd(floor(panes)+k);
   vec3 facade=mix(vec3(.064,.143,.199),vec3(.27,.35,.46),f)*(.73+.3*step(.3,x));
   facade=mix(facade,vec3(.69,.785,.862),.46*windowQ*(.27+.62*tone));
   facade+=vec3(.54,.35,.126)*(1.-smoothstep(.01,.08,abs(x-.21)))*step(.46,f);
   float block=(1.-smoothstep(roof-.002,roof+.001,rise))*smoothstep(.022,.042,x);
   highland=mix(highland,mix(facade,vec3(.61,.8,.897),.61-.158*layer),block);
  }
  vec2 valley=vec2(az*52.,rise*53.);
  float brush=cloudR(valley*1.5);
  vec3 trees=mix(vec3(.032,.153,.089),vec3(.46,.584,.152),brush);
  float river=1.-smoothstep(.031,.056,abs(sin(az-.35*rise)));
  highland=mix(highland,mix(trees,vec3(.108,.46,.58),river),1.-smoothstep(-.119,-.071,rise-.066*brush));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,highland,1.-smoothstep(.127,.19,rise));
  #include <colorspace_fragment>`)
}
function footing(p){
 // Full-size collar at the waterline, shaft stays in its original mount.
 for(const [h,r] of [[-.13,.567],[.03,.499],[.135,.393],[.242,.326]]){
  p.turned(h===.03?gold:h<0?dark:silver,1,0,h,0,r,.127,24)
 }
 for(let i=0;i<10;i++)p.turned(dark,1,.442*sin(i*PI/5),.116,.442*cos(i*PI/5),.033,.077,6)
 for(let j=0;j<3;j++){
  const a=j*tau/3
  p.rod(silver,1,.071,[0,1.514,0],[.607*sin(a),2.49,.607*cos(a)])
 }
}
function lantern(p){
 p.turned(0x57787b,1,0,.17,0,.341,.45,12)
 p.turned(gold,1,0,.457,0,.219,.154)
 p.turned(0x23535a,1,0,4.55,0,.395,.122,24)
 p.turned(0xffedbc,6,0,4.475,0,.321,.091,20)
 p.turned(gold,1,0,4.627,0,.183,.068)
}
function axis(p,c){
 p.turned(dark,1,0,0,0,.43,.952,24)
 for(const s of sides){
  for(const [y,r,col] of [[.3,.486,0xf6a321],[.37,.46,0x604023],[.428,.44,0xe7ac56],[.472,.384,0x384952],[.489,.262,0xffc866]]){
   p.turned(col,22,0,y*s,0,r,.061,24)
  }
  for(let j=0;j<8;j++)p.turned(silver,22,.337*sin(PI*j/4),.514*s,.337*cos(PI*j/4),.042,.061,6)
  p.torus(0xffe38b,6,0,.433*s,0,.427,.427,.024,24)
 }
}

// The entry pavilion is batched separately from the river. At 150 metres,
// the original solid fog colour obscured every window and awning.
export function portico(portal){
 for(const o of portal.children){
  if(!o.isMesh||!o.material.vertexColors)continue
  const m=o.material,base=m.onBeforeCompile
  m.customProgramCacheKey=()=>'closed-pavilion-v10'
  m.onBeforeCompile=function(s,r){
   base.call(this,s,r)
   s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`
    #ifdef USE_FOG
     float veil=smoothstep(31.,213.,vFogDepth);
     gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.49,.664,.76),.63*veil);
    #endif`)
  }
 }
}
