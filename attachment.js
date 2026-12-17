import {createElement,Paperclip} from 'lucide'

export function attachment(input,prompt){
 const field=document.createElement('span')
 field.className='attachment'
 const description=document.createElement('span')
 description.setAttribute('aria-live','polite')
 field.append(createElement(Paperclip),description)
 input.before(field)
 field.append(input)
 input.setAttribute('aria-label',prompt)
 function update(){
  const files=input.files
  description.textContent=files.length>1?files.length+' fotos selecionadas':files[0]?.name||prompt
 }
 input.addEventListener('change',update)
 update()
}
