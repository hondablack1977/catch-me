"""Hook the pinned desktop and touch game bundles at their existing audio events."""
import base64,json
from pathlib import Path
root=Path(__file__).resolve().parent

def with_calls(js,touch,once):
    ctx,bus,on,enable,actor,caption,feedback,game,runners,replay,prev,chirp,tone=(
        ('g7','Ki','Ji','Yw','Q','s2','ZP','H','a1','s1','e5','XP','X3') if touch else
        ('o4','O8','U8','Sw','v1','J','SP','G','S1','c1','X5','MP','Oe'))
    connect=f'{bus}.connect({ctx}.destination)'
    js=once(js,connect,connect+f',animalCalls.connect({ctx},{bus})')
    mute=f'{on}=!{on},{on}&&{enable}()'
    js=once(js,mute,mute+f',!{on}&&animalCalls.stop()')
    choice=f'j={actor}==="cat",O||'
    js=once(js,choice,f'{enable}(),{on}&&animalCalls.call({actor},0,false,true),'+choice)
    cue=f'_.dataset.kind={caption}.kind'
    js=once(js,cue,cue+f',{on}&&animalCalls.call("rooster")')
    # Replace only the old waiting beep. Keep impact, footstep and capture sounds.
    beep=f't.taunt&&!{prev}.taunt&&({chirp}(510,.21,.46),{tone}(703,980,.28,.33,"triangle",.16)),'
    js=once(js,beep,'')
    update=f'{replay}||{feedback}({game});'
    js=once(js,update,f'{replay}||({feedback}({game}),animalCalls.frame({game},{runners},y1,{on}));')
    samples={name:base64.b64encode((root/'动物叫声'/f'{name}.mp3').read_bytes()).decode()
             for name in ['rooster','corgi','cat']}
    return '(()=>{\n'+(root/'calls.js').read_text()+'\nconst animalCalls=makeAnimalCalls('+json.dumps(samples)+');\n'+js+'\n})();'
