// Depth is measured down from the water surface at y=6. The two swims have
// separate, continuous bathymetry. Each row joins the next on BOTH lanes.
import {clamp,wrap} from './sim.mjs'
import {cue,impact} from './contest.mjs'
import {distance} from './tracks.mjs'
const {abs,sin,cos,hypot,min,max,PI,atan2}=Math
const zones={
 2:[3,8,14,7,9],3:[9,16,10,5,7],4:[7,4,11,14,12],
 5:[12,16,9,5,8],6:[8,5,12,15,10],7:[10,13,6,4,3],
 11:[3,11,23,20,18],12:[18,25,19,11,14],13:[14,21,15,8,12],
 14:[12,7,13,18,10],15:[10,6,23,31,26],16:[26,19,11,15,17],17:[17,22,13,6,3]
}
const themes={
 2:['reef','puffer','reef'],3:['arch','reef','arch'],4:['shoal','puffer','shoal'],
 5:['kelp','kelp','anchor'],6:['jelly','jelly','jelly'],7:['vent','reef','cargo'],
 11:['hull','cargo','hull'],12:['beam','chest','hull'],13:['mast','anchor','beam'],
 14:['octopus','reef','octopus'],15:['vent','cliff','vent'],16:['whale','shoal','whale'],17:['cargo','beam','reef']
}
export const limit=i=>i<8?20:35
export const seaWidth=5.25
export function profile(i,k,u){
 const a=zones[i],f=clamp(u)*4,j=min(3,Math.floor(f)),s=f-j
 // Broad floor and ceiling runs between dives let a skilful player line up.
 return clamp(a[j]+(a[j+1]-a[j])*(.5-.5*cos(PI*s))+(k?-1:1)*sin(PI*u)*(i<8?1.6:2.4),1.8,limit(i)-1.3)
}
function axis(path,m){
 const a=path.point(m-4),b=path.point(m+4)
 return atan2(b.x-a.x,b.z-a.z)
}
function centre(path,m){
 const p=path.point(m)
 p.y=6-profile(path.i,path.k,m/path.len)
 return p
}
// Oriented volumes, shared between steering, grab occlusion and rendering.
// Swept bounds include the full excursion of moving obstacles for route planning.
function local(o,p){
 const x=p.x-o.x,z=p.z-o.z
 return [x*o.c-z*o.s,p.y+.43-o.y,x*o.s+z*o.c]
}
function penetration(o,p,pad=.42,swept=false){
 const [x,y,z]=local(o,p)
 const X=o.w+pad+(swept?o.sway:0),Y=o.h+pad+(swept?o.bob:0),Z=o.l+pad
 if(abs(x)>=X||abs(y)>=Y||abs(z)>=Z)return 0
 return o.box?1:max(0,1-(x/X)**2-(y/Y)**2-(z/Z)**2)
}
function near(q,p){
 return q.rocks.filter(o=>abs(p.x-o.x)<10&&abs(p.z-o.z)<10)
}
export function blockedSea(q,p,pad=.42){
 return q.rocks.some(o=>penetration(o,p,pad))
}
export function clearSea(t,n,a,b){
 const d=hypot(a.x-b.x,a.y-b.y,a.z-b.z),steps=Math.ceil(d/.22)
 if(d>7)return false
 for(let j=0;j<=steps;j++){
  const f=j/(steps||1),p={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f}
  const loc=t.project(p.x,p.z,n.i,1,n)
  if(!loc||loc.gap>seaWidth||abs(loc.d-n.d)>9||!t.zones[loc.i].wet||blockedSea(t.zones[loc.i],p,.32))return false
 }
 return true
}
export function buildSea(t,q){
 q.rocks=[];q.currents=[]
 const safe=[]
 for(const path of q.paths)for(let m=0;m<path.len;m+=.42)safe.push(centre(path,m))
 for(const path of q.paths){
  const {i,k,len}=path
  function add(m,kind,lateral,dy,w,h,l,sway=0,bob=0,box=false){
   const base=centre(path,m),yaw=axis(path,m),c=cos(yaw),s=sin(yaw)
   const o={kind,m,k,i,yaw,c,s,w,h,l,sway,bob,box,x:base.x+c*lateral,y:base.y+.43+dy,z:base.z-s*lateral,phase:m+k}
   // Keep a continuous route through the entire structure on either branch.
   if(safe.some(p=>penetration(o,p,.85,true)))return
   Object.assign(o,{ox:o.x,oy:o.y,oz:o.z})
   q.rocks.push(o)
   return o
  }
  if(i===4){
   const m=len*.48
   const whale=add(m,'whale',0,4.12,5.7,1.84,2.15,.38,.22)
   if(whale)q.currents.push({...centre(path,m),k,m,wake:true,direction:k?1:-1,yaw:axis(path,m)})
  }
  for(let j=0;j<3;j++){
   const m=len*(j+1)/4,kind=themes[i][j],side=(i+j+k)%2?1:-1
   if(['reef','arch','hull','beam','cliff'].includes(kind)){
    const box=['hull','beam'].includes(kind)
    const up=(profile(i,k,m/len)>limit(i)*.53?1:-1)
    add(m,kind,0,up*5.25,4.85,2.75,1.75,0,0,box)
    if(kind!=='cliff')add(m,kind,0,-up*5.6,4.3,2.8,1.6,0,0,box)
    for(const a of [-1,1])add(m,box?'mast':'pillar',3.85*a,0,1.31,5.9,1.52)
   }else if(kind==='whale'){
    const whale=add(m,kind,0,4.15,5.7,1.84,2.15,.91,.3)
    const jaw=add(m,'jaw',0,-3.45,4.8,1.05,1.8,.91,.4)
    if(whale&&jaw){
     whale.jaw=jaw;jaw.paired=true
     for(const a of [-1,1])add(m,'cheek',a*4.76,.35,.735,4.29,1.05,.91,.3)
    }
   }else if(kind==='vent'){
    q.currents.push({...centre(path,m),k,m,jet:true})
    add(m,'crater',0,-4.7,3,2.1,2.4)
   }else{
    const [w,h,l,sway,bob]=({
     puffer:[1.25,1.23,1.25,.38,.4],shoal:[1.72,2.4,1.48,.9,.4],
     kelp:[.81,7,.87,.72,0],anchor:[1.2,4,1.1,.44,0],jelly:[1.16,2.2,1.12,.43,1.6],
     octopus:[1.65,1.8,1.6,.29,.43],cargo:[1.18,1.17,1.12,.5,.36],
     chest:[1.37,.92,1.04,0,0],mast:[.79,7,.88,0,0]
    })[kind]
    for(const a of [side,-side]){
     const o=add(m,kind,a*(w+sway+1.42),0,w,h,l,sway,bob,kind==='chest')
     if(o&&kind==='octopus'&&a===side)o.inward=-a
    }
    if(h<4)add(m,kind,0,side*(h+bob+2.35),w,h,l,sway,bob)
   }
  }
  for(let j=0;j<4;j++){
   const m=len*(j+.52)/4
   if((i+j)%3===1)q.currents.push({...centre(path,m),k,m})
   const sign=(i+j+k)%2?1:-1
   add(m,'spire',3.95*sign,-2.7,1.4,5.9,1.38)
   add(m,'rock',-3.8*sign,1.4,1.24,2.3,1.68)
  }
 }
}
// One evasive decision per arc. Aim away from the predicted closest approach;
// never re-roll on a render frame. The lane endpoints and joins are continuous.
function point(path,m,arc){
 const p=centre(path,m),u=clamp((m-arc.start)/arc.len),blend=sin(PI*u)**2
 const theta=axis(path,m),angle=PI*2*u
 const side=blend*(arc.x+arc.twist*sin(angle))
 p.x+=side*cos(theta);p.z-=side*sin(theta)
 p.y=clamp(p.y+blend*(arc.y+arc.twist*cos(angle)),6-limit(path.i),5)
 if(arc.feint&&m>=arc.feint.from){
  const {from,until,dir,up}=arc.feint
  const w=clamp((m-from)/(until-from)),dip=sin(PI*w)**2
  const roll=dir*dip*(1.85+1.28*cos(2*PI*w-1.5))
  p.x+=roll*cos(theta);p.z-=roll*sin(theta)
  p.y=clamp(p.y+up*3.05*dip,6-limit(path.i),5)
  p.roll=dir*PI*2*(.5-.5*cos(PI*w))
 }
 return p
}
function plan(g,q,j){
 const path=q.route,len=path.len/4,start=j*len,a=centre(path,start)
 const runners=g.runners.filter(r=>r.course===g.track)
 const lead=runners.sort((r,b)=>distance(r.p,a)-distance(b.p,a))[0]
 const side=lead?sin(lead.heading-a.yaw)*lead.speed*.25+(lead.p.x-a.x)*cos(a.yaw)-(lead.p.z-a.z)*sin(a.yaw):0
 const above=lead?lead.p.y-a.y-(lead.sink||0)*.35:0
 const rand=Math.sin((g.seed%100003+q.i*113+j*137)*.981)
 const dir=side+.42*rand>0?-1:1,vertical=above+rand>0?-1:1
 const twist=(j+q.i)%3===0?dir*1.82:0
 const arc={i:q.i,j,start,len}
 for(const scale of [1,.68,-.64,.35,0]){
  arc.x=dir*(twist?.76:1.7+.7*rand)*scale
  arc.y=vertical*(q.i<8?2.9:4.2)*scale
  arc.twist=twist*scale
  let clear=true
  for(let m=start;m<start+len;m+=.38){
   const p=point(path,m,arc)
   if(q.rocks.some(o=>penetration({...o,x:o.ox,y:o.oy,z:o.oz},p,.71,true))){clear=false;break}
  }
  if(clear)break
 }
 return arc
}
export function diveBird(g,q,p){
 const j=min(3,Math.floor(4*p.m/q.route.len))
 if(g.arc?.i!==q.i||g.arc.j!==j)g.arc=plan(g,q,j)
 const arc=g.arc,path=q.route,end=arc.start+arc.len
 if(!g.round&&!g.taunt&&!g.breakaway&&!arc.tried&&end-p.m>12&&g.time>(g.nextDive||0)){
  const lead=g.runners.filter(r=>r.course===g.track&&r.nav.i===p.i&&r.nav.k===p.k&&r.speed>5&&r.nav.d<p.d)
   .sort((a,b)=>a.distance-b.distance)[0]
  if(lead&&hypot(lead.distance,lead.p.y-g.b.y)<6.7){
   arc.tried=true
   const cross=(lead.p.x-g.b.x)*cos(p.yaw)-(lead.p.z-g.b.z)*sin(p.yaw)
   const up=lead.p.y-lead.sink*.24<g.b.y?1:-1
   const dir=cross+sin(lead.heading-p.yaw)*lead.speed*.32>0?-1:1
   for(const [x,y] of [[dir,up],[-dir,up],[dir,-up],[-dir,-up]]){
    arc.feint={from:p.m,until:min(end,p.m+19),dir:x,up:y}
    for(let m=p.m;m<arc.feint.until;m+=.33){
     const f=point(path,m,arc)
     if(distance(f,path.point(m))>4.1||q.rocks.some(o=>penetration({...o,x:o.ox,y:o.oy,z:o.oz},f,.72,true))){
      arc.feint=null;break
     }
    }
    if(arc.feint){g.nextDive=g.time+9;g.kick=g.time;break}
   }
  }
 }
 const at=point(path,p.m,arc)
 const a=point(path,max(arc.start,p.m-.6),arc),b=point(path,min(arc.start+arc.len,p.m+.6),arc)
 Object.assign(p,at,{yaw:atan2(b.x-a.x,b.z-a.z),pitch:atan2(a.y-b.y,distance(a,b)),bank:arc.twist*sin(PI*(p.m-arc.start)/arc.len)**2})
 for(const o of q.rocks)if(o.k===p.k){
  if(o.kind==='puffer'&&p.m>o.m-1.8&&o.puff==null)o.puff=g.time
  if(o.kind==='jaw'&&p.m>o.m+3&&o.snap==null)o.snap=g.time
  if(o.kind==='octopus'&&p.m>o.m+.6&&o.ink==null)o.ink=g.time
 }
 const trail=g.track.trail??=[]
 if(!trail.length||g.time-trail.at(-1).at>.054){
  trail.push({x:p.x,y:p.y,z:p.z,at:g.time})
  if(trail.length>31)trail.shift()
 }
 if(p.m>path.len*.36&&!g.track.fired.has(q.i)){
  g.track.fired.add(q.i);g.kick=g.time
  const line={2:'听到嘭了吗？那是河豚给你鼓掌！',5:'海带发型，免费烫！',12:'送你一箱金子，帽子尺寸正好。',14:'给你签个名，墨汁管够！',16:'别冲太快，小心塞牙！'}
  if(line[q.i])g.quip={area:'sea',text:line[q.i],end:g.time+5.6}
 }
 return p
}
export function tide(t,now){
 for(const q of t.zones)if(q.wet)for(const o of q.rocks){
  const a=o.sway*sin(now*.87+o.phase)
  o.x=o.ox+a*o.c;o.z=o.oz-a*o.s;o.y=o.oy+o.bob*sin(now*1.37+o.phase)
  if(o.kind==='puffer'){
   const swell=clamp((now-o.puff)*6)*clamp((o.puff+2.6-now)*2)||0
   o.w=o.l=o.h=.74+.51*swell
  }
  if(o.kind==='jaw'&&o.paired)o.y+=1.56*(clamp((now-o.snap)*3)*clamp((o.snap+1.8-now)*2)||0)
 }
}
function prank(r,o,g){
 const kind=o.kind
 const text={kelp:'推进器缠上海带了！',jelly:'电成了蓬蓬头！',puffer:'河豚弹簧，原地退货！',chest:'宝箱开盖了！',octopus:'章鱼喷墨！',shoal:'银鱼扑面！',whale:'撞上鲸鱼了！',jaw:'差点变成鲸鱼的午餐！',mast:'桅杆拦路！',anchor:'小心船锚！'}[kind]||'擦到礁壁！上下绕开'
 if(!impact(r,0,0,kind==='puffer'?.49:.32,text))return
 r.impacts++
 r.seaHit={impact:r.impacts,kind}
 if(kind==='kelp'){r.snag=g.time+.85;r.boost=0}
 if(kind==='octopus')r.ink=g.time+1.45
 if(kind==='jelly')r.zap=g.time+.76
 if(kind==='puffer'){r.shove={x:-sin(r.heading)*7,z:-cos(r.heading)*7};r.sink=-4}
 if(kind==='chest'){
  o.open=g.time
  const other=g.runners.find(a=>a!==r&&a.course===r.course&&a.handling.id==='cat'&&distance(a.p,r.p)<6&&abs(a.p.y-r.p.y)<4)
  const target=other||r
  target.treasure=g.time+1.65
  cue(target,'宝箱扣头，金币归鸡！',1.35)
 }
}
// Use a supporting plane for elongated contacts. A radial correction on a
// closing jaw can amplify a few cm of vertical motion into metres sideways.
// The ellipsoid lies entirely behind the tangent plane through (x,y,z)/rho.
function separate(o,p,normal){
 if(!penetration(o,p))return false
 let [x,y,z]=local(o,p)
 const X=o.w+.43,Y=o.h+.43,Z=o.l+.43
 let a=0,b=0,c=0
 if(o.box){
  const d=min(X-abs(x),Y-abs(y),Z-abs(z))
  if(d===X-abs(x))a=Math.sign(x||1)*d
  else if(d===Y-abs(y))b=Math.sign(y||1)*d
  else c=Math.sign(z||1)*d
 }else{
  const rho=hypot(x/X,y/Y,z/Z)
  if(rho<1e-8)b=Y
  else{
   const f=1/rho-1
   a=x*f;b=y*f;c=z*f
   if(normal){
    const u=x/(X*X),v=y/(Y*Y),w=z/(Z*Z)
    const k=rho*(1-rho)/(u*u+v*v+w*w)
    a=u*k;b=v*k;c=w*k
   }
  }
 }
 p.x+=a*o.c+c*o.s;p.z+=c*o.c-a*o.s;p.y+=b
 return true
}
export function swim(r,g,t,n,dt,oldX=r.p.x,oldZ=r.p.z){
 const q=t.zones[n.i],p=r.p,k=r.keys,oldY=p.y
 const down=+k.has('KeyC')-k.has('Space'),boost=k.has('ShiftLeft')&&!(r.snag>g.time)
 const throttle=boost&&r.power<2
 r.power=clamp(r.power+dt*(throttle?1.15:-1.65),0,2.1)
 if(throttle)r.boost=.31
 if(r.snag>g.time){r.speed=min(r.speed,5);r.boost=0}
 r.low=false;r.grounded=true;r.vy=0
 r.sink=(r.sink||0)+(down*(throttle?11.6:9.6)-(r.sink||0))*(1-Math.exp(-dt*12))
 // Opposite brief bursts separate the two scooters. The regular depth,
 // obstacle and ceiling limits below apply to this impulse too.
 if(r.splitUntil>g.time)r.sink+=dt*r.splitDir*48
 for(const a of q.currents){
  if(n.k!==a.k||abs(n.m-a.m)>2.3||distance(p,a)>2.34)continue
  if(a.jet&&abs(p.y-a.y)<4&&sin(g.time*2.2+a.m)>-.1){
   r.sink-=dt*98;cue(r,'气泡柱上涌！',.5)
  }else if(!a.jet&&abs(p.y-a.y)<1.54&&boost){
   r.boost=1.25;r.power=0;cue(r,'顺流推进！',.65)
  }
 }
 tow(r,g,q,n,dt)
 // Open water at both ends, with gradual lift to the ramp before surfacing.
 const gap=n.i===7||n.i===17?q.paths[n.k].len-n.m:Infinity
 const entry=n.i===2||n.i===11?n.m:Infinity
 const edge=min(entry,gap)
 const bottom=min(limit(n.i),3+edge*.86)
 r.depth=clamp(r.depth+dt*r.sink,max(1,3-edge*.86),bottom)
 p.y=6-r.depth
 const objects=near(q,p)
 for(const o of objects)if(o.kind==='octopus'&&g.time-o.ink<2.1){
  const [x,y,z]=local(o,p),age=g.time-o.ink
  if(hypot(x,y,z+age*2.35)<1.74+age*.74&&!(r.ink>g.time)){
   r.ink=g.time+1.55;cue(r,'章鱼喷墨！',1.1)
  }
 }
 // Preserve glancing contact on a single surface. Reject a compound
 // correction faster than a diagonal boosted swim, or an unresolved pinch.
 // Retry from the proposed move against ALL nearby supporting planes.
 const goalX=p.x,goalY=p.y,goalZ=p.z
 let planes=false
 for(let pass=0;pass<24;pass++){
  let contact=false
  for(const o of objects)if(separate(o,p,planes)){
   contact=true
   if(!pass)prank(r,o,g)
  }
  if(!contact)break
  const nav=t.project(p.x,p.z,n.i,0,n)
  if(nav&&nav.gap>seaWidth){
   p.x=nav.x+(p.x-nav.x)*seaWidth/nav.gap;p.z=nav.z+(p.z-nav.z)*seaWidth/nav.gap
  }
  p.y=clamp(p.y,6-bottom,5)
  if(!planes){
   const tooFar=(p.x-oldX)**2+(p.y-oldY)**2+(p.z-oldZ)**2>(dt*20+.01)**2
   if(tooFar||pass===2&&objects.some(o=>penetration(o,p,.36))){
    planes=true
    p.x=goalX;p.y=goalY;p.z=goalZ
   }else if(pass===2)break
  }
 }
 r.depth=6-p.y;r.floor=p.y
 r.nav=t.project(p.x,p.z,n.i,0,n)||n
 r.pitch=(r.pitch||0)+(atan2(oldY-p.y,dt*max(5,abs(r.speed)))-(r.pitch||0))*(1-Math.exp(-dt*7))
 if(r.tangle>g.time){
  const twist=r.splitUntil>g.time?r.splitDir*1.8*cos((r.tangle-g.time)*PI/.65):6
  r.p.yaw+=dt*twist;r.heading=r.p.yaw;r.speed=min(r.speed,4)
 }
 const other=g.runners[1-r.slot]
 if(other?.course===t&&other.nav.i===n.i&&!other.flight&&g.time>(r.untangle||0)&&
    (!r.snarl||r.snarl.i!==n.i||distance(r.snarl,p)>9)&&
    hypot(p.x-other.p.x,p.y-other.p.y,p.z-other.p.z)<.91&&objects.some(o=>distance(o,p)<3)&&abs(r.speed-other.speed)>1.1){
  const tight=objects.some(o=>o.kind==='jaw'&&distance(o,p)<8)
  const deeper=r.p.y<other.p.y?r:other
  for(const a of [r,other]){
   a.tangle=g.time+.65;a.untangle=g.time+3.5
   a.snarl={i:n.i,x:p.x,z:p.z}
   if(tight){
    a.splitDir=a===deeper?1:-1;a.splitUntil=a.tangle
    cue(a,a===deeper?'推进器绞缠！向下脱开':'推进器绞缠！向上脱开',1)
   }else cue(a,'两台推进器绞在一起了！',1)
  }
 }
}
// After back-to-back misses only the outer reach recovers gradually. A point-blank
// follow, and joining the other player's active aim, remain available.
export function seaReach(r){
 const since=r.time-(r.diveFatigue??-Infinity)
 return r.host?.round||since>=23?2.85:1.45+1.4*clamp((since-16)/7)
}
export function aimSea(r,dt){
 const p=r.p,b=r.b,q=r.course.zones[r.nav.i]
 if(!q.wet){r.aligned=r.tailTime=0;return !r.course.zones[b.i]?.wet}
 const dy=abs(b.y-p.y),gap=hypot(r.distance,dy)
 if(r.intercept&&gap<seaReach(r)){
  r.aligned=r.tailTime=0
  return true
 }
 const following=r.course.zones[b.i]?.wet&&!(b.roll&&abs(sin(b.roll*.5))>.32)&&
  gap<4.85&&dy<1.05&&abs(wrap(r.heading-b.yaw))<.79&&
  abs((b.x-p.x)*cos(r.heading)-(b.z-p.z)*sin(r.heading))<1.15&&r.eligible&&r.lineClear(p,b)
 const valid=following&&abs(b.pitch-r.pitch)<.43&&abs(r.relative)<.45
 r.aligned=valid?(r.aligned||0)+dt:0
 // At very short range a few cm sideways can swing the bearing by a radian.
 // Measure sustained tailing separately. Require the precise angle again
 // on the launch tick. Don't carry it across a wall, a pass or a roll.
 const near=following&&gap<1.45&&dy<.68
 r.tailTime=near?(r.tailTime||0)+dt:0
 return valid&&(r.aligned>=.86||r.tailTime>=1.12)&&gap<seaReach(r)&&dy<.68
}

