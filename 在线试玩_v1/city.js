// Four vertices per face keep normals and colour seams independent.
function cityBox(shape,colour,material,x,y,z,width,height,depth){
 const left=x-width/2,right=x+width/2,low=y-height/2,high=y+height/2,near=z+depth/2,far=z-depth/2
 shape.color(colour)
 function face(a,b,c,d,brightness){
  const first=shape.mat.length
  for(const corner of [a,b,c,d])shape.v(corner&1?right:left,corner&2?high:low,corner&4?near:far,material,brightness)
  shape.idx.push(first,first+1,first+2,first,first+2,first+3)
 }
 face(4,5,7,6,1);face(1,0,2,3,1)
 face(0,4,6,2,.95);face(5,1,3,7,.95)
 face(6,7,3,2,1.08);face(0,1,5,4,.78)
}

function cityMap(texture){
 const source=texture.image
 const scale=Math.min(1,1024/Math.max(source.width,source.height))
 if(scale>=1)return
 const target=document.createElement('canvas')
 target.width=Math.round(source.width*scale)
 target.height=Math.round(source.height*scale)
 const ctx=target.getContext('2d',{alpha:false})
 if(!ctx)return
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(source,0,0,target.width,target.height)
 texture.image=target
 texture.needsUpdate=true
}
