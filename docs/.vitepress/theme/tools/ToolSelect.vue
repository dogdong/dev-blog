<script setup>
import {computed,nextTick,ref,useId,onMounted,onUnmounted} from 'vue'
const props=defineProps({label:String,items:Array})
const value=defineModel()
const emit=defineEmits(['change'])
const id=useId()
const root=ref(), menu=ref(), open=ref(false), active=ref(0)
const selected=computed(()=>props.items.findIndex(([v])=>v===value.value))
const placement=ref({})
function position(){
  if(!open.value || !menu.value)return
  const rect=root.value.getBoundingClientRect()
  const below=innerHeight-rect.bottom-16, above=rect.top-82
  const up=below<menu.value.scrollHeight && above>below
  placement.value={
    [up?'bottom':'top']:'calc(100% + 7px)',
    maxHeight:Math.min(320,Math.max(100,up?above:below))+'px',
    left:Math.min(0,innerWidth-12-rect.left-menu.value.offsetWidth)+'px'
  }
}
function show(){
  active.value=Math.max(0,selected.value)
  open.value=true
  nextTick(()=>{position();reveal()})
}
function reveal(){
  nextTick(()=>menu.value?.querySelector('.active')?.scrollIntoView({block:'nearest'}))
}
function choose(i){
  open.value=false
  if(i!==selected.value){
    value.value=props.items[i][0]
    emit('change')
  }
}
function keydown(e){
  if(e.key==='Tab'){open.value=false;return}
  if(!['ArrowDown','ArrowUp','Home','End','Enter',' ','Escape'].includes(e.key))return
  e.preventDefault()
  e.stopPropagation()
  if(e.key==='Escape'){open.value=false;return}
  if(!open.value)return show()
  if(e.key==='Enter'||e.key===' ')return choose(active.value)
  const n=props.items.length
  active.value=e.key==='Home'?0:e.key==='End'?n-1:(active.value+(e.key==='ArrowDown'?1:-1)+n)%n
  reveal()
}
function outside(e){if(!root.value.contains(e.target))open.value=false}
onMounted(()=>{
  document.addEventListener('pointerdown',outside)
  window.addEventListener('resize',position)
})
onUnmounted(()=>{
  document.removeEventListener('pointerdown',outside)
  window.removeEventListener('resize',position)
})
</script>
<template>
  <span ref="root" class="picker">
    <button type="button" role="combobox" :aria-label="label" :aria-expanded="open" :aria-controls="id"
      :aria-activedescendant="open?id+'-'+active:undefined" @click="open?open=false:show()" @keydown="keydown" @blur="open=false">
      {{items[selected]?.[1]}}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
    <span v-if="open" ref="menu" :id="id" role="listbox" :aria-label="label" :style="placement" @mousedown.prevent @click.prevent.stop>
      <template v-for="([v,text],i) in items" :key="String(v)">
        <span role="option" :id="id+'-'+i" :aria-selected="i===selected" :class="{active:i===active}" @pointermove="active=i" @click="choose(i)">
          {{text}}<span v-if="i===selected" aria-hidden="true">✓</span>
        </span>
      </template>
    </span>
  </span>
</template>
<style scoped>
.picker{display:inline-block;position:relative;vertical-align:middle;max-width:100%;font:500 14px/20px var(--vp-font-family-base);white-space:nowrap}
.picker button,[role=option]{display:flex;align-items:center;justify-content:space-between;gap:18px;cursor:pointer}
.picker button{width:100%;padding:9px 13px 9px 15px;border-radius:11px;background:var(--paper);border:1px solid var(--border);color:inherit;font:inherit;transition:border-color .16s}
.picker button:hover,.picker button:focus-visible,button[aria-expanded=true]{border-color:var(--brand)}
.picker button:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
svg{color:var(--vp-c-text-2);transition:transform .18s}
button[aria-expanded=true] svg{transform:rotate(180deg);color:var(--brand)}
[role=listbox]{position:absolute;z-index:12;min-width:100%;width:max-content;overflow-y:auto;overscroll-behavior:contain;padding:6px;border:1px solid var(--border);border-radius:15px;background:var(--vp-c-bg-elv);box-shadow:var(--vp-shadow-3)}
[role=option]{padding:9px 11px;border-radius:9px;user-select:none}
[role=option].active{background:var(--surface)}
[aria-selected=true]{color:var(--brand);font-weight:600}
[aria-selected=true].active{background:color-mix(in srgb,var(--brand) 10%,transparent)}
@media(prefers-reduced-motion:no-preference){
  [role=listbox]{animation:appear .14s ease-out}
  @keyframes appear{from{opacity:0;transform:scale(.98)}}
}
</style>
