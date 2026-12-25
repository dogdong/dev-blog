<script setup>
defineProps({
  id: {type: String, required: true},
  icon: {type: String, required: true}
})
</script>

<template>
  <i class="tool-icon" :class="id" aria-hidden="true">
    <svg v-if="icon==='clock'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>
    <svg v-else-if="icon==='link'" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/></svg>
    <svg v-else-if="icon==='qr'" viewBox="0 0 24 24"><path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v3h4v3m-6 0h1m5-7v1"/></svg>
    <svg v-else-if="icon==='image'" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="4"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-4 3 2 5-6 6 7"/></svg>
    <svg v-else-if="icon==='app'" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="6"/><path d="M7 16l5-9 5 9M7 13h10"/></svg>
    <svg v-else-if="icon==='lock'" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/></svg>
    <svg v-else-if="icon==='img64'" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="4"/><path d="m9 9-3 3 3 3m6-6 3 3-3 3m-2-8-2 10"/></svg>
    <svg v-else-if="icon==='shield'" viewBox="0 0 24 24"><path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5Z M8 12l3 3 5-6"/></svg>
    <template v-else>{{icon}}</template>
  </i>
</template>

<style scoped>
i{display:grid;place-items:center;width:40px;height:40px;border-radius:11px;font:650 16px var(--vp-font-family-mono);background:color-mix(in srgb,currentColor 11%,transparent);color:var(--vp-c-brand-1);font-style:normal}
svg{width:24px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round}
.base64{color:light-dark(#73519e,#cbb4ff)}
.timestamp{color:light-dark(#197462,#8cdacb)}
.url{color:light-dark(#9b542e,#ffbd91)}
.diff{color:light-dark(#9d426d,#ffa9cd)}
.qr{color:light-dark(#256779,#8edce6)}
.image{color:light-dark(#566b28,#c4da8e)}
.app-icon{color:light-dark(#375eb2,#82bfff)}
.uuid{color:light-dark(#026c73,#7ce3e5)}
.regex{color:light-dark(#8253a2,#d9aff5)}
</style>
