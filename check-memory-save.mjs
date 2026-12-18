import assert from 'node:assert/strict'
import {sharedAlbum} from './shared-album.js'

process.env.BLOB_STORE_ID='store_sintetico'
const origin='https://jardim.test'
const files=new Map()
let concurrentWrite
class BlobPreconditionFailedError extends Error{}
const api=sharedAlbum({
 BlobPreconditionFailedError,
 get(path,options){
  const file=files.get(path)
  if(!file)return
  const compressed=file.stream.length>1024&&options.headers?.['accept-encoding']!=='identity'
  return {...file,blob:{etag:compressed?'W/'+file.blob.etag:file.blob.etag}}
 },
 put(path,stream,{ifMatch}){
  if(path==='jardim/index.json'&&concurrentWrite){
   const file=files.get(path)
   const items=JSON.parse(file.stream)
   concurrentWrite(items)
   concurrentWrite=null
   file.stream=JSON.stringify(items)
   file.blob.etag=crypto.randomUUID()
  }
  if(ifMatch!==files.get(path)?.blob.etag)throw new BlobPreconditionFailedError()
  const file={stream,blob:{etag:'"'+crypto.randomUUID()+'"'}}
  files.set(path,file)
  return file
 },
 del(paths){for(const path of paths)files.delete(path)}
})
async function save(i,revision='',baseText){
 const body=new FormData()
 if(baseText!==undefined)body.set('baseText',baseText)
 for(const [key,value] of Object.entries({year:1,i,text:'Bilhete de teste '.repeat(26),revision}))body.set(key,value)
 body.append('photos',new Blob(['teste'],{type:'image/png'}),'teste.png')
 return api.fetch(new Request(origin+'/api/memories',{method:'POST',headers:{origin,'X-Jardim':'jardim/'},body}))
}
for(let i=0;i<8;i++){
 const result=await save(i)
 assert.equal(result.status,200,'Conflito ao guardar o dia '+i)
}
assert.equal((await save(7)).status,409)
assert.equal(files.size,9)
concurrentWrite=items=>{items['1:0'].text='Outro dia'}
assert.equal((await save(8)).status,200)
const read=()=>JSON.parse(files.get('jardim/index.json').stream)
assert.equal(read()['1:0'].text,'Outro dia')
concurrentWrite=items=>{items['1:8'].revision='nova'}
assert.equal((await save(8,read()['1:8'].revision)).status,409)
assert.equal(read()['1:8'].revision,'nova')
assert.equal(files.size,10)
const conflict=await save(0,'antiga','Antes')
assert.equal(conflict.status,409)
assert.equal((await conflict.json()).current.text,'Outro dia')
assert.equal((await save(0,'antiga','Bilhete de teste '.repeat(26))).status,200)
assert.equal(read()['1:0'].text,'Outro dia')
assert.equal(read()['1:0'].urls.length,2)
assert.equal(files.size,11)
async function remove(i,revision,year=1){
 const body=new FormData()
 for(const [key,value] of Object.entries({action:'delete',year,i,revision}))body.set(key,value)
 return api.fetch(new Request(origin+'/api/memories',{method:'POST',headers:{origin,'X-Jardim':'jardim/'},body}))
}
const first=read()['1:0']
assert.equal((await remove(0,'antiga')).status,409)
assert.equal((await remove(0,first.revision,2)).status,400)
concurrentWrite=items=>{items['1:0'].revision='outra'}
assert.equal((await remove(0,first.revision)).status,409)
assert.equal(files.size,11)
assert.equal((await remove(0,'outra')).status,200)
assert.equal(read()['1:0'],undefined)
assert.equal(files.size,9)
assert.equal((await remove(0,'outra')).status,409)
assert.equal((await save(0)).status,200)
assert.equal(read()['1:0'].urls.length,1)
console.log('Salvamentos seguidos, fotos anexadas e conflitos de edição verificados')
