import {build} from 'vite'
import {mkdir,readFile,readdir,writeFile,copyFile} from 'node:fs/promises'
import {extname,join} from 'node:path'

await build({mode:'private',configLoader:'native',build:{outDir:'private-client',emptyOutDir:true}})
const types={'.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.html':'text/html; charset=utf-8','.css':'text/css','.woff':'font/woff','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const assets={}
for(const file of await readdir('private-client',{recursive:true})){
 const type=types[extname(file)]
 if(type)assets['/'+file.replaceAll('\\','/')]=[type,await readFile(join('private-client',file),'base64')]
}
await mkdir('dist/server',{recursive:true})
await mkdir('dist/.openai',{recursive:true})
await copyFile('.openai/hosting.json','dist/.openai/hosting.json')
await writeFile('dist/server/index.js','const assets='+JSON.stringify(assets)+'\n'+await readFile('private-worker.js','utf8'))
