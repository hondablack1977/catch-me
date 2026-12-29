import {Duo} from './duo.mjs'
import {Chase} from './sim.mjs'

// Save game commands, not physical keystrokes. Remapping, pause and the
// frame the player actually saw must survive a change in presentation rate.
function dispatch(g,{i,key,down,stamp,orb,early}){
 if(key===null){
  for(const r of g.runners||[g])r.keys.clear()
 }else if(g.runners){
  const f=g.runners[i].flight
  const seen=f&&Number.isFinite(orb)?f:null
  if(seen){seen.shown=orb;seen.early=early}
  g.input(i,key,down,stamp,seen)
 }else if(down){
  if(g.flight&&key==='Space'){g.flight.shown=orb;g.flight.early=early}
  g.press(key)
 }
 else g.release(key)
}
export class Recording{
 constructor(game){
  this.game=game
  this.tick=0
  this.events=[]
 }
 input(i,key,down,stamp,seen){
  const event={at:this.tick,i,key,down,stamp,orb:seen?.shown,early:seen?.early}
  this.events.push(event)
  dispatch(this.game,event)
 }
 step(){
  this.game.step(1/120)
  this.tick++
 }
 player(){
  const g=this.game
  let k=0,j=0
  const rng=()=>g.choices[k++]?.25:.75
  const sim=g.recreate?g.recreate(rng):g.runners?new Duo(g.start,rng,g.side):new Chase(g.start,rng)
  const events=this.events,end=this.tick
  const begin=Math.max(0,end-480)
  return {
   sim,begin,end,tick:0,
   advance(n){
    while(n-->0&&this.tick<end){
     while(j<events.length&&events[j].at===this.tick)dispatch(sim,events[j++])
     sim.step(1/120)
     this.tick++
    }
   }
  }
 }
}
