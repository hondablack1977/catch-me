import {smooth} from './pounce.mjs'
const {sin,cos,max,min,PI,sqrt}=Math

// In metres. The shoes remain in place when someone recoils. A direct,
// fast strike can buckle the knees and send a standing supervisor backwards.
export function seatedFall(t){
 const drop=smooth((t-.046)/.445)
 const bounce=.063*sin(PI*smooth((t-.491)/.185))
 return (drop-bounce)*(1-smooth((t-1.62)/.92))
}
export function balance(e,t){
 const fall=e.fall?seatedFall(t):0
 const brace=e.fall?smooth((t-.20)/.31)*(1-smooth((t-1.09)/.37)):0
 const rise=e.fall?smooth((t-1.35)/.49)*(1-smooth((t-1.84)/.73)):0
 const glide=e.roll?.distance?smooth(e.roll.distance/.28)*smooth(t/.11):0
 const riding=glide?smooth(e.roll.travel/.22)*glide:0
 const step=e.roll?max(0,min(4,(e.roll.progress-1.24)/.46)):0
 return {fall,brace,rise,riding,step,glide}
}

// Two equal limb segments. The forward solution bends a standing knee
// towards the toes, then folds it as the hip actually reaches the floor.
export function kneePoint(hip,shoe,reach){
 const y=hip.y-shoe.y,z=shoe.z-hip.z
 const d=max(.001,Math.hypot(y,z))
 const bend=sqrt(max(0,reach**2-.25*d*d))
 return {y:(hip.y+shoe.y)*.5+z*bend/d,z:(hip.z+shoe.z)*.5+y*bend/d}
}
export function feet(e,t,s,phase,walk,r,balance){
 const {fall,step,riding}=balance
 const work=!!e.roll,seat=work||e.profile.role==='chat'
 const plant=s!==e.side
 const lift=seat?r*.145:plant?0:r*(e.fall?.10:.234)
 const swing=walk*s*sin(phase)
 const airborne=walk*max(0,s*cos(phase))
 const kick=fall*smooth((t-.23)/.17)*(1-smooth((t-.53)/.33))
 const pull=work?smooth((e.roll.progress-.94)/.3)*smooth(e.roll.distance/.15):0
 const shuffle=pull*sin(PI*step)*s
 const y=.055+lift+.105*airborne+kick*(s>0?.146:.085)+riding*.112*(1-pull)+.091*max(0,shuffle)
 const z=seat?.516+.055*r+riding*.05*(1-pull):
  .049+.31*swing+.045*kick+.268*lift
 const pitch=airborne*.33-.59*lift-kick*.55-.32*riding
 let x=.132*s,depth=z
 if(pull){
  // Alternate planted shoes as the seated worker pushes along the floor.
  const m=e.roll,stride=m.distance/4
  const lead=min(1,smooth((m.progress-.94)/.3))*smooth((4-step)/.48)
  const offset=s*(smooth(step%1)-.5)*(Math.floor(step)%2?-1:1)*stride*lead
  x+=offset*(m.ux*cos(e.yaw)-m.uz*sin(e.yaw))
  depth+=offset*(m.ux*sin(e.yaw)+m.uz*cos(e.yaw))
 }
 return {x,y,z:depth,pitch:pitch*(1-pull)}
}
