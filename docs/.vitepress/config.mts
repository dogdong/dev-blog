import tools from './theme/tools/catalog.json' with { type: 'json' }
import {iconUrl} from './icons.mts'
import { fileURLToPath } from 'node:url'
import { base, catalog, feeds, origin, pinnedTags } from './catalog.mts'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vitepress'
const root=fileURLToPath(new URL('../',import.meta.url))
const {posts,drafts}=catalog(root)
function locale(en: boolean) {
  const base = en ? '/en/' : '/'
  const names = en ? ['Home','Resources','Tools','Writing','Projects','About'] : ['首页','导航','工具','文章','作品','关于']
  return {
    label: en ? 'English' : '简体中文',
    lang: en ? 'en' : 'zh-CN',
    title: en ? 'Otto · yy-otto Studio' : 'Otto（奥托 / yy-otto）· 开发博客',
    themeConfig: {
      nav: ['', 'resources/', 'tools/', 'posts/', 'projects/', 'about.html'].map((slug,i)=>({text:names[i],link:base+slug})),
      outline: {label:en?'On this page':'本页目录'},
      returnToTopLabel: en?'Back to top':'回到顶部',
      darkModeSwitchLabel: en?'Appearance':'外观',
      langMenuLabel: en?'Language':'切换语言'
    }
  }
}
export default defineConfig({
  base,
  description: 'Otto（奥托，GitHub: yy-otto）的中英双语开发博客，记录移动开发、前端实践、AI 协作和个人作品。',
  head:[
    ['link',{rel:'apple-touch-icon',sizes:'180x180',href:iconUrl('apple-touch-icon.png')}],
    ['link',{rel:'icon',type:'image/png',sizes:'64x64',href:iconUrl('otto-black-v3.png')}],
    ['meta',{name:'theme-color',content:'#171817'}],
    ['meta',{name:'author',content:'Otto（奥托 / yy-otto）'}],
    ['meta',{name:'robots',content:'index,follow,max-image-preview:large'}],
    ['meta',{name:'google-site-verification',content:'z9JO6Sh2EOO_2EVeX74zzQ5Yd1l58uhCm9YWVFtudS0'}],
    ['meta',{name:'google-site-verification',content:'vb8JbA0b-9V9bssWtJSsw1QmF5ul9JSY1V34PizZQUk'}],
    ['meta',{name:'baidu-site-verification',content:'codeva-amGZf285So'}]
  ],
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
    const en=prefix==='en/'
    const local=pageData.relativePath.slice(prefix.length)
    const route=local==='index.md'
      ? prefix
      : prefix+local.replace(/\.md$/,'.html')
    const url=origin+route
    const zhRoute=local==='index.md'
      ? ''
      : local.replace(/\.md$/,'.html')
    const enRoute=local==='index.md'
      ? 'en/'
      : 'en/'+local.replace(/\.md$/,'.html')
    const title=String(pageData.title||pageData.frontmatter.title||(en?'Otto · yy-otto Studio':'Otto（奥托 / yy-otto）· 开发博客'))
    const description=String(pageData.frontmatter.description||
      (en?'Otto (yy-otto)’s development notes on mobile apps, front-end practice, AI-assisted work, and personal projects.'
        :'Otto（奥托，GitHub: yy-otto）的开发笔记：移动开发、前端实践、AI 协作与个人作品。'))
    const article=pageData.frontmatter.article
    const tags=article?.tags||pageData.frontmatter.tags||[]
    const result:any[]=[
      ['link',{rel:'alternate',type:'application/rss+xml',title:en?'Otto RSS':'奥托 RSS',href:base+prefix+'feed.xml'}],
      ['link',{rel:'canonical',href:url}]
    ]
    if(article){
      result.push(
        ['link',{rel:'alternate',hreflang:en?'en':'zh-CN',href:url}],
        ...((pageData.frontmatter.translation
          ? [[ 'link',{rel:'alternate',hreflang:en?'zh-CN':'en',href:origin+pageData.frontmatter.translation.slice(1)}]]
          : []))
      )
    }else{
      result.push(
        ['link',{rel:'alternate',hreflang:'zh-CN',href:origin+zhRoute}],
        ['link',{rel:'alternate',hreflang:'en',href:origin+enRoute}]
      )
    }
    result.push(
      ['link',{rel:'alternate',hreflang:'x-default',href:origin+zhRoute}],
      ['meta',{property:'og:locale',content:en?'en_US':'zh_CN'}],
      ['meta',{property:'og:type',content:article?'article':'website'}],
      ['meta',{property:'og:site_name',content:en?'Otto · yy-otto Studio':'Otto（奥托 / yy-otto）· 开发博客'}],
      ['meta',{property:'og:title',content:title}],
      ['meta',{property:'og:description',content:description}],
      ['meta',{property:'og:url',content:url}],
      ['meta',{name:'twitter:card',content:'summary'}],
      ['meta',{name:'twitter:title',content:title}],
      ['meta',{name:'twitter:description',content:description}],
      ['meta',{name:'description',content:description}]
    )
    if(article){
      result.push(
        ['meta',{property:'article:published_time',content:article.date}],
        ...tags.map((tag:string)=>['meta',{property:'article:tag',content:tag}]),
        ['script',{type:'application/ld+json'},JSON.stringify({
          '@context':'https://schema.org',
          '@type':'BlogPosting',
          headline:title,
          description,
          datePublished:article.date,
          dateModified:article.date,
          inLanguage:en?'en':'zh-CN',
          mainEntityOfPage:{'@type':'WebPage','@id':url},
          author:{'@type':'Person',name:'Otto',alternateName:['奥托','yy-otto'],sameAs:'https://github.com/yy-otto'},
          publisher:{'@type':'Person',name:'Otto',alternateName:['奥托','yy-otto'],sameAs:'https://github.com/yy-otto'},
          keywords:tags.join(', ')
        })]
      )
    }else{
      result.push(['script',{type:'application/ld+json'},JSON.stringify({
        '@context':'https://schema.org',
        '@type':'WebSite',
        name:en?'Otto · yy-otto Studio':'Otto（奥托 / yy-otto）· 开发博客',
        alternateName:['奥托','yy-otto'],
        description,
        inLanguage:en?'en':'zh-CN',
        url:origin+prefix,
        author:{'@type':'Person',name:'Otto',alternateName:['奥托','yy-otto'],sameAs:'https://github.com/yy-otto'}
      })])
    }
    return result
  },
  buildEnd({outDir}){
    feeds(outDir,posts)
    const routes=new Set([
      '', 'posts/', 'projects/', 'about/',
      'en/', 'en/posts/', 'en/projects/', 'en/about/'
    ])
    for(const prefix of ['', 'en/']){
      routes.add(prefix+'resources/')
      routes.add(prefix+'tools/')
      for(const tool of tools)routes.add(prefix+'tools/'+tool.id+'.html')
    }
    for(const post of posts)routes.add(post.url.slice(1).replace(/\.html$/,'.html'))
    const urls=[...routes].map(route=>origin+route)
    mkdirSync(outDir,{recursive:true})
    writeFileSync(join(outDir,'robots.txt'),
      `User-agent: *\nAllow: /\n\nSitemap: ${origin}sitemap.xml\n`)
    writeFileSync(join(outDir,'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
        urls.map(url=>`  <url><loc>${url}</loc></url>`).join('\n')
      }\n</urlset>\n`)
  },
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
    socialLinks:[{icon:'github',link:'https://github.com/yy-otto'}]
  }
})
