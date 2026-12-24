<script setup>
import {useData} from 'vitepress'
defineProps({section:String})
const {lang}=useData()
const titles={
  resources:['开发者导航','Developer Resources'],
  tools:['工具箱','Tools'],
  writing:['文章','Writing'],
  projects:['作品','Projects'],
  about:['关于','About']
}
</script>
<template>
  <div class="section-title">
    <div class="overline">OTTO / {{section.toUpperCase()}}</div>
    <h1>{{titles[section][lang==='en'?1:0]}}</h1>
  </div>
</template>
<style scoped>
.overline{font:600 13px var(--vp-font-family-mono);letter-spacing:.06em;color:var(--vp-c-brand-1)}
.section-title h1{font-size:clamp(36px,5.6vw,60px);font-weight:680;line-height:1.2;letter-spacing:-.04em;margin:16px 0;text-wrap:balance;overflow-wrap:anywhere}
</style>
