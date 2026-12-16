import {categoryOf,categories,categoryOptions} from './categories.js?v=27'
import {products} from "./products.js?v=27"
import {initStudio} from "./studio.js?v=27"
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s)
const light=new URLSearchParams(location.search).get('view')==='light'
const key='aa-theme-'+(light?'gallery':'salon')
const read=k=>{try{return localStorage.getItem(k)}catch{}}
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
document.body.classList.toggle('light',light)
$('.views a:'+ (light?'last':'first')+'-child').setAttribute('aria-current','page')
if(light)$("nav a").textContent="Коллекции"
const themes={cocoa:'Шоколадная',olive:'Оливковая',milk:'Бело-бежевая'}
for(const box of $$('.palette'))box.innerHTML=Object.entries(themes).map(([id,t])=>`<button data-t="${id}" title="${t}" aria-label="${t}"></button>`).join('')
function theme(t){
 document.body.dataset.theme=t
 $$('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t))
}
const stored=read(key)
theme(Object.hasOwn(themes,stored)?stored:(light?'milk':'cocoa'))
const cats=['Все',...categories.map(c=>c[0])]
const get=id=>products.find(p=>p.id==id)
for(const p of products){
 p.type=categoryOf(p)
 p.series=p.name.split('"')[1]
 p.label=p.type<=3?['','Диван','Кресло','Комплект'][p.type]+' «'+p.series+'»':p.name.replace(/"([^"]+)"/g,'«$1»')
 if(!p.price)p.price='Цена не указана'
}
const photo=(p,preview=false)=>`<img loading="lazy" src="${preview&&location.protocol!=="file:"?"refs/"+p.id+".jpg":p.cover}" alt="${p.label}">`
const topics=['Диваны','Кресла','Комплекты','Диваны','Диваны','Кресла']
$('.tiles').innerHTML=topics.map((name,i)=>
 `<a href="#catalog" data-filter="${cats.indexOf(name)}" style="--x:${i%3*50}%;--y:${i<3?0:100}%"><span>${name} ↗</span></a>`).join('')
if(light)$('#rooms').innerHTML=products.filter(p=>p.type===3).map(p=>
 `<a href="${p.url}"><div>${photo(p)}</div><span>${p.series} <i>⟶</i></span></a>`).join('')
