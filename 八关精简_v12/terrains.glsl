if(room==4.&&ride==0.){
 float grass=smoothstep(.0,.07,c.g-c.r);
 float sun=dappleW(wp);
 vec2 uP=wp.xz*vec2(.751,1.155);
 float dust=texture2D(stone,uP*.32).r;
 vec2 gridP=wp.xz*mat2(15.17,12.49,-12.49,15.17);
 vec2 gridFine=wp.xz*mat2(-25.67,49.17,49.17,25.67);
 float pebbles=soilNoise(floor(gridP));
 float grains=soilNoise(floor(gridFine));
 float fadeDust=1.-smoothstep(.03,.093,length(fwidth(wp.xz)));
 float grit=.5+mix(.0,.41*(grains-.5)+.245*(pebbles-.5),fadeDust);
 float moss=texture2D(oak,uP*.39).r;
 float island=texture2D(stone,uP*.42).r+.237;
 float speck=smoothstep(.18,.32,abs(grit-.49));
 vec3 garden=mix(vec3(.168,.268,.041),vec3(.344,.497,.064),smoothstep(.37,.59,island));
 vec3 ochre=mix(vec3(.533,.278,.106),vec3(1.03,.724,.411),.29+grit*.24+.32*island);
 vec3 dirt=ochre*(.39+1.48*dust+.58*grit+.19*moss)+.12*speck;
 float gritDot=soilNoise(floor(wp.xz*82.));
 dirt*=1.+.18*(gritDot-.5)*(1.-smoothstep(.008,.046,length(fwidth(wp.xz))));
 vec3 base=mix(dirt,garden*(.13+grit+.61*dust),grass);
 float deck=smoothstep(.109,.47,wp.y);
 diffuseColor.rgb=mix(base,diffuseColor.rgb*(.58+2.*moss+.43*grit),deck);
 diffuseColor.rgb*=mix(vec3(1.07,1.,.92),vec3(.31,.388,.487),sun)*contactW(wp.xz);
 gloss=.13+deck*.27;
}
if(room==6.&&ride==0.&&subHQ<.5){
 vec2 reefTile=wp.xz*1.24;
 float grout=max(seam(reefTile.x,.009),seam(reefTile.y,.009));
 float glossR=texture2D(stone,wp.xz*.32).r;
 vec2 ribs=wp.xz+R.xz*6.3;
 float panel=1.-smoothstep(.016,.071,abs(fract(ribs.y*.125)-.5));
 float reflected=pow(max(0.,sin(ribs.x*.731)),5.)*panel;
 diffuseColor.rgb*=vec3(.81,1.06,1.04)*(.69+1.03*glossR+.33*fleck-.28*grout);
 diffuseColor.rgb+=vec3(.09,.25,.27)*(.26+.4*glossR+reflected);
 gloss=.82;
}
