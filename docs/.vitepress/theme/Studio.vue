<script setup>
import SponsorCard from './SponsorCard.vue'
import {ref, onMounted, onUnmounted, computed} from 'vue'
import {useData, withBase} from 'vitepress'
const {lang,frontmatter}=useData()
const en=computed(()=>lang.value==='en')
const link=path=>withBase((en.value?'/en/':'/')+path)
const canvas=ref(null)
let sculpture
onMounted(async()=>{
  const {mount}=await import('./loop')
  if(canvas.value){
    sculpture=mount(canvas.value,withBase('/piano.wav'))
  }
})
onUnmounted(()=>sculpture?.dispose())
</script>
<template>
<div class="studio">
  <section class="hero">
    <div>
      <small><b>●</b> {{en?'Otto':'奥托'}} / {{en?'Software developer':'软件开发者'}}</small>
      <h1>{{en?'I build apps':'做软件，'}}<br>{{en?'and write':'也写博客'}}<b>.</b></h1>
      <p>{{en?'Hi, I’m Otto. I build mobile apps, experiment with interactions, and write about the decisions behind them.':'你好，我是奥托。我做移动应用，偶尔试验新的交互，也写下开发过程中的选择和取舍。'}}</p>
      <a class="cta" :href="link('projects/')">{{en?'Explore projects':'看看我的作品'}} ↗</a>
    </div>
    <figure>
      <canvas ref="canvas" :aria-label="en?'KeyBot on a mechanical keyboard. Click or type to play piano notes. Play several notes to make KeyBot dance.':'KeyBot 和机械键盘。点击或打字弹奏钢琴，连续敲击让机器人跳舞。'"></canvas>
      <figcaption>{{ en ? "I code by day and play piano by night, all on the same keyboard." : '白天用键盘写代码，晚上用键盘弹钢琴。' }}</figcaption>
    </figure>
  </section>
  <a v-for="(post,i) in frontmatter.latest" :key="post.url" class="row" :href="withBase(post.url)">
    <small>{{i ? '' : en?'LATEST':'最近文章'}}</small><span>{{post.title}}</span><time>{{post.date}}</time> ↗
  </a>
  <footer class="page-bottom-ad"><SponsorCard footer /></footer>
</div>
</template>
