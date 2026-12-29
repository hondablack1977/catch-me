import {smooth} from './pounce.mjs'

// All fragments travel in the same world as the office.
// u is lateral, v is forward in the worker's frame. Heights use metres.
export function response(t){
 const recoil=smooth(t/.105)*(1-smooth((t-.19)/.57))
 const gather=smooth((t-.68)/.61)*(1-smooth((t-2.12)/.86))
 return {recoil,gather}
}
export const fragments={coffee:15,files:11,manager:1,work:8,chat:3,call:1}
export function fragment(role,i,t,side=1){
 const n=Math.sin(i*63.71),m=Math.cos(i*19.202),q=Math.sin(i*4.05)
 let u=0,v=.3,h=0,spin=0,alpha=1
 if(t<0||t>=3.25)return null
 if(role==='call'){
  const a=Math.min(1,t/1.03)
  u=side*(.19+.31*a);v=.19+.25*a;h=1.48+2.6*a*(1-a)-a*.83;spin=4*Math.PI*a
  if(a===1)return null
 }else if(role==='manager'){
  const a=Math.min(1,t/1.05)
  h=1.68+4.1*a*(1-a)
  u=side*.46*Math.sin(a*Math.PI);v=.09*Math.sin(a*Math.PI);spin=Math.PI*2*a
  if(a===1)return null
 }else if(role==='files'){
  const a=t-.035*i
  if(a<0)return null
  const f=Math.min(1,a/(1.25+.31*q))
  h=.024+1.24*(1-f)+3.75*f*(1-f)
  u=side*(.062+1.32*n*(1-(1-f)**2)+.14*Math.sin(10*f+i)*Math.sin(Math.PI*f))
  v=.32+f*(.54+m*1.13);spin=i*.31+f*(2.7+q*2.5);alpha=1-smooth((t-2.12-i*.035)/.63)
 }else if(role==='coffee'){
  const a=t-i*.009
  if(a<0)return null
  const f=Math.min(1,a/(.77+.108*m))
  h=.016+1.38*(1-f)+(3.66+1.36*q)*f*(1-f)
  u=side*(.35+(.76+n*.54)*f);v=.24+(.35+.42*m)*f
  alpha=1-smooth((t-2.26)/.93)
 }else if(role==='work'){
  const a=t-.16-.04*i
  if(a<0||a>.46)return null
  h=1.51+a*(2.35+n*.64)-5*a*a;u=m*a*.95;v=.08+a*.46;alpha=1-a/.46;spin=i+14*a
 }else{
  const a=t-.12*i
  if(a<0||a>.73)return null
  h=1.94+.31*a;u=(i-1)*.26;v=0;spin=u;alpha=1-a/.73
 }
 return {u,v,h,spin,alpha}
}
