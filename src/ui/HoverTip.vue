<script setup>
// 滑鼠滑過 3D 物件時的提示：放在滑鼠右下方，不超出畫面
import { nextTick, ref, watch } from 'vue'
import { useHudStore } from '../stores/hud.js'

const hud = useHudStore()
const el = ref(null)

watch(() => hud.tooltip, async t => {
  if (!t) return
  await nextTick()
  if (!el.value) return
  el.value.style.transform = `translate(${Math.min(t.x + 14, hud.view.w - el.value.offsetWidth - 8)}px, ${t.y + 16}px)`
})
</script>

<template>
  <div id="tooltip" ref="el" :hidden="!hud.tooltip">{{ hud.tooltip ? hud.tooltip.text : '' }}</div>
</template>
