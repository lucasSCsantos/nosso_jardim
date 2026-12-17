function trilha(p,t,portrait){
 const z=6.9-p*9+.24*Math.cos(t*.52)
 const x=1.45*Math.sin(z*.62-.45)
 return {
  eye:[x,2.05+.13*Math.sin(p*6)+.08*Math.cos(t*.65),z],
  target:[1.45*Math.sin((z-3)*.62-.45)*.68,1.54,z-4.4],
  wave:1
 }
}

function onda(p,t,portrait){
 const reach=portrait?2.65:2.35
 const distance=reach+7.6*p
 const angle=.18*Math.cos(.38*t)-.36*p
 return {
  eye:[-1+Math.sin(angle)*distance,1.86+p*3.7+.08*Math.sin(t),Math.cos(angle)*distance],
  target:[-1+p,1.43+p*.31,-2*p],
  wave:p
 }
}

function voo(p,t,portrait){
 const arc=1-p
 const angle=1.26-arc*.74+.06*Math.sin(t*.55)
 const reach=(portrait?1.62:1.27)+2.7*arc
 return {
  eye:[-1+reach*Math.sin(angle),1.78+arc**2*(portrait?14:Math.min(10,15/innerWidth*innerHeight))+.14*Math.cos(t*.58),reach*Math.cos(angle)],
  target:[-1.18*(1-arc),1.28,-2*arc],
  wave:1
 }
}

const mix=(a,b,u)=>a+(b-a)*u
const angle=({eye,target})=>Math.atan2(target[0]-eye[0],eye[2]-target[2])
const reach=({eye,target})=>Math.hypot(target[0]-eye[0],target[2]-eye[2])

function encontro(p,t,portrait){
 // As três primeiras mensagens percorrem toda a Trilha.
 if(p<=2/3)return trilha(p*1.5,t,portrait)
 const start=trilha(1,t,portrait)
 const flower=voo(1,t,portrait)
 if(p===1)return flower

 // Depois das últimas pedras, contornar o canteiro antes de descer até a flor.
 const u=3*p-2,v=1-u
 const curve=(a,b,c,d)=>a*v**3+3*b*u*v*v+3*c*u*u*v+d*u**3
 const x=curve(start.eye[0],2.6,3.15,flower.eye[0])
 const y=curve(start.eye[1],3.9,3.15,flower.eye[1])
 const z=curve(start.eye[2],-4.1,1.3,flower.eye[2])
 // Girar progressivamente, reservando o fim do movimento para a aproximação.
 const turn=1-v*v
 const yaw=mix(angle(start),angle(flower),turn)
 const distance=mix(reach(start),reach(flower),u)
 const focusY=mix(start.target[1],flower.target[1],u)
 return {
  eye:[x,y,z],
  target:[x+distance*Math.sin(yaw),focusY,z-distance*Math.cos(yaw)],
  wave:1
 }
}

// A escolha é fixa. O painel apenas exibe os movimentos disponíveis.
export const openings=[
 {name:'Trilha',shot:trilha},
 {name:'Onda',shot:onda},
 {name:'Voo',shot:voo},
 {name:'Encontro',shot:encontro}
]
export const activeOpening=openings.find(item=>item.shot===encontro)

export function startOpening(field,days){
 const {shot}=activeOpening
 const start=performance.now()
 let changed=start,step=0,duration=0
 function pose(still){
  const now=performance.now()
  const t=still?0:(now-start)/1000
  const fraction=still||!duration?1:Math.min(1,(now-changed)/duration)
  const eased=fraction*fraction*(3-2*fraction)
  const p=step?(step-1+eased)/3:0
  const view=shot(p,t,innerHeight>innerWidth)
  if(!still){
   const intro=Math.exp(-t*.94)
   view.eye[2]+=intro*1.55
   view.eye[1]+=intro*1.25
  }
  return view
 }
 field.beginOpening(days,pose,shot===onda)
 return index=>{
  changed=performance.now()
  step=index
  duration=index===0?0:shot===encontro?(index===3?7200:3350):2050
  field.refreshOpening()
  return matchMedia('(prefers-reduced-motion: reduce)').matches?0:duration
 }
}
