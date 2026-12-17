export const defaults=[
 'Há um ano, eu te fiz uma pergunta.',
 'Desde aquele sim, até os dias mais comuns ganharam outra cor.',
 'Guardei uma flor para cada dia nosso.',
 'Vamos ver do início?'
]
export const settings={messages:defaults,colors:{},music:null}
let db
export async function loadSettings(){
 db=await new Promise((resolve,reject)=>{
  const request=indexedDB.open('preferencias-jardim',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('config')
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
 const request=db.transaction('config').objectStore('config').get('jardim')
 await new Promise((resolve,reject)=>{
  request.onsuccess=()=>{Object.assign(settings,request.result);resolve()}
  request.onerror=()=>reject(request.error)
 })
}
export async function saveSettings(changes){
 const tx=db.transaction('config','readwrite')
 const store=tx.objectStore('config')
 const request=store.get('jardim')
 request.onsuccess=()=>store.put({...request.result,...changes},'jardim')
 await new Promise((resolve,reject)=>{
  tx.oncomplete=resolve
  tx.onabort=()=>reject(tx.error)
 })
 Object.assign(settings,changes)
}
