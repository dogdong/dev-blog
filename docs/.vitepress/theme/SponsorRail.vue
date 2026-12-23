<script setup lang="ts">
import {onMounted,onUnmounted,ref,watch} from 'vue'
import {useData,useRoute} from 'vitepress'
import SponsorCard from './SponsorCard.vue'
const route=useRoute()
const {lang}=useData()
const closed=ref(false),left=ref(0),width=ref(150)
let observer:ResizeObserver|undefined
let frame=0
function measure(){
  const content=document.querySelector('.studio, .writing, .VPDoc .content-container')
  const gap=content?.getBoundingClientRect().left??0
  width.value=Math.min(150,Math.floor(gap-32))
  left.value=width.value>=132?(gap-width.value)/2:0
}
function reset(){
  observer?.disconnect()
  left.value=0
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{
    const content=document.querySelector('.studio, .writing, .VPDoc .content-container')
    if(content)observer?.observe(content)
    measure()
  })
}
function close(){
  closed.value=true
  try{sessionStorage.setItem('otto-hide-rail','1')}catch{}
}
onMounted(()=>{
  try{closed.value=sessionStorage.getItem('otto-hide-rail')==='1'}catch{}
  observer=new ResizeObserver(measure)
  reset()
  watch(()=>route.path,reset,{flush:'post'})
  window.addEventListener('resize',measure)
})
onUnmounted(()=>{
  observer?.disconnect()
  cancelAnimationFrame(frame)
  window.removeEventListener('resize',measure)
})
</script>
<template>
  <div v-if="left && !closed" class="sponsor-rail" :style="{left:left+'px',width:width+'px'}">
    <SponsorCard floating />
    <button :aria-label="lang==='en'?'Close floating ad':'关闭悬浮广告'" @click="close">×</button>
  </div>
</template>
<style scoped>
.sponsor-rail{position:fixed;top:50%;transform:translateY(-50%);z-index:5;--travel:clamp(32px,8vh,92px)}
@keyframes drift{
  from{transform:translateY(calc(-50% - var(--travel)))}
  to{transform:translateY(calc(-50% + var(--travel)))}
}
@media(prefers-reduced-motion:no-preference){
  .sponsor-rail{animation:drift 7s ease-in-out -3.5s infinite alternate}
  .sponsor-rail:is(:hover,:focus-within){animation-play-state:paused}
}
button{position:absolute;top:3px;right:3px;width:30px;height:30px;font-size:18px;color:var(--vp-c-text-2);border-radius:50%}
button:hover{background:var(--vp-c-default-soft)}
@media(max-width:1199px),(max-height:539px),print{.sponsor-rail{display:none}}
</style>
