// Local-space miniatures. A player sees the same article in the vendor's
// hands, on the stand, in flight and finally on the unlucky runner.
const {PI,sin,cos,min,max,abs}=Math
const milk=0xfff4d8,ink=0x172744,red=0xe4463d,orange=0xff7c23,gold=0xffbc27,green=0x539e42,aqua=0x23c2bc,blue=0x2872cc,pink=0xff5e9e,wood=0x964d2e,iron=0x607592,lilac=0x834edb
const colors=[red,aqua,gold,pink,blue,green,orange]
export function model(f,x,y,z,S=1,angle=0){
 const u=cos(angle),v=sin(angle)
 return (kind,a,b,c,w,h,d,color,yaw=0,rx=0,rz=0)=>f(kind,x+S*(a*u+c*v),y+b*S,z+S*(-a*v+c*u),w*S,h*S,d*S,color,angle+yaw,rx,rz)
}
function plush(f,c){
 f(2,0,0,0,.39,.47,.31,c)
 f(2,0,.284,0,.51,.424,.395,c)
 for(const s of [-1,1]){
  f(2,s*.189,.45,0,.163,.194,.126,c)
  f(2,s*.09,.306,-.178,.05,.063,.046,ink)
  f(2,s*.133,-.16,-.12,.146,.149,.178,milk)
  f(2,s*.187,.085,0,.128,.22,.124,c,0,0,s*.79)
 }
 f(2,0,.216,-.19,.169,.113,.096,milk)
 f(2,0,.237,-.246,.058,.045,.046,ink)
 f(1,0,.11,-.145,.23,.096,.064,red)
}
export function article(f,k,j,t){
 const c=colors[j%7]
 switch(k){
 case 'balloons':
  f(2,0,.255,0,.509,.641,.5,c)
  f(2,-.121,.413,-.159,.083,.139,.055,milk,0,.48,.37)
  f(5,0,-.08,0,.087,.111,.087,c);break
 case 'kite':
  for(let a=0;a<4;a++)f(5,(a%2-.5)*.226,a<2?.134:-.13,0,.424,.415,.074,a%3?c:gold,0,0,(a<2?0:PI)+(a%2?1:-1)*(a<2?1:-1)*.52)
  f(0,0,0,-.05,.024,.749,.026,wood)
  for(let m=0;m<4;m++)f(1,.074*sin(t*5+m),-.39-m*.09,0,.21,.067,.03,m%2?pink:gold,0,0,.32*sin(m+t*5))
  break
 case 'picnic':
  for(let m=0;m<5;m++)f(1,0,m*.066,0,.505,.081,.39,[0xe6a14e,green,red,gold,0xffd789][m],.12*sin(m))
  break
 case 'gardener':
  f(3,0,0,0,.353,.346,.353,0xc65a34);f(3,0,.155,0,.422,.096,.422,orange)
  for(let m=0;m<5;m++){
   const x=sin(m*2.51)*.15,h=.51+.093*sin(m)
   f(3,x,.32,0,.024,.294,.024,green)
   f(2,x,h,.106*cos(m*3),.187,.16,.177,m%2?gold:pink)
   f(2,x,h,-.088,.084,.099,.07,milk)
  }break
 case 'artist':
  f(2,0,.1,0,.718,.463,.075,0xeeb55c,0,0,.43)
  for(let m=0;m<5;m++)f(2,.25*cos(m),.11+.138*sin(m),-.04,.117,.126,.053,colors[m])
  f(3,.18,.265,-.085,.036,.682,.042,wood,0,0,-.38);f(2,.313,.604,-.085,.09,.18,.09,pink,0,0,-.38);break
 case 'cone':
  f(5,0,.015,0,.36,.511,.36,0xe19346,0,PI)
  for(let m=0;m<3;m++)f(2,0,.322+.139*m,0,.43-.073*m,.24,.43-.073*m,[milk,pink,0x8b452a][m]);break
 case 'hoops':
  f(2,0,.18,0,.605,.605,.605,orange)
  for(const a of [0,1.57])f(4,0,.18,0,.639,.638,.239,ink,a,t*1.8)
  break
 case 'bowling':
  f(2,0,0,0,.26,.47,.26,milk);f(3,0,.246,0,.12,.21,.12,red);f(2,0,.405,0,.195,.22,.19,milk);break
 case 'bottle':
  f(3,0,.1,0,.226,.49,.226,aqua);f(3,0,.118,0,.233,.17,.233,milk);f(3,0,.387,0,.119,.107,.119,orange);break
 case 'weight':
  f(3,0,0,0,.079,.72,.079,iron,0,0,PI/2)
  for(const s of [-1,1]){f(3,.257*s,0,0,.338,.146,.338,ink,0,0,PI/2);f(3,.28*s,0,0,.26,.139,.26,red,0,0,PI/2)}break
 case 'racket':
  f(3,0,.103,0,.062,.56,.062,ink);f(4,0,.605,0,.533,.673,.59,orange)
  for(let s=-2;s<=2;s++){f(0,s*.079,.59,0,.013,.467,.013,milk);f(0,0,.59+s*.097,0,.355,.014,.013,milk)}break
 case 'fan':
  for(const s of [-1,1]){f(1,.156*s,.112,0,.176,.711,.18,s<0?red:blue,0,0,-.37*s);f(1,.2*s,.254,0,.181,.062,.184,milk,0,0,-.37*s)}break
 case 'towel':
  for(let m=0;m<3;m++){f(1,0,m*.129,0,.6,.137,.4,m%2?aqua:milk);f(0,.195,m*.129,0,.045,.138,.41,blue)}break
 case 'keeper':
  f(2,0,.06,0,.549,.247,.193,j%2?orange:aqua)
  f(5,.279,.064,0,.23,.239,.13,gold,0,0,PI/2)
  f(2,-.136,.105,-.084,.057,.057,.055,ink);f(2,0,.187,0,.188,.11,.047,gold);break
 case 'diver':
  for(const s of [-1,1]){
   f(1,s*.131,.08,0,.257,.216,.118,ink)
   f(1,s*.131,.08,-.067,.202,.139,.036,aqua)
  }
  f(3,-.299,.231,0,.057,.635,.057,gold);f(3,-.299,.548,0,.061,.086,.061,orange);break
 case 'guide':
  for(let a=-1;a<=1;a++){
   f(0,.216*a,.105,0,.223,.473,.019,milk,.27*a)
   f(1,.215*a,.213,-.041,.157,.153,.031,blue)
   for(let m=0;m<3;m++)f(0,.211*a,.054-m*.05,-.041,.15,.017,.023,aqua)
  }break
 case 'camera':
  f(1,0,.061,0,.497,.313,.282,ink)
  for(const s of [-1,1]){f(3,s*.147,.325,0,.271,.146,.271,iron,0,PI/2);f(3,s*.147,.325,-.05,.155,.081,.155,ink,0,PI/2)}
  f(3,0,.06,-.176,.242,.233,.242,iron,0,PI/2);f(7,0,.06,-.298,.175,.176,.019,aqua);f(7,.17,.133,-.15,.049,.048,.038,red);break
 case 'director':
  f(1,0,.04,0,.702,.44,.073,ink)
  for(const m of [-1,0,1])f(0,0,.018+m*.081,-.044,.56,.017,.015,milk)
  f(1,0,.34,0,.72,.107,.084,ink,0,0,.219)
  for(let m=-2;m<=2;m++)f(0,.123*m,.34+.027*m,-.05,.058,.112,.021,milk,0,0,-.38);break
 case 'actor':
  for(const s of [-1,1])f(2,.125*s,.01,-.071,.336,.135,.112,0x452633,0,0,s*.27)
  break
 case 'makeup':
  f(3,0,0,0,.467,.123,.467,pink);f(2,0,.082,0,.372,.108,.372,0xffddad);f(3,0,.204,.178,.473,.053,.473,0xc5eaff,0,1.35);break
 case 'sound':
  f(3,0,.112,0,.049,1.24,.049,ink,0,0,-.78);f(2,.426,.539,0,.475,.272,.264,iron,0,0,.58);break
 case 'coin':
  f(3,0,.077,0,.392,.091,.392,gold,0,1.57)
  f(4,0,.077,-.044,.33,.33,.49,0xffed89);f(0,0,.077,-.055,.099,.1,.018,orange,0,0,.77);break
 case 'ticket':
  for(let a=-1;a<=1;a++){
   f(0,a*.227,.046,0,.218,.347,.026,a%2?pink:gold)
   f(0,a*.227,.14,-.02,.18,.032,.02,milk)
   for(let m=-1;m<=1;m++)f(0,a*.227+m*.04,0,-.02,.023,.103,.02,ink)
  }break
 case 'plush':plush(f,j%2?pink:gold);break
 case 'stick':
  f(1,0,0,0,.585,.178,.36,lilac);f(3,.14,.127,0,.114,.105,.114,gold);f(3,-.127,.18,0,.05,.262,.05,ink);f(2,-.127,.337,0,.19,.19,.19,red);break
 case 'wheel':f(4,0,.09,0,.631,.631,1.7,ink);f(1,0,.1,0,.568,.086,.072,red);f(2,0,.09,-.039,.14,.14,.112,gold);break
 case 'hammer':f(3,0,.05,0,.079,.62,.079,blue);f(3,0,.32,0,.311,.57,.311,red,0,0,1.57);for(const s of [-1,1])f(3,.235*s,.32,0,.326,.069,.326,gold,0,0,1.57);break
 case 'candy':f(2,0,0,0,.43,.33,.34,c);for(const s of [-1,1])f(5,s*.282,0,0,.293,.215,.286,gold,0,0,s*1.57);break
 case 'capsule':f(2,0,0,0,.491,.49,.49,c);f(3,0,0,0,.503,.07,.503,milk);f(2,-.096,.129,-.149,.08,.092,.052,milk)
 }
}
function bouquet(f,t){
 for(let m=0;m<7;m++){
  const u=m*2.4,x=.46*sin(u)+.11*sin(t*2),z=.356*cos(u),h=1.07+.359*sin(u*4)
  f(3,x/2,h/2,z/2,.015,Math.hypot(h,x,z),.015,milk,0,Math.atan2(z,h),-Math.atan2(x,Math.hypot(z,h)))
  article(model(f,x,h,z),'balloons',m,t)
 }
}
const uniforms={
 balloons:[red,gold],kite:[aqua,blue],picnic:[orange,green],artist:[milk,blue],gardener:[green,wood],cone:[pink,milk],
 fan:[red,milk],bottle:[blue,milk],weight:[ink,red],racket:[milk,green],hoops:[orange,ink],towel:[aqua,blue],bowling:[blue,gold],
 keeper:[aqua,milk],guide:[blue,gold],diver:[ink,aqua],
 director:[ink,milk],camera:[iron,ink],actor:[0xa51b44,gold],makeup:[pink,lilac],sound:[ink,orange],
 ticket:[lilac,gold],stick:[pink,ink],coin:[blue,gold],plush:[aqua,pink],capsule:[pink,aqua],wheel:[ink,red],hammer:[orange,blue],candy:[lilac,pink]
}
export function staff(f,id,k,j,t,a=5){
 const [coat,trim]=uniforms[k],skin=[0xffbb87,0xd99162,0xf3ad75,0x98563e][j%4]
 const shock=a<1.57?sin(PI*a/1.57):0,h=.026*sin(t*3+j)+.147*shock
 const athlete=id===5,film=id===7,stand=k==='balloons'||k==='gardener'||k==='cone',dive=id===6,neon=id===8
 for(const s of [-1,1]){
  f(1,.145*s,.383,0,.2,.72,.222,athlete?skin:ink)
  if(athlete){f(1,.145*s,.579,0,.238,.398,.28,trim);f(1,.145*s,.192,0,.207,.233,.23,milk)}
  f(1,.145*s,.104,-.063,.244,.18,.407,athlete?coat:dive?trim:ink)
  f(1,s*(.31+.094*shock),1.093+h,-.048,.189,.513,.224,athlete?skin:coat,0,.43+shock,-s*(.29+.77*shock))
  f(2,s*(.3+.25*shock),1.013+h+shock*.32,-.268,.169,.184,.451,skin,0,.5+shock)
  f(2,s*(.257+.309*shock),1.128+h+shock*.432,-.427,.176,.176,.167,skin)
 }
 f(1,0,1.045+h,0,.553,.814,.39,coat)
 f(1,0,.775+h,-.014,.57,.107,.416,trim)
 for(const s of [-1,1])f(0,.136*s,1.26+h,-.203,.075,.391,.025,trim,0,0,(stand?.15:-.51)*s)
 if(stand||k==='keeper')f(1,0,.938+h,-.211,.458,.52,.046,trim)
 if(athlete||neon||dive)f(neon?6:1,0,1.13+h,-.225,.216,.159,.029,trim,0,0,neon?.8:0)
 if(film){
  for(const s of [-1,1])f(1,.191*s,1.04+h,-.193,.147,.187,.092,trim)
  if(k==='actor')f(1,0,.687+h,0,.719,.44,.538,coat)
 }
 const y=1.652+h
 f(2,0,y,0,.526,.571,.501,skin)
 f(2,0,y+.17,.036,.576,.344,.516,j%2?wood:0x35212a)
 for(const s of [-1,1]){
  f(2,s*.103,y,-.226,.051,.067+.075*shock,.048,ink)
  f(2,s*.159,y-.059,-.197,.085,.051,.035,0xe48061)
 }
 f(2,0,y-.093,-.236,.107,.035+.128*shock,.042,0x822230)
 const hat=y+.292+.338*shock
 if(film&&k!=='actor'||neon){
  f(4,0,y+.065,.039,.598,.64,.67,trim)
  for(const s of [-1,1])f(3,s*.288,y,.019,.245,.108,.245,trim,0,0,PI/2)
 }
 if(athlete)f(3,0,y+.137,0,.573,.094,.534,trim)
 else if(k==='actor'){f(2,0,hat,.035,.266,.258,.281,ink);f(3,0,hat,0,.072,.611,.072,gold,0,0,1.57)}
 else if(k==='artist')f(2,0,hat,.02,.633,.205,.57,red,0,0,-.29)
 else if(k==='diver')article(model(f,0,y+.094,-.213,.88),k,0,t)
 else if(neon)for(const s of [-1,1])f(5,.193*s,hat,.02,.262,.39,.231,trim,0,0,-.29*s)
 else {
  if(!(shock&&(k==='balloons'||k==='kite')))f(3,0,hat,0,.557,.147,.545,coat)
  if(!(shock&&(k==='balloons'||k==='kite')))f(2,0,hat-.055,-.197,k==='gardener'?.934:.558,.059,k==='gardener'?.828:.488,trim)
 }
 if(shock){
  if(k==='balloons'||k==='kite'){
   for(const s of [-1,1])f(2,.095*s,y+.012,-.225,.055,.109,.048,ink)
   f(3,.58*a,hat+.436*shock,-.204,.551,.119,.476,coat,0,0,a*5)
  }else if(k==='cone'||k==='artist'||k==='makeup')for(let j=0;j<6;j++)f(2,.124*sin(j),y+.085*cos(j),-.238,.127,.164,.073,k==='artist'?colors[j]:milk)
  else if(k==='keeper')article(model(f,0,hat+.129,0,1.18),'keeper',0,t)
  else if(k==='plush')article(model(f,0,y,-.26,.89),'plush',1,t)
  else if(k==='camera')f(4,0,y,-.055,.707,.688,.74,ink,0,PI/2)
  else if(k==='hoops')article(model(f,.22*sin(t*8),hat+.554*abs(sin(a*5)),0),'hoops',0,t)
  return
 }
 const hand=model(f,0,1.219+h,-.484,1,.12*sin(t*3+j))
 if(k==='balloons'){
  for(const s of [-1,1])hand(3,.123*s,0,0,.032,.271,.033,milk,0,0,s*1.17)
  bouquet(hand,t)
 }
 else if(k==='keeper'){hand(3,0,-.06,0,.529,.43,.49,blue);article(model(hand,0,.149,0),k,j,t)}
 else if(k==='actor'){article(model(f,0,y-.084,-.258,.77),k,j,t);hand(5,0,.02,0,.804,.64,.117,gold,0,PI)}
 else article(hand,k,j,t)
}
export function stock(batch,id,o,t){
 const k=o.role,j=o.idx,a=t-o.hit
 const f=batch.local({x:o.x,y:o.base+o.y,z:o.z},o.yaw+o.angle+(o.kind==='guest'?.49*sin(j):0))
 if(o.kind==='guest')return staff(f,id,k,j,t,a)
 const loose=o.kind==='ball',air=o.active
 if(loose||k==='hoops'||k==='wheel'){
  if(k==='balloons'&&!air){f(3,0,.128,0,.476,.238,.476,red);bouquet(model(f,0,.2,0),t)}
  else{
   const y=k==='hoops'?.17:k==='wheel'?.318:.182
   if(k!=='hoops'&&k!=='wheel'&&!air){
    // Rest the loose article on a miniature stand, cradle or equipment bin.
    if(id===4)f(3,0,.102,0,.784,.208,.784,wood)
    if(id===5)f(1,0,.101,0,.847,.199,.557,blue)
    if(id===6)f(4,0,.09,0,.74,.74,1.47,orange,0,PI/2)
    if(id===7)f(1,0,.112,0,.81,.219,.516,ink)
    if(id===8){f(3,0,.119,0,.767,.233,.767,lilac);f(3,0,.242,0,.719,.028,.719,pink)}
   }
   article(model(f,0,y,0,1.37),k,j,t)
  }
  return
 }
 if(id===4){
  if(k==='balloons'){
   f(3,0,.36,0,.71,.71,.71,red)
   for(let m=0;m<12;m++)f(3,.349*sin(m*.524),.36,.349*cos(m*.524),.049,.71,.051,gold)
   if(!air)bouquet(model(f,0,.68,0),t)
  }else{
   f(1,0,.285,0,1,.56,.791,wood)
   for(let m=0;m<4;m++)f(1,0,.12+m*.118,0,1.02,.053,.82,0xe59647)
   for(let x=0;x<6;x++)for(let z=0;z<5;z++)f(0,(x-2.5)*.169,.58,(z-2)*.16,.17,.036,.161,(x+z)%2?red:milk)
   f(4,0,.594,.236,.855,.81,.869,wood)
   if(!air)article(model(f,0,.704,-.112),k,j,t)
  }
 }else if(id===5){
  f(1,0,.147,0,1.07,.275,.89,blue)
  for(const s of [-1,1]){
   f(1,s*.481,.404,0,.064,.711,.86,ink)
   for(let m=0;m<5;m++)f(3,(m-2)*.203,.418,s*.389,.039,.577,.039,milk)
   f(0,0,.707,s*.398,1.04,.072,.07,orange)
  }
  if(!air)for(let m=0;m<3;m++)article(model(f,.184*sin(m*4),.42+m*.127,.132*cos(m),.81,m*1.9),k,j,t)
 }else if(id===6){
  if(k==='diver'){
   for(const s of [-1,1]){
    f(3,s*.205,.56,0,.388,1.014,.388,gold)
    for(const h of [.278,.866])f(3,s*.205,h,0,.407,.114,.407,ink)
    f(3,s*.205,1.11,0,.155,.164,.155,iron)
   }
   f(4,0,.78,-.181,.897,.82,.76,ink)
  }else{
   f(3,0,.342,0,.911,.683,.911,blue)
   f(3,0,.692,0,.962,.079,.962,milk)
   if(!air)for(let n=0;n<4;n++)article(model(f,.21*sin(n*3),.743+.058*n,.23*cos(n*3),.88,n),k,n,t)
  }
 }else if(id===7){
  f(1,0,.304,0,.957,.581,.732,ink)
  for(const m of [-1,1]){
   f(1,m*.424,.31,0,.048,.59,.751,iron)
   f(1,m*.311,.441,-.375,.109,.111,.036,milk)
   for(const s of [-1,1])f(3,s*.408,.106,m*.277,.202,.124,.202,ink,0,0,PI/2)
  }
  f(1,0,.403,0,.96,.035,.753,iron)
  if(!air)article(model(f,0,.854,0,1.27),k,j,t)
 }else{
  f(3,0,.263,0,.908,.522,.908,lilac)
  for(const y of [.09,.462])f(3,0,y,0,.935,.072,.935,pink)
  for(let m=0;m<10;m++)f(7,.457*sin(m*.628),.272,.457*cos(m*.628),.102,.111,.099,m%2?aqua:gold)
  if(!air)article(model(f,0,.842,0,1.36),k,j,t)
 }
}
export function scatter(f,k,a,person){
 const initial=person?1.29:.84
 for(let j=0;j<7;j++){
  const ang=j*2.39,u=a*(1.81+j*.153),x=u*sin(ang),z=u*cos(ang),h=initial+a*(3.29+j*.48-6.6*a)
  if(k==='balloons'){
   const b=model(f,x*.58+.24*sin(a*4+j),initial+1+a*(1.55+j*.23),z*.57,.86)
   article(b,k,j,a);b(3,0,-.41,0,.018,.78,.018,milk,0,0,.17*sin(j+a*9));continue
  }
  const y=max(.068,h)+.21*abs(sin(min(h,0)*1.66))*max(0,1.43-a)
  const b=model(f,x,y,z,(.65+.21*min(a,1))*min(1,(1.55-a)*4),ang+min(a,1)*5)
  if(k==='splash'||k==='rain'||k==='smoke')b(2,0,0,0,.229,.38,.225,k==='smoke'?iron:aqua)
  else if(k==='acorn')b(2,0,0,0,.39,.075,.18,j%2?green:gold,j,a*5)
  else if(k==='paw'||k==='hay')b(1,0,0,0,.41,.054,.075,k==='paw'?wood:gold,j,a*5)
  else if(k==='marble'||k==='pong')b(2,0,0,0,.22,.22,.22,k==='marble'?colors[j]:milk)
  else if(k==='skittle')article(b,'bowling',j,a)
  else if(k==='toycar')b(4,0,0,0,.349,.341,.9,ink,j,a*5)
  else if(k==='artist'||k==='makeup'||k==='bottle'){
   for(let m=0;m<3;m++)b(2,.117*m,y>.19?.19*m:0,.13*m,.21,y>.19?.29:.036,.224,k==='bottle'?aqua:k==='makeup'?0xffbba9:colors[j])
  }else if(k==='racket'){b(5,0,.1,0,.224,.265,.224,milk,0,a*7);b(2,0,0,0,.114,.13,.111,green)}
  else if(k==='weight'||k==='camera'){
   b(4,0,.097,0,.489,.489,1.3,k==='weight'?red:ink,0,0,ang)
   if(k==='camera')b(0,0,.092,.276,.087,.029,.76,ink,0,.37,a*4)
  }else if(k==='ticket'||k==='guide')article(model(b,0,0,0,.72),k,j,a)
  else if(k==='capsule'){b(2,0,.088,0,.282,.245,.271,gold);b(2,0,.225,-.08,.177,.168,.182,gold);b(1,0,.217,-.189,.109,.065,.133,orange)}
  else if(k==='picnic')b(1,0,0,0,.51,.076,.44,[green,milk,red,gold][j%4],0,h>0?a*5:0)
  else if(k==='gardener'||k==='cone')b(2,0,0,0,.267,.221,.273,k==='gardener'?(j%2?green:pink):[pink,milk,wood][j%3])
  else if(k==='sound')b(2,0,0,0,.287,.334,.39,iron)
  else if(k==='hammer'){b(2,0,.09,0,.281,.291,.29,wood);b(2,0,.11,-.119,.121,.086,.089,pink)}
  else if(k==='stick')b(2,0,0,0,.207,.21,.204,colors[j])
  else article(model(b,0,0,0,.66),k,j,a)
 }
}
export function souvenir(f,k,a){
 if(a<0||a>1.65||k==='stool')return
 const s=min(1,(1.65-a)*4),y=.91+.07*sin(a*7)
 const top=model(f,0,y,-.09,s,.18*sin(a*5))
 if(k==='balloons'){
  for(const j of [-1,1]){
   const b=model(f,.42*j+.115*sin(5*a),.81+a*.79,-.57,.73*s)
   article(b,k,j+1,a);b(3,0,-.327,0,.013,.635,.015,milk)
  }
 }else if(k==='actor')article(model(f,0,.495,-.643,s*1.63),k,0,a)
 else if(k==='bottle'||k==='artist'||k==='makeup'){
  for(let m=0;m<10;m++)f(2,.39*sin(m*5),y-.031*m-.254*a,.369*cos(m*5),s*.198,s*.161,s*.205,k==='bottle'?aqua:k==='artist'?colors[m%7]:0xffc4c9)
 }else if(k==='camera'||k==='wheel'||k==='weight')for(let n=0;n<3;n++)top(4,0,-n*.182,0,1,.97,1.22,k==='wheel'?red:ink,a,1.32)
 else if(k==='ticket'||k==='kite'||k==='guide'){
  for(let m=0;m<6;m++)article(model(f,.131*sin(m+4*a),.48+.075*sin(m*2+a*9),-.51-m*.24,.52*s,.43*sin(a*4+m)),k,m,a)
 }else if(k==='gardener'||k==='cone'){
  const flip=(kind,x,y,z,w,h,d,c,u=0,rx=0,rz=0)=>top(kind,x,.21-y,-z,w,h,d,c,u,rx+PI,rz)
  article(flip,k,1,a)
 }else if(k==='capsule'){top(2,0,.09,0,.38,.31,.41,gold);top(2,0,.29,-.13,.27,.27,.27,gold);top(1,0,.26,-.27,.172,.095,.2,orange)}
 else if(k==='racket'){for(let j=0;j<4;j++)top(5,.24*sin(j*1.57),.129,.24*cos(j*1.57),.163,.41,.18,milk,0,PI)}
 else article(top,k,1,a)
}
// Secondary beats remain visible after the point of impact has passed the camera.
export function aftermath(f,k,a){
 if(a<0||a>1.65)return
 const level=min(1,a*7,(1.65-a)*4)
 if(k==='splash'||k==='rain'){
  for(let j=0;j<10;j++)f(7,.38*sin(j*4),.22+(1-(j*.217+a*1.81)%1)*1.041,.42*cos(j*4),.081*level,.197*level,.079*level,k==='rain'?blue:0x80eaff)
 }else if(k==='acorn'){
  const hat=model(f,0,.99+.32*(1-level),0,level,.23*sin(a*7))
  hat(2,0,0,0,.89,.43,.84,wood)
  hat(4,0,-.079,0,.84,.83,.86,0xe28e3d,0,PI/2)
  hat(3,.043,.248,0,.096,.29,.092,wood,0,0,-.36)
  hat(2,.21,.31,0,.51,.128,.24,green,0,0,.38)
 }else if(k==='paw'){
  for(let m=0;m<4;m++){
   const x=m%2?.27:-.27,z=-.45-.54*m-.23*sin(a*9+m)
   f(2,x,.043,z,.26,.035,.249,wood)
   for(let j=-1;j<=1;j++)f(2,x+j*.084,.045,z+.146,.074,.037,.102,wood)
  }
 }else if(k==='hay'){
  for(let j=0;j<11;j++)f(0,.287*sin(j),.932,.21*cos(j),.057,.062,.77,gold,j,.29*sin(j+a*7))
 }else if(k==='smoke'||k==='suds'||k==='cream'){
  for(let j=0;j<9;j++)f(2,.294*sin(j),.78+(k==='smoke'?(a+j*.176)%1.36:.35*abs(sin(j))),.27*cos(j),.286*level,.292*level,.27*level,k==='smoke'?iron:milk)
 }else if(k==='toycar'){
  const b=model(f,0,1,0,level,.261*sin(a*13))
  b(1,0,.05,0,.48,.178,.63,red);b(1,0,.194,0,.399,.174,.38,blue)
  for(const x of [-1,1])for(const z of [-1,1])b(3,x*.232,0,z*.2,.164,.086,.166,ink,0,0,PI/2)
 }else if(k==='pong'||k==='marble'){
  for(let j=0;j<4;j++)f(2,.493*sin(a*8+j*1.57),.93+.29*abs(sin(a*7+j)),.491*cos(a*8+j*1.57),.225*level,.225*level,.225*level,k==='pong'?milk:colors[j])
 }else if(k==='skittle')article(model(f,0,1,0,level),'bowling',0,a)
 else souvenir(f,k,a)
}
