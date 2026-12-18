import {createElement,Paperclip} from 'lucide'

async function readable(file){
 const image=new Image()
 const url=URL.createObjectURL(file)
 try{
  image.src=url
  await image.decode()
  return true
 }catch{
  return false
 }finally{
  URL.revokeObjectURL(url)
 }
}

export async function preparePhoto(file){
 // Copie os bytes enquanto o seletor do celular ainda dá acesso ao arquivo.
 const bytes=await file.arrayBuffer()
 const copy=new File([bytes],file.name,{type:file.type,lastModified:file.lastModified})
 const brand=String.fromCharCode(...new Uint8Array(bytes,0,Math.min(12,bytes.byteLength))).slice(4)
 if(!/^ftyp(hei[csxm]|mif1|msf1)/.test(brand)){
  if(await readable(copy))return copy
  throw new Error('Formato ilegível')
 }
 const {heicTo}=await import('heic-to')
 const jpeg=await heicTo({blob:copy,type:'image/jpeg',quality:.94})
 if(!jpeg||!await readable(jpeg))throw new Error('Conversão inválida')
 return new File([jpeg],file.name+'.jpg',{type:'image/jpeg',lastModified:file.lastModified})
}

export async function fitUpload(file,limit){
 if(file.size<=limit&&/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type))return file
 const image=await createImageBitmap(file)
 try{
  const canvas=document.createElement('canvas')
  const longest=Math.max(image.width,image.height)
  for(let side=Math.min(longest,2560);;side*=.75){
   canvas.width=Math.max(1,Math.round(image.width*side/longest))
   canvas.height=Math.max(1,Math.round(image.height*side/longest))
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.88))
   if(blob.size<=limit||side<=900)return new File([blob],'foto',{type:blob.type})
  }
 }finally{image.close()}
}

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
