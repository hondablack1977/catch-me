// V14 chair reference. The contact step, not the next frame, initiates flight.
export function launchImpulse(power){
 return {speed:Math.min(12.5,power*1.2),rise:Math.min(6.05,.56*power),spin:Math.min(14,1.35*power)}
}
export function bounce(o,dt,elasticity=.3){
 o.vy-=16*dt
 o.y+=o.vy*dt
 if(o.y<=0){o.y=0;o.vy=o.vy< -2?-o.vy*elasticity:0}
 return Math.exp(-dt*(o.y?.99:4.5))
}
