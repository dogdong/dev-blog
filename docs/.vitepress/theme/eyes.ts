import {shallowRef} from 'vue'

// Both the navigation SVG and the LED canvas read these same five-column glyphs.
const glyphs={
  idle:['00100','01010','10001'],
  watch:['01110','01110','01110','01110','01110'],
  dance:['00100','01110','11011','10001'],
  wow:['01110','10001','10001','10001','01110'],
  blink:['11111'],
  sleep:['11111']
}
export type Mood=keyof typeof glyphs
function pixels(mood:Mood){
  return glyphs[mood].flatMap((row,y)=>Array.from(row,(bit,x)=>({bit,x:x-2,y:y-Math.floor(glyphs[mood].length/2)})).filter(p=>p.bit==='1'))
}
export const eyes=shallowRef({mood:'idle' as Mood,dx:0,dy:0,pixels:pixels('idle')})
export function setEyes(mood:Mood,dx=0,dy=0){
  const prev=eyes.value
  if(prev.mood!==mood||prev.dx!==dx||prev.dy!==dy)
    eyes.value={mood,dx,dy,pixels:mood===prev.mood?prev.pixels:pixels(mood)}
}
