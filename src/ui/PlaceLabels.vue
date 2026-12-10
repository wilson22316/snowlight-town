<script setup>
// 3D 地名標籤：world 每幀給出畫面位置（hud.labels），這裡把標籤限制在畫面內、避開鎮名、系統鍵和下方面板
import { computed, ref, watch } from 'vue'
import { PLACES } from '../data/places.js'
import { useGameStore } from '../stores/game.js'
import { useHudStore } from '../stores/hud.js'

const game = useGameStore()
const hud = useHudStore()
const list = PLACES.filter(p => p.label)
const els = ref([])
const sizes = new Map() // 標籤的寬高，版面重新量的時候清掉
const shown = computed(() => game.mode === 'world' && !hud.walking)
let hudBlocks = [], hudAge = 0

/* 版面不常變，隔幾幀量一次就好 */
function measureHudBlocks() {
  const app = document.getElementById('app')
  if (!app) return
  const o = app.getBoundingClientRect()
  hudBlocks = ['.brand', '.sys', '#card', '.dock', '#chips'].map(s => document.querySelector(s)).filter(Boolean).map(e => e.getBoundingClientRect()).filter(r => r.width)
    .map(r => ({ left: r.left - o.left, right: r.right - o.left, top: r.top - o.top, bottom: r.bottom - o.top }))
  sizes.clear()
}

watch(() => hud.labels, labels => {
  if (!shown.value) return
  if (--hudAge <= 0) { hudAge = 15; measureHudBlocks() }
  const { w } = hud.view
  labels.forEach(l => {
    const el = els.value[list.findIndex(p => p.key === l.key)]
    if (!el) return
    el.hidden = !l.on
    if (!l.on) return
    if (!sizes.has(l.key)) sizes.set(l.key, { w: el.offsetWidth, h: el.offsetHeight })
    const s = sizes.get(l.key), half = s.w / 2
    const x = Math.max(half + 6, Math.min(w - half - 6, l.x)), y = l.y
    if (hudBlocks.some(r => x + half > r.left && x - half < r.right && y + s.h / 2 > r.top && y - s.h / 2 < r.bottom)) { el.hidden = true; return }
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`
  })
})
</script>

<template>
  <div v-show="shown" id="labels">
    <button v-for="p in list" :key="p.key" ref="els" type="button" :class="['label', { minor: p.minor }]" hidden @click="hud.command('goToArea', p.key)">{{ p.name }}</button>
  </div>
</template>