// Use the same swept suction cups in the collision and rendering passes.
// A complete cycle includes a long wind-up and a short fast sweep.
export function armDots(o,now){
 const phase=(now+o.phase)%4.6
 const ext=clamp((phase-1.04)/.69)*clamp((3.86-phase)/.83)
 const dir=o.inward
 return Array.from({length:15},(_,j)=>{
  const u=j/14,a=u*(.7+ext*5.45)*dir,b=.87*sin(u*3.8+phase)
  return {x:o.x+o.c*a+o.s*b,z:o.z-o.s*a+o.c*b,y:o.y-.32+.53*sin(PI*u+phase),r:.354-.14*u,ext}
 })
}
function tow(r,g,q,n,dt){
 if(g.round||r.flight||r.safeUntil>g.time)return
 const p=r.p
 for(const jet of q.currents)if(jet.wake&&jet.k===n.k&&abs(n.m-jet.m)<6&&abs(p.y-jet.y)<1.36&&distance(p,jet)<6.1){
  r.boost=max(r.boost,1.27)
  r.power=0
  r.sink+=dt*jet.direction*13
  r.shove={x:jet.direction*cos(jet.yaw)*1.78,z:-jet.direction*sin(jet.yaw)*1.78}
  cue(r,'鲸腹尾流 · 顺流穿过去',.62);r.wakeAt=g.time
 }
 if(n.i!==14||r.nextArm>g.time)return
 for(const o of q.rocks)if(o.inward&&o.k===n.k&&abs(o.m-n.m)<3.7){
  for(const a of armDots(o,g.time)){
   if(a.ext<.2||hypot(p.x-a.x,p.y+.39-a.y,p.z-a.z)>a.r+.58)continue
   r.nextArm=g.time+2.23
   if(r.keys.has('ShiftLeft')){
    r.boost=1.88;r.power=0;r.surfAt=g.time;cue(r,'搭上触腕！借力冲出去')
   }else if(impact(r,1.84*o.inward*o.c,-1.84*o.inward*o.s,.24,'触腕扫过！可上浮或下潜')){
    r.impacts++;r.sweepAt=g.time
   }
   return
  }
 }
}
