if(room==3.){
 vec2 ray=wp.xz*mat2(.884,.467,-.467,.884);
 float shaft=seam(ray.x*.198,.08)+.42*seam(ray.y*.158,.026);
 artLight*=1.05-.32*min(1.,shaft);
 float runner=step(2.4*c.g,c.r);
 vec2 petal=fract(ray*.484)-.5;
 float a=atan(petal.y,petal.x),l=length(petal);
 float pattern=1.-smoothstep(.004,.019+fwidth(l),abs(l-.254-.044*cos(6.*a)));
 diffuseColor.rgb+=runner*pattern*vec3(.155,.056,.012)*.89;
 diffuseColor.rgb*=mix(1.,.96+fleck*.36,runner);
 gloss*=.86;
}
vec2 axes=mat2(.91,.414,-.414,.91)*wp.xz;
if(room==4.){
 float dappling=texture2D(stone,wp.xz*.098).r*.41+texture2D(stone,wp.xz*.211+vec2(.514)).r*.23+texture2D(stone,wp.xz*.413).r*.28;
 float shade=smoothstep(.176,.351,dappling);
 diffuseColor.rgb*=mix(vec3(.58,.67,.81),vec3(1.41,1.33,1.16),shade);
 diffuseColor.rgb*=1.+.12*fleck+.27*(texture2D(stone,wp.xz*1.5).r-.28);
}else if(room==5.){
 gloss=.4;
}else if(room==6.&&subHQ>.5){
 vec2 st=wp.xz*.87+sin(wp.zx*2.37)*.31;
 float t=abs(sin(st.x*3.17+sin(st.y*3.))+cos(st.y*3.7+sin(st.x*2.3)));
 diffuseColor.rgb*=vec3(.83,1.23,1.18);
 diffuseColor.rgb+=vec3(.16,.37,.32)*(1.-smoothstep(.001,.17+fwidth(t),t));
}else if(room==7.){
 float hatch=seam(axes.y*.156,.044);
 diffuseColor.rgb*=1.05-hatch*.29+.26*fleck+.2*sin(axes.x*.8);
}else if(room==8.){
 float e=pow(max(0.,sin(uv.x*2.74+uv.y*.56+.03*fleck)),6.);
 float f=pow(max(0.,cos(uv.y*3.03-uv.x*.24+.04*fleck)),8.);
 diffuseColor.rgb*=.53+.12*fleck;
 diffuseColor.rgb+=vec3(.074,.005,.069)*e+vec3(.009,.047,.076)*f;
 gloss=.65;
}

// SETS
if(room==3.&&ride==0.){
 float glow=exp(-abs(wp.y-6.14)*.8);
 diffuseColor.rgb*=vec3(1.08,.99,.9)*(.78+.23*smoothstep(.01,1.2,wp.y));
 diffuseColor.rgb+=glow*vec3(.21,.053,.007)*max(c.r-c.b,0.);
}
if(room==4.||ride==4.||ride==3.){
 float moss=texture2D(stone,wp.xz*1.63+wp.y*.45).r;
 if(c.g>c.r&&c.g>c.b)diffuseColor.rgb*=vec3(1.17,1.19,.83)*(.63+.92*moss+.49*max(0.,N.y));
}
if(subHQ>.5){
 float reef=texture2D(stone,uv*.29+N.xy*.05).r+.57*texture2D(stone,uv*.83).r;
 diffuseColor.rgb*=vec3(.8,1.06,.94)*(.62+1.08*reef);
 float sunshaft=pow(.5+.5*cos(wp.x+wp.z*.48+wp.y*.66+.12*clockHQ),6.);
 diffuseColor.rgb+=vec3(.012,.116,.14)*sunshaft;
}
if(ride>0.){
 if(wp.y< -8.38&&N.y>.79&&c.b>c.r){
  vec2 plane=wp.xz;
  float ripple=texture2D(stone,plane*.106+vec2(clockHQ*.038,0.)).r;
  float wave=sin(plane.x*3.+sin(plane.y*.57)+clockHQ*1.4)+cos(plane.y*5.+ripple*13.);
  diffuseColor.rgb=vec3(.023,.191,.235)*(.78+ripple+.16*wave)+.4*vista(normalize(R+vec3(.11*wave,.02*ripple,.04*wave)));
  diffuseColor.rgb+=vec3(.43,.33,.21)*smoothstep(1.46,2.,wave);
  gloss=.75;
 }
 if(abs(wp.x)>21.&&abs(wp.x)<31.2&&c.b>c.r&&abs(N.y)<.51){
  float shade=texture2D(stone,uv*.041).r;
  diffuseColor.rgb*=.54+shade;
  diffuseColor.rgb+=vista(R)*(.21+.24*rim);
 }
 if(ride==8.)diffuseColor.rgb*=vec3(1.22,.98,.78);
}
if(ride>0.&&wp.y< -3.3&&N.y>.8&&c.b>c.r*1.7&&c.g>.19){
 vec2 flow=wp.xz;
 float wobble=texture2D(stone,flow*.283+vec2(.012*clockHQ,.019*clockHQ)).r;
 float r1=sin(flow.x*2.4+sin(flow.y*2.)+wobble*6.)+cos(flow.y*6.3+wobble*5.+.8*clockHQ);
 float glint=smoothstep(1.48,2.,r1);
 diffuseColor.rgb=vec3(.027,.197,.226)*(.75+.11*r1+wobble)+glint*vec3(.21,.22,.21);
 gloss=.21;
}
if(ride==5.&&N.y>.56&&c.g>c.r*1.37&&c.b>c.r*1.31&&wp.y> -2.){
 float slat=seam(uv.y*1.64,.009);
 diffuseColor.rgb*=.83-.24*slat+.21*sin(uv.x*1.45);
 diffuseColor.rgb+=vec3(.22,.19,.13)*gleam(sin(uv.x*1.45+.13));
 gloss=.8;
}
if(room==8.&&ride==0.){
 diffuseColor.rgb+=vec3(.071,.025,.089)*max(.0,N.y)+vec3(.025,.092,.19)*rim;
}
