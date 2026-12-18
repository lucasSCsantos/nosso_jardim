import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/caveat/latin-600.css'
import './style.css'
import './picker.css'
import './controls.css'
import picker from './picker.html?raw'
import sampleImage from './sample.svg?inline'
import {createIcons,Music2,Pause,Images,Camera,CalendarDays,ChevronLeft,ChevronRight,Heart,Hand,Plus,Minus,Scan,X,Flower2,Menu,ChevronDown,RotateCcw,Pencil,Download} from 'lucide'
import {settings,loadSettings,storyText} from './preferences'
import {attachment,preparePhoto,fitUpload} from './attachment'
import {parse} from 'exifr'
import {calendar} from './calendar'
import {paint} from './sky'
import {garden} from './garden'
import {polaroid} from './polaroid'
import {firstVisit,playYear,revealControl,introduceGarden} from './visit'
import {installation} from './installation'
import {notifications} from './notifications'
import {gardenSound} from './sound'
import {gardenTheme} from './themes'
const $=q=>document.querySelector(q)
const icons=()=>createIcons({icons:{Music2,Pause,Images,Camera,CalendarDays,ChevronLeft,ChevronRight,Heart,Hand,Plus,Minus,Scan,X,Flower2,Menu,ChevronDown,RotateCcw,Pencil,Download}})
const icon=name=>'<i data-lucide="'+name+'"></i>'
const shared=import.meta.env.MODE==='shared'
const hosted=shared||import.meta.env.MODE==='private'
const admin=/^\/admin\/?$/.test(location.pathname)
const desktop=matchMedia('(hover:hover) and (pointer:fine)')
if(admin&&!shared)desktop.onchange=()=>location.reload()
if(admin&&!shared&&(hosted||!desktop.matches||navigator.userAgentData?.mobile)){
 document.body.innerHTML='<div class="unavailable"><h2>Disponível apenas no computador</h2><a href="/">Voltar ao jardim</a></div>'
}else await startApp()

function keepScreenOn(){
 if(!navigator.wakeLock||!matchMedia('(any-pointer: coarse)').matches)return
 let lock,pending=false
 async function request(){
  if(document.hidden||pending||(lock&&!lock.released))return
  pending=true
  try{
   lock=await navigator.wakeLock.request('screen')
  }catch{
   // O sistema pode recusar o pedido para poupar bateria.
  }finally{
   pending=false
  }
 }
 // O navegador libera o bloqueio ao ocultar a página.
 document.addEventListener('visibilitychange',request)
 document.addEventListener('pointerdown',request,{once:true})
 request()
}

