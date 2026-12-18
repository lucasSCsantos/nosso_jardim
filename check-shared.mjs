import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {sharedAlbum} from './shared-album.js'

delete process.env.BLOB_READ_WRITE_TOKEN
process.env.BLOB_STORE_ID='store_sintetico'
const files=new Map()
const api=sharedAlbum({
 BlobPreconditionFailedError:class extends Error{},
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
})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
async function device(width){
 const page=await browser.newPage({viewport:{width,height:800},serviceWorkers:'block',reducedMotion:'reduce'})
 page.setDefaultTimeout(30000)
 page.on('pageerror',error=>errors.push(error.message))
 await page.route('https://jardim.test/**',async route=>{
  const req=route.request(),url=new URL(req.url())
  if(url.pathname!=='/api/memories')return route.fulfill({path:'qa/shared'+(url.pathname==='/'?'/index.html':url.pathname)})
  const response=await api.fetch(new Request(url,{method:req.method(),headers:await req.allHeaders(),body:req.postDataBuffer()}))
  await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())})
 })
 await page.clock.setFixedTime(new Date('2026-12-18T15:00:00Z'))
 await page.goto('https://jardim.test/')
 const preview=page.getByRole('button',{name:'Ver o jardim',exact:true})
 await preview.waitFor()
 await page.screenshot({path:'qa/contagem-'+width+'.png'})
 await preview.click()
 await page.locator('#album').waitFor()
 assert.equal(await page.evaluate(()=>localStorage.introductionSeen),undefined)
 return page
}
try{
 const a=await device(1280),b=await device(390)
 await a.locator('#album').click()
 await a.getByText('Adicionar lembrança').click()
 await a.locator('textarea').fill('Teste compartilhado')
 await a.locator('input[type=file]').setInputFiles(['public/192.png','public/512.png'])
 await a.getByText('Guardar no jardim').click()
 await a.locator('blockquote').waitFor()
 await a.screenshot({path:'qa/compartilhado-desktop.png'})
 await b.locator('#album').click()
 await b.locator('section button').filter({hasText:'1 novidade'}).click()
 assert.equal(await b.locator('blockquote').innerText(),'Teste compartilhado')
 await b.getByLabel('Próxima foto').click()
 assert.equal(await b.locator('figure img').evaluate(async img=>{await img.decode();return img.naturalWidth}),512)
 await b.screenshot({path:'qa/compartilhado-mobile.png'})
 await b.getByLabel('Editar lembrança').click()
 await b.locator('textarea').fill('Bilhete alterado')
 await b.getByText('Guardar no jardim').click()
 await b.getByText('Bilhete alterado',{exact:true}).waitFor()
 await a.reload()
 await a.locator('#album').click()
 await a.locator('section button:has(img[data-memory])').first().click()
 assert.equal(await a.locator('blockquote').innerText(),'Bilhete alterado')
 assert.deepEqual(errors,[])
 console.log('Álbum compartilhado verificado')
}finally{
 console.log(errors)
 await browser.close()
}
