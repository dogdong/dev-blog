<script setup>
import {ref,computed} from 'vue'
import {useData} from 'vitepress'
import sites from './sites.json'
import SponsorSlots from '../components/SponsorSlots.vue'
const {lang}=useData()
const tr=(zh,en)=>lang.value==='en'?en:zh
const categories=[
  ['all','全部','All'],['ai','AI','AI'],['dev','开发','Development'],
  ['design','设计','Design'],['work','效率','Productivity'],['docs','文档','Docs']
]
const icons={
  chat:'M21 11a9 9 0 0 1-9 9H3l2-4a9 9 0 1 1 16-5ZM8 11h.1m3.9 0h.1m3.9 0h.1',
  branch:'M6 3v12m0 0c0-7 12-1 12-8M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  shapes:'M8 10l4-8 4 8ZM3 14h7v7H3ZM21 17.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
  phone:'M8 2h8q3 0 3 3v14q0 3-3 3H8q-3 0-3-3V5q0-3 3-3Zm3 16h2',
  pen:'M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20Zm11-15 4 4M13 21h8',
  star:'M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2ZM19 2v5m-2.5-2.5h5',
  code:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
  hex:'M12 2l9 5v10l-9 5-9-5V7ZM8 13q4 6 8 0M9 10h.1m5.9 0h.1',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  page:'M5 2h10l5 5v15H5ZM14 2v6h6M9 12h7m-7 5h5',
  layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',
  palette:'M12 2a10 10 0 1 0 0 20c5 0-3-7 5-7 8 0 6-13-5-13ZM7 10h.3M11 7h.3M16 8h.3M7 15h.3',
  check:'M21 12a9 9 0 1 1-6-8.5M8 11l4 4 10-11',
  cube:'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10'
}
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
    <h1>{{tr('开发者导航','Developer Resources')}}<span>.</span></h1>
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
        <i aria-hidden="true"><svg viewBox="0 0 24 24" stroke-linejoin="round"><path :d="icons[site.icon]"/></svg></i>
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
