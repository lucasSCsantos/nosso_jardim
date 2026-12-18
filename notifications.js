const endpoint='/api/push'
const preference='gardenPush'

async function sync(method,subscription,publicKey){
 const response=await fetch(endpoint,{
  method,headers:{'Content-Type':'application/json','X-Jardim':'push'},
  body:JSON.stringify({subscription,publicKey})
 })
 if(!response.ok)throw new Error()
}

export function notifications(){
 const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
 if(!installed)return
 const panel=document.createElement('div')
 panel.className='push-settings'
 panel.innerHTML='<button type="button" class="link">Ativar notificações</button><small role="status"></small>'
 const button=panel.querySelector('button'),status=panel.querySelector('small')
 let manager,publicKey,applicationServerKey,subscription
 function show(message){
  button.disabled=false
  button.textContent=subscription?'Desativar notificações':'Ativar notificações'
  status.textContent=message||'Receba um aviso quando uma lembrança for adicionada.'
 }
 function blocked(){
  button.disabled=true
  status.textContent='Permita as notificações do jardim nos ajustes do aparelho e reabra o app.'
 }
 async function subscribe(existing){
  const sub=existing||await manager.subscribe({userVisibleOnly:true,applicationServerKey})
  await sync('POST',sub,publicKey)
  subscription=sub
  localStorage.setItem(preference,'on')
  show('Notificações ativadas neste aparelho.')
 }
 async function setup(){
  button.disabled=true
  if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){
   status.textContent='Este aparelho não oferece notificações para o jardim.'
   return
  }
  if(Notification.permission==='denied')return blocked()
  try{
   const response=await fetch(endpoint,{cache:'no-store'})
   if(!response.ok)throw new Error()
   publicKey=(await response.json()).publicKey
   applicationServerKey=Uint8Array.from(atob(publicKey.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
   const timeout=AbortSignal.timeout(15000)
   const registration=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>timeout.onabort=reject)])
   manager=registration.pushManager
   let existing=await manager.getSubscription()
   if(Notification.permission==='granted'&&(existing||localStorage.getItem(preference)==='on')){
    if(existing){
     const key=new Uint8Array(existing.options.applicationServerKey)
     if(key.length!==applicationServerKey.length||key.some((v,i)=>v!==applicationServerKey[i])){
      await existing.unsubscribe()
      existing=null
     }
    }
    await subscribe(existing)
   }else show()
  }catch{
   show('Não foi possível conectar. Toque para tentar novamente.')
  }
 }
 button.onclick=async()=>{
  button.disabled=true
  try{
   if(!manager)return await setup()
   if(subscription){
    await sync('DELETE',subscription,publicKey)
    await subscription.unsubscribe()
    localStorage.removeItem(preference)
    subscription=null
    show('Notificações desativadas neste aparelho.')
    return
   }
   const permission=await Notification.requestPermission()
   if(permission==='denied')return blocked()
   if(permission!=='granted')return show('Você pode ativar os avisos quando quiser.')
   await subscribe()
  }catch{show('Não foi possível atualizar os avisos. Tente novamente.')}
 }
 setup()
 return panel
}
