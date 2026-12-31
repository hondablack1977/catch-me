const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{
 const p=await b.newPage({viewport:{width:1600,height:900}}),errors=[]
 function fail(e){console.error(String(e).slice(0,1200));errors.push(1)}
 p.on('pageerror',fail);p.on('console',m=>{if(m.type()==='error')fail(m.text())});p.on('request',r=>{if(/^http/.test(r.url()))fail(r.url())})
 await p.goto(pathToFileURL(path.resolve('来抓我呀·八关精简版V12.2.html')).href)
 await p.waitForSelector('#loading',{state:'hidden',timeout:60000})
 console.log('default',await p.inputValue('#start'),await p.innerText('#go'))
 for(let n=1;n<=8&&!process.env.SPOT;n++){await p.selectOption('#start',String(n));await p.waitForTimeout(560);await p.screenshot({path:'实画/选角'+n+'.jpg',quality:91})}
 for(const [mode,n] of (process.env.SPOT?[7]:[1,2,3,4,5,6,7,8]).flatMap(x=>[["solo",x],["dual",x]])){
 await p.click('#'+mode);await p.selectOption('#start',String(n));await p.click('#go')
 await p.waitForTimeout(1940);await p.keyboard.down('w');await p.keyboard.down('ArrowUp');await p.waitForTimeout(980);await p.keyboard.up('w');await p.keyboard.up('ArrowUp')
 await p.screenshot({path:'实画/'+mode+n+'.jpg',quality:93})
 await p.keyboard.press('p');await p.waitForSelector('body.paused',{state:'attached'});console.log(n,mode,await p.innerText('#go'));await p.click('#go');await p.waitForSelector('body.play',{state:'attached'})
 await p.keyboard.press('p');await p.click('#back');await p.waitForSelector('#solo')
 }
 assert.equal(errors.length,0);console.log('offline, controls, pause, continue, exit, restart OK')
  }finally{
  // Browser assertions above have already run. Bound Playwright shutdown
  // if Chrome exits before sending its final close event.
  await Promise.race([b.close(),new Promise(resolve=>setTimeout(resolve,5000))])
 }
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)})
