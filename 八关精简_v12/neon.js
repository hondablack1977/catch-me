import {coin,gate,plinth,joint,head,pin,beat,flipper,pearl} from './extras'
import * as T from 'three'
import {Pattern,PI,tau,sin,cos} from './render/shop/tailor'
import {art} from 'hq-profiles'
import {maps} from 'office-finish'
const ink=0x171025,steel=0x9e89a1,chrome=0xe6d3c9,bronze=0xf4a148,pink=0xe12a70,purple=0x65327f,ice=0x18dcff,red=0xff113b,lemon=0xffb41c,peach=0xff5d9d
const sides=[-1,1],cache=new Map()
// Kind 1 enamel, 2 metal, 3 lit polycarbonate, 4 CRT, 5 wall, 6 glazing.
const sprites=[
 ['....g....','....g....','...ggg...','ggggggggg','.ggwwwgg.','..ggggg..','..gg.gg..','.gg...gg.'],
 ['....lll..','...ll....','..lllll..','.rrrrrrr.','rrwwrrrrr','rrwrrgrrr','.rrgrrrr.','.rrrrgrr.','..rrrrr..','...rrr...'],
 ['.....lll.','....ll.ll','...l.l...','..l..l...','.rrr.rrr.','rwrrrwrrr','rrrrrrrrr','.rrr.rrr.'],
 ['....a....','...awa...','..aawaa..','.aaawaaa.','aaawwawaa','aaawwwaaa','..aaaaa..','...g.g...','..g...g..']
]
function graphic(p,n){
 const rows=sprites[n],colors={l:0x47ff72,r:0xff1937,a:0x00dfff,w:0xfffaff,g:0xffb211}
 for(let j=0;j<rows.length;j++)for(let i=0;i<9;i++){
  let c=colors[rows[j][i]]
  if(!c)continue
  let x=(i-4)*.067,y=(rows.length/2-.5-j)*.067,z=-.728+.14*y-.065*(x*x+y*y)
  const a=p.mat.length;p.color(c)
  for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]])p.v(x+.032*u,.43+y+.032*v,z+.00448*v,8,1)
  p.idx.push(a,a+1,a+2,a,a+2,a+3)
 }
}
// A radiused side profile extruded transversely, with a rolled nickel bead.
function wing(p,s,c){
 const outline=[[-.69,-1.125],[.62,-1.125],[.62,1.16],[-.66,1.16],[-.754,1.005],[-.86,.09],[-1.155,-.101],[-1.155,-.268],[-.711,-.39]]
 const shape=new T.Shape()
 for(let i=0;i<outline.length;i++){
  const [z,y]=outline[i],near=j=>{const [x,h]=outline[(i+j+outline.length)%outline.length],u=Math.min(.42,.105/Math.hypot(x-z,h-y));return [z+(x-z)*u,y+(h-y)*u]}
  shape[i?'lineTo':'moveTo'](...near(-1));shape.quadraticCurveTo(z,y,...near(1))
 }
 shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{depth:.078,bevelSegments:3,curveSegments:4,bevelSize:.032,bevelThickness:.031})
 const pos=g.attributes.position
 p.color(c)
 for(let i=0;i<pos.count;i++){
  p.idx.push(p.mat.length)
  p.v(s*(.627+pos.getZ(i)),pos.getY(i),pos.getX(i),1,1)
 }
 g.dispose()
 p.tube(steel,2,.022,shape.getPoints(4).map(q=>[s*.733,q.y,q.x]),6)
 p.tube(peach,1,.035,shape.getPoints(4).slice(10,37).map(q=>[s*.632,q.y,q.x]),7)
 // Enamel comet inlays and a two-tone relief star.
 for(let k=0;k<3;k++){
  p.color([ice,pink,bronze][k])
  const start=p.mat.length
  for(let j=0;j<=16;j++){
   const u=j/16
   for(let e=0;e<2;e++)p.v(s*.744,-.564+u*(1.41-u)+(.087*k+.073*e)*(.39+u*.61),-.673+1.24*u,1,1)
   const v=start+j*2
   if(j)p.idx.push(v-2,v-1,v,v,v-1,v+1)
  }
 }
 for(let i=0;i<10;i++){
  p.color(i%2?0xffad28:0xffde5c)
  const v=p.mat.length
  p.v(s*.748,.546,-.061,2,1)
  for(const j of [i,i+1]){
   const a=j*PI/5-.23,r=j%2?.162:.358
   p.v(s*.744,.546+r*cos(a),-.061+r*sin(a),2,1)
  }
  p.idx.push(v,v+1,v+2)
 }
 for(let i=0;i<6;i++)p.box(ink,0,s*.737,-.886+i*.065,.13,.015,.043,.61)
 for(const z of [-.528,.481])for(const y of [-.991,1.027])p.ball(chrome,2,s*.736,y,z,.014,.027,.027,7)
}
function cabinet(p,n){
 const c=n%2?0x472575:0x6d2b65
 p.box(c,1,0,-.697,-.021,1.33,.886,1.34,.062)
 p.box(ink,0,0,.463,.123,1.29,1.37,1.04,.06)
 p.box(steel,2,0,-1.086,-.02,1.49,.099,1.417,.035)
 for(const s of sides){
  wing(p,s,c)
  for(const z of [-.514,.51])p.turned(ink,0,s*.557,-1.178,z,.093,.084,10)
  p.box(ink,0,s*.155,-.608,-.697,.288,.357,.057,.022)
  p.box(steel,2,s*.155,-.598,-.731,.248,.318,.028)
  p.box(bronze,2,s*.155,-.572,-.756,.113,.171,.031)
  p.box(ink,0,s*.155,-.572,-.775,.041,.123,.016)
  p.box(red,3,s*.155,-.709,-.755,.11,.032,.021)
 }
 p.box(pink,1,0,1.052,-.093,1.326,.32,1.51,.096)
 p.box(steel,2,0,1.061,-.828,1.264,.209,.076,.034)
 p.box(ink,0,0,1.061,-.852,1.198,.158,.065)
 p.box(n%2?ice:lemon,14,0,1.06,-.897,1.132,.082,.026)
 const a=p.p.length
 p.box(steel,2,0,.441,-.551,1.26,1.08,.218,.062)
 p.box(0x100d22,0,0,.44,-.648,1.184,.98,.128,.046)
 p.box(0x232341,4,0,.43,-.691,1.052,.834,.071)
 // Inner recess leaves only the perimeter lip in front of the pixels.
 for(let i=a;i<p.p.length;i+=3)p.p[i+2]+=.14*(p.p[i+1]-.43)-.075*(p.p[i]**2+(p.p[i+1]-.43)**2)+.054
 graphic(p,n)
 for(const x of [-.567,.567]){
  p.rod(pink,1,.046,[x,.008,-.807],[x,.926,-.686])
  p.rod(chrome,2,.012,[x*.91,.018,-.822],[x*.91,.906,-.691])
 }
 p.box(0x260f29,0,0,-.34,-.774,1.26,.074,.29,.029)
 p.box(0x401537,1,0,-.218,-.854,1.424,.198,.66,.07)
 p.box(chrome,2,0,-.137,-.859,1.404,.079,.68,.029)
 p.box(0x453050,13,0,-.094,-.917,1.24,.032,.46)
 for(let j=0;j<4;j++){
  const x=.17+j*.12
  p.turned(ink,0,x,-.064,-.98,.06,.046,12)
  p.ball([lemon,red,ice,lemon][j],3,x,-.038,-.98,.053,.039,.053,12)
 }
 p.turned(chrome,2,-.36,.005,-1,.025,.249)
 p.form(ink,1,-.36,0,-1,[[-.081,.122],[-.05,.129],[-.043,.084],[-.022,.096],[-.014,.073],[0,.065],[.019,.032]])
 p.ball(0xf21028,1,-.36,.17,-1,.09,.09,.09,18)
}
function wall(p){
 p.box(0x952c4b,5,0,0,0,4,7.3,.175)
 for(const s of sides){
  for(let j=-1;j<=1;j++)p.box(0x281126,0,j*1.11,0,s*.089,.025,7.15,.008)
  for(const y of [-2.16,2.49])p.box(steel,2,0,y,.11*s,3.98,.063,.04)
  for(let j=0;j<2;j++){
   const h=2.64-j*.109
   p.tube(j?steel:ink,2,.046,[[-1.93,h,s*.135],[-.79,h,s*.135],[-.62,h-.075,s*.135],[-.57,h-.209,s*.135],[-.57,h-.684,s*.135],[-.47,h-.83,s*.135],[-.33,h-.855,s*.135],[.92,h-.855,s*.135]],7)
  }
  for(const x of [-1.23,.55])p.box(chrome,2,x,x<0?2.59:1.731,s*.168,.095,.246,.05)
  p.box(0x391e35,2,.362,2.39,s*.113,.63,.157,.18,.045)
  p.box(0xffbb62,3,.362,2.304,s*.18,.49,.044,.135)
  p.ball(0xffedbf,3,.362,2.288,s*.189,.182,.042,.06,10)
 }
}
function desk(p,w,h,d){
 p.box(0x522969,1,0,-.035,0,w-.09,h-.14,d-.076,.12)
 for(const s of sides){
  for(const q of sides){
   p.box(steel,2,s*(w*.5-.072),-.018,q*(d*.5-.071),.113,h-.126,.113,.034)
   p.turned(ink,0,s*(w*.5-.16),-h*.5+.062,q*(d*.5-.172),.096,.124)
  }
  p.box(steel,2,s*w*.212,-.33,-d*.5+.02,.39*w,.561,.075,.041)
  p.box(ink,0,s*w*.212,-.33,-d*.5-.014,.353*w,.49,.05)
  for(let j=-2;j<=2;j++){
   p.box(0x986482,2,s*w*.212,-.333+j*.093,-d*.5-.042,.34*w,.035,.026)
   p.box(ink,0,s*(w*.5-.041),-.26+j*.093,0,.039,.054,.711)
  }
 }
 if(w===2.8){
  p.box(0x34142d,0,0,.258,-1.379,2.26,1.13,.039)
  for(const s of sides){
   p.box(steel,2,s*1.384,.04,0,.032,1.31,2.14)
   p.box(ink,0,s*1.399,.04,0,.011,1.16,2.02)
   for(let j=0;j<7;j++)p.box(0x924e7e,2,s*1.402,-.414+j*.144,0,.009,.061,1.92)
   p.box(ice,3,s*1.397,.81,0,.01,.049,2.07)
   p.box(steel,2,s*.914,.731,-1.4,.185,.24,.029)
  }
  for(const s of sides){
   p.box(steel,2,s*1.123,.26,-1.386,.061,1.21,.043)
   p.box(steel,2,0,.26+s*.59,-1.386,2.31,.061,.043)
   for(let i=-2;i<=2;i++)p.box(ink,0,1.371*s,.521+i*.077,0,.019,.043,1.14)
   p.box(0x32153e,1,s*1.372,-.165,0,.021,1.75,1.75)
  }
  for(let i=-2;i<=2;i++){
   p.ball(i%2?ice:lemon,3,.367*i,.26,-1.4,.11,.11,.023)
   p.box(0x984673,2,0,.77+.048*i,-1.397,1.651,.017,.008)
  }
 }
 p.box(steel,2,0,h*.5-.16,0,w-.02,.046,d-.014)
 p.box(0xe5386b,13,0,h*.5-.073,0,w,.146,d,.061)
 p.box(bronze,2,0,-h*.5+.09,0,w-.019,.059,d-.021)
}
function globe(p,c){
 p.turned(c,1,0,-.292,0,.223,.204)
 p.turned(steel,2,0,-.17,0,.238,.044)
 p.turned(c,1,0,.336,0,.235,.097)
 p.turned(chrome,2,0,.276,0,.234,.034)
 p.turned(ink,0,0,-.386,0,.145,.019)
 for(const s of [-1,0,1])p.box(ink,0,s*.092,-.29,-.196,.047,.146,.053)
 p.turned(0xfdd271,3,0,.255,0,.195,.018)
 for(let j=0;j<24;j++){
  let a=j*2.4,r=.044+.108*(j%3)/2
  p.ball([lemon,bronze,0xff7247,0xfddd86][j%4],1,r*sin(a),-.105+.054*Math.floor(j/5)+.015*sin(5*j),r*cos(a),.052,.054,.052,7)
 }
}
function chassis(p,c){
 p.box(0x38194a,1,0,-.014,0,.457,.408,2.44,.102)
 p.box(0x4e3269,13,0,.149,0,.418,.152,2.357,.054)
 for(const s of sides){
  p.box(steel,2,0,0,s*1.164,.47,.444,.102,.032)
  p.box(chrome,2,s*.216,-.133,0,.026,.038,2.38)
  p.box(c,3,s*.221,-.172,0,.026,.046,2.298)
  p.box(ink,0,s*.214,.089,0,.021,.029,2.35)
  for(const q of sides)p.ball(bronze,2,.229*s,-.055,q*1.166,.01,.036,.036,6)
 }
}
function bumper(p){
 p.form(purple,1,0,0,0,[[-.259,0],[-.259,.382],[-.232,.454],[.162,.454],[.195,.439],[.244,.397],[.26,0]],36)
 for(const y of [-.18,.171]){
  p.torus(chrome,2,0,y,0,.445,.445,.021,36)
  p.torus(pink,3,0,y-.025,0,.448,.448,.018,36)
 }
 p.torus(peach,1,0,.219,0,.391,.391,.024,36)
 for(let j=0;j<10;j++){
  const a=j*tau/10
  p.ball(steel,2,.434*sin(a),.009,.434*cos(a),.067,.068,.067,9)
 }
}
const vertex=`
attribute float sewing;
attribute vec3 color;
varying vec3 wp,n,dye,local;
flat varying float kind;
void main(){
 local=position;
 wp=(instanceMatrix*vec4(position,1.)).xyz;
 n=normalize(normal*inverse(mat3(instanceMatrix)));
 kind=sewing;dye=color;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
const fragment=`
varying vec3 wp,n,dye,local;
flat varying float kind;
uniform float clockV;
void main(){
 vec3 E=normalize(cameraPosition-wp);
 vec3 N=normalize(n);
 if(dot(N,E)<0.)N=-N;
 vec3 R=reflect(-E,N);
 float rim=pow(max(0.,1.-abs(dot(N,E))),3.);
 float spec=pow(max(0.,dot(R,normalize(vec3(-.24,.85,.36)))),22.);
 float stripe=pow(max(0.,1.-abs(R.y-.45)),18.);
 float side=pow(max(0.,1.-abs(R.x+.43)),25.);
 float gloss=kind==2.?.48:.21;
 vec3 edge=mix(vec3(.13,.54,1.),vec3(1.,.088,.3),.5+.5*R.z);
 vec3 light=dye*(.69+.38*N.y+.1*N.z+.13*N.x);
 light+=gloss*(spec*2.35+stripe*vec3(1.,.82,.59)+edge*(.05+.65*side+rim*1.3));
 light+=.24*dye*edge;
 light+=vec3(.15,.019,.082)*(.5+.5*N.y)*(.54+.46*cos(wp.x*1.73+wp.z));
 if(kind==2.)light=mix(light*(.44+.43*stripe+.27*rim+.07*cos(R.y*16.)),dye*.56+.04,clamp(length(fwidth(N))*.68,.0,.93));
 if(kind==3.)light=dye*1.85+sqrt(dye)*.105+.47*spec+stripe*.42;
 if(kind==7.)light=dye*(.92+.42*N.y)+.049+stripe*.56+spec*.4;
 if(kind==8.)light=dye*(1.43+.19*sin(4.*clockV+wp.x*3.))+sqrt(dye)*.13;
 if(kind==9.)light=dye*(.59+.45*N.y+.18*N.x+.29*stripe)+edge*.042+vec3(1.,.75,.23)*(spec+.56*stripe)+.125*rim;
 if(kind==11.) {
  float r=max(abs(local.x),abs(local.z));
  light=dye*(1.25-.74*r+.15*N.y+.18*cos(local.x*35.))+.14*edge*rim+stripe*.24;
  light+=dye*.28*(1.-smoothstep(.004,.024,abs(r-.32)));
 }
 if(kind==12.) {
  vec3 aura=mix(vec3(.032,.005,.059),vec3(.189,.011,.068),smoothstep(-.41,.55,R.y));
  vec3 top=mix(vec3(.012,.083,.22),vec3(.302,.529,.68),smoothstep(.19,.76,R.y));
  light=mix(aura,top,smoothstep(-.03,.034,R.y))+edge*(.08+.76*side+.31*rim);
  light+=vec3(1.,.29,.41)*pow(max(0.,1.-abs(R.y+.437)),21.)+stripe*.55+spec*1.53;
  light+=vec3(.017,.71,1.)*pow(max(0.,1.-abs(R.y+.687)),17.);
  light+=vec3(.56,.13,.21)*pow(max(0.,cos(8.*atan(R.z,R.x))),9.)*(1.-smoothstep(0.,.31,abs(R.y)));
 }
 if(kind==13.){
  float lip=1.-smoothstep(.31,.50,max(abs(local.x),abs(local.z)));
  float strip=exp(-pow(abs(.4+R.z*.3-local.x+.29*local.z)*7.,2.));
  light=dye*(.35+.39*lip+.13*N.y)+edge*(.07+.16*rim)+strip*vec3(.55,.24,.2)+.27*stripe+spec*.75;
  light+=.093*vec3(.31,.53,.96)*pow(.5+.5*cos(local.x*19.+local.z*12.),5.);
 }
 if(kind==4.){
  float u=local.x+.22*local.y-.077*R.x;
  float band=1.-smoothstep(.014,.092,abs(u+.18));
  float scan=.5+.5*cos(local.y*382.);
  light=vec3(.007,.022,.038)+stripe*.053+side*.032+vec3(.08,.12,.14)*band+.026*smoothstep(.26,.58,R.y);
  light+=vec3(.014,.028,.031)*scan+.12*pow(abs(local.x)*2.7,7.);
 }
 if(kind==14.)light=dye*(1.21+.63*(1.-smoothstep(.0,.37,abs(local.x))))+vec3(1.,.61,.21)*exp(-abs(local.y-.432)*86.);

 if(kind==5.){
  float x=local.x-.09,y=local.y-.315;
  float pool=exp(-abs(y)*7.6-x*x*37./(.23+4.*abs(y)));
  light=dye*(.27+.42*pow(.5+.5*cos(local.x*23.),3.))+vec3(.99,.295,.095)*pool*2.08+vec3(.91,.54,.19)*pow(pool,3.);
  light+=vec3(.18,.014,.094)*exp(-abs(local.y+.13)*10.);
 }
 if(kind!=3.&&kind!=8.)light*=.43+.57*smoothstep(-.5,.018,local.y);
 if(kind==1.||kind==5.)light*=.52+.48*smoothstep(.0,.4,wp.y);
 float fade=smoothstep(17.,48.,distance(wp,cameraPosition));
 float alpha=1.;
 if(kind==10.){
  float seam=abs(fract(local.x*3.)-.5);
  float pool=pow(.5+.5*cos(local.x*19.),8.)*exp(-abs(local.y*.85+.19)*3.);
  light=vec3(.066,.013,.077)+.25*dye+vec3(.31,.051,.073)*pool;
  light*=.57+.43*smoothstep(.0,.017,seam);
  light+=vec3(.19,.012,.13)*exp(-abs(local.y+.383)*42.);
 }
 if(kind==16.){
  light=dye*(.31+.32*max(0.,N.y)+.29*max(0.,dot(N,normalize(vec3(.6,.46,.5)))))+.16*stripe+.29*spec;
 }
 if(kind==17.){alpha=.065+.32*rim+.44*stripe+.25*side;light=vec3(.12,.24,.32)+.43*rim+.51*side+.68*stripe;}
 if(kind==6.){alpha=.13+.45*rim+.54*stripe+.48*side;light=vec3(.27,.46,.61)+rim+side+stripe;}
 if(kind==5.||kind==10.)fade*=.49;
 gl_FragColor=vec4(mix(light,vec3(.078,.025,.147),fade),alpha);
 #include <colorspace_fragment>
}`
const planes=art(()=>({rowL:{value:new Float32Array(4*48)},countL:{value:0},mirrorMap:{value:null},projectionN:{value:new T.Matrix4()},deck:{value:0},clockV:{value:0}}))
export function floorFinish(m){
 // Both canvases are opaque except for the original station cutout.
 // Keep its alpha threshold and share one program for the two floor passes.
 m.alphaTest=0
 m.customProgramCacheKey=()=> 'midway-floor'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,planes,{grainN:{value:maps.floor_diff},fiberN:{value:maps.fibre}})
  s.fragmentShader='uniform sampler2D mirrorMap,grainN,fiberN;uniform mat4 projectionN;uniform float deck;uniform vec4 rowL[48];uniform int countL;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','if(diffuseColor.a<.35)discard;').replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>').replace('#include <opaque_fragment>',`
  vec3 w=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
  vec2 st=w.xz;
  float gr=texture2D(grainN,st*.47).r;
  vec2 fiber=texture2D(fiberN,st*.61).rg-.5;
  vec4 q=projectionN*vec4(w.x,deck+clamp(w.y-deck,-.1,4.)*.87,w.z,1.);
  vec2 uvN=.5+.5*q.xy/max(.01,q.w)+.004*fiber;
  vec3 glow=textureLod(mirrorMap,uvN,1.65+gr*2.).rgb;
  glow+=.53*textureLod(mirrorMap,uvN,4.).rgb;
  vec3 spill=vec3(0.);
  vec2 vN=w.xz-cameraPosition.xz;
  for(int i=0;i<48;i++){
   if(i>=countL)break;
   vec4 bulb=rowL[i];
   vec2 beam=bulb.xy-cameraPosition.xz;
   float len2=dot(beam,beam);
   float along=dot(vN,beam)/max(.001,len2);
   vec2 ab=vN-along*beam+fiber*.061;
   float separation=dot(ab,ab);
   float reach=clamp(1.-abs(along-.56)*1.97,.0,1.);
   float lobe=(.024+.021*reach+.021*abs(fiber.x));
   float streak=reach*reach*lobe/(lobe+separation*5.6);
   vec2 diff=bulb.xy-w.xz;
   float near=1./(1.+dot(diff,diff)*3.25);
   vec3 lightN=mix(vec3(1.,.006,.24),vec3(.008,.31,1.),bulb.z);
   spill+=lightN*bulb.w*(.64*streak+.122*near*near);
  }
    vec2 gap=abs(fract(st*.5)-.5);
  vec2 lineN=1.-smoothstep(vec2(.001),.002+fwidth(st*.5),gap);
  float rimN=smoothstep(.18,.76,max(diffuseColor.r,diffuseColor.g));
  float rh=abs(abs(fract(st.x*.879)-.5)+abs(fract(st.y*.879)-.5)-.33);
  float pattern=1.-smoothstep(.004,.012+fwidth(rh),rh);
  float edge=1.-smoothstep(.465,.515,max(abs(uvN.x-.5),abs(uvN.y-.5)));
  vec3 finish=vec3(.025,.009,.054)+diffuseColor.rgb*.261+pattern*vec3(.047,.012,.044);
  finish+=rimN*(vec3(.082,.003,.031)+diffuseColor.rgb*.67);
  finish+=edge*glow*(.148+.14*gr);
  finish+=spill*(.72+.39*gr+.61*fiber.x);
  float edgeLamp=smoothstep(.22,.63,diffuseColor.r)*(1.-smoothstep(.09,.29,diffuseColor.g));
  finish+=edgeLamp*vec3(1.6,.026,.39);
  outgoingLight=finish*(.54+.46*getShadowMask())*(.73+.73*gr+fiber.x*.21)*(1.-.259*max(lineN.x,lineN.y));
  #include <opaque_fragment>`)
 }
 return m
}
function geometry(name,w,h,d,build){
 if(!cache.has(name)){
  const p=new Pattern();build(p)
  const g=p.geo()
  g.scale(1/w,1/h,1/d)
  cache.set(name,g)
 }
 return cache.get(name)
}
export function hall(scene){
 const bank=new Map(),mirror=new T.Scene(),camera=new T.PerspectiveCamera(),flip=new T.Matrix4().makeScale(1,-1,1),invert=new T.Matrix4().makeScale(1,-1,1)
 const mat=new T.ShaderMaterial({uniforms:planes,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide})
 const pane=mat.clone();pane.uniforms=planes;pane.transparent=true;pane.depthWrite=false;pane.side=T.FrontSide
 mirror.background=new T.Color(0x210d31)
 camera.matrixAutoUpdate=false;camera.matrixWorldAutoUpdate=false
 let active=false,target,origin,ground
 const lights=[]
 const previous=scene.onBeforeRender
 scene.onBeforeRender=function(renderer,world,eye,...args){
  previous?.call(this,renderer,world,eye,...args)
  if(!active||!eye.isPerspectiveCamera)return
  art(()=>{
   if(!target)target=new T.WebGLRenderTarget(640,384,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,type:T.HalfFloatType})
   const old=renderer.getRenderTarget()
   const e=eye.matrixWorld.elements
   for(const a of lights){
    const u=a.x-eye.position.x,v=a.z-eye.position.z
    const F=-(u*e[8]+v*e[10]),X=Math.abs(u*e[0]+v*e[2])
    a.inView=Math.min(1,Math.max(0,(F-1)*.62),Math.max(0,(F*eye.aspect*.74+1.16-X)*.83))
    a.weight=a.dist+225*(1-a.inView)
   }
   lights.sort((a,b)=>a.weight-b.weight)
   planes.countL.value=Math.min(48,lights.length)
   const limit=Math.min(225,lights[48]?.weight||225)
   for(let i=0;i<planes.countL.value;i++){
    const {x,z,weight,b,inView}=lights[i]
    planes.rowL.value.set([x,z,b,inView*Math.max(0,Math.min(1,(limit-weight)/28))],4*i)
   }
   planes.deck.value=ground
   flip.elements[13]=ground*2
   camera.matrixWorld.multiplyMatrices(flip,eye.matrixWorld).multiply(invert)
   camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
   camera.projectionMatrix.copy(eye.projectionMatrix)
   planes.projectionN.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   planes.mirrorMap.value=target.texture
   renderer.setRenderTarget(target)
   try{renderer.clear();renderer.render(mirror,camera)}finally{renderer.setRenderTarget(old)}
  })
 }
 function begin(use,eye,y,t){
  active=use;origin=eye;ground=y||0;lights.length=0
  planes.clockV.value=t
  for(const {mesh} of bank.values())mesh.count=0
 }
 function put(k,x,y,z,w,h,d,C,yaw,pitch,roll,M){
  if(!active)return false
  if(k===6&&w===.246&&h===.034){
   const dx=origin.x-x,dz=origin.z-z
   const dist=dx*dx+dz*dz
   if(dist<225)lights.push({x,z,dist,b:(C&255)>((C>>16)&255)?1:0})
  }
  function use(key,build,glass=false,W=w,H=h,D=d){
   if(!bank.has(key))art(()=>{
    const geo=geometry(key,W,H,D,build)
    const mesh=new T.InstancedMesh(geo,glass?pane:mat,512)
    mesh.castShadow=!glass&&key!=="wall"&&!key.startsWith("tube")&&!key.startsWith("lens");mesh.frustumCulled=false;mesh.count=0;scene.add(mesh)
    let image
    if(!glass){
     image=new T.InstancedMesh(geo,mat,1)
     image.instanceMatrix=mesh.instanceMatrix;image.frustumCulled=false;mirror.add(image)
    }
    bank.set(key,{mesh,image})
   })
   const {mesh}=bank.get(key)
   if(mesh.count>=mesh.instanceMatrix.count)return false
   mesh.setMatrixAt(mesh.count++,M)
   return true
  }
  if(k===6&&w===.92&&h===.064&&d===1.8)return use('pad'+C,p=>beat(p,C),false,1,1,1)
  if(k===1&&w===3.23&&h===.39&&d===.658)return use('paddle'+C,p=>flipper(p,C),false,1,1,1)
  if(k===3&&w===2.03&&h===.19&&d===2.03)return use('capsuleBand',p=>{
   p.turned(steel,2,0,0,0,.498,.96,32)
   p.turned(chrome,1,0,0,0,.50,.51,32)
   for(let j=0;j<12;j++)p.ball(ink,0,.497*sin(j*PI/6),0,.497*cos(j*PI/6),.003,.141,.003,6)
  },false,1,1,1)
  if(k===2&&w===2&&h===2&&d===2)return use('shellBall'+C,p=>p.form(C,1,0,0,0,Array.from({length:21},(_,j)=>[-.5*cos(PI*j/20),.5*sin(PI*j/20)]),32),false,1,1,1)
  if(k===3&&w===2.26&&h===.287)return use('stack'+C,p=>coin(p,C===0xffcf37,true),false,1,1,1)
  if(k===3&&w===d&&(Math.abs(h/w-.183/1.02)<.0001||Math.abs(h/w-.203/.89)<.0001))
   return use('coin'+C,p=>coin(p,C===0xffcf37,false),false,1,1,1)
  if(k===2&&w===.68&&h===.96&&d===.68)return use('pin',pin,false,1,1,1)
  if(k===2&&C===0x92b5de&&w===1.9){
   const phase=Math.abs(Math.round(x*3+z*2))%4
   use('pods'+phase,p=>{
    const candy=[0xfd5e6d,0x23dcff,0xffae32,0x55f49a,0xe470ff]
    for(let row=0;row<4;row++){
     const rad=[.11,.22,.30,.325][row],n=[4,8,11,12][row]
     for(let j=0;j<n;j++){
      const a=(j+.36*row)*tau/n,u=rad*cos(a),v=rad*sin(a),h=-.343+row*.119+.018*cos(j*4.21)
      const hue=candy[(j*3+row+phase)%5]
      p.form(hue,16,u,h,v,[[-.079,0],[-.061,.056],[-.024,.079],[.006,.081]],10)
      p.form(0xc7bcb1,16,u,h,v,[[.006,.081],[.045,.068],[.072,.036],[.078,0]],10)
      p.turned(hue,1,u,h+.008,v,.082,.009,10)
     }
    }
    for(let j=0;j<8;j++)p.ball(candy[(j+phase)%5],16,.164*cos(j*.786),.051+.061*sin(j*8.),.164*sin(j*.786),.076)
   },false,1,1,1)
   return use('dome',p=>p.form(0xadcbd8,17,0,0,0,Array.from({length:25},(_,j)=>[-.5*cos(PI*j/24),.5*sin(PI*j/24)]),44),true,1,1,1)
  }
  if(k===2&&C===0x92b5de&&w===h&&w===d)return use('marble',pearl,false,1,1,1)
  if(k===3&&w===.84&&h===.37)return use('claw',p=>head(p,C),false,1,1,1)
  if(k===1&&(w===.158&&h===.724||w===.122&&h===.804))return use('hook'+C,p=>joint(p,C),false,1,1,1)
  if(k===4&&(w===9.47||w===9.42))return use('arch'+C,p=>gate(p,C,w===9.42),false,1,1,1)
  if(k===3&&(w===2.16&&h===1.41||h===.167&&w===d||w===1.23&&h===.29))return use('plinth'+C,p=>plinth(p,C),false,1,1,1)
  if(k===6&&w===.13&&h===7&&d===.22){
   // End each illuminated sign carrier in a ferrule at top-of-cabinet
   // height. The original foot and upper sign are in their world positions.
   return use('pillarCase'+C,p=>{
    p.box(ink,1,0,1.22,0,.123,4.55,.19,.046)
    for(const s of sides){
     p.box(steel,2,s*.055,1.22,0,.016,4.54,.178)
     p.box(C,3,0,1.22,s*.094,.084,4.46,.018)
    }
    for(const dy of [-3.442,-1.009,.563,3.44])p.box(steel,2,0,dy,0,.13,.104,.22)
    p.box(C,3,0,-1.073,0,.089,.029,.146)
   })
  }
  if(k===1&&w===1.5&&h===2.44&&d===1.34){
   const n=Math.abs(Math.floor(x*3.7+z*2.88))%4
   return use('cab'+n,p=>cabinet(p,n))
  }
  if(k===1&&(w===1.25&&h===1.14&&d===.16||w===1.48&&h===.23&&d===.65)||
     k===6&&(w===1.28&&h===.12&&d===.05||w===.19&&h===.14&&d===.02)||
     k===7&&w===.1&&h===.08&&d===.1||k===3&&w===.06&&h===.24&&d===.06||
     k===2&&w===.18&&h===.18&&d===.18)return true
  if(k===0&&h===7.34&&d===.21)return use('upperPanel',p=>{
   p.box(0x451739,10,0,0,0,4,h,.176)
   for(const q of sides){
    p.box(steel,2,0,-2.901,q*.088,4,.068,.031)
    p.box(0xff474b,3,0,-2.842,q*.092,4,.033,.018)
    for(let j=-1;j<=1;j++)p.box(ink,1,j*1.33,0,q*.094,.068,h,.02)
   }
  },false,4,h,d)
  if(k===0&&h===7.3&&d===.21)return use('wall',wall,false,4,h,d)
  if(k===0&&h===1.23&&d===.35||k===1&&w===.24&&h===7.24&&d===.52)
   return use('post'+h,p=>{
    p.box(0x35132c,1,0,0,0,w,h,d,.044)
    for(const s of sides){
     p.box(steel,2,0,-h*.41,.49*d*s,w,.047,.021)
     if(k===1)for(const yy of [-2.4,2.63])p.ball(bronze,2,0,yy,s*.253,.043,.043,.017)
    }
   })
  if(k===1&&w===2.173&&h===1.49&&d===1.533||k===1&&w===2.8&&h===2.4&&d===2.8)
   return use('desk'+w,p=>desk(p,w,h,d))
  if(k===6&&(w===2.22&&d===1.566||w===3.03&&d===3.03))
   return use('lid'+w+C,p=>{
    p.box(0xcf1d53,13,0,-.006,0,w-.016,h-.012,d-.016,.044)
    for(const s of sides)for(const t of sides){
     p.box(steel,2,s*(w/2-.116),-.003,t*(d/2-.117),.226,h,.228,.033)
     p.ball(bronze,2,s*(w/2-.1),h*.46,t*(d/2-.095),.031,.009,.031,8)
    }
    p.box(C,3,0,-h*.31,0,w,h*.135,d,.015)
   })
  if(k===1&&w===.47&&h===.451&&d===2.47)return use('rail',p=>chassis(p,pink))
  if(k===3&&w===.908&&h===.522)return use('disc',bumper)
  if(k===3&&w===.935&&h===.072)return true
  if(k===0&&Math.abs(w-.218*2.28)<.00001&&Math.abs(h-.347*2.28)<.00001){
   use('shell',p=>p.turned(0xddeeff,6,0,.058,0,.222,.426,24),true,w,h,.37)
   return use('kiosk'+C,p=>globe(p,C),false,w,h,.37)
  }
  if(k===0&&Math.abs(d-.02*2.28)<.000001&&(Math.abs(w-.18*2.28)<.00001||Math.abs(w-.023*2.28)<.00001))return true
  if(k===7&&(w===.249||w===.102||w===.24||w===.178||w===.173))
   return use('lens'+w+C,p=>{
    if(w===.102){p.ball(C,3,0,0,0,.5,.5,.5,12);return}
    p.ball(steel,2,0,0,0,.5,.5,.298)
    p.ball(C,7,0,0,-.139,.421,.421,.36,14)
    p.ball(0xfff5e7,3,-.117,.153,-.449,.089,.077,.028,7)
   },false,1,1,1)
  if(k===6&&(w===.246||w===.32||h===.08&&d===.39||h===.12&&d===.44))
   return use('tube'+C+(w===.246),p=>{
    p.box(0x51233b,2,0,0,0,1,.89,.948,.086)
    p.box(C,3,0,0,0,.926,1.,1.,.062)
   },false,1,1,1)
  return false
 }
 function end(){
  for(const {mesh,image} of bank.values()){
   mesh.visible=!!mesh.count
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
   if(image){image.visible=mesh.visible;image.count=mesh.count}
  }
 }
 return {begin,put,end}
}
