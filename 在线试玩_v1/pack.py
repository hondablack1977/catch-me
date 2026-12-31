"""Produce only the local static site from the three approved standalones."""
from pathlib import Path
from mobile import mobile as compact_touch_city
from audition import with_calls
from chase_camera import stabilize
from mall_tables import support_tables
from transfer_entries import align_entries
from localization import connect, resources
import sys, base64, gzip, hashlib, json, re, shutil, zlib
ROOT=Path(__file__).resolve().parent
audition='--audition' in sys.argv
SITE=ROOT/('本地试听' if audition else 'site')
ASSETS=SITE/'assets'
ASSETS.mkdir(parents=True, exist_ok=True)
used=set()
def sha(b): return hashlib.sha256(b).hexdigest()
def source(rel,digest):
    raw=(ROOT.parent/rel).read_bytes()
    if sha(raw)!=digest: raise ValueError(f'请复查原版变化及启动节点 {rel}')
    return raw.decode()
phone=source('触屏版_v1/手机版/来抓我呀·手机版.html','619d7ac9b72b02d98c6f345f335b74093543d34d3e81d00b737db1a4487ce6a8')
tablet=source('触屏版_v1/平板版/来抓我呀·平板版.html','e5b9fa4505070f75066942d07d930e210b94b22fa7ede9b29aaced8c0c813552')
desktop=source('八关精简_v12/来抓我呀·八关精简版V12.2.html','7e47f57ce6c00c8df21e1d2dd4828a785b20229bafa546bf72ef932ac93f43aa')
assert tablet==phone.replace('手机版','平板版').replace('"phone"','"tablet"')
def emit(name,raw):
    packed=gzip.compress(raw,compresslevel=7,mtime=0)
    compressed=len(packed)<len(raw)*.96
    data=packed if compressed else raw
    digest=sha(data)
    file=f'{name}-{digest[:16]}.bin'
    used.add(file)
    (ASSETS/file).write_bytes(data)
    return dict(key=name,url='assets/'+file,sha=digest,bytes=len(data),gzip=compressed,crc=zlib.crc32(data))
def once(s,a,b):
    if s.count(a)!=1:raise ValueError(a)
    return s.replace(a,b)
def prepare(js,mobile):
    # Parse GLB from the original bytes, avoiding base64, atob, and its extra copy.
    js=once(js,'let i=atob(n),o=new Uint8Array(i.length);for(let s=0;s<o.length;s++)o[s]=i.charCodeAt(s);let r=await e.parseAsync(o.buffer,"");','let r=await e.parseAsync(n,"");')
    city,mall,geometry,env,route,loop,end,frame,el=(
        ('Cc','pP','HR','OS','P','for(let S of ou){let{x:', 'Bz(j,Y,n1,H),lc(j)}for(let S of lb)', 'y3','M1') if mobile else
        ('sc','Vz','vR','mS','I','for(let A of Ul){let{x:', 'oz(j,Y,o1,G)}for(let A of Nv)', 'ko','R1'))
    js=once(js,'delete window.officeMaps;', 'delete window.officeMaps;await window.chaseStage(2);')
    js=once(js,f'await {geometry}();let e=new',f'await {geometry}();await window.chaseStage(3);let e=new')
    js=once(js,f'("start");{env}(e),',f'("start");await window.chaseStage(4);{env}(e),')
    # Only the original boot builds the city. Subsequent uses read the same completed renderer.
    js=once(js,f'function {city}(e){{',f'async function {city}(e){{')
    js=once(js,f'let {route}={city}(e),',f'let {route}=await {city}(e),')
    js=once(js,f'function {mall}(e){{',f'async function {mall}(e){{')
    js=once(js,f'{mall}(r)',f'await {mall}(r)')
    items='ou' if mobile else 'Ul'
    js=once(js,loop,f'let finishedStalls=0,lastBatch=performance.now();await window.chaseStage(5,0,{items}.length);'+loop)
    js=once(js,end,end.replace('}for(',f';finishedStalls++;if(performance.now()-lastBatch>65||finishedStalls==={items}.length){{await window.chaseStage(5,finishedStalls,{items}.length);lastBatch=performance.now()}}}}for('))
    # Signal readiness only after the original game has actually drawn the first frame.
    js=once(js,f'requestAnimationFrame({frame}),{el}("loading").hidden=!0',f'await window.chaseStage(6);requestAnimationFrame(now=>{{{frame}(now);{el}("loading").hidden=!0;requestAnimationFrame(window.chaseReady)}})')
    assert js.count('console.error(e)})')>=2
    js=once(js,f'{el}("loading").textContent=',f'window.chaseFail(e),{el}("loading").textContent=')
    js=once(js,'document.getElementById("loading").textContent=e.message','window.chaseFail(e),document.getElementById("loading").textContent=e.message')
    return js
