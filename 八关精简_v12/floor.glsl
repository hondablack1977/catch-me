float feetShadow=1.;
if((room==3.||room==5.||room==7.)&&ride==0.){
 float occl=1.;
 vec2 plankUV=wp.xz*vec2(.4,3.32);
 vec2 cell=floor(vec2(plankUV.x+.211*floor(plankUV.y),plankUV.y));
 float offsetB=fract(52.982*fract(.06711*cell.x+.005837*cell.y));
 vec2 woodUV=vec2(wp.x*.347+.46*offsetB,wp.z*1.242+.61*offsetB);
 float streak=texture2D(oak,woodUV).r;
 float clearcoat=texture2D(stone,woodUV*.911).r;
 float flecks=texture2D(fibre,wp.xz*.344).r;
 float fibrous=clamp(.68+2.12*streak+.18*offsetB,.48,1.73);
 float grainAmt=abs(streak-.164);
 float plankEdge=max(seam(plankUV.x+.211*floor(plankUV.y),.003),seam(plankUV.y,.009));
 float glossPatch=clamp(.58+2.*clearcoat+.39*fleck,.46,1.59);
 float glancing=pow(1.-min(.99,abs(R.y)),2.);
 float rawReflection=smoothstep(.12,.63,abs(R.y)+.53*R.x+fleck*.18);
 float wetPatch=glancing*glossPatch;
 vec3 rawTimber=vec3(1.,.94,.83)*fibrous*(1.-.37*plankEdge);
 for(int i=0;i<28;i++){
  if(i>=feetN)break;
  vec4 foot=underFeet[i];
  float u=length(wp.xz-foot.xy)/foot.z;
  feetShadow*=1.-foot.w*(1.-smoothstep(.24,1.39,u));
 }
 if(room==3.){
  for(int j=0;j<48;j++){
   if(j>=seatN)break;
   vec4 seat=seatsHQ[j];
   vec2 away=wp.xz-seat.xy;
   if(dot(away,away)>.94)continue;
   vec2 loc=abs(mat2(seat.z,seat.w,-seat.w,seat.z)*away);
   float foot=length(loc-vec2(.23,.22));
   float cushion=length((away+vec2(.134,.161))*vec2(.91,1.));
   feetShadow*=(1.-.86*exp(-foot*foot*76.))*(1.-.59*exp(-cushion*cushion*4.71));
  }
  float nearest=9999.; vec2 motif=vec2(0.);
  for(int i=0;i<88;i++){
   if(i>=rugN)break;
   vec4 b=rug[i];
   vec2 rel=wp.xz-b.xy; if(any(greaterThan(abs(rel-.5*b.zw),abs(b.zw)*.5+3.2)))continue;
   float m=dot(rel,b.zw)/max(.0001,dot(b.zw,b.zw));
   vec2 q=rel-b.zw*clamp(m,.0,1.);
   float r=dot(q,q);
   if(r<nearest){nearest=r;motif=vec2(rugAt[i]+m*length(b.zw),sqrt(r));}
  }
  float u=motif.x,v=sqrt(nearest),aa=min(.073,fwidth(v));
  float match=1.-smoothstep(2.706,2.74+aa,v);
  float green=smoothstep(-.058,.045,c.g-c.r);
  vec3 rugBase=mix(vec3(.438,.021,.028),vec3(.013,.108,.097),green);
  float pile=texture2D(fibre,wp.xz*vec2(.78,1.42)).r;
  float nap=sin(motif.x*4.+pile*.46+flecks)*.091;
  rugBase*=.297+.79*fleck+.48*weave+.75*pile+.4*flecks+nap+.46*glancing;
  rugBase+=vec3(.079,.015,.008)*abs(R.x)*pile;
  vec2 rpt=vec2(fract(u/.82)-.5,(v-2.218)*1.34);
  float a=atan(rpt.y,rpt.x),b=length(rpt);
  float rose=1.-smoothstep(.008,.016+aa,abs(b-.179-.057*cos(a*6.)));
  float coil=1.-smoothstep(.01,.015+aa,abs(b-.089));
  float edge=min(min(abs(v-2.663),abs(v-2.583)),abs(v-2.029));
  float line=1.-smoothstep(.01,.018+aa,edge);
  vec3 gold=vec3(.87,.427,.104)*(.82+.25*fleck);
  float rosette=1.-smoothstep(.12,.221+aa,b-.036*cos(a*6.));
  float leaf=smoothstep(.037,.159,b)*rosette*(.4+.6*pow(abs(cos(3.*a)),4.));
  float cord=1.-smoothstep(.008,.027+aa,abs(v-2.469-.052*cos(u*15.32)));
  float loop=1.-smoothstep(.006,.016+aa,abs(v-2.475+.049*cos(u*15.32)));
  float braid=(1.-smoothstep(.019,.06+aa,abs(v-2.604)))*(.53+.4*sin(86.*u));
  rugBase*=1.-.35*smoothstep(1.991,2.043,v);
  float pattern=max(max(braid,.97*cord),max(.78*loop,.81*leaf));
  vec3 silk=mix(rugBase,gold,max(pattern,max(line,.94*max(coil,rose))))*(1.-.33*smoothstep(2.67,2.74,v));
  float pane=latticeSun(wp);
  vec3 shade=mix(vec3(.52,.46,.42),vec3(1.78,1.46,1.11),pane);
  float cut=.99;
  diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.68,.33,.13)*timber,step(.1,float(rugN))*(1.-smoothstep(2.74,3.37,v))),silk,match)*shade*(cut+.087*fleck+.043);
  diffuseColor.rgb*=mix(.71*rawTimber,vec3(1.),match);
  diffuseColor.rgb+=vec3(.397,.198,.061)*wetPatch*pane*(1.-.81*match);
  gloss=mix(.73,.086,match);
 }
 if(room==5.){
  float pane=latticeSun(wp);
  vec2 reflGrid=wp.xz+R.xz*min(9.,4.1/max(.15,R.y));
  float reflected=latticeSun(vec3(reflGrid.x,0.,reflGrid.y));
  diffuseColor.rgb*=mix(vec3(.88),rawTimber,.91);
  diffuseColor.rgb+=vec3(.21,.29,.32)*wetPatch*reflected*pane;
 }else if(room==7.){
  diffuseColor.rgb*=mix(vec3(.83),rawTimber,.89);
  diffuseColor.rgb+=vec3(.239,.097,.033)*wetPatch*rawReflection;
 }
 
}
if(room==5.&&ride==0.){
 vec2 court=wp.xz*mat2(.836,.549,-.549,.836);
 float skylight=1.-smoothstep(.37,.498,abs(fract(court.x*.148)-.5));
 float lattice=max(seam(court.x*.775,.035),seam(court.y*.445,.043));
 float panes=latticeSun(wp);
 vec2 tileN=wp.xz*vec2(3.33,.28);
 float jointN=max(seam(tileN.x,.013),seam(tileN.y+.304*floor(tileN.x),.003));
 diffuseColor.rgb*=vec3(.65,.98,.92)*(.64+.92*panes+.23*fleck-.15*jointN);
 diffuseColor.rgb+=vec3(.23,.18,.113)*panes*(.18+.68*pow(1.-abs(R.y),3.));
 vec2 windowRay=wp.xz+R.xz*min(14.,4.7/max(.12,R.y));
 float glassGlow=latticeSun(vec3(windowRay.x,0.,windowRay.y));
 float skyBounce=pow(1.-min(abs(R.y),1.),2.3)*glassGlow;
 diffuseColor.rgb+=vec3(.279,.382,.472)*skyBounce*(.44+panes*.75);
 vec2 paneEdge=windowRay*mat2(.877,.48,-.48,.877);
 float gridLight=(1.-smoothstep(.352,.488,abs(fract(paneEdge.x*.284)-.5)))*(1.-smoothstep(.363,.477,abs(fract(paneEdge.y*.541)-.5)));
 float bandLight=pow(.5+.5*cos(.49*paneEdge.x+.14*paneEdge.y),3.);
 float shineCourt=(.31+.71*skyBounce)*gridLight*bandLight;
 diffuseColor.rgb+=vec3(.38,.433,.475)*shineCourt*(.52+.8*texture2D(stone,wp.xz*.34).r);
 diffuseColor.rgb*=1.-.12*jointN;
 gloss=.69;
}
if(room==7.&&ride==0.){
 // Saw cuts end at plank boundaries. Baked colour here excludes the generic
 // floor weave, so no regular cloth grid shows through the boards.
 vec2 cut=wp.xz*vec2(.313,2.77);
 cut.x+=fract(floor(cut.y)*.417);
 vec2 board=floor(cut);
 float b=fract(dot(board,vec2(.31831,.64444)));
 float joint=max(seam(cut.x,.002),seam(cut.y,.007));
 float nail=seam(cut.x+.023,.0035)*seam(cut.y+.129,.02);
 vec2 grainUV=vec2(wp.x*.263+board.y*.316,wp.z*1.82+b);
 float oakTone=texture2D(oak,grainUV).r;
 float streak=texture2D(oak,grainUV*vec2(.76,2.42)).r;
 float patina=texture2D(stone,wp.xz*.62).r;
 float grain=smoothstep(.04,.43,oakTone+.37*streak);
 vec3 plank=mix(vec3(.185,.065,.026),vec3(.73,.371,.117),clamp(.14+.58*grain+.235*b+.29*streak,0.,1.));
 vec2 grille=mat2(.89,.456,-.456,.89)*wp.xz;
 vec2 bay=mod(grille+vec2(1.2,1.),vec2(8.,7.))-vec2(4.,3.5);
 float light=exp(-.101*bay.x*bay.x-.302*bay.y*bay.y);
 float wash=seam(grille.x*.125,.008)+.58*seam(grille.x*.125+.046,.008);
 diffuseColor.rgb=plank*(.67+.85*light)*(1.-.23*wash);
 for(int i=0;i<10;i++){
  if(i>=beamN)break;
  vec4 spot=lightsAt[i];
  vec2 ray=wp.xz-spot.xy;
  float depth=dot(ray,spot.zw);
  float lateral=dot(ray,vec2(spot.w,-spot.z));
  float lamp=smoothstep(.13,1.56,depth)*exp(-pow(abs(depth-3.6)*.332,2.)-lateral*lateral*.264);
  float glare=pow(max(0.,dot(R,normalize(vec3(spot.x-wp.x,2.43,spot.y-wp.z)))),17.);
  float reach=exp(-pow(abs(depth-1.65)*.46,2.)-lateral*lateral*.63);
  vec2 castRay=ray+vec2(.81,1.1);
  float castAmt=exp(-pow(abs(dot(castRay,vec2(.76,-.64)))*2.46,2.)-dot(castRay,castRay)*.46);
  diffuseColor.rgb+=lamp*vec3(1.87,.76,.191)*plank+glare*vec3(1.33,.704,.193)*(.38+patina*1.72)+vec3(.57,.24,.046)*reach*(.4+grain);
  diffuseColor.rgb*=1.-.63*castAmt;
 }
 diffuseColor.rgb*=1.-.54*joint-.4*nail;
 vec2 bounced=wp.xz+R.xz*min(16.,3.72/max(.21,R.y));
 float streaks=exp(-1.73*pow(abs(mod(bounced.x+.37*bounced.y,6.3)-3.15),2.));
 diffuseColor.rgb+=vec3(.46,.229,.077)*streaks*(.21+.59*grain)*pow(1.-abs(R.y),1.88);
 gloss=.63+.16*patina;
}
diffuseColor.rgb*=max(.074,feetShadow);
