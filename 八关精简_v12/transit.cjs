const fs=require('fs'),path=require('path'),assert=require('assert/strict')
exports.install=b=>{
 const first=b.onLoad
 first({filter:/transfer[.]js$/},({path:p})=>({contents:fs.readFileSync(p,'utf8').replace('/*DISTRICT*/',fs.readFileSync('skyline.glsl','utf8')),resolveDir:path.dirname(p)}))
 first({filter:/\/(cars|patisserie|airshow|promenade|window)\.js$/},({path:p})=>{
  let s=fs.readFileSync(p,'utf8')
  if(p.endsWith('/cars.js')){
   s="import {coach} from 'craft-transfer'\n"+s.replace(' const body=dog?', ' coach(root,dog,cat);const body=dog?')
  }else if(p.endsWith('/window.js')){
   s="import {sill,blades} from 'craft-transfer'\n"+s.replace('o.rotation.z=-j*.41','o.rotation.z=-j*.41;blades(o,j)').replace('batch(frame)','sill(frame);batch(frame)')
  }else if(p.endsWith('/airshow.js')||p.endsWith('/promenade.js')){
   s="import {soften,horizon} from 'craft-transfer'\n"+s.replace(/new T.MeshBasicMaterial\(\{color:0xfffaf1[^}]*\}\)/g,m=>'soften('+m+')')
   if(p.endsWith('/promenade.js'))s="import {promenadeTree,promenadeFloor,railSky,portico} from 'craft-transfer'\n"+s.replace('sky.castShadow=', 'railSky(sky);sky.castShadow=').replace('k++)pod(land,[0x33835a','k++)promenadeTree(pod(land,[0x33835a').replace('1.8+j%3*.34,1.53)','1.8+j%3*.34,1.53),j,k)').replace('batch(land)','batch(land);promenadeFloor(land,X);portico(portal)')
   if(p.endsWith('/airshow.js'))s=s.replace('function atmosphere(root){','function atmosphere(root){const dusk={value:0};').replace('side:T.BackSide,depthWrite:false,','side:T.BackSide,depthWrite:false,uniforms:{dusk},').replace('fragmentShader:`varying float h;', 'fragmentShader:`uniform float dusk;varying float h;').replace('   #include <colorspace_fragment>', '   gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(1.,.55,.238),vec3(.34,.227,.51),smoothstep(-.22,.35,h)),dusk);\n   #include <colorspace_fragment>').replace(' return clouds',' clouds.userData.sun=dusk;return clouds').replace('   sky.position.copy','   clouds.userData.sun.value=r.transit?.id===8?Math.min(1,r.transit.t*.44,Math.max(0,(19-r.transit.t)*.4)):0;sky.position.copy')
   if(p.endsWith('/airshow.js'))s=s.replace(' const clouds=group(root)', ' const amount={value:0};horizon(dome,amount);const clouds=group(root)').replace('clouds.userData.sun=dusk;', 'clouds.userData.air=amount;clouds.userData.sun=dusk;').replace('sky.position.copy(cam.position)', 'clouds.userData.air.value=r.transit?Math.max(0,Math.min(1,r.transit.t*.55,(22-r.transit.t)*.4)):0;sky.position.copy(cam.position)')
  }else s="import {porcelain} from 'craft-transfer'\n"+s.replace(' mesh.receiveShadow=true',' porcelain(mesh.material);mesh.receiveShadow=true')
  return {contents:s,resolveDir:path.dirname(p)}
 })
 b.onLoad=(opts,get)=>first(opts,async args=>{
  const r=await get(args)
  if(!r)return r
  function edit(a,z){assert.equal(r.contents.split(a).length,2,a);r.contents=r.contents.replace(a,()=>z)}
  if(args.path.endsWith('/live.js')){
   r.contents="import {prime} from 'craft-transfer';import {pastryDeck as warmDeck} from './patisserie';import {flumeMesh} from './washway';import {riverMesh} from './rapids'\n"+r.contents
   edit(" // Reuse the very same track", " prime(renderer,link,flumeMesh,riverMesh,warmDeck);\n // Reuse the very same track")
  }
  if(args.path.endsWith('/washway.js')){
   r.contents="import {washCoat} from 'craft-transfer'\n"+r.contents
   edit('mesh.receiveShadow=true','washCoat(mesh.material);mesh.receiveShadow=true')
  }
  if(args.path.endsWith('/roller.js')){
   r.contents="import {trackDetails} from 'craft-transfer'\n"+r.contents
   edit(' batch(g)',' trackDetails(g,spans,rail);batch(g)')
  }
  if(args.path.endsWith('/rapids.js')){
   r.contents="import {trail} from 'craft-transfer'\n"+r.contents
   edit('roughness:.29,metalness:.09','roughness:.48,metalness:.035')
   edit('s.uniforms.streamTime=time','s.uniforms.waveTrail=trail;s.uniforms.streamTime=time')
   edit('attribute vec4 bank; varying vec4 current;', 'attribute vec4 bank; varying vec4 current;varying vec3 worldPoint;')
   edit('current=bank;', 'current=bank;worldPoint=(modelMatrix*vec4(position,1.)).xyz;')
   edit('varying vec4 current; uniform float streamTime;', 'varying vec4 current; uniform float streamTime;uniform vec4 waveTrail[3];varying vec3 worldPoint;')
   edit('max(froth,crest*.87));',`max(froth,crest*.32));
   float churn=sin(5.6*x+.94*u+sin(u*2.1))+cos(6.1*u+1.43*x+sin(9.*x));
   float small=sin(18.*x+sin(5.4*u+3.*line)+1.83*u)*cos(8.*u+2.8*x+sin(7.*x));
   float spray=sin(39.*x+4.1*u)*sin(11.4*u+5.*x+cos(4.*x));
   float white=0.;
   for(int i=0;i<3;i++){
    vec4 point=waveTrail[i];
    if(dot(point.zw,point.zw)<.1)continue;
    vec2 offset=worldPoint.xz-point.xy;
    vec2 dir=normalize(point.zw);
    float behind=-dot(offset,dir),side=abs(dot(offset,vec2(-dir.y,dir.x)));
    // Reconstruct the bent stern line in the river cross-section.
    float bt=point.y/9.;
    float at=8.*sin(bt*.47871888)*smoothstep(.65,3.35,bt)*(1.-smoothstep(15.9,19.1,bt));
    float bx=point.x-at;
    float lastB=sin(3.14159*clamp((bt-16.6)/3.85,0.,1.));
    float extraB=smoothstep(2.12,4.38,bx);
    float follow=x-bx-extraB*(current.z+x-4.12-7.6*lastB*lastB);
    side=mix(side,abs(follow),smoothstep(.5,4.,behind));
    float outward=side-.563-.34*behind-.119*churn-.061*small;
    float w=.246+.093*max(0.,behind);
    float cut=(1.03+.33*spray)*(1.-smoothstep(.044,w,abs(outward)));
    float pull=1.-smoothstep(.0,.52,abs(outward+.62+.13*small));
    white+=max(cut,.57*pull+.146*(1.-smoothstep(.3,1.4,side))*max(.0,small+spray+.42))*smoothstep(-1.28,.05,behind)*(1.-smoothstep(2.19,7.7,behind));
    white+=.92*(1.-smoothstep(.04,.33,abs(behind+2.67-.93*side+.084*churn)))*(1.-smoothstep(.69,1.7,side));
   }
   vec3 flow=mix(vec3(.002,.092,.19),vec3(.018,.413,.469),.5+.156*churn+.101*small+.077*line);
   float glint=pow(max(0.,.42*small+.31*spray+.22*churn),3.);
   float lips=1.-smoothstep(.06,.49,edge+.12*small+.093*churn);
   float whitewater=clamp((lips+white)*(.76+.21*churn+.32*small+.23*spray)+glint+.122*crest,0.,1.);
   diffuseColor.rgb=mix(flow,vec3(.77,.986,1.),whitewater);`)
  }
  if(args.path.endsWith('/wild.js'))r.contents+='\nexport {foliage}'
  if(args.path.endsWith('/theatre.js')){
   r.contents="import {spoke,readyQuay} from 'craft-transfer'\n"+r.contents
   edit(' warmReturn(renderer,lobby',' readyQuay(renderer,scene,flumeMesh,riverMesh);warmReturn(renderer,lobby')
   edit('mesh.position.set(720,wet',`if(arrival&&t.id===4){
     const coat=mesh.material.onBeforeCompile
     mesh.material.customProgramCacheKey=()=>"parkFromZip"
     mesh.material.onBeforeCompile=function(s,...a){
      coat.call(this,s,...a)
      s.fragmentShader=s.fragmentShader.replace("#include <opaque_fragment>", "if(wp.z<155.35||abs(wp.x)>46.||wp.z>229.)discard;\\n#include <opaque_fragment>")
     }
    }mesh.position.set(720,wet`)
   edit(' const bank=[cube,' , ' const bank=[capacity===416?spoke():cube,')
   edit(' const rods=batches(scene,416,material)',' material.vertexColors=true;const rods=batches(scene,416,material)')
   edit('  sky.intensity=','  if(m){const fade=ease(m.t/1.3)*ease((rides[m.id].sec-m.t)/2.7);scene.fog.color.lerp(new T.Color(m.id===8?0xe9a474:m.id===7?0x7c88bb:0xa9cee3),fade*.92);scene.fog.near+=8*fade;scene.fog.far+=(m.id===8?88:15)*fade}\n  sky.intensity=')
  }
  if(args.path.endsWith('/stage.js')){
   r.contents="import {ridesHQ} from 'craft-transfer'\n"+r.contents
   edit('const room=art(()=>hall(scene))','const moving=art(()=>ridesHQ(scene)),room=art(()=>hall(scene))')
   edit('eye=cam;deck=y;wet=under;', 'eye=cam;deck=y;wet=under;moving.begin(m?.id||0,cam,time,m,id,r?.p);')
   edit('if(env.put(', 'if(moving.put(k,x,y,z,w,h,d,C,yaw,pitch,roll,M))return true;if(env.put(')
   edit('room.end();','moving.end();room.end();')
  }
  if(args.path.endsWith('/profiles.js')){
   edit("if(key==='hubcap'){",`if(key==='pillows'){
    for(let lane=-1;lane<=1;lane++)for(let s of [-1,1]){
     const u=(2.1*lane+s*.46)/6.24
     stack(8,rims.tile.map(([h,r])=>[h,r,[.19,.27,.43]]),.18,(x,y,z)=>[u+.077*x,.14+.44*y,z*.99])
     for(const q of [-1,1]){
      stack(8,rims.trim.map(([h,r])=>[h,r,[.43,.64,1.58]]),.17,(x,y,z)=>[u+.022*q+.019*x,.238+.46*y,z*.91])
      stack(6,rims.flange.map(([h,r])=>[h,r,[.28,.28,.38]]),0,(x,y,z)=>[u+.022*q+.012*x,.467+.13*y,z*.31])
     }
    }
    stack(8,rims.trim,.18,(x,y,z)=>[y,z*.582-.16,x*.88])
   }else if(key==='hubcap'){`)
   edit("k='tie'","k='pillows'")
   edit("else if(d===.045","else if(w===6.3&&h===.14)k='pillows';else if(d===.045")
  }
  return r
 })
}
