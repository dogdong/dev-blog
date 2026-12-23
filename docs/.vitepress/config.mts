import { fileURLToPath } from 'node:url'
import { base, catalog, feeds, pinnedTags } from './catalog.mts'
import { defineConfig } from 'vitepress'
const root=fileURLToPath(new URL('../',import.meta.url))
const {posts,drafts}=catalog(root)
function locale(en: boolean) {
  const base = en ? '/en/' : '/'
  const names = en ? ['Home','Writing','Projects','About'] : ['首页','文章','作品','关于']
  return {
    label: en ? 'English' : '简体中文',
    lang: en ? 'en' : 'zh-CN',
    title: en ? 'Otto · Studio' : '奥托 · 开发博客',
    themeConfig: {
      nav: ['', 'posts/', 'projects/', 'about'].map((slug,i)=>({text:names[i],link:base+slug})),
      outline: {label:en?'On this page':'本页目录'},
      returnToTopLabel: en?'Back to top':'回到顶部',
      darkModeSwitchLabel: en?'Appearance':'外观',
      langMenuLabel: en?'Language':'切换语言'
    }
  }
}
export default defineConfig({
  base,
  head:[['link',{id:'otto-icon',rel:'icon',type:'image/svg+xml',sizes:'any',href:base+'favicon.svg'}]],
  srcExclude:drafts,
  transformPageData(page){
    const path=page.relativePath
    const prefix=path.startsWith('en/')?'en/':''
    const other=prefix?'':'en/'
    const local=path.slice(prefix.length)
    const fm=page.frontmatter
    const list=posts.filter(p=>p.path.startsWith(prefix+'posts/'))
    if(local==='index.md')fm.latest=list.slice(0,3)
    if(local==='posts/index.md'){
      fm.writing=list
      fm.pinnedTags=pinnedTags
    }
    const post=list.find(p=>p.path===path)
    if(post){
      fm.article=post
      fm.translation=posts.find(p=>p.path===other+local)?.url
    }
  },
  transformHead({pageData}){
    const prefix=pageData.relativePath.startsWith('en/')?'en/':''
    return [['link',{rel:'alternate',type:'application/rss+xml',title:prefix?'Otto RSS':'奥托 RSS',href:base+prefix+'feed.xml'}]]
  },
  buildEnd({outDir}){feeds(outDir,posts)},
  locales:{root:locale(false),en:locale(true)},
  themeConfig:{
    siteTitle:false,
    search:{
      provider:'local',
      options:{locales:{
        root:{translations:{
          button:{buttonText:'站内搜索',buttonAriaLabel:'搜索本站'},
          modal:{
            displayDetails:'显示详细列表',resetButtonTitle:'清空搜索',backButtonTitle:'关闭搜索',
            noResultsText:'未找到相关结果',
            footer:{
              selectText:'选择',selectKeyAriaLabel:'回车键',
              navigateText:'切换结果',navigateUpKeyAriaLabel:'上方向键',navigateDownKeyAriaLabel:'下方向键',
              closeText:'关闭',closeKeyAriaLabel:'退出键'
            }
          }
        }},
        en:{translations:{button:{buttonText:'Search',buttonAriaLabel:'Search this site'}}}
      }}
    },
    socialLinks:[{icon:'github',link:'https://github.com/dogdong'}]
  }
})
