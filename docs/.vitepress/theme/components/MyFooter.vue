<script setup lang="ts">
import {withBase} from 'vitepress'

const year=new Date().getFullYear()
const columns=[
  {
    title:'作品集',
    links:[
      {label:'AI 视觉与角色设计',path:'/portfolio/ai-visual'},
      {label:'剧本与分镜工作流',path:'/portfolio/script-workflow'},
      {label:'独立站与技术复盘',path:'/portfolio/tech-notes'}
    ]
  },
  {
    title:'相关站点',
    links:[
      {label:'chatgpt168.shop 主站',path:'https://chatgpt168.shop',external:true},
      {label:'更新日志 / 归档',path:'/archive'},
      {label:'Sitemap（站点地图）',path:'/sitemap.xml'}
    ]
  },
  {
    title:'联系与关注',
    links:[
      {label:'GitHub (yy-otto)',path:'https://github.com/yy-otto',external:true}
    ]
  }
]
</script>

<template>
  <footer class="my-footer">
    <div class="footer-main">
      <section class="brand">
        <h2>chatgpt168 · Studio</h2>
        <p>聚焦 3D 国漫/AI 视觉资产设计、剧本与多智能体工作流自动化，以及独立站 SEO 与工程化实践。</p>
      </section>
      <nav class="footer-nav" aria-label="页脚导航">
        <section v-for="column in columns" :key="column.title" class="footer-column">
          <h3>{{column.title}}</h3>
          <ul>
            <li v-for="link in column.links" :key="link.path">
              <a
                :href="link.external?link.path:withBase(link.path)"
                :target="link.external?'_blank':undefined"
                :rel="link.external?'noopener':undefined"
              >{{link.label}}</a>
            </li>
          </ul>
        </section>
      </nav>
    </div>
    <div class="footer-legal">
      <div class="footer-legal-inner">
        <p>Copyright © {{year}} chatgpt168.shop. Built with VitePress &amp; GitHub Pages.</p>
        <p>纯静态展示 · 原创作品与技术笔记</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.my-footer{width:100%;background:var(--vp-c-bg-alt);color:var(--vp-c-text-1)}
.footer-main{display:grid;grid-template-columns:minmax(220px,1.1fr) 2fr;gap:56px;width:100%;max-width:1200px;box-sizing:border-box;margin:0 auto;padding:48px 32px 40px}
.brand h2{margin:0 0 14px;color:var(--vp-c-text-1);font-size:20px;font-weight:650}
.brand p{max-width:35em;margin:0;color:var(--vp-c-text-2);font-size:14px;line-height:1.8}
.footer-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.footer-column h3{margin:0 0 14px;color:var(--vp-c-text-1);font-size:14px;font-weight:600}
.footer-column ul{display:grid;gap:10px;margin:0;padding:0;list-style:none}
.footer-column a{color:var(--vp-c-text-2);font-size:14px;text-decoration:none;transition:color .18s}
.footer-column a:hover,.footer-column a:focus-visible{color:var(--vp-c-brand-1)}
.footer-legal{border-top:1px solid var(--vp-c-divider)}
.footer-legal-inner{display:flex;justify-content:space-between;gap:12px;width:100%;max-width:1200px;box-sizing:border-box;margin:0 auto;padding:16px 32px;color:var(--vp-c-text-2);font-size:12px;line-height:1.6}
.footer-legal p{margin:0}
@media(max-width:760px){
  .footer-main{grid-template-columns:1fr;gap:32px;padding:36px 24px 28px}
  .footer-nav{grid-template-columns:1fr;gap:24px}
  .footer-legal-inner{flex-direction:column;padding:14px 24px}
}
</style>
