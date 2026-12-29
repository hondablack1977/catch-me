const {app,BrowserWindow,Menu,session,dialog,screen}=require('electron')
const path=require('node:path')
const title='来抓我呀！'
let win
app.setName(title)
if(!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.show();win.focus()}})
  app.on('window-all-closed',()=>app.quit())
  app.whenReady().then(async()=>{
    const {width,height}=screen.getPrimaryDisplay().workAreaSize
    session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_,done)=>done({cancel:true}))
    session.defaultSession.setPermissionRequestHandler((wc,name,done)=>done(name==='fullscreen'))
    win=new BrowserWindow({width:Math.min(width,1440),height:Math.min(height,900),
      minWidth:800,minHeight:520,show:false,title,backgroundColor:'#fff0d9',
      webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true}})
    win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
    win.webContents.on('will-navigate',evt=>evt.preventDefault())
    win.webContents.on('page-title-updated',evt=>evt.preventDefault())
    win.on('closed',()=>{win=null})
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      {label:title,submenu:[{role:'about',label:'关于'+title},{type:'separator'},
        {role:'hide',label:'隐藏'+title},{role:'hideOthers',label:'隐藏其他应用'},{role:'unhide',label:'全部显示'},
        {type:'separator'},{role:'quit',label:'退出'+title}]},
      {label:'窗口',submenu:[{role:'minimize',label:'最小化'},{role:'togglefullscreen',label:'切换全屏'},
        {type:'separator'},{role:'close',label:'关闭窗口'}]}
    ]))
    win.once('ready-to-show',()=>win?.show())
    await win.loadFile(path.join(__dirname,'game.html'))
  }).catch(e=>{dialog.showErrorBox('无法打开游戏',e.message);app.quit()})
}
