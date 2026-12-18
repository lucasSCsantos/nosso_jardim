export const defaults=[
 'Há um ano, eu te fiz uma pergunta.',
 'Desde aquele sim, até os dias mais comuns ganharam outra cor.',
 'Guardei uma flor para cada dia nosso.',
 'Vamos ver do início?'
]
export const storyDefaults={
 waitingTitle:'Nosso jardim',
 waitingDate:'19 de dezembro de 2026 · 18h',
 waitingZone:'Horário de São Paulo',
 days:'Dias',hours:'Horas',minutes:'Minutos',seconds:'Segundos',
 begin:'Clique para começar',
 installNote:'Para uma experiência em tela cheia, instale o jardim e abra pelo ícone.',
 install:'Instalar o jardim',
 instructions:'Como instalar',
 installed:'Abra o jardim pelo ícone na tela inicial para começar.',
 iosHelp:'No Safari, toque em Compartilhar, escolha Adicionar à Tela de Início e toque em Adicionar.',
 androidHelp:'Abra este link no Chrome. No menu ⋮, toque em Adicionar à tela inicial e depois em Instalar.',
 desktopHelp:'No Chrome ou Edge, procure o ícone de instalação na barra de endereço ou a opção de instalar no menu. Se não aparecer, você pode continuar aqui.',
 advance:'Toque para continuar',
 firstHint:'Toque na primeira flor',
 firstNote:'',
 firstCaption:'{data}',
 nextPhoto:'Continuar nossa história',
 calendar:'{data}',
 goldenHint:'Toque na flor',
 heading:'{jardim} · {data}',
 greeting:'Meu amor,',
 letter:'Há um ano, perto das seis, eu te fiz uma pergunta. Hoje, quando olho pra esse jardim, penso em todos os dias que vieram depois do seu sim.\n\nSe eu pudesse voltar àquela tarde, faria a mesma pergunta. E hoje, com você aqui, quero continuar plantando os nossos dias.',
 otherLetter:'Mais um ano nosso floresceu. Ainda gosto de lembrar daquele fim de tarde em que a gente começou.\n\nSe eu pudesse voltar àquela tarde, faria a mesma pergunta. E hoje, com você aqui, quero continuar plantando os nossos dias.',
 photos:'Ver fotos',
 nextLetter:'Continuar',
 closing:'Assim ficou o nosso primeiro jardim.',
 blankPage:'Deixamos uma página em branco.',
 newGarden:'Aqui começa o nosso segundo jardim.',
 daily:'Todos os dias, uma nova flor vai nascer aqui.',
 returnVisit:'Volte quando quiser para acompanhar cada brotinho crescer e se abrir.',
 enter:'Ver o {jardim}',
 laterWelcome:'Um novo jardim\ncomeça agora.',
 pause:'Pausar',resume:'Retomar',skip:'Pular',repeat:'Repetir',explore:'Explorar jardim'
}
export const settings={messages:defaults,story:{...storyDefaults},colors:{},music:null}
export function storyText(key,garden,date){
 return settings.story[key].replaceAll('{jardim}',garden+'º jardim').replaceAll('{data}',date)
}
let db
export async function loadSettings(){
 db=await new Promise((resolve,reject)=>{
  const request=indexedDB.open('preferencias-jardim',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('config')
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
 const request=db.transaction('config').objectStore('config').get('jardim')
 await new Promise((resolve,reject)=>{
  request.onsuccess=()=>{
   Object.assign(settings,request.result)
   settings.story={...storyDefaults,...settings.story}
   resolve()
  }
  request.onerror=()=>reject(request.error)
 })
}
export async function saveSettings(changes){
 const tx=db.transaction('config','readwrite')
 const store=tx.objectStore('config')
 const request=store.get('jardim')
 request.onsuccess=()=>store.put({...request.result,...changes},'jardim')
 await new Promise((resolve,reject)=>{
  tx.oncomplete=resolve
  tx.onabort=()=>reject(tx.error)
 })
 Object.assign(settings,changes)
}
