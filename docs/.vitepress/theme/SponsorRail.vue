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
.sponsor-rail{position:fixed;left:max(16px,calc(50vw - 756px));top:50%;width:150px;transform:translateY(-50%);z-index:5}
button{position:absolute;top:3px;right:3px;width:30px;height:30px;font-size:18px;color:var(--vp-c-text-2);border-radius:50%}
button:hover{background:var(--vp-c-default-soft)}
@media(max-width:1359px),(max-height:539px),print{.sponsor-rail{display:none}}
</style>
