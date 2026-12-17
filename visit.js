import {paint} from './sky'
import {gardenTheme} from './themes'
const premiere=Date.parse('2026-12-19T18:00:00-03:00')
const messages=[
 'Há um ano, eu te fiz uma pergunta.',
 'Desde aquele sim, até os dias mais comuns ganharam outra cor.',
 'Guardei uma flor para cada dia nosso.',
 'Vamos ver do início?'
]

export function revealControl(control){
 control.hidden=false
 const opacity=control.matches(':disabled')?getComputedStyle(control).opacity:1
 control.animate([{opacity:0},{opacity}],{
  duration:matchMedia('(prefers-reduced-motion: reduce)').matches?200:700,easing:'ease-in-out'
 })
}

export async function introduceGarden(year,enter){
 const theme=gardenTheme(year)
 const welcome=document.createElement('dialog')
 welcome.className='year-welcome'
 welcome.setAttribute('aria-label','Boas-vindas ao '+year+'º jardim')
 welcome.style.setProperty('--welcome-paper',theme.paper)
 welcome.innerHTML='<canvas class="year-sky" aria-hidden="true"></canvas><img src="/192.png" alt=""><h2>Um novo jardim <br>começa agora.</h2><p>Todos os dias, uma nova flor vai nascer aqui.</p><p>Volte quando quiser para acompanhar cada brotinho crescer e se abrir.</p><button class="action" hidden>Entrar no '+year+'º jardim</button>'
 paint(welcome.querySelector('canvas'),theme)
 document.body.append(welcome)
 const button=welcome.querySelector('button')
 welcome.showModal()
 revealControl(welcome)
 const timer=setTimeout(()=>{revealControl(button);button.focus({preventScroll:true})},2800)
 const proceed=await new Promise(resolve=>{
  button.onclick=()=>resolve(true)
  welcome.oncancel=event=>{event.preventDefault();resolve(false)}
 })
 clearTimeout(timer)
 button.disabled=true
 if(proceed){
  enter()
  await welcome.animate([{opacity:1},{opacity:0}],{
   duration:matchMedia('(prefers-reduced-motion: reduce)').matches?200:700,easing:'ease-in-out',fill:'forwards'
  }).finished
 }
 welcome.close()
 welcome.remove()
 if(proceed)document.querySelector('#garden').focus({preventScroll:true})
}

async function introduction(welcome){
 const button=document.createElement('button')
 welcome.querySelector('#waiting').replaceWith(button)
 welcome.hidden=false
 for(const message of messages){
  button.disabled=true
  button.classList.remove('leaving','ready')
  button.replaceChildren()
  const text=document.createElement('strong')
  for(const [i,word] of message.split(' ').entries()){
   const part=document.createElement('span')
   part.textContent=word+' '
   part.style.animationDelay=i*55+'ms'
   text.append(part)
  }
  button.append(text)
  const hint=document.createElement('span')
  hint.className='touch-hint'
  hint.textContent='Toque para continuar'
  hint.hidden=true
  button.append(hint)
  await new Promise(resolve=>setTimeout(resolve,Math.max(2200,message.split(' ').length*280)))
  revealControl(hint)
  button.disabled=false
  button.classList.add('ready')
  await new Promise(resolve=>button.onclick=resolve)
  button.onclick=null
  button.disabled=true
  if(message===messages.at(-1))return
  button.classList.add('leaving')
  await new Promise(resolve=>setTimeout(resolve,220))
 }
}

function rehearsalControls(){
 const panel=document.createElement('details')
 panel.id='rehearsal'
 panel.innerHTML='<summary>Ensaio</summary><button>Reiniciar primeira visita</button><button>Sair do ensaio</button>'
 const [restart,exit]=panel.querySelectorAll('button')
 restart.onclick=()=>{
  localStorage.removeItem('introductionSeen')
  location.replace('?ensaio=1')
 }
 exit.onclick=()=>location.replace(location.pathname)
 document.body.append(panel)
}

export async function firstVisit(welcome){
 const mode=new URLSearchParams(location.search).get('ensaio')
 const simulate=mode==='1'
 const prepare=mode==='preparar'
 if(simulate||prepare)rehearsalControls()
 const now=simulate?()=>premiere:Date.now
 if(!prepare&&now()<premiere){
  welcome.hidden=false
  await new Promise(resolve=>{
   function check(){
    if(Date.now()<premiere)return
    clearInterval(timer)
    window.removeEventListener('pageshow',check)
    window.removeEventListener('focus',check)
    document.removeEventListener('visibilitychange',check)
    resolve()
   }
   const timer=setInterval(check,1000)
   window.addEventListener('pageshow',check)
   window.addEventListener('focus',check)
   document.addEventListener('visibilitychange',check)
  })
 }
 const replay=simulate||(!prepare&&!localStorage.introductionSeen)
 if(replay){
  document.body.classList.add('entering')
  await introduction(welcome)
  if(!simulate)localStorage.introductionSeen='1'
 }
 else welcome.remove()
 return {now,replay}
}

