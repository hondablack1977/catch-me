import * as T from 'three'
import {art} from 'hq-profiles'
const {sin,cos,PI}=Math, gold=0xe9a138, amber=0xfbd77c, cream=0xffe6af
const uniforms=art(()=>({saucerTex:{value:null},cupVP:{value:new T.Matrix4()},cupN:{value:0},cupXY:{value:new Float32Array(24*3)}}))
export function ceramic(m){
 const former=m.onBeforeCompile
 m.onBeforeCompile=function(s,...args){
  former.call(this,s,...args)
  Object.assign(s.uniforms,uniforms)
  s.fragmentShader='uniform sampler2D saucerTex;uniform mat4 cupVP;uniform vec3 cupXY[24];uniform int cupN;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',`
   if(rideId==2.&&kind==9.&&n.y>.7){
    vec2 delta=q.xz-vec2(0.,21.*floor(q.z/21.)+10.5);
    float theta=atan(delta.x,delta.y),rho=length(delta);
    float edgeC=rho+.253*cos(12.*theta);
    float bandC=min(abs(edgeC-5.43),abs(edgeC-5.59));
    float scallop=1.-smoothstep(.028,.063,bandC);
    float stripe=pow(max(.0,cos(theta*12.)),34.);
    float seamC=1.-smoothstep(.0,.019,abs(fract(theta*3.81972)-.5));
    float stain=noiseR(delta*36.)*.05+.09*cloudR(delta*2.);
    vec3 glaze=mix(vec3(.517,.093,.123),vec3(.664,.201,.203),stain+.24*cos(12.*theta)+.04*stripe);
    glaze=mix(glaze,vec3(.59,.321,.226)*(.78+stain-.29*seamC),smoothstep(5.53,5.58,edgeC));
    glaze=mix(glaze,vec3(.89,.477,.097),scallop);
    diffuseColor.rgb=glaze;
    totalEmissiveRadiance=.098*shine;
    roughnessFactor=.233;
   }
   #include <lights_physical_fragment>`)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   if(rideId==2.&&kind==9.&&n.y>.7){
    ${film}
   }
   #include <opaque_fragment>`)
 }
}
const film=`
vec4 rp=cupVP*vec4(q,1.);
vec2 stC=rp.xy/max(.1,rp.w)*.5+.5;
float aoC=1.;
for(int k=0;k<24;k++){
 if(k>=cupN)break;
 vec2 d=q.xz-cupXY[k].xy;
 float lift=clamp(1.-abs(q.y-cupXY[k].z+.064)*.92,.0,1.);
 aoC=min(aoC,1.-lift*(.54*exp(-1.94*dot(d,d))+.28*exp(-.77*dot(d-vec2(.36,-.27),d-vec2(.36,-.27)))));
}
float gloss=.51+.16*cloudR(q.xz*3.);
vec4 bounce=textureLod(saucerTex,clamp(stC,.001,.999),1.41);
float valid=step(.0,min(min(stC.x,stC.y),min(1.-stC.x,1.-stC.y)))*step(.1,rp.w);
outgoingLight=outgoingLight*(1.-valid*gloss*bounce.a)+valid*gloss*bounce.rgb;
outgoingLight*=aoC;
`
export function glaze(s){
 Object.assign(s.uniforms,uniforms)
 s.fragmentShader='uniform sampler2D saucerTex;uniform mat4 cupVP;uniform vec3 cupXY[24];uniform int cupN;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  {
   vec3 q=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   ${film}
   vec2 pitch=q.xz-vec2(0.,21.*floor(q.z/21.)+10.5);
   float pearl=length(vec2(length(pitch)-12.36,fract(atan(pitch.y,pitch.x)*19.1)-.5));
   outgoingLight+=vec3(.94,.46,.134)*exp(-6.1*pearl);
  }
  #include <opaque_fragment>`)
}
const targets=new WeakMap()
export function cupTarget(renderer){
 if(!targets.has(renderer)){
  const rt=new T.WebGLRenderTarget(512,320,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  renderer.initRenderTarget(rt)
  targets.set(renderer,rt)
 }
 return targets.get(renderer)
}
export function reflection(scene,collection,active){
 const mirror=new T.Scene(),proxies=new Map(),view=new T.PerspectiveCamera(),flip=new T.Matrix4().makeScale(1,-1,1),invert=new T.Matrix4().makeScale(1,-1,1)
 view.matrixAutoUpdate=view.matrixWorldAutoUpdate=false
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const previous=scene.onBeforeRender
 let texture
 scene.onBeforeRender=function(renderer,world,eye,...args){
  previous?.call(this,renderer,world,eye,...args)
  if(!active()||!eye.isPerspectiveCamera)return
  art(()=>{
   if(!texture)texture=cupTarget(renderer)
   uniforms.cupN.value=0
   for(const [key,o] of collection){
    if(!/^(cup|plate|pole|parasol|filigree)/.test(key))continue
    if(!proxies.has(o)){
     const a=new T.InstancedMesh(o.geometry,mat,1)
     a.frustumCulled=false;a.instanceMatrix=o.instanceMatrix;mirror.add(a);proxies.set(o,a)
    }
    proxies.get(o).count=o.count
    if(key.startsWith('plate'))for(let i=0;i<o.count&&uniforms.cupN.value<24;i++){
     const a=o.instanceMatrix.array,k=i*16
     uniforms.cupXY.value.set([a[k+12],a[k+14],a[k+13]],3*uniforms.cupN.value++)
    }
   }
   flip.elements[13]=-.177
   view.matrixWorld.multiplyMatrices(flip,eye.matrixWorld).multiply(invert)
   view.matrixWorldInverse.copy(view.matrixWorld).invert()
   view.projectionMatrix.copy(eye.projectionMatrix)
   uniforms.cupVP.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
   uniforms.saucerTex.value=texture.texture
   const old=renderer.getRenderTarget(),color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
   try{
    renderer.setRenderTarget(texture);renderer.setClearColor(0,0);renderer.clear()
    renderer.render(mirror,view)
   }finally{renderer.setRenderTarget(old);renderer.setClearColor(color,alpha)}
  })
 }
}
export function railings(p){
 // Two outer arcs, leaving the full longitudinal entrance and exit open.
 for(const s of [0,PI]){
  const at=(a,y,r=13.09)=>[r*cos(a+s),y,r*sin(a+s)]
  for(const y of [.686,1.493,1.562]){
   const path=Array.from({length:57},(_,j)=>at((j-28)*.026,y))
   p.tube(y>1.5?amber:gold,1,y>1.5?.065:.042,path,7)
  }
  for(let j=-7;j<=7;j++){
   const a=j*.104
   p.turned(gold,1,...at(1.0*a,1.047),.055,1.01,10)
   p.turned(0xa96634,1,...at(a,.654),.114,.184,10)
   p.turned(gold,1,...at(a,1.606),.122,.137,12)
   p.ball(j%2?cream:0xffb450,6,...at(a,1.767),.164,.165,.164,10)
   if(j===7)break
   for(const q of [-1,1])p.tube(amber,1,.029,Array.from({length:19},(_,k)=>{
    const b=PI*k/9
    return at(a+.052+.021*q*(1-cos(b)),1.09+.31*sin(b))
   }),5)
  }
 }
 for(let j=0;j<12;j++){
  const a=PI*j/6
  for(const s of [-1,1]){
   p.tube(amber,1,.022,Array.from({length:19},(_,k)=>{
    const b=PI*k/18,theta=a+s*.159*sin(b),r=1.+1.34*(1.-cos(b))
    return [r*sin(theta),.628,r*cos(theta)]
   }),5)
  }
 }
}

// The wafer can overlap the seated player just before the whipped cream
// reaction. Only the near-facing part of the crossbar fades in this view.
export function waferView(scene,rounded){
 const local={value:new T.Vector3()},tint=new T.Color(),pieces=new Map()
 const material=new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.64})
 material.onBeforeCompile=s=>{
  s.uniforms.localCup=local
  s.fragmentShader='uniform vec3 localCup;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 pCream=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   vec3 pathCream=localCup-cameraPosition;
   float uCream=clamp(dot(pCream-cameraPosition,pathCream)/max(dot(pathCream,pathCream),.01),.70,1.);
   float awayCream=length((pCream-cameraPosition-pathCream*uCream)*vec3(1.,.88,1.));
   vec3 delta=pCream-localCup;
   delta.y-=clamp(delta.y,-1.09,.26);
   awayCream=min(awayCream,length(delta));
   diffuseColor.a*=mix(.035,1.,smoothstep(.68,1.05,awayCream));
   #include <opaque_fragment>`)
 }
 return {
  begin(p){
   if(p)local.value.set(p.x,p.y+.67,p.z)
   for(const o of pieces.values())o.count=0
  },
  draw(k,w,h,d,c,M){
   if(!(k===0&&w===.053&&h===.42||k===1&&w>6.5&&w<6.75&&[.46,.48].includes(d)||k===2&&(w===.46&&(h===.32||h===.28)||w===.35&&c===0xc82c45||w===.22&&h===.23)))return false
   if(!pieces.has(k))art(()=>{
    const geo=k===0?new T.BoxGeometry():k===1?rounded():new T.SphereGeometry(.5,14,9)
    const o=new T.InstancedMesh(geo,material,160)
    o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.count=0
    scene.add(o);pieces.set(k,o)
   })
   const o=pieces.get(k)
   if(o.count===160)return false
   o.setMatrixAt(o.count,M)
   if(!o.instanceColor)art(()=>o.setColorAt(0,tint.setHex(c)))
   o.setColorAt(o.count++,tint.setHex(c))
   return true
  },
  end(){
   for(const o of pieces.values()){
    o.visible=o.count>0
    if(o.visible){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
   }
  }
 }
}
