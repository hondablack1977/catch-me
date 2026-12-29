import {maps} from 'office-finish'
const common=`
uniform float room,ride,clockHQ,subHQ;
uniform sampler2D oak,stone,fibre,panorama;
float seam(float u,float w){
 float f=abs(fract(u+.5)-.5),a=max(.0005,fwidth(u));
 return (1.-smoothstep(w,w+a,f))*(1.-smoothstep(.14,.6,a));
}
float gleam(float x){return pow(max(0.,x),12.);}
vec3 vista(vec3 r){
 vec2 uv=vec2(.5+atan(r.z,r.x)*.159155,.5+asin(clamp(r.y,-1.,1.))*.31831);
 vec3 c=texture2D(panorama,uv).rgb;
 return min(c,vec3(2.4));
}
`
const surface=`
vec3 wp=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
vec3 N=inverseTransformDirection(normal,viewMatrix);
vec3 E=normalize(cameraPosition-wp),R=reflect(-E,N);
vec2 uv=abs(N.y)>.62?wp.xz:vec2(abs(N.x)>.65?wp.z:wp.x,wp.y);
vec3 c=diffuseColor.rgb;
float gloss=0.,rim=pow(max(0.,1.-abs(dot(N,E))),3.);
float sunPatch=.5+.5*sin(wp.x*1.24+wp.z*.64+wp.y*.62);
float fleck=texture2D(fibre,uv*1.6).r-.5;
vec3 grain=texture2D(oak,uv*vec2(.36,.58)).rgb;
float timber=clamp(dot(grain,vec3(.68,1.2,.9))+.52,.67,1.32);
`
const mall=`
bool glazing=c.b>c.r*1.21&&c.g>c.r*1.18&&c.g>.15&&abs(N.y)<.52;
if(glazing){
 float edge=seam(uv.x*.73,.023);
 diffuseColor.rgb*=vec3(.54,.73,.79)*(.95-.36*edge);
 diffuseColor.rgb+=vista(R)*(.19+.27*rim)+vec3(.14,.146,.12)*gleam(sin(uv.x*2.+uv.y*1.3));
 gloss=.96;
}else if(c.r>c.b*2.&&c.g>c.b*1.56&&c.r<.85){
 diffuseColor.rgb*=timber;gloss=.28;
}else{
 gloss=.62;
 diffuseColor.rgb*=.96+.12*fleck;
}
diffuseColor.rgb*=.82+.12*N.y+.15*sunPatch;
`
const stoneFloor=`
float veins=texture2D(stone,uv*.39).r;
diffuseColor.rgb*=mix(.84+veins*.33,timber,step(c.b*1.65,c.r));
diffuseColor.rgb*=.78+.18*sunPatch;
gloss=.73;
`
export function dress(m,type=0,extra){
 if(!m.isMeshStandardMaterial||m.userData.hq)return m
 m.userData.hq=true
 m.customProgramCacheKey=()=> 'panels-v3-'+type
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{oak:{value:maps.diff},stone:{value:maps.floor_diff},panorama:{value:maps.city},fibre:{value:maps.fibre}},extra)
  const court=type===2||type===4
  if(court)s.vertexShader='varying vec3 squareHQ;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   squareHQ=vec3(0.);
   #ifdef USE_INSTANCING
   if(abs(instanceMatrix[0].x-53.)<.001&&abs(instanceMatrix[2].z-63.)<.001)squareHQ=vec3(position.x*53.,position.z*63.,1.);
   #endif
  `)
  s.fragmentShader=(court?'varying vec3 squareHQ;\n':'')+common+s.fragmentShader.replace('#include <lights_physical_fragment>',surface+(type===1?stoneFloor:type===2?sets:type===3?halls:type===4?'':mall)+(court?paving:'')+`
 roughnessFactor=mix(.78,.235,gloss);
 #include <lights_physical_fragment>`).replace('#include <opaque_fragment>',`
 outgoingLight+=gloss*gloss*(vec3(1.,.88,.68)*.17*gleam(dot(R,normalize(vec3(.45,.72,.48))))+(.036+.16*rim)*vista(R));
 #include <opaque_fragment>`)
 }
 return m
}
const halls=`
vec2 grid=uv+vec2(mod(floor(uv.y*3.14),3.)*.9,0.);
float joint=max(seam(grid.x*.37,.003),seam(grid.y*3.14,.009));
float weave=texture2D(fibre,uv*.72).r-.5;
float tile=max(seam(uv.x,.009),seam(uv.y,.009));
float diamonds=abs(abs(fract(uv.x*.9)-.5)+abs(fract(uv.y*.9)-.5)-.36);
float inset=1.-smoothstep(.004,.014+fwidth(diamonds),diamonds);
float artLight=.83+.13*sunPatch;
float pores=texture2D(stone,uv*.21).r;
if(room==3.){
 if(c.r>c.g*3.){
  float braid=seam((uv.x+uv.y)*9.,.03)*seam((uv.x-uv.y)*9.,.03);
  diffuseColor.rgb*=.87+weave*.31+inset*.12+.045*sin(uv.y*9.+cos(uv.x*9.));
  diffuseColor.rgb+=vec3(.067,.023,.008)*braid;
 }else{
  diffuseColor.rgb*=timber*(1.-.24*joint);gloss=.61;
 }
}else if(room==4.){
 float grass=step(c.r,c.g);
 float blades=texture2D(fibre,uv*vec2(.31,.11)+vec2(pores*.094,0.)).r;
 diffuseColor.rgb*=mix(.9+.19*blades,.54+.85*blades+.18*sin(pores*16.),grass);
 diffuseColor.rgb*=.66+.48*pores+fleck*.36+grass*weave*.39;
 diffuseColor.rgb+=vec3(.052,.067,.016)*grass*gleam(sin(uv.y*63.+pores*17.));
 artLight=1.-.24*smoothstep(.58,.77,pores+.15*sin(uv.y));
}else if(room==5.){
 diffuseColor.rgb*=.8+.28*timber+.21*weave-.13*joint;
 gloss=.49;
 diffuseColor.rgb+=.039*gleam(sin(uv.y*2.65+uv.x*.61));
}else if(room==6.){
 if(subHQ>.5){
  float caustic=sin(uv.x*3.+cos(uv.y*2.))+cos(uv.y*2.+sin(uv.x*4.));
  diffuseColor.rgb*=.82+.39*pores+.16*fleck;
  diffuseColor.rgb+=vec3(.04,.16,.18)*smoothstep(1.48,2.,caustic);
 }else{
  diffuseColor.rgb*=1.-.24*max(seam(uv.x*3.,.017),seam(uv.y*3.,.017))+.12*fleck;
  gloss=.82;
 }
}else if(room==7.){
 diffuseColor.rgb*=.78+.49*pores+.2*fleck-.18*max(seam(uv.x*.5,.003),seam(uv.y*.5,.003));
 diffuseColor.rgb+=.035*seam(uv.x*2.,.022)*seam(uv.y*2.,.022);
 gloss=.28;
}else{
 float px=seam((uv.x+uv.y)*.53,.006),py=seam((uv.y-uv.x)*.53,.006);
 diffuseColor.rgb*=.8+.31*weave+.12*inset;
 diffuseColor.rgb+=mix(vec3(.074,.006,.057),vec3(.003,.041,.091),sunPatch)*(.48*inset+px*py+.18);
 gloss=.38;
}
diffuseColor.rgb*=artLight;
`
const sets=`
float hqTime=clockHQ;
bool brass=c.r>c.b*3.8&&c.g>c.b*2.&&c.r>.56;
bool wood=c.r>c.b*1.7&&c.g>c.b*1.12&&c.r<.79;
bool glass=(c.b>c.r*1.34&&c.g>c.r*1.27&&c.b>.24);
gloss=brass?.86:glass?.78:.54;
diffuseColor.rgb*=.89+.14*N.y+.105*sunPatch+.14*fleck;
if(wood){diffuseColor.rgb*=timber;gloss=.34;}
if(ride==0.&&room==3.){
 if(c.r>3.*c.g)diffuseColor.rgb*=.97+.22*fleck+.09*cos(uv.x*28.+cos(uv.y*18.));
 if(c.g>.72&&c.b>.71)gloss=.84;
 if(wp.y<.9)diffuseColor.rgb*=.76+.24*smoothstep(.0,.9,wp.y);
}
if(room==4.||ride==3.||ride==4.){
 if(c.g>c.r&&c.g>c.b){
  float leaf=texture2D(stone,uv*.57).r;
  float cluster=texture2D(stone,uv*.35+vec2(.36)).r;
  diffuseColor.rgb*=.47+.69*leaf+.21*fleck+.32*cluster;
  diffuseColor.rgb+=vec3(.049,.058,.009)*smoothstep(.53,.77,cluster);
  diffuseColor.rgb+=vec3(.067,.084,.019)*max(0.,N.y)*leaf;gloss=.14;
 }
}
if(room==5.||ride==5.||ride==4.){
 if(abs(N.y)>.6)diffuseColor.rgb*=1.-.073*seam(uv.y*10.,.034)+.24*fleck;
}
if(subHQ>.5||ride==6.){
 float flicker=sin(uv.x*2.5+cos(uv.y*2.+hqTime*.66))+cos(uv.y*2.4+sin(uv.x*3.+hqTime*.72));
 diffuseColor.rgb*=.74+.55*texture2D(stone,uv*.29).r;
 diffuseColor.rgb+=vec3(.045,.17,.21)*smoothstep(1.38,2.,flicker);
 diffuseColor.rgb*=.88+.13*sin(uv.y*6.+texture2D(stone,uv*.22).r*12.);
  gloss=.27;
}else if(glass){
 diffuseColor.rgb+=vista(R)*.052;
}
if(room==7.||ride==7.||ride==8.){
 diffuseColor.rgb*=1.-.115*seam(uv.y*1.07,.013)*step(.35,abs(N.x)+abs(N.z));
}
if(room==8.||ride==7.){
 diffuseColor.rgb+=mix(vec3(.048,.005,.046),vec3(.003,.038,.096),sunPatch)*(.46+rim);
 diffuseColor.rgb*=1.-.09*seam(uv.y*19.,.093);
}
if(ride==2.){
 gloss=.81;
 if(wp.y<.05&&N.y>.92){
  vec2 radial=wp.xz;
  diffuseColor.rgb*=.94+.12*timber-.15*seam(length(radial)*.64,.008);
 }
}
`
// The forecourt's two coordinate frames share the same object-space cut stones.
const paving=`
if(squareHQ.z>.5){
 vec2 st=squareHQ.xy;
 float row=floor(st.y/.62);
 vec2 tileHQ=vec2((st.x+mod(row,2.)*.59)/1.18,st.y/.62);
 float lineHQ=max(seam(tileHQ.x,.005),seam(tileHQ.y,.009));
 float grout=max(seam(tileHQ.x+.008,.005),seam(tileHQ.y+.012,.008));
 float shine=texture2D(stone,st*.34).r;
 float lip=abs(st.y-17.5);
 float vHQ=.89+.09*sin(7.*row+3.3*floor(tileHQ.x));
 vec3 pave=vec3(.42,.28,.174)*(.47+.84*shine)*vHQ;
 pave*=1.-.44*lineHQ+.26*grout;
 if(abs(abs(st.x)-3.76)<.23||lip<.16)pave=mix(vec3(.057,.089,.075),vec3(.7,.41,.11),step(.14,lip)*step(.203,abs(abs(st.x)-3.76)));
 diffuseColor.rgb=pave;
 gloss=.34;
}
`
