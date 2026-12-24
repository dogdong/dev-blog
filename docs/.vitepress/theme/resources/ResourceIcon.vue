<script setup>
import {resourceIcons} from './resourceIcons'

defineProps({
  icon: {type: String, required: true},
  category: {type: String, required: true}
})
</script>

<template>
  <i :class="category" aria-hidden="true">
    <svg viewBox="0 0 24 24" stroke-linejoin="round"><path :d="resourceIcons[icon]"/></svg>
  </i>
</template>

<style scoped>
i{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:11px;font:650 16px var(--vp-font-family-mono);background:color-mix(in srgb,currentColor 11%,transparent);color:var(--vp-c-brand-1);font-style:normal}
svg{width:24px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round}
.ai{color:light-dark(#7550a9,#d1b1ff)}
.design{color:light-dark(#ae4267,#ffadc8)}
.work{color:light-dark(#92601c,#f5c07d)}
.docs{color:light-dark(#137260,#86e5cd)}
</style>
