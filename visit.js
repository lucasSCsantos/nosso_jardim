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
 if(simulate||(!prepare&&!localStorage.introductionSeen)){
  await introduction(welcome)
  if(!simulate)localStorage.introductionSeen='1'
 }
 welcome.remove()
 return now
}
