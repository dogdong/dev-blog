import assert from 'node:assert/strict'
import {cpSync,existsSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
const temp=mkdtempSync('.test-blog-')
try{
  const root=join(temp,'docs')
  cpSync('docs',root,{recursive:true,filter:path=>!/[\/](cache|dist|\.temp)$/.test(path)})
  const write=(name,body)=>writeFileSync(join(root,name+'.md'),body)
  write('posts/draft-check','---\ndraft: true\ntitle: HiddenTitle732\n---\n# PrivateBody732')
  write('en/posts/unpaired','---\ndraft: true\n---\n# NotTranslated732')
  for(let n=1;n<=4;n++){
    const name=n===4?'unpaired':'sample'+n
    write('posts/'+name,`---
title: "Fixture${n} & test"
date: 2099-0${n}-01
category: Practice
tags: [Swift, UI]
---
# Fixture${n}

${'示例'.repeat(240)}`)
  }
  execFileSync(process.execPath,['node_modules/vitepress/bin/vitepress.js','build',root],{stdio:'inherit'})
  const out=join(root,'.vitepress/dist')
  const read=file=>readFileSync(join(out,file),'utf8')
  const home=read('index.html')
  assert(home.includes('Fixture4')&&home.indexOf('Fixture4')<home.indexOf('Fixture3')&&home.includes('Fixture2')&&!home.includes('Fixture1'))
  assert(!read('en/index.html').includes('Fixture4'))
  assert(read('posts/index.html').includes('Fixture1'))
  assert(read('posts/unpaired.html').includes('2 分钟阅读'))
  assert(read('posts/unpaired.html').includes('href="/en/posts/"'))
  assert(!read('posts/unpaired.html').includes('/en/posts/unpaired.html'))
  assert(read('posts/hello.html').includes('/en/posts/hello.html'))
  assert(home.includes('https://blog.chatgpt168.shop/'))
  for(const file of ['otto-black-v3.png','apple-touch-icon.png']){
    assert(home.includes('href="/'+file+'?v='))
    assert(existsSync(join(out,file)))
  }
  assert(existsSync(join(out,'favicon.ico')))
  for(const html of [home,read('en/index.html'),read('posts/hello.html')]){
    const icons=html.match(/<link [^>]*rel="icon"[^>]*>/g)||[]
    assert.equal(icons.length,1)
    assert(icons[0].includes('type="image/png"'))
    assert(icons[0].includes('href="/otto-black-v3.png?v='))
  }
  assert(home.includes('<meta name="google-site-verification" content="vb8JbA0b-9V9bssWtJSsw1QmF5ul9JSY1V34PizZQUk">'))
  assert(home.includes('<meta name="baidu-site-verification" content="codeva-amGZf285So">'))
  assert(read('posts/hello.html').includes('https://blog.chatgpt168.shop/posts/hello.html'))
  assert(read('CNAME').trim()==='blog.chatgpt168.shop')
  assert(read('feed.xml').includes('Fixture4 &amp; test'))
  assert(!read('en/feed.xml').includes('Fixture4'))
  assert(!existsSync(join(out,'posts/draft-check.html')))
  for(const file of readdirSync(out,{recursive:true}))if(/\.(js|json|xml|html)$/.test(file)){
    assert(!/HiddenTitle732|PrivateBody732|NotTranslated732/.test(read(file)),file)
  }
  console.log('Blog build checks passed')
}finally{rmSync(temp,{recursive:true,force:true})}
