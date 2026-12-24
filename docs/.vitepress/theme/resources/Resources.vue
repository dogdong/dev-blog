<script setup>
import {ref,computed} from 'vue'
import {useData} from 'vitepress'
import sites from './sites.json'
import SponsorSlots from '../components/SponsorSlots.vue'
import ResourceIcon from './ResourceIcon.vue'
const {lang}=useData()
const tr=(zh,en)=>lang.value==='en'?en:zh
const categories=[
  ['all','全部','All'],['ai','AI','AI'],['dev','开发','Development'],
  ['design','设计','Design'],['work','效率','Productivity'],['docs','文档','Docs']
]
const query=ref(''),category=ref('all')
const matches=computed(()=>{
  const words=query.value.trim().toLowerCase().split(/\s+/)
  return sites.filter(site=>{
    if(category.value!=='all' && category.value!==site.category)return false
    const group=categories.find(([key])=>key===site.category)
    const text=[site.name,site.url,site.zh,site.en,...group].join(' ').toLowerCase()
    return words.every(word=>text.includes(word))
  })
})
</script>
<template>
  <main class="toolbox">
    <div class="kicker">OTTO / RESOURCES</div>
    <h1>{{tr('开发者导航','Developer Resources')}}</h1>
    <p>{{tr('从画原型到查文档，收集开发过程中常用的网站。','A collection of sites for designing, building and shipping software.')}}</p>
    <div class="filters">
      <label class="search">
        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input v-model="query" type="search" :aria-label="tr('搜索网站','Search resources')" :placeholder="tr('搜索网站、域名或用途…','Search resources…')" autocomplete="off">
        <small aria-live="polite">{{matches.length}} / {{sites.length}}</small>
      </label>
      <div class="categories" role="group" :aria-label="tr('网站分类','Categories')">
        <button v-for="[id,zh,en] in categories" :key="id" :aria-pressed="category===id" @click="category=id">{{tr(zh,en)}}</button>
      </div>
    </div>
    <SponsorSlots />
    <p v-if="!matches.length" class="empty">{{tr('没有找到相关网站。','No matching sites.')}} <button @click="query='';category='all'">{{tr('重置筛选','Reset filters')}}</button></p>
    <div class="cards">
      <a v-for="site in matches" :key="site.url" :class="site.category" :href="site.url" target="_blank" rel="noopener noreferrer">
        <ResourceIcon :icon="site.icon" :category="site.category" />
        <b aria-hidden="true">↗</b>
        <div><h2>{{site.name}}</h2><small>{{site.url.split('/')[2].replace(/^www\./,'')}}</small></div>
        <p>{{tr(site.zh,site.en)}}</p>
      </a>
    </div>
  </main>
</template>
<style scoped src="../tools/tools.css"></style>
<style scoped>
.cards a small{display:block;color:var(--vp-c-text-2);font:12px/1.6 var(--vp-font-family-mono);overflow-wrap:anywhere}
.cards .ai i{color:light-dark(#7550a9,#d1b1ff)}
.cards .design i{color:light-dark(#ae4267,#ffadc8)}
.cards .work i{color:light-dark(#92601c,#f5c07d)}
.cards .docs i{color:light-dark(#137260,#86e5cd)}
.cards a:hover b{color:var(--brand)}
.search input{flex:1}
</style>
