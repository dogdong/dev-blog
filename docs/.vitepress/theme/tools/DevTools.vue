<script setup>
import {computed,onMounted,onUnmounted,ref,watch} from 'vue'
const props=defineProps({tool:String,en:Boolean})
const tr=(zh,en)=>props.en?en:zh
const count=ref(1),upper=ref(false),compact=ref(false),ids=ref([]),notice=ref('')
const valid=computed(()=>Number.isInteger(count.value)&&count.value>=1&&count.value<=1000)
const output=computed(()=>ids.value.map(id=>{
  const value=compact.value?id.replaceAll('-',''):id
  return upper.value?value.toUpperCase():value
}).join('\n'))
function generate(){
  if(!valid.value)return
  if(!globalThis.crypto?.randomUUID){
    notice.value=tr('请使用支持 randomUUID 的 HTTPS 浏览器或 localhost。','Use HTTPS or localhost in a browser with randomUUID support.')
    return
  }
  ids.value=Array.from({length:count.value},()=>crypto.randomUUID())
}
watch(output,()=>{notice.value=''})
async function copy(){
  try{
    await navigator.clipboard.writeText(output.value)
    notice.value=tr('已复制 '+ids.value.length+' 条','Copied '+ids.value.length+' UUIDs')
  }catch{
    notice.value=tr('请在结果框中手动复制。','Select and copy the result manually.')
  }
}

const presets=[
  ['邮箱','Email',String.raw`([\w.+-]+)@([\w.-]+\.[a-zA-Z]{2,})`,'otto@example.com\nhello@dev.example.org','gi'],
  ['日期','Date',String.raw`(\d{4})-(\d{2})-(\d{2})`,'2026-01-01 → 2026-12-31','g'],
  ['网址','URL',String.raw`https?://([^/\s]+)(/[^\s]*)?`,'https://example.com/tools/','gi'],
  ['数字','Numbers',String.raw`-?\d+(?:\.\d+)?`,'19.5°C / -2°C','g']
]
const flags=[['g','全局','Global'],['i','忽略大小写','Ignore case'],['m','多行','Multiline'],['s','点号匹配换行','Dot all'],['u','Unicode','Unicode']]
const pattern=ref(''),text=ref(''),enabled=ref(['g']),matches=ref([]),truncated=ref(false),busy=ref(false)
function applyPreset(i){
  const [,,expr,sample,opts]=presets[i]
  pattern.value=expr
  if(!text.value||presets.some(p=>p[3]===text.value))text.value=sample
  enabled.value=[...opts]
}
const parts=computed(()=>{
  let cursor=0
  const result=matches.value.map(({start,end})=>{
    const part={plain:text.value.slice(cursor,start),value:text.value.slice(start,end)}
    cursor=end
    return part
  })
  return {result,tail:text.value.slice(cursor)}
})
let worker,delay,deadline
function stop(){
  clearTimeout(delay)
  clearTimeout(deadline)
  worker?.terminate()
  worker=null
  busy.value=false
}
function fail(message){
  stop()
  notice.value=message
}
function schedule(){
  stop()
  matches.value=[]
  notice.value=''
  truncated.value=false
  if(!pattern.value)return
  busy.value=true
  delay=setTimeout(()=>{
    try{
      const task=new Worker(new URL('./regex.worker.js',import.meta.url),{type:'module'})
      worker=task
      task.onmessage=({data})=>{
        if(worker!==task)return
        stop()
        if(data.invalid)notice.value=tr('表达式无效，请检查括号、转义符和标志。','Invalid pattern. Check brackets, escapes and flags.')
        else {matches.value=data.matches;truncated.value=data.truncated}
      }
      task.onerror=()=>{if(worker===task)fail(tr('无法运行测试，请刷新重试。','Unable to run the test. Reload and try again.'))}
      deadline=setTimeout(()=>fail(tr('匹配超时，已停止。请简化表达式或缩短文本。','Timed out. Simplify the pattern or shorten the text.')),1500)
      task.postMessage({pattern:pattern.value,text:text.value,flags:enabled.value.join('')})
    }catch{fail(tr('浏览器无法启动测试线程。','Cannot start the test worker.'))}
  },180)
}
onMounted(()=>{
  if(props.tool==='uuid')generate()
  else {
    watch([pattern,text,enabled],schedule)
    applyPreset(0)
  }
})
onUnmounted(stop)
</script>
<template>
  <section class="dev">
    <template v-if="tool==='uuid'">
      <form @submit.prevent="generate">
        <label>{{tr('数量','Count')}} <input type="number" min="1" max="1000" v-model.number="count" required></label>
        <label><input type="checkbox" v-model="upper"> {{tr('大写','Uppercase')}}</label>
        <label><input type="checkbox" v-model="compact"> {{tr('去除连字符','Remove hyphens')}}</label>
        <button class="primary" :disabled="!valid">{{tr('生成 UUID','Generate UUIDs')}}</button>
      </form>
      <p v-if="!valid" role="alert">{{tr('请输入 1 到 1000 的整数。','Enter an integer from 1 to 1,000.')}}</p>
      <div class="panel">
        <div class="bar"><label for="ids">{{tr('生成结果','Result')}} · {{ids.length}}</label>
          <button :disabled="!output" @click="copy">{{tr('全部复制','Copy all')}}</button>
        </div>
        <textarea id="ids" :value="output" readonly spellcheck="false" wrap="off"></textarea>
      </div>
      <p role="status">{{notice}}</p>
    </template>
    <template v-else>
      <div class="bar templates">
        <span>{{tr('常用模板','Templates')}}</span>
        <button v-for="(item,i) in presets" :key="i" @click="applyPreset(i)">{{tr(item[0],item[1])}}</button>
        <button @click="pattern='';text='';enabled=['g']">{{tr('清空','Clear')}}</button>
      </div>
      <label for="pattern">{{tr('正则表达式','Pattern')}} · JavaScript</label>
      <div class="pattern">
        <span>/</span>
        <input id="pattern" v-model="pattern" maxlength="4096" spellcheck="false" autocapitalize="off" :placeholder="tr('输入表达式，不含两侧斜杠','Pattern without delimiters')">
        <span>/{{enabled.join('')}}</span>
      </div>
      <div class="flags">
        <label v-for="[flag,zh,english] in flags" :key="flag"><input v-model="enabled" type="checkbox" :value="flag"> <b>{{flag}}</b> {{tr(zh,english)}}</label>
      </div>
      <div class="panes">
        <div class="panel">
          <div class="bar"><label for="sample">{{tr('测试文本','Test text')}}</label><small>{{text.length}} / 100000</small></div>
          <textarea id="sample" v-model="text" maxlength="100000" spellcheck="false"></textarea>
        </div>
        <div class="panel">
          <div class="bar" aria-live="polite">{{tr('匹配结果','Matches')}} · {{busy?'…':matches.length}}{{truncated?'+':''}}</div>
          <p v-if="notice" role="alert">{{notice}}</p>
          <pre v-else><template v-for="(part,i) in parts.result" :key="i">{{part.plain}}<mark>{{part.value||'∅'}}</mark></template>{{parts.tail}}</pre>
        </div>
      </div>
      <p class="meta">{{tr('位置从 0 开始，∅ 表示空匹配。最多显示 500 条，每条展示前 20 个捕获组，每组最多 256 个字符。','Offsets start at 0. ∅ marks empty matches. Up to 500 matches, 20 groups per match and 256 characters per group.')}}</p>
      <div class="details">
        <div class="entry" v-for="(match,i) in matches" :key="i">
          <span>#{{i+1}} · [{{match.start}}, {{match.end}})</span>
          <code v-for="(value,n) in match.groups" :key="n">${{n+1}} = {{value===undefined?'—':JSON.stringify(value)}}</code>
          <span v-if="match.more">…</span>
        </div>
      </div>
    </template>
  </section>