let slide=0
const slides=[null,get(139986),get(139970)]
function show(n){
 slide=(n+slides.length)%slides.length
 const p=slides[slide]
 $('#hero').classList.toggle('collection',!!p)
 $('.intro').hidden=!!p
 $('#scene img:nth-child(3)')?.remove()
 if(p)$('#scene').insertAdjacentHTML('beforeend',photo(p))
 $('#pos').textContent='0'+(slide+1)
 $('#caption').href=p?p.url:'#categories'
 $('#caption').textContent=p?'Коллекция «'+p.series+'»  ↗':light?'Коллекции  ↓':'Категории  ↓'
}
show(0)
$$('.slide button').forEach((b,i)=>b.onclick=()=>show(slide+(i?1:-1)))
const heart='<svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" fill="none"><path d="M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12Z"/></svg>'
let fav=new Set(JSON.parse(read('aa-saved')||'[]')),filter=0
$('#saved').innerHTML=heart
const card=p=>`<article><a href="${p.url}"><div>${photo(p,true)}</div>${p.label}<small>${p.price}</small></a><button aria-label="В избранное — ${p.label}" data-fav="${p.id}" aria-pressed="${fav.has(p.id)}">${heart}</button></article>`
const series=$('#series')
series.innerHTML=['Мария','София','Прадо','Мадрид','Лаура'].map(s=>'<option>'+s+'</option>').join('')
let take=16
function render(more=false){
 if(more!==true)take=16
 $('#filters').innerHTML=[0,1,2,3,4,-1].map(i=>`<button data-filter="${i}" aria-pressed="${filter===i}">${i===-1?"Избранное":cats[i]}</button>`).join('')+'<select aria-label="Категория каталога">'+categoryOptions(Math.max(filter,0))+'</select>'
 $('#saved').classList.toggle('has',fav.size>0)
 const sort=+$('#catalog select').value
 const list=products.filter(p=>filter===-1?fav.has(p.id):!filter||p.type===filter)
 $('#more').hidden=list.length<=take
 $('#more').textContent='Показать ещё · '+Math.max(0,list.length-take)
 $('#grid').innerHTML=list.sort((a,b)=>!sort?0:!a.price_num||!b.price_num?Number(!a.price_num)-Number(!b.price_num):sort*(a.price_num-b.price_num)).slice(0,take).map(card).join('')||'<p>Здесь появятся модели, которые вы отметите сердечком.</p>'
 const group=products.filter(p=>p.type<=3&&p.series===series.value)
 $('#featured').innerHTML=[group[1],group[2],group[0]].map(card).join('')
}
$('#filters').onchange=e=>{filter=Number(e.target.value);render()}
if(!$('#more'))$('#grid').insertAdjacentHTML('afterend','<button id="more" class="cta" hidden>Показать ещё</button>')
$('#more').onclick=()=>{take+=24;render(true)}
render()
series.onchange=$('#catalog select').onchange=render
$('nav a[href="#catalog"]').dataset.filter=0
$('#saved').onclick=()=>{filter=-1;render();location.hash='catalog';$('#catalog').scrollIntoView()}
$('#menu').onclick=()=>$('nav').classList.toggle('open')
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a')
 if(!e.target.closest('#menu'))$('nav').classList.remove('open')
 if(!b)return
 const {t,filter:f,fav:id}=b.dataset
 if(t){theme(t);save(key,t)}
 if(f!==undefined){filter=+f;render()}
 if(id){fav.has(id)?fav.delete(id):fav.add(id);save('aa-saved',JSON.stringify([...fav]));render(true)}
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
 const related=products.filter(q=>q.type<=3&&p.type<=3&&q.series===p.series&&q.id!==p.id&&(p.type===3||q.type===3))
 const msg='Здравствуйте! Подскажите, пожалуйста, есть ли в наличии '+p.label+' (арт. '+p.id+')?'
 $('#detail').innerHTML=`<div class="gallery"><div id="shot"></div><div id="thumbs"></div></div>
 <div class="spec"><small>Арт. ${p.id}</small><h2>${p.label}</h2><strong>${p.price}</strong>
 <p>${p.desc}</p><dl><dt>Цвет и отделка</dt><dd>${p.color}</dd>${p.type===1?'<dt>Количество мест</dt><dd>3</dd>':''}</dl>
 <a class="cta" target="_blank" rel="noopener noreferrer" href="https://wa.me/375259291919?text=${encodeURIComponent(msg)}">Уточнить наличие ↗</a><small>Откроется WhatsApp каталога Aidan</small></div>`

 {
  const action=document.createElement('a')
  const url=new URL(toolBar.querySelector('[data-tool=room]').href)
  url.searchParams.set('id',p.id)
  action.href=url.href
  action.dataset.product=p.id
  action.className='try'
  action.textContent='Примерить в комнате'
  $('.spec strong').after(action)
 }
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
const toolBar=document.createElement('div')
toolBar.className='studio-tools'
toolBar.innerHTML=`<a data-tool="search"><svg viewBox="0 0 24 24"><path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg>Найти по фото</a>
<a data-tool="room"><svg viewBox="0 0 24 24"><path d="M4 11V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4M5 19v2m14-2v2M6 15v-2a2.5 2.5 0 0 0-5 0v3a3 3 0 0 0 3 3h16a3 3 0 0 0 3-3v-3a2.5 2.5 0 0 0-5 0v2Z"/></svg>Примерить в комнате</a>`
const currentItem=()=>slides[slide]||null
function updateLinks(){
 for(const a of toolBar.children){
  const url=new URL('https://aisha-ali-catalog.grozny.workers.dev/')
  url.searchParams.set('view',light?'light':'dark')
  url.searchParams.set('tool',a.dataset.tool)
  if(a.dataset.tool==='room'&&currentItem())url.searchParams.set('id',currentItem().id)
  a.href=url.href
 }
}
updateLinks()
new MutationObserver(updateLinks).observe($('#caption'),{attributes:true,attributeFilter:['href']})
function placeTools(){
 if(matchMedia('(min-width:951px)').matches)$('nav').append(toolBar)
 else $('#hero').after(toolBar)
}
placeTools()
route()
matchMedia('(min-width:951px)').addEventListener('change',placeTools)
if(location.protocol!=='file:')initStudio(products,currentItem)
