<script setup>
import {ref, onMounted, onUnmounted, computed} from 'vue'
import {useData, withBase} from 'vitepress'
import tools from './tools/catalog.json'
import sites from './resources/sites.json'
import ToolIcon from './tools/ToolIcon.vue'
import ResourceIcon from './resources/ResourceIcon.vue'
const {lang,frontmatter}=useData()
const en=computed(()=>lang.value==='en')
const link=path=>withBase((en.value?'/en/':'/')+path)
const canvas=ref(null)
const ready=ref(false)
let sculpture
const featuredTools=tools.filter(tool=>['json','timestamp','image','base64','qr'].includes(tool.id))
const resourceNames=['ChatGPT','Claude','GitHub','Figma','Apple Developer','MDN Web Docs']
const resources=resourceNames.map(name=>{
  const site=sites.find(item=>item.name===name)
  if(!site)return null
  return {...site,name: name==='Apple Developer'?'Apple':name==='MDN Web Docs'?'MDN':name}
}).filter(Boolean)
const projects=[
  {name:'开发博客',nameEn:'Development blog',kind:'VITEPRESS / WRITING',zh:'用 VitePress 构建的双语开发笔记与作品集。',en:'A bilingual development journal and portfolio built with VitePress.',href:'/posts/',labelZh:'阅读文章',labelEn:'Read articles'}
]
onMounted(async()=>{
  try{
    const {mount}=await import('./loop')
    // Let the browser paint the poster before setting up WebGL on the main thread.
    await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
    if(!canvas.value)return
    sculpture=mount(canvas.value,withBase('/piano.wav'),()=>{ready.value=true})
  }catch(error){
    console.warn('Keyboard preview only',error)
  }
})
onUnmounted(()=>sculpture?.dispose())
</script>
<template>
<div class="studio">
  <section id="home-hero" class="hero">
    <div class="hero-copy">
      <small class="eyebrow"><b>●</b> OTTO / {{en?'INDEPENDENT DEVELOPER':'INDEPENDENT DEVELOPER'}}</small>
      <h1 v-if="en">I build things<br>with code<span>.</span></h1>
      <h1 v-else>Hello World</h1>
      <p>{{en?'An independent developer who loves technology, design, and making useful things.':'记录思想，持续构建。'}}</p>
      <div class="hero-actions">
        <a class="key-cta" href="#toolbox">{{en?'Explore the toolbox':'探索工具箱'}} <span>↗</span></a>
        <a class="text-cta" href="https://github.com/yy-otto" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      </div>
    </div>
    <figure class="keyboard-figure">
      <div class="keyboard-stage" :class="{ready}">
        <img :src="withBase('/images/keyboard-preview.webp')" alt="" fetchpriority="high" draggable="false">
        <canvas ref="canvas" :aria-label="en?'3D mechanical keyboard. Click or type to play piano notes and make KeyBot dance.':'3D 机械键盘。点击或打字弹奏钢琴，让 KeyBot 随音符起舞。'"></canvas>
      </div>
      <figcaption><small>{{en?'Code by day. Piano by night.':'白天用键盘写代码，晚上用键盘弹钢琴。'}}</small></figcaption>
    </figure>
  </section>

  <section id="toolbox" class="home-tools">
    <header class="section-heading">
      <div><span class="section-index">01 / TOOLS</span><h2>{{en?'Useful tools':'常用工具'}}</h2></div>
      <a class="section-link" :href="link('tools/')">{{en?'All tools':'全部工具'}} ↗</a>
    </header>
    <div class="tool-grid">
      <a v-for="tool in featuredTools" :key="tool.id" class="tool-card" :href="withBase((en?'/en':'')+'/tools/'+tool.id+'.html')">
        <ToolIcon :id="tool.id" :icon="tool.icon" />
        <span class="tool-copy">
          <strong>{{tool.title[en?1:0]}}</strong>
          <small>{{tool.description[en?1:0]}}</small>
        </span>
        <span class="tool-arrow" aria-hidden="true">↗</span>
      </a>
    </div>
  </section>

  <section id="developer-nav" class="home-section resource-section">
    <header class="section-heading">
      <div><span class="section-index">02 / {{en?'RESOURCES':'RESOURCES'}}</span><h2>{{en?'Developer shortcuts':'开发者导航'}}</h2></div>
      <span class="section-note">{{en?'SIX PICKS FOR THE DAILY WORKFLOW':'日常开发常用的 6 个站点'}}</span>
    </header>
    <div class="resource-grid">
      <a v-for="site in resources" :key="site.name" class="resource-card" :href="site.url" target="_blank" rel="noopener noreferrer" :title="en?site.en:site.zh">
        <ResourceIcon :icon="site.icon" :category="site.category" />
        <span class="resource-copy"><strong>{{site.name}}</strong><small>{{en?site.en:site.zh}}</small></span>
        <span class="resource-arrow">↗</span>
      </a>
    </div>
  </section>

  <section id="selected-work" class="home-section work-section">
    <header class="section-heading">
      <div><span class="section-index">03 / {{en?'SELECTED WORK':'SELECTED WORK'}}</span><h2>{{en?'Selected work':'我的作品'}}</h2></div>
      <a class="section-link" :href="link('projects/')">{{en?'All projects':'全部作品'}} ↗</a>
    </header>
    <div class="project-grid">
      <article v-for="(project,index) in projects" :key="project.name" class="project-card">
        <span class="project-number">0{{index+1}}</span>
        <small>{{project.kind}}</small>
        <h3>{{en?(project.nameEn||project.name):project.name}}</h3>
        <p>{{en?project.en:project.zh}}</p>
        <a :href="project.href.startsWith('/')?withBase((en?'/en':'')+project.href):project.href" :target="project.href.startsWith('http')?'_blank':undefined" :rel="project.href.startsWith('http')?'noopener noreferrer':undefined">
          {{en?project.labelEn:project.labelZh}} ↗
        </a>
      </article>
    </div>
  </section>

  <section id="recent-writing" class="home-section recent-section">
    <header class="section-heading">
      <div><span class="section-index">04 / {{en?'LATEST NOTES':'LATEST NOTES'}}</span><h2>{{en?'Recent writing':'最近文章'}}</h2></div>
      <a class="section-link" :href="link('posts/')">{{en?'All articles':'全部文章'}} ↗</a>
    </header>
    <a v-for="post in frontmatter.latest" :key="post.url" class="row" :href="withBase(post.url)">
      <time>{{post.date.replaceAll('-','.')}}</time><span>{{post.title}}</span><b aria-hidden="true">↗</b>
    </a>
  </section>
</div>
</template>
