// Keyed by workstation centre, seat column and side. A pulled-out chair
// replaces its original seat, including its swivel axis and collision boxes.
// The last flag marks the obstacles the bird vaults on its racing line.
const displaced=[
 // Two meeting suites. Leave the shared doors and the long tables clear.
 [6,3.5,1,1,6,12.85,.79,true],
 [6,3.5,2,1,9.8,6.85,-.64],
 [19.5,8,1,-1,17.14,6.72,.59],
 [19.5,8,3,1,24.82,9.04,-1.1],
 [33,3.5,0,1,29.18,8.16,-.8,true],
 [33,3.5,2,1,34.47,10.1,.92],
 [65,3.5,0,1,65.08,12.67,-1.1,true],
 [65,3.5,2,1,69,9.04,.89],
 [79,8,0,-1,73.79,6.73,-.72],
 [79,8,3,1,84.73,9.07,.91],
 [91,3.5,1,1,90.98,12.18,.68,true],
 [111,3.5,0,1,110.98,12.21,-.86,true],
 [122,3.5,2,1,119.96,10.38,1.38],
 // Staggered gaps between the desks. The alternating sides narrow the
 // surface lane but retain a continuous passage underneath all six rows.
 [38,22,2,1,42.72,23.01,1.31],
 [49,22,0,-1,44.71,20.98,-.58],
 [60,22,0,1,54.86,22.97,-1.21],
 [96,22,1,-1,100.51,20.97,.83],
 [106,22,0,1,102.33,23.19,-.72],
 [27,39,2,-1,31.86,38.03,-.84],
 [38,39,0,1,33.47,40.17,.66],
 [49,39,0,1,43.77,39.99,1.23],
 [38,53,0,-1,32.65,51.92,.68],
 [38,53,2,1,42.61,54.1,-1.07],
 [49,53,0,-1,44.68,52.05,-.81],
 [79,39,2,1,84.42,40.09,.8],
 [90,39,2,-1,94.84,38.04,.55],
 [101,39,0,1,96.19,40.12,-.81],
 [90,53,0,1,84.22,54.12,.79],
 [101,53,0,-1,95.65,51.91,-1.23],
 // Sample studio
 [119,64,1,1,122.14,64.15,.77,true],
 [113,64,0,1,107.18,65.04,-.59,true],
 [113,75,0,-1,111.58,70.21,.8],
 [98,64,1,1,99.14,68.24,-1.45]
]
const key=(x,z,i,s)=>[x,z,i,s].join('/')
const positions=new Map(displaced.map(([x,z,i,s,...seat])=>[key(x,z,i,s),seat]))
export function seatAt(deskX,deskZ,i,s,u,v){
 const fixed=positions.get(key(deskX,deskZ,i,s))
 if(fixed){
  const [x,z,spin,vault=false]=fixed
  return {x,z,spin,vault,aisle:true}
 }
 // Deterministic scatter. Pull a few seats well out, tuck some against
 // the edge, and never move an object just because a race restarted.
 let seed=Math.round(deskX*101+deskZ*2971+i*17401+s*13421)
 const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const slide=rnd()*1.06-.53
 // Limit travel in the narrow bays shared by opposing desks or a wall.
 const shared=(deskX===19.5||deskX===79)&&deskZ<14
 let room=1.58
 if(shared)room=deskZ===8?.52:.39
 if(deskZ===53&&s>0||deskZ===64&&s<0)room=.79
 const depth=rnd()**1.65*room-.17
 const spin=(rnd()-.5)*(depth>.55?1.92:.94)
 return {x:u+slide,z:v+s*depth,spin,vault:false,aisle:false}
}

// Loose groups along the aisles, with a few singles in the racing line.
// Extra chairs have no desk or owner, so a restart restores the same mess.
export const strays=[
 [44.4,75.35,-.9],[43.22,75.91,.28],[40.7,72.62,1.27],
 [26.1,75.38,-1.2],[21.35,72.63,.61],[13,72.52,-.89],
 [4.69,55.96,-1.32],[7.47,52.2,.52],[4.25,38.38,.29],
 [7.39,31,-.76],[7.91,30.04,1.25],[4.81,24.4,-.53],
 [4.92,11.91,-.42],[31.4,11.45,1.1],[35.2,14.28,.47],
 [66.36,14.19,.82],[89.53,14.55,.43],[113.01,13.69,-1.22],
 [122.1,27.62,.73,true],[123.38,26.38,-.62],[124.03,27.45,.9],
 [120.47,40.43,-.87],[122,53.42,1.4,true],[120.9,54.57,.42],
 [104.91,67.86,.95],[105.8,66.63,-.49],
 [74.12,50.09,.71,true],[72.68,48.85,-.84],
 [88.32,32.52,.71],[50.07,31.03,.89,true],[48.91,32.18,-1.45],
 [61.77,29.42,.59],[45.47,32.37,-.73],[31.43,30.96,.86,true],
 [30.23,29.71,.96],[22.44,45.82,-.38],
 [56.6,57.21,-1.13],[63.43,58.42,.33,true],[64.81,59.53,-.6],
 [78.31,68.91,.64]
]
