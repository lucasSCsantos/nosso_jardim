import {paint} from './sky'
import {startOpening} from './openings'
import {gardenTheme} from './themes'
import {premiere} from './premiere.js'
import {settings,storyText} from './preferences'
let presentationComplete=false
let rehearsal=false

export function revealControl(control){
 control.hidden=false
 const opacity=control.matches(':disabled')?getComputedStyle(control).opacity:1
 control.animate([{opacity:0},{opacity}],{
  duration:matchMedia('(prefers-reduced-motion: reduce)').matches?200:700,easing:'ease-in-out'
 })
}

async function crossGarden(field){
 const story=settings.story
 const messages=[story.closing,story.blankPage,story.newGarden,story.daily,story.returnVisit]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const panel=document.createElement('dialog')
 panel.className='crossing'
 panel.setAttribute('aria-label','Passagem para o segundo jardim')
 panel.innerHTML='<strong aria-live="polite"></strong><button class="skip" hidden></button><button class="touch-hint" hidden></button>'
 const title=panel.querySelector('strong')
 const skip=panel.querySelector('.skip'),next=panel.querySelector('.touch-hint')
 skip.textContent=story.skip
 const sky=document.createElement('canvas')
 paint(sky,gardenTheme(2))
 const trip=field.beginCrossing()
 document.body.append(panel)
 document.body.classList.add('crossing-active')
 panel.showModal()
 let frame,timer,position=0
 function move(progress){
  if(!sky.isConnected&&progress>=.5)document.querySelector('#sky').after(sky)
  document.body.style.setProperty('--sunset-left',Math.max(0,1-2*progress))
  panel.style.setProperty('--flash',reduced.matches?0:Math.min(1,Math.max(0,1.25-Math.abs(progress-.5)*9))**2)
  trip.move(progress)
  position=progress
 }
 function animate(duration,update,done){
  const start=performance.now()
  function tick(now){
   const t=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/duration))
   update(t)
   if(t<1)frame=requestAnimationFrame(tick)
   else done()
  }
  tick(start)
 }
 try{
  for(let i=0;i<messages.length;i++){
   const last=i===messages.length-1
   if(i===3){
    panel.classList.add('arrival')
    panel.setAttribute('aria-label','Boas-vindas ao 2º jardim')
   }
   title.textContent=messages[i]
   revealControl(title)
   next.hidden=true
   next.textContent=last?storyText('enter',2):story.advance
   skip.hidden=!presentationComplete||i>=3
   const action=await new Promise(resolve=>{
    panel.oncancel=e=>{e.preventDefault();resolve('cancel')}
    panel.onclick=e=>{
     if(e.target===skip&&!skip.hidden)resolve('skip')
     else if(!next.hidden&&(!last||e.target===next))resolve('next')
    }
    const ready=()=>{
     revealControl(next)
     next.focus({preventScroll:true})
    }
    const reading=Math.max(2200,messages[i].split(' ').length*280)
    if(i<3){
     // Cada pausa fica fora do clarão que encobre a troca dos jardins.
     const from=position,to=[.25,.36,1][i]
     animate([3100,2300,4100][i],t=>move(from+(to-from)*t*t*(3-2*t)),()=>{
      if(i===2)trip.hold()
      if(reduced.matches)timer=setTimeout(ready,reading)
      else ready()
     })
    }else timer=setTimeout(ready,reading)
   })
   cancelAnimationFrame(frame)
   clearTimeout(timer)
   panel.onclick=null
   if(action==='cancel')return false
   if(action==='skip'){
    move(1)
    trip.hold()
    i=2
   }
  }
  panel.oncancel=e=>e.preventDefault()
  next.hidden=title.hidden=true
  await new Promise(resolve=>animate(2300,t=>{
   panel.style.opacity=1-Math.min(1,t*3)
   trip.retreat(t)
  },resolve))
  return true
 }finally{
  panel.close()
  panel.remove()
  document.body.classList.remove('crossing-active')
  document.body.style.removeProperty('--sunset-left')
  sky.remove()
  trip.finish()
 }
}

