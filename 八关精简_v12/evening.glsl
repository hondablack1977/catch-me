  if(dusk>0.){
   // Orthonormal horizon and a reflected ray below the existing river.
   // Avoid sampling the underside of the HDR panorama as architecture.
   vec2 look=normalize(dir.xz);
   float waterline=-(cameraPosition.y+8.5)/265.;
   float ySky=dir.y/max(.35,length(dir.xz));
   float y=ySky-waterline;
   float bankAz=atan(look.y,-look.x);
   float wet=1.-smoothstep(-.004,.004,y);
   vec2 plane=cameraPosition.xz+dir.xz*(cameraPosition.y+8.5)/max(.023,-dir.y);
   vec2 ripplePos=vec2(dot(plane,vec2(.145,.982)),dot(plane,vec2(-.982,.145)));
   float ripple=cloudR(ripplePos*vec2(.088,.43)+vec2(seaTime*.29,-seaTime*.33));
   float glints=noiseR(ripplePos*vec2(.34,1.25)+seaTime*.71);
   float west=bankAz-.19;
   float glow=exp(-abs(west)*3.);
   float glowBand=exp(-abs(y-.057)*5.1);
   float sun=1.-smoothstep(.023,.026,length(vec2(west,y-.081)));
   vec3 horizonCol=mix(vec3(.942,.478,.196),vec3(.186,.204,.454),smoothstep(.01,.49,y));
   float clouds=cloudR(vec2(bankAz*3.81,y*21.+.3));
   horizonCol=mix(horizonCol,vec3(.98,.371,.145),.47*smoothstep(.39,.67,clouds));
   horizonCol+=vec3(1.,.57,.21)*glow*glowBand+vec3(2.,1.4,.65)*sun;
   float cityU=bankAz+wet*(ripple-.47)*.081;
   float cityY=y*(1.-2.*wet)+wet*(ripple-.47)*.053;
   vec2 strip=vec2(fract(cityU*.159155+.798),.496+cityY*.34);
   vec3 distant=texture2D(plaza,strip).rgb;
   distant=distant/(1.+distant);
   float col=floor(cityU*39.);
   float top=.028+.095*pow(.5+.5*sin(col*5.+1.),2.);
   float fascia=1.-smoothstep(top-.002,top+.002,cityY);
   fascia*=smoothstep(.015,.026,abs(west));
   vec2 grid=vec2(cityU*280.,cityY*159.);
   float lit=smoothstep(.79,.935,rnd(floor(grid)))*step(.341,fract(grid.y));
   vec3 town=mix(vec3(.102,.104,.183),vec3(.34,.227,.206),rnd(vec2(col,2.)))+.167*distant+.071*fract(cityU*39.);
   town+=vec3(.427,.169,.066)*glow+vec3(.91,.384,.112)*lit*.53;
   vec3 bankView=mix(horizonCol,town,fascia);
   vec3 water=mix(vec3(.058,.107,.176),vec3(.28,.217,.213),ripple);
   water+=.21*bankView+.086*glints;
   water+=vec3(1.,.447,.112)*pow(glow,3.)*(.25+.39*ripple+1.78*smoothstep(.624,.85,ripple*.64+glints*.36));
   sky=mix(sky,mix(bankView,water,wet),dusk);
  }
