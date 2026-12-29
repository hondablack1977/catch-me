// Recessed tiled plunge pools. The lip is shared by both branch centrelines.
import * as T from 'three'
import {pools} from './pool.mjs'
const {cos,sin,PI}=Math
const width=13.6,length=15.6,white=0xf6f9e8,navy=0x124565,azure=0x208cb1,foam=0xbffffb,safety=0xff6225
export function cutPools(c,t){
 for(const b of pools(t)){
  c.save();c.translate(b.x,b.z);c.rotate(-b.yaw)
  c.globalCompositeOperation='destination-out';c.fillStyle='#000'
  c.fillRect(-width/2,0,width,length)
  c.restore()
 }
}
export function waterSheet(scene){
 const shader=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,
  uniforms:{clock:{value:0},deep:{value:0}},
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;
   uniform float clock,deep;
   void main(){
    vec2 p=st*vec2(13.6,15.6);
    float edge=min(min(p.x,13.6-p.x),min(p.y,15.6-p.y));
    float a=clock*1.65;
    float f=sin(p.y*3.+cos(2.*p.x+a)+a)+cos(p.x*3.+sin(p.y*2.-a)-a);
    float glint=sin(p.y*18.+f*3.-a)+.5*cos(p.x*5.+a);
    vec3 col=mix(vec3(.01,.32,.55),vec3(.04,.84,.82),.38+.15*f+.36*exp(-edge));
    col+=vec3(.6,.32,.2)*smoothstep(1.1,1.52,glint);
    col=mix(col,vec3(.8,1.,.98),.77*exp(-edge*6.));
    col=mix(col,vec3(.35,.91,1.),deep*.55);
    gl_FragColor=vec4(col,.73-deep*.29);
   }`
 })
 const plane=new T.Mesh(new T.PlaneGeometry(width+.1,length+.12),shader)
 plane.visible=false;scene.add(plane)
 return (b,y,time,dip)=>{
  plane.visible=!!b
  if(!b)return
  plane.rotation.set(-PI/2,b.yaw,0,'YXZ')
  plane.position.set(b.x+length*.5*sin(b.yaw),y-.22,b.z+length*.5*cos(b.yaw))
  shader.uniforms.clock.value=time;shader.uniforms.deep.value=dip
 }
}
export function basin(batch,sign,b,offset,now,indoor){
 const f=batch.local({...b,y:offset})
 const w=width/2,l=length,theme=b.i<10?azure:0x355aa9
 // The sides of the flooded shaft extend below the tiles, open to the reef.
 for(const j of [-1,1]){
  f(0,j*(w+.19),-.12,l/2,.38,.26,l,theme)
  f(6,j*w,-.245,l/2,.06,.045,l,foam)
  for(let z=0;z<l;z+=.65){
   f(0,j*(w+.28),.01,z+.325,.74,.16,.637,white)
   f(0,j*(w+.65),.02,z+.325,.08,.18,.637,theme)
   f(0,j*(w+.025),-.14,z+.325,.07,.2,.61,Math.round(z/.65)%2?0x53d3d9:azure)
  }
  for(let k=0;k<19;k++){
   const z=.64+k*.78
   f(2,j*5.97,-.18+.045*sin(3*now+k),z,.28,.26,.73,k%3?safety:white)
  }
  for(const z of [2.3,12.8]){
   for(const d of [-.47,.47]){
    f(3,j*(w+.22),.49,z+d,.096,1.05,.096,white)
    f(3,j*(w-.16),.40,z+d,.089,1.22,.089,white)
    f(3,j*(w+.03),1,z+d,.1,.46,.1,white,0,0,PI/2)
   }
   for(let u=0;u<2;u++)f(0,j*(w-.15),-.34*u,z,.12,.071,.94,white)
  }
  if(indoor){
   f(0,j*(w+1.4),3.65,l*.5,.34,7.4,l+.1,navy)
   for(let k=0;k<5;k++){
    const z=1.56+k*3.12
    f(1,j*(w+1.18),3.55,z,.2,5.97,2.97,theme)
    f(6,j*(w+1.06),6.18,z,.085,.14,2.64,foam)
    f(6,j*(w+1.06),.78,z,.085,.08,2.97,foam)
   }
   f(3,j*5.75,1.22,-.62,.15,2.44,.15,navy)
   f(4,j*5.75,1.54,-.79,1.38,1.38,3.2,safety)
   for(let k=0;k<4;k++)f(1,j*5.75+.625*sin(k*PI/2),1.54+.625*cos(k*PI/2),-.79,.25,.275,.275,white)
  }
 }
 for(const z of [0,l]){
  for(let i=-11;i<=11;i++){
   f(0,i*.62,.01,z===0?-.21:l+.21,.605,.1,.59,white)
   f(0,i*.62,.009,z===0?-.69:l+.69,.605,.07,.31,i%2?0xffbe34:navy)
  }
 }
 if(indoor){
  // High back wall with luminous portholes and a destination panel.
  f(0,0,3.95,l+1,16.7,8.1,.36,navy)
  for(let k=-3;k<=3;k++){
   f(1,k*2.28,3.35,l+.74,2.12,5.38,.36,theme)
   f(4,k*2.28,2.08,l+.45,1.6,1.6,1.4,white)
   f(7,k*2.28,2.08,l+.47,1.51,1.51,.075,0x48e4ee)
   f(6,k*2.28,5.74,l+.48,1.91,.15,.12,foam)
  }
  if(b.enter)sign({...b,x:b.x+sin(b.yaw)*(l+.4),z:b.z+cos(b.yaw)*(l+.4),y:offset+4.39},b.i===2?'珊瑚海  ·  入水池':'深海区  ·  入水池',8,navy)
 }
 {
  // Beacons and bubbling rings identify the open shaft from below.
  for(const j of [-1,1]){
   for(let k=0;k<26;k++){
    const z=4+j+.32*cos(k+now),y=-7.8+(now*2.6+k*.33)%7.5
    f(7,j*4.84+.24*sin(k*9+now),y,z,.09,.14,.09,foam)
   }
  }
  // Leave the centre open for the chase camera as it follows the ascent.
  for(const j of [-1,1])for(let k=0;k<3;k++){
   for(let u=-7;u<=7;u++){
    const a=u*.14
    f(7,j*5.1*cos(a),-.53-k*.66,5+k*.65+4.8*sin(a),.12,.1,.13,k===1?0xffd273:foam)
   }
  }
  if(!b.enter)sign({...b,y:offset-1.42,yaw:b.yaw+PI},'出水口  ·  上岸',4.4,navy)
 }
}
export function spray(batch,pos,offset,t){
 if(!(t>0&&t<1))return
 const back=t*4.2
 const f=batch.local({...pos,x:pos.x-back*sin(pos.yaw),z:pos.z-back*cos(pos.yaw),y:offset-.196}),size=sin(PI*t)
 for(let k=0;k<3;k++)f(4,0,.046*k,0,1+3.5*t+k*.41,1+2.44*t+k*.3,.41*size,foam,0,PI/2)
 for(let k=0;k<36;k++){
  const a=k*2.4,d=.31+t*(.83+.68*sin(k*5)),y=size*(.84+.62*sin(3*k))
  f(7,d*cos(a),y,d*sin(a),.1*size,.28*size,.12*size,k%2?foam:white,0,.54*cos(k),.51*sin(k))
 }
}
