"""V13.1 render layer, pinned to both V13 game clients. No simulation changes."""
from pathlib import Path

def enhance(js,touch,once):
    def edit(a,b):
        nonlocal js
        js=once(js,a,b)

    # Shader parameters after the existing material callback and before link.
    mat,params=('I','p2') if touch else ('P','W1')
    link=f'{mat}.onBeforeCompile({params},y),'
    edit(link,link+f'v131.finish({params},{mat}),')
    view,game,eye=('J1.set=C9,','H','g1') if touch else ('a1.set=Y1,','G','V')
    edit(view,view+f'v131.view({game},{eye}),')
    edit('s.material.map.anisotropy=4)', 's.material.map.anisotropy=4,v131.tag(s.material,"animal"))')
    crowd='o=new V0;for(let[r,s]of Object.entries(wY))' if touch else 'o=new B2;for(let[r,s]of Object.entries(QX))'
    edit(crowd,crowd.replace(';for',';v131.tag(o,"people");for'))

    # Follow-through from the existing gait, steering and brake signals.
    phase,sin,bone,run,clock,steer=('M','q3','K','V','A','G') if touch else ('w','Ue','t1','H','F','W')
    ear=f'y("EarTip"+{bone},-.19*{run}+.094*{sin}(26*{clock}.time+Z-.65)*{run},0,.075*O)'
    edit(ear,ear.replace('+.094','+.132').replace('0,.075*O',f'.055*{steer},.128*O-.065*Z*j'))
    tail=f'y("Tail_0"+Z,.026*{run},-.084*O+.032*{run}*{sin}({phase}*12-Z*.53))'
    edit(tail,tail.replace(f'.026*{run}',f'.026*{run}+.024*{run}*{sin}({phase}*9.-Z*.52)-.039*j').replace('-.084*O+.032','-.096*O+.046'))
    wave,fn,flinch=('K','Z0','T') if touch else ('t1','U2','E')
    edit(f'q={fn}({wave})*.007,X=',f'q={fn}({wave})*.0095,X=')
    nod=f'.048*{fn}({wave}*2)+.085*y1'
    edit(nod,nod+f'+.046*y1*{fn}({wave}*3.1)*(1-{flinch})')
    core=Path(__file__).with_name('quality.js').read_text()
    return '(()=>{\n'+core+'\n'+js+'\n})();'
