"""Adapt the two frozen browser engines using the same rules as the source tests."""
from pathlib import Path
def apply(js,touch,once):
    helpers=(Path(__file__).parent/'八关精简源码_v12/fairness.mjs').read_text().replace('export function ','function ')
    def sub(a,b):
        nonlocal js
        js=once(js,a,b)
    partner,cue=('E','a2') if touch else ('S','it')
    i=js.index('let '+partner+'=t.runners[1-e.slot];if('+partner+'?.course===n')
    j=js.index('}function ',i)
    assert 'splitUntil=' in js[i:j] and j-i<900
    sub(js[i:j],'noteReef(e,t,i.i,b)')
    a='this.runners.some(c=>c.zone==="mall")'
    sub(a,'resolveReef(this,'+cue+');'+a)
    # Collect before joining so neither range nor seaReach changes mid-tick.
    for r in ('o','c'):
        end=js.index('this.join('+r+')')
        start=js.rindex('for(let '+r+' of ',0,end)
        assert end-start<2200
        stop=js.index('this.resetRound()',end)
        block=js[start:stop]
        sub(block,'const launches=[];'+block.replace('this.join('+r+')','launches.push('+r+')')+'for(const entrant of launches)this.join(entrant);')
    sub('e.flight.result!=="escaped"&&e.misses++','missed(e.flight)&&e.misses++')
    sub('this.flight=t[0].flight','for(const entrant of this.runners)keepOutcome(entrant);this.flight=t[0].flight')
    g,r,k=('H','a1','R1') if touch else ('G','S1','X1')
    a=g+'.winners.includes('+k+')'
    i=js.index('('+a+'?'+r'"\u547D\u4E2D"')
    j=js.index(')).join(',i)
    sub(js[i:j+1],'catchLine('+r+','+a+')')
    sub('n-o.age<=.05+1e-9','n-o.age<=8/120+1e-9')
    if touch:
        sub('M1("pause").addEventListener("pointerdown",_2)','bindPause(M1("pause"),_2)')
        sub('a1=chaseWords.t(a1),a1!==W.textContent','a1=chaseWords.t(a1==="前台左转　左滑"?"前台左转 · 摇杆推左上 ↖":a1),a1!==W.textContent')
    return '(()=>{\n'+helpers+'\n'+js+'\n})();'
