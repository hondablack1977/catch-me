// Open-water fauna, separate from the tactile creatures in reef.js.
// One indexed, vertex-coloured surface per animal, in metres. +X points to its nose.
import * as T from 'three'
import {profile} from './ocean.mjs'
const {sin,cos,PI,abs,min,max,pow}=Math,tau=2*PI
const v=(...a)=>new T.Vector3(...a),mix=(a,b,t)=>a+(b-a)*t
const ink=0x07162d,pearl=0xe1fcfa,ice=0x88ddea,lamp=0x63ffef
function sculpt(){
 const xyz=[],rgb=[],indices=[],glow=[]
 const c=new T.Color()
 function grid(n,m,point,wrap=true){
  const start=xyz.length/3
  for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
   const [x,y,z,color,light=0]=point(i/n,j/(wrap?m:m-1),i,j)
   xyz.push(x,y,z);c.set(color);rgb.push(c.r,c.g,c.b);glow.push(light)
   if(i<n&&(wrap||j<m-1)){
    const a=start+i*m+j,b=start+i*m+(j+1)%m
    indices.push(a,b,a+m,b,b+m,a+m)
   }
  }
 }
 function oval(x,y,z,a,b,d,color,light=0,n=12){
  grid(n/2,n,(u,s)=>{
   const q=PI*(u-.5),r=cos(q)
   return [x+a*r*cos(s*tau),y+b*sin(q),z+d*r*sin(s*tau),color,light]
  })
 }
 // Tapered curved spine. Radius is interpolated at the same parameter as its centre.
 function tube(points,radii,color,light=0,n=16,m=8){
  const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)))
  const {normals,binormals}=curve.computeFrenetFrames(n,false)
  const path=curve.getSpacedPoints(n)
  grid(n,m,(u,t,i)=>{
   const j=u*(radii.length-1),k=Math.floor(j),r=mix(radii[k],radii[k+1]??radii[k],j-k)
   const p=path[i].clone().addScaledVector(normals[i],cos(t*tau)*r).addScaledVector(binormals[i],sin(t*tau)*r)
   return [p.x,p.y,p.z,typeof color==='function'?color(u,t):color,light]
  })
 }
 // Cross sections from tail to muzzle, each [x, midline, height radius, half width].
 function hull(rows,paint){
  grid(rows.length-1,48,(u,s,i)=>{
   const [x,y,h,w]=rows[i],a=cos(tau*s),b=sin(tau*s)
   return [x,y+h*a,w*b,paint(x,a,b)]
  })
 }
 function fin(rows,color,edge=color){
  grid(rows.length-1,12,(u,s,i)=>{
   const [x,y,z,len,width,vertical]=rows[i]
   return [x+len*cos(s*tau),y+(vertical?0:width*sin(s*tau)),z+(vertical?width*sin(s*tau):0),u>.84?edge:color]
  })
 }
 function eye(x,y,z,r,iris=0xf4b653){
  for(const j of [-1,1]){
   oval(x,y,j*z,r*1.21,r,.54*r,ink)
   oval(x+.08*r,y,j*(z+.22*r),r*.95,r*.91,r*.49,iris)
   oval(x+.2*r,y,j*(z+.43*r),r*.69,r*.74,r*.39,ink)
   oval(x+.45*r,y+.31*r,j*(z+.77*r),r*.21,r*.2,r*.12,pearl,1)
  }
 }
 function build(){
  const g=new T.BufferGeometry()
  for(const [key,arr,size] of [['position',xyz,3],['color',rgb,3],['glow',glow,1]])g.setAttribute(key,new T.Float32BufferAttribute(arr,size))
  g.setIndex(indices);g.computeVertexNormals()
  return g
 }
 return {grid,oval,tube,hull,fin,eye,build}
}
function swimmer(kind){
 const {hull,fin,tube,eye,oval,build}=sculpt()
 const orca=kind==='orca',shark=kind==='shark',hump=kind==='humpback'
 const back=orca?0x09142c:shark?0x536e87:hump?0x263958:0x315777
 const side=orca?0x122741:shark?0x94b0be:hump?0x435c74:0x508a9e
 hull([[-10,.15,.06,.05],[-9,.11,.48,.43],[-8,.09,.54,.57],[-6,0,.81,.85],[-4,0,1.33,1.3],[-2,0,1.84,1.75],[0,0,2.18,2.04],[2,.04,2.35,2.2],[4,0,2.34,2.23],
  ...(shark?[[5.5,0,2.1,1.94],[7,.04,1.62,1.47],[8.3,.27,1.03,1],[9.6,.45,.46,.48],[10,.42,.06,.04]]:
   orca?[[6,.02,2,1.86],[7.3,-.18,1.45,1.44],[8.1,-.45,.89,.99],[8.5,-.51,.14,.18]]:
    [[5.5,-.12,2.21,2.11],[7,-.22,1.93,1.87],[8.7,-.27,1.49,1.56],[9.65,-.23,1.04,1.1],[10.04,-.16,.51,.64],[10.16,-.14,.04,.06]])],
   (x,y)=>y<(-.33+.09*sin(x*1.1)+(orca&&x<0?.4*cos((x+3)*.81):0))?pearl:y>.48?back:side)
 const dh=orca?4.85:shark?3.02:.88,bx=shark?0:orca?-.9:-3
 fin([[bx,1.24,0,1.83,.35,1],[bx-.15,2,0,1.22,.27,1],[bx-.5,2+dh*.41,0,.71,.17,1],[bx-.91,2+dh*.84,0,.28,.073,1],[bx-1.23,2+dh,0,.01,.01,1]],back)
 for(const j of [-1,1]){
  if(shark){
   fin([[-8.73,0,0,.81,.5,1],[-9.1,1.5*j,0,.84,.28,1],[-9.96,2.96*j,0,.58,.15,1],[-11.34,(j===1?4.85:3.84)*j,0,.04,.02,1]],back,side)
   for(let i=0;i<5;i++)tube([[4.1+i*.37,.82,j*(2.11-i*.06)],[4+i*.37,.15,j*(2.26-i*.069)],[4.19+i*.37,-.61,j*(2.14-i*.071)]],[.015,.094,.023],ink)
   // Recessed grin follows the conical muzzle on both flanks.
   const depth=x=>1.48-.359*(x-7)
   const lip=[]
   for(let i=0;i<=16;i++){
    const x=5.7+i*.21
    lip.push([x,-.51+.071*(x-7)**2,j*depth(x)])
   }
   tube(lip,[.028,.31,.41,.34,.04],0x36182c,0,32,12)
   for(let k=0;k<10;k++){
    const x=6.13+k*.265,h=1-.39*(x-7.34)**2,y=-.51+.071*(x-7)**2
    for(const sign of [-1,1])tube([[x,y+.27*h*sign,j*(depth(x)+.29*h)],[x-.072,y+.015*sign,j*(depth(x)+.454*h)]],[.124*h,.005],pearl,.15,3,6)
   }
  }else{
   fin([[-9,0,j*.08,1.03,.36],[-9.34,-.1,j*1.5,1.38,.3],[-9.71,.12,j*3.14,1.19,.24],[-10.25,.49,j*4.42,.76,.18],[-11.46,.82,j*5.37,.045,.03]],back,ice)
   if(orca){
    oval(4.41,.55,j*2.065,1.29,.57,.23,pearl)
    oval(-1.67,1.16,j*1.28,1.04,.52,.21,0x7695ae)
   }else{
    tube([[4,-.49,j*2.17],[6,-.34,j*2.07],[8,-.3,j*1.75],[9.62,-.2,j*1.19],[10.16,-.14,0]],[.071,.115,.087,.065,.015],ink)
    for(let k=0;k<8;k++){
     const a=.22+k*.159
     tube([[.81,-2.31*sin(a),j*2.17*cos(a)],[4.4,-2.37*sin(a),j*2.23*cos(a)],[7,-.22-1.96*sin(a),j*1.92*cos(a)],[9.5,-.23-1.13*sin(a),j*1.23*cos(a)]],[.012,.039,.026,.009],0x4d8a9d,0,14,5)
    }
    for(let k=0;k<24;k++){
     const x=1.75+2.56*cos(k*8.37),a=.73+.52*cos(k*1.19)
     oval(x,(2.17+.05*x)*sin(a),j*(2.04+.043*x)*cos(a),.13+.09*sin(k),.055,.056,hump?0x9bbab9:0x80bcc3,0,6)
    }
   }
  }
  const w=hump?9:shark?6.2:5.5
  fin([[2.5,-.51,1.64*j,1.36,.38],[1.76,-.84,2.54*j,1.37,.32],[.32,-1.26,.75*w*j,1.06,.24],[-1.28,-1.73,.93*w*j,.66,.18],[-2.51,-1.94,j*w,.02,.01]],hump?pearl:side,orca?ink:pearl)
 }
 eye(shark?7.13:orca?6.31:4.76,shark?.35:orca?-.09:-.21,shark?1.43:orca?1.76:2.2,shark?.306:.271,shark?ink:0x94e0e4)
 return build()
}
function mola(){
 const {hull,oval,tube,eye,fin,build}=sculpt()
 hull([[-3.63,0,2.17,.03],[-3.03,0,3,.55],[-2,0,3.48,.84],[0,0,3.6,1.22],[2,0,3.29,1.03],[3.1,0,2.6,.83],[3.94,-.1,1.12,.63],[4.16,-.23,.51,.11]],(x,y)=>y<-.49?0xf7eac2:y>.42?0x4b6d8a:0x9cbac2)
 for(const j of [-1,1]){
  fin([[-1.49,j*2.51,0,1.67,.44,1],[-1.57,j*3.88,0,1.08,.24,1],[-1.99,j*5.93,0,.76,.16,1],[-2.76,j*7.18,0,.41,.11,1],[-3.2,j*7.51,0,.06,.04,1]],0x3e597c,0x9dc8ce)
  for(let i=-4;i<=4;i++)oval(-3.39+.016*i*i,i*.52,0,.43,.49,.15,0x86a9af)
  for(let i=0;i<36;i++){
   const x=-.61+2.31*cos(2.41*i),y=2.48*sin(5*i),z=(1.21-.15*abs(x))*Math.sqrt(1-(y/3.5)**2)
   oval(x,y,j*z,.14,.17,.082,0xcee1d5,0,6)
  }
  tube([[.85,.32,1.15*j],[.58,-.25,1.21*j],[.76,-1.1,j*1.15]],[.018,.09,.019],ink)
  fin([[.28,-.51,1.09*j,.17,.41],[-.28,-.45,1.6*j,.73,.41],[-1.1,-.54,j*2.21,.46,.22],[-1.68,-.51,2.38*j,.04,.04]],0x456985)
 }
 eye(2.91,.95,.83,.39,0xffc666)
 oval(4.02,-.26,0,.32,.45,.51,0xf9b57a)
 oval(4.16,-.26,0,.26,.29,.45,ink)
 return build()
}
function medusa(){
 const {tube,grid,oval,build}=sculpt()
 function dome(u,t){
  const a=t*tau,b=u*1.71,r=5.8*sin(b)*(1+.024*cos(16*a)*u)
  return [r*cos(a),4.72*cos(b)+.22*sin(16*a)*u**5,r*sin(a)]
 }
 grid(27,96,(u,t)=>[...dome(u,t),u>.94?0xffd7a4:u>.88?0xfb6498:0x9650e9,.44])
 for(let j=0;j<24;j++){
  const a=tau*j/24,phase=sin(32*j)
  const spoke=Array.from({length:15},(_,k)=>dome(k/14,j/24))
  tube(spoke,[.015,.039,.072],j%2?0x9cd9ff:0xffecf9,1.2,22,5)
  const slim=j%3!==0
  const thread=Array.from({length:27},(_,k)=>{
   const u=k/26,r=(slim?5.55:2.82)*(1-.29*u)+.41*sin(11*u+a)
   return [r*cos(a)+.53*sin(13*u),-.47-u*(slim?8.8+3*phase:12.61+2.17*phase),r*sin(a)+.45*cos(17*u+a)]
  })
  tube(thread,slim?[.075,.046,.019]:[.71,.49,.51,.3,.19,.023],(u,t)=>slim?0x7feeff:cos(t*tau+u*29)>.23?0xffc5ef:0xdb5daf,slim?1:.51,28,7)
  for(let k=0;k<4;k++){
   const [x,y,z]=dome(.55+.094*k,(j+.53)/24)
   oval(x,y,z,.083,.082,.091,pearl,1.5,6)
  }
 }
 return build()
}
function kraken(){
 const {tube,oval,build}=sculpt()
 oval(-.8,3.21,-1.06,4.51,5.63,4.46,0xc2354f,0,32)
 oval(0,1.19,.41,4.49,3.5,3.94,0xeb5637,0,32)
 for(let j=0;j<8;j++){
  const a=(j+.45)*PI/4,s=cos(a),c=sin(a)
  // Eight different swept arms. The front pair curl back over the reef.
  const up=j%3===0?1:-1,h=1.9*sin(j*4.4)
  const points=[[s*1.74,.32,c*1.64],[s*4,-1.2,c*4],[s*6,-3.11+h,c*5.54],[s*8,-3.8+h+.9*up,c*7.58],[s*10.44,-3.2+h+up*3.94,c*9.61],[s*12.18,-3+h+up*4.63,c*10],[s*13.09,-3+h+up*3.12,c*10.33],[s*11.86,-3+h+up*2.44,c*9.84]]
  const radii=[1.67,1.61,1.29,1.04,.83,.61,.35,.21,.05]
  tube(points,radii,(u,t)=>cos(t*tau+u*4+j)>.65?0xff9864:0xdf4632,0,44,14)
  const path=new T.CatmullRomCurve3(points.map(p=>v(...p))).getSpacedPoints(20)
  for(let k=4;k<19;k++){
   const p=path[k],f=k/20*8,b=Math.floor(f),r=mix(radii[b],radii[b+1],f-b)
   const tangent=path[k+1].clone().sub(path[k-1]).normalize()
   const sideAxis=v(0,-.4,.9).cross(tangent).normalize()
   const out=tangent.clone().cross(sideAxis)
   for(const side of [-1,1]){
    const {x,y,z}=p.clone().addScaledVector(sideAxis,r*.35*side).addScaledVector(out,r*.9)
    oval(x,y,z,r*.27,r*.28,r*.15,0xffd3a0,.1,8)
    oval(x+out.x*r*.107,y+out.y*r*.107,z+out.z*r*.107,r*.14,r*.16,r*.082,0x9f304a,0,6)
   }
  }
 }
 for(const j of [-1,1]){
  oval(2.46*j,2.22,3.35,1.65,1.61,1.32,0xfa7542)
  oval(2.46*j,2.12,4.06,1.21,1.02,.76,0xffd865,.34)
  oval(2.46*j,2.11,4.74,.91,.29,.19,ink)
  oval(2.46*j-.38,2.38,4.83,.15,.13,.06,pearl,1)
 }
 for(let i=0;i<34;i++){
  const a=i*2.4,b=.46+.84*sin(i*3.7),s=.21+.11*sin(i*.9)
  oval(-.8+4.48*cos(a)*cos(b),3.21+5.61*sin(b),-1.06+4.45*sin(a)*cos(b),s,s,s,0xff8849)
 }
 return build()
}
function angler(){
 const {hull,fin,tube,eye,oval,build}=sculpt()
 hull([[-5,0,.1,.14],[-4,.22,.54,.5],[-2.3,.04,1.22,1.03],[-1,0,2.14,1.84],[.9,.14,2.69,2.36],[2,.16,2.36,2.16],[3.62,-.01,1.36,1.5],[4,-.2,.05,.02]],(x,y)=>y<-.62?0x603d68:0x272047)
 fin([[-4.16,.16,0,.27,.34,1],[-4.88,.89,0,.94,.18,1],[-5.99,1.58,0,.07,.07,1]],0x615eae)
 fin([[-4.16,0,0,.27,.34,1],[-4.88,-.89,0,.94,.18,1],[-5.99,-1.58,0,.07,.07,1]],0x615eae)
 for(const j of [-1,1]){
  oval(2.76,-.49,1.72*j,1.99,1.16,.74,0x7b366a)
  oval(2.87,-.45,1.81*j,1.79,.99,.78,0x100d23)
  for(let i=-4;i<=4;i++)for(const a of [-1,1]){
   const h=Math.sqrt(1-(i/5)**2),x=2.94+.33*i
   tube([[x,-.49+a*h, j*(1.93+.37*h)],[x-.19,-.52+a*.18,j*(1.93+.67*h)]],[.139,.009],0xa9ffed,.43,4,6)
  }
  for(let i=0;i<10;i++)oval(.38-.47*i,-.6+.042*i,j*(2.28-.2*i),.082,.086,.078,lamp,1.73,6)
 }
 eye(2.19,1.46,1.82,.69,0x86fdef)
 tube([[.4,2.4,0],[1.28,4.67,0],[3.55,5.04,0],[5,3.02,0]],[.19,.108,.069,.13],0x5edfec,.76)
 oval(5,2.89,0,.56,.71,.57,lamp,2.6)
 return build()
}
function ribbon(){
 const {grid,hull,tube,eye,oval,build}=sculpt()
 const rows=[]
 for(let i=0;i<=32;i++){
  const u=i/32
  rows.push([-11+17*u,0,.055+.99*u**.74,.04+.38*u])
 }
 rows.push([6.68,-.09,.88,.39],[7.29,-.26,.58,.31],[7.57,-.42,.16,.07])
 hull(rows,(x,y)=>y>.57?0x406ba1:y<-.47?0xd5fafa:0x87bfd3)
 grid(100,5,(u,s)=>[-11+17.44*u,.026+u**.74+(.23+.27*u+.064*sin(135*u))*s,0,0xfd365c,.26],false)
 for(let j=0;j<5;j++){
  tube([[5.2+j*.25,.81,0],[5+j*.12,1.39+.26*j,.17],[3.1-j*.34,1.85+.24*j,.17],[1-j*.54,1.35+.25*j,0]],[.071,.057,.034,.021],0xff4255,.47)
 }
 for(let k=0;k<27;k++)for(const j of [-1,1]){
  const u=.28+.67*k/27
  oval(-11+17*u,.17*sin(k*3.7),j*(.033+u*.38),.079,.13,.032,k%4?0x24519a:lamp,k%4?0:1,6)
 }
 eye(6.28,.19,.394,.29,0xfbd051)
 return build()
}
function lanterns(){
 const {grid,oval,fin,build}=sculpt()
 grid(8,10,(u,t)=>[(u-.5)*1.72,.31*sin(u*PI)*cos(t*tau),.19*sin(u*PI)*sin(t*tau),t>.27&&t<.73?0x8ededf:0x3c6d9b])
 for(const j of [-1,1]){
  fin([[-.7,0,0,.15,.085,1],[-.95,.19*j,0,.19,.05,1],[-1.26,.41*j,0,.018,.008,1]],0x4ed9df)
  oval(.44,.057,j*.148,.09,.091,.066,0xc6fffd,1,6)
  for(let i=-2;i<=1;i++)oval(i*.2,-.085,.182*j,.051,.052,.057,lamp,1.63,6)
 }
 return build()
}
// Body waves travel from the peduncle into the flukes. All attached markings,
// teeth, photophores and suckers share the motion of the underlying surface.
const vs=`
attribute float glow;
attribute vec3 color;
uniform float clock,mode;
varying vec3 pos,norm,tint,local;
varying float light;
void main(){
 vec3 p=position;
 float t=clock;
 float tail=smoothstep(0.,11.,-p.x);
 if(mode==1.)p.y+=tail*1.65*sin(t*1.79+p.x*.37);
 if(mode==2.)p.z+=tail*2.12*sin(t*3.3+p.x*.46);
 if(mode==6.)p.y+=sin(p.x*.57+t*2.31)*(.68-.078*p.x);
 if(mode==3.)p.z+=sin(2.*t+p.y*.38)*smoothstep(2.5,7.5,abs(p.y));
 if(mode==4.){
  float wave=sin(t*1.65-.31*p.y);
  p.xz*=1.+.092*wave;
  p.y+=.44*sin(t*1.65+.61*p.y);
  p.x+=smoothstep(.5,10.,-p.y)*1.44*sin(1.78*t+p.y*.65+p.z*.39);
 }
 if(mode==5.){
  float arm=smoothstep(3.1,12.,length(p.xz));
  p.y+=arm*1.89*sin(t*1.39+length(p.xz)*.48+atan(p.x,p.z)*3.);
  p.x+=arm*1.03*cos(t*1.19+p.z*.73);
 }
 #ifdef USE_INSTANCING
  p.z+=.38*sin(t*6.+instanceMatrix[3].x+p.x*2.)*smoothstep(.0,1.,-p.x);
  p.y+=.37*sin(t*1.7+instanceMatrix[3].z*.69);
  p=(instanceMatrix*vec4(p,1.)).xyz;
 #endif
 local=p;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 pos=mv.xyz; norm=normalMatrix*normal; light=glow; tint=color;
 // The panoramic layer stays behind the chase corridor, including the lock-on camera.
 gl_Position=projectionMatrix*mv;
 gl_Position.z=projectionMatrix[3].z/1.45-projectionMatrix[2].z*gl_Position.w;
}`
const fs=`
uniform float clock,mode,visibility;
uniform vec3 haze;
varying vec3 pos,norm,tint,local;
varying float light;
void main(){
 vec3 eye=normalize(-pos);
 vec3 N=normalize(norm);
 if(dot(N,eye)<0.)N=-N;
 float rim=pow(1.-clamp(dot(N,eye),0.,1.),3.);
 float key=max(dot(N,normalize(vec3(-.45,.88,.21))),0.);
 float caustic=sin(local.x*1.6+sin(clock+local.z)*1.64+clock*.86)+sin(local.z*2.5+local.y*1.69+sin(local.x*1.34-clock));
 float w=pow(max(0.,1.-abs(caustic)*.91),5.);
 vec3 col=tint*(vec3(.37,.59,.79)+key*.76+light*1.17)+vec3(.24,.86,1.)*(.14*key*w+rim*.22);
 if(mode==4.) col+=vec3(.06,.20,.41)*rim;
 float d=length(pos);
 float alpha=visibility*(1.-smoothstep(22.,47.,d))*smoothstep(5.,10.,-pos.z);
 if(alpha<.01)discard;
 gl_FragColor=vec4(mix(haze,col,.94-.35*smoothstep(12.,32.,d)),alpha);
 #include <colorspace_fragment>
}`
function rays(){
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  uniforms:{clock:{value:0},haze:{value:new T.Color()},deep:{value:0}},
  vertexShader:`varying vec3 dir;
   void main(){ dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform float clock,deep;uniform vec3 haze;varying vec3 dir;
   void main(){
    vec3 d=normalize(dir);
    float h=smoothstep(-.67,.91,d.y);
    float x=atan(d.x+.24,d.z-.17);
    float ray=sin(17.*x+.34*clock+1.45*sin(5.*x))+.46*sin(33.*x-.32*clock)+.24*cos(59.*x+.6*clock);
    float sun=pow(max(0.,dot(d,normalize(vec3(-.24,.94,.17)))),9.);
    vec3 col=haze*(.59+.62*h)+vec3(.08,.68,.73)*(h*h*(.18+.096*ray)+.61*sun)*(1.-.59*deep);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`})
 const dome=new T.Mesh(new T.SphereGeometry(96,40,22),mat)
 dome.renderOrder=-50
 return dome
}
const animals={
 blue:[1,()=>swimmer('blue')],humpback:[1,()=>swimmer('humpback')],orca:[1,()=>swimmer('orca')],
 shark:[2,()=>swimmer('shark')],mola:[3,mola],jelly:[4,medusa],octopus:[5,kraken],angler:[2,angler],ribbon:[6,ribbon]
}
// Each channel has independent sightlines. Use the tangent at the encounter,
// never the player's current heading: you can turn away or look back at a passing giant.
const scenes={
 2:['humpback','mola','blue'],3:['orca','blue','orca'],4:['mola','shark','mola'],
 5:['shark','orca','shark'],6:['jelly','jelly','jelly'],7:['humpback','orca','mola'],
 11:['shark','blue','ribbon'],12:['ribbon','jelly','angler'],13:['ribbon','shark','humpback'],
 14:['octopus','octopus','octopus'],15:['angler','jelly','ribbon'],16:['blue','humpback','blue'],17:['orca','mola','humpback']
}
const size={blue:1.78,humpback:1.37,orca:1.05,shark:.93,mola:1.06,jelly:1.22,octopus:1,angler:1.24,ribbon:1.23}
const smooth=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
function material(mode){
 return new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,transparent:true,
  forceSinglePass:true,uniforms:{clock:{value:0},visibility:{value:1},mode:{value:mode},haze:{value:new T.Color()}}})
}
export function openOcean(scene){
 const group=new T.Group(),dome=rays(),bank=new Map()
 scene.add(group);group.add(dome)
 const dummy=new T.Object3D(),school=new T.InstancedMesh(lanterns(),material(0),96)
 group.add(school);school.frustumCulled=false
 function model(kind,index){
  if(!bank.has(kind))bank.set(kind,{geometry:animals[kind][1](),copies:[]})
  const {geometry,copies}=bank.get(kind)
  if(!copies[index]){
   const mesh=new T.Mesh(geometry,material(animals[kind][0]))
   copies[index]=mesh;group.add(mesh)
  }
  return copies[index]
 }
 function illuminate(mesh,t,amount){
  const u=mesh.material.uniforms
  u.clock.value=t;u.visibility.value=amount;u.haze.value.copy(scene.fog.color)
  mesh.visible=true
 }
 return function render(r,g,cam,active){
  group.visible=active
  if(!active)return 0
  const {i,k,m}=r.nav,path=r.course.zones[i].paths[k],now=g.time,deep=i>=11
  for(const obj of group.children)obj.visible=false
  dome.position.copy(cam.position);dome.visible=true
  const sky=dome.material.uniforms
  sky.clock.value=now;sky.haze.value.copy(scene.fog.color);sky.deep.value=deep?1:0
  let shadow=0
  const fraction=m/path.len
  const id=min(2,Math.floor(max(0,fraction)*3)),kind=scenes[i][id]
  const centre=(id+.5)/3,s=(fraction-centre)*6
  const anchor=path.point(path.len*centre),yaw=anchor.yaw,U=sin(yaw),V=cos(yaw)
  const resting=kind==='jelly'||kind==='octopus',fast=kind==='shark'||kind==='orca'
  const direction=(i+id+k)%2?1:-1,t=now+i*3+id
  const height=6-profile(i,k,centre)
  // Quiet stretches leave the exit and transition back to dry land clear.
  const quiet=(i===7&&id===2)||(i===3&&id===1)||(i===5&&id===1)||(i===17&&id>0)
  const fade=quiet?0:smooth((1-abs(s))*3.6)*(1-.92*(r.flight?.zoom||0))
  function place(obj,x,y,z){
   obj.position.set(anchor.x+V*x+U*z,height+y,anchor.z-U*x+V*z)
  }
  if(fade>.001){
   const schoolmates=kind==='jelly'||kind==='orca'||kind==='mola'||kind==='ribbon'?2:kind==='blue'?1:0
   for(let j=0;j<=schoolmates;j++){
    const mesh=model(kind,j)
    const scale=size[kind]*(j ? .48-.09*j : 1)*(kind==='jelly'&&id===1?.71:kind==='octopus'&&id===1?1.22:1)
    const across=resting?2.4:fast?15:kind==='mola'?6:10
    const x=direction*(s*across-j*8+sin(t*.59+j)*2.1+(resting?-4.7:0))
    const y=(kind==='jelly'?4.3:kind==='octopus'?-.7:kind==='angler'?.17:kind==='blue'?4.14:2.37)+sin(t*1.06+j)*.76+(j===1?-4.5:j===2?4:0)
    const z=(kind==='octopus'?17:kind==='angler'?10:kind==='mola'?11.4:kind==='shark'?12.7:14.4)-(fast?4.2:1.7)*sin(PI*s)+j*3
    place(mesh,x,y,z)
    mesh.scale.setScalar(scale)
    mesh.rotation.set(.064*sin(t),yaw+(kind==='octopus'?PI:direction<0?PI:0)+(resting?.1:direction*(fast?.55:.24))+.15*sin(t*.84),resting?.063*sin(t):.143*cos(t*.9+j),'YXZ')
    illuminate(mesh,t+j,fade)
   }
   if(kind==='blue'||kind==='humpback'||kind==='orca')shadow=fade*smooth(1-abs(s-.28)*1.6)
  }
  // Two shoals of lanternfish in a turning current. Each school is one GPU draw.
  school.position.set(r.p.x,r.p.y,r.p.z)
  const n=deep?96:i===4?76:32
  for(let j=0;j<n;j++){
   const a=j*2.39996,pack=j%3,turn=now*.26+2.094*pack
   const d=14+2.5*sin(a*2)+cos(j*57),angle=turn+.55*cos(a)
   dummy.position.set(d*cos(angle),2+4.1*sin(turn*2)+1.7*cos(a*2)+sin(j*7),d*sin(angle))
   dummy.rotation.set(0,-angle-PI/2,.13*sin(a+now))
   dummy.scale.setScalar((deep?.92:.65)*(.79+.32*sin(45*j)))
   dummy.updateMatrix();school.setMatrixAt(j,dummy.matrix)
  }
  school.count=n;school.instanceMatrix.needsUpdate=true
  illuminate(school,now,.93)
  return shadow
 }
}
