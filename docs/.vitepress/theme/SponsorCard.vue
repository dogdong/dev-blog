<script setup lang="ts">
import {computed} from 'vue'
import {useData} from 'vitepress'
defineProps<{floating?:boolean;footer?:boolean}>()
const {lang}=useData()
const en=computed(()=>lang.value==='en')
const domain='chatgpt168.shop'
</script>

<template>
  <aside class="promo" :class="{compact:floating,footer}" :aria-label="en?'Advertisement':'广告'">
    <a :href="'https://'+domain+'/'" target="_blank" rel="sponsored noopener noreferrer">
      <svg viewBox="0 0 88 88" aria-hidden="true">
<g transform="rotate(-10 44 44)"><rect x="9" y="17" width="67" height="57" rx="14" fill="#617eb4"/><rect x="9" y="12" width="67" height="55" rx="14" fill="#a8c8ff"/><rect x="14" y="15" width="57" height="46" rx="11" fill="#d7e8ff"/><rect x="20" y="21" width="45" height="34" rx="10" fill="#111c30"/><path fill="#46edff" d="M26 38h4v-4h4v4h4v4h-4v-4h-4v4h-4zm21 0h4v-4h4v4h4v4h-4v-4h-4v4h-4zM39 45h7v3h-7z"/></g><path d="M71 1Q73 13 84 14Q73 16 71 27Q69 16 58 14Q69 12 71 1" fill="#5189fc"/></svg>
      <div>
        <span>{{en?'Ad · Third-party service':'广告 · 第三方服务'}}</span>
        <strong>{{en?'ChatGPT subscription top-up':'ChatGPT 会员代充'}}</strong>
        <p v-if="floating">{{domain}}</p>
        <p v-else>{{en?'Plans and pricing':'查看套餐与价格'}} · {{domain}}</p>
      </div>
      <em>{{en?'View details':'查看详情'}} <i aria-hidden="true">↗</i></em>
    </a>
  </aside>
</template>

<style scoped>
.promo{container-type:inline-size;width:100%;box-sizing:border-box;margin:32px 0;--panel:#ffffffa8;--line:#dcdedc;--muted:#666b77;--btn:#eef3fb}
.dark .promo{--panel:#212325;--line:#363a40;--muted:#acb1bc;--btn:#303947}
.promo a{display:flex;align-items:center;gap:23px;width:100%;box-sizing:border-box;padding:23px 28px;border:1px solid var(--line);background:var(--panel);border-radius:16px;color:var(--vp-c-text-1);text-decoration:none;transition:border-color .2s}
.promo a:is(:hover,:focus-visible){border-color:var(--vp-c-brand-1)}
.footer a,.footer a:is(:hover,:focus-visible){border:0;border-radius:0;background:transparent;box-shadow:none}
.footer a{padding:20px 8px}
.promo svg{width:78px;flex:none}
.promo span{font-size:12px;letter-spacing:.5px;color:var(--muted)}
.promo strong{display:block;font-size:21px;line-height:1.3;margin:4px 0;font-weight:640}
.promo p{margin:0;color:var(--muted);font-size:14px;line-height:1.5}
.promo em{color:var(--vp-c-brand-1);background:var(--btn);padding:10px 17px;border-radius:10px;font:550 14px/1.5 system-ui;white-space:nowrap;margin-left:auto}
.promo i{display:inline-block;font-style:normal;margin-left:6px}
@media(prefers-reduced-motion:no-preference){
  .promo i{transition:transform .2s}
  .promo a:hover i{transform:translateX(3px)}
}
@container (max-width:600px){
  .promo a{display:grid;grid-template-columns:50px minmax(0,1fr);gap:12px;padding:16px}
  .promo svg{width:50px}
  .promo strong{font-size:17px}
  .promo p{font-size:12px}
  .promo em{grid-column:1/-1;width:100%;text-align:center}
}
.compact{margin:0}
.compact a{display:flex;flex-direction:column;text-align:center;gap:10px;padding:34px 10px 12px;background:var(--vp-c-bg);box-shadow:0 8px 26px #17213b0c}
.compact svg{width:68px}
.compact span{position:absolute;top:10px;left:12px;font-size:10px;line-height:18px;letter-spacing:0}
.compact strong{font-size:15px;line-height:1.4;margin:0 0 4px;text-wrap:balance}
.compact p{font-size:11px}
.compact em{font-size:13px;padding:8px 4px}
</style>
