const headers={'cache-control':'private, no-store','x-content-type-options':'nosniff'}
const reply=(data,status=200)=>Response.json(data,{status,headers})

export async function memories(request,bucket,prefix,photoPath='/api/photo/',notify){
 const index=prefix+'index.json'
 let record=await bucket.get(index)
 let items=record?await record.json():{}
 if(request.method==='GET')return reply({account:prefix,items:Object.values(items)})
 if(request.method!=='POST')return reply(null,405)
 if(request.headers.get('origin')!==new URL(request.url).origin||
    request.headers.get('x-jardim')!==prefix)return reply(null,403)
 if(Number(request.headers.get('content-length'))>24*1024*1024)return reply(null,413)
 const form=await request.formData()
 const year=Number(form.get('year')),i=Number(form.get('i'))
 const first=n=>(Date.UTC(2024+n,11,19)-Date.UTC(2025,11,19))/86400000
 const draft=form.get('text'),base=form.get('baseText')
 const files=form.getAll('photos')
 if(!Number.isInteger(year)||year<1||year>999||!Number.isInteger(i)||i<first(year)||i>first(year+1)||
    typeof draft!=='string'||draft.length>12000||files.some(f=>!/^image\/(png|jpeg|webp|gif|avif)$/.test(f.type)))return reply(null,400)
 const id=year+':'+i
 const revision=crypto.randomUUID()
 const uploaded=[]
 const photos=[]
 try{
  for(let attempt=0;attempt<3;attempt++){
   const old=items[id]
   let text=draft
   if((old?.revision||'')!==form.get('revision')){
    // Fotos são anexadas. Só há disputa se os dois bilhetes mudaram.
    if(!old||base===null)return reply({current:old},409)
    if(draft===base)text=old.text
    else if(old.text!==base&&old.text!==draft)return reply({current:old},409)
   }
   if(!text.trim()&&!files.length&&!old?.urls?.length)return reply(null,400)
   if(attempt===0)for(const file of files){
    const name=crypto.randomUUID()
    await bucket.put(prefix+name,await file.arrayBuffer(),{httpMetadata:{contentType:file.type}})
    uploaded.push(prefix+name)
    photos.push(photoPath+name)
   }
   const urls=[...(old?.urls||[]),...photos]
   const fresh=files.length>0||(!old?.hadNote&&!!text.trim())
   const item={year,i,text,urls,revision,hadNote:!!(old?.hadNote||text.trim()),updates:(old?.updates||0)+Number(fresh)}
   items[id]=item
   const result=await bucket.put(index,JSON.stringify(items),{onlyIf:record?{etagMatches:record.etag}:{etagDoesNotMatch:'*'}})
   if(!result){
    record=await bucket.get(index)
    if(!record)return reply(null,503)
    items=await record.json()
    if(items[id]?.revision!==revision)continue
   }
   uploaded.length=0
   if(fresh)notify?.('memory.added',{year,i,revision})
   return reply(item)
  }
  return reply(null,503)
 }finally{
  if(uploaded.length)await bucket.delete(uploaded)
 }
}

export default {
 async fetch(request,env){
  const {pathname}=new URL(request.url)
  const user=request.headers.get('oai-authenticated-user-id')
  if(!user)return reply(null,401)
  const prefix=encodeURIComponent(user)+'/'
  if(pathname==='/api/memories')return memories(request,env.BUCKET,prefix)
  if(/^\/api\/photo\/[a-f0-9-]{36}$/.test(pathname)){
   const image=await env.BUCKET.get(prefix+pathname.slice(11))
   if(!image)return reply(null,404)
   return new Response(image.body,{headers:{...headers,'content-type':image.httpMetadata.contentType}})
  }
  const asset=assets[pathname==='/'?'/index.html':pathname]
  if(!asset)return reply(null,404)
  return new Response(Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0)),{headers:{...headers,'content-type':asset[0]}})
 }
}
