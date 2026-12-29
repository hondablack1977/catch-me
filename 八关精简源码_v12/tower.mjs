import {start,finish,dropAt,ease,launch} from './drop.mjs'
import {frame,threshold} from './zipline.mjs'
export function boarding(t,r,lane,bird=false){
 return {entry:frame(threshold(t),start)(r.p),exit:.87*lane,side:lane||-1,bird}
}
export function pilot(m,arcade,lead){
 if(m.t<=launch)return dropAt(m)
 const offset=ease((m.t-15.6)/2.4)
 const end=frame({...arcade.locate(1),y:0},finish)({...arcade.locate(lead),y:0})
 const p=dropAt({...m,runout:end.z-finish.z})
 p.x=end.x*offset;p.yaw=end.yaw*offset
 return p
}
