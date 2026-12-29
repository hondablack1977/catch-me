import {texture,random} from './surfaces'
const TAU=Math.PI*2
// One small set of shared paintings, rather than a texture per locker or note.
export function studioBoards(){
 const rand=random(909)
 const paper=['#ffda73','#ffb098','#fdf8da','#9fe0c5','#c3e1ee']
 const style=(g,x,y,a,draw)=>{g.save();g.translate(x,y);g.rotate(a);draw();g.restore()}
 function stroke(g,color,w,points){
  g.lineWidth=w;g.strokeStyle=color;g.beginPath()
  for(const [x,y] of points)g.lineTo(x,y)
  g.stroke()
 }
 function oval(g,x,y,w,h,color){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()
 }
 function head(g,x,y,size,kind){
  style(g,x,y,(rand()-.5)*.33,()=>{
   g.scale(size,size)
   if(kind===0){
    for(const [i,h] of [[-1,24],[0,33],[1,20]])oval(g,i*17,-44,13,h,'#e85232')
    oval(g,0,0,55,53,'#ffefcf')
    oval(g,0,21,14,20,'#d63b31')
    oval(g,0,9,26,13,'#f49a26')
   }else{
    const fur=kind===1?'#eda54e':'#929ba5'
    for(const d of [-1,1]){
     g.beginPath();g.moveTo(d*56,0);g.lineTo(d*53,-66);g.lineTo(d*10,-32);g.fillStyle=fur;g.fill()
    }
    oval(g,0,0,57,46,fur)
    oval(g,0,17,34,22,'#fff2d8')
    oval(g,0,8,11,7,'#402d31')
   }
   for(const d of [-1,1]){
    oval(g,d*23,-6,6,8,'#263c43')
    oval(g,d*33,9,8,4,'#ec8d72')
   }
  })
 }
 function photo(g,x,y,w,i){
  style(g,x,y,(rand()-.5)*.58,()=>{
   g.fillStyle='#431d1444';g.fillRect(-w*.51,-w*.44,w*1.13,w*1.28)
   g.fillStyle='#fff9e6';g.fillRect(-w*.55,-w*.49,w*1.1,w*1.25)
   g.fillStyle=['#8cc9c0','#ffd479','#e49b81'][i];g.fillRect(-w*.49,-w*.435,w*.98,w*.94)
   head(g,0,w*.096,w*.0062,i)
   g.fillStyle='#e3cca6ce';g.fillRect(-w*.158,-w*.586,w*.36,w*.21)
  })
 }
 function sticky(g,x,y,w,i){
  style(g,x,y,(rand()-.5)*.37,()=>{
   g.fillStyle='#42281747';g.fillRect(-w*.45,-w*.39,w,w)
   g.fillStyle=paper[i%5];g.fillRect(-w*.5,-w*.46,w,w)
   g.fillStyle='#966e4224';g.fillRect(-w*.5,-w*.46,w,w*.194)
   for(let j=0;j<3;j++)stroke(g,'#465c64b3',w*.031,Array.from({length:13},(_,k)=>[-.37*w+k*w*.056,(j*.17-.09+rand()*.047)*w]))
   oval(g,0,-w*.38,w*.046,w*.046,i%2?'#b34a2d':'#286465')
  })
 }
 const ideas=Array.from({length:3},(_,i)=>texture(1024,640,(g,w,h)=>{
  const chalk=i===0?'#ffefd5':'#365369'
  g.fillStyle=['#285553','#f6ebd5','#f9f2df'][i];g.fillRect(0,0,w,h)
  g.strokeStyle='#809ca122';g.lineWidth=1
  for(let x=0;x<w;x+=32)g.strokeRect(x,0,32,h)
  g.font='bold 51px system-ui';g.fillStyle=chalk
  g.fillText(['本周灵感','午后提案','角色草图'][i],58,89)
  stroke(g,'#e28954',7,[[56,110],[167,104],[296,112]])
  if(i===0){
   oval(g,506,346,146,144,'#356964')
   head(g,506,365,1.88,0)
   for(let j=0;j<6;j++){
    const a=(j+.1)*TAU/6,x=506+359*Math.cos(a),y=339+211*Math.sin(a)
    stroke(g,'#fffac6',5,[[506+161*Math.cos(a),346+150*Math.sin(a)],[(x+506)*.5+35*Math.cos(a),y],[x,y]])
    sticky(g,x,y,128,j)
   }
  }else if(i===1){
   for(let k=0;k<5;k++){
    const x=62+k*188
    g.fillStyle=['#367672','#c76c45','#59819c','#ba804c','#567c6d'][k]
    g.fillRect(x,195,171,41)
    g.fillStyle='#fff6de';g.font='bold 24px system-ui';g.fillText(['MON','TUE','WED','THU','FRI'][k],x+54,224)
    for(let j=0;j<3;j++)if(rand()<.77)sticky(g,x+68+rand()*45,303+119*j,94,k+j)
   }
  }else for(let k=0;k<3;k++){
   const x=183+k*319,y=324+rand()*56
   style(g,x,y,.12*(rand()-.5),()=>{
    g.strokeStyle=chalk;g.lineWidth=4
    g.beginPath();g.ellipse(0,0,139,136,.1,0,TAU);g.stroke()
    head(g,0,0,1.64,(i+k)%3)
    for(let j=0;j<2;j++)stroke(g,j?chalk:'#ea9961',4,[[-91,165+j*19],[59+44*rand(),163+j*19]])
   })
  }
  for(let j=0;j<3;j++)sticky(g,655+j*114,80+rand()*70,87,j+i)
  for(let n=0;n<5000;n++){g.fillStyle='#85716010';g.fillRect(rand()*w,rand()*h,4,2)}

 }))
 const pin=Array.from({length:3},(_,i)=>texture(1024,640,(g,w,h)=>{
  g.fillStyle=['#ba7f50','#b1714c','#c38953'][i];g.fillRect(0,0,w,h)
  for(let n=0;n<28000;n++){g.fillStyle=rand()<.5?'#fff4a924':'#31160424';g.fillRect(rand()*w,rand()*h,2,3)}
  if(i===1){
   style(g,314,291,-.085,()=>{
    g.fillStyle='#fff4de';g.fillRect(-238,-243,489,531)
    g.fillStyle='#215b61';g.font='bold 68px system-ui';g.fillText('周五茶话会',-172,-138)
    head(g,-34,42,2.08,1)
    g.font='bold 38px system-ui';g.fillText('15:30    茶水间',-156,242)
    oval(g,14,-224,12,12,'#d04937')
   })
   photo(g,755,187,256,2);sticky(g,635,441,142,0);sticky(g,855,499,168,3)
   return
  }
  if(i===2){
   for(let k=0;k<9;k++){
    const x=118+k%3*177,y=121+Math.floor(k/3)*182
    if(k===4||k===7)continue
    sticky(g,x,y,136,k)
   }
   photo(g,766,258,331,0)
   return
  }
  stroke(g,'#795034',6,[[0,41],[320,116],[641,120],[1024,64]])
  for(let k=0;k<5;k++){
   const x=106+k*198
   photo(g,x,171+57*Math.sin(k*.78),130+rand()*47,(k+i)%3)
   sticky(g,x+rand()*48-22,446+rand()*86,124+rand()*47,k+2*i)
  }
  sticky(g,578,351,95,i)
 }))
 const tags=Array.from({length:6},(_,i)=>texture(224,256,g=>{
  g.clearRect(0,0,224,256)
  if(i<3)photo(g,111,110,162,i)
  else sticky(g,113,116,172,i)
 }))
 for(const tex of tags)tex.userData.cutout=true
 return {ideas,pin,tags}
}
