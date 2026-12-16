const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert')
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage()
page.setDefaultTimeout(3500)
const errors=[]
page.on('pageerror',e=>errors.push(e))
await page.goto(process.argv[2]||pathToFileURL(process.cwd()+'/Aisha-Ali.html').href)
for(const view of ['dark','light']){
 await page.click('.views a[href="?view='+view+'"]')
 await page.waitForSelector('.views [aria-current]')
 for(const width of [1440,320,390,768,960,1280,1920]){
 await page.setViewportSize({width,height:900})
 for(const t of ['olive','milk','cocoa']){
 await page.click('header [data-t='+t+']')
 assert.equal(await page.getAttribute('body','data-theme'),t)
 assert(await page.evaluate(()=>document.querySelector('.intro .cta').getBoundingClientRect().bottom < document.querySelector('#hero').offsetHeight*.61))
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
 if(overflow)errors.push({width,view,overflow})
 if([1440,390].includes(width))await page.screenshot({fullPage:width===1440,path:'/tmp/'+view+width+t+'.jpg'})
 }
 }
 await page.reload()
 await page.waitForSelector('body[data-theme=cocoa]')
 await page.click('.slide button:nth-child(2)')
 await page.click('#caption')
 await page.click('dialog [data-t=olive]')
 await page.click('#close')
 await page.waitForSelector('dialog',{state:'hidden'})
 await page.click(view==='light'?'#filters [data-filter="2"]':'.tiles a:nth-child(2)')
 assert.equal(await page.locator('#grid article').count(),5)
}
assert.deepEqual(errors,[])
console.log('OK')
}finally{await browser.close()}
})()
