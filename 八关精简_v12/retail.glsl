float deckH=step(4.96,wp.y);
vec2 crossHQ=wp.xz+vec2(.44,.389)*(5.3+5.*deckH-wp.y);
float bay=length((fract(crossHQ/vec2(6.6,6.86))-.5)*vec2(1.,1.3));
float spill=1.-smoothstep(.05,.47,bay);
diffuseColor.rgb*=.77+.21*spill+.13*N.y+.06*fleck;
if(c.b>c.r*1.28&&c.g>c.r*1.13){
 diffuseColor.rgb+=vista(R)*(.056+.26*rim)+vec3(.082,.072,.055)*spill;
}else if(c.r>.58&&c.b>.44){
 diffuseColor.rgb*=.74+.31*texture2D(stone,wp.xz*.31).r;
}
if(abs(N.y)<.6&&c.b>c.r*1.31&&c.g>.29&&c.r>.143){
 vec2 pane=vec2(abs(N.z)>.6?wp.x:wp.z,wp.y-5.*deckH);
 float seamHQ=seam(pane.x*.83,.026);
 vec3 viewRay=wp+R*6.;
 float arch=pow(abs(sin(viewRay.x*.32+viewRay.z*.41+.31*viewRay.y)),5.);
 float gleamHQ=pow(max(0.,sin((pane.x+.41*pane.y+.85*R.x)*3.8)),10.);
 float roomHQ=1.-smoothstep(.08,.36,abs(fract((pane.y-.144)*1.43)-.5));
 diffuseColor.rgb=mix(vec3(.039,.134,.162),vec3(.274,.514,.597),smoothstep(.96,3.,pane.y))*(.51+.44*arch+.2*roomHQ);
 diffuseColor.rgb+=vec3(.926,.636,.312)*exp(-5.*abs(pane.y-2.79))+.17*gleamHQ*(.53+.41*R.z);
 diffuseColor.rgb+=vista(R)*(.14+.37*rim)+vec3(.24,.13,.031)*seamHQ;
}
if(c.b>.44&&c.r>.48&&abs(N.y)>.7){
 float bed=texture2D(stone,uv*vec2(.64,.37)).r;
 float line=abs(sin(2.12*uv.x-uv.y+bed*6.1));
 diffuseColor.rgb*=vec3(1.,.947,.866)*(.53+1.05*bed+.085*line);
 diffuseColor.rgb+=vec3(.148,.107,.047)*pow(max(0.,R.y),8.)+vista(R)*(.067+.12*rim)*(.66+.51*bed);
}
if(c.g>.11&&c.b>.094&&c.r<.055&&wp.y>.22&&wp.y<6.13){
 diffuseColor.rgb*=.62+.27*spill+.28*abs(R.x);
 diffuseColor.rgb+=mix(vec3(.018,.074,.086),vec3(.226,.434,.48),.5+.5*cos(wp.y*1.79+R.z*3.))*pow(1.-abs(N.y),3.);
}
