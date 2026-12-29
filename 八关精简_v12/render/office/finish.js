import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
const maps={}
export async function prepare(){
 const jpeg=new T.TextureLoader(),hdr=new HDRLoader()
 await Promise.all(Object.entries(window.officeMaps).map(async([name,url])=>{
  const env=name==='city'||name==='studio'
  const map=await (env?hdr:jpeg).loadAsync(url)
  if(!env){
   map.anisotropy=6;map.wrapS=map.wrapT=T.RepeatWrapping
   if(name.endsWith('diff'))map.colorSpace=T.SRGBColorSpace
  }else map.mapping=T.EquirectangularReflectionMapping
  maps[name]=map
 }))
 delete window.officeMaps
 // Woven warp, weft and fibres in one mipmapped swatch.
 let seed=815
 const pixel=new Uint8Array(256*256)
 for(let j=0;j<pixel.length;j++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const x=j%256,y=j>>8,a=((x>>2)^(y>>2))&1?x:y
  pixel[j]=Math.min(255,Math.max(0,124+((seed>>>24)-128)*.45+[18,37,1,-53][a%4]))
 }
 const tex=new T.DataTexture(pixel,256,256,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter
 tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;maps.fibre=tex
}
const timber=new Set([0xc98755,0x90593e,0x76412e,0xb27d53,0xc99869,0x885439,0x754e3b,0x856047,0x9f6447,0xa8663f,0x925331,0xa86e4c])
const metals=new Set([0xf0af50,0xdca753,0x243d48,0x485962,0x283236,0x423a36,0xb5bfc0])
// Per-original-instance material id. No new geometry, proxies or transforms.
export function surface(o,type,c,w,h,l,y){
 if(c===0xf5d29a||timber.has(c))return 1
 if(metals.has(c))return 3
 if(type==='round'&&(o.chair||h>.17&&y<1.2&&w>.15)&&w<6)return 2
 if(c===0xffecd3)return 4
 if(w>15&&h<.12&&y<1.3&&l>1)return 5
 return 0
}
const pass=`
varying vec3 fWorld;
varying vec3 fObject;
varying vec3 fScale;
varying vec3 fAxis;
varying float fKind;
`
const light=`
float slot(float x,float width,float blur){return 1.-smoothstep(width,width+blur,abs(fract(x)-.5));}
float bayLight(float dist,float along,float height){
 float band=(along-dist*.42+height*.67)/3.7;
 float soft=.022+.008*dist;
 float glass=slot(band,.418,soft)*slot(band*3.,.413,soft*2.);
 float fade=1.-smoothstep(3.,8.7,dist+1.54*height);
 return glass*fade*(1.-.58*slot((dist+1.54*height)*.173,.018,soft));
}
float windowsAt(vec3 p){
 vec2 wall=min(abs(p.xz),abs(vec2(128.,80.)-p.xz));
 return max(bayLight(wall.y,p.x,p.y),bayLight(wall.x,p.z,p.y)*.68);
}
float ceilingPool(vec3 p){
 vec2 v=abs(mod(p.xz,4.)-2.)*vec2(.52,.95);
 return exp(-dot(v,v)*.75);
}
`
function finishMaterial(mat,kind){
 const custom=kind==='fittings',inst=kind==='furniture'||custom,floor=kind==='floor'
 mat.customProgramCacheKey=()=>kind+'-office1'
 mat.onBeforeCompile=shader=>{
  const bind=(name,map)=>{shader.uniforms[name]={value:map}}
  bind('contact',maps.contact);bind('oak',maps.diff);bind('relief',floor?maps.floor_nor_gl:maps.nor_gl)
  bind('grainRough',floor?maps.floor_rough:maps.rough)
  bind('fibres',maps.fibre);bind('studio',maps.studio)
  shader.vertexShader=(custom?'attribute vec3 paint; attribute float coat;\n':inst?'attribute float surfaceCode;\n':'')+pass+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   fObject=position;fAxis=normal;
   ${inst?`
   fScale=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   fWorld=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;${custom?`fKind=coat;vColor.rgb=paint*((coat==2.||coat==12.)?instanceColor:vec3(1.));`:'fKind=surfaceCode;'}
   `:`fWorld=(modelMatrix*vec4(position,1.)).xyz;fScale=vec3(1.);fKind=${floor?'6.':'7.'};`}
  `)
  shader.fragmentShader=pass+`
   uniform sampler2D contact,oak,relief,grainRough,fibres,studio;
   ${light}
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float k=floor(fKind+.5);
   vec3 p=fWorld;
   vec3 rel=fObject*fScale;
   vec3 ax=abs(fAxis);
   bool front=ax.z>=max(ax.x,ax.y);
   vec2 st=ax.y>max(ax.x,ax.z)?rel.xz:(front?rel.xy:rel.zy);
   vec2 sz=ax.y>max(ax.x,ax.z)?fScale.xz:(front?fScale.xy:fScale.zy);
   vec2 rim=sz*.5-abs(st);
   float edge=max(0.,min(rim.x,rim.y));
   float rough=.64,gloss=.013;
   vec2 reliefXY=vec2(0.);
   float bright=windowsAt(p);
   float tableShade=1.;
   if(k>=6.&&k<=7.){
    vec3 info=texture2D(contact,p.xz/vec2(128.,80.)).rgb;
    tableShade=info.g;
    bright*=info.b;
   }
   float pool=ceilingPool(p);
   float nearDetail=1.-smoothstep(6.,16.,length(vViewPosition));
   float rimBand=1.-smoothstep(.001,.009,edge);
   if(k==1.||k==6.){
    vec2 uvWood=k==6.?p.xz/3.65:(sz.x>=sz.y?st.yx:st.xy)/1.78+vec2(.27,.31);
    if(k==1.){
     vec3 grain=texture2D(oak,uvWood).rgb;
     grain=mix(grain,vec3(.079,.026,.012),.25);
     vec3 stain=mix(vec3(.67,.59,.47),vec3(1.06,.93,.72),smoothstep(15.,24.,p.z));
     diffuseColor.rgb=stain*(grain*vec3(4.1,6.9,9.4)+vec3(.022,.008,.004))*mix(.42,1.18,diffuseColor.r);
     diffuseColor.rgb*=.86+(sz.x==1.?0.:rimBand*.2);
     if(p.y<.99&&min(fScale.x,fScale.z)<.34&&max(fScale.x,fScale.z)>1.){
      float board=fract(st.x/.092);
      float groove=smoothstep(.014,.059,min(board,1.-board));
      float lower=1.-smoothstep(.09,.22,p.y);
      diffuseColor.rgb*=mix(.39,1.,groove)*(1.-lower*.47);
     }
    }
    if(nearDetail>0.){
     reliefXY=(texture2D(relief,uvWood).xy-.5)*.68*nearDetail;
     rough=texture2D(grainRough,uvWood).r;
    }
    gloss=k==1.?.117:.063;
   }else if(k==2.||k==7.){
    vec2 textile=k==7.?p.xz:st;
    float thread=texture2D(fibres,textile*1.52).r;
    float yarn=texture2D(fibres,textile*.13).r;
    diffuseColor.rgb*=.47+.66*(thread-.48)+.22*yarn;
    if(k==7.){
     vec2 fibre=texture2D(fibres,textile*.58).rg;
     diffuseColor.rgb*=.85+.18*fibre.x;
     #ifdef USE_MAP
     float border=min(min(vMapUv.x,1.-vMapUv.x),min(vMapUv.y,1.-vMapUv.y));
     float line=abs(border-.0135);
     float stripe=(1.-smoothstep(.003,.005,line))+.53*(1.-smoothstep(.0009,.0021,abs(line-.008)));
     diffuseColor.rgb*=1.-.27*stripe;
     #endif
    }
    if(k==2.&&min(sz.x,sz.y)>.14&&sz.x!=1.){
     float seam=1.-smoothstep(.0009,.0032,abs(edge-.022));
     diffuseColor.rgb*=1.-.28*seam*nearDetail;
     diffuseColor.rgb+=vec3(.085)*seam*step(.34,fract((st.x+st.y)*82.))*nearDetail;
    }
    gloss=.007;
   }else if(k==12.||k==13.){
    gloss=k==12.?.48:.28;rough=.19;
   }else if(k==8.||k==9.||k==10.){
    rough=k==8.?.39:k==9.?.8:.29;gloss=k==8.?.22:k==9.?.061:.49;
    if(k==10.)diffuseColor.rgb*=.57;
   }else if(k==3.){
    rough=.24;gloss=.62;diffuseColor.rgb*=.65;
   }else if(k==4.){
    diffuseColor.rgb*=vec3(.84,.898,.95)*(.935+.09*texture2D(fibres,st*.42).r);
   }else if(k==5.){
    diffuseColor.rgb*=.76+.15*texture2D(fibres,st*.19).r;gloss=.21;
   }else{
    diffuseColor.rgb*=.88;gloss=.05;
   }
   // Temper the lower bounce under the desks. Keep key lighting and all
   // existing per-view shadow tests; the room treatment never touches pets.
   float baseOcclusion=mix(.51,1.,smoothstep(.01,.28,p.y));
   diffuseColor.rgb*=k>=6.?1.:baseOcclusion;
  `).replace('#include <opaque_fragment>',`
   vec3 N=inverseTransformDirection(normal,viewMatrix);
   vec3 E=normalize(cameraPosition-p);
   vec3 Nw=normalize(N+vec3(reliefXY.x,0.,reliefXY.y));
   vec3 R=reflect(-E,Nw);
   float fresnel=pow(1.-clamp(dot(Nw,E),0.,1.),4.);
   float falloff=1.-smoothstep(2.,12.,min(min(abs(p.x),abs(p.x-128.)),min(abs(p.z),abs(p.z-80.))));
   float ceiling=.68+.235*pool+.07*falloff;
   float shade=mix(1.,tableShade,.91);
   vec3 daylight=normalize(vec3(-.46,.54,p.z<40.?-1.:1.));
   float sideLight=max(0.,dot(Nw,daylight));
   float dirShade=.07+sideLight*1.64;
   float nearWindow=1.-smoothstep(2.,13.,min(abs(p.z),abs(p.z-80.)));
   ceiling*=mix(.98,.79,nearWindow);
   ceiling*=shade;
   if(k==1.&&abs(p.y-1.1)<.131&&N.y<.1)ceiling*=.63;
   if(k==2.)ceiling*=.95;
   if(k==4.){
    bright*=.14;
    float uplight=exp(-abs(p.y-2.89)*1.6)*(.19+.12*pool);
    ceiling*=.72+.27*smoothstep(1.,1.9,p.y)+uplight;
    ceiling*=1.-.23*exp(-abs(p.y-1.04)*11.);
   }
   if(k==6.||k==7.)ceiling*=.84;
   outgoingLight*=ceiling;
   if(k==1.&&abs(p.y-1.14)<.015&&N.y>.84)outgoingLight*=texture2D(contact,p.xz/vec2(128.,80.)).r;
   outgoingLight+=diffuseColor.rgb*(vec3(1.,.84,.59)*bright*(.93+dirShade*1.35)+.032*vec3(.64,.84,1.)*falloff);
   float grazing=pow(1.-clamp(dot(Nw,E),0.,1.),2.);
   if((k==2.||k==8.||k==3.||k==10.)&&nearDetail>0.){
    vec3 softKey=vec3(.82,.92,1.)*(.015+.09*grazing)*sideLight;
    outgoingLight+=softKey*(.38+.85*nearWindow)*nearDetail;
   }
   if(k==13.)outgoingLight+=diffuseColor.rgb*.52;
   if(gloss>.02&&nearDetail>.01){
    vec2 env=vec2(atan(R.z,R.x)*.159155+.5,asin(clamp(R.y,-1.,1.))*.31831+.5);
    vec3 reflection=texture2D(studio,env).rgb;
    reflection=reflection/(1.+reflection);
    vec2 bars=(p.xz+(4.08-p.y)*R.xz/max(.25,R.y))*.25;
    float lit=slot(bars.x,.23,.12)*slot(bars.y,.066,.095)*smoothstep(.09,.48,R.y);
    float pane=exp(-abs(R.y-.17)*7.)*smoothstep(.13,.9,abs(R.z))*(.45+.45*slot(R.x*3.8,.4,.03));
    vec3 spec=reflection*.4+vec3(1.,.93,.78)*lit*.75+vec3(.67,.89,1.)*pane*nearWindow*.93;
    outgoingLight+=spec*gloss*(1.-rough*.66)*(.31+fresnel*1.24)*nearDetail*shade;
   }
   if(k==2.)outgoingLight+=.016*fresnel;
   if(k==3.||k==8.||k==10.){
    float line=pow(max(0.,dot(R,normalize(vec3(-.4,.81,-.6)))),14.);
    outgoingLight+=vec3(1.,.87,.69)*(.24*line+.012)*nearDetail*(k==8.?.52:1.);
   }
   if(k==11.)outgoingLight=vec3(1.12,1.05,.91)*(.93+.075*smoothstep(.0,.05,abs(rel.z)));
   if(k==1.&&N.y>.0&&abs(p.y-1.09)<.07){
    float glint=pow(1.-clamp(dot(Nw,E),0.,1.),3.);
    outgoingLight+=vec3(.86,.93,1.)*(.024+.13*glint)*nearDetail*nearWindow*max(0.,Nw.y)*(.7+.3*R.y);
   }
   if(k==8.)outgoingLight+=vec3(.036,.044,.051)*fresnel;
   if(k==3.)outgoingLight+=vec3(.09,.083,.067)*rimBand*nearDetail;
   #include <opaque_fragment>
  `)
 }
}
function glass(mat){
 mat.customProgramCacheKey=()=>'city-glazing'
 mat.onBeforeCompile=s=>{
  s.uniforms.city={value:maps.city}
  s.vertexShader='varying vec3 panePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npanePos=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='uniform sampler2D city;varying vec3 panePos;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 uv=vMapUv;
   vec3 ray=normalize(panePos-cameraPosition);
   bool endWall=panePos.z<.3||panePos.z>79.7;
   float viewAngle=endWall?atan(ray.x*sign(40.-panePos.z),abs(ray.z)):atan(ray.z*sign(panePos.x-64.),abs(ray.x));
   vec2 pano=vec2(.645+viewAngle*.091,.461+clamp(ray.y,-.45,.45)*.137);
   vec3 cityView=texture2D(city,pano).rgb*2.75;
   vec3 sky=cityView/(1.+cityView*.78);
   float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
   float frame=1.-step(.004,edge);
   float blinds=0.;
   diffuseColor.rgb=mix(sky+vec3(.092,.117,.145),vec3(.72,.71,.68),blinds*.54);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.145,.125),frame);
  `)
 }
}
// Bake only the feet of the original tabletop objects in their authored
// positions. No shadow is baked for any movable performer, person or chair.
function contactMap(groups){
 const c=document.createElement('canvas')
 c.width=3072;c.height=1920
 const ctx=c.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)
 ctx.scale(24,24)
 for(const [o,parts] of groups){
  if(o.chair||!parts.some(p=>p.color.getHex()===0xf5d29a&&Math.abs(p.matrix.elements[13]-1.09)<.001))continue
  for(const p of parts){
   const e=p.matrix.elements
   const w=Math.hypot(e[0],e[2]),l=Math.hypot(e[8],e[10]),base=e[13]-Math.abs(e[5])*.5
   if(base<1.128||base>1.177||w<.04||l<.04)continue
   ctx.save();ctx.translate(e[12],e[14]);ctx.rotate(Math.atan2(e[2],e[0]))
   for(const [blur,alpha] of [[.09,.06],[.044,.12],[.016,.23]]){
    ctx.fillStyle='rgba(0,0,0,'+alpha+')'
    ctx.beginPath();ctx.roundRect(-w*.5-blur,-l*.5-blur,w+2*blur,l+2*blur,blur+.009);ctx.fill()
   }
   ctx.restore()
  }
 }
 // The green channel holds broad under-table occlusion. Blue masks
 // direct window light at the projected footprint of the solid top.
 ctx.globalCompositeOperation='multiply'
 for(const [o,parts] of groups){
  if(!parts.some(p=>p.color.getHex()===0xf5d29a&&Math.abs(p.matrix.elements[13]-1.09)<.001))continue
  const {x,z,w,l}=o
  for(let j=0;j<14;j++){
   const a=j*.083
   ctx.fillStyle='rgba(255,0,255,.062)'
   ctx.beginPath();ctx.roundRect(x-w*.5-a,z-l*.5-a,w+2*a,l+2*a,.1+a);ctx.fill()
   ctx.fillStyle='rgba(255,255,0,.35)'
   const b=.012*j
   ctx.fillRect(x-w*.5-b+.97,z-l*.5-b+(z<40?2.11:-2.11),w+2*b,l+2*b)
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   const u=x+a*(w/2-.15),v=z+b*(l/2-.12)
   const grad=ctx.createRadialGradient(u,v,0,u,v,.36)
   grad.addColorStop(0,'#ff00ff');grad.addColorStop(.3,'#ff5cff');grad.addColorStop(1,'#ffffff')
   ctx.fillStyle=grad;ctx.fillRect(u-.36,v-.36,.72,.72)
  }
 }
 const tex=new T.CanvasTexture(c);tex.flipY=false;tex.anisotropy=4;return tex
}
function ceilingPanels(mat){
 mat.customProgramCacheKey=()=>'office-ceiling'
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 panel;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npanel=vec3(position.xz,length(instanceMatrix[0].xyz));')
  s.fragmentShader='varying vec3 panel;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 local=abs(panel.xy);
   if(panel.z>3.){
    vec2 groove=abs(fract(panel.xy*vec2(3.,3.)+.5)-.5);
    float d=.5-max(groove.x,groove.y);
    float blur=max(.001,fwidth(d)*.56);
    float edge=1.-smoothstep(.004-blur,.004+blur,d);
    float surround=exp(-dot(local*vec2(2.,3.8),local*vec2(2.,3.8)));
    diffuseColor.rgb=vec3(.48,.431,.365)*(.87+surround*1.05-.44*edge);
   }else diffuseColor.rgb=vec3(.064,.051,.045);
  `)
 }
}
export function applyFinishes(scene,batches,mats,windows,signs,groups){
 maps.contact=contactMap(groups)
 ceilingPanels(batches.ceiling.main.material)
 for(const b of Object.values(batches)){
  if(b.main.material!==mats)continue
  b.finish=new T.InstancedBufferAttribute(new Float32Array(b.count),1)
  b.main.geometry.setAttribute('surfaceCode',b.finish)
 }
 finishMaterial(mats,'furniture')
 for(const {mesh} of signs)if(windows.includes(mesh.material.map))glass(mesh.material)
 for(const m of scene.children){
  if(m.isMesh&&m.position.y===.014&&m.material.map&&m.geometry.type==='PlaneGeometry'){
   const a=m.material
   a.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    diffuseColor.a*=1.-smoothstep(.26,.84,diffuseColor.r);
    #include <opaque_fragment>
   `)}
  }
  if(!m.isMesh||m.rotation.x!==-Math.PI/2||m.geometry.type!=='PlaneGeometry'||!m.material.isMeshLambertMaterial)continue
  const mat=m.material
  if(m.position.y===0){
   const {width,height}=m.geometry.parameters
   const map=maps.floor_diff.clone()
   map.repeat.set(width/3.65,height/3.65);map.needsUpdate=true
   mat.map=map;mat.color.setRGB(1.33,1.38,1.37)
   finishMaterial(mat,'floor')
  }else if(m.position.y===.009){mat.bumpScale=.035;finishMaterial(mat,'carpet')}
 }
}

export function detailMaterial(){
 const mat=new T.MeshLambertMaterial()
 finishMaterial(mat,'fittings')
 return mat
}
