// O convite pode chegar antes de o IndexedDB terminar de carregar.
export function installation(welcome){
 const display=matchMedia('(display-mode: standalone)')
 const panel=welcome.querySelector('#installation')
 const button=panel.querySelector('button')
 const help=panel.querySelector('#installHelp')
 let pending,story,installed=false
 function render(){
  if(!story)return
  panel.hidden=display.matches||navigator.standalone===true
  panel.querySelector('.install-note').textContent=installed?story.installed:story.installNote
  button.hidden=installed
  button.querySelector('span').textContent=pending?story.install:story.instructions
  help.hidden=true
  if(pending)button.removeAttribute('aria-expanded')
  else button.setAttribute('aria-expanded','false')
 }
 function offer(event){
  event.preventDefault()
  pending=event
  render()
 }
 function complete(){
  installed=true
  pending=null
  render()
 }
 window.addEventListener('beforeinstallprompt',offer)
 window.addEventListener('appinstalled',complete)
 display.addEventListener('change',render)
 button.onclick=async()=>{
  if(!pending){
   help.hidden=!help.hidden
   button.setAttribute('aria-expanded',String(!help.hidden))
   return
  }
  const invitation=pending
  pending=null
  button.disabled=true
  try{
   await invitation.prompt()
   if((await invitation.userChoice).outcome==='accepted')complete()
  }catch{
   // Alguns navegadores retiram a oferta enquanto a página está aberta.
   render()
   help.hidden=false
   button.setAttribute('aria-expanded','true')
   return
  }finally{button.disabled=false}
  render()
 }
 return {
  show(text){
   story=text
   const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
   help.textContent=ios?story.iosHelp:/Android/.test(navigator.userAgent)?story.androidHelp:story.desktopHelp
   render()
  },
  dispose(){
   window.removeEventListener('beforeinstallprompt',offer)
   window.removeEventListener('appinstalled',complete)
   display.removeEventListener('change',render)
   pending=null
   button.onclick=null
  }
 }
}
