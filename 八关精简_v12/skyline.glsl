// Parallax on the existing atmospheric dome and outer river apron. Resolve
// the same street coordinates for either camera; no camera-facing backdrop.
vec3 district(vec3 ray,vec3 sky){
 vec3 dirR=normalize(ray);
 vec2 look=normalize(dirR.xz+vec2(.00001));
 float slope=dirR.y/max(.16,length(dirR.xz));
 float height=max(.01,cameraPosition.y+8.46);
 vec2 floorPt=cameraPosition.xz+look*height/max(.035,-slope);
 float grove=cloudR(floorPt*.137);
 float block=cloudR(floorPt*.46);
 vec2 street=abs(fract((floorPt+7.2)/vec2(19.,22.))-.5);
 vec3 grass=mix(vec3(.023,.107,.053),vec3(.31,.459,.113),grove)*(.63+.77*block);
 vec3 road=mix(grass,vec3(.257,.277,.261),smoothstep(.387,.429,max(street.x,street.y)));
 vec3 mist=vec3(.55,.705,.794);
 vec3 town=mix(sky,mix(road,mist,.48),1.-smoothstep(-.25,-.035,slope));
 for(int i=0;i<4;i++){
  float layer=float(i),radius=218.-51.*layer;
  // Surround the entire river, blending toward the end walls without a seam.
  vec2 extent=vec2(radius,radius+84.);
  vec2 hit=(extent-sign(look)*(cameraPosition.xz-vec2(0.,83.)))/max(vec2(.0001),abs(look));
  float travel=min(hit.x,hit.y);
  if(travel<1.)continue;
  vec2 point=cameraPosition.xz+travel*look;
  float y=height+travel*slope;
  float u=(hit.x<hit.y?point.y:point.x)+layer*11.62;
  float pitch=10.7+layer*1.24;
  float cell=floor(u/pitch);
  float x=fract(u/pitch);
  vec2 k=vec2(cell,layer*93.+sign(look.x+look.y));
  float seed=rnd(k),tone=rnd(k+.78);
  float roof=floor((7.+seed*seed*(57.-layer*12.))*.392)*2.55;
  float flank=.08+.13*tone;
  float side=1.-smoothstep(.646,.666,x);
  float bay=smoothstep(flank-.007,flank+.007,x)*(1.-smoothstep(.92,.936,x));
  float lip=step(.32,x)*step(x,.71)*(.8+1.6*seed);
  float outline=roof+lip-.83*abs(x-.667);
  float alpha=bay*(1.-smoothstep(outline-.11,outline+.13,y))*smoothstep(-.4,.1,y);
  float high=clamp(y/roof,0.,1.);
  vec2 pane=vec2(x*8.,(y+.97*abs(x-.667))/2.55);
  float lit=rnd(floor(pane)+k);
  float transom=smoothstep(.15,.24,fract(pane.y))*(1.-smoothstep(.76,.85,fract(pane.y)));
  float glass=transom*smoothstep(.11,.23,fract(pane.x))*step(y,roof-.49);
  vec3 stone=mix(vec3(.276,.344,.398),vec3(.844,.649,.415),tone)*(.47+.47*side);
  vec3 mirror=mix(vec3(.03,.085,.13),vec3(.316,.609,.67),high*high)+.099*lit;
  vec3 wall=mix(stone,mirror,glass*.89)*(.67+.35*high)+.13*step(roof-.43,y);
  float shrubs=cloudR(point*.28);
  float tree=step(0.,y)*(1.-smoothstep(1.8,2.12,y-shrubs*6.6));
  vec3 leaves=mix(vec3(.021,.119,.104),vec3(.29,.474,.094),shrubs)*(.49+.49*noiseR(point*.77+vec2(y*.56,y*.23)));
  float haze=clamp((travel-38.)*.0038,.063,.79);
  town=mix(town,mix(mix(wall,leaves,tree),mist,haze),max(alpha,tree));
 }
 return town;
}
