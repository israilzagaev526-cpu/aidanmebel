import {readFileSync, writeFileSync} from 'node:fs'
import {products} from './site/products.js'
const read=name=>readFileSync('site/'+name,'utf8')
const data=products.map(p=>({...p,cover:'data:image/jpeg;base64,'+readFileSync('site/'+p.cover).toString('base64')}))
const code='const products='+JSON.stringify(data)+';\n'+read('app.js').replace("if(location.protocol!=='file:')initStudio(products,currentSofa)",'').replace(/^import .*$/gm,'')
writeFileSync('Aisha-Ali.html',read('index.html')
 .replace(/(room[01]|interiors)\.jpg/g, file=>"data:image/jpeg;base64,"+readFileSync("site/"+file).toString("base64"))
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read("style.css").replace("interiors.jpg","data:image/jpeg;base64,"+readFileSync("site/interiors.jpg").toString("base64"))+'</style>')
 .replace('<script type="module" src="app.js"></script>',()=>'<script type="module">'+code.replaceAll('</script','<\\/script')+'</script>'))
