if(room==4.&&ride==0.){
 float castShade=dappleW(wp);
 diffuseColor.rgb*=mix(vec3(1.24,1.09,.92),vec3(.61,.68,.72),castShade);
 if(c.r>c.b*1.79&&c.g>=c.b)diffuseColor.rgb*=.53+2.7*texture2D(oak,uv*vec2(1.14,.83)).r;
}
if(room==6.&&ride==0.){
 if(subHQ>.5){
  float focusW=causticW(wp.xz+.29*wp.y,tide)*max(0.,N.y)*(1.-smoothstep(2.,17.,length(wp-cameraPosition)));
  float rays=lightwell(-E,tide)*smoothstep(1.,18.,length(wp-cameraPosition));
  diffuseColor.rgb*=.99+focusW*.18+.33*fleck;
  diffuseColor.rgb+=vec3(.21,.69,.81)*rays+.21*rim*vec3(.13,.68,.94);
 }else{
  diffuseColor.rgb*=.83+.21*fleck+.27*N.y;
  if(c.b>c.r*1.52)diffuseColor.rgb+=vec3(.09,.26,.34)*(.29+.61*rim)+vista(R)*.11;
  if(c.b>c.r*1.52||c.r>c.b*2.)gloss=.83;
 }
}
