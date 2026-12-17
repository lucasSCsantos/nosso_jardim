import {attachment} from './attachment'
import {defaults,settings,saveSettings} from './preferences'
import {openings,activeOpening} from './openings'

export function adminPanel({years,year,select,edit,entries,thumb,date}){
 const root=document.createElement('div')
 root.id='admin'
 root.innerHTML=`<div class="sidebar">
 <img src="/192.png" alt=""><h1>Nosso <em>jardim</em></h1>
 <nav><button><i data-lucide="images"></i>Álbum</button>
 <button><i data-lucide="heart"></i>Apresentação</button>
 <button><i data-lucide="music-2"></i>Música</button>
 <button><i data-lucide="flower-2"></i>Jardins</button></nav>
 <a href="/?ensaio=preparar">Ver jardim →</a></div>
 <div class="workspace"><small>EDIÇÃO LOCAL</small><h2></h2><div id="editor"></div>
 <p role="status"></p><small>As alterações ficam neste navegador.</small></div>`
 document.body.append(root)
 const editor=root.querySelector('#editor'),status=root.querySelector('[role=status]')
 const tabs=[...root.querySelectorAll('nav button')]
 function gardens(){
  const selectYear=document.createElement('select')
  selectYear.setAttribute('aria-label','Jardim')
  for(let n=1;n<=years;n++)selectYear.add(new Option(n+'º jardim',n,false,n===year))
  selectYear.onchange=()=>{
   year=Number(selectYear.value)
   select(year)
   open(active)
  }
  editor.append(selectYear)
 }
 function album(){
  gardens()
  editor.insertAdjacentHTML('beforeend','<button class="save">Adicionar lembrança</button><section></section>')
  editor.querySelector('button').onclick=()=>edit()
  const list=editor.querySelector('section')
  const items=entries().filter(item=>item.year===year&&!item.demo).sort((a,b)=>b.i-a.i)
  if(!items.length)list.textContent='Este jardim ainda não tem lembranças suas.'
  for(const item of items){
   const button=document.createElement('button')
   button.innerHTML=thumb(item)+'<span>'+date(item.i)+'<small></small></span>'
   button.querySelector('small').textContent=item.text||'Sem bilhete'
   button.onclick=()=>edit(item.i)
   list.append(button)
  }
 }
 function save(read){
  const button=document.createElement('button')
  button.className='save'
  button.textContent='Salvar alterações'
  editor.append(button)
  button.onclick=async()=>{
   button.disabled=true
   status.textContent=''
   try{
    const changes=read()
    if(!changes)return
    await saveSettings(changes)
    if(button.isConnected){
     open(active)
     status.textContent='Alterações salvas.'
    }
   }catch{status.textContent='Não foi possível salvar. Confira o espaço disponível.'}
   finally{button.disabled=false}
  }
 }
 function presentation(){
  const styles=document.createElement('fieldset')
  styles.className='opening-options'
  styles.disabled=true
  styles.innerHTML='<legend>Movimento da câmera</legend>'
  for(const item of openings){
   const label=document.createElement('label')
   const radio=document.createElement('input')
   radio.type='radio'
   radio.name='opening'
   radio.checked=item===activeOpening
   label.append(radio,item.name)
   styles.append(label)
  }
  editor.append(styles)
  editor.insertAdjacentHTML('beforeend','<small class="opening-note">A abertura está fixa em '+activeOpening.name+'. As outras opções estão reservadas para uso futuro.</small>')
  const fields=settings.messages.map((message,i)=>{
   const label=document.createElement('label')
   label.textContent='Frase '+(i+1)
   const field=document.createElement('textarea')
   field.rows=2
   field.required=true
   field.maxLength=120
   field.value=message
   label.append(field)
   editor.append(label)
   return field
  })
  save(()=>{
   if(fields.some(field=>!field.value.trim())){
    status.textContent='Preencha as quatro frases.'
    return
   }
   return {messages:fields.map(field=>field.value.trim().replace(/\s+/g,' '))}
  })
  const restore=document.createElement('button')
  restore.textContent='Restaurar frases originais'
  restore.onclick=()=>fields.forEach((field,i)=>field.value=defaults[i])
  editor.append(restore)
  editor.insertAdjacentHTML('beforeend','<a href="/?ensaio=1">Ensaiar apresentação salva →</a>')
 }
 let musicUrl
 function music(){
  editor.innerHTML='<p></p><audio controls></audio><label>Escolher música<input type="file" accept="audio/*"></label><button>Usar melodia original</button>'
  const player=editor.querySelector('audio'),file=editor.querySelector('input')
  attachment(file,'Escolher arquivo')
  let music
  function preview(track){
   music=track
   if(musicUrl)URL.revokeObjectURL(musicUrl)
   editor.querySelector('p').textContent=music?.name||'Melodia original do jardim'
   player.hidden=!music
   player.removeAttribute('src')
   if(music)player.src=musicUrl=URL.createObjectURL(music)
   player.load()
  }
  preview(settings.music)
  file.onchange=()=>{if(file.files.length)preview(file.files[0])}
  editor.querySelector('button').onclick=()=>{file.value='';file.dispatchEvent(new Event('change'));preview(null)}
  save(()=>{
   if(music&&(!player.readyState||player.error)){
    status.textContent='Confira se o áudio pode ser reproduzido antes de salvar.'
    return
   }
   return {music}
  })
 }
 function colors(){
  gardens()
  editor.insertAdjacentHTML('beforeend','<label>Cor das pétalas<input type="color"></label><button>Usar paleta original</button>')
  const input=editor.querySelector('input')
  let color=settings.colors[year]
  input.value=color||'#ed6481'
  input.oninput=()=>{color=input.value;status.textContent=''}
  editor.querySelector('button').onclick=()=>{color=null;status.textContent='Salve para restaurar a paleta original.'}
  save(()=>({colors:{...settings.colors,[year]:color}}))
 }
 let active
 function open(index){
  active=index
  if(musicUrl)URL.revokeObjectURL(musicUrl)
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===index))
  root.querySelector('h2').textContent=tabs[index].textContent
  status.textContent=''
  editor.replaceChildren()
  ;[album,presentation,music,colors][index]()
 }
 tabs.forEach((tab,i)=>tab.onclick=()=>open(i))
 open(0)
 return ()=>open(active)
}
