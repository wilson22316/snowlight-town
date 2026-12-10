<script setup>
// 畫面上按住的按鈕（方向、跑、跳、升、降）：按住時 input[k] 為 true
import { ref, watch } from 'vue'
import { useHudStore } from '../stores/hud.js'

const props = defineProps({ k: { type: String, required: true }, label: { type: String, required: true } })
const hud = useHudStore()
const on = ref(false)

function set(v) {
  on.value = v
  hud.command('setInput', props.k, v)
}
function down(e) {
  e.preventDefault()
  try { e.currentTarget.setPointerCapture(e.pointerId) } catch (err) { /* 合成事件沒有 capture */ }
  set(true)
}
// world 清空按鍵時（開視窗、切到別的分頁…）跟著放開
watch(() => hud.inputReset, () => { on.value = false })
</script>

<template>
  <button class="padbtn" :class="{ on }" type="button" :data-key="k" :aria-label="label" @pointerdown="down" @pointerup="set(false)" @pointercancel="set(false)" @lostpointercapture="set(false)" @contextmenu.prevent><slot /></button>
</template>