export async function introduceGarden(year,field,enter){
 if(year===2){
  if(await crossGarden(field)){
   const fade=!matchMedia('(prefers-reduced-motion: reduce)').matches
   if(fade)document.body.classList.add('waiting-hud')
   enter()
   presentationComplete=true
   if(!rehearsal)localStorage.introductionSeen='complete'
   // Primeiro pintar o jardim na posição final, ainda sem os controles.
   if(fade)requestAnimationFrame(()=>requestAnimationFrame(()=>{
    document.body.classList.remove('waiting-hud')
    document.querySelectorAll('header,main,aside,footer,#pins,#stage,#rehearsal,.proto-picker').forEach(node=>{
     node.animate([{opacity:0},{opacity:1}],{duration:1200,easing:'ease-in-out',fill:'backwards'})
    })
   }))
   document.querySelector('#garden').focus({preventScroll:true})
  }
  return
 }
 const theme=gardenTheme(year)
 const welcome=document.createElement('dialog')
 welcome.className='year-welcome'
 welcome.setAttribute('aria-label','Boas-vindas ao '+year+'º jardim')
 welcome.style.setProperty('--welcome-paper',theme.paper)
 welcome.innerHTML='<canvas class="year-sky" aria-hidden="true"></canvas><img src="/192.png" alt=""><h2></h2><p></p><p></p><button class="action" hidden></button>'
 welcome.querySelector('h2').textContent=settings.story.laterWelcome
 const [daily,returnVisit]=welcome.querySelectorAll('p')
 daily.textContent=settings.story.daily
 returnVisit.textContent=settings.story.returnVisit
 welcome.querySelector('button').textContent=storyText('enter',year)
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

async function introduction(welcome,field,days){
 const move=startOpening(field,days)
 const button=document.createElement('button')
 welcome.replaceChildren(button)
 welcome.classList.add('opening')
 welcome.hidden=false
 for(const [index,message] of settings.messages.entries()){
  const travel=move(index)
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
  hint.textContent=settings.story.advance
  hint.hidden=true
  button.append(hint)
  await new Promise(resolve=>setTimeout(resolve,Math.max(travel,2200,message.split(' ').length*280)))
  revealControl(hint)
  button.disabled=false
  button.classList.add('ready')
  await new Promise(resolve=>button.onclick=resolve)
  button.onclick=null
  button.disabled=true
  if(index===settings.messages.length-1)return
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

async function waitForPremiere(welcome){
 const story=settings.story
 welcome.querySelector('#untilPremiere p').textContent=story.waitingDate
 welcome.querySelector('#untilPremiere small').textContent=story.waitingZone
 const digits=welcome.querySelectorAll('#countdown b')
 const units=[story.days,story.hours,story.minutes,story.seconds]
 digits.forEach((digit,i)=>digit.nextElementSibling.textContent=units[i])
 await new Promise(resolve=>{
  let timer
  function update(){
   clearTimeout(timer)
   const remaining=premiere-Date.now()
   if(remaining<=0){
    window.removeEventListener('pageshow',update)
    window.removeEventListener('focus',update)
    document.removeEventListener('visibilitychange',update)
    resolve()
    return
   }
   const seconds=Math.ceil(remaining/1000)
   const values=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60]
   digits.forEach((digit,i)=>{
    const value=String(values[i]).padStart(2,'0')
    if(digit.textContent!==value)digit.textContent=value
   })
   timer=setTimeout(update,remaining%1000||1000)
  }
  window.addEventListener('pageshow',update)
  window.addEventListener('focus',update)
  document.addEventListener('visibilitychange',update)
  update()
 })
}

export async function firstVisit(welcome,mountGarden,days,installer,sound){
 const params=new URLSearchParams(location.search)
 const mode=params.get('ensaio')
 const simulate=mode==='1'
 const albumLink=import.meta.env.MODE==='shared'&&params.get('album')==='1'
 const earlyLink=albumLink&&Date.now()<premiere
 if(earlyLink)history.replaceState(null,'',location.pathname)
 const prepare=mode==='preparar'||(albumLink&&!earlyLink)
 rehearsal=simulate||mode==='preparar'
 presentationComplete=!simulate&&localStorage.introductionSeen==='complete'
 if(rehearsal)rehearsalControls()
 const now=simulate?()=>premiere:Date.now
 const replay=simulate||(!prepare&&!localStorage.introductionSeen)
 const waited=!prepare&&now()<premiere
 if(replay||waited){
  const title=welcome.querySelector('h1')
  if(title.textContent!==settings.story.waitingTitle)title.textContent=settings.story.waitingTitle
  installer.show(settings.story)
  welcome.hidden=false
  if(waited)await waitForPremiere(welcome)
  welcome.querySelector('#untilPremiere').hidden=true
  if(replay){
   const begin=welcome.querySelector('#beginStory')
   begin.textContent=settings.story.begin
   begin.hidden=false
   await new Promise(resolve=>begin.addEventListener('click',()=>{
    sound.start()
    resolve()
   },{once:true}))
  }
 }
 installer.dispose()
 const field=mountGarden()
 if(replay){
  document.body.classList.add('entering')
  await introduction(welcome,field,days)
 }
 else welcome.remove()
 return {now,replay,waited}
}

export function playYear(field,days,date,finish,readLetter,firstPhoto,photoReady){
 document.body.append(document.querySelector('#yearScene').content.cloneNode(true))
 const panel=document.querySelector('#replay')
 const [pause,skip,repeat,explore]=panel.querySelectorAll('.dock button')
 const dock=panel.querySelector('.dock')
 const time=panel.querySelector('time')
 const letter=panel.querySelector('#readLetter')
 const letterHint=letter.querySelector('span')
 const welcome=document.querySelector('#welcome')
 let dockTimer
 const firstFlower=panel.querySelector('#firstFlower')
 const flowerHint=panel.querySelector('#flowerHint')
 const story=settings.story
 flowerHint.textContent=story.firstHint
 letterHint.textContent=story.goldenHint
 skip.textContent=story.skip
 repeat.textContent=story.repeat
 explore.textContent=story.explore
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const duration=20000
 const retreatDuration=2600,bloomDuration=2600,bloomStart=duration-bloomDuration
 let elapsed=0,started,frame,paused,guided=true,isolationFrame,hintTimer
 document.body.classList.add('playing')
 field.beginYear(days,firstFlower)
 function show(){
  // O calendário só avança depois que a câmera chega à vista frontal.
  const phase=Math.max(0,Math.min(1,(elapsed-retreatDuration)/(bloomStart-retreatDuration)))
  const index=Math.floor(phase*(days-1))
  const sunset=Math.max(0,(elapsed-13000)/7000)
  const retreat=Math.min(1,elapsed/retreatDuration)
  panel.style.setProperty('--sunset',sunset)
  time.textContent=storyText('calendar',1,date(index))
  field.reveal(index,elapsed/duration,Math.max(0,(elapsed-bloomStart)/bloomDuration),retreat)
 }
 function end(){
  if(guided||!letter.hidden)return
  cancelAnimationFrame(frame)
  elapsed=duration
  show()
  pause.hidden=skip.hidden=true
  dock.hidden=true
  revealControl(letter)
  letter.focus({preventScroll:true})
  if(presentationComplete)dockTimer=setTimeout(()=>{
   repeat.hidden=reduced.matches
   explore.hidden=false
   revealControl(dock)
  },3500)
  hintTimer=setTimeout(()=>revealControl(letterHint),6000)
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
  cancelAnimationFrame(isolationFrame)
  firstFlower.remove()
  clearTimeout(dockTimer)
  repeat.hidden=explore.hidden=letter.hidden=letterHint.hidden=dock.hidden=true
  elapsed=0
  paused=false
  if(reduced.matches)return end()
  if(presentationComplete){
   pause.hidden=skip.hidden=false
   revealControl(dock)
   pause.textContent=story.pause
   pause.focus({preventScroll:true})
  }
  resume()
 }
 pause.onclick=()=>{
  paused=!paused
  pause.textContent=paused?story.resume:story.pause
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
  firstPhoto(start)
 }
 flowerHint.onclick=()=>firstFlower.click()
 letter.onclick=()=>{
  clearTimeout(hintTimer)
  letterHint.hidden=true
  readLetter(1,leavePresentation)
 }
 explore.onclick=leavePresentation
 function leavePresentation(){
  document.removeEventListener('visibilitychange',visibility)
  reduced.removeEventListener('change',end)
  document.body.classList.remove('playing')
  cancelAnimationFrame(isolationFrame)
  clearTimeout(hintTimer)
  clearTimeout(dockTimer)
  panel.remove()
  finish()
  document.querySelector('#garden').focus({preventScroll:true})
 }
 document.addEventListener('visibilitychange',visibility)
 reduced.addEventListener('change',end)
 panel.style.setProperty('--sunset',0)
 pause.hidden=skip.hidden=repeat.hidden=explore.hidden=true
 time.textContent=storyText('calendar',1,date(0))
 firstFlower.hidden=false
 firstFlower.disabled=true
 const isolationStart=performance.now()
 async function isolate(now){
  const progress=reduced.matches||!welcome?1:Math.min(1,(now-isolationStart)/1600)
  panel.style.setProperty('--date-glow',1-progress*progress*(3-2*progress))
  field.isolateFirst(progress)
  if(progress<1)isolationFrame=requestAnimationFrame(isolate)
  else{
   // Não prenda a apresentação se a conexão parar de responder.
   if(photoReady)await Promise.race([photoReady,new Promise(resolve=>setTimeout(resolve,5000))])
   firstFlower.disabled=false
   firstFlower.classList.add('inviting')
   revealControl(firstFlower)
   firstFlower.focus({preventScroll:true})
   hintTimer=setTimeout(()=>revealControl(flowerHint),6000)
  }
 }
 isolate(isolationStart)
 if(welcome){
  welcome.inert=true
  const transition={duration:reduced.matches?200:1050,easing:'ease-in-out',fill:'forwards'}
  const arrival=time.animate([{opacity:0},{opacity:0,offset:.48},{opacity:1}],transition)
  welcome.animate([{opacity:1},{opacity:0,offset:.44},{opacity:0}],transition).finished.then(()=>{
   welcome.remove()
   document.body.classList.remove('entering')
   arrival.cancel()
  })
 }
}
