// Shared read-only frame inputs. The program hooks run only on material setup.
const v131=(()=>{
 const types=new WeakMap()
 const stamp={value:0}, paws={value:new Float32Array(12)}
 function tag(material,type){
   types.set(material,type)
   material.customProgramCacheKey=()=>type+"-13.1"
 }
 function foot(at,p,enabled){
   const f=paws.value
   f[at]=enabled?p.x:0
   f[at+1]=enabled?p.z:0
   f[at+2]=enabled?p.y:0
   f[at+3]=enabled?1:0
 }
 function view(g,r){
   stamp.value=g.time||0
   for(let i=0;i<2;i++){
     const a=g.runners[i]
     foot(i*4,a?.p,a&&a.zone===r.zone&&!a.transit&&!a.ride&&a.course===r.course)
   }
   foot(8,g.b,g.b&&!g.hop&&!r.transit&&!r.ride&&g.station===(r.course?.id??(r.zone==="mall"?2:1)))
 }
 function finish(s,mat){
   const f=s.fragmentShader, end='#include <opaque_fragment>'
   // These existing ocean and sky shaders emit colour directly.
   if(f.includes("float sector=(d.x+.43*d.y-.49*d.z)")){
     s.fragmentShader=f.replace("gl_FragColor=vec4(col,1.);",sea+"\n gl_FragColor=vec4(col,1.);")
     return
   }
   if(f.includes("uniform float clock,mode,visibility;")&&f.includes("float caustic=")){
     s.fragmentShader=f.replace("float d=length(pos);",whale+"\n float d=length(pos);")
     return
   }
   if(f.includes("uniform float openAir,seaTime;")){
     s.fragmentShader=f.replace("gl_FragColor.rgb=mix(gl_FragColor.rgb,sky,openAir);",sky+"\n gl_FragColor.rgb=mix(gl_FragColor.rgb,sky,openAir);")
     return
   }
   if(!f.includes(end))return
   const type=types.get(mat)
   const add=(body,head='')=>{
      s.fragmentShader=head+'\n'+f.replace(end,'\n{\n'+body+'\n}\n'+end)
   }
   const surface=(body,point)=>{
     s.uniforms.vTime=stamp
     s.uniforms.vFeet=paws
     add(body+'\noutgoingLight*=vGround('+point+');',floorHeader)
   }
   if(type==='animal')add(anim)
   else if(type==='people')add(people)
   else if(f.includes('float k=floor(fKind+.5)'))surface(office,'p')
   else if(f.includes('gloss*=1.-insideHQ'))surface(mall,'wp')
   else if(f.includes('roughnessFactor=mix(.78,.235,gloss)'))surface(rooms,'wp')
   else if(f.includes('uniform sampler2D mirrorMap,grainN'))surface(arcade,'w')
   else if(f.includes('varying vec3 units;')&&f.includes('hallIndex'))add(props)
   else if(f.includes('flat varying float typ;varying vec3 localW;')){
     s.uniforms.vTime=stamp
     s.vertexShader='uniform float vTime;\n'+s.vertexShader.replace('localW=position;typ=sewing;',wind)
     add(nature,'uniform float vTime;')
   }
   else if(f.includes("uniform float rideId,rideClock;"))add(rides)
   else if(f.includes("uniform float clockB,rideId;"))add(river)
   else if(f.includes("uniform vec4 waveTrail[3]"))add(flume)
   else if(f.includes("bool cloth=k==1.||k==2.||k==8."))add(silk)
 }
 // Tight occlusion + long directional penumbra. Suppress at height and on other decks.
 const floorHeader=`
 uniform vec4 vFeet[3];
 uniform float vTime;
 float vGround(vec3 pointV){
    float vOcclusion=0.;
    for(int i=0;i<3;i++){
       vec4 paw=vFeet[i];
       vec2 d=pointV.xz-paw.xy;
       float h=paw.z-pointV.y;
       float att=paw.w*smoothstep(-.13,-.015,h)*(1.-smoothstep(.12,1.2,h));
       vec2 f=d-vec2(.23,.18);
       float pen=dot(f,f)-.58*pow(abs(dot(f,vec2(.8,.6))),2.);
       vOcclusion=max(vOcclusion,att*(.26*exp2(-dot(d,d)*13.)+.24*exp2(-pen*4.6)));
    }
    return 1.-vOcclusion;
 }
 float vPane(vec2 x){
    vec2 border=abs(fract(x)-.5);
    return 1.-smoothstep(.404,.491,max(border.x,border.y));
 }
 `
 // Use the painted albedo to keep dark fur and eyebrow details, even at grazing angles.
 const anim=`
   vec3 vDir=normalize(vViewPosition);
   float vRim=1.-clamp(dot(vDir,normal),0.,1.);
   float vTip=smoothstep(-.47,.6,dot(normal,vec3(-.59,.77,.22)));
   vec3 vFur=sqrt(max(vec3(0.),diffuseColor.rgb));
   float vSheen=vRim*vRim*(.13+.72*vTip);
   outgoingLight*=mix(vec3(.88,.875,.93),vec3(1.10,1.064,1.01),vTip);
   outgoingLight+=vSheen*(vec3(1.,.815,.54)*(.11+.89*vFur))+.024*vFur*vTip;
 `
 const people=`
   float vSky=smoothstep(-.6,.86,dot(normal,vec3(-.54,.78,.3)));
   float vEdge=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   outgoingLight*=mix(vec3(.74,.77,.86),vec3(1.13,1.085,1.01),vSky);
   outgoingLight+=vEdge*vEdge*vec3(.25,.19,.14)*vSky;
 `
 const office=`
   if(k==1.||k==6.||k==7.){
     float vSide=k==7.?.07:1.;
     vec2 vCeil=(p.xz+R.xz*(3.98-p.y)/max(.18,R.y))*.25;
     vec2 vStrip=abs(fract(vCeil)-.5);
     float vPaneLight=(1.-smoothstep(.066,.21,vStrip.y))*(1.-smoothstep(.22,.42,vStrip.x));
     outgoingLight*=mix(vec3(.88,.91,.96),vec3(1.09,1.035,.96),clamp(bright*1.65+.17*pool,0.,1.));
     outgoingLight+=vec3(.96,.84,.68)*shade*nearDetail*vSide*max(.0,N.y)*(.081+.31*grazing)*vPaneLight*(1.-.71*rough);
   }else if(k==2.){
     outgoingLight*=.89+.12*sideLight;
     outgoingLight+=vec3(.125,.15,.18)*grazing*sideLight*nearDetail;
   }
 `
 const mall=`
   vec2 vVault=wp.xz+rHQ.xz*4.3/max(.31,rHQ.y);
   float vWindow=vPane(vVault*vec2(.54,.32))*(1.-smoothstep(.31,.49,abs(fract(vVault.x*.067)-.5)));
   float vSun=smoothstep(.29,.94,sunHQ);
   vec3 vBounce=mix(vec3(.58,.82,1.)*(.035+.26*vWindow),vec3(.99,.72,.47)*pool*.41,lower);
   outgoingLight*=mix(vec3(.79,.83,.89),vec3(1.09,1.04,.99),vSun);
   outgoingLight+=vBounce*ao*occ*(.34+1.65*rimHQ)*(.72+.46*porosity);
 `
 const rooms=`
   float vUp=smoothstep(.54,.93,N.y);
   float vNear=1.-smoothstep(9.,37.,length(vViewPosition));
   if(vUp>0.&&vNear>0.&&ride==0.){
     vec2 vCoord=wp.xz;
     float vGlide=smoothstep(.09,.83,1.-abs(dot(N,E)));
     vec2 vRay=vCoord+R.xz*4.5/max(.21,R.y);
     vec2 vAxis=vCoord*mat2(.941,.338,-.338,.941);
     float vLight=latticeSun(wp);
     vec3 vTint=outgoingLight;
     if(room==3.){
       float vRed=smoothstep(.022,.24,c.r-c.g);
       float vNap=clamp(.97+fleck*.55,.78,1.18);
       vTint*=mix(vec3(.8,.78,.85),vec3(1.15,1.09,1.01),vLight)*mix(1.,vNap,vRed);
       vTint+=vec3(1.,.58,.25)*(.044+.116*vGlide)*vLight*(1.-.66*vRed);
     }else if(room==4.){
       vec2 vWind=vec2(.024*sin(vTime*1.54+vCoord.y),.027*cos(vTime*1.26+vCoord.x*.73));
       float vLeaf=texture2D(fibre,vCoord*.093+vWind).g;
       float vShade=dappleW(wp+vec3(vWind.x,0.,vWind.y)*3.);
       vTint*=mix(vec3(1.07,1.025,.94),vec3(.64,.76,.84),clamp(vShade,0.,1.))*(.93+vLeaf*.14);
     }else if(room==5.){
       float vBox=latticeSun(vec3(vRay.x,0.,vRay.y));
       vTint*=vec3(.89,.88,.9)+vLight*vec3(.22,.24,.25);
       vTint+=vec3(.61,.823,1.)*vBox*(.022+.21*vGlide)*(.74+.38*timber);
     }else if(room==6.){
       if(subHQ>.5){
         float vBeam=sin(vCoord.x*.89+cos(vCoord.y*.71+vTime*.54)+vTime*.67);
         vTint*=mix(vec3(.51,.81,.92),vec3(1.23,1.16,.97),smoothstep(-.89,.73,vBeam));
       }else vTint+=vec3(.17,.62,.81)*vPane(vRay*vec2(.42,.23))*(.05+.25*vGlide);
     }else if(room==7.){
       vec2 vHot=fract(vAxis*vec2(.087,.13))-.5;
       float vKey=exp2(-dot(vHot,vHot)*11.);
       vTint*=mix(vec3(.69,.72,.84),vec3(1.46,1.17,.95),vKey*(.65+.45*vLight))*(.6+.44*timber);
       vTint+=vec3(1.,.56,.215)*vKey*(.043+.15*vGlide);
     }
     outgoingLight=mix(outgoingLight,vTint,vUp*vNear);
   }
 `
 const props=`
   float vLit=smoothstep(-.47,.69,dot(Nr,normalize(vec3(-.69,.71,.27))));
   if(rr==1.||rr==3.||rr==7.){
     outgoingLight*=mix(vec3(.73,.735,.824),vec3(1.14,1.07,1.01),vLit);
     outgoingLight+=tint*rim*(.17+.42*vLit);
   }
   if(rr==2.)outgoingLight+=vec3(.42,.52,.63)*pow(max(0.,dot(R,normalize(vec3(.28,.81,.53)))),28.);
 `
 const arcade=`
   vec3 vSharp=textureLod(mirrorMap,uvN,.96+gr).rgb;
   float vFade=smoothstep(.35,1.,1.-abs(normalize(vViewPosition).y));
   outgoingLight+=vSharp*(.085+.12*vFade)*edge+spill*.18;
   outgoingLight*=.86+.14*getShadowMask();
 `
 // Local part-space bending leaves the root and collision geometry unchanged.
 const wind=`
  localW=position;typ=sewing;
  if(sewing==5.){
    vec3 vRoot=modelMatrix[3].xyz;
    #ifdef USE_INSTANCING
     vRoot+=instanceMatrix[3].xyz;
    #endif
    float vWave=dot(vRoot.xz,vec2(.71,.37))+vTime*1.73;
    float vLift=smoothstep(-.29,.32,position.y);
    transformed.x+=vLift*(.027*sin(vWave+position.y*2.)+.009*cos(vWave*2.4+position.z));
    transformed.z+=.016*vLift*cos(vWave*1.16);
  }
 `
 const nature=`
   if(typ==5.){
     float vBack=smoothstep(-.6,.87,dot(-eye,vec3(.57,.82,.39)));
     outgoingLight*=mix(vec3(.76,.87,.93),vec3(1.14,1.11,.93),smoothstep(-.64,.86,lightW));
     outgoingLight+=vBack*(rim+.28)*vec3(.64,.78,.12)*base;
   }
   if(immersed>.5&&typ>=10.){
     float vPhase=dot(q,vec3(.83,-.35,.49))+.36*sin(.66*q.z+.51*vTime)+.43*vTime;
     float vShaft=smoothstep(.37,1.,sin(vPhase)+.25*cos(vPhase*2.2+.53*vTime));
     float vCone=smoothstep(.21,.93,dot(-eye,vec3(.23,.85,-.48)));
     float vWater=1.-smoothstep(16.,53.,length(vViewPosition));
     if(typ==10.||typ==11.||typ==15.){
       outgoingLight*=mix(vec3(.54,.85,.94),vec3(1.23,1.15,1.),(.37+.63*vShaft)*(.6+.4*n.y));
       outgoingLight+=focus*vec3(.46,.78,.63)*(.36+.55*vShaft);
     }
     outgoingLight+=vec3(.085,.41,.51)*vShaft*(.095+vCone*.61)*vWater;
   }
 `
 const rides=`
   vec3 vKey=mix(vec3(.94,.81,.68),vec3(1.,.44,.17),evening);
   float vHigh=pow(max(0.,dot(r,normalize(vec3(-.36,.59,.68)))),24.);
   float vRail=1.-smoothstep(.018,.15,abs(r.y-.19+.086*r.z));
   float vUnder=smoothstep(-.61,.47,dot(n,vec3(-.36,.72,.56)));
   if(kind==1.||kind==2.||kind==22.||kind==9.||kind==13.){
     outgoingLight*=mix(vec3(.72,.76,.84),vec3(1.1,1.055,1.),vUnder);
     outgoingLight+=vKey*(.51*vHigh+.22*vRail)*(.36+.64*vUnder);
     outgoingLight+=edge*mix(vec3(.083,.147,.246),vKey*.36,evening);
   }else if(kind==3.){
     outgoingLight+=vRail*mix(vec3(.095,.12,.16),vKey*.23,evening);
   }else if(kind==4.||kind==5.||kind==7.||kind==21.){
     outgoingLight*=mix(vec3(.77,.8,.89),vec3(1.18,1.12,1.05),vUnder);
     outgoingLight+=.16*edge*base;
   }
 `
 const silk=`
   if(cloth){
      float vHem=smoothstep(-.59,.7,dot(nHQ,vec3(.34,.69,.64)));
      outgoingLight*=mix(vec3(.7,.73,.84),vec3(1.18,1.1,1.07),vHem);
      outgoingLight+=rimHQ*vHem*(.08+.41*baseTone);
   }else if(alloy){
      outgoingLight+=vec3(.41,.37,.24)*pow(max(.0,dot(rHQ,normalize(vec3(-.42,.71,.57)))),16.);
   }
 `
 const sea=`
   // Direction in world space keeps the sun shafts aligned in independent views.
   vec3 vHorizon=col;
   float vHaze=smoothstep(-.35,.67,d.y);
   float vBand=sector+.06*sin(4.9*sector+clock*.23);
   float vFan=.46+.24*sin(23.*vBand+.29*clock)+.21*cos(46.*vBand-.19*clock)+.09*sin(92.*vBand+.27*clock);
   float vPower=smoothstep(.38,.88,vFan)*smoothstep(-.41,.32,d.y);
   col*=mix(vec3(.28,.59,.84),vec3(1.09,1.13,1.07),vHaze);
   col+=vec3(.23,.62,.68)*vPower*(.52+.35*sun)*(1.-.66*deep);
   col+=vec3(.68,.81,.73)*sun*(.52+.49*ribbon);
   col=mix(vHorizon,col,smoothstep(.015,.235,d.y));
 `
 const whale=`
   float vCaustic=smoothstep(.54,.94,.52+.31*cos(local.z*3.2+.36*clock)+.19*sin(5.*local.x+clock*.53+local.y));
   col*=mix(vec3(.61,.76,.92),vec3(1.07,1.12,1.13),key);
   col+=vec3(.16,.43,.49)*key*key*vCaustic*(.27+.32*w);
 `
 const sky=`
   float vCloud=cloudSpace*smoothstep(.38,.67,puffs)*(1.-smoothstep(.66,.93,puffs));
   sky*=mix(vec3(1.),vec3(.79,.87,1.),vCloud*(1.-dusk));
   sky+=mix(vec3(.16,.119,.094),vec3(.24,.079,.024),dusk)*vCloud*sunbeam;
 `
 const river=`
   float vWavelet=smoothstep(.33,.53,valley+.057*sin(P.z*15.+clockB*.73)+.056*cos(9.*P.x-clockB));
   float vFlash=pow(max(.0,dot(r,normalize(vec3(.28,.53,.78)))),9.);
   float vStream=1.-smoothstep(10.,13.,bank);
   outgoingLight*=mix(vec3(1.),vec3(.71,.91,1.06),vStream);
   outgoingLight+=mix(vec3(.61,.94,1.),vec3(1.,.52,.18),step(7.5,rideId))*vStream*vWavelet*(.15+.92*vFlash);
 `
 const flume=`
   vec3 vTorrent=normalize(cameraPosition-worldPoint);
   float vSurface=smoothstep(.32,.78,1.-abs(vTorrent.y));
   outgoingLight*=mix(vec3(.5,.81,1.06),vec3(1.01,.99,.96),whitewater);
   outgoingLight+=vec3(.2,.76,.85)*vSurface*max(0.,.16+.19*churn)*(1.-whitewater);
 `

 return {view,tag,finish}
})();
