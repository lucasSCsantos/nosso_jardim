import {ECDH} from 'node:crypto'
import * as webPush from 'web-push'
import {premiere} from './premiere.js'

// Apenas eventos internos podem escolher o conteúdo enviado aos aparelhos.
const events={
 'memory.added':()=>({
  title:'Nova lembrança no nosso jardim',
  body:'Abra o álbum para ver o que chegou.',
  url:'/?album=1'
 })
}

const path='push/registry.json'
const headers={'cache-control':'private, no-store'}
const reply=(data,status=200)=>Response.json(data,{status,headers})

function subscriptionOf(input){
 try{
  const {endpoint,keys:{auth,p256dh}}=input
  if(typeof endpoint!=='string'||endpoint.length>2048)return null
  const url=new URL(endpoint)
  if(url.protocol!=='https:'||url.port||url.username||url.password||url.hash||url.pathname==='/')return null
  // A API é pública. Nunca encaminhar uma requisição a um servidor arbitrário.
  const hosts=['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com']
  if(!hosts.includes(url.hostname)&&!url.hostname.endsWith('.notify.windows.com')&&!url.hostname.endsWith('.push.apple.com'))return null
  if(typeof auth!=='string'||typeof p256dh!=='string'||!/^[-_\w]{22}$/.test(auth)||!/^[-_\w]{87}$/.test(p256dh))return null
  ECDH.convertKey(Buffer.from(p256dh,'base64url'),'prime256v1')
  return {endpoint:url.href,keys:{auth,p256dh}}
 }catch{return null}
}

export function pushService(blob,send=webPush.sendNotification,now=Date.now){
 async function read(){
  const file=await blob.get(path,{access:'private',useCache:false})
  if(!file)return null
  return {etag:file.blob.etag,data:await new Response(file.stream).json()}
 }

 async function update(change){
  for(let attempt=0;attempt<4;attempt++){
   const current=await read()
   const data=current?.data||{...webPush.generateVAPIDKeys(),devices:[]}
   if(!change(data)&&current)return data
   try{
    await blob.put(path,JSON.stringify(data),{access:'private',contentType:'application/json',
     addRandomSuffix:false,...(current?{ifMatch:current.etag}:{allowOverwrite:false})})
    return data
   }catch(error){
    if(current&&!(error instanceof blob.BlobPreconditionFailedError))throw error
    if(!current&&!await read())throw error
   }
  }
  throw new Error('Conflito nas inscrições de push')
 }

 async function fetch(request){
  if(request.method==='GET'){
   const {publicKey}=await update(()=>false)
   return reply({publicKey})
  }
  if(!['POST','DELETE'].includes(request.method))return reply(null,405)
  if(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('x-jardim')!=='push')return reply(null,403)
  if(Number(request.headers.get('content-length'))>4096)return reply(null,413)
  const input=await request.json().catch(()=>null)
  const device=subscriptionOf(input?.subscription)
  if(!device)return reply(null,400)
  const result=await update(data=>{
   if(input.publicKey!==data.publicKey)return false
   const index=data.devices.findIndex(d=>d.endpoint===device.endpoint)
   if(request.method==='DELETE'){
    if(index<0||data.devices[index].keys.auth!==device.keys.auth)return false
    data.devices.splice(index,1)
   }else if(index<0){
    if(data.devices.length>=64)return false
    data.devices.push(device)
   }else{
    if(data.devices[index].keys.auth!==device.keys.auth||data.devices[index].keys.p256dh===device.keys.p256dh)return false
    data.devices[index]=device
   }
   return true
  })
  if(input.publicKey!==result.publicKey)return reply(null,409)
  if(request.method==='POST'&&!result.devices.some(d=>d.endpoint===device.endpoint&&d.keys.auth===device.keys.auth))return reply(null,409)
  return reply({ok:true})
 }

 async function notify(event,context){
  if(event==='memory.added'&&now()<premiere)return
  const payload=JSON.stringify(events[event](context))
  const registry=await read()
  if(!registry)return
  const {devices,publicKey,privateKey}=registry.data
  const expired=new Set()
  const options={TTL:86400,timeout:8000,vapidDetails:{subject:'https://nosso-jardim-eight.vercel.app',publicKey,privateKey}}
  await Promise.all(devices.map(async device=>{
   try{await send(device,payload,options)}
   catch(error){
    if([404,410].includes(error.statusCode))expired.add(device.endpoint)
    else console.warn('Falha de entrega do push',event,error.statusCode)
   }
  }))
  if(expired.size)await update(data=>{
   data.devices=data.devices.filter(d=>!expired.has(d.endpoint))
   return true
  })
 }
 return {fetch,notify}
}
