import {memories} from './private-worker.js'
import {defaults,storyDefaults} from './preferences.js'

const headers={'cache-control':'private, no-store','x-content-type-options':'nosniff'}
const status=code=>new Response(null,{status:code,headers})
const prefix='jardim/'
const validText=value=>typeof value==='string'&&value.trim().length>0&&value.length<=20000
function validChanges(changes){
 if(!changes||typeof changes!=='object'||Array.isArray(changes))return false
 const keys=Object.keys(changes)
 if(keys.length===1&&changes.music===null)return true
 if(keys.length===1&&changes.colors&&typeof changes.colors==='object'&&!Array.isArray(changes.colors)){
  return Object.entries(changes.colors).every(([year,color])=>/^[1-9]\d{0,2}$/.test(year)&&
   (color===null||typeof color==='string'&&/^#[a-f0-9]{6}$/i.test(color)))
 }
 const {messages,story}=changes
 return keys.length===2&&Array.isArray(messages)&&messages.length===defaults.length&&messages.every(validText)&&
  story&&Object.keys(story).length===Object.keys(storyDefaults).length&&
  Object.keys(storyDefaults).every(key=>validText(story[key])||key==='firstNote'&&story[key]==='')
}

async function preferences(request,bucket){
 const path=prefix+'settings.json'
 if(request.method!=='GET'&&request.method!=='POST')return status(405)
 if(request.method==='POST'&&(request.headers.get('origin')!==new URL(request.url).origin||
    request.headers.get('x-jardim')!=='settings'))return status(403)
 const record=await bucket.get(path)
 const current=record?await record.json():{revision:''}
 if(request.method==='GET')return Response.json(current,{headers})
 const form=await request.formData().catch(()=>null)
 if(!form)return status(400)
 if(form.get('revision')!==current.revision)return status(409)
 const file=form.get('music')
 const revision=crypto.randomUUID()
 let changes
 if(file){
  if(!file.size||file.size>4000000||!/^audio\/(mpeg|mp3|mp4|aac|ogg|wav|x-wav|webm|flac|x-m4a)$/.test(file.type))return status(400)
  await bucket.put(prefix+'music/'+revision,await file.arrayBuffer(),{httpMetadata:{contentType:file.type}})
  changes={music:revision}
 }else{
  const raw=form.get('changes')
  if(typeof raw!=='string'||raw.length>150000)return status(400)
  try{changes=JSON.parse(raw)}catch{return status(400)}
  if(!validChanges(changes))return status(400)
 }
 const next={...current,...changes,revision}
 const saved=await bucket.put(path,JSON.stringify(next),{onlyIf:record?{etagMatches:record.etag}:{etagDoesNotMatch:'*'}})
 if(!saved){
  if(file)await bucket.delete([prefix+'music/'+revision])
  return status(409)
 }
 if(current.music&&next.music!==current.music)await bucket.delete([prefix+'music/'+current.music]).catch(()=>{})
 return Response.json(next,{headers})
}

export function sharedAlbum({get,put,del,BlobPreconditionFailedError},notify){
 const bucket={
  async get(path){
   // A gravação condicional precisa do ETag original, sem transformação por compressão.
   const data=await get(path,{access:'private',useCache:false,headers:{'accept-encoding':'identity'}})
   if(!data)return null
   return {etag:data.blob.etag,json:()=>new Response(data.stream).json()}
  },
  async put(path,body,options){
   const ifMatch=options.onlyIf?.etagMatches
   try{
    return await put(path,body,{access:'private',addRandomSuffix:false,
     contentType:options.httpMetadata?.contentType||'application/json',
     ...(ifMatch?{ifMatch}:{allowOverwrite:false})})
   }catch(error){
    if(error instanceof BlobPreconditionFailedError)return null
    if(options.onlyIf?.etagDoesNotMatch){
     const current=await this.get(path)
     if(current)return JSON.stringify(await current.json())===body?current:null
    }
    throw error
   }
  },
  delete:paths=>del(paths)
 }

 return {
  async fetch(request){
   if(!process.env.BLOB_STORE_ID&&!process.env.BLOB_READ_WRITE_TOKEN)return status(503)
   const url=new URL(request.url)
   if(url.searchParams.has('settings'))return preferences(request,bucket)
   const music=url.searchParams.has('music')
   const photo=url.searchParams.get(music?'music':'photo')
   if(photo!==null){
    if(request.method!=='GET'||!/^[a-f0-9-]{36}$/.test(photo))return status(404)
    const data=await get(prefix+(music?'music/':'')+photo,{access:'private'})
    if(!data)return status(404)
    return new Response(data.stream,{headers:{...headers,'content-type':data.blob.contentType}})
   }
   return memories(request,bucket,prefix,'/api/memories?photo=',notify)
  }
 }
}
