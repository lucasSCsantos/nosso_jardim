import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {Miniflare} from './qa/runtime/node_modules/miniflare/dist/src/index.js'

const server=new Miniflare({modules:true,scriptPath:'qa/site-privado/dist/server/index.js',r2Buckets:['BUCKET'],compatibilityDate:'2025-10-01'})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const {origin}=await server.ready
async function device(user){
 const page=await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block',extraHTTPHeaders:{'oai-authenticated-user-id':user}})
 page.setDefaultTimeout(10000)
 await page.goto(origin+'/?ensaio=preparar')
 return page
}
try{
 const author=await device('test-owner')
 const reader=await device('test-owner')
 const save=async(page,text)=>{
  await page.locator('#album').click()
  await page.getByText('Adicionar lembrança').click()
  await page.locator('textarea').fill(text)
  await page.locator('input[type=file]').setInputFiles(['public/192.png','public/512.png'])
  await page.getByText('Guardar no jardim').click()
 }
 await reader.locator('#album').click()
 await reader.getByText('Adicionar lembrança').click()
 await reader.locator('textarea').fill('Edição antiga')
 await save(author,'Teste privado')
 await author.locator('blockquote').waitFor()
 await reader.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await reader.getByText('Guardar no jardim').click()
 await reader.getByText(/O jardim mudou/).waitFor()
 await reader.reload()
 await reader.locator('#album').getByLabel('1 novidade',{exact:true}).waitFor()
 await reader.locator('#album').click()
 await reader.locator('section button').filter({hasText:'1 novidade'}).click()
 assert.equal(await reader.locator('blockquote').innerText(),'Teste privado')
 const image=reader.locator('figure img')
 await image.evaluate(img=>img.decode())
 const path=await image.getAttribute('src')
 await reader.getByLabel('Próxima foto').click()
 assert.equal(await image.evaluate(async img=>{await img.decode();return img.naturalWidth}),512)
 const other=await device('other')
 await other.locator('#album').click()
 assert.equal(await other.locator('section strong').count(),0)
 assert.equal(await other.evaluate(async path=>(await fetch(path)).status,path),404)
 await author.context().setExtraHTTPHeaders({'oai-authenticated-user-id':'other'})
 await author.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await author.locator('dialog').waitFor({state:'hidden'})
 await author.locator('#album').click()
 assert.equal(await author.locator('section button:not(:has(.sample))').count(),0)
 assert.equal((await server.dispatchFetch(origin+'/api/memories')).status,401)
 console.log('Sincronização e isolamento OK')
}finally{
 await browser.close()
 await server.dispose()
}
