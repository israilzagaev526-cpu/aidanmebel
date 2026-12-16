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
