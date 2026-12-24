<script setup>
import {useData} from 'vitepress'
import sponsors from '../resources/sponsors.json'
const props=defineProps({toolbox:Boolean})
const {lang}=useData()
const tr=(zh,en)=>lang.value==='en'?en:zh
function inquiry(slot){
  const title=(props.toolbox?tr('工具箱广告咨询','Toolbox sponsorship'):tr('开发者导航广告咨询','Resource sponsorship'))+' #'+slot
  const body=tr('网站名称：\n网站链接：\n产品简介：\n\n这是公开留言，请勿填写私人信息。','Site name\nWebsite URL\nShort description\n\nThis issue is public. Please omit private information.')
  return 'https://github.com/yy-otto/dev-blog/issues/new?'+new URLSearchParams({title,body})
}

</script>
<template>
    <aside class="cards placements" :aria-label="tr('广告与合作','Sponsorships')">
      <a v-for="(ad,i) in sponsors" :key="i" :class="ad?'paid':'vacant'"
         :href="ad?ad.url:inquiry(i+1)" target="_blank" :rel="ad?'sponsored noopener noreferrer':'noopener noreferrer'">
        <div class="slot">
          <span>{{ad?tr('广告','Ad'):tr('广告位招租','Advertise here')}}</span>
          <small v-if="!ad">0{{i+1}}</small>
        </div>
        <b aria-hidden="true">↗</b>
        <h2>{{ad?tr(...ad.title):i===1?tr('推广你的产品','Promote your product'):tr('展示你的网站','Feature your site')}}</h2>
        <p>{{ad?tr(...ad.description):tr('通过 GitHub 公开咨询','Public inquiry on GitHub')}}</p>
      </a>
    </aside>
</template>
<style scoped src="../tools/tools.css"></style>
<style scoped>
.placements.cards a{display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:16px 19px}
.placements.cards .paid{background:linear-gradient(120deg,color-mix(in srgb,var(--brand) 9%,var(--paper)),var(--paper));border-color:color-mix(in srgb,var(--brand) 32%,var(--border))}
.placements .slot{display:flex;align-items:center;gap:8px;margin-bottom:4px;font-size:12px;line-height:21px;font-weight:600;color:var(--vp-c-text-2)}
.slot span{padding:0 8px;border-radius:7px;background:var(--surface)}
.paid .slot span{color:var(--brand);background:color-mix(in srgb,var(--brand) 13%,transparent)}
.placements.cards .vacant{border-style:dashed;background:transparent}
.placements.cards a:is(:hover,:focus-visible){border-color:var(--brand);background:var(--paper)}
.placements.cards b{top:16px;right:18px}
.placements.cards h2{font-size:16px;overflow-wrap:anywhere}
.placements.cards p{font-size:13px}
.placements b{color:var(--vp-c-text-2)}
.placements a:hover b{color:var(--brand)}
.slot small{font:12px var(--vp-font-family-mono)}
@media(max-width:959px){
  .placements.cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .placements a:first-child{grid-column:1/-1}
  .placements.cards a{padding:12px;gap:3px}
  .placements.cards b{top:10px;right:10px}
  .placements.cards h2{font-size:14px;padding:0}
  .placements.cards p{font-size:12px}
  .placements .slot{gap:4px}
}
@media(max-width:430px){.placements .slot small{display:none}.placements .slot span{padding:0 5px}}
</style>
