import * as T from 'three'
export const {PI,sin,cos,abs,pow}=Math,tau=PI*2
export const fabric=1,knit=2,steel=3,gold=4,wood=5,lamp=6,rubber=7,satin=8,brass=0xeaaa4a,nickel=0x9bafb8,iron=0x41485a,coal=0x161323,cream=0xffedc7,oak=0xaa5727,walnut=0x592918
export class Pattern{
 p=[];idx=[];mat=[];colors=[]
 color(c){this.rgb=new T.Color(c)}
 v(x,y,z,k,l){
  this.p.push(x,y,z)
  this.mat.push(k)
  const {r,g,b}=this.rgb
  this.colors.push(l*r,l*g,l*b)
 }
 connect(start,n,m){
  for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){
   const a=start+j*n+i,b=start+j*n+(i+1)%n
   this.idx.push(a,b,a+n,b,b+n,a+n)
  }
 }
 // Rings of cloth, turned hardware and shaped wooden members. Offsets allow
 // seams to follow the garment curvature without texture-space billboards.
 form(c,k,x,y,z,rings,n=16,adjust=null){
  const start=this.mat.length
  this.color(c)
  for(let j=0;j<rings.length;j++){
   const [h,w,d=w,dx=0,dz=0,l=1]=rings[j]
   for(let i=0;i<n;i++){
    const a=tau*i/n
    const [u,v,t,s=1]=adjust?adjust(a,j,h,w,d,i):[sin(a)*w,h,cos(a)*d]
    this.v(x+u+dx,y+v,z+t,k,l*s)
   }
  }
  this.connect(start,n,rings.length)
 }
 ball(c,k,x,y,z,w,h=w,d=w,n=10){
  const rows=[]
  for(let i=0;i<=6;i++){
   const a=i*PI/6
   rows.push([-h*cos(a),w*sin(a),d*sin(a)])
  }
  this.form(c,k,x,y,z,rows,n)
 }
 turned(c,k,x,y,z,r,h,n=16){
  this.form(c,k,x,y,z,[[-.5*h,0],[-.5*h,r*.93],[-.46*h,r],[.45*h,r],[.5*h,.94*r],[.5*h,0]],n)
 }
 box(c,k,x,y,z,w,h,d,b=.01){
  b=Math.min(b,w*.31,d*.31,h*.31)
  const a=w/2,p=d/2,t=h/2
  this.form(c,k,x,y,z,[[-t,0,0],[-t,a-b,p-b],[-t+b*.34,a-.28*b,p-.28*b],[-t+b,a,p],[t-b,a,p],[t-b*.3,a-b*.25,p-b*.25],[t,a-b,p-b],[t,0,0]],16,(A,j,H,W,D,i)=>{
   const edge=Math.min(W,D,b),u=i%4*PI/6
   let X=W-edge+sin(u)*edge,Z=D-edge+cos(u)*edge
   if(i>=4&&i<8||i>=12){X=W-edge+cos(u)*edge;Z=D-edge+sin(u)*edge}
   return [i>=8?-X:X,H,i>=4&&i<12?-Z:Z,j===1?.7:j===3?.86:j===5?1.16:1]
  })
 }
 // Tube frame parallel transport keeps curves tight around the hanger hook.
 tube(c,k,r,p,n=7){
  const path=p.map(a=>new T.Vector3(...a)),start=this.mat.length
  let u=new T.Vector3(0,0,1)
  this.color(c)
  for(let j=0;j<path.length;j++){
   const q=path[j],t=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(j-1,0)]).normalize()
   if(abs(t.dot(u))>.985)u.set(1,0,0)
   const v=new T.Vector3().crossVectors(t,u).normalize()
   u.crossVectors(v,t).normalize()
   const size=p[j][3]??r
   for(let i=0;i<n;i++){
    const a=tau*i/n,pt=q.clone().addScaledVector(u,cos(a)*size).addScaledVector(v,sin(a)*size)
    this.v(pt.x,pt.y,pt.z,k,1)
   }
  }
  this.connect(start,n,path.length)
 }
 rod(c,k,r,...pts){this.tube(c,k,r,pts,10)}
 torus(c,k,x,y,z,w,d,r,n=20){
  this.tube(c,k,r,Array.from({length:n+1},(_,i)=>[x+w*sin(i*tau/n),y,z+d*cos(i*tau/n)]))
 }
 geo(){
  const g=new T.BufferGeometry()
  for(const [a,q,n] of [['position',this.p,3],['color',this.colors,3],['sewing',this.mat,1]])g.setAttribute(a,new T.Float32BufferAttribute(q,n))
  g.setIndex(this.idx);g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
}
