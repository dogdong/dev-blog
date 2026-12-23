<script setup lang="ts">
import {iconUrl} from '../icons.mts'
import {onMounted,onUnmounted,watch} from 'vue'
import {useData,withBase} from 'vitepress'
import {eyes} from './eyes'
const {lang,isDark}=useData()

// Keep a static smile in the initial HTML. Only change files on expression
// changes, never on individual animation frames or gaze coordinates.
const icon={idle:'favicon',watch:'otto-watch',wow:'otto-wow',dance:'otto-dance',sleep:'otto-sleep',blink:'otto-sleep'}
function showIcon(name:string,dark:boolean){
  const link=document.getElementById('otto-icon')
  const href=withBase(iconUrl(name+'-'+(dark?'dark':'light')+'.svg'))
  if(link && link.getAttribute('href')!==href)link.setAttribute('href',href)
}
onMounted(()=>{
  watch(()=>[icon[eyes.value.mood],isDark.value] as const,([name,dark])=>showIcon(name,dark),{immediate:true})
})
onUnmounted(()=>showIcon(icon.idle,isDark.value))
</script>

<template>
  <svg class="otto" width="106" height="30" viewBox="0 0 212 60"
    role="img" :aria-label="lang==='en'?'Otto · Home':'奥托 · 首页'" :data-mood="eyes.mood">
    <g v-for="x in [30,182]" :key="x" :transform="'translate('+x+' 30)'">
      <rect x="-30" y="-28" width="60" height="56" rx="24" fill="currentColor"/>
      <rect x="-21" y="-19" width="42" height="38" rx="15" fill="#0c192a"/>
      <g :transform="'translate('+eyes.dx*2+' '+eyes.dy*2+')'"
        :fill="eyes.mood==='sleep'?'#65bdca':'#18e6fc'">
        <rect v-for="p in eyes.pixels" :key="p.x+':'+p.y" :x="p.x*5.6-3" :y="p.y*5.6-3" width="6" height="6"/>
      </g>
    </g>
    <path v-for="x in [59,107]" :key="x" :transform="'translate('+x+' 3)'"
      fill="currentColor" d="M5 0H41Q46 0 46 5V10Q46 15 41 15H32V49Q32 54 27 54H19Q14 54 14 49V15H5Q0 15 0 10V5Q0 0 5 0Z"/>
  </svg>
</template>

<style>
.otto{color:#0b101b;display:block;flex:none}
html.dark .otto{color:#f4f4f0}
@media(max-width:640px){.otto{width:88px;height:25px}}
</style>
