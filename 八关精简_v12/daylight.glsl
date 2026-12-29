float latticeSun(vec3 world){
 vec2 uvL=(world.xz+world.y*vec2(.87,-.39))*mat2(.941,.338,-.338,.941);
 vec2 frame=abs(fract(uvL*vec2(.61,.39))-.5);
 vec2 blur=min(fwidth(uvL)*.36,vec2(.17));
 vec2 mullion=smoothstep(vec2(.414)-blur,vec2(.48)+blur,frame);
 float bay=1.-smoothstep(.27,.472,abs(fract(uvL.x*.122)-.5));
 float face=1.-max(mullion.x,mullion.y)*.82;
 return mix(.12,.98,bay*face);
}
