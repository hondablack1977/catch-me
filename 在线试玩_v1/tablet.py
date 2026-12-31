"""Connect the existing touch race and replay handlers to two independent pads."""
from pathlib import Path
import re
root=Path(__file__).resolve().parent

def adapt(js,css,markup,once):
    def section(start,end,replacement):
        nonlocal js
        assert js.count(start)==js.count(end)==1
        a=js.index(start)
        b=js.index(end,a)
        js=js[:a]+replacement+js[b:]
    # The hash-pinned touch build already contains the two-player simulation,
    # split cameras and per-player capture timing. Keep its common event handlers.
    section('let z1=M1("pad"),','M1("world").addEventListener("webglcontextlost"',(root/'pads.js').read_text()+"""
const S1=M1("guide"),T1=matchMedia("(orientation: portrait)")
const isTablet=document.documentElement.dataset.device==="tablet"
function o2(ms){if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.(ms)}
const gamePads=makePads({
 pad:M1("pad"),tablet:isTablet,live:()=>Z==="play"&&!s1&&!document.hidden&&!T1.matches,
 send:(i,key,down,stamp)=>{if(Z==="play"&&!s1)B1.action(i,key,down,stamp)},
 canJump:()=>X<=0,tap:o2
})
function _2(){gamePads.clear()}
""")
    section('let j9=[M1("slide"),','function M8(Q){let W=Q.root.querySelector(".cue")',
            'function w8(){gamePads.render(H.runners,O)}')
    js=once(js,'s4==="wet"&&(a1=a1.replace','gamePads.mode(Q===n2[1]?1:0)==="wet"&&(a1=a1.replace')
    js=once(js,'O=Q,j=O?!1:V,u1()', 'O=Q,j=O?!1:V,u1(),h()')
    # Limit the default render target for two camera passes without changing the aspect ratio.
    # w1() is called before the game mode variable O is initialised.
    js=once(js,'2.1:Q?1.54:1.05','2.1:Q?(M1("dual").getAttribute("aria-pressed")==="true"?1.05:1.54):1.05')
    css=re.sub(r'#(pad|stick|leap|low|slide)\b',r':is(#\1,#\g<1>2)',css)
    css+='\n'+(root/'tablet.css').read_text()
    markup=once(markup,'<h2>怎么抓住撒旦？</h2>','<h2>怎么抓住撒旦？</h2><div class="tablet-help"><b>双人</b>1P 在左，2P 在右。各用自己半屏的摇杆和按钮，先抓住撒旦就赢。</div>')
    return js,css,markup
