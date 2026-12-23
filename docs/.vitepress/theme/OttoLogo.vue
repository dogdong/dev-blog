<script setup lang="ts">
import {useData} from 'vitepress'
import {eyes} from './eyes'
const {lang}=useData()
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
