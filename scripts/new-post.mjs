import {writeFileSync} from 'node:fs'
import {stringify} from 'yaml'
const [slug,title,lang='zh']=process.argv.slice(2)
if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug||'')||slug==='index'||!title?.trim()||!['zh','en'].includes(lang)){
  console.error('用法: pnpm post my-post "文章标题" [zh|en]')
  process.exit(1)
}
const en=lang==='en'
const path='docs/'+(en?'en/':'')+'posts/'+slug+'.md'
const date=new Date()
const meta={title,date:new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10),
  description:'',category:en?'Notes':'随笔',tags:[],draft:true}
writeFileSync(path,'---\n'+stringify(meta)+'---\n\n# '+title+'\n\n',{flag:'wx'})
console.log(path+' 已创建。完成后确认发布日期，将 draft 改为 false。')
