import {test} from 'node:test'
import assert from 'node:assert/strict'
import app,{rank,sofas} from '../backend/worker.mjs'
import {readFile} from 'node:fs/promises'
const answers={sofa:{noul:1}}
sofas.forEach((p,i)=>answers['s'+p.id]={noul:.9+i*.01})
test('limit, order, rejection and invalid response',()=>{
 assert.deepEqual(rank(answers),sofas.slice(-5).reverse().map(p=>p.id))
 assert.deepEqual(rank({...answers,sofa:{noul:.1}}),[])
 assert.throws(()=>rank({sofa:{noul:1}}))
})
test('JPEG validation, origin, known model, service disabled',async()=>{
 const origin='https://example.test'
 const body=await readFile('site/'+sofas[0].cover)
 const send=(path,env={},o=origin,data=body)=>app.fetch(new Request(origin+'/api/'+path,{method:'POST',headers:{origin:o,'content-type':'image/jpeg','content-length':String(data.length)},body:data}),env)
 assert.equal((await send('room')).status,503)
 assert.equal((await send('search',{},'https://other.test')).status,403)
 assert.equal((await send('room?id=0',{AI:{},EDIT_ENABLED:'yes'})).status,400)
 assert.equal((await send('search',{AI:{},SEARCH_ENABLED:'yes'},origin,Buffer.from('bad image'))).status,400)
})
import {products} from '../site/products.js'
import {categories,categoryOf} from '../site/categories.js'
test('all catalog entries have matching assets and an editing instruction',async()=>{
 assert.equal(products.length,new Set(products.map(p=>p.id)).size)
 assert.equal(products.length,584)
 assert.equal(new Set(products.map(categoryOf)).size,categories.length)
 for(const p of products){
  assert.ok(categories[categoryOf(p)-1][2])
  assert.ok((await readFile('site/'+p.cover)).length>0)
  const ref=await readFile('site/refs/'+p.id+'.jpg')
  assert.equal(ref.readUInt16BE(0),0xffd8)
 }
})
test('each type sends its own reference and prompt',async()=>{
 const origin='https://example.test'
 const body=await readFile('Reels/02-Room.jpg')
 for(const [i,cat] of categories.entries()){
  const p=products.find(row=>categoryOf(row)===i+1)
  const req=new Request(origin+'/api/room?id='+p.id,{method:'POST',headers:{origin,'content-type':'image/jpeg','content-length':String(body.length)},body})
  let checked=false
  const result=await app.fetch(req,{EDIT_ENABLED:'yes',ASSETS:{async fetch(request){
   assert.equal(new URL(request.url).pathname,'/refs/'+p.id+'.jpg')
   return new Response(await readFile('site/refs/'+p.id+'.jpg'),{headers:{'content-type':'image/jpeg'}})
  }},AI:{async run(name,{multipart}){
   const data=await new Response(multipart.body,{headers:{'content-type':multipart.contentType}}).formData()
   assert.ok(data.get('prompt').includes(cat[2]))
   assert.ok(body.equals(Buffer.from(await data.get('input_image_0').arrayBuffer())))
   assert.ok((await readFile('site/refs/'+p.id+'.jpg')).equals(Buffer.from(await data.get('input_image_1').arrayBuffer())))
   checked=true
   return {}
  }}})
  assert.equal(result.status,502)
  assert.ok(checked,p.id)
 }
})
