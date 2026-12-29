from ds_store import DSStore
from pathlib import Path
from sys import argv
with DSStore.open(str(Path(argv[1])/'.DS_Store'),'w+') as db:
    db['.']['vSrn']=('long',1)
    db['.']['bwsp']={'ShowStatusBar':False,'ShowSidebar':False,'ShowPathbar':False,'ShowToolbar':False,'ShowTabView':False,'WindowBounds':'{{200, 170}, {560, 280}}','ContainerShowSidebar':False}
    db['.']['icvp']={'viewOptionsVersion':1,'backgroundType':0,'gridOffsetX':0.,'gridOffsetY':0.,'gridSpacing':100.,'arrangeBy':'none','showIconPreview':True,'showItemInfo':False,'iconSize':112.,'textSize':14.,'labelOnBottom':True}
    db['.']['vstl']=('type',b'icnv')
    db['来抓我呀！.app']['Iloc']=(140,113)
    db['Applications']['Iloc']=(415,113)
