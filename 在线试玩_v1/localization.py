"""Translate at the UI boundary of the two pinned game scripts, never in simulation data."""
import re, json
from pathlib import Path

def resources():
    result = {}
    def unique(pairs):
        obj = dict(pairs)
        if len(obj)!=len(pairs): raise ValueError("Duplicate translation")
        return obj
    for path in sorted(Path(__file__).with_name('locales').glob('*/*.json')):
        lang = result.setdefault(path.parent.name,{})
        strings = json.loads(path.read_text(),object_pairs_hook=unique)
        for key,value in strings.items():
            if key in lang or not isinstance(value,str) or not value.strip() or not key or '<' in value or ('{pet}' in value and '{宠}' not in key):
                raise ValueError((path,key))
            lang[key]=value
    languages=json.loads(Path(__file__).with_name('locales').joinpath('languages.json').read_text(),object_pairs_hook=unique)
    if set(languages) != {'zh',*result} or 'en' not in result: raise ValueError('Missing locale')
    return json.dumps(dict(labels=languages,strings=result),ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')

# RHS of a simple UI assignment in the pinned esbuild output. Skip quoted
# strings, nested expressions, arrow functions and ternary branches.
_token = re.compile(r""" "(?:\\.|[^"\\])*" | '(?:\\.|[^'\\])*' | `(?:\\.|[^`\\])*` | \?\.|\?\?|[\[\](){},;?:] """,re.X)
def end_of_value(source,start):
    depth=0
    for m in _token.finditer(source,start):
        op=m[0]
        if len(op)>1:continue
        if not depth and op in ')]},;:':return m.start()
        if op in '([{?':depth+=1
        elif op in ')]}:':depth-=1
    raise ValueError(source[start:start+60])

def connect(js,touch,once):
    def wrap(m):
        start=m.end()
        # Touch HUD normalizes key names to gestures first, then translates.
        if touch and js.endswith('("cue")',0,m.start()):return
        end=end_of_value(js,start)
        return start,end
    points=[wrap(m) for m in re.finditer(r'\.(?:textContent|innerText)\+?=(?!=)',js)]
    if len(points)!=(69 if touch else 61):raise ValueError(len(points))
    for span in reversed(points):
        if span:
            a,b=span
            js=js[:a]+'chaseWords.t('+js[a:b]+')'+js[b:]
    if touch:
        js=once(js,'a1!==W.textContent','a1=chaseWords.t(a1),a1!==W.textContent')
        for label in ["(index+1)+'P 操作'","labels[i]"]:
            js=once(js,"setAttribute('aria-label',"+label+")","setAttribute('aria-label',chaseWords.t("+label+"))")
        js,n=re.subn(r'i3.setAttribute\("aria-label",("[^"]+")\)',r'i3.setAttribute("aria-label",chaseWords.t(\1))',js)
        assert n==1
    js=once(js,'s.append(p);for(let m=0;m<2','s.append(chaseWords.t(p));for(let m=0;m<2')
    js,n=re.subn(r'new Option\(("0"\+[^,]+),',r'new Option(chaseWords.t(\1),',js)
    assert n==1
    js,n=re.subn(r'("title"\).innerHTML=)("[^"]*<em>[^"]*")',r'\1chaseWords.title(\2)',js)
    assert n==1
    js,n=re.subn(r'"<b>"\+(\w+\[\w+-1\])\+"</b>"',r'"<b>"+chaseWords.t(\1)+"</b>"',js)
    assert n==1
    js,n=re.subn(r'\b(\w+)\.fillText\(',r'chaseWords.paint(\1,',js)
    assert n==17
    return js
