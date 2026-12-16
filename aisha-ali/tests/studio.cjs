require('node:fs').mkdirSync('previews',{recursive:true})
const {chromium,devices}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]
if(!base)throw Error('Pass a deployed site URL. Uses Workers AI.')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
 for(const view of ['light','dark']){
 const mobile=view==='dark'
 const p=await b.newPage(mobile?{...devices['iPhone 13'],deviceScaleFactor:1}:{viewport:{width:1440,height:900}})
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 await p.goto(base+'?view='+view)
 await p.waitForSelector('.photoSearch')
 await p.waitForSelector('#scene img:visible')
 assert(await p.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)))
 await p.screenshot({path:'previews/'+view+'-final.jpg',quality:92})
 const close=()=>p.click('.studio .bar button')
 async function submit(file){
 if(file)await p.setInputFiles('.studio input',file)
 const response=p.waitForResponse(r=>r.url().includes('/api/')&&r.request().method()==='POST',{timeout:90000})
 await p.click('.studio .cta')
 const r=await response
 console.log(view,r.url(),r.status())
 assert.equal(r.status(),200)
 await p.waitForSelector('.studio .cta',{state:'hidden',timeout:20000})
 }
 await p.click('[data-tool=room]')
 assert.equal(await p.locator('.lineup button').count(),12)
 await p.screenshot({path:'previews/'+view+'-picker.jpg'})
 await p.locator('.lineup button').filter({hasText:'Диван «София»'}).click()
 assert.equal((await p.innerText('.chosen strong')).split('№ ')[1],'139987')
 await close()
 await p.click('[data-tool=search]')
 if(mobile){
 await submit('Reels/02-Room.jpg')
 assert.match(await p.innerText('[role=status]'),/не нашли/)
 await close()
 await p.click('.slide button:first-child')
 await p.click('[data-tool=room]')
 assert.equal((await p.innerText('.chosen strong')).split('№ ')[1],'139970')
 await close()
 await p.click('#caption')
 await p.click('.try')
 assert.equal((await p.innerText('.chosen strong')).split('№ ')[1],'139970')
 }else{
 await submit('Reels/01-Maria.jpg')
 assert.equal(await p.getAttribute('.matches a:first-child','href'),'#p-139981')
 await p.screenshot({path:'previews/search.jpg'})
 await p.click('.matches a:first-child')
 await p.click('.try')
 assert.equal((await p.innerText('.chosen strong')).split('№ ')[1],'139981')
 }
 await submit('Reels/02-Room.jpg')
 await p.waitForSelector('.compare figure:last-child:visible')
 await p.screenshot({path:'previews/'+view+'-room.jpg',quality:95})
 await p.click('.compare figure:last-child')
 await p.waitForSelector('.zoom[open]')
 await p.click('.zoom button')
 if(!mobile){
 await p.click('.change');await p.click('.lineup [data-id="139987"]')
 assert(await p.isHidden('.compare figure:last-child'))
 await submit()
 await p.waitForSelector('.compare figure:last-child:visible')
 await p.screenshot({path:'previews/replace.jpg',quality:95})
 }
 await close();await p.click('#close')
 await p.close()
 console.log(view,'OK')
 }
}finally{await b.close()}
})()
