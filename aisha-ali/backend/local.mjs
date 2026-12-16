import {createServer} from 'node:http'
import {execFile} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import worker,{sofas} from './worker.mjs'
const paths=sofas.map(p=>'site/'+p.cover)
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.jpeg':'image/jpeg'}
let busy=false
async function localSearch(bytes){
 if(busy)throw Error()
 busy=true
 try{
 const result=await new Promise((resolve,reject)=>{
 const proc=execFile('./.local/match',paths,{timeout:20000},(e,out)=>e?reject(e):resolve(out))
 proc.stdin.on('error',()=>{});proc.stdin.end(bytes)
 })
 const sorted=Object.entries(JSON.parse(result)).sort((a,b)=>a[1]-b[1])
 return sorted.filter(([,d])=>d<.90&&d-sorted[0][1]<.06).slice(0,5).map(([id])=>id)
 } finally{busy=false}
}
const ASSETS={async fetch(req){
 let path=new URL(req.url).pathname
 if(path==='/')path='/index.html'
 if(!/^\/((catalog_img|refs)\/\d+\.(jpe?g|png)|room[01]\.jpg|interiors\.jpg|[a-z]+\.(html|css|js))$/.test(path))return new Response('',{status:404})
 try{return new Response(await readFile('site'+path),{headers:{'Content-Type':types[extname(path)]}})}catch{return new Response('',{status:404})}
}}
createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://'+req.headers.host)
 const request=new Request(url,{method:req.method,headers:req.headers,body:req.method==='POST'?req:undefined,duplex:'half'})
 const out=await worker.fetch(request,{ASSETS,localSearch})
 res.writeHead(out.status,Object.fromEntries(out.headers));res.end(Buffer.from(await out.arrayBuffer()))
 }catch{res.writeHead(400);res.end()}
}).listen(4180,'0.0.0.0')
