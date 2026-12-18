import {cp,mkdir,readFile,writeFile} from 'node:fs/promises'
const target='qa/site-privado'
await mkdir(target+'/.openai',{recursive:true})
await cp('hosting-private.json',target+'/.openai/hosting.json')
await cp('notifications.js',target+'/notifications.js')
await cp('sample.svg',target+'/sample.svg')
await cp('premiere.js',target+'/premiere.js')
await writeFile(target+'/.gitignore','node_modules/\ndist/\nprivate-client/\n')
for(const file of ['public','attachment.js','controls.css','admin.js','preferences.js','themes.js','calendar.js','garden.js','main.js','openings.js','visit.js','installation.js','sound.js','index.html','picker.js','picker.html','picker.css','polaroid.js','sky.js','style.css','vite.config.js','package-lock.json','build-private.mjs','private-worker.js']){
 await cp(file,target+'/'+file,{recursive:true})
}
const pkg=JSON.parse(await readFile('package.json','utf8'))
pkg.scripts={build:'node build-private.mjs'}
await writeFile(target+'/package.json',JSON.stringify(pkg,null,2)+'\n')
