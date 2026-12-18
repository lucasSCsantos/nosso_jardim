import {memories} from './private-worker.js'

const headers={'cache-control':'private, no-store','x-content-type-options':'nosniff'}
const status=code=>new Response(null,{status:code,headers})
const prefix='jardim/'
export function sharedAlbum({get,put,del,BlobPreconditionFailedError}){
 const bucket={
  async get(path){
   const data=await get(path,{access:'private',useCache:false})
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
   const photo=url.searchParams.get('photo')
   if(photo!==null){
    if(request.method!=='GET'||!/^[a-f0-9-]{36}$/.test(photo))return status(404)
    const data=await get(prefix+photo,{access:'private'})
    if(!data)return status(404)
    return new Response(data.stream,{headers:{...headers,'content-type':data.blob.contentType}})
   }
   return memories(request,bucket,prefix,'/api/memories?photo=')
  }
 }
}
