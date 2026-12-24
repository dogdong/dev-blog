<script setup>
import {computed,ref,onMounted,onUnmounted,watch} from 'vue'
import {useData,withBase} from 'vitepress'
import {defineAsyncComponent} from 'vue'
import Extras from './Extras.vue'
import tools from './catalog.json'
import {jsonText,base64,urlText,fromUnix,fromWall,wallTime} from './convert.mjs'

const DevTools=defineAsyncComponent(()=>import('./DevTools.vue'))
const CryptoPanel=defineAsyncComponent(()=>import('./CryptoPanel.vue'))
const tabs=['crypto','hash','base64','image64']
const props=defineProps({tool:String})
const {lang}=useData()
const en=computed(()=>lang.value==='en')
const tr=(zh,english)=>en.value?english:zh
const privacy=computed(()=>tr(
  '所有转换都在你的浏览器中完成，输入内容和转换结果均不会上传到服务器。',
  'All conversions run in your browser. Neither your input nor the result is sent to a server.'
))
const current=computed(()=>tools.find(t=>t.id===props.tool))
const link=(id='')=>withBase(tr('/tools/','/en/tools/')+(id?id+'.html':''))
const title=t=>t.title[Number(en.value)]
const desc=t=>t.description[Number(en.value)]
const categories=[
  ['all','全部','All'],['format','格式化与转换','Formatting & conversion'],
  ['encoding','加密与编码','Crypto & encoding'],['image','图片处理','Images'],
  ['dev','文本与开发','Text & development']
]
const category=ref('all'),query=ref('')
const matches=computed(()=>{
  const terms=query.value.toLowerCase().trim().split(/\s+/)
  return tools.filter(t=>{
    if(category.value!=='all'&&category.value!==t.category)return false
    const haystack=[t.id,...t.title,...t.description].join(' ').toLowerCase()
    return terms.every(term=>haystack.includes(term))
  })
})
const src=ref(''),out=ref(''),error=ref(''),status=ref(''),option=ref(false)
const isJSON=computed(()=>props.tool==='json')
const example=computed(()=>({
  json:'{"name":"Otto","tools":["JSON","Base64"],"online":true}',
  base64:tr('你好，奥托 👋','Hello, Otto 👋'),
  url:option.value?'https://example.com/search?q=奥托&lang=zh':'奥托 & KeyBot + 100%'
}[props.tool]))
function reset(){out.value=error.value=status.value=''}
watch([src,option],reset,{flush:'sync'})
function convert(mode){
  reset()
  const decode=mode==='decode'
  try{
    if(isJSON.value){
      out.value=jsonText(src.value,mode==='min'?0:option.value?4:2)
      status.value=tr('JSON 有效','Valid JSON')
    }else if(props.tool==='base64')out.value=base64(src.value,decode,option.value)
    else out.value=urlText(src.value,decode,option.value)
  }catch(e){
    if(isJSON.value){
      const pos=e.message.match(/position (\d+)/)?.[1]
      const lines=pos?src.value.slice(0,Number(pos)).split('\n'):[]
      error.value=tr('JSON 格式有误','Invalid JSON')+(lines.length?tr('，请检查第 '+lines.length+' 行，第 '+(lines.at(-1).length+1)+' 列',' at line '+lines.length+', column '+(lines.at(-1).length+1)):'')
    }else error.value=props.tool==='base64'?tr('请检查 Base64 格式，解码结果须为 UTF-8 文本。','Check the Base64 input. Decoded data must be UTF-8 text.'):tr('无效的 URL 编码，请检查百分号和 UTF-8 字符。','Invalid URL encoding. Check percent escapes and UTF-8 characters.')
  }
}
const copied=ref(''),copyError=ref(false)
let timeout
async function copy(value,key){
  clearTimeout(timeout)
  try{await navigator.clipboard.writeText(String(value));copyError.value=false}
  catch{copyError.value=true}
  copied.value=key
  timeout=setTimeout(()=>copied.value='',1800)
}
const copyLabel=key=>copied.value===key?(copyError.value?tr('请手动复制','Copy manually'):tr('已复制','Copied')):tr('复制','Copy')

