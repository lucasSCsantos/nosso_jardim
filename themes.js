import {settings} from './preferences'
const firstGarden={
 sky:['#c7e4e9','#f6f2dc','#ffedca','#b8cb8b'],
 hills:['#d5ddc4','#c3d1af','#abc291','#94af74'],
 trees:['#759557','#91aa5b','#b6c86e','#d4da82'],trunk:'#808759',
 ground:'#809441',grass:['#98b83e','#aebd50','#6a9437','#497930','#ced564'],stone:'#dbc092',fog:'#fff5d9',
 stem:'#79a043',leaves:['#57933e','#99b94b'],
 petals:['#ff647b','#f64554','#ff9ea9','#ffbd58','#ff7861','#e797ce','#ee4381'],
 paper:'#faf2df',floor:'#e3e7c9'
}
export function gardenTheme(year=1){
 const theme=baseTheme(year)
 const color=settings.colors[year]
 return color?{...theme,petals:[color],accent:color}:theme
}
function baseTheme(year){
 if(year===1)return firstGarden
 const hue=(155+(year-2)*47.5)%360
 const color=(h,s,l)=>'hsl('+((h+360)%360)+','+s+'%,'+l+'%)'
 const green=(s,l,offset=0)=>color(hue+offset,s,l)
 const petals=270+(year-2)*67.5
 return {
  sky:[color(hue+50,36,84),color(hue+70,28,94),color(petals,35,93),green(24,75)],
  hills:[green(17,84),green(20,76),green(24,65),green(26,53)],
  trees:[green(26,40),green(30,49),green(30,62),green(30,72)],trunk:green(16,36),
  ground:green(25,43),grass:[green(32,53),green(32,64),green(35,43),green(32,33),green(31,72)],
  stone:color(35+(year-2)*8,30,75),fog:color(hue+50,35,94),stem:green(34,45),leaves:[green(35,39),green(35,58)],
  petals:[color(petals,60,68),color(petals+24,66,76),color(petals-18,65,58),color(petals+50,55,79)],
  paper:color(petals,30,96),floor:green(23,85),
  flower:{petals:6+year,layers:1+(year-2)%3,curl:.07+.13*((year*.61803398875)%1)}
 }
}