async function startApp(){
const installer=admin?null:installation($('#welcome'))
const push=shared&&!admin&&notifications()
if(push)$('#waiting').append(push)
if(!admin)keepScreenOn()
if(shared){
 try{await loadSettings(true)}
 catch{
  if(admin){
   document.body.innerHTML='<div class="unavailable"><h2>Não foi possível carregar as configurações do jardim.</h2><a href="/admin">Tentar novamente</a></div>'
   return
  }
 }
}else if(!hosted)await loadSettings()
if(!admin){
 paint($('#sky'))
 icons()
}
const sound=admin?null:gardenSound(settings.music,playing=>{
 const button=$('#sound')
 if(!button)return
 button.innerHTML=icon(playing?'pause':'music-2')
 button.setAttribute('aria-label',playing?'Pausar música':'Tocar música')
 icons()
})
let skyYear=1
const startDate='2025-12-19'
const start=Date.parse(startDate),day=86400000
const startYear=Number(startDate.slice(0,4))
const index=d=>(Date.parse(d)-start)/day
const timeZone='America/Sao_Paulo'
const dayFormatter=new Intl.DateTimeFormat('sv-SE',{timeZone})
const today=()=>index(dayFormatter.format(visitTime()))
const hourFormatter=new Intl.DateTimeFormat('pt-BR',{timeZone,hour:'2-digit',hourCycle:'h23'})
const hourNow=()=>Number(hourFormatter.format(visitTime()))
const bloomHour=18
const iso=i=>new Date(start+i*day).toISOString().slice(0,10)
const date=i=>new Date(start+i*day).toLocaleDateString('pt-BR',{dateStyle:'long',timeZone:'UTC'})
const first=year=>index((startYear+year-1)+startDate.slice(4))
let field
function mountGarden(){
 $('#experience').replaceWith($('#experience').content)
 if(!admin){
  field=garden($('#garden'))
  $('#sound').onclick=sound.toggle
  sound.refresh()
 }
 return field
}
if(admin)mountGarden()
const visit=admin?{now:Date.now,replay:false}:firstVisit($('#welcome'),mountGarden,first(2)+1,installer,sound)
const lastDay=year=>Math.min(today(),first(year+1))
const label=year=>year+'º jardim'
function availableYear(){
 const day=today()
 const year=Number(iso(day).slice(0,4))-startYear+1
 const anniversary=first(year)
 return day>anniversary||(day===anniversary&&hourNow()>=bloomHour)?year:Math.max(1,year-1)
}
function selectYear(value){
 year=value
 opened=Math.max(opened,year)
 localStorage.opened=opened
 localStorage.gardenYear=year
 current=lastDay(year)
 field.adjust(0)
 render()
 modal.close()
}
const dateInput=i=>'<input aria-label="Escolher data" type="date" hidden required min="'+iso(first(year))+'" max="'+iso(lastDay(year))+'" value="'+iso(i)+'">'
const memories=new Map()
let examples=!shared&&localStorage.examples!=='off'
const key=(year,i)=>year+':'+i
const memory=i=>memories.get(key(year,i))
const readKey=item=>'read:'+account+key(item.year,item.i)
const unread=item=>item.updates?Math.max(0,item.updates-Number(localStorage.getItem(readKey(item)))):0
const newsLabel=count=>count===1?'1 novidade':count+' novidades'
function refreshNews(){
 const total=visibleEntries().reduce((sum,item)=>sum+unread(item),0)
 const badge=$('#news')
 badge.hidden=!total
 badge.textContent=total>99?'99+':total||''
 badge.setAttribute('aria-label',newsLabel(total))
}
function visibleEntries(){
 const now=today()
 return [...memories.values()].filter(item=>item.year<=opened&&item.i<=now&&(examples||!item.demo))
}
const visibleDays=()=>visibleEntries().filter(item=>item.year===year).map(item=>item.i)
const latestMemory=()=>Math.max(...visibleDays().filter(i=>i<=current))
if(!shared){
 for(const [i,text] of [[0,'A melhor parte daquele dia foi descobrir que a gente tinha um amanhã.'],[57,'Eu ainda lembro do seu sorriso quando começou a chover.'],[125,'Se eu pudesse guardar uma tarde num potinho, seria essa.'],[204,'Você roubou meu casaco e eu ganhei mais um motivo pra te abraçar.'],[274,'A gente errou o caminho e achou nosso lugar favorito.'],[330,'Que sorte a minha dividir os domingos com você.']])memories.set(key(1,i),{year:1,i,text,demo:true})
}

const db=hosted?null:await new Promise((resolve,reject)=>{
 const req=indexedDB.open('nosso-jardim',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('fotos')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})
function add(item){
 const id=key(item.year,item.i)
 const old=memories.get(id)
 old?.urls?.forEach(url=>URL.revokeObjectURL(url))
 memories.set(id,{...item,urls:item.files.map(file=>URL.createObjectURL(file))})
}
// Tente recuperar arquivos antigos sem alterar os originais no IndexedDB.
const recovering=new Set()
document.addEventListener('error',async event=>{
 const image=event.target
 if(!(image instanceof HTMLImageElement)||!image.matches('[data-memory]'))return
 const url=image.src
 image.classList.add('unavailable-photo')
 if(hosted||recovering.has(url))return
 const item=[...memories.values()].find(entry=>entry.urls?.includes(url))
 const position=item?.urls.indexOf(url)
 const file=item?.files?.[position]
 if(!file)return
 recovering.add(url)
 try{
  const copy=await preparePhoto(file)
  if(memories.get(key(item.year,item.i))!==item)return
  const replacement=URL.createObjectURL(copy)
  item.urls[position]=replacement
  for(const img of document.querySelectorAll('img[data-memory]')){
   if(img.src!==url)continue
   img.classList.remove('unavailable-photo')
   img.src=replacement
  }
  URL.revokeObjectURL(url)
 }catch{
  // O bilhete e as demais fotos continuam disponíveis.
 }finally{
  recovering.delete(url)
 }
},true)
const samples=new Map(memories)
let firstImage
const firstSource=item=>!shared&&item?.demo?sampleImage:item?.urls?.[0]
function prepareFirstImage(){
 const item=memories.get(key(1,0))
 const src=firstSource(item)
 if(!src){firstImage=null;return}
 if(firstImage?.src===src)return firstImage.ready
 const container=document.createElement('div')
 container.innerHTML=thumb(item)
 const image=container.firstElementChild
 image.fetchPriority='high'
 const ready=image.decode().catch(()=>{
  // Em caso de falha, a Polaroid ainda pode tentar carregar a foto normalmente.
  if(firstImage?.image===image)firstImage=null
 })
 firstImage={src,image,ready}
 return ready
}
let loading,account='',albumVersion=0
function syncPrivate(){
 return loading??=loadPrivate().finally(()=>{loading=null})
}
async function loadPrivate(){
 const version=albumVersion
 let result
 try{
  const response=await fetch('/api/memories',{cache:'no-store'})
  if(!response.ok)throw new Error()
  result=await response.json()
 }catch{result={account:'',items:[]}}
 if(version!==albumVersion)return
 if(account&&account!==result.account){
  $('dialog').close()
  $('dialog').replaceChildren()
  $('#stage').replaceChildren()
  returnToLetter=null
  clearPrint()
 }
 account=result.account
 memories.clear()
 for(const [id,item] of samples)memories.set(id,item)
 for(const item of result.items)memories.set(key(item.year,item.i),item)
 if($('#syncError'))$('#syncError').hidden=!!account
}
if(hosted)await syncPrivate()
else{
const req=db.transaction('fotos').objectStore('fotos').getAll()
await new Promise(resolve=>req.onsuccess=()=>{
 for(const item of req.result){
  if(!item.year){
   // A data compartilhada do protótipo pertence ao jardim que termina.
   item.year=1
   while(item.i>first(item.year+1))item.year++
   item.legacy=true
  }
  add(item)
 }
 resolve()
})
}
if(!admin)prepareFirstImage()
const {now:visitTime,replay,waited}=await visit
if(hosted)$('#syncError').hidden=!!account
let refreshAdmin
let opened=Math.min(Number(localStorage.opened)||1,availableYear())
let year=Math.min(Number(localStorage.gardenYear)||1,opened)
let last=today(),lastHour=hourNow()
let current=Math.min(last,first(year+1)),mode=0
const modal=$('dialog')
let returnFocus,releasePrint,photoIndex,photoFrame,closing=false,returnToLetter,afterPopupClose
let photoProgress=0
function animatePhoto(target){
 cancelAnimationFrame(photoFrame)
 const from=photoProgress
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:460*Math.abs(target-from)
 const start=performance.now()
 function advance(now){
  const t=duration?Math.min(1,Math.max(0,now-start)/duration):1
  photoProgress=from+(target-from)*t*t*(3-2*t)
  if(!$('#replay'))field.highlight(photoIndex,photoProgress)
  modal.style.setProperty('--reveal',photoProgress)
  if(t<1)photoFrame=requestAnimationFrame(advance)
  else if(target===0)finishClose()
 }
 advance(start)
}
function clearPrint(){
 cancelAnimationFrame(photoFrame)
 photoProgress=0
 closing=false
 modal.style.removeProperty('--reveal')
 releasePrint?.()
 releasePrint=null
 field?.restore()
}
function closePopup(){
 if(!modal.classList.contains('first-memory'))dismissPopup()
}
function dismissPopup(){
 if(closing)return
 if(!modal.classList.contains('print'))return finishClose()
 closing=true
 animatePhoto(0)
}
function finishClose(){
 if(returnToLetter){
  const back=returnToLetter
  returnToLetter=null
  back()
  return
 }
 modal.close()
 clearPrint()
 if(returnFocus){
  const marker=document.getElementById(returnFocus)
  const target=marker&&!marker.hidden?marker:$('#garden')
  target.focus({preventScroll:true})
 }
 returnFocus=null
 const done=afterPopupClose
 afterPopupClose=null
 done?.()
}
modal.oncancel=e=>{e.preventDefault();closePopup()}
function popup(html,photo=false,firstMemory=false){
 modal.classList.toggle('first-memory',firstMemory)
 clearPrint()
 modal.onkeydown=null
 modal.classList.toggle('print',photo)
 modal.classList.remove('correspondence')
 modal.removeAttribute('aria-label')
 modal.innerHTML=firstMemory?html:'<button class="close" aria-label="Fechar">'+icon('x')+'</button>'+html
 const close=modal.querySelector('.close')
 if(close)close.onclick=closePopup
 icons()
 if(!modal.open)modal.showModal()
 else close?.focus({preventScroll:true})
 modal.scrollTop=0
 if($('#replay')){
  if(close)revealControl(close)
  modal.querySelectorAll('.sequence,.letter-actions').forEach(revealControl)
 }
}
modal.onclick=e=>{
 if(e.target!==modal)return
 const rect=modal.getBoundingClientRect()
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closePopup()
}
function thumb(item){
 if(!shared&&item.demo)return '<img class="sample" style="filter:hue-rotate('+item.i+'deg)" src="'+sampleImage+'" alt="Ilustração de exemplo">'
 if(!item.urls.length)return icon('heart')
 return '<img data-memory src="'+item.urls[0]+'" alt="Foto de '+date(item.i)+'">'
}
function openLetter(owner,exit){
 if(owner>=availableYear())return
 const anniversary=first(owner+1)
 const item=memories.get(key(owner,anniversary))
 const photos=item?.urls?.length?'<button class="link" id="letterPhotos"></button>':''
 const next=owner+1
 const story=settings.story
 const pressed=`<svg class="pressed" viewBox="0 0 100 180" aria-hidden="true">
 <path d="M76 177Q33 102 47 36" fill="none" stroke="#70804d" stroke-width="2"/>
 <path fill="#758451" d="M58 133Q11 125 12 64Q41 92 58 133M51 105Q50 68 91 43Q83 88 51 105"/>
 <g transform="rotate(-18 47 39)"><path fill="#c77724" d="M47 58Q20 39 45 4Q67 26 47 58"/><path fill="#edac34" d="M47 58Q22 54 23 11Q54 30 47 58"/><path fill="#f8c960" d="M44 58Q36 34 68 12Q73 53 44 58"/></g>
 </svg>`
 const paper='<div class="letter-sheet"><article class="letter" tabindex="0" aria-label="Conteúdo da carta"><div class="letter-paper"><small></small><h2></h2>'+pressed+'</div></article></div>'
 popup(paper+'<div class="letter-actions">'+photos+'<button class="action" id="nextGarden"></button></div>')
 const sheet=modal.querySelector('.letter-paper')
 sheet.querySelector('small').textContent=storyText('heading',owner,date(anniversary))
 sheet.querySelector('h2').textContent=story.greeting
 const text=owner===1?story.letter:story.otherLetter
 for(const paragraph of text.split(/\n\s*\n/)){
  const p=document.createElement('p')
  p.textContent=paragraph
  sheet.lastElementChild.before(p)
 }
 if(photos)$('#letterPhotos').textContent=story.photos
 $('#nextGarden').textContent=story.nextLetter
 modal.classList.add('correspondence')
 modal.setAttribute('aria-label','Carta de aniversário')
 if(photos)$('#letterPhotos').onclick=()=>{
  returnToLetter=()=>openLetter(owner,exit)
  openDay(anniversary,{letterOwner:owner})
 }
 $('#nextGarden').onclick=async event=>{
  const button=event.currentTarget
  button.disabled=true
  await introduceGarden(next,field,()=>{
   returnFocus=null
   exit?.()
   mode=0
   selectYear(next)
  })
  button.disabled=false
 }
}
function openDay(i,{letterOwner,preview=false,firstMemory=false}={}){
 const owner=letterOwner??year
 let item=memories.get(key(owner,i))
 if(firstMemory&&settings.story.firstNote)item={urls:[],...item,text:settings.story.firstNote}
 if(!item||(!firstMemory&&!examples&&item.demo))return edit(i)
 const photo=item.demo||item.urls.length>0
 const controls=item.urls?.length>1?'<div class="sequence"><button aria-label="Foto anterior">'+icon('chevron-left')+'</button><span aria-live="polite"></span><button aria-label="Próxima foto">'+icon('chevron-right')+'</button></div>':''
 const note=item.text?.trim()?'<div class="memory-note"><blockquote></blockquote></div>':''
 const prepared=firstMemory&&firstImage&&firstImage.src===firstSource(item)
 const frame=photo?'<figure><div class="copy">'+(prepared?'':thumb(item))+'<time datetime="'+iso(i)+'">'+date(i)+'</time></div></figure>':''
 const editButton=item.demo||letterOwner?'':'<button class="action edit-memory" aria-label="Editar lembrança" title="Editar lembrança">'+icon('pencil')+'</button>'
 const actions='<div class="photo-actions">'+controls+editButton+'</div>'
 popup(frame+note+actions,true,firstMemory)
 if(prepared){
  modal.querySelector('.copy').prepend(firstImage.image)
  firstImage=null
 }
 modal.setAttribute('aria-label','Lembrança de '+date(i)+' · '+label(owner)+(item.demo?' · Exemplo com ilustração':''))
 if(firstMemory&&photo)modal.querySelector('time').textContent=storyText('firstCaption',owner,date(i))
 if(note)modal.querySelector('blockquote').textContent=item.text
 const navigate=controls?browsePhotos(item.urls):null
 photoIndex=i-first(owner)
 animatePhoto(1)
 if(photo)releasePrint=polaroid($('dialog figure'),navigate)
 if(editButton)$('dialog .action').onclick=()=>{if(!closing)edit(i)}
 if(!preview&&unread(item)){
  try{
   localStorage.setItem(readKey(item),item.updates)
  }catch{
   modal.insertAdjacentHTML('beforeend','<small role="alert">Não foi possível marcar esta lembrança como lida.</small>')
  }
  refreshNews()
 }
}
function openFirstPhoto(done){
 if(!memories.has(key(1,0))&&!settings.story.firstNote)return done()
 openDay(0,{letterOwner:1,preview:true,firstMemory:true})
 afterPopupClose=done
 const button=document.createElement('button')
 button.className='action story-next touch-hint'
 button.textContent=settings.story.nextPhoto
 button.hidden=true
 $('.photo-actions').append(button)
 setTimeout(()=>revealControl(button),2400)
 button.onclick=dismissPopup
}
function browsePhotos(urls){
 const image=$('figure img'),counter=$('.sequence span')
 const [prev,next]=document.querySelectorAll('.sequence button')
 let position=0
 function move(delta){
  position=Math.max(0,Math.min(urls.length-1,position+delta))
  image.classList.remove('unavailable-photo')
  if(image.getAttribute('src')!==urls[position])image.src=urls[position]
  counter.textContent=(position+1)+' de '+urls.length
  const focused=document.activeElement
  prev.disabled=position===0
  next.disabled=position===urls.length-1
  if(focused===prev&&prev.disabled)next.focus({preventScroll:true})
  if(focused===next&&next.disabled)prev.focus({preventScroll:true})
 }
 move(0)
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 modal.onkeydown=e=>{
  if(e.key==='ArrowLeft')move(-1)
  if(e.key==='ArrowRight')move(1)
 }
 return move
}
async function photoDay(file){
 try{
  const data=await parse(file,{pick:['DateTimeOriginal','OffsetTimeOriginal'],reviveValues:false})
  const match=/^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d:\d\d)$/.exec(data?.DateTimeOriginal)
  if(!match)return
  const [,y,m,d,time]=match
  const day=y+'-'+m+'-'+d
  if(new Date(day).toISOString().slice(0,10)!==day)return
  // Sem fuso registrado, mantenha o dia indicado pela câmera.
  if(!data.OffsetTimeOriginal)return day
  return dayFormatter.format(new Date(day+'T'+time+data.OffsetTimeOriginal))
 }catch{
  // Uma foto sem EXIF legível ainda pode ser guardada.
 }
}
const changedMemory='A lembrança mudou ou já foi apagada. Reabra o álbum para conferir.'
function deleteLocal(item){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('fotos','readwrite')
  const store=tx.objectStore('fotos')
  const id=item.legacy?item.i:[item.year,item.i]
  const request=store.get(id)
  request.onsuccess=()=>{
   const saved=request.result
   if(!saved||saved.revision!==item.revision||saved.text!==item.text||saved.files.length!==item.files.length){
    reject(new Error(changedMemory))
    return
   }
   store.delete(id)
  }
  tx.oncomplete=()=>resolve()
  tx.onabort=()=>reject(tx.error)
 })
}
async function deleteMemory(item){
 let cleanupFailed=false
 if(hosted){
  const body=new FormData()
  body.set('action','delete')
  body.set('year',item.year)
  body.set('i',item.i)
  body.set('revision',item.revision)
  const owner=account
  const response=await fetch('/api/memories',{method:'POST',headers:{'X-Jardim':owner},body})
  if(response.status===409)throw new Error(changedMemory)
  if(!response.ok||account!==owner)throw new Error()
  const result=await response.json()
  if(!result.deleted&&!result.cleanupFailed)throw new Error()
  cleanupFailed=result.cleanupFailed
  albumVersion++
 }else{
  await deleteLocal(item)
  item.urls.forEach(url=>URL.revokeObjectURL(url))
 }
 const id=key(item.year,item.i)
 if(samples.has(id))memories.set(id,samples.get(id))
 else memories.delete(id)
 if(item.year===1&&item.i===0)firstImage=null
 try{localStorage.removeItem(readKey(item))}catch{}
 return cleanupFailed
}
function confirmDeletion(item){
 const prompt=document.createElement('dialog')
 prompt.className='delete-prompt'
 prompt.setAttribute('aria-labelledby','delete-title')
 prompt.innerHTML='<h2 id="delete-title">Apagar lembrança?</h2><strong></strong><p></p><small role="alert"></small><div><button autofocus>Cancelar</button><button class="danger">Apagar de vez</button></div>'
 prompt.querySelector('strong').textContent=date(item.i)+' · '+label(item.year)
 prompt.querySelector('p').textContent='Essa ação apaga a lembrança inteira, incluindo fotos e bilhete'+(shared?', para todos que têm o link':'')+'. Não é possível desfazer.'
 const [cancel,confirm]=prompt.querySelectorAll('button')
 cancel.onclick=()=>prompt.close()
 prompt.onclose=()=>prompt.remove()
 prompt.oncancel=e=>{if(cancel.disabled)e.preventDefault()}
 confirm.onclick=async()=>{
  confirm.disabled=cancel.disabled=true
  confirm.textContent='Apagando…'
  try{
   const cleanupFailed=await deleteMemory(item)
   prompt.close()
   render()
   if(admin)modal.close()
   else album()
   if(cleanupFailed)alert('A lembrança saiu do álbum, mas não foi possível apagar todos os arquivos do armazenamento.')
  }catch(error){
   cancel.disabled=false
   cancel.focus()
   confirm.hidden=true
   prompt.querySelector('small').textContent=error?.message===changedMemory?changedMemory:'Não foi possível confirmar a exclusão. Reabra o álbum para conferir.'
  }
 }
 modal.append(prompt)
 prompt.showModal()
}
function edit(i){
 const adding=i===undefined
 i??=current
 popup('<h2>Guardar lembrança</h2><small>'+label(year)+'</small><form><div class="day-label">Dia'+dateInput(i)+'</div><label>Fotos (opcional)<input type="file" multiple accept="image/*"></label><label>Seu bilhete (opcional)<textarea rows="4" placeholder="O que você quer que ela lembre?"></textarea></label><small>Salvo somente neste navegador.</small><button class="action">Guardar no jardim</button></form>')
 const input=$('dialog input'),files=$('dialog input[type=file]'),note=$('dialog textarea')
 attachment(files,'Escolher fotos')
 calendar(input);icons()
 const form=input.form
 const submit=form.querySelector('.action')
 const original=memory(i)
 const remove=document.createElement('button')
 remove.type='button'
 remove.className='link delete-memory'
 remove.textContent='Apagar lembrança'
 remove.onclick=()=>confirmDeletion(original)
 if(!adding&&original&&!original.demo)form.append(remove)
 let revision,baseText,manual=false,dirty=false
 note.oninput=()=>{dirty=true}
 function sync(){
  const m=memory(index(input.value))
  remove.hidden=m!==original
  revision=m?.revision||''
  baseText=m&&!m.demo?m.text:''
  if(!dirty)note.value=baseText
  submit.textContent='Guardar no jardim'
  form.querySelector(':scope > small').textContent=shared?'Quem tiver o link poderá ver as fotos e editar o bilhete.':hosted?'Salvo na sua conta privada. As novas fotos serão adicionadas às anteriores.':m?.files?'As novas fotos serão adicionadas às existentes neste navegador.':'Salvo somente neste navegador.'
 }
 sync()
 input.onchange=()=>{
  manual=true
  const target=memory(index(input.value))
  if(target?.text&&!target.demo)dirty=false
  sync()
 }
 if(adding)files.addEventListener('change',async()=>{
  if(manual)return
  const selection=files.files
  submit.disabled=true
  let value
  for(const file of selection){
   const day=await photoDay(file)
   if(files.files!==selection||manual||!day||day<input.min||day>input.max||(value&&day!==value)){
    value=undefined
    break
   }
   value=day
  }
  if(!form.isConnected||files.files!==selection)return
  submit.disabled=false
  if(manual)return
  value??=iso(i)
  if(value===input.value)return
  const target=memory(index(value))
  if(dirty&&target?.text&&!target.demo)return
  input.value=value
  input.dispatchEvent(new Event('boundschange'))
  sync()
 })
 form.onsubmit=async e=>{
 e.preventDefault()
 if(submit.disabled)return
 const j=index(input.value),previous=memory(j)
 const text=note.value,photos=[...files.files]
 if(!previous?.urls?.length&&!photos.length&&!text.trim()){
  $('dialog form > small').textContent='Escolha uma foto ou escreva um bilhete.'
  return
 }
 const owner=year
 form.inert=true
 submit.disabled=true
 files.disabled=true
 function saved(item){
  if(hosted){albumVersion++;memories.set(key(owner,j),item)}
  else add(item)
  const preview=year===owner&&modal.open&&form.isConnected
  if(preview)current=Math.max(current,j)
  if($('#replay'))return
  render()
  if(admin){modal.close();return}
  if(preview)openDay(j,{preview:true})
 }
 function failed(message){
  form.inert=false
  submit.disabled=false
  files.disabled=false
  form.querySelector(':scope > small').textContent=message
 }
 for(let n=0;n<photos.length;n++){
  form.querySelector(':scope > small').textContent='Preparando foto '+(n+1)+' de '+photos.length+'…'
  try{
   photos[n]=await preparePhoto(photos[n])
   if(shared)photos[n]=await fitUpload(photos[n],4000000/photos.length)
  }catch{
   return failed('Não foi possível abrir “'+photos[n].name+'”. Escolha outra foto ou exporte em JPG ou PNG. Nada foi salvo.')
  }
  if(!modal.open||!form.isConnected)return
 }
 if(hosted){
  if(shared&&photos.reduce((sum,file)=>sum+file.size,0)>4000000)return failed('Selecione menos fotos e tente novamente.')
  const body=new FormData()
  body.set('year',owner)
  body.set('i',j)
  body.set('text',text)
  body.set('revision',revision)
  body.set('baseText',baseText)
  for(const file of photos)body.append('photos',file)
  try{
   const savingAccount=account
   const response=await fetch('/api/memories',{method:'POST',headers:{'X-Jardim':savingAccount},body})
   if(account!==savingAccount)return
   if(response.status===409){
    const latest=(await response.json())?.current
    if(!latest)return failed('Não foi possível atualizar esta lembrança. Seu rascunho continua aqui.')
    memories.set(key(owner,j),latest)
    revision=latest.revision
    baseText=latest.text
    if(!dirty||text===latest.text||text===body.get('baseText')){
     if(text!==latest.text)note.value=latest.text
     return failed('A lembrança foi atualizada. Confira o bilhete e tente guardar novamente.')
    }
    submit.textContent='Substituir bilhete e guardar'
    return failed('O bilhete salvo mudou. Confira antes de substituir. Versão salva: '+(latest.text||'(sem bilhete)'))
   }
   if(response.status===413)return failed(shared?'Envie menos de 4 MB por vez.':'Envie menos de 24 MB por vez.')
   if(response.status===400)return failed('Use até 12 mil caracteres e fotos JPG, PNG, WebP, GIF ou AVIF.')
   if(!response.ok)throw new Error()
   saved(await response.json())
  }catch{failed('Não foi possível confirmar a gravação. Confira a conexão e reabra o álbum.')}
  return
 }
 const tx=db.transaction('fotos','readwrite')
 const store=tx.objectStore('fotos')
 const request=store.get([owner,j])
 let item
 request.onsuccess=()=>{
  const old=request.result??(previous?.legacy?previous:null)
  const hadNote=old?.hadNote??Boolean(old?.text?.trim())
  const hasNote=Boolean(text.trim())
  const fresh=photos.length>0||(!hadNote&&hasNote)
  item={year:owner,i:j,text,revision:crypto.randomUUID(),files:[...(old?.files||[]),...photos],
   hadNote:hadNote||hasNote,updates:(old?.updates||0)+Number(fresh)}
  if(old?.legacy)store.delete(j)
  store.put(item,[owner,j])
 }
 tx.oncomplete=()=>saved(item)
 tx.onabort=()=>failed('Falha ao salvar. Confira o espaço disponível.')
 }
}
function album(){
 popup('<h2>Nosso álbum</h2><button class="action">Adicionar lembrança</button><section></section>')
 $('.action').onclick=()=>edit()
 if(!shared){
  const toggle=document.createElement('button')
  toggle.id='examples'
  toggle.className='link'
  toggle.textContent=examples?'Ocultar exemplos':'Mostrar exemplos'
  toggle.onclick=()=>{
   examples=!examples
   localStorage.examples=examples?'on':'off'
   render();album()
  }
  $('section').before(toggle)
 }
 const entries=visibleEntries().map(item=>({item,count:unread(item)}))
 entries.sort((a,b)=>(b.count>0)-(a.count>0)||b.item.i-a.item.i||b.item.year-a.item.year)
 for(const {item,count} of entries){
 const {i}=item
 let btn=document.createElement('button')
 btn.innerHTML=thumb(item)+'<span>'+label(item.year)+' · '+date(i)+(item.demo?' · Exemplo':'')+'</span>'
 if(count)btn.querySelector('span').insertAdjacentHTML('beforeend','<strong>'+newsLabel(count)+'</strong>')
 btn.onclick=()=>{
  if(item.year!==year)selectYear(item.year)
  openDay(i)
 }
 $('section').append(btn)
 }
 icons()
}
$('#album').onclick=async()=>{
 if(hosted){
  await syncPrivate()
  if(modal.open||$('#replay'))return
  render()
 }
 album()
}
function refreshCalendar(){
 const input=$('dialog[open] input[type=date]')
 if(input){
  const max=iso(lastDay(year))
  if(input.max!==max){
   if($('#latest')&&input.value===input.max)input.value=max
   input.max=max
   input.dispatchEvent(new Event('boundschange'))
  }
  if($('#latest'))$('#latest').textContent=lastDay(year)===today()?'Voltar para hoje':'Ver último dia'
 }
 const nav=$('dialog[open] nav')
 if(!nav)return
 const count=Math.min(opened+1,availableYear())
 if(nav.childElementCount===count)return
 nav.replaceChildren()
 for(let value=1;value<=count;value++){
  const button=document.createElement('button')
  button.textContent=(value>opened?'Abrir ':'')+label(value)
  button.setAttribute('aria-pressed',value===year)
  button.onclick=()=>selectYear(value)
  nav.append(button)
 }
}
$('#gardens').onclick=()=>{
 popup('<h2>Meus jardins</h2><nav></nav>')
 refreshCalendar()
}
$('#date').onclick=()=>{
 popup('<h2>Escolher o dia</h2>'+dateInput(current)+'<button class="action">Ver jardim</button><button class="link" id="latest"></button>')
 const input=$('dialog input')
 calendar(input,true)
 refreshCalendar()
 $('.action').onclick=()=>{if(input.reportValidity()&&input.value){current=index(input.value);render();modal.close()}}
 $('#latest').onclick=()=>selectYear(year)
}
$('#menu').onclick=()=>{
 popup('<h2>Menu</h2><button class="link" id="switch">'+icon('flower-2')+'Trocar de jardim</button><button class="link" id="choose">'+icon('calendar-days')+'Escolher data</button><button class="link" id="entry"></button>')
 $('#switch').onclick=$('#gardens').onclick
 $('#choose').onclick=$('#date').onclick
 $('#entry').innerHTML=icon('camera')+(visibleDays().includes(current)?'Abrir lembrança':'Adicionar lembrança')
 $('#entry').onclick=()=>openDay(current)
 if(push)modal.append(push)
 if(availableYear()>1){
  const replayButton=document.createElement('button')
  replayButton.className='link'
  replayButton.innerHTML=icon('rotate-ccw')+'Ver do início'
  replayButton.onclick=()=>{
   modal.close()
   paint($('#sky'))
   skyYear=1
   playYear(field,first(2)+1,date,render,openLetter,openFirstPhoto,prepareFirstImage())
  }
  modal.append(replayButton)
 }
 icons()
}
let solo=false
function toggleDaily(show){
 solo=show
 document.body.classList.toggle('solo',show)
 $('#soloControls').hidden=!show
 render()
 $(show?'#back':'#daily').focus()
}
$('#daily').onclick=()=>toggleDaily(true)
$('#back').onclick=()=>toggleDaily(false)
window.addEventListener('keydown',e=>{if(solo&&e.key==='Escape')toggleDaily(false)})
function render(){
 if(admin)return refreshAdmin()
 if(skyYear!==year){
  const theme=gardenTheme(year)
  paint($('#sky'),theme)
  document.body.style.setProperty('--garden-floor',theme.floor)
  skyYear=year
 }
 refreshNews()
 document.body.classList.toggle('aerial',mode===1)
 const map=new Map()
 $('#pins').replaceChildren()
 const closingDay=first(year+1)
 const hasLetter=year<availableYear()
 const days=new Set(visibleDays())
 if(hasLetter)days.add(closingDay)
 for(let i of days){
 if(i>current)continue
 const item=memory(i)
 const letter=hasLetter&&i===closingDay
 if(!letter&&!item.demo&&!item.urls.length)continue
 const node=document.createElement('button')
 node.setAttribute('aria-label',letter?'Ler carta do '+label(year):'Ver lembrança de '+date(i))
 node.innerHTML=icon(letter?'heart':'camera')
 node.id='pin-'+year+'-'+i
 field.bindMarker(node,()=>{
  returnFocus=node.id
  if(letter)openLetter(year)
  else openDay(i)
 })
 map.set(i-first(year),node);$('#pins').append(node)
 }
 const count=current-first(year)+1
 $('#summary').textContent=count+' '+(count===1?'flor':'flores')+' • '+label(year)
 $('#gardens span').textContent=label(year)
 $('#soloControls time').textContent=solo?date(current):''
 $('#date span').textContent=date(current)
 $('#next').disabled=current>=lastDay(year);$('#prev').disabled=current<=first(year)
 const growth=Math.min(hourNow()/bloomHour,1)
 field.show(count,map,mode,{solo,year,length:first(year+1)-first(year)+1,today:today()-first(year),growth})
 if(mode===2&&!solo){
 const j=latestMemory()
 const latest=memory(j)
 if(!latest)$('#stage').innerHTML='<button class="action">Adicionar lembrança</button>'
 else if(latest.demo||latest.urls.length)$('#stage').innerHTML='<button class="polaroid">'+thumb(latest)+date(j)+'</button>'
 else{
  const note=document.createElement('button')
  note.className='memory-note'
  note.textContent=latest.text
  $('#stage').replaceChildren(note)
 }

 }
 icons()
}
$('#prev').onclick=()=>{current--;render()}
$('#next').onclick=()=>{current++;render()}
for(const [id,v] of [['plus',.12],['minus',-.12],['reset',0]])$('#'+id).onclick=()=>field.adjust(v)
function refreshTime(){
 if(document.body.classList.contains('playing'))return
 const now=today(),hour=hourNow()
 if(now===last&&hour===lastHour)return
 const changedDay=now!==last
 if(changedDay&&current===last)current=lastDay(year)
 last=now
 lastHour=hour
 if(changedDay||current===now)render()
 refreshCalendar()
}
if(admin){
 document.body.className='admin'
 document.body.replaceChildren(modal)
 const {adminPanel}=await import('./admin')
 refreshAdmin=adminPanel({
  shared,albumError:shared&&!account,
  years:availableYear(),year,select:value=>{year=value;current=lastDay(year)},
  entries:()=>[...memories.values()],thumb,date,edit
 })
 icons()
 return
}
setInterval(refreshTime,1000)
document.addEventListener('visibilitychange',refreshTime)
window.addEventListener('pageshow',refreshTime)
window.addEventListener('focus',refreshTime)
if(hosted)window.addEventListener('focus',async()=>{
 await syncPrivate()
 if(!modal.open&&!$('#replay'))render()
})
if(hosted&&(waited||!account))await syncPrivate()
if(replay){
 await new Promise(resolve=>playYear(field,first(2)+1,date,resolve,openLetter,openFirstPhoto,prepareFirstImage()))
}
if(location.search.includes('v=')){
 document.body.classList.add('test')
 document.body.insertAdjacentHTML('beforeend',picker)
 window.variants=[0,1,2].map(i=>()=>{mode=i;field.adjust(0);render();return $('#stage').innerHTML})
 $('#stage').onclick=e=>{if(e.target.closest(".action"))edit()
 if(e.target.closest('.polaroid,.memory-note'))openDay(latestMemory())}
 await import('./picker.js')
}else render()
if(shared&&new URLSearchParams(location.search).get('album')==='1'){
 history.replaceState(null,'',location.pathname)
 if(!modal.open&&!$('#replay')&&account)album()
}


}
