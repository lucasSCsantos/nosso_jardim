import * as T from 'three'
import {gardenTheme} from './themes'
const {sin,cos,PI}=Math
const random=s=>()=> (s=s*16807%2147483647)/2147483647
function batch(){
 const p=[],rgb=[],idx=[],colors={}
 function grid(n,m,fn){
 let base=p.length/3
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 let [x,y,z,col,b]=fn(i/n,j/m)
 let c=col.isColor?col:(colors[col]??=new T.Color(col))
 p.push(x,y,z);rgb.push(c.r*b,c.g*b,c.b*b)
 let k=base+j*(n+1)+i
 if(i*j)idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
 }}
 function mesh(){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx)
 return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 }
 return {grid,mesh,positions:p,get vertexCount(){return p.length/3},get indexCount(){return idx.length}}
}
const path=z=>1.45*sin(z*.62-.45)
const ground=(x,z)=>.13*sin(x*.98+z*.4)+.12*cos(z*1.4-x*.38)+.022*x*x
function land(theme){
 const {grid,mesh}=batch(),r=random(422)
 grid(130,115,(u,v)=>{
 let x=u*28-14,z=v*22-13
 return [x,ground(x,z),z,theme.ground,.51+.17*sin(x+z)+r()*.18]
 })
 for(let i=0;i<26500;i++){
 let x=24*r()-12,z=r()*19-12,y=ground(x,z)-.025,a=r()*6.28,h=.08+r()*.27
 let c=theme.grass[i%5]
 grid(1,2,(u,v)=>[x+.09*(u-.5)*(1-v)+cos(a)*v*v*.17,y+h*v,z+sin(a)*v*v*.17,c,.31+v*.82])
 }
 for(let i=0;i<26;i++){
 let z=7-i*.72,x=path(z),y=ground(x,z),s=.51+r()*.26
 grid(9,3,(u,v)=>{
 const a=u*PI*2,d=v===1?0:v>.4?.84:1
 return [x+s*d*cos(a),y+[-.16,.127,.19,.214][v*3],z+.44*d*sin(a),theme.stone,[.26,.54,.93,1][v*3]]
 })
 }
 return mesh()
}
function anniversaryGlow(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d')
 const halo=ctx.createRadialGradient(512,512,0,512,512,512)
 halo.addColorStop(0,'#fff7caee')
 halo.addColorStop(.22,'#ffe59da6')
 halo.addColorStop(.42,'#ffca604d')
 halo.addColorStop(.7,'#ffb33c12')
 halo.addColorStop(1,'#ffb33c00')
 ctx.fillStyle=halo
 ctx.fillRect(0,0,1024,1024)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false})
}
function petalRadius(radius,v,growth){
 const closed=.035+.085*sin(PI*v)
 return closed+(radius-closed)*growth
}
function goldenTulip(grid,x,y,z,seed,growth){
 const amber=new T.Color('#b65210'),gold=new T.Color('#ffb226')
 const honey=new T.Color('#ffe990'),rim=new T.Color('#fff7cd')
 for(let i=0;i<6;i++){
  const outer=i<3,angle=seed+.82+i*PI*2/3+(outer?0:PI/3)
  grid(40,32,(u,v)=>{
   const arch=sin(PI*u),t=angle+(u-.5)*(2.48-.55*v**3)
   const curve=(outer?.295:.235)*sin(v*2.35)+.025
   const radius=petalRadius(curve+(outer?.095:.012)*v**5+.014*arch*sin(PI*v),v,growth)
   const height=v*(.3+growth*((outer?.13:.23)+.15*arch+.024*sin(i*4+u*5)))
   const color=amber.clone().lerp(gold,T.MathUtils.smoothstep(v,0,.62))
   const sheen=Math.exp(-((u-.36-.09*v)**2)/.009)*sin(PI*v)
   color.lerp(honey,v**2).lerp(rim,.8*v**24+.18*(1-arch)**6+.38*sheen)
   const light=.46+.42*arch+.12*cos(t-1)+.06*sin(26*u+i)*sin(PI*v)+.22*v+.18*sheen
   return [x+cos(t)*radius,y+height,z+sin(t)*radius,color,light]
  })
 }
}
function annualFlower(grid,x,y,z,s,seed,growth,theme){
 const {petals,layers,curl}=theme.flower
 for(let layer=0;layer<layers;layer++)for(let i=0;i<petals;i++){
  const angle=seed+(i+layer*.5)*2*PI/petals
  grid(5,8,(u,v)=>{
   const spread=petalRadius(.025+(.34-layer*.055)*v,v,growth)*s
   const width=(u-.5)*.19*s*Math.pow(sin(v*PI),.7)*growth
   const lift=(1-growth)*.32*v+curl*v*v+layer*.045-.085*sin(v*PI)
   return [x+cos(angle)*spread-sin(angle)*width,y+s*lift,z+sin(angle)*spread+cos(angle)*width,theme.petals[(layer+seed)%theme.petals.length],.58+.48*sin(u*PI)+.18*v]
  })
 }
 grid(12,4,(u,v)=>[x+.075*s*cos(u*2*PI)*cos(v*PI/2),y+.065*s*sin(v*PI/2),z+.075*s*sin(u*2*PI)*cos(v*PI/2),'#edbd5b',.65+.45*v])
}
function plant(grid,x,z,seed,tulipColor,glow,growth,theme,annual=false){
 const r=random(seed*761+77),y=ground(x,z),kind=glow||tulipColor?0:r(),tulip=!annual&&kind<.56,lupine=!annual&&kind>.84
 const size=.5+.5*growth
 const s=(.73+r()*.55)*(glow||tulipColor?1.18:1)*size,h=(lupine?1.35:tulip?1.1:.9)*s,lean=(r()-.5)*.44*size
 const X=x+lean,Y=y+h
 grid(5,2,(u,v)=>[x+lean*v+.022*cos(u*6.28),y+v*h,z+.022*sin(u*6.28),theme.stem,.35+.42*v+.26*cos(u*6.28)])
 for(let i=0;i<5;i++){
 let a=i*2.4+seed,l=h*(.48+r()*.42),b=.24+r()*.48
 grid(2,6,(u,v)=>{
 let w=(u-.5)*.28*s*Math.pow(sin(v*PI),.65),d=v*(.21+b*v)*s
 return [x+cos(a)*d-sin(a)*w,y+l*v*(1.32-v*.54)-Math.abs(w)*.46,z+sin(a)*d+cos(a)*w,theme.leaves[i%2],.22+v*.94+(u===.5?.17:0)]
 })
 }
 if(glow){
 goldenTulip(grid,X,Y,z,seed,growth)
 const height=.3+.39*growth
 glow.position.set(X,Y+height*.46,z)
 glow.scale.setScalar(1.86*size)
 return new T.Vector3(X,Y+height,z)
 }else if(annual){
 annualFlower(grid,X,Y,z,s,seed,growth,theme)
 }else if(tulip){
 const color=tulipColor||theme.petals[Math.floor(r()*theme.petals.length)]
 for(let i=0;i<6;i++){
 const a=seed+i*PI/3
 grid(5,6,(u,v)=>{
 let t=a+(u-.5)*2.46,d=petalRadius(.044+.138*sin(v*2.45)+v*(i%2?.058:.004),v,growth)*s
 return [X+cos(t)*d+lean*v*.45,Y+s*v*(.38+.068*sin(PI*u)+.026*(i%2)),z+sin(t)*d,color,.31+.72*v+.14*cos(t+2)+.22*sin(u*PI)-.085*(i%2)+(v===1?.18:0)]
 })
 }
 }else{
 let color=theme.accent||(theme.flower?theme.petals[seed%theme.petals.length]:lupine?(seed%2?'#bb91ec':'#9462ce'):(seed%3?'#fff9e7':'#ffc331'))
 for(let i=0;i<(lupine?17:11);i++){
 let a=lupine?i*2.4:i*2*PI/11,d=lupine?.15*(1-i/26):.29
 grid(3,4,(u,v)=>{
 let w=(u-.5)*.15*sin(v*2.93),q=petalRadius(.03+d*v,v,growth)
 const lift=(1-growth)*v*d
 return [X+s*(cos(a)*q-sin(a)*w),Y+s*(lift+(lupine?i*.036+.1*v:.12*v-.055*v*v-.14*q*sin(a)))-.45*Math.abs(w),z+s*(sin(a)*q+cos(a)*w),color,.55+v*.6+.1*cos(a)]
 })
 }
 if(!lupine)grid(9,3,(u,v)=>[X+.093*s*cos(6.28*u)*cos(v*1.57),Y+.077*s*sin(v*1.57),z+.093*s*sin(6.28*u)*cos(v*1.57),'#ffad16',.67+.6*v])
 }
 return new T.Vector3(X,Y+(lupine?.62:tulip?.46:.13+.23*(1-growth))*s,z)
}
function bendFlowers(mesh,roots,wind,wave){
 const positions=mesh.geometry.getAttribute('position')
 const flex=new Float32Array(positions.count*3)
 const sprout=wave?new Float32Array(positions.count*4):null
 let start=0
 for(const {x,y,z,slot,end} of roots){
  // A onda atravessa o canteiro. Cada haste responde com um pequeno atraso próprio.
  const phase=.74*x+.43*z+.25*sin(slot*17)
  const ripple=.41*z-.53*x+1.1*cos(slot*13)
  const delay=slot===0?-.18:Math.hypot(x+1,z)*.043+.04
  for(;start<end;start++){
   if(sprout)sprout.set([x,y,z,delay],start*4)
   const height=Math.max(0,positions.getY(start)-y)
   flex[start*3]=height*Math.min(1,height)
   flex[start*3+1]=phase
   flex[start*3+2]=ripple
  }
 }
 mesh.geometry.setAttribute('flex',new T.BufferAttribute(flex,3))
 if(sprout)mesh.geometry.setAttribute('sprout',new T.BufferAttribute(sprout,4))
 mesh.material.customProgramCacheKey=()=>wave?'wave':'breeze'
 mesh.material.onBeforeCompile=shader=>{
  shader.uniforms.breeze=wind
  shader.vertexShader='attribute vec3 flex; uniform vec2 breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float wave = sin(breeze.x * 1.18 - flex.y);
   float ripple = sin(breeze.x * 2.07 - flex.z);
   transformed.xz += flex.x * breeze.y * vec2(.032 * wave + .012 * ripple, .011 * wave - .007 * ripple);
  `)
  if(wave){
   shader.uniforms.bloomProgress=wave
   shader.vertexShader='attribute vec4 sprout; uniform float bloomProgress;\n'+shader.vertexShader.replace(
    '#include <project_vertex>',
    `float growth=smoothstep(sprout.w,sprout.w+.16,bloomProgress);
     transformed=mix(sprout.xyz,transformed,growth);
     #include <project_vertex>`)
  }
 }
}
export function garden(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,60)
 scene.fog=new T.FogExp2(0xfff5d9,.038)
 let terrain=land(gardenTheme()),terrainYear=1
 scene.add(terrain)
 const glowMaterial=anniversaryGlow()
 const positions=[]
 for(let row=0;row<19;row++)for(let col=-10;col<=10;col++){
 if(!col)continue
 let z=5.8-row*.915,x=path(z)+Math.sign(col)*(.39+Math.abs(col)*1.01)
 positions.push([x,z])
 }
 let r=random(213)
 for(let i=positions.length-1;i;i--){
 let k=Math.floor(r()*(i+1));[positions[i],positions[k]]=[positions[k],positions[i]]
 }
 for(let [i,x,z] of [[57,2,2],[125,-1,-2],[204,4,-3],[274,-5,-4],[330,5,1],[362,-1,2],[364,-2,0],[0,-1,1],[365,1,1]]){
 let k=positions.reduce((b,p,j)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(positions[b][0]-x,positions[b][1]-z)?j:b,0)
 ;[positions[i],positions[k]]=[positions[k],positions[i]]
 }
 let plants,points=[],mode=0,dx=0,zoom=0
 let selected,progress=0,viewState
 let sequence,opening,solo=false,crossing,closingCenter
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const wind={value:new T.Vector2()}
 let frame,lastFrame
 function advanceWind(now){
  if(lastFrame===undefined)lastFrame=now
  const elapsed=now-lastFrame
  if(elapsed<32)return false
  lastFrame=now
  const dt=Math.min(elapsed,100)/1000
  wind.value.x+=dt
  if(!sequence||opening)wind.value.y=Math.min(1,wind.value.y+dt)
  return true
 }
 function breeze(now){
  frame=requestAnimationFrame(breeze)
  if(crossing){
   if(lastFrame===undefined||now-lastFrame>=33){lastFrame=now;draw()}
   return
  }
  if(!advanceWind(now))return
  // A câmera e os botões das lembranças não precisam de novo layout a cada quadro.
  if(opening)frameOpening()
  renderer.render(scene,camera)
 }
 function syncBreeze(){
  cancelAnimationFrame(frame)
  lastFrame=undefined
  if(crossing){
   if(crossing.amount===1&&!crossing.retreat&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(breeze)
   return
  }
  if(reduced.matches){
   wind.value.set(0,0)
   if(opening)frameOpening()
   if(plants)renderer.render(scene,camera)
  }else if(plants&&(!sequence||opening||sequence.waiting)&&!document.hidden&&(sequence?.waiting||!document.querySelector('dialog[open]'))){
   frame=requestAnimationFrame(breeze)
  }
 }
 reduced.addEventListener('change',syncBreeze)
 document.addEventListener('visibilitychange',syncBreeze)
 document.addEventListener('toggle',event=>{
  if(event.target instanceof HTMLDialogElement)syncBreeze()
 },true)
 function beginOpening(days,pose,grow){
  opening={pose,wave:grow?{value:0}:null}
  prepareYear(days)
 }
 function frameOpening(){
  const shot=opening.pose(reduced.matches)
  opening.lastShot=shot
  if(opening.wave){
   opening.wave.value=shot.wave
   glowMaterial.opacity=shot.wave>.99?1:0
  }
  scene.fog.density=T.MathUtils.lerp(.038,.013,T.MathUtils.smoothstep(shot.eye[1],5,22))
  camera.position.fromArray(shot.eye)
  camera.lookAt(...shot.target)
 }
 function prepareYear(days){
  // Preparar também o timelapse para não reconstruir o jardim no último toque.
  sequence={ends:[],progress:0,retreat:0,alignment:1,neighbors:[],breeze:wind.value.y}
  viewState={days,memories:new Map(),view:0,calendar:{year:1,length:days}}
  rebuild(days-1)
 }
 function beginYear(days,marker){
  if(!opening)prepareYear(days)
  sequence.arrival=opening?.lastShot
  sequence.breeze=wind.value.y
  opening=null
  plants.geometry.setDrawRange(0,0)
  selected.mesh.visible=false
  for(const {mesh} of sequence.neighbors)scene.add(mesh)
  if(marker)points=[{point:sequence.first.center,node:marker}]
  syncBreeze()
 }
 function isolateFirst(progress){
  const {neighbors}=sequence
  sequence.alignment=progress
  if(!reduced.matches)advanceWind(performance.now())
  // As flores voltam ao chão com uma breve sobreposição.
  const step=progress*(neighbors.length+2)
  neighbors.forEach(({mesh,base},i)=>{
   const scale=1-T.MathUtils.smoothstep(step,i,i+3)
   mesh.scale.setScalar(scale)
   mesh.position.copy(base).multiplyScalar(1-scale)
   if(!scale&&mesh.parent){
    scene.remove(mesh)
    mesh.geometry.dispose()
    mesh.material.dispose()
   }
  })
  if(progress===1){
   neighbors.length=0
   sequence.waiting=true
   syncBreeze()
  }
  draw()
 }
 function reveal(index,fraction,bloom,retreat){
  if(sequence.waiting){
   sequence.waiting=false
   syncBreeze()
  }
  if(retreat<1&&!reduced.matches)advanceWind(performance.now())
  plants.geometry.setDrawRange(0,sequence.ends[index]??0)
  sequence.index=index
  sequence.retreat=retreat
  selected.mesh.visible=bloom>0
  sequence.bloom=bloom
  sequence.progress=fraction
  draw()
 }
 function frameYear(){
  camera.zoom=1
  const t=sequence.progress
  const close=T.MathUtils.smoothstep(t,.79,1)
  const {arrival,first,alignment}=sequence
  const wide=T.MathUtils.smoothstep(sequence.retreat,0,1)
  wind.value.y=reduced.matches?0:sequence.breeze*(1-wide)
  const {mesh,base,center}=selected
  const rise=T.MathUtils.smoothstep(sequence.bloom,0,.58)
  const open=T.MathUtils.smoothstep(sequence.bloom,.32,1)
  const fullScale=1+close*.97
  const scale=fullScale*rise
  mesh.morphTargetInfluences[0]=1-open
  sequence.glow.position.lerpVectors(sequence.budLight,sequence.fullLight,open)
  sequence.glow.scale.setScalar(1.86*(.5+.5*open))
  glowMaterial.opacity=T.MathUtils.smoothstep(sequence.bloom,.15,.95)
  mesh.scale.setScalar(scale)
  mesh.position.copy(base).multiplyScalar(1-scale)
  const target=center.clone().multiplyScalar(fullScale).addScaledVector(base,1-fullScale)
  // Contornar a tulipa mantendo a distância, até olhar de frente para as pétalas.
  const focus=first.center.clone()
  const offset=new T.Vector3(0,.38,camera.aspect<1?1.65:1.32)
  if(arrival&&alignment<1){
   const u=T.MathUtils.smoothstep(alignment,0,1)
   const start=new T.Vector3(...arrival.target)
   const delta=new T.Vector3(...arrival.eye).sub(start)
   const angle=Math.atan2(delta.x,delta.z)*(1-u)
   const radius=T.MathUtils.lerp(Math.hypot(delta.x,delta.z),offset.z,u)
   offset.set(radius*sin(angle),T.MathUtils.lerp(delta.y,offset.y,u),radius*cos(angle))
   focus.lerpVectors(start,first.center,u)
  }
  camera.position.copy(focus).add(offset).lerp(new T.Vector3(0,5.3,11),wide)
  camera.position.lerp(target.clone().add(new T.Vector3(0,.8,5.4)),close)
  camera.lookAt(focus.lerp(new T.Vector3(0,1.15,0),wide).lerp(target,close))
  camera.updateProjectionMatrix()
 }
 function frameFlower(){
  const {mesh,base,center}=selected
  const scale=1+progress*1.5
  mesh.scale.setScalar(scale)
  mesh.position.copy(base).multiplyScalar(1-scale)
  const portrait=matchMedia('(max-width:760px) and (orientation:portrait)').matches
  const destination=center.clone().multiplyScalar(scale).add(mesh.position)
  destination.y+=1.1
  destination.z+=portrait?9:6
  camera.position.lerp(destination,progress)
  camera.rotation.x=T.MathUtils.lerp(camera.rotation.x,portrait?-.12:-.18,progress)
  camera.zoom=T.MathUtils.lerp(camera.zoom,1,progress)
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[8]=(portrait?0:.4)*progress
  camera.projectionMatrix.elements[9]=(portrait?-.67:-.14)*progress
 }
 function frameDaily(){
  const {base}=selected
  const distance=Math.max(4.2,1.65/camera.aspect)
  camera.position.set(base.x,base.y+1+distance*.23,base.z+distance)
  camera.rotation.set(-.22,0,0)
  camera.zoom=1
  camera.updateProjectionMatrix()
 }
 function beginCrossing(){
  // Manter o primeiro jardim intacto permite voltar à carta com Escape.
  const theme=gardenTheme(2)
  const next=new T.Scene()
  next.fog=new T.FogExp2(theme.fog,.038)
  const terrain=land(theme),flower=batch()
  const glow=new T.Sprite(glowMaterial)
  const center=plant(flower.grid,-.68,2.2,366,null,glow,1,theme,false)
  center.y-=.34
  const mesh=flower.mesh()
  const breeze={value:new T.Vector2()}
  bendFlowers(mesh,[{x:-.68,y:ground(-.68,2.2),z:2.2,slot:365,end:flower.vertexCount}],breeze)
  mesh.add(glow)
  next.add(terrain,mesh)
  const start=sequence?selected.center.clone().multiplyScalar(selected.mesh.scale.x).add(selected.mesh.position):closingCenter
  crossing={next,start,center,breeze,amount:0,retreat:0}
  syncBreeze()
  return {
   move(amount){
    crossing.amount=amount
    draw()
   },
   hold:syncBreeze,
   retreat(amount){
    cancelAnimationFrame(frame)
    crossing.retreat=amount
    draw()
   },
   finish(){
    cancelAnimationFrame(frame)
    if(crossing.retreat===1)wind.value.copy(breeze.value)
    crossing=null
    camera.rotation.set(0,0,0)
    for(const object of [terrain,mesh]){
     object.geometry.dispose()
     object.material.dispose()
    }
    draw()
   }
  }
 }
 function overview(){
  const portrait=innerWidth<innerHeight
  return {height:portrait?5:4,pitch:portrait?-.285:-.195,distance:10}
 }
 function frameCrossing(){
  const {next,start,center,breeze,amount,retreat}=crossing
  const second=amount>=.5
  const t=T.MathUtils.smoothstep(second?amount*2-1:amount*2,0,1)
  const focus=second?center:start
  breeze.value.set(performance.now()/1000,reduced.matches?0:t)
  const angle=(second?1-t:t)*1.48
  const radius=second?7-2.6*t:5.4+3*t
  camera.zoom=1
  camera.position.set(radius*sin(angle),second?3.2-2*t:.8+2.4*t,radius*cos(angle)).add(focus)
  camera.lookAt(focus)
  if(retreat){
   const {height,pitch,distance}=overview()
   const u=T.MathUtils.smoothstep(retreat,0,1)
   camera.position.lerp(new T.Vector3(0,height,distance),u)
   camera.rotation.x=T.MathUtils.lerp(camera.rotation.x,pitch,u)
  }
  camera.updateProjectionMatrix()
  renderer.render(second?next:scene,camera)
 }
 function draw(){
 let w=innerWidth,h=innerHeight
 camera.aspect=w/h
 if(crossing)return frameCrossing()
 const mobile=w<h
 const {height,pitch,distance}=overview()
 let z=mode===1?(mobile?18:13):distance
 scene.fog.density=mode===1?.012:.038
 camera.position.set(dx,mode===1?(mobile?45:32):height,z)
 camera.rotation.x=mode===1?-1.10:pitch
 camera.zoom=Math.exp(zoom)
 if(opening){frameOpening();camera.updateProjectionMatrix()}
 else if(sequence)frameYear()
 else if(solo)frameDaily()
 else if(selected)frameFlower()
 else camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 if(!points?.length)return
 let visible=[]
 const title=document.querySelector("main").getBoundingClientRect()
 const limit=title.bottom+60
 for(const {point,node} of points){
 const p=point.clone().project(camera),x=(1+p.x)*w/2,y=(1-p.y)*h/2
 node.hidden=mode===2||(sequence&&sequence.index<0)||p.z>1||(y<limit&&Math.abs(x-w/2)<205)||y<115||y>h-80||x<25||x>w-25||visible.some(([a,b])=>Math.hypot(x-a,y-b)<52)
 if(!node.hidden){visible.push([x,y]);node.style.left=x+'px';node.style.top=y+'px'}
 }
 }
 function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 renderer.setSize(innerWidth,innerHeight);draw()
 }
 window.addEventListener('resize',resize)
 function show(days,memories,view,calendar){
 viewState={days,memories,view,calendar}
 if(calendar.solo||solo){
  solo=calendar.solo
  return rebuild(solo?days-1:undefined)
 }
 if(sequence){
  scene.remove(sequence.first.mesh)
  sequence.first.mesh.geometry.dispose()
  sequence.first.mesh.material.dispose()
  sequence=null
  glowMaterial.opacity=1
  camera.rotation.set(0,0,0)
  return rebuild()
 }
 rebuild(selected?.index)
 }
 function rebuild(index){
 const {days,memories,view,calendar:{year,length,today,growth}}=viewState
 const theme=gardenTheme(year)
 if(terrainYear!==year){
  scene.remove(terrain)
  terrain.geometry.dispose();terrain.material.dispose()
  terrain=land(theme)
  scene.add(terrain)
  terrainYear=year
 }
 scene.fog.color.set(theme.fog)
 mode=view
 for(const mesh of [plants,selected?.mesh]){
  if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose()}
 }
 selected=null
 points=[]
 const all=batch()
 const roots=[]
 const lights=[]
 const count=Math.max(days,(index??-1)+1)
 for(let i=solo?index:0;i<count;i++){
 if(i>=days&&i!==index)continue
 const closing=i===length-1,firstOfYear=i===0&&year>1
 // Alternar as extremidades mantém a tulipa na mesma posição nos dois jardins.
 let slot=i
 if(i===0)slot=year%2?0:365
 else if(closing)slot=year%2?365:0
 else if(i===365)slot=366
 let [x,z]=positions[slot],rand=random(slot*91231+5312)
 if(slot===365){x=-.68;z=2.2}
 else if(slot===0){x=-1;z=0}
 // Manter o broto de 16/12/2026 e o do dia após o aniversário visíveis no celular.
 else if(slot===362){x=.56;z=2.05}
 else if(slot===1){x=1.25;z=.65}
 else{
 x+=(rand()-.5)*.57;z+=(rand()-.5)*.52
 }
 const node=memories.get(i)
 const glow=firstOfYear||closing?new T.Sprite(glowMaterial):null
 const flower=i===index||sequence&&i===0?batch():all
 const start=flower.vertexCount
 const color=i===0&&year===1?'#fffdf6':node||(!solo&&i===index)?(theme.accent||(year===1?'#f84d78':theme.petals[0])):null
 const stage=i===today?growth:1
 const annual=year>1&&!firstOfYear&&!closing&&(i===1||i%7===1)
 const point=plant(flower.grid,x,z,slot+1,color,glow,stage,theme,annual)
 if(closing)closingCenter=point.clone().add(new T.Vector3(0,-.34,0))
 if(!sequence||opening||i===0){
  const root={x,y:ground(x,z),z,slot,end:flower.vertexCount}
  if(flower===all)roots.push(root)
  else flower.root=root
 }
 if(sequence&&i===0){
  const mesh=flower.mesh()
  bendFlowers(mesh,[flower.root],wind,opening?.wave)
  // O ponto devolvido por plant fica na ponta das pétalas.
  point.y-=.19
  scene.add(mesh)
  sequence.first={mesh,center:point,base:new T.Vector3(x,ground(x,z),z)}
 }else if(opening&&!reduced.matches){
  const base=new T.Vector3(x,ground(x,z),z)
  const distance=Math.hypot(x-sequence.first.base.x,z-sequence.first.base.z)
  if(distance<=3){
   const neighbor=batch()
   plant(neighbor.grid,x,z,slot+1,color,glow,stage,theme,annual)
   const mesh=neighbor.mesh()
   bendFlowers(mesh,[{x,y:base.y,z,slot,end:neighbor.vertexCount}],wind)
   sequence.neighbors.push({mesh,base,distance,slot})
  }
 }
 if(sequence)sequence.ends.push(all.indexCount)
 if(i===index){
  const mesh=flower.mesh()
  if(!sequence||opening)bendFlowers(mesh,[flower.root],wind,opening?.wave)
  if(sequence){
   // O botão compartilha os vértices da flor aberta. A GPU interpola as duas formas.
   const bud=batch()
   sequence.glow=glow
   sequence.fullLight=glow.position.clone()
   plant(bud.grid,x,z,slot+1,color,glow,0,theme,annual)
   sequence.budLight=glow.position.clone()
   glow.position.copy(sequence.fullLight)
   glow.scale.setScalar(1.86)
   mesh.geometry.morphAttributes.position=[new T.Float32BufferAttribute(bud.positions,3)]
   mesh.updateMorphTargets()
  }
  if(glow)mesh.add(glow)
  scene.add(mesh)
  const center=point.clone()
  center.y-=(glow?.34:.23)*(.5+.5*stage)
  selected={index,mesh,base:new T.Vector3(x,ground(x,z),z),center}
 }else if(glow)lights.push(glow)
 if(node&&!solo)points.unshift({point,node,start,end:flower.vertexCount})
 }
 plants=all.mesh()
 if(roots.length)bendFlowers(plants,roots,wind,opening?.wave)
 for(const glow of lights)plants.add(glow)
 scene.add(plants)
 if(sequence){
  // A tulipa vermelha da posição 364 cruza a branca durante o giro da câmera.
  sequence.neighbors.sort((a,b)=>Number(b.slot===364)-Number(a.slot===364)||b.distance-a.distance)
  sequence.bloom=0
  if(!opening){plants.geometry.setDrawRange(0,0);selected.mesh.visible=false}
 }
 resize()
 syncBreeze()
 }
 function highlight(index,amount){
 progress=amount
 if(selected?.index!==index)rebuild(index)
 else draw()
 }
 function restore(){
 if(selected&&!sequence)rebuild()
 }
 function adjust(v){
 if(!v)dx=zoom=0
 else zoom=T.MathUtils.clamp(zoom+v,-.26,.52)
 draw()
 }
 function bindMarker(element,activate){
 let drag,moved
 element.onpointerdown=e=>{
 moved=false
 drag={x:e.clientX,y:e.clientY,origin:dx}
 element.setPointerCapture(e.pointerId)
 }
 element.onpointermove=e=>{
 if(!drag)return
 if(!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
 moved=true
 dx=T.MathUtils.clamp(drag.origin+(drag.x-e.clientX)*14/innerHeight,-6,6);draw()
 }
 element.onlostpointercapture=()=>drag=null
 element.onclick=e=>{if(!moved||e.detail===0)activate(e)}
 }
 canvas.tabIndex=-1
 canvas.onwheel=e=>adjust(-Math.sign(e.deltaY)*.08)
 bindMarker(canvas,e=>{
 if(!points.length)return
 const ray=new T.Raycaster()
 ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
 const hit=ray.intersectObject(plants,false)[0]
 if(!hit)return
 const target=points.find(({start,end})=>hit.face.a>=start&&hit.face.a<end)
 target?.node.click()
 })
 return {show,adjust,highlight,restore,bindMarker,beginOpening,refreshOpening:draw,beginYear,isolateFirst,reveal,beginCrossing}
}


