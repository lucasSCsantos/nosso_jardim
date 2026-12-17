export function calendar(input,inline=false){
 const panel=document.createElement('div')
 panel.className='calendar'
 panel.innerHTML=`<button type="button" class="date-field"><i data-lucide="calendar-days"></i><span></span></button>
 <div class="month"><div class="month-bar">
 <button type="button" aria-label="Mês anterior">‹</button>
 <button type="button" aria-label="Escolher mês"></button>
 <button type="button" aria-label="Próximo mês">›</button></div>
 <div class="days"></div></div>`
 input.after(panel)
 const toggle=panel.firstElementChild,body=panel.lastElementChild
 const [prev,title,next]=body.querySelectorAll('button')
 const grid=body.lastElementChild
 const monthOf=value=>Number(value.slice(0,4))*12+Number(value.slice(5,7))-1
 const day=(month,d)=>new Date(Date.UTC(Math.floor(month/12),month%12,d))
 const name=m=>day(m,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'}).replace(/^./,c=>c.toUpperCase())
 let month
 function expand(open){
  body.hidden=!open
  toggle.setAttribute('aria-expanded',open)
 }
 toggle.hidden=inline
 toggle.onclick=()=>{refresh();expand(body.hidden)}
 expand(inline)
 prev.onclick=()=>show(month-1)
 next.onclick=()=>show(month+1)
 function choice(text,selected,choose){
  const button=document.createElement('button')
  button.type='button'
  button.textContent=text
  button.setAttribute('aria-pressed',selected)
  button.onclick=choose
  grid.append(button)
  return button
 }
 title.onclick=()=>{
  if(grid.classList.contains('months'))return show(month)
  grid.replaceChildren()
  grid.classList.add('months')
  for(let m=monthOf(input.min);m<=monthOf(input.max);m++){
   choice(name(m),m===month,()=>show(m)).dataset.month=day(m,1).toISOString().slice(0,7)
  }
 }
 function show(m){
  month=m
  prev.disabled=m<=monthOf(input.min)
  next.disabled=m>=monthOf(input.max)
  title.textContent=name(m)
  grid.classList.remove('months')
  grid.innerHTML=[...'DSTQQSS'].map(letter=>'<small>'+letter+'</small>').join('')
  for(let d=1;d<=day(m+1,0).getUTCDate();d++){
   const value=day(m,d).toISOString().slice(0,10)
   const button=choice(d,value===input.value,()=>{
    input.value=value
    input.dispatchEvent(new Event('change',{bubbles:true}))
    if(!inline){expand(false);toggle.focus()}
    else grid.querySelector('[aria-pressed=true]').focus({preventScroll:true})
   })
   button.dataset.day=value
   button.disabled=value<input.min||value>input.max
   if(d===1)button.style.gridColumnStart=day(m,1).getUTCDay()+1
  }
 }
 function refresh(){
  toggle.lastElementChild.textContent=input.value.split('-').reverse().join('/')
  show(monthOf(input.value))
 }
 input.addEventListener('change',refresh)
 input.addEventListener('boundschange',refresh)
 refresh()
}
