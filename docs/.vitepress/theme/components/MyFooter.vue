<script setup lang="ts">
import {withBase} from 'vitepress'

const year=new Date().getFullYear()
</script>

<template>
  <footer class="my-footer">
    <div class="footer-inner">
      <p class="copyright"><a :href="withBase('/')">© {{year}} chatgpt168.shop</a></p>
      <nav class="footer-links" aria-label="页脚导航">
        <a :href="withBase('/projects/')">作品集</a>
        <a :href="withBase('/posts/')">博客</a>
        <a href="https://chatgpt168.shop" target="_blank" rel="noopener">ChatGPT代充</a>
        <a href="https://github.com/yy-otto" target="_blank" rel="noopener">GitHub</a>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.my-footer{position:relative;z-index:20;width:100%;border-top:1px solid var(--vp-c-divider)}
.footer-inner{display:flex;align-items:center;justify-content:space-between;gap:16px;max-width:1200px;margin:0 auto;padding:20px 32px;color:var(--vp-c-text-2);font-size:13px;line-height:1.6}
.copyright{margin:0}
.footer-links{display:flex;align-items:center;gap:12px}
.my-footer a{color:var(--vp-c-text-2);pointer-events:auto;text-decoration:none}
.footer-links a{white-space:nowrap}
.my-footer a:hover,.my-footer a:focus-visible{color:var(--vp-c-brand-1)}
@media(max-width:640px){
  .footer-inner{flex-direction:column;gap:6px;padding:16px 20px;text-align:center}
  .footer-links{flex-wrap:wrap;justify-content:center;gap:4px 12px}
}
</style>
