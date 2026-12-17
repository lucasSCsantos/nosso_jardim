import * as T from 'three'

let renderer
const recess=2.6
function frameGeometry(w,h,pw,ph,top){
 // Do contorno externo até a foto, cada par de retângulos forma uma faixa.
 const vertices=[],uv=[]
 let previous
 function ring(halfWidth,bottom,upper,z){
  const corners=[[-halfWidth,bottom],[halfWidth,bottom],[halfWidth,upper],[-halfWidth,upper]]
  const next=corners.map(([x,y])=>[x,y,z])
  if(previous)for(let i=0;i<4;i++){
   const j=(i+1)%4
   vertices.push(...previous[i],...previous[j],...next[j],...previous[i],...next[j],...next[i])
  }
  previous=next
 }
 ring(w/2,-h/2,h/2,-recess-1)
 ring(w/2,-h/2,h/2,-.6)
 ring(w/2-.6,-h/2+.6,h/2-.6,0)
 ring(pw/2,top-ph,top,0)
 ring(pw/2-.85,top-ph+.85,top-.85,-.65)
 ring(pw/2-.85,top-ph+.85,top-.85,-recess)
 for(let i=0;i<vertices.length;i+=3)uv.push(vertices[i]/w+.5,vertices[i+1]/h+.5)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.computeVertexNormals()
 return geometry
}

function innerShadow(ctx){
 const {width:w,height:h}=ctx.canvas
 // O papel projeta mais sombra junto às bordas voltadas para a luz.
 for(const [x,y,dx,dy] of [[0,0,0,15],[0,0,11,0],[w,0,-6,0],[0,h,0,-6]]){
  const shade=ctx.createLinearGradient(x,y,x+dx,y+dy)
  shade.addColorStop(0,'#291b15a6')
  shade.addColorStop(.38,'#291b1536')
  shade.addColorStop(1,'#291b1500')
  ctx.fillStyle=shade
  ctx.fillRect(0,0,w,h)
 }
}
function paperGrain(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')
 const pixels=ctx.createImageData(512,512)
 for(let i=0;i<pixels.data.length;i+=4){
  const tone=246+Math.random()*9
  pixels.data.set([tone,tone-1,tone-5,255],i)
 }
 ctx.putImageData(pixels,0,0)
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}

export function polaroid(figure){
 renderer??=new T.WebGLRenderer({alpha:true,antialias:true})
 const canvas=renderer.domElement
 const copy=figure.querySelector('.copy')
 const image=figure.querySelector('img')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera()
 const card=new T.Group()
 const paper=new T.Mesh(undefined,new T.MeshPhongMaterial({
  map:paperGrain(),specular:0x15140f,shininess:8
 }))
 const surface=document.createElement('canvas')
 const ctx=surface.getContext('2d')
 const print=new T.CanvasTexture(surface)
 print.colorSpace=T.SRGBColorSpace
 const photo=new T.Mesh(new T.PlaneGeometry(),new T.MeshPhongMaterial({
  map:print,specular:0x312f2c,shininess:120
 }))
 card.add(paper,photo)
 const sun=new T.DirectionalLight(0xfff6e9,1.65)
 sun.position.set(-3,5,6)
 const reflection=new T.PointLight(0xfff7e5,.67,0,0)
 scene.add(card,new T.HemisphereLight(0xfffcf5,0xced6da,1.65),sun,reflection)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let distance,frame,lastTime,ready=false
 let x=0,y=0,targetX=0,targetY=0
 function draw(){
  const z=.045
  card.rotation.set(x,y,z)
  // O texto continua selecionável e acompanha o plano frontal do papel.
  copy.style.transform='perspective('+distance+'px) rotateX('+(-x)+'rad) rotateY('+y+'rad) rotateZ('+(-z)+'rad)'
  renderer.render(scene,camera)
 }
 function resize(){
  if(!image.naturalWidth||!figure.clientWidth||!image.clientHeight)return
  const w=figure.clientWidth,h=figure.clientHeight
  const pw=image.clientWidth,ph=image.clientHeight
  const margin=32
  distance=Math.max(w,h)*2.35
  camera.position.z=distance
  camera.aspect=(w+2*margin)/(h+2*margin)
  camera.fov=T.MathUtils.radToDeg(2*Math.atan((h/2+margin)/distance))
  // A foto e o papel ficam quase no mesmo plano. Usar só a profundidade da moldura.
  camera.near=distance*.5
  camera.far=distance*1.5
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.setSize(w+2*margin,h+2*margin,false)
  paper.geometry.dispose()
  const top=h/2-image.offsetTop
  paper.geometry=frameGeometry(w,h,pw,ph,top)
  photo.scale.set(pw+1,ph+1,1)
  photo.position.set(0,top-ph/2,-recess)
  reflection.position.set(-w*.85,h*.95,distance*.85)
  if(surface.width!==pw*2||surface.height!==ph*2){
   print.dispose()
   surface.width=pw*2
   surface.height=ph*2
  }
  const scale=Math.max(surface.width/image.naturalWidth,surface.height/image.naturalHeight)
  const width=image.naturalWidth*scale,height=image.naturalHeight*scale
  ctx.filter='none'
  ctx.fillStyle='#f4f1ea'
  ctx.fillRect(0,0,surface.width,surface.height)
  ctx.filter=image.style.filter||'none'
  ctx.drawImage(image,(surface.width-width)/2,(surface.height-height)/2,width,height)
  ctx.filter='none'
  innerShadow(ctx)
  print.needsUpdate=true
  draw()
  if(!ready){
   canvas.setAttribute('aria-hidden','true')
   figure.prepend(canvas)
   figure.classList.add('lit')
   ready=true
  }
 }
 function animate(time){
  const amount=1-Math.exp(-Math.max(0,time-lastTime)/75)
  lastTime=time
  x+=(targetX-x)*amount
  y+=(targetY-y)*amount
  if(Math.abs(x-targetX)+Math.abs(y-targetY)<.001){
   x=targetX
   y=targetY
   frame=null
  }else frame=requestAnimationFrame(animate)
  draw()
 }
 function tilt(pitch,yaw){
  if(!ready||pitch===targetX&&yaw===targetY)return
  targetX=pitch
  targetY=yaw
  if(!frame){
   lastTime=performance.now()
   frame=requestAnimationFrame(animate)
  }
 }
 figure.onpointermove=e=>{
  if(reduce.matches||e.pointerType==='touch'||e.buttons)return
  const rect=figure.getBoundingClientRect()
  tilt(((e.clientY-rect.top)/rect.height-.5)*.32,((e.clientX-rect.left)/rect.width-.5)*.4)
 }
 figure.onpointerleave=()=>tilt(0,0)
 figure.onpointerdown=()=>tilt(0,0)
 const observer=new ResizeObserver(resize)
 observer.observe(figure)
 image.onload=resize
 if(image.complete)resize()
 return ()=>{
  observer.disconnect()
  image.onload=null
  cancelAnimationFrame(frame)
  canvas.remove()
  for(const mesh of [paper,photo]){
   mesh.geometry.dispose()
   mesh.material.map.dispose()
   mesh.material.dispose()
  }
 }
}