const unit=ref('s'),utc=ref(false),stamp=ref(''),wall=ref(''),date=ref(null),zone=ref('')
function setDate(d){
  date.value=d
  stamp.value=String(unit.value==='s'?Math.floor(d.getTime()/1000):d.getTime())
  wall.value=wallTime(d,utc.value)
  error.value=''
}
function changeTime(byDate){
  try{setDate(byDate?fromWall(wall.value,utc.value):fromUnix(stamp.value,unit.value))}
  catch{date.value=null;error.value=byDate?tr('请填写有效的日期和时间。','Enter a valid date and time.'):tr('请输入有效的整数时间戳，并确认单位。','Enter a valid integer timestamp and check its unit.')}
}
function now(){unit.value='ms';setDate(new Date())}
const rows=computed(()=>{
  const d=date.value
  return d?[
    [tr('Unix 秒','Unix seconds'),Math.floor(d.getTime()/1000)],
    [tr('Unix 毫秒','Unix milliseconds'),d.getTime()],
    [tr('本地时间','Local time'),wallTime(d,false).replace('T',' ')],
    ['UTC',d.toISOString()]
  ]:[]
})
onMounted(()=>{
  if(props.tool==='timestamp'){
    zone.value=Intl.DateTimeFormat().resolvedOptions().timeZone
    now()
  }
})
onUnmounted(()=>clearTimeout(timeout))
</script>

