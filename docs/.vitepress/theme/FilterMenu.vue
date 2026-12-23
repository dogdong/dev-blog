<script setup>
import {ref,useId,nextTick,onMounted,onUnmounted} from 'vue'
import VPMenu from 'vitepress/dist/client/theme-default/components/VPMenu.vue'
defineProps({label:String,all:String,items:Array})
const value=defineModel()
const id=useId()
const root=ref(),trigger=ref(),panel=ref(),open=ref(false),offset=ref(0)
function align(){
  if(!open.value||!panel.value)return
  const left=root.value.getBoundingClientRect().left
  offset.value=Math.max(12-left,Math.min(0,window.innerWidth-12-panel.value.offsetWidth-left))
}
async function show(keyboard=false){
  open.value=true
  await nextTick()
  align()
  if(keyboard)panel.value?.querySelector('[aria-pressed=true]')?.focus()
}
function close(){open.value=false}
function dismiss(){close();trigger.value.focus({preventScroll:true})}
function outside(e){if(!root.value.contains(e.target))close()}
function move(e){
  const buttons=[...panel.value.querySelectorAll('button')]
  const i=buttons.indexOf(e.target)
  buttons[(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus()
}
onMounted(()=>{
  document.addEventListener('pointerdown',outside)
  document.addEventListener('focusin',outside)
  window.addEventListener('resize',align)
})
onUnmounted(()=>{
  document.removeEventListener('pointerdown',outside)
  document.removeEventListener('focusin',outside)
  window.removeEventListener('resize',align)
})
</script>
<template>
  <div ref="root" class="filter" @keydown.esc="open && dismiss()">
    <button ref="trigger" type="button" class="trigger" :class="{chosen:value}"
      :aria-label="label+' · '+(value||all)" :aria-expanded="open" :aria-controls="id"
      @click="open?close():show()" @keydown.down.prevent="show(true)">
      <span>{{value||all}}</span>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </svg>
    </button>
    <Transition name="fade">
      <div v-if="open" :id="id" ref="panel" role="group" :aria-label="label" class="panel"
        :style="{left:offset+'px'}" @keydown.down.prevent="move" @keydown.up.prevent="move">
        <VPMenu>
          <button v-for="item in ['',...items]" :key="item" class="option" type="button" :aria-pressed="value===item"
            @click="value=item;dismiss()">{{item||all}}</button>
        </VPMenu>
      </div>
    </Transition>
  </div>
</template>
<style scoped>
.filter{position:relative;max-width:100%}
.trigger,.option{font-size:14px;font-weight:500;color:var(--vp-c-text-1);transition:background-color .2s,color .2s}
.trigger{display:flex;align-items:center;gap:5px;height:38px;max-width:100%}
.trigger span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.trigger svg{flex:none;color:var(--vp-c-text-2);transition:transform .18s}
.trigger[aria-expanded=true] svg{transform:rotate(180deg)}
.trigger:hover,.trigger.chosen,.trigger[aria-expanded=true],.option[aria-pressed=true]{color:var(--vp-c-brand-1)}
.panel{position:absolute;top:calc(100% + 3px);z-index:4;width:max-content;max-width:min(18rem,calc(100vw - 24px))}
.panel :deep(.VPMenu){max-height:min(45vh,22rem)}
.option{display:block;width:100%;text-align:left;border-radius:6px;padding:5px 12px;line-height:22px;overflow-wrap:anywhere}
.option:hover,.option:focus-visible{background:var(--vp-c-default-soft);color:var(--vp-c-brand-1)}
.fade-enter-active,.fade-leave-active{transition:opacity .15s}
.fade-enter-from,.fade-leave-to{opacity:0}
</style>
