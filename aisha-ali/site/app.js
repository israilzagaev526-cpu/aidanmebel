import {products} from "./products.js"
import {initStudio} from "./studio.js"
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s)
const light=new URLSearchParams(location.search).get('view')==='light'
const key='aa-theme-'+(light?'gallery':'salon')
const read=k=>{try{return localStorage.getItem(k)}catch{}}
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
document.body.classList.toggle('light',light)
$('.views a:'+ (light?'last':'first')+'-child').setAttribute('aria-current','page')
if(light){$("nav a").href="#quick";$("nav a").textContent="Кресла и комплекты"}
const themes={cocoa:'Шоколадная',olive:'Оливковая',milk:'Бело-бежевая'}
for(const box of $$('.palette'))box.innerHTML=Object.entries(themes).map(([id,t])=>`<button data-t="${id}" title="${t}" aria-label="${t}"></button>`).join('')
function theme(t){
 document.body.dataset.theme=t
 $$('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t))
}
const stored=read(key)
theme(Object.hasOwn(themes,stored)?stored:(light?'milk':'cocoa'))
const cats=['Все','Диваны','Кресла','Комплекты']
const get=id=>products.find(p=>p.id==id)
for(const p of products){
 p.type=p.name.startsWith('Диван')?1:p.name.startsWith('Кресло')?2:3
 p.series=p.name.split('"')[1]
 p.label=['','Диван','Кресло','Комплект'][p.type]+' «'+p.series+'»'
}
const photo=p=>`<img src="${p.cover}" alt="${p.label}">`
const tile=(id,i)=>`<a href="#catalog" data-filter="${i}">${photo(get(id))}<span>${cats[i]} <i>↗</i></span></a>`
$('.tiles').innerHTML=[141136,139970,139985].map((v,i)=>tile(v,i+1)).join('')
$('#quick').innerHTML=tile(139970,2)+tile(139985,3)
$('#solo').innerHTML=photo(get(139981))
const sofa=get(139981)
$('.model').href=$('#solo').href=sofa.url
$('.model').textContent=sofa.label+' ↗'
$('.offer small').textContent='Три места · '+sofa.price
if(light)$('#rooms').innerHTML=products.filter(p=>p.type===3).map(p=>
 `<a href="${p.url}">${photo(p)}<span>${p.series} ↗<small>${p.price}</small></span></a>`).join('')
let slide=0
function show(n){
 slide=(n+3)%3
 const p=get([139986,139970,139985][slide])
 $('#scene').innerHTML=photo(p)
 $('#pos').textContent='0'+(slide+1)
 $('#caption').href=p.url
 $('#caption').textContent='Коллекция «'+p.series+'»  ↗'
}
show(0)
$$('.slide button').forEach((b,i)=>b.onclick=()=>show(slide+(i?1:-1)))
const heart='<svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" fill="none"><path d="M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12Z"/></svg>'
let fav=new Set(JSON.parse(read('aa-saved')||'[]')),filter=0
$('#saved').innerHTML=heart
const card=p=>`<article><a href="${p.url}"><div>${photo(p)}</div>${p.label}<small>${p.price}</small></a><button aria-label="В избранное — ${p.label}" data-fav="${p.id}" aria-pressed="${fav.has(p.id)}">${heart}</button></article>`
const series=$('#series')
series.innerHTML=['Мария','София','Прадо','Мадрид','Лаура'].map(s=>'<option>'+s+'</option>').join('')
function render(){
 $('#filters').innerHTML=[...cats,'Избранное'].map((c,i)=>`<button data-filter="${i}" aria-pressed="${filter===i}">${c}</button>`).join('')
 $('#saved').classList.toggle('has',fav.size>0)
 const sort=+$('#catalog select').value
 const list=products.filter(p=>filter===4?fav.has(p.id):!filter||p.type===filter)
 $('#grid').innerHTML=list.sort((a,b)=>sort*(a.price_num-b.price_num)).map(card).join('')||'<p>Здесь появятся модели, которые вы отметите сердечком.</p>'
 const group=products.filter(p=>p.series===series.value)
 $('#featured').innerHTML=[group[1],group[2],group[0]].map(card).join('')
}
render()
series.onchange=$('#catalog select').onchange=render
$('#all').dataset.filter=0
$('#saved').onclick=()=>{filter=4;render();location.hash='catalog';$('#catalog').scrollIntoView()}
$('#menu').onclick=()=>$('nav').classList.toggle('open')
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a')
 if(!e.target.closest('#menu'))$('nav').classList.remove('open')
 if(!b)return
 const {t,filter:f,fav:id}=b.dataset
 if(t){theme(t);save(key,t)}
 if(f!==undefined){filter=+f;render()}
 if(id){fav.has(id)?fav.delete(id):fav.add(id);save('aa-saved',JSON.stringify([...fav]));render()}
 if(b.hash?.startsWith('#p-')){
  e.preventDefault();history.pushState({product:true},'',b.hash);route()
 }
})
const modal=$('dialog')
function closeProduct(){
 if(history.state?.product)history.back()
 else {history.replaceState(null,'',location.pathname+location.search);modal.close()}
}
$('#close').onclick=closeProduct
modal.oncancel=e=>{e.preventDefault();closeProduct()}
modal.onclick=e=>{if(e.target===modal)closeProduct()}
function route(){
 const p=products.find(p=>p.url===location.hash)
 if(!p)return modal.close()
 const related=products.filter(q=>q.series===p.series&&q.id!==p.id&&(p.type===3||q.type===3))
 const msg='Здравствуйте! Подскажите, пожалуйста, есть ли в наличии '+p.label+' (арт. '+p.id+')?'
 $('#detail').innerHTML=`<div class="gallery"><div id="shot"></div><div id="thumbs"></div></div>
 <div class="spec"><small>Арт. ${p.id}</small><h2>${p.label}</h2><strong>${p.price}</strong>
 <p>${p.desc}</p><dl><dt>Цвет и отделка</dt><dd>${p.color}</dd>${p.type===1?'<dt>Количество мест</dt><dd>3</dd>':''}</dl>
 <a class="cta" target="_blank" rel="noopener noreferrer" href="https://wa.me/375259291919?text=${encodeURIComponent(msg)}">Уточнить наличие ↗</a><small>Откроется WhatsApp каталога Aidan</small></div>`
 for(const item of [p,...related]){
  const btn=document.createElement('button')
  btn.innerHTML=photo(item)
  btn.onclick=()=>{
   $('#shot').innerHTML=photo(item)+'<small>'+item.label+'</small>'
   $$('#thumbs button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
  }
  if(related.length)$('#thumbs').append(btn)
  if(item===p)btn.click()
 }
 modal.showModal();modal.scrollTop=0
}
window.onhashchange=route
route()
if(location.protocol!=='file:')initStudio(products)