</template>
<style scoped src="./tools.css"></style>
<style scoped>
.dev{margin-top:24px}
form,.flags,.templates,.entry,.pattern{display:flex;align-items:center;flex-wrap:wrap;gap:14px 20px}
form{padding:18px;margin:0 0 20px;font-size:14px}
form button,.templates button:last-child{margin-left:auto}
form button.primary{padding:10px 18px;border-radius:10px;color:var(--vp-c-bg);background:var(--brand)}
input[type=checkbox]{width:auto;padding:0;display:inline;accent-color:var(--brand)}
input[type=number]{width:94px;padding:6px 10px;display:inline;border:1px solid var(--border);border-radius:8px}
label{font-size:14px;margin:0}
.bar label{margin-right:auto}
.templates{padding:0 0 14px;margin-bottom:20px}
.pattern{flex-wrap:nowrap;background:var(--paper);padding:0 14px;gap:8px;border-radius:12px;border:1px solid var(--border);margin:8px 0 14px;color:var(--brand)}
.pattern input{min-width:0;padding:12px 4px;color:var(--vp-c-text-1)}
.pattern span,.entry{font-family:var(--vp-font-family-mono)}
.flags label{cursor:pointer;font-weight:400}
.flags b{color:var(--brand)}
.panel{min-width:0}
.panel .bar{min-height:56px}
.panel textarea,.panel pre{min-height:190px;font:14px/1.7 var(--vp-font-family-mono)}
.panel pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:340px;overflow:auto;padding:18px}
mark{background:color-mix(in srgb,var(--brand) 20%,transparent);color:var(--brand);border-radius:3px;box-shadow:inset 0 -2px var(--brand)}
.details{max-height:300px;overflow:auto}
.entry{padding:12px 0;border-bottom:1px solid var(--border);font-size:13px;overflow-wrap:anywhere}
.entry span{color:var(--vp-c-text-2)}
.panel [role=alert]{padding:14px}
@media(max-width:720px){form button.primary{width:100%}.templates,.flags{gap:8px 13px}.panel textarea,.panel pre{min-height:130px}}
</style>