export function playYear(field,days,date,finish,readLetter,firstPhoto){
 document.body.append(document.querySelector('#yearScene').content.cloneNode(true))
 const panel=document.querySelector('#replay')
 const [pause,skip,repeat,explore]=panel.querySelectorAll('.dock button')
 const dock=panel.querySelector('.dock')
 const time=panel.querySelector('time')
 const letter=panel.querySelector('#readLetter')
 const firstFlower=panel.querySelector('#firstFlower')
 const flowerHint=panel.querySelector('#flowerHint')
 const continueStory=panel.querySelector('#continueStory')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const duration=20000
 const firstHold=1800,bloomDuration=2600,bloomStart=duration-bloomDuration
 let elapsed=0,started,frame,paused,guided=true,birthFrame,hintTimer
 document.body.classList.add('playing')
 field.beginYear(days,firstFlower)
 function show(){
  // Uma pausa na primeira flor e uma aproximação final da dourada.
  const phase=Math.max(0,Math.min(1,(elapsed-firstHold)/(bloomStart-firstHold)))
  const index=Math.floor(phase*(days-1))
  const sunset=Math.max(0,(elapsed-13000)/7000)
  panel.style.setProperty('--sunset',sunset)
  time.textContent=date(index)
  field.reveal(index,elapsed/duration,Math.max(0,(elapsed-bloomStart)/bloomDuration))
 }
 function end(){
  if(guided)return
  cancelAnimationFrame(frame)
  elapsed=duration
  show()
  pause.hidden=skip.hidden=true
  repeat.hidden=reduced.matches
  explore.hidden=false
  revealControl(dock)
  revealControl(letter)
  letter.focus({preventScroll:true})
 }
 function tick(){
  const now=performance.now()
  elapsed+=now-started
  started=now
  if(elapsed>=duration)return end()
  show()
  frame=requestAnimationFrame(tick)
 }
 function resume(){
  if(guided||paused||document.hidden||elapsed>=duration)return
  started=performance.now()
  tick()
 }
 function stop(){
  if(guided||elapsed>=duration)return
  cancelAnimationFrame(frame)
  if(started!=null)elapsed+=performance.now()-started
  started=null
  if(elapsed>=duration)end()
 }
 function visibility(){
  if(document.hidden)stop()
  else resume()
 }
 function start(){
  guided=false
  clearTimeout(hintTimer)
  flowerHint.hidden=true
  cancelAnimationFrame(birthFrame)
  firstFlower.remove()
  continueStory.hidden=true
  panel.classList.remove('discovering')
  if(reduced.matches)return end()
  elapsed=0
  paused=false
  repeat.hidden=explore.hidden=letter.hidden=true
  pause.hidden=skip.hidden=false
  revealControl(dock)
  pause.textContent='Pausar'
  pause.focus({preventScroll:true})
  resume()
 }
 pause.onclick=()=>{
  paused=!paused
  pause.textContent=paused?'Retomar':'Pausar'
  if(paused)stop()
  else resume()
 }
 skip.onclick=end
 repeat.onclick=start
 firstFlower.onclick=()=>{
  if(firstFlower.disabled)return
  clearTimeout(hintTimer)
  flowerHint.hidden=true
  firstFlower.classList.remove('inviting')
  firstPhoto(advance=>{
   firstFlower.remove()
   if(advance)return start()
   revealControl(continueStory)
   continueStory.focus({preventScroll:true})
  })
 }
 flowerHint.onclick=()=>firstFlower.click()
 continueStory.onclick=start
 letter.onclick=()=>readLetter(1,()=>explore.click())
 explore.onclick=()=>{
  document.removeEventListener('visibilitychange',visibility)
  reduced.removeEventListener('change',end)
  document.body.classList.remove('playing')
  cancelAnimationFrame(birthFrame)
  clearTimeout(hintTimer)
  panel.remove()
  finish()
  document.querySelector('#garden').focus({preventScroll:true})
 }
 document.addEventListener('visibilitychange',visibility)
 reduced.addEventListener('change',end)
 panel.classList.add('discovering')
 panel.style.setProperty('--sunset',0)
 pause.hidden=skip.hidden=repeat.hidden=explore.hidden=true
 time.textContent=date(0)
 firstFlower.hidden=false
 firstFlower.disabled=true
 const born=performance.now()
 function sprout(now){
  const growth=reduced.matches?1:Math.max(0,Math.min(1,(now-born-450)/1100))
  field.reveal(growth>0?0:-1,0,0,1-Math.pow(1-growth,3))
  if(growth<1)birthFrame=requestAnimationFrame(sprout)
  else{
   firstFlower.disabled=false
   firstFlower.classList.add('inviting')
   revealControl(firstFlower)
   firstFlower.focus({preventScroll:true})
   hintTimer=setTimeout(()=>revealControl(flowerHint),6000)
  }
 }
 sprout(born)
 const welcome=document.querySelector('#welcome')
 if(welcome){
  welcome.inert=true
  const transition={
   duration:reduced.matches?200:700,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'
  }
  const arrivals=[document.querySelector('#garden'),time].map(node=>node.animate([{opacity:0},{opacity:1}],transition))
  welcome.animate([{opacity:1},{opacity:0}],transition).finished.then(()=>{
   welcome.remove()
   document.body.classList.remove('entering')
   arrivals.forEach(animation=>animation.cancel())
  })
 }
}
