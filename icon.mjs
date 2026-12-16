import {PNG} from 'pngjs'
import fs from 'node:fs'
for(let width of [192,512]){
 const p=new PNG({width,height:width})
 for(let i=0;i<width*width;i++){
 let x=i%width/width-.5,y=Math.floor(i/width)/width
 let c= Math.abs(x-.035*Math.sin(y*8))<.021&&y>.35&&y<.94?'75814b':null
 if(((x+.19-(y-.73)*.76)/.095)**2+((y-.73)/.2)**2<1)c='819353'
 if(((x-.14+(y-.71)*.66)/.103)**2+((y-.71)/.23)**2<1)c='596e39'
 if((x/.276)**2+((y-.264)/.27)**2<1&&y>.04+Math.sin(x*24)**2*.116)c=x>(y-.36)*.7?'dc5366':'f68c91'
 if(c)p.data.writeUInt32BE(parseInt(c+'ff',16),i*4)
 }
 fs.writeFileSync('public/'+width+'.png',PNG.sync.write(p))
}
