<script setup>
import {ref} from 'vue'

const text='Hello World'
const title=ref(null)
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const bounces=new WeakMap()
let lastSweep=-Infinity

function bounce(el,delay){
  bounces.get(el)?.cancel()
  const animation=el.animate([
    {transform:'translateY(0)'},
    {transform:'translateY(.045em) scaleY(.94)',offset:.11},
    {transform:'translateY(-.21em) scaleY(1.035)',offset:.38},
    {transform:'translateY(.025em)',offset:.7},
    {transform:'translateY(-.025em)',offset:.85},
    {transform:'translateY(0)'}
  ],{duration:510,delay,easing:'ease-out'})
  bounces.set(el,animation)
}

function pulse(code){
  if(!title.value||still())return
  const now=performance.now()
  const sweep=now-lastSweep>550
  if(sweep)lastSweep=now
  let repeat=0
  Array.from(title.value.children).forEach((el,i)=>{
    if(text[i]===' ')return
    if(code==='Key'+text[i].toUpperCase())bounce(el,repeat++*65)
    if(code==='Space')bounce(el,Math.abs(i-5)*32)
    if(sweep)el.animate([
      {backgroundPosition:'100% 0, center, center'},
      {backgroundPosition:'0% 0, center, center'}
    ],{duration:340,delay:i*36})
  })
}
defineExpose({pulse})

function follow(event){
  if(still())return
  const x=event.clientX-title.value.getBoundingClientRect().left
  for(const el of title.value.children){
    const dx=x-el.offsetLeft
    const weight=Math.exp(-(((dx-el.offsetWidth/2)/34)**2))
    el.style.setProperty('--lift',(-.13*weight)+'em')
    el.style.setProperty('--shine',dx+'px')
  }
}
function reset(){
  for(const el of title.value.children){
    el.style.removeProperty('--lift')
    el.style.removeProperty('--shine')
  }
}
</script>
<template>
  <h1 ref="title" class="metal" :aria-label="text" @pointermove="follow" @pointerenter="follow"
      @pointerleave="reset" @pointercancel="reset" @pointerup="$event.pointerType==='touch' && reset()">
    <span v-for="(char,i) in text" :key="i" aria-hidden="true">{{char}}</span>
  </h1>
</template>
<style scoped>
.metal{position:relative;width:max-content;white-space:pre;--edge:#1d2635;--mid:#536984;--glint:#368dda}
.dark .metal{--edge:#f7fbff;--mid:#a5bad5;--glint:#64deff}
.metal span{display:inline-block;transform-origin:center 85%;translate:0 var(--lift,0);transition:translate .22s cubic-bezier(.22,.8,.35,1.25)}
@supports (background-clip:text) or (-webkit-background-clip:text){
  .studio .hero .metal span{
    color:transparent;
    background-image:linear-gradient(110deg,transparent 33%,var(--glint) 50%,transparent 67%),
      radial-gradient(ellipse 1.15em .9em at var(--shine,-3em) 45%,var(--glint),transparent),
      linear-gradient(168deg,var(--edge) 18%,var(--mid) 46%,var(--edge) 72%,var(--mid));
    background-size:400% 100%,100% 100%,100% 100%;
    background-position:100% 0,center,center;
    background-repeat:no-repeat;
    -webkit-background-clip:text;background-clip:text
  }
}
@media(forced-colors:active){.studio .hero .metal span{background:none;color:CanvasText}}
@media(prefers-reduced-motion:reduce){.metal span{transition:none;translate:none}}
</style>
