import {readFileSync, writeFileSync} from 'node:fs'
import {products} from './site/products.js'
const read=name=>readFileSync('site/'+name,'utf8')
const data=products.map(p=>({...p,cover:'data:image/jpeg;base64,'+readFileSync('site/refs/'+p.id+'.jpg').toString('base64')}))
const code=read('categories.js').replaceAll('export const ','const ')+'\nconst products='+JSON.stringify(data)+';\n'+read('app.js').replace("if(location.protocol!=='file:')initStudio(products,currentItem)",'').replace(/^import .*$/gm,'')
writeFileSync('Aisha-Ali.html',read('index.html')
 .replace(/(room[01]|interiors)\.jpg/g, file=>"data:image/jpeg;base64,"+readFileSync("site/"+file).toString("base64"))
 .replace('<link rel="stylesheet" href="style.css?v=27">',()=>'<style>'+read("style.css").replace("interiors.jpg","data:image/jpeg;base64,"+readFileSync("site/interiors.jpg").toString("base64"))+'</style>')
 .replace('<script type="module" src="app.js?v=27"></script>',()=>'<script type="module">'+code.replaceAll('</script','<\\/script')+'</script>'))
