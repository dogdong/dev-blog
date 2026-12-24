<script setup>
import {ref,computed,watch,onUnmounted} from 'vue'
const props=defineProps({tool:String,en:Boolean})
const tr=(zh,en)=>props.en?en:zh
const icon=props.tool==='app-icon'
const before=ref(''),after=ref(''),changes=ref(null),ignore=ref(false)
const content=ref(''),size=ref(512),quality=ref(80),format=ref('webp'),limit=ref(1920)
const file=ref(null),preview=ref(''),output=ref(''),download=ref(''),info=ref('')
const busy=ref(false),error=ref('')
let revision=0
function release(url){
  if(url.value)URL.revokeObjectURL(url.value)
  url.value=''
}
function reset(){
  revision++
  release(output)
  changes.value=null
  info.value=error.value=''
}
watch([before,after,ignore,content,size,quality,limit,format],reset,{flush:'sync'})
onUnmounted(()=>{reset();release(preview)})
function choose(f){
  reset()
  release(preview)
  file.value=null
  if(!f)return
  if(!['image/png','image/jpeg','image/webp'].includes(f.type)){
    error.value=tr('请选择 PNG、JPEG 或 WebP 图片。','Choose a PNG, JPEG or WebP image.')
    return
  }
  file.value=f
  preview.value=URL.createObjectURL(f)
}
const kb=n=>(n/1024).toFixed(1)+' KB'
function save(blob,name){
  output.value=URL.createObjectURL(blob)
  download.value=name
}
async function run(action){
  reset()
  const ticket=revision
  busy.value=true
  try{await action(ticket)}
  catch(e){
    if(ticket===revision)error.value=e instanceof RangeError?e.message:tr('处理失败，请检查输入内容。','Unable to process this input.')
  }finally{busy.value=false}
}
async function compare(ticket){
  const {diffLines}=await import('diff')
  if(ticket!==revision)return
  const diff=diffLines(before.value,after.value,{ignoreWhitespace:ignore.value,timeout:750,maxEditLength:4000})
  if(!diff)throw new RangeError(tr('差异过多，请分段比较。','Too many changes. Compare smaller sections.'))
  changes.value=diff
}
const count=kind=>changes.value.reduce((sum,c)=>sum+(c[kind]?c.count:0),0)
function blobOf(canvas,type,q){
  return new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type===type?resolve(b):reject(new Error()),type,q))
}
async function generate(ticket){
  const QR=await import('qrcode')
  const canvas=document.createElement('canvas')
  try{
    await QR.default.toCanvas(canvas,content.value,{width:size.value,margin:4,errorCorrectionLevel:'M'})
  }catch{throw new RangeError(tr('内容太长，请缩短后重试。','Text is too long for a QR code.'))}
  const blob=await blobOf(canvas,'image/png')
  if(ticket===revision)save(blob,'otto-qr.png')
}
function render(image,w,h,white){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{alpha:!white})
  if(white){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)}
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(image,0,0,w,h)
  return canvas
}
async function processImage(ticket){
  const source=new Image()
  source.src=preview.value
  await source.decode()
  if(ticket!==revision)return
  const w=source.naturalWidth,h=source.naturalHeight
  if(icon){
    if(w!==h||w<1024)throw new RangeError(tr('请使用至少 1024 × 1024 的正方形图片。','Use a square image of at least 1024 × 1024.'))
    const {zipSync,strToU8}=await import('fflate')
    const files={},images=[],sizes=new Set()
    const folder='AppIcon.appiconset/'
    for(const [idiom,points,scales] of [
      ['iphone',[20,29,40,60],[2,3]],['ipad',[20,29,40,76],[1,2]],
      ['ipad',[83.5],[2]],['ios-marketing',[1024],[1]]
    ]){
      for(const pt of points)for(const scale of scales){
        if(ticket!==revision)return
        const n=pt*scale,filename='icon-'+n+'.png'
        sizes.add(n)
        images.push({idiom,size:pt+'x'+pt,scale:scale+'x',filename})
      }
    }
    await Promise.all([...sizes].map(async n=>{
      const blob=await blobOf(render(source,n,n,true),'image/png')
      files[folder+'icon-'+n+'.png']=new Uint8Array(await blob.arrayBuffer())
    }))
    files[folder+'Contents.json']=strToU8(JSON.stringify({images,info:{version:1,author:'otto'}},null,2))
    if(ticket!==revision)return
    save(new Blob([zipSync(files,{level:0})],{type:'application/zip'}),'AppIcon.zip')
    info.value=tr('已生成 '+sizes.size+' 种尺寸，含 Contents.json。',sizes.size+' sizes with Contents.json.')
  }else{
    const scale=Math.min(1,limit.value/Math.max(w,h))
    const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale))
    const blob=await blobOf(render(source,width,height,format.value==='jpeg'),'image/'+format.value,quality.value/100)
    if(ticket!==revision)return
    save(blob,'otto-image.'+format.value)
    info.value=width+' × '+height+' · '+kb(file.value.size)+' → '+kb(blob.size)
  }
}
</script>
<template>
  <section class="extra">
    <template v-if="tool==='diff'">
      <div class="split">
        <label v-for="i in [0,1]" :key="i">
          {{i?tr('修改后','After'):tr('修改前','Before')}}
          <textarea v-if="i" v-model="after" spellcheck="false"></textarea>
          <textarea v-else v-model="before" spellcheck="false"></textarea>
        </label>
      </div>
      <div class="controls">
        <button :disabled="busy||(!before&&!after)" @click="run(compare)">{{tr('对比文本','Compare')}}</button>
        <label><input type="checkbox" v-model="ignore"> {{tr('忽略行首尾空格','Ignore surrounding spaces')}}</label>
        <button class="plain" @click="before='';after=''">{{tr('清空','Clear')}}</button>
      </div>
      <div v-if="changes" class="difference">
        <p v-if="count('added')+count('removed')">+ {{count('added')}}　− {{count('removed')}}</p>
        <p v-else>{{tr('两段文本一致。','No differences.')}}</p>
        <pre v-for="(part,i) in changes" :key="i" :class="{add:part.added,del:part.removed}">{{part.value.replace(/\n$/,'').split('\n').map(line=>(part.added?'+ ':part.removed?'− ':'  ')+line).join('\n')}}</pre>
      </div>
    </template>
    <div v-else class="split">
      <div v-if="tool==='qr'">
        <label>{{tr('文字或网址','Text or URL')}}<textarea v-model="content" placeholder="https://blog.chatgpt168.shop/" maxlength="5000"></textarea></label>
        <div class="controls">
          <select v-model="size" :aria-label="tr('尺寸','Size')"><option v-for="n in [256,512,1024]" :key="n" :value="n">{{n}} px</option></select>
          <button :disabled="busy||!content" @click="run(generate)">{{tr('生成二维码','Generate QR code')}}</button>
        </div>
      </div>
      <div v-else>
        <label class="drop" @dragover.prevent @drop.prevent="choose($event.dataTransfer.files[0])">
          <input type="file" accept="image/png,image/jpeg,image/webp" @change="choose($event.target.files[0]);$event.target.value=''">
          <img v-if="preview" :src="preview" alt="">
          <strong>{{file?.name||tr('选择图片或拖到这里','Choose an image or drop it here')}}</strong>
          <small>PNG · JPEG · WebP</small>
        </label>
        <p v-if="icon">{{tr('正方形，至少 1024 × 1024。透明区域将填充为白色。','Square, at least 1024 × 1024. Transparency is filled with white.')}}</p>
        <template v-else>
          <div class="controls">
            <select v-model="format" :aria-label="tr('格式','Format')"><option value="webp">WebP</option><option value="jpeg">JPEG</option></select>
            <label>{{tr('最长边','Longest side')}} <select v-model="limit"><option v-for="n in [800,1280,1920,2560,4096]" :key="n" :value="n">{{n}} px</option></select></label>
          </div>
          <label class="controls">{{tr('画质','Quality')}} <input type="range" min="10" max="100" v-model="quality">{{quality}}%</label>
          <p v-if="format==='jpeg'">{{tr('透明区域将填充为白色。','Transparency is filled with white.')}}</p>
        </template>
        <button :disabled="busy||!file" @click="run(processImage)">{{busy?tr('处理中…','Processing…'):icon?tr('生成图标包','Generate icon set'):tr('压缩图片','Compress image')}}</button>
      </div>
      <div class="preview" aria-live="polite">
        <template v-if="output">
          <img :src="icon?preview:output" alt="" :class="{icon}">
          <p>{{info}}</p>
          <a :href="output" :download="download">{{tr('下载','Download')}} {{icon?'ZIP':tool==='qr'?'PNG':format.toUpperCase()}} ↓</a>
        </template>
        <span v-else>{{tr('结果预览','Preview')}}</span>
      </div>
    </div>
    <p v-if="error" role="alert">{{error}}</p>
  </section>
