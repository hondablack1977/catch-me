uniform vec4 groves[24],anchorW[16];
uniform int groveN,anchorN;
uniform float tide;
float dappleW(vec3 p){
 vec2 q=p.xz+p.y*vec2(.63,.43);
 vec2 mask=vec2(0.);
 for(int i=0;i<24;i++){
  if(i>=groveN)break;
  vec4 tree=groves[i];
  vec2 rel=(q-tree.xy)/tree.z;
  float dd=dot(rel,rel);
  mask.x=max(mask.x,tree.w*(1.-smoothstep(.03,1.4,dd)));
 }
 float a=sin(q.x*7.+q.y*4.1)+cos(q.y*6.3+q.x*2.);
 float s=sin(q.x*1.9-q.y*1.7)+.61*sin(2.9*q.x+3.81*q.y);
 float flick=sin(q.x*17.2+s*2.3)+cos(q.y*19.+2.2*a);
 return smoothstep(.06,.59,mask.x+.194*s+.124*a+.224*flick)*smoothstep(.0,.14,mask.x);
}
float contactW(vec2 p){
 float ao=1.;
 for(int j=0;j<16;j++){
  if(j>=anchorN)break;
  vec4 a=anchorW[j];
  ao*=1.-a.w*(1.-smoothstep(.13,1.22,length(p-a.xy)/a.z));
 }
 return max(.15,ao);
}
uniform float immersed;
float causticW(vec2 v,float t){
 vec2 p=v*.881;
 p+=.34*vec2(sin(1.94*p.y+t*.79)+.3*cos(3.44*p.x-.68*t),cos(p.x*1.68-t*.57)+.5*sin(3.71*p.y+t*.48));
 float a=sin(p.x*2.16+cos(p.y*.72+t*.46))+.71*cos(2.93*p.y+t*.47);
 float b=sin(3.11*p.y+sin(p.x+t*.43))+cos(2.71*p.x-t*.73);
 float fade=.34+.31*sin(.718*v.x+.74*v.y+t*.35)+.37*cos(.674*v.x-.33*v.y);
 return clamp(.044+.21*exp(-2.5*a*a)+(.96*exp(-24.*a*a)+.54*exp(-14.*b*b))*smoothstep(-.35,.84,fade),0.,1.24);
}
float lightwell(vec3 ray,float t){
 float x=atan(ray.x+.31,ray.z-.24);
 float g=.49+.26*sin(x*19.+t*.31)+.14*cos(x*41.-t*.21)+.11*sin(x*78.+t*.56);
 return g*g*max(.07,.6+ray.y);
}
float soilNoise(vec2 cell){
 vec3 j=fract(vec3(cell.xyx)*vec3(.113169,.103117,.09137));
 j+=dot(j,j.yzx+31.32);
 return fract((j.x+j.z)*j.y);
}
