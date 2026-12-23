import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'

export const pinnedTags = ['AI', 'iOS']
function normalizeTag(value:unknown){
  const tag=String(value).trim()
  return pinnedTags.find(name=>name.toLowerCase()===tag.toLowerCase()) ?? tag
}

export const base = '/dev-blog/'
const origin = 'https://dogdong.github.io' + base
const words = (text:string) => text.match(/[\p{Script=Han}]|[a-zA-Z0-9À-ž]+/gu)?.length ?? 0

export function catalog(root:string) {
  const drafts:string[] = []
  const posts = ['', 'en/'].flatMap(prefix => {
    const dir = prefix+'posts/'
    return readdirSync(join(root,dir),{recursive:true,encoding:'utf8'}).flatMap(file=>{
      if(!file.endsWith('.md') || file==='index.md') return []
      const path=dir+file
      const raw=readFileSync(join(root,path),'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n')
      const header=raw.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/)
      if(raw.startsWith('---')&&!header)throw Error(path+' 请检查文章头部的 ---')
      const meta=parse(header?.[1]||'')||{}
      if(meta.draft===true || meta.draft==='true'){drafts.push(path);return []}
      if(meta.draft!=null && meta.draft!==false)throw Error(path+' draft 请填写 true 或 false')
      const body=raw.slice(header?.[0].length||0)
      const title=meta.title||body.match(/^#\s+(.+)$/m)?.[1]
      const date=String(meta.date||'')
      if(!title || !/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0,10)!==date)throw Error(path+' 需要标题和有效日期 YYYY-MM-DD')
      const tags=[...new Set<string>([meta.tags||[]].flat().map(normalizeTag).filter(Boolean))]
      const text=body.replace(/![.*?]\(.*?\)/g,'').replace(/\]\(.*?\)/g,']')
      const minutes=Math.max(1,Math.ceil(words(text)/(prefix?220:350)))
      return [{path,url:'/'+path.replace(/\.md$/,'.html'),date,title:String(title),tags,minutes,
        category:String(meta.category||(prefix?'Notes':'随笔')),description:String(meta.description||'')}]
    })
  }).sort((a,b)=>b.date.localeCompare(a.date)||a.path.localeCompare(b.path))
  return {posts,drafts}
}

const escapeXML=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function feeds(out:string,posts:ReturnType<typeof catalog>['posts']){
  for(const prefix of ['', 'en/']){
    const title=prefix?'dogdong · Writing':'dogdong · 文章'
    const entries=posts.filter(p=>p.path.startsWith(prefix+'posts/')).map(p=>{
      const link=escapeXML(new URL(p.url.slice(1),origin).href)
      return `<item><title>${escapeXML(p.title)}</title><link>${link}</link><guid>${link}</guid>
<pubDate>${new Date(p.date).toUTCString()}</pubDate><category>${escapeXML(p.category)}</category>
<description>${escapeXML(p.description||p.title)}</description></item>`
    })
    mkdirSync(join(out,prefix),{recursive:true})
    writeFileSync(join(out,prefix,'feed.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${title}</title><link>${origin+prefix}posts/</link>
<description>${title}</description><language>${prefix?'en':'zh-CN'}</language>
${entries.join('\n')}</channel></rss>`)
  }
}
