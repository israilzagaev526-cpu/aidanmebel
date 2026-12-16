import {categoryOptions} from './categories.js?v=27'
async function jpeg(file,limit){
 const url=URL.createObjectURL(file)
 try{
  const img=new Image()
  img.src=url
  await img.decode()
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,limit/Math.max(img.width,img.height))
  canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(img,0,0,canvas.width,canvas.height)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.89))
  if(!blob||blob.size>2400000)throw Error()
  return blob
 } finally{URL.revokeObjectURL(url)}
}
export async function initStudio(products,currentItem){
 const api=await fetch('/api/status',{cache:'no-store'}).then(r=>r.json()).catch(()=>null)
 if(!api?.search&&!api?.edit)return
 const panel=document.createElement('dialog')
 panel.className='studio'
 document.body.append(panel)
 const find=s=>panel.querySelector(s)
 const sofas=products.filter(p=>p.type===1)
 let active,blob,src,controller,version=0
 function clear(){
  version++;controller?.abort()
  if(src)URL.revokeObjectURL(src)
  src=blob=active=null
  panel.replaceChildren()
 }
 panel.onclose=()=>{if(!panel.open)clear()}
 function open(item){
  clear()
  active=item
  const notice=item?'Выберите фото комнаты с хорошим освещением. Перед примеркой уберите из кадра людей и личные данные. Фото обработает Cloudflare FLUX.2.':api.search==='vision'?'Локальный поиск на Mac · Apple Vision. Выберите фото, где хорошо виден один диван.':'Поиск через Cloudflare Workers AI. Выберите фото, где хорошо виден один диван.'
  panel.innerHTML=`<div class="bar"><h2>${item?'Примерить в комнате':'Найти по фото'}</h2><button aria-label="Закрыть">×</button></div>
  <div class="work"><p>${notice}</p>
  ${item?'<div class="chosen"><img alt=""><div><strong></strong><button class="change">Заменить мебель</button></div></div>':''}
  <label class="upload">${item?'Выбрать фото комнаты':'Выбрать фото дивана'}<input type="file" accept="image/*"></label>
  <div class="compare"><figure hidden><img alt="Выбранная фотография"><figcaption>${item?'До':'Ваше фото'}</figcaption></figure>
  <figure hidden><img alt="Визуализация"><figcaption>После</figcaption></figure></div>
  <button class="cta" hidden>${item?'Примерить':'Найти похожие'}</button>
  <p role="status"></p><div class="matches"></div>
  ${item?'<small>Визуализация, а не проверка размеров. Форма и оттенок могут отличаться.</small>':''}</div>`
  const file=find('input'),run=find('.cta'),status=find('[role=status]'),results=find('.matches')
  const before=find('figure'),after=find('figure:last-child')
  find('.bar button').onclick=()=>panel.close()
  for(const fig of [before,after]){
   const zoom=()=>{
    const full=document.createElement("dialog");full.className="zoom";full.innerHTML='<button aria-label="Закрыть">×</button>';full.append(fig.firstChild.cloneNode());document.body.append(full);full.onclick=()=>full.close();full.onclose=()=>full.remove();full.showModal()
   }
   fig.tabIndex=0;fig.setAttribute("role","button");fig.onclick=zoom;fig.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();zoom()}}
  }
  function reset(){
   controller?.abort();version++;after.hidden=true;after.firstChild.removeAttribute('src')
   results.replaceChildren();status.textContent='';run.disabled=false;run.hidden=!blob
  }
  if(item){
   const change=p=>{
    if(blob)reset()
    active=p
    find('.chosen img').src=active.cover
    find('.chosen strong').textContent=active.label+' · № '+active.id
    panel.scrollTop=0
   }
   change(item)
   find('.change').onclick=()=>chooseRoom(active,change)
  }
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return
   file.value='';blob=null;reset();before.hidden=true
   if(src)URL.revokeObjectURL(src)
   const token=version
   try{
    if(f.size>25000000)throw Error()
    const image=await jpeg(f,item?496:960)
    if(version!==token)return
    blob=image;src=URL.createObjectURL(blob)
    before.firstChild.src=src;await before.firstChild.decode()
    if(token!==version)return
    before.hidden=false;run.hidden=false;run.scrollIntoView({block:'nearest'})
   }catch{if(version===token)status.textContent='Не удалось прочитать фото. Выберите JPEG или PNG до 25 МБ.'}
  }
  run.onclick=async()=>{
   reset();controller=new AbortController()
   const token=version
   run.disabled=true;status.textContent=item?'Создаём визуализацию…':'Сравниваем с каталогом…'
   try{
    const res=await fetch(item?'/api/room?id='+active.id+'&ratio='+before.firstChild.naturalWidth/before.firstChild.naturalHeight:'/api/search',{method:'POST',body:blob,signal:controller.signal})
    if(!res.ok)throw Error(String(res.status))
    const data=await res.json()
    if(token!==version)return
    if(item){
     if(data.id!==active.id||!data.after)throw Error()
     after.firstChild.src=data.after;await after.firstChild.decode()
     if(token!==version)return
     after.hidden=false;panel.scrollTop=0;status.textContent=active.label
    }else{
     const list=data.ids.map(id=>sofas.find(p=>p.id===id)).filter(Boolean)
     status.textContent=list.length?'Похожие диваны':'Подходящих диванов не нашли. Попробуйте другой ракурс.'
     for(const p of list){
      const a=document.createElement('a');a.href=p.url
      a.innerHTML='<img alt="" src="'+p.cover+'"><span>'+p.label+'<small>'+p.price+'</small></span> ↗'
      a.onclick=()=>panel.close()
      results.append(a)
     }
    }
    run.hidden=true
    if(!item)status.scrollIntoView({block:'nearest'})
   }catch(e){if(token===version)status.textContent=e.message==='429'?'Слишком много запросов. Подождите минуту.':'Сервис временно недоступен. Попробуйте ещё раз.'}
   finally{if(token===version)run.disabled=false}
  }
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  find('input').focus({preventScroll:true})
 }
 if(api.search){
  const btn=document.createElement('button')
  btn.className='photoSearch';btn.textContent='Найти по фото';btn.onclick=()=>open(null)
  document.querySelector('#filters').after(btn)
 }

 function chooseRoom(item,replace,initial=0){
  if(item&&!replace)return open(item)
  const picker=document.createElement('dialog')
  picker.className='studio picker'
  picker.innerHTML=`<div class="bar"><h2>Выберите мебель</h2><button aria-label="Закрыть">×</button></div>
  <div class="work">
   <div class="picktabs"><button value="4">Кровати</button><button value="5">Спальные гарнитуры</button><button value="1">Диваны</button></div>
   <div class="pickfilter"><select aria-label="Категория мебели">${categoryOptions(item?.type||initial)}</select>
   <input type="search" placeholder="Название или артикул" aria-label="Название или артикул"></div>
   <p role="status"></p><div class="lineup"></div><button class="next" hidden>Показать ещё</button>
  </div>`
  document.body.append(picker)
  const pick=s=>picker.querySelector(s)
  const group=pick('select'),query=pick('input'),grid=pick('.lineup'),next=pick('.next')
  let limit=12
  const clean=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[«»"]/g,'').trim()
  function renderPicker(more=false){
   if(more!==true)limit=12
   const terms=clean(query.value).split(/\s+/)
   const matches=products.filter(p=>(!+group.value||p.type===+group.value)&&terms.every(t=>clean(p.label+' '+p.id+' '+p.color).includes(t)))
   picker.querySelectorAll('.picktabs button').forEach(b=>b.setAttribute('aria-pressed',b.value===group.value))
   pick('[role=status]').textContent=matches.length?'Найдено моделей: '+matches.length:'Модели не найдены. Измените запрос или категорию.'
   if(more!==true){grid.replaceChildren();picker.scrollTop=0}
   for(const p of matches.slice(grid.childElementCount,limit)){
    const b=document.createElement('button')
    b.dataset.id=p.id
    b.title=p.label
    b.innerHTML='<img loading="lazy" alt="" src="refs/'+p.id+'.jpg"><span>'+p.label+'</span><small>'+p.price+' · № '+p.id+'</small>'
    b.onclick=()=>{picker.close();if(replace)replace(p);else open(p)}
    grid.append(b)
   }
   next.hidden=matches.length<=limit
  }
  next.onclick=()=>{limit+=12;renderPicker(true)}
  query.oninput=renderPicker
  group.onchange=()=>{query.value='';renderPicker()}
  picker.querySelectorAll('.picktabs button').forEach(b=>b.onclick=()=>{group.value=b.value;group.onchange()})
  pick('.bar button').onclick=()=>picker.close()
  picker.onclose=()=>picker.remove()
  renderPicker()
  picker.showModal()
 }
 if(api.edit)document.querySelector('#detail').addEventListener('click',e=>{
  const a=e.target.closest('[data-product]')
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  chooseRoom(products.find(p=>p.id===a.dataset.product))
 })
 const params=new URLSearchParams(location.search)
 for(const link of document.querySelectorAll('[data-tool]')){
  const room=link.dataset.tool==='room'
  if(room?!api.edit:!api.search)continue
  link.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   room?chooseRoom(currentItem()):open(null)
  }
  if(params.get('tool')===link.dataset.tool){
   room?chooseRoom(products.find(p=>p.id===params.get('id')),null,Number(params.get('category'))):open(null)
   params.delete('category');params.delete('tool');params.delete('id')
   history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:'')+location.hash)
  }
 }
}
