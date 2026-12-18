import {attachment} from './attachment'
import {defaults,storyDefaults,settings,saveSettings} from './preferences'
import {openings,activeOpening} from './openings'

export function adminPanel({years,year,select,edit,entries,thumb,date,shared,albumError}){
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
 if(shared){
  root.querySelector('.workspace>small').textContent='EDIÇÃO ONLINE'
  root.querySelector('.workspace>small:last-child').textContent='As alterações aparecem para todos ao reabrir o jardim.'
 }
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
  if(albumError){
   editor.textContent='Não foi possível carregar o álbum. Recarregue a página para tentar novamente.'
   return
  }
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
   }catch(error){status.textContent=shared?error.message:'Não foi possível salvar. Confira o espaço disponível.'}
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
  const fields=[]
  function group(title,items,help){
   const section=document.createElement('details')
   section.className='story-group'
   section.open=!fields.length
   const summary=document.createElement('summary')
   summary.textContent=title
   section.append(summary)
   if(help){
    const hint=document.createElement('small')
    hint.textContent=help
    section.append(hint)
   }
   for(const [key,name,max=120,rows=2] of items){
    const opening=typeof key==='number'
    const label=document.createElement('label')
    label.textContent=name
    const field=document.createElement('textarea')
    field.rows=rows
    field.required=key!=='firstNote'
    if(max)field.maxLength=max
    field.value=opening?settings.messages[key]:settings.story[key]
    if(key==='firstNote')field.placeholder=entries().find(item=>item.year===1&&item.i===0)?.text||'Usar a lembrança do álbum'
    label.append(field)
    section.append(label)
    fields.push({field,key,section,original:opening?defaults[key]:storyDefaults[key]})
   }
   editor.append(section)
  }
  group('Abertura',defaults.map((_,i)=>[i,'Frase '+(i+1)]))
  group('Estreia e início',[
   ['waitingTitle','Título',48,1],['waitingDate','Data e hora exibidas',64,1],['waitingZone','Fuso horário',48,1],
   ['days','Dias',10,1],['hours','Horas',10,1],['minutes','Minutos',10,1],['seconds','Segundos',10,1],
   ['begin','Botão para começar',36,1]
  ],'Alterar o texto não muda o horário de liberação.')
  group('Instalação',[
   ['installNote','Recomendação de instalação',120],
   ['install','Botão de instalação',32,1],['instructions','Botão de instruções',32,1],
   ['installed','Depois de instalar',120],['iosHelp','Instruções para iPhone e iPad',260,3],
   ['androidHelp','Instruções para Android',260,3],['desktopHelp','Instruções para computador',260,3]
  ])
  group('Primeira flor e passagem dos dias',[
   ['firstHint','Convite para abrir a primeira flor',36,1],['firstCaption','Legenda da primeira Polaroid',26,1],
   ['firstNote','Bilhete da apresentação',0,4],['nextPhoto','Botão abaixo da lembrança',30,1],
   ['calendar','Calendário da animação',30,1],['goldenHint','Convite para abrir a flor dourada',32,1]
  ],'Use {data} para mostrar o dia da cena. Deixe o bilhete vazio para usar a lembrança do álbum. O original fica preservado.')
  group('Carta da flor dourada',[
   ['heading','Cabeçalho',90],['greeting','Saudação',60,1],['letter','Texto da carta',0,10],
   ['photos','Botão das fotos',18,1],['nextLetter','Botão depois da carta',20,1]
  ],'Use {jardim} e {data} no cabeçalho. Uma linha em branco separa os parágrafos.')
  group('Passagem para o segundo jardim',[
   ['closing','Despedida do primeiro jardim'],['blankPage','Transição'],['newGarden','Chegada ao segundo jardim'],
   ['daily','Flor de cada dia'],['returnVisit','Convite para voltar'],['enter','Botão para entrar no jardim',30,1]
  ],'Use {jardim} no botão para mostrar o número do jardim. As duas últimas mensagens e o botão também aparecem nos próximos anos.')
  group('Toques e controles da apresentação',[
   ['advance','Instrução para avançar',36,1],['pause','Pausa',14,1],['resume','Retomada',14,1],
   ['skip','Atalho para pular',14,1],['repeat','Repetição',14,1],['explore','Exploração',22,1]
  ])
  group('Aniversários seguintes',[
   ['otherLetter','Texto das próximas cartas',0,8],['laterWelcome','Título de boas-vindas',80]
  ],'O cabeçalho e a saudação são os mesmos da primeira carta.')
  save(()=>{
   const messages=[],story={}
   for(const {key,field,section} of fields){
    const value=field.value.trim()
    if(field.required&&!value){
     section.open=true
     field.focus()
     status.textContent='Preencha o campo destacado antes de salvar.'
     field.setCustomValidity('Escreva um texto para este campo.')
     field.oninput=()=>field.setCustomValidity('')
     field.reportValidity()
     return
    }
    const text=['letter','otherLetter','firstNote','laterWelcome'].includes(key)?value:value.replace(/\s+/g,' ')
    if(typeof key==='number')messages[key]=text
    else story[key]=text
   }
   return {messages,story}
  })
  const restore=document.createElement('button')
  restore.textContent='Restaurar textos originais'
  restore.onclick=()=>{
   for(const {field,original} of fields){
    field.value=original
    field.setCustomValidity('')
   }
   status.textContent='Textos originais carregados. Salve para confirmar.'
  }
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
   editor.querySelector('p').textContent=typeof music==='string'?'Música do jardim':music?.name||'Melodia original do jardim'
   player.hidden=!music
   player.removeAttribute('src')
   if(music)player.src=typeof music==='string'?music:(musicUrl=URL.createObjectURL(music))
   player.load()
  }
  preview(settings.music)
  if(shared)editor.querySelector('label').append(' (até 4 MB)')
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
