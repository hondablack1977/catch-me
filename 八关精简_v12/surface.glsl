if(room==3.&&ride==0.){
 float warm=.5+.5*cos(wp.x*.7854)*cos(wp.z*.7854);
 float castR=latticeSun(wp);
 diffuseColor.rgb*=vec3(.99,.784,.67)*(.64+.24*warm+.56*castR);
 if(c.r>.6&&c.g<.21&&wp.y>5.3)diffuseColor.rgb+=vec3(.61,.082,.006)*(.46+warm*.6);
}
if(room==5.&&ride==0.){
 vec2 beam=(wp.xz+vec2(.86,.4)*wp.y)*mat2(.836,.549,-.549,.836);
 float daylight=1.-smoothstep(.4,.49,abs(fract(beam.x*.148)-.5));
 float shade=seam(beam.x*.775,.019)+seam(beam.y*.445,.032);
 diffuseColor.rgb*=.73+.56*daylight-.24*shade;
 if(c.b>c.r*1.4||c.r>2.*c.b){diffuseColor.rgb*=1.13+.23*fleck;gloss=.64;}
}
if(room==7.&&ride==0.){
 diffuseColor.rgb*=.86+.42*fleck+.19*timber;
 for(int i=0;i<10;i++){
  if(i>=beamN)break;
  vec4 spot=lightsAt[i];
  vec2 r=wp.xz-spot.xy;
  float z=dot(r,spot.zw),u=dot(r,vec2(spot.w,-spot.z));
  float light=smoothstep(.31,.68,z)*exp(-abs(z)*.28-(u*u+pow(abs(wp.y-2.4+.31*z),2.))/max(.24,.37*z*z));
  diffuseColor.rgb+=vec3(.518,.25,.092)*light;
 }
}
