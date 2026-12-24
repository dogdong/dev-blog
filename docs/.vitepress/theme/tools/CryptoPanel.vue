<script setup>
import {computed,ref,watch,onUnmounted} from 'vue'
import {legacy,hashes,transform,digest,imageData,parseImage} from './crypto.mjs'
const props=defineProps({tool:String,en:Boolean})
const tr=(zh,en)=>props.en?en:zh
const cipher=props.tool==='crypto',hash=props.tool==='hash'
const algorithm=ref(cipher?'AES-GCM':'SHA-256')
const text=ref(''),password=ref(''),visible=ref(false),file=ref(null),result=ref('')
const busy=ref(false),message=ref(''),error=ref(''),image=ref(''),ext=ref(''),uri=ref(true)
const old=computed(()=>cipher&&algorithm.value!=='AES-GCM')
let version=0
function reset(){
  version++
  result.value=message.value=error.value=''
  if(image.value)URL.revokeObjectURL(image.value)
  image.value=''
}
watch([text,algorithm,password,file],reset,{flush:'sync'})
function clear(){
  reset()
  text.value=password.value=''
  file.value=null
  visible.value=false
}
onUnmounted(clear)
function choose(f){
  if(!f)return
  reset()
  const limit=hash?64:8
  if(f.size>limit*1024*1024){
    error.value=tr('文件大小上限为 ','Maximum file size: ')+limit+' MiB'
    return
  }
  file.value=f
  text.value=''
  if(!hash)run()
}
async function run(decrypt=false){
  reset()
  const ticket=version
  busy.value=true
  try{
    if(cipher||hash){
      const value=cipher?await transform(text.value,password.value,algorithm.value,decrypt)
        :await digest(file.value??text.value,algorithm.value)
      if(ticket===version)result.value=value
    }else{
      if(text.value.length>12000000)throw new Error()
      const data=file.value?imageData(new Uint8Array(await file.value.arrayBuffer())):parseImage(text.value)
      if(ticket!==version)return
      const url=URL.createObjectURL(data.blob)
      const img=new Image()
      img.src=url
      try{await img.decode()}catch{URL.revokeObjectURL(url);throw new Error()}
      if(ticket!==version){URL.revokeObjectURL(url);return}
      image.value=url;ext.value=data.ext
      result.value=data.raw
    }
  }catch{
    if(ticket===version)error.value=cipher
      ?tr('处理失败，请检查算法、密码和密文格式。','Check the algorithm, password and ciphertext format.')
      :hash?tr('无法计算摘要，请检查文件。','Could not compute the digest. Check your file.')
      :tr('无法读取图片。请使用有效的 PNG、JPEG、GIF 或 WebP。','Use valid PNG, JPEG, GIF or WebP data.')
  }finally{busy.value=false}
}
const output=computed(()=>image.value&&uri.value?'data:image/'+ext.value+';base64,'+result.value:result.value)
async function copy(){
  try{await navigator.clipboard.writeText(output.value);message.value=tr('已复制','Copied')}
  catch{message.value=tr('请手动复制','Copy manually')}
}
</script>

