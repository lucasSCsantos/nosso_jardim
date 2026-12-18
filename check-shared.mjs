import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {sharedAlbum} from './shared-album.js'
import {pushService} from './push-service.js'
import {generateVAPIDKeys,generateRequestDetails} from 'web-push'
import {randomBytes} from 'node:crypto'

delete process.env.BLOB_READ_WRITE_TOKEN
process.env.BLOB_STORE_ID='store_sintetico'
const files=new Map()
const storage={
 BlobPreconditionFailedError:class extends Error{},
 del(paths){for(const path of paths)files.delete(path)},
 get(path,{access}){
  assert.equal(access,'private')
  return files.get(path)
 },
 put(path,stream,{access,contentType,ifMatch}){
  assert.equal(access,'private')
  assert.equal(ifMatch,files.get(path)?.blob.etag)
  const data={stream,blob:{contentType,etag:crypto.randomUUID()}}
  files.set(path,data)
  return data
 }
}
const deliveries=[]
const launch=Date.parse('2026-12-19T21:00:00Z')
let serverTime=launch-1
const push=pushService(storage,async(device,payload,options)=>{
 const encrypted=generateRequestDetails(device,payload,options)
 assert.ok(encrypted.body.length>0)
 deliveries.push(JSON.parse(payload))
},()=>serverTime)
const pending=[]
const api=sharedAlbum(storage,(event,data)=>pending.push(push.notify(event,data)))
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
async function device(width){
 const page=await browser.newPage({viewport:{width,height:800},serviceWorkers:'block',reducedMotion:'reduce'})
 page.setDefaultTimeout(30000)
 page.on('pageerror',error=>errors.push(error.message))
 const subscription={endpoint:'https://fcm.googleapis.com/fcm/send/test-'+width,
  keys:{auth:randomBytes(16).toString('base64url'),p256dh:generateVAPIDKeys().publicKey}}
 await page.addInitScript(sub=>{
  Object.defineProperty(navigator,'standalone',{value:true})
  Object.defineProperty(window,'Notification',{value:{
   get permission(){return localStorage.mockPermission||'default'},
   requestPermission:async()=>localStorage.mockPermission='granted'
  }})
  function current(){
   if(!localStorage.mockKey)return null
   return {...sub,options:{applicationServerKey:Uint8Array.from(JSON.parse(localStorage.mockKey))},
    unsubscribe:async()=>localStorage.removeItem('mockKey'),
    toJSON:()=>sub}
  }
  Object.defineProperty(navigator.serviceWorker,'ready',{value:Promise.resolve({pushManager:{
   getSubscription:async()=>current(),subscribe:async options=>{
    if(options.applicationServerKey.length!==65||!options.userVisibleOnly)throw new Error()
    localStorage.mockKey=JSON.stringify([...options.applicationServerKey])
    return current()
   }
  }})})
 },subscription)
 await page.route('https://jardim.test/**',async route=>{
  const req=route.request(),url=new URL(req.url())
  if(!['/api/memories','/api/push'].includes(url.pathname))return route.fulfill({path:'qa/shared'+(['/', '/admin'].includes(url.pathname)?'/index.html':url.pathname)})
  const handler=url.pathname==='/api/push'?push:api
  const response=await handler.fetch(new Request(url,{method:req.method(),headers:await req.allHeaders(),body:req.postDataBuffer()}))
  await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())})
 })
 await page.clock.setFixedTime(new Date('2026-12-18T15:00:00Z'))
 await page.addInitScript(()=>{localStorage.examples='on'})
 await page.goto('https://jardim.test/')
 await page.locator('#countdown').waitFor()
 assert.equal(await page.getByRole('button',{name:'Ver o jardim',exact:true}).count(),0)
 assert.equal(await page.locator('#album').count(),0)
 await page.screenshot({path:'qa/contagem-'+width+'.png'})
 await page.getByRole('button',{name:'Ativar notificações',exact:true}).click()
 await page.getByText('Notificações ativadas neste aparelho.').waitFor()
 await page.goto('https://jardim.test/?album=1')
 await page.locator('#countdown').waitFor()
 assert.equal(new URL(page.url()).search,'')
 assert.equal(await page.locator('#album').count(),0)
 await page.goto('https://jardim.test/admin')
 await page.getByRole('button',{name:'Adicionar lembrança',exact:true}).click()
 await page.locator('textarea').waitFor()
 await page.keyboard.press('Escape')
 await page.getByRole('link',{name:/Ver jardim/}).click()
 await page.locator('#album').waitFor()
 assert.equal(await page.evaluate(()=>localStorage.introductionSeen),undefined)
 return page
}
try{
 const a=await device(1280),b=await device(390)
 await a.locator('#album').click()
 await a.getByText('Nosso álbum',{exact:true}).waitFor()
 assert.equal(await a.locator('dialog #examples,dialog section button,#pins button').count(),0)
 await a.getByText('Adicionar lembrança').click()
 await a.locator('textarea').fill('Teste compartilhado')
 await a.locator('input[type=file]').setInputFiles(['public/192.png','public/512.png'])
 await a.getByText('Guardar no jardim').click()
 await a.locator('blockquote').waitFor()
 await Promise.all(pending)
 assert.equal(deliveries.length,0,'As fotos preparadas antes da estreia não devem enviar avisos')
 serverTime=launch
 await push.notify('memory.added',{})
 assert.equal(deliveries.length,2)
 assert.equal(deliveries[0].url,'/?album=1')
 assert.ok(!JSON.stringify(deliveries).includes('Teste compartilhado'))
 const origin='https://jardim.test'
 const stale=new FormData()
 for(const [name,value] of Object.entries({year:1,i:364,text:'Conflito',revision:'desatualizada'}))stale.set(name,value)
 const conflict=await api.fetch(new Request(origin+'/api/memories',{
  method:'POST',headers:{origin,'X-Jardim':'jardim/'},body:stale
 }))
 assert.equal(conflict.status,409)
 assert.equal(pending.length,1)
 const keyResponse=await push.fetch(new Request(origin+'/api/push'))
 assert.deepEqual(Object.keys(await keyResponse.json()),['publicKey'])
 await a.screenshot({path:'qa/compartilhado-desktop.png'})
 await b.locator('#album').click()
 await b.getByText('Nosso álbum',{exact:true}).waitFor()
 assert.equal(await b.locator('dialog section button').count(),1)
 await b.locator('section button').filter({hasText:'1 novidade'}).click()
 assert.equal(await b.locator('blockquote').innerText(),'Teste compartilhado')
 await b.getByLabel('Próxima foto').click()
 assert.equal(await b.locator('figure img').evaluate(async img=>{await img.decode();return img.naturalWidth}),512)
 await b.screenshot({path:'qa/compartilhado-mobile.png'})
 await b.getByLabel('Editar lembrança').click()
 // O formulário ainda tem a revisão anterior, mas o bilhete não mudou.
 const index=files.get('jardim/index.json')
 const items=JSON.parse(index.stream)
 items['1:364'].revision=crypto.randomUUID()
 index.stream=JSON.stringify(items)
 index.blob.etag=crypto.randomUUID()
 await b.locator('textarea').fill('Bilhete alterado')
 await b.getByText('Guardar no jardim').click()
 await b.locator('blockquote, form > small').filter({hasText:/Bilhete alterado|outro aparelho|mudou/}).first().waitFor()
 assert.equal(await b.locator('textarea').count(),0,'O formulário ficou bloqueado por um falso conflito')
 await b.getByText('Bilhete alterado',{exact:true}).waitFor()
 await b.getByLabel('Editar lembrança').click()
 const updated=files.get('jardim/index.json')
 const changed=JSON.parse(updated.stream)
 changed['1:364'].revision=crypto.randomUUID()
 changed['1:364'].text='Versão simultânea'
 updated.stream=JSON.stringify(changed)
 updated.blob.etag=crypto.randomUUID()
 await b.locator('textarea').fill('Meu rascunho')
 await b.locator('input[type=file]').setInputFiles('public/192.png')
 await b.getByText('Guardar no jardim').click()
 await b.getByText(/Versão salva: Versão simultânea/).waitFor()
 assert.equal(await b.locator('textarea').inputValue(),'Meu rascunho')
 assert.equal(await b.locator('input[type=file]').evaluate(input=>input.files.length),1)
 await b.locator('textarea').fill('Bilhete alterado')
 await b.locator('input[type=file]').setInputFiles([])
 await b.getByText('Substituir bilhete e guardar').click()
 await b.getByText('Bilhete alterado',{exact:true}).waitFor()
 await Promise.all(pending)
 assert.equal(deliveries.length,2)
 await b.clock.setFixedTime(new Date(launch))
 await b.goto('https://jardim.test'+deliveries[0].url)
 await b.getByText('Nosso álbum',{exact:true}).waitFor()
 await b.keyboard.press('Escape')
 await b.locator('#menu').click()
 await b.getByRole('button',{name:'Desativar notificações',exact:true}).click()
 await b.getByText('Notificações desativadas neste aparelho.').waitFor()
 await push.notify('memory.added',{})
 assert.equal(deliveries.length,3)
 const expired=pushService(storage,async()=>{throw {statusCode:410}},()=>serverTime)
 await expired.notify('memory.added',{})
 await push.notify('memory.added',{})
 assert.equal(deliveries.length,3)
 await a.reload()
 await a.locator('#album').click()
 await a.locator('section button:has(img[data-memory])').first().click()
 assert.equal(await a.locator('blockquote').innerText(),'Bilhete alterado')
 const admin='https://jardim.test/admin'
 for(const page of [a,b]){
  await page.goto(admin)
  await page.getByText('Bilhete alterado').waitFor()
  await page.getByRole('button',{name:'Apresentação'}).click()
  await page.getByText('Estreia e início',{exact:true}).click()
  await page.getByLabel('Título',{exact:true}).fill('Jardim de teste')
  await page.screenshot({path:'qa/admin-online-'+page.viewportSize().width+'.png'})
 }
 const save=async()=>{
  await b.getByText('Salvar alterações').click()
  await b.getByText('Alterações salvas.').waitFor()
 }
 await save()
 await a.getByText('Salvar alterações').click()
 await a.getByText(/Outra pessoa salvou/).waitFor()
 await b.getByRole('button',{name:'Jardins'}).click()
 await b.locator('input[type=color]').fill('#ab1234')
 await save()
 await b.getByRole('button',{name:'Música'}).click()
 const wav=Buffer.alloc(8044,128)
 wav.write('RIFF');wav.writeUInt32LE(8036,4);wav.write('WAVEfmt ',8)
 wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
 wav.writeUInt32LE(8000,24);wav.writeUInt32LE(8000,28)
 wav.writeUInt16LE(1,32);wav.writeUInt16LE(8,34);wav.write('data',36);wav.writeUInt32LE(8000,40)
 await b.locator('#editor input').setInputFiles({name:'teste.wav',mimeType:'audio/wav',buffer:wav})
 await b.waitForFunction(()=>document.querySelector('audio').readyState>0)
 await save()
 await a.reload()
 await a.getByRole('button',{name:'Música'}).click()
 await a.waitForFunction(()=>document.querySelector('audio').readyState>0)
 await a.getByRole('button',{name:'Jardins'}).click()
 assert.equal(await a.locator('input[type=color]').inputValue(),'#ab1234')
 await a.getByRole('button',{name:'Álbum',exact:true}).click()
 await a.getByText('Bilhete alterado').click()
 await a.getByText('Apagar lembrança',{exact:true}).click()
 await a.screenshot({path:'qa/apagar-desktop.png',animations:'disabled'})
 await a.getByRole('button',{name:'Cancelar',exact:true}).click()
 await b.goto('https://jardim.test/?album=1')
 await b.locator('section button:has(img[data-memory])').first().click()
 await b.getByLabel('Editar lembrança').click()
 await b.getByText('Apagar lembrança',{exact:true}).click()
 await b.getByText(/para todos que têm o link/).waitFor()
 await b.screenshot({path:'qa/apagar-mobile.png',animations:'disabled'})
 await b.getByRole('button',{name:'Apagar de vez'}).click()
 await b.getByText('Nosso álbum',{exact:true}).waitFor()
 assert.equal(await b.locator('dialog section button,#pins button[aria-label^="Ver lembrança"]').count(),0)
 assert.equal(await b.locator('#pins button[aria-label^="Ler carta"]').count(),1)
 assert.deepEqual(JSON.parse(files.get('jardim/index.json').stream),{})
 assert.equal([...files.keys()].filter(path=>/^jardim\/[a-f0-9-]{36}$/.test(path)).length,0)
 await a.reload()
 await a.getByText('Este jardim ainda não tem lembranças suas.').waitFor()
 await a.goto('https://jardim.test/')
 await a.getByText('Jardim de teste',{exact:true}).waitFor()
 assert.deepEqual(errors,[])
 console.log('Álbum compartilhado verificado')
}finally{
 console.log(errors)
 await browser.close()
}
