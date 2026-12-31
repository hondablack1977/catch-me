// A bounded instance pool per existing actor. Depth-tested in the same scene,
// with the same split visibility. No new textures, lights or offscreen passes.
function buddyPainter(Box,Ball,Instances,Material,Group,Color){
 const pools=new WeakMap()
 const square=new Box(),round=new Ball(.5,10,7),mat=new Material({vertexColors:true}),pose=new Group(),tint=new Color()
 // Bake soft top light into the two shared meshes, once per renderer.
 for(const mesh of [square,round]){
  const normal=mesh.attributes.normal
  const shade=normal.clone()
  for(let i=0;i<normal.count;i++){
   const light=.46+.54*Math.max(0,.24+.76*normal.getY(i)-.28*normal.getX(i))
   shade.setXYZ(i,light,light,light)
  }
  mesh.setAttribute('color',shade)
 }
 const shadowMat=new Material({transparent:true,depthWrite:false,opacity:.105,color:0x231a2d})
 const colors=[null,[0xffefb7,0x68ccdc,0xfff9ed],[0xff8faa,0xf6eafd,0xeb9cd9],[0xfbf2d5,0xffb423,0xe6532e],[0x55cce9,0xb8eff9,0xffffff],[0xef6b11,0x4b261b,0xffab36],[0x96eaff,0x30c2d5,0xe6ffff],[0x453c58,0xf1dc9b,0xecc074],[0x37e6ee,0xff4d89,0xffcc29]]
 const {sin,cos,PI,abs,max,min}=Math
 function pool(root){
  const batches=[square,round,round].map((shape,i)=>{
   const m=new Instances(shape,i===2?shadowMat:mat,i===2?4:36)
   m.frustumCulled=false;m.visible=false;m.count=0;m.setColorAt(0,tint)
   root.add(m);return m
  })
  pools.set(root,batches)
  return batches
 }
 return (root,r,yaw)=>{
  const s=r.buddy,q=s?.prop,stage=r.course?.id??(r.zone==='mall'?2:1)
  let batch=pools.get(root)
  if(batch)for(const b of batch){b.visible=false;b.count=0}
  if(r.flight||r.transit||r.ride||!r.zone||!colors[stage])return
  const wet=r.course?.zones[r.nav.i]?.wet
  const event=s?.spark,age=event?r.time-event.at:Infinity,impact=r.time-r.hitTime
  const burst=age>=0&&age<.58&&event.stage===stage
  const contact=impact>=0&&impact<.39&&r.hitPower>.2
  const active=s?.charge>=.35&&s.ready<=r.time
  const slip=r.drift>.15&&r.speed>5&&r.grounded
  if(!burst&&!active&&!slip&&!q&&!contact&&!(s?.draft>.2))return
  batch??=pool(root)
  const rgb=colors[stage],x0=root.position.x,y0=root.position.y,z0=root.position.z
  function put(k,x,y,z,w,h,d,c,a=0,b=0,f=0){
   const m=batch[k],i=m.count
   if(i===36)return
   pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(a,b,f)
   pose.updateMatrix();m.setMatrixAt(i,pose.matrix);m.setColorAt(i,tint.set(c));m.count++
  }
  function local(x,z){
   return [cos(yaw)*(x-x0)-sin(yaw)*(z-z0),sin(yaw)*(x-x0)+cos(yaw)*(z-z0)]
  }
  if(burst||contact){
   const u=burst?age/.58:impact/.39
   const [x,z]=burst?local(event.x,event.z):[0,0]
   const y=burst?event.y-y0:0
   const tile=stage===1||stage===7
   for(let i=0;i<14;i++){
    const a=i*2.4,d=.24+u*(.44+(i%4)*.15),h=.1+(1-u)*(.14+(i%3)*.11)
    const size=(1-u)*(.06+i%4*.025)
    put(tile?0:1,x+sin(a)*d,max(.03,y+h*sin(u*PI)+.12+u*(wet?.65:0)),z+cos(a)*d,
      size,tile?.012:size*.64,tile?size*1.62:size,event?.kind==='counter'?0xffc740:rgb[i%3],i+u*7,a,u*8)
   }
  }
  if(slip||active||s?.draft>.2){
   for(let i=0;i<8;i++){
    const u=(r.time*3+i/8)%1,x=(i%2?1:-1)*(.19+u*.26)
    put(1,x,(wet?.28:.067)+u*u*.19,-.28-u*.78,.035*(1-u),.037*(1-u),.21*(1-u),
        active?0xffbd3c:s?.draft>.2?0xa7eef7:rgb[i%3],.15,0,0)
   }
  }
  if(q){
   const [x,z]=local(q.x,q.z),y=q.y-y0,u=min(1,(r.time-q.at)/q.duration)
   const color=q.back?0xffd753:rgb[0]
   if(stage===1||stage===7){
    for(let i=0;i<9;i++){
     const a=i*.71+u*6
     const xx=x+sin(a)*.29,yy=y+.12*cos(a*2),zz=z+cos(a)*.27
     const pitch=a*.8,angle=u*3+i
     put(0,xx,yy,zz,.20,.014,.286,rgb[i%3],pitch,angle,0)
     // Ink on both faces. The stripes rotate with the paper.
     for(const side of [-1,1]){
      const offset=side*.009
      put(0,xx,yy+offset*cos(pitch)+.07*sin(pitch),zz+offset*sin(pitch)-.07*cos(pitch),
        .136,.002,stage===1?.023:.072,stage===1?0x276d77:0x28233e,pitch,angle,0)
     }
    }
   }else if(stage===3){
    put(1,x,y,z,.79,.082,.79,color)
    put(1,x,y+.036,z,.64,.049,.64,rgb[1])
    for(let i=0;i<7;i++)put(1,x+.18*sin(i+u*9),y+.085,z+.18*cos(i+u*9),.12,.1,.105,rgb[2])
   }else if(stage===5||stage===8){
    put(1,x,y,z,.49,.49,.49,color)
    for(let i=0;i<3;i++)put(1,x,y,z,.51,.027,.51,rgb[1],i*1.03+u*7,i,0)
    put(1,x-.095,y+.13,z-.16,.095,.07,.09,rgb[2])
   }else{
    for(let i=0;i<17;i++){
     const a=i*2.4+u*4,h=i%5*.098,d=.075+i%4*.04
     const xx=x+sin(a)*.32,yy=y+h-.16,zz=z+.29*cos(a)
     put(1,xx,yy,zz,d,stage===4?.29:d,d,rgb[i%3])
     put(1,xx-.21*d,yy+.24*d,zz-.36*d,.18*d,.21*d,.19*d,0xffffff)
    }
   }
   if(!wet){
    const scale=.84-.23*max(0,q.y-q.floor)
    for(let i=0;i<4;i++){
     const w=scale*(1-i*.2)
     put(2,x,q.floor-y0+.021+i*.002,z,w,.002,w*.8,0xffffff)
    }
   }
  }
  for(const m of batch)if(m.count){
   m.visible=true;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
  }
 }
}
function buddyMedal(r){
 const title=friends.report(r)
 return title?' · '+title:''
}
function buddyTips(g,views){
 if(!g.dual)return
 for(const r of g.runners){
  const s=r.buddy
  if(!s||r.flight||r.transit||r.ride||g.winners.length||g.round)continue
  const text=s.end>g.time?s.label:s.charge>=.35&&s.ready<=g.time?'松开漂移 · 甩给对手':null
  if(!text)continue
  const el=views[r.slot].root.querySelector('.cue')
  el.textContent=chaseWords.t(text);el.hidden=false
 }
}
