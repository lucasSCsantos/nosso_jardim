const premiere=Date.parse('2026-12-19T18:00:00-03:00')
const messages=[
 'Há um ano, eu te fiz uma pergunta.',
 'Desde aquele sim, até os dias mais comuns ganharam outra cor.',
 'Guardei uma flor para cada dia nosso.'
]

async function introduction(welcome){
 const button=document.createElement('button')
 welcome.querySelector('#waiting').replaceWith(button)
 welcome.hidden=false
 for(const message of messages){
  button.innerHTML='<strong>'+message+'</strong><span>Toque para continuar</span>'
  await new Promise(resolve=>button.onclick=resolve)
 }
 button.className='action'
 button.textContent='Ver do início'
 await new Promise(resolve=>button.onclick=resolve)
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
  await introduction(welcome)
  if(!simulate)localStorage.introductionSeen='1'
 }
 welcome.remove()
 return {now,replay}
}

export function playYear(field,days,date,finish,readLetter){
 document.body.append(document.querySelector('#yearScene').content.cloneNode(true))
 const panel=document.querySelector('#replay')
 const [pause,skip,repeat,explore]=panel.querySelectorAll('.dock button')
 const time=panel.querySelector('time')
 const letter=panel.querySelector('#readLetter')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const duration=20000
 const firstHold=1800,bloomDuration=2600,bloomStart=duration-bloomDuration
 let elapsed,started,frame,paused
 document.body.classList.add('playing')
 field.beginYear(days)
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
  cancelAnimationFrame(frame)
  elapsed=duration
  show()
  pause.hidden=skip.hidden=true
  repeat.hidden=reduced.matches
  explore.hidden=letter.hidden=false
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
  if(paused||document.hidden||elapsed>=duration)return
  started=performance.now()
  tick()
 }
 function stop(){
  if(elapsed>=duration)return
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
  if(reduced.matches)return end()
  elapsed=0
  paused=false
  repeat.hidden=explore.hidden=letter.hidden=true
  pause.hidden=skip.hidden=false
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
 letter.onclick=()=>readLetter(1,()=>explore.click())
 explore.onclick=()=>{
  document.removeEventListener('visibilitychange',visibility)
  reduced.removeEventListener('change',end)
  document.body.classList.remove('playing')
  panel.remove()
  finish()
  document.querySelector('#garden').focus({preventScroll:true})
 }
 document.addEventListener('visibilitychange',visibility)
 reduced.addEventListener('change',end)
 start()
}
