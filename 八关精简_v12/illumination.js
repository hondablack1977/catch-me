import * as T from 'three'
import {maps} from 'office-finish'
import {art} from 'hq-profiles'
let main,sky
const carts=Array.from({length:12},()=>new T.Vector4(0,0,0,0))
export function contact(props,r){
 let i=0
 for(const m of props)if(m?.visible&&m.name==='rack'&&i<carts.length){
  carts[i++].set(m.position.x,m.position.z,m.rotation.y,Math.max(0,1-Math.abs(m.position.y-5)*3.9))
 }
 while(i<carts.length)carts[i++].w=0
}
const common=`
uniform sampler2D silk,fashionOak,arcLight,limestone;
float daylight(vec3 q){
 vec2 slope=vec2(.4444,.389);
 float t=max(0.,12.35-q.y);
 float a=0.;
 for(int i=0;i<3;i++){
  float x=fract((q.x-36.+t*slope.x)/13.333333)*2.-1.;
  a=asin(clamp(x,-.999,.999));
  t=max(.1,10.05+2.95*cos(a)-q.y);
 }
 float u=abs(fract((a+1.5707963)*3.1831+.5)-.5);
 float v=abs(fract((q.z+t*slope.y-282.)*7./48.+.5)-.5);
 float shadow=max(1.-smoothstep(.012,.08+fwidth(u),u),1.-smoothstep(.009,.032+fwidth(v),v));
 return 1.-shadow*.56;
}
vec3 salonSky(vec3 r){
 vec2 tc=vec2(atan(r.z,r.x)*.15915494+.5,asin(clamp(r.y,-1.,1.))*.31831+.5);
 return min(texture2D(arcLight,tc).rgb,vec3(3.));
}
`
const space=`
vec3 wp=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
vec3 nHQ=inverseTransformDirection(normal,viewMatrix);
vec3 eyeHQ=normalize(cameraPosition-wp),rHQ=reflect(-eyeHQ,nHQ);
float rimHQ=pow(1.-clamp(abs(dot(eyeHQ,nHQ)),0.,1.),3.);
float sunHQ=daylight(wp);
`
function prep(s){
 Object.assign(s.uniforms,{silk:{value:maps.fibre},fashionOak:{value:maps.diff},arcLight:{value:maps.studio},limestone:{value:maps.floor_diff}})
}
export function finish(){
 if(main)return main
 main=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,side:T.DoubleSide})
 main.shadowSide=T.FrontSide
 main.customProgramCacheKey=()=> 'boutique-cloth'
 main.onBeforeCompile=s=>{
  prep(s)
  s.vertexShader='attribute float sewing;varying float vK;varying vec3 pattern;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=sewing;pattern=position;')
  s.fragmentShader=common+'varying vec3 pattern;varying float vK;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',space+`
   vec2 st=abs(nHQ.y)>.7?pattern.xz:vec2(pattern.x+pattern.z,pattern.y);
   float fleck=texture2D(silk,st*1.32).r-.48;
   float k=floor(vK+.5);
   bool alloy=k==3.||k==4.;
   bool cloth=k==1.||k==2.||k==8.;
   float contactHQ=1.-smoothstep(0.,.43,wp.y-5.);
   vec3 baseTone=diffuseColor.rgb;
   if(alloy){
    roughnessFactor=.235;
    metalnessFactor=.53;
   }else if(cloth){
    float knit=k==2.?1.:0.;
    float rib=sin(610.*st.x+sin(30.*st.y))*(1.-smoothstep(.001,.009,fwidth(st.x)));
    diffuseColor.rgb*=.932+fleck*.46+rib*.185*knit;
    roughnessFactor=k==8.?.54:.86;
   }else if(k==5.||k==0.&&baseTone.r>baseTone.b*1.5){
    vec3 grain=texture2D(fashionOak,st*vec2(.76,.5)).rgb;
    diffuseColor.rgb*=clamp(dot(grain,vec3(1.14,1.45,1.1))+.5,.62,1.31);
    roughnessFactor=.39;
   }
   diffuseColor.rgb*=vec3(1.02,.965,.923)*(.35+.78*sunHQ-.26*contactHQ);
   #include <lights_physical_fragment>`).replace('#include <opaque_fragment>',`
   vec3 lit=vec3(1.,.74,.42);
   if(k==0.&&pattern.z>-.2)outgoingLight*=.93+.45*smoothstep(.02,1.44,pattern.y);
   if(alloy){
    float polished=pow(.5+.5*sin(rHQ.y*15.+rHQ.x*5.),9.);
    vec3 shine=salonSky(rHQ)*.65+vec3(.08+1.01*polished+.49*rimHQ);
    outgoingLight+=mix(vec3(.41),baseTone,.78)*shine*.78;
   }else if(k==9.){
    vec2 back=pattern.xy;
    float top=exp(-5.7*abs(1.51-back.y));
    float bay=abs(fract((back.x+.049)/.65+.5)-.5);
    float panel=abs(fract((back.x+.047)*6.)-.5);
    float weave=texture2D(fashionOak,vec2(back.x*.8,back.y*.33)).r;
    float vignette=(1.-smoothstep(.76,1.,abs(back.x))*.62)*smoothstep(.01,.35,back.y);
    float shade=(1.-smoothstep(.16,.5,bay))*smoothstep(.045,.31,back.y)*(1.-smoothstep(1.03,1.32,back.y));
    outgoingLight=baseTone*(.48+weave*.96+fleck*.23)*(.57+.59*vignette)*(1.-.65*shade);
    outgoingLight*=.82+.18*smoothstep(.0,.022,panel);
    outgoingLight+=lit*top*(1.32-.8*bay)*vignette;
   }else if(k==6.)outgoingLight+=baseTone*2.;
   else if(cloth){
    outgoingLight+=rimHQ*(baseTone*.44+vec3(.09,.064,.036));
    outgoingLight+=baseTone*lit*(.011+.12*smoothstep(.74,1.27,pattern.y));
   }else if(k!=7.){
    outgoingLight+=baseTone*lit*(.08+.15*max(nHQ.y,0.));
    if(k==0.&&baseTone.r>baseTone.b*1.8&&baseTone.g>.26)outgoingLight+=lit*.11;
   }
   outgoingLight*=.72+.28*sunHQ;
   #include <opaque_fragment>`)
 }
 return main
}
export function paving(mat){
 const previous=mat.onBeforeCompile
 mat.customProgramCacheKey=()=> 'boutique-pavers'
 mat.onBeforeCompile=s=>{
  previous.call(mat,s)
  prep(s)
  s.uniforms.carts={value:carts}
  s.fragmentShader=common+'uniform vec4 carts[12];\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',space.replace('vec3 wp=', 'wp=')+`
   vec2 plan=vec2(36.-wp.x,wp.z-282.);
   float insideHQ=1.;
   float lower=1.-step(3.,wp.y);
   vec2 ceiling=fract((wp.xz+rHQ.xz*1.7)/vec2(5.,6.))-.5;
   float pool=exp(-9.*dot(ceiling,ceiling));
   sunHQ=mix(sunHQ,.59+.41*pool,lower);
   vec2 tile=vec2(40.-plan.x,plan.y)/1.26;
   vec2 edge=abs(fract(tile)-.5);
   vec2 rock=wp.xz*mat2(.46,.31,-.31,.46);
   float porosity=.39*texture2D(limestone,rock).r+.35*texture2D(limestone,rock.yx*2.).r+.26*texture2D(silk,rock*.35).r;
   float vein=1.-smoothstep(.014,.15,abs(sin(7.*rock.x+1.8*cos(3.*rock.y)+porosity*7.)));
   porosity-=.036*vein;
   float pores=texture2D(silk,wp.xz*1.3).r;
   float angle=mod(floor(tile.x)+floor(tile.y),2.);
   float ao=1.;
   for(int i=0;i<12;i++){
    vec4 c=carts[i];
    vec2 a=wp.xz-c.xy;
    float u=cos(c.z),v=sin(c.z);
    vec2 rel=abs(mat2(u,v,-v,u)*a);
    float shade=1.-smoothstep(.05,.72,length(rel));
    float wheel=1.-smoothstep(.059,.203,length(rel-vec2(.33,.27)));
    float castHQ=1.-smoothstep(.097,.56,length((a-vec2(.25,.19))*vec2(.83,1.1)));
    ao*=max(.074,1.-(.52*shade+.77*wheel+.26*castHQ)*c.w);
   }
   float border=smoothstep(.488,.501,max(edge.x,edge.y));
   float occ=clamp(c.r*1.22,.38,1.);
   vec3 slab=mix(vec3(.69,.47,.311),vec3(.97,.823,.651),angle)*(.39+1.24*porosity+.33*(pores-.5));
   slab=mix(slab,slab*vec3(1.,1.05,1.05)+vec3(.26,.17,.07)*pool,lower);
   slab*=mix(1.,.67,border)*occ*mix(ao,1.,lower);
   slab=mix(slab,slab*c*1.3,.16);
   diffuseColor.rgb=mix(diffuseColor.rgb,slab*mix(vec3(.63,.69,.77),vec3(1.03,.99,.93),smoothstep(.51,1.02,sunHQ)),insideHQ);
   roughnessFactor=mix(roughnessFactor,.49,insideHQ);gloss*=1.-insideHQ;
   #include <lights_physical_fragment>`).replace('#include <opaque_fragment>',`
   outgoingLight+=insideHQ*(.037+.19*rimHQ)*min(vec3(.79),salonSky(rHQ))*ao;
   outgoingLight*=.72+.28*sunHQ;
   #include <opaque_fragment>`)
 }
}
export function skylight(){
 if(sky)return sky
 return art(()=>sky=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
 uniforms:{stone:{value:maps.floor_diff}},
 vertexShader:'varying vec3 world;void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`varying vec3 world;uniform sampler2D stone;
 void main(){
  vec3 v=normalize(world-cameraPosition);
  float cloud=texture2D(stone,world.xz*.054).r;
  float h=smoothstep(.19,.42,cloud);
  vec3 sky=mix(vec3(.24,.54,.83),vec3(.019,.14,.4),min(1.,v.y+.27));
  float shine=pow(max(.0,dot(v,normalize(vec3(.33,.45,.48)))),22.);
  gl_FragColor=vec4(mix(sky,vec3(1.,.981,.932),h*.52)+.12*shine,.972);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`}))
}
