const path=require('path'),fs=require('fs'),assert=require('assert/strict')
exports.install=(b,nature)=>{
 const original=b.onLoad
 if(nature)original({filter:/(pelagic|basin)[.]js$/},({path:p})=>{
  let code=fs.readFileSync(p,'utf8')
  const change=(a,b)=>{assert.equal(code.split(a).length,2,a);code=code.replace(a,b)}
  if(p.endsWith('/basin.js')){
   change('gl_FragColor=vec4(col,.73-deep*.29);',`float wave=cos(6.17*p.x+.61*f+a)+sin(7.28*p.y+.733*f-a);
    float crest=pow(max(0.,.51*wave),8.);
    col=mix(col,vec3(.062,.27,.35),.27+.12*sin(3.1*p.y+.35*f));
    col+=vec3(.49,.63,.53)*crest+.28*smoothstep(.72,.95,cos(1.9*p.y+.26*f))*(.78+.22*glint);
    gl_FragColor=vec4(col,.73-deep*.29);`)
  }else{
   change('if(mode==4.) col+=',`float ripple=sin(local.x*6.2+sin(local.z*8.))*.49+cos(local.y*9.3+local.z*6.+sin(local.x*9.))*.51;
    col*=.96+.048*ripple+.14*key;
    col+=vec3(.08,.24,.29)*pow(max(0.,dot(reflect(-eye,N),normalize(vec3(-.39,.83,.22)))),9.);
    if(mode==4.) col+=`)
   change('gl_FragColor=vec4(col,1.);',`vec2 sheet=d.xz/max(.14,d.y);
    float ripple=cos(11.*sheet.x+sin(sheet.y*8.+clock*.61)+clock*.28)+sin(17.*sheet.y+.41*clock+cos(7.*sheet.x));
    float pulse=smoothstep(.16,.82,d.y)*(.5+.167*ripple);
    float beam=pow(.53+.47*sin(19.*x+.4*cos(31.*x+clock*.46)),3.);
    col+=vec3(.32,.78,.81)*(pulse+.4*beam*h*h+.18*sun);
    float diagonal=pow(.5+.5*cos((d.x+.47*d.y)*27.+sin(d.z*14.+clock*.2)),3.);
    col+=vec3(.084,.252,.277)*diagonal*exp(-abs(d.y-.32)*2.4);
    vec2 currentS=vec2(sheet.x+.065*cos(sheet.y*9.81+clock*.25),sheet.y+.08*sin(sheet.x*7.91-clock*.41));
    float corrugation=.55*sin(21.*currentS.x+cos(31.*currentS.y+clock*.67)+.31*clock)+.49*cos(currentS.y*19.1+currentS.x*8.3+clock*.79)+.54*sin(16.63*currentS.x-13.04*currentS.y-.38*clock);
    float shoal=.62+.24*cos(sheet.x*4.74+sheet.y*8.18)+.14*sin(sheet.y*7.5+clock*.36);
    float ribbon=smoothstep(.43,1.39,corrugation)*smoothstep(.17,.83,d.y);
    float sector=(d.x+.43*d.y-.49*d.z)/(1.04-d.y*.71);
    float flare=pow(max(0.,cos(13.*sector+.19*sin(27.*sector+clock*.2))),6.);
    col=mix(haze,col,smoothstep(-.04,.29,d.y));
    col+=vec3(.104,.394,.436)*flare*smoothstep(-.23,.44,d.y)*(1.-.72*deep)+vec3(.31,.63,.61)*ribbon*shoal;
    col*=1.-.116*(1.-ribbon)*smoothstep(.16,.67,d.y);
    gl_FragColor=vec4(col,1.);`)
  }
  return {contents:code,resolveDir:path.dirname(p)}
 })
 if(nature)original({filter:/wild[.]js$/},({path:p})=>({contents:fs.readFileSync(p,'utf8').replace('/*WILD*/',fs.readFileSync('sun.glsl','utf8').replaceAll('\n',' ')),resolveDir:path.dirname(p)}))
 original({filter:/\/rooms\.js$/},({path:p})=>({contents:fs.readFileSync(p,'utf8').replace('/*LIGHT*/',fs.readFileSync('daylight.glsl','utf8').replaceAll('\n',' ')),resolveDir:path.dirname(p)}))
 original({filter:/\/scenery\.js$/},({path:p})=>({contents:fs.readFileSync(p,'utf8').replace('distance(a,hero)>46','distance(a,hero)>(id===3?68:46)'),resolveDir:path.dirname(p)}))
 b.onLoad({filter:/\/retail\.js$/},({path:p})=>({contents:fs.readFileSync(p,"utf8")+"\n"+fs.readFileSync("fittings.part","utf8"),resolveDir:path.dirname(p)}))
 b.onLoad=(opts,get)=>original(opts,async args=>{
  let result=await get(args)
  if(!result)return result
  const edit=(a,z)=>{
   assert.equal(result.contents.split(a).length,2,args.path+' '+a)
   result.contents=result.contents.replace(a,()=>z)
  }
  if(args.path.endsWith('/garments.js')){
   edit('  for(let i=0;i<5;i++){\n   sweater(p,(i-2)*.18,i)',`  for(let i=0;i<5;i++){
   const x=(i-2)*.18
   const first=p.p.length
   sweater(p,x,i)
   finishRail(p,first,x,i)`)
   edit('p.box(0x825a3b,wood,0,.257,0,.683,.012,.576)','p.box(0x825a3b,wood,0,.257,0,.683,.012,.576);folded(p)')
   edit('function caster',fs.readFileSync('couture.part','utf8')+'\nfunction caster')
   edit('1.263,0,.039,.103)','1.263,0,.039,.103)\n finishGown(p,x,i,c)')
   edit("import {finish,skylight,paving,contact} from './illumination'","import {finish,skylight,paving,contact} from 'craft-illumination'")
   edit('p.tube(0x6f878f,steel,.033,path,8)','p.tube(0x253844,steel,.084,path,12)')
   edit('p.box(iron,steel,x,y,z,.159,.159,.236)','p.box(iron,steel,x,y,z,.179,.179,.249);p.rod(0x485056,steel,.086,[x,y,z],[x,y,z+h/span])')
  }
  if(args.path.endsWith('/theatre.js')){
   edit('const bgcolor=m?', 'const bgcolor=!m&&id===3?0xbe8458:!m&&id===5?0x7c95ab:!m&&id===7?0x68505a:m?')
   edit('scene.fog.far=m?96:wet?32:46','scene.fog.far=m?96:wet?32:[3,5,7].includes(id)?72:46')
   edit('batch.shop.begin(id,m,cam.position,g.time,wet,lift)','batch.shop.begin(id,m,cam.position,g.time,wet,lift,t,r)')
  }
  if(args.path.endsWith('/stage.js')){
   edit('export function studio(scene,mat){',"import {rooms} from 'craft-rooms'\nexport function studio(scene,mat){const interior=art(()=>rooms(scene));")
   edit('function begin(id,m,cam,time,under,y){','function begin(id,m,cam,time,under,y,t,r){interior.begin(!m?id:0,t,r,cam)')
   edit('if(room.put(k,x,y,z,w,h,d,C,yaw,pitch,roll,M))','if(interior.put(k,x,y,z,w,h,d,C,yaw,pitch,roll,M)||room.put(k,x,y,z,w,h,d,C,yaw,pitch,roll,M))')
   edit('room.end();','interior.end();room.end();')
  }
  if(args.path.endsWith('/light.js')){
   edit('export function dress(m,type=0,extra){',"import {indoorUniforms} from 'craft-rooms'\nexport function dress(m,type=0,extra){")
   edit('Object.assign(s.uniforms,{oak:', 'Object.assign(s.uniforms,indoorUniforms,{oak:')
   edit('uniform float room,ride,clockHQ,subHQ;', 'uniform float room,ride,clockHQ,subHQ;uniform vec4 seatsHQ[48];uniform int seatN;uniform vec4 lightsAt[10];uniform int beamN;uniform float rugAt[88];uniform vec4 rug[88],underFeet[28];uniform int rugN,feetN;\n'+fs.readFileSync('daylight.glsl','utf8'))
   edit('diffuseColor.rgb*=artLight;', 'diffuseColor.rgb*=artLight;\n'+fs.readFileSync('floor.glsl','utf8'))
   edit('float hqTime=clockHQ;','float hqTime=clockHQ;\n'+fs.readFileSync('surface.glsl','utf8'))
   edit('bool glazing=',fs.readFileSync('retail.glsl','utf8')+'\nbool glazing=')
  }
  if(args.path.endsWith('/mall.js')){
   edit('  batch(g)\n }\n const protect=', '  batch(g);retail.counter(g,w,d,o.jump)\n }\n const protect=')
   edit('if(deck===2)salon.stone(m)', 'salon.stone(m)')
   edit('batch(ramp)','batch(ramp);retail.stairs(ramp,Math.hypot(18,5),14,false)')
   edit('steps.push(batch(m))','steps.push(batch(m));retail.stairs(m,.4,6.42,true)')
   edit('retail.casework(g,type,a,b)', 'retail.casework(g,type,a,b);retail.posts(g,type,a,b)')
  }
  if(nature&&args.path.endsWith('/stage.js')){
   edit("import {rooms} from 'craft-rooms'", "import {rooms} from 'craft-rooms'; import {wild} from 'craft-wild'")
   edit('const interior=art(()=>rooms(scene));','const interior=art(()=>rooms(scene)),env=art(()=>wild(scene));')
   edit('interior.begin(!m?id:0,t,r,cam)','interior.begin(!m?id:0,t,r,cam);env.begin(!m?id:0,t,r,cam,under,time)')
   edit('if(interior.put(', 'if(env.put(k,x,y,z,w,h,d,C,yaw,pitch,roll,M)||interior.put(')
   edit('interior.end();','env.end();interior.end();')
  }
  if(nature&&args.path.endsWith('/light.js')){
   edit("import {indoorUniforms} from 'craft-rooms'", "import {indoorUniforms} from 'craft-rooms';import {wildUniforms} from 'craft-wild'")
   edit('s.uniforms,indoorUniforms,','s.uniforms,wildUniforms,indoorUniforms,')
   edit('uniform float room,ride,clockHQ,subHQ;', 'uniform float room,ride,clockHQ,subHQ;'+fs.readFileSync('sun.glsl','utf8'))
   edit('diffuseColor.rgb*=max(.074,feetShadow);','diffuseColor.rgb*=max(.074,feetShadow);'+fs.readFileSync('terrains.glsl','utf8'))
   edit('float hqTime=clockHQ;', 'float hqTime=clockHQ;'+fs.readFileSync('plants.glsl','utf8'))
  }
  if(args.path.endsWith('/retail.js'))result.contents+='\n'+fs.readFileSync('fittings.part','utf8')
  return result
 })
}
