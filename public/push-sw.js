self.addEventListener('push',event=>{
 let message
 try{message=event.data?.json()}catch{}
 event.waitUntil(self.registration.showNotification(message?.title||'Nosso jardim',{
  body:message?.body||'Tem novidade no jardim.',
  icon:'/192.png',lang:'pt-BR',data:{url:message?.url||'/'}
 }))
})

self.addEventListener('notificationclick',event=>{
 event.notification.close()
 const url=new URL(event.notification.data?.url||'/',self.location.origin)
 if(url.origin!==self.location.origin)return
 event.waitUntil(self.clients.openWindow(url.href))
})
