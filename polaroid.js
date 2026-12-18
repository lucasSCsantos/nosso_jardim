import * as T from 'three'

let renderer
const recess=.48,thickness=1.9

function filmGeometry(w,h,pw,ph,top){
 const left=-w/2,right=w/2,bottom=-h/2,upper=h/2
 const low=top-ph,edge=pw/2
 // A mesma malha guia o papel, a emulsão e o verso durante a virada.
 const xs=[left,left+.42,-edge-.5,-edge, ...Array.from({length:15},(_,i)=>pw*(i-7)/16),edge,edge+.5,right-.42,right]
 const ys=[bottom,bottom+.45,low-7,low-5.5,low-4,low-.5,low, ...Array.from({length:15},(_,i)=>low+ph*(i+1)/16),top,top+.5,upper-.45,upper]
 function point(x,y,z){
  const u=2*x/w,v=2*y/h
  const curl=1.65*u*u+.85*v*v+.72*u*v
  return [x,y,z+curl]
 }
 function surface(kind){
  const positions=[],uv=[],indices=[]
  const back=kind==='back',photo=kind==='photo'
  for(const [j,y] of ys.entries())for(const [i,x] of xs.entries()){
   const rim=x===left||x===right||y===bottom||y===upper
   const windowEdge=Math.abs(x)<=edge&&y>=low&&y<=top
   let z=rim?-.38:0
   if(windowEdge)z=-recess
   if(y===low-5.5)z=-.48*Math.min(1,(right-Math.abs(x))/24)
   if(back)z=-thickness+(rim ? .3 : 0)
   positions.push(...point(x,y,z))
   if(photo)uv.push(.5+x/pw,(y-low)/ph)
   else uv.push(.5+(back?-x:x)/w,.5+y/h)
   if(!i||!j)continue
   const inside=x<=edge&&x>-edge&&y<=top&&y>low
   if(!back&&inside!==photo)continue
   const d=j*xs.length+i,c=d-1,b=d-xs.length,a=b-1
   if(back)indices.push(a,d,b,a,c,d)
   else indices.push(a,b,d,a,d,c)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
 }
 const sides=[]
 function join(x,y,x2,y2){
  const a=point(x,y,-thickness+.3),b=point(x2,y2,-thickness+.3)
  const c=point(x2,y2,-.38),d=point(x,y,-.38)
  sides.push(...a,...b,...c,...a,...c,...d)
 }
 for(let i=1;i<xs.length;i++){
  join(xs[i-1],bottom,xs[i],bottom)
  join(xs[i],upper,xs[i-1],upper)
 }
 for(let i=1;i<ys.length;i++){
  join(right,ys[i-1],right,ys[i])
  join(left,ys[i],left,ys[i-1])
 }
 const rim=new T.BufferGeometry()
 rim.setAttribute('position',new T.Float32BufferAttribute(sides,3))
 rim.computeVertexNormals()
 return [surface('paper'),surface('photo'),surface('back'),rim]
}

function backing(ctx,w,h,top,ph,date){
 const x=9,y=Math.max(top+ph,h*.79),width=w-2*x
 ctx.fillStyle='#e6e3dc'
 ctx.fillRect(0,0,w,h)
 const film=ctx.createLinearGradient(0,top,w,y)
 film.addColorStop(0,'#343338')
 film.addColorStop(.55,'#222126')
 film.addColorStop(1,'#2c292b')
 ctx.fillStyle=film
 ctx.fillRect(x,top,width,y-top)
 ctx.fillStyle='#eee6d6'
 ctx.fillRect(x,y,width,h-y-6)
 const band=Math.min(22,(h-y)*.24)
 const pouch=ctx.createLinearGradient(x,0,w-x,0)
 for(const [stop,color] of [[0,'#c7bcaa'],[.15,'#e0d6c2'],[.48,'#d4c8af'],[.83,'#e4dac8'],[1,'#c7bba6']])pouch.addColorStop(stop,color)
 ctx.fillStyle=pouch
 ctx.fillRect(x,y+band,width,h-y-band-6)
 for(const side of [-1,1]){
  ctx.save()
  ctx.translate(w/2+side*w*.2,y+band)
  ctx.transform(1,0,-side*.17,1,0,0)
  const crease=ctx.createLinearGradient(-8,0,5,0)
  crease.addColorStop(0,'#58462c00')
  crease.addColorStop(.55,'#58462c28')
  crease.addColorStop(.65,'#fff9dd8a')
  crease.addColorStop(1,'#fff9dd00')
  ctx.fillStyle=crease
  ctx.fillRect(-8,0,13,h-y-band-6)
  ctx.restore()
 }
 ctx.strokeStyle='#65584d55'
 ctx.lineWidth=.75
 ctx.strokeRect(x,top,width,h-top-6)
 ctx.strokeRect(x,y,width,band)
 ctx.font=Math.min(12,band*.7)+'px monospace'
 ctx.textBaseline='middle'
 ctx.fillStyle='#55525caa'
 ctx.fillText(date.replaceAll('-','  '),x+12,y+band/2)
}

function paperTexture(back=false){
 const canvas=document.createElement('canvas')
 canvas.width=0
 const ctx=canvas.getContext('2d')
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 function paint(w,h,top,ph,date){
  if(canvas.width===w*2&&canvas.height===h*2)return
  canvas.width=w*2
  canvas.height=h*2
  ctx.scale(2,2)
  ctx.fillStyle='#f7f6f3'
  ctx.fillRect(0,0,w,h)
  if(back)backing(ctx,w,h,top,ph,date)
  const pixels=ctx.getImageData(0,0,w*2,h*2)
  const data=pixels.data
  let seed=17
  for(let y=0,i=0;y<h*2;y++){
   const row=Math.sin(y*1.2)
   for(let x=0;x<w*2;x++,i+=4){
    seed=Math.imul(seed,1664525)+1013904223|0
    const grain=seed/2147483648*(back?8:11)+row*(3+3*Math.sin(x*1.1+y*.6))
    for(let k=i;k<i+3;k++)data[k]+=grain
   }
  }
  ctx.putImageData(pixels,0,0)
  texture.needsUpdate=true
 }
 return {texture,paint}
}

function innerShadow(ctx){
 const {width:w,height:h}=ctx.canvas
 // O papel projeta mais sombra junto às bordas voltadas para a luz.
 for(const [x,y,dx,dy] of [[0,0,0,5],[0,0,4,0],[w,0,-3,0],[0,h,0,-3]]){
  const shade=ctx.createLinearGradient(x,y,x+dx,y+dy)
  shade.addColorStop(0,'#291b15a6')
  shade.addColorStop(.38,'#291b1536')
  shade.addColorStop(1,'#291b1500')
  ctx.fillStyle=shade
  ctx.fillRect(0,0,w,h)
 }
}
export function polaroid(figure,navigate){
 renderer??=new T.WebGLRenderer({alpha:true,antialias:true})
 const canvas=renderer.domElement
 const copy=figure.querySelector('.copy')
 const image=figure.querySelector('img')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera()
 const card=new T.Group()
 image.draggable=false
 const front=paperTexture(),reverse=paperTexture(true)
 const paper=new T.Mesh(undefined,new T.MeshPhongMaterial({
  map:front.texture,bumpMap:front.texture,bumpScale:.28,specular:0x15140f,shininess:8
 }))
 const back=new T.Mesh(undefined,new T.MeshPhongMaterial({
  map:reverse.texture,specular:0x222123,shininess:35
 }))
 const rim=new T.Mesh(undefined,new T.MeshLambertMaterial({color:0xd5cfc3}))
 const surface=document.createElement('canvas')
 const ctx=surface.getContext('2d')
 const print=new T.CanvasTexture(surface)
 print.colorSpace=T.SRGBColorSpace
 const photo=new T.Mesh(new T.PlaneGeometry(),new T.MeshPhongMaterial({
  map:print,specular:0x312f2c,shininess:120
 }))
 const meshes=[paper,photo,back,rim]
 card.add(...meshes)
 const sun=new T.DirectionalLight(0xfff6e9,1.65)
 sun.position.set(-3,5,6)
 const reflection=new T.PointLight(0xfff7e5,.67,0,0)
 scene.add(card,new T.HemisphereLight(0xfffcf5,0xced6da,1.65),sun,reflection)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let distance,frame,lastTime,ready=false
 let x=0,y=0,targetX=0,targetY=0,progress=0,flipped=false
 function draw(){
  const z=.045
  const turn=Math.PI*progress*progress*(3-2*progress)
  const angle=y+turn
  const scale=1-.19*Math.sin(turn)
  card.rotation.set(x,angle,z)
  card.scale.setScalar(scale)
  copy.style.visibility=Math.cos(angle)<0?'hidden':''
  // O texto continua selecionável e acompanha o plano frontal do papel.
  copy.style.transform='perspective('+distance+'px) rotateX('+(-x)+'rad) rotateY('+angle+'rad) rotateZ('+(-z)+'rad) scale('+scale+')'
  renderer.render(scene,camera)
 }
 function resize(){
  if(!image.naturalWidth||!figure.clientWidth||!image.clientHeight||!image.clientWidth)return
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
  const geometry=filmGeometry(w,h,pw,ph,h/2-image.offsetTop)
  meshes.forEach((mesh,i)=>{
   mesh.geometry.dispose()
   mesh.geometry=geometry[i]
  })
  front.paint(w,h)
  reverse.paint(w,h,image.offsetTop,ph,copy.querySelector('time').dateTime)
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
  const elapsed=Math.max(0,time-lastTime)
  const amount=reduce.matches?1:1-Math.exp(-elapsed/75)
  lastTime=time
  x+=(targetX-x)*amount
  y+=(targetY-y)*amount
  const goal=flipped?1:0
  progress=reduce.matches?goal:T.MathUtils.clamp(goal,progress-elapsed/520,progress+elapsed/520)
  if(progress===goal&&Math.abs(x-targetX)+Math.abs(y-targetY)<.001){
   x=targetX
   y=targetY
   frame=null
  }else frame=requestAnimationFrame(animate)
  draw()
 }
 function tilt(pitch,yaw){
  if(!ready)return
  targetX=pitch
  targetY=yaw
  if(!frame){
   lastTime=performance.now()
   frame=requestAnimationFrame(animate)
  }
 }
 function turn(){
  showBack(!flipped)
 }
 function showBack(value){
  flipped=value
  figure.setAttribute('aria-label',value?'Ver frente da foto':'Ver verso da foto')
  tilt(0,0)
 }
 figure.tabIndex=0
 figure.setAttribute('role','button')
 figure.setAttribute('aria-label','Ver verso da foto')
 figure.onkeydown=e=>{
  if(e.key!=='Enter'&&e.key!==' ')return
  e.preventDefault()
  if(!e.repeat)turn()
 }
 function resetSide(){
  if(flipped)showBack(false)
 }
 figure.onpointermove=e=>{
  if(reduce.matches||e.pointerType==='touch'||e.buttons)return
  const rect=figure.getBoundingClientRect()
  tilt(((e.clientY-rect.top)/rect.height-.5)*.32,((e.clientX-rect.left)/rect.width-.5)*.4)
 }
 figure.onpointerleave=()=>tilt(0,0)
 let start
 figure.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  tilt(0,0)
  start={x:e.clientX,y:e.clientY}
  figure.setPointerCapture(e.pointerId)
 }
 figure.onpointercancel=()=>{start=null}
 figure.onpointerup=e=>{
  if(!start||!e.isPrimary)return
  const dx=e.clientX-start.x,dy=e.clientY-start.y
  start=null
  if(Math.abs(dx)>Math.max(36,Math.abs(dy))){
   if(navigate&&!flipped)navigate(dx<0?1:-1)
   else turn()
   return
  }
  const rect=figure.getBoundingClientRect()
  const edge=Math.min(e.clientX-rect.left,rect.right-e.clientX)
  if(Math.hypot(dx,dy)<10&&edge<Math.max(36,rect.width*.18))turn()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(figure)
 image.onload=()=>{resetSide();resize()}
 image.onerror=resetSide
 if(image.complete)resize()
 return ()=>{
  observer.disconnect()
  image.onload=null
  image.onerror=null
  cancelAnimationFrame(frame)
  canvas.remove()
  for(const mesh of meshes){
   mesh.geometry.dispose()
   mesh.material.map?.dispose()
   mesh.material.dispose()
  }
 }
}
