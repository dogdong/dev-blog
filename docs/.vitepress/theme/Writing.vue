<script setup>
import FilterMenu from './FilterMenu.vue'
import SponsorCard from './SponsorCard.vue'
import {computed,ref,watch} from 'vue'
import {useData,withBase} from 'vitepress'
const {lang,frontmatter}=useData()
const en=computed(()=>lang.value==='en')
const posts=computed(()=>frontmatter.value.writing||[])
const category=ref(''),tag=ref(''),month=ref('')
watch(lang,()=>{category.value=tag.value=month.value=''})
const unique=values=>[...new Set(values)]
const months=computed(()=>unique(posts.value.map(p=>p.date.slice(0,7))))
const filtered=computed(()=>posts.value.filter(p=>
 (!category.value||category.value===p.category)&&(!tag.value||p.tags.includes(tag.value))&&p.date.startsWith(month.value)))
const archive=computed(()=>months.value.map(date=>({
 date,items:filtered.value.filter(p=>p.date.startsWith(date))
})).filter(group=>group.items.length))
</script>
<template>
  <main class="writing">
    <header><h1>{{en?'Writing':'文章'}}</h1>
      <a :href="withBase(en?'/en/feed.xml':'/feed.xml')">{{en?'RSS feed':'订阅 RSS'}} ↗</a>
    </header>
    <div class="filters">
      <FilterMenu v-model="category" :label="en?'Category':'分类'" :all="en?'All categories':'全部分类'" :items="unique(posts.map(p=>p.category))" />
      <FilterMenu v-model="tag" :label="en?'Tag':'标签'" :all="en?'All tags':'全部标签'" :items="unique([...frontmatter.pinnedTags,...posts.flatMap(p=>p.tags)])" />
      <FilterMenu v-model="month" :label="en?'Archive':'归档'" :all="en?'All months':'全部月份'" :items="months" />
      <button v-if="category||tag||month" @click="category=tag=month=''">{{en?'Reset':'重置'}}</button>
    </div>
    <p v-if="!archive.length" role="status">{{en?'No matching posts.':'没有符合条件的文章。'}}</p>
    <section v-for="group in archive" :key="group.date">
      <h2>{{group.date}}</h2>
      <article v-for="p in group.items" :key="p.path">
        <a :href="withBase(p.url)">
          <h3>{{p.title}}</h3>
          <p v-if="p.description">{{p.description}}</p>
          <small><time>{{p.date}}</time> · {{p.category}} · {{p.minutes}}{{en?' min read':' 分钟阅读'}}</small>
        </a>
        <button v-for="t in p.tags" :key="t" @click="tag=t">#{{t}}</button>
      </article>
    </section>
    <footer class="page-bottom-ad"><SponsorCard footer /></footer>
  </main>
</template>
<style scoped>
.writing{width:min(87%,800px);margin:clamp(36px,6vw,80px) auto 96px}
header,.filters{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header{justify-content:space-between}
header a,button{color:var(--vp-c-brand-1);font-size:14px}
h1{font-size:38px;font-weight:650;line-height:1.3;letter-spacing:-.04em}
.filters{margin:22px 0 32px;gap:4px 26px}
section{display:grid;grid-template-columns:115px 1fr;border-top:1px solid var(--vp-c-divider)}
h2,small{font:13px ui-monospace,monospace;color:var(--vp-c-text-2)}
h2{padding-top:30px}
article{grid-column:2;padding:24px 0;line-height:1.6}
article+article{border-top:1px dashed var(--vp-c-divider)}
h3{font-size:21px;font-weight:600}
a:hover h3,button:hover{color:var(--vp-c-brand-1);text-decoration:underline}
p{color:var(--vp-c-text-2);margin:6px 0 12px;font-size:15px}
article button{margin-left:12px;font-size:13px}
@media(max-width:620px){section{display:block}.filters{gap:4px 16px}h2{padding-top:20px}article{padding:12px 0 20px}}
</style>
