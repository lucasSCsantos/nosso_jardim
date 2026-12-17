import {gardenTheme} from './themes'
export function paint(canvas,theme=gardenTheme()){
 const w=canvas.width=1600,h=canvas.height=1000,c=canvas.getContext('2d')
 let seed=55
 const r=()=> (seed=seed*16807%2147483647)/2147483647
 const dot=(x,y,a,b,color,angle=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,7);c.fill()}
 let g=c.createLinearGradient(0,0,0,550)
 theme.sky.forEach((s,i)=>g.addColorStop(i/3,s))
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let [x,y,a] of [[180,145,230],[1420,100,242],[1120,268,94],[425,235,80],[80,300,110]]){
 for(let i=0;i<340;i++){
 const u=r()*2-1
 dot(x+u*a,y-r()*a*.28*(1-u*u),a*r()*.43,6+r()*a*.102,'#fffdf215')
 }}
 for(let k=0;k<4;k++){
 let color=theme.hills[k]
 for(let x=0;x<w;x+=2){
 let y=340+k*36+Math.sin(x*.009+k*2)*24-65*Math.abs(x/800-1)
 c.fillStyle=color;c.fillRect(x,y,3,600)
 if(k>0&&r()<.18){
 let a=r()*22
 dot(x,y,a*.6,a,color)
 }}
 }
 function tree(x,y,size){
 c.fillStyle=theme.trunk;c.fillRect(x-size*.04,y-size*1.6,size*.08,size*1.6)
 for(let i=0;i<650;i++){
 let u=r()*2-1,v=r()*2-1
 if(u*u+v*v>1)continue
 c.globalAlpha=144/255
 dot(x+size*u*.7,y+size*(v-1.5),size*(.03+r()*.14),size*.13,theme.trees[Math.max(0,Math.min(3,Math.floor(1.45+r()*1.4-v+u*.6)))])
 c.globalAlpha=1
 }}
 for(let x of [40,90,190,290,1290,1380,1520,1590]) tree(x,440,50+r()*65)
 for(let x of [0,1600])tree(x,470,178)
 for(let i=0;i<60000;i++)dot(r()*w,r()*550,.8,.8,r()<.5?'#ffffff40':'#69562e12')
}
