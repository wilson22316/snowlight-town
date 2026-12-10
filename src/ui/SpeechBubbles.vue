<script setup>
// 頭上的對話泡泡：world 給出位置（hud.bubbles），這裡依泡泡寬度把它限制在畫面內
import { nextTick, ref, watch } from 'vue'
import { useHudStore } from '../stores/hud.js'

const hud = useHudStore()
const els = ref({})

watch(() => hud.bubbles, async list => {
  await nextTick()
  const { w } = hud.view
  list.forEach(b => {
    const el = els.value[b.id]
    if (!el || !b.on) return
    const half = el.offsetWidth / 2
    const x = Math.max(half + 6, Math.min(w - half - 6, b.x))
    el.style.transform = `translate(${(x - half).toFixed(1)}px, ${(b.y - el.offsetHeight - 8).toFixed(1)}px)`
  })
}, { flush: 'post' })
</script>

<template>
  <div id="bubbles">
    <div v-for="b in hud.bubbles" :key="b.id" :ref="el => { if (el) els[b.id] = el; else delete els[b.id] }" class="bubble" :hidden="!b.on">{{ b.text }}</div>
  </div>
</template>
