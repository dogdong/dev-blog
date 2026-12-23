import SponsorRail from './SponsorRail.vue'
import SponsorCard from './SponsorCard.vue'
import DefaultTheme from 'vitepress/theme'
import {computed, h, provide} from 'vue'
import {dataSymbol, useData, withBase} from 'vitepress'
import OttoLogo from './OttoLogo.vue'
import Studio from './Studio.vue'
import Writing from './Writing.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout:{
    setup(){
      const data=useData()
      const {lang,frontmatter,theme,page}=data
      const hasBottomAd=()=>Boolean(frontmatter.value.article)||
        ['about.md','en/about.md','projects/index.md','en/projects/index.md'].includes(page.value.relativePath)
      // Keep the default language switcher everywhere except individual posts.
      provide(dataSymbol,{...data,theme:computed(()=>{
        const fm=frontmatter.value
        if(!fm.article)return theme.value
        const fallback=lang.value==='en'?'/posts/':'/en/posts/'
        return {...theme.value,i18nRouting:()=>fm.translation||fallback}
      })})
      return ()=>h(DefaultTheme.Layout,null,{
        'layout-bottom':()=>h(SponsorRail),
        'nav-bar-title-before':()=>h(OttoLogo),
        'doc-after':()=>hasBottomAd()?h('div',{
          class:['page-bottom-ad',['about.md','en/about.md'].includes(page.value.relativePath)&&'page-bottom-ad--wide']
        },[h(SponsorCard)]):null,
        'aside-outline-after':()=>frontmatter.value.article?h(SponsorCard):null,
        'doc-before':()=>{
          const {article:p,translation}=frontmatter.value
          if(!p)return null
          const en=lang.value==='en'
          return h('div',{class:'post-meta'},[
            h('a',{href:withBase(en?'/en/posts/':'/posts/')},en?'← Writing':'← 文章'),
            h('time',p.date),p.category,p.minutes+(en?' min read':' 分钟阅读'),
            ...(translation?[h('a',{href:withBase(translation)},en?'简体中文':'English')]:[])
          ])
        }
      })
    }
  },
  enhanceApp({app}) { app.component('Studio',Studio).component('Writing',Writing) }
}
