window.playCheck={
 get game(){return game},get state(){return state},get tape(){return tape},get view(){return views[0]},get count(){return count},get replay(){return replay},
 get canvas(){return [renderer.domElement.width,renderer.domElement.height]},
 skip(n){while(n-->0&&game.mode==='run')tape.step()},
 ready(){count=0}, finish(){end()},
}
