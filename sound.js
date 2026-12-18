const melody=[0,7,12,16,14,7,5,12,16,19,16,12,3,10,15,19,17,12,5,12,17,12,7]

export function gardenSound(music,update){
 const track=music?new Audio(typeof music==='string'?music:URL.createObjectURL(music)):null
 if(track)track.loop=true
 let context,timer,playing=false,custom=!!track,index=0,next=0
 function schedule(){
  const now=context.currentTime
  next=Math.max(next,now)
  while(next<now+1.4){
   const osc=context.createOscillator(),gain=context.createGain()
   osc.frequency.value=220*2**(melody[index]/12)
   gain.gain.setValueAtTime(0,next)
   gain.gain.linearRampToValueAtTime(.065,next+.05)
   gain.gain.exponentialRampToValueAtTime(.0001,next+2.8)
   osc.connect(gain).connect(context.destination)
   osc.start(next)
   osc.stop(next+3)
   index=(index+1)%melody.length
   next+=.45
  }
 }
 function resume(){
  if(!playing||document.hidden)return
  if(context?.state!=='running')context?.resume().catch(()=>{})
  if(custom){
   track.play().catch(error=>{
    if(!playing||document.hidden||error.name==='AbortError')return
    custom=false
    resume()
   })
  }else if(context&&!timer){
   schedule()
   timer=setInterval(schedule,400)
  }else if(!context)stop()
 }
 function suspend(){
  clearInterval(timer)
  timer=null
  track?.pause()
  context?.suspend().catch(()=>{})
 }
 function start(){
  if(playing)return
  try{context??=new AudioContext()}catch{ /* O arquivo de música ainda pode tocar. */ }
  playing=true
  resume()
  update(playing)
 }
 function stop(){
  playing=false
  suspend()
  update(false)
 }
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
 window.addEventListener('pagehide',suspend)
 window.addEventListener('pageshow',resume)
 return {start,refresh:()=>update(playing),toggle:()=>playing?stop():start()}
}
