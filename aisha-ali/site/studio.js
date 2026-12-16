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
export async function initStudio(products){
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
 panel.onclose=clear
 function open(item){
  clear()
  active=item
  const notice=item?'Фото комнаты и выбранного дивана будут отправлены в Cloudflare FLUX.2. Используйте постановочный снимок без людей и личных вещей.':api.search==='vision'?'Локальный поиск на Mac · Apple Vision. Выберите фото, где хорошо виден один диван.':'Поиск через Cloudflare Workers AI. Выберите фото, где хорошо виден один диван.'
  panel.innerHTML=`<div class="bar"><h2>${item?'Примерить в комнате':'Найти по фото'}</h2><button aria-label="Закрыть">×</button></div>
  <div class="work"><p>${notice}</p>
  ${item?'<div class="chosen"><img alt=""><select aria-label="Заменить модель">'+sofas.map(p=>'<option value="'+p.id+'">'+p.label+'</option>').join('')+'</select></div>':''}
  <label class="upload">Выбрать фото<input type="file" accept="image/*"></label>
  <div class="compare"><figure hidden><img alt="Выбранная фотография"><figcaption>${item?'До':'Ваше фото'}</figcaption></figure>
  <figure hidden><img alt="Визуализация"><figcaption>После</figcaption></figure></div>
  <button class="cta" hidden>${item?'Примерить':'Найти похожие'}</button>
  <p role="status"></p><div class="matches"></div>
  ${item?'<small>Визуализация, а не проверка размеров. Форма и оттенок могут отличаться.</small>':''}</div>`
  const file=find('input'),run=find('.cta'),status=find('[role=status]'),results=find('.matches')
  const before=find('figure'),after=find('figure:last-child'),select=find('select')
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
   select.value=item.id
   select.onchange=()=>{
    if(!blob){active=sofas.find(p=>p.id===select.value);find(".chosen img").src=active.cover;return}
    reset();active=sofas.find(p=>p.id===select.value)
    find('.chosen img').src=active.cover
   }
   select.onchange()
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
    before.firstChild.src=src;before.hidden=false;run.hidden=false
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
   }catch(e){if(token===version)status.textContent=e.message==='429'?'Слишком много запросов. Подождите минуту.':'Сервис временно недоступен. Попробуйте ещё раз.'}
   finally{if(token===version)run.disabled=false}
  }
  panel.showModal()
 }
 if(api.search){
  const btn=document.createElement('button')
  btn.className='photoSearch';btn.textContent='Найти по фото';btn.onclick=()=>open(null)
  document.querySelector('#filters').after(btn)
 }
 if(api.edit){
  function mount(){
   const p=sofas.find(p=>p.url===location.hash)
   const spec=document.querySelector('#detail .spec')
   if(!p||!spec||spec.querySelector('.try'))return
   const btn=document.createElement('button')
   btn.className='try';btn.textContent='Примерить в комнате';btn.onclick=()=>open(p)
   spec.querySelector('dl').after(btn)
  }
  new MutationObserver(mount).observe(document.querySelector('#detail'),{childList:true})
  mount()
 }
}