<template>
  <section class="crypto-panel">
    <div class="options">
      <label v-if="cipher||hash">{{tr('算法','Algorithm')}}
        <select v-model="algorithm">
          <template v-if="cipher">
            <option value="AES-GCM">AES-256-GCM</option>
            <optgroup :label="tr('CryptoJS 旧格式','CryptoJS legacy')">
              <option v-for="item in legacy" :key="item" :value="item">{{item}} · CryptoJS</option>
            </optgroup>
          </template>
          <option v-else v-for="item in hashes" :key="item">{{item}}</option>
        </select>
      </label>
      <div v-if="cipher" class="secret">
        <input v-model="password" :type="visible?'text':'password'" autocomplete="off" spellcheck="false" :aria-label="tr('密码','Password')" :placeholder="tr('输入密码','Enter password')">
        <button :aria-pressed="visible" @click="visible=!visible">{{visible?tr('隐藏','Hide'):tr('显示','Show')}}</button>
      </div>
      <label v-else class="pick">
        {{hash?tr('选择文件','Choose file'):tr('选择图片','Choose image')}}
        <input type="file" :disabled="busy" :accept="hash?undefined:'image/png,image/jpeg,image/gif,image/webp'" @change="choose($event.target.files[0]);$event.target.value=''">
      </label>
      <label v-if="!cipher&&!hash"><input type="checkbox" v-model="uri" @change="message=''"> Data URI</label>
    </div>
    <p class="meta" v-if="old">{{tr('仅用于兼容 CryptoJS 密码格式。旧格式不验证完整性，密码错误也可能输出乱码或错误内容。','For CryptoJS passphrase compatibility only. Legacy formats lack authentication and may return incorrect text for a wrong password.')}}</p>
    <p class="meta" v-else-if="cipher">{{tr('输出以 OTTO1. 开头。解密时请选择相同算法并输入原密码。','Output starts with OTTO1. Use the same algorithm and password to decrypt.')}}</p>
    <p class="meta" v-else-if="hash">{{tr('输入文本或选择文件（最多 64 MiB）。MD5、SHA-1 仅供旧格式兼容。','Enter text or select a file up to 64 MiB. MD5 and SHA-1 are for legacy compatibility only.')}}</p>
    <p class="meta" v-else>{{tr('选择图片自动编码，或粘贴 Base64 / Data URI 还原图片。支持 PNG、JPEG、GIF、WebP，文件最大 8 MiB。','Choose a picture to encode it or paste Base64 / a data URI to restore it. PNG, JPEG, GIF and WebP up to 8 MiB.')}}</p>
    <div class="panes">
      <div class="panel" @dragover.prevent @drop.prevent="!cipher&&!busy&&choose($event.dataTransfer.files[0])">
        <div class="bar"><label for="source">{{tr('输入','Input')}}</label><button @click="clear">{{tr('清空','Clear')}}</button></div>
        <div v-if="file" class="file">
          <img v-if="image" :src="image" alt="">
          <span>{{file.name}} · {{file.size}} B</span>
          <button @click="file=null">{{tr('移除文件','Remove file')}}</button>
        </div>
        <textarea v-else id="source" v-model="text" autocomplete="off" spellcheck="false" autocapitalize="off" :placeholder="cipher?tr('输入明文或密文','Enter plaintext or ciphertext'):hash?tr('输入文本或拖入文件','Type text or drop a file'):tr('粘贴 Base64 或拖入图片','Paste Base64 or drop an image')"></textarea>
      </div>
      <div class="panel">
        <div class="bar"><label for="output">{{hash?tr('摘要','Digest'):tr('结果','Output')}}</label>
          <button v-if="cipher" :disabled="!output" @click="text=output;reset()">{{tr('用作输入','Use as input')}}</button>
          <button :disabled="!output" @click="copy">{{tr('复制','Copy')}}</button>
        </div>
        <div v-if="image&&!file" class="file"><img :src="image" :alt="tr('图片预览','Preview')"></div>
        <textarea id="output" v-show="!image||file" :value="output" readonly spellcheck="false"></textarea>
      </div>
    </div>
    <div class="actions">
      <template v-if="cipher">
        <button class="primary" :disabled="busy||!text||!password" @click="run()">{{tr('加密','Encrypt')}}</button>
        <button :disabled="busy||!text||!password" @click="run(true)">{{tr('解密','Decrypt')}}</button>
      </template>
      <button v-else-if="hash" class="primary" :disabled="busy" @click="run()">{{tr('计算摘要','Calculate hash')}}</button>
      <button v-else-if="!file" class="primary" :disabled="busy||!text" @click="run()">{{tr('还原图片','Decode image')}}</button>
      <a v-if="image" :href="image" :download="'otto.'+ext">{{tr('下载图片','Download image')}} ↓</a>
      <span role="status">{{busy?tr('处理中…','Processing…'):message}}</span>
    </div>
    <p v-if="error" role="alert">{{error}}</p>
  </section>
</template>
<style scoped src="./tools.css"></style>
<style scoped>
.options,.secret,.options label,.file{display:flex;align-items:center;gap:12px}
.options{flex-wrap:wrap;font-size:14px}
.secret,.pick{border-radius:10px;border:1px solid var(--border);background:var(--paper);padding:0 14px}
.secret{flex:1;min-width:230px}
.secret input{width:100%;min-width:0;padding:9px 0;font:inherit}
.secret button{white-space:nowrap}
.pick{position:relative;padding:9px 16px}
.pick input{position:absolute;inset:0;width:100%;opacity:0;cursor:pointer}
.pick:focus-within{outline:2px solid var(--brand)}
.file{flex-direction:column;justify-content:center;min-height:240px;padding:16px;overflow-wrap:anywhere}
.file img{max-height:230px;max-width:100%;object-fit:contain}
.file button,.secret button,.actions a{color:var(--brand)}
.options input[type=checkbox]{width:auto;accent-color:var(--brand)}
.actions span{margin:0}
.crypto-panel textarea{min-height:225px}
@media(max-width:720px){.crypto-panel textarea{min-height:135px}.file{min-height:150px}}
</style>
