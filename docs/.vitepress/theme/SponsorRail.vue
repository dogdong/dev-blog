<script setup lang="ts">
import {onMounted,ref} from 'vue'
import {useData} from 'vitepress'
import SponsorCard from './SponsorCard.vue'
const {lang}=useData()
const closed=ref(false)
function close(){
  closed.value=true
  try{sessionStorage.setItem('otto-hide-rail','1')}catch{}
}
onMounted(()=>{
  try{closed.value=sessionStorage.getItem('otto-hide-rail')==='1'}catch{}
})
</script>
<template>
  <div v-if="!closed" class="sponsor-rail">
    <SponsorCard floating />
    <button :aria-label="lang==='en'?'Close floating ad':'关闭悬浮广告'" @click="close">×</button>
  </div>
</template>
<style scoped>
.sponsor-rail{position:fixed;left:24px;top:50%;width:150px;transform:translateY(-50%);z-index:5;--travel:clamp(48px,12vh,140px)}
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
@media(max-width:1359px),(max-height:539px),print{.sponsor-rail{display:none}}
</style>
