import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import '@fontsource/dm-sans/latin-500.css'
import './style.css'
import './picker.css'
import picker from './picker.html?raw'
import {createIcons,Music2,Pause,Images,Camera,CalendarDays,ChevronLeft,ChevronRight,Heart,Hand,Plus,Minus,Scan,X,Flower2} from 'lucide'
import {paint} from './sky'
import {garden} from './garden'
const $=q=>document.querySelector(q)
const icons=()=>createIcons({icons:{Music2,Pause,Images,Camera,CalendarDays,ChevronLeft,ChevronRight,Heart,Hand,Plus,Minus,Scan,X,Flower2}})
const icon=name=>'<i data-lucide="'+name+'"></i>'
paint($('#sky'))
const field=garden($('#garden'))
const start=Date.parse('2025-12-19'),day=86400000
const index=d=>(Date.parse(d)-start)/day
const today=()=>index(new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}))
const iso=i=>new Date(start+i*day).toISOString().slice(0,10)
const date=i=>new Date(start+i*day).toLocaleDateString('pt-BR',{dateStyle:'long',timeZone:'UTC'})
let current=today(),mode=0
const memories=new Map()
let examples=localStorage.examples!=="off"
const visibleDays=()=>[...memories.keys()].filter(i=>examples||!memories.get(i).demo)
for(const [i,text] of [[0,'A melhor parte daquele dia foi descobrir que a gente tinha um amanhã.'],[57,'Eu ainda lembro do seu sorriso quando começou a chover.'],[125,'Se eu pudesse guardar uma tarde num potinho, seria essa.'],[204,'Você roubou meu casaco e eu ganhei mais um motivo pra te abraçar.'],[274,'A gente errou o caminho e achou nosso lugar favorito.'],[330,'Que sorte a minha dividir os domingos com você.']])memories.set(i,{text,demo:true})
const db=await new Promise((resolve,reject)=>{
 const req=indexedDB.open('nosso-jardim',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('fotos')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})
function add(i,item){
 const old=memories.get(i)
 old?.urls?.forEach(url=>URL.revokeObjectURL(url))
 memories.set(i,{...item,urls:item.files.map(file=>URL.createObjectURL(file))})
}
const req=db.transaction('fotos').objectStore('fotos').getAll()
await new Promise(resolve=>req.onsuccess=()=>{for(const item of req.result)add(item.i,item);resolve()})
const modal=$('dialog')
function popup(html){
 modal.innerHTML='<button class="close" aria-label="Fechar">'+icon('x')+'</button>'+html
 $('.close').onclick=()=>modal.close()
 icons()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
const thumb=i=>memories.get(i).demo?'<img class="sample" style="filter:hue-rotate('+i+'deg)" src="/sample.svg" alt="Ilustração de exemplo">':'<img src="'+memories.get(i).urls[0]+'" alt="Foto de '+date(i)+'">'
function openDay(i){
 let item=memories.get(i)
 if(!item||(!examples&&item.demo))return edit(i)
 popup('<h2>'+date(i)+'</h2>'+(item.demo?thumb(i):item.urls.map(u=>'<img alt="Lembrança" src="'+u+'">').join(''))+'<blockquote></blockquote><button class="action">'+(item.demo?'Usar minhas fotos':'Editar lembrança')+'</button>'+(item.demo?'<small>Exemplo com ilustração</small>':''))
 $('blockquote').textContent=item.text
 $('.action').onclick=()=>edit(i)
}
function edit(i){
 popup('<h2>Guardar lembrança</h2><form><label>Dia<input type="date" required min="'+iso(0)+'" max="'+iso(today())+'" value="'+iso(i)+'"></label><label>Fotos<input type="file" multiple accept="image/*"></label><label>Seu bilhete<textarea rows="4" placeholder="O que você quer que ela lembre?"></textarea></label><small>Salvo somente neste navegador.</small><button class="action">Guardar no jardim</button></form>')
 const input=$('input'),files=$('input[type=file]'),note=$('textarea')
 function sync(){
 let m=memories.get(index(input.value))
 files.required=!m?.files
 note.value=m?.files?m.text:''
 $('form small').textContent=m?.files?'As novas fotos serão adicionadas às existentes neste navegador.':'Salvo somente neste navegador.'
 }
 sync();input.onchange=sync
 $('form').onsubmit=e=>{
 e.preventDefault()
 let j=index(input.value),item={i:j,text:note.value,files:[...(memories.get(j)?.files||[]),...files.files]}
 let tx=db.transaction('fotos','readwrite')
 tx.objectStore('fotos').put(item,j)
 tx.oncomplete=()=>{add(j,item);current=Math.max(current,j);render();openDay(j)}
 tx.onabort=()=>$('form small').textContent='Falha ao salvar. Confira o espaço disponível.'
 }
}
function album(){
 popup('<h2>Nosso álbum</h2><button class="action">Adicionar lembrança</button><button class="link" id="examples"></button><section></section>')
 $('.action').onclick=()=>edit(current)
 document.querySelector("#examples").textContent=examples?"Ocultar exemplos":"Mostrar exemplos"
 document.querySelector("#examples").onclick=()=>{
 examples=!examples
 localStorage.examples=examples?"on":"off"
 render();album()
 }
 for(const i of visibleDays().sort((a,b)=>b-a)){
 let btn=document.createElement('button')
 btn.innerHTML=thumb(i)+'<span>'+date(i)+(memories.get(i).demo?' · Exemplo':'')+'</span>'
 btn.onclick=()=>openDay(i)
 $('section').append(btn)
 }
}
$('#album').onclick=album
$('#date').onclick=()=>{
 popup('<h2>Dia no jardim</h2><input aria-label="Escolher data" type="date" min="'+iso(0)+'" max="'+iso(today())+'" value="'+iso(current)+'"><button class="action">Ver jardim</button><button class="link">Voltar para hoje</button><button class="link" id="entry"></button>')
 const input=$('input')
 const sync=()=>$('#entry').textContent=visibleDays().includes(index(input.value))?'Abrir lembrança':'Adicionar lembrança'
 sync();input.onchange=sync
 $('.action').onclick=()=>{if(input.reportValidity()&&input.value){current=index(input.value);render();modal.close()}}
 $('.link').onclick=()=>{current=today();render();modal.close()}
 $('#entry').onclick=()=>{if(input.reportValidity()&&input.value)openDay(index(input.value))}
}
function render(){
 document.body.classList.toggle('aerial',mode===1)
 const map=new Map()
 $('#pins').replaceChildren()
 for(let i of visibleDays()){
 if(i>current)continue
 const node=document.createElement('button')
 node.setAttribute('aria-label','Ver lembrança de '+date(i))
 node.innerHTML=icon('camera')
 node.onclick=()=>openDay(i)
 map.set(i,node);$('#pins').append(node)
 }
 $('#summary').textContent=(current+1)+' '+(current?'flores':'flor')+' • Uma para cada dia juntos'
 $('#date span').textContent=date(current)
 $('#next').disabled=current>=today();$('#prev').disabled=!current
 field.show(current+1,map,mode)
 if(mode===2){
 const j=Math.max(...map.keys())
 if(!map.size){
 document.querySelector("#stage").innerHTML='<button class="action">Adicionar lembrança</button>'
 return
 }
 $('#stage').innerHTML='<button class="polaroid">'+thumb(j)+date(j)+'</button>'

 }
 icons()
}
$('#prev').onclick=()=>{current--;render()}
$('#next').onclick=()=>{current++;render()}
for(const [id,v] of [['plus',.12],['minus',-.12],['reset',0]])$('#'+id).onclick=()=>field.adjust(v)
let last=today()
setInterval(()=>{let now=today();if(now!==last){if(current===last)current=now;last=now;render()}},30000)
let audio,timer
$('#sound').onclick=()=>{
 if(audio){clearInterval(timer);audio.close();audio=null}
 else{
 audio=new AudioContext()
 let i=0
 function play(){
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.frequency.value=220*2**([0,7,12,16,14,7,5,12,16,19,16,12,3,10,15,19,17,12,5,12,17,16,12,7][i++%24]/12)
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.065,t+.05);gain.gain.exponentialRampToValueAtTime(.0001,t+2.8)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+3)
 }
 play();timer=setInterval(play,450)
 }
 $('#sound').innerHTML=icon(audio?'pause':'music-2')
 $('#sound').setAttribute('aria-label',audio?'Pausar música':'Tocar música');icons()
}
if(location.search.includes('v=')){
 document.body.classList.add('test')
 document.body.insertAdjacentHTML('beforeend',picker)
 window.variants=[0,1,2].map(i=>()=>{mode=i;field.adjust(0);render();return $('#stage').innerHTML})
 $('#stage').onclick=e=>{if(e.target.closest(".action"))edit(current)
 if(e.target.closest('.polaroid'))openDay(Math.max(...visibleDays().filter(i=>i<=current)))}
 await import('./picker.js')
}else render()


