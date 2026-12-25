<script setup>
import {ref,watch,onMounted,onBeforeUnmount} from 'vue'
import jsQR from 'jsqr'
import QR from 'qrcode'
import {generator,fromQr,createSetup,timeOffset} from './totp.mjs'
import ToolSelect from './ToolSelect.vue'
const props=defineProps({en:Boolean})
const tr=(zh,en)=>props.en?en:zh
const field=ref(),picker=ref(),code=ref(''),remaining=ref(0),error=ref(''),busy=ref(false),copied=ref(false)
const algorithm=ref('SHA1'),digits=ref(6),period=ref(30)
const elapsed=ref(0),cycle=ref(0)
let token,interval,version=0,step=-1,copyTimer
const generating=ref(false),length=ref(32),account=ref(''),issuer=ref('')
const secret=ref(''),revealed=ref(false),qrImage=ref('')
const clock=ref(''),offset=ref(null),syncing=ref(false),failed=ref(false)
let request
function resetSetup(){
  secret.value=qrImage.value=account.value=issuer.value=''
  revealed.value=false
}
function switchMode(next){
  if(next===generating.value)return
  clear()
  generating.value=next
}
async function generate(){
  const setup=createSetup(length.value,account.value,issuer.value)
  const id=++version
  error.value=''
  copied.value=revealed.value=false
  secret.value=qrImage.value=''
  try{
    const image=await QR.toDataURL(setup.toString(),{width:512,margin:4,errorCorrectionLevel:'M'})
    if(id!==version)return
    secret.value=setup.secret.base32
    qrImage.value=image
  }catch{
    if(id===version)error.value=tr('二维码生成失败，请重试。','Could not generate QR code. Try again.')
  }
}
function useKey(){
  const next=generator(secret.value,{algorithm:'SHA1',digits:6,period:30})
  switchMode(false)
  start(next)
}
async function syncClock(){
  if(syncing.value)return
  syncing.value=true
  const controller=new AbortController()
  request=controller
  const timeout=setTimeout(()=>controller.abort(),6500)
  try{
    const url=new URL(location.pathname,location.origin)
    let previous
    for(let i=0;i<2;i++){
      const start=Date.now()
      url.searchParams.set('clock',String(start))
      const response=await fetch(url,{method:'HEAD',mode:'same-origin',redirect:'error',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal})
      if(controller!==request)return
      const end=Date.now()
      if(i===0 && response.ok && Number(response.headers.get('age'))>0){
        previous={date:Date.parse(response.headers.get('date')),midpoint:(start+end)/2}
        await new Promise(resolve=>setTimeout(resolve,1200))
        continue
      }
      offset.value=timeOffset(response,start,end,previous)
      break
    }
    failed.value=false
  }catch{
    if(controller!==request)return
    offset.value=null
    failed.value=true
  }finally{
    clearTimeout(timeout)
    if(controller===request){syncing.value=false;refresh()}
  }
}
function dispose(){
  request?.abort()
  request=null
  syncing.value=failed.value=false
  offset.value=null
  clear()
}
watch([length,account,issuer],()=>{
  version++
  secret.value=qrImage.value=''
  revealed.value=copied.value=false
},{flush:'sync'})
function clear(keepInput=false){
  resetSetup()
  version++
  token=null
  step=-1
  clearTimeout(copyTimer)
  busy.value=copied.value=false
  code.value=error.value=''
  remaining.value=0
  if(keepInput!==true&&field.value)field.value.value=''
  if(picker.value)picker.value.value=''
}
function refresh(){
  const timestamp=Date.now()+(offset.value??0),seconds=Math.floor(timestamp/1000)
  clock.value=new Date(timestamp).toTimeString().slice(0,8)
  if(!token)return
  const current=Math.floor(seconds/period.value)
  if(current!==step){
    code.value=token.generate({timestamp})
    copied.value=false
    step=current
    cycle.value++
  }
  remaining.value=period.value-seconds%period.value
  elapsed.value=(timestamp%(period.value*1000))/(period.value*10)
}
function start(next){
  token=next
  algorithm.value=token.algorithm
  digits.value=token.digits
  period.value=token.period
  refresh()
}
function manual(){
  const value=field.value.value
  clear()
  try{start(generator(value,{algorithm:algorithm.value,digits:digits.value,period:period.value}))}
  catch{error.value=tr('请输入至少 16 位的 Base32 密钥（A–Z、2–7）。','Enter a Base32 key of at least 16 characters (A–Z, 2–7).')}
}
async function read(file){
  if(!file)return
  clear()
  const id=version
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024){
    error.value=tr('请选择不超过 10 MB 的 PNG、JPEG 或 WebP 图片。','Use a PNG, JPEG or WebP image up to 10 MB.')
    return
  }
  busy.value=true
  let image
  try{
    image=await createImageBitmap(file)
    if(id!==version)return
    const c=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(image.width,image.height))
    c.width=Math.round(image.width*scale)
    c.height=Math.round(image.height*scale)
    const ctx=c.getContext('2d')
    ctx.fillStyle='white'
    ctx.fillRect(0,0,c.width,c.height)
    ctx.drawImage(image,0,0,c.width,c.height)
    const pixels=ctx.getImageData(0,0,c.width,c.height)
    c.width=0
    const qr=jsQR(pixels.data,pixels.width,pixels.height)
    if(!qr)throw Error('image')
    start(fromQr(qr.data))
  }catch{
    if(id===version)error.value=tr('无法导入，请使用清晰的单账号 TOTP 设置二维码。','Use a clear, single-account TOTP setup QR code.')
  }finally{
    image?.close()
    if(id===version)busy.value=false
  }
}
async function copy(){
  refresh()
  const id=version
  try{
    await navigator.clipboard.writeText(generating.value?secret.value:code.value)
    if(id!==version)return
    copied.value=true
    clearTimeout(copyTimer)
    copyTimer=setTimeout(()=>copied.value=false,1400)
  }catch{if(id===version)error.value=tr('请手动复制。','Select and copy manually.')}
}
onMounted(()=>{
  refresh()
  interval=setInterval(refresh,250)
  window.addEventListener('pagehide',dispose)
  document.addEventListener('visibilitychange',refresh)
})
onBeforeUnmount(()=>{
  clearInterval(interval)
  dispose()
  window.removeEventListener('pagehide',dispose)
  document.removeEventListener('visibilitychange',refresh)
})
</script>
<template>
  <nav class="modes" :aria-label="tr('验证器功能','Authenticator tools')">
    <button :aria-pressed="!generating" @click="switchMode(false)">{{tr('动态验证码','Codes')}}</button>
    <button :aria-pressed="generating" @click="switchMode(true)">{{tr('密钥生成器','Key generator')}}</button>
    <a href="#instructions">{{tr('使用说明','Instructions')}}</a>
  </nav>
  <section v-if="generating" class="auth generator">
    <div class="box">
      <header>{{tr('密钥长度','Key length')}}<button @click="clear">{{tr('清除','Clear')}}</button></header>
      <div class="lengths">
        <button v-for="n in [16,32,64]" :key="n" :aria-pressed="length===n" @click="length=n">{{n}}{{tr(' 位',' chars')}}</button>
      </div>
      <label>{{tr('账号名称（可选）','Account (optional)')}}<input v-model="account" maxlength="80" autocomplete="off" placeholder="otto@example.com" spellcheck="false"></label>
      <label>{{tr('服务名称（可选）','Service (optional)')}}<input v-model="issuer" maxlength="60" autocomplete="off" placeholder="OTTO" spellcheck="false"></label>
      <div class="actions"><button class="primary" @click="generate">{{tr('生成密钥','Generate key')}}</button></div>
    </div>
    <div class="box output">
      <header>{{tr('设置二维码','Setup QR code')}}<span>SHA-1 · 6 · 30s</span></header>
      <template v-if="secret">
        <div class="keyline">
          <input readonly :aria-label="tr('生成的密钥','Generated key')" :type="revealed?'text':'password'" :value="secret" autocomplete="off" @click="$event.target.select()">
          <button @click="revealed=!revealed">{{revealed?tr('隐藏','Hide'):tr('显示','Show')}}</button>
          <button @click="copy">{{copied?tr('已复制','Copied'):tr('复制','Copy')}}</button>
        </div>
        <img :src="qrImage" :alt="tr('含密钥的 TOTP 二维码','TOTP QR containing the secret')" width="176" height="176">
        <div class="actions">
          <a class="copy" :href="qrImage" download="totp-setup.png">{{tr('下载二维码','Download PNG')}}</a>
          <button class="primary" @click="useKey">{{tr('用于验证','Use key')}}</button>
        </div>
      </template>
      <div v-else class="waiting">
        <svg viewBox="0 0 24 24" width="50" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4m-7 4h3m4 0v-1"/></svg>
        <p>{{tr('生成后可用验证器扫码添加','Generate a key, then scan it with an authenticator.')}}</p>
      </div>
    </div>
  </section>
  <section v-else class="auth">
    <div class="box">
      <header><label for="setup-key">{{tr('设置密钥','Setup key')}}</label><button @click="clear">{{tr('清除','Clear')}}</button></header>
      <input id="setup-key" ref="field" type="password" autocomplete="off" spellcheck="false" maxlength="800"
        :disabled="busy" :placeholder="tr('输入 Base32 密钥','Enter a Base32 key')" @keydown.enter.prevent="manual" @input="code ? clear(true) : error=''">
      <details>
        <summary>{{tr('高级设置','Advanced settings')}} · {{algorithm}} / {{digits}} / {{period}}s</summary>
        <div class="settings">
          <ToolSelect v-model="algorithm" :label="tr('算法','Algorithm')" :items="[['SHA1','SHA-1'],['SHA256','SHA-256'],['SHA512','SHA-512']]" @change="clear(true)"/>
          <ToolSelect v-model="digits" :label="tr('位数','Digits')" :items="[6,8].map(n=>[n,n+tr(' 位',' digits')])" @change="clear(true)"/>
          <ToolSelect v-model="period" :label="tr('周期','Period')" :items="[...new Set([30,60,period])].map(n=>[n,n+' s'])" @change="clear(true)"/>
        </div>
      </details>
      <div class="actions">
        <button class="primary" :disabled="busy" @click="manual">{{tr('生成验证码','Generate code')}}</button>
        <button :disabled="busy" @click="picker.click()">{{busy?tr('识别中…','Reading…'):tr('导入二维码图片','Import QR image')}}</button>
        <input hidden ref="picker" type="file" accept="image/png,image/jpeg,image/webp" @change="read($event.target.files[0])">
      </div>
    </div>
    <div class="box output">
      <header>{{tr('动态验证码','One-time code')}}
        <span class="countdown" :class="{expiring:code && remaining<=5}" :role="code?'timer':undefined"
              :aria-label="code?tr('剩余 '+remaining+' 秒',remaining+' seconds remaining'):undefined">
          <svg viewBox="0 0 44 44" aria-hidden="true">
            <circle class="track" cx="22" cy="22" r="19"/>
            <circle v-if="code" :key="cycle" class="arc" cx="22" cy="22" r="19" pathLength="100"
                    stroke-dasharray="100 100" :stroke-dashoffset="elapsed"/>
          </svg>
          <span aria-hidden="true">{{code?remaining:'–'}}</span>
        </span>
      </header>
      <output :class="{empty:!code}">{{code?code.slice(0,digits/2)+' '+code.slice(digits/2):'••• •••'}}</output>
      <button class="copy" :disabled="!code" @click="copy">{{copied?tr('已复制','Copied'):tr('复制验证码','Copy code')}}</button>
    </div>
  </section>
  <p v-if="error" role="alert">{{error}}</p>
  <div v-if="!generating" class="clock">
    <span>{{offset===null?tr('设备时间','Device time'):tr('校准时间','Adjusted time')}} <time>{{clock}}</time></span>
    <span role="status" v-if="failed">{{tr('校准失败，仍使用设备时间。','Sync failed. Using device time.')}}</span>
    <span role="status" v-else-if="offset!==null">{{tr('估计偏移','Estimated offset')}} {{offset>0?'+':''}}{{(offset/1000).toFixed(1)}} s</span>
    <button :disabled="syncing" @click="syncClock">{{syncing?tr('校准中…','Syncing…'):tr('校准时间','Sync time')}}</button>
  </div>
  <section id="instructions">
    <h2>{{tr('使用说明','Instructions')}}</h2>
    <ol v-if="!generating">
      <li>{{tr('粘贴账号服务提供的 Base32 密钥，点击「生成验证码」。也可直接导入单个账号的 TOTP 设置二维码图片。','Paste the Base32 setup key from your service and select Generate code, or import a single-account TOTP QR image.')}}</li>
      <li>{{tr('密钥至少 16 个字符，常见长度为 32 个字符。支持 A–Z 和 2–7，可带空格或短横线。','Use at least 16 Base32 characters (A–Z, 2–7). A 32-character key is common. Spaces and hyphens are fine.')}}</li>
      <li>{{tr('默认每 30 秒刷新一次 6 位验证码。导入二维码会读取其中的参数，手动输入时可在高级设置中调整。','The default is a six-digit code every 30 seconds. QR imports use the embedded settings. For manual entry, check Advanced settings.')}}</li>
      <li>{{tr('验证码无效时，请核对密钥和参数，再点击「校准时间」。仅向本站请求响应头估算时间差，不发送密钥或验证码，也不修改系统时间。','If a code fails, check the key and settings, then try Sync time. Only response headers from this site are requested. No key or code is sent. The estimate only affects this page.')}}</li>
    </ol>
    <ol v-else>
      <li>{{tr('用于开发测试或允许自定义密钥的服务。已有账号请使用该平台提供的绑定密钥。','For testing or services that accept your own secret. For an existing account, use the setup key issued by the service.')}}</li>
      <li>{{tr('选择长度，建议使用默认的 32 个字符。账号和服务名称仅用于验证器中的显示。','Choose a length. We recommend 32 characters. Account and service names are labels for your authenticator.')}}</li>
      <li>{{tr('点击「生成密钥」，用 Google Authenticator 等验证器扫描二维码。服务端须配置同一密钥、SHA-1、6 位和 30 秒周期。','Generate a key and scan the QR with Google Authenticator or another TOTP app. Configure the same secret on the server with SHA-1, six digits and a 30-second period.')}}</li>
      <li>{{tr('点击「用于验证」可在本页预览动态验证码。这不会自动为第三方账号开启两步验证。','Use key previews the current code. It does not enable two-step verification on any third-party account.')}}</li>
    </ol>
    <p class="notice"><strong>{{tr('安全提示','Security')}}</strong> {{tr('密钥和二维码仅在本机处理，切换功能、清除或离开页面后不再保留。二维码包含完整密钥，请勿分享。请自行清理剪贴板历史和下载文件，保留原验证器及恢复码。','Keys and QR images stay local and are cleared when you switch tools, clear or leave. QR images contain the full secret. Never share them. Clear clipboard history and downloads yourself. Keep your original authenticator and recovery codes.')}}</p>
  </section>