<template>
<main class="toolbox">
  <template v-if="!current">
    <div class="kicker">OTTO / TOOLS</div>
    <h1>{{tr('工具箱','Tools')}}<span>.</span></h1>
    <p>{{privacy}}</p>
    <div class="filters">
      <label class="search">
        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input v-model="query" type="search" :aria-label="tr('搜索工具','Search tools')" :placeholder="tr('搜索工具名称或功能…','Search by tool or feature…')" autocomplete="off">
        <small aria-live="polite">{{matches.length}} / {{tools.length}}</small>
      </label>
      <div class="categories" role="group" :aria-label="tr('工具分类','Categories')">
        <button v-for="[id,zh,english] in categories" :key="id" :aria-pressed="category===id" @click="category=id">{{tr(zh,english)}}</button>
      </div>
    </div>
    <p v-if="!matches.length" class="empty">{{tr('没有符合条件的工具。','No matching tools.')}} <button @click="query='';category='all'">{{tr('重置筛选','Reset filters')}}</button></p>
    <div class="cards">
      <a v-for="t in matches" :key="t.id" :href="link(t.id)" :class="t.id">
        <i aria-hidden="true">
          <svg v-if="t.icon==='clock'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>
          <svg v-else-if="t.icon==='link'" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/></svg>
          <svg v-else-if="t.icon==='qr'" viewBox="0 0 24 24"><path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v3h4v3m-6 0h1m5-7v1"/></svg>
          <svg v-else-if="t.icon==='image'" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="4"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-4 3 2 5-6 6 7"/></svg>
          <svg v-else-if="t.icon==='app'" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="6"/><path d="M7 16l5-9 5 9M7 13h10"/></svg>
          <svg v-else-if="t.icon==='lock'" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/></svg>
          <svg v-else-if="t.icon==='img64'" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="4"/><path d="m9 9-3 3 3 3m6-6 3 3-3 3m-2-8-2 10"/></svg>
          <template v-else>{{t.icon}}</template>
        </i>
        <b aria-hidden="true">↗</b>
        <h2>{{title(t)}}</h2><p>{{desc(t)}}</p>
      </a>
    </div>
  </template>
  <template v-else>
    <a class="back" :href="link()">← {{tr('工具箱','Tools')}}</a>
    <h1>{{title(current)}}</h1><p>{{desc(current)}}</p>
    <nav v-if="tabs.includes(tool)" class="tool-tabs" :aria-label="tr('加密与编码','Crypto & encoding')">
      <a v-for="(id,i) in tabs" :key="id" :href="link(id)" :aria-current="id===tool?'page':undefined">{{tr(['加密解密','散列哈希','Base64','图片转换'][i],['Encryption','Hash','Base64','Images'][i])}}</a>
    </nav>
    <DevTools v-if="tool==='uuid'||tool==='regex'" :key="tool" :tool="tool" :en="en"/>
    <CryptoPanel v-else-if="tabs.includes(tool)&&tool!=='base64'" :key="tool" :tool="tool" :en="en"/>
    <Extras v-else-if="['diff','qr','image','app-icon'].includes(tool)" :key="tool" :tool="tool" :en="en"/>
    <template v-else-if="tool==='timestamp'">
      <div class="panes">
        <form @submit.prevent="changeTime(false)">
          <div class="bar"><label for="unix">{{tr('时间戳','Timestamp')}}</label>
            <select v-model="unit" :aria-label="tr('单位','Unit')" @change="date && setDate(date)">
              <option value="s">{{tr('秒','Seconds')}}</option><option value="ms">{{tr('毫秒','Milliseconds')}}</option>
            </select>
          </div>
          <input id="unix" v-model="stamp" inputmode="numeric" @input="date=null;error=''">
          <div class="actions"><button class="primary">{{tr('转为日期','To date')}}</button><button type="button" @click="now">{{tr('当前时间','Use now')}}</button></div>
        </form>
        <form @submit.prevent="changeTime(true)">
          <div class="bar"><label for="wall">{{tr('日期与时间','Date and time')}}</label>
            <select v-model="utc" :aria-label="tr('时区','Time zone')" @change="date && setDate(date)">
              <option :value="false">{{tr('本地','Local')}}</option><option :value="true">UTC</option>
            </select>
          </div>
          <input id="wall" type="datetime-local" step="0.001" v-model="wall" @input="date=null;error=''">
          <div class="actions"><button class="primary">{{tr('转为时间戳','To timestamp')}}</button></div>
        </form>
      </div>
      <p class="meta">{{tr('本地时区','Local zone')}} · {{zone}}</p>
      <div v-for="[key,value] in rows" :key="key" class="result">
        <span>{{key}}</span><code>{{value}}</code><button @click="copy(value,key)">{{copyLabel(key)}}</button>
      </div>
    </template>
    <template v-else>
      <div class="actions">
        <button class="primary" :disabled="!src" @click="convert(isJSON?'format':'encode')">{{isJSON?tr('校验并格式化','Validate & format'):tr('编码','Encode')}}</button>
        <button :disabled="!src" @click="convert(isJSON?'min':'decode')">{{isJSON?tr('压缩','Minify'):tr('解码','Decode')}}</button>
        <select v-model="option" :aria-label="tr('转换选项','Options')">
          <option :value="false">{{isJSON?tr('2 空格','2 spaces'):tool==='url'?tr('单个参数','Component'):'Base64'}}</option>
          <option :value="true">{{isJSON?tr('4 空格','4 spaces'):tool==='url'?tr('完整网址','Full URL'):'Base64URL'}}</option>
        </select>
      </div>
      <div class="panes">
        <div class="panel">
          <div class="bar"><label for="source">{{tr('输入','Input')}}</label><button @click="src=example;reset()">{{tr('填入示例','Example')}}</button><button @click="src=''">{{tr('清空','Clear')}}</button></div>
          <textarea id="source" v-model="src" spellcheck="false" autocapitalize="off" :placeholder="example"></textarea>
        </div>
        <div class="panel">
          <div class="bar"><label for="output">{{tr('结果','Output')}}</label><button :disabled="!out" @click="src=out;reset()">{{tr('用作输入','Use as input')}}</button><button :disabled="!out" @click="copy(out,'out')">{{copyLabel('out')}}</button></div>
          <textarea id="output" :value="out" readonly spellcheck="false" :placeholder="tr('转换结果会显示在这里','Your result will appear here')"></textarea>
        </div>
      </div>
      <p role="status">{{status}}</p>
    </template>
    <p v-if="error" role="alert">{{error}}</p>
    <p class="meta">{{privacy}}</p>
  </template>
</main>
</template>

<style scoped src="./tools.css"></style>