</template>
<style scoped>
.extra{margin:30px 0;font-size:14px}
.split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
textarea,.drop,.preview{display:flex;width:100%;padding:18px;border:1px solid var(--border);background:var(--paper);border-radius:15px}
textarea{margin-top:8px;min-height:230px;resize:vertical;font:14px/1.65 var(--vp-font-family-mono);color:inherit}
.controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:16px 0}
select,button,a{padding:9px 14px;border-radius:9px;font:inherit;cursor:pointer}
select,.plain{background:var(--surface);color:inherit;appearance:auto}
button,a{background:var(--brand);color:var(--vp-c-bg)}
button:disabled{opacity:.5;cursor:default}
input{accent-color:var(--brand)}
.preview,.drop{flex-direction:column;align-items:center;justify-content:center;text-align:center;min-height:200px;gap:10px}
.drop{border-style:dashed;cursor:pointer;position:relative;overflow-wrap:anywhere}
.drop input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.drop:focus-within,textarea:focus{outline:2px solid var(--brand)}
.preview img{max-height:270px;max-width:100%;object-fit:contain}
.drop img{max-height:100px;max-width:100%}
.preview .icon{width:130px;border-radius:23%;background:white}
p,small,.preview span{color:var(--vp-c-text-2)}
p{margin:14px 0}
.difference pre{white-space:pre-wrap;overflow-wrap:anywhere;padding:5px 12px}
.add{background:#16ad7620}.del{background:#ef545420}
[role=alert]{color:var(--vp-c-danger-1)}
@media(max-width:720px){.split{grid-template-columns:1fr}textarea{min-height:145px}}
</style>
