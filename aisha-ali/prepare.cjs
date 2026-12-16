const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp')
const source=process.argv[2]||'..'
const data=JSON.parse(fs.readFileSync(path.join(source,'index.html'),'utf8').match(/var DATA = (.*?);?\r?\n/)[1])
if(data.length!==584||new Set(data.map(p=>p.id)).size!==584)throw Error('Unexpected source revision')
fs.mkdirSync('site/refs',{recursive:true})
fs.mkdirSync('site/catalog_img',{recursive:true})
async function prepare(p){
 if(!/^\d+$/.test(p.id)||!new RegExp('^catalog_img/'+p.id+'[.](jpg|jpeg|png)$').test(p.cover))throw Error(p.id)
 const file=path.join(source,p.cover)
 fs.copyFileSync(file,'site/'+p.cover)
 await sharp(file).rotate().resize(496,496,{fit:'inside',withoutEnlargement:true}).flatten({background:'#fff'}).jpeg({quality:88}).toFile('site/refs/'+p.id+'.jpg')
}
;(async()=>{
 for(let i=0;i<data.length;i+=6)await Promise.all(data.slice(i,i+6).map(prepare))
 const products=data.sort((a,b)=>Number(b.cat==='Мягкая мебель')-Number(a.cat==='Мягкая мебель')).map(({id,name,cover,color,price,price_num,desc,cat})=>({id,name,cover,color,price,price_num,desc,cat,photos:[cover],url:'#p-'+id}))
 fs.writeFileSync('site/products.js','export const products = [\n'+products.map(p=>JSON.stringify(p)).join(',\n')+'\n]\n')
 console.log(products.length,'products ready')
})()