# Stage identifiers are metadata for future per-stage music. Play in list order for now.
tracks=[(1,'办公室','office',.24),(8,'游戏厅','arcade',.204)]
manifest={'shared':[],'music':[]}
for stage,title,key,level in tracks:
    song,=(ROOT.parent/'online'/'assets').glob(f'{key}-*.mp3')
    data=song.read_bytes()
    file=f'{key}-{sha(data)[:16]}.mp3'
    used.add(file)
    (ASSETS/file).write_bytes(data)
    manifest['music'].append(dict(stage=stage,url='assets/'+file,level=level))
common=None
for key,doc in [('touch',phone),('desktop',desktop)]:
    head,script=doc.split('<script>')
    sourceData,js=script.split('};(()=>{',1)
    if common is None:
        common=sourceData
        models,maps=(sourceData+'}').removeprefix('window.models=').split(';window.officeMaps=')
        for group,assets in [('models',json.loads(models)),('officeMaps',json.loads(maps))]:
            for name,encoded in assets.items():
                mime='model/gltf-binary'
                if ',' in encoded:
                    mime,encoded=encoded.split(',',1)
                    mime=mime[5:].split(';')[0]
                manifest['shared'].append(dict(emit(name,base64.b64decode(encoded,validate=True)),group=group,mime=mime))
    assert common==sourceData
    code=prepare('(()=>{'+js.split('</script>')[0],key=='touch')
    if key=='touch':code=compact_touch_city(code)
    code=with_calls(code,key=='touch',once)
    code=stabilize(code,once,key=='touch')
    code=support_tables(code,once,key=='touch')
    code=align_entries(code,once,key=='touch')
    skin,markup=head.split('<style>')[1].split('</style>')
    if key=='touch':
        from tablet import adapt
        code,skin,markup=adapt(code,skin,markup,once)
    if not audition:code=connect(code,key=='touch',once)
    from fairness import apply
    code=apply(code,key=='touch',once)
    from rivalry import install, guide
    markup=guide(markup,key=="touch",once)
    code=install(code,key=="touch",once)
    from finish import enhance
    code=enhance(code,key=="touch",once)
    markup=markup.replace("损友大作战　/　V13","损友大作战　/　V13.1")
    payload=json.dumps([skin,markup,code],ensure_ascii=False,separators=(',',':')).encode()
    manifest[key]=emit(key,payload)
    print(key,sum(i['bytes'] for i in manifest['shared'])+manifest[key]['bytes'],manifest[key]['bytes'])
cover=(ROOT/'出场.jpg').read_bytes()
photo='cast-'+sha(cover)[:12]+'.jpg'
(ASSETS/photo).write_bytes(cover);used.add(photo)
index=(ROOT/'入口.html').read_text().replace('CAST_URL','assets/'+photo)
index=once(index,'/*LOADER*/',(ROOT/'loader.js').read_text())
index=once(index,'/*WORDS*/',(ROOT/'words.js').read_text())
index=once(index,'/*STRINGS*/',resources() if not audition else 'null')
index=once(index,'/*LANG_STYLE*/',(ROOT/'words.css').read_text())
index=once(index,'/*MUSIC*/',(ROOT/'music.js').read_text())
index=once(index,'/*ASSETS*/',json.dumps(manifest,separators=(',',':')))
(SITE/'index.html').write_text(index)
(SITE/'.nojekyll').touch()
shutil.copyfile(ROOT.parent/'触屏版_v1/three-LICENSE.txt',SITE/'three-LICENSE.txt')
for f in ASSETS.iterdir():
    if re.fullmatch(r'[a-zA-Z_]+-[0-9a-f]{12,16}\.(jpg|bin|mp3)',f.name) and f.name not in used: f.unlink()
print('site',sum(f.stat().st_size for f in SITE.rglob('*') if f.is_file()))
if '--site-only' in sys.argv:
    sys.exit(0)
if audition:
    print('本地试听专用，不写入发布包')
    sys.exit(0)
# The release archive is allow-listed. It must never include project sources or validation artefacts.
import zipfile
files=['index.html','.nojekyll','three-LICENSE.txt']+['assets/'+k for k in sorted(used)]
with zipfile.ZipFile(ROOT/'来抓我呀-在线试玩.zip','w') as archive:
    for name in files:
        data=(SITE/name).read_bytes()
        assert len(data)<25*1024*1024
        archive.writestr(zipfile.ZipInfo(name),data)
with zipfile.ZipFile(ROOT/'来抓我呀-在线试玩.zip') as archive:
    assert archive.testzip() is None
    assert all(archive.read(k)==(SITE/k).read_bytes() for k in files)
print('verified',len(files),'files')