</template>
<style scoped>
.auth{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin:28px 0 18px;font-size:14px}
.box{padding:22px;border:1px solid var(--border);background:var(--paper);border-radius:18px;min-width:0}
header,.actions,.settings{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
header{font-weight:600}
button,summary{cursor:pointer}
button,header span{color:var(--brand)}
button:disabled{opacity:.45;cursor:default}
input:not([type=file]){width:100%;padding:11px 13px;border:1px solid var(--border);border-radius:10px;margin:18px 0 12px;font-size:16px;background:var(--vp-c-bg)}
input:focus{outline:1px solid var(--brand)}
summary,.notice{color:var(--vp-c-text-2);font-size:13px;line-height:1.7}
.settings{justify-content:flex-start;margin-top:12px}
.actions{justify-content:flex-start;margin-top:20px}
.actions button,.copy{border-radius:10px;padding:9px 14px;background:var(--surface);color:inherit}
.actions .primary{background:var(--brand);color:var(--vp-c-bg)}
.output{display:flex;flex-direction:column;align-items:center;gap:16px}
.output header{width:100%}
output{font:650 clamp(26px,6vw,48px)/1.2 var(--vp-font-family-mono);letter-spacing:.04em;margin:auto;user-select:all;color:var(--brand);white-space:pre}
.empty{opacity:.38}
.countdown{position:relative;display:grid;place-items:center;width:42px;height:42px;font:600 13px/1 var(--vp-font-family-mono);font-variant-numeric:tabular-nums;transition:color .3s}
.countdown span{color:inherit}
.countdown.expiring{color:light-dark(#aa5b08,#ffc16e)}
.countdown svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);fill:none;stroke:currentColor;stroke-width:2.8}
.track{opacity:.13}
.arc{stroke-linecap:round;transition:stroke-dashoffset .25s linear}
@media(prefers-reduced-motion:reduce){.arc,.countdown{transition:none}}
[role=alert]{color:var(--vp-c-danger-1);margin-bottom:10px}
@media(max-width:760px){.auth{grid-template-columns:1fr}.box{padding:16px}}
 .modes,.clock,.lengths,.keyline{display:flex;align-items:center;gap:12px;font-size:14px}
.modes{gap:clamp(12px,3vw,26px);border-bottom:1px solid var(--border);margin-top:24px}
.modes>*{color:var(--vp-c-text-2);padding:10px 0;border-bottom:2px solid transparent}
.modes [aria-pressed=true],.modes a:hover{color:var(--brand);border-bottom-color:currentColor}
.clock{flex-wrap:wrap;font-size:13px;color:var(--vp-c-text-2)}
.clock time{font-family:var(--vp-font-family-mono)}
.clock button{margin-left:auto}
.lengths{margin:17px 0}
.lengths button{flex:1;padding:9px 0;background:var(--surface);border-radius:10px;color:inherit}
.lengths [aria-pressed=true]{color:var(--brand);background:color-mix(in srgb,var(--brand) 14%,transparent)}
.generator label{display:block;font-weight:500}
.generator input:not([type=file]){margin:6px 0 12px;font-weight:400;min-width:0}
.keyline{width:100%;white-space:nowrap}
.keyline input{font-family:var(--vp-font-family-mono)}
.generator .output .actions{margin:auto 0 0;justify-content:center}
.waiting{margin:auto;text-align:center;color:var(--vp-c-text-2)}
.waiting svg{margin:0 auto 14px;opacity:.5}
#instructions{margin-top:30px;border-top:1px solid var(--border);padding-top:20px;scroll-margin-top:80px}
h2{font-size:18px;font-weight:600}
ol{list-style:decimal;padding-left:22px;margin:14px 0 20px;font-size:14px;line-height:1.85;color:var(--vp-c-text-2)}
li{padding-left:4px;margin:6px 0}
li::marker{color:var(--brand);font-family:var(--vp-font-family-mono)}
.notice{border-radius:12px;padding:14px 18px;background:var(--surface)}
.notice strong{color:var(--vp-c-text-1);margin-right:6px}
@media(max-width:450px){.modes,.lengths{font-size:13px;gap:10px}.modes{justify-content:space-between}}
</style>
