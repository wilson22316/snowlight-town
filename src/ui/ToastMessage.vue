<script setup>
// 畫面上方的短訊息：字越多停越久（2.6～5.6 秒）
import { ref, watch } from 'vue'
import { useHudStore } from '../stores/hud.js'

const hud = useHudStore()
const text = ref('')
const show = ref(false)
let timer = 0

watch(() => hud.toast, t => {
  if (!t) return
  text.value = t.text
  show.value = true
  clearTimeout(timer)
  timer = setTimeout(() => { show.value = false }, Math.max(2600, Math.min(5600, t.text.length * 150)))
})
</script>

<template>
  <div class="toast" :class="{ show }" id="toast" role="status" aria-live="polite">{{ text }}</div>
</template>
